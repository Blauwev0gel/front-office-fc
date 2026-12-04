# Prompt voor de volgende ontwikkelaar: Playable PR 5 (één doelsysteem)

Je werkt aan **Northmarch**, een spel over het besturen van een voetbalclub. Het hele spel staat in één bestand: `playtest/chatgpt.html`. Repo: `Blauwev0gel/front-office-fc`. Begin vanaf `main` (commit `37d55a7` of later); daar zitten PR 1–4. Maak een eigen branch.

## Lees eerst (verplicht)
1. `AGENTS.md`, daarna `docs/NORTHMARCH_GAME_CONSTITUTION.md` en de matrixrijen *Season plan / AGM → Ambitions*, *Home / inbox* en *Initiatives* in `docs/NORTHMARCH_SYSTEM_MATRIX.md`.
2. `docs/NORTHMARCH_PLAYABLE_GAME_BRIEF.md`: de opdracht. Het gaat om de loop, de architectuur en hoe de speler de engines gebruikt. **Niet om balans.**
3. `docs/NORTHMARCH_PLAYABLE_STEP2_LOOP_DESIGN.md`: het goedgekeurde ontwerp. **§3** (één doelsysteem) en **§9 punt 5** zijn deze PR. §11 is het bouwlogboek van PR 1–4. Antwoord 3 van de eigenaar: de levensambitie blijft een aparte, persoonlijke **legacy** bóven de ambities.
4. `docs/NORTHMARCH_VALIDATION.md`: de lifecycle-eisen en de checklist die bij elke PR hoort.

## Wat er al staat (PR 1–4, onderaan het script)
- **Ambities.** Het seizoensplan `S.my.plan.items` (doelen in `PLAN_GOALS`) is de ruggengraat. `ambSteps(it)` leidt het pad af uit de staat. Zetten lopen via `ACT.ambDo` naar bestaande acties. `ambTags` koppelt meldingen aan ambities (**Needs you** op Home). `ambitionsCard()` staat bovenaan Home, `showAmbition(id)` is het ambitiescherm. De oprichting eindigt met stap IV *Ambition*.
- **Verhaal en AGM (PR 4).** `ambRecord`/`S.my.ambStory` leggen oorzaken vast bij het uitvoeren. `ambStoryHtml` toont het verhaal. `ambReviewHtml` geeft de terugblik per ambitie op de AGM. `ambPlanDraft`/`ambContinueHtml` regelen doorzetten of wisselen. De AGM-keuzes staan in `S.my.agm.choices`/`draft`, zodat herladen niets kwijtraakt.
- **De levensambitie.** `AMBS` (rond regel 3571), `ambitionOptions()`, de inbox-beslissing `chooseAmbition` ("What will X be remembered for?"), `S.my.amb` en `S.my.ambDone`. Op Home staat ze nu alleen als één regel "Your legacy" (`ambLegacy()`), en in het Dynasty-overzicht (rond regel 3812) als "LIFE'S AMBITION". Er bestaan al legacies die over de club gaan, zoals `academy` (Homegrown heroes), `stadium`, `promote`/`title`/`top`/`champions`, `beloved` en `solvent`. Ze worden alleen niet aan de ambities van de club verbonden.

## Het probleem dat PR 5 oplost
Er lopen nog **twee doelsystemen naast de ambities**, en de speler begrijpt niet waarop hij of zijn mensen worden afgerekend:
1. **De doelstelling van de manager**, `S.my.man.manager.obj` (`MANDATES.manager.obj`: promotion / tophalf / survive / youth). `setPlan` en `revisePlan` leiden haar af van de hoofdambitie, maar ze leeft daarnaast ook zelfstandig:
   - het einde van het seizoen (rond regel 1638) beoordeelt de manager op `obj` via `my.lastObj`; 'youth' telt daarbij altijd als gehaald;
   - de mandaat- en board-UI (rond regel 2606, en `boardKeys`/`boardOptions` rond regel 6389) laat "Season objective" los instellen;
   - `deskAsk('objective')` (rond regels 7984, 8040 en 8117) zet midden in het seizoen `obj='tophalf'`;
   - de afhandeling van de situatie `pathway` (rond regel 6682) zet `obj='youth'`;
   - het maandrapport van de manager (rond regel 7910) zegt "Objective set by the board: …";
   - `boardLocked('manager','obj')` kan haar vastzetten;
   - de oude AGM-stap 2 (`agmObj`) wordt al vervangen door de planner, maar de code bestaat nog.

   In de playtest leidde dat tot "Objective: Blood the youngsters — met": een doel dat de speler nooit bewust koos.
