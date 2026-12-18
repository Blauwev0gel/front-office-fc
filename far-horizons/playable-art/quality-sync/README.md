# Far Horizons – coastal/world quality pass (2026-12-17)

This is a playable revision of the original Far Horizons project, not a reconstruction of the benchmark game. The user's two screenshots were used to identify visual defects, not as sprite donors.

## What changed
- The 0.5° 720×314 geography is replaced by a 0.125° 2880×1256 raster (16× cells, same logical world dimensions). Natural Earth 1:50m land data, physical coastline not historic political borders. Source: https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_50m_land.geojson, exact blob c412c52b5286ba727dcb7047ecd6080bcbeb8298, public domain. Existing historical strait adjustments, no modern canal shortcut. All 109 existing port records retained, moved only to a connected navigable berth; port sprites separately anchored to nearest represented coast. No claim of a complete historical port inventory.
- Coast rendering now uses 4-pixel geographical cells, finely broken rock segments and thin foam. Art/terrain objects stay on their own 16px spacing: grass, grouped forests, mountain ridges, ports, with a more restrained original sea crop. Chart and collision use the same mask.
- New exterior town and district compositions from exact original source crops: walls, houses, roofs, pathways, quays. Existing district destinations, six room doors, service interiors, and character atlas retained. Door/hitbox geometry updated where changed. Not a finished set of distinctive port cultures.
- Ship uses the original Far Horizons animation specification, eight headings × two frames in 22×24 slots. Existing original 16×24 character atlas stays native and animated; no imported benchmark assets. Exact crops recorded in art-meta.json and regional-meta.json.
- Regional label width corrected for long names. Last route search cached by origin.

## Reproduction
The playable build is standalone HTML (all assets embedded). Scripts use Python Pillow, NumPy, SciPy; tests use Node and @napi-rs/canvas.
For reproducibility in a scratch folder, copy this directory to quality/, extract prior index.html at commit df217925850b08bc537bf93dd1819e5ccde260fa into overworld/index.html. Copy prior overworld/overworld-atlas.json and extract the prior ART.coast and ART.regionalAtlas PNGs to overworld/coast.png and quality/regionalAtlas.png using their embedded base64. Copy the original repository references/sprite-sheets/Far Horizons SNES Sprite Reference Sheet.png to source/ and references/approved-mockups/extracted/03-animation-spec.png to quality/shipref.png. Retrieve the exact Natural Earth blob as quality/land.geojson. Run build-world.py, build-art.py, integrate.py in that order. Run node quality/test-overworld.cjs quality/index.html, node quality/test-world.cjs quality/index.html, node quality/test-nautical.cjs quality/index.html.
 
## Checks
All 109 routes from Lisbon, five completely simulated voyages including around the Panama land bridge, 109 coastline anchors, eight headings, keyboard and touch, wrap, collision, docking; walking/idle frames, NPC movement/dialogue, six room services and trade. PNGs ending -live are actual game canvas renders from the Node harness, not mockups. Browser/on-device visual approval is still outstanding.


> **Superseded geography:** the current playable world mask and ship-direction fix are in [world-geography-v2](../world-geography-v2/README.md). This directory preserves the prior geographic data and artwork as historical sources; test-overworld.cjs has been aligned with the new current runtime dimensions.
