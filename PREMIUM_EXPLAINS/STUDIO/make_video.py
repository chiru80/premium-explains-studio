#!/usr/bin/env python3
"""One command from a video spec (+ optional voiceover) to a finished vertical MP4.

    python make_video.py examples/electricity.json
    python make_video.py my_video.json --audio voice.mp3
    python make_video.py my_video.json --frames          # quick stills, no video render

Output goes to <spec folder>/build/<spec name>/ unless --out is given.
"""
from __future__ import annotations

import argparse
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path

STUDIO = Path(__file__).resolve().parent
ENGINE_ROOT = STUDIO.parent
sys.path.insert(0, str(ENGINE_ROOT / "ENGINE"))

from sync.audio_analyzer import analyze_audio  # noqa: E402
from sync.narration_scene_mapper import fmt_srt_time  # noqa: E402
from sync.storyboard_generator import chunk_telugu_words_for_captions, clause_caption_cues  # noqa: E402

HYPERFRAMES = "hyperframes@0.10.46"  # pinned so an upstream release cannot change your renders
FPS = 30
ENDCARD_SEC = 2.6

# scene type -> params that must be present
SCENE_TYPES: dict[str, tuple[str, ...]] = {
    "hero": (),
    "flow": ("nodes",),
    "bars": ("items",),
    "transformer": (),
    "turbine": (),
    "transmission": (),
    "home": (),
}


class SpecError(ValueError):
    pass


def load_spec(path: Path) -> dict:
    try:
        spec = json.loads(path.read_text(encoding="utf-8-sig"))
    except json.JSONDecodeError as exc:
        raise SpecError(f"{path.name} is not valid JSON: line {exc.lineno}: {exc.msg}") from exc
    scenes = spec.get("scenes")
    if not isinstance(scenes, list) or not scenes:
        raise SpecError('spec needs a non-empty "scenes" list')

    problems = []
    for n, scene in enumerate(scenes, 1):
        kind = scene.get("type")
        params = scene.get("params") or {}
        if kind not in SCENE_TYPES:
            problems.append(f"scene {n}: unknown type {kind!r} (choose from {', '.join(SCENE_TYPES)})")
            continue
        if not str(scene.get("narration", "")).strip():
            problems.append(f"scene {n}: narration is empty")
        for key in SCENE_TYPES[kind]:
            if not params.get(key):
                problems.append(f"scene {n} ({kind}): params.{key} is required")
        if kind == "flow" and not 2 <= len(params.get("nodes") or []) <= 5:
            problems.append(f"scene {n} (flow): use 2 to 5 nodes")
        if kind == "bars" and params.get("items"):
            items = params["items"]
            if not 1 <= len(items) <= 4 or any(
                not isinstance(i.get("value"), (int, float)) or i["value"] < 0 or "label" not in i for i in items
            ) or not any(i.get("value") for i in items):
                problems.append(f"scene {n} (bars): 1 to 4 items, each with a label and a value >= 0 (not all zero)")
    if problems:
        raise SpecError("\n".join(problems))
    return spec


def estimated_timeline(scenes: list[dict]) -> tuple[list[tuple[float, float]], list[dict]]:
    """Silent draft: pace each scene at about 2.3 words per second."""
    windows, cues, cursor = [], [], 0.0
    for scene in scenes:
        words = scene["narration"].split()
        length = round(max(3.0, len(words) / 2.3 + 0.8) * FPS) / FPS
        step = (length - 0.6) / len(words)
        timed = [
            {"word": w, "start": cursor + 0.3 + i * step, "end": cursor + 0.3 + (i + 1) * step}
            for i, w in enumerate(words)
        ]
        cues += [{**c, "mode": "sentence"} for c in chunk_telugu_words_for_captions(timed)]
        windows.append((cursor, cursor + length))
        cursor += length
    return windows, cues


