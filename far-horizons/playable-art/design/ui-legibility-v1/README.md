# UI legibility — original native proof, pending approval

Base: a22b3085625114c5f8023b49392f2dd9fb814d0c, playable HTML blob f38942680feda6bde10fc48c15e4ddc4fd203312. Reopened AGENTS, ASSET_REGISTRY, SNES_VISUAL_RESEARCH, SNES_ART_UI_CONTRACT, WORLD_TOWN_ART_CONTRACT, WORLD_NAVIGATION_GAMEPLAY_CONTRACT before changes. User feedback: blue menu hard to read compared with SNES parchment dialogue and highlighted choices. Reference used only to identify visual hierarchy and typography, no reference artwork incorporated.

## Candidate
- `index.html` is the actual game with the candidate renderer, isolated in this design directory. `renderer.js` and `install.py` reproduce it from the exact base HTML. No live runtime update here.
- Original 8×8 glyph atlas (96 slots; 6px ink, 8px advance), no antialias or shadow in UI; RGB555-expanded dark umber, warm paper, light selection, transparent slot. 24×24 9-slice atlas with discrete frame corners; same tile patterns rendered in game. `atlas.cjs` exports exact tile data; `atlas.json` lists glyphs and palette.
- Harbour commands and ship condition separated. Existing actions maintained, hire-sailor label displayed as Hire crew. Selected row highlighted. Standard menu rows 16px apart; overflow lists scroll based on selected index. Dialogue content reflows into two-line pages without losing original callback; existing own portrait is nearest-neighbor enlarged, not new portrait art. Existing environment and map assets remain unchanged. Current map HUD font and room interaction hints are intentionally not changed.
- Proofs `harbour-mobile.png`, `dialogue-mobile.png`, `market-comparison.png`, `chart-comparison.png` are actual native engine renders, nearest-neighbor enlarged for review. Both versions use same state and location.

## Checks
- New atlas pixels independently checked against exact RGB555-expanded three visible colors + transparency; 8px aligned. Existing full-scene SNES hardware compliance not claimed; legacy art/portrait/HUD outside this proof. Existing full-scene validator is not a suitable PASS claim for this UI-only change.
- Existing test-nautical: PASS docking, actual keyboard and pointer motion, NPC/dialogue, six room services, trade and voyage. test-world: PASS 109 routes and five complete voyages (before last palette-only polish).
- Original dialogue portrait 40×48 is enlarged to the planned 64×80 area; no independent new native portrait or global UI redesign. Flat paper interior intentionally prioritizes readability. No approval inferred and no modification to the live playable-art/index.html.
