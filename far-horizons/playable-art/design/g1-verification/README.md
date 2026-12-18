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
