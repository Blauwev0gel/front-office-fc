# NORTHMARCH — Van systemen naar een spel

Owner-approved development brief, 4 December 2026 (replaces the earlier round-based brief of the same day).
Progress: [Step 1 playtest](NORTHMARCH_PLAYABLE_STEP1_PLAYTEST.md) · [Step 2 loop design](NORTHMARCH_PLAYABLE_STEP2_LOOP_DESIGN.md) (approved; PR 1–5 implemented; three-year strategy candidate implemented; [transfer summer candidate](NORTHMARCH_TRANSFER_SUMMER_IMPLEMENTATION.md) implemented with headless evidence; browser/human acceptance outstanding). Earlier round: [Round 1](NORTHMARCH_PLAYABLE_ROUND1.md).

## De opdracht
Northmarch heeft rijke engines (wereld, afdelingen, Work/meetings, projecten, financiën, personen, Circle,
governance, dynastie), maar de speler ervaart ze als losse schermen en losse meldingen. Het is nog geen spel.
Maak er een spel van: één begrijpelijke kernloop waarin de speler weet wat hij wil bereiken, kiest hoe,
ziet wat er gebeurt, en daardoor nieuwe doelen en mogelijkheden krijgt.

Dit gaat over de loop, de spelarchitectuur en de manier waarop de speler met de bestaande engines omgaat.
Niet over balans, niet over nieuwe auditdocumenten. AGENTS.md en de grondwet blijven gelden als kader.

## Diagnose om vanuit te werken (eerst zelf verifiëren door te spelen)
- Home is een dashboard met ±10 gelijkwaardige ingangen; niets zegt "dit is waar je mee bezig bent, dit is je volgende zet".
- Beslissingen komen als losse inbox-reacties, los van wat de speler probeert te bereiken.
- Eigen initiatief zit verspreid over zes systemen met elk een eigen logica
  (Grounds/Build, Organisation/Establish, Strategic agenda, Intervene, Pursue, Circle).
- De seizoensambitie is een etiket uit de AGM dat daarna niets stuurt.
- Uitkomsten worden gemeld (krant, recap), maar niet teruggekoppeld aan de keuzes van de speler.

## De kernloop
**Ambitie → Plan → Handelen → De club werkt → Uitkomst → Nieuwe ambitie**

1. **Ambitie:** de speler kiest wat de club de komende tijd wil worden of bereiken: een academie die eigen
   spelers aflevert, promotie, financieel gezond worden, de gemeenschap achter de club krijgen, een nieuw stadion.
   Ambities komen uit de situatie (wat de wereld en de club aanbieden) én uit de speler zelf.
2. **Plan:** bij een ambitie hoort een begrijpelijk pad. Wat is ervoor nodig (geld, mensen, gebouwen, relaties,
   toestemming)? Wie in de club adviseert wat, en waar zijn ze het oneens? Welke keuzes zijn er?
3. **Handelen:** de speler zet stappen: aanstellen, opdragen, bouwen, onderhandelen, overtuigen, investeren.
   Dat gebeurt via de bestaande routes, maar ze voelen als stappen in hetzelfde plan.
4. **De club werkt:** afdelingen en mensen voeren uit binnen hun kunnen; de wereld reageert. Gebeurtenissen die
   binnenkomen (een bod, een conflict, een kans) worden gepresenteerd in relatie tot de lopende ambities:
   helpt het, bedreigt het, dwingt het een keuze?
5. **Uitkomst:** de speler ziet wat zijn keuzes hebben opgeleverd voor de ambitie: voortgang, tegenslag, kosten,
   wie het goed deed. Dat gebeurt in de krant, het weekoverzicht en de afdeling, maar altijd gekoppeld aan het doel.
6. **Nieuwe ambitie:** een bereikt (of mislukt) doel opent nieuwe mogelijkheden en verandert de club zichtbaar.

Niet elke week hoeft er iets te gebeuren. Maar op elk moment moet de speler kunnen beantwoorden:
*wat probeer ik, hoe staat het ervoor, en wat kan ik nu doen?*

## Architectuur
- **Eén ruggengraat:** kies (of maak uit bestaande onderdelen) één spelersbegrip dat ambities en hun voortgang
  draagt. Hergebruik bestaande state en engines als uitvoering (Work-streams, initiatives/agenda, projects,
  proposals, commitments, season plan). Geen parallelle engine; wel één samenhangende laag erboven die de
  speler ziet en bestuurt.
- **Elke engine krijgt een duidelijke rol in de loop.** Breng per bestaande engine in kaart: welke ambities voedt
  of blokkeert hij, welke keuzes biedt hij de speler, welke uitkomsten levert hij terug? Een engine die nergens
  in de loop past, wordt achtergrond (hij werkt, maar vraagt niets) of wordt geschrapt.
- **De zes initiatiefroutes worden één begrijpelijke manier van handelen.** Bestaande schermen mogen blijven
  als plek waar het gebeurt, maar de speler bereikt ze vanuit zijn ambitie en begrijpt waarom.
- **Home wordt de spelronde, niet een dashboard:** lopende ambities en hun stand, wat nu je aandacht nodig heeft
  (in relatie tot die ambities), en welke zetten je kunt doen. De rest is een tik dieper.
- **Inkomende gebeurtenissen worden gekoppeld:** waar een bestaande gebeurtenis een ambitie raakt, toont het spel
  dat verband. Gebeurtenissen die nergens aan raken, worden kleiner of verdwijnen naar het achtergrondnieuws.

## Werkwijze
1. **Speel eerst zelf actief** (browser, mobiel formaat), minstens twee seizoenen, als speler met een duidelijk doel
   (bijv. "ik wil een academieclub bouwen"). Noteer per sessie: wist ik wat ik moest doen, vond ik de route,
   begreep ik het resultaat, wilde ik door? Verifieer en scherp de diagnose aan.
2. **Ontwerp de loop op het bestaande spel** in één beknopt document (max. ±4 pagina's):
   - de ruggengraat (welk begrip, welke bestaande state);
   - de kaart engine → rol in de loop;
   - de nieuwe Home en hoe de zes initiatiefroutes samenkomen;
   - een uitgeschreven spelscenario van twee seizoenen zoals de speler het beleeft.
   **Leg dit voor aan de eigenaar en wacht op akkoord.**
3. **Bouw het in het hele spel,** in opeenvolgende PR's: eerst de ruggengraat en Home, dan de koppeling van
   initiatieven, dan het koppelen van inkomende gebeurtenissen en uitkomsten aan ambities.
   Na elke PR: zelf spelen en beschrijven hoe het voelt.
4. **Klaar wanneer** een nieuwe speler zonder uitleg binnen tien minuten een ambitie kiest, begrijpt wat ervoor nodig
   is, de eerste stappen zet, en na een paar seizoenen kan vertellen wat zijn keuzes hebben opgeleverd.

## Niet doen
Balans tunen, nieuwe audits of meetrapporten schrijven als vervanging van spelen en bouwen, een rewrite,
een nieuwe visuele stijl, of extra meldingen/pop-ups om "activiteit" te creëren.
