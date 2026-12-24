# VICZX 3D Foundry

A self-contained, Vercel-deployable 3D creation studio.

## Included
- Mobile-friendly studio interface.
- Serverless generation endpoint at /api/generate.
- Prompt-driven procedural mesh generation (sphere, box, cylinder, cone, or a sculpt-like form).
- Interactive 3D preview.
- Downloadable GLB files.
- No accounts, API keys, credit counter, or daily quota.

## AI engine connection
The Vercel API now forwards generation requests to an authenticated external TRELLIS GPU worker. The worker implementation is in `worker/` and loads Microsoft's official `microsoft/TRELLIS-text-xlarge` direct text-to-3D model. The AI engine is only active after a compatible GPU worker is deployed and the two server-side Vercel environment variables are set.

Until that external worker is connected, the API returns HTTP 503 and explicitly reports that the AI engine is unavailable. It does not substitute a procedural placeholder.

See `worker/README.md` for the worker contract and deployment requirements. A GPU host is still required; Vercel hosts the studio and gateway, not the CUDA model.

## Deploy to Vercel
Import this repository into Vercel. Framework preset: Other. Build command: blank. Output directory: public. No environment variables are required.

## API
POST /api/generate
JSON body: {"prompt":"a smooth red sphere","quality":"standard"}
Returns a binary GLB file. Quality options: draft, standard, high (mesh resolution).
