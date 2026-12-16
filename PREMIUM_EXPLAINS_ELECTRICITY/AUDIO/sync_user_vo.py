"""Sync user's uploaded voiceover (user_vo_norm.wav, 88.19s @ 1.0x), SFX,
and short 2-3 word RMS-aligned Tenglish captions into SOURCE/."""
from __future__ import annotations

import json
import re
import subprocess
import wave
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
AUDIO_DIR = ROOT / "AUDIO"
SOURCE_DIR = ROOT / "SOURCE"
SOURCE_AUDIO = SOURCE_DIR / "assets" / "audio"
USER_WAV = AUDIO_DIR / "user_vo_norm.wav"
OUT_CUES_JS = SOURCE_DIR / "caption-cues.js"
OUT_SRT = ROOT / "SUBTITLES.srt"

# Exact 35 detected speech segments -> short 2-3 word Tenglish chunks
SEG_PHRASES = [
    # Scene 01 (0.00 -> 6.95)
    (0.06, 3.56, ["Meeru switch on", "cheyagane kshanallo", "mee intlo light", "velugutundi."]),
    (4.08, 6.66, ["Kani aa vidyut", "mee intiki ela", "cherutundi?"]),
    # Scene 02 (6.95 -> 10.40)
    (7.22, 10.12, ["Ee prayanam modalayyedi", "vidyut utpatti kendrallo."]),
    # Scene 03 (10.40 -> 17.85)
    (10.66, 14.88, ["Boggu, neeru, gali", "vanti shakti vanarulatho", "turbinelu tirugutayi."]),
    (15.38, 17.56, ["Generatorlu vidyutnu", "utpatti chestayi."]),
    # Scene 04 (17.85 -> 23.68)
    (18.10, 23.44, ["Doora prantalaku", "pampe mundu,", "transformerlu vidyut voltage-nu", "chala ekkuvaga penchutayi."]),
    # Scene 05 (23.68 -> 32.00)
    (23.90, 24.50, ["Endukante"]),
    (24.76, 27.16, ["adhika voltage-tho", "ade vidyut shaktini"]),
    (27.34, 28.70, ["takkuva current-tho pampavachu."]),
    (29.10, 29.66, ["Dantho"]),
    (29.88, 31.74, ["wirelalo shakti nashtam", "taggutundi."]),
    # Scene 06 (32.00 -> 38.62)
    (32.20, 34.98, ["Bhari vidyut linelu,", "sub-stationlu kalisi"]),
    (35.26, 38.38, ["deshavyaptanga anusandhanamaina", "grid-nu erparustayi."]),
    # Scene 07 (38.62 -> 43.80)
    (38.84, 41.34, ["Mee prantaniki daggaraga", "unna sub-stationlalo"]),
    (41.60, 43.60, ["voltage-nu dashalavariga", "taggistaru."]),
    # Scene 08 (43.80 -> 49.80)
    (44.00, 44.74, ["Akkadi nunchi"]),
    (44.98, 47.44, ["vidyut medium voltage", "pampini linela dwara"]),
    (47.76, 49.56, ["pattanalu, gramalaku", "cherutundi."]),
    # Scene 09 (49.80 -> 55.80)
    (50.00, 53.18, ["Mee veedhilo kanipinche", "distribution transformer"]),
    (53.48, 55.58, ["voltage-nu inti viniyoganiki", "anuvuga taggistundi."]),
    # Scene 10 (55.80 -> 61.50)
    (56.02, 58.38, ["Sadharana gruha", "single-phase sarafaralo"]),
    (58.64, 61.30, ["voltage sumaru", "230 voltlu untundi."]),
    # Scene 11 (61.50 -> 67.55)
    (61.72, 62.28, ["Tharvatha"]),
    (62.52, 64.00, ["service line, meter,"]),
    (64.28, 67.34, ["inti electrical wiring", "dwara vidyut", "mee intiki cherutundi."]),
    # Scene 12 (67.55 -> 73.20)
    (67.74, 70.40, ["Meeru switch on", "chesinappudu circuit poorthavutundi."]),
    (70.82, 71.78, ["Current pravahinchi"]),
    (72.02, 72.98, ["bulb velugutundi."]),
    # Scene 13 (73.20 -> 80.40)
    (73.38, 74.30, ["Ayithe gurtunchukondi…"]),
    (74.66, 77.72, ["vidyut linelu, transformerlanu", "eppudu takakandi."]),
    (78.12, 80.18, ["Vidyut panulanu", "nipunulake vadileyandi."]),
    # Scene 14 (80.40 -> 90.00)
    (80.64, 83.18, ["Oka switch venuka", "inta pedda vyavastha undi."]),
    (83.60, 85.18, ["Ide mana", "vidyut prayanam."]),
    (85.58, 86.68, ["Marinni vishayala kosam…"]),
    (87.02, 88.06, ["Premium Explains."]),
]


