from pathlib import Path
import shutil
import subprocess
import wave
import numpy as np

PE = Path(r"c:\Users\HP\Desktop\3D Videos\PREMIUM_EXPLAINS")
ELEC_ASSETS = Path(r"c:\Users\HP\Desktop\3D Videos\PREMIUM_EXPLAINS_ELECTRICITY\SOURCE\assets")
PRO = PE / "PROTO_ENGINE_V4_10S"

# Ensure local files inside PRO so HyperFrames FileServer serves all HDRIs/GLTFs without external symlink blocks
for rel in ["ENGINE", "ASSETS/hdri", "ASSETS/textures", "ASSETS/vendor", "ASSETS/brand", "ASSETS/models/classic_laptop"]:
    dst = PRO / "assets" / "pe" / rel
    if dst.exists():
        shutil.rmtree(dst)
    shutil.copytree(PE / rel, dst)

for folder in ["brand", "fonts", "vendor", "audio"]:
    (PRO / "assets" / folder).mkdir(parents=True, exist_ok=True)

shutil.copyfile(ELEC_ASSETS / "brand" / "logo.png", PRO / "assets" / "brand" / "logo.png")
shutil.copyfile(ELEC_ASSETS / "fonts" / "noto-sans-telugu.woff2", PRO / "assets" / "fonts" / "noto-sans-telugu.woff2")
shutil.copyfile(ELEC_ASSETS / "vendor" / "gsap.min.js", PRO / "assets" / "vendor" / "gsap.min.js")

# Synthesize deterministic 10.00s documentary bed + shutter/chime Foley SFX cleanly offline
sr = 48000
dur = 10.0
n = int(sr * dur)
t = np.arange(n, dtype=np.float32) / sr
bed = (
    0.040 * np.sin(2 * np.pi * 65.41 * t)
    + 0.028 * np.sin(2 * np.pi * 130.81 * t)
    + 0.020 * np.sin(2 * np.pi * 196.00 * t)
    + 0.014 * np.sin(2 * np.pi * 246.94 * t)
) * (0.75 + 0.25 * np.sin(2 * np.pi * 0.22 * t))
bed *= np.clip(t / 0.8, 0, 1) * np.clip((dur - t) / 1.0, 0, 1)

def add_tone(buf, st, d, f0, f1, amp):
    i0 = int(st * sr)
    m = min(int(d * sr), n - i0)
    if i0 < 0 or m <= 10:
        return
    lt = np.arange(m, dtype=np.float32) / sr
    freq = f0 + (f1 - f0) * (lt / max(d, 1e-4))
    phase = 2 * np.pi * np.cumsum(freq) / sr
    env = np.sin(np.pi * lt / max(d, 1e-4)) ** 1.5
    buf[i0 : i0 + m] += amp * np.sin(phase) * env

# Tactile transition & reveal cues at 0.1s, 3.4s (shutter), 6.8s (flash), 8.2s (brand sting)
add_tone(bed, 0.08, 0.35, 110, 68, 0.14)
add_tone(bed, 3.40, 0.28, 840, 290, 0.13)
add_tone(bed, 6.80, 0.26, 620, 980, 0.12)
add_tone(bed, 8.20, 1.50, 261.63, 261.63, 0.10)
add_tone(bed, 8.24, 1.45, 392.00, 392.00, 0.07)

stereo = np.column_stack([bed, bed])
i16 = np.clip(stereo * 32767.0, -32768, 32767).astype(np.int16)
wav_path = PRO / "assets" / "audio" / "proto_score.wav"
with wave.open(str(wav_path), "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(sr)
    w.writeframes(i16.tobytes())

norm_wav = PRO / "assets" / "audio" / "proto_score_norm.wav"
subprocess.run([
    "ffmpeg", "-y", "-v", "error", "-i", str(wav_path),
    "-af", "loudnorm=I=-16:TP=-1.5:LRA=9",
    "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", str(norm_wav),
], check=True)
norm_wav.replace(wav_path)
print("Prepared PROTO_ENGINE_V4_10S assets and score cleanly.")
