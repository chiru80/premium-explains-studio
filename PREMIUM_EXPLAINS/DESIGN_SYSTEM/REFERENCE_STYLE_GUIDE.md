# PREMIUM EXPLAINS — REFERENCE REEL REVERSE-ENGINEERING & ENGINE 2.5 STYLE GUIDE

**Reference Source:** `https://www.instagram.com/reel/Dg62yyHAZXG/` (inspected directly via uploaded MP4 `media_1797333850011_0cd45831.mp4`)  
**Technical Specs (`ffprobe` + `loudnorm`):** `720 × 1280` (`9:16`), `30/1 FPS` (`2873` frames, `95.808s`), H.264 + AAC Stereo `48 kHz`, `-14.11 LUFS` integrated, `-1.28 dBTP` true peak, `2.40 LU` LRA.  
**Inspected Frame Set:** 96 sequential `1 FPS` frames extracted across `00:01–01:36` (`scratch/ref_inspect/sheet_01.jpg` through `sheet_04.jpg`).

---

## 1. Phase 1 & 2 — Scene-by-Scene Visual Breakdown (`00–96s`)

| Timestamp Range | Beat / Story Function | Visual Action & Camera Choreography | Motion & Graphic Devices |
| :--- | :--- | :--- | :--- |
| **`00:00–00:10s`** | **Hook — Scale & Weight Problem** (`"Meeru ee ship repair cheyyaalanukuntaaru..."`) | Elevated 3/4 wide harbor establishing shot: bulk cargo vessel moored beside blue warehouse sheds, green hills behind. Crane swings into side -> slow forward glide -> close tracking pan over deck (`09–11s`). | Real daylight sky, water ripples, live crane jib swing, tugboat alongside. Zero top title boxes. |
| **`00:11–00:17s`** | **Mechanism Intro — Excavation** (`"samudhram pakkana, gunta thavvi..."`) | Continuous flight from moored ship across quay wall straight down into a rectangular coastal excavation pit (`12–17s`). Yellow excavators dig while concrete walls rise out of the trench bottom (`14–17s`). | Synchronized construction growth (`staggered walls/ramps`) + multi-vehicle excavation animation inside one contiguous terrain. |
| **`00:18–00:24s`** | **Caisson Sea Gate & Basin Flood** (`"pedda water tight gate pedathaaru..."`) | Camera pans across the newly built dry-dock entrance as a sliding watertight gate moves shut (`20–21s`) and ocean water floods/fills the basin (`23–24s`). | Physical cause-and-effect motion synchronized directly with Telugu verbs (*pedathaaru*, *nimpi*). |
| **`00:25–00:31s`** | **Vessel Entry & Gate Closure** (`"ship ni lopaliki theesukochhi..."`) | Bulk carrier glides smoothly inside the flooded dock basin assisted by tugboat (`25–26s`), gate slides closed behind stern (`27s`), water pumps drain level downward (`28–31s`). | Crisp shadow cast from hull onto concrete dock steps; continuous crane gantry backdrop. |
| **`00:32–00:36s`** | **Scale Contrast Plunge** (`"floor meedha koorchunte..."`) | Camera plunges rapidly down into the drained concrete basin directly underneath the towering rust-red overhanging stern, revealing a `1.8m` blue-coveralls engineer waving up (`34–36s`). | Dramatic foreground ceiling mass (hull bottom) + micro human scale figure (`1.8m` vs `~15m` stern) -> instant emotional scale payoff. |
| **`00:37–00:43s`** | **Sequential Keel Blocks Build** (`"Veetine keel blocks antaaru..."`) | Clean camera reposition down the dry-dock trench floor; heavy concrete/timber keel blocks appear sequentially row-by-row (`39–42s`) along the centerline with dust puffs. | Sequenced wave stagger reveal (`stagger`) matching narration cadence. |
| **`00:44–00:52s`** | **Instability Demonstration -> Bilge Support** (`"origipovachhu kadhaa..."`) | Straight-on stern elevation: ship balances centrally, tips dangerously left-to-right (`46–47s`), corrects vertical, side bilge blocks pop in (`48–49s`), and twin harbor winches pull taut steel mooring cables (`50–52s`). | Pedagogical physics demonstration inside the exact same 3D environment instead of switching to an abstract diagram slide. |
| **`00:53–01:02s`** | **Water Draining & Load Transfer** (`"appativaraku neellu mosthunna ship baruvu..."`) | Rear tracking shot as water level sinks (`54–62s`): upward cyan-white arrows (`↑ ↑ ↑`) under waterlines illustrate hydrostatic buoyancy while golden downward arrows (`↓ ↓`) appear as weight settles cleanly onto keel blocks (`62s`). | Sparse, high-clarity world-space directional arrows placed directly next to the physical load — zero heavy dark boxes. |
| **`01:03–01:12s`** | **Under-Hull Maintenance** (`"damage aina steel plates ni maarchi..."`) | Low-angle under-hull tracking shot beside orange scissor lifts (`64–72s`): crews cut/weld sparks shower down onto dock floor (`64–68s`), inspect bronze propeller, and spray fresh anti-fouling paint (`69–71s`). | Live particle spark showers, scissor lift motion, crew props giving dense mechanical life. |
| **`01:13–01:24s`** | **Re-Flooding & Departure** (`"valves open chesi... bayataki pampisthaaru"`) | Close stern sea-valve white water-foam surge (`73–74s`), basin water rises, `↑` arrows show hull lifting off blocks (`79s`), gate opens (`82s`), vessel sails out cleanly (`83–84s`). | Complete full-circle visual symmetry returning vessel to open water. |
| **`01:25–01:36s`** | **Geographic Reveal & CTA** (`"Vizag loni Hindustan Shipyard..."`) | Sweeping elevated crane pullback revealing the full coastal harbor, dry dock, warehouses, hillside greenery, and docked fleet (`85–95s`) with minimal top-center channel badge + clean follow CTA icons. | Wide contextual reveal tying engineering explanation back to real Indian geography. |

