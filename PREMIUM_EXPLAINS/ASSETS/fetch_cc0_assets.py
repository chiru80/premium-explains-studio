"""Fetch curated 1K CC0 HDRIs, PBR textures, and GLTF models from Poly Haven."""
from __future__ import annotations

import json
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent
MODELS_DIR = ROOT / "models"
TEX_DIR = ROOT / "textures"
HDRI_DIR = ROOT / "hdri"

HDRIS = ["artist_workshop", "bank_vault", "blue_photo_studio"]
TEXTURES = ["fine_grained_wood", "floor_tiles_06", "clay_plaster", "marble_01", "blue_metal_plate"]
MODELS = [
    "wooden_display_shelves_01",
    "caged_hanging_light",
    "CashRegister_01",
    "russian_food_cans_01",
    "cardboard_box_01",
    "tea_set_01",
    "classic_laptop",
    "security_camera_01",
]


def fetch_json(url: str) -> dict:
    req = urllib.request.Request(url, headers={"User-Agent": "PREMIUM-EXPLAINS-Engine/2.0"})
    with urllib.request.urlopen(req, timeout=20) as resp:
        return json.loads(resp.read().decode("utf-8"))


def download_file(url: str, dest: Path) -> None:
    if dest.exists() and dest.stat().st_size > 0:
        return
    dest.parent.mkdir(parents=True, exist_ok=True)
    req = urllib.request.Request(url, headers={"User-Agent": "PREMIUM-EXPLAINS-Engine/2.0"})
    with urllib.request.urlopen(req, timeout=30) as resp:
        dest.write_bytes(resp.read())


def main() -> None:
    attributions = [
        "# ASSET ATTRIBUTIONS — CC0 PUBLIC DOMAIN ASSETS",
        "",
        "All external HDRIs, PBR texture maps, and 3D GLTF models below are sourced from **Poly Haven** (`https://polyhaven.com/`) under the **CC0 1.0 Universal (Public Domain)** license.",
        "",
    ]

    # 1. HDRIs
    attributions.append("## HDRI Environments (1K .hdr)")
    for hid in HDRIS:
        data = fetch_json(f"https://api.polyhaven.com/files/{hid}")
        url = data["hdri"]["1k"]["hdr"]["url"]
        dest = HDRI_DIR / f"{hid}_1k.hdr"
        download_file(url, dest)
        attributions.append(f"- `{hid}_1k.hdr` — CC0 — https://polyhaven.com/a/{hid}")
        print(f"HDRI OK: {hid}")

    # 2. PBR Textures (Diffuse, Normal GL, Roughness)
    attributions.append("\n## PBR Texture Sets (1K .jpg)")
    for tid in TEXTURES:
        data = fetch_json(f"https://api.polyhaven.com/files/{tid}")
        tdir = TEX_DIR / tid
        for map_key, out_name in [("Diffuse", "diff.jpg"), ("nor_gl", "nor.jpg"), ("Rough", "rough.jpg")]:
            if map_key in data and "1k" in data[map_key] and "jpg" in data[map_key]["1k"]:
                download_file(data[map_key]["1k"]["jpg"]["url"], tdir / out_name)
        attributions.append(f"- `{tid}` (diff/nor/rough) — CC0 — https://polyhaven.com/a/{tid}")
        print(f"Texture OK: {tid}")

    # 3. GLTF Models + includes
    attributions.append("\n## 3D GLTF Models (1K .gltf)")
    for mid in MODELS:
        data = fetch_json(f"https://api.polyhaven.com/files/{mid}")
        gltf_entry = data["gltf"]["1k"]["gltf"]
        mdir = MODELS_DIR / mid
        download_file(gltf_entry["url"], mdir / f"{mid}_1k.gltf")
        for rel_path, info in gltf_entry.get("include", {}).items():
            download_file(info["url"], mdir / rel_path)
        attributions.append(f"- `{mid}` — CC0 — https://polyhaven.com/a/{mid}")
        print(f"Model OK: {mid}")

    (ROOT / "ASSET_ATTRIBUTIONS.md").write_text("\n".join(attributions) + "\n", encoding="utf-8")
    print("All CC0 assets fetched and ASSET_ATTRIBUTIONS.md written.")


if __name__ == "__main__":
    main()
