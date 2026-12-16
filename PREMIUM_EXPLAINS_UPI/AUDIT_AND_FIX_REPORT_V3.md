# PREMIUM EXPLAINS — UPI DOCUMENTARY AUDIT & REBUILD REPORT (V3)

**Final Audited Deliverable:** `RENDER/PREMIUM_EXPLAINS_UPI_V3_FINAL.mp4` (`79,351,013` bytes / `75.7 MB`)  
**Preserved Pre-Audit Build:** `RENDER/BACKUP_ENGINE2_PRE_AUDIT.mp4` & `RENDER/PREMIUM_EXPLAINS_UPI_ENGINE2_FINAL.mp4`  
**8-Second Prototype Build:** `PROTO_V3_8S/` → `RENDER/PROTO_V3_SHOP_8S.mp4` (`4.7 MB`, `8.0s`)  
**Final 14-Scene Contact Sheet (extracted directly from final MP4):** `RENDER/final_v3_contact_sheet.jpg`

---

## 1. List of Factual, Numerical & Visual Errors Corrected

| Area | Audited Defect (Pre-V3) | Fix Implemented (V3) | Source File(s) |
| :--- | :--- | :--- | :--- |
| **Merchant Balance Math** | Beneficiary Bank started at `₹48,200` (ending `₹48,300`). | Corrected to **`₹48,157` starting → `+₹100` → `₹48,257` ending**, matching Payer **`₹12,500` → `-₹100` → `₹12,400`**. | `SOURCE_ENGINE2/main.js`, `SOURCE_ENGINE2/index.html`, `bank-env-v2.js` |
| **UPI PIN Terminology** | Phone UI displayed `BANK-ENCRYPTED 2FA`, HUD showed `2FA AUTHORIZATION`, bank terminal showed `UPI PIN VERIFIED (2FA OK)`. | Replaced all `"2FA"` wording with **`"UPI PIN AUTHORIZATION"`** (and **`UPI PIN AUTHORIZED`** on payer ledger + `PRIVATE · NEVER SHARE PIN`), keeping all PIN digits masked (`••••••`). | `flagship-phone-v2.js`, `SOURCE_ENGINE2/index.html`, `SOURCE_ENGINE2/main.js` |
| **Network Routing & VPA Role** | NPCI switch screen showed `NPCI MAPPER` as a separate equal peer box alongside `PAYER PSP`, `REMITTER BANK`, `BENEFICIARY BANK`. | Updated `NPCI UPI SWITCH` screen & HUD to **`UPI App / PSP` → `NPCI UPI Switch` → `Payer's Bank` → `Beneficiary's Bank`**, placing **`Supporting: VPA Resolution`** inside the Switch node with animated route highlighting (`setRouteStage`). | `datacenter-env-v2.js`, `SOURCE_ENGINE2/index.html`, `SOURCE_ENGINE2/main.js` |
| **Bank Environments** | Both Payer Bank and Beneficiary Bank used identical backdrops, desks, walls, and camera framing. | Differentiated `role: 'payer'` (**steel-vault branch**, slate wall, steel vault door, walnut desk, sapphire `#3B82F6` ledger) vs `role: 'beneficiary'` (**warm commercial marble branch**, veined marble columns & brass arch, mirrored desk/laptop layout, emerald `#22C55E` ledger). | `bank-env-v2.js`, `SOURCE_ENGINE2/main.js` |
| **Clearing & RBI Settlement** | Clearing hall displayed dense bar chart titled `RESERVE BANK OF INDIA / INTERBANK CLEARING` without explaining NPCI's clearing role vs bank RBI accounts. | Rebuilt into clear **2-Stage explanatory visual**: **Stage 1** instant `Customer ₹100 ✓ ⇄ Merchant ₹100 ✓` confirmation vs **Stage 2** `NPCI (Clearing & Settlement Agency) Netting` across participating banks' settlement accounts at RBI (`PAYER BANK A/C at RBI Settlement` ⇄ `MERCHANT BANK A/C at RBI Settlement`). | `rbi-env-v2.js`, `SOURCE_ENGINE2/index.html` |
| **Kirana Shop Props** | Poly Haven `russian_food_cans_01` showed Cyrillic labels (`СОЛЬ`, `МОЛОКО`) on rear shop shelves. | Removed `russian_food_cans_01` and added authentic brass-lidded glazed ceramic Indian kirana spice/grain jars placed cleanly on shelf planks. | `shop-env-v2.js` |
| **Safety Scene Prop** | Used a simple flat pentagon shield mounted on a box. | Replaced with a machined concentric rotary brass/titanium vault lock dial, armored padlock core, corner rivets, and status LEDs alongside readable 3-point Telugu safety rules. | `rbi-env-v2.js`, `SOURCE_ENGINE2/index.html` |
| **Captions & Ending Logo** | Previous captions had boxy dark background bars and long multi-line blocks; ending emblem was a CSS diamond. | Removed box bars, split captions into `73` short `2–3` word lines synced to `AUDIO/narration_full_user.wav` RMS energy (`#FFFFFF` + active `#FF7A18` highlight), and integrated user's transparent circular `logo.png` (`1024×1024`). | `telugu-subtitles.js`, `generate_word_cues.py`, `brand-controller.js`, `SOURCE_ENGINE2/index.html` |

