# VICZX 3D Foundry

A self-contained, Vercel-deployable 3D creation studio.

## Included
- Mobile-friendly studio interface.
- Serverless generation endpoint at /api/generate.
- Prompt-driven procedural mesh generation (sphere, box, cylinder, cone, or a sculpt-like form).
- Interactive 3D preview.
- Downloadable GLB files.
- No accounts, API keys, credit counter, or daily quota.

## Important capability note
This version is a procedural 3D generator, not a neural text-to-3D AI model. It maps prompt keywords to real 3D geometry. A true generative AI model requires a separately hosted inference engine and GPU compute; Vercel serverless functions are not suitable for hosting a large 3D model.

## Deploy to Vercel
Import this repository into Vercel. Framework preset: Other. Build command: blank. Output directory: public. No environment variables are required.

## API
POST /api/generate
JSON body: {"prompt":"a smooth red sphere","quality":"standard"}
Returns a binary GLB file. Quality options: draft, standard, high (mesh resolution).
