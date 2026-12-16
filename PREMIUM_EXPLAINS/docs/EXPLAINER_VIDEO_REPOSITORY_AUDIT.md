# EXPLAINER-VIDEO REPOSITORY AUDIT

**Evaluated Repository:** `https://github.com/doorlessai/explainer-video` (`v4.0.0`, commit `94d8889`)  
**Evaluation Clone Location:** `_eval_explainer_video` (isolated sandbox directory; untouched by production builds)  
**Target Architecture:** `PREMIUM EXPLAINS` (HyperFrames `0.10.7` + Three.js `r187` + GSAP `3.15.0` + FFmpeg + ElevenLabs Telugu Voiceover Sync)  
**Brand Identity:** Obsidian `#101216`, Midnight Navy `#142238`, Electric Blue `#3B82F6`, Champagne Gold `#D6B779`, Warm White `#F5F3EE`, Muted Grey `#9CA3AF` — *UNDERSTAND BEYOND HEADLINES.*

---

## 1. What the Repository Actually Provides

`doorlessai/explainer-video` is a pure-code motion-graphics and 3D explainer generator built around:
- **`core/runtime/` (`11` ES modules):**
  - `stage.js` (`ExplainerStage`): Dual-aspect (`1920×1080` and `1080×1920`) Canvas2D + WebGL coordinator with `window.seekTo(t)`, virtual 2D camera (`useCamera`), and automatic text bounding-box telemetry (`__EXPLAINER_READCHECK__`).
  - `motion.js`: Deterministic math (`createRng`, `noise2D`, analytical `spring()`, `Easing`, `smoothstep`, `smootherstep`, `lerpColor`).
  - `physical-world.js`: Three.js world builder (`WORLD_PRESETS`, procedural textures, `ACESFilmicToneMapping`, `PCFSoftShadowMap`, `drawMonumentType`, `drawPhysicalCaption`, `drawPaperTearOverlay`).
  - `cinema.js` & `cinema-fx.js`: Multi-act `resolveScene`, cut transitions (`flash`, `shutter`, `glitch`, `iris`), beat camera drift (`computeBeatCamera`), liquid frosted glass cards, comet data conduits, and particle dust.
  - `shaders.js` & `three-helpers.js`: WebGL 1 fragment shader backdrop wrapper (`GLSL_PREAMBLE`, `createShaderBackdrop`) and 3D device helpers (`build3DLaptop`, etc.).
- **`styles/` (`132` templates across `8` stations):** `01-product-launch` (10), `02-viral-shorts` (11), `03-ai-tech` (18), `04-documentary` (14), `05-finance-maps` (31), `06-science-3d` (33), `07-courses-books` (9), `08-creative-brand` (6). (`128` Three/WebGL + `4` Canvas2D).
- **`core/render/`, `core/audio/`, `core/mcp/`:** Playwright headless screenshot capture (`render-video.mjs`), dual-aspect QA (`readcheck.mjs`), `edge-tts` + procedural Foley/BGM (`tts_align.py`, `synth_audio.py`, `mix_master.py`), and an MCP stdio studio server (`core/mcp/server.mjs`).

## 2. Which Templates Are Production-Functional vs Conceptual

- All 132 demos pass the repo's static determinism test (`run-all-tests.mjs` — zero `Math.random()` or `Date.now()`) and include both `16:9` and `9:16` viewport scaling via `ExplainerStage`.
- However, functional visual depth varies significantly across categories:
  - **High engineering/infographic quality:** `lesics-engineering-3d`, `industrial-flow-cutaway`, `branch-hardware-3d`, `macbook-3d-showcase`, `llm-transformer-3d`, `system-arch-iso`, `stat-chart-race`, `swiss-kinetic`, `token-senate-diagram`, `wealth-compounding`, `before-after-ux-slider`.
  - **Stylized/cartoon/meme (unsuitable for realistic documentaries):** `stick-qa-history`, `desktop-stickman-studio`, `oversimplified-history-stage`, `casually-minimal-doodle`, `evolution-agent-blobs`, `satire-punch-explainer`, `ai-risk-creature-fable`.
  - **Network/third-party constrained (4–6 demos):** `3d-globe-network`, `github-3d-skyline`, `polity-year-morph`, and `vox-halftone` reference external URLs (`http/https`) inside demo code, and 6 demos (`casually-minimal-doodle`, `finance-diorama-3d`, `lemmino-noir-dossier`, `polity-year-morph`, `vox-halftone`, `wealth-compounding`) embed `data:image` base64 images.

