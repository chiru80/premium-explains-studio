# RENDER GUIDE — ENGINE 2.0

1. **8-Second Prototype Gate:** Render a single representative scene first (`data-duration="8"`), extract start/middle/end frames, compare against previous baseline, and verify Section 13 quality gates before full rendering.
2. **Full Composition Render:**
   ```powershell
   hyperframes check --json
   hyperframes render . -o ../RENDER/<OUTPUT>.mp4 -f 30 -q delivery
   ```
3. **Final Verification:** Verify `1080 × 1920`, `30/1 FPS`, `h264`, `aac 48 kHz`, loudness `~ -14 LUFS`, and contact-sheet inspection.
