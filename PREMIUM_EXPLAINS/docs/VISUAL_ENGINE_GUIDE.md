# PREMIUM EXPLAINS — UNIFIED VISUAL ENGINE GUIDE

**Engine Architecture:** HyperFrames `0.10.7` + Three.js `r187` + GSAP `3.15.0` + FFmpeg + ElevenLabs Voiceover Sync  
**Brand Palette:** Obsidian `#101216` · Midnight Navy `#142238` · Electric Blue `#3B82F6` · Champagne Gold `#D6B779` · Warm White `#F5F3EE` · Muted Grey `#9CA3AF`

---

## 1. Core Design Philosophy

1. **Physical Consequence First:** Ground every explanation in a believable 3D place, machined mechanical device, or structured spatial stage — never default to dark generic floating cards or primitive geometric cylinders/spheres.
2. **Preserve Real-World Color:** Real retail shops, power plants, railways, laptops, and concrete floors use natural physical materials (`ASSETS/textures/*`, `ASSETS/hdri/*`); reserve brand Obsidian/Navy/Gold for typography, editorial HUDs, data charts, transitions, and branding.
3. **Narration Determines Timing:** All compositions are driven frame-accurately from audio analysis + `STORYBOARD.json` (`ENGINE/sync/sync_pipeline.py`), synced deterministically to `hf-seek` and `window.__timelines.main`.
4. **Deterministic Frame Contract:** Every animator receives time `t` in seconds (zero `Math.random()` or `Date.now()`; use `createRng(seed)`, `noise2D`, `fbm2D`, `spring` in `ENGINE/animation/easing-core.js`).

## 2. Module Responsibilities

| Layer | Module(s) | Purpose |
| :--- | :--- | :--- |
| **3D Render & Lighting** | `ENGINE/three/cinematic-renderer.js`, `ENGINE/lighting/lighting-presets.js`, `ENGINE/three/cinema-shaders.js` | `ACESFilmicToneMapping`, HDRI + `buildStudioSoftboxEnv`, `createStudioCove`, `createContactShadow`, `createAtmosphericShaderPlane` |
| **Machined 3D & Environments** | `ENGINE/three/machined-geometry.js`, `ENGINE/three/electron-flow.js`, `ENGINE/environments/*` | Chamfered `LatheGeometry`, helical coils, `InstancedMesh` trusses, `ElectronStreamTube`, `power-grid-v3.js`, `tech-neural-v3.js` |
| **Camera & Transitions** | `ENGINE/camera/camera-presets.js`, `ENGINE/camera/continuous-rig.js`, `ENGINE/transitions/scene-transitions.js` | `resolveAspectConfig` (`9:16` / `16:9`), Catmull-Rom spline tracks, `shutter` / `flash` / `iris` / `obsidian` transitions |
| **Infographics & Subtitles** | `ENGINE/typography/infographic-system.js`, `ENGINE/subtitles/telugu-subtitles.js`, `ENGINE/branding/brand-controller.js` | Ranked chart races, growth curves, comparison split cards, active-word Telugu/Tenglish captions, closing brand endcard |
| **Smart Template Selection** | `ENGINE/templates/template-selector.js`, `DESIGN_SYSTEM/SCENE_PRESETS.json` | Maps each spoken scene's subject, action, environment & tone to concrete templates & camera/lighting presets |
| **QA & Voiceover Sync** | `ENGINE/sync/*.py`, `ENGINE/quality-control/scene-qa-gate.mjs` | Acoustic island sync, storyboard schema validation, determinism lint, safe-zone & text-overlap checks |

## 3. Dual-Aspect Support (`9:16` & `16:9`)
- Default Shorts output: `1080×1920` (`30 FPS`). Safe action zone: `x: 72..1008`, `y: 140..1380` (captions sit cleanly at `top: 1470px`).
- Landscape `16:9` (`1920×1080`): Pass `resolveAspectConfig()` with `?aspect=16:9` or set `data-width="1920" data-height="1080"` on `#stage`.
