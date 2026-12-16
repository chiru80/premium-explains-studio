# EXPLAINER-VIDEO REPOSITORY EVALUATION & INTEGRATION REPORT

**Inspected Repository:** `https://github.com/kaomei/explainer-video` (redirects to `doorlessai/explainer-video`, v4.0.0)  
**Evaluation Clone:** `_eval_explainer_video` (isolated evaluation directory; existing `PREMIUM_EXPLAINS_ELECTRICITY` production files left untouched)  
**License:** MIT License (`Copyright (c) 2026 Crazy Mei / @CrazyKaomei`)

---

## 1. Repository Audit Summary

### Architecture & Capabilities
- **132 deterministic templates** across 8 categories (`styles/*/STYLE.md`, `style.json`, `demo/index.html`) covering Three.js 3D cutaways, GLSL shaders, isometric architecture, map flyovers, kinetic typography, data charts, and investigative documentaries.
- **Core Runtime (`core/runtime/`):**
  - `stage.js` (`ExplainerStage`): Dual-aspect `16:9` (`1920×1080`) and `9:16` (`1080×1920`) deterministic stage (`window.seekTo(t)`), virtual camera (`useCamera`), and automatic bounding-box registration (`__EXPLAINER_READCHECK__`).
  - `motion.js`: Pure deterministic math — `createRng(seed)`, `noise2D`, analytical `spring()`, `Easing`, `smoothstep`, `smootherstep`. Zero `Math.random()` or `Date.now()`.
  - `physical-world.js`: `createPhysicalWorld`, procedural grain textures (`paper`, `concrete`, `brushed`), `ACESFilmicToneMapping`, `PCFSoftShadowMap`, `tableLight` shader falloff, `drawMonumentType`, `drawPaperTearOverlay`.
  - `cinema.js` & `cinema-fx.js`: `resolveScene`, `drawCutTransition` (`flash`, `shutter`, `glitch`, `iris`, `paper`), `computeBeatCamera` (push-in + beat-cut zoom punch + `noise2D` drift), `drawBokehDust`, `drawLiquidGlassCard`.
  - `shaders.js` & `three-helpers.js`: WebGL fragment shader backdrop and procedural studio reflection environment.
- **Rendering & Audio (`core/render/`, `core/audio/`):**
  - `render-video.mjs` + `browser.mjs`: Playwright-core headless frame capture piped to FFmpeg (`libx264`, `-crf 18`, `yuv420p`) + WebP preview/poster.
  - `readcheck.mjs`: Automated dual-aspect visual QA checking edge clipping, pairwise text overlap (`>32%`), blank frames (`minStd < 4.5`), and frozen output (`maxDiff < 1.2`).
  - `tts_align.py`, `synth_audio.py`, `mix_master.py`: `edge-tts`, 14 procedural Foley SFX, 6 ambient BGM beds, `-9 dB` sidechain voice ducking, and FFmpeg `-14 LUFS` mastering.

### Dependencies, Network & Licensing
- `package.json`: Only 2 runtime npm packages (`three: ^0.170.0`, `playwright-core: ^1.50.0`), `type: module`, no `postinstall` or untrusted install scripts.
- Core runtime modules (`core/runtime/*`) are **100% MIT pure procedural code** with zero external network calls.
- *Third-party media caveat:* Some individual style demos embed base64 images with separate attributions in their `STYLE.md` (e.g. `vox-halftone` uses Sentinel/CC-BY-4.0 & Wikimedia CC-BY-2.0; `lemmino-noir-dossier` embeds an 1888 engraving). We **did not import** any third-party base64 assets; only MIT pure-code patterns and geometry techniques were integrated.

---

## 2. Compatibility & Duplication Report

