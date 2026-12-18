# Far Horizons — bindend SNES art & UI contract

Status: door gebruiker aangeleverde ontwerpregels, 2026-12-17. Dit contract vervangt eerdere vrije interpretaties. Het is een Far Horizons-implementatiedoel, niet een onafhankelijk geverifieerde reverse-engineering van het referentiespel. Ontwerp originele, visueel onderscheidbare artwork en interface; geen bestaande sprites, gevels, iconen, levels, menu-inhoud of schermcomposities uit de benchmark overnemen.

## 1. Raster en schaal

- Native framebuffer 256×224, 32×28 hardware-tegels van 8×8. Vergrendel canvas en gebruik uitsluitend integer pixelposities en nearest-neighbor weergave.
- Wereld-, kust-, bevaarbaarheids- en stadsbewegingsraster: 16×16 metatiles, elk vier 8×8-tegels (16×14 zichtbaar). Houd bestaande geografische data en routebereikbaarheid intact; het renderer-raster mag geen eilanden/straten of havens blokkeren. Geen plotselinge resampling of geforceerde cropping van oude assets.
- Kapitein/NPC: 16×16, beweging tussen 16-pixel gridposities; consistente voetanker en onafhankelijke bewegingsanimatie.
- Overworld schip: 16×16; 16×24 samengestelde art toegestaan voor een hoge mast. Een 16×24 composiet is geen enkel hardware-OBJ; gebruik meerdere 8×8/16×16 OBJ-eenheden of equivalent canvascompositie. Behoud waterlijnanker, klasse-specifieke silhouetten en 4–8 richtingen.
- Portret: 64×80, 8×10 tiles, achtergrondcompositie i.p.v. OBJ-budget. Voor ontwerp van portretten geldt hetzelfde palette-bank principe per hardwaretile.

## 2. Kleur- en laagbudget

RGB555 (5 bits per kanaal; 32.768 mogelijke kleuren); canonieke PNG-uitbreiding round(255×channel/31). Elke 8×8 BG1/BG2 tile kiest één 16-index bank met index 0 transparant (max. 15 zichtbaar). Elke spritecomposiet kiest één gezamenlijke OBJ-bank. Maximaal 8 gedeelde BG-banken en 8 OBJ-banken per scène. Geen willekeurige per-asset palettes. Scene manifest wijst bank-ID en tile/framecoördinaten toe; geen zachte alpha.

| Laag | bpp | Gebruik |
|---|---:|---|
| BG1 | 4 | Terrein, zee, kade, bestrating, muren en portretten |
| BG2 | 4 | Daken, uithangborden, kustrand, voorgrond/overlays |
| OBJ | 4 | Schepen, kapiteins, NPC's |
| BG3 | 2 | UI en HUD, tekst, randen; hoge prioriteit |

Mode 1 als gekozen projectmodel: BG3 gebruikt 4-index groepen uit dezelfde eerste 32 CGRAM-entries van BG1/BG2; niet stiekem een extra negende achtergrondpalet toevoegen. Transparantie is index 0. Iris/pixelkleur-conversie is geen vervanging voor artistiek ontwerp.

Dag/avond/nacht: wissel kleurindexwaarden per bank, niet de tilegeometrie. Dag verzadigd en helder, avond amber, nacht indigo/slate. Vensters/lantaarns en leesbare UI behouden helderheid. Ordered/checkerboard-dithering (50% waar geschikt) alleen voor materiaalovergangen, waterdiepte of portretten; geen gegenereerde ruis of uniform checkerboard op alle oppervlaktes.

## 3. UI: origineel nautisch perkament-systeem

