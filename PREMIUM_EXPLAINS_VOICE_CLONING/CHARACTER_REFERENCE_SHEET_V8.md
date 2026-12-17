# Permanent 3D Character Design & Continuity Sheet — V8

## 1. Protagonist: Arjun (3D Stylized Animated Character)
- **Module**: `SOURCE/characters/stylized-characters-v8.js` -> `createStylizedCharacterV8(THREE, mats, 'arjun')`
- **Proportions**: Stylized animated film proportions (head-to-body ~1:5.5, sculpted jaw/cheekbones via multi-segment `LatheGeometry` + `SphereGeometry` blend, defined neck, broad shoulders, articulated upper/lower arms, sculpted hands holding phone).
- **Face & Expression Rig**:
  - Warm medium-brown skin (`#b87c56`, `MeshPhysicalMaterial` with `roughness: 0.52`, `sheen: 0.35`, `sheenColor: 0xffc8a8`)
  - Sculpted nose bridge, upper/lower lips (animated mouth open/smile morph), expressive eyebrows (`browL`, `browR` with rotation/Y-offset for `neutral`, `worried`, `panic`, `relieved`), blinking eyelids, dark iris + specular eye highlight!
  - Thin champagne-gold rectangular glasses (`0.004` tube frame + nose bridge + temple arms).
- **Hair**: Sculpted neat dark charcoal hair cap (`#1e222a`) with subtle side-part volume & silver temple streaks.
- **Clothing**: Navy-blue collared button-down cotton shirt (`#1b3556`, `roughness: 0.82`) with sculpted collar lapels, center placket + buttons, rolled-up mid-forearm sleeves, dark charcoal trousers (`#1c2028`), leather-strap wristwatch on left wrist.
- **Consistent Props**: `FlagshipPhoneV2` (matte titanium + brass side button + clearcoat OLED) + Saved Contact `AMMA`.

## 2. Genuine Family Member: Amma (3D Stylized Animated Character)
- **Module**: `SOURCE/characters/stylized-characters-v8.js` -> `createStylizedCharacterV8(THREE, mats, 'amma')`
- **Appearance**: 62-year-old Indian mother, warm medium-brown skin, kind expressive eyes, grey-streaked dark hair tied in a neat traditional bun (`kondai`), small maroon bindi, subtle gold ear studs.
- **Clothing**: Warm cream & champagne-gold silk saree (`#e8dcc4` base with `#d6b779` zari border pallu draped over left shoulder) + maroon blouse.
- **Environment**: Warm sunlit/evening Indian home corner with wooden bookshelf & brass diya/lamp (`x = -18` stage, shown in Scene 09 callback resolution).

## 3. Turnaround Reference Views
Rendered via `SOURCE/turnaround.html` -> `RENDER/CHARACTER_TURNAROUND_V8.png` (Front, 3/4, Side, Full-Body, Worried & Relieved expressions).