2. **De levensambitie** komt binnen als losse inbox-beslissing zonder verband met wat de club probeert te worden. Als ze vervuld wordt, keert dat niet terug in de loop.

## Opdracht
1. **Eén bron voor de doelstelling van de manager: het plan.**
   - Laat `man.manager.obj` bestaan als **afgeleide** waarde, want engines lezen haar (`youthBias`, `squadNeeds`, `mandateLeagueTarget`, situaties). Maar laat haar alleen nog door het plan zetten.
   - Op de plekken die `obj` nu zelfstandig wijzigen, wordt het een wijziging van het **plan**, via `revisePlan` of een plan-item, met de bestaande kosten van van koers veranderen. Of het wordt een voorstel aan de voorzitter om de ambitie te herzien:
     - `deskAsk('objective')` wordt "the manager asks you to lower the ambition", een herziening van de hoofdambitie;
     - de situatie `pathway` wordt "add/keep the academy pathway as an ambition".
   - De mandaat- en board-UI toont "Follows the season plan: <hoofdambitie>" met een link naar het plan, in plaats van een vrije selectie.
   - Zoek uit wat `boardLocked('manager','obj')` betekent als het bestuur ingrijpt. Dan vergrendelt het bestuur de **hoofdambitie** (governance blijft echt), niet een losse variabele.
2. **Één afrekening.** Beoordeel de manager en het bestuur aan het einde van het seizoen op de plan-items die zij bezitten (`reckonPlan`/`planKept` en de eigenaar van het item), niet op `lastObj`. De AGM-terugblik en de seizoensrapporten tonen alleen ambities. Er komt geen apart "Objective: … met" meer. Bewaar `lastObj` alleen als oude saves of andere systemen het nodig hebben, en maak het dan een afgeleide.
3. **De levensambitie wordt de legacy.**
   - **Kiezen** gebeurt vanuit Home of het ambitieblok, met een knop "Choose your legacy". Als de bestaande `chooseAmbition`-beslissing blijft, krijgt ze in Needs you het label LEGACY. Het mag geen stray inbox-item zijn.
   - **Aanbod.** `ambitionOptions()` biedt altijd minstens één legacy aan die past bij de hoofdambitie, gemarkeerd als "fits what the club is becoming". Bijvoorbeeld: pathway → `academy`, ground → `stadium`, promotion/title → `promote`/`title`, books → `solvent`, town → `beloved`. Gebruik de bestaande `AMBS`. Voeg alleen een legacy toe als er voor een hoofdambitie echt geen passende bestaat; hergebruik dan bestaande metingen.
   - **Voortgang.** Toon per legacy een korte voortgangsregel uit bestaande staat, bijvoorbeeld "2 of 5 graduates in the first XI" of "profitable seasons: 1 of 3". Laat zien welke ambities eraan bijdragen.
   - **Vervulling.** Als een legacy vervuld wordt, maakt de bestaande vervulcode (rond regel 3594) een verhaalregel via `ambRecord`, krijgt de AGM een regel, en wordt er een **nieuwe** legacy aangeboden. Zo sluit de loop: Outcome → New ambition.
4. **De loop sluiten bij een geleverde ambitie.** Als een ambitie op de AGM *delivered* is, toont de planner wat ze opende: een korte regel "Built on: …" en een voorgestelde vervolgambitie op basis van de staat. Gebruik `headSuggestions`/`PLAN_GOALS` en voeg geen nieuwe doelen toe.

