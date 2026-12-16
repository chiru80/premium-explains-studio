"""Generate Telugu documentary narration (edge-tts te-IN-MohanNeural),
procedural sound design, and voiceover-synced short 2-3 word captions for Video 02."""
from __future__ import annotations

import asyncio
import json
import math
import re
import subprocess
import wave
from pathlib import Path
import numpy as np
import edge_tts

ROOT = Path(__file__).resolve().parents[1]
AUDIO_DIR = ROOT / "AUDIO"
RAW_DIR = AUDIO_DIR / "raw_scenes"
SOURCE_DIR = ROOT / "SOURCE"
SOURCE_AUDIO = SOURCE_DIR / "assets" / "audio"
OUT_CUES_JS = SOURCE_DIR / "caption-cues.js"
OUT_SRT = ROOT / "SUBTITLES.srt"
OUT_TIMING_JSON = AUDIO_DIR / "scene-timings.json"

VOICE = "te-IN-MohanNeural"

# Each scene has: (id, window_start, window_end, full_telugu_text, short_2_3_word_phrases)
SCENES = [
    ("01", 0.00, 7.00,
     "మీరు స్విచ్ ఆన్ చేయగానే క్షణాల్లో మీ ఇంట్లో లైట్ వెలుగుతుంది. కానీ ఆ విద్యుత్ మీ ఇంటికి ఎలా చేరుతుంది?",
     ["మీరు స్విచ్ ఆన్", "చేయగానే… క్షణాల్లో", "మీ ఇంట్లో లైట్", "వెలుగుతుంది.", "కానీ ఆ విద్యుత్", "మీ ఇంటికి ఎలా", "చేరుతుంది?"]),
    ("02", 7.00, 11.40,
     "ఈ ప్రయాణం మొదలయ్యేది విద్యుత్ ఉత్పత్తి కేంద్రాల్లో.",
     ["ఈ ప్రయాణం మొదలయ్యేది", "విద్యుత్ ఉత్పత్తి కేంద్రాల్లో."]),
    ("03", 11.40, 19.00,
     "బొగ్గు, నీరు, గాలి వంటి శక్తి వనరులతో టర్బైన్లు తిరుగుతాయి. జనరేటర్లు విద్యుత్‌ను ఉత్పత్తి చేస్తాయి.",
     ["బొగ్గు, నీరు, గాలి", "వంటి శక్తి వనరులతో", "టర్బైన్లు తిరుగుతాయి.", "జనరేటర్లు విద్యుత్‌ను", "ఉత్పత్తి చేస్తాయి."]),
    ("04", 19.00, 25.00,
     "దూర ప్రాంతాలకు పంపే ముందు, ట్రాన్స్‌ఫార్మర్లు విద్యుత్ వోల్టేజ్‌ను చాలా ఎక్కువగా పెంచుతాయి.",
     ["దూర ప్రాంతాలకు", "పంపే ముందు,", "ట్రాన్స్‌ఫార్మర్లు విద్యుత్", "వోల్టేజ్‌ను చాలా ఎక్కువగా", "పెంచుతాయి."]),
    ("05", 25.00, 32.00,
     "ఎందుకంటే అధిక వోల్టేజ్‌తో అదే విద్యుత్ శక్తిని తక్కువ కరెంట్‌తో పంపవచ్చు. దాంతో వైర్లలో శక్తి నష్టం తగ్గుతుంది.",
     ["ఎందుకంటే అధిక వోల్టేజ్‌తో", "అదే విద్యుత్ శక్తిని", "తక్కువ కరెంట్‌తో పంపవచ్చు.", "దాంతో వైర్లలో", "శక్తి నష్టం తగ్గుతుంది."]),
    ("06", 32.00, 38.00,
     "భారీ విద్యుత్ లైన్లు, సబ్‌స్టేషన్లు కలిసి దేశవ్యాప్తంగా అనుసంధానమైన గ్రిడ్‌ను ఏర్పరుస్తాయి.",
     ["భారీ విద్యుత్ లైన్లు,", "సబ్‌స్టేషన్లు కలిసి", "దేశవ్యాప్తంగా అనుసంధానమైన", "గ్రిడ్‌ను ఏర్పరుస్తాయి."]),
    ("07", 38.00, 44.00,
     "మీ ప్రాంతానికి దగ్గరగా ఉన్న సబ్‌స్టేషన్లలో వోల్టేజ్‌ను దశలవారీగా తగ్గిస్తారు.",
     ["మీ ప్రాంతానికి దగ్గరగా", "ఉన్న సబ్‌స్టేషన్లలో", "వోల్టేజ్‌ను దశలవారీగా", "తగ్గిస్తారు."]),
    ("08", 44.00, 50.00,
     "అక్కడి నుంచి విద్యుత్ మీడియం వోల్టేజ్ పంపిణీ లైన్ల ద్వారా పట్టణాలు, గ్రామాలకు చేరుతుంది.",
     ["అక్కడి నుంచి విద్యుత్", "మీడియం వోల్టేజ్", "పంపిణీ లైన్ల ద్వారా", "పట్టణాలు, గ్రామాలకు", "చేరుతుంది."]),
    ("09", 50.00, 57.00,
     "మీ వీధిలో కనిపించే డిస్ట్రిబ్యూషన్ ట్రాన్స్‌ఫార్మర్ వోల్టేజ్‌ను ఇంటి వినియోగానికి అనువుగా తగ్గిస్తుంది.",
     ["మీ వీధిలో కనిపించే", "డిస్ట్రిబ్యూషన్ ట్రాన్స్‌ఫార్మర్", "వోల్టేజ్‌ను ఇంటి వినియోగానికి", "అనువుగా తగ్గిస్తుంది."]),
    ("10", 57.00, 63.00,
     "సాధారణ గృహ సింగిల్-ఫేజ్ సరఫరాలో వోల్టేజ్ సుమారు 230 వోల్ట్లు ఉంటుంది.",
     ["సాధారణ గృహ", "సింగిల్-ఫేజ్ సరఫరాలో", "వోల్టేజ్ సుమారు", "230 వోల్ట్లు ఉంటుంది."]),
    ("11", 63.00, 69.00,
     "తర్వాత సర్వీస్ లైన్, మీటర్, ఇంటి ఎలక్ట్రికల్ వైరింగ్ ద్వారా విద్యుత్ మీ ఇంటికి చేరుతుంది.",
     ["తర్వాత సర్వీస్ లైన్,", "మీటర్, ఇంటి ఎలక్ట్రికల్", "వైరింగ్ ద్వారా విద్యుత్", "మీ ఇంటికి చేరుతుంది."]),
    ("12", 69.00, 75.50,
     "మీరు స్విచ్ ఆన్ చేసినప్పుడు సర్క్యూట్ పూర్తవుతుంది. కరెంట్ ప్రవహించి బల్బు వెలుగుతుంది.",
     ["మీరు స్విచ్ ఆన్", "చేసినప్పుడు సర్క్యూట్", "పూర్తవుతుంది.", "కరెంట్ ప్రవహించి", "బల్బు వెలుగుతుంది."]),
    ("13", 75.50, 82.60,
     "అయితే గుర్తుంచుకోండి, విద్యుత్ లైన్లు, ట్రాన్స్‌ఫార్మర్లను ఎప్పుడూ తాకకండి. విద్యుత్ పనులను నిపుణులకే వదిలేయండి.",
     ["అయితే గుర్తుంచుకోండి…", "విద్యుత్ లైన్లు,", "ట్రాన్స్‌ఫార్మర్లను ఎప్పుడూ తాకకండి.", "విద్యుత్ పనులను", "నిపుణులకే వదిలేయండి."]),
    ("14", 82.60, 89.50,
     "ఒక స్విచ్ వెనుక ఇంత పెద్ద వ్యవస్థ ఉంది. ఇదే మన విద్యుత్ ప్రయాణం. మరిన్ని విషయాల కోసం, ప్రీమియం ఎక్స్‌ప్లెయిన్స్.",
     ["ఒక స్విచ్ వెనుక", "ఇంత పెద్ద వ్యవస్థ ఉంది.", "ఇదే మన విద్యుత్ ప్రయాణం.", "మరిన్ని విషయాల కోసం…", "ప్రీమియం ఎక్స్‌ప్లెయిన్స్."]),
]