---

## 2. Scene-by-Scene Audit & Timeline Map (`90.0s`, `30 FPS`, `2,700` Frames)

| Scene Time | Documentary Meaning & Narration | Visual & 3D Action | Verification Result |
| :--- | :--- | :--- | :---: |
| `0.0–13.5s` | Hook & Kirana QR scan (`QR కోడ్ స్కాన్ చేసి Pay నొక్కగానే…`) | Warm walnut counter, ceramic spice jars, cardboard boxes, soundbox, brass QR standee (`SRI LAKSHMI KIRANA`), smartphone scanning viewfinder. | PASS (`scene_01.png`) |
| `13.5–21.2s` | Merchant VPA decoding (`చెల్లింపు ఎవరికి పంపాలో UPI యాప్ గుర్తిస్తుంది`) | Close-up on smartphone showing `Sri Lakshmi Kirana`, `srilakshmi@upi · Verified`, `₹100`, `PAY ₹100` alongside physical QR stand. | PASS (`scene_02.png`) |
| `21.2–29.4s` | Private PIN entry (`₹100 ఎంటర్ చేసి UPI PIN ద్వారా ఆథరైజ్ చేస్తారు`) | Macro smartphone `ENTER UPI PIN`, 6 masked dots animating sequentially, `UPI PIN AUTHORIZATION` (`PRIVATE · NEVER SHARE PIN`). | PASS (`scene_03.png`) |
| `29.4–34.3s` | Encrypted request leaves PSP (`PSP ద్వారా NPCI స్విచ్‌కు చేరుతుంది`) | Data center optical trench tracking shot toward central `NPCI UPI SWITCH` tower highlighting `UPI APP / PSP` ➔ `NPCI UPI SWITCH`. | PASS (`scene_04.png`) |
| `34.3–39.5s` | NPCI digital highway (`దేశవ్యాప్తంగా బ్యాంకులను కలిపే డిజిటల్ హైవే`) | Dolly-in on `NPCI UPI SWITCH` panel highlighting VPA Resolution support and route handoff toward `PAYER'S BANK`. | PASS (`scene_05.png`) |
| `39.5–45.2s` | Payer bank authentication (`మీ బ్యాంక్ మాత్రమే UPI PIN సరిచూస్తుంది`) | Cool steel-vault `PAYER'S BANK` core ledger displaying `UPI PIN AUTHORIZED` and starting balance `₹12,500`. | PASS (`scene_06.png`) |
| `45.2–50.5s` | Payer account debit (`మీ ఖాతా నుండి ₹100 డెబిట్ చేస్తుంది`) | Animated balance deduction `₹12,500 → ₹12,400 (-₹100)` alongside turning vault wheel & pill HUD. | PASS (`scene_07.png`) |
| `50.5–56.0s` | Outbound route to merchant bank (`NPCI స్విచ్ ద్వారా షాపు బ్యాంక్ వైపు చేరుతుంది`) | Outbound fiber tracking shot past NPCI bay toward green Beneficiary Bank gateway rack (`z = -10.2`). | PASS (`scene_08.png`) |
| `56.0–61.3s` | Merchant credit (`షాపు యజమాని ఖాతాలో ₹100 జమ చేస్తుంది`) | Warm veined-marble `BENEFICIARY'S BANK` branch desk crediting `₹48,157 → ₹48,257 (+₹100)`. | PASS (`scene_09.png`) |
| `61.3–66.8s` | Instant confirmation (`ఫోన్‌లో సక్సెస్… షాపులో కన్ఫర్మేషన్ వినిపిస్తుంది`) | Back at kirana counter: glowing green merchant soundbox + phone displaying `₹100 PAYMENT SUCCESSFUL`. | PASS (`scene_10.png`) |
| `66.8–75.8s` | Clearing vs settlement (`కన్ఫర్మేషన్ తక్షణం · బ్యాంకుల నెట్ సెటిల్‌మెంట్ RBI ఖాతాల్లో`) | Marble rotunda display contrasting **Stage 1** instant user confirmation with **Stage 2** NPCI net clearing across banks' RBI settlement accounts. | PASS (`scene_11.png`) |
| `75.8–82.4s` | Safety precautions (`UPI PIN కేవలం డబ్బు పంపడానికే… ఎవ్వరికీ చెప్పకండి`) | Armored titanium & brass rotary vault lock hardware + 3-rule readable Telugu safety panel (`#ed-13`). | PASS (`scene_12.png`) |
| `82.4–85.4s` | Closing shop pull-back (`ఒక చిన్న ₹100 స్కాన్ వెనుక…`) | Smooth dolly-out framing completed payment beside merchant QR standee in kirana shop. | PASS (`scene_13.png`) |
| `85.4–90.0s` | Brand reveal (`ఇంత అద్భుతమైన వ్యవస్థ పనిచేస్తోంది.`) | Circular transparent `logo.png` + `PREMIUM EXPLAINS` + golden hairline + `UNDERSTAND BEYOND HEADLINES.` above final short caption. | PASS (`scene_14.png`) |

