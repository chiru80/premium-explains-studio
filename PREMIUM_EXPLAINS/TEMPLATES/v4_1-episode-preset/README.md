# PREMIUM EXPLAINS V4.1 Reusable Production Preset

Standardized **Engine V4.1** initializer and project template for all future PREMIUM EXPLAINS Telugu documentaries (`1080×1920`, `30 FPS`, H.264 + AAC).

## What This Preset Bundles
- **Design System & Tokens:** `../../DESIGN_SYSTEM/`
- **Template Selector & Presets:** `../../ENGINE/templates/template-selector.js` + `../../DESIGN_SYSTEM/SCENE_PRESETS.json`
- **Three.js Core & Shaders:** `cinematic-renderer.js`, `pbr-materials.js`, `lighting-presets.js`, `continuous-rig.js`, `cinema-shaders.js`
- **V4.1 Render Optimizations:** Active-stage visibility culling (`stageX.visible`), zero off-screen Canvas2D/GPU uploads, shared `MeshPhysicalMaterial`, pre-compiled shaders, occluded endcard skip
- **Telugu Subtitle + CTC Alignment:** `audio_analyzer.py` (`torchaudio.pipelines.MMS_FA` Telugu forced alignment + automatic sentence fallback) + `telugu-subtitles.js` (`Noto Sans Telugu`)
- **Automated QA Gates:** `scene-qa-gate.mjs` + `npx hyperframes check . --json` (`0` errors / `0` warnings standard)

## Initializing a New Episode

```powershell
python "PREMIUM_EXPLAINS/TEMPLATES/v4_1-episode-preset/init_episode.py" "PREMIUM_EXPLAINS_NEW_TOPIC" --title "Your Episode Title" --duration 90
```

This creates a ready-to-render episode workspace without manually copying previous episode directories.
