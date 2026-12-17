"""narration_scene_mapper — Maps STORYBOARD.json to HyperFrames timeline JSON, subtitles, and semantic match scores.

Responsibilities:
1. Verify every spoken Telugu sentence/clause maps to a specific visual subject + action (not generic topic filler).
2. Score semantic alignment between Telugu/domain narration concepts and visual scene definitions.
3. Export single-source-of-truth runtime `SOURCE/storyboard-timeline.json`.
4. Export synchronized `SOURCE/caption-cues.js` and `SUBTITLES.srt` in authoritative Telugu script (or dual script).
"""
from __future__ import annotations

import argparse
import json
from pathlib import Path
from typing import Any


# Domain concept dictionary: Telugu/technical narration tokens -> required visual concepts
SEMANTIC_CONCEPT_RULES: list[dict[str, Any]] = [
    {
        "id": "switch_light",
        "narration_triggers": ["స్విచ్", "లైట్ వెలుగుతుంది", "బల్బు వెలుగుతుంది", "సర్క్యూట్"],
        "required_visual_tokens": ["switch", "bulb", "circuit", "rocker", "lamp", "light", "home"],
        "reject_if_only": ["power station exterior", "pylon"],
    },
    {
        "id": "power_station",
        "narration_triggers": ["విద్యుత్ ఉత్పత్తి కేంద్రాల్లో", "పవర్ ప్లాంట్"],
        "required_visual_tokens": ["power station", "cooling tower", "boiler", "plant", "station"],
        "reject_if_only": ["home switch"],
    },
    {
        "id": "turbine_rotation",
        "narration_triggers": ["టర్బైన్లు తిరుగుతాయి", "టర్బైన్", "తిరుగుతుంది"],
        "required_visual_tokens": ["turbine", "rotor", "blade", "spin", "rotate", "steam"],
        "reject_if_only": ["generic power station exterior", "pylon"],
    },
    {
        "id": "generator_output",
        "narration_triggers": ["జనరేటర్లు విద్యుత్‌ను ఉత్పత్తి చేస్తాయి", "జనరేటర్"],
        "required_visual_tokens": ["generator", "stator", "copper", "coil", "shaft", "induction", "bus"],
        "reject_if_only": ["generic power station exterior"],
    },
    {
        "id": "step_up_transformer",
        "narration_triggers": ["వోల్టేజ్‌ను చాలా ఎక్కువగా పెంచుతాయి", "ట్రాన్స్‌ఫార్మర్లు", "వోల్టేజీని పెంచుతారు"],
        "required_visual_tokens": ["step-up", "step_up", "transformer", "winding", "bushing", "400 kv", "core"],
        "reject_if_only": ["random electricity particles", "power station exterior"],
    },
    {
        "id": "hv_transmission",
        "narration_triggers": ["తక్కువ కరెంట్‌తో పంపవచ్చు", "శక్తి నష్టం తగ్గుతుంది", "ట్రాన్స్‌మిషన్"],
        "required_visual_tokens": ["transmission", "pylon", "tower", "conductor", "400 kv", "i²r", "insulator"],
        "reject_if_only": ["server room", "home switch"],
    },
    {
        "id": "national_grid",
        "narration_triggers": ["దేశవ్యాప్తంగా అనుసంధానమైన గ్రిడ్", "గ్రిడ్"],
        "required_visual_tokens": ["india", "grid", "map", "regional", "interconnect", "hub"],
        "reject_if_only": ["single pylon"],
    },
    {
        "id": "receiving_substation",
        "narration_triggers": ["సబ్‌స్టేషన్లలో వోల్టేజ్‌ను దశలవారీగా తగ్గిస్తారు", "సబ్‌స్టేషన్"],
        "required_visual_tokens": ["substation", "switchyard", "gantry", "breaker", "step-down", "busbar"],
        "reject_if_only": ["home bulb"],
    },
    {
        "id": "distribution_feeder",
        "narration_triggers": ["మీడియం వోల్టేజ్ పంపిణీ లైన్ల", "పట్టణాలు, గ్రామాలకు"],
        "required_visual_tokens": ["feeder", "11 kv", "pole", "distribution line", "town"],
        "reject_if_only": ["400 kv tower"],
    },
    {
        "id": "local_transformer",
        "narration_triggers": ["డిస్ట్రిబ్యూషన్ ట్రాన్స్‌ఫార్మర్", "వీధిలో కనిపించే"],
        "required_visual_tokens": ["pole", "distribution transformer", "11 kv", "230 v", "h-frame", "street"],
        "reject_if_only": ["power station"],
    },
    {
        "id": "household_230v",
        "narration_triggers": ["230 వోల్ట్లు", "సింగిల్-ఫేజ్"],
        "required_visual_tokens": ["230", "single-phase", "phase", "neutral", "earth", "50 hz"],
        "reject_if_only": ["pylon"],
    },
    {
        "id": "meter_wiring",
        "narration_triggers": ["సర్వీస్ లైన్, మీటర్", "ఎలక్ట్రికల్ వైరింగ్"],
        "required_visual_tokens": ["service", "meter", "kwh", "mcb", "wiring", "conduit"],
        "reject_if_only": ["substation"],
    },
    {
        "id": "electrical_safety",
        "narration_triggers": ["ఎప్పుడూ తాకకండి", "నిపుణులకే వదిలేయండి"],
        "required_visual_tokens": ["safety", "danger", "barrier", "fence", "warning", "high voltage"],
        "reject_if_only": ["living room"],
    },
    {
        "id": "brand_ending",
        "narration_triggers": ["ప్రీమియం ఎక్స్‌ప్లెయిన్స్"],
        "required_visual_tokens": ["brand", "logo", "premium explains", "endcard"],
        "reject_if_only": [],
    },
]