def run(cmd: list[str]) -> None:
    subprocess.run(cmd, check=True, capture_output=True)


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


def build_sound_design(out_wav: Path):
    sr = 48000
    dur = 90.0
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)

    bed = (
        0.22 * np.sin(2 * np.pi * 73.42 * t)
        + 0.14 * np.sin(2 * np.pi * 110.00 * t)
        + 0.08 * np.sin(2 * np.pi * 146.83 * t)
        + 0.06 * np.sin(2 * np.pi * 220.00 * t) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.18 * t))
    )
    env = 0.55 + 0.35 * np.sin(2 * np.pi * 0.07 * t)
    env *= np.minimum(1.0, t / 1.5) * np.minimum(1.0, (dur - t) / 2.2)
    mix = bed * env * 0.18

    # Subtle 50Hz mains harmonic shimmer across plant/grid middle act (10.4s..61.5s)
    mains_mask = np.clip((t - 10.4) / 1.0, 0, 1) * np.clip((61.5 - t) / 1.5, 0, 1)
    mix += (0.045 * np.sin(2 * np.pi * 50.0 * t) + 0.025 * np.sin(2 * np.pi * 100.0 * t)) * mains_mask

    # Crisp wall switch click SFX at 1.20s (Scene 01) and 68.80s (Scene 12)
    for click_t in [1.20, 68.80]:
        i0 = int(click_t * sr)
        L = int(0.055 * sr)
        tt = np.arange(L) / sr
        click = np.exp(-tt * 95) * (0.45 * np.sin(2 * np.pi * 1400 * tt) + 0.25 * np.sin(2 * np.pi * 280 * tt))
        mix[i0:i0 + L] += click * 0.65

    # Digital energy meter beep pulse at 63.20s (Scene 11)
    i0 = int(63.20 * sr)
    L = int(0.11 * sr)
    tt = np.arange(L) / sr
    mix[i0:i0 + L] += np.exp(-tt * 28) * 0.18 * np.sin(2 * np.pi * 1950 * tt)

    # Transition whooshes aligned to user VO scene cuts
    rng = np.random.default_rng(42)
    soft_noise = np.convolve(rng.normal(0, 1, n), np.ones(48) / 48.0, mode="same")
    for wt in [6.95, 10.40, 17.85, 23.68, 32.00, 38.62, 43.80, 49.80, 55.80, 61.50, 67.55, 73.20, 80.40]:
        i0 = max(0, int((wt - 0.18) * sr))
        L = min(n - i0, int(0.36 * sr))
        tt = np.linspace(-1, 1, L)
        mix[i0:i0 + L] += soft_noise[i0:i0 + L] * np.exp(-tt * tt * 5.0) * 0.22

    # Warm final brand chime chord at 83.30s
    i0 = int(83.30 * sr)
    L = min(n - i0, int(6.2 * sr))
    tt = np.arange(L) / sr
    chime = (
        0.14 * np.sin(2 * np.pi * 293.66 * tt)
        + 0.12 * np.sin(2 * np.pi * 440.00 * tt)
        + 0.10 * np.sin(2 * np.pi * 587.33 * tt)
    ) * np.exp(-tt * 0.65) * np.minimum(1.0, tt / 0.04)
    mix[i0:i0 + L] += chime

    pcm = np.clip(mix * 32767.0, -32767, 32767).astype(np.int16)
    with wave.open(str(out_wav), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(pcm.tobytes())


def main():
    nar_wav = AUDIO_DIR / "narration.wav"
    nar_mp3 = AUDIO_DIR / "narration.mp3"
    run([
        "ffmpeg", "-y", "-v", "error", "-i", str(USER_WAV),
        "-af", "apad=whole_dur=90.000,atrim=duration=90.000,asetpts=PTS-STARTPTS",
        "-ar", "48000", "-ac", "1", "-c:a", "pcm_s16le", str(nar_wav),
    ])
    run(["ffmpeg", "-y", "-v", "error", "-i", str(nar_wav), "-c:a", "libmp3lame", "-b:a", "192k", str(nar_mp3)])

    with wave.open(str(nar_wav), "rb") as w:
        sr = w.getframerate()
        x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0
    hop = int(sr * 0.01)
    rms = np.array([np.sqrt(np.mean(x[k:k + hop] ** 2)) for k in range(0, len(x) - hop, hop)], dtype=np.float64)

    cues = []
    for seg_s, seg_e, phrases in SEG_PHRASES:
        words_flat = [(pi, wd) for pi, phr in enumerate(phrases) for wd in phr.split()]
        i0 = max(0, int(seg_s / 0.01))
        i1 = min(len(rms), max(i0 + 2, int(seg_e / 0.01)))
        seg_rms = np.clip(rms[i0:i1], 0.012, None)
        cdf = np.cumsum(seg_rms)
        cdf = cdf / cdf[-1]

        w_ph = np.array([phonetic_weight(wd) for _, wd in words_flat], dtype=np.float64)
        cum_ph = np.concatenate([[0.0], np.cumsum(w_ph) / np.sum(w_ph)])
        t_grid = np.linspace(seg_s, seg_e, len(cdf))

        timed = []
        for k, (pi, wd) in enumerate(words_flat):
            t0 = float(np.interp(cum_ph[k], np.concatenate([[0.0], cdf]), np.concatenate([[seg_s], t_grid])))
            t1 = float(np.interp(cum_ph[k + 1], np.concatenate([[0.0], cdf]), np.concatenate([[seg_s], t_grid])))
            timed.append((pi, round(t0, 3), round(max(t0 + 0.08, t1), 3), wd))

        for pi in range(len(phrases)):
            pw = [(t0, t1, wd) for p_idx, t0, t1, wd in timed if p_idx == pi]
            cs = max(0.0, pw[0][0] - 0.04)
            ce = pw[-1][1] + (0.24 if pi == len(phrases) - 1 else 0.01)
            cues.append({"start": round(cs, 3), "end": round(ce, 3), "words": [[t0, t1, wd] for t0, t1, wd in pw]})

    for i in range(len(cues) - 1):
        if cues[i]["end"] > cues[i + 1]["start"]:
            mid = round((cues[i]["end"] + cues[i + 1]["start"]) * 0.5, 3)
            cues[i]["end"] = mid
            cues[i + 1]["start"] = mid

    sfx_wav = AUDIO_DIR / "sound-design.wav"
    build_sound_design(sfx_wav)

    SOURCE_AUDIO.mkdir(parents=True, exist_ok=True)
    subprocess.run(["powershell", "-Command", f"Copy-Item '{nar_mp3}' '{SOURCE_AUDIO / 'narration.mp3'}' -Force; Copy-Item '{sfx_wav}' '{SOURCE_AUDIO / 'sound-design.wav'}' -Force"], check=True)

    OUT_CUES_JS.write_text(
        "// Auto-generated short 2-3 word captions synced to user voiceover (1.0x native speed)\n"
        f"export const SUB_CUES = {json.dumps(cues, ensure_ascii=False, indent=2)};\n",
        encoding="utf-8",
    )
    srt_lines = [
        f"{idx}\n{fmt_srt(c['start'])} --> {fmt_srt(c['end'])}\n{' '.join(w[2] for w in c['words'])}\n"
        for idx, c in enumerate(cues, 1)
    ]
    OUT_SRT.write_text("\n".join(srt_lines), encoding="utf-8")
    print(f"Synced user VO (88.19s native -> 90.0s), SFX, and {len(cues)} short captions.")


if __name__ == "__main__":
    main()
