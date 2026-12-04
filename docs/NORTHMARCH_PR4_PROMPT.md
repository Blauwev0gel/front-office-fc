# Prompt voor de volgende ontwikkelaar: Playable PR 4 (verhaallijn en AGM per ambitie)

Je werkt aan **Northmarch**, een spel over het besturen van een voetbalclub. Het hele spel staat in één bestand: `playtest/chatgpt.html`. Repo: `Blauwev0gel/front-office-fc`. Bouw verder op branch `claude/loving-goodall-uv00vn`; daar staan PR 1–3, en die zitten nog niet in `main`. Maak een eigen branch vanaf die branch.

## Lees eerst (verplicht)
1. `AGENTS.md`, daarna `docs/NORTHMARCH_GAME_CONSTITUTION.md` en de matrixrijen *Season plan / AGM → Ambitions* en *Home / inbox* in `docs/NORTHMARCH_SYSTEM_MATRIX.md`.
2. `docs/NORTHMARCH_PLAYABLE_GAME_BRIEF.md`: de opdracht. Het gaat om de loop, de architectuur en hoe de speler de engines gebruikt. **Niet om balans.**
3. `docs/NORTHMARCH_PLAYABLE_STEP2_LOOP_DESIGN.md`: het door de eigenaar goedgekeurde ontwerp. §6 en §8 beschrijven wat PR 4 moet opleveren; §11 is het bouwlogboek van PR 1–3.
4. `docs/NORTHMARCH_VALIDATION.md`: de lifecycle-eisen en de checklist die bij elke PR hoort.

## Hoe het spel nu werkt (PR 1–3, alles onderaan het script)
- **Ruggengraat.** Het seizoensplan `S.my.plan.items` (doelen in `PLAN_GOALS`) is de lijst met ambities. Elk item heeft `{id,k,owner,ownerId,st:'open'|'kept'|'missed',head,base,by,made}`. Een plan dat het spel zelf invulde, heeft `S.my.plan.auto=true`.
- **Pad.** `ambSteps(it)` leidt bij elke render een pad af uit de staat. Een stap is `{t,st:'done'|'work'|'now'|'block'|'wait'|'goal',why,mv}`. Er wordt niets opgeslagen. `ambNext(steps)` geeft de volgende stap.
- **Zetten.** Een zet is `ambMv(label,action,x,y)` en wordt uitgevoerd door `ACT.ambDo`. Die roept de bestaande actie aan (`ACT[m.a]`) en keert daarna terug naar het pad; `UI.ambRet` en `ambReturn()` regelen de terugkeer, en gewijzigde stappen worden gemarkeerd. `ambMoreMoves(it)` toont de extra zetten: kansen, `ORDERS`, initiatieven en `AGENDA`.
- **Koppeling.** `ambTags(officeItem)` gebruikt `AMB_TPL` (inbox-templates), `AMB_REQ` (verzoeken van afdelingen) en de agenda van het Planning-overleg, en geeft `[{it,rel:'helps'|'threatens'|'decides',why}]` terug. Home toont dat als **Needs you** via de herschreven `officeDeskHTML`. In het ambitiescherm staat `ambNeedsHtml(it)`.
- **UI.** `ambitionsCard()` staat bovenaan Home via de laatste `vHome`-wrapper. `showAmbition(id,snap)` is het ambitiescherm (let op: het wordt ook gewrapt door PR 3). De oprichting eindigt met stap IV *Ambition*.
- **AGM.** `reckonPlan(season)` (rond regel 4475) zet aan het einde van het seizoen elk item op `kept`/`missed` en schrijft `S.my.planResult={y,res:[{k,kept,owner}]}`. Alleen `ground` loopt door (`kept:null`, "CONTINUES"). `showAGM` werkt in stappen: 0 terugblik (de `planResult`-regels worden ingevoegd door de wrapper rond regel 4763), 1 dividend, 2 plan (`showPlanner('agm')`, keuze in `UI.agmc.plan`), 3 budget, en dan `agmFinish` → `finishAGM(UI.agmc)` → `setPlan(ch.plan)`.
- **Bekend probleem.** `UI.agmc` gaat verloren als de pagina herlaadt tijdens de AGM. Home vangt dat nu op door de vraag opnieuw te stellen.
- **Bestaande oorzaakregels om op voort te bouwen.** Voorbeeld: "Five club appearances since the academy debut we reported in week 15". `startProject(fac,opts)` accepteert al `opts.cause`.

## Opdracht: PR 4, verhaal en verantwoording per ambitie
Doel: na een paar seizoenen kan de speler per ambitie vertellen **wat er gebeurde, waarom, en welk aandeel zijn eigen keuzes daarin hadden**. Een mislukte ambitie verwijst naar de stap die niet af kwam, niet alleen naar de eigenaar.

