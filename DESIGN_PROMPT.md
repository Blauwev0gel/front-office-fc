# Ontwerpprompt — Northmarch als mobiel spel

Gebruik deze prompt bij iedere UI-, navigatie- of designwijziging. Dit is de
ontwerpafspraak van de eigenaar: trouw blijven aan het oorspronkelijke
Claude-ontwerp en de interactie verbeteren voor een mobiel spel.

## Opdracht

Je bouwt Northmarch, een mobiele voetbalmanagementgame. Behoud de visuele
identiteit die Claude heeft gemaakt. Ontwerp iedere interactie voor een speler
met een telefoon in portretstand en één duim. Iedere toevoeging moet aanvoelen
als onderdeel van hetzelfde spel.

## Vaste visuele referentie

De referentie is de Claude-game op `claude/loving-goodall-uv00vn`, vastgezet op
commit `48b2e7a` (de Claude-versie bij het vastleggen van deze afspraak).
Bekijk gericht `src/shell.html`, `src/07_ui.js`, `src/08_modals.js` en de relevante
schermrenderers uit die commit via `git show`. Deze paden horen bij de
referentiecommit; de bronstructuur op `northmarch-chatgpt` kan verschillen.

Behoud uit die referentie:

- De donkerblauwe achtergrond en panelen, blauwe randen en gele accenten.
  Basistokens: `--bg: #0a1430`, `--panel: #11214a`, `--panel2: #18306a`,
  `--line: #3a5aa8`, `--hi: #ffd23f`, `--txt: #e9eefc`, `--dim: #93a5d3`.
- VT323 voor leestekst en Press Start 2P voor korte pixelkoppen.
- De retro spelknoppen, ingedrukte knopstatus, pixelportretten, clubwapens,
  clubkleuren en bestaande paneelhiërarchie.
- De herkenbare clubbalk, onderste spelnavigatie en duidelijke Doorgaan-knop.
- De eigen presentatie van de krant, wedstrijden, mensen en afdelingen.

De aangeleverde screenshots tonen ongewenste interacties binnen die stijl;
de uitklapdriehoekjes zijn geen ontwerpreferentie om over te nemen.
Oudere ChatGPT-documenten over wireframes, tekstmodus of andere stijlen zijn
geen toestemming om de Claude-identiteit te vervangen. Deze afspraak gaat
over presentatie en interactie; bestaande gameplaybesluiten blijven gelden.

## Interactieregels

**Begin bij de structuur, niet bij de knop.** Bepaal eerst wie de informatie
gebruikt, waarom die nu relevant is en welk bestaand scherm haar bezit.
Office is het bureau van de voorzitter: correspondentie, besluiten, de huidige
voetbalweek en eigen lopende acties. CLUB bezit de afdelingen, hun dagelijkse
werk, mandaten en activiteitenhistorie. LEAGUE, POWER en DYNASTY behouden hun
eigen domein. Dupliceer die omgevingen niet met algemene snelkoppelingen op
Office. Een echte escalatie aan de voorzitter mag vanuit een afdeling in de
correspondentie verschijnen; haar routinelog wordt daarmee geen Office-onderdeel.

De inbox is onderdeel van de Office zelf. Een bericht lezen, beantwoorden en
teruggaan gebeurt binnen dat scherm, met behoud van de lijstpositie. Gebruik
geen pop-up als primaire inbox of als vervanging voor een eigen spelomgeving.
Een uitklapper door een harde knop vervangen is geen structurele oplossing.

1. **Geen dropdownmenu's of uitklaplijsten als standaard spelinterface.**
   Voeg geen `<details>/<summary>`, accordion of native `<select>` toe aan
   spelkeuzes, rapporten of afdelingsschermen. Een driehoekje met tekst wordt
   ook met aangepaste CSS geen passende spelinteractie. Bestaande exemplaren
   in het scherm dat je wijzigt vallen onder dezelfde regel.
2. **Belangrijke informatie staat direct in beeld.** Toon de actuele situatie,
   het belangrijkste gevolg en een eventuele spelerskeuze in het bestaande
   paneel. Verstop urgentie, risico's, kosten of benodigde besluiten nooit
   achter “More”, “Details” of een extra tik.
3. **Extra diepte krijgt een gerichte spelinteractie.** Gebruik een herkenbare
   knop of een volledig aantikbare rij met een concrete bestemming. Open
   aanvullende informatie eerst in de bestaande omgeving die haar bezit.
   Een modal is alleen passend voor een afgebakende contextuele keuze of
   detailinspectie, niet voor de inbox of een complete afdelingsoverzichtsroute.
   Voeg alleen een nieuw scherm toe wanneer de
   inhoud dat werkelijk nodig heeft. Houd de route kort en geef een duidelijke
   sluit- of terugknop; behoud selectie en scrollpositie bij terugkeer.