def run(cmd: list[str]) -> str:
    return subprocess.run(cmd, check=True, capture_output=True, text=True).stdout.strip()


def probe_dur(path: Path) -> float:
    return float(run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", str(path)]))


async def synth_all():
    RAW_DIR.mkdir(parents=True, exist_ok=True)
    for sid, _, _, text, _ in SCENES:
        out_mp3 = RAW_DIR / f"raw_{sid}.mp3"
        if not out_mp3.exists() or out_mp3.stat().st_size < 2000:
            rate_str = "+16%" if sid == "14" else "+6%"
            comm = edge_tts.Communicate(text, VOICE, rate=rate_str)
            await comm.save(str(out_mp3))


def phonetic_weight(word: str) -> float:
    clean = re.sub(r"[.,…—?!-]", "", word)
    s = 0.0
    for ch in clean:
        o = ord(ch)
        s += 0.25 if (0x0C3E <= o <= 0x0C4D or 0x0C01 <= o <= 0x0C03) else 1.0
    if "230" in word:
        return 6.5
    return max(1.4, s)


def fmt_srt(sec: float) -> str:
    ms = int(round(sec * 1000))
    h, rem = divmod(ms, 3600000)
    m, rem = divmod(rem, 60000)
    s, ms = divmod(rem, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def build_sound_design(out_wav: Path, transition_times: list[float]):
    sr = 48000
    dur = 90.0
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)

    # Warm minimal documentary pad (D minor / D sus2 cinematic bed, gently ducked)
    bed = (
        0.22 * np.sin(2 * np.pi * 73.42 * t)
        + 0.14 * np.sin(2 * np.pi * 110.00 * t)
        + 0.08 * np.sin(2 * np.pi * 146.83 * t)
        + 0.06 * np.sin(2 * np.pi * 220.00 * t) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.18 * t))
    )
    # Slow breathing envelope + gentle fade-in/out
    env = 0.55 + 0.35 * np.sin(2 * np.pi * 0.07 * t)
    env *= np.minimum(1.0, t / 1.5) * np.minimum(1.0, (dur - t) / 2.2)
    mix = bed * env * 0.18

    # Subtle 50Hz mains harmonic shimmer during power-plant / transformer / grid middle act (13s..63s)
    mains_mask = np.clip((t - 12.5) / 1.0, 0, 1) * np.clip((63.5 - t) / 1.5, 0, 1)
    mix += (0.045 * np.sin(2 * np.pi * 50.0 * t) + 0.025 * np.sin(2 * np.pi * 100.0 * t)) * mains_mask

    # Crisp wall switch click SFX at 1.2s (Scene 01) and 70.8s (Scene 12)
    for click_t in [1.20, 70.80]:
        i0 = int(click_t * sr)
        L = int(0.055 * sr)
        tt = np.arange(L) / sr
        click = np.exp(-tt * 95) * (0.45 * np.sin(2 * np.pi * 1400 * tt) + 0.25 * np.sin(2 * np.pi * 280 * tt))
        mix[i0:i0 + L] += click * 0.65

    # Digital electricity meter beep pulse at 65.2s
    i0 = int(65.2 * sr)
    L = int(0.11 * sr)
    tt = np.arange(L) / sr
    mix[i0:i0 + L] += np.exp(-tt * 28) * 0.18 * np.sin(2 * np.pi * 1950 * tt)

    # Subtle low airy transition whoosh on scene boundaries
    rng = np.random.default_rng(42)
    noise = rng.normal(0, 1, n)
    # Soft lowpass smoothing on noise
    kernel = np.ones(48) / 48.0
    soft_noise = np.convolve(noise, kernel, mode="same")
    for wt in transition_times:
        i0 = max(0, int((wt - 0.18) * sr))
        L = min(n - i0, int(0.36 * sr))
        tt = np.linspace(-1, 1, L)
        mix[i0:i0 + L] += soft_noise[i0:i0 + L] * np.exp(-tt * tt * 5.0) * 0.22

    # Warm final brand chime chord at 84.3s
    i0 = int(84.3 * sr)
    L = min(n - i0, int(4.5 * sr))
    tt = np.arange(L) / sr
    chime = (
        0.14 * np.sin(2 * np.pi * 293.66 * tt)
        + 0.12 * np.sin(2 * np.pi * 440.00 * tt)
        + 0.10 * np.sin(2 * np.pi * 587.33 * tt)
    ) * np.exp(-tt * 0.75) * np.minimum(1.0, tt / 0.04)
    mix[i0:i0 + L] += chime

    pcm = np.clip(mix * 32767.0, -32767, 32767).astype(np.int16)
    out_wav.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(out_wav), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(pcm.tobytes())


