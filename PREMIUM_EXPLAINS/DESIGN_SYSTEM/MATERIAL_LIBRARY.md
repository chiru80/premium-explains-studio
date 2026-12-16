# MATERIAL LIBRARY — PREMIUM EXPLAINS ENGINE

All materials use physically based `MeshStandardMaterial` or `MeshPhysicalMaterial` with procedural normal/diffuse/roughness detail where appropriate—never flat untextured primitives.

| Material ID | Physical Reference | Key Properties | Typical Usage |
| :--- | :--- | :--- | :--- |
| `anodized_metal` | Brushed aluminum / titanium | `metalness: 0.85, roughness: 0.26` | Smartphone chassis, server rack frames, lens rings. |
| `brushed_brass` | Architectural champagne gold | `color: #D6B779, metalness: 0.86, roughness: 0.24` | QR standee trim, institutional plaques, brand accents. |
| `architectural_glass` | Tempered clear/tinted glass | `transmission: 0.55, roughness: 0.08, ior: 1.5, transparent: true` | Shop counter glass case, bank teller partition, server doors. |
| `oled_screen` | Self-lit phone/monitor glass | High-DPI `CanvasTexture` + glossy clearcoat overlay | Smartphone screens, teller terminals, soundbox displays. |
| `hardwood_teak` | Indian teak counter wood | Procedural wood-grain `CanvasTexture`, `roughness: 0.45` | Kirana counter, shop shelves, furniture. |
| `polished_marble` | Bank/institutional marble tile | Procedural veined tile `CanvasTexture`, `metalness: 0.08, roughness: 0.22` | Bank branch floors, RBI settlement hall, podiums. |
| `matte_concrete` | Plaster / architectural stone | Procedural micro-speckle `CanvasTexture`, `roughness: 0.82` | Shop walls, building columns, street pavements. |
| `painted_plaster` | Warm cream/sage shop wall | Procedural subtle plaster `CanvasTexture`, `roughness: 0.78` | Authentic Indian interior walls (avoids black void!). |
| `woven_fabric` | Cotton / kurta / shirt weave | Procedural fine crosshatch `CanvasTexture`, `roughness: 0.88` | Merchant & customer clothing, signage awning. |
| `warm_skin` | Natural human skin tone | `color: #C98B63 / #B87952, roughness: 0.62, metalness: 0.02` | Hands holding smartphone, customer & shopkeeper figures. |
| `matte_polymer` | Consumer electronics / casing | `roughness: 0.48, metalness: 0.12` | Merchant soundbox, POS hardware, server bezels. |
