# Far Horizons — bindend wereld- en havenontwerp
Status: gebruikersspecificatie 2026-12-17, aanvulling op [SNES_ART_UI_CONTRACT.md](snes-contract/SNES_ART_UI_CONTRACT.md) en [SNES_VISUAL_RESEARCH.md](SNES_VISUAL_RESEARCH.md). De eigen originele Far Horizons-designs zijn de visuele basis. Geen kopie van benchmarkassets, stadsplattegronden of schermcomposities. De nieuwe regionale bouwset-eis vervangt het eerdere verbod op nieuwe regionale stijlvarianten als zelfstandig experiment: zes bouwfamilies binnen één goedgekeurde visuele grammatica, geen zes nieuwe art directions.

## W — Wereldoverzicht / tileset (bindend)
| ID | Regel | Acceptatie |
|---|---|---|
| W01 | Orthogonaal 90° bovenaanzicht; geen isometrische kaart. 16×16 metatile, opgebouwd uit vier 8×8 hardwaretiles. Render 256×224. | 16×14 metatiles zichtbaar, integer pixelposities, nearest-neighbor; geografie/collision los van art. |
| W02 | Kust-autotiling met vaste rand-, buitenhoek- en binnenhoektegels, inclusief diagonale aansluitingen. Donkere kustcontour 1–2 px; lichtblauwe/witte branding 2–3 px aan de waterzijde. | Test alle geldige buurmaskers, bochten, baaien, eilanden, kanaaltjes en aansluiting bij havens; geen naad, dikke gouden blokrand, schuim op land, zachte alpha of dichtgesmeerde vaarroute. |
| W03 | 3–4 blauwtinten voor zee, inclusief diep kobalt, azuur ondiep water en cyaan/lichte golfaccenten; gecontroleerd contrast. | Tel de daadwerkelijk toegewezen waterkleuren over het open-water/ondiep-water patroon; lichte accenten blijven schaars. Geen vijfde blauwe toon in de zeeprint. RGB555 en gedeelde bankregels blijven gelden. |
| W04 | Zee en brandingsrand: herbruikbare 2–3 frame cycli met subtiele horizontale golfclusters. | Animeer alleen indices/tiles, kustmasker blijft gelijk; over 4×4 aangrenzende metatiles geen flikkering of zichtbare naden; camera beweegt onafhankelijk. |
| W05 | Biomen: modulaire 16×16 symbolen op rustige doorlopende grond: groene vlakte, bergketen met rechts/onder schaduw, loofboom, palm, gele woestijn. | Controleer herhaling, geclusterde vegetatie, lege ruimtes en samenhang; bepaal biome uit werelddata, niet willekeurig per render. Gebruik bronvormen; geen simpele code-iconen. |
| W06 | Onverkend gebied: egale perkamentgrijs/beige harde rand, onthulling per 16×16 metatile bij passage. | Fog is afzonderlijke kaartlaag, onthulde tiles blijven in save; verborgen gebieden verklappen geen onbekende havens in route UI. Fog wijzigt geen land/zee-collision. Lokale navigatie moet veilig mogelijk blijven; beoogde onthullingsradius nog te tunen. |
| W07 | Schepen: leesbaar 3/4 aanzicht, zichtbare romp en bolle zeilen; 16×16 normal, 16×24 hoge mast (composiet). Crème/witte zeilen, bruine romp, donkere 1px buitensilhouetlijn voor contrast. | Originele silhouetten; waterlijnanker constant; inspecteer alle headings, stilstand en beweging. Voorkom geforceerd uniform 16×24 en afsnijden; 2×2 hardwaretiles (niet 2×2 metatiles) voor standaard 16×16. |

