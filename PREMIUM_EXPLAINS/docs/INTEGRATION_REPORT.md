# PREMIUM EXPLAINS — REPOSITORY INTEGRATION REPORT

**Integrated Source:** `https://github.com/doorlessai/explainer-video` (`v4.0.0`, commit `94d8889`, MIT License)  
**Target System:** `PREMIUM EXPLAINS` (`HyperFrames + Three.js r187 + GSAP 3.15 + FFmpeg + ElevenLabs`)

---

## 1. Existing Production Preservation Check
All three previously delivered episodes remain intact and unmodified inside the workspace:
- `PREMIUM_EXPLAINS_UPI/` (original Episode 01)
- `PREMIUM_EXPLAINS_ELECTRICITY/` (original Episode 02 — `PREMIUM_EXPLAINS_ELECTRICITY_FINAL.mp4`)
- `PREMIUM_EXPLAINS_AI_AGENTS/` (original Episode 03 — `PREMIUM_EXPLAINS_AI_AGENTS_FINAL.mp4`)

No external pipeline scripts (`render-video.mjs`, `browser.mjs`), MCP servers (`core/mcp/server.mjs`), or `npm` packages were injected into `PREMIUM_EXPLAINS` or existing episodes.

## 2. Files Added & Upgraded Inside `PREMIUM_EXPLAINS/`

| Component Path | Origin / Adaptation | Capability Added |
| :--- | :--- | :--- |
| `DESIGN_SYSTEM/SCENE_PRESETS.json` | Formalized from `director-playbook.md` & existing `LIGHTING_V2_PRESETS` | Standardized 10 narrative scene roles (`opening_hook` to `brand_outro`) |
| `ENGINE/templates/template-selector.js` | Original isomorphic rule + keyword semantic matcher backed by `SCENE_PRESETS` | Automatically recommends template, lighting, camera, transition & infographic overlay per scene |
| `ENGINE/typography/infographic-system.js` | Adapted from `stat-chart-race`, `wealth-compounding`, `before-after-ux-slider` | Deterministic Canvas2D ranked bar charts, growth curves, & split comparison cards with Telugu fonts |
| `ENGINE/three/cinema-shaders.js` | Adapted from `macbook-3d-showcase`, `physical-world.js`, `llm-transformer-3d`, `shaders.js` | Seamless curved studio cove (`createStudioCove`), radial contact shadow, world-to-screen callouts, and Three.js `fbm` backdrop shader |
| `ENGINE/environments/tech-neural-v3.js` | Original Three.js architecture using `machined-geometry.js` + `electron-flow.js` | Silicon compute die, beveled IHS ring, HBM chiplets, hex bolts, lifted sapphire lid, and optical data buses |
| `docs/*` (`5` engineering & audit guides) | Original project documentation | Complete audit, template catalog, engine guide, rendering guide, and QA report |

## 3. Previously Integrated Engine 3.0 Foundations (Preserved)
- `ENGINE/animation/easing-core.js` (`createRng`, `noise2D`, `fbm2D`, `spring`, `resolveScene`)
- `ENGINE/three/machined-geometry.js`, `ENGINE/three/cinematic-renderer.js`, `ENGINE/three/electron-flow.js`
- `ENGINE/camera/camera-presets.js`, `ENGINE/camera/continuous-rig.js`
- `ENGINE/transitions/scene-transitions.js` (`shutter`, `flash`, `iris`, `obsidian`)
- `ENGINE/quality-control/scene-qa-gate.mjs` (`auditSourceDeterminism`, `auditTextLayoutSnapshot`)