## Grenzen
- Geen balanswijzigingen, geen herschrijving, geen nieuwe parallelle engine en geen nieuwe visuele stijl. Volg de bestaande retro, mobile-first stijl.
- Het script bevat veel latere wrappers die functies opnieuw toewijzen. Zoek altijd de **effectieve** definitie en de echte aanroepers, niet de eerste declaratie. `showAmbition`, `migrate`, `finishAGM`, `showAGM` en `setDeptLevel` zijn al meerdere keren gewrapt.
- Random alleen via `rnd()` (geseed). Gebruik in spelcode geen `Math.random` of `Date.now`.
- Geen extra pop-ups of meldingen om activiteit te creëren.
- Oude saves moeten blijven laden. Gebruik daarvoor de bestaande `migrate`-wrapperketen. Een save met een losse `obj` die afwijkt van het plan, wordt via het plan gelijkgetrokken; overschrijf het plan van de speler niet stilletjes.
- Zakelijke en bestuurlijke consequenties blijven echt: het geheugen en de mening van de manager, en bestuursstemmen. Het gaat om **één** bron, niet om minder gevolgen.

## Validatie (verplicht, en eerlijk rapporteren)
- Breid `tests/ambitions.cjs` uit (die gebruikt een gemockte DOM en `new Function`; volg het bestaande patroon). Test minstens:
  - `man.manager.obj` volgt na `setPlan`/`revisePlan` het plan, en verandert nergens meer buiten het plan om. Doorloop de bekende schrijfplekken: `deskAsk('objective')`, de situatie `pathway`, de mandaat- en board-UI en `finishAGM`;
  - de beoordeling aan het einde van het seizoen gebruikt de plan-items. Een 'youth'-doelstelling die altijd "met" is, bestaat niet meer;
  - de AGM en het maandrapport noemen geen losse "Objective";
  - de bestuursvergrendeling werkt op de hoofdambitie;
  - het legacy-aanbod bevat een legacy die past bij de hoofdambitie, en de voortgangsregel klopt met de staat;
  - een vervulde legacy schrijft een verhaalregel en biedt een nieuwe aan;
  - de planner toont "Built on" na een geleverde ambitie;
  - een oude save met afwijkende `obj` en zonder legacy-velden laadt en wordt gelijkgetrokken.
- Draai alle suites in `tests/*.cjs`. `tests/ux12-gameplay.cjs` faalt al op `main` (de check "underperforming head surfaces restructure option"); meld dat, maar repareer het niet hier, tenzij jouw wijziging het raakt.
- **Speel het zelf** in een browser op 390×844 (Playwright/Chromium), door de echte UI: oprichting met stap IV, minstens twee seizoenen en twee AGM's, met één hoofdambitie en een passende legacy. Controleer dat er nergens meer een tweede doel opduikt: niet op het afdelingsscherm, niet in het maandrapport en niet op de AGM. Beschrijf hoe het voelt: wist je waarop jij en je mensen werden afgerekend, en voelde de legacy als jouw verhaal boven de club? Rapporteer seeds, wat je deed en paginafouten.
- Werk de matrixrijen bij, net als §11 van het step 2-document en de voortgangsregel in de brief. Noem welke tests echt draaiden, de uitkomsten, wat open blijft, en of browserverificatie is gedaan.

## Opleveren
Eén PR naar `main`. Gebruik een korte Nederlandse samenvatting voor de eigenaar: wat er veranderd is, hoe het speelde en wat open blijft. Claim geen succes op basis van alleen functieaanroepen of unit tests. Daarmee is de bouwvolgorde van het step 2-ontwerp af. Toets in de samenvatting expliciet aan het "klaar"-criterium van de brief: een nieuwe speler kiest zonder uitleg binnen tien minuten een ambitie, begrijpt wat ervoor nodig is, zet de eerste stappen, en kan na een paar seizoenen vertellen wat zijn keuzes hebben opgeleverd.
