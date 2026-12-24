# VICZX 3D Foundry

A browser-based procedural 3D creation studio designed to run without a hosted GPU, API key, account signup, credit balance, or daily generation quota.

## Current generation engine

The browser builds actual Three.js mesh geometry locally from a text description. Current procedural builders include:
- Monster trucks and vehicle-style builds, with chassis, body panels, cab, windows, oversized wheels, rims, suspension, lights, grille, and bumpers.
- Original creature-style builds, with torso, head, limbs, eyes, horns, claws, and tail.
- Building-style builds, with structure, roof, windows, foundation, and entrance.
- Generic primitive-based objects as a starting point for other prompts.

The preview is interactive and exports a binary GLB model using Three.js GLTFExporter.

## Important limitation

This is a procedural geometry engine, not a neural text-to-3D model. It interprets broad prompt keywords and assembles editable meshes from authored shape rules. It does not yet understand arbitrary descriptions with the semantic depth or organic geometry quality of a large AI model. The quality selector currently changes the generation profile but does not provide AI-grade detail.

## Run / deploy

The static studio is served from `public/`. It can be hosted as a static site. The current browser generation flow does not call the external TRELLIS API or require a GPU worker.

The legacy `api/generate.js` and `worker/` files are retained as inactive experimental TRELLIS integration code; they are not used by the current browser generator.

## Controls

- Enter a description.
- Choose a quality profile.
- Select **Generate 3D model**.
- Drag the preview to rotate; use the scroll wheel or trackpad to zoom.
- Download the resulting GLB file.
