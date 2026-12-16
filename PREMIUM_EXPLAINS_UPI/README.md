# PREMIUM EXPLAINS — How UPI Payments Work (`UPI పేమెంట్స్ ఎలా పనిచేస్తాయి?`)

A complete, locally rendered **90-second, 1080×1920 (9:16), 30 FPS** cinematic 3D documentary built with **Cinematic Video Engine 2.0** (`PREMIUM_EXPLAINS/`) inside the Antigravity workspace — using free, local, open-source tools only.

---

## Final Deliverable
- **Engine 2.0 Final MP4:** `RENDER/PREMIUM_EXPLAINS_UPI_ENGINE2_FINAL.mp4` (`79.1 MB`, `1080×1920`, `30 FPS`, `90.0s`, H.264 High + AAC `48 kHz` stereo, `-13.7 LUFS`, user Telugu voiceover + synced subtitles)
- **Synced Telugu Subtitles:** `SUBTITLES_FULL_USER_VO.srt` (`24` cues synced to `AUDIO/narration_full_user.mp3`)
- **8-Second Visual Prototype:** `RENDER/PROTO_ENGINE2_SCENE01_8S.mp4`
- **Preserved Earlier Builds:** `RENDER/PREMIUM_EXPLAINS_UPI_FINAL.mp4`, `RENDER/PREMIUM_EXPLAINS_UPI_V2_CINEMATIC.mp4`, `RENDER/BACKUP_V2_USER_VO_MP4.mp4`

---

## Folder Structure

```text
3D Videos/
├── PREMIUM_EXPLAINS/             # Permanent reusable Engine 2.0 architecture
│   ├── ENGINE/                   # hyperframes, three, camera, lighting, materials, environments, animation, typography, subtitles, transitions, audio, branding, rendering, quality-control
│   ├── DESIGN_SYSTEM/            # Visual style guide, tokens, presets, quality rules
│   ├── ASSETS/                   # CC0 Poly Haven HDRIs, PBR textures, GLTF models, local Three.js r187 vendor bundle
│   └── TEMPLATES/                # technology, science, finance, history, infrastructure, business, explainer
└── PREMIUM_EXPLAINS_UPI/         # Current UPI Documentary Project
    ├── SOURCE_ENGINE2/           # Runnable HyperFrames + Three.js Engine 2.0 project
    ├── PROTO_ENGINE2_8S/         # Verified 8-second prototype project
    ├── AUDIO/                    # Normalized user VO (`narration_full_user.mp3`), `build_full_user_vo.py`, SFX/score (`sound-design.wav`)
    ├── RENDER/                   # Final MP4s, backups, contact sheets, and `final_e2_verify/` frame checks
    └── SUBTITLES_FULL_USER_VO.srt / QUALITY_REPORT.md / TELUGU_SCRIPT.md / STORYBOARD.md / RESEARCH_NOTES.md
```

---

## Local Free Toolchain Used
- **3D & Post-Processing:** Three.js `r187` (`ACESFilmicToneMapping`, `PMREMGenerator`, `RGBELoader`, `GLTFLoader`, `EffectComposer`, `UnrealBloomPass`) + CC0 Poly Haven assets (`ASSET_ATTRIBUTIONS.md`).
- **Timeline & Rendering:** HyperFrames CLI (`0.10.7`), `hf-seek` deterministic timeline bridge, Chromium hardware WebGL, and FFmpeg (`libx264` + `aac`).
- **Audio:** User Telugu voiceover (`1.08x` tempo-aligned + `-16 LUFS` normalized via FFmpeg) + original procedural score/SFX.

---

## Reproducing the Engine 2.0 Build Locally

```powershell
cd PREMIUM_EXPLAINS_UPI\SOURCE_ENGINE2
npx hyperframes check . --json
npx hyperframes snapshot . --at "3.0,15.5,24.5,31.5,36.5,42.5,48.0,53.0,59.0,64.0,71.0,79.0,85.0,88.0" -o ..\RENDER\snapshots_engine2
npx hyperframes render . -o ..\RENDER\PREMIUM_EXPLAINS_UPI_ENGINE2_FINAL.mp4 -f 30 -q delivery
```
