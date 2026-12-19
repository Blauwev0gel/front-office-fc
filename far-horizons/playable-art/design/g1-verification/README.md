# G1 — verificatie van de eerste betekenisvolle reis

**Status:** G1-functionaliteit (commit `d40a86f`, door een eerdere sessie geïntegreerd) is getoetst tegen [GAMEPLAY_INTEGRATION_ROADMAP.md](../GAMEPLAY_INTEGRATION_ROADMAP.md) §4/§5/§7. Deze stap voegt **geen nieuwe gameplay of art** toe: alleen bewijs, bijgewerkte regressietests en één prestatie-fix in de routeplanner. Geen artistieke goedkeuring geclaimd.

## Wat is getoetst (allemaal in de echte `index.html`)

| Eis (roadmap) | Test | Resultaat |
|---|---|---|
| Normal-speed rondreis met zichtbare voor/na ledger, hold en tijd | `tests/test-g1.cjs` (S1) + `tests/test-g1-browser.cjs` | PASS — Lisbon→Cadiz 2,04 d, Cadiz→Lisbon 5,59 d (tegenwind, 2 stormen). Browser: bureau→aankomst alleen met toetsen, 52 echte seconden |
| Geen vrije doorvaart / niet oneindig varen | S5 in `test-g1` | PASS — waarschuwing bij vertrek, na 3,0 d zonder voorraad "Expedition lost"; klok staat daarna stil, geen gratis aanvulling |
| Voorraadbehoud | `test-g1` | PASS — water verbruikt = bemanning × zeeminuten (exact), voedsel idem × rantsoen |
| Gedeelde hold: proviand vs. lading | `test-g1` | PASS — volle hold blokkeert inkoop van wijn |
| Verborgen kennis | `test-g1`, `test-world` | PASS — alleen 3 bekende havens in lijst; ≥100 onbekende havens niet routeerbaar; geen naam-lek in menu's |
| Ontdekking/survey (S2) | `test-g1` | PASS — charter, 12 nieuwe tegels, kaart groeit (+21), rapport eenmalig 90g / 8 fame |
| Opslaan/laden midden op zee | `test-g1` + browser reload | PASS — minuut, positie, voorraad, kaart exact; echte page-reload hervat de koers |
| Herhaalbaarheid | `test-g1` | PASS — identieke invoer ⇒ identieke eindstaat |
| Geografie: alle 109 ankers | `test-world` | PASS — BFS over watermasker; vijf volledige reizen op de gedeelde klok |
| Bestaande stad/NPC/deuren/diensten/handel/toetsen/touch | `test-nautical`, iPhone 13 | PASS |

## Gevonden en opgelost
- **Routeplanner:** A* rekende per buur `propulsion()` opnieuw uit (met `new Date()`), en had een limiet van 250k knopen. Amsterdam blokkeerde de pagina ~2,6 s; Lisbon→Veracruz gaf zelfs met volledige kaart `null` ("No charted safe course"). Fix: snelheidscache per sectorkolom/rij/richting (zelfde kostenmodel, zelfde routes Porto 44 / Cadiz 70 cellen), verouderde heap-items overslaan, limiet 4M. Amsterdam nu 0,43 s (VM) / 98 ms (browser); Veracruz gevonden.
- **Tests:** `test-nautical` en `test-world` gingen uit van de pre-G1 start op zee en alwetende routes; bijgewerkt naar G1 zonder dekking te verminderen. VM-harness kreeg in-memory `localStorage`.

## Open punten (eerlijk)
- Alwetende planning over hele oceanen blijft traag (Goa→Maynila ~14 s): voor spelers pas relevant als hun verkende kaart oceaanbreed is (G6-schaal). Test gebruikt daar een QA-waterpad.
- **Visueel (niet aangepast, vraagt goedkeuring):** onbekend gebied als grote egale perkamentvlakken met harde randen; bitmapfont mist `-` en `*` ("ETA 1.6·2.5d", "Lisbon +").
- Water is gratis (alleen ruimte); prijzen hangen nog aan haven-index (`port%12`) — G2-onderwerp.
- `tests/test-overworld.cjs` faalde al vóór G1 (ouder wereldformaat), ongewijzigd.
- Menselijke playtest door de gebruiker (roadmap §7 "Human loop") is nog niet gedaan.

## Update — vaartempo en stuurgedrag (na feedback "de boot beweegt als een slak")

Gemeten probleem: sinds G1 liep er 1 speelminuut per frame. Het schip haalde 3–8 px/s op het scherm (vóór G1: ~168 px/s); een speldag duurde 24 echte seconden.