---

## 3. Technical Verification (Post-Final-Edit)

- **`hyperframes check . --json` (`34b57168-e065-4fc1-ac3c-a0755e877183.json`):** `exit 0` (`lint`: `ok`, `layout`: `ok` 0 issues, `contrast`: `12/12` passed, `craft`: `ok` 0 warnings, `audio`: `ok` 0 issues; 2 non-blocking upstream Three.js deprecation console warnings `RGBELoader`/`PCFSoftShadowMap`).
- **`ffprobe` on `PREMIUM_EXPLAINS_UPI_V3_FINAL.mp4`:**
  - Video: `h264` High (`1080 × 1920`, `30/1 FPS`, `2,700` frames, `90.000000s`, `6,854,151 bps`).
  - Audio: `aac` LC (`48000 Hz`, stereo, `4,220` frames, `90.000000s`, `192,166 bps`).
  - File size: `79,351,013` bytes (`75.7 MB`, bitrate `7,053,423 bps`).
- **`ffmpeg loudnorm`:** Integrated `-13.7 LUFS`, True Peak `-1.7 dBTP`, LRA `1.5 LU`.

---

## 4. Remaining Limitations & Future Asset Upgrades

1. **Human Hand / Merchant Character Models:** Following Engine 2.0's strict quality rule (`No low-poly toy-like characters`), articulated customer/merchant characters were intentionally omitted in favor of grounded counter, smartphone, soundbox, and over-counter product compositions. Adding realistic rigged/photoreal GLB hand or merchant models later would require acquiring properly licensed humanoid assets beyond bundled free CC0 props.
2. **Voiceover Tempo Adjustment:** User's full recorded Telugu narration (`95.56s`) was time-compressed gently to `1.08x` (`89.98s` padded) to fit the strict `90.0s` short-form constraint while preserving natural cadence and `48 kHz` pitch quality.
3. **Procedural Bank Hardware Props:** The core bank monitors, NPCI switch display, and kirana spice jars combine procedural Three.js geometry + high-DPI dynamic Canvas textures alongside Poly Haven CC0 photogrammetry (`wooden_display_shelves_01`, `CashRegister_01`, `tea_set_01`, `cardboard_box_01`, `caged_hanging_light`, `classic_laptop`, `security_camera_01`). Specialized photorealistic ATM/HSM hardware GLBs could be dropped directly into `ASSETS/models/` for future topics without modifying the engine pipeline.
