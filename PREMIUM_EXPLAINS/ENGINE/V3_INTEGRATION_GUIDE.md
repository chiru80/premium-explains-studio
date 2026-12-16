# PREMIUM EXPLAINS — Engine 3.0 Usage Guide (Post `explainer-video` Integration)

This guide explains how future Telugu documentary episodes reuse the Engine 3.0 modules integrated from `doorlessai/explainer-video` (MIT) while preserving our **HyperFrames + Three.js r187 + GSAP 3.15 + FFmpeg + ElevenLabs** stack.

---

## 1. Architecture Responsibilities (Zero Duplication)
- **Three.js r187 (`ENGINE/three/`)**: 3D worlds, ACESFilmic tone mapping, HDRI + studio softbox IBL, sky cyclorama, machined geometry.
- **GSAP 3.15 + HyperFrames (`ENGINE/hyperframes/timeline-bridge.js`)**: Deterministic composition timeline (`window.__timelines.main` & `hf-seek`), font baking, frame capture, and MP4 encoding.
- **Scene Transitions & Camera (`ENGINE/transitions/`, `ENGINE/camera/`)**: `shutter`, `flash`, `iris`, `obsidian` wipes + `fovFrom`/`fovTo` lens choreography & `noise2D` breathing drift.
- **Audio (`AUDIO/` + FFmpeg)**: Preserve existing ElevenLabs / `edge-tts` Telugu narration workflow and `-14 LUFS` FFmpeg mastering.
- **QA (`ENGINE/quality-control/scene-qa-gate.mjs` + `hyperframes check`)**: Determinism audit, safe-zone & text-overlap checks across `1080×1920` (9:16) and `1920×1080` (16:9).

---

## 2. How to Use the New Modules in a New Episode

### A. Dual-Aspect Resolution (`1080×1920` & `1920×1080`)
```js
import { resolveAspectConfig } from './assets/pe/ENGINE/camera/camera-presets.js';
import { createCinematicRenderer, createSkyCyclorama } from './assets/pe/ENGINE/three/cinematic-renderer.js';

const { aspect, width, height, isPortrait } = resolveAspectConfig();
const cinematic = createCinematicRenderer(document.getElementById('world'), {
  width,
  height,
  bloomThreshold: 1.05,
  bloomStrength: 0.12,
});
const sky = createSkyCyclorama();
cinematic.scene.add(sky.mesh);
```
- Use `?aspect=16:9` (or set `data-width="1920" data-height="1080"` in `index.html` and `hyperframes.json`) for horizontal YouTube documentaries.
- Default `9:16` (`1080×1920`) remains active for YouTube Shorts / Instagram Reels.

### B. Studio Softbox Reflections & Machined Cutaways
```js
import { createBeveledRingGeo, HelicalWindingCurve, createStrutBatcher, addHexBolt } from './assets/pe/ENGINE/three/machined-geometry.js';

cinematic.registerStudioSoftbox('studio_softbox');
lighting.apply('studio_softbox_engineering');
```
- Never use raw `BoxGeometry` or floating `TorusGeometry` rings for turbines, generators, transformers, or pylons.
- Use `HelicalWindingCurve` + `TubeGeometry` for continuous copper coils, `createBeveledRingGeo` for rotor discs/flanges, `createPorcelainBushingGeo` for HV insulators, and `createStrutBatcher` (`InstancedMesh`) for steel lattice trusses.

### C. Deterministic Motion & Multi-Act Scene Resolution
```js
import { resolveScene, fbm2D, spring, createRng } from './assets/pe/ENGINE/animation/easing-core.js';

const { index, progress } = resolveScene(t, SCENES);
```
- Always use `createRng(seed)` and `fbm2D` / `noise2D` — never `Math.random()` or `Date.now()`.

### D. Multi-Mode Documentary Transitions
```js
import { createSceneTransitions } from './assets/pe/ENGINE/transitions/scene-transitions.js';

const transitions = createSceneTransitions(
  document.getElementById('wipe-overlay'),
  [
    { time: 2.2, duration: 0.28, mode: 'shutter' },
    { time: 4.3, duration: 0.24, mode: 'flash', color: '#F5F3EE', peak: 0.52 },
  ],
  { shutterEl: document.getElementById('shutter-overlay') }
);
```

### E. Pre-Render Quality Gate
```powershell
node PREMIUM_EXPLAINS/ENGINE/quality-control/scene-qa-gate.mjs <episode-dir>
npx hyperframes check --json
```
- Inspect start, mid, and end PNGs before launching a full-length render.
