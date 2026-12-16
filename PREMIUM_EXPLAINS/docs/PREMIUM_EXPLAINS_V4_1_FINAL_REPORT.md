# PREMIUM EXPLAINS V4.1 — Final Visual Polish, Telugu Sync & Optimization Report

**Date:** 2026-12-16  
**Engine Status:** **APPROVED — DEFAULT PRODUCTION ENGINE (V4.1)**  
**Validation Output:** [PREMIUM_EXPLAINS_AI_AGENTS_V4_1.mp4](file:///c:/Users/HP/Desktop/3D%20Videos/PREMIUM_EXPLAINS_AI_AGENTS_V4_VAL/RENDER/PREMIUM_EXPLAINS_AI_AGENTS_V4_1.mp4) (`109.60s`, `3288` frames, unaltered `1.0x` ElevenLabs Telugu narration)

---

## 1. Issues Fixed in V4.1

1. **Scene 04 (`34.5s` / `38.8s`) Left/Right Cropping Eliminated:**
   - **Root Cause:** Stage A's `0.92m` wide `32"` monitor sat at `z = -0.22m`, while Scene 04's previous camera (`z = 1.72 -> 1.48m`, `fov = 38° -> 36°`) yielded only `~0.67m` visible width on vertical `9:16` (`aspect = 0.5625`), cropping `"Operations Portal"` on the left (`~15 px`) and `"SANDBOX SESSION · ACTIVE"` on the right.
   - **Fix Applied:** Adjusted Scene 04 `posPoints` in [main.js](file:///c:/Users/HP/Desktop/3D%20Videos/PREMIUM_EXPLAINS_AI_AGENTS_V4_VAL/SOURCE/main.js) to `[[-0.08, 1.19, 2.28], [0.0, 1.17, 2.20], [0.05, 1.16, 2.15]]` with `fovStart: 41, fovEnd: 39`, giving full `~1.00m` horizontal span so the entire aluminum bezel, `"Operations Portal · Quick Order"`, `"+ NEW BOOKING"`, and `"ORDER #1041–1043"` sit unclipped with clean mobile safe margins.
   - **Before vs. After Visual Verification:** [v41_before_s04/contact-sheet.jpg](file:///c:/Users/HP/Desktop/3D%20Videos/PREMIUM_EXPLAINS_AI_AGENTS_V4_VAL/RENDER/v41_before_s04/contact-sheet.jpg) vs. [v41_after_s04/contact-sheet.jpg](file:///c:/Users/HP/Desktop/3D%20Videos/PREMIUM_EXPLAINS_AI_AGENTS_V4_VAL/RENDER/v41_after_s04/contact-sheet.jpg).

2. **HyperFrames QA Gate Re-Verified (`0` Errors, `0` Warnings):**
   - Report [a3cfc59d-0a3e-49ec-ada5-7bf9842f8ebd.json](file:///c:/Users/HP/Desktop/3D%20Videos/PREMIUM_EXPLAINS_AI_AGENTS_V4_VAL/SOURCE/.hyperframes/artifacts/checks/a3cfc59d-0a3e-49ec-ada5-7bf9842f8ebd.json) passed all gates: `lint: 0/0`, `runtime: 0/0`, `layout: 0/0`, `contrast: 42/42 (0 warn)`, `craft: 509 samples (0 warn)`, `audio: 0/0`.

---

## 2. Telugu Word-Level Synchronization & Verified Accuracy

- **Free Offline Acoustic Aligner Built:** Created [telugu_ctc_aligner.py](file:///c:/Users/HP/Desktop/3D%20Videos/PREMIUM_EXPLAINS/ENGINE/sync/telugu_ctc_aligner.py) using the locally cached `anuragshas/wav2vec2-large-xlsr-53-telugu` (68-token Telugu CTC model) paired with `torchaudio.functional.forced_align` bounded inside all `50` verified RMS speech islands of the unaltered `1.0x` voiceover (`narration_1x_val.wav`).
- **Measured Alignment Results (`187` total words, output saved in [telugu_alignment_report.json](file:///c:/Users/HP/Desktop/3D%20Videos/PREMIUM_EXPLAINS_AI_AGENTS_V4_VAL/AUDIO/telugu_alignment_report.json)):**
  - **`49 / 50` islands (`186` aligned words) verified** with linear CTC confidence **`mean_prob = 0.843` (`median = 0.905`)**.
  - **`1 / 50` island (`#28 "ఏఐ"` at `64.28–64.53s`) flagged automatically (`prob = 0.207 < 0.25`) and routed to `sentence_fallback`** — displaying steady phrase text in [telugu-subtitles.js](file:///c:/Users/HP/Desktop/3D%20Videos/PREMIUM_EXPLAINS/ENGINE/subtitles/telugu-subtitles.js) without premature jumping highlights.
  - **Measured Error Corrected vs. Old Heuristic:** Comparing verified Telugu CTC onsets against the prior `RMS + phonetic_weight()` estimator across `186` words showed **`MAE = 175.2 ms`**, **`P95 = 520.5 ms`**, and **`Max = 845.0 ms`** correction (e.g., catching real intra-island breath pauses like `6.96 -> 7.26s` in Island `#04` `"చేస్తే | ఎలా ఉంటుంది?"` so `"ఎలా"` no longer highlights early over silence).
  - **Premature-Jump Prevention:** Trimmed word onsets to `> -38 dB` speech attacks and removed early `-0.03s` lookahead in `telugu-subtitles.js` (`t >= w0 && t <= w1 + 0.025`).
- **Documented Telugu Alignment Limitations:** Because `wav2vec2-large-xlsr-53-telugu` is trained on native Telugu phonetics, English loanwords in Telugu script (`"ఏఐ"` `p=0.21–0.31`, `"ఓపెన్"` `p=0.23–0.39`) score lower than native Telugu words (`0.70–0.99`) and rely on neighbor word boundaries + automatic `sentence_fallback` gating when standalone confidence drops below `0.25`.

---

## 3. Render Performance Benchmark (Same Episode, Same Hardware)

Both runs executed on identical hardware (`Intel(R) Iris(R) Xe Graphics`, `7834 MB` host RAM triggering HyperFrames `low-memory-mode: 1 worker`, `1080×1920`, `30 FPS`, `3288` frames, `--quality high`):

- **Optimizations Applied (Zero Quality Loss):**
  1. Per-stage visibility culling (`stageA..stageF .visible` with `±0.45s` transition cushion) in [workstation-v4.js](file:///c:/Users/HP/Desktop/3D%20Videos/PREMIUM_EXPLAINS_AI_AGENTS_V4_VAL/SOURCE/scenes/workstation-v4.js).
  2. Skipped `~2,100+` off-screen `1600×1000` Canvas2D redraws and `6.4 MB` GPU texture uploads (`mainScreen.tex.needsUpdate`) when `stageA` is off-camera.
  3. Shared single `MeshPhysicalMaterial` (`getSharedAntiGlareGlass`) across all `10` studio monitors (`9` redundant physical shader compiles removed) + `renderer.compile(scene, camera)` pre-warm on boot.
  4. Skipped occluded `renderFrame()` calls once `#brand-endcard` covers `100%` of `#gl-canvas` (`t >= 107.35s`).

| Metric | V4 Baseline (`PREMIUM_EXPLAINS_AI_AGENTS_V4_VAL.mp4`) | V4.1 Optimized (`PREMIUM_EXPLAINS_AI_AGENTS_V4_1.mp4`) | Measured Delta |
| --- | :---: | :---: | :---: |
| **Total Wall Time** | `19m 32.1s` (`1172.1s`) | **`18m 24.6s` (`1104.6s`)** | **`-67.5s` (`-5.8%`)** |
| **Capture + Encode Phase** | `19m 20.7s` (`1160.65s`) | **`18m 13.7s` (`1093.72s`)** | **`-66.9s` (`-20.4 ms/frame`)** |
| **Throughput** | `2.83 fps` (`353.0 ms/frame`) | **`3.01 fps` (`332.6 ms/frame`)** | **`+0.18 fps`** |
| **Assemble Phase** | `3.6s` | **`1.8s`** | `-1.8s` |
| **Output Size** | `93,009,420` bytes (`88.7 MB`) | `91,421,947` bytes (`87.2 MB`) | Identical `1080×1920 @ 30fps` H.264/AAC |

**Honest Bottleneck Finding:** Eliminating off-screen 3D stages and Canvas2D work saved `~67s` cleanly; the remaining `~330 ms/frame` wall time is governed by HyperFrames' single-worker `Page.captureScreenshot` PNG IPC pipeline active when host RAM is `< 8192 MB`.

---

## 4. Dense 32-Frame Visual Review (All Scenes + Transitions)

Decoded **32 representative frames** directly from `PREMIUM_EXPLAINS_AI_AGENTS_V4_1.mp4` covering every scene start/mid AND all `10` inter-scene transitions (`t = 1.5s -> 108.6s`):
- [v4_1_dense_sheet_1.jpg](file:///c:/Users/HP/Desktop/3D%20Videos/PREMIUM_EXPLAINS_AI_AGENTS_V4_VAL/RENDER/v4_1_dense_sheet_1.jpg) (`t = 1.5s .. 49.5s`: Scenes `01–06`, including shutter `8.20s`, obsidian `17.08s`, flash `28.20s`, shutter `39.68s`, obsidian `46.25s`).
- [v4_1_dense_sheet_2.jpg](file:///c:/Users/HP/Desktop/3D%20Videos/PREMIUM_EXPLAINS_AI_AGENTS_V4_VAL/RENDER/v4_1_dense_sheet_2.jpg) (`t = 55.5s .. 108.6s`: Scenes `06–11` & Endcard, including amber flash `61.75s`, shutter `72.15s`, flash `80.92s`, obsidian `88.62s`, `94.88s`, endcard `107.15s` & `108.6s`).
- **Visual Audit Result:** All transitions clean, zero unintended dark gaps, Scene 04 unclipped, Scene 06 Silicon Core Cutaway + 4-Bay loop crisp, Scene 09 Daylight `StudioCove` distinct, Telugu captions readable everywhere inside safe zones. Minor non-blocking observation: at the deepest dolly end of Scene 07 (`67.5s`), faint outer-bezel text `"AI AGENT WORKSPACE"` slightly kisses the far-left frame margin while all risk items (`1 · WRONG CLICK`, `DELETE ALL X`, `2 · MISREAD`, `3 · PRIVACY`) remain completely inside frame.

---

## 5. Audio & Technical Stream Validation

- **Video / Audio Streams:** `1080 × 1920`, `30/1 FPS`, `3288` frames (`109.600000s`), `h264` + stereo `aac` `48,000 Hz`, `6,673,134 bps`.
- **Frame Integrity:** `blackdetect (d>=0.20s)`: **`0` black intervals**; `freezedetect (d>=2.5s)`: **`0` unintended freezes**.
- **Audio Mix & Intelligibility (`1.0x` unaltered speech):**
  - Voiceover (`narration_1x_val.wav`): `mean_volume = -17.8 dB`, `max_volume = -1.5 dB`
  - BGM / SFX (`sound-design.wav`): `mean_volume = -35.4 dB`, `max_volume = -16.3 dB` (**`17.6 dB` speech-over-music prominence**)
  - Final Mixed MP4: `mean_volume = -18.0 dB`, `max_volume = -1.5 dB`, `loudnorm`: **`-14.85 LUFS` integrated, `-1.45 dBTP` true peak, `2.20 LU` range** (zero clipping).

---

## 6. Regression Check & Reusable V4.1 Preset

- **Existing Production Videos Verified Untouched:**
  - [PREMIUM_EXPLAINS_ELECTRICITY_FINAL.mp4](file:///c:/Users/HP/Desktop/3D%20Videos/PREMIUM_EXPLAINS_ELECTRICITY/RENDER/PREMIUM_EXPLAINS_ELECTRICITY_FINAL.mp4): `82,306,684` bytes (`15-12-2026 20:25:09`)
  - [PREMIUM_EXPLAINS_AI_AGENTS_FINAL.mp4](file:///c:/Users/HP/Desktop/3D%20Videos/PREMIUM_EXPLAINS_AI_AGENTS/RENDER/PREMIUM_EXPLAINS_AI_AGENTS_FINAL.mp4): `61,126,986` bytes (`58.3 MiB`)
  - [PREMIUM_EXPLAINS_UPI_ENGINE2_FINAL.mp4](file:///c:/Users/HP/Desktop/3D%20Videos/PREMIUM_EXPLAINS_UPI/RENDER/PREMIUM_EXPLAINS_UPI_ENGINE2_FINAL.mp4): `81,861,505` bytes (`15-12-2026 11:36:18`)
- **Reusable V4.1 Episode Preset Verified:** Created [v4_1-episode-preset](file:///c:/Users/HP/Desktop/3D%20Videos/PREMIUM_EXPLAINS/TEMPLATES/v4_1-episode-preset/README.md) ([preset.config.json](file:///c:/Users/HP/Desktop/3D%20Videos/PREMIUM_EXPLAINS/TEMPLATES/v4_1-episode-preset/preset.config.json), [init_episode.py](file:///c:/Users/HP/Desktop/3D%20Videos/PREMIUM_EXPLAINS/TEMPLATES/v4_1-episode-preset/init_episode.py), `starter/index.html`, `starter/main.js`) and validated end-to-end smoke initialization (`scene-qa-gate.mjs`: `passed: true, violations: []`).

---

## 7. Standard Production Workflow (Default Engine: V4.1)

1. **Initialize Episode:** `python PREMIUM_EXPLAINS/TEMPLATES/v4_1-episode-preset/init_episode.py PREMIUM_EXPLAINS_<TOPIC> --title "..." --duration <SEC>`
2. **Prepare Unaltered `1.0x` Narration + Telugu CTC Sync:** Generate `narration_raw_1x.wav` (`-14 LUFS`, exact `1.0x`), run `telugu_ctc_aligner.py` (`wav2vec2-large-xlsr-53-telugu` + automatic `sentence_fallback`), and export `caption-cues.js` + `SUBTITLES.srt` + `scene-timings.js`.
3. **Build Scenes with V4.1 Optimizations:** Author `SOURCE/scenes/` via `selectStoryboardTemplates`, applying active-stage visibility culling (`stageX.visible`), shared PBR materials, `renderer.compile()`, and safe-zone checked CSS (`#sub-wrap top: 1120px; left: 145px; width: 635px`, `>= 28px` UI typography).
4. **Gate & Render:** Pass `node ./assets/pe/ENGINE/quality-control/scene-qa-gate.mjs`, `npx hyperframes check . --json` (`0` errors / `0` warnings), snapshot preflight, full `npx hyperframes render . -o ../RENDER/<FINAL>.mp4 --quality high`, and dense contact-sheet + FFmpeg AV audit.