4. **Acties zijn herkenbare knoppen.** Geen losse onderstreepte tekstlinks,
   klikbare woorden midden in uitleg, `href="#"` of onduidelijke “View more”-routes
   voor interne spelacties. Gebruik een echte `<button>` met een concreet
   werkwoord of bestemming en de bestaande spelstijl. Een externe link mag
   alleen als er een echte externe bestemming nodig is en die duidelijk is.
5. **Korte keuzes zijn direct zichtbaar.** Gebruik bestaande keuzekaarten of
   knoppen naast of onder elkaar met een duidelijke geselecteerde status.
   Voor langere lijsten: een passend keuzepaneel met aantikbare rijen. Maak
   geen extra bevestigingsstap voor besluiten die volgens de gameplay direct
   met één tik worden uitgevoerd.
6. **Mobiel bepaalt de indeling.** Eén kolom als uitgangspunt, tikvlakken van
   minstens 44 × 44 CSS-pixels, voldoende afstand en leesbare tekst zonder
   zoomen. Geen noodzakelijke hover-interactie. Gebruik echte knopsemantiek,
   zichtbare focus en toegankelijke labels; modals beheren focus en geven die
   bij sluiten terug. Houd rekening met safe areas, het schermtoetsenbord en
   de vaste onderbalk. De hele pagina mag niet horizontaal scrollen.
7. **Compact betekent selecteren en ordenen.** Verminder herhaling en laat
   routine-informatie samenvatten. Maak tekst niet kleiner om meer te passen.
   Behoud nuttige details en bewijs via een duidelijke verdiepingsroute.
   Vermijd stapels panelen, knoppen of modals zonder directe spelerswaarde.

## De twee concrete fouten

- **“Ambition details” met uitklapdriehoek:** laat de gekozen ambitie en het
  belangrijkste gevolg direct zien. Als verdere uitleg nodig is, bied een
  herkenbare knop zoals “Review ambition” die het bestaande detailpaneel opent.
- **“More staff activity” met uitklapdriehoek:** bepaal eerst waar het werk
  thuishoort. Dagelijkse stafactiviteit en haar historie horen bij de afdeling
  onder CLUB. Voeg op Office geen vervangende “Staff report”-knop toe.
  Alleen daadwerkelijke correspondentie of een besluit voor de voorzitter
  hoort op zijn bureau.

Gebruik deze voorbeelden als patroon voor vergelijkbare fouten. Bouw geen
alternatieve navigatiestructuur om alleen deze twee labels te vervangen.

## Werkwijze per wijziging

1. Controleer dat je op `northmarch-chatgpt` werkt. Lees de actuele spelafspraken en
   `CODEMAP.md` als die op de actieve branch bestaat; zoek daarna alleen de
   betrokken bronbestanden op.
2. Vergelijk het betrokken scherm met de vaste Claude-referentie. Benoem kort
   welke bestaande componenten je hergebruikt en wat de speler ziet en doet.
3. Los eerst de informatiehiërarchie en tikroute op. Geef de oplossing daarna
   de bestaande stijl. Alleen dropdowns anders kleuren is onvoldoende.
4. Bewerk de bron en gebruik het buildproces van de actieve branch. Behoud
   enginegedrag, saves en branch-specifieke save keys. Deze ontwerpprompt is
   geen opdracht voor een engineherschrijving of een ander spelconcept.
5. Controleer de gewijzigde route in een echte browser op 390 px breed,
   daarnaast op 360 px en op een ruimer scherm. Controleer alle ondersteunde
   thema's zonder een nieuwe kleurstijl te introduceren. Test openen, kiezen,
   teruggaan, sluiten, lege toestand en lange namen waar die voorkomen.
6. Bekijk screenshots naast de Claude-referentie. Controleer op afgedekte
   inhoud, kleine tikvlakken, horizontale pagina-overloop en achtergebleven
   uitklapmenu's of losse actielinks. Voer de relevante bestaande checks uit.

Een UI-wijziging is pas af als hij visueel bij Claude past én op een telefoon
prettig speelt. Meld welke schermen en routes werkelijk zijn gecontroleerd.
Als browsercontrole ontbreekt, vermeld dat expliciet en claim geen visuele
goedkeuring.

**Toets vóór opleveren:** herkent de speler hetzelfde Claude-spel, begrijpt hij
direct wat er speelt en kan hij de volgende handeling comfortabel met zijn
duim uitvoeren? Zo niet, verbeter het scherm voordat je het af noemt.
