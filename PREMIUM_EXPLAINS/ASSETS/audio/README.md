# REUSABLE AUDIO PIPELINE — PREMIUM EXPLAINS

All documentaries reuse the local free pipeline proven in `PREMIUM_EXPLAINS_UPI/AUDIO/`:
1. `generate_voiceover.py`: Microsoft Edge TTS (`te-IN-MohanNeural` for Telugu) + sample-exact FFmpeg padding + auto-generated `SUBTITLES.srt` + `narration-timing.json`.
2. `generate_sound_design.py`: Procedural stereo ambient score + timeline-locked foley/SFX (`48 kHz` WAV).
3. Final audio mix verified to `~ -14 LUFS` integrated loudness with zero clipping.
