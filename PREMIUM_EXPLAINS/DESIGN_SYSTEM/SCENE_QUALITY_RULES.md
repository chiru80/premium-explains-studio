# SCENE QUALITY RULES — PRE-RENDER GATES (ENGINE 3.0)

Every scene in every `PREMIUM EXPLAINS` documentary must pass all 14 gates before full MP4 rendering:

1. **Recognizable Physical Subject:** A viewer watching with audio muted can identify *what* is happening in < 1.5 seconds.
2. **Atmospheric Sky & Ground Continuity:** No bare black/blue flat voids; outdoor scenes use `createSkyCyclorama` + `FogExp2` + `fbm2D` terrain; studio cutaways use `buildStudioSoftboxEnv`.
3. **Subject Illumination:** Main subjects read clearly at a glance; average frame luminance avoids crushed blacks and specular bloom blowout (`bloomThreshold >= 1.05`).
4. **FG / MG / BG Depth:** Foreground framing, middle-ground hero action, and background architectural context are all present, with zero foreground struts/pillars obstructing hero UI or lens.
5. **Material Diversity:** At least 3 distinct physically believable materials per scene (`createIndustrialMaterials` / `createPbrMaterials`).
6. **Machined Engineering Geometry (No Primitive Substitution):** Industrial equipment uses `createBeveledRingGeo`, `HelicalWindingCurve`, `createPorcelainBushingGeo`, `createStrutBatcher`, `addHexBolt`, or CC0 GLTF assets—never bare boxes/toruses standing in for turbines, coils, or towers.
7. **Topic-Specific Visual Vocabulary:** Props and sets belong exclusively to the documentary topic.
8. **Purposeful Camera Move & Lens Discipline:** Telephoto macro (`22°–29°` FOV) for mechanical cutaways, medium-wide (`30°–38°`) for establishing/corridors, with optional subtle `noise2D` breathing drift (`driftAmp`).
9. **Editorial Typography Variety:** Section headers adapt cleanly to shot composition—no identical repetitive box stamped in all scenes.
10. **Safe-Zone & Collision Discipline:** Key action stays inside safe zones (`9:16` `x:72..1008, y:140..1700` / `16:9` `x:96..1824, y:72..988`); 3D plaques/HUD pills NEVER collide with Telugu subtitles (`top: 1465px` in 9:16).
11. **Telugu Rendering Verification:** Snapshots inspected visually to confirm zero overlapping lines, crisp `Noto Sans Telugu` glyphs, and strong contrast scrims.
12. **Deterministic Frame Contract:** Zero `Math.random()` or `Date.now()` in `renderAt(t)` or scene animators; use `createRng(seed)`, `noise2D`, `fbm2D`, `spring`.
13. **Dual-Aspect Verification:** Verify `1080×1920` (9:16) and `1920×1080` (16:9) layouts via `hyperframes check` and `scene-qa-gate.mjs`.
14. **Technical Compliance:** `H.264 + AAC 48 kHz`, `30 FPS`, `~ -14 LUFS`, exact duration match, and contact-sheet inspection.