def main():
    asyncio.run(synth_all())

    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    SOURCE_AUDIO.mkdir(parents=True, exist_ok=True)

    sr = 48000
    full_pcm = np.zeros(int(sr * 90.0), dtype=np.int16)
    cues = []
    timings = []

    for sid, win_s, win_e, _, phrases in SCENES:
        raw_mp3 = RAW_DIR / f"raw_{sid}.mp3"
        raw_wav = RAW_DIR / f"trim_{sid}.wav"
        # Trim leading/trailing digital silence & normalize cleanly
        run([
            "ffmpeg", "-y", "-v", "error", "-i", str(raw_mp3),
            "-af", "silenceremove=start_periods=1:start_silence=0.05:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_silence=0.05:start_threshold=-45dB,areverse,aresample=48000",
            "-ar", "48000", "-ac", "1", str(raw_wav),
        ])
        d = probe_dur(raw_wav)
        slot = (win_e - win_s) - 0.34  # leave gentle breathing gap
        fitted_wav = RAW_DIR / f"fit_{sid}.wav"
        tempo = max(0.95, min(1.32, d / max(0.8, slot))) if d > slot else 1.0
        run([
            "ffmpeg", "-y", "-v", "error", "-i", str(raw_wav),
            "-af", f"atempo={tempo:.4f},highpass=f=80,acompressor=threshold=-18dB:ratio=2.5:attack=10:release=120,loudnorm=I=-16:TP=-1.5:LRA=8,aresample=48000",
            "-ar", "48000", "-ac", "1", str(fitted_wav),
        ])

        with wave.open(str(fitted_wav), "rb") as w:
            seg = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16)
        actual_dur = len(seg) / sr
        start_t = win_s + 0.14
        i0 = int(start_t * sr)
        i1 = min(len(full_pcm), i0 + len(seg))
        full_pcm[i0:i1] = seg[:i1 - i0]

        # Extract RMS energy envelope inside this scene clip for 1:1 word timing
        x = seg.astype(np.float32) / 32768.0
        hop = int(sr * 0.01)
        rms = np.array([np.sqrt(np.mean(x[k:k + hop] ** 2)) for k in range(0, max(hop, len(x) - hop), hop)], dtype=np.float64)
        rms = np.clip(rms, 0.012, None)
        cdf = np.cumsum(rms)
        cdf = cdf / cdf[-1]

        words_flat = []
        for p_idx, phr in enumerate(phrases):
            for wd in phr.split():
                words_flat.append((p_idx, wd))
        w_ph = np.array([phonetic_weight(wd) for _, wd in words_flat], dtype=np.float64)
        cum_ph = np.concatenate([[0.0], np.cumsum(w_ph) / np.sum(w_ph)])
        t_grid = np.linspace(start_t, start_t + actual_dur, len(cdf))

        timed = []
        for k, (p_idx, wd) in enumerate(words_flat):
            t0 = float(np.interp(cum_ph[k], np.concatenate([[0.0], cdf]), np.concatenate([[start_t], t_grid])))
            t1 = float(np.interp(cum_ph[k + 1], np.concatenate([[0.0], cdf]), np.concatenate([[start_t], t_grid])))
            timed.append((p_idx, round(t0, 3), round(max(t0 + 0.08, t1), 3), wd))

        for p_idx in range(len(phrases)):
            pw = [(t0, t1, wd) for pi, t0, t1, wd in timed if pi == p_idx]
            cs = max(0.0, pw[0][0] - 0.04)
            ce = pw[-1][1] + (0.26 if p_idx == len(phrases) - 1 else 0.01)
            cues.append({"start": round(cs, 3), "end": round(ce, 3), "words": [[t0, t1, wd] for t0, t1, wd in pw]})

        timings.append({"scene": sid, "windowStart": win_s, "windowEnd": win_e, "voiceStart": round(start_t, 3), "voiceEnd": round(start_t + actual_dur, 3), "tempo": round(tempo, 3)})

    # Smooth any tiny overlaps between adjacent short cues
    for i in range(len(cues) - 1):
        if cues[i]["end"] > cues[i + 1]["start"]:
            mid = round((cues[i]["end"] + cues[i + 1]["start"]) * 0.5, 3)
            cues[i]["end"] = mid
            cues[i + 1]["start"] = mid

    nar_wav = AUDIO_DIR / "narration.wav"
    with wave.open(str(nar_wav), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(full_pcm.tobytes())

    nar_mp3 = AUDIO_DIR / "narration.mp3"
    run(["ffmpeg", "-y", "-v", "error", "-i", str(nar_wav), "-c:a", "libmp3lame", "-b:a", "192k", str(nar_mp3)])

    sfx_wav = AUDIO_DIR / "sound-design.wav"
    build_sound_design(sfx_wav, [t["windowEnd"] for t in timings[:-1]])

    for f in [nar_mp3, sfx_wav]:
        subprocess.run(["powershell", "-Command", f"Copy-Item '{f}' '{SOURCE_AUDIO / f.name}' -Force"], check=True)

    SOURCE_DIR.mkdir(parents=True, exist_ok=True)
    OUT_CUES_JS.write_text(
        "// Auto-generated short 2-3 word captions synced to AUDIO/narration.wav\n"
        f"export const SUB_CUES = {json.dumps(cues, ensure_ascii=False, indent=2)};\n",
        encoding="utf-8",
    )
    OUT_TIMING_JSON.write_text(json.dumps(timings, indent=2), encoding="utf-8")

    srt_lines = []
    for idx, c in enumerate(cues, 1):
        srt_lines.append(f"{idx}\n{fmt_srt(c['start'])} --> {fmt_srt(c['end'])}\n{' '.join(w[2] for w in c['words'])}\n")
    OUT_SRT.write_text("\n".join(srt_lines), encoding="utf-8")

    print(f"Generated 90.0s narration ({nar_mp3.stat().st_size} bytes), SFX, {len(cues)} synced short captions.")
    for t_info in timings:
        print(f"  Scene {t_info['scene']}: {t_info['voiceStart']:5.2f} -> {t_info['voiceEnd']:5.2f} (tempo {t_info['tempo']})")


if __name__ == "__main__":
    main()
