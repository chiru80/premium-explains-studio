# Production specification

- Runtime: 90 s, 30 fps, portrait 1080 × 1920.
- Export: H.264 MP4 with stereo AAC Telugu narration and synchronized original rail sound design.
- Visual language: modern navy/steel-blue palette, white-and-blue Vande Bharat rake, cyan rail-system graphics, crisp LED signal displays, station information board, overhead electrification and subtly animated camera moves. 3D elements are original, editable Three.js geometry.
- Eight beats: Vande Bharat (0–8), trainset/operating speed (8–20), passenger features (20–31), signalling and track detection (31–45), Kavach in-cab display (45–57), regenerative braking and sleeper service (57–70), station information and passenger safety (70–82), close (82–90).
- Captions: natural Telugu Unicode, lower-third, phrase-timed and word-pop animated. No caption box, background gradient or text shadow; dark/navy or white lettering follows scene brightness, with a restrained accent highlight.
- Factual scope: operating speed up to 160 km/h subject to route readiness; Kavach description is qualified to sections where implemented; sleeper service wording reflects current 2026 operation. See `research/sources.md`.
- Render: shot changes at varied intervals; all 3D state is calculated from timeline time for deterministic seeking.

## Verification criteria

Eight time ranges cover 0–90 seconds; captions and narration use the same Telugu script; visual checks sample train, station, signals and Kavach scenes; final file is 1080 × 1920, 30 fps, 90 seconds, H.264/AAC.