def audio_timeline(scenes: list[dict], audio: Path, work: Path) -> tuple[list[tuple[float, float]], list[dict]]:
    """Cut scenes and captions from the real voiceover."""
    script = work / "AUDIO" / "script.json"
    script.write_text(
        json.dumps(
            {"scenes": [{"scene_id": f"{i:02d}", "narration_text": s["narration"]} for i, s in enumerate(scenes, 1)]},
            ensure_ascii=False,
        ),
        encoding="utf-8",
    )
    analysis = analyze_audio(work, audio, script, fps=FPS, use_whisperx=False)
    windows, cues = [], []
    for number, scene in enumerate(analysis["scenes"], 1):
        start, end = scene["window_start_frame"] / FPS, scene["window_end_frame"] / FPS
        if end - start < 0.5 or scene.get("needs_review"):
            print(f"  WARNING: scene {number} timing is uncertain ({start:.2f}-{end:.2f}s). Leave a clear pause between scenes.")
        windows.append((start, max(end, start + 1 / FPS)))
        for index in range(len(scene["clauses"])):
            cues += clause_caption_cues(scene, index)
    return windows, cues


def run(cmd: list[str], **kwargs) -> subprocess.CompletedProcess:
    return subprocess.run(cmd, check=True, **kwargs)


def hyperframes(args: list[str], cwd: Path) -> None:
    npx = shutil.which("npx")  # resolves npx.cmd on Windows
    if not npx:
        raise SystemExit("Node.js 22+ is required (npx was not found).")
    run([npx, "--yes", HYPERFRAMES, *args], cwd=cwd)


def build(spec_path: Path, out: Path, audio_arg: Path | None) -> tuple[Path, dict]:
    spec = load_spec(spec_path)
    scenes = spec["scenes"]
    source, assets = out / "SOURCE", out / "SOURCE" / "assets"
    if source.exists():
        shutil.rmtree(source)  # generated on every run; edit the spec, not these files
    (out / "AUDIO").mkdir(parents=True, exist_ok=True)

    shutil.copytree(ENGINE_ROOT / "ENGINE", assets / "pe" / "ENGINE",
                    ignore=shutil.ignore_patterns("sync", "quality-control", "environments", "__pycache__", "*.md"))
    shutil.copytree(ENGINE_ROOT / "ASSETS" / "vendor", assets / "pe" / "ASSETS" / "vendor",
                    ignore=shutil.ignore_patterns("gsap.min.js"))
    shutil.copytree(ENGINE_ROOT / "ASSETS" / "fonts", assets / "fonts")
    (assets / "brand").mkdir(parents=True)
    shutil.copy2(ENGINE_ROOT / "ASSETS" / "brand" / "logo.png", assets / "brand" / "logo.png")
    (assets / "vendor").mkdir()
    shutil.copy2(ENGINE_ROOT / "ASSETS" / "vendor" / "gsap.min.js", assets / "vendor")
    (source / "studio").mkdir()
    for name in ("main.js", "scenes.js"):
        shutil.copy2(STUDIO / "runtime" / name, source / "studio" / name)

    audio = audio_arg or (spec_path.parent / spec["audio"] if spec.get("audio") else None)
    audio_tag = ""
    if audio:
        if not audio.is_file():
            raise SpecError(f"voiceover not found: {audio}")
        print("Analysing voiceover...")
        windows, cues = audio_timeline(scenes, audio.resolve(), out)
        (assets / "audio").mkdir()
        run(["ffmpeg", "-y", "-v", "error", "-i", str(audio), "-af", "loudnorm=I=-14:TP=-1.5:LRA=9",
             "-ar", "48000", str(assets / "audio" / "narration.wav")])
        audio_tag = '<audio id="vo-audio" data-audio src="./assets/audio/narration.wav" data-start="0" data-volume="1"></audio>'
    else:
        print("No voiceover given: building a silent draft with estimated timing.")
        windows, cues = estimated_timeline(scenes)

    narration_end = windows[-1][1]
    duration = round((narration_end + ENDCARD_SEC) * FPS) / FPS
    cues.sort(key=lambda c: c["start"])
    for a, b in zip(cues, cues[1:]):
        a["end"] = min(a["end"], b["start"])

    data = {
        "duration": duration,
        "endcardStart": narration_end,
        "cues": cues,
        "scenes": [
            {"type": s["type"], "heading": s.get("heading", ""), "params": s.get("params") or {},
             "start": start, "end": end}
            for s, (start, end) in zip(scenes, windows)
        ],
    }
    (source / "studio" / "data.js").write_text(
        "export const VIDEO = " + json.dumps(data, ensure_ascii=False, indent=2) + ";\n", encoding="utf-8")
    html = (STUDIO / "runtime" / "index.html").read_text(encoding="utf-8")
    html = html.replace("__DURATION__", f"{duration:.4f}").replace("__AUDIO__", audio_tag)
    (source / "index.html").write_text(html, encoding="utf-8")
    (out / "SUBTITLES.srt").write_text(
        "\n".join(f"{i}\n{fmt_srt_time(c['start'])} --> {fmt_srt_time(c['end'])}\n{c['text']}\n"
                  for i, c in enumerate(cues, 1)), encoding="utf-8")
    return source, data


