# ENGINE 2.0 QUALITY CONTROL SCORECARD

Every rendered scene must be inspected at **start, middle, and final frames** and scored (`Pass / Reject`):

| Criterion | Reject Trigger | Pass Standard |
| :--- | :--- | :--- |
| **Realism** | Toy-like characters or flat colored boxes | Photogrammetry GLTF props + chamfered hardware + CC0 PBR maps |
| **Lighting & IBL** | Crushed black walls or flat untextured shading | Real `.hdr` environment reflections + 3-point key/fill/rim + practical lights |
| **Materials** | Identical shiny plastic or forced all-gold props | Distinct normal/roughness wood, plaster, marble, metal, glass, clearcoat screen |
| **Camera Language** | Repetitive spinning or jarring linear cuts | Purposeful documentary shot grammar (`over_shoulder`, `product_closeup`, `dolly_in`) |
| **Typography & Telugu** | Tiny labels, collision over UI, or garbled glyphs | Clean editorial hierarchy, zero overlaps, verified `Noto Sans Telugu` rendering |
