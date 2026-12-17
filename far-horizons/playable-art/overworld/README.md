# Far Horizons — Regional overworld renderer, first playable iteration

Base: Git commit 621962bcf5ed6160becf3336a3b061632315daa0; prior playable HTML blob fa324c2c5fbddacaa4bb42de0b618c1d8c838e16. See [visual audit](../design/OVERWORLD_VISUAL_AUDIT.md). Scope is the regional sailing viewport only; existing local harbour screen, towns, ship direction frames, NPCs, services, game start, world chart, navigation data & clock remain unchanged.

## Art provenance and implementation

Original project source `references/sprite-sheets/Far Horizons SNES Sprite Reference Sheet.png` (Git blob 8b9e7fdde97263c76ffde2517e71ff7c8554f1b2) supplies the terrain crops. In the mock, one approximate 16px foreground unit measures 64 image pixels; uniformly sample at 4:1 with nearest-neighbor, keeping aspect ratio. Existing embedded `ART.coast` supplies native cliff and underlying sea RGB, `ART.port` supplies original 19×19 port. No pixels from the commercial benchmark. See [atlas metadata](overworld-atlas.json) for all crop coordinates, transformations, source and frames. Mountain background green is made transparent without recoloring the remaining pixels; the cliff strip is rotated for directions and its final column extended 1 px. The existing ship 22×24 frames remain untouched. The original incorrectly cropped mountain asset is no longer used in the regional view.

`renderer.js` uses a 4× render projection: 4 logical pixels per geographic cell become 16 native screen pixels. The camera is pixel-snapped and renders only visible cells, no enlarged global bitmap. Underlying collision, speed, route search, coordinates and time are unchanged. Native 32px water tile selected for low contrast/opposite edge continuity, stable in world space. Original coast artwork serves cardinal edges and inner corners. Terrain groups use deterministic heuristic variation including an Iberian interior ridge/forest pattern; not a real historical biome/elevation source. Markers placed at nearest land to unchanged navigable berths, with preserved original 19px sprite. Four small islands (Madeira, Ponta Delgada, Ribeira Grande, Naha) are missing from the coarse existing geography mask; their markers remain at their valid water roadsteads pending separate geographic refinement. The coast remains angular due to half-degree collision resolution. Water is static except camera/wake and existing ship motion; terrain transitions and regional marker architecture remain limited by current assets. No claim of finished world art or user visual approval.

## Rebuild (Python + Pillow)

From this directory, use exact prior HTML blob (retrieve the pinned revision), canonical sheet above and output file:
```
python build.py /path/to/previous-index.html "../../references/sprite-sheets/Far Horizons SNES Sprite Reference Sheet.png" ../index.html
```
The build embeds atlas bytes and original JS; no network load for runtime art. Atlas output and frame metadata are generated beside script.

## Validation
- Actual native game renderer inspected on Lisbon/Porto, Gibraltar, Goa and open Atlantic, plus enlarged 3× views and same-berth comparison. See [comparison](evidence/comparison.png) and native evidence; captures from real game, not mockups.
- `node tests/test-overworld.cjs index.html` (from playable-art) verifies 4× projection, all port anchors, eight keyboard headings, touch, wrapping, collision, berth entry. Four acknowledged water roadsteads.
- Existing test-world: 109 route plans, five completed voyages incl. Lisbon→Porto and no Panama canal: PASS.
- Existing test-nautical: actual keyboard/pointer, NPCs, all six services, trade, Porto journey: PASS.
- Live pinned browser validation to be recorded in WORKLOG after publication.

Next: refine collision geography and true small islands, additional distinct original shoreline and region-specific settlement art, biome data and water animation. Historical year remains 1523 and coverage provisional, not all 1600s countries/ports.
