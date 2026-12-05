# Prompt voor elke ontwikkelronde: maak het bestaande spel beter

Je werkt aan **Northmarch**, een spel over het besturen van een voetbalclub. Het hele spel staat in één bestand: `playtest/chatgpt.html`. Repo: `Blauwev0gel/front-office-fc`. Begin vanaf de laatste `main` en maak een eigen branch. Lees `AGENTS.md` en de grondwet voor de harde grenzen; verder heb je geen documenten nodig.

## De opdracht in één zin
Zorg dat de speler na deze ronde als voorzitter iets kan doen wat hij eerst niet kon, dat dit zijn club echt verandert, en dat hij dat ziet en voelt.

Het spel heeft de engines al:
- investeren;
- personeel aannemen;
- afdelingen ontwikkelen;
- opdrachten geven;
- onderhandelen;
- relaties onderhouden.

Je bouwt geen nieuwe. Je maakt de bestaande **toegankelijker, invloedrijker en leuker**.

## Wat je niet doet
- Geen nieuw model, kader, contract, fasesysteem, strategiesysteem of overkoepelende architectuur.
- Geen nieuw ontwerpdocument. Documentatie is beperkt tot de matrixrijen die je raakt en de PR-beschrijving.
- Geen ronde die alleen meldingen, rapporten of vergaderingen herschrijft. Een tekst of scherm verander je alleen als dat een beslissing mogelijk, begrijpelijk of voelbaar maakt.
- Geen balans- of RNG-wijzigingen om een gewenste uitkomst af te dwingen. Wel mag een bestaande actie een groter of duidelijker effect krijgen als ze nu praktisch niets doet. Leg dat dan uit.
- Je focust niet op één carrièrepad. Wat je verbetert, moet werken voor elke club en elke strategie.

## Werkwijze: spelen, kiezen, veranderen, opnieuw spelen

### 1. Speel eerst (verplicht, vóór je code leest)
Open het spel in een echte browser op 390×844. Dat kan zonder netwerk: zet `playtest/chatgpt.html` lokaal neer en open het via `file://` met Playwright/Chromium. Speel als voorzitter minstens één volledig seizoen tot en met de AGM. Begin bij de oprichting, met een kleine club. Houd tijdens het spelen een logboek bij van elk moment waarop:
- **je niets zinvols kon doen**, of niet wist wat je kon doen;
- **je iets deed en geen verschil zag** voor je club;
- **je een keuze kreeg die nergens op sloeg** voor jouw club. Voorbeeld: een dorpsclub zonder afdelingen krijgt een wervingsvergadering met vier beleidskeuzes, en jij adviseert jezelf als "Chairman · books";
- **je je verveelde**, of klikte zonder na te denken;
- **je iets leuks of spannends meemaakte.** Dat wil je versterken, niet slopen.

Noteer bij elk moment de week, het scherm en een screenshot.

### 2. Kies maximaal drie verbeteringen
Kies uit je logboek de momenten met de grootste winst. Vul **vóór je codeert** per verbetering de drie vragen in, concreet en met een voor/na-situatie:
1. **Wat kan ik als speler nu doen wat ik voorheen niet kon?** Bijvoorbeeld: "In week 1 kan ik een vrijwilliger als jeugdtrainer werven, waardoor …"
2. **Welk daadwerkelijk verschil maakt dat voor mijn club?** Een meetbare verandering in de staat van de club: spelers, geld, afdelingsniveau, relaties, resultaten, mogelijkheden.
3. **Waarom maakt dit het spel leuker?** Denk aan zichtbare ontwikkeling, een echte afweging, spanning, een persoonlijk verhaal, een succes of een tegenslag.

Is een antwoord vaag ("meer duidelijkheid", "betere feedback", "rijkere ervaring"), dan voer je die verbetering niet uit. Kies een andere.

Gebruik de vier vragen van de eigenaar als kompas:
- **Wat kan ik doen?** Investeren, personeel, afdelingen, opdrachten, onderhandelen, relaties.
- **Waarom zou ik?** Omdat het de club beter maakt of nieuwe mogelijkheden opent.
- **Wat maakt het uitdagend?** Beperkte middelen, verschillende belangen, concurrentie, onzekerheid, consequenties.
- **Wat maakt het leuk?** Zichtbare clubontwikkeling, persoonlijke verhalen, successen, tegenslagen, binding.

### 3. Verander het spel
- Werk in de bestaande functies en hun echte aanroepers. Het script heeft veel latere wrappers, dus zoek de effectieve definitie.
- Gebruik bestaande acties, staat en schermen. Een nieuwe knop of keuze is prima als ze een bestaande engine aanstuurt.
- Elke verandering moet in het spel zichtbaar zijn: wat er kan, wat het kost, wie het doet, en wat het opleverde.
- Harde grenzen blijven:
  - geen automatisch lenen, verwateren of onomkeerbaar investeren zonder instemming;
  - random alleen via `rnd()`;
  - oude saves blijven laden;
  - de wereld en de staf handelen zelf;
  - echte mislukking blijft mogelijk.

### 4. Speel opnieuw en bewijs het verschil
- Speel **dezelfde situatie opnieuw** in de browser, met dezelfde seed als dat kan. Laat met screenshots vóór en na zien wat de speler nu kan.
- Doe twee runs van een seizoen met dezelfde seed, één keer als **actieve voorzitter** die de nieuwe mogelijkheid gebruikt en één keer **passief**. Laat zien waar de club aan het einde van het seizoen verschilt, en **waar de speler dat in het spel ziet**.
  - Is er geen verschil, of alleen in een getal dat de speler nergens ziet, dan is de ronde niet geslaagd. Zeg dat.
- Draai alle suites in `tests/*.cjs` en voeg een test toe voor wat je veranderde. Bekende fout op `main`: in `tests/ux12-gameplay.cjs` faalt "underperforming head surfaces restructure option". Meld die.
- Tests bewijzen alleen dat er niets kapot is. Ze bewijzen niet dat het spel leuker is.

## Als je niet kunt spelen
Kun je echt geen browser draaien, ook niet lokaal via `file://`, dan zeg je dat bovenaan de PR. De ronde geldt dan als **niet geverifieerd**. Lever in dat geval een speelscript van maximaal tien stappen voor de eigenaar: welke seed, wat hij moet doen, en wat hij vóór en na moet zien. Claim niet dat het spel leuker is geworden.

## Opleveren
Eén PR naar `main`. De beschrijving heeft precies deze vorm en wordt niet langer dan nodig:

```
## Wat ik speelde
Seed(s), club, hoeveel weken; de 3–5 belangrijkste momenten uit mijn logboek (met screenshot).

## Wat ik veranderde (max. 3)
Per verandering:
- Nu kan ik: …
- Verschil voor mijn club: … (actief vs passief, zelfde seed: …)
- Waarom leuker: …
- Voor/na: screenshot

## Wat niet lukte of ik liet vallen
…

## Tests
Welke suites echt draaiden, uitkomsten, bekende fouten.
```

Daaronder volgt een korte Nederlandse samenvatting voor de eigenaar. Als je de drie vragen voor een verandering niet overtuigend kunt beantwoorden, laat je die verandering uit de PR.
