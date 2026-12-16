# Far Horizons V0.3 — geographical & visual overhaul

## Play
Open index.html in a JavaScript-enabled browser, not a file preview. This game is isolated on branch far-horizons-web. No external runtime asset downloads or libraries are required.

## Geography
Natural Earth 1:110m public-domain vector data (https://www.naturalearthdata.com/), from the naturalearth_lowres dataset distributed in pyogrio test fixtures. Country polygons were dissolved, clipped to 82°N–60°S, simplified by 0.6° and encoded into 57 coastal polygons on a 720 × 400 gameplay grid. Longitude range is -180° to +180°. Eight small island silhouettes supplement the low-resolution source. Gibraltar, Danish straits, Bosphorus and Malacca are deliberately widened to remain navigable at the game scale. The same raster mask drives terrain display, port anchoring and water collision. Thirty port locations use geographical longitude and latitude with small offshore offsets. This is a game chart based on modern coastlines, not a historical reconstruction of political borders or settlement dates.

## Visual changes
Native pixel tiles for sea, coast, forest, desert and colder regions; local camera and separate world chart; 24 ship sprites (four hull/rig variants, three directional views, two palettes); new stonework, tiled roofs, market awnings, docks and building detail in the 240 × 135 harbour background. Retained existing captain, market, navigation, battle, supply and guild systems. Saves use a new V3 key to avoid old-map coordinate conflicts.

## Validation
Executed the JavaScript with a simulated DOM/canvas and scanline coastline mask; startup, all 30 water anchors, eight routes from Lisbon (Madeira, London, Algiers, Genoa, Dakar, Havana, Goa, Malacca), navigation to Madeira, docking, trade and save/load passed before final visual-only optimisation/name edits. This is not a real browser or iPhone visual test. External preview availability could not be independently confirmed.

## Remaining acceptance criteria
The current artwork is procedural, not professionally hand-painted SNES game art. Regional harbour layouts and interiors, more detailed terrain sprites, eight fully distinct ship directions, richer UI portraits and animation, authentic sound and narrative content remain incomplete. No visual parity with the original should be claimed until actual screenshots and a mobile playtest are reviewed. No original copyrighted game graphics are included.
