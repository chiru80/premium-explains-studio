# PREMIUM EXPLAINS V4.1 — Final Visual Polish, Telugu Sync & Render Optimization Report

**Date:** 2026-12-16  
**Status:** **APPROVED — V4.1 IS NOW THE DEFAULT PRODUCTION ENGINE**  
**Validated Output:** [PREMIUM_EXPLAINS_AI_AGENTS_V4_1_VAL.mp4](file:///c:/Users/HP/Desktop/3D%20Videos/PREMIUM_EXPLAINS_AI_AGENTS_V4_VAL/RENDER/PREMIUM_EXPLAINS_AI_AGENTS_V4_1_VAL.mp4) (`109.60s`, `3288` frames @ `30 FPS`, `1080×1920`, unaltered `1.0x` ElevenLabs Telugu narration)

---

## 1. Issues Fixed in V4.1

1. **Scene 04 Left-Edge Cropping Resolved:**
   - **Root Cause:** The 3D monitor (`0.92m` screen width + bezel at `z = -0.22`) exceeded the narrow horizontal FOV of the `9:16` portrait camera at `Z = 1.48–1.72` (`fov 36–38°`), clipping `"AI AGENT WORKSPACE"`, `"Operations Portal · Quick Order"` (~15 px on `"Op"`), and `"SANDBOX SESSION"`.
   - **Fix Applied:** Updated `s04` camera framing in [main.js](file:///c:/Users/HP/Desktop/3D%20Videos/PREMIUM_EXPLAINS_AI_AGENTS_V4_VAL/SOURCE/main.js#L101-L107) to `posPoints: [[-0.08, 1.19, 2.28], [0.0, 1.17, 2.20], [0.05, 1.16, 2.15]]` with `fovStart: 41, fovEnd: 39`, keeping the entire monitor bezel and all UI controls comfortably inside `9:16` boundaries.
   - **Before / After Verification:**
     - Before: [frame-00-at-34.5s.png](file:///c:/Users/HP/Desktop/3D%20Videos/PREMIUM_EXPLAINS_AI_AGENTS_V4_VAL/RENDER/v41_before_s04/frame-00-at-34.5s.png), [frame-01-at-38.8s.png](file:///c:/Users/HP/Desktop/3D%20Videos/PREMIUM_EXPLAINS_AI_AGENTS_V4_VAL/RENDER/v41_before_s04/frame-01-at-38.8s.png)
     - After: [frame-00-at-34.5s.png](file:///c:/Users/HP/Desktop/3D%20Videos/PREMIUM_EXPLAINS_AI_AGENTS_V4_VAL/RENDER/v41_after_s04/frame-00-at-34.5s.png), [frame-01-at-38.8s.png](file:///c:/Users/HP/Desktop/3D%20Videos/PREMIUM_EXPLAINS_AI_AGENTS_V4_VAL/RENDER/v41_after_s04/frame-01-at-38.8s.png), and final MP4 decoded frames (`34.5s`, `38.8s`).
   - **HyperFrames Check (`8346529c-2976-4689-ba97-aebf8a1f7ae1.json`):** `lint: 0/0, runtime: 0/0, layout: 0/0, contrast: 42/42 (0 warn), craft: 415 samples (0 warn), audio: 0/0`. `scene-qa-gate.mjs`: `passed: true, violations: []`.

2. **Telugu Word-Level Synchronization Upgraded (Offline CTC Forced Alignment):**
   - **Implementation:** Created [telugu_ctc_aligner.py](file:///c:/Users/HP/Desktop/3D%20Videos/PREMIUM_EXPLAINS/ENGINE/sync/telugu_ctc_aligner.py) using the locally cached `anuragshas/wav2vec2-large-xlsr-53-telugu` model + `torchaudio.functional.forced_align` bounded inside the 50 verified RMS speech islands, preserving `TELUGU_SCRIPT.md` as the authoritative transcript and `1.0x` audio untouched.
   - **Accuracy & Fallback Results:**
     - **`49/50`** speech islands (`186` words) achieved `ctc_word_verified` (`mean_prob >= 0.25`, `word_prob >= 0.05`, verified speech energy `> -40 dB`).
     - **`1/50`** island (`#28` standalone `"ఏఐ"`, `mean_prob = 0.207 < 0.25`) automatically fell back to `sentence_fallback` mode.
     - Measured timing error of the prior `RMS + phonetic_weight()` heuristic against CTC forced alignment across the `186` verified words: **`MAE = 175.2 ms`**, **`P95 = 520.5 ms`**, **`Max = 845.0 ms`**.
     - Updated [telugu-subtitles.js](file:///c:/Users/HP/Desktop/3D%20Videos/PREMIUM_EXPLAINS/ENGINE/subtitles/telugu-subtitles.js) and synced to `SOURCE/assets/pe/ENGINE/subtitles/telugu-subtitles.js`: strictly waits for verified word onset `w0` (no premature lead-in) and disables per-word jumping (`mode === 'sentence'`) on fallback cues.
   - **Honest Limitations:** Short 2-vowel loanwords like `"ఏఐ"` score lower CTC probability (`~0.21–0.31`) on `wav2vec2-large-xlsr-53-telugu`; standalone low-confidence islands intentionally fall back to stable sentence display rather than fabricating word timings.

---

## 2. Before / After Render Performance Benchmark

Measured on the exact same episode (`109.60s`, `3288` frames, `1080×1920`, `30 FPS`, `--quality high`), same hardware (`Intel Iris Xe` GPU, `7834 MB` RAM, HyperFrames `low-memory-mode` 1 worker screenshot capture):

| Metric | V4 Baseline (`PREMIUM_EXPLAINS_AI_AGENTS_V4_VAL.mp4`) | V4.1 Optimized (`PREMIUM_EXPLAINS_AI_AGENTS_V4_1_VAL.mp4`) | Delta |
| --- | :---: | :---: | :---: |
| **Total Render Time** | `19m 32.1s` (`1172.1s`) | **`17m 54.0s`** (`1074.0s`) | **`-98.1s` (`-8.4%`)** |
| **Capture + Encode Phase** | `19m 20.7s` (`1160.7s`) | **`17m 43.2s`** (`1063.2s`) | **`-97.5s` (`-8.4%`)** |
| **Effective Throughput** | `~2.80 fps` | **`~3.06 fps`** | **`+9.3%`** |
| **Output Size / Quality** | `93.0 MB`, `1080×1920`, `30 FPS`, `h264/aac` | `91.6 MB` (`87.4 MiB`), `1080×1920`, `30 FPS`, `h264/aac` | Identical visual/audio fidelity |

**Optimizations Applied (Zero Quality Loss):**
- Per-stage visibility culling (`stageA..stageF.visible` with `±0.45s` transition cushion) in [workstation-v4.js](file:///c:/Users/HP/Desktop/3D%20Videos/PREMIUM_EXPLAINS_AI_AGENTS_V4_VAL/SOURCE/scenes/workstation-v4.js#L759-L772).
- Gated `1600×1000` Canvas2D redraws & 6.4 MB GPU `tex.needsUpdate` uploads (`if (visA)`), `shaderB.setTime(t)` (`if (visB)`), and `chipCutaway.updateAtTime()` (`if (visE)`).
- Cached `activeShadowKey` in [main.js](file:///c:/Users/HP/Desktop/3D%20Videos/PREMIUM_EXPLAINS_AI_AGENTS_V4_VAL/SOURCE/main.js#L200-L227) to skip redundant `lighting.setShadowFocus()` projection matrix updates.
- **Note:** Remaining render time (~17.7 min) is bounded by HyperFrames single-worker `Page.captureScreenshot` IPC forced by `7834 MB < 8192 MB` host RAM (`--low-memory-mode`).

---

## 3. Full Visual & Audio QA Results

- **Dense 36-Frame Contact Sheet:** [v4_1_dense_contact_sheet.jpg](file:///c:/Users/HP/Desktop/3D%20Videos/PREMIUM_EXPLAINS_AI_AGENTS_V4_VAL/RENDER/v4_1_dense_contact_sheet.jpg) (covering all 11 scenes, transition boundaries, and key action beats).
  - Visual relevance to narration, scene continuity, camera framing (including Scene 04 uncropped `"Operations Portal"`), brand identity, `Noto Sans Telugu` legibility, safe zones, and lighting all verified **PASS**.
- **Video Stream & Integrity (`ffprobe` / `ffmpeg`):**
  - `91,608,169` bytes, `109.600000s`, `6,686,727 bps`, `h264` `1080×1920`, `30/1 fps`, `3288` frames (`0` dropped).
  - `blackdetect` (`d >= 0.25s`) & `freezedetect` (`d >= 2.8s`): **`0` events**.
- **Audio Quality (`ffmpeg loudnorm` / `volumedetect`):**
  - `aac`, `48,000 Hz`, stereo, unaltered `1.0x` ElevenLabs speech.
  - Integrated Loudness: **`-14.85 LUFS`**, True Peak: **`-1.45 dBTP`**, Loudness Range: **`2.20 LU`**, `mean_volume: -17.3 dB`, `max_volume: -1.5 dB` (zero clipping, speech clearly prominent over subtle underscore/Foley).
- **Existing Production Regression Check (Untouched):**
  - `PREMIUM_EXPLAINS_ELECTRICITY_FINAL.mp4`: `82,306,684` bytes — intact.
  - `PREMIUM_EXPLAINS_AI_AGENTS_FINAL.mp4`: `61,126,986` bytes — intact.

---

## 4. Reusable V4.1 Production Preset & Recommended Workflow

Established at [PREMIUM_EXPLAINS/TEMPLATES/v4_1-episode-preset/](file:///c:/Users/HP/Desktop/3D%20Videos/PREMIUM_EXPLAINS/TEMPLATES/v4_1-episode-preset/README.md) (`preset.config.json`, `init_episode.py`, `starter/index.html`, `starter/main.js`), bundling the brand design system, scene presets, template selector, Three.js environments/lighting/camera presets, `Noto Sans Telugu` subtitles, `telugu_ctc_aligner.py`, HyperFrames timeline bridge, render settings, and automated QA gates. Smoke-tested `init_episode.py` cleanly.

**Recommended Workflow for New Episodes:**
1. Initialize: `python PREMIUM_EXPLAINS/TEMPLATES/v4_1-episode-preset/init_episode.py <EPISODE_DIR> --title "<Title>" --duration <SEC>`
2. Add unaltered `1.0x` narration + `TELUGU_SCRIPT.md`, detect RMS islands, and run `telugu_ctc_aligner.py` (`voice_clone\.venv\Scripts\python.exe`).
3. Build episode scenes in `SOURCE/`, run `npx hyperframes check . --json` (`0` errors/warnings) and `node ENGINE/quality-control/scene-qa-gate.mjs`.
4. Render with `npx hyperframes render . -o ../RENDER/<name>.mp4 --quality high` and verify with a dense contact sheet + `ffprobe`/`loudnorm`.
