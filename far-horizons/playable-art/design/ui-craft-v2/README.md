# UI craft v2 — playable review candidate

Parent c7f61d5b05345a5ce52b31e3db1e69eb650fa1e0; engine base f38942680feda6bde10fc48c15e4ddc4fd203312. Reopened AGENTS, ASSET_REGISTRY, SNES_VISUAL_RESEARCH and SNES_ART_UI_CONTRACT; inspected the user's benchmark images, rejected v1 render, existing live native render and the project's own original art. V1 is rejected by the user. No reference game pixels used.

## Changes
- Authored 16 repeatable 8×8 tiles, four paper clusters, alternative worn border pieces, two RGB555 UI-art banks (at most three visible colors + transparency per tile). No blur/procedural noise.
- 82 glyphs on native 8×8 cells, 5-pixel-wide letterforms, 6-pixel advance, dark ink, 16 px effective dialogue/menu line spacing.
- One 240×80 parchment panel with existing 40×48 portrait at native scale, 2 px inset frame; three body lines per page. No enlarged portrait or split dialogue/portrait window. Long dialogue reflows without cutting text.
- Dock status and actions in separate non-overlapping 8px-grid windows, highlighted active option, all original action labels and callbacks. The original 256×224 environment, ships, mechanics, world, HUD and room maps remain untouched.
- Generic menus and chart use this same surface and lettering. Previous-vs-candidate PNGs are engine renders, including explicit rejected-v1 versus v2 comparisons.

## Review and checks
- Candidate index.html embeds renderer in full existing playable game. Rebuild: python install.py PATH_TO_BASE index.html.
- Dedicated atlas.cjs checks dimensions, native RGB555 values and bank membership of all 16 frame tiles and 82 glyphs; passes. The full-scene SNES validator self-tests pass. **Not a full-scene hardware PASS**: legacy scene artwork is not being reworked; the dialogue/portrait geometry differs from the earlier contract's 240×64 and 64×80 targets, and 6px letter advance differs from the earlier 8px target. This is a deliberate review proposal for user feedback about readability and oversized portrait. Full validator would not pass this specification unchanged.
- Existing nautical test: PASS keyboard docking, touch and directions, NPC movement, six rooms and services, trade and voyage. World test: PASS 109 routes and five completed voyages. test-dialogue.cjs: PASS six service dialogues, text content, wrap limits, callbacks and preserved choices.
- Review candidate only; live index.html unchanged until user approves visual result. Native proof and 4× comparison available; no claim of approval.
