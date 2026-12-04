# Prompt voor de volgende ontwikkelaar: driejarig strategisch plan, seizoensdoelen en legacy

Je werkt aan **Northmarch**, een spel over het besturen van een voetbalclub. Het hele spel staat in één bestand: `playtest/chatgpt.html`. Repo: `Blauwev0gel/front-office-fc`. Begin vanaf `main` (commit `f0a43f4` of later); daar zitten PR 1–5. Maak een eigen branch.

De eigenaar heeft het ontwerp `docs/NORTHMARCH_THREE_YEAR_STRATEGIC_PLAN.md` goedgekeurd en geeft je hierbij **opdracht om het te bouwen**. De status "not yet implemented" in dat document is dus geen reden meer om te wachten. Wel blijft gelden wat het document zelf zegt: eerst de code auditen, dan de kleinst mogelijke uitbreiding kiezen, en dan pas bouwen.

## Lees eerst (verplicht)
1. `AGENTS.md`, daarna `docs/NORTHMARCH_GAME_CONSTITUTION.md` en de matrixrijen *Season plan / AGM → Ambitions*, *Home / inbox*, *Initiatives* en governance/finance in `docs/NORTHMARCH_SYSTEM_MATRIX.md`.
2. **`docs/NORTHMARCH_THREE_YEAR_STRATEGIC_PLAN.md`, volledig.** Dit is de opdracht. Vooral §4 (termijn en vroegtijdig wijzigen), §6 (AGM-ritme), §7 (architectuur) en §8 (acceptatiecriteria).
3. `docs/NORTHMARCH_PLAYABLE_GAME_BRIEF.md` en `docs/NORTHMARCH_PLAYABLE_STEP2_LOOP_DESIGN.md`, inclusief het bouwlogboek §11 van PR 1–5. PR 1–5 is het fundament. Het principe van één doelsysteem uit PR 5 blijft gelden.
4. `docs/NORTHMARCH_VALIDATION.md`.

## Wat er al staat, en waar het overlapt
Het ontwerp kent drie horizonnen. Twee ervan bestaan al grotendeels, en de derde heeft al een voorloper in de code. **Bouw geen vierde doelsysteem.**

| Horizon | Wat er nu in de code zit |
|---|---|
| **Seizoensdoelen** (1 seizoen) | Het seizoensplan `S.my.plan.items` met doelen in `PLAN_GOALS` (rond regel 4390). Daarbij horen `planProgress`, `planKept`, `headSuggestions`, `setPlan`, `revisePlan` en `reckonPlan`, plus de PR 5-wrappers rond regel 11257 (`syncPlanObjective`, `ambHeadLock`/`plan.headLock`). De doelstelling van de manager is daar een **afgeleide** van en moet dat blijven. Het verhaal komt uit `ambStory`, de AGM-terugblik en Continue/Change uit PR 4. |
| **Strategisch plan** (3 seizoenen) | Bestaat **nog niet als termijn**, maar er is al een voorloper: `S.my.growthDirection` met `GROWTH_DIRECTIONS` (rond regel 8230: balanced, academy, trading, community, promotion). Dit is nu een vrije select "Owner strategy" in het CEO-overzicht (`growthDirectionPanel`), die je op elk moment zonder gevolgen kunt omzetten. Wel stuurt hij al echte dingen: de projectprioriteit (`growthProjectScore`), het voorstel om middelen te herverdelen (`strategyAlign`, `UX15_ALLOC`), de kans op strategische investering ("Seek strategic investment"), het "Development plan"-paneel van afdelingen, en reacties aan het einde van het seizoen (rond regels 8333, 8474, 8525 en 8534). |
| **Persoonlijke legacy** | `AMBS`, `ambitionOptions()`, `chooseAmbition`, `S.my.amb`/`ambDone`, plus de legacy-weergave en het legacy-aanbod uit PR 5. **Let op:** daarnaast bestaan `LEGACY`/`legacyChoice` (de reputatie van de familienaam, Dynasty) en de "legacy pursuits" van de agenda. Dat zijn andere systemen; meng ze niet. |

Er is ook een **verdiende identiteit**: `S.my.idn`, `identity()` en de doctrines (`DOCTRINES`, `canAdopt`). Die groeit uit wat de club werkelijk doet. Het is **bewijs**, geen doel: gebruik het hooguit als evidence bij de strategiebeoordeling, en maak er geen tweede strategie van.