## 3. Suitable Visual Categories for PREMIUM EXPLAINS

| Category | Evaluated Source Styles | Documentary Use Case in PREMIUM EXPLAINS |
| :--- | :--- | :--- |
| **A. Cinematic 3D & Product Environments** | `macbook-3d-showcase`, `hoog-3d-monolith`, `lesics-engineering-3d`, `industrial-flow-cutaway` | Seamless curved studio cove (`sweep`), contact shadows, realistic workstation hardware, chamfered industrial cutaways, physical scale depth. |
| **B. Geographic & Infrastructure Visualizations** | `system-arch-iso`, `civic-infra-exploded`, `3d-globe-network`, `spotlight-map-flyover` | Orthographic-to-2D crisp isometric vector projections (`OrthographicCamera`), multi-layer infrastructure cutaways, optical route conduits. |
| **C. Scientific & Technology Visuals** | `llm-transformer-3d`, `ai-automation-pipeline`, `agent-swarm-orch`, `quantum-fluid-shader` | Off-axis perspective framing (`setViewOffset`), 2D callout anchors projected from 3D space (`vector.project(cam)`), silicon/neural packet flow, subtle WebGL shader depth. |
| **D. Motion Graphics & Infographics** | `stat-chart-race`, `swiss-kinetic`, `token-senate-diagram`, `wealth-compounding`, `before-after-ux-slider` | Smoothed temporal rank interpolation, multi-period curve drawers, tabular stat counters, clean split before/after comparisons. |
| **E. Shorts-Specific Retention** | `viral-retention-hook`, `director-playbook.md` | 0–3.5s curiosity hooks, physical-consequence storytelling, continuous camera motion (`computeBeatCamera`), filmic `shutter`/`flash`/`iris` cuts. |

## 4. Direct Reuse vs Adaptation Breakdown

### Integrated / Reusable Directly (Pure MIT Code & Math)
- `motion.js` patterns: `createRng`, `noise2D`, `fbm2D`, analytical `spring()`, `Easing`, `resolveScene`.
- `machined-geometry.js` concepts: `createBeveledRingGeo`, `createPorcelainBushingGeo`, `HelicalWindingCurve`, `createStrutBatcher`, `addHexBolt`.
- `physical-world.js` daylight/softbox lighting discipline & studio cove backdrops + `buildStudioSoftboxEnv`.
- `readcheck.mjs` dual-aspect text boundary + overlap IoU verification pattern (`ENGINE/quality-control/scene-qa-gate.mjs`).

### Needs Adapter Integration into HyperFrames + Three.js r187
- **`stat-chart-race`, `swiss-kinetic`, `wealth-compounding`, `before-after-ux-slider`:** Ported via a new `ENGINE/typography/infographic-system.js` adapter drawing cleanly inside HyperFrames HD `<canvas>` textures or overlay canvases at `30 FPS` deterministic time `t`, paired with `Noto Sans Telugu` typography.
- **`llm-transformer-3d` & `system-arch-iso`:** Ported via a new `ENGINE/environments/tech-neural-v3.js` (`OrthographicCamera` projection + `setViewOffset` off-axis framing + silicon/neural packet nodes).
- **`shaders.js` (`GLSL_PREAMBLE`, seeded `fbm` backdrop shaders):** Ported cleanly onto Three.js `ShaderMaterial` planes (`ENGINE/three/cinema-shaders.js`) rather than spawning a second WebGL context.
- **Playwright `director-playbook.md` role presets (`01-hook` .. `10-brand-outro`):** Formalized as `DESIGN_SYSTEM/SCENE_PRESETS.json` + a deterministic **Smart Visual Template Selector** (`ENGINE/templates/template-selector.js`).

