# Native art experiment 01 — overworld (pending visual approval)
 
Created 2026-12-17 after the user's explicit request to begin the design round. **This is a proof, not the live game.** Based on the research document, existing original source sheet and actual prior world screenshots. No third-party pixels, background illustration, tracing, up/downscaled concept or generated illustration entered these assets.

- Original glyph matrices in design.py define the final pixels directly in RGB555. Four 8×8 base units per 16px decoration grid; the 8×8 unit tiles include two three-color sea and two three-color grass patterns.
- 23 named entries: terrain textures, oak/cypress/palm groups, two ridge designs, 16×16 port and compact port variant, 8 heading frames (westward frames mirrored; no idle or sailing animation yet), 4 shoreline elements. Palette groups <=16 entries; alpha binary. Atlas cell/anchor metadata in atlas.json.
- Existing verified Natural Earth-derived world-1523.json is decoded without modification. 4 screen pixels per geography cell, independent 16px decoration grid. Coherent illustrative biome field (not geographic vegetation/elevation data). Land edges follow current geographical mask. Narrow coastal color band plus occasional rock; proof renderer uses edge colors directly, not the four corner atlas pieces yet.
- 256×224 PNGs for Lisbon, Strait of Gibraltar and Jamaica; nearest-neighbor enlarged PNGs also provided. Preview HTML is static, self-contained and displays all three plus atlas. Camera centers offshore by design; not a pixel-for-pixel same-camera comparison with the earlier screenshot.
- Port anchors are nearest land for these views; compact icon with short leader if full icon would overlap. Test verifies the actual rendered marker bounding boxes do not overlap in three samples (5/6/2 visible ports). It does not guarantee global view separation. No changes to underlying berth or route.
- Pixel palette validation: each named asset <=16 distinct RGBA values, all opaque RGB555 or transparent; native sizes checked; scene colors 49 / 49 / 41. This isn't evidence of artistic approval.
- Reproduce: Python 3 + Pillow, run design.py next to atlas. Needs ../quality-sync/world-1523.json from this repository (local scratch fallback ../quality/world-1523.json). 
- Next phase if user approves: port-town modular tiles and first walkable original harbor layout, then actual engine integration and animation. No runtime game or gameplay changed.

Prior art was rejected. Retain this as a candidate and don't replace runtime assets before the user sees the proof.
