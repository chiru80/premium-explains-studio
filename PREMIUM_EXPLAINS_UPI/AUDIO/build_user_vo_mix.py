"""Build 90.0s narration & mixed audio combining user's uploaded 0-31.5s voiceover with Scenes 06-14."""
from __future__ import annotations

import shutil
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
AUDIO_DIR = ROOT / "AUDIO"
UPLOADED = Path(
    r"C:\Users\HP\.gemini\antigravity\brain\b93ab7bd-b32c-4adf-8810-b0ee3ca63759\.user_uploaded\uploaded_media_1797305268016.mp3"
)
LOCAL_USER_VO = AUDIO_DIR / "user_voiceover_part1.mp3"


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
    shutil.copy2(UPLOADED, LOCAL_USER_VO)

    # 1. Part 1 (0.000s -> 31.700s): user voiceover normalized to -16 LUFS, padded to 31.700s
    part1_wav = AUDIO_DIR / "user_part1_317.wav"
    run([
        "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
        "-i", str(LOCAL_USER_VO),
        "-af", (
            "aresample=48000,highpass=f=80,"
            "acompressor=threshold=-18dB:ratio=2.5:attack=10:release=120,"
            "loudnorm=I=-16:TP=-1.5:LRA=8,aresample=48000,"
            "atrim=duration=31.500,apad=whole_dur=31.700,atrim=duration=31.700,asetpts=PTS-STARTPTS"
        ),
        "-ar", "48000", "-ac", "1", "-c:a", "pcm_s16le", str(part1_wav),
    ])

    # 2. Scene 06 (31.700s -> 37.750s, duration 6.050s)
    v6 = AUDIO_DIR / "voice-06.mp3"
    d6 = probe_dur(v6)
    s6 = max(1.0, d6 / 5.85)
    seg6_wav = AUDIO_DIR / "user_seg_06.wav"
    run([
        "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
        "-i", str(v6),
        "-af", (
            f"aresample=48000,atempo={s6:.5f},"
            "highpass=f=80,acompressor=threshold=-18dB:ratio=2.8:attack=10:release=120,"
            "loudnorm=I=-16:TP=-1.5:LRA=8,aresample=48000,"
            "apad=whole_dur=6.050,atrim=duration=6.050,asetpts=PTS-STARTPTS"
        ),
        "-ar", "48000", "-ac", "1", "-c:a", "pcm_s16le", str(seg6_wav),
    ])

    # 3. Scene 07 (37.750s -> 43.000s, duration 5.250s)
    v7 = AUDIO_DIR / "voice-07.mp3"
    d7 = probe_dur(v7)
    s7 = max(1.0, d7 / 5.08)
    seg7_wav = AUDIO_DIR / "user_seg_07.wav"
    run([
        "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
        "-i", str(v7),
        "-af", (
            f"aresample=48000,atempo={s7:.5f},"
            "highpass=f=80,acompressor=threshold=-18dB:ratio=2.8:attack=10:release=120,"
            "loudnorm=I=-16:TP=-1.5:LRA=8,aresample=48000,"
            "apad=whole_dur=5.250,atrim=duration=5.250,asetpts=PTS-STARTPTS"
        ),
        "-ar", "48000", "-ac", "1", "-c:a", "pcm_s16le", str(seg7_wav),
    ])

    # 4. Concatenate Part 1 + adjusted Scenes 06-07 + existing Segments 08-14 (exact 90.000s)
    parts = [part1_wav, seg6_wav, seg7_wav] + [
        AUDIO_DIR / f"segment-{i:02}.wav" for i in range(8, 15)
    ]
    concat_txt = AUDIO_DIR / "concat_user_vo.txt"
    concat_txt.write_text("\n".join(f"file '{p.as_posix()}'" for p in parts), encoding="utf-8")

    narration_wav = AUDIO_DIR / "narration_user_vo.wav"
    run([
        "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
        "-f", "concat", "-safe", "0", "-i", str(concat_txt),
        "-af", "loudnorm=I=-16:TP=-1.5:LRA=8,aresample=48000,apad=whole_dur=90.000,atrim=duration=90.000",
        "-ar", "48000", "-ac", "1", "-c:a", "pcm_s16le", str(narration_wav),
    ])

    narration_mp3 = AUDIO_DIR / "narration_user_vo.mp3"
    run([
        "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
        "-i", str(narration_wav), "-c:a", "libmp3lame", "-b:a", "192k", str(narration_mp3),
    ])

    # 5. Mix voiceover + sound-design.wav to stereo 48kHz ~ -14 LUFS
    mixed_wav = AUDIO_DIR / "final_mix_user_vo.wav"
    sfx_wav = AUDIO_DIR / "sound-design.wav"
    run([
        "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
        "-i", str(narration_wav), "-i", str(sfx_wav),
        "-filter_complex", (
            "[0:a]aformat=channel_layouts=stereo,volume=1.0[vo];"
            "[1:a]aformat=channel_layouts=stereo,volume=0.68[bg];"
            "[vo][bg]amix=inputs=2:duration=longest:normalize=0,"
            "loudnorm=I=-14:TP=-1.2:LRA=8[out]"
        ),
        "-map", "[out]", "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le", str(mixed_wav),
    ])

    print("narration_user_vo.mp3:", probe_dur(narration_mp3))
    print("final_mix_user_vo.wav:", probe_dur(mixed_wav))
    print(f"Scene 06 tempo={s6:.3f}x, Scene 07 tempo={s7:.3f}x")


if __name__ == "__main__":
    main()
