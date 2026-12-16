# TYPOGRAPHY GUIDE — PREMIUM EXPLAINS

## 1. Font Stack
- **Telugu Primary:** `DocTelugu` (`Noto Sans Telugu`, local `noto-sans-telugu.woff2`, weights `400–800`).
- **Display / English Metadata:** `Montserrat` / `Segoe UI` / system clean sans-serif.

## 2. Hierarchy & Sizing (`1080 × 1920` Vertical)
- **Hero Hook Title (`48–54 px` Bold):** Centered or upper-third editorial lockup with minimal accent underline—no heavy boxy containers.
- **Section Callout (`36–40 px` Bold) + Eyebrow (`22 px` SemiBold tracked):** Varied placement (top-left editorial rule, bottom-mid banner, or side callout) instead of repeating identical boxes in every scene.
- **Telugu Subtitles (`38–40 px` SemiBold, line-height `1.42`):** Positioned cleanly at `top: 1380px` with high-contrast dark translucent pill (`rgba(16, 18, 22, 0.84)`) and key concepts highlighted in `#D6B779`.
- **Watermark (`20 px` SemiBold, `0.22em` tracking):** Bottom-right safe margin (`right: 56px, bottom: 220px`), `rgba(214, 183, 121, 0.85)`.

## 3. Strict Prohibitions
1. **No tiny Telugu labels (< 26 px)** anywhere on `1080 × 1920`.
2. **No repetitive boxes around every sentence.** Vary editorial typography (clean floating typographic rule vs. subtle frosted pill only over busy textures).
3. **No garbled 3D-baked Telugu text:** Render important Telugu titles via crisp DOM/SVG layers; keep 3D canvas textures limited to clean English/numeric UI (`₹100`, `UPI PAY`, `PAID`) or crisp vector symbols.
4. **Always verify Telugu vowel signs & ottulu** (`గుణింతాలు`, `ఒత్తులు`) in rendered PNG snapshots before final export.
