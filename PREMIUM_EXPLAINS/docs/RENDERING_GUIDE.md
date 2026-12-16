# PREMIUM EXPLAINS — RENDERING & VOICEOVER WORKFLOW GUIDE

## 1. Voiceover-First Storyboard Pipeline (`ENGINE/sync/`)
1. Place supplied ElevenLabs Telugu audio inside `<EPISODE>/AUDIO/user_vo_raw.mp3`.
2. Normalize (`loudnorm=I=-14:TP=-1.5:LRA=9`) and detect acoustic RMS speech islands (`10ms` hop) so every spoken sentence anchors exact integer frames at `30 FPS`.
3. Map each spoken clause to `STORYBOARD.md` + `STORYBOARD_SPEC.json` + `SOURCE/scene-timings.js` (single ES module source of truth bundled statically by HyperFrames!).
4. Generate `2–3` word Tenglish (or Telugu) RMS-weighted cues (`SOURCE/caption-cues.js` + `SUBTITLES.srt`) matching `telugu-subtitles.js` schema (`{ start, end, text, words: [[wStart, wEnd, word]] }`).

## 2. HyperFrames Project Rules (`FileServer` Safety)
- Keep ALL runtime `.js`, `.hdr`, `.gltf`, `.bin`, `.jpg`, `.png`, `.woff2`, and audio files physically **inside** `<EPISODE>/SOURCE/` (never symlinked outside `<EPISODE>/SOURCE`, because HyperFrames `FileServer` excludes outside `.hdr`/`.gltf`/`.bin` binaries during render bundling).
- Register timeline cleanly at **synchronous top-level** of `main.js`:
  ```js
  const { registerBuildReady } = attachHyperframesBridge({ duration: DURATION, onSeek: (t) => applySeek(t) });
  const initPromise = (async () => { ... })();
  registerBuildReady(initPromise);
  ```
- Tag `<audio id="vo-audio" data-audio ...>` with unique `id` attributes, mark `#top-brand` & `#watermark` cleanly (`data-layout-allow-safe-zone data-layout-ignore`), and give canvas full-bleed layers `data-layout-allow-overflow`.

## 3. Pre-Render QA & Final MP4 Export Commands

```powershell
# 1. Static determinism & project lint + Chrome check
node PREMIUM_EXPLAINS/ENGINE/quality-control/scene-qa-gate.mjs <EPISODE>/SOURCE
Set-Location <EPISODE>/SOURCE
npx hyperframes check . --json

# 2. Fast representative still snapshots before full video render (~20s)
npx hyperframes snapshot . --at 1.5,5.0,15.0,45.0,88.8 --out snapshots

# 3. Full broadcast MP4 export (1080x1920, 30 FPS, H.264 High, AAC 48kHz)
npx hyperframes render . -o ..\RENDER\<EPISODE>_FINAL.mp4 --quality high

# 4. Verify exported container, loudness & zero black frames
ffprobe -v error -show_format -show_streams ..\RENDER\<EPISODE>_FINAL.mp4
ffmpeg -v info -i ..\RENDER\<EPISODE>_FINAL.mp4 -af "loudnorm=I=-14:TP=-1.5:LRA=9:print_format=json" -f null -
ffmpeg -v info -i ..\RENDER\<EPISODE>_FINAL.mp4 -vf "blackdetect=d=0.25:pix_th=0.05" -f null -
```
