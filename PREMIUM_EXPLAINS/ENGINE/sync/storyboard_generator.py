"""storyboard_generator — Generates single-source-of-truth Storyboard JSON from audio analysis + visual spec.

Every scene in STORYBOARD.json contains all required fields:
  scene_id, narration_text, start_time, end_time, start_frame, end_frame,
  visual_description, main_subject, subject_action, environment,
  camera_movement, transition, on_screen_text, subtitle_text,
  visual_reference, continuity_notes, factual_accuracy_notes, validation_status
plus clause-level sub-beats (`beats[]`) so camera/visual action follows every spoken sentence.
"""
from __future__ import annotations

import argparse
import json
import re
from pathlib import Path
from typing import Any

try:
    from .audio_analyzer import align_words_acoustically, compute_rms_envelope, ensure_pcm_wav
except ImportError:  # run as a script from this folder
    from audio_analyzer import align_words_acoustically, compute_rms_envelope, ensure_pcm_wav


REQUIRED_SCENE_FIELDS = [
    "scene_id",
    "narration_text",
    "start_time",
    "end_time",
    "start_frame",
    "end_frame",
    "visual_description",
    "main_subject",
    "subject_action",
    "environment",
    "camera_movement",
    "transition",
    "on_screen_text",
    "subtitle_text",
    "visual_reference",
    "continuity_notes",
    "factual_accuracy_notes",
    "validation_status",
]


def parse_storyboard_md(md_path: Path) -> dict[str, dict[str, Any]]:
    """Fallback parser for human-authored STORYBOARD.md when STORYBOARD_SPEC.json is not supplied."""
    if not md_path.exists():
        return {}
    text = md_path.read_text(encoding="utf-8")
    entries: dict[str, dict[str, Any]] = {}
    cur_id: str | None = None
    for raw in text.splitlines():
        line = raw.strip()
        m_head = re.match(r"^\d+\.\s+\*\*Scene\s+(\d{1,3})\s*\([^)]+\)\s*[—-]\s*(.+?)\*\*", line)
        if m_head:
            cur_id = m_head.group(1).zfill(2)
            entries[cur_id] = {
                "scene_id": cur_id,
                "title": m_head.group(2).strip(),
                "environment": "",
                "visual_description": "",
                "camera_movement": "",
                "on_screen_text": "",
            }
            continue
        if cur_id:
            if line.startswith("- *Environment:*"):
                env = line.split(":*", 1)[1].strip()
                entries[cur_id]["environment"] = env
                entries[cur_id]["visual_description"] = env
            elif line.startswith("- *Motion & Camera:*"):
                entries[cur_id]["camera_movement"] = line.split(":*", 1)[1].strip()
            elif line.startswith("- *Editorial HUD:*"):
                entries[cur_id]["on_screen_text"] = line.split(":*", 1)[1].strip().replace("`", "")
    return entries


def chunk_telugu_words_for_captions(words: list[dict[str, Any]], max_words: int = 3) -> list[dict[str, Any]]:
    """Group aligned words into short readable 2-3 word caption cues inside sentence boundaries."""
    if not words:
        return []
    cues: list[dict[str, Any]] = []
    i = 0
    while i < len(words):
        rem = len(words) - i
        take = max_words if rem > max_words + 1 else (2 if rem == 4 else rem)
        chunk = words[i : i + take]
        c_start = round(max(0.0, chunk[0]["start"] - 0.03), 3)
        c_end = round(chunk[-1]["end"] + (0.18 if i + take >= len(words) else 0.01), 3)
        cues.append({
            "start": c_start,
            "end": c_end,
            "text": " ".join(w["word"] for w in chunk),
            "words": [[round(w["start"], 3), round(w["end"], 3), w["word"]] for w in chunk],
        })
        i += take
    return cues


def clause_caption_cues(scene: dict[str, Any], clause_index: int) -> list[dict[str, Any]]:
    """Caption cues for one clause, preferring verified forced-alignment timings.

    mms_fa_words / whisperx_words cover the whole scene, so slice them by word offset.
    When nothing is verified the cue is marked "sentence" so no word is highlighted
    on estimated timing.
    """
    clauses = scene.get("clauses", [])
    clause = clauses[clause_index]
    offset = sum(len(c["text"].split()) for c in clauses[:clause_index])
    count = len(clause["text"].split())
    total = sum(len(c["text"].split()) for c in clauses)

    words, mode = clause.get("words", []), "sentence"
    for key in ("mms_fa_words", "whisperx_words"):
        verified = scene.get(key) or []
        if len(verified) == total and all("start" in w and "end" in w for w in verified):
            words, mode = verified[offset : offset + count], "word"
            break
    cues = chunk_telugu_words_for_captions(words)
    for cue in cues:
        cue["mode"] = mode
    return cues


