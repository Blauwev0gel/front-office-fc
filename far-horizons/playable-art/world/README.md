# Far Horizons — global world navigation, first coverage (1523)

**Status:** working world-navigation layer, not a comprehensive historical gazetteer.
The existing game starts in September 1523, so that date is retained pending a
decision to shift the setting to around 1600. This is the first expansion of the
existing game rather than a replacement engine.

## Data and rendering

- 720 × 314 half-degree navigable cells, 4 px per cell, longitude wraps.
- Physical geographic land polygons: Natural Earth 1:110m land, public domain,
  source file `land.geojson` from [Natural Earth vector repository](https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_110m_land.geojson)
  (Git blob 04811d72fff2701ec67587e30ad8942675b511e3);
  [terms](https://www.naturalearthdata.com/about/terms-of-use/).
- Natural Earth coastlines are modern generalized physical geography, not a
  1523 political atlas. Narrow historical maritime passages rasterized
  explicitly; no Suez/Panama canals. Inland lakes are not navigable from open sea.
- `ports.tsv`: 109 curated provisional port/roadstead records, 9 regions,
  63 distinct realm/authority labels (not a count of sovereign countries).
  Coordinates are approximations; river/estuary ports are represented by
  the closest accessible roadstead. Realm names mark broad historical
  affiliations and contested authority rather than hard borders.
- `build-world.py` generates the RLE water-collision mask, source/berth
  coordinates and `world-1523.json`; use Python, Pillow and NumPy.
  The playable index embeds this JSON for a single-file browser build.
- Includes historically established Indigenous and Asian maritime centers,
  not just European colonial settlements. Does not claim to include every
  historical harbor, polity, or anchorage. Dates and individual authority
  assignments need a per-port archival review before final release.
- Game prices are provisional simulation values, not observed 1523 prices.

## Historical reading consulted (scope, not row-level verification)

- Metropolitan Museum of Art, [Interwoven Globe chronology](https://www.metmuseum.org/exhibitions/listings/2013/interwoven-globe)
  — Iberian trade and early Portuguese ports.
- Metropolitan Museum, [Eastern and Southern Africa, 1400–1600](https://artistproject.metmuseum.org/toah/ht/08/afa.html)
  — established Swahili maritime commerce.
- Metropolitan Museum, [Venice and the Ottomans](https://www.metmuseum.org/it/learn/educators/curriculum-resources/art-of-the-islamic-world/unit-seven/chapter-two/venice-and-the-ottomans)
  — Mediterranean trade.
- World History Encyclopedia, [Portuguese Empire](https://www.worldhistory.org/Portuguese_Empire/)
  — founding dates of major Portuguese bases.
- UNESCO, [Chinese Section of the Maritime Silk Roads](https://whc.unesco.org/en/tentativelists/6093/)
  — established Chinese sea ports.

## Gameplay and tests

From the ship, CHART → Sail world → CHART → Plot course → region → port.
The route planner searches the same navigable mask as manual sailing;
east/west wrap is handled in movement and pathfinding. At arrival press A,
then enter the port with the existing docking interaction. All ports use the
existing generic local harbor and town/service scene layouts until distinct
location art and simulations are implemented. No changes to character atlas,
town movement, doors, or existing trade/quest controller.

Run in `playable-art` with Node and `@napi-rs/canvas`:
```
node tests/test-world.cjs index.html
node tests/test-nautical.cjs index.html
```
The world test verifies all 109 actual route-planner destinations from Lisbon,
five fully traversed routes and port arrival, including a no-Panama-canal check.
The existing nautical regression covers input, town movement, sprites, dialogs,
six services, trade, and Porto arrival. Local harness uses the real game JS and
Canvas renderer with DOM event simulation. Long-haul food/calendar, winds,
diplomacy and realistic port-specific trade/architecture are next steps.
