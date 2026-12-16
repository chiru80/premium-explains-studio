"""sync_pipeline — End-to-end orchestrator & Automatic Quality-Control Report generator."""
from __future__ import annotations

import argparse
import json
from pathlib import Path
from typing import Any

from audio_analyzer import analyze_audio
from storyboard_generator import generate_storyboard
from narration_scene_mapper import map_narration_to_scenes
from timeline_validator import validate_timeline
from visual_match_validator import validate_visual_matches


def write_qc_report(
    episode_dir: Path,
    analysis: dict[str, Any],
    storyboard: dict[str, Any],
    sem_map: dict[str, Any],
    tl_val: dict[str, Any],
    vis_val: dict[str, Any] | None,
) -> Path:
    """Write human-readable QC_REPORT.md and machine-readable qc_report.json."""
    lines: list[str] = [
        f"# AUTOMATIC QUALITY-CONTROL REPORT — {storyboard.get('title', episode_dir.name)}",
        "",
        f"- **Episode Directory:** `{episode_dir}`",
        f"- **Audio Source:** `{storyboard.get('audio_source')}` (`{analysis['audio']['duration']:.3f}s`, `{analysis['audio']['sample_rate']} Hz`)",
        f"- **Composition:** `{storyboard['width']}×{storyboard['height']}` · `{storyboard['fps']} FPS` · `{storyboard['total_frames']}` frames (`{storyboard['duration_sec']:.3f}s`)",
        f"- **WhisperX Telugu Alignment:** `available={analysis['whisperx'].get('available')}` (Speech islands detected: `{len(analysis['speech_islands'])}`; Silences: `{len(analysis['silences'])}`)",
        "",
        "---",
        "",
        "## 1. Timeline & Audio/Video Duration Report",
        "",
        f"- **Timeline Validation:** `{'PASS' if tl_val['passed'] else 'FAIL'}` (`errors={len(tl_val['errors'])}`, `warnings={len(tl_val['warnings'])}`)",
        f"- **Subtitles (`SOURCE/caption-cues.js` & `SUBTITLES.srt`):** `{tl_val['subtitle_summary']['cue_count']}` cues · `overlaps={tl_val['subtitle_summary']['overlaps']}` · `non_telugu_cues={tl_val['subtitle_summary']['non_telugu_cues']}` · `high_cps_cues={tl_val['subtitle_summary']['high_cps_cues']}`",
    ]
    if tl_val.get("audio_check"):
        ac = tl_val["audio_check"]
        lines.append(
            f"- **Source Narration Loudness:** `{ac.get('integrated_lufs')} LUFS`, peak `{ac.get('true_peak_dbfs')} dBFS`, clipping `{ac.get('clipping_detected')}`"
        )
    if tl_val.get("video_check"):
        vc = tl_val["video_check"]
        lines.append(
            f"- **Rendered Video Check:** `{vc.get('duration')}s` · loudness `{vc.get('integrated_lufs')} LUFS` · peak `{vc.get('true_peak_dbfs')} dBFS` · black intervals `{len(vc.get('black_segments', []))}`"
        )
    if tl_val["errors"]:
        lines.append("\n**Timeline Errors:**")
        for e in tl_val["errors"]:
            lines.append(f"- ❌ {e}")
    if tl_val["warnings"]:
        lines.append("\n**Timeline Warnings:**")
        for w in tl_val["warnings"]:
            lines.append(f"- ⚠️ {w}")

    lines.extend([
        "",
        "---",
        "",
        "## 2. Scene Timing & Narration-to-Scene Matching Report",
        "",
        f"- **Semantic Coverage:** `{sem_map['matched_scenes']}/{sem_map['total_scenes']}` scenes matched (`mismatch_scenes={sem_map['mismatch_scenes']}`)",
        "",
        "| Scene | Frames | Time Window | Spoken Window | Score | Status | Subject & Action |",
        "| :---: | :---: | :---: | :---: | :---: | :---: | :--- |",
    ])
    sem_by_id = {s["scene_id"]: s for s in sem_map["scenes"]}
    for sc in storyboard["scenes"]:
        sid = sc["scene_id"]
        sm = sem_by_id.get(sid, {})
        lines.append(
            f"| **{sid}** | `{sc['start_frame']}–{sc['end_frame']}` | `{sc['start_time']:.2f}–{sc['end_time']:.2f}s` | "
            f"`{sc['voice_start']:.2f}–{sc['voice_end']:.2f}s` | `{sm.get('semantic_score', 0):.2f}` | "
            f"`{sm.get('semantic_status', 'unknown')}` | {sc['main_subject']} — {sc['subject_action']} |"
        )

    lines.extend(["", "---", "", "## 3. Clause-Level Beat Synchronization", ""])
    for sc in storyboard["scenes"]:
        beats = sc.get("beats", [])
        if len(beats) <= 1:
            continue
        lines.append(f"### Scene {sc['scene_id']}: {sc['title']}")
        for b in beats:
            lines.append(
                f"- **`{b['beat_id']}`** (`{b['start_time']:.2f}–{b['end_time']:.2f}s`, `f{b['start_frame']}–{b['end_frame']}`): "
                f"`{b['narration_text']}` → **{b.get('main_subject', '')}** ({b.get('subject_action', '')})"
            )
        lines.append("")

    if vis_val:
        lines.extend([
            "---",
            "",
            "## 4. Rendered Frame & Contact-Sheet Inspection",
            "",
            f"- **Inspected Video:** `{vis_val.get('video_inspected')}`",
            f"- **Approved Scenes:** `{vis_val.get('approved_count')}/{vis_val.get('scenes_inspected')}`",
            f"- **Scenes Flagged for Human Review:** `{vis_val.get('needs_human_review')}`",
            f"- **Mid-Scene Contact Sheet:** `{vis_val['contact_sheets'].get('midscenes')}`",
            f"- **Boundary Contact Sheet:** `{vis_val['contact_sheets'].get('boundaries')}`",
            "",
        ])
        for sr in vis_val["scenes"]:
            if sr["flags"]:
                lines.append(f"- Scene **{sr['scene_id']}** flags: `{', '.join(sr['flags'])}`")

    md_out = episode_dir / "QC_REPORT.md"
    md_out.write_text("\n".join(lines), encoding="utf-8")

    json_out = episode_dir / "qc_report.json"
    json_out.write_text(json.dumps({
        "timeline_validation": tl_val,
        "semantic_mapping": sem_map,
        "visual_validation": vis_val,
    }, ensure_ascii=False, indent=2), encoding="utf-8")
    return md_out


