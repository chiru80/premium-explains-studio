---
name: premium-explains-voiceover-sync
description: >-
  Permanent Voiceover-to-Storyboard Synchronization System for PREMIUM EXPLAINS
  Telugu documentaries (HyperFrames + Three.js + GSAP + FFmpeg + WhisperX).
  Enforces audio-driven sentence segmentation, structured storyboard JSON,
  semantic narration-to-visual validation, single-source-of-truth frame timeline,
  and automated quality-control reporting before any final export.
---

# SKILL: PREMIUM EXPLAINS — VOICEOVER STORYBOARD SYNC

## PURPOSE

Ensure every visual accurately represents the Telugu narration and storyboard.
The video MUST follow the **exact meaning of each spoken sentence/clause**, never
broad topic keywords or estimated 5–7 second durations.

## NON-NEGOTIABLE RULE

**Narration meaning takes priority over decorative visuals.**
When a suitable visual cannot be generated, create a clear technical diagram or
an appropriate close-up rather than inserting an unrelated scene.

---

## REQUIRED WORKFLOW

### STEP 1 — AUDIO ANALYSIS (`audio_analyzer`)

1. Import the **final voiceover audio** (e.g., `AUDIO/narration.wav` or `AUDIO/user_vo_raw.mp3`), never estimated durations.
2. Extract the actual audio duration with `ffprobe`.
3. Detect silence and speech segments using `ffmpeg silencedetect` + high-resolution RMS speech-envelope analysis.
4. Run **WhisperX** (`anuragshas/wav2vec2-large-xlsr-53-telugu` forced phoneme alignment when available, or speech VAD fallback) against the **supplied authoritative Telugu script**.
5. **Preserve the supplied Telugu script** as the authoritative transcript (never replace it with noisy ASR text).
6. **Never invent word timestamps.** Mark low-confidence or English-loanword alignments explicitly (`confidence: "low"` / `needs_review: true`) and refine boundaries using acoustic speech-envelope inspection.

```powershell
python PREMIUM_EXPLAINS/ENGINE/sync/audio_analyzer.py <episode_dir> --audio AUDIO/narration.wav --script TELUGU_SCRIPT.md --fps 30
```

### STEP 2 — SENTENCE SEGMENTATION

Break narration into meaningful sentence and visual-beat phrase units.
For each unit record:
- Sentence / Beat ID (`scene_id` + optional sub-beat `beats[]`)
- Exact Telugu narration (`narration_text`)
- `start_time`, `end_time`, `start_frame`, `end_frame`
- `main_subject`
- `subject_action`
- `environment`
- `visual_description` (required visual)
- `camera_movement`
- `on_screen_text`

### STEP 3 — STORYBOARD GENERATION (`storyboard_generator` + `narration_scene_mapper`)

1. Generate `storyboard.json` **before** building or modifying scenes.
2. Every scene in `storyboard.json` MUST contain:
   - `scene_id`, `narration_text`, `start_time`, `end_time`, `start_frame`, `end_frame`
   - `visual_description`, `main_subject`, `subject_action`, `environment`
   - `camera_movement`, `transition`, `on_screen_text`, `subtitle_text`
   - `visual_reference`, `continuity_notes`, `factual_accuracy_notes`, `validation_status`
3. Snap scene cuts to natural inter-sentence silence midpoints so spoken words are **never** clipped across transitions.
4. A scene must NOT be selected merely because its keywords match the narration topic:
   - Example: `"టర్బైన్లు తిరుగుతాయి"` → Close-up of rotating multi-stage turbine blades driven by steam/energy.
   - Example: `"జనరేటర్లు విద్యుత్‌ను ఉత్పత్తి చేస్తాయి"` → Coupled shaft + synchronous copper-stator generator producing electrical output.
   - Example: `"వోల్టేజీని పెంచుతారు"` → Step-up transformer core & windings with `11–25 kV → 400 kV` gauge.

```powershell
python PREMIUM_EXPLAINS/ENGINE/sync/storyboard_generator.py <episode_dir> --analysis AUDIO/audio_analysis.json --spec STORYBOARD_SPEC.json --fps 30
python PREMIUM_EXPLAINS/ENGINE/sync/narration_scene_mapper.py <episode_dir> --storyboard STORYBOARD.json
```

### STEP 4 — SEMANTIC VISUAL VALIDATION (`visual_match_validator`)

For every scene (and sub-beat), compare:
1. Narration meaning (`narration_text`)
2. Storyboard description (`main_subject`, `subject_action`, `visual_description`)
3. Generated Three.js / HTML visual implementation
4. Actual rendered frames (start, midpoint, end, plus clause beat midpoints)

Check:
- Does the visual represent the exact spoken meaning?
- Is the correct object visible and unobstructed?
- Is the correct action happening at the exact spoken moment?
- Is the scene technically and factually accurate?
- Does the visual begin at the correct narration moment and remain relevant until the sentence finishes?

Reject unrelated stock visuals, repetitive filler, and misleading diagrams.
If a scene fails, revise or regenerate **only that scene** — never rebuild unrelated working scenes.

### STEP 5 — TIMELINE SYNCHRONIZATION (Single Source of Truth)

1. Use **one authoritative frame-based timeline** driven directly by `SOURCE/storyboard-timeline.json` via `ENGINE/sync/storyboard-timeline.js`.
2. Convert seconds to integer frames using the actual composition FPS (`30`).
3. Keep narration, Telugu/Tenglish captions (`SUB_CUES`), editorial HUD (`ed-XX`), Three.js scene switches, camera sub-beats, and transitions on the exact same timeline.
4. Use frame-synchronous Three.js rendering (`hf-seek` / `window.__timelines['main']`). Avoid uncontrolled `Math.random()`, `Date.now()`, or independent timers.
5. Ensure the final scene covers the full narration duration (`90.00s` / `2700` frames) and preserves natural pauses between sentences.

### STEP 6 — AUTOMATIC QUALITY CONTROL (`timeline_validator` + `visual_match_validator`)

Run the automated validators before exporting:

```powershell
python PREMIUM_EXPLAINS/ENGINE/sync/timeline_validator.py <episode_dir> --storyboard STORYBOARD.json --video <optional_mp4>
python PREMIUM_EXPLAINS/ENGINE/sync/visual_match_validator.py <episode_dir> --storyboard STORYBOARD.json --video <mp4>
```

Generates:
- `QC_REPORT.md` & `qc_report.json` containing:
  - Scene timing report & integer frame audit
  - Narration-to-scene matching report (clause & visual coverage)
  - Subtitle synchronization report (no overlaps, CPS, Telugu script check)
  - Audio/video duration, loudness (`LUFS`), clipping, and black-frame report
  - Contact sheets at scene boundaries and representative mid-scene / beat frames
  - Explicit list of scenes flagged for human review (`needs_review`)

### STEP 7 — FINAL APPROVAL GATE

Do NOT export or sign off on the final video until:
1. Every sentence/clause has a corresponding visual (`100%` narration coverage).
2. No visual contradicts the spoken narration.
3. Scene transitions land cleanly inside silence gaps (zero clipped spoken words).
4. Subtitles are readable, non-overlapping, and synchronized.
5. Audio and video durations match (`±1` frame).
6. All factual diagrams and contact sheets are verified.
