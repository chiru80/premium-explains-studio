"""Build unaltered 1.0x real ElevenLabs Telugu voiceover pipeline for PREMIUM_EXPLAINS_AI_AGENTS_V4_VAL.
Preserves 100% of original speech rate & natural breath timing (zero atempo/trimming), loudnorms cleanly to -14 LUFS,
detects all 50 authentic RMS speech islands directly from user_vo_raw.mp3, builds synchronized 109.60s sound-design.wav,
and exports crisp 2-3 word Telugu script subtitle cues (SOURCE/caption-cues.js), SUBTITLES.srt, and SOURCE/scene-timings.js."""
from __future__ import annotations

import json
import re
import subprocess
import wave
from pathlib import Path
import numpy as np

VAL_ROOT = Path(__file__).resolve().parents[1]
AI_AGENTS_RAW_MP3 = VAL_ROOT.parent / "PREMIUM_EXPLAINS_AI_AGENTS" / "AUDIO" / "user_vo_raw.mp3"

AUDIO_DIR = VAL_ROOT / "AUDIO"
SOURCE_DIR = VAL_ROOT / "SOURCE"
SOURCE_AUDIO = SOURCE_DIR / "assets" / "audio"

RAW_DECODED_WAV = AUDIO_DIR / "narration_raw_1x.wav"
FINAL_VO_WAV = AUDIO_DIR / "narration_1x_val.wav"
FINAL_VO_MP3 = SOURCE_AUDIO / "narration.mp3"
FINAL_SFX_WAV = AUDIO_DIR / "sound-design.wav"
SRC_SFX_WAV = SOURCE_AUDIO / "sound-design.wav"

OUT_CUES_JS = SOURCE_DIR / "caption-cues.js"
OUT_TIMINGS_JS = SOURCE_DIR / "scene-timings.js"
OUT_TIMINGS_JSON = AUDIO_DIR / "scene-timings.json"
OUT_SRT = VAL_ROOT / "SUBTITLES.srt"

FPS = 30
TARGET_DUR = 109.60  # 3288 exact frames @ 30fps (allows unaltered ~106.84s speech + 2.7s brand endcard hold)
TARGET_FRAMES = int(round(TARGET_DUR * FPS))

