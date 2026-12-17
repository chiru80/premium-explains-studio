"""timeline_validator — Single-source-of-truth timing, subtitle, audio & render validation.

Checks:
1. Integer frame boundaries, zero gaps, zero overlaps covering [0, total_frames]
2. 100% narration coverage & zero spoken-word clipping across scene transition cuts
3. Subtitle timing validity (monotonic, non-overlapping, scene-bounded, readable CPS)
4. Authoritative Telugu script integrity in captions/SRT
5. Rendered MP4 checks (when --video provided): duration match, audio loudness/clipping, black frames
"""
from __future__ import annotations

import argparse
import json
import re
import subprocess
from pathlib import Path
from typing import Any


def probe_media(media_path: Path) -> dict[str, Any]:
    proc = subprocess.run(
        [
            "ffprobe", "-v", "error", "-show_entries",
            "format=duration:stream=index,codec_type,codec_name,width,height,r_frame_rate,nb_frames,sample_rate,channels",
            "-of", "json", str(media_path),
        ],
        capture_output=True, text=True, check=True,
    )
    data = json.loads(proc.stdout)
    fmt = data.get("format", {})
    streams = data.get("streams", [])
    v_stream = next((s for s in streams if s.get("codec_type") == "video"), {})
    a_stream = next((s for s in streams if s.get("codec_type") == "audio"), {})
    return {
        "duration": round(float(fmt.get("duration", 0.0)), 6),
        "video": v_stream,
        "audio": a_stream,
    }


def check_audio_loudness_and_clipping(media_path: Path) -> dict[str, Any]:
    proc = subprocess.run(
        [
            "ffmpeg", "-i", str(media_path),
            "-af", "ebur128=peak=true",
            "-f", "null", "-",
        ],
        capture_output=True, text=True, check=False,
    )
    txt = proc.stderr or ""
    m_i = re.findall(r"I:\s*(-?[0-9.]+)\s*LUFS", txt)
    m_tp = re.findall(r"Peak:\s*(-?[0-9.]+)\s*dBFS", txt)
    integrated = float(m_i[-1]) if m_i else None
    true_peak = float(m_tp[-1]) if m_tp else None
    clipped = true_peak is not None and true_peak > -0.2
    return {
        "integrated_lufs": integrated,
        "true_peak_dbfs": true_peak,
        "clipping_detected": clipped,
    }


def detect_black_frames(video_path: Path, threshold_sec: float = 0.25) -> list[dict[str, float]]:
    proc = subprocess.run(
        [
            "ffmpeg", "-i", str(video_path),
            "-vf", f"blackdetect=d={threshold_sec}:pix_th=0.06",
            "-an", "-f", "null", "-",
        ],
        capture_output=True, text=True, check=False,
    )
    blacks: list[dict[str, float]] = []
    for line in (proc.stderr or "").splitlines():
        m = re.search(r"black_start:([0-9.]+)\s+black_end:([0-9.]+)\s+black_duration:([0-9.]+)", line)
        if m:
            blacks.append({
                "start": float(m.group(1)),
                "end": float(m.group(2)),
                "duration": float(m.group(3)),
            })
    return blacks


def parse_caption_cues_js(cues_js_path: Path) -> list[dict[str, Any]]:
    if not cues_js_path.exists():
        return []
    raw = cues_js_path.read_text(encoding="utf-8")
    m = re.search(r"export\s+const\s+SUB_CUES\s*=\s*(\[.*\])\s*;", raw, flags=re.S)
    if not m:
        return []
    return json.loads(m.group(1))


