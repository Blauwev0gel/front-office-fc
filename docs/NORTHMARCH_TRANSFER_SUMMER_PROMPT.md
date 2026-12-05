# Prompt voor de volgende ontwikkelaar: de transferzomer als vergadering

Je werkt aan **Northmarch**, een spel over het besturen van een voetbalclub. Het hele spel staat in één bestand: `playtest/chatgpt.html`. Repo: `Blauwev0gel/front-office-fc`. Begin vanaf de laatste `main`, met PR 1–5 en het driejarige strategisch plan. Maak een eigen branch.

## Lees eerst (verplicht)
1. `AGENTS.md`, daarna `docs/NORTHMARCH_GAME_CONSTITUTION.md` en de matrixrijen voor transfers/recruitment, meetings/work, *Home / inbox* en *Season plan / AGM → Ambitions* in `docs/NORTHMARCH_SYSTEM_MATRIX.md`.
2. `docs/NORTHMARCH_PLAYABLE_GAME_BRIEF.md` (de loop: Ambition → Plan → Act → The club works → Outcome) en `docs/NORTHMARCH_THREE_YEAR_STRATEGIC_PLAN.md` met `docs/NORTHMARCH_STRATEGY_ARCHITECTURE.md`.
3. `docs/NORTHMARCH_VALIDATION.md`.

## Wat de eigenaar zag
Week 1, 1992/93. In de inbox staat het bericht **"Transfer window open"** (afzender Club office, Director of Football "Not yet established"):
- "5 suitable goalkeepers found; the cheapest wants £70/wk. Blocked: the club is losing £172/wk, so Finance clears £0/wk."
- "Budget left £8.0k."
- "Still looking: Goalkeeper (starters below the level we need); Defender (starters below the level we need)."

Daaronder staat het blok "Department now", met Recruitment focus *Proven quality*, Selling policy *Sell surplus*, Authority *Acts on its own* en Workload 0/1.

Het oordeel van de eigenaar: *"Dit moet visueel tot leven komen: hoe staat het team ervoor, wat vinden de afdelingen, waar gaan ze hun focus leggen? Dit hoort een meeting te zijn, voor een belangrijke beat: de transferzomer."*

## Diagnose (controleer dit zelf in de code)
**1. Eén moment is over vijf losse plekken verdeeld.** Bij de start van de zomer krijgt de speler in week 1:
- `deskSeasonBriefing()` (rond regel 7906): "Season briefing", tekstregels per afdeling;
- `deskWindowTick()` (rond regel 7921): "Transfer window open", het bericht hierboven;
- `deskAsk('summer')` (rond regel 8008): "Transfer summer: your direction", met de keuze voor prioriteitspositie of recruitment focus;
- vaak ook `deskAsk('unblock')` ("We cannot sign a …": loonbudget verhogen / eerst verkopen / binnen onze middelen) of `deskAsk('scout')` ("We do not know the market").

En in **week 2** opent de werkvergadering *Pre-season planning* (`cwOpenMeeting`, met `CW_MEET_WEEKS=[2,18,34]`). Die heeft het gap-item "Who plays …?", met standpunten van de DoF, Youth en Finance (`cwAgendaV2`, rond regel 10443, en de wrapper rond regel 10895).

Dat is dezelfde beslissing, in vier inbox-items en een vergadering een week later.

**2. Het echte conflict staat als een bijzin in een opsomming.** De DoF heeft vijf keepers gevonden, Finance blokkeert omdat de club verlies maakt, en de focus staat op *Proven quality* met £8k budget. Dat zijn drie standpunten die met elkaar botsen, maar niemand zegt iets, niemand stelt iets voor, en er is geen keuze.

**3. Er is niets te zien.** Er is al een visueel recruitmentkantoor:
- `dofBoardReport()` met `ro-pitch` "SQUAD DEPTH", `dofDepthChart()`, `ro-metric` en `ro-brief`;
- de reden per behoefte: Lacks depth / Quality gap / Contract risk / Ageing starters.

Toch krijgt de speler op het beslismoment alleen tekst te zien.

**4. De afzender klopt niet.** "Director of Football — Not yet established" stuurt toch een rapport. Bij een kleine club zonder DoF moet duidelijk zijn wie er spreekt: de manager, of de voorzitter zelf.

**5. De zomer hangt niet aan wat de club wil worden.** De strategie (bijvoorbeeld Homegrown) en de seizoensdoelen komen in de transferbeslissing niet terug.

## Opdracht: één vergadering "Transfer summer"
Bouw de start van de zomertransferperiode om tot **één vergadering**, op het bestaande vergadermodel (`cw().meet`, `cwOpenMeeting`, `cwAgendaV2`, `cwDecideItem`, `cwCommit`, `cwMeetingHTML`). Bouw geen tweede vergadersysteem.

