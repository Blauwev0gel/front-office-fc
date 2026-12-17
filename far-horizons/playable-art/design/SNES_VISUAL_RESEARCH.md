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


## 2026-12-17 — Round 02 rejected: native pixel craftsmanship, not just resolution

Reference: user screenshot [IMG_9031(3).png](https://chatgpt.com/library?file_id=libfile_2952d448db24819198b41ca4e792728f&account_id=personal), visually inspected in chat; previous actual Lisbon render and round-02 coast proof reopened. Pixel positions below are visual estimates from the displayed screenshot, not extracted palette data or a ROM inspection. Round 02 fails art review and must not be integrated.

### Technical references and art instruction
- [SNESdev: Backgrounds](https://snes.nesdev.org/wiki/Backgrounds), [Palettes](https://snes.nesdev.org/wiki/Palettes), [Tiles](https://snes.nesdev.org/wiki/Tiles), [Sprites](https://snes.nesdev.org/wiki/Sprites). 8×8 physical tiles; composable 16×16 groups; RGB555; 4bpp index zero transparent, 15 visible colors per palette bank. Mode 1 is a suitable Far Horizons target budget (two 4bpp BG layers and one 2bpp BG layer), not a verified claim about the benchmark game's internal mode.
- [Cure, The Pixel Art Tutorial](https://pixeljoint.com/forum/forum_posts.asp?TID=11299): cluster shapes, avoid banding, pillow shading, indiscriminate dithering and orphan pixels; choose contrasts intentionally.
- [Raymond Schlitter, Top Down Tiles](https://www.slynyrd.com/blog/2019/8/27/pixelblog-20-top-down-tiles), [Top Down Objects](https://www.slynyrd.com/blog/2019/9/18/pixelblog-21-top-down-objects): repeatability, compatible 3/4 projection, intentional texture density, legible repeated objects.

### What is actually visible in the supplied coast reference
The shown game area is about 1,100 × 1,026 display pixels; repeated tree/hill cells appear about 73 pixels apart. This suggests 15×14 displayed logical metatiles, roughly 16 logical pixels each at ~4.6× display scale. The original full framebuffer and exact cell sizes are not established by this cropped/scaled screenshot alone. The previous 112×80 proof shows just 7×5 cells, misleadingly large on a mobile screen; use the native 256×224 gameplay viewport for acceptance.

- Sea: small predominantly horizontal 1–3-pixel clusters, dark and mid blues close in value and sparse cyan marks. Texture is ordered, visually continuous rather than full-spectrum random noise or diagonal bands. Different materials have deliberately different texture vocabulary.
- Ground: compact angular green clusters at fine scale, strong green field; foreground tree/hill shapes have much deeper darks and lighter accents than the field. No giant flat grass blobs.
- Forest and hills: consistently arranged symbols with local silhouette breaks rather than oversized rounded lobes. Distinct trunks, angled faces, crevices and small focal highlights; compact negative gaps separate forms. Repetition conveys biome rather than arbitrary placement.
- Coast: thin coherent cool water boundary and occasional warm rock facets. Many small turns; do not make a continuous thick uniform sand/rock strip.
- Ship and port: one comparable logical footprint each, higher internal contrast than background. Separate small contrasting sails, hull, mast and superstructure/roofs, not two large featureless color fields. Maintain 3/4 spatial cues but design original silhouettes, regional roof geometry and hulls.
- Actual map readability depends on all these relationships in a full screen, not isolated enlarged mockups.

### Mandatory Far Horizons art gates (project choices, not hardware laws)
1. Author in a pixel editor or explicit pixel matrices, at the measured target scale. No resized illustration, autogenerated SVG/polygon icons, procedural noise as final texture, or automatic palette reduction as substitute for art.
2. Build deliberate common RGB555 palette banks: at most 15 visible colors plus transparent entry per 4bpp group; 3–5 tones for quiet base terrain. Select separate dark, mid and focal highlight roles. Design palettes across related tiles, not random per-sprite palettes. Export indexed tiles and metadata. If later choosing actual hardware emulation, validate palette-bank assignment per tile.
3. At native scale establish silhouettes, clear figure/ground separation, and a consistent upper-left light direction for new art. Refine with 1–3 pixel material-indicating clusters, selective outline breaks and controlled edge stair steps. No equal-width contour bands or concentric pillow shading; avoid randomly placed speckles. Inspect in grayscale and color; geometry must remain legible.
4. Create seamless original hand-authored 8×8/16×16 terrain patterns and logical transition tiles with corner/edge states. Test at least a 4×4 repetition, adjacent transitions, clustered forests and hills, and dense coastal ports. Render separate water/ground, overlays, moving ship, HUD layers. Keep navigation mask independent.
5. Show one actual full 256×224 candidate scene at native and exact 4× nearest-neighbor, with same camera scale as prior runtime. Also show atlas and enlarged detail, but do not approve from zoom-only art. Test a mixed scene where terrain supports, not competes with, ship and port. Only after user approval expand to regional sets, animation, city architecture and runtime integration.
6. Reject if the art reads as an emoji, generic mobile icon, noise-filtered image, or uniform large blobs. No number of automated palette/size checks proves SNES-era craftsmanship; visual evaluation is required. Benchmark artwork stays reference only.

No new assets, engine or gameplay changes in this research pass.
