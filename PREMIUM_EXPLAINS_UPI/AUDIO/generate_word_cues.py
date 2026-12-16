"""Generate short 2-3 word voiceover-synced caption cues (reference style) from narration_full_user.wav."""
from __future__ import annotations

import json
import re
import wave
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
WAV_PATH = ROOT / "AUDIO" / "narration_full_user.wav"
OUT_JS = ROOT / "SOURCE_ENGINE2" / "caption-cues.js"
OUT_SRT = ROOT / "SUBTITLES_FULL_USER_VO.srt"

# Exact acoustic speech segments mapped to short 2-3 word phrases (each phrase -> 1 short screen chunk)
# Format: [(segStart, segEnd, "word1 word2 ..."), ...]
SPEECH_CHUNKS = [
    # Cue 1
    (0.04, 2.20, ["మీరు ఒక షాప్‌లో", "QR కోడ్", "స్కాన్ చేసి"]),
    (2.40, 3.48, ["Pay బటన్ నొక్కగానే…"]),
    # Cue 2
    (3.76, 7.00, ["మీ డబ్బు వెనుక", "అసలు ఏం జరుగుతుందో", "ఎప్పుడైనా ఆలోచించారా?"]),
    # Cue 3
    (7.60, 8.90, ["కేవలం కొన్ని క్షణాల్లో"]),
    (9.20, 13.04, ["మీ ఫోన్ నుంచి", "మరో వ్యక్తి", "బ్యాంక్ అకౌంట్‌కి", "డబ్బు ఎలా చేరుతుంది?"]),
    # Cue 4
    (13.66, 15.60, ["ముందుగా మీరు", "QR కోడ్", "స్కాన్ చేస్తారు."]),
    # Cue 5
    (16.04, 17.46, ["అందులో ఉన్న సమాచారం"]),
    (17.74, 20.78, ["ద్వారా చెల్లింపు", "ఎవరికి పంపాలో మీ", "UPI యాప్ గుర్తిస్తుంది."]),
    # Cue 6
    (21.34, 23.66, ["మీరు చెల్లించాల్సిన", "₹100 ఎంటర్ చేసి"]),
    (23.94, 26.86, ["మీ UPI PIN ద్వారా", "పేమెంట్‌ను ఆథరైజ్ చేస్తారు."]),
    # Cue 7
    (27.28, 29.06, ["ఇక్కడే అసలు", "ప్రక్రియ మొదలవుతుంది."]),
    # Cue 8
    (29.46, 31.62, ["వెంటనే ఈ ఎన్‌క్రిప్ట్", "అయిన అభ్యర్థన"]),
    (31.88, 35.66, ["మీ యాప్ PSP", "బ్యాంక్ ద్వారా", "NPCI సెంట్రల్ స్విచ్‌కు", "చేరుతుంది."]),
    # Cue 9
    (36.08, 39.20, ["ఇదే దేశవ్యాప్తంగా", "బ్యాంకులను కలిపే", "డిజిటల్ హైవే."]),
    # Cue 10
    (39.66, 42.34, ["NPCI ఈ అభ్యర్థనను", "మీ బ్యాంక్‌కు పంపుతుంది."]),
    # Cue 11
    (42.78, 45.62, ["మీ బ్యాంక్ మాత్రమే", "మీ UPI PIN ను", "సరిచూసి"]),
    # Cue 12
    (45.92, 47.48, ["బ్యాలెన్స్ తనిఖీ పూర్తవగానే"]),
    (47.72, 50.16, ["మీ ఖాతా నుండి", "₹100 డెబిట్ చేస్తుంది."]),
    # Cue 13
    (50.58, 53.46, ["ఆ డెబిట్ నిర్ధారణ", "మళ్లీ NPCI స్విచ్ ద్వారా"]),
    (53.70, 55.50, ["షాపు యజమాని", "బ్యాంక్ వైపు చేరుతుంది."]),
    # Cue 14
    (55.94, 58.36, ["షాపు యజమాని బ్యాంక్", "ఆ సమాచారాన్ని అందుకుని"]),
    (58.64, 60.98, ["వారి ఖాతాలో", "₹100 జమ చేస్తుంది."]),
    # Cue 15
    (61.40, 64.14, ["క్షణాల్లోనే మీ ఫోన్‌లో", "పేమెంట్ సక్సెస్ వస్తుంది…"]),
    # Cue 16
    (64.54, 66.44, ["షాపులో కూడా", "కన్ఫర్మేషన్ వినిపిస్తుంది."]),
    # Cue 17
    (66.82, 67.20, ["కానీ"]),
    (67.44, 68.86, ["ఇక్కడొక ముఖ్యమైన", "విషయం ఉంది."]),
    # Cue 18
    (69.28, 70.82, ["కన్ఫర్మేషన్ వెంటనే వచ్చినా,"]),
    # Cue 19
    (71.10, 74.02, ["బ్యాంకుల మధ్య", "అసలు సెటిల్‌మెంట్", "రిజర్వ్ బ్యాంక్ ఆఫ్ ఇండియా —"]),
    (74.36, 75.50, ["RBI వద్ద జరుగుతుంది."]),
    # Cue 20
    (75.94, 76.80, ["ఒకటి గుర్తుంచుకోండి…"]),
    # Cue 21
    (77.12, 79.66, ["UPI PIN కేవలం", "డబ్బు పంపడానికే."]),
    # Cue 22
    (80.04, 82.08, ["డబ్బు రావడానికి", "PIN అవసరం లేదు —", "ఎవ్వరికీ చెప్పకండి."]),
    # Cue 23
    (82.44, 83.44, ["ఒక చిన్న"]),
    (83.78, 85.96, ["₹100 స్కాన్", "వెనుక…"]),
    # Cue 24
    (86.22, 88.40, ["ఇంత అద్భుతమైన", "వ్యవస్థ పనిచేస్తోంది."]),
]


