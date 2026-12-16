"""Sync user's uploaded ElevenLabs Telugu voiceover cleanly to 90.00s (2700 frames @ 30fps),
preserve natural speech quality & breath attacks, build tactile UI/documentary sound design,
and emit exact RMS-aligned 2-3 word Tenglish captions + SUBTITLES.srt + scene-timings.json."""
from __future__ import annotations

import json
import math
import re
import subprocess
import wave
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
AUDIO_DIR = ROOT / "AUDIO"
SOURCE_DIR = ROOT / "SOURCE"
SOURCE_AUDIO = SOURCE_DIR / "assets" / "audio"
RAW_WAV = AUDIO_DIR / "narration.wav"
TEMP_EDITED_WAV = AUDIO_DIR / "narration_trimmed_1x.wav"
FINAL_VO_WAV = AUDIO_DIR / "narration_90s.wav"
FINAL_VO_MP3 = SOURCE_AUDIO / "narration.mp3"
FINAL_SFX_WAV = AUDIO_DIR / "sound-design.wav"
SRC_SFX_WAV = SOURCE_AUDIO / "sound-design.wav"
OUT_CUES_JS = SOURCE_DIR / "caption-cues.js"
OUT_TIMINGS_JS = SOURCE_DIR / "scene-timings.js"
OUT_SRT = ROOT / "SUBTITLES.srt"
OUT_TIMINGS = AUDIO_DIR / "scene-timings.json"

TARGET_DUR = 90.0
FPS = 30
TARGET_FRAMES = int(TARGET_DUR * FPS)

