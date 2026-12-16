"""visual_match_validator — Frame extraction, contact sheet generation, pixel & semantic visual validation.

Compares:
1. Spoken Telugu narration meaning (per scene & clause beat)
2. Storyboard visual_description / main_subject / subject_action
3. Actual rendered frames extracted at scene boundaries and mid-scene / clause-beat moments
Flags dark/crushed-black frames, repeated/frozen visuals across cuts, and semantic mismatches for human review.
"""
from __future__ import annotations

import argparse
import json
import subprocess
from pathlib import Path
from typing import Any

import numpy as np
from PIL import Image, ImageDraw, ImageFont


def extract_frame_ffmpeg(video_path: Path, time_sec: float, out_png: Path) -> bool:
    out_png.parent.mkdir(parents=True, exist_ok=True)
    proc = subprocess.run(
        [
            "ffmpeg", "-y", "-v", "error",
            "-ss", f"{max(0.0, time_sec):.3f}",
            "-i", str(video_path),
            "-frames:v", "1", "-q:v", "2", str(out_png),
        ],
        capture_output=True, text=True, check=False,
    )
    return proc.returncode == 0 and out_png.exists()


def analyze_frame_pixels(img_path: Path) -> dict[str, Any]:
    """Measure luminance, contrast, crushed-black ratio, and RGB signature."""
    img = Image.open(img_path).convert("RGB")
    arr = np.asarray(img, dtype=np.float32) / 255.0
    luma = 0.2126 * arr[:, :, 0] + 0.7152 * arr[:, :, 1] + 0.0722 * arr[:, :, 2]
    mean_luma = float(np.mean(luma))
    p95_luma = float(np.percentile(luma, 95))
    crushed_black_ratio = float(np.mean(luma < 0.035))
    std_luma = float(np.std(luma))
    thumb = np.asarray(img.resize((48, 48)), dtype=np.float32).flatten() / 255.0
    return {
        "mean_luma": round(mean_luma, 4),
        "p95_luma": round(p95_luma, 4),
        "std_luma": round(std_luma, 4),
        "crushed_black_ratio": round(crushed_black_ratio, 4),
        "thumb_vec": thumb,
    }


def build_labeled_contact_sheet(
    items: list[dict[str, Any]],
    out_jpg: Path,
    cols: int = 4,
    thumb_w: int = 360,
    thumb_h: int = 640,
) -> Path | None:
    """Create annotated contact sheet with scene/beat IDs, timecode, subject, and status."""
    valid = [it for it in items if Path(it["image_path"]).exists()]
    if not valid:
        return None
    # Adjust thumb aspect if source frames are 16:9
    with Image.open(valid[0]["image_path"]) as sample:
        sw, sh = sample.size
    if sw > sh:
        thumb_w, thumb_h = 480, 270

    header_h = 88
    cell_w = thumb_w + 16
    cell_h = thumb_h + header_h + 16
    rows = (len(valid) + cols - 1) // cols
    sheet = Image.new("RGB", (cols * cell_w + 16, rows * cell_h + 16), (14, 17, 23))
    draw = ImageDraw.Draw(sheet)
    font = ImageFont.load_default()

    for idx, it in enumerate(valid):
        r = idx // cols
        c = idx % cols
        x0 = 16 + c * cell_w
        y0 = 16 + r * cell_h

        img = Image.open(it["image_path"]).convert("RGB").resize((thumb_w, thumb_h), Image.Resampling.LANCZOS)
        sheet.paste(img, (x0, y0 + header_h))

        status = it.get("status", "ok")
        badge_col = (34, 197, 94) if status == "ok" else ((245, 158, 11) if "review" in status else (239, 68, 68))
        draw.rectangle([x0, y0, x0 + thumb_w, y0 + header_h - 4], fill=(22, 29, 43), outline=badge_col, width=2)
        line1 = f"{it['label']} | t={it['time']:.2f}s (f{it['frame']}) | {status.upper()}"
        line2 = f"Subj: {it.get('subject', '')[:46]}"
        line3 = f"Luma={it.get('mean_luma', 0):.2f} Dark={int(it.get('crushed_black_ratio', 0)*100)}%"
        draw.text((x0 + 8, y0 + 8), line1, fill=(214, 183, 121), font=font)
        draw.text((x0 + 8, y0 + 30), line2, fill=(245, 243, 238), font=font)
        draw.text((x0 + 8, y0 + 52), line3, fill=badge_col, font=font)

    out_jpg.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(out_jpg, quality=90)
    return out_jpg


