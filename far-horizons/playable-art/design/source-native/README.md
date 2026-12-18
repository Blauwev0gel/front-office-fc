# Source-native / original designs, 2026-12-17

Candidate only; no runtime change. The request explicitly returns to the existing own designs, not another art direction. The primary poster and exact V3 archives (sea, town, ship, captain, NPC) were visually inspected and their SHA256 values verified against references/MANIFEST.json. The existing Lisbon and city native renders were inspected as the rejected comparator. AGENTS, ASSET_REGISTRY, VISUAL_RESEARCH and the SNES contract were reopened.

## Implementation and result
- Preserve the original V3 screen composition at 256×224. Map existing pixels to shared, deliberately chosen RGB555 material banks (ocean only 5 colors; grass, shoreline, stone, roofs, architecture). No interpolation, new scenery, procedural noise or benchmark artwork.
- Actual 8×8 tile sheets, indexed pixels, per-tile bank IDs and 16×16 metatile references in tilemaps.json. Town roof-dominant cells routed on BG2, other cells BG1; reconstructed from sheets and planes pixel-identical to the candidate proof.
- Original frame cells: ship 22×24 → 16×24 composite, captain and NPC 16×22 → 16×16. Same uniform scale per class, source order, hard alpha, fixed bottom-center anchor. Source direction/walk semantics still need verification. OBJ banks are shared across all frames within each category.
- New neutral parchment UI proof with three nonoverlapping panels at specified positions, fixed 8×8 glyphs, 16px lines, 8px padding and margin, 9-slice border, BG3 4-index palette shared with BG0. Sample data only.
- World and town original color counts 20,899 and 39,466; candidate 50 and 53 across multiple banks. Each 8×8 tile uses at most 15 visible entries, sprites one bank. Contract validator PASS and exact reconstruction assertions PASS. Review at native and integer zoom in preview.html.
- All 896 cells in each source screenshot are distinct in this conversion: this is a proof, not a memory-efficient reusable seamless atlas. Original background already contains baked features/people; BG2 cell routing is not a true object mask. Native hand refinement, tile deduplication, shoreline transition family, semantic objects, directional animation/foot anchor verification, portrait/dialogue, night palettes and runtime integration still required. No claim that this meets original-console VRAM/OAM limits, or that technical PASS means artistically approved.

Reproduce (numpy, Pillow): from this folder run `python convert.py ../../../references/archived-v3`, then `python ../snes-contract/validator.py manifest.json`. The original archive remains unchanged.