Wijzigingen (alleen tempo en besturing; art, kaart, voorraadregels en kostenmodel van de planner zijn gelijk gebleven):
- **Tempo:** `FH_G1.minutesPerFrame = 12`. Per frame worden 12 losse speelminuten doorgerekend, zodat botsing, voorraad en weerwachten exact per minuut blijven. Een speldag duurt ~2 s; het schip haalt 44–100 px/s, afhankelijk van de wind.
- **Geplande koers:** de resterende afstand loopt binnen een minuut door over de waypoints, dus geen snelheidsverlies per cel.
- **Koers houden:** één tik of toetsaanslag zet de koers; het schip blijft varen tot de kust, **B** ("Sails lowered") of een nieuwe richting. Werkt ook bij een tik korter dan één frame. Stilliggen op zee laat de klok niet lopen.
- **Kust:** komt het schip minder dan 30% van de bedoelde afstand vooruit, dan gaan de zeilen omlaag in plaats van eindeloos langs de kust te schuiven.
- **Balans:** kruisen tegen de wind ×0,70 (was 0,53), windstilte ×0,30 (was 0,15), minimum 0,8 kn. Stormwaarschuwing alleen als de zeilen niet gereefd zijn.
- **Havenaanloop** (lokale zee-scène): 25 → 45 px/s.

Resultaat: Lissabon→Cadiz blijft ~2 speldagen (voorraad en balans intact), maar kost nu ~5 s varen (browser-run inclusief menu's: 52 → 10 s). Een tik op iPhone 13 zet de koers (50 px/s tegen de wind in) en B stopt het schip. `test-g1` bevat nieuwe asserties voor tempo, koers houden, B-stop, kuststop en routesnelheid. [Vaar-frames](sailing-pace-strip.png).

## Update 2026-12-19 — zeilen v2 op basis van het manual

De gebruiker uploadde het manual; de zeilhoofdstukken zijn gelezen (zie [VOYAGE_EXPLORATION_RESEARCH.md](../VOYAGE_EXPLORATION_RESEARCH.md#update-2026-12-19--manual-opnieuw-gelezen-gebruikersupload-en-zeilen-v2)). Toegevoegd, met eigen getallen en zonder nieuwe art:
- **Scheepsprofiel** Caravel (power 62, tacking 72, min. bemanning 8). De startsnelheid blijft gelijk: 5,6 kn.
- **Lading:** leeg 6,4 kn, start 5,6, vol 5,1.
- **Bemanning:** onder het minimum (6 van 8) vaart het schip 4,1 kn.
- **Dagen op zee** in de HUD. Scheurbuik na 50 dagen; onder 20% gezondheid sterft bemanning. Een havenbezoek reset de teller en geeft +10 gezondheid.
- **Go ashore** aan elke kust buiten havens: water zoeken (6 u, de kans hangt af van het landschap), reparatie met hout (4 u, +10) en schuilen (8 u, geen stormschade). De stormwaarschuwing biedt "Shelter ashore" aan.

Tests: `sailingV2` in `test-g1` (lading, bemanning, scheurbuik, water zoeken, reparatie, schuilen, reset bij havenbezoek) plus `tests/test-shore-browser.cjs`. [Schermen](sailing-v2-shore.png).

## Update 2026-12-19 — bevoorraden opnieuw opgebouwd

Feedback: "het laden van een schip met voorraden werkt niet goed". Vastgestelde problemen in het oude scherm:
- je kon maar één vat per druk laden, en elke druk kostte 15 minuten;
- binnen het menu kwam geen terugkoppeling;
- het ruim toonde niet waaruit het bestond;
- je zag niet wat een aankoop opleverde;
- uitladen leverde zonder waarschuwing niets op;
- er was geen koppeling met de reisschatting;
- water was gratis;
- de markt toonde het ruim onafgerond ("8.912").

Nieuw:
- **Provisions** toont het ruim (gebruikt/vrij/goud), voedsel en water in vaten = dagen, hout, lading en bemanning, en de laatste actie.
- **Hoeveelheid kiezen** met ◀ ▶ (toetsenbord, ook ingedrukt houden, en D-pad). Je ziet de kosten, de voorraad in dagen erna, het ruim en goud erna, en het maximum met de reden ervoor (ruim of goud). Daarnaast zijn er **Max** en **Confirm**.
- **Stock for days:** voedsel en water in één keer, aangevuld tot N dagen voor de huidige bemanning en het huidige rantsoen.
- **Stock for this trip** in het reisplan: het aantal dagen staat al op de verwachte reisduur plus 1 dag. Daarna ga je terug naar het plan, en als je al genoeg hebt, verschijnt de melding "Already stocked".
- **Uitladen** krijgt een eigen scherm, tegen halve prijs terug.
- **Prijzen:** water kost 1g per vat in de haven en blijft gratis via een bron aan de kust. Voedsel kost 4g in Lissabon en 6g elders, hout 8g.
- **Tijd:** één transactie kost 15 minuten, ongeacht de hoeveelheid.

Tests: `provisioning` in `test-g1` (toetsenbord ◀ ▶, D-pad, kosten/tijd, maximum door ruim en goud, terugbetaling bij uitladen, bevoorraden voor de reis zonder risicowaarschuwing). Bestaande scenario's zijn naar het nieuwe scherm omgezet. Browser: `tests/test-provision-browser.cjs`. [Schermen](provisioning-screens.png), [reisplan](provisioning-trip.png). Nog open: het bitmapfont mist `-` (toont `·`).
