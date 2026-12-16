"""Generate timed Telugu documentary narration and exact synchronized SUBTITLES.srt."""
from __future__ import annotations

import asyncio
import json
import shutil
import subprocess
from pathlib import Path

import edge_tts

ROOT = Path(__file__).resolve().parents[1]
AUDIO_DIR = ROOT / "AUDIO"
SOURCE_AUDIO_DIR = ROOT / "SOURCE" / "assets" / "audio"
AUDIO_DIR.mkdir(parents=True, exist_ok=True)
SOURCE_AUDIO_DIR.mkdir(parents=True, exist_ok=True)

VOICE = "te-IN-MohanNeural"

# (scene_duration_sec, telugu_narration, subtitle_lines)
SCENES = [
    (6.0, "మీరు QR కోడ్ స్కాన్ చేసి Pay నొక్కగానే… మీ డబ్బు వెనుక ఏం జరుగుతుంది?",
     ["మీరు QR కోడ్ స్కాన్ చేసి Pay నొక్కగానే…", "మీ డబ్బు వెనుక ఏం జరుగుతుంది?"]),
    (5.0, "ఈ ఒక్క క్లిక్‌తో, ఫోన్ లోపల అసలు ప్రయాణం మొదలవుతుంది.",
     ["ఈ ఒక్క క్లిక్‌తో, ఫోన్ లోపల", "అసలు ప్రయాణం మొదలవుతుంది."]),
    (6.0, "ఈ QR లో అకౌంట్ నంబర్ ఉండదు. కేవలం షాపు యజమాని UPI ID మాత్రమే ఉంటుంది.",
     ["ఈ QR లో అకౌంట్ నంబర్ ఉండదు.", "కేవలం షాపు యజమాని UPI ID మాత్రమే ఉంటుంది."]),
    (7.0, "మీరు ₹100 ఎంటర్ చేసి సీక్రెట్ UPI PIN నొక్కగానే, రెండు దశల భద్రతా తనిఖీ మొదలవుతుంది.",
     ["మీరు ₹100 ఎంటర్ చేసి సీక్రెట్ UPI PIN నొక్కగానే,", "రెండు దశల భద్రతా తనిఖీ మొదలవుతుంది."]),
    (6.0, "ఈ ఎన్‌క్రిప్ట్ అయిన అభ్యర్థన, మీ యాప్‌కు చెందిన PSP బ్యాంక్ ద్వారా UPI నెట్‌వర్క్‌లోకి వెళ్తుంది.",
     ["ఈ ఎన్‌క్రిప్ట్ అయిన అభ్యర్థన,", "మీ PSP బ్యాంక్ ద్వారా UPI నెట్‌వర్క్‌లోకి వెళ్తుంది."]),
    (7.0, "ఇక్కడే NPCI సెంట్రల్ స్విచ్ పనిచేస్తుంది. ఇది దేశవ్యాప్తంగా బ్యాంకులను కలిపే డిజిటల్ హైవే.",
     ["ఇక్కడే NPCI సెంట్రల్ స్విచ్ పనిచేస్తుంది.", "ఇది దేశవ్యాప్తంగా బ్యాంకులను కలిపే డిజిటల్ హైవే."]),
    (6.0, "NPCI పంపిన అభ్యర్థనను మీ బ్యాంక్ మాత్రమే అందుకుని, మీ UPI PIN ను సరిచూస్తుంది.",
     ["NPCI పంపిన అభ్యర్థనను మీ బ్యాంక్ మాత్రమే అందుకుని,", "మీ UPI PIN ను సరిచూస్తుంది."]),
    (6.0, "బ్యాలెన్స్ తనిఖీ పూర్తవగానే, మీ బ్యాంక్ ఖాతా నుండి ₹100 డెబిట్ అవుతుంది.",
     ["బ్యాలెన్స్ తనిఖీ పూర్తవగానే,", "మీ బ్యాంక్ ఖాతా నుండి ₹100 డెబిట్ అవుతుంది."]),
    (6.0, "వెంటనే ఆ నిర్ధారణ మళ్లీ NPCI స్విచ్ ద్వారా షాపు యజమాని బ్యాంక్ వైపు చేరుతుంది.",
     ["వెంటనే ఆ నిర్ధారణ మళ్లీ NPCI స్విచ్ ద్వారా", "షాపు యజమాని బ్యాంక్ వైపు చేరుతుంది."]),
    (6.0, "షాపు యజమాని బ్యాంక్ ఆ సమాచారాన్ని అందుకుని, వారి ఖాతాలో ₹100 జమ చేస్తుంది.",
     ["షాపు యజమాని బ్యాంక్ ఆ సమాచారాన్ని అందుకుని,", "వారి ఖాతాలో ₹100 జమ చేస్తుంది."]),
    (6.0, "క్షణాల్లోనే మీ ఫోన్‌లో పేమెంట్ సక్సెస్ వస్తుంది… షాపులో కూడా కన్ఫర్మేషన్ వినిపిస్తుంది.",
     ["క్షణాల్లోనే మీ ఫోన్‌లో పేమెంట్ సక్సెస్ వస్తుంది…", "షాపులో కూడా కన్ఫర్మేషన్ వినిపిస్తుంది."]),
    (8.0, "కానీ ఇక్కడొక ముఖ్యమైన విషయం ఉంది. కన్ఫర్మేషన్ వెంటనే వచ్చినా, బ్యాంకుల మధ్య అసలు సెటిల్‌మెంట్ RBI వద్ద జరుగుతుంది.",
     ["కన్ఫర్మేషన్ వెంటనే వచ్చినా,", "బ్యాంకుల మధ్య అసలు సెటిల్‌మెంట్ RBI వద్ద జరుగుతుంది."]),
    (8.0, "ఒకటి గుర్తుంచుకోండి — UPI PIN కేవలం డబ్బు పంపడానికే. డబ్బు రావడానికి PIN అవసరం లేదు, ఎవరికీ చెప్పకండి.",
     ["UPI PIN కేవలం డబ్బు పంపడానికే.", "డబ్బు రావడానికి PIN అవసరం లేదు — ఎవరికీ చెప్పకండి."]),
    (7.0, "ఒక చిన్న ₹100 స్కాన్ వెనుక… ఇంత అద్భుతమైన వ్యవస్థ పనిచేస్తోంది.",
     ["ఒక చిన్న ₹100 స్కాన్ వెనుక…", "ఇంత అద్భుతమైన వ్యవస్థ పనిచేస్తోంది."]),
]