1. **De oorzaak vastleggen op het moment van uitvoeren.** Volg het source-reference-contract uit de grondwet. Als een zet of gekoppelde beslissing wordt uitgevoerd, schrijft de code die het werk doet een verhaalregel `{t,y,w,goal:item.id,k,cause,text,by}` in één opslag, bijvoorbeeld `S.my.ambStory`, begrensd in lengte. `cause` is een korte, herkenbare verwijzing, zoals `'build:academy:wk9'`, `'appoint:youth:p123'` of `'backed:Peter Clarke:pre-season table'`.
   - Doe dit op de bestaande uitvoeringspunten, niet in een nieuwe engine: `ACT.ambDo`, `setDeptLevel`, `appointStaff`/`hireDo`, `startProject` (gebruik `opts.cause`) en het opleveren van een project in `projectsTick`, `cwNew` (bron `chairman`) en de afronding van werkstromen, `placeOrder` (bijvoorbeeld `fasttrack`), `takeOpp` (lening, kansen), de keuzes in het Planning-overleg (commitments) en `resolveMsg`/de afhandeling van verzoeken voor items die `ambTags` koppelt.
   - Leg ook vast wat **de club of de wereld** deed zonder de voorzitter: het hoofd promoveert een jeugdspeler, een gemeentesubsidie bouwt iets, een vertrek. Dan blijft zichtbaar dat de club zelf werkt.
2. **Oorzaakregels in de feedback.** Waar bestaande meldingen al een uitkomst noemen (debuut, vijf wedstrijden, project klaar, review na 12 weken, gemiste commitment), voeg een tweede zinsdeel toe dat naar de vastgelegde oorzaak verwijst. Voorbeeld: "…possible because you built the academy in week 9." Gebruik alleen echte vastgelegde oorzaken; verzin niets.
3. **Het verhaal in het ambitiescherm.** Voeg in `showAmbition` een sectie *Story* toe: een korte tijdlijn per ambitie, met een onderscheid tussen "You", "The club" en "The world".
4. **De AGM per ambitie.** Maak van stap 0 een verantwoording per ambitie:
   - wat jij deed, wat de club deed, wat blokkeerde (de eerste niet-afgeronde padstap en sinds wanneer);
   - het resultaat: delivered, missed of continues.

   In de planstap staat per ambitie **Continue / Change**. *Continue* neemt de ambitie mee naar het nieuwe seizoen met haar verhaal; maak de `ground`-uitzondering algemeen. *Change* laat haar los, met de bestaande kosten van van koers veranderen (geheugen en mening van de eigenaar). Hergebruik `showPlanner('agm')`, `setPlan`, `reckonPlan` en `finishAGM`; maak geen tweede AGM.
5. **Robuustheid.** Bewaar de AGM-keuze in de staat (`S.my.agm`), niet alleen in `UI.agmc`, zodat herladen tijdens de AGM niets kwijtraakt.

## Grenzen
- Geen balanswijzigingen, geen herschrijving, geen nieuwe parallelle engine en geen nieuwe visuele stijl. Volg de bestaande retro, mobile-first stijl.
- Het script bevat veel latere wrappers die functies opnieuw toewijzen. Zoek altijd de **effectieve** definitie en aanroepers, niet de eerste declaratie.
- Random alleen via `rnd()` (geseed). Gebruik in spelcode geen `Math.random` of `Date.now`.
- Geen extra pop-ups of meldingen om "activiteit" te creëren. De verhaalregels staan in het ambitiescherm, in de AGM en als zinsdeel in bestaande meldingen.
- Oude saves moeten blijven laden. Zet nieuwe velden klaar via de bestaande `migrate`-wrapperketen.

## Validatie (verplicht, en eerlijk rapporteren)
- Breid `tests/ambitions.cjs` uit (die gebruikt een gemockte DOM en `new Function`; volg het bestaande patroon). Test minstens:
  - een zet legt een verhaalregel vast met het goede `goal` en `cause`;
  - een clubactie wordt vastgelegd als "club";
  - een uitkomstmelding noemt de vastgelegde oorzaak;
  - de AGM-terugblik noemt de geblokkeerde stap;
  - Continue neemt de ambitie mee met behoud van haar verhaal;
  - Change laat haar los;
  - herladen tijdens de AGM behoudt de keuze;
  - een oude save zonder `ambStory` laadt.
- Draai alle suites in `tests/*.cjs`. `tests/ux12-gameplay.cjs` faalt al op `main` (de check "underperforming head surfaces restructure option"); meld dat, maar repareer het niet in deze PR.
- **Speel het zelf** in een browser op 390×844 (Playwright/Chromium), minstens twee seizoenen met één duidelijke ambitie, door de echte UI inclusief de oprichting en twee AGM's. Beschrijf hoe het voelt: wist je wat je deed, begreep je waarom iets lukte of mislukte, wilde je door? Rapporteer seeds, wat je deed en paginafouten.
- Werk de matrixrij *Season plan / AGM → Ambitions* bij, net als §11 van het step 2-document en de voortgangsregel in de brief. Noem welke tests echt draaiden, de uitkomsten, wat open blijft, en of browserverificatie is gedaan.

## Opleveren
Eén PR naar `main` (of naar de branch van PR 1–3 als die nog niet gemerged is). Gebruik een korte Nederlandse samenvatting voor de eigenaar: wat er veranderd is, hoe het speelde en wat open blijft. Claim geen succes op basis van alleen functieaanroepen of unit tests.