def generate_storyboard(
    episode_dir: Path,
    analysis_path: Path,
    spec_path: Path | None = None,
    fps: int = 30,
    out_path: Path | None = None,
) -> dict[str, Any]:
    """Build structured STORYBOARD.json combining real audio timing with semantic visual direction."""
    episode_dir = Path(episode_dir).resolve()
    analysis_file = analysis_path if analysis_path.is_absolute() else (episode_dir / analysis_path)
    analysis = json.loads(analysis_file.read_text(encoding="utf-8"))

    spec_by_id: dict[str, dict[str, Any]] = {}
    spec_meta: dict[str, Any] = {}
    if spec_path is not None:
        sf = spec_path if spec_path.is_absolute() else (episode_dir / spec_path)
        if sf.exists():
            raw_spec = json.loads(sf.read_text(encoding="utf-8"))
            spec_meta = raw_spec.get("meta", {})
            for item in raw_spec.get("scenes", []):
                spec_by_id[str(item["scene_id"]).zfill(2)] = item

    md_fallback = parse_storyboard_md(episode_dir / "STORYBOARD.md")
    caption_style = (spec_meta.get("caption_style") or "telugu").lower()

    rms = None
    if caption_style == "tenglish":
        audio_src = Path(analysis["audio"]["path"])
        if not audio_src.is_absolute():
            audio_src = episode_dir / audio_src
        tmp_wav = episode_dir / "AUDIO" / "_sb_tmp.wav"
        wav_path = ensure_pcm_wav(audio_src, tmp_wav)
        rms, _ = compute_rms_envelope(wav_path, hop_sec=0.01)
        if tmp_wav.exists() and tmp_wav != audio_src:
            tmp_wav.unlink(missing_ok=True)

    total_frames = int(analysis["total_frames"])
    duration = round(total_frames / fps, 6)
    scenes_out: list[dict[str, Any]] = []

    for idx, a_scene in enumerate(analysis["scenes"]):
        sid = str(a_scene["scene_id"]).zfill(2)
        sp = spec_by_id.get(sid, {})
        fb = md_fallback.get(sid, {})

        s_frame = int(a_scene["window_start_frame"])
        e_frame = int(a_scene["window_end_frame"])
        s_time = round(s_frame / fps, 6)
        e_time = round(e_frame / fps, 6)

        # Build clause-level visual beats synced inside [s_frame, e_frame]
        clauses = a_scene.get("clauses", [])
        spec_beats = sp.get("beats", [])
        beats_out: list[dict[str, Any]] = []
        all_caption_cues: list[dict[str, Any]] = []

        for c_idx, clause in enumerate(clauses):
            b_sp = spec_beats[c_idx] if c_idx < len(spec_beats) else {}
            if c_idx == 0:
                bf_start = s_frame
            else:
                prev_end = clauses[c_idx - 1]["voice_end"]
                cur_start = clause["voice_start"]
                bf_start = int(round(((prev_end + cur_start) * 0.5) * fps))
                bf_start = max(beats_out[-1]["start_frame"] + 1, min(e_frame - 1, bf_start))
            if beats_out:
                beats_out[-1]["end_frame"] = bf_start
                beats_out[-1]["end_time"] = round(bf_start / fps, 6)

            if caption_style == "tenglish" and b_sp.get("tenglish_text") and rms is not None:
                teng_words = align_words_acoustically(
                    b_sp["tenglish_text"],
                    float(clause["voice_start"]),
                    float(clause["voice_end"]),
                    rms,
                )
                c_cues = chunk_telugu_words_for_captions(teng_words)
            else:
                c_cues = clause_caption_cues(a_scene, c_idx)
            all_caption_cues.extend(c_cues)

            beats_out.append({
                "beat_id": clause["clause_id"],
                "narration_text": clause["text"],
                "tenglish_text": b_sp.get("tenglish_text", ""),
                "voice_start": clause["voice_start"],
                "voice_end": clause["voice_end"],
                "start_frame": bf_start,
                "end_frame": e_frame,
                "start_time": round(bf_start / fps, 6),
                "end_time": e_time,
                "main_subject": b_sp.get("main_subject") or sp.get("main_subject") or fb.get("title", ""),
                "subject_action": b_sp.get("subject_action") or sp.get("subject_action") or "",
                "visual_description": b_sp.get("visual_description") or sp.get("visual_description") or fb.get("visual_description", ""),
                "camera_preset": b_sp.get("camera_preset") or sp.get("camera_preset") or "dolly_in",
                "camera_shot": b_sp.get("camera_shot") or sp.get("camera_shot") or {},
                "lighting_preset": b_sp.get("lighting_preset") or sp.get("lighting_preset") or "outdoor_daylight",
                "state_params": b_sp.get("state_params") or {},
                "alignment_confidence": clause.get("confidence", "medium"),
            })

        # Ensure zero caption overlap inside scene
        for ci in range(len(all_caption_cues) - 1):
            if all_caption_cues[ci]["end"] > all_caption_cues[ci + 1]["start"]:
                mid = round((all_caption_cues[ci]["end"] + all_caption_cues[ci + 1]["start"]) * 0.5, 3)
                all_caption_cues[ci]["end"] = mid
                all_caption_cues[ci + 1]["start"] = mid

        sub_text = (
            " ".join(b.get("tenglish_text", "") for b in beats_out if b.get("tenglish_text")).strip()
            if caption_style == "tenglish"
            else a_scene["narration_text"]
        ) or a_scene["narration_text"]

        scene_obj = {
            "scene_id": sid,
            "title": sp.get("title") or a_scene.get("title") or fb.get("title", f"Scene {sid}"),
            "narration_text": a_scene["narration_text"],
            "voice_start": a_scene["voice_start"],
            "voice_end": a_scene["voice_end"],
            "start_time": s_time,
            "end_time": e_time,
            "start_frame": s_frame,
            "end_frame": e_frame,
            "duration_sec": round(e_time - s_time, 6),
            "duration_frames": e_frame - s_frame,
            "visual_description": sp.get("visual_description") or fb.get("visual_description", ""),
            "main_subject": sp.get("main_subject") or fb.get("title", ""),
            "subject_action": sp.get("subject_action") or "",
            "environment": sp.get("environment") or fb.get("environment", ""),
            "three_group_key": sp.get("three_group_key", ""),
            "camera_movement": sp.get("camera_movement") or fb.get("camera_movement", ""),
            "transition": sp.get("transition") or {"in": {"mode": "obsidian", "duration": 0.26, "peak": 0.66}},
            "on_screen_text": sp.get("on_screen_text") or {"hud_id": f"ed-{sid}", "text": fb.get("on_screen_text", "")},
            "subtitle_text": sub_text,
            "subtitle_cues": all_caption_cues,
            "visual_reference": sp.get("visual_reference", ""),
            "continuity_notes": sp.get("continuity_notes", ""),
            "factual_accuracy_notes": sp.get("factual_accuracy_notes", ""),
            "required_concepts": sp.get("required_concepts", []),
            "forbidden_visuals": sp.get("forbidden_visuals", []),
            "validation_status": "pending_visual_check" if not a_scene.get("needs_review") else "needs_timing_review",
            "beats": beats_out,
        }
        scenes_out.append(scene_obj)

    storyboard = {
        "schema_version": "1.0",
        "episode_id": spec_meta.get("episode_id", episode_dir.name),
        "title": spec_meta.get("title", episode_dir.name),
        "fps": fps,
        "width": int(spec_meta.get("width", 1080)),
        "height": int(spec_meta.get("height", 1920)),
        "caption_style": caption_style,
        "duration_sec": duration,
        "total_frames": total_frames,
        "audio_source": analysis["audio"]["path"],
        "brand_endcard_start_sec": spec_meta.get("brand_endcard_start_sec", round(max(0.0, duration - 6.7), 3)),
        "scenes": scenes_out,
    }

    dest = out_path or (episode_dir / "STORYBOARD.json")
    dest.write_text(json.dumps(storyboard, ensure_ascii=False, indent=2), encoding="utf-8")
    return storyboard


def main() -> None:
    parser = argparse.ArgumentParser(description="Generate Storyboard JSON from audio_analysis.json and visual spec.")
    parser.add_argument("episode_dir", help="Episode directory")
    parser.add_argument("--analysis", default="AUDIO/audio_analysis.json", help="Audio analysis JSON")
    parser.add_argument("--spec", default="STORYBOARD_SPEC.json", help="Visual specification JSON")
    parser.add_argument("--fps", type=int, default=30, help="Composition FPS")
    parser.add_argument("--out", default=None, help="Output STORYBOARD.json path")
    args = parser.parse_args()

    out = Path(args.out) if args.out else None
    sb = generate_storyboard(Path(args.episode_dir), Path(args.analysis), Path(args.spec), fps=args.fps, out_path=out)
    print(f"Generated STORYBOARD.json: {len(sb['scenes'])} scenes, {sb['duration_sec']:.3f}s ({sb['total_frames']} frames)")


if __name__ == "__main__":
    main()
