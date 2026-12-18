# Far Horizons — Asset Registry

**Verplicht lezen naast [AGENTS.md](AGENTS.md).** Dit is de actuele inventaris van originele bronnen en historische speelbare assets; geen nieuwe artistieke goedkeuring. Bewaar origineel ontwerp, gebruik het juiste bronbestand, implementeer alleen gevalideerde eigen assets.

## 1. Bronarchief (Library → GitHub)

Negen eigen Far Horizons-bestanden byte-voor-byte gekopieerd. Eén derdepartij-benchmarkscreenshot is alleen via de bestaande Library-link beschikbaar; niet als eigen game-asset in de repository. Alle tien bronnen zijn opgehaald en visueel geïdentificeerd. De ZIP-integriteit is gecontroleerd, de GIF bevat vier frames. Geen beeldhergeneratie of resampling.

| Bron | Actuele GitHub-locatie | Afmetingen / bytes | Functie |
|---|---|---|---|
| [Animated Coastal Harbour Adventure.gif](https://chatgpt.com/library?file_id=libfile_ed23f916a3148191a682025266fa9593&account_id=personal) | [Animated Coastal Harbour Adventure.gif](references/animation-references/Animated%20Coastal%20Harbour%20Adventure.gif) | 623 × 623; 4 frames / 955.500 B | Beweging van schip, water en kust; 4 GIF-frames, geen runtime-sprites. |
| [fh-motion-atlas-preview.png](https://chatgpt.com/library?file_id=libfile_3dc5746552948191a26f022f5231403c&account_id=personal) | [fh-motion-atlas-preview.png](references/animation-references/fh-motion-atlas-preview.png) | 400 × 340 / 22.323 B | Historische samengestelde preview van loop- en scheepsframes. |
| [fh-motion-v3-preview.png](https://chatgpt.com/library?file_id=libfile_87b847853e088191879498cffd69dbe5&account_id=personal) | [fh-motion-v3-preview.png](references/animation-references/fh-motion-v3-preview.png) | 704 × 632 / 38.614 B | Historische V3-preview van kapitein, schepen en NPC's. |
| [Far-Horizons-Original-Design-Mockups.zip](https://chatgpt.com/library?file_id=libfile_e825fa27df1c8191b9e317166d4403a5&account_id=personal) | [Far-Horizons-Original-Design-Mockups.zip](references/approved-mockups/Far-Horizons-Original-Design-Mockups.zip) | ZIP / 7.281.808 B | Originele ontwerpconcepten, ongewijzigd ZIP-archief; 3 posters. |
| [Far Horizons SNES Sprite Reference Sheet.png](https://chatgpt.com/library?file_id=libfile_95cb35eb21c08191a3d2ebf269b92cac&account_id=personal) | [Far Horizons SNES Sprite Reference Sheet.png](references/sprite-sheets/Far%20Horizons%20SNES%20Sprite%20Reference%20Sheet.png) | 1536 × 1024 / 2.711.338 B | Primaire eigen art direction; volledige compositie, atlasstudies, scènes. |
| [Retro RPG Sprite Reference Sheet.png](https://chatgpt.com/library?file_id=libfile_167647d648508191a180ddbcc1fbc00a&account_id=personal) | [Retro RPG Sprite Reference Sheet.png](references/sprite-sheets/Retro%20RPG%20Sprite%20Reference%20Sheet.png) | 1448 × 1086 / 2.325.395 B | Aanvullende loop- en vaarrichtingen; ontwerpblad, geen kant-en-klare atlas. |
| [IMG_9023.webp](https://chatgpt.com/library?file_id=libfile_94083de1bb88819192728726494103ba&account_id=personal) | [IMG_9023.webp](references/visual-feedback/IMG_9023.webp) | 709 × 1536 / 144.170 B | Far Horizons op telefoon, visuele regressiecontrole. |
| [image(20261216-174740).png](https://chatgpt.com/library?file_id=libfile_904171e790208191b90e6ac1b93facd8&account_id=personal) | [image(20261216-174740).png](references/visual-feedback/image(20261216-174740).png) | 829 × 691 / 146.027 B | Far Horizons town, verhoudingen en scherpte. |
| [image(20261216-174758).webp](https://chatgpt.com/library?file_id=libfile_cc72519ccb088191966b9cdf55da073d&account_id=personal) | Niet toegevoegd — benchmark, alleen Library | 1155 × 936 / 162.242 B | Screenshot van het originele Uncharted Waters: New Horizons; alleen benchmark, geen eigen asset. |
| [image(20261216-184523).webp](https://chatgpt.com/library?file_id=libfile_33fcd47bc3ac81918666fbec6c58af85&account_id=personal) | [image(20261216-184523).webp](references/visual-feedback/image(20261216-184523).webp) | 753 × 475 / 89.522 B | Afgewezen Far Horizons-render; negatieve regressiecontrole. |

## 2. Originele ZIP — direct toegankelijke posters

De drie originele ZIP-leden zijn ook afzonderlijk opgeslagen, zonder conversie. De eerste is exact gelijk aan het primaire SNES-reference sheet (zelfde SHA-256). Dit lost de ontbrekende volledige bronposters in de historische [DESIGN_BASELINE.md](playable-art/design/DESIGN_BASELINE.md) op.

| Poster | Afmetingen | Gebruik |
|---|---|---|
| [01-visual-direction.png](references/approved-mockups/extracted/01-visual-direction.png) | 1536 × 1024 | Primaire visual direction: omgeving, UI, personages en schepen |
| [02-atlantic-world.png](references/approved-mockups/extracted/02-atlantic-world.png) | 1341 × 1173 | Atlantic world / kaart- en omgevingconcept |
| [03-animation-spec.png](references/approved-mockups/extracted/03-animation-spec.png) | 1536 × 1024 | Player/ship animation-spec; richtingen en beweging |

## 3. Echte historische V3-game-assets — direct bruikbare PNG-bestanden

Zes originele PNG's die al in [visual-baseline.html](playable-art/design/visual-baseline.html) zitten, byte-voor-byte uitgepakt naar `references/archived-v3/`. Dit zijn **historische mock-derived runtime-assets**, niet nieuwe art en niet automatisch individueel goedgekeurd voor de volgende build. Bron: Animation V3, commit `b7f86326efd1920c1f93d18bdfe3393b3e589b9a`. Laat de frames en pixels intact; controleer de werkelijke uitsnedes/foot anchors in de bijbehorende historische renderer. V3's 64×88 hero-atlas is niet gelijk aan de afgewezen V0.9 64×64 atlas.

| Bestand | Afmetingen | Functie |
|---|---|---|
| [sea.png](references/archived-v3/sea.png) | 256 × 224 | Zee-scène |
| [town.png](references/archived-v3/town.png) | 256 × 224 | Stad/harbour-scène |
| [shop.png](references/archived-v3/shop.png) | 256 × 224 | Merchant-interieur |
| [heroWalk.png](references/archived-v3/heroWalk.png) | 64 × 88 | Kapiteinloopatlas |
| [boatDirections.png](references/archived-v3/boatDirections.png) | 176 × 48 | Schepen in richtingen |
| [npcWalk.png](references/archived-v3/npcWalk.png) | 160 × 22 | Historisch NPC-atlas; geen bewijs van volledige vier-richtingsanimatie |

## 4. Bestaande losse GitHub-assets (ongewijzigd)

`visual-prototype/` is een afzonderlijk ouder experiment, geen actuele goedgekeurde art direction. De zes PNG's zijn via GitHub opgehaald (blob SHA bevestigd) en geïnventariseerd. [Prototype README](visual-prototype/README.md), [map.json](visual-prototype/map.json), [index.html](visual-prototype/index.html) blijven exact behouden.

| Asset | Afmetingen | Bytes |
|---|---|---|
| [visual-prototype/assets/objects.png](visual-prototype/assets/objects.png) | 48 × 16 | 3156 |
| [visual-prototype/assets/ships.png](visual-prototype/assets/ships.png) | 128 × 16 | 8276 |
| [visual-prototype/assets/terrain.png](visual-prototype/assets/terrain.png) | 128 × 24 | 12380 |
| [visual-prototype/assets/town.png](visual-prototype/assets/town.png) | 128 × 32 | 16484 |
| [visual-prototype/previews/sea.png](visual-prototype/previews/sea.png) | 256 × 224 | 229683 |
| [visual-prototype/previews/town.png](visual-prototype/previews/town.png) | 256 × 224 | 229683 |

## 5. Huidige ingebedde assets in V0.9 (afgewezen)

[playable-art/index.html](playable-art/index.html) bevat 27 PNG's in het ART-object. De assetlijst is uit de exacte huidige HTML-blob (`ab1c834ae3408ebc00da0233dc358cd8af0dfd00`) gelezen. Deze versie is artistiek afgewezen, dus onderstaande lijst is uitsluitend een technisch archief/regressieoverzicht. **Gebruik V0.9 niet als art direction.** Geen gameplay, sprites of HTML gewijzigd tijdens deze archivering.

| ART-key | Afmetingen | Bytes |
|---|---|---|
| `tree` | 12 × 16 | 173 |
| `port` | 19 × 19 | 259 |
| `collision` | 256 × 224 | 413 |
| `mountain` | 16 × 15 | 177 |
| `hero` | 16 × 22 | 1293 |
| `grass` | 8 × 8 | 107 |
| `water` | 16 × 16 | 704 |
| `boat` | 22 × 24 | 315 |
| `shop` | 256 × 224 | 100913 |
| `back` | 16 × 22 | 1144 |
| `town` | 256 × 224 | 11206 |
| `heroWalk` | 64 × 64 | 1229 |
| `boatDirections` | 176 × 48 | 1428 |
| `npcWalk` | 512 × 64 | 7547 |
| `harbour` | 256 × 224 | 2663 |
| `marketroom` | 256 × 224 | 2206 |
| `yard` | 256 × 224 | 2477 |
| `guildroom` | 256 × 224 | 2540 |
| `tavern` | 256 × 224 | 2798 |
| `palace` | 256 × 224 | 2321 |
| `district` | 256 × 224 | 9147 |
| `paper` | 8 × 8 | 78 |
| `merchantPortrait` | 40 × 48 | 4413 |
| `navigatorPortrait` | 40 × 48 | 3820 |
| `coast` | 256 × 224 | 7349 |
| `oceanTile` | 32 × 32 | 288 |
| `bitmap` | 96 × 63 | 1141 |

Gerelateerde broncode: [build_art.py](playable-art/v09/art/build_art.py), [integrate.py](playable-art/v09/integrate.py), [test-regression.cjs](playable-art/v09/test-regression.cjs). [ART_DIRECTION_V09.md](playable-art/ART_DIRECTION_V09.md) is expliciet gearchiveerd als afgewezen experiment. [UWNH_GAP_AUDIT.md](playable-art/design/UWNH_GAP_AUDIT.md) bevat historisch ontwerp- en onderzoekscontext.

## 6. Verificatie en ontbrekende onderdelen

- Alle tien in AGENTS.md genoemde Library-bestanden zijn gevonden. Negen eigen originele bestanden, drie ongewijzigde ZIP-leden en zes historische PNG's zijn fysiek opgenomen (18 paden, 17 unieke Git-blobs doordat ZIP-poster 01 en de primaire referentie identiek zijn).
- De derdepartij-screenshot is uitsluitend gelinkt; gebruik die om visueel te vergelijken, niet om artwork over te nemen. Geen originele benchmark-game-assets opgenomen.
- Alle bronhashes, bytes, Library-identiteiten/versies, Git blob SHA's, dimensies en bestaande assets staan in [references/MANIFEST.json](references/MANIFEST.json). De bronbestanden zijn ongewijzigd; referenties zijn niet hetzelfde als gevalideerde runtimeframes. Een volledige definitieve atlas met exacte celcoördinaten, individuele goedkeuringsstatus en foot anchors voor alle personages/ships ontbreekt; inventariseer dit pas bij de afzonderlijke implementatie, uit de bron, zonder nieuw ontwerp.
- Historische losse bronposter-filenames in DESIGN_BASELINE.md zijn niet als afzonderlijke oude bestandsnamen teruggevonden; de inhoudelijke drie originele conceptposters zijn geraadpleegd via de ZIP. De primaire poster is aantoonbaar identiek aan de SNES-referentie. Andere oude attachment-versies buiten AGENTS.md zijn niet in deze opdracht gecentraliseerd.

## 7. Werkwijze

Open bij grafische opdrachten eerst [AGENTS.md](AGENTS.md), dan deze registry en de relevante fysieke PNG/GIF/ZIP. Raadpleeg Library alleen voor benchmark/feedback of als een oorspronkelijke versie ontbreekt. Controleer de huidige game tegen de bron en historische baseline, valideer visuele kwaliteit onafhankelijk van technische werking en publiceer nooit een regressie als verbetering.

## 8. Nieuwe afzonderlijke character-atlas kandidaat (2026-12-16)

De gebruiker vroeg expliciet een productieklare atlas van de nieuwe [nautische character-sheet](https://chatgpt.com/library?file_id=libfile_bda56b848af8819189c34cb91076163c&account_id=personal). Deze originele bron is niet de oudere canonieke kapitein v4. De runtime-assets staan afzonderlijk in [snes-art/atlases/nautical-v1/](snes-art/atlases/nautical-v1/README.md): PNG 192×96, 48 frames op 16×24, transparant, 15 opaak RGB555-afgeleide kleuren per personage, foot anchor (8,22), JSON met exacte frames en loops. Technisch gecontroleerd, artistieke goedkeuring en live integratie niet voltooid; geen bestaande asset vervangen.

### Live integratie in V0.7 (2026-12-16)

De hierboven beschreven atlas is na expliciete implementatieopdracht in `playable-art/index.html` ingebed (byte-identiek PNG, 16×24, anker 8,22). De kapitein en passend wandelend personeel zijn aangesloten op de bestaande bewegings-/routecode. Voor de bewakers, havenofficier, herbergier en vaste achtergrondpersonages zijn nog geen passende nieuwe frames; hun oorspronkelijke beelden blijven intact. De bestaande kaart, gebouwen, schepen, UI en gameplay zijn ongewijzigd. [Werklog](WORKLOG.md) en [regressietest](playable-art/tests/test-nautical.cjs) documenteren de validatie.

## 9. Wereldkaart en navigatiegegevens (1523)

[Werelddata](playable-art/world/README.md) bevat de Natural Earth 1:110m landbron (public domain, fysieke kustlijn), het reproduceerbare raster en 109 eerste historische havenrecords. Bestaande sprite- en omgevingsart opnieuw gebruikt in de wereldrenderer; geen nieuwe personages, schepen of gebouwen. De speelbare HTML embedt de kaartdata. Politieke labels zijn een voorlopige historische inventaris, geen volledig grensbestand. De [wereldregressie](playable-art/tests/test-world.cjs) controleert bereikbaarheid en volledige reizen.

## 10. Regionale overworld renderer (2026-12-16)

[Overworld atlas](playable-art/overworld/overworld-atlas.png) en [metadata](playable-art/overworld/overworld-atlas.json) zijn uitsluitend afgeleid uit eigen bron-sheet en bestaande ART.coast/port. Exacte crops, nearest-neighbor 4:1 conversie van mock-tegels, native rotatie kust en alpha-isolatie berg vastgelegd; geen nieuwe beeldgeneratie. In echte index ingebed, [renderer en validatie](playable-art/overworld/README.md). Geen wijziging aan originele bronnen, ship atlas of character atlas. Eerste speelbare visuele iteratie, geen definitieve artistieke goedkeuring.


## 11. Coastal/world quality pass (2026-12-17)
[Quality-sync](playable-art/quality-sync/README.md) contains the finer geography, renderer, exact native crop metadata and original source-derived town, district, sea and ship PNGs; playable HTML is updated in place. Character atlas retained. No third-party benchmark pixels. Runtime regression screenshots are evidence, not user art approval.


## 12. Native design round 01 (candidate only)
[Native-design](playable-art/native-design/README.md): new original pixel glyphs, atlas, metadata, and three geographic proof renders. No runtime art replaced. Not artistically approved yet.


## 13. Native design round 02 (candidate only)
Round 01 rejected. [Native design round 02](playable-art/native-design-v2/README.md): original individual tree, hill, port and ship studies, atlas, isolated assets, textures and proof composition. No borrowed benchmark art. No runtime replacement; pending visual approval.

**Update:** round 02 rejected by user; not eligible for integration. See [revised research and acceptance gates](playable-art/design/SNES_VISUAL_RESEARCH.md).


## 14. Native design round 03 — candidate options
[Three side-by-side art directions](playable-art/design-round03/README.md), with original RGB555 pixel matrices, six native 256×224 proof renders, three small RGBA atlases, comparison and preview. Not approved or integrated. Prior runtime remains unchanged.


**Ronde 03 afgewezen** door gebruiker; geen runtime-integratie. Nieuwe bindende [SNES art & UI contract](playable-art/design/snes-contract/SNES_ART_UI_CONTRACT.md), bronlinks van de zeven gebruikersscreenshots, technisch manifestformat, validator en baseline-audit. Bestaande assets blijven intact.

## 2026-12-17 — Source-native candidate (not approved)

[Original design conversion](playable-art/design/source-native/README.md) derives from the exact archived V3 own sources, with no benchmark pixels. [Preview](playable-art/design/source-native/preview.html), [manifest](playable-art/design/source-native/manifest.json), [tilemaps](playable-art/design/source-native/tilemaps.json), [frame metadata](playable-art/design/source-native/sprite-frames.json). Candidate only, not the live runtime or a replacement for canonical originals.

## 2026-12-17 — Aanvullende wereld-, haven- en navigatieregels

Gebruiker verstrekte tien screenshots als ontwerpspecificaties, niet als eigen runtime-assets. In chat rechtstreeks gelezen. [Wereld- en havenart](playable-art/design/WORLD_TOWN_ART_CONTRACT.md) en [Navigatie/gameplay](playable-art/design/WORLD_NAVIGATION_GAMEPLAY_CONTRACT.md) zijn bindend; bronclaims over het referentiespel zijn niet onafhankelijk geverifieerd. De Library-bronnen blijven ongewijzigd:

- [IMG_9042.png](https://chatgpt.com/library?file_id=libfile_399248a2c5908191a9e5470bd3c1ba81&account_id=personal)
- [IMG_9043.png](https://chatgpt.com/library?file_id=libfile_450e70bff9dc8191ab363ca8caa8283b&account_id=personal)
- [IMG_9044.png](https://chatgpt.com/library?file_id=libfile_a6ba7b4293708191b8dc8a27bd8ab1d6&account_id=personal)
- [IMG_9045.png](https://chatgpt.com/library?file_id=libfile_15c5fe99b8108191b4e1a2d39c0dd967&account_id=personal)
- [IMG_9046.png](https://chatgpt.com/library?file_id=libfile_d5376b55c8448191aaba659f25ea3808&account_id=personal)
- [IMG_9047.png](https://chatgpt.com/library?file_id=libfile_b61d3abc5aac81919b1be6bba5821af8&account_id=personal)
- [IMG_9048.png](https://chatgpt.com/library?file_id=libfile_a39163d753bc819184cf121549639d96&account_id=personal)
- [IMG_9049.png](https://chatgpt.com/library?file_id=libfile_29bd9c1f680c8191ac67f4f1c37ad305&account_id=personal)
- [IMG_9050.png](https://chatgpt.com/library?file_id=libfile_b6c5e6b744b48191b0431f9356dfc35c&account_id=personal)
- [IMG_9051.png](https://chatgpt.com/library?file_id=libfile_ffd72fd04748819189b4e61aea3925e7&account_id=personal)


## 2026-12-17 — Overworld production atlas candidate
[Atlas and native previews](playable-art/design/overworld-production/README.md): shared RGB555 palette, reusable coast tiles, original source-derived landmarks and two ship sizes; validation PASS. Not yet visually approved or integrated. No original assets replaced.


## 2026-12-17 — Overworld sprite refinement

User rejected the production atlas landmarks as insufficiently clear. [Native pixel refinement](playable-art/design/sprite-refinement/README.md): six hand-redrawn landmark cells and one compact ship orientation, unchanged geographic proofs, validator PASS, awaiting visual approval. Previous candidate rejected, no runtime changes.


## 2026-12-17 — Isolated harbor icon study
[Port study](playable-art/design/port-study/README.md) replaces only the rejected port cell in the candidate atlas, preserving original Far Horizons motifs. User reference: [IMG_9054.jpeg](https://chatgpt.com/library?file_id=libfile_198f836a44d88191a2251b3864b0dd46&account_id=personal), legibility benchmark only, not asset source. Validator PASS; visual approval pending; no runtime change.


## 2026-12-17 — Harbor craft study
[Study](playable-art/design/harbor-craft/README.md): original archived-v3 sea.png tower, linked wings, quay and banner redesigned at native 16×16 after rejection of port-study. Only cell 5 changed, validator PASS; visual approval pending. No runtime integration.


## 2026-12-17 — Square harbor study
[Square harbor](playable-art/design/harbor-square/README.md), original two-building composition, left basin on square stone footprint. Harbor-craft rejected; no benchmark assets copied. Validator PASS; approval pending; runtime unchanged.


## 2026-12-17 — User-supplied harbor illustration
[Original supplied design](https://chatgpt.com/library?file_id=libfile_96350f812bcc8191bdb967f73e266c2f&account_id=personal) retained in Library; [size test](playable-art/design/user-harbor-test/README.md) 16/24/32 pixel proportional conversion. Not yet approved or integrated.

## 2026-12-18 — Native harbor marker integrated

Explicit user request to implement now in the live game. Used the user's [own harbor illustration](https://chatgpt.com/library?file_id=libfile_96350f812bcc8191bdb967f73e266c2f&account_id=personal) rather than benchmark game assets or downsampled concept art. Hand-placed native 16×16 pixels; 15 opaque RGB555-expanded colors + transparency. Red gabled customs house, blue banner/windows/door, slate-capped amber beacon, masonry quay and blue inlet. [PNG](playable-art/design/harbor-live/harbor-marker.png), [source](playable-art/design/harbor-live/build_harbor.py), [actual live-game render](playable-art/design/harbor-live/lisbon.png). ART.harborMarker embedded in standalone index.html, center anchored (-8,-8) on existing 109 locations; old atlas port frame retained for history. Local approach/town art, collision, movement, economy and routing untouched. No claim of artistic approval or actual SNES ROM compatibility.


## 2026-12-18 — Geographic overworld v2 + directional fix (live candidate)

[world-geography-v2](playable-art/world-geography-v2/README.md) is the current playable geography source, superseding the lower-resolution quality-sync geographic mask (historical files kept). Natural Earth 1:10m land/minor islands/physical regions; RCE 1500 n.Chr. Dutch palaeogeography (attribution and download in README). 5760×2512, 1/16°; 109 unique reachable roadsteads; subtile coast atlas and source-derived three-frame sea; prior harborMarker unchanged. [Runtime regions](playable-art/world-geography-v2/region-comparison.png), [ships](playable-art/world-geography-v2/ships.png), [test results](playable-art/world-geography-v2/test-results.txt). E/W and corresponding diagonal ship frames corrected by mirroring prior own art, extraction artifacts removed. No commercial game pixels. Contemporary global source except explicit historic Dutch overlay and chokepoint checks; no full worldwide 1523 reconstruction or visual user approval claimed.


## 2026-12-18 — Landscape craft v1 approved and integrated

User explicitly approved the before/after study at `9b6d1c1d60b92b1cd2555f45ce3461151403763c`. [Original native patterns, atlas, screenshots and tests](playable-art/design/landscape-craft-v1/README.md). Three exact approved PNGs embedded in `playable-art/index.html`: worldSurface, worldShore and regionalAtlas. Four-color sea and grass; two variants, three sea phases; transparent tree art and retained original rocky silhouettes. No other embedded images or world data changed. Existing city, vessel, and location art preserved. Fine map coastline steps and gridded trees remain limitations; no complete SNES hardware certification.


## 2026-12-18 — UI legibility v1 (candidate only)

[Original font, nine-slice and actual playable candidate](playable-art/design/ui-legibility-v1/README.md), no benchmark pixels. New 8×8 glyph atlas, four-slot RGB555 frame palette, actual game screenshots. Rejected by user; superseded by UI craft v2 review candidate. Live runtime unchanged.


## 2026-12-18 — UI craft v2 (playable candidate, visual approval required)

User explicitly rejected UI legibility v1 (flat paper, stretched lettering, overly large separate portrait). Parent `c7f61d5b05345a5ce52b31e3db1e69eb650fa1e0` and untouched live blob `f38942680feda6bde10fc48c15e4ddc4fd203312`. Reopened AGENTS, registry, SNES_VISUAL_RESEARCH and SNES_ART_UI_CONTRACT; inspected reference screenshots and native game renders. [New original UI atlas, engine candidate and proofs](playable-art/design/ui-craft-v2/README.md): 8x8 repeatable textured parchment and worn edge tiles, native 5px letterforms/6px advance, 16px line spacing, inset original 40x48 portrait in 240x80 single dialogue panel, compact separate dock panels and selected row, actual engine menus. No benchmark art copied. Native atlas bank/size checks, six service dialogue text/callback preservation, existing nautical and 109-port world tests PASS. Geometry/advance deliberately differ from earlier contract for visual review; not a full scene hardware compliance claim. Main playable HTML, existing assets and gameplay unchanged; await user visual approval.
