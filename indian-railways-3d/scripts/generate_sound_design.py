"""Create an original, seek-safe rail ambience and transition SFX bed."""
from __future__ import annotations

import math
import wave
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "assets" / "audio" / "sound-design.wav"
RATE = 48_000
DURATION = 90
BLOCK = RATE
SEED = 246813579
SHOT_CUTS = [5, 8, 13, 20, 25, 31, 38, 45, 51, 57, 62, 67, 70, 76, 82, 86]
MAJOR_CUTS = [8, 20, 31, 45, 57, 70, 82]
HITS = [0.0, 57.0, 82.0]
SIGNALS = [31.35, 35.55, 45.35, 57.25, 64.2]
TRAIN_WINDOWS = [(0, 8), (31, 57), (57, 70), (82, 90)]


def main() -> None:
    rng = np.random.default_rng(SEED)
    OUT.parent.mkdir(parents=True, exist_ok=True)
    lp_state = 0.0
    with wave.open(str(OUT), "wb") as out:
        out.setnchannels(2)
        out.setsampwidth(2)
        out.setframerate(RATE)
        for second in range(DURATION):
            start = second * RATE
            t = (start + np.arange(BLOCK, dtype=np.float32)) / RATE
            noise = rng.standard_normal(BLOCK).astype(np.float32)
            low = np.empty_like(noise)
            state = lp_state
            for i, value in enumerate(noise):
                state += 0.026 * (float(value) - state)
                low[i] = state
            lp_state = state
            high = noise - low

            fade = np.clip(np.minimum(t / 1.25, (DURATION - t) / 1.6), 0.0, 1.0)
            wobble = 0.18 * np.sin(2 * math.pi * 0.055 * t)
            hum = 0.012 * np.sin(2 * math.pi * 55.0 * t + wobble)
            hum += 0.006 * np.sin(2 * math.pi * 82.4 * t + wobble * 0.6)
            ambience = (hum + 0.0045 * low) * fade
            left = ambience.copy()
            right = ambience.copy()

            for event in SHOT_CUTS:
                u = t - (event - 0.16)
                active = (u >= 0) & (u <= 0.68)
                if active.any():
                    p = np.clip(u[active] / 0.68, 0, 1)
                    env = np.sin(math.pi * p) ** 1.25
                    swell = 0.105 * high[active] * env
                    sweep_hz = 90 + 120 * p
                    sweep = 0.024 * np.sin(2 * math.pi * sweep_hz * u[active]) * env
                    pan = 0.5 + 0.35 * math.sin(event * 0.71)
                    left[active] += (swell + sweep) * math.sqrt(1 - pan)
                    right[active] += (swell + sweep) * math.sqrt(pan)

            for event in HITS:
                u = t - event
                active = (u >= 0) & (u < 0.72)
                if active.any():
                    d = u[active]
                    thump = 0.17 * np.sin(2 * math.pi * (58 - 12 * d) * d) * np.exp(-7.5 * d)
                    tick = 0.045 * np.sin(2 * math.pi * 780 * d) * np.exp(-38 * d)
                    left[active] += thump + tick
                    right[active] += thump + tick

            for event in MAJOR_CUTS:
                u = t - (event - 0.42)
                active = (u >= 0) & (u < 0.9)
                if active.any():
                    p = np.clip(u[active] / 0.9, 0, 1)
                    rise = 0.035 * np.sin(2 * math.pi * (110 + 90 * p) * u[active]) * np.sin(math.pi * p)
                    left[active] += rise
                    right[active] += rise

            for event in SIGNALS:
                u = t - event
                active = (u >= 0) & (u < 0.48)
                if active.any():
                    d = u[active]
                    ping = 0.038 * (np.sin(2 * math.pi * 660 * d) + .45 * np.sin(2 * math.pi * 990 * d)) * np.exp(-8 * d)
                    left[active] += ping
                    right[active] += ping

            for lo, hi in TRAIN_WINDOWS:
                first = max(0, int(math.floor((lo - second) / .56)) - 1)
                last = int(math.ceil((hi - second) / .56)) + 1
                for n in range(first, last):
                    event = lo + n * .56
                    u = t - event
                    active = (u >= 0) & (u < .105) & (t < hi)
                    if active.any():
                        d = u[active]
                        clack = (0.022 * np.sin(2 * math.pi * 1180 * d) + 0.012 * np.sin(2 * math.pi * 190 * d)) * np.exp(-54 * d)
                        left[active] += clack * .94
                        right[active] += clack * 1.06

            stereo = np.stack([left, right], axis=1)
            stereo = np.clip(stereo, -0.55, 0.55)
            pcm = (stereo * 32767).astype("<i2")
            out.writeframesraw(pcm.tobytes())

    print(f"Wrote {OUT} ({DURATION}s, {RATE} Hz, seed={SEED})")


if __name__ == "__main__":
    main()
