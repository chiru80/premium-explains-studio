# PREMIUM EXPLAINS — Episode 06 (`AI Voice Cloning Scams`)
# Retention & Cinematic Visual Rebuild Report (`V2`)

---

## 1. Competitor Visual Analysis Report (Storytelling Principles Only)

We inspected both supplied competitor reference MP4s via `ffprobe` metadata extraction and full-duration visual contact sheets generated at [comp1_sheet.jpg](file:///c:/Users/HP/Desktop/3D%20Videos/PREMIUM_EXPLAINS_VOICE_CLONING/RENDER/ref_analysis/comp1_sheet.jpg) and [comp2_sheet.jpg](file:///c:/Users/HP/Desktop/3D%20Videos/PREMIUM_EXPLAINS_VOICE_CLONING/RENDER/ref_analysis/comp2_sheet.jpg).

> **Note:** Engagement/view metrics were not supplied with the reference MP4s; all recommendations below are based strictly on their observable structural and editing techniques. No competitor scenes, characters, 3D models, layouts, graphics, branding, or audio were copied.

| Reference Video | Observed Specs | Core Visual Storytelling Principle | Key Techniques Adapted for Episode 06 (Original Execution) |
|---|---|---|---|
| Competitor Reference 1 | `115.73s` (`720×1280`, `30 FPS`, `33,965,984` bytes) | **Spatial Continuity:** Establishes the complete real-world environment and transitions purposefully through wide, elevated, interior, close-up phone, and follow-card perspectives while keeping captions locked (`#FF7A18` active word on bold white). | Keep **one consistent Indian protagonist (`Arjun`)** and **one consistent evening apartment living room** across Scenes 01, 04, 05, 06, and 09, alternating wide establish, macro phone, OTS, eye close-ups, and callback resolution instead of cutting to unrelated stock plates. |
| Competitor Reference 2 | `72.34s` (`720×1280`, `30 FPS`, `14,534,552` bytes) | **Technical Cutaway Continuity:** Opens on an exterior system, moves inside a detailed 3D cutaway of the *same* mechanism, isolates moving internal subcomponents with concise graphic labels (`CASSETTES`, `CORE CPU`, `STACKER`), and returns outside to close the story loop. | Build an original **3-Layer Exploded 3D Acoustic Cutaway Studio** in Scene 03 (`1. HUMAN VOICE` studio mic -> `PITCH` / `TIMBRE` / `CADENCE` glass strata -> `AI · NO SPEAKER` synthetic output + dynamic analysis monitor), returning to Arjun's verified callback in Scene 09. |

---

## 2. Engine Root-Cause Fixes Discovered During Rebuild

Besides upgrading scenes, camera shots, and canvas UIs, inspection and automated `hyperframes check` runtime validation exposed three pre-existing engine wiring defects in `SOURCE/main.js`:
1. **`createSplineCameraRig.evaluate(..., { onFocus })` signature mismatch:** `continuous-rig.js` invokes `onFocus(tmpLook, activeSegment)`. Previous `main.js` expected `(seg)` as the first argument, so `seg.lighting` was always `undefined` and HDRI lighting/shadow presets (`warm_shop`, `cool_datacenter`, `studio_softbox_engineering`, `studio_product`, `noir_maquette`) never switched dynamically. Fixed to `onFocus: (_look, seg) => ...`.
2. **Camera FOV animation keys:** `continuous-rig.js` reads `fovFrom` / `fovTo`, whereas previous `main.js` defined `fovStart` / `fovEnd` (falling back to constant `42°`). Updated all 22 segments to `fovFrom` / `fovTo` for true focal-length push/pull variation.
3. **`createSceneTransitions` signature mismatch:** `scene-transitions.js` expects positional `(overlayEl, cuts, { shutterEl })` rather than an options object. Updated `main.js` to pass `(wipeEl, cuts, { shutterEl })` across all transition boundaries (`iris`, `shutter`, `flash`, `obsidian`).

---

## 3. Episode 06 Revised Storyboard (`22` Narration-Locked Shots)

Authoritative timeline & audio source: [narration_scene_map.json](file:///c:/Users/HP/Desktop/3D%20Videos/PREMIUM_EXPLAINS_VOICE_CLONING/AUDIO/narration_scene_map.json), [audio_analysis.json](file:///c:/Users/HP/Desktop/3D%20Videos/PREMIUM_EXPLAINS_VOICE_CLONING/AUDIO/audio_analysis.json), [STORYBOARD_V2.json](file:///c:/Users/HP/Desktop/3D%20Videos/PREMIUM_EXPLAINS_VOICE_CLONING/STORYBOARD_V2.json).  
Total duration preserved: **`134.233333s` (`4027` integer frames @ `30 FPS`, `1080×1920`)**.

| Shot ID | Scene | Time (`s`) | 3D Stage & Asset | Shot Type & Camera Move | Narration Purpose Covered |
|---|---|---|---|---|---|
| `S01_01` | 01 | `0.00–1.50` | Stage A (`scene01_worried.jpg` + `phoneA`) | Wide establishing push-in | Establish Arjun's living room before phone alert (`"ఒక్కసారి ఊహించండి..."`) |
| `S01_02` | 01 | `1.50–4.17` | Stage A (`phoneA` macro) | Macro phone close-up | Incoming `AMMA` ring filling frame (`"మీ అమ్మగారి గొంతుతోనే మీకు ఫోన్ వస్తుంది."`) |
| `S01_03` | 01 | `4.17–8.67` | Stage A (Phone + Arjun OTS) | OTS -> Pull-out widen | Active urgent call + money pressure (`"ఏదో అత్యవసర సమస్య..."`) |
| `S01_04` | 01 | `8.67–10.47` | Stage A (Arjun reaction) | Medium close-up dolly-in | Anxious questioning reaction (`"మీరు వెంటనే నమ్మేస్తారా?"`) |
| `S02_01` | 02 | `10.47–11.45` | Stage A (Freeze reveal) | Pattern-interrupt static freeze (`driftAmp: 0`) | Phone displays `"PAUSE · REAL VOICE?"` during `"కానీ ఒక్క నిమిషం ఆగండి."` |
| `S02_02` | 02 | `11.45–15.83` | Stage B (`x=18`) | Macro `ORIGINAL VOICE` bars | Focus on human voice source (`"ఆ గొంతు నిజంగా మీ అమ్మగారిదే కాకపోవచ్చు."`) |
| `S02_03` | 02 | `15.83–20.87` | Stage B (`x=18`) | Wide 3-stage pipeline orbit | Shows `ORIGINAL VOICE → AI PROCESSING → SYNTHETIC VOICE` + flowing tube |
| `S02_04` | 02 | `20.87–22.77` | Stage B (`x=18`) | Hero push onto synthetic wave | Cloned speech blue waveform highlighted (`"ఏఐ వాయిస్ క్లోనింగ్ అంటారు."`) |
| `S03_01` | 03 | `22.77–24.67` | Stage C (`x=36`) | Elevated wide studio cutaway | Establishes entire 3-station acoustic cutaway bay (`"అసలు ఇది ఎలా పనిచేస్తుంది?"`) |
| `S03_02` | 03 | `24.67–29.63` | Stage C (`x=36`) | Macro studio mic + wave rings | Highlights unique human vocal signature (`"మనిషి మాట్లాడేటప్పుడు..."`) |
| `S03_03` | 03 | `29.63–36.27` | Stage C (`x=36`) | Orbit across `PITCH` / `TIMBRE` / `CADENCE` plates | AI analysis extracting spectral features -> Monitor Step 2 readout |
| `S03_04` | 03 | `36.27–42.50` | Stage C (`x=36`) | Output speaker + wide monitor (`AI · NO SPEAKER`) | Shows synthetic audio emitted with zero human speaker present |
| `S04_01` | 04 | `42.50–45.00` | Stage D (`scene04_panic.jpg` + `DRAMATIZED EXAMPLE`) | Wide return to Arjun's living room | Spatial continuity return (`"ఇప్పుడు అసలు ప్రమాదం ఎక్కడుందో చూద్దాం."`) |
| `S04_02` | 04 | `45.00–54.90` | Stage D (`phoneD` `scam_urgent`) | OTS -> Tight push to `₹ 15,000` UI | Urgent countdown + pressure call (`"అత్యవసర పరిస్థితి..."`) |
| `S05_01` | 05 | `54.90–59.73` | Stage D (Arjun eye close-up) | Extreme close-up dolly-in | Reveals trusting emotion (`FAMILIAR VOICE → TRUST`) |
| `S05_02` | 05 | `59.73–63.73` | Stage D (`phoneD` `trust_panic_decision`) | Macro finger-to-PAY + `63.15s` freeze | Crimson panic tint + finger halting at `PAUSE BEFORE YOU TAP!` (`QUICK DECISION`) |
| `S06_01` | 06 | `63.73–71.77` | Stage F (`scene06_callback.jpg` + `pause_pay`) | Calm establish -> Left phone push | Arjun stops transfer (`HOLD · VERIFY FIRST`) |
| `S06_02` | 06 | `71.77–79.47` | Stage F (`end_call` -> `contacts_dial`) | Macro `END CALL` -> Pull back dialing Arjun | Actively hangs up spoofed call, opens `Amma (Saved) ★`, dials genuine number |
| `S06_03` | 06 | `79.47–88.03` | Stage F (`family_double_check` -> `lock_otp_pin`) | Medium verify -> Macro secret lock | Cross-checks `NAANNA`/`AKKA`, locks `UPI PIN`, `BANK OTP`, `PASSWORDS` |
| `S07_01` | 07 | `88.03–99.77` | Stage G (`x=108`) | Rising sweep from pedestals to monitor | Twin `REAL VOICE` vs `AI CLONE` 3D bars + `VOICE SIMILARITY ≠ VERIFIED IDENTITY` & fluctuating `<100%` detector meter |
| `S08_01` | 08 | `99.77–110.00` | Stage H (`x=126`) | Hero push on `1930` -> tilt to `cybercrime.gov.in` | Official cybercrime helpline & reporting portal (zero fake logos) |
| `S09_01` | 09 | `110.00–134.23` | Congrats Card (`110–120.7s`) -> Stage A (`scene09_relieved.jpg`, `120.7–125.8s`) -> Endcard (`125.8–134.23s`) | Completion pillars -> Smiling callback relief -> Brand outro | Learning checklist (`AI VOICE CLONING`, `HOW IT WORKS`, `HOW TO STAY SAFE`) + `"అభినందనలు!"` + `"గొంతును కాదు... గుర్తింపును నిర్ధారించుకోండి!"` + `PREMIUM EXPLAINS — UNDERSTAND BEYOND HEADLINES` |

---

## 4. Character & Environment Continuity Summary

Verified against [CHARACTER_CONTINUITY.md](file:///c:/Users/HP/Desktop/3D%20Videos/PREMIUM_EXPLAINS_VOICE_CLONING/CHARACTER_CONTINUITY.md) and inspected across Scenes 01, 04, 05, 06, and 09:
- **Protagonist (`Arjun`):** Same ~42-year-old South Indian man with subtle salt-and-pepper short hair, trim stubble, gold-rimmed rectangular glasses, navy cotton button-down shirt (rolled sleeves), and charcoal trousers across [scene01_worried.jpg](file:///c:/Users/HP/Desktop/3D%20Videos/PREMIUM_EXPLAINS_VOICE_CLONING/SOURCE/assets/scenes/scene01_worried.jpg), [scene04_panic.jpg](file:///c:/Users/HP/Desktop/3D%20Videos/PREMIUM_EXPLAINS_VOICE_CLONING/SOURCE/assets/scenes/scene04_panic.jpg), [scene06_callback.jpg](file:///c:/Users/HP/Desktop/3D%20Videos/PREMIUM_EXPLAINS_VOICE_CLONING/SOURCE/assets/scenes/scene06_callback.jpg), and [scene09_relieved.jpg](file:///c:/Users/HP/Desktop/3D%20Videos/PREMIUM_EXPLAINS_VOICE_CLONING/SOURCE/assets/scenes/scene09_relieved.jpg).
- **Environment:** Same warm evening Indian middle-class living room (charcoal fabric sofa, brass table lamp glow, framed family photographs in soft background depth).
- **Prop (`FlagshipPhoneV2`):** Same titanium smartphone model across every phone screen interaction (`Stage A`, `D`, `F`, `H`).
- **Separate Technical Domain (`Stages B, C, G, H`):** Obsidian `#101216`, Midnight Navy `#142238`, Electric Blue `#3B82F6`, Champagne Gold `#D6B779`, Warm White `#F5F3EE`, cleanly differentiated from the domestic living room lighting.

---

## 5. Before / After Comparison (`V1` vs `V2`)

Visual proof: [FINAL_CONTACT_SHEET.png](file:///c:/Users/HP/Desktop/3D%20Videos/PREMIUM_EXPLAINS_VOICE_CLONING/RENDER/FINAL_CONTACT_SHEET.png) (`V1` Baseline) vs [FINAL_CONTACT_SHEET_V2.png](file:///c:/Users/HP/Desktop/3D%20Videos/PREMIUM_EXPLAINS_VOICE_CLONING/RENDER/FINAL_CONTACT_SHEET_V2.png) (`V2` Upgraded).

| Metric / Aspect | V1 Baseline (`PREMIUM_EXPLAINS_EP06_VOICE_CLONING.mp4`) | V2 Rebuild (`PREMIUM_EXPLAINS_EP06_VOICE_CLONING_V2.mp4`) |
|---|---|---|
| **Resolution / FPS / Duration** | `1080×1920`, `30 FPS`, `4027` frames (`134.233333s`) | `1080×1920`, `30 FPS`, `4027` frames (`134.233333s`) |
| **File Size / Overall Bitrate** | `65,919,793` bytes (`~62.87 MiB`), `3,928,669` bps | `85,540,443` bytes (`~81.58 MiB`), `5,098,014` bps |
| **Audio Loudness (Verified `ebur128`)** | Unchanged ElevenLabs audio source | `-13.3 LUFS` integrated, `2.4 LU` LRA, `-1.0 dBFS` true peak |
| **Protagonist Continuity** | Primitive sphere/capsule geometric figurine (`01` & `09`) | Consistent photorealistic protagonist `Arjun` & living room (`01`, `04`, `05`, `06`, `09`) |
| **Camera Shot Variety** | 8 static single-segment drifts | **22 narration-locked shots** (wide, macro, OTS, eye close-up, cutaway orbit, freeze interrupts) |
| **Scene 02 Pattern Interrupt** | Immediate jump to lone glowing ring + sphere | Phone `PAUSE · REAL VOICE?` freeze hold -> macro waveform -> 3-stage labeled neural flow |
| **Scene 03 Technical Cutaway** | Single static monitor held for `19.73s` | Interactive 3-station exploded studio (`Mic` -> `PITCH/TIMBRE/CADENCE` glass strata -> `AI · NO SPEAKER` output + 4-phase monitor) |
| **Scene 05 Psychology** | Blank pause without UI progression | Eye close-up (`TRUST`) -> crimson panic -> macro finger stopping above `SEND MONEY NOW` (`PAUSE BEFORE YOU TAP!`) |
| **Scene 06 Protection (`24.3s`)** | Static `4-step` checklist card + floating green octahedron | 5 real-time interactive screens (`HOLD · VERIFY FIRST`, `END CALL`, `Amma (Saved) ★`, `NAANNA/AKKA Check`, `UPI PIN/OTP/Password Lock`) paired with calm Arjun; green diamond removed |
| **Scene 07 Detection Limits** | Single text slide monitor | Twin 3D `REAL VOICE` vs `AI CLONE` oscillating bars + `VOICE SIMILARITY ≠ VERIFIED IDENTITY` + live uncertain percentage gauge |
| **Captions & Timing** | Reference `#FF7A18` active / `#FFFFFF` bold (`89` cues) | Preserved intact (`89` cues mapped `0.00s`–`134.417s` in [SUBTITLES_V2.srt](file:///c:/Users/HP/Desktop/3D%20Videos/PREMIUM_EXPLAINS_VOICE_CLONING/SUBTITLES_V2.srt) & [caption_cues_v2.json](file:///c:/Users/HP/Desktop/3D%20Videos/PREMIUM_EXPLAINS_VOICE_CLONING/AUDIO/caption_cues_v2.json)) |

---

## 6. Automated Pre-Render & Post-Render Quality Control Results

### Pre-Render Checks
1. **Determinism QA Gate (`scene-qa-gate.mjs`):** `passed: true`, `violations: []` (zero `Math.random()` or `Date.now()` usage).
2. **HyperFrames Automated Audit (`npx hyperframes check --json` — Report `0216ef57-3346-4ed5-a651-54314dad0e41`):**
   - `ok: true` (`596` samples checked across full `134.233s` timeline)
   - `lint`: `ok=True`, `err=0`, `warn=0`
   - `runtime`: `ok=True`, `err=0`, `warn=0`
   - `motion`: `ok=True`, `err=0`, `warn=0`
   - `contrast`: `ok=True`, `err=0`, `warn=0`
   - `audio`: `ok=True`, `err=0`, `warn=0`
   - `layout`: `ok=True`, `err=0`, `warn=13` (advisory safe-zone edge margin hints for TikTok/Reels/Shorts pill placement)
   - `craft`: `ok=True`, `err=0`, `warn=12` (advisory fast-spoken single Telugu word readability notices tied directly to fast ElevenLabs delivery pacing, which was preserved verbatim at `1.0x`)

### Post-Render Verification (`PREMIUM_EXPLAINS_EP06_VOICE_CLONING_V2.mp4`)
- **Video Stream:** `h264` (`High`, `yuv420p`, `bt709`), `1080×1920` (`9:16`), `30/1 fps`, `4027` frames (`134.233333s` exact).
- **Audio Stream:** `aac` (`LC`), `48000 Hz`, stereo, `-13.3 LUFS`, `-1.0 dBFS` true peak.
- **Black-Frame Check (`ffmpeg blackdetect=d=0.05:pix_th=0.10`):** Only `1` intentional `0.0667s` (`2`-frame) iris transition midpoint at `11.533–11.600s`; zero unintended blackouts.
- **Freeze-Frame Check (`ffmpeg freezedetect=n=0.002:d=1.5`):** Zero unintended static sections during `0.00–110.00s` and `120.70–125.80s`; static intervals detected strictly during static `#congrats-card` (`111.3–120.37s`) and `#brand-endcard` (`127.63–132.37s`) subtitle holds.
- **Visual Contact Sheet Inspection:** Inspected full 48-tile rendered sheet (`FINAL_CONTACT_SHEET_V2.png`) from `00:00:00.000` to `00:02:11.434`. All labels (`ORIGINAL VOICE`, `AI PROCESSING`, `SYNTHETIC VOICE`, `1. HUMAN VOICE`, `PITCH`, `TIMBRE`, `CADENCE`, `AI · NO SPEAKER`, `DRAMATIZED EXAMPLE`, `FAMILIAR VOICE → TRUST → PANIC → QUICK DECISION`, `1930`, `cybercrime.gov.in`, `"అభినందనలు!"`, `"గొంతును కాదు... గుర్తింపును నిర్ధారించుకోండి!"`) are unclipped, sharp, and legible above `#sub-wrap`.

---

## 7. Deliverables Index

1. **Competitor Visual Analysis Sheets:** `RENDER/ref_analysis/comp1_sheet.jpg`, `RENDER/ref_analysis/comp2_sheet.jpg` + Section 1 above
2. **Revised V2 Storyboard:** [STORYBOARD_V2.json](file:///c:/Users/HP/Desktop/3D%20Videos/PREMIUM_EXPLAINS_VOICE_CLONING/STORYBOARD_V2.json)
3. **Scene-to-Narration Timing Data:** [SCENE_TIMING_REPORT.md](file:///c:/Users/HP/Desktop/3D%20Videos/PREMIUM_EXPLAINS_VOICE_CLONING/SCENE_TIMING_REPORT.md) & [narration_scene_map.json](file:///c:/Users/HP/Desktop/3D%20Videos/PREMIUM_EXPLAINS_VOICE_CLONING/AUDIO/narration_scene_map.json)
4. **Character Continuity Sheet:** [CHARACTER_CONTINUITY.md](file:///c:/Users/HP/Desktop/3D%20Videos/PREMIUM_EXPLAINS_VOICE_CLONING/CHARACTER_CONTINUITY.md)
5. **Upgraded Final MP4 (V2):** [PREMIUM_EXPLAINS_EP06_VOICE_CLONING_V2.mp4](file:///c:/Users/HP/Desktop/3D%20Videos/PREMIUM_EXPLAINS_VOICE_CLONING/RENDER/PREMIUM_EXPLAINS_EP06_VOICE_CLONING_V2.mp4) *(Baseline [PREMIUM_EXPLAINS_EP06_VOICE_CLONING.mp4](file:///c:/Users/HP/Desktop/3D%20Videos/PREMIUM_EXPLAINS_VOICE_CLONING/RENDER/PREMIUM_EXPLAINS_EP06_VOICE_CLONING.mp4) preserved untouched)*
6. **Updated Subtitle SRT:** [SUBTITLES_V2.srt](file:///c:/Users/HP/Desktop/3D%20Videos/PREMIUM_EXPLAINS_VOICE_CLONING/SUBTITLES_V2.srt)
7. **Updated Caption Timing Data:** [caption_cues_v2.json](file:///c:/Users/HP/Desktop/3D%20Videos/PREMIUM_EXPLAINS_VOICE_CLONING/AUDIO/caption_cues_v2.json) & [caption-cues.js](file:///c:/Users/HP/Desktop/3D%20Videos/PREMIUM_EXPLAINS_VOICE_CLONING/SOURCE/caption-cues.js)
8. **New Dense V2 Contact Sheet:** [FINAL_CONTACT_SHEET_V2.png](file:///c:/Users/HP/Desktop/3D%20Videos/PREMIUM_EXPLAINS_VOICE_CLONING/RENDER/FINAL_CONTACT_SHEET_V2.png)
9. **Before / After Comparison:** [FINAL_CONTACT_SHEET.png](file:///c:/Users/HP/Desktop/3D%20Videos/PREMIUM_EXPLAINS_VOICE_CLONING/RENDER/FINAL_CONTACT_SHEET.png) vs [FINAL_CONTACT_SHEET_V2.png](file:///c:/Users/HP/Desktop/3D%20Videos/PREMIUM_EXPLAINS_VOICE_CLONING/RENDER/FINAL_CONTACT_SHEET_V2.png) + Section 5 above
10. **Final Visual QA & Rebuild Report:** [PREMIUM_EXPLAINS_EP06_RETENTION_AND_VISUAL_REBUILD_REPORT.md](file:///c:/Users/HP/Desktop/3D%20Videos/PREMIUM_EXPLAINS_VOICE_CLONING/PREMIUM_EXPLAINS_EP06_RETENTION_AND_VISUAL_REBUILD_REPORT.md)
