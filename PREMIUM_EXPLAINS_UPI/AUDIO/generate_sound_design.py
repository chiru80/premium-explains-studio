"""Synthesize an original 90s documentary ambient score and precision fintech SFX track."""
from __future__ import annotations

import math
import shutil
import wave
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[1]
OUT_WAV = ROOT / "AUDIO" / "sound-design.wav"
SOURCE_WAV = ROOT / "SOURCE" / "assets" / "audio" / "sound-design.wav"

RATE = 48_000
DURATION = 90
BLOCK = RATE
SEED = 918273645

# Scene boundaries (seconds) matching the 14-scene 90s storyboard
SCENE_CUTS = [6, 11, 17, 24, 30, 37, 43, 49, 55, 61, 67, 75, 83]

# Chord progression across the 90s documentary (subtle warm pads, frequencies in Hz)
# D minor -> Bb major -> F major -> C major -> G minor -> D minor -> D major resolve
CHORDS = [
    (0.0, 17.0, [146.83, 220.00, 261.63, 349.23]),   # Dm7 (Hook & QR reveal)
    (17.0, 30.0, [116.54, 174.61, 233.08, 293.66]),  # Bbmaj7 (PIN & PSP)
    (30.0, 49.0, [174.61, 220.00, 261.63, 329.63]),  # Fmaj7 (NPCI & Remitter Bank)
    (49.0, 67.0, [130.81, 196.00, 246.94, 329.63]),  # Cmaj7 (Beneficiary & Confirmation)
    (67.0, 83.0, [196.00, 233.08, 293.66, 349.23]),  # Gm7 (RBI Settlement & Security)
    (83.0, 90.0, [146.83, 220.00, 293.66, 369.99]),  # Dmaj9 (Outro resolve)
]


def add_bell(left: np.ndarray, right: np.ndarray, t: np.ndarray, when: float,
             freqs: list[float], amp: float, decay: float, pan: float = 0.5) -> None:
    u = t - when
    active = (u >= 0.0) & (u < 1.8)
    if not active.any():
        return
    d = u[active]
    sig = np.zeros_like(d)
    for idx, f in enumerate(freqs):
        sig += (1.0 / (idx + 1.0)) * np.sin(2.0 * math.pi * f * d)
    env = np.exp(-decay * d) * np.minimum(1.0, d / 0.008)
    wave_sig = amp * sig * env
    left[active] += wave_sig * math.sqrt(1.0 - pan)
    right[active] += wave_sig * math.sqrt(pan)