| Component | `explainer-video` | `PREMIUM EXPLAINS` | Integration Decision |
| :--- | :--- | :--- | :--- |
| **3D Engine** | `three ^0.170.0` | `three r187` (local `ASSETS/vendor/`) | **Keep Three.js r187** (`HDRLoader`, `PCFShadowMap`); port pure geometry/shader helpers cleanly. |
| **Timeline / Capture** | `ExplainerStage` + `render-video.mjs` (Playwright) | **HyperFrames `0.10.7` + GSAP `3.15.0`** (`hf-seek`, `window.__timelines.main`) | **Keep HyperFrames + GSAP**; avoid duplicating Playwright capture runner. |
| **Video/Audio Mux** | `render-video.mjs` + `mix_master.py` | **FFmpeg `9.0.2` + HyperFrames + ElevenLabs / `edge-tts`** | **Preserve ElevenLabs & HyperFrames audio pipeline**; optionally reuse `synth_audio.py`/`mix_master.py` locally for zero-cost Foley prototypes. |
| **QA Gate** | `readcheck.mjs` (Playwright + Python) | `hyperframes check` + `SCENE_QUALITY_RULES.md` | **Complement `hyperframes check`** with `ENGINE/quality-control/scene-qa-gate.mjs` (overlap IoU, safe-zone audit, and determinism scanner). |

---

## 3. Selected Templates & Patterns Adopted

1. **Cinematic 3D Environments (`hoog-3d-monolith`, `physical-world.js`)**: Infinite atmospheric `ShaderMaterial` sky cyclorama (`createSkyCyclorama`) + `fbm2D` terrain + `InstancedMesh` structural batching (`createStrutBatcher`).
2. **Technical Cutaways (`lesics-engineering-3d`, `industrial-flow-cutaway`, `branch-hardware-3d`)**: Procedural HDR studio softbox `DataTexture` (`buildStudioSoftboxEnv`), chamfered `LatheGeometry` rings (`createBeveledRingGeo`), 11-shed `createPorcelainBushingGeo`, continuous `HelicalWindingCurve` copper coils, `addHexBolt`, and telephoto macro framing (`22°–29°` FOV).
3. **Isometric Infrastructure (`system-arch-iso`, `civic-infra-exploded`)**: Multi-layer cutaway framing and `InstancedMesh` truss lattice assemblies (`TEMPLATES/isometric-infrastructure/template.json`).
4. **Animated Maps & Networks (`3d-globe-network`, `spotlight-map-flyover`, `vox-halftone`)**: Elevated energy/network conduit curves and spotlighted hubs (`TEMPLATES/map-network-documentary/template.json`).
5. **Documentary Storytelling & Transitions (`coldfusion-empire`, `lemmino-noir-dossier`, `cinema.js`)**: Multi-act `resolveScene`, diagonal editorial `shutter` sweep, warm `flash`, and `iris` transitions in `ENGINE/transitions/scene-transitions.js`.
6. **Camera & Deterministic Motion (`cinema-fx.js`, `motion.js`)**: `fovFrom`/`fovTo` lens transitions, `noise2D` breathing drift, `spring()`, and `createRng(seed)` in `ENGINE/camera/camera-presets.js` and `ENGINE/animation/easing-core.js`.
7. **Kinetic Typography & Data Visuals (`swiss-kinetic`, `stat-chart-race`)**: Zero-collision tabular HUD counters (`#voltage-hud`) and clean Telugu editorial hierarchy (`TEMPLATES/kinetic-data-editorial/template.json`).

---

## 4. 8-Second Prototype Verification & Before/After Comparison

- **Prototype Location:** `PREMIUM_EXPLAINS_PROTOTYPE_V3/`
- **Rendered Output:** `PREMIUM_EXPLAINS_PROTOTYPE_V3/PROTO_V3_8S.mp4` (`1080×1920`, `30 FPS`, `H.264 + AAC 48 kHz`, `8.0s`, `11.3 MB`, `-16.4 LUFS`)
- **HyperFrames Check:** `lint: 0 errors / 0 warnings`, `runtime: 0 errors / 0 warnings`, `layout: ok (0 issues)`, `craft: ok`
- **Determinism Gate:** `scene-qa-gate.mjs` passed with `0` `Math.random()` / `Date.now()` violations.
- **Comparison Sheet:** `PREMIUM_EXPLAINS_PROTOTYPE_V3/snaps_v2/before_vs_after.jpg`