# Authoritative 50 acoustic speech islands -> (scene_id, gap_after_sec, telugu_text, [2-3 word Tenglish chunks])
# Scene transitions get 0.21s breath pauses; intra-scene clauses get 0.11s-0.15s crisp breathing gaps.
ISLAND_DEFS = [
    # Scene 01 — Hook: Unmanned Desk (Islands 1..4)
    ("01", 0.12, "మీరు కంప్యూటర్ ముందు లేకపోయినా", ["Meeru computer mundu", "lekapoyina"]),
    ("01", 0.11, "మీ బదులుగా ఏఐ వెబ్‌సైట్లు ఓపెన్ చేసి", ["mee baduluga AI", "websitelu open chesi"]),
    ("01", 0.11, "ఫారమ్‌లు నింపి", ["formlu nimpi"]),
    ("01", 0.23, "పనులు పూర్తి చేస్తే ఎలా ఉంటుంది?", ["panulu poorthi chesthe", "ela untundi?"]),
    # Scene 02 — Not Sci-Fi / AI Agents (Islands 5..8)
    ("02", 0.16, "ఇది సైన్స్ ఫిక్షన్ కాదు.", ["Idi science", "fiction kadu."]),
    ("02", 0.13, "ఏఐ ప్రపంచంలో వేగంగా అభివృద్ధి చెందుతున్న కొత్త టెక్నాలజీ.", ["AI prapanchamlo veganga", "abhivruddhi chendutunna", "kotha technology."]),
    ("02", 0.12, "దీని పేరే", ["Deeni pere"]),
    ("02", 0.24, "ఏఐ ఏజెంట్స్.", ["AI Agents."]),
    # Scene 03 — Q&A vs Agent (Islands 9..12)
    ("03", 0.13, "సాధారణంగా మనం ఏఐని ఏదైనా ప్రశ్న అడుగుతాం,", ["Sadharananga manam AIni", "edaina prashna adigutam,"]),
    ("03", 0.16, "అది మనకు సమాధానం ఇస్తుంది.", ["adi manaku samadhanam", "istundi."]),
    ("03", 0.11, "కానీ ఏఐ ఏజెంట్ మాత్రం", ["Kani AI Agent", "mathram"]),
    ("03", 0.23, "మనం చెప్పిన పనిని పూర్తి చేయడానికి ప్రయత్నిస్తుంది.", ["manam cheppina panini", "poorthi cheyadaniki", "prayatnistundi."]),
    # Scene 04 — Example: Open Website, Observe, Button, Click, Type (Islands 13..18)
    ("04", 0.12, "ఉదాహరణకు", ["Udaharanaku"]),
    ("04", 0.17, "ఒక వెబ్‌సైట్ ఓపెన్ చేయమని చెప్పండి.", ["oka website open", "cheyamani cheppandi."]),
    ("04", 0.16, "ఏఐ మీ స్క్రీన్‌ను పరిశీలిస్తుంది.", ["AI mee screen-nu", "parishilistundi."]),
    ("04", 0.15, "అవసరమైన బటన్‌ను గుర్తిస్తుంది.", ["Avasaramaina button-nu", "gurtistundi."]),
    ("04", 0.15, "మౌస్‌తో క్లిక్ చేస్తుంది.", ["Mouse-tho click", "chestundi."]),
    ("04", 0.22, "వివరాలను టైప్ చేస్తుంది.", ["Vivaralanu type", "chestundi."]),
    # Scene 05 — Multi-App / Cross-Website Execution (Islands 19..20)
    ("05", 0.12, "అంతే కాదు,", ["Anthe kadu,"]),
    ("05", 0.24, "ఒక పనిని పూర్తి చేయడానికి అనేక వెబ్‌సైట్లు అప్లికేషన్ల మధ్య కూడా పని చేయగలదు.", ["oka panini poorthi", "cheyadaniki aneka", "websitelu applicationla madhya", "kuda pani cheyagaladu."]),
    # Scene 06 — Inside the 4-Step Loop (Islands 21..26)
    ("06", 0.20, "కానీ ఇదంతా ఎలా సాధ్యమవుతుంది?", ["Kani idanta ela", "sadhyamavutundi?"]),
    ("06", 0.15, "ఏఐ మీ సూచనలను అర్థం చేసుకుంటుంది.", ["AI mee soochana-lanu", "ardham chesukuntundi."]),
    ("06", 0.15, "స్క్రీన్‌పై ఉన్న సమాచారాన్ని పరిశీలిస్తుంది.", ["Screen-pai unna", "samacharanni parishilistundi."]),
    ("06", 0.10, "తర్వాత ఏం చేయాలో నిర్ణయించి", ["Tharvatha em cheyalo", "nirnayinchi"]),
    ("06", 0.15, "ఒక్కో అడుగు వేస్తుంది.", ["okko adugu vestundi."]),
    ("06", 0.24, "పని పూర్తయిందో లేదో కూడా తనిఖీ చేస్తుంది.", ["Pani poorthayindo ledo", "kuda thanikhi chestundi."]),
    # Scene 07 — Risks: Wrong Click, Misunderstanding, Privacy (Islands 27..31)
    ("07", 0.17, "అయితే ఒక ప్రమాదం కూడా ఉంది.", ["Ayithe oka pramadam", "kuda undi."]),
    ("07", 0.10, "ఏఐ", ["AI"]),
    ("07", 0.15, "తప్పుగా క్లిక్ చేయవచ్చు.", ["thappuga click", "cheyavachu."]),
    ("07", 0.15, "తప్పుడు సమాచారం అర్థం చేసుకోవచ్చు.", ["Thappudu samacharam", "ardham chesukovachu."]),
    ("07", 0.23, "మన వ్యక్తిగత సమాచారాన్ని కూడా ప్రమాదంలో పడేయవచ్చు.", ["Mana vyaktigata samacharanni", "kuda pramadamloki", "padeyavachu."]),
    # Scene 08 — Human Permission & Supervision (Islands 32..37)
    ("08", 0.12, "అందుకే,", ["Anduke,"]),
    ("08", 0.11, "ముఖ్యమైన పనులు,", ["mukhyamaina panulu,"]),
    ("08", 0.12, "డబ్బు చెల్లింపులు,", ["dabbu chellimpulu,"]),
    ("08", 0.11, "ఫైళ్లను తొలగించడం వంటి చర్యలకు మన అనుమతి,", ["filelanu tholaginchadam", "vanti charyalaku", "mana anumati,"]),
    ("08", 0.10, "పర్యవేక్షణ", ["paryavekshana"]),
    ("08", 0.23, "చాలా అవసరం.", ["chala avasaram."]),
    # Scene 09 — Future Reflection (Islands 38..40)
    ("09", 0.15, "ఒక్కసారి ఆలోచించండి…", ["Okkasari", "alochinchandi…"]),
    ("09", 0.13, "భవిష్యత్తులో మనం కంప్యూటర్‌తో పని చేస్తామా,", ["Bhavishyattulo manam", "computer-tho pani", "chestama,"]),
    ("09", 0.23, "లేక మన బదులుగా ఏఐతో పని చేయిస్తామా?", ["leka mana baduluga", "AI-tho pani", "cheyistama?"]),
    # Scene 10 — Interactive Question Poll & Comment CTA (Islands 41..45)
    ("10", 0.17, "మీరు మీ కంప్యూటర్‌ను ఏఐకి అప్పగిస్తారా?", ["Meeru mee computer-nu", "AI-ki appagistara?"]),
    ("10", 0.14, "అవునా", ["Avuna"]),
    ("10", 0.18, "కాదా?", ["kada?"]),
    ("10", 0.11, "ఎందుకో", ["Enduko"]),
    ("10", 0.24, "కామెంట్ చేయండి.", ["comment cheyandi."]),
    # Scene 11 — Follow CTA & Brand Ending (Islands 46..50)
    ("11", 0.11, "ఇలాంటి ఆసక్తికరమైన టెక్నాలజీ విషయాలను తెలుసుకోవడానికి", ["Ilanti asaktikaramaina", "technology vishayalanu", "telusukovadaniki"]),
    ("11", 0.16, "ప్రీమియం ఎక్స్‌ప్లెయిన్స్‌ను ఫాలో అవ్వండి.", ["Premium Explains-nu", "follow avvandi."]),
    ("11", 0.13, "ఎందుకంటే,", ["Endukante,"]),
    ("11", 0.13, "టెక్నాలజీని చూడటం మాత్రమే కాదు,", ["technology-ni chudatam", "mathrame kadu,"]),
    ("11", 0.00, "దాని వెనుక ఉన్న అసలు విషయాన్ని అర్థం చేసుకోవాలి.", ["dani venuka unna", "asalu vishayanni", "ardham chesukovali."]),
]

