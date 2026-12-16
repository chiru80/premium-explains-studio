# AUDIO PIPELINE — ENGINE 2.0

- **Voiceover:** User-supplied ElevenLabs narration (or `edge-tts` `te-IN-MohanNeural` fallback) normalized to `-16.0 LUFS` (`highpass=f=80`, `acompressor`, `loudnorm`).
- **Score & SFX:** Procedural stereo ambient score + timeline-locked foley (`48 kHz` PCM WAV), ducked cleanly underneath narration (`~ -14 LUFS` integrated master).
- **Subtitle Sync:** Spoken pauses measured with `ffmpeg silencedetect` to generate exact `SUBTITLES.srt` and DOM cues.
