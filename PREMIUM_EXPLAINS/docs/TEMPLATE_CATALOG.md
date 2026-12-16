# PREMIUM EXPLAINS — REUSABLE VISUAL TEMPLATE CATALOG

All templates and documentary role presets below are inspected, deterministic (`zero Math.random / Date.now`), and selectable automatically via `ENGINE/templates/template-selector.js`.

## 1. Documentary Role Presets (`DESIGN_SYSTEM/SCENE_PRESETS.json`)

| Role Key | Narrative Purpose | Lighting Preset | Camera Move | Transition |
| :--- | :--- | :--- | :--- | :--- |
| `opening_hook` | Curiosity paradox (`0.0–3.5s`) | `studio_product` | `dolly_in` (`42°→36°`) | `obsidian` |
| `main_documentary_scene` | Grounded real location | `golden_industrial_daylight` | `wide_establishing` (`38°→34°`) | `shutter` |
| `3d_object_explanation` | Hero device/machine close-up | `studio_softbox_engineering` | `product_orbit` (`34°→30°`) | `flash` |
| `technical_cutaway` | Internal cutaway mechanism | `studio_softbox_engineering` | `macro_telephoto` (`28°→24°`) | `shutter` |
| `geographic_visualization` | Map, country grid, transport route | `cool_datacenter` | `aerial_tracking` (`40°→35°`) | `iris` |
| `data_visualization` | Ranked stats, voltage/speed charts | `studio_product` | `locked_editorial` (`35°`) | `shutter` |
| `comparison_scene` | Before/After, Q&A vs Agent contrast | `studio_softbox_engineering` | `split_pan` (`39°→37°`) | `flash` |
| `dramatic_transition` | Risks, failure alert, safety rule | `warm_shop` | `punch_in` (`40°→34°`) | `flash` |
| `conclusion` | Takeaway or audience poll CTA | `golden_industrial_daylight` | `slow_pullback` (`36°→42°`) | `obsidian` |
| `brand_outro` | PE Emblem + tagline endcard | `studio_softbox_engineering` | `locked_editorial` (`40°`) | `obsidian` |

## 2. Domain Templates (`TEMPLATES/` + `ENGINE/`)

- **`engineering-cutaway`** (`machined-geometry.js`, `power-grid-v3.js`, `tech-neural-v3.js`): Turbines, synchronous generators, step-up transformers, silicon processor dies, optical conduits.
- **`isometric-infrastructure`** (`coastal-terrain-builder.js`, `distribution-grid-v3.js`): Power plants, cooling towers, EHV transmission corridors, railway tracks & signals, street distribution poles.
- **`technology`** (`tech-neural-v3.js`, `ASSETS/models/classic_laptop/`, animated 2K `CanvasTexture` browser/desktop UIs): AI agents, browsers, multi-app pipelines, cybersecurity guardrails.
- **`map-network-documentary`** (`ASSETS/geo/india-map-data.js`, `electron-flow.js`): National grids, state interconnections, regional transit routes.
- **`finance`** (`shop-env-v2.js`, `bank-env-v2.js`, `rbi-env-v2.js`): Retail QR stands, merchant counters, bank vault branches, RBI clearing settlements.
- **`kinetic-data-editorial`** (`ENGINE/typography/infographic-system.js`): `drawRankedBarChart`, `drawAnimatedCurveCard`, `drawComparisonSplitCard`, interactive polls.

## 3. Using `selectVisualTemplate` for Your Next Episode

```js
import { selectStoryboardTemplates } from './assets/pe/ENGINE/templates/template-selector.js';

const plan = selectStoryboardTemplates([
  { sceneId: '01', narration: 'రైలు సిగ్నల్ ఎలా పనిచేస్తుంది?', subject: 'Railway colour-light signal gantry', roleHint: 'hook' },
  { sceneId: '02', narration: 'ట్రాక్ సర్క్యూట్ కరెంట్ మార్పును గుర్తిస్తుంది', subject: 'Rail track axle circuit cutaway', roleHint: 'cutaway' },
]);
```
