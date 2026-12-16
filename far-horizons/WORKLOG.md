# Far Horizons — werklog

Nieuwste bovenaan. Zie [AGENTS.md](AGENTS.md) voor het protocol en [ASSET_REGISTRY.md](ASSET_REGISTRY.md) voor de bronnen.

## 2026-12-16 — Terug naar V0.7, kapitein uit de animatiespec

**Opdracht (gebruiker):** speelbare build terugzetten op V0.7 en daarna alleen de kapitein aanpakken met de goedgekeurde bron. Geen nieuw ontwerp.

**Contextcheck:** `far-horizons/AGENTS.md` en `ASSET_REGISTRY.md` gelezen op branch `far-horizons-playable-art`, commit `654e74d`. Geopend en bekeken: `references/approved-mockups/extracted/03-animation-spec.png`, `references/sprite-sheets/Far Horizons SNES Sprite Reference Sheet.png`, de feedbackbeelden `image(20261216-174740).png` en `image(20261216-184523).webp`, en renders van V3, V0.7 en V0.9.

**Basis:** `playable-art/index.html` is exact teruggezet naar V0.7 (`23a32ff`). V0.9 blijft alleen als archief in `playable-art/v09/` en `ART_DIRECTION_V09.md`.

**Wat er veranderd is (alleen de kapitein):**
- **Bron:** `03-animation-spec.png`, tabel "Spelerpersonage". Rijen Zuid, West, Oost en Noord, kolommen frame 0 (stil) en 1 tot 3 (lopen). Gemeten tabellijnen: x = 120/228/337/445/554 en y = 180/271/362/454/552.
- **Gemeten bronframes:** ongeveer 45 × 72 posterpixels. De NPC's in dezelfde poster zijn ongeveer 40 × 66. De poster noemt "16 × 16", maar de getekende figuur is 5:8 en past niet in 16 × 16 zonder vervorming of afsnijden. Daarom is gekozen voor dezelfde actorschaal als de NPC's in de game. Die zijn in V0.7 16 px hoog, dus de kapitein wordt 72/66 × 16 ≈ 18 px. Factor 4, cel **12 × 18**.
- **Methode:** de poster heeft geen echt pixelraster (gemeten: geen periodieke structuur). Elk 4×4-blok neemt daarom de meest voorkomende kleur uit de bron. Gekozen wordt een werkelijk bestaande bronpixel, zonder middeling, zonder bilineair filter en zonder vrij gekozen palet. De bijna-zwarte contour uit de bron blijft behouden als die ten minste 30% van een blok vult. De posterachtergrond (0,10,28) wordt transparant. Er is niets bijgetekend.
- **Anker:** het voetanker zit onderaan in het midden van de figuur, met één vast venster per rij. Daardoor blijven de bob en de pas zoals ze in de bron staan.
- **Game:** `heroWalk` is vervangen door `captain/captainWalk.png` (48 × 72, 4 × 4 cellen, rijen omlaag, omhoog, rechts, links, zoals V0.7 ze leest). Alleen `drawHero` tekent nu 12 × 18 met voet op (x, y). Beweging, collision, NPC's, schip en scènes zijn ongewijzigd.
- **Reproduceerbaar:** `python3 far-horizons/playable-art/captain/integrate_captain.py` maakt vanuit de V0.7-HTML byte-identiek dezelfde `index.html` (gecontroleerd met md5). Celcoördinaten per frame staan in `captain/captain-spec-order.json`.

**Visueel getoetst** (beelden in `playable-art/captain/evidence/`):
- `source-vs-atlas.png`: bron naast het nieuwe atlas.
- `town-before-after.png`: V0.7 boven, nieuw onder, op native resolutie ×4.
- `walk-before-v07.png` en `walk-after.png`: echte game-frames tijdens lopen in vier richtingen, plus stilstand.
- Bekeken op native 256 × 224, op desktopvergroting en op iPhone 13-emulatie. Dat is scherp, want het canvas gebruikt `image-rendering: pixelated`.
- Alle kamers (haven, markt, werf, gilde, taverne, paleis, district) zijn met de kapitein gerenderd.

**Functioneel getoetst:** hetzelfde deterministische invoerscript is in de oude V0.7 en de nieuwe build gespeeld. Het dekt: aanvaren met toetsen, aanmeerdialoog, stad, lopen, A-interactie, winkel en balie, en alle zeven kamers. De toestand (scène, x/y, richting, goud, wijn, dialoog, menu, haven, quest) is op alle 16 meetpunten identiek, zonder JS-fouten. De V0.9-regressietest is niet gebruikt, want die test V0.9-specifieke functies (`terrainWalk`, `sceneMaps`).

**Resterende afwijkingen (niet in deze opdracht opgelost):**
- In de bron zelf verschillen de vier Zuid-frames en de vier Noord-frames weinig van elkaar. De loopbeweging naar voren en naar achteren is daardoor subtiel. Dat komt uit de bron en is niet aangevuld.
- De kapitein is 18 px hoog en de V0.7-NPC's 16 px. Dat volgt de verhouding in de poster. De NPC's zelf zijn nog V0.7. Hun zij- en achteraanzichten zijn ingekleurde varianten van een andere held-sprite en niet uit de NPC-bron. Dat moet een volgende, aparte stap worden.
- De titelbalk zegt nog "V0.7 · Living Ports".
- `image(20261216-184523).webp` (in de registry "afgewezen render") toont dezelfde stad als V0.7, wazig opgeschaald. Aangenomen is dat de afwijzing de scherpte en de kapitein betrof, niet de stadsillustratie. Dat is nog niet bevestigd door de gebruiker.

**Gepubliceerd en geverifieerd:**
- Commit `157a4b2`, speelbare link: https://raw.githack.com/Blauwev0gel/front-office-fc/157a4b2d6f78e4b262b53c1d25919caf9c04ce6e/far-horizons/playable-art/index.html
- rawgithack toont eerst een tussenpagina; klik op "Open the page".
- De opgehaalde HTML is byte-identiek aan de lokale build (md5).
- Getest in iPhone 13-emulatie met echte aanraakbediening: D-pad rechts ingedrukt houden laat het schip aanvaren, A twee keer drukken bevestigt het aanmeren en opent de stad, D-pad links laat de kapitein lopen. Bij loslaten blijft de kapitein stil in de linker stilstandpose (rij 3, frame 0). Er waren geen JS-fouten.