def verify(video: Path, data: dict, out: Path) -> None:
    """Fail loudly on a truncated or black render, and write one still per scene."""
    probe = run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(video)],
                capture_output=True, text=True)
    length = float(probe.stdout)
    if abs(length - data["duration"]) > 0.2:
        raise SystemExit(f"Render is {length:.2f}s but should be {data['duration']:.2f}s.")
    black = run(["ffmpeg", "-i", str(video), "-vf", "blackdetect=d=0.4:pix_th=0.04", "-an", "-f", "null", "-"],
                capture_output=True, text=True, errors="replace")
    for hit in re.findall(r"black_start:\S+ black_end:\S+", black.stderr):
        print("  WARNING: black frames,", hit)

    stills = out / "stills"
    shutil.rmtree(stills, ignore_errors=True)
    stills.mkdir()
    for i, scene in enumerate(data["scenes"], 1):
        at = scene["start"] + (scene["end"] - scene["start"]) * 0.6
        run(["ffmpeg", "-y", "-v", "error", "-ss", f"{at:.3f}", "-i", str(video), "-frames:v", "1",
             "-vf", "scale=360:-1", str(stills / f"scene_{i:02d}.png")])
    print(f"Video : {video}\nStills: {stills}  (look at these before publishing)")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("spec", type=Path, help="video spec JSON")
    parser.add_argument("--audio", type=Path, help="voiceover file (overrides spec.audio)")
    parser.add_argument("--out", type=Path, help="build folder")
    parser.add_argument("--quality", choices=["draft", "standard", "high"], default="high")
    group = parser.add_mutually_exclusive_group()
    group.add_argument("--build-only", action="store_true", help="generate the project, render nothing")
    group.add_argument("--frames", action="store_true", help="one still per scene, no video")
    args = parser.parse_args()

    spec_path = args.spec.resolve()
    out = (args.out or spec_path.parent / "build" / spec_path.stem).resolve()
    try:
        source, data = build(spec_path, out, args.audio.resolve() if args.audio else None)
    except (SpecError, FileNotFoundError) as exc:
        raise SystemExit(f"ERROR:\n{exc}")
    print(f"Built {len(data['scenes'])} scenes, {data['duration']:.1f}s -> {source}")

    if args.build_only:
        return
    if args.frames:
        times = ",".join(f"{s['start'] + (s['end'] - s['start']) * 0.6:.2f}" for s in data["scenes"])
        hyperframes(["snapshot", ".", "--at", times], source)
        return
    video = out / f"{spec_path.stem}.mp4"
    hyperframes(["render", ".", "-o", str(video), "--quality", args.quality, "--strict"], source)
    verify(video, data, out)


if __name__ == "__main__":
    main()