### 1. Wanneer en hoe
- De vergadering opent in de **eerste week van het zomervenster** (`SUMMER_WIN`). Ze vervangt de losse items "Season briefing", "Transfer window open", `deskAsk('summer')` en het openings-`deskAsk('unblock'|'scout')`.
- Het gap-item uit *Pre-season planning* verhuist naar deze vergadering. Week 2 wordt geen dubbele vergadering: zoek uit of die vervalt of alleen niet-transferzaken houdt.
- Op Home staat de vergadering in **Needs you**, met de ambitie- of strategiechip. De bestaande regel blijft: niet beslist = de staf handelt naar het mandaat. "Leave it to the staff" is een geldige, gedelegeerde keuze en geen straf.
- Het openingsbericht in de inbox wordt één regel met een link naar de vergadering, niet het hele memo.

### 2. Bovenaan: hoe staat de club ervoor (visueel)
Hergebruik de stijl van het recruitmentkantoor (`ro-*`). Bouw geen nieuwe visuele stijl.
- **Selectie.** Gebruik het opstellingsbord met diepte per linie (`ro-pitch`/`dofDepthChart`). Markeer per positie het niveau van de basisspelers ten opzichte van het benodigde niveau (`squadNeeds`) met de reden (kwaliteit, diepte, contract, leeftijd). Markeer ook academiespelers die dichtbij zijn.
- **Geld.** Toon transferbudget, loonruimte per week, het weekresultaat en wat Finance vrijgeeft (`recruitmentPolicy`, `financeRisk`, `deskEnvelope`). Zet dat in drie of vier `ro-metric`'s, met een rode markering als iets blokkeert.
- **Richting.** Toon één regel met de strategie (jaar n van 3) en de hoofddoelstelling van het seizoen, met de target die deze zomer raakt. Bijvoorbeeld: "Homegrown · year 1 of 3 — first-team graduates 0/3".
- **Waar we gisteren stonden** (vanaf het tweede seizoen): wat er uit het vorige venster kwam, en of de manager tevreden was. Dat zit al in de afsluiting van `deskWindowTick`.

### 3. De afdelingen aan tafel
Per hoofd een compacte kaart met gezicht (`face(p)`), rol, **standpunt** en een concreet voorstel. Gebruik de bestaande `views` met `stance`: buy / promote / neutral, en eventueel sell of wait.
- **DoF** (of de manager als er geen DoF is): de grootste behoefte, wat de markt biedt (aantal gescout, het goedkoopste loon dat past, `deskMarket`), en wat hij voorstelt.
- **Manager**: wat hij nodig heeft om het seizoensdoel te halen. Gebruik zijn eigen filosofie (`phil`) en eerdere ervaringen uit het geheugen.
- **Youth**: wie er klaar is voor een kans, als dat zo is.
- **Finance**: wat er kan, en waarom wel of niet. Bijvoorbeeld "losing £172/wk, so I clear £0/wk".
- Andere afdelingen spreken **alleen als ze echt iets te zeggen hebben**: medisch bij blessures of een oude kern, commercieel bij een publiekstrekker of verkoopdruk, supporters/tradities als die bestaan (`tradOn`).

Waar standpunten botsen, moet dat zichtbaar zijn, met **echte** belangen en geen verzonnen ruzie. Een hoofd dat het niet eens is met de beslissing, onthoudt dat (`addMem`), net als nu.

### 4. Wat jij beslist (een paar agendapunten, geen formulier)
Elk agendapunt voert een **bestaande** actie uit:
- **Prioriteit van deze zomer.** Kies welke positie of behoefte voorgaat. Dit gebruikt de bestaande `summer`-fx `pos:` en `desk().priority`.
- **Hoe we zoeken.** Proven / potential / bargains (`m.man.dof.focus`, met respect voor `boardLocked`). Als de focus niet past bij het geld of de strategie, zegt de DoF of Finance dat.
- **De blokkade**, alleen als die er is:
  - loonbudget verhogen, alleen met bevestiging van Finance;
  - eerst verkopen;
  - binnen onze middelen blijven, dus free agents en de academie.

  Dit is de bestaande `unblock`-logica. Geen automatisch lenen of uitgeven zonder geldige instemming.
- **Scouten**, als de markt onbekend is: de bestaande `scout`-order / `ORDERS.region`, met kosten en duur.
- **Wie speelt er?** Het verhuisde gap-item: kopen, de academiespeler steunen, beide, of het aan de staf laten.

Elke keuze toont kort wat ze kost en wie het uitvoert. De aanbevolen optie (`rec`) komt van de staf en volgt hun eigen belangen, niet de "beste" keuze voor de speler.

### 5. Na de vergadering: het plan voor het venster loopt
- De beslissingen worden **commitments** (`cwCommit`) met eigenaar en deadline (einde van het venster), en ze komen in het verhaal (`ambRecord`/`ambStory` loopt al mee via de `cwCommit`-wrapper).
- De wekelijkse "Transfer desk"-berichten van `deskWindowTick` worden korte voortgangsregels **ten opzichte van het afgesproken plan**: "Priority goalkeeper: 2 targets watched, 1 offer out". Ze verschijnen alleen bij beweging, zoals nu.
- In de deadlineweek en bij de afsluiting verwijst het oordeel (manager tevreden of teleurgesteld; dat bestaat al) naar de afspraken uit de vergadering en naar wie wat deed: jij, de club of de wereld.
- Externe biedingen en verzoeken (`bid`, `transferRequest`, `dofSign`, `shortlist`) blijven echte beslissingen. Ze tonen een korte regel die zegt hoe ze zich verhouden tot het plan van deze zomer.

