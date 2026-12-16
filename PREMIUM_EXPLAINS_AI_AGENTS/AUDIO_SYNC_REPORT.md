# AUDIO SYNCHRONIZATION REPORT — EPISODE 03: AI AGENTS

**Project:** `PREMIUM_EXPLAINS_AI_AGENTS`
**Supplied Voiceover:** ElevenLabs Telugu Male Narration (`AUDIO/user_vo_raw.mp3`, raw `107.075875s`)
**Processed Narration (`AUDIO/narration_90s.wav` / `SOURCE/assets/audio/narration.mp3`):** `90.000000s` (`-14.0 LUFS` normalized)
**Sound Design Bed (`SOURCE/assets/audio/sound-design.wav`):** `90.000000s` (ambient C# minor bed + beat-locked UI scans, clicks, keystrokes, alert pulses, approval chimes)

## 1. Pacing & Voiceover Preservation Strategy
- Acoustic RMS inspection (`10ms` hop, `-36 dB` threshold) detected **50 distinct spoken speech islands** across the raw `107.08s` voiceover (`85.94s` active speech + `21.14s` pause gaps).
- Instead of truncating any spoken syllable or altering voice pitch, every spoken island kept full `30ms` attack and `45ms` release padding with smooth `8ms` boundary tapers while trimming excess dead silence down to crisp documentary pauses (`0.10–0.17s` intra-scene, `0.21–0.24s` at scene transitions), yielding `97.300s` at `1.0x`.
- A subtle pitch-preserving `atempo=1.10694` filter brought spoken narration to `~87.90s`, leaving `2.10s` for the closing brand logo sting for an exact **`90.000s` (`2700` frames at `30 FPS`)** composition.
- Auditory verification of `SOURCE/assets/audio/narration.mp3` confirmed natural pronunciation, clean breath phrasing, and zero clipped words or cut clicks.

## 2. Scene-to-Narration Timing Map (Single Source of Truth: `SOURCE/scene-timings.js`)

| Scene | Time Window | Frames (`30 FPS`) | Spoken Span | Scene Title | Spoken Telugu Clause Summary |
| :---: | :---: | :---: | :---: | :--- | :--- |
| `01` | `0.00 - 7.07s` | `0 - 212` | `0.00 - 6.93s` | Unmanned Desk Hook | మీరు కంప్యూటర్ ముందు లేకపోయినా... ఫారమ్‌లు నింపి పనులు పూర్తి చేస్తే ఎలా ఉంటుంది? |
| `02` | `7.07 - 14.07s` | `212 - 422` | `7.21 - 13.94s` | Not Sci-Fi — AI Agents | ఇది సైన్స్ ఫిక్షన్ కాదు... దీని పేరే ఏఐ ఏజెంట్స్. |
| `03` | `14.07 - 23.20s` | `422 - 696` | `14.22 - 23.07s` | Q&A Chatbot vs Agent | సాధారణంగా ప్రశ్న అడుగుతాం... కానీ ఏఐ ఏజెంట్ పనిని పూర్తి చేయడానికి ప్రయత్నిస్తుంది. |
| `04` | `23.20 - 32.43s` | `696 - 973` | `23.34 - 32.29s` | Live Browser Execution | వెబ్‌సైట్ ఓపెన్ -> స్క్రీన్ పరిశీలన -> బటన్ గుర్తింపు -> క్లిక్ -> టైప్ |
| `05` | `32.43 - 37.97s` | `973 - 1139` | `32.56 - 37.84s` | Multi-App Workflow | అనేక వెబ్‌సైట్లు అప్లికేషన్ల మధ్య కూడా పని చేయగలదు. |
| `06` | `37.97 - 50.63s` | `1139 - 1519` | `38.12 - 50.49s` | The 4-Step Agent Loop | సూచనలు అర్థం -> స్క్రీన్ పరిశీలన -> నిర్ణయించి అడుగు -> తనిఖీ |
| `07` | `50.63 - 59.20s` | `1519 - 1776` | `50.78 - 59.05s` | Risks & Privacy Danger | తప్పుగా క్లిక్, తప్పుడు సమాచారం అర్థం, వ్యక్తిగత సమాచార ప్రమాదం |
| `08` | `59.20 - 66.47s` | `1776 - 1994` | `59.33 - 66.34s` | Human Approval & Control | ముఖ్యమైన పనులు, డబ్బు చెల్లింపులు, ఫైళ్ల తొలగింపులకు మన అనుమతి, పర్యవేక్షణ |
| `09` | `66.47 - 72.87s` | `1994 - 2186` | `66.62 - 72.72s` | Future Human + AI | కంప్యూటర్‌తో పని చేస్తామా, లేక ఏఐతో పని చేయిస్తామా? |
| `10` | `72.87 - 77.63s` | `2186 - 2329` | `72.99 - 77.47s` | Interactive Poll | కంప్యూటర్‌ను ఏఐకి అప్పగిస్తారా? అవునా కాదా? కామెంట్ చేయండి. |
| `11` | `77.63 - 90.00s` | `2329 - 2700` | `77.76 - 87.86s` | Follow & Brand Ending | ప్రీమియం ఎక్స్‌ప్లెయిన్స్‌ను ఫాలో అవ్వండి... అసలు విషయాన్ని అర్థం చేసుకోవాలి. |

## 3. Tenglish Subtitle Synchronization
- **Cue Count:** `94` short 1–3 word Tenglish cues (`SOURCE/caption-cues.js` and `SUBTITLES.srt`).
- **Word Highlighting:** Phonetic-weight + RMS energy cumulative curve mapping inside each exact spoken island highlights each active spoken word in `#FF7A18` against crisp `#FFFFFF` without boxed backgrounds or overlaps.