## Opdracht

### Stap 0: audit en architectuurnotitie (eerste commit, vóór gameplaycode)
Schrijf een korte notitie, als nieuwe sectie in het strategiedocument of als `docs/NORTHMARCH_STRATEGY_ARCHITECTURE.md`, met:
- de effectieve definities en aanroepers van alles in de tabel hierboven, inclusief de wrappers;
- het **gekozen datamodel**. Voorstel, vrij aan te passen als de audit iets beters toont:
  - `S.my.strategy = {k, from, to, targets:[{m, base, goal}], rev, history:[…]}`;
  - `growthDirection` wordt afgeleid uit `strategy.k`, net zoals `man.manager.obj` uit het plan wordt afgeleid;
  - seizoensdoelen krijgen hooguit een verwijzing naar de strategie of een target die ze dienen;
- de **koppeling tussen de strategische richtingen van het ontwerp en `GROWTH_DIRECTIONS`**:
  - Homegrown → academy;
  - Powerhouse → promotion;
  - People's club → community;
  - Talent factory → trading;
  - Self-sustaining en Modern institution hebben nog geen tegenhanger. Voeg die alleen toe met bestaande gewichten en metingen.
  - `balanced` betekent "geen gekozen strategie" en dient als terugval voor oude saves.
- **De metingen per richting.** Gebruik twee tot vier meetbare targets per richting, alleen uit bestaande staat: afdelingsniveaus, faciliteitniveaus, graduates met wedstrijden, winstgevende seizoenen, supporterstemming, transferopbrengsten, competitiepositie of divisie. Bepaal het **doel ten opzichte van de beginstaat**, niet met vaste profclub-getallen. De getallen in het ontwerp zijn alleen een illustratie.
- **De regels voor een vroegtijdige wijziging**, op basis van wat de bestaande engines bieden:
  - wie beslist: bestuur of aandeelhouders, via het bestaande voorstel- en stemmodel;
  - welke omstandigheden een wijziging gerechtvaardigd maken: degradatie, kascrisis (`cashCrisis`), bestuurscrisis (`boardChallenge`);
  - wat het kost;
  - of de termijn opnieuw begint.

  Een conservatieve standaard: een nieuwe richting start een nieuwe termijn van drie seizoenen, terwijl het bijstellen van targets de termijn behoudt.

**Stop en meld het aan de eigenaar** als de audit laat zien dat het ontwerp alleen te bouwen is met een nieuw topmenu, een parallelle engine of balanswijzigingen. Neem anders de conservatieve keuzes, zet ze in de notitie en ga door.

### 1. Oprichting: drie lagen, kort
Stap IV *Ambition* van de oprichtingswizard vraagt nu "What do you want this club to become?" en kiest meteen de hoofdambitie van het seizoen. Splits dat binnen de bestaande wizard:
- **a. Richting voor drie seizoenen**, met targets die aan de echte beginstaat zijn gekoppeld, zichtbaar als "1992–1995".
- **b. Doelen voor het eerste seizoen.** Gebruik de bestaande planner, met voorstellen die de richting dienen en die passen bij wat de club nu kan. Een graswortelclub krijgt geen promotie als vanzelfsprekend doel.
- **c. Optioneel een persoonlijke legacy**, met de keuze "later".

Quick start mag blijven: dan vraagt Home het, zoals nu. Houd de oprichting kort; geen extra schermen als het binnen stap IV past.

### 2. De strategie werkt via bestaande kanalen
De gekozen richting stuurt wat `growthDirection` nu al stuurt:
- de projectprioriteit;
- de verdeling van middelen (`strategyAlign`; dit blijft een voorstel met echte instemming, geen automatische uitvoering);
- de "Development plan"-panelen;
- `headSuggestions` en afdelingsvoorstellen (`PLANS`, het `plan`-template);
- de verwachtingen van het bestuur.

Wat niet mag: verborgen groeibonussen, gegarandeerd succes, en automatisch lenen, uitgeven of verwateren.

Vervang de vrije select "Owner strategy" door "Strategic plan: <richting> · year n of 3", met een route naar een wijziging (zie punt 5). Elke plek die `growthDirection` nu nog rechtstreeks schrijft, moet je vinden en via de strategie laten lopen.