def load_rms(wav_path: Path, frame_sec: float = 0.01):
    with wave.open(str(wav_path), "rb") as w:
        sr = w.getframerate()
        x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0
    hop = int(sr * frame_sec)
    rms = np.array([np.sqrt(np.mean(x[i:i + hop] ** 2)) for i in range(0, len(x) - hop, hop)], dtype=np.float64)
    return frame_sec, rms


def phonetic_weight(word: str) -> float:
    clean = re.sub(r"[.,…—?!]", "", word)
    syllables = 0.0
    for ch in clean:
        o = ord(ch)
        if 0x0C3E <= o <= 0x0C4D or 0x0C01 <= o <= 0x0C03:
            syllables += 0.25
        else:
            syllables += 1.0
    if "₹100" in word:
        return 7.5
    if clean in ("NPCI", "UPI", "PIN", "PSP", "RBI"):
        return max(3.8, syllables)
    return max(1.4, syllables)


def fmt_srt_time(sec: float) -> str:
    ms = int(round(sec * 1000))
    h, rem = divmod(ms, 3600000)
    m, rem = divmod(rem, 60000)
    s, ms = divmod(rem, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def main() -> None:
    frame_sec, rms = load_rms(WAV_PATH)
    cues = []

    for seg_start, seg_end, phrases in SPEECH_CHUNKS:
        # Flatten words with their phrase membership
        word_entries = []
        for p_idx, phrase in enumerate(phrases):
            for w in phrase.split():
                word_entries.append((p_idx, w))

        i0 = max(0, int(seg_start / frame_sec))
        i1 = min(len(rms), max(i0 + 2, int(seg_end / frame_sec)))
        seg_rms = np.clip(rms[i0:i1], 0.012, None)
        cdf = np.cumsum(seg_rms)
        cdf = cdf / cdf[-1]

        w_ph = np.array([phonetic_weight(w) for _, w in word_entries], dtype=np.float64)
        cum_ph = np.concatenate([[0.0], np.cumsum(w_ph) / np.sum(w_ph)])
        t_grid = np.linspace(seg_start, seg_end, len(cdf))

        words_timed = []
        for k, (p_idx, word) in enumerate(word_entries):
            t0 = float(np.interp(cum_ph[k], np.concatenate([[0.0], cdf]), np.concatenate([[seg_start], t_grid])))
            t1 = float(np.interp(cum_ph[k + 1], np.concatenate([[0.0], cdf]), np.concatenate([[seg_start], t_grid])))
            words_timed.append((p_idx, round(t0, 3), round(max(t0 + 0.08, t1), 3), word))

        # Group back into short phrase cues
        for p_idx in range(len(phrases)):
            p_words = [(t0, t1, w) for pi, t0, t1, w in words_timed if pi == p_idx]
            c_start = max(0.0, p_words[0][0] - 0.04)
            c_end = p_words[-1][1] + (0.28 if p_idx == len(phrases) - 1 else 0.01)
            cues.append({
                "start": round(c_start, 3),
                "end": round(c_end, 3),
                "words": [[t0, t1, w] for t0, t1, w in p_words],
            })

    # Smooth any tiny overlaps between consecutive phrase cues cleanly
    for i in range(len(cues) - 1):
        if cues[i]["end"] > cues[i + 1]["start"]:
            mid = round((cues[i]["end"] + cues[i + 1]["start"]) * 0.5, 3)
            cues[i]["end"] = mid
            cues[i + 1]["start"] = mid

    OUT_JS.write_text(
        "// Auto-generated short 2-3 word captions synced to AUDIO/narration_full_user.wav\n"
        f"export const SUB_CUES = {json.dumps(cues, ensure_ascii=False, indent=2)};\n",
        encoding="utf-8",
    )

    # Also update synchronized SRT
    srt_lines = []
    for idx, c in enumerate(cues, 1):
        line_text = " ".join(w[2] for w in c["words"])
        srt_lines.append(f"{idx}\n{fmt_srt_time(c['start'])} --> {fmt_srt_time(c['end'])}\n{line_text}\n")
    OUT_SRT.write_text("\n".join(srt_lines), encoding="utf-8")

    print(f"Wrote {len(cues)} short phrase cues to {OUT_JS} and {OUT_SRT}")
    for c in cues[:8]:
        print(f"  {c['start']:5.2f} -> {c['end']:5.2f} | {' '.join(w[2] for w in c['words'])}")


if __name__ == "__main__":
    main()