## T — Havenstad (bindend)
- T01. Stadskaart 16×16 logische metatiles = 256×256 px; op 256×224 viewport is 32 px verticale scroll nodig om hele kaart te bereiken. Straten, pleinen en water grondplan 90°; gebouwen, muren en bomen frontale 3/4 RPG-projectie met zichtbaar dak, geen isometrisch raster. Ze moeten vrij beloopbare routes hebben, niet alleen een afbeelding zijn.
- T02. Gebouwen modulair: afzonderlijke muur-, dak-, vloer-, raam-, deur-, signboard-, overhang- en voorgrondtiles. Dezelfde visuele schaal als de originele eigen bron. BG1 grond en gevel; BG2 dak/voorgrond met correcte diepte; OBJ personages. Een plaatje met ingebakken personen of een volledig ingeknipt stadsbeeld is niet voldoende. Elk gebouw legt collision, footprint, deuranker, service-id en renderprioriteit vast.
- T03. Deuropening: donkere hoog-contrast 8×12 of 8×16 px, direct aan beloopbare straat. Uithangbord 16×16 px boven/naast ingang, duidelijk eigen silhouet per functie. Niet afhankelijk van tekstlabels. De deurpositie en interactiehitbox exact overeen laten komen.
- T04. Iedere reguliere haven raakt aan water onder, links of rechts van de stadskaart; modulaire kade, houten steigers, meerpalen en 16×16 afgemeerde schepen. Havenuitgang aan het water verbindt met dezelfde berth in werelddata. Geen decoratieve onbereikbare deur.
- T05. Dag/schemer/nacht: dezelfde indexgeometrie, CGRAM-achtig RGB555-paletwissel. Dag warm/helder, schemer amber/oranje met diepere paarsbruine schaduw, nacht koel indigo. Gereserveerde raamlamp- en lantaarnindices warm geel/oranje bij open gebouwen (met name herberg en taverne); lampstatus volgt echte openingsuren. Gesloten ingang blijft herkenbaar, UI niet verduisterd. Geen globale transparante tint als substituut voor indexwisseling.
- T06. Zes regionale visuele families, ieder met eigen muurtextuur, dakvorm, wegmateriaal, begroeiing. Eén dominante familie per haven, met historisch onderbouwde lokale variaties; geen uniforme Europese stad of enkel een kleurfilter.

| Familie | Bouwtaal |
|---|---|
| Noord-Europa | Vakwerk, spitse rode/blauwe leien daken, grijze kasseien, loofbomen. |
| Zuid-Europa/Mediterrane regio | Crèmewit stucwerk, terracotta daken, zuilengalerijen, cipressen. |
| Midden-Oosten/Noord-Afrika | Zandkleurige leem/steen, platte daken, koepels, bogen, dadelpalmen. |
| Sub-Sahara-Afrika en Amerika (dorpsbouwset) | Hout/leem/riet, onverharde paden, tropische vegetatie waar passend. Niet alle Afrikaanse of Amerikaanse steden zijn dorpen: bijvoorbeeld grote handelscentra krijgen historisch passende steengevels of eigen lokale modules. |
| India/Zuidoost-Azië | Oker/rood, versierde steen, trapsgewijze daken; variëren per lokale bouwtraditie. |
| Oost-Azië | Hout, pagodeachtige daklijnen met opkrullende randen, passende lantaarns; onderscheid Chinese/Japanse lokale architectuur. |

De regionale indeling is een art-productiebudget, geen historische classificatie. Indien oorspronkelijke eigen bron ontbreekt voor een regio: maak eerst een gerichte bronstudie en vraag/verkrijg goedkeuring voor nieuwe originele modules, niet de huidige goedgekeurde richting vervangen. De nieuwe screenshots tonen de laatste Oost-Azië-regel gedeeltelijk; lantaarns zijn als praktische aanvulling opgenomen.

## T07 — Functies herkenbaar maken
Gebruik originele, zelf ontworpen 16×16 borden als universele visuele taal. Voorstel symbolen conform aangeleverde functiecategorieën: anker (haven), balans (markt), scheepsgereedschap (werf), beker (taverne), bed (herberg), boek/rol (gilde). Eventuele overige bestaande diensten behouden. De bijbehorende gameplay staat in [WORLD_NAVIGATION_GAMEPLAY_CONTRACT.md](WORLD_NAVIGATION_GAMEPLAY_CONTRACT.md). Voorraadpost en ontdekkingsnederzetting krijgen onderscheidbare marker; geen volledig stadsgebouwenset voor een bevoorradingspost.

## Nieuwe acceptatiegate vóór runtime
1. Laat bron, vorige runtime en kandidaat naast elkaar zien; native 256×224 en exact 4× (niet posterverkleining).
2. Toon aparte kusttiles (alle buren), naadloze zee 2–3 frames, biomenset, fog vóór/na en schip in 4–8 echt getoetste richtingen; test over meerdere opeenvolgende schermen.
3. Toon één volledige oorspronkelijke stad als modulaire 16×16-metatilekaart met werkende straat- en deurankers, bordenset, kade en dag/schemer/nacht. Ga pas daarna naar zes families en alle havens.
4. Automatische SNES-manifestvalidatie plus aanvullende meetchecks W/T; visuele inspectie blijft afzonderlijke gate. Alleen na gebruikersgoedkeuring echte runtime-integratie, navigatie-, touch-, collision-, deur- en service-regressies.
5. Bron-native kandidaat commit 6026f8d51ec774039276de6e2d0c705b94d851c0 is niet conform W03 (5 zeekleuren) en is geen herbruikbare kustatlas of echte stad. Ontbrekende W/T-gates betekenen niet geslaagd. Bewaar de brongetrouwe composities en verbeter de materiaal-/objectisolatie in plaats van een vrije herinterpretatie.