def fmt_srt_time(sec: float) -> str:
    ms = int(round(max(0.0, sec) * 1000))
    h, rem = divmod(ms, 3600000)
    m, rem = divmod(rem, 60000)
    s, ms = divmod(rem, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def evaluate_semantic_alignment(text: str, visual_blob: str) -> dict[str, Any]:
    """Check whether narration concepts match the planned visual subject/action."""
    v_low = visual_blob.lower()
    matched_rules: list[dict[str, Any]] = []
    missing_concepts: list[str] = []
    rejected_hits: list[str] = []

    for rule in SEMANTIC_CONCEPT_RULES:
        triggered = any(tok in text for tok in rule["narration_triggers"])
        if not triggered:
            continue
        hits = [vt for vt in rule["required_visual_tokens"] if vt in v_low]
        bad = [rj for rj in rule["reject_if_only"] if rj in v_low and not hits]
        matched_rules.append({
            "rule_id": rule["id"],
            "matched_visual_tokens": hits,
            "passed": bool(hits) and not bad,
        })
        if not hits:
            missing_concepts.append(f"{rule['id']} (expected one of: {', '.join(rule['required_visual_tokens'][:4])})")
        if bad:
            rejected_hits.extend(bad)

    if not matched_rules:
        # Generic fallback check: visual must still have non-empty subject & action
        has_detail = len(v_low.strip()) >= 20
        return {
            "status": "needs_review" if not has_detail else "matched_general",
            "score": 0.65 if has_detail else 0.25,
            "matched_rules": [],
            "missing_concepts": ["No domain rule matched; verify visual manually"] if not has_detail else [],
            "rejected_hits": [],
        }

    passed_count = sum(1 for m in matched_rules if m["passed"])
    score = round(passed_count / len(matched_rules), 3)
    status = "matched" if (passed_count == len(matched_rules) and not rejected_hits) else "mismatch"
    return {
        "status": status,
        "score": score,
        "matched_rules": matched_rules,
        "missing_concepts": missing_concepts,
        "rejected_hits": rejected_hits,
    }


def map_narration_to_scenes(
    episode_dir: Path,
    storyboard_path: Path,
    write_captions: bool = True,
    out_map_path: Path | None = None,
) -> dict[str, Any]:
    """Produce runtime timeline JSON, synced Telugu captions, and semantic mapping audit."""
    episode_dir = Path(episode_dir).resolve()
    sb_file = storyboard_path if storyboard_path.is_absolute() else (episode_dir / storyboard_path)
    sb = json.loads(sb_file.read_text(encoding="utf-8"))

    fps = int(sb["fps"])
    all_cues: list[dict[str, Any]] = []
    mapping_rows: list[dict[str, Any]] = []
    runtime_scenes: list[dict[str, Any]] = []

    for sc in sb["scenes"]:
        sid = sc["scene_id"]
        scene_blob = " ".join([
            sc.get("title", ""),
            sc.get("main_subject", ""),
            sc.get("subject_action", ""),
            sc.get("visual_description", ""),
            sc.get("environment", ""),
            sc.get("three_group_key", ""),
        ])
        sem = evaluate_semantic_alignment(sc["narration_text"], scene_blob)

        beat_maps = []
        for b in sc.get("beats", []):
            b_blob = " ".join([
                b.get("main_subject", ""),
                b.get("subject_action", ""),
                b.get("visual_description", ""),
                scene_blob,
            ])
            b_sem = evaluate_semantic_alignment(b["narration_text"], b_blob)
            beat_maps.append({
                "beat_id": b["beat_id"],
                "narration_text": b["narration_text"],
                "start_frame": b["start_frame"],
                "end_frame": b["end_frame"],
                "start_time": b["start_time"],
                "end_time": b["end_time"],
                "main_subject": b.get("main_subject", ""),
                "subject_action": b.get("subject_action", ""),
                "semantic_status": b_sem["status"],
                "semantic_score": b_sem["score"],
                "missing_concepts": b_sem["missing_concepts"],
            })

        # Update scene validation status based on semantic mapping
        all_beats_ok = all(bm["semantic_status"] in ("matched", "matched_general") for bm in beat_maps)
        sc_status = "semantic_ok" if (sem["status"] in ("matched", "matched_general") and all_beats_ok) else "semantic_mismatch"
        sc["validation_status"] = sc_status

        mapping_rows.append({
            "scene_id": sid,
            "start_frame": sc["start_frame"],
            "end_frame": sc["end_frame"],
            "start_time": sc["start_time"],
            "end_time": sc["end_time"],
            "narration_text": sc["narration_text"],
            "main_subject": sc["main_subject"],
            "subject_action": sc["subject_action"],
            "semantic_status": sc_status,
            "semantic_score": sem["score"],
            "missing_concepts": sem["missing_concepts"],
            "beats": beat_maps,
        })

        for cue in sc.get("subtitle_cues", []):
            all_cues.append(cue)

        runtime_scenes.append({
            "scene_id": sid,
            "title": sc["title"],
            "start_frame": sc["start_frame"],
            "end_frame": sc["end_frame"],
            "start_time": sc["start_time"],
            "end_time": sc["end_time"],
            "three_group_key": sc.get("three_group_key", ""),
            "hud": sc.get("on_screen_text", {}),
            "transition_in": (sc.get("transition") or {}).get("in"),
            "beats": [
                {
                    "beat_id": b["beat_id"],
                    "start_frame": b["start_frame"],
                    "end_frame": b["end_frame"],
                    "start_time": b["start_time"],
                    "end_time": b["end_time"],
                    "camera_preset": b.get("camera_preset", "dolly_in"),
                    "camera_shot": b.get("camera_shot", {}),
                    "lighting_preset": b.get("lighting_preset", "outdoor_daylight"),
                    "state_params": b.get("state_params", {}),
                }
                for b in sc.get("beats", [])
            ],
        })

    # Ensure global monotonic non-overlapping subtitle cues
    for i in range(len(all_cues) - 1):
        if all_cues[i]["end"] > all_cues[i + 1]["start"]:
            mid = round((all_cues[i]["end"] + all_cues[i + 1]["start"]) * 0.5, 3)
            all_cues[i]["end"] = mid
            all_cues[i + 1]["start"] = mid
    if all_cues:
        # Hold the closing brand caption smoothly into trailing silence for readability (>= 2.1s)
        last_cue = all_cues[-1]
        max_end = max(last_cue["end"], min(sb["duration_sec"] - 0.35, last_cue["start"] + 2.25))
        last_cue["end"] = round(max_end, 3)

    # Persist updated validation_status back into STORYBOARD.json
    sb_file.write_text(json.dumps(sb, ensure_ascii=False, indent=2), encoding="utf-8")

    runtime_timeline = {
        "schema_version": "1.0",
        "episode_id": sb["episode_id"],
        "fps": fps,
        "width": sb["width"],
        "height": sb["height"],
        "duration_sec": sb["duration_sec"],
        "total_frames": sb["total_frames"],
        "brand_endcard_start_sec": sb.get("brand_endcard_start_sec", sb["duration_sec"] - 6.7),
        "scenes": runtime_scenes,
    }
    runtime_path = episode_dir / "SOURCE" / "storyboard-timeline.json"
    runtime_path.parent.mkdir(parents=True, exist_ok=True)
    runtime_path.write_text(json.dumps(runtime_timeline, ensure_ascii=False, indent=2), encoding="utf-8")
    (episode_dir / "SOURCE" / "storyboard-timeline.js").write_text(
        "// Auto-generated from STORYBOARD.json (single source of truth, zero-fetch ES module)\n"
        f"export const STORYBOARD_TIMELINE = {json.dumps(runtime_timeline, ensure_ascii=False, indent=2)};\n",
        encoding="utf-8",
    )

    if write_captions and all_cues:
        cues_for_js = [{"start": c["start"], "end": c["end"], "mode": c.get("mode", "sentence"), "words": c["words"]} for c in all_cues]
        (episode_dir / "SOURCE" / "caption-cues.js").write_text(
            "// Auto-generated from STORYBOARD.json (single source of truth, authoritative Telugu script)\n"
            f"export const SUB_CUES = {json.dumps(cues_for_js, ensure_ascii=False, indent=2)};\n",
            encoding="utf-8",
        )
        srt_lines = [
            f"{idx}\n{fmt_srt_time(c['start'])} --> {fmt_srt_time(c['end'])}\n{c['text']}\n"
            for idx, c in enumerate(all_cues, 1)
        ]
        (episode_dir / "SUBTITLES.srt").write_text("\n".join(srt_lines), encoding="utf-8")

    report = {
        "schema_version": "1.0",
        "total_scenes": len(mapping_rows),
        "matched_scenes": sum(1 for r in mapping_rows if r["semantic_status"] == "semantic_ok"),
        "mismatch_scenes": [r["scene_id"] for r in mapping_rows if r["semantic_status"] != "semantic_ok"],
        "subtitle_cue_count": len(all_cues),
        "scenes": mapping_rows,
    }
    dest = out_map_path or (episode_dir / "AUDIO" / "narration_scene_map.json")
    dest.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
    return report


def main() -> None:
    parser = argparse.ArgumentParser(description="Map STORYBOARD.json to runtime timeline and semantic audit.")
    parser.add_argument("episode_dir", help="Episode root directory")
    parser.add_argument("--storyboard", default="STORYBOARD.json", help="Storyboard JSON path")
    parser.add_argument("--no-captions", action="store_true", help="Do not overwrite caption-cues.js / SUBTITLES.srt")
    args = parser.parse_args()

    res = map_narration_to_scenes(
        Path(args.episode_dir),
        Path(args.storyboard),
        write_captions=not args.no_captions,
    )
    print(
        f"Mapped {res['matched_scenes']}/{res['total_scenes']} scenes cleanly "
        f"(mismatches={res['mismatch_scenes']}, captions={res['subtitle_cue_count']})"
    )


if __name__ == "__main__":
    main()
