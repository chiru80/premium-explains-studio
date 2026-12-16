from __future__ import annotations

import json
import subprocess
from pathlib import Path

import edge_tts

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "assets" / "audio"
OUT.mkdir(parents=True, exist_ok=True)
VOICE = "te-IN-MohanNeural"
BEATS = [
    (8, "భారతదేశంలో ప్రతిరోజూ సుమారు ఇరవై ఐదు వేల రైళ్లు కదులుతాయి. ఈ ప్రయాణాల వెనుక కనిపించని సమన్వయ వ్యవస్థ ఉంది."),
    (12, "కంట్రోల్ కార్యాలయాల్లో సిబ్బంది రైళ్ల కదలికను పర్యవేక్షిస్తారు. డివిజన్ నుంచి జోన్ వరకూ సమాచారం చేరుతుంది. మార్పులు, ఆలస్యాలు, మార్గ పరిస్థితులపై నిర్ణయాలు సమన్వయమవుతాయి."),
    (11, "ఒక రైలు సమయానికి చేరడం, దాని ఒక్క ప్రయాణం మాత్రమే కాదు. అనేక రైళ్లు, స్టేషన్లు, నిర్వహణ పనులు ఒకే సమయపట్టికలో సరిపోవాలి. అందుకే ప్రణాళిక నిరంతరం సమీక్షించబడుతుంది."),
    (14, "ముందున్న పట్టా ఖాళీగా ఉందా? ట్రాక్ సర్క్యూట్లు లేదా యాక్సిల్ కౌంటర్లు రైలు ఉనికిని గుర్తించడంలో సహాయపడతాయి. ఇంటర్‌లాకింగ్, సిగ్నల్ మార్గాలను సురక్షిత క్రమంలో అనుమతిస్తుంది."),
    (12, "రియల్ టైమ్ సమాచారం ఆపరేటర్లకు రైలు స్థానం, అంచనా రాక, పరిస్థితిని అర్థం చేసుకునే సందర్భం ఇస్తుంది. ఆ సమాచారం ఆధారంగా నియంత్రణ బృందాలు మారుతున్న పరిస్థితులకు స్పందిస్తాయి."),
    (13, "కవచ్ భారతీయ ఆటోమేటిక్ ట్రైన్ ప్రొటెక్షన్ వ్యవస్థ. నిర్దేశిత వేగ పరిమితిని పాటించడంలో లోకో పైలట్‌కు సహాయపడుతుంది; అవసరమైనప్పుడు బ్రేకులు అమలు చేయగలదు. అమలు మార్గాలవారీగా కొనసాగుతోంది."),
    (12, "ప్రతి ప్రయాణం వెనుక పట్టాల తనిఖీలు, సిగ్నల్ సంరక్షణ, మరమ్మత్తులు, రాత్రి పని ఉంటాయి. ఇంజనీర్లు, సాంకేతిక నిపుణులు, ఆపరేటర్లు — నెట్‌వర్క్‌ను నడిపే మనుషులు."),
    (8, "ఒక నెట్‌వర్క్. ఎన్నో గమ్యాలు. ప్రతి రోజూ కొత్త కదలిక. ఇదే భారత రైల్వేల సమన్వయం."),
]


def run(args: list[str]) -> str:
    proc = subprocess.run(args, check=True, capture_output=True, text=True)
    return proc.stdout.strip()


async def main() -> None:
    segments: list[Path] = []
    report = []
    for i, (target, text) in enumerate(BEATS, 1):
        raw = OUT / f"voice-{i:02}.mp3"
        await edge_tts.Communicate(text, VOICE, rate="+8%", pitch="-2Hz").save(str(raw))
        duration = float(run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", str(raw)]))
        speed = max(1.0, duration / max(1, target - .12))
        if speed > 1.28:
            raise RuntimeError(f"Beat {i} needs speech compression {speed:.2f}x; shorten the Telugu copy before rendering.")
        wav = OUT / f"segment-{i:02}.wav"
        filters = f"atempo={speed:.5f},apad,atrim=duration={target},asetpts=PTS-STARTPTS"
        run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", str(raw), "-af", filters, "-ar", "48000", "-ac", "1", "-c:a", "pcm_s16le", str(wav)])
        segments.append(wav)
        report.append({"scene": i, "target_seconds": target, "source_tts_seconds": round(duration, 3), "tempo_multiplier": round(speed, 4)})
    concat = OUT / "concat.txt"
    concat.write_text("\n".join(f"file '{p.as_posix()}'" for p in segments), encoding="utf-8")
    mixed = OUT / "narration-master.wav"
    run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", str(concat), "-af", "loudnorm=I=-16:TP=-1.5:LRA=9", "-ar", "48000", "-ac", "1", "-c:a", "pcm_s16le", str(mixed)])
    final = OUT / "narration.mp3"
    run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", str(mixed), "-c:a", "libmp3lame", "-b:a", "192k", str(final)])
    (OUT / "narration-timing.json").write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps({"voice": VOICE, "file": str(final), "duration_seconds": float(run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", str(final)])), "beats": report}, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    import asyncio

    asyncio.run(main())
