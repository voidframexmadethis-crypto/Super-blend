import os
import secrets
import tempfile
from pathlib import Path
from threading import Lock

import torch
from fastapi import FastAPI, Header, HTTPException
from fastapi.responses import FileResponse
from pydantic import BaseModel, Field
from trellis.pipelines import TrellisTextTo3DPipeline
from trellis.utils import postprocessing_utils

os.environ.setdefault("SPCONV_ALGO", "native")
TOKEN = os.environ.get("WORKER_SHARED_SECRET", "")
MODEL_ID = os.environ.get("TRELLIS_MODEL_ID", "microsoft/TRELLIS-text-xlarge")
OUTPUT_DIR = Path(os.environ.get("OUTPUT_DIR", "/tmp/viczx-output"))
OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

app = FastAPI(title="VICZX TRELLIS Worker", version="1.0.0")
pipeline = None
generation_lock = Lock()

class GenerateRequest(BaseModel):
    prompt: str = Field(min_length=1, max_length=2000)
    quality: str = Field(default="balanced")

def authorize(token: str | None):
    if not TOKEN:
        raise HTTPException(status_code=503, detail="Worker secret is not configured.")
    if not token or not secrets.compare_digest(token, TOKEN):
        raise HTTPException(status_code=401, detail="Unauthorized.")

@app.on_event("startup")
def load_model():
    global pipeline
    if not torch.cuda.is_available():
        raise RuntimeError("TRELLIS requires an NVIDIA CUDA GPU.")
    pipeline = TrellisTextTo3DPipeline.from_pretrained(MODEL_ID)
    pipeline.cuda()

@app.get("/health")
def health():
    return {
        "ok": pipeline is not None and torch.cuda.is_available(),
        "model": MODEL_ID,
        "gpu": torch.cuda.get_device_name(0) if torch.cuda.is_available() else None
    }

@app.post("/generate")
def generate(body: GenerateRequest, x_worker_token: str | None = Header(default=None)):
    authorize(x_worker_token)
    if pipeline is None:
        raise HTTPException(status_code=503, detail="Model is still loading.")
    quality = body.quality if body.quality in {"fast", "balanced", "high", "ultra"} else "balanced"
    settings = {
        "fast": (12, 12, 512),
        "balanced": (18, 18, 1024),
        "high": (25, 25, 1024),
        "ultra": (32, 32, 2048)
    }
    steps_a, steps_b, texture_size = settings[quality]
    with generation_lock:
        try:
            outputs = pipeline.run(
                body.prompt,
                seed=None,
                formats=["gaussian", "mesh"],
                sparse_structure_sampler_params={"steps": steps_a, "cfg_strength": 7.5},
                slat_sampler_params={"steps": steps_b, "cfg_strength": 7.5}
            )
            glb = postprocessing_utils.to_glb(
                outputs["gaussian"][0],
                outputs["mesh"][0],
                simplify=0.95,
                texture_size=texture_size
            )
            path = OUTPUT_DIR / f"{secrets.token_hex(12)}.glb"
            glb.export(str(path))
            del outputs
            torch.cuda.empty_cache()
            return FileResponse(
                path,
                media_type="model/gltf-binary",
                filename="viczx-trellis-model.glb",
                background=None
            )
        except Exception as exc:
            torch.cuda.empty_cache()
            raise HTTPException(status_code=500, detail=f"TRELLIS generation failed: {type(exc).__name__}") from exc
