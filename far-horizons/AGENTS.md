# FAR HORIZONS — VERPLICHT PROJECTPROTOCOL

**Dit is het leidende werkdocument voor Far Horizons.** Lees dit bestand bij aanvang van iedere nieuwe Far Horizons-opdracht, ook als het een kleine wijziging, vervolgopdracht, grafische fix of review betreft. Lees de actuele versie rechtstreeks uit GitHub; vertrouw niet op een herinnering, oude chat of samenvatting. Als het bestand niet kan worden gelezen, meld dat en begin niet aan een wijziging. Deze instructies gelden voor `far-horizons/` en alle onderliggende bestanden, niet voor andere projecten in de repository.


> **Update 2026-12-17 — nieuwe art direction:** gebruiker heeft de vorige quality-sync én de daaropvolgende gegenereerde concepten afgewezen. Bij elke volgende grafische opdracht eerst [SNES_VISUAL_RESEARCH.md](playable-art/design/SNES_VISUAL_RESEARCH.md) lezen en de echte SNES-screenshots naast de huidige native 256×224-render beoordelen. Nieuwe pixelart is expliciet gevraagd, maar pas na screenshot-onderzoek; ontwerp originele native tiles/frames, geen verkleinde posters. Eerst een visueel toetsbaar proefscherm en atlas, pas na visuele goedkeuring in de speelbare build integreren. Geen game-assets of levels uit de benchmark overnemen. Deze update heeft voorrang op oudere artistieke aannames, niet op de overige context-, test- en publicatieregels.

