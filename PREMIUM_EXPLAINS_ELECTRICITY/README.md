# PREMIUM EXPLAINS — Video 02: How Electricity Reaches Your Home (`మీ ఇంటికి కరెంట్ ఎలా వస్తుంది?`)

Built natively on the permanent **PREMIUM EXPLAINS Engine 2.0** (`../PREMIUM_EXPLAINS/`) using **Three.js `r187` + HyperFrames `0.10.7` + GSAP + FFmpeg**.

## Deliverables
- **Final 90s MP4 (`1080×1920`, `30 FPS`):** `RENDER/PREMIUM_EXPLAINS_ELECTRICITY_FINAL.mp4` (`75.7 MB`)
- **8s Prototype MP4:** `RENDER/PROTO_POWER_8S.mp4` (`7.5 MB`)
- **Final 14-Scene Contact Sheet:** `RENDER/final_electricity_contact_sheet.jpg`
- **Documentation:** `RESEARCH_NOTES.md`, `TELUGU_SCRIPT.md`, `STORYBOARD.md`, `SUBTITLES.srt` (`64` voice-synced cues), `QUALITY_REPORT.md`
- **Reusable 3D Modules Added to Shared Engine:** `../PREMIUM_EXPLAINS/ENGINE/environments/power-grid-v2.js` and `grid-home-v2.js`

## Reproduce Locally
```powershell
python AUDIO\build_electricity_audio.py
cd SOURCE
npx hyperframes check . --json
npx hyperframes render . -o ..\RENDER\PREMIUM_EXPLAINS_ELECTRICITY_FINAL.mp4 -f 30 -q delivery
```