---

## 2. Phase 2 & 3 — Deep Visual Analysis & Permanent Reference Style Guide

### A. Overall Visual Style & Rendering Principles
- **Mixed Documentary CGI Aesthetic:** Naturalistic outdoor 3D world with stylized-realistic industrial textures (`matte weathered concrete`, `corrugated warehouse roofing`, `terracotta marine hull paint`, `vegetated hills`, `animated reflective water`).
- **Why It Feels Premium:**
  1. **Zero Void Isolation:** Objects never float in pitch-black empty studios. Every scene exists on continuous terrain, water, concrete, or interior rooms under a real sky dome and atmospheric haze (`FogExp2`).
  2. **Human-Scale Contrast:** Placing tiny `1.8m` safety-gear workers next to mega-structures immediately communicates industrial grandeur without text.
  3. **In-World Physics Storytelling:** Concepts (tipping instability, buoyancy arrows, keel-block sequence, welding sparks) play out directly on the real 3D geometry rather than external slides.

### B. Frame Composition Rules (`9:16` Vertical)
- **Strict 3-Plane Layering:** Foreground frame mass or leading conductor/shoreline -> Midground primary engineering action centered cleanly at `35%–62%` vertical height -> Background environmental horizon (`hills`, `sky gradient`, `warehouse sheds`) occupying top `15%–32%`.
- **Uncluttered Top Frame:** No heavy rectangular header banners or multi-line boxes obstructing the upper 20% of the canvas. Let sky, cranes, towers, or hills breathe cleanly above the action.
- **Subtitle Safe Floor:** Keep primary mechanical action above `y ≈ 1380px`; place unboxed active-highlighted Tenglish captions at `y ≈ 1465px` with zero opaque backing bar.

### C. Camera Choreography & Transitions (`CAMERA PRESETS`)
1. **Continuous Terrain Flight (`spline_flight`):** Multi-point `CatmullRomCurve3` camera + look-target paths linking macro overview to close-up detail inside one contiguous world (`0–17s`, `85–95s`).
2. **Scale Plunge (`plunge_reveal`):** Rapid smooth descent from eye/aerial level into an enclosed pit or under an overhang alongside a human figure (`31–36s`).
3. **Axial Symmetry Elevation (`axial_elevation`):** Dead-level orthogonal/low-perspective lock to clearly show mechanical balance, tipping angles, or load distribution (`44–52s`).
4. **Under-Machine Dolly Track (`under_rig_track`):** Tight creeping dolly moving laterally past active tooling, sparks, or rotating shafts (`64–72s`).
5. **Matched Cuts Without Black Fades (`matched_cut`):** Prefer seamless continuous flights or crisp 0-frame matched action cuts on narration pauses over dark opacity wipes (`wipe-overlay` obsidian dips feel like slideshow breaks).

