> **ARCHIEF — ARTISTIEK AFGEWEZEN.** Op 16 december 2026 heeft de gebruiker V0.9 expliciet afgewezen wegens visuele achteruitgang van sprites en graphics. Dit document beschrijft alleen het historische experiment; gebruik het niet als leidende art direction. Lees eerst het [verplichte Far Horizons-protocol](../AGENTS.md). De eerder goedgekeurde eigen sprite- en mock-upbestanden zijn de bron van waarheid.

# Far Horizons V0.9 – native-pixel art direction
## Visual benchmark
Uncharted Waters: New Horizons (SNES), original visual study only: 256×224 native screen, compact actors with stable feet, readable street surfaces, separate ship orientations, interaction-first scenery. Reference gallery: https://www.mobygames.com/game/10818/uncharted-waters-new-horizons/screenshots/snes/
Far Horizons owns its own captain, NPC designs, ships, geography, architecture, names and gameplay. No sprites, tiles, music or maps were extracted from the reference game.

## Asset source of truth
- `v09/art/build_art.py`: original Pillow pixel renderer, palette, 9 characters, 4 directions and 4 walking frames, 8 ship headings × 2 frames, all 8 scenes, coastline, collision mask, sea tile, chart icons. Outputs PNGs and maps.json to `v09/art/generated/`.
- `v09/integrate.py`: embeds those sprites, collision geometry and NPC paths in the single-file game. Atlas cells 16×16, foot anchor (8,15); NPC banks 64×64; ship cells 22×24.
- `index.html`: actual playable version, self-contained; no runtime network dependencies.
- `v09/test-regression.cjs`: rendering and gameplay regression test with Node and @napi-rs/canvas.

Rebuild from the V0.7 base:
```sh
git show 23a32ff00efcc82e8da454c2fea15db83d415037:far-horizons/playable-art/index.html > /tmp/fh-v07.html
python v09/art/build_art.py
python v09/integrate.py /tmp/fh-v07.html v09/index.html
cd v09 && node --check check.js && node test-regression.cjs
```
The V0.9 playable build is the root index.html. All room entries and counter interactions kept, routes are tested against geometry, and actors respect feet-space clearance. Keyboard arrival, trade, all six services and regional sailing to Porto tested.
Remaining art direction: these are consistent, working original native-size sprites and maps, but scene composition, architecture depth, foliage and bespoke pixel clusters still need artistic polish to reach the benchmark. Portraits and the previous bitmap font are retained for now.