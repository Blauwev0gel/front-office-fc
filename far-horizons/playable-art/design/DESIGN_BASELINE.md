# Far Horizons — Visual Design Baseline
Date: 2026-12-16
Source build: b7f86326efd1920c1f93d18bdfe3393b3e589b9a (Animation V3).
## Approved direction
256 × 224 native framebuffer; nearest-neighbour scale; scene-first interface; original SNES-inspired pixel artwork; 8 × 8 terrain tiles and consistently anchored character/ship frames. Keep the agreed visual identity and do not silently revert to primitive drawing, web dashboards or placeholder sprites.
## Archived visual material
[Visual baseline gallery](visual-baseline.html) contains exact embedded PNG data for the mockup-derived sea, town, shop, player-walk, ship-direction and NPC assets from the working V3 build. This is a frozen visual record, not a replacement for the editable full-resolution concept art.
## Original concept files — catalog
- a_detailed_pixel_art_visual_mock_up_collage_in_t.png — approved visual direction, character and ship studies.
- atlantic_mariner_portugal_and_madeira.png — Atlantic world / playable scene concept.
- a_detailed_pixel_art_sprite_sheet_poster_for_a_ret.png — four-way player and eight-way ship animation reference.
Full-resolution source posters are not present in this GitHub archive; transfer interface could retrieve image references but not the original image bytes. The gallery preserves the derived in-game assets instead.
## Reference screenshots supplied by player
IMG_8998.webp / IMG_8999.webp: current Far Horizons town and harbour command panel.
IMG_9001.png: original UWNH harbor interior with parchment speech window.
IMG_8989(1).png: original town reference showing architecture, service symbols, date/time. Reference screenshots not redistributed here.
## Animation acceptance
For walking: four cardinal directions, same body/foot anchor, left mirrored from right, idle on stop, movement-driven frame progression, no frames from adjacent directions. For ships: eight directions, wake aligned opposite heading. No visual regressions during next dialogue phase. Re-test on iPhone/Safari, not just desktop canvas.
## Interaction design
Physical buildings must have entrances, interiors, reachable staff, collision and return positions. Conversation is distinct from service menu; render parchment over visible scene, named speaker, original short text, advance glyph, contextual choices and return to play. A advances or confirms, B backs out, movement pauses during dialogue. Keep date/time legible and avoid permanently obscuring world. Do not duplicate copyrighted dialogue or source graphics.
## Next phase
See [UWNH_GAP_AUDIT.md](UWNH_GAP_AUDIT.md). Implement dialogue/harbour first; retain existing trading route and animation. No claim of SNES parity without real screenshots and playtests.