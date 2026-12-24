# VICZX TRELLIS GPU Worker

This service runs Microsoft's official TRELLIS direct text-to-3D pipeline and returns textured GLB files to the Vercel API gateway.

## Model
Default: `microsoft/TRELLIS-text-xlarge` (2B parameters). The model is loaded once at worker startup.

## Hardware and runtime
- Linux
- NVIDIA CUDA GPU; official TRELLIS guidance specifies at least 16 GB GPU memory.
- Use the official TRELLIS repository and its pinned setup instructions: https://github.com/microsoft/TRELLIS
- The upstream project uses CUDA extensions and submodules; this worker is not a Vercel function.

## Worker environment
- `WORKER_SHARED_SECRET`: required random secret shared only with the Vercel server-side function.
- `TRELLIS_MODEL_ID`: optional; defaults to `microsoft/TRELLIS-text-xlarge`.
- `OUTPUT_DIR`: optional; defaults to `/tmp/viczx-output`.

Install FastAPI and Uvicorn in the same Python environment as the official TRELLIS dependencies, then run:
```bash
uvicorn main:app --host 0.0.0.0 --port 8000
```

## Endpoints
- `GET /health`: readiness and GPU/model information (no secret).
- `POST /generate`: authenticated JSON request `{"prompt":"...","quality":"balanced"}`, returns GLB.
- Header: `X-Worker-Token: <WORKER_SHARED_SECRET>`.

Quality profiles control sampling steps and texture resolution. They are presets, not guaranteed render-time promises. One generation runs at a time to protect GPU memory.

## Connect Vercel
Set these server-side Vercel environment variables to the deployed worker's HTTPS base URL and the same secret:
- `TRELLIS_WORKER_URL`
- `TRELLIS_WORKER_SECRET`

Never put the worker secret in browser JavaScript. Redeploy Vercel after setting the variables.

## Important
This is a synchronous first integration. Large generations may exceed serverless function time limits. Before public production, move to a durable asynchronous job queue and object storage. The worker must run on a GPU host; Vercel cannot supply its CUDA GPU.