SCENE_TITLES = {
    "01": "Unmanned Desk Hook",
    "02": "Not Sci-Fi — AI Agents",
    "03": "Q&A Chatbot vs Agent",
    "04": "Live Browser Execution",
    "05": "Multi-App Workflow",
    "06": "The 4-Step Agent Loop",
    "07": "Risks & Privacy Danger",
    "08": "Human Approval & Control",
    "09": "Future Human + AI Collaboration",
    "10": "Interactive Poll (YES/NO)",
    "11": "Follow & Brand Ending",
}


def detect_50_islands(wav_path: Path) -> list[tuple[float, float]]:
    with wave.open(str(wav_path), "rb") as w:
        sr, nch = w.getframerate(), w.getnchannels()
        raw = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0
        if nch == 2:
            raw = raw.reshape(-1, 2).mean(axis=1)
    hop = int(sr * 0.01)
    rms = np.sqrt(np.mean(raw[: len(raw) // hop * hop].reshape(-1, hop) ** 2, axis=1))
    db = 20.0 * np.log10(np.maximum(rms, 1e-6))
    speech = db > -36.0
    gap = 0
    for i in range(len(speech)):
        if not speech[i]:
            gap += 1
        else:
            if 0 < gap <= 16:
                speech[i - gap : i] = True
            gap = 0
    islands: list[tuple[float, float]] = []
    in_sp, st = False, 0
    for i, v in enumerate(speech):
        if v and not in_sp:
            in_sp, st = True, i
        elif not v and in_sp:
            if i - st >= 8:
                islands.append((round(st * 0.01, 3), round(i * 0.01, 3)))
            in_sp = False
    if in_sp:
        islands.append((round(st * 0.01, 3), round(len(speech) * 0.01, 3)))
    return islands


def phonetic_weight(word: str) -> float:
    clean = re.sub(r"[.,…—?!\-\"']", "", word)
    s = 0.0
    for ch in clean:
        o = ord(ch)
        s += 0.28 if (0x0C3E <= o <= 0x0C4D or 0x0C01 <= o <= 0x0C03) else 1.0
    if re.search(r"\d", word):
        s += 3.2
    return max(1.4, s)


def fmt_srt(sec: float) -> str:
    ms = int(round(sec * 1000))
    h, rem = divmod(ms, 3600000)
    m, rem = divmod(rem, 60000)
    s, ms = divmod(rem, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def build_trimmed_90s_vo() -> tuple[list[dict], dict[str, dict]]:
    islands = detect_50_islands(RAW_WAV)
    assert len(islands) == len(ISLAND_DEFS) == 50, f"Expected 50 islands, got {len(islands)}"

    with wave.open(str(RAW_WAV), "rb") as w:
        sr = w.getframerate()
        nch = w.getnchannels()
        pcm = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).reshape(-1, nch).astype(np.float32) / 32768.0

    # Assemble tightened 1x waveform keeping breath padding (30ms attack / 45ms tail, non-overlapping)
    parts: list[np.ndarray] = []
    fade_s = int(0.008 * sr)
    t1x = 0.0
    spans_1x: list[tuple[float, float]] = []

    for idx, ((raw_s, raw_e), (sid, gap_after, te_txt, chunks)) in enumerate(zip(islands, ISLAND_DEFS)):
        prev_end = islands[idx - 1][1] if idx > 0 else 0.0
        next_start = islands[idx + 1][0] if idx + 1 < len(islands) else (len(pcm) / sr)

        pad_l = min(0.030, max(0.0, (raw_s - prev_end) * 0.45))
        pad_r = min(0.045, max(0.0, (next_start - raw_e) * 0.45))

        i0 = max(0, int(round((raw_s - pad_l) * sr)))
        i1 = min(len(pcm), int(round((raw_e + pad_r) * sr)))
        seg = pcm[i0:i1].copy()

        # Soft 8ms boundary taper so no cut click ever appears
        f = min(fade_s, len(seg) // 4)
        if f > 0:
            env = np.linspace(0.0, 1.0, f, dtype=np.float32)[:, None]
            seg[:f] *= env
            seg[-f:] *= env[::-1]

        sp_start_1x = t1x + pad_l
        sp_end_1x = t1x + (len(seg) / sr) - pad_r
        spans_1x.append((sp_start_1x, sp_end_1x))
        parts.append(seg)
        t1x += len(seg) / sr

        if gap_after > 0:
            gap_n = int(round(gap_after * sr))
            parts.append(np.zeros((gap_n, nch), dtype=np.float32))
            t1x += gap_n / sr

    combined_1x = np.vstack(parts)
    dur_1x = len(combined_1x) / sr

    # Target active narration finish at ~87.90s, leaving 2.10s for brand logo sting -> 90.00s total
    target_voice_end = 87.90
    tempo = max(1.0, min(1.12, dur_1x / target_voice_end))
    print(f"Tightened 1.0x narration duration: {dur_1x:.3f}s -> applying subtle atempo={tempo:.5f} -> ~{dur_1x/tempo:.3f}s")

    pcm_i16 = np.clip(combined_1x * 32767.0, -32768, 32767).astype(np.int16)
    with wave.open(str(TEMP_EDITED_WAV), "wb") as w:
        w.setnchannels(nch)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(pcm_i16.tobytes())

    # Apply pitch-preserving atempo, pad tail to exact 90.000s, loudnorm cleanly to -14 LUFS
    SOURCE_AUDIO.mkdir(parents=True, exist_ok=True)
    subprocess.run([
        "ffmpeg", "-y", "-v", "error", "-i", str(TEMP_EDITED_WAV),
        "-af", f"atempo={tempo:.6f},apad=whole_dur={TARGET_DUR:.3f},loudnorm=I=-14:TP=-1.5:LRA=9",
        "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", str(FINAL_VO_WAV),
    ], check=True)
    subprocess.run([
        "ffmpeg", "-y", "-v", "error", "-i", str(FINAL_VO_WAV),
        "-c:a", "libmp3lame", "-b:a", "192k", str(FINAL_VO_MP3),
    ], check=True)

    # Re-analyze RMS of FINAL_VO_WAV to lock caption timing tightly to actual scaled waveforms
    with wave.open(str(FINAL_VO_WAV), "rb") as w:
        sr_f, nch_f = w.getframerate(), w.getnchannels()
        fpcm = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0
        if nch_f == 2:
            fpcm = fpcm.reshape(-1, 2).mean(axis=1)
    hop = int(sr_f * 0.01)
    rms = np.sqrt(np.mean(fpcm[: len(fpcm) // hop * hop].reshape(-1, hop) ** 2, axis=1))

    # Build final island metadata & Tenglish cues
    final_islands = []
    cues = []
    scenes: dict[str, dict] = {}

    for idx, ((s1x, e1x), (sid, _, te_txt, chunks)) in enumerate(zip(spans_1x, ISLAND_DEFS)):
        st = round(s1x / tempo, 3)
        en = round(e1x / tempo, 3)
        final_islands.append({
            "island_id": idx + 1,
            "scene_id": sid,
            "start": st,
            "end": en,
            "telugu": te_txt,
            "tenglish": " ".join(chunks),
        })

        # Accumulate scene voice bounds
        if sid not in scenes:
            scenes[sid] = {
                "scene_id": sid,
                "title": SCENE_TITLES[sid],
                "voice_start": st,
                "voice_end": en,
                "telugu_parts": [te_txt],
                "islands": [final_islands[-1]],
            }
        else:
            scenes[sid]["voice_end"] = en
            scenes[sid]["telugu_parts"].append(te_txt)
            scenes[sid]["islands"].append(final_islands[-1])

        # Split island span across 2-3 word chunks proportionally using RMS curve inside [st, en]
        i0 = max(0, int(round(st / 0.01)))
        i1 = min(len(rms), max(i0 + 2, int(round(en / 0.01))))
        seg_rms = np.clip(rms[i0:i1], 0.012, None)
        cdf = np.cumsum(seg_rms)
        cdf /= cdf[-1]
        t_grid = np.linspace(st, en, len(cdf))

        chunk_weights = [sum(phonetic_weight(w) for w in ch.split()) for ch in chunks]
        tot_w = sum(chunk_weights)
        acc = 0.0
        for c_idx, (ch, cw) in enumerate(zip(chunks, chunk_weights)):
            u0 = acc / tot_w
            acc += cw
            u1 = acc / tot_w
            cs = round(float(np.interp(u0, np.concatenate([[0.0], cdf]), np.concatenate([[st], t_grid]))), 3)
            ce = round(float(np.interp(u1, np.concatenate([[0.0], cdf]), np.concatenate([[st], t_grid]))), 3)
            if c_idx == 0:
                cs = round(max(0.0, st - 0.02), 3)
            if c_idx == len(chunks) - 1:
                ce = round(min(TARGET_DUR, en + 0.08), 3)

            words_txt = ch.split()
            w_wts = [phonetic_weight(w) for w in words_txt]
            w_tot = sum(w_wts)
            wa = 0.0
            word_items = []
            for w_txt, ww in zip(words_txt, w_wts):
                wu0 = wa / w_tot
                wa += ww
                wu1 = wa / w_tot
                ws = round(cs + (ce - cs) * wu0, 3)
                we = round(cs + (ce - cs) * wu1, 3)
                word_items.append({"t": w_txt, "s": ws, "e": we})
            cues.append({"s": cs, "e": ce, "words": word_items})

    # Ensure strictly non-overlapping sequential cues
    for i in range(1, len(cues)):
        if cues[i - 1]["e"] > cues[i]["s"]:
            cues[i - 1]["e"] = round(cues[i]["s"] - 0.01, 3)
            if cues[i - 1]["words"]:
                cues[i - 1]["words"][-1]["e"] = cues[i - 1]["e"]

    # Snap scene boundaries to clean midpoints between scene gaps -> exact integers @ 30fps
    ordered_sids = sorted(scenes.keys())
    prev_end_frame = 0
    for i, sid in enumerate(ordered_sids):
        sc = scenes[sid]
        sc["start_frame"] = prev_end_frame
        sc["start_time"] = round(prev_end_frame / FPS, 4)
        if i + 1 < len(ordered_sids):
            next_vs = scenes[ordered_sids[i + 1]]["voice_start"]
            mid_t = (sc["voice_end"] + next_vs) * 0.5
            end_frame = int(round(mid_t * FPS))
        else:
            end_frame = TARGET_FRAMES
        sc["end_frame"] = end_frame
        sc["end_time"] = round(end_frame / FPS, 4)
        sc["narration_text"] = " ".join(sc["telugu_parts"])
        prev_end_frame = end_frame

    # Export SOURCE/caption-cues.js matching ENGINE/subtitles/telugu-subtitles.js schema ({ start, end, text, words: [[s, e, t]] })
    js_lines = ["export const SUB_CUES = ["]
    for c in cues:
        txt = " ".join(w["t"] for w in c["words"])
        w_str = ", ".join(f"[{w['s']:.3f}, {w['e']:.3f}, {json.dumps(w['t'])}]" for w in c["words"])
        js_lines.append(f"  {{ start: {c['s']:.3f}, end: {c['e']:.3f}, text: {json.dumps(txt)}, words: [{w_str}] }},")
    js_lines.append("];\n")
    OUT_CUES_JS.write_text("\n".join(js_lines), encoding="utf-8")

    # Export SUBTITLES.srt
    srt_lines = []
    for idx, c in enumerate(cues, 1):
        txt = " ".join(w["t"] for w in c["words"])
        srt_lines.append(f"{idx}\n{fmt_srt(c['s'])} --> {fmt_srt(c['e'])}\n{txt}\n")
    OUT_SRT.write_text("\n".join(srt_lines), encoding="utf-8")

    # Export AUDIO/scene-timings.json and SOURCE/scene-timings.js
    payload = {
        "tempo_factor": round(tempo, 6),
        "raw_trimmed_dur": round(dur_1x, 4),
        "duration_sec": TARGET_DUR,
        "fps": FPS,
        "total_frames": TARGET_FRAMES,
        "scenes": scenes,
        "islands": final_islands,
    }
    OUT_TIMINGS.write_text(json.dumps(payload, indent=2, ensure_ascii=False), encoding="utf-8")
    OUT_TIMINGS_JS.write_text("export const SCENE_TIMINGS = " + json.dumps(payload, indent=2, ensure_ascii=False) + ";\n", encoding="utf-8")

    return final_islands, scenes


def build_sound_design(scenes: dict[str, dict], islands: list[dict]):
    sr = 48000
    n = int(sr * TARGET_DUR)
    t = np.arange(n, dtype=np.float32) / sr
    mix = np.zeros(n, dtype=np.float32)

    # Subtle ambient tech-documentary bed (C# minor atmospheric pad + soft pulse)
    pad = (
        0.020 * np.sin(2 * np.pi * 69.30 * t)  # C#2
        + 0.015 * np.sin(2 * np.pi * 138.59 * t)  # C#3
        + 0.010 * np.sin(2 * np.pi * 207.65 * t)  # G#3
        + 0.008 * np.sin(2 * np.pi * 246.94 * t)  # B3
    )
    # Slow documentary swell envelope + fade in/out
    lfo = 0.72 + 0.28 * np.sin(2 * np.pi * 0.14 * t)
    mix += pad * lfo * np.clip(t / 1.8, 0, 1) * np.clip((TARGET_DUR - t) / 1.8, 0, 1)

    def add_tone(start_t: float, dur: float, f0: float, f1: float, amp: float):
        i0 = int(start_t * sr)
        m = min(int(dur * sr), n - i0)
        if i0 < 0 or m <= 10:
            return
        lt = np.arange(m, dtype=np.float32) / sr
        freq = f0 + (f1 - f0) * (lt / max(dur, 1e-4))
        phase = 2 * np.pi * np.cumsum(freq) / sr
        env = np.sin(np.pi * lt / max(dur, 1e-4)) ** 1.6
        mix[i0 : i0 + m] += amp * np.sin(phase) * env

    def add_click(start_t: float, freq: float = 1350.0, amp: float = 0.09):
        add_tone(start_t, 0.032, freq, freq * 0.55, amp)

    # Scene downbeat markers & tactical UI sound cues
    for sid, sc in scenes.items():
        st = sc["start_time"]
        if sid != "01":
            add_tone(st, 0.35, 92.0, 58.0, 0.085)  # subtle cinematic sub-whoosh

    # Tactile cues aligned to spoken scenes:
    # Scene 04 live browser: screen scan sweep, button lock, mouse click, crisp keystrokes
    s04 = scenes["04"]["islands"]
    add_tone(s04[2]["start"], 0.45, 520, 880, 0.045)  # AI observes screen
    add_tone(s04[3]["start"] + 0.15, 0.16, 760, 1140, 0.065)  # target reticle lock
    add_click(s04[4]["start"] + 0.22, 1650.0, 0.11)  # mouse click
    type_st = s04[5]["start"]
    for k in range(7):
        add_click(type_st + 0.10 + k * 0.14, 1950 + (k % 3) * 140, 0.048)

    # Scene 06 4-step verification chime
    s06 = scenes["06"]["islands"]
    for b_idx in range(1, min(5, len(s06))):
        add_tone(s06[b_idx]["start"] + 0.1, 0.22, 480 + b_idx * 110, 540 + b_idx * 110, 0.055)

    # Scene 07 alert pulse
    s07 = scenes["07"]["islands"]
    add_tone(s07[0]["start"], 0.32, 310, 220, 0.075)
    add_click(s07[1]["start"] + 0.25, 420.0, 0.09)

    # Scene 08 approval chime
    s08 = scenes["08"]["islands"]
    add_tone(s08[-1]["start"] + 0.15, 0.36, 587.33, 880.0, 0.08)

    # Scene 10 interactive poll click & Scene 11 closing chord
    s10 = scenes["10"]["islands"]
    add_click(s10[1]["start"] + 0.05, 1120.0, 0.08)
    add_click(s10[2]["start"] + 0.05, 880.0, 0.08)
    add_tone(87.85, 2.0, 138.59, 138.59, 0.08)
    add_tone(87.90, 1.9, 277.18, 277.18, 0.05)
    add_tone(87.95, 1.8, 415.30, 415.30, 0.04)

    stereo = np.column_stack([mix, mix])
    i16 = np.clip(stereo * 32767.0, -32768, 32767).astype(np.int16)
    with wave.open(str(FINAL_SFX_WAV), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(i16.tobytes())
    SRC_SFX_WAV.write_bytes(FINAL_SFX_WAV.read_bytes())


if __name__ == "__main__":
    islands, scenes = build_trimmed_90s_vo()
    build_sound_design(scenes, islands)
    print(f"Generated {len(islands)} islands across {len(scenes)} scenes -> 90.00s (2700 frames)")
    for sid, sc in sorted(scenes.items()):
        print(f"  Scene {sid}: {sc['start_time']:5.2f} -> {sc['end_time']:5.2f}s (f{sc['start_frame']:4d}-{sc['end_frame']:4d}) | voice {sc['voice_start']:.2f}-{sc['voice_end']:.2f}s | {sc['title']}")
