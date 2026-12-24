# VICZX 3D Foundry — Production Architecture

## Product target
A mobile-first, text-to-3D studio for detailed original assets (vehicles, creatures, props, environments), with a large live viewport beside a prominent prompt composer on wide screens and a stacked accessible layout on phones.

## User experience
- Prompt composer is the primary control.
- Large interactive GLB viewport with orbit, zoom, pan, reset-view, and fit-to-model.
- Presets: Fast Preview, Balanced, High Detail, Ultra Detail.
- Job states: queued, preparing, generating, meshing, texturing, ready, failed.
- Immediate acknowledgement target (<0.8s) means the UI accepts the request and displays job progress; it is not a promise that final 3D inference finishes in 0.8 seconds.
- Download GLB; later add OBJ/PLY/USDZ where supported by the selected engine.
- Generation history and variant controls are planned.

## Model strategy
Primary direct text-to-3D candidate: Microsoft TRELLIS text models, with TRELLIS-text-xlarge (2.0B parameters) as the high-quality target. The official project provides text-base (342M), text-large (1.1B), and text-xlarge (2.0B). Its README states that text-conditioned models can be less creative and detailed than image-conditioned models and recommends text-to-image followed by image-to-3D for better detail. Therefore the product architecture should support both:
1. Direct text-to-3D mode using TRELLIS text.
2. Enhanced mode: prompt -> concept image(s) -> image-to-3D TRELLIS pipeline.

Official project: https://github.com/microsoft/TRELLIS
Model project page: https://microsoft.github.io/TRELLIS/

## Compute and deployment boundary
Vercel hosts the web studio, lightweight API gateway, job metadata endpoints, and static assets. It does not host the large CUDA model inference process. The model runs on a separate Linux NVIDIA GPU worker with CUDA and the required TRELLIS dependencies. The official TRELLIS README says Linux is tested and an NVIDIA GPU with at least 16GB memory is necessary. Model inference time depends on GPU, quality settings, queue, and output complexity.

No provider, GPU allocation, or inference endpoint is silently assumed. The app must show "AI engine not connected" rather than generate a fake AI result when the GPU worker is unavailable.

## Model license note
The official TRELLIS repository identifies the project as MIT licensed. Dependencies and model assets must still be audited individually before public/commercial distribution. Keep license notices with the deployed engine.

## Current repository status
The current /api/generate endpoint is a procedural mesh prototype. It is useful for testing the UI and GLB pipeline, but it is not the TRELLIS model. Do not label procedural output as AI-generated. Replace or explicitly separate it when the GPU worker is integrated.

## Acceptance checks before public launch
- Clean Vercel deployment from main.
- All API routes return correct status and JSON/binary content types.
- Actual TRELLIS inference returns a valid textured GLB.
- Generation failures and unavailable GPU are surfaced honestly.
- No API secret is exposed in browser code.
- iPhone Safari: prompt, viewport, rotate, zoom, download.
- Large-model downloads use object storage/direct URLs rather than oversized serverless responses.
- Test direct-text and enhanced image-to-3D quality on several complex prompts, including an original creature-inspired monster truck.