def run(args: list[str]) -> str:
    proc = subprocess.run(args, check=True, capture_output=True, text=True)
    return proc.stdout.strip()


def fmt_srt_time(seconds: float) -> str:
    ms_total = max(0, int(round(seconds * 1000)))
    h = ms_total // 3_600_000
    m = (ms_total % 3_600_000) // 60_000
    s = (ms_total % 60_000) // 1000
    ms = ms_total % 1000
    return f"{h:02}:{m:02}:{s:02},{ms:03}"


async def main() -> None:
    segments: list[Path] = []
    report = []
    srt_entries = []
    cursor = 0.0
    srt_idx = 1

    for i, (target, text, sub_lines) in enumerate(SCENES, 1):
        raw = AUDIO_DIR / f"voice-{i:02}.mp3"
        if not raw.exists():
            await edge_tts.Communicate(text, VOICE, rate="+7%", pitch="-2Hz").save(str(raw))
        raw_dur = float(
            run([
                "ffprobe", "-v", "error", "-show_entries", "format=duration",
                "-of", "default=noprint_wrappers=1:nokey=1", str(raw),
            ])
        )
        lead_in = 0.18
        usable = max(1.0, target - lead_in - 0.18)
        speed = max(1.0, raw_dur / usable)
        if speed > 1.25:
            print(f"WARNING Scene {i}: {raw_dur:.2f}s -> {speed:.2f}x for {target}s")
            if speed > 1.32:
                raise RuntimeError(
                    f"Scene {i} speech ({raw_dur:.2f}s) needs {speed:.2f}x compression for {target}s; shorten copy."
                )
        spoken_dur = raw_dur / speed
        wav = AUDIO_DIR / f"segment-{i:02}.wav"
        delay_ms = int(round(lead_in * 1000))
        exact_samples = int(round(target * 48000))
        af = (
            f"aresample=48000,atempo={speed:.5f},adelay={delay_ms}|{delay_ms},"
            f"apad=whole_len={exact_samples},atrim=end_sample={exact_samples},asetpts=PTS-STARTPTS"
        )
        run([
            "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
            "-i", str(raw), "-af", af,
            "-ar", "48000", "-ac", "1", "-c:a", "pcm_s16le", str(wav),
        ])
        segments.append(wav)

        speech_start = cursor + lead_in
        speech_end = min(cursor + target - 0.15, speech_start + spoken_dur + 0.1)
        mid = speech_start + (speech_end - speech_start) * 0.52

        if len(sub_lines) == 2 and (speech_end - speech_start) >= 3.2:
            srt_entries.append((srt_idx, speech_start, mid - 0.04, sub_lines[0]))
            srt_idx += 1
            srt_entries.append((srt_idx, mid + 0.02, speech_end, sub_lines[1]))
            srt_idx += 1
        else:
            srt_entries.append((srt_idx, speech_start, speech_end, "\n".join(sub_lines)))
            srt_idx += 1

        report.append({
            "scene": i,
            "start_sec": round(cursor, 3),
            "target_seconds": target,
            "raw_tts_seconds": round(raw_dur, 3),
            "tempo_multiplier": round(speed, 4),
            "spoken_start": round(speech_start, 3),
            "spoken_end": round(speech_end, 3),
            "text": text,
            "subtitles": sub_lines,
        })
        cursor += target

    concat = AUDIO_DIR / "concat.txt"
    concat.write_text("\n".join(f"file '{p.as_posix()}'" for p in segments), encoding="utf-8")
    master_wav = AUDIO_DIR / "narration-master.wav"
    run([
        "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
        "-f", "concat", "-safe", "0", "-i", str(concat),
        "-af", "highpass=f=80,acompressor=threshold=-18dB:ratio=2.8:attack=10:release=120,loudnorm=I=-16:TP=-1.5:LRA=8",
        "-ar", "48000", "-ac", "1", "-c:a", "pcm_s16le", str(master_wav),
    ])
    final_mp3 = AUDIO_DIR / "narration.mp3"
    run([
        "ffmpeg", "-y", "-hide_banner", "-loglevel", "error",
        "-i", str(master_wav), "-c:a", "libmp3lame", "-b:a", "192k", str(final_mp3),
    ])
    shutil.copy2(final_mp3, SOURCE_AUDIO_DIR / "narration.mp3")

    srt_text = "\n\n".join(
        f"{idx}\n{fmt_srt_time(st)} --> {fmt_srt_time(en)}\n{line}"
        for idx, st, en, line in srt_entries
    ) + "\n"
    (ROOT / "SUBTITLES.srt").write_text(srt_text, encoding="utf-8")

    total_dur = float(
        run([
            "ffprobe", "-v", "error", "-show_entries", "format=duration",
            "-of", "default=noprint_wrappers=1:nokey=1", str(final_mp3),
        ])
    )
    summary = {
        "voice": VOICE,
        "file": str(final_mp3),
        "duration_seconds": round(total_dur, 3),
        "scenes": report,
    }
    (AUDIO_DIR / "narration-timing.json").write_text(
        json.dumps(summary, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    print(json.dumps({"duration_seconds": total_dur, "max_tempo": max(r["tempo_multiplier"] for r in report)}, indent=2))


if __name__ == "__main__":
    asyncio.run(main())