def main() -> None:
    parser = argparse.ArgumentParser(description="Run PREMIUM EXPLAINS voiceover-storyboard sync pipeline.")
    parser.add_argument("episode_dir", help="Episode directory")
    parser.add_argument("--audio", default="AUDIO/narration.wav", help="Audio path")
    parser.add_argument("--script", default="TELUGU_SCRIPT.md", help="Telugu script path")
    parser.add_argument("--spec", default="STORYBOARD_SPEC.json", help="Visual spec JSON")
    parser.add_argument("--video", default=None, help="Rendered MP4 path for validation")
    parser.add_argument("--fps", type=int, default=30, help="Composition FPS")
    parser.add_argument("--no-whisperx", action="store_true", help="Skip WhisperX CLI call")
    parser.add_argument("--start", type=float, default=None, help="Optional slice start seconds for visual validation")
    parser.add_argument("--end", type=float, default=None, help="Optional slice end seconds for visual validation")
    args = parser.parse_args()

    ep = Path(args.episode_dir).resolve()
    analysis = analyze_audio(
        ep, Path(args.audio), Path(args.script), fps=args.fps, use_whisperx=not args.no_whisperx
    )
    sb = generate_storyboard(ep, Path("AUDIO/audio_analysis.json"), Path(args.spec), fps=args.fps)
    sem_map = map_narration_to_scenes(ep, Path("STORYBOARD.json"), write_captions=True)
    vp = Path(args.video) if args.video else None
    tl_val = validate_timeline(ep, Path("STORYBOARD.json"), video_path=vp)
    vis_val = validate_visual_matches(
        ep, Path("STORYBOARD.json"), video_path=vp, start_sec=args.start, end_sec=args.end
    ) if vp else None

    qc_path = write_qc_report(ep, analysis, sb, sem_map, tl_val, vis_val)
    print(f"Pipeline complete. QC report written to: {qc_path}")


if __name__ == "__main__":
    main()