### 6. Winterperiode
Gebruik voor het wintervenster (`WINTER_WIN`) hetzelfde mechanisme, maar kleiner: alleen agendapunten als er een echte behoefte of blokkade is. Anders volstaat één regel in de inbox. Geen verplichte vergadering zonder inhoud.

## Grenzen
- Geen balanswijzigingen: markt, prijzen, lonen en de kansen bij een transfer blijven gelijk. Geen herschrijving, geen nieuwe parallelle engine, geen nieuw topmenu en geen nieuwe visuele stijl. Hergebruik de bestaande `ro-*`- en `cw-*`-stijlen en de retro, mobile-first stijl. Alles moet op 390 pixels breed passen zonder horizontaal scrollen.
- Het script bevat veel latere wrappers. Zoek altijd de **effectieve** definitie en de echte aanroepers: `cwAgendaV2`, `cwMeetingHTML`, `cwCommit`, `EV.deskAsk.make`/`fx`, `deskWindowTick` en `vHome` zijn al gewrapt of opnieuw toegewezen.
- Random alleen via `rnd()` (geseed). Gebruik in spelcode geen `Math.random` of `Date.now`.
- Geen verzonnen standpunten. Elk hoofd zegt alleen wat uit de staat volgt: markt, geld, geheugen, filosofie, behoeften.
- Een afdeling die niet bestaat, spreekt niet. Laat dan zien wie haar taak overneemt.
- De wereld handelt zelf: andere clubs bieden, kopen en verkopen los van de vergadering.
- Oude saves, ook saves midden in een transferperiode of met een open *Pre-season planning*, moeten laden. Gebruik daarvoor de bestaande `migrate`-wrapperketen.

## Validatie (verplicht, en eerlijk rapporteren)
- **Tests.** Breid `tests/work.cjs` en/of `tests/ambitions.cjs` uit, of maak `tests/transfer-summer.cjs` (gemockte DOM en `new Function`; volg het bestaande patroon). Test minstens:
  - week 1 van het zomervenster opent precies één transfervergadering, en de losse items (briefing, window open, summer, unblock en scout bij opening) worden niet meer apart verstuurd;
  - week 2 opent geen dubbel gap-item;
  - elk agendapunt voert de bestaande actie uit: prioriteit, focus (ook bij `boardLocked`), unblock zonder automatisch geld, scout-order, kopen/steunen;
  - niet beslissen laat de staf naar het mandaat handelen;
  - zonder DoF spreekt de manager, en een niet-bestaande afdeling krijgt geen kaart;
  - de standpunten van Finance komen overeen met `recruitmentPolicy`/`financeRisk`;
  - commitments worden gemaakt, en de weekregels en het oordeel bij de deadline verwijzen ernaar;
  - het wintervenster zonder behoefte opent geen lege vergadering;
  - een oude save midden in een venster laadt.
- Draai alle suites in `tests/*.cjs`. Bekende fout op `main`: in `tests/ux12-gameplay.cjs` faalt "underperforming head surfaces restructure option". Meld die; repareer haar alleen als jouw wijziging haar raakt.
- **Scenario's met seeds, minstens twee seizoenen:**
  - een krappe club die verlies maakt (zoals in de screenshot);
  - een club met ruimte;
  - een club zonder DoF;
  - een speler die alles aan de staf laat.

  Rapporteer per scenario de beslissingen, wat er binnenkwam en vertrok, het oordeel van de manager, en de runtimefouten.
- **Speel het zelf** in een echte browser op 390×844 (Playwright/Chromium), door de echte UI. Maak screenshots van de vergadering (bovenkant, de afdelingskaarten, de agenda), een weekbericht en de afsluiting.
  - Kun je geen browser gebruiken, zeg dat dan expliciet, claim het niet, en lever de eigenaar een kort speelscript: welke seed, welke stappen, en wat hij moet zien.
  - Beschrijf hoe het voelt. Zag je in tien seconden hoe het team ervoor staat? Begreep je wie wat wil en waarom? Voelde de zomer als een belangrijk moment?
- Werk de matrixrijen en de voortgangsregel in de brief bij. Noem welke tests echt draaiden, de uitkomsten, wat open blijft, en of browserverificatie is gedaan.

## Opleveren
Eén PR naar `main`, met:
- screenshots (of de eerlijke melding dat er geen browser was);
- een korte Nederlandse samenvatting voor de eigenaar: wat er veranderd is, welke oude berichten verdwenen of samengevoegd zijn, hoe het speelde, en wat open blijft.

Claim geen succes op basis van alleen functieaanroepen of unit tests.