### D. Lighting, Materials & Atmosphere
- **Daylight Exterior Key + Sky Bounce:** Warm directional sunlight (`#FFF0D4`, `keyInt: 2.8–3.2`) casting soft `2048×2048` shadows dynamically centered on the active camera subject, paired with cool sky hemisphere fill (`#BFD8FF`), distant atmospheric haze (`FogExp2`), and real IBL reflections.
- **Architectural Wall Dissolution Cutaways:** Reveal internal machinery (turbines, switchboards, transformers) by **sliding/dissolving the exterior cladding wall of the SAME building in place** (`opacity/scale slide`) instead of cutting to an ungrounded dark box!

### E. Typography, Graphics & Pacing
- **Captions:** Centered bottom `2–3` word unboxed Tenglish phrases (`46px` Inter `800`, white `#FFFFFF` with soft drop shadow and bright orange `#FF7A18` active spoken word).
- **World-Space Telemetry Arrows (`↑`, `↓`, `↻`):** Sparse, bold directional vector arrows (`#93C5FD` cyan / `#D6B779` champagne gold) floating directly beside active physical elements for 2–4 seconds instead of text-heavy info cards.
- **Pacing:** `5–10s` average major camera beat with continuous sub-beat motion (`1–2s` staggered reveals, moving vehicles, rising water/steam, rotating rotors). Never hold a motionless still frame for `> 1.0s`.

---

## 3. Phase 4 — Gap Audit vs Current `PREMIUM EXPLAINS` Engine (`2.0 / 3.0`)

Inspected modules: `ENGINE/camera/camera-presets.js`, `ENGINE/lighting/lighting-presets.js`, `ENGINE/transitions/scene-transitions.js`, `ENGINE/typography/editorial-hud.js`, `ENGINE/environments/power-grid-v2.js`, `ENGINE/environments/power-grid-v3.js`, and `PREMIUM_EXPLAINS_ELECTRICITY/SOURCE/main.js`.

| Area | Current Engine (`2.0 / 3.0`) Limitation | Required Permanent Engine 2.5 Fix |
| :--- | :--- | :--- |
| **Scene Continuity** | `showGroup(sceneA) -> obsidian fade wipe -> showGroup(sceneB)` swaps 12 isolated mini-stages, creating discontinuous teleportation. | **`ENGINE/camera/continuous-rig.js` (`createSplineCameraRig`)** + unified multi-beat world segments (interior -> exterior -> valley -> plant -> live cutaway). |
| **Sky & Horizon Void** | `createLightingV2` sets flat `scene.background` color without engaging `createSkyCyclorama` in environments, leaving black/flat horizons on closeups & map shots. | **`ENGINE/environments/coastal-terrain-builder.js`** integrating `createSkyCyclorama`, `fbm2D` procedural hills, instanced foliage trees, animated river water, and distant industrial structures. |
| **Fixed Shadow Box** | `lighting-presets.js` hardcodes shadow frustum `-12..+12` at `(0,0,0)`; cameras traveling `>15m` lose shadows completely. | Add `setShadowFocus(x, y, z, halfExtent)` on `createLightingV2` so crisp directional shadows track every continuous camera flight. |
| **Scale Comprehension** | Machinery (cooling towers, turbines, pylons) appears miniature or tabletop because there are no human-scale anchors nearby. | Add reusable **`createScaleWorkerGroup(THREE)`** (`1.8m` safety-vest/helmeted engineers & maintenance figures) placed accurately on aprons & walkways. |
| **Top HUD Clutter** | Large `#editorial-layer` multi-line title blocks occupy the top `150–320px` continuously on every scene (`ed-01`..`ed-13`). | Default to **unobstructed upper canvas** for Engine 2.5 cinematic shots + **`ENGINE/typography/spatial-callouts.js`** for concise corner micro-badges & 3D world-space force/torque arrows. |
| **Cutaway Reveals** | Internal scenes (Generator/Turbine) cut from exterior daylight directly to an unlit dark interior box. | **In-World Cutaway Controller** (`setCutawayReveal(group, p)`): camera tracks smoothly toward the real turbine building while exterior cladding panels retract cleanly in-place. |