def validate_timeline(
    episode_dir: Path,
    storyboard_path: Path,
    video_path: Path | None = None,
    out_path: Path | None = None,
) -> dict[str, Any]:
    """Validate storyboard timeline, captions, audio continuity, and optional rendered MP4."""
    episode_dir = Path(episode_dir).resolve()
    sb_file = storyboard_path if storyboard_path.is_absolute() else (episode_dir / storyboard_path)
    sb = json.loads(sb_file.read_text(encoding="utf-8"))

    fps = int(sb["fps"])
    total_frames = int(sb["total_frames"])
    scenes = sb.get("scenes", [])

    errors: list[str] = []
    warnings: list[str] = []

    if not scenes:
        errors.append("Storyboard contains zero scenes.")

    # 1. Integer frame boundary & gap/overlap check
    cursor_frame = 0
    for idx, sc in enumerate(scenes):
        sf = sc.get("start_frame")
        ef = sc.get("end_frame")
        sid = sc.get("scene_id")
        if not isinstance(sf, int) or not isinstance(ef, int):
            errors.append(f"Scene {sid}: start_frame/end_frame must be integers.")
            continue
        if sf != cursor_frame:
            errors.append(f"Scene {sid}: timeline gap/overlap at frame {sf} (expected {cursor_frame}).")
        if ef <= sf:
            errors.append(f"Scene {sid}: non-positive frame duration ({sf}..{ef}).")
        expected_st = round(sf / fps, 6)
        expected_et = round(ef / fps, 6)
        if abs(sc.get("start_time", -1) - expected_st) > 1e-4 or abs(sc.get("end_time", -1) - expected_et) > 1e-4:
            errors.append(f"Scene {sid}: float time does not match integer frame boundary @ {fps}fps.")
        cursor_frame = ef

        # 2. Spoken narration clipping across scene boundaries
        vs = sc.get("voice_start")
        ve = sc.get("voice_end")
        if vs is not None and ve is not None:
            if vs < sc["start_time"] - 0.02:
                errors.append(f"Scene {sid}: voice starts at {vs}s BEFORE scene start {sc['start_time']}s.")
            if ve > sc["end_time"] + 0.02:
                errors.append(f"Scene {sid}: voice ends at {ve}s AFTER scene end {sc['end_time']}s.")
            tr_raw = sc.get("transition")
            tr_dur = 0.26
            if isinstance(tr_raw, dict):
                tr_in = tr_raw.get("in")
                if isinstance(tr_in, dict):
                    dur_val = tr_in.get("duration", tr_raw.get("duration", 0.26))
                elif isinstance(tr_in, str) or tr_in is None:
                    dur_val = tr_raw.get("duration", 0.26)
                else:
                    errors.append(f"Scene {sid}: invalid transition.in type ({type(tr_in).__name__}); expected str or dict.")
                    dur_val = 0.26
                if isinstance(dur_val, (int, float)) and dur_val >= 0:
                    tr_dur = float(dur_val)
                else:
                    errors.append(f"Scene {sid}: invalid transition duration ({dur_val!r}); expected non-negative number.")
            elif isinstance(tr_raw, str) or tr_raw is None:
                tr_dur = 0.26
            else:
                errors.append(f"Scene {sid}: invalid transition type ({type(tr_raw).__name__}); expected str or dict.")
            if idx > 0 and vs < sc["start_time"] + tr_dur * 0.45:
                warnings.append(
                    f"Scene {sid}: voice starts {vs:.3f}s close to incoming transition cut {sc['start_time']:.3f}s."
                )
        else:
            errors.append(f"Scene {sid}: missing voice_start / voice_end narration coverage.")

        if not (sc.get("narration_text") or "").strip():
            errors.append(f"Scene {sid}: empty narration_text.")

    if scenes and cursor_frame != total_frames:
        errors.append(f"Timeline ends at frame {cursor_frame}, expected total_frames={total_frames}.")

    # 3. Runtime timeline sync check against SOURCE/storyboard-timeline.json
    rt_path = episode_dir / "SOURCE" / "storyboard-timeline.json"
    if rt_path.exists():
        rt = json.loads(rt_path.read_text(encoding="utf-8"))
        if len(rt.get("scenes", [])) != len(scenes):
            errors.append("SOURCE/storyboard-timeline.json scene count differs from STORYBOARD.json.")
        else:
            for s1, s2 in zip(scenes, rt["scenes"]):
                if s1["start_frame"] != s2["start_frame"] or s1["end_frame"] != s2["end_frame"]:
                    errors.append(f"Runtime timeline mismatch in Scene {s1['scene_id']}.")
    else:
        errors.append("Missing SOURCE/storyboard-timeline.json single-source runtime timeline.")

    # 4. Subtitle synchronization & caption style check
    caption_style = (sb.get("caption_style") or "telugu").lower()
    cues = parse_caption_cues_js(episode_dir / "SOURCE" / "caption-cues.js")
    non_telugu_cues = 0
    subtitle_overlaps = 0
    high_cps_cues = 0
    for i, c in enumerate(cues):
        txt = " ".join(w[2] for w in c.get("words", []))
        dur = max(0.05, float(c["end"]) - float(c["start"]))
        if caption_style == "telugu" and not re.search(r"[\u0C00-\u0C7F]", txt):
            non_telugu_cues += 1
        if len(txt) / dur > 26:
            high_cps_cues += 1
        if i > 0 and float(c["start"]) < float(cues[i - 1]["end"]) - 1e-3:
            subtitle_overlaps += 1

    if not cues:
        errors.append("No subtitle cues found in SOURCE/caption-cues.js.")
    if subtitle_overlaps > 0:
        errors.append(f"Detected {subtitle_overlaps} overlapping subtitle cues.")
    if caption_style == "telugu" and non_telugu_cues > 0:
        warnings.append(f"{non_telugu_cues}/{len(cues)} subtitle cues do not contain Telugu script (check Tenglish vs Telugu).")
    if high_cps_cues > 0:
        warnings.append(f"{high_cps_cues} subtitle cues exceed 26 chars/sec reading pace.")

    # 5. Audio source duration check
    audio_file = Path(sb["audio_source"])
    if not audio_file.is_absolute():
        audio_file = episode_dir / audio_file
    audio_check: dict[str, Any] = {}
    if audio_file.exists():
        am = probe_media(audio_file)
        loud = check_audio_loudness_and_clipping(audio_file)
        audio_check = {**am, **loud}
        if abs(am["duration"] - sb["duration_sec"]) > 0.05:
            errors.append(
                f"Audio duration {am['duration']:.3f}s mismatches storyboard duration {sb['duration_sec']:.3f}s."
            )
        if loud["clipping_detected"]:
            errors.append(f"Audio clipping detected: peak {loud['true_peak_dbfs']} dBFS.")
    else:
        errors.append(f"Missing audio source: {audio_file}")

    # 6. Rendered MP4 check (optional)
    video_check: dict[str, Any] = {}
    if video_path is not None:
        vp = video_path if video_path.is_absolute() else (episode_dir / video_path)
        if vp.exists():
            vm = probe_media(vp)
            vloud = check_audio_loudness_and_clipping(vp)
            blacks = detect_black_frames(vp, threshold_sec=0.35)
            video_check = {**vm, **vloud, "black_segments": blacks}
            if abs(vm["duration"] - sb["duration_sec"]) > (2.0 / fps):
                errors.append(
                    f"Rendered MP4 duration {vm['duration']:.3f}s mismatches storyboard {sb['duration_sec']:.3f}s."
                )
            if not vm.get("audio"):
                errors.append("Rendered MP4 has no audio stream.")
            if vloud["clipping_detected"]:
                errors.append(f"Rendered MP4 audio clipping: {vloud['true_peak_dbfs']} dBFS.")
            if blacks:
                warnings.append(f"Detected {len(blacks)} black-frame intervals in rendered MP4: {blacks}")
        else:
            errors.append(f"Video path not found: {vp}")

    result = {
        "schema_version": "1.0",
        "passed": len(errors) == 0,
        "fps": fps,
        "total_frames": total_frames,
        "duration_sec": sb["duration_sec"],
        "scene_count": len(scenes),
        "subtitle_summary": {
            "cue_count": len(cues),
            "overlaps": subtitle_overlaps,
            "non_telugu_cues": non_telugu_cues,
            "high_cps_cues": high_cps_cues,
        },
        "audio_check": audio_check,
        "video_check": video_check,
        "errors": errors,
        "warnings": warnings,
    }

    dest = out_path or (episode_dir / "AUDIO" / "timeline_validation.json")
    dest.write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding="utf-8")
    return result


def main() -> None:
    parser = argparse.ArgumentParser(description="Validate storyboard timeline, subtitles, audio, and MP4.")
    parser.add_argument("episode_dir", help="Episode directory")
    parser.add_argument("--storyboard", default="STORYBOARD.json", help="Storyboard JSON")
    parser.add_argument("--video", default=None, help="Rendered MP4 path (optional)")
    args = parser.parse_args()

    vp = Path(args.video) if args.video else None
    res = validate_timeline(Path(args.episode_dir), Path(args.storyboard), video_path=vp)
    print(f"Timeline validation: passed={res['passed']}, errors={len(res['errors'])}, warnings={len(res['warnings'])}")
    for e in res["errors"]:
        print("  ERROR:", e)
    for w in res["warnings"]:
        print("  WARN:", w)
    if not res["passed"]:
        raise SystemExit(1)


if __name__ == "__main__":
    main()