> **Update — ronde 02 afgewezen:** de technische tilegrootte en een beperkt palet zijn niet voldoende. Volg de nieuwe verplichte pixel-craft en full-viewport art gates in [SNES_VISUAL_RESEARCH.md](playable-art/design/SNES_VISUAL_RESEARCH.md#2026-12-17--round-02-rejected-native-pixel-craftsmanship-not-just-resolution). Geen eenvoudige polygon-/icoonfiguren, procedurele ruis of grote uniforme kleurvlakken als eindart. Ontwerp gedeelde RGB555-paletten, materiaalclusters, selectieve contouren en repeteerbare overgangstegels; toets op de volledige 256×224 gameviewport en 4× vergroting, niet alleen een uitgezoomde atlas. Ronde 02 blijft afgewezen; geen integratie zonder goedkeuring.

> **Bindende gebruikersspecificatie 2026-12-17:** open en volg vóór ieder grafisch of UI-werk [SNES_ART_UI_CONTRACT.md](playable-art/design/snes-contract/SNES_ART_UI_CONTRACT.md). Dit contract heeft voorrang bij schaal, palette-banken, lagen, metatiles, sprites en UI-meetregels. Gebruik de bijbehorende validator voor nieuwe kandidaten. Ronde 03 is artistiek afgewezen; geen regionale stijlvarianten of simpele code-getekende iconen meer als antwoord op deze opdracht. Technische PASS is niet artistieke goedkeuring. Behoud bestaande gameplay en integreer pas na visuele goedkeuring.

> **Bindende aanvulling 2026-12-17 — wereld en havens:** voor alle wereldkaart-, stad-, sprite- en navigatieopdrachten tevens [WORLD_TOWN_ART_CONTRACT.md](playable-art/design/WORLD_TOWN_ART_CONTRACT.md) en [WORLD_NAVIGATION_GAMEPLAY_CONTRACT.md](playable-art/design/WORLD_NAVIGATION_GAMEPLAY_CONTRACT.md) openen en volgen. Behoud de originele eigen Far Horizons-designs als artistieke basis; de bron-native proof in commit `6026f8d51ec774039276de6e2d0c705b94d851c0` is een statische technische kandidaat, geen goedgekeurde productieatlas. Nieuwe W/T/N/P/S-gates zijn verplicht. De zes regionale bouwsets vormen één visuele grammatica, geen zes vrije restylings. Een technische PASS van de eerdere validator volstaat niet. 72×72 sectoren zijn voorlopig een apart wind-/stroomveld, geen vervanging van de collisionkaart; 130 aanlegplaatsen is een eerste release-doel, geen reden om bestaande 109 locaties te verwijderen. Bij grafische wijzigingen blijft visuele goedkeuring vereist. Bij gamewijzigingen eerst de bestaande engine en de toepasselijke contracttests inspecteren. Zie bronregister in ASSET_REGISTRY.md.

## 1. Historische ontwerpfase (niet meer artistiek goedgekeurd)

Far Horizons is een origineel nautisch RPG-project. De gebruiker wil de eerder goedgekeurde eigen mock-ups, sprites en bewegingen in het daadwerkelijk speelbare spel terugzien. Uncharted Waters: New Horizons (SNES) dient als kwaliteitsbenchmark voor stijl, proporties, leesbaarheid, kleurgebruik en animatie, niet als bron om bestaande game-assets te kopiëren.

**De opdracht is implementatie van de afgesproken vormgeving, geen nieuwe ontwerpronde.** Een technisch werkende sprite is niet automatisch een visueel geslaagde sprite.

## 2. Canonieke bronnen — open deze vóór grafisch werk

**Lees nu ook [ASSET_REGISTRY.md](ASSET_REGISTRY.md).** De eigen originele bestanden staan byte-voor-byte in [`references/`](references/), inclusief de originele ZIP, drie individueel toegankelijke posters, twee sprite-referentiebladen, bewegingspreviews, GIF en Far Horizons-feedback. De zes exacte historische V3-PNG's uit de bestaande gallery staan in [`references/archived-v3/`](references/archived-v3/). [`references/MANIFEST.json`](references/MANIFEST.json) bevat verificatiehashes, dimensies, Library-herkomst en status. Gebruik bij implementatie de fysieke GitHub-bestanden als primaire lokale bron; de Library-links blijven voor traceerbaarheid. Het screenshot van het oorspronkelijke Uncharted Waters-spel blijft uitsluitend een externe benchmark in Library, geen eigen asset.

| Bestand | Functie | Library-link |
|---|---|---|
| Far Horizons SNES Sprite Reference Sheet.png | Primaire artistieke bron, eigen Far Horizons-ontwerp | [Open](https://chatgpt.com/library?file_id=libfile_95cb35eb21c08191a3d2ebf269b92cac&account_id=personal) |
| Retro RPG Sprite Reference Sheet.png | Aanvullende sprite-referentie | [Open](https://chatgpt.com/library?file_id=libfile_167647d648508191a180ddbcc1fbc00a&account_id=personal) |
| Far-Horizons-Original-Design-Mockups.zip | Oorspronkelijke ontwerpconcepten en omgevingen | [Open](https://chatgpt.com/library?file_id=libfile_e825fa27df1c8191b9e317166d4403a5&account_id=personal) |
| fh-motion-v3-preview.png | Eerdere bewegingssprites | [Open](https://chatgpt.com/library?file_id=libfile_87b847853e088191879498cffd69dbe5&account_id=personal) |
| fh-motion-atlas-preview.png | Eerdere atlas en frame-indeling | [Open](https://chatgpt.com/library?file_id=libfile_3dc5746552948191a26f022f5231403c&account_id=personal) |
| Animated Coastal Harbour Adventure.gif | Animatiereferentie voor personages, water, omgeving | [Open](https://chatgpt.com/library?file_id=libfile_ed23f916a3148191a682025266fa9593&account_id=personal) |

### Feedback (regressiecriteria, géén nieuwe ontwerpbron)
- [image(20261216-174740).png](https://chatgpt.com/library?file_id=libfile_904171e790208191b90e6ac1b93facd8&account_id=personal)
- [image(20261216-174758).webp](https://chatgpt.com/library?file_id=libfile_cc72519ccb088191966b9cdf55da073d&account_id=personal)
- [IMG_9023.webp](https://chatgpt.com/library?file_id=libfile_94083de1bb88819192728726494103ba&account_id=personal)
- [image(20261216-184523).webp](https://chatgpt.com/library?file_id=libfile_33fcd47bc3ac81918666fbec6c58af85&account_id=personal)

Open de feitelijke beelden, ZIP-inhoud, GIF-frames en toepasselijke atlasbestanden; alleen de bestandsnaam of link lezen is onvoldoende. Bij ontbrekende of tegenstrijdige bronbeelden: benoem exact welk bestand/onderdeel ontbreekt of conflicteert en vraag zo nodig een gerichte beslissing. Maak geen nieuwe sprite ter vervanging van ontbrekende bronbeelden. Nieuwe beeldgeneraties zijn niet stilzwijgend goedgekeurd.

## 3. Verboden regressies

- Geen nieuw spriteontwerp, nieuwe mock-up of gegenereerde asset tenzij de gebruiker dit expliciet vraagt.
- Geen programmatisch getekende rechthoekfiguren, generieke RPG-poppetjes of nieuw getekende simpele huizen. Code dient voor technische verwerking en rendering van bestaande goedgekeurde eigen assets, niet voor een nieuwe artistieke interpretatie.
- Geen arbitraire 16×16-cellen of andere geforceerde resolutie. Meet de originele sourceframes, bepaal de natuurlijke schaal tegenover omgeving/NPC en leg die vast. Een frame mag niet opzettelijk afgesneden, uitgerekt of ongelijk geschaald worden.
- Geen bilineaire filtering, willekeurige palette-reductie, antialiasing of vervaging van pixelart; behoud bronproporties, silhouet, kleur, detail en consistente voetankers. Gebruik nearest-neighbor wanneer pixelart geschaald moet worden. Inspecteer visueel; een goede technische maat is onvoldoende.
- Geen grote art-overhaul terwijl de kwaliteit van één personage nog niet aantoonbaar goed is. Geen wijziging van code of gameplay buiten de gevraagde scope; geen nieuwe engine of stadsplattegrond om een spriteprobleem op te lossen.
- Gebruik geen auteursrechtelijk beschermde bestaande game-assets uit het benchmarkspel.

## 4. Implementatieprocedure, iedere opdracht opnieuw

1. **Contextcheck:** lees dit actuele bestand, inspecteer de relevante bronbestanden en de huidige branch/commit. Noteer in de werkregistratie welke bron en versie werkelijk zijn geopend en wat precies moet veranderen.
2. **Kies de juiste basis:** gebruiker verwierp V0.9 artistiek expliciet. V0.9 (commit `89568ca65ca6efe103eff5e6e6fe8963aa7710db`) is een afgewezen experiment, geen goedgekeurde art-richting. V0.7 (`23a32ff00efcc82e8da454c2fea15db83d415037`) is een eerdere speelbare technische basis, niet automatisch een artistiek goedgekeurde build. Vergelijk met de bron en feedback vóór eventuele rollback, behoud gewenste gameplay en wijzig alleen relevante bestanden.
3. **Isoleren:** knip reeds goedgekeurde sprites uit hun eigen bronmateriaal; leg bronbestand, celcoördinaten, frameafmetingen, richting, framevolgorde, transparantie, voet-/waterlijnanker en beoogde schaal vast. Onderscheid echte bronframes van referentie/mocks of statische decoratie.
4. **Integreren:** embed de assets in de daadwerkelijke bestaande game; geen lokale mock die losstaat van de game. Werk eerst met één gecontroleerde kapitein bij spriteproblemen; behoud de overige omgeving en gameplay totdat het resultaat klopt. Koppel animatie aan beweging en richting; stilstand behoudt een stabiele pose. Pas pas overige NPC's, schepen en locaties aan wanneer de relevante assets visueel gevalideerd zijn.
5. **Visueel toetsen:** render de echte game op native resolutie én met de normale schermvergroting. Vergelijk naast elkaar: bron, vorige werkelijke game-render en kandidaat-render. Controleer proporties, scherpe contouren, visuele details, richting, stride, voeten, NPC-schaal, scènes en overlay/depth. Bekijk afzonderlijke animatieframes én beweging. Bij visuele achteruitgang: niet als voltooide verbetering uitrollen; herstel en herhaal. Als de bron niet rechtstreeks bruikbaar is, leg het concrete probleem voor in plaats van iets nieuws te verzinnen.
6. **Functioneel toetsen:** voer de bestaande relevante regressietests uit, waaronder daadwerkelijke toetsen/touch, NPC-interactie, aanmeren, navigatie, deuren en diensten waar die door de wijziging geraakt worden. Controleer echte afmetingen en collision waar relevant. Een geslaagde test telt niet als bewijs dat het uiterlijk goed is.
7. **Publiceren en verifiëren:** werk in de bestaande GitHub-branch `far-horizons-playable-art`, met speelbaar bestand `far-horizons/playable-art/index.html`. Geen andere branches wijzigen. Publiceer alleen de gevraagde implementatie wanneer die de controles doorstaat, open de commit-pinned speelbare URL en test zichtbaar de aangepaste functie. Deel de directe speelbare link en leg concrete resterende beperkingen eerlijk vast.
8. **Handoff:** update het werklog met bronbestanden, commit, wijzigingen, uitgevoerde visuele/functionele tests en resterende afwijkingen. Zeg niet dat werk uitgevoerd of goedgekeurd is als het niet aantoonbaar zo is.

## 5. Verplichte check bij volgende opdracht

De eerste actie bij iedere Far Horizons-opdracht is de actuele versie van dit protocol openen, gevolgd door [ASSET_REGISTRY.md](ASSET_REGISTRY.md). Bij grafisch werk daarna de toepasselijke canonieke bron openen en de vorige build inspecteren. Bij een review ook daadwerkelijk het spel inspecteren. Bij een pure uitleg of kleine codewijziging alleen de bronnen die nodig zijn, maar altijd dit protocol. Deze checklist geldt ook voor andere assistenten of modelwissels die aan het project werken.

Dit bestand heeft voorrang boven historische Far Horizons-werknotities en V0.9-artdocumentatie, behalve expliciete nieuwere instructies van de gebruiker. De gebruiker wil een origineel SNES-stijlspel, geen technische demo of reeks nieuwe mock-ups.