def validate_visual_matches(
    episode_dir: Path,
    storyboard_path: Path,
    video_path: Path | None = None,
    map_path: Path | None = None,
    out_dir: Path | None = None,
    start_sec: float | None = None,
    end_sec: float | None = None,
) -> dict[str, Any]:
    """Inspect rendered frames vs storyboard beats and generate contact sheets + validation report."""
    episode_dir = Path(episode_dir).resolve()
    sb_file = storyboard_path if storyboard_path.is_absolute() else (episode_dir / storyboard_path)
    sb = json.loads(sb_file.read_text(encoding="utf-8"))
    fps = int(sb["fps"])

    mp = map_path if (map_path and map_path.is_absolute()) else (episode_dir / (map_path or "AUDIO/narration_scene_map.json"))
    sem_map = json.loads(mp.read_text(encoding="utf-8")) if mp.exists() else {"scenes": []}
    sem_by_id = {s["scene_id"]: s for s in sem_map.get("scenes", [])}

    vp = None
    if video_path is not None:
        vp = video_path if video_path.is_absolute() else (episode_dir / video_path)
    else:
        # Auto-discover latest MP4 in RENDER/
        render_dir = episode_dir / "RENDER"
        if render_dir.exists():
            cands = sorted(render_dir.glob("*.mp4"), key=lambda p: p.stat().st_mtime, reverse=True)
            if cands:
                vp = cands[0]

    report_dir = out_dir or (episode_dir / "RENDER" / "sync_validation")
    frames_dir = report_dir / "frames"
    frames_dir.mkdir(parents=True, exist_ok=True)

    mid_items: list[dict[str, Any]] = []
    boundary_items: list[dict[str, Any]] = []
    scene_results: list[dict[str, Any]] = []
    prev_mid_vec: np.ndarray | None = None
    needs_human_review: list[str] = []

    for sc in sb["scenes"]:
        sid = sc["scene_id"]
        if start_sec is not None and sc["end_time"] <= start_sec:
            continue
        if end_sec is not None and sc["start_time"] >= end_sec:
            continue

        sem_info = sem_by_id.get(sid, {})
        sem_ok = sem_info.get("semantic_status", "unknown") == "semantic_ok"
        beats = sc.get("beats") or [{
            "beat_id": f"{sid}_a",
            "start_time": sc["start_time"],
            "end_time": sc["end_time"],
            "main_subject": sc.get("main_subject", ""),
            "subject_action": sc.get("subject_action", ""),
        }]

        # Sample boundary start/end + every beat midpoint
        samples: list[dict[str, Any]] = []
        b_start_t = round(min(sc["end_time"] - 0.05, sc["start_time"] + 0.22), 3)
        b_end_t = round(max(sc["start_time"] + 0.05, sc["end_time"] - 0.22), 3)
        samples.append({"kind": "boundary_start", "label": f"S{sid} START", "time": b_start_t, "subject": sc.get("main_subject", "")})
        for bi, b in enumerate(beats):
            bt = round((b["start_time"] + b["end_time"]) * 0.5, 3)
            samples.append({
                "kind": "beat_mid",
                "label": f"S{sid}.{chr(65 + bi)}",
                "time": bt,
                "subject": b.get("main_subject") or sc.get("main_subject", ""),
                "beat_id": b["beat_id"],
            })
        samples.append({"kind": "boundary_end", "label": f"S{sid} END", "time": b_end_t, "subject": sc.get("main_subject", "")})

        sc_flags: list[str] = []
        if not sem_ok:
            sc_flags.append(f"semantic_status={sem_info.get('semantic_status', 'unknown')}")

        for smp in samples:
            png_path = frames_dir / f"s{sid}_{smp['kind']}_{smp['time']:.2f}s.png"
            extracted = bool(vp and vp.exists() and extract_frame_ffmpeg(vp, smp["time"], png_path))
            px = analyze_frame_pixels(png_path) if extracted else {"mean_luma": 0.0, "std_luma": 0.0, "crushed_black_ratio": 1.0}

            status = "ok"
            if not extracted:
                status = "missing_frame"
                sc_flags.append("frame_not_extracted")
            else:
                if px["mean_luma"] < 0.05 or px["crushed_black_ratio"] > 0.90:
                    status = "needs_review_dark"
                    sc_flags.append(f"very_dark_frame@{smp['time']}s")
                elif px["std_luma"] < 0.02:
                    status = "needs_review_flat"
                    sc_flags.append(f"flat_low_contrast@{smp['time']}s")
                if smp["kind"] == "beat_mid" and smp == [s for s in samples if s["kind"] == "beat_mid"][0]:
                    vec = px.get("thumb_vec")
                    if prev_mid_vec is not None and vec is not None:
                        diff = float(np.mean(np.abs(vec - prev_mid_vec)))
                        if diff < 0.015:
                            status = "needs_review_repeated"
                            sc_flags.append(f"visually_similar_to_prev_scene(diff={diff:.4f})")
                    prev_mid_vec = vec

            if not sem_ok and status == "ok":
                status = "semantic_mismatch"

            entry = {
                "label": smp["label"],
                "time": smp["time"],
                "frame": int(round(smp["time"] * fps)),
                "subject": smp["subject"],
                "image_path": str(png_path),
                "mean_luma": px["mean_luma"],
                "crushed_black_ratio": px["crushed_black_ratio"],
                "status": status,
            }
            if smp["kind"] == "beat_mid":
                mid_items.append(entry)
            else:
                boundary_items.append(entry)

        final_status = "approved" if not sc_flags else "needs_review"
        if final_status != "approved":
            needs_human_review.append(sid)

        scene_results.append({
            "scene_id": sid,
            "start_time": sc["start_time"],
            "end_time": sc["end_time"],
            "narration_text": sc["narration_text"],
            "main_subject": sc.get("main_subject", ""),
            "subject_action": sc.get("subject_action", ""),
            "semantic_status": sem_info.get("semantic_status", "unknown"),
            "semantic_score": sem_info.get("semantic_score", 0.0),
            "flags": sorted(set(sc_flags)),
            "validation_status": final_status,
        })

    mid_sheet = build_labeled_contact_sheet(mid_items, report_dir / "contact_sheet_midscenes.jpg", cols=4)
    bnd_sheet = build_labeled_contact_sheet(boundary_items, report_dir / "contact_sheet_boundaries.jpg", cols=4)

    report = {
        "schema_version": "1.0",
        "video_inspected": str(vp) if vp else None,
        "scenes_inspected": len(scene_results),
        "approved_count": sum(1 for r in scene_results if r["validation_status"] == "approved"),
        "needs_human_review": needs_human_review,
        "contact_sheets": {
            "midscenes": str(mid_sheet) if mid_sheet else None,
            "boundaries": str(bnd_sheet) if bnd_sheet else None,
        },
        "scenes": scene_results,
    }
    (report_dir / "visual_match_report.json").write_text(
        json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    return report


def main() -> None:
    parser = argparse.ArgumentParser(description="Validate rendered visuals against storyboard narration & beats.")
    parser.add_argument("episode_dir", help="Episode directory")
    parser.add_argument("--storyboard", default="STORYBOARD.json", help="Storyboard JSON")
    parser.add_argument("--video", default=None, help="Rendered MP4 path")
    parser.add_argument("--start", type=float, default=None, help="Optional slice start seconds")
    parser.add_argument("--end", type=float, default=None, help="Optional slice end seconds")
    args = parser.parse_args()

    vp = Path(args.video) if args.video else None
    res = validate_visual_matches(
        Path(args.episode_dir), Path(args.storyboard), video_path=vp, start_sec=args.start, end_sec=args.end
    )
    print(
        f"Visual validation: {res['approved_count']}/{res['scenes_inspected']} approved, "
        f"review={res['needs_human_review']}"
    )


if __name__ == "__main__":
    main()