### Rejected Components (With Technical Justification)
- **`core/render/render-video.mjs` & `core/render/browser.mjs`:** Rejected as pipeline replacement; HyperFrames `0.10.7` already manages compiled ES-module bundling, low-memory capture, cached Google/local Telugu fonts, audio track mixing, and timeline validation.
- **`core/runtime/stage.js` (`ExplainerStage`):** Rejected as global stage wrapper to avoid conflicting with `attachHyperframesBridge`, `window.__timelines.main`, and `hf-seek`.
- **`core/audio/tts_align.py`:** Rejected for primary voiceover; `PREMIUM_EXPLAINS` preserves ElevenLabs Telugu narration + acoustic RMS/phonetic alignment (`ENGINE/sync/audio_analyzer.py`).
- **`core/mcp/server.mjs`, plugins, and cartoon/stock demos:** Not installed into workspace runtime to prevent bloat, background MCP overhead, or cartoon aesthetic drift.

## 5. Compatibility, Performance & Security Audit

- **Architecture Compatibility:** Three.js `^0.170.0` patterns map cleanly to our local Three.js `r187` with minor API vigilance (`HDRLoader` vs `RGBELoader`, `PCFShadowMap` vs deprecated `PCFSoftShadowMap`).
- **Performance:** `InstancedMesh` structural batching, 2D CanvasTexture caching, and `0.75x` shader render scale improve frame render times cleanly on Intel Iris Xe low-memory 1-worker HyperFrames capture (`~45s–90s` per 10s HD MP4).
- **Security & Dependencies:** `package.json` + `package-lock.json` declare only **two dependencies**: `three@^0.170.0` (MIT) and `playwright-core@1.65.2` (Apache-2.0). Zero `postinstall` hooks, zero telemetry beacons, and zero network calls inside pure procedural runtime modules. External URLs (`4` demos) and base64 assets (`6` demos) are excluded cleanly from integration.

## 6. License & Attribution

- **Source License:** MIT (`Copyright (c) 2026 Crazy Mei / @CrazyKaomei`). Permitted to adapt, bundle, and reuse commercially/educatively while preserving the copyright notice inside adapted headers and `ASSETS/ASSET_ATTRIBUTIONS.md`.
- **Excluded Assets:** Any demo containing third-party photography or external Wikimedia/Sentinel base64 payloads (`vox-halftone`, `lemmino-noir-dossier`, etc.) is intentionally omitted.

## 7. Final Integration Recommendation

1. Keep **HyperFrames + Three.js r187 + GSAP + FFmpeg + ElevenLabs Storyboard Sync** as the undisputed core pipeline.
2. Add four high-impact, zero-duplication modules adapted cleanly from the audit:
   - `ENGINE/typography/infographic-system.js` (deterministic animated bar-race, growth curve, comparison slider, and glass stat cards with Telugu typography support)
   - `ENGINE/three/cinema-shaders.js` (deterministic Three.js studio cove builder, seamless ground shadows, and `fbm` subtle optical backdrop shader)
   - `ENGINE/environments/tech-neural-v3.js` (off-axis `setViewOffset` silicon processor / neural architecture + projected 3D-to-2D callout anchors)
   - `ENGINE/templates/template-selector.js` + `DESIGN_SYSTEM/SCENE_PRESETS.json` (narration-meaning-driven Smart Template Selector covering all 10 documentary presets)
3. Verify the upgrade via a **10-second 3-Scene Multi-Category Prototype (`PROTO_ENGINE_V4_10S/`)** and produce full QA benchmarks (`docs/PREMIUM_EXPLAINS_VISUAL_QA_REPORT.md`).
