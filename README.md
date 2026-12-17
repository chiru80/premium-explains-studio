# PREMIUM EXPLAINS — 3D Documentary Production Studio (Engine V4.1)

Vertical (`1080×1920`, `30 FPS`) Telugu technology & educational documentary pipeline built on **HyperFrames**, **Three.js**, **GSAP**, and **FFmpeg**, powered by **V4.1** active-stage rendering and offline Telugu Wav2Vec2 CTC voiceover synchronization.

**Brand:** `PREMIUM EXPLAINS`  
**Tagline:** `UNDERSTAND BEYOND HEADLINES.`
**Default Production Engine:** `V4.1` ([V4.1 Preset](PREMIUM_EXPLAINS/TEMPLATES/v4_1-episode-preset/README.md) · [Final Acceptance Report](PREMIUM_EXPLAINS/docs/PREMIUM_EXPLAINS_V4_1_FINAL_REPORT.md))

---

## New videos

Use **[STUDIO](PREMIUM_EXPLAINS/STUDIO/README.md)**: one JSON spec plus a voiceover renders a finished MP4.

---

## Repository Structure

- **[PREMIUM_EXPLAINS/](PREMIUM_EXPLAINS/)** — Canonical **V4.1 Default Production Engine** (`ENGINE/`, `DESIGN_SYSTEM/`, `ASSETS/`, `TEMPLATES/v4_1-episode-preset/`, `docs/`, and `PROTO_ENGINE_V4_10S/`):
  - `ENGINE/` — Shared Three.js PBR material library, spline camera rig, lighting presets, `cinema-shaders.js`, `tech-neural-v3.js`, `template-selector.js`, `brand-controller.js`, `telugu-subtitles.js`, `scene-qa-gate.mjs`, and `sync/` pipeline.
  - `DESIGN_SYSTEM/` — Visual style guide, design tokens, camera/lighting/transition presets, typography rules, and QA gates.
  - `docs/` — Architecture audit, template catalog, integration report, rendering guide, and [V4 Production Readiness Report](PREMIUM_EXPLAINS/docs/PREMIUM_EXPLAINS_V4_PRODUCTION_READINESS.md).
- **[PREMIUM_EXPLAINS_AI_AGENTS_V4_VAL/](PREMIUM_EXPLAINS_AI_AGENTS_V4_VAL/)** — End-to-end V4 engine validation episode (`AI Agents`) built against unaltered `1.0x` ElevenLabs Telugu narration (`109.60s`), genuine Telugu script captions, and zero HyperFrames QA warnings.
- **[PREMIUM_EXPLAINS_AI_AGENTS/](PREMIUM_EXPLAINS_AI_AGENTS/)** — AI Agents documentary source, script, storyboard, and Tenglish sync pipeline.
- **[PREMIUM_EXPLAINS_ELECTRICITY/](PREMIUM_EXPLAINS_ELECTRICITY/)** — *How Electricity Reaches Your Home* (`మీ ఇంటికి కరెంట్ ఎలా వస్తుంది?`) 3D documentary source and audio pipeline.
- **[PREMIUM_EXPLAINS_UPI/](PREMIUM_EXPLAINS_UPI/)** — *How UPI Payments Work* (`UPI పేమెంట్స్ ఎలా పనిచేస్తాయి?`) documentary research, script, scenes, and production assets.
- **[indian-railways-3d/](indian-railways-3d/)** — HyperFrames Indian Railways documentary workspace.
- **[.agents/skills/](.agents/skills/)** — Project voiceover-to-storyboard sync skill (`premium-explains-voiceover-sync`).

---

## Local Setup & Rendering Notes

Rendered MP4s, WAV intermediates, raw PNG frame caches, and duplicate per-episode `assets/pe/` copies are excluded via `.gitignore` to keep the repository fast and lightweight.

Before previewing or rendering an episode locally with HyperFrames:
1. Sync canonical `PREMIUM_EXPLAINS/{ASSETS,DESIGN_SYSTEM,ENGINE}` into the episode's `SOURCE/assets/pe/` directory.
2. Run audio prep (`python AUDIO/build_v4_1x_audio.py` or episode builder) to generate `SOURCE/assets/audio/` tracks.
3. Validate and render from inside `SOURCE/`:
   ```bash
   npx hyperframes check . --json
   npx hyperframes render . -o ../RENDER/output.mp4 --quality high
   ```
