"""Normalize full uploaded 95.56s user voiceover to fit 90.000s V2 documentary at 1.08x natural tempo."""
from __future__ import annotations

import shutil
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
AUDIO_DIR = ROOT / "AUDIO"
SOURCE_V2_AUDIO = ROOT / "SOURCE_V2" / "assets" / "audio"
UPLOADED = Path(
    r"C:\Users\HP\.gemini\antigravity\brain\b93ab7bd-b32c-4adf-8810-b0ee3ca63759\.user_uploaded\uploaded_media_1797306911475.mp3"
)
LOCAL_FULL = AUDIO_DIR / "user_voiceover_full.mp3"


def run(args: list[str]) -> str:
    proc = subprocess.run(args, check=True, capture_output=True, text=True)
    return proc.stdout.strip()


def probe_dur(path: Path) -> float:
    return float(
        run([
            "ffprobe", "-v", "error", "-show_entries", "format=duration",
            "-of", "default=noprint_wrappers=1:nokey=1", str(path),
        ])
    )


def main() -> None:
    shutil.copy2(UPLOADED, LOCAL_FULL)

    nar_wav = AUDIO_DIR / "narration_full_user.wav"
    run([
        "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
        "-i", str(LOCAL_FULL),
        "-af", (
            "aresample=48000,atempo=1.08,"
            "highpass=f=80,acompressor=threshold=-18dB:ratio=2.5:attack=10:release=120,"
            "loudnorm=I=-16:TP=-1.5:LRA=8,aresample=48000,"
            "apad=whole_dur=90.000,atrim=duration=90.000,asetpts=PTS-STARTPTS"
        ),
        "-ar", "48000", "-ac", "1", "-c:a", "pcm_s16le", str(nar_wav),
    ])

    nar_mp3 = AUDIO_DIR / "narration_full_user.mp3"
    run([
        "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
        "-i", str(nar_wav), "-c:a", "libmp3lame", "-b:a", "192k", str(nar_mp3),
    ])
    shutil.copy2(nar_mp3, SOURCE_V2_AUDIO / "narration.mp3")

    print("narration_full_user.wav:", probe_dur(nar_wav))
    print("narration_full_user.mp3:", probe_dur(nar_mp3))


if __name__ == "__main__":
    main()