BG3 2bpp; maximaal 4 indices per 8×8 tile. Gebruiker gaf benaderende sRGB kleuren; sla RGB555-afgeleiden op. Basisbank: transparent, donker omber (~#291808), warm perkament (~#E6D6AD of #D6C294), licht accent (~#F7EFE0). Waarschuwing/cursor kan een tweede 2bpp-bank gebruiken met crimson (~#9C2918) als vierde index. Accentvarianten zijn bankvarianten, geen extra vijfde kleur.

- 9-slice frame: vier 8×8 hoeken, vier herhaalbare 8×8 randtegels en centrum; eigen ink-hoekvormen/notches, dubbele inktlijn, 1px lichtaccent aan binnenzijde, 1–2px donkere onderste/rechter schaduwrand. Buitenrand telt binnen de rastermaat. Horizontale/verticale randen: dikke buitenlijn, 1px perkamentgap, dunne binnenlijn. Geen CSS-rondingen, blur, gradients of anti-aliasing op het gamecanvas.
- Fixed-width 8×8 pixelglyphs, 16px regelafstand; indien ooit Japanse tekst nodig is 8×16 glyph-composiet. Minimaal 8px buitenmarge en 8px binnenpadding. Cursor mag geen tekst of descenders raken.
- Exploration: map zelf is full bleed 256×224, commandmenu als tijdelijke 8×8-uitgelijnde pop-up linksboven, geen permanente dashboardkolom. Dialoog: 240×64, bijvoorbeeld (8,152), 64×80 portret dat aan de linkerbovenkant aansluit/overlapt; reserveer tekstgebied rechts van portret. Portret en dialog mogen doelbewust overlappen, overige panelen niet.
- Port/markt/scheepswerf: 2–3 afzonderlijke non-overlapping panelen. Header 240×24 bij (8,8), één 8px tekstrij voor havennaam/datum/goud. Ledger/pane voor goederen of scheepslijst; aparte detailpane voor statistieken, prijsbalken of windroos. Originele inhoud, hiërarchie en panelindeling, niet een identieke UI van het referentiespel. Geen moderne webcards, scroll-dashboard of decoratieve badges.
- Alle UI-rects en randen op 8-pixel grid; tekst en iconen blijven binnen de inhoud; buitenmarge geldt voor panelen, niet voor de spelwereld zelf.

## 4. Artistieke acceptatie

De vorige A/B/C-varianten zijn afgewezen: geen verdere regionale restyling, geen nieuwe code-getekende simpele iconen of blokhuizen. De visuele referenties uit de chat blijven leidend qua gewogen kleurcontrast, fijnmazige zee/grastexturen, 3/4-architectuur, echte dakvlakken en gevels, opvallende romp/masten/zeilen en gezichtsleesbaarheid. Maak artistiek originele assets; technische PASS alleen betekent nooit artistieke goedkeuring.

Elke nieuwe kandidaat moet opleveren:
1. Een native 256×224 wereld- én stadsproef, op normale cameragrootte en exacte 4× vergroting, plus de relevante assets op native grootte.
2. Gedeelde palette-banken met daadwerkelijke tile-/spritebank-ID's, transparantie-index, 8×8 cellen en 16×16 metatiles; spriteframes met anker/richtingsmetadata.
3. UI-proef met originele parchment frames, typografie, verifieerbare afmetingen en lay-out.
4. Automatische validatie van art manifest (validator.py) én handmatige visuele toets naast referenties. Behoud vorige speelbare versie tot artistieke akkoord; pas daarna integreren, route-/collision- en touch-/toetsenregressies draaien. 
5. Rapporteer afwijkingen eerlijk. Geen nieuw onderzoek of stijlkeuze in plaats van uitvoering.

## 5. Bronregister

De zeven door gebruiker aangeleverde screenshots van de specificaties: [IMG_9035.png](https://chatgpt.com/library?file_id=libfile_02b064d480bc8191afd81931680d4dc0), [IMG_9036.png](https://chatgpt.com/library?file_id=libfile_dd99e65219d48191a8c41b4d1a715e2d), [IMG_9037.png](https://chatgpt.com/library?file_id=libfile_65287119a49881918f3bc009f57ad4c4), [IMG_9038.png](https://chatgpt.com/library?file_id=libfile_57cb36452c508191ba65abeebb0bd79e), [IMG_9039.png](https://chatgpt.com/library?file_id=libfile_28ae3b2fa0bc8191ac209263795b0b08), [IMG_9040.png](https://chatgpt.com/library?file_id=libfile_e8b2e55bfbd88191b5d8577bdc50bb46), [IMG_9041.png](https://chatgpt.com/library?file_id=libfile_1f278a72e2d481918d9b6160826a9801). Deze zijn gebruikersregels, geen bewezen ROM-meting. Laatste bekende gamebeelden: [stadsbenchmark](https://chatgpt.com/library?file_id=libfile_e5cf41fd092c819185ad3bb447f60cfa), [wereldbenchmark](https://chatgpt.com/library?file_id=libfile_b89e47eb1a708191a95730e65d94a99e).

## 6. Bindende aanvulling: wereld- en havenart

Open [WORLD_TOWN_ART_CONTRACT.md](../WORLD_TOWN_ART_CONTRACT.md) voor de aanvullende W/T-gates (orthogonale wereldaanblik, kust-autotile, 3–4 zeeblauwtinten, 2–3 waterframes, biomen, fog, schepen, 16×16 stad, regionale modules, deuren/signage en dag/nacht). Open ook [WORLD_NAVIGATION_GAMEPLAY_CONTRACT.md](../WORLD_NAVIGATION_GAMEPLAY_CONTRACT.md) bij navigatie, services en simulatie. De nieuwste eisen gelden boven eerdere proefkeuzes; de technische validator.py toetst nog niet alle W/T-gates. Bewaar originele eigen artwork en lever aantoonbare visuele bewijzen vóór integratie.