### 3. Seizoensdoelen dienen de strategie
- Het seizoensplan blijft de enige jaarlijkse afrekening. Er komt geen apart strategieoordeel per seizoen naast `reckonPlan`.
- Elk seizoensdoel toont eigenaar, pad, beperking en bewijs (dat is er al), plus een korte regel welke strategische target het dient, als dat zo is.
- Een doel dat de strategie niet dient, mag ook; het spel duwt de speler niet.

### 4. AGM: jaarlijks en na het derde seizoen
Gebruik de bestaande AGM-stappen, de `S.my.agm`-persistentie, `ambReviewHtml` en `ambContinueHtml`. Bouw geen tweede AGM.
- **Elke AGM** toont in de terugblik de voortgang op de strategische targets, met wat het blokkeerde. De oorzaken komen uit `ambStory`.
- **Na het derde seizoen** komt er één extra stap, *Strategic review*:
  - het resultaat per target (delivered, partly, missed, en wat onaf blijft);
  - het oorzakenverhaal over de drie seizoenen, verdeeld in jij, de club en de wereld;
  - reacties van bestuur en staf die gebaseerd zijn op wat geleverd is;
  - de keuze: **Renew** (zelfde richting, nieuwe targets vanaf de huidige staat), **Adjust** (zelfde richting, andere targets) of **Replace** (nieuwe richting).

  Deze AGM moet merkbaar zwaarder voelen dan een gewone, door inhoud, niet door extra klikken. De geschiedenis blijft bewaard in `strategy.history`, en onaf werk wordt niet gewist.
- **Herladen** tijdens de jaarlijkse AGM én tijdens de strategische review mag niets kwijtmaken.

### 5. Tussentijds van strategie wisselen
- Een wijziging loopt via echte governance: het bestaande voorstel- en stemmodel, `addMem` en de mening van het bestuur, en `commitmentCheck` voor lopende toezeggingen.
- In gerechtvaardigde omstandigheden (zie stap 0) is het goedkoper en legitiemer. Anders kan het wel, maar dan kost het vertrouwen.
- Gewone jaarlijkse bijsturing van de seizoensdoelen is **geen** strategiewijziging en kost dus ook niet hetzelfde.
- Niet toegestaan: een verzonnen bestuursveto, het automatisch annuleren van geldige contracten, en straf voor inactiviteit.
- `plan.headLock` uit PR 5 blijft werken. Verbind het met de strategie alleen als er een echte bron voor is.

### 6. Home: één samenhangend overzicht
Bovenaan Home staan drie compacte blokken, in de geest van het voorbeeld in §5 van het ontwerp:
- **STRATEGIC PLAN** met jaar n van 3 en de targets;
- **SEASON OBJECTIVES**, het bestaande ambitieblok met "n need you";
- **PERSONAL LEGACY** in één regel.

Details staan achter bestaande schermen (`showAmbition`, Dynasty). Geen lange lijsten en geen nieuwe pop-ups. Needs you blijft werken. Een melding die een strategische target raakt, mag dat in de relevantieregel noemen.

### 7. De legacy blijft onafhankelijk
Het ontwerp is expliciet: de legacy **mag** passen bij de strategie, maar dat hoeft niet. Het label "fits what the club is becoming" uit PR 5 mag blijven als hint, maar er mag nergens een legacy worden geforceerd of automatisch gekozen. De Mayor naast een Self-sustaining club moet gewoon kunnen.

### 8. Oude saves
- Een save met `growthDirection` ≠ balanced krijgt een strategie met die richting.
- Is de richting balanced, dan wordt de strategie voorlopig afgeleid uit de hoofdambitie van het plan, gemarkeerd als `auto`. Home of de volgende AGM vraagt de speler dan om te bevestigen. Kies niet stilletjes.
- De termijn start bij het huidige seizoen.
- Bestaande seizoensdoelen, de legacy, `ambStory` en lopende AGM-concepten blijven onaangetast.
- Gebruik de bestaande `migrate`-wrapperketen.

