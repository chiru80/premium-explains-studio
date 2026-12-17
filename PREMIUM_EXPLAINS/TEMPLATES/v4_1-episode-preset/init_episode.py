"""Initialize a new PREMIUM EXPLAINS V4.1 episode workspace cleanly from the reusable preset."""
from __future__ import annotations

import argparse
import json
import shutil
import wave
from pathlib import Path

PRESET_DIR = Path(__file__).resolve().parent
ENGINE_ROOT = PRESET_DIR.parents[1]
REPO_ROOT = ENGINE_ROOT.parent


def init_episode(target_dir: Path, title: str, duration: float, force: bool = False):
    audio_dir = target_dir / "AUDIO"
    src_dir = target_dir / "SOURCE"
    assets_dir = src_dir / "assets"
    pe_dir = assets_dir / "pe"
    render_dir = target_dir / "RENDER"

    for d in (audio_dir, src_dir, src_dir / "scenes", src_dir / "screens", assets_dir / "audio", assets_dir / "brand", assets_dir / "fonts", assets_dir / "vendor", render_dir):
        d.mkdir(parents=True, exist_ok=True)

    # Sync canonical DESIGN_SYSTEM, ENGINE, and selective starter ASSETS cleanly inside HyperFrames root
    for sub in ("DESIGN_SYSTEM", "ENGINE"):
        shutil.copytree(ENGINE_ROOT / sub, pe_dir / sub, dirs_exist_ok=True)
    for asset_sub in ("brand", "hdri", "textures", "vendor", "models/classic_laptop"):
        src_sub = ENGINE_ROOT / "ASSETS" / asset_sub
        if src_sub.exists():
            shutil.copytree(src_sub, pe_dir / "ASSETS" / asset_sub, dirs_exist_ok=True)

    # Copy brand logo, GSAP vendor & Telugu font if available in workspace
    logo_src = ENGINE_ROOT / "ASSETS" / "brand" / "logo.png"
    if logo_src.exists():
        shutil.copy2(logo_src, assets_dir / "brand" / "logo.png")
    for candidate_root in (REPO_ROOT / "PREMIUM_EXPLAINS_AI_AGENTS_V4_VAL" / "SOURCE" / "assets", REPO_ROOT / "PREMIUM_EXPLAINS_ELECTRICITY" / "SOURCE" / "assets"):
        font_f = candidate_root / "fonts" / "noto-sans-telugu.woff2"
        gsap_f = candidate_root / "vendor" / "gsap.min.js"
        if font_f.exists() and not (assets_dir / "fonts" / "noto-sans-telugu.woff2").exists():
            shutil.copy2(font_f, assets_dir / "fonts" / "noto-sans-telugu.woff2")
        if gsap_f.exists() and not (assets_dir / "vendor" / "gsap.min.js").exists():
            shutil.copy2(gsap_f, assets_dir / "vendor" / "gsap.min.js")

    for font in (ENGINE_ROOT / "ASSETS" / "fonts").glob("*.woff2"):
        shutil.copy2(font, assets_dir / "fonts" / font.name)

    # Silent placeholders so a fresh episode passes `hyperframes check`; replace with real audio.
    for name in ("narration.wav", "sound-design.wav"):
        target = assets_dir / "audio" / name
        if not target.exists():
            with wave.open(str(target), "wb") as w:
                w.setnchannels(1)
                w.setsampwidth(2)
                w.setframerate(48000)
                w.writeframes(bytes(2 * int(48000 * duration)))

    html_src = (PRESET_DIR / "starter" / "index.html").read_text(encoding="utf-8").replace("__DURATION__", f"{duration:.1f}")
    out_html = src_dir / "index.html"
    if force or not out_html.exists():
        out_html.write_text(html_src, encoding="utf-8")

    out_main = src_dir / "main.js"
    if force or not out_main.exists():
        shutil.copy2(PRESET_DIR / "starter" / "main.js", out_main)

    # Default empty stub timings + cues so `hyperframes check` boots cleanly immediately after init
    out_timings = src_dir / "scene-timings.js"
    if force or not out_timings.exists():
        stub = {
            "title": title,
            "duration_sec": duration,
            "fps": 30,
            "total_frames": int(round(duration * 30)),
            "scenes": {
                "01": {
                    "scene_id": "01",
                    "title": title,
                    "start_time": 0.0,
                    "end_time": duration,
                    "narration_text": title,
                    "islands": [],
                }
            },
            "islands": [],
        }
        out_timings.write_text("export const SCENE_TIMINGS = " + json.dumps(stub, indent=2, ensure_ascii=False) + ";\n", encoding="utf-8")

    out_cues = src_dir / "caption-cues.js"
    if force or not out_cues.exists():
        out_cues.write_text(
            f'export const SUB_CUES = [\n  {{ start: 0.4, end: 2.8, mode: "sentence", text: {json.dumps(title, ensure_ascii=False)}, words: [[0.4, 2.8, {json.dumps(title, ensure_ascii=False)}]] }},\n];\n',
            encoding="utf-8",
        )

    print(f"Initialized PREMIUM EXPLAINS V4.1 episode at: {target_dir}")
    print("Next step: replace SOURCE/assets/audio/narration.wav, add + TELUGU_SCRIPT.md, run ENGINE/sync/audio_analyzer.py, then `npx hyperframes check . --json` inside SOURCE/.")


if __name__ == "__main__":
    p = argparse.ArgumentParser(description="Initialize a PREMIUM EXPLAINS V4.1 episode from the standard preset.")
    p.add_argument("target_dir", help="Episode folder path (e.g. PREMIUM_EXPLAINS_NEW_TOPIC)")
    p.add_argument("--title", default="PREMIUM EXPLAINS Episode", help="Episode title")
    p.add_argument("--duration", type=float, default=90.0, help="Initial composition duration in seconds")
    p.add_argument("--force", action="store_true", help="Overwrite starter files if they already exist")
    args = p.parse_args()
    init_episode(Path(args.target_dir).resolve(), args.title, args.duration, force=args.force)
