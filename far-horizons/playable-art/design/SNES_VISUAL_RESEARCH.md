# Far Horizons: SNES art-direction benchmark, 2026-12-17

Status: RESEARCH ONLY. The user rejected both the playable quality-sync art and the newly generated concept/atlas (not runtime assets). Do not implement either draft as final pixel art. Geography, gameplay and tests in the existing branch remain intact.

## Reference set — SNES only
- [Nintendo official listing](https://www.nintendo.com/en-gb/Games/Super-Nintendo/Uncharted-Waters-New-Horizons-836923.html), [official sea navigation screenshot](https://www.nintendo.com/eu/media/images/06_screenshots/games_5/virtual_console_wii_u_3/wiiuvc_unchartedwatersnewhorizons/WiiUVC_UnchartedWatersNewHorizons_02.bmp): coastal navigation with forest, port, compact vessels.
- [MobyGames, 17 SNES screenshots](https://www.mobygames.com/game/1904/new-horizons/screenshots/snes/), including [regionally different city](https://www.mobygames.com/game/1904/new-horizons/screenshots/snes/615127/) and [JRPG start](https://www.mobygames.com/game/1904/new-horizons/screenshots/snes/595267/). Search index confirms 256×224 original resolution and regional city variation. Direct gallery access failed during research; do not imply every gallery frame inspected.
- [UVList SNES town screenshot](https://www.uvlist.net/groups/info/unchartedwaters-series) — waterfront, paved space and separate buildings. Image search returned these individual screenshot references. DOS, Windows/Steam, Japanese PC screenshots excluded because these use different presentation.
- User-supplied screenshot, first city benchmark earlier in this conversation; new coast benchmark [IMG_9031(1).png](https://chatgpt.com/library?file_id=libfile_92a52dc67df88191a3e4282dc2125b5c&account_id=personal) and comparison [IMG_9032.png](https://chatgpt.com/library?file_id=libfile_a874360143a4819182532deed8f96da7&account_id=personal). The screenshots are reference only. No pixels traced, copied or used as runtime assets. The user's actual uploaded side-by-side screenshots were directly inspected.
- Technical sources: [SNES tile formats](https://snes.nesdev.org/wiki/Tiles), [sprites](https://snes.nesdev.org/wiki/Sprites), [palettes](https://snes.nesdev.org/wiki/Palettes). SNES 8×8 tiles; 4bpp indexed format allows 16 indices (15 visible for transparent OBJ); RGB555 palette components, 256 CGRAM entries. These are hardware facts, not a verified dump of the game ROM.

## Visual observations: why the benchmark reads like a game
| Area | Observable characteristics | Far Horizons failure |
|---|---|---|
| Sea | Dominant mid-blue; tight, repetitive short pixel marks with restrained contrast and a small number of hues. Texture rather than bright wave illustration. | Dark navy with bright high-frequency noise; generated design overcorrected toward flat blue and scattered strokes. |
| Land | Saturated green base; deliberate repeatable small clusters. Dense areas of tree and hill symbols alternate with coherent clearings. | Yellow-green noisy photo-like tile, large areas lacking coherent vegetation; generated concept uses huge pictorial hills. |
| Shore | Thin contrasting waterline, short rocky sections; many small graphic turns, not a continuous cliff wall. | Overly pale beaches / fragmented bright edges; older cliff borders far too thick. |
| Overworld scale | Towns, small tree clusters, hills and ship occupy broadly comparable visual cells. User screenshot suggests roughly 16 logical px per terrain/metatile, ship and port approximately one such cell; estimates not confirmed asset dimensions. | Adjacent ports overlap; ship is tall and narrow; mountain pairs much broader than ship. |
| Town | Orthographic three-quarter top view; facade nearly front-on, roof clearly visible, no deep lateral vanishing perspective. Separate low-detail buildings, large legible paths, grass, waterside quay. Functional doors and signs, repeating modular roofs/walls. | AI painting crops noisy and poorly aligned; latest generated full scene puts very large closely packed buildings with intricate sidewalls and narrow routes. |
| Actors | Compact, large readable head/body, a few saturated colors, distinct silhouettes, consistent feet. | Existing 16×24 atlas is closer technically but must still be validated visually with buildings. |
| Interface | Small hard pixel text and contrast; limited scene obstructing overlays. | Port text can be fine but composition is not unified. |

## Exact audit (local PNG, distinct RGBA values including transparency)
| Asset | Native size | Unique colors |
|---|---|---:|
| quality-sync/water-new.png | 32×32 | 929 |
| quality-sync/regional-refined.png | 128×96 | 3090 |
| quality-sync/ship-art.png | 176×48 | 2379 |
| quality-sync/Lisbon-live.png | 256×224 | 2202 |
| quality-sync/town-live.png | 256×224 | 10805 |
| rejected latest generated town crop (nearest-neighbor conversion) | 256×224 | 38949 |
| embedded nautical character atlas | 192×96 | 55 across four roles and transparency |

Numbers refer to Far Horizons files, not measured original-game palette counts. Render includes UI colors. The actual art failure is native pixel design, not geography; scaling illustration is not native pixel art. Color limits alone cannot guarantee aesthetic quality.

## Next design phase, original work, before integration
1. Define new native-scale tile vocabulary. 256×224 proof screen, base 8×8 units and 16×16 logical terrain metatiles, not an illustration with a pixel filter. Start with a shared 5-bit RGB palette (4bpp / <=16 indices per palette group). Terrain subpalettes 3–6 tones per material; no anti-aliasing, gradients, fractional alpha, or texture noise. Preserve fine geography and collision; visual grid is independent.
2. Draw an original sea tile and grass variation at native res; 4 or 8 shoreline corners and transition pieces; original tree groups, hills and port marker. Evaluate 16×16 and adjacent units together. Test visually on Lisbon, Gibraltar and Jamaica with no overlapping port markers; keep every port accessible. Design coherent biome clusters rather than arbitrary scatter.
3. Design original compact navigational caravel with facing/idle/wake separated, roughly one terrain-cell silhouette. Four to eight true headings and native animation; same anchor and footprint. Check readability at native and 4×, including nearby ports.
4. Create first original walkable port proof: harbor office, merchant, palace, yard/guild/tavern connections; distinct original topology, not benchmark layout. Reusable roof/wall/door/window/path/quay tile modules; architecture reads front-on with visible roof. Character/design scale checked with actual existing atlas; paths, door positions and collision are one coherent design. After approval expand regional styles; not all 109 ports need individual hand-drawn screens initially, but regional identity matters.
5. Render proof scenes at actual 256×224 and nearest-neighbor ×4. Compare to user screenshots as quality criteria only. Measure color counts per palette, opacity, anchors and repeating tile continuity. Obtain user visual approval before replacing runtime art; then implement and run existing route, navigation, docking, NPC, collision and service tests. Publish only after runtime visual comparison. Use no benchmark assets, no indistinguishable recreation.

## Decision
The work in this turn stops at research: user explicitly halted design drafts and requested screenshot-based research first. No game code or assets changed. No new mock or atlas is approved.
