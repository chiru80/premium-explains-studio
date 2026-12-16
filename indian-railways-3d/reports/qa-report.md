# QA report

## HyperFrames gate

- Pinned CLI 0.10.11.
- `check --json`: overall passed. Lint, runtime, craft and audio sections have no findings. Contrast has one minor readability warning on a caption crossing a mixed-light train area. Layout has one expected full-bleed 3D canvas warning.
- Visual review snapshots covered the opening, train, signal, Kavach, chapter seams and closing scenes. Caption backing and text shadow are removed.

## Delivery measurements

- Master: 90.000 s, 1080 × 1920, 30 fps, H.264 + stereo 48 kHz AAC, 94,239,187 bytes.
- Preview: 90.000 s, 540 × 960, 30 fps, H.264 + AAC, 5,298,026 bytes.
- Telugu narration: 90.000 s in eight chapter-fitted sections. Separate rail ambience and effects remain synchronized.

## Limitations

- The Vande Bharat train and infrastructure are stylized procedural 3D models rather than photoreal imagery.
- Caption cues follow chapter-specific Telugu TTS with manually timed phrases; no independent Whisper alignment or human listening pass was done.