| Beat | Previous (`PREMIUM_EXPLAINS_ELECTRICITY`) | V3 Prototype (`PROTO_V3_8S.mp4`) |
| :--- | :--- | :--- |
| **1. Power Station** | Flat dark boxes, bright blown-out neon bar, bare cooling cones in flat blue void. | Steel X-braced boiler exoskeleton, bolted steam pipe manifolds, twin hyperbolic cooling towers with diagonal V-columns & soft shader steam plumes, red/white chimneys, atmospheric sky cyclorama. |
| **2. Turbine & Generator** | Flat discs + box blades, floating torus rings, big 2D wall placard. | Telephoto Lesics-style studio softbox reflections, 5-stage beveled rotor discs with twisted airfoil blades, bolted cutaway flange + hex bolts, salient-pole rotor, continuous helical copper stator coils. |
| **3. Step-Up Transformer** | Floating box in void, cone bushings, bottom 3D voltage plaque colliding with Telugu subtitles. | Substation bay with incoming energized copper busbars routed cleanly in front of cooling fins, 3-limb core & concentric LV/HV turns, 11-shed porcelain bushings + corona rings, zero-collision `21 kV → 400 kV` HUD pill. |
| **4. Transmission Corridor** | Giant pipe pylon leg blocking mid-frame text over flat olive plane. | Unobstructed aerial tracking along 6 true X-braced `InstancedMesh` 400 kV steel lattice towers, glass disc insulators, rolling `fbm2D` Indian terrain, grounded trees, and energized catenary pulses. |

---

## 5. Permanent Engine Integration Map

- `PREMIUM_EXPLAINS/ENGINE/animation/easing-core.js` — Added `createRng`, `noise2D`, `fbm2D`, `spring`, `resolveScene`, `Easing` (backwards-compatible with V2).
- `PREMIUM_EXPLAINS/ENGINE/three/machined-geometry.js` — New module (`createBeveledRingGeo`, `createPorcelainBushingGeo`, `HelicalWindingCurve`, `createStrutBatcher`, `addHexBolt`, `getProceduralGrainTexture`).
- `PREMIUM_EXPLAINS/ENGINE/three/cinematic-renderer.js` — Added `buildStudioSoftboxEnv`, `createSkyCyclorama`, `resize(w, h)`, `HDRLoader`, `PCFShadowMap`.
- `PREMIUM_EXPLAINS/ENGINE/camera/camera-presets.js` — Added `resolveAspectConfig` (`9:16` / `16:9`), `fovFrom`/`fovTo`, `driftAmp`.
- `PREMIUM_EXPLAINS/ENGINE/lighting/lighting-presets.js` — Added `studio_softbox_engineering`, `golden_industrial_daylight`, `noir_maquette` + 2048px shadows.
- `PREMIUM_EXPLAINS/ENGINE/transitions/scene-transitions.js` — Added `shutter`, `flash`, `iris`, `obsidian` transition modes.
- `PREMIUM_EXPLAINS/ENGINE/environments/power-grid-v3.js` — Reusable V3 power station, turbine/generator, transformer, and 400 kV corridor builders.
- `PREMIUM_EXPLAINS/ENGINE/quality-control/scene-qa-gate.mjs` — Automated text-bounds, overlap IoU, and determinism gate.
- `PREMIUM_EXPLAINS/TEMPLATES/` — Added `engineering-cutaway`, `isometric-infrastructure`, `map-network-documentary`, `kinetic-data-editorial`, updated `infrastructure`.
- `PREMIUM_EXPLAINS/DESIGN_SYSTEM/` — Updated `DESIGN_TOKENS.json`, `SCENE_QUALITY_RULES.md`, `TRANSITION_LIBRARY.md`, and added `ENGINE/V3_INTEGRATION_GUIDE.md`.