def main() -> None:
    rng = np.random.default_rng(SEED)
    OUT_WAV.parent.mkdir(parents=True, exist_ok=True)
    SOURCE_WAV.parent.mkdir(parents=True, exist_ok=True)

    lp_state = 0.0
    with wave.open(str(OUT_WAV), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(RATE)

        for second in range(DURATION):
            t = (second * RATE + np.arange(BLOCK, dtype=np.float32)) / RATE
            noise = rng.standard_normal(BLOCK).astype(np.float32)

            low = np.empty_like(noise)
            state = lp_state
            for i, v in enumerate(noise):
                state += 0.022 * (float(v) - state)
                low[i] = state
            lp_state = state
            high = noise - low

            master_fade = np.clip(np.minimum(t / 1.2, (DURATION - t) / 2.2), 0.0, 1.0)

            # Warm ambient documentary score bed (stays well below narration)
            pad = np.zeros_like(t)
            for c_start, c_end, freqs in CHORDS:
                in_chord = (t >= c_start - 0.5) & (t <= c_end + 0.5)
                if in_chord.any():
                    w = np.clip(np.minimum((t[in_chord] - (c_start - 0.5)) / 1.0,
                                           ((c_end + 0.5) - t[in_chord]) / 1.0), 0.0, 1.0)
                    chord_sig = np.zeros_like(w)
                    for f in freqs:
                        chord_sig += np.sin(2.0 * math.pi * f * t[in_chord])
                    pad[in_chord] += 0.013 * chord_sig * w

            # Subtle cinematic pulse tick every 0.5s during active network scenes (24s-67s)
            pulse_sig = np.zeros_like(t)
            for beat_half in range(48, 134):
                bt = beat_half * 0.5
                u = t - bt
                active = (u >= 0.0) & (u < 0.09)
                if active.any():
                    d = u[active]
                    pulse_sig[active] += 0.015 * np.sin(2.0 * math.pi * 110.0 * d) * np.exp(-38.0 * d)

            base = (pad + pulse_sig + 0.003 * low) * master_fade
            left = base.copy()
            right = base.copy()

            # Smooth transition whooshes at scene cuts
            for cut in SCENE_CUTS:
                u = t - (cut - 0.18)
                active = (u >= 0.0) & (u <= 0.56)
                if active.any():
                    p = np.clip(u[active] / 0.56, 0.0, 1.0)
                    env = np.sin(math.pi * p) ** 1.4
                    air = 0.055 * high[active] * env
                    sweep = 0.018 * np.sin(2.0 * math.pi * (85.0 + 130.0 * p) * u[active]) * env
                    pan = 0.5 + 0.3 * math.sin(cut * 0.65)
                    left[active] += (air + sweep) * math.sqrt(1.0 - pan)
                    right[active] += (air + sweep) * math.sqrt(pan)

            # 00:00.0 Hook sub-bass impact
            add_bell(left, right, t, 0.0, [62.0, 124.0], amp=0.14, decay=3.2, pan=0.5)
            # 00:02.2 QR scan optical chirp
            add_bell(left, right, t, 2.2, [1320.0, 1760.0], amp=0.048, decay=18.0, pan=0.52)
            # 00:11.8 QR voxel crystalline shimmer
            add_bell(left, right, t, 11.8, [880.0, 1318.5, 1760.0], amp=0.032, decay=6.5, pan=0.45)
            # 00:18.2 - 00:19.0 Three glass taps for ₹100
            for tap_t in (18.1, 18.4, 18.7):
                add_bell(left, right, t, tap_t, [920.0], amp=0.035, decay=36.0, pan=0.5)
            # 00:21.8 2FA encryption lock thud
            add_bell(left, right, t, 21.8, [96.0, 288.0], amp=0.095, decay=9.0, pan=0.5)
            # 00:30.4 NPCI central switch resonance
            add_bell(left, right, t, 30.4, [220.0, 440.0, 660.0], amp=0.05, decay=3.8, pan=0.5)
            # 00:38.2 Remitter bank verification laser ping
            add_bell(left, right, t, 38.2, [740.0, 1110.0], amp=0.042, decay=11.0, pan=0.42)
            # 00:44.6 Debit vault latch
            add_bell(left, right, t, 44.6, [130.8, 392.0], amp=0.068, decay=7.5, pan=0.44)
            # 00:56.8 Beneficiary credit harmonic lift
            add_bell(left, right, t, 56.8, [523.25, 783.99], amp=0.045, decay=5.5, pan=0.58)
            # 01:02.2 Dual confirmation two-tone chime (E5 -> A5)
            add_bell(left, right, t, 62.2, [659.25, 1318.5], amp=0.055, decay=7.0, pan=0.46)
            add_bell(left, right, t, 62.42, [880.0, 1760.0], amp=0.06, decay=5.2, pan=0.56)
            # 01:07.2 Subterranean bass drop for RBI interbank settlement
            add_bell(left, right, t, 67.2, [55.0, 110.0], amp=0.14, decay=2.6, pan=0.5)
            # 01:12.4 Equilibrium bell
            add_bell(left, right, t, 72.4, [440.0, 880.0], amp=0.04, decay=4.2, pan=0.5)
            # 01:15.6 Security shield chime
            add_bell(left, right, t, 75.6, [587.33, 880.0], amp=0.045, decay=5.5, pan=0.5)
            # 01:23.5 Outro warm resolve chord
            add_bell(left, right, t, 83.5, [293.66, 440.0, 587.33], amp=0.042, decay=1.8, pan=0.5)

            stereo = np.stack([left, right], axis=1)
            pcm = np.clip(stereo * 32767.0, -32767, 32767).astype("<i2")
            wf.writeframes(pcm.tobytes())

    shutil.copy2(OUT_WAV, SOURCE_WAV)
    print(f"Generated {OUT_WAV} ({DURATION}s @ {RATE}Hz stereo)")


if __name__ == "__main__":
    main()