# Authoritative 50 Telugu utterances matching TELUGU_SCRIPT.md and the user's ElevenLabs recording word-for-word.
ISLAND_DEFS = [
    ("01", "మీరు కంప్యూటర్ ముందు లేకపోయినా"),
    ("01", "మీ బదులుగా ఏఐ వెబ్‌సైట్లు ఓపెన్ చేసి"),
    ("01", "ఫారమ్‌లు నింపి"),
    ("01", "పనులు పూర్తి చేస్తే ఎలా ఉంటుంది?"),
    ("02", "ఇది సైన్స్ ఫిక్షన్ కాదు."),
    ("02", "ఏఐ ప్రపంచంలో వేగంగా అభివృద్ధి చెందుతున్న కొత్త టెక్నాలజీ."),
    ("02", "దీని పేరే"),
    ("02", "ఏఐ ఏజెంట్స్."),
    ("03", "సాధారణంగా మనం ఏఐని ఏదైనా ప్రశ్న అడుగుతాం,"),
    ("03", "అది మనకు సమాధానం ఇస్తుంది."),
    ("03", "కానీ ఏఐ ఏజెంట్ మాత్రం"),
    ("03", "మనం చెప్పిన పనిని పూర్తి చేయడానికి ప్రయత్నిస్తుంది."),
    ("04", "ఉదాహరణకు"),
    ("04", "ఒక వెబ్‌సైట్ ఓపెన్ చేయమని చెప్పండి."),
    ("04", "ఏఐ మీ స్క్రీన్‌ను పరిశీలిస్తుంది."),
    ("04", "అవసరమైన బటన్‌ను గుర్తిస్తుంది."),
    ("04", "మౌస్‌తో క్లిక్ చేస్తుంది."),
    ("04", "వివరాలను టైప్ చేస్తుంది."),
    ("05", "అంతే కాదు,"),
    ("05", "ఒక పనిని పూర్తి చేయడానికి అనేక వెబ్‌సైట్లు అప్లికేషన్ల మధ్య కూడా పని చేయగలదు."),
    ("06", "కానీ ఇదంతా ఎలా సాధ్యమవుతుంది?"),
    ("06", "ఏఐ మీ సూచనలను అర్థం చేసుకుంటుంది."),
    ("06", "స్క్రీన్‌పై ఉన్న సమాచారాన్ని పరిశీలిస్తుంది."),
    ("06", "తర్వాత ఏం చేయాలో నిర్ణయించి"),
    ("06", "ఒక్కో అడుగు వేస్తుంది."),
    ("06", "పని పూర్తయిందో లేదో కూడా తనిఖీ చేస్తుంది."),
    ("07", "అయితే ఒక ప్రమాదం కూడా ఉంది."),
    ("07", "ఏఐ"),
    ("07", "తప్పుగా క్లిక్ చేయవచ్చు."),
    ("07", "తప్పుడు సమాచారం అర్థం చేసుకోవచ్చు."),
    ("07", "మన వ్యక్తిగత సమాచారాన్ని కూడా ప్రమాదంలో పడేయవచ్చు."),
    ("08", "అందుకే,"),
    ("08", "ముఖ్యమైన పనులు,"),
    ("08", "డబ్బు చెల్లింపులు,"),
    ("08", "ఫైళ్లను తొలగించడం వంటి చర్యలకు మన అనుమతి,"),
    ("08", "పర్యవేక్షణ"),
    ("08", "చాలా అవసరం."),
    ("09", "ఒక్కసారి ఆలోచించండి…"),
    ("09", "భవిష్యత్తులో మనం కంప్యూటర్‌తో పని చేస్తామా,"),
    ("09", "లేక మన బదులుగా ఏఐతో పని చేయిస్తామా?"),
    ("10", "మీరు మీ కంప్యూటర్‌ను ఏఐకి అప్పగిస్తారా?"),
    ("10", "అవునా"),
    ("10", "కాదా?"),
    ("10", "ఎందుకో"),
    ("10", "కామెంట్ చేయండి."),
    ("11", "ఇలాంటి ఆసక్తికరమైన టెక్నాలజీ విషయాలను తెలుసుకోవడానికి"),
    ("11", "ప్రీమియం ఎక్స్‌ప్లెయిన్స్‌ను ఫాలో అవ్వండి."),
    ("11", "ఎందుకంటే,"),
    ("11", "టెక్నాలజీని చూడటం మాత్రమే కాదు,"),
    ("11", "దాని వెనుక ఉన్న అసలు విషయాన్ని అర్థం చేసుకోవాలి."),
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


def split_telugu_chunks(te_txt: str, max_words: int = 3) -> list[str]:
    words = te_txt.strip().split()
    if len(words) <= max_words:
        return [te_txt.strip()]
    chunks: list[str] = []
    i = 0
    while i < len(words):
        rem = len(words) - i
        if rem == 4:
            take = 2
        elif rem <= max_words:
            take = rem
        else:
            take = max_words
        chunks.append(" ".join(words[i : i + take]))
        i += take
    return chunks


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


def build_unaltered_1x_vo():
    assert AI_AGENTS_RAW_MP3.exists(), f"Missing real ElevenLabs file: {AI_AGENTS_RAW_MP3}"
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    SOURCE_AUDIO.mkdir(parents=True, exist_ok=True)

    # 1. Decode raw 1.0x MP3 directly (no tempo change, no cutting pauses)
    subprocess.run([
        "ffmpeg", "-y", "-v", "error", "-i", str(AI_AGENTS_RAW_MP3),
        "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", str(RAW_DECODED_WAV),
    ], check=True)

    # 2. Tail-pad to exact TARGET_DUR and loudnorm cleanly to -14 LUFS (pure 1.0x timing preserved!)
    subprocess.run([
        "ffmpeg", "-y", "-v", "error", "-i", str(RAW_DECODED_WAV),
        "-af", f"apad=whole_dur={TARGET_DUR:.3f},loudnorm=I=-14:TP=-1.5:LRA=9",
        "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", str(FINAL_VO_WAV),
    ], check=True)
    subprocess.run([
        "ffmpeg", "-y", "-v", "error", "-i", str(FINAL_VO_WAV),
        "-c:a", "libmp3lame", "-b:a", "192k", str(FINAL_VO_MP3),
    ], check=True)

    # 3. Detect exact 50 speech islands on the final 1.0x WAV
    islands = detect_50_islands(FINAL_VO_WAV)
    assert len(islands) == len(ISLAND_DEFS) == 50, f"Expected 50 1x speech islands, got {len(islands)}"

    with wave.open(str(FINAL_VO_WAV), "rb") as w:
        sr_f, nch_f = w.getframerate(), w.getnchannels()
        fpcm = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0
        if nch_f == 2:
            fpcm = fpcm.reshape(-1, 2).mean(axis=1)
    hop = int(sr_f * 0.01)
    rms = np.sqrt(np.mean(fpcm[: len(fpcm) // hop * hop].reshape(-1, hop) ** 2, axis=1))

    ctc_report_p = AUDIO_DIR / "telugu_alignment_report.json"
    ctc_map = {}
    if ctc_report_p.exists():
        for entry in json.loads(ctc_report_p.read_text(encoding="utf-8")):
            ctc_map[int(entry["island_id"])] = entry

    final_islands = []
    cues = []
    scenes: dict[str, dict] = {}
    ctc_diffs = []

    for idx, ((st, en), (sid, te_txt)) in enumerate(zip(islands, ISLAND_DEFS)):
        chunks = split_telugu_chunks(te_txt, max_words=3)
        ctc_entry = ctc_map.get(idx + 1)
        final_islands.append({
            "island_id": idx + 1,
            "scene_id": sid,
            "start": st,
            "end": en,
            "telugu": te_txt,
            "chunks": chunks,
            "alignment_mode": ctc_entry["alignment_mode"] if ctc_entry else "sentence_fallback",
            "mean_prob": ctc_entry.get("mean_prob") if ctc_entry else None,
        })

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

        i0 = max(0, int(round(st / 0.01)))
        i1 = min(len(rms), max(i0 + 2, int(round(en / 0.01))))
        seg_rms = np.clip(rms[i0:i1], 0.012, None)
        cdf = np.cumsum(seg_rms)
        cdf /= cdf[-1]
        t_grid = np.linspace(st, en, len(cdf))

        chunk_weights = [sum(phonetic_weight(w) for w in ch.split()) for ch in chunks]
        tot_w = sum(chunk_weights)
        acc = 0.0

        use_ctc_words = (
            ctc_entry is not None
            and ctc_entry.get("alignment_mode") == "ctc_word_verified"
            and len(ctc_entry.get("words", [])) == len(te_txt.strip().split())
        )
        ctc_words_flat = ctc_entry["words"] if use_ctc_words else []
        w_cursor = 0

        for c_idx, (ch, cw) in enumerate(zip(chunks, chunk_weights)):
            words_txt = ch.split()
            u0 = acc / tot_w
            acc += cw
            u1 = acc / tot_w
            rms_cs = round(float(np.interp(u0, np.concatenate([[0.0], cdf]), np.concatenate([[st], t_grid]))), 3)
            rms_ce = round(float(np.interp(u1, np.concatenate([[0.0], cdf]), np.concatenate([[st], t_grid]))), 3)

            if use_ctc_words:
                w_slice = ctc_words_flat[w_cursor : w_cursor + len(words_txt)]
                w_cursor += len(words_txt)
                cs = round(max(0.0, w_slice[0]["s"] - 0.015), 3)
                ce = round(min(TARGET_DUR, w_slice[-1]["e"] + 0.06), 3)
                word_items = [{"t": ww["t"], "s": ww["s"], "e": ww["e"]} for ww in w_slice]
                # Measure phonetic_weight estimate vs actual CTC speech timing
                w_wts = [phonetic_weight(w) for w in words_txt]
                w_tot = sum(w_wts)
                wa = 0.0
                for ww, p_wt in zip(w_slice, w_wts):
                    est_s = rms_cs + (rms_ce - rms_cs) * (wa / w_tot)
                    wa += p_wt
                    ctc_diffs.append(abs(ww["s"] - est_s))
                c_mode = "word"
            else:
                cs = rms_cs
                ce = rms_ce
                if c_idx == 0:
                    cs = round(max(0.0, st - 0.02), 3)
                if c_idx == len(chunks) - 1:
                    ce = round(min(TARGET_DUR, en + 0.10), 3)
                word_items = [{"t": w_txt, "s": cs, "e": ce} for w_txt in words_txt]
                c_mode = "sentence"

            cues.append({"s": cs, "e": ce, "sid": sid, "mode": c_mode, "words": word_items})

    if ctc_diffs:
        print(f"Alignment Delta (RMS+phonetic vs Telugu CTC on {len(ctc_diffs)} words): MAE={np.mean(ctc_diffs)*1000:.1f}ms, P95={np.percentile(ctc_diffs,95)*1000:.1f}ms, Max={np.max(ctc_diffs)*1000:.1f}ms")

    # Coalesce ultra-short cues within the same scene so no phrase flashes < 1.05s ("line_unread" gate)
    merged: list[dict] = []
    for c in cues:
        dur = c["e"] - c["s"]
        if merged and merged[-1]["sid"] == c["sid"] and (
            (merged[-1]["e"] - merged[-1]["s"] < 1.05 or dur < 1.05)
            and (len(merged[-1]["words"]) + len(c["words"]) <= 6)
            and (c["s"] - merged[-1]["e"] <= 0.65)
        ):
            merged[-1]["e"] = c["e"]
            if merged[-1]["mode"] == "sentence" or c["mode"] == "sentence":
                merged[-1]["mode"] = "sentence"
            merged[-1]["words"].extend(c["words"])
        else:
            merged.append(c)
    cues = merged

    # Ensure strictly non-overlapping sequential cues & extend trailing readability hold cleanly
    for i in range(len(cues)):
        if i + 1 < len(cues):
            next_s = cues[i + 1]["s"]
            if cues[i]["e"] > next_s:
                cues[i]["e"] = round(next_s - 0.015, 3)
            elif cues[i]["sid"] == cues[i + 1]["sid"] and (cues[i]["e"] - cues[i]["s"]) < 1.15:
                cues[i]["e"] = round(min(next_s - 0.03, cues[i]["s"] + 1.15), 3)
            if cues[i]["words"]:
                cues[i]["words"][-1]["e"] = max(cues[i]["words"][-1]["e"], cues[i]["e"])
                cues[i]["words"][-1]["e"] = min(cues[i]["words"][-1]["e"], cues[i]["e"])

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

    js_lines = ["export const SUB_CUES = ["]
    for c in cues:
        txt = " ".join(w["t"] for w in c["words"])
        w_str = ", ".join(f"[{w['s']:.3f}, {w['e']:.3f}, {json.dumps(w['t'], ensure_ascii=False)}]" for w in c["words"])
        js_lines.append(f"  {{ start: {c['s']:.3f}, end: {c['e']:.3f}, mode: {json.dumps(c.get('mode', 'word'))}, text: {json.dumps(txt, ensure_ascii=False)}, words: [{w_str}] }},")
    js_lines.append("];\n")
    OUT_CUES_JS.write_text("\n".join(js_lines), encoding="utf-8")

    srt_lines = []
    for idx, c in enumerate(cues, 1):
        txt = " ".join(w["t"] for w in c["words"])
        srt_lines.append(f"{idx}\n{fmt_srt(c['s'])} --> {fmt_srt(c['e'])}\n{txt}\n")
    OUT_SRT.write_text("\n".join(srt_lines), encoding="utf-8")

    payload = {
        "source_file": str(AI_AGENTS_RAW_MP3),
        "tempo_factor": 1.0,
        "duration_sec": TARGET_DUR,
        "fps": FPS,
        "total_frames": TARGET_FRAMES,
        "scenes": scenes,
        "islands": final_islands,
    }
    OUT_TIMINGS_JSON.write_text(json.dumps(payload, indent=2, ensure_ascii=False), encoding="utf-8")
    OUT_TIMINGS_JS.write_text("export const SCENE_TIMINGS = " + json.dumps(payload, indent=2, ensure_ascii=False) + ";\n", encoding="utf-8")
    return final_islands, scenes


def build_sound_design(scenes: dict[str, dict]):
    sr = 48000
    n = int(round(sr * TARGET_DUR))
    t = np.arange(n, dtype=np.float32) / sr
    mix = np.zeros(n, dtype=np.float32)

    # Consistent subtle ambient documentary underscore (C# minor pad)
    pad = (
        0.019 * np.sin(2 * np.pi * 69.30 * t)
        + 0.014 * np.sin(2 * np.pi * 138.59 * t)
        + 0.009 * np.sin(2 * np.pi * 207.65 * t)
        + 0.007 * np.sin(2 * np.pi * 246.94 * t)
    )
    lfo = 0.75 + 0.25 * np.sin(2 * np.pi * 0.12 * t)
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

    def add_click(start_t: float, freq: float = 1350.0, amp: float = 0.08):
        add_tone(start_t, 0.032, freq, freq * 0.55, amp)

    for sid, sc in scenes.items():
        if sid != "01":
            add_tone(sc["start_time"], 0.34, 92.0, 58.0, 0.075)

    # Scene 04 live browser SFX synced cleanly to unaltered 1x timestamps
    s04 = scenes["04"]["islands"]
    add_tone(s04[2]["start"], 0.45, 520, 880, 0.042)
    add_tone(s04[3]["start"] + 0.15, 0.16, 760, 1140, 0.06)
    add_click(s04[4]["start"] + 0.22, 1650.0, 0.095)
    type_st = s04[5]["start"]
    for k in range(7):
        add_click(type_st + 0.10 + k * 0.14, 1950 + (k % 3) * 140, 0.045)

    # Scene 06 4-step verification chimes
    s06 = scenes["06"]["islands"]
    for b_idx in range(1, min(5, len(s06))):
        add_tone(s06[b_idx]["start"] + 0.1, 0.22, 480 + b_idx * 110, 540 + b_idx * 110, 0.05)

    # Scene 07 alert pulse
    s07 = scenes["07"]["islands"]
    add_tone(s07[0]["start"], 0.32, 310, 220, 0.068)
    add_click(s07[1]["start"] + 0.25, 420.0, 0.08)

    # Scene 08 approval chime
    s08 = scenes["08"]["islands"]
    add_tone(s08[-1]["start"] + 0.15, 0.36, 587.33, 880.0, 0.072)

    # Scene 10 poll ticks & Scene 11 closing brand sting (at endcard 107.0s)
    s10 = scenes["10"]["islands"]
    add_click(s10[1]["start"] + 0.05, 1120.0, 0.075)
    add_click(s10[2]["start"] + 0.05, 880.0, 0.075)
    add_tone(107.00, 2.2, 138.59, 138.59, 0.075)
    add_tone(107.05, 2.1, 277.18, 277.18, 0.048)
    add_tone(107.10, 2.0, 415.30, 415.30, 0.036)

    stereo = np.column_stack([mix, mix])
    i16 = np.clip(stereo * 32767.0, -32768, 32767).astype(np.int16)
    with wave.open(str(FINAL_SFX_WAV), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(i16.tobytes())
    SRC_SFX_WAV.write_bytes(FINAL_SFX_WAV.read_bytes())


if __name__ == "__main__":
    islands, scenes = build_unaltered_1x_vo()
    build_sound_design(scenes)
    print(f"V4 1.0x Validated Voiceover: {len(islands)} islands | {len(scenes)} scenes | {TARGET_DUR:.2f}s ({TARGET_FRAMES} frames)")
    for sid, sc in sorted(scenes.items()):
        print(f"  Scene {sid}: {sc['start_time']:6.2f} -> {sc['end_time']:6.2f}s | voice {sc['voice_start']:6.2f}-{sc['voice_end']:6.2f}s | {sc['title']}")