## Grenzen
- Geen balanswijzigingen, geen herschrijving, geen nieuwe parallelle engine, geen nieuw topmenu en geen nieuwe visuele stijl. Volg de bestaande retro, mobile-first stijl.
- Het script bevat veel latere wrappers. Zoek altijd de **effectieve** definitie en de echte aanroepers. `setPlan`, `revisePlan`, `migrate`, `finishAGM`, `showAGM`, `showAmbition`, `vHome`, `dpContent` en `growthDirectionPanel` zijn al gewrapt.
- Random alleen via `rnd()` (geseed). Gebruik in spelcode geen `Math.random` of `Date.now`.
- Voortgang komt uit echte staat en echte uitvoeringspunten. Verzin geen mijlpalen, oorzaken, goedkeuringen of gegarandeerde uitkomsten. Een gedelegeerde club die goed geleid wordt, moet ook zonder constant ingrijpen vooruit kunnen; echte mislukking moet mogelijk blijven.
- Geen klikquota en geen gescripte promoties of mijlpalen.

## Validatie (verplicht, en eerlijk rapporteren)
- **Tests.** Maak `tests/strategy.cjs` of breid `tests/ambitions.cjs` uit (gemockte DOM en `new Function`; volg het bestaande patroon). Test minstens:
  - de oprichting maakt richting, seizoensdoelen en een optionele legacy los van elkaar;
  - de targets zijn relatief aan de beginstaat;
  - de jaarlijkse AGM vernieuwt de seizoensdoelen zonder de strategie te vervangen;
  - een carrière van drie seizoenen gaat correct over de grens van de termijn: de review verschijnt, Renew/Adjust/Replace werken, en de geschiedenis blijft;
  - een vroegtijdige wijziging gebruikt echte autoriteit en gevolgen, en een gewone jaarlijkse bijsturing wordt daar niet mee verward;
  - `growthDirection` volgt de strategie en wordt nergens buiten de strategie om geschreven;
  - `man.manager.obj` volgt nog steeds het plan;
  - er is geen dubbel doel en geen apart "youth — met";
  - herladen tijdens de jaarlijkse AGM, de strategische review en een tussentijdse wijziging verliest niets;
  - een oude save met en zonder `growthDirection` migreert zonder de doelen van de speler stil te veranderen.
- Draai alle suites in `tests/*.cjs`. Bekende fout op `main`: in `tests/ux12-gameplay.cjs` faalt "underperforming head surfaces restructure option". Meld die; repareer haar alleen als jouw wijziging haar raakt.
- **Scenario's met seeds, minimaal drie seizoenen plus de review:**
  - een financieel krappe carrière;
  - een succesvolle carrière;
  - een gedelegeerde carrière met weinig ingrijpen;
  - een carrière met degradatie of kascrisis en een tussentijdse strategiewijziging.

  Rapporteer per scenario de seeds, de beslissingen, de uitkomst per target en de runtimefouten.
- **Speel het zelf** in een echte browser op 390×844 (Playwright/Chromium), door de echte UI: de oprichting, drie jaarlijkse AGM's en de strategische vernieuwing.
  - Eerdere PR's konden dit niet doen, omdat DNS geblokkeerd was. Kun jij het ook niet, zeg dat dan expliciet en claim het niet. Lever in dat geval een kort speelscript voor de eigenaar: welke seed, welke stappen, en wat hij bij elke AGM moet zien.
  - Beschrijf hoe het voelt. Begreep je wat de club bouwt, wat de volgende zinvolle stap was, en wat je keuzes opleverden? Voelde de derde AGM zwaarder dan de andere?
- Werk de matrixrijen bij, net als §11 van het step 2-document, de voortgangsregel in de brief, en de status in §9 van het strategiedocument. Noem welke tests echt draaiden, de uitkomsten, wat open blijft, en of browserverificatie is gedaan.

## Opleveren
Eén PR naar `main`. Je mag het werk opsplitsen in duidelijk benoemde commits, maar de architectuurnotitie komt eerst.

Gebruik een korte Nederlandse samenvatting voor de eigenaar met:
- wat er veranderd is;
- welke ontwerpbeslissingen je zelf nam: termijn opnieuw starten, wijzigingsregels, de nieuwe richtingen, de metingen;
- hoe het speelde;
- wat open blijft.

Toets expliciet aan de negen acceptatiecriteria in §8 van het strategiedocument, één regel per criterium: gehaald, deels, of niet geverifieerd. Claim geen succes op basis van alleen functieaanroepen of unit tests.
