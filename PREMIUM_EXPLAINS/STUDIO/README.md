# STUDIO: one command per video

Write a JSON file, record the voiceover, get a 1080x1920 MP4. No scene code, asset copying or manual timing.

## Setup (once)
Node.js 22+, Python 3.10+, FFmpeg on PATH, then `pip install numpy`.
Optional, for word-by-word caption highlighting: `pip install torch torchaudio`.

## Make a video (from the repository root)
```powershell
python PREMIUM_EXPLAINS/STUDIO/make_video.py my_video.json --frames                  # 1. quick stills
python PREMIUM_EXPLAINS/STUDIO/make_video.py my_video.json --audio voice.mp3         # 2. final render
```
Without `--audio` you get a silent draft with estimated timing.
Output is in `build/<name>/` next to the JSON: the MP4, `SUBTITLES.srt` and one still per scene.

## Spec
Start by copying `examples/electricity.json`. Each scene has `type`, `heading`, `narration` and optional `params`.

| type | shows | params |
| --- | --- | --- |
| `hero` | glowing core, for the hook | none |
| `flow` | any step-by-step process | `nodes`: 2 to 5 names |
| `bars` | comparison | `items`: 1 to 4 of `{label, value, display?}` |
| `transformer` | core and windings | `inputLabel`, `outputLabel`, `primaryTurns`, `secondaryTurns` |
| `turbine` | turbine driving a generator | `turbineLabel`, `generatorLabel` |
| `transmission` | pylons and power flow | `voltageLabel` |
| `home` | bulb switching on | `supplyLabel` |

Keep headings to two lines and node names short.

## Voiceover
One file for the whole video, scenes in order, with a clear pause (about half a second) between scenes.
Cuts are placed on those pauses. A `WARNING: scene N timing is uncertain` means a pause was missing.

## Add a new 3D visual
1. Add a builder to `runtime/scenes.js` returning `{ group, update(seconds, progress) }`.
2. Add its name and required params to `SCENE_TYPES` in `make_video.py`.

The camera and floor placement are automatic. Keep `update` deterministic (no `Math.random` or `Date.now`).

## Tests
`python -m unittest discover -s PREMIUM_EXPLAINS/STUDIO/tests`
