# The Commissioner — ideatiedocument

> Doel van dit document: het concept zo scherp en volledig beschrijven dat een buitenstaander (mens of AI) het kan beoordelen, aanvallen en verbeteren **zonder de code te zien**. Het bevat wat er nu is, wat we geleerd hebben, het voorgestelde concept, een eerlijke validatie en de open vragen.

---

## 1. Het spel in één alinea

Je bent **voorzitter van een nationale voetbalbond**. Je leidt een voetballand naar succes, in de competitie en met het nationale elftal. Je speelt geen club, geen trainer en geen wedstrijden. Je bestuurt **het systeem**: de regels, het geld en de prikkels. Daarbinnen leeft een volledig gesimuleerde voetbalwereld (clubs, spelers, transfers, jeugd, Europese bekers, interlands) die ook zonder jou doordraait. De vraag van het spel: **wat wordt dit voetballand onder jouw leiding?**

## 2. Bindende ontwerpprincipes (van de eigenaar)

1. **De voorzitter bestuurt beleid en het systeem, niet de incidenten.** Incidenten zijn voor commissies.
2. **De wereld draait zelf.** Clubs, spelers en blokken hebben eigen belangen en handelen zonder jou.
3. **Geen goedkeuringsgameplay en geen verplichte klikken.** Het spel mag je nooit dwingen elke week iets te doen. Kunstmatige drukte is een ontwerpfout.
4. **Tegenstand is echt.** Blokken van clubs en supporters organiseren zich tegen je, en je kunt worden afgezet.
5. **Leiderschap maakt het verschil.** De wereld groeit uit zichzelf een beetje, maar blijvend succes hangt af van jouw keuzes.
6. **Mobile first, retro, speelbaar in de browser.**

## 3. Wat er nu gebouwd is

### 3.1 De simulatie-engine (bestaand, uitgebreid)
- **Een volledige voetbalwereld** met echte landen, divisies (tier 1 tot 4+), clubs met financiën, prestige en faciliteiten, en spelers met rating, potentieel, vaardigheden, leeftijd en nationaliteit.
- **Wekelijkse simulatie** van competities, bekers, Europese toernooien en interlands, plus transfers en contracten.
- **Jeugd:**
  - Elke club vult jaarlijks aan met jeugdspelers, met een doel van 4 à 5 spelers onder de 22 en maximaal 2 per club per jaar.
  - Spelers ontwikkelen zich elk seizoen richting hun potentieel, afhankelijk van minuten, leeftijd en training.
- **Ingrepen die de commissioner al heeft in de engine:**
  - extra groei voor binnenlandse spelers tot en met 23 jaar (de opleidingsregel);
  - extra jeugdinstroom voor clubs in tier 1 tot 4 (de academieregel);
  - een beperking op buitenlanders in de opstelling;
  - de bondscoach en de staf, die meetellen in interlands.

### 3.2 De commissioner-laag (gebouwd)
- **Een regelboek van 19 regels in hoofdstukken:**

  | Hoofdstuk | Regels |
  |---|---|
  | Geld | solidariteit, verdeling van de televisiegelden, Europese pot, parachute, grassroots-heffing, transferheffing |
  | Competitieformat | extra Europese plek, gesloten competitie, beschermde promotie |
  | Financiële regulering | licenties, loonplafond, uitgavenregel |
  | Talent en nationaal elftal | academie, homegrownquotum, buitenlanderslimiet, opleiding, voorrang voor het nationale team |
  | Supporters | ticketplafond, supporterszetel |

  Veel regels hebben drie niveaus (licht, normaal, zwaar).
- **Het Congres.** Een jaarlijks congres in de zomer, plus een extra congres dat geld kost. Een regel gaat erdoor met 60% van de stemmen. Elke club uit de hoogste divisie heeft één stem, en de lagere divisies stemmen als één blok.
- **De vier blokken:** de Elite, het Midden, de Strugglers en de Football League (de lagere divisies). Elk blok heeft een stemming, eisen, wrok en eigen moties.
- **Middelen:** vertrouwen (bij 0 word je afgezet), invloed (politiek kapitaal), de bondskas en supporters.
- **Verkiezingen** aan het eind van een mandaat, tegen een rivaal.
- **Het nationale team:** een snapshot met ranking, de beste elf, het aandeel binnenlandse spelers en het aantal onder de 23. De bondscoach en de staf zijn aan te stellen.
- **Dossiers (laatste stap).**
  - Tien soorten problemen ontstaan uit de cijfers van de engine, zoals "144 clubs onder divisie 2 in het rood" of "7 onder-21-spelers dit jaar naar het buitenland".
  - Elk dossier doorloopt drie fasen (signaal, druk, crisis) en sluit als opgelost, vanzelf weggezakt of mislukt. Het telt mee bij de verkiezing.
- **Visueel:** een krantenbriefing, radar- en ladderdiagrammen, een piramide van de divisies, een opstelling op het veld en een hoofdelijke stemming club voor club.

### 3.3 Feedback van de eigenaar na het spelen
- *"Begint ergens op te lijken, maar nog te veel sandbox en te weinig verhaal en begrip van wat de impact is."*
- *"Het moet een leuk spel zijn; waar komt onze dopamine vandaan?"*
- *"Ik wil niet elke week gedwongen zijn om iets te doen, dat is artificial."*
- **De kerninzicht van de eigenaar:** *"De dopamine zit hem in de talentenfabriek, de league, de simulatie, en onze impact daarop."*

## 4. Diagnose: waarom het nu niet verslavend is

| Probleem | Gevolg |
|---|---|
| De beloning komt laat en is abstract: een regel verschuift seizoenen later wat gemiddelden | Er is geen moment waarop je denkt: "dát heb ík gedaan" |
| De simulatie is rijk, maar zit verstopt achter bestuursschermen | De speler kijkt naar formulieren in plaats van naar zijn voetbalwereld |
| Het spel toont nergens oorzaak en gevolg | Je kunt niet leren, dus geen meesterschap |
| De weekstructuur nodigt uit tot klikken | Kunstmatige drukte, precies wat de eigenaar niet wil |
| Spelers en clubs zijn bewijs, geen personages | Er is geen verhaal en geen gehechtheid |

## 5. Het concept: de voetbalwereld als tuin

### 5.1 De kern
> **Je stelt het systeem bij, de simulatie draait, en je ziet je voetballand iets voortbrengen dat er zonder jou niet was, met jouw vingerafdruk erop.**

Wat je voelt, lijkt op een tuin, SimCity of de jeugdintake-dag in Football Manager: je plant, je wacht en je kijkt wat er opkomt. De dopamine komt uit drie bronnen, in deze volgorde:

1. **De talentenfabriek.** Jongens die onder jouw beleid binnenkomen, doorbreken, interlands spelen en voor grote bedragen vertrekken.
2. **De competitie.** Een spannender of eerlijker competitie die je met eigen ogen ziet ontstaan: een kleine club die opklimt, een titelrace tot de laatste speeldag.
3. **Het nationale elftal.** Het lange hoogtepunt: een toernooi met spelers uit jouw jaargangen.

### 5.2 De loop

```
   ┌──────────────────────────────────────────────────────────┐
   │ 1. Knoppen zetten   regels · geld · bondscoach · Congres │
   │          ↓                                               │
   │ 2. De wereld draait  je kijkt mee, zo snel als je wilt   │
   │          ↓                                               │
   │ 3. Opbrengst         talenten, competitie, interlands    │
   │                      elk met "waarom": jouw regel        │
   │          ↓                                               │
   │ 4. De oogst          wat ging erin, wat kwam eruit       │
   │          ↓                                               │
   └──── nieuwe ambitie, knoppen bijstellen ──────────────────┘
```

Dit sluit aan op de kernloop van het overkoepelende project: *Ambitie → Plan → Handelen → De wereld werkt → Uitkomst → Nieuwe ambitie.*

### 5.3 Concrete mechanieken

**A. Jaargangen (de pil)**
- Elke jeugdlichting die onder jouw presidentschap binnenkomt, is een jaargang: "Jaargang 2027", met namen.
- Je volgt ze door hun mijlpalen: profdebuut, basisplaats, doorbraak (rating boven X), jeugdinterland, A-interland, grote transfer en de eerste wedstrijd op een toernooi.
- **Toeschrijving per speler:** de engine houdt bij welke regel hem hielp:
  - *instroom:* "kwam binnen via de academieregel; zonder die regel had zijn club hem niet opgenomen";
  - *groei:* "+3 rating door de opleidingsregel";
  - *minuten:* "speelde 1.800 minuten dankzij het homegrownquotum";
  - *behouden:* "bleef in eigen land door de transferheffing".
- Dit moet **eerlijk** zijn: alleen toeschrijven wat de engine aantoonbaar deed, geen verzonnen verbanden.

**B. Het fabrieksscherm**
- De pijplijn als beeld: instroom per jaar, dan ontwikkeling, dan doorbraak, en daarna blijven of vertrekken. Jouw regels staan als knoppen aan de pijp.
- Ranglijsten: de beste talenten van het land, de beste opleidingsclubs, de grootste doorbraken van het jaar.
- Een vergelijking met het jaar voordat je begon, of met vergelijkbare landen.

**C. De competitie als levend scherm**
- De titelrace en de degradatiestrijd als verhaal: spanningsmeter, beslissende speeldagen, verrassingen.
- Jouw invloed erbij: "Brentford kon investeren dankzij €4m solidariteitsgeld", "het verschil tussen de top vier en de rest daalde van 22 naar 14 punten sinds jouw verdeelregel".

**D. Doorspelen zonder dwang**
- De weekknop wordt **"door naar het volgende moment"**. De tijd loopt tot er iets gebeurt dat ertoe doet: een doorbraak uit je jaargang, een beslissende speeldag, het Congres of een crisis die jouw beleid raakt.
- Een seizoen bevat zo'n zes tot tien momenten. Niets doen is altijd geldig.

**E. Wat blijft, als middel en niet als doel**
- Het Congres, de blokken en de dossiers blijven bestaan, maar dienen nu de fabriek en de competitie.
- Een blok stemt tegen je academieregel omdat het geld kost. Je moet ze overtuigen, met bewijs uit je eigen jaargangen.
- Politiek is het **instrument**, voetbal is de **beloning**.

### 5.4 Het hoogtepunt (waar je jaren naartoe speelt)
Het nationale elftal speelt een WK of EK. Het spel toont de elf, en bij elke speler: *jaargang 2028, binnengekomen via de academieregel, doorgebroken bij een club uit tier 2 dankzij het homegrownquotum.* Scoort hij in de halve finale, dan is dat jouw jongen.

## 6. Validatie

### 6.1 Tegen de ontwerpprincipes
| Principe | Voldoet het concept? |
|---|---|
| Beleid, geen incidenten | ✅ Je zet knoppen op systeemniveau. Spelers volg je, je stuurt ze niet. |
| De wereld draait zelf | ✅ De fabriek en de competitie draaien zonder jou. Jij beïnvloedt alleen de kansen. |
| Geen verplichte klikken | ✅ Door naar het volgende moment, en niets doen is geldig. |
| Echte tegenstand | ⚠️ Blijft via de blokken en het Congres, maar het risico is dat de politiek naar de achtergrond verdwijnt. Zie 6.4. |
| Leiderschap maakt het verschil | ⚠️ Alleen als de toeschrijving zichtbaar verschil laat zien. Nu zijn de effecten van regels klein (+1 tot +3 rating). |

### 6.2 Tegen referentiespellen
| Spel | Wat werkt daar | Wat we overnemen |
|---|---|---|
| **Football Manager**: jeugdintake-dag en wonderkids | Jaarlijkse spanning over de nieuwe lichting en gehechtheid aan zelf opgeleide spelers | Jaargangen, mijlpalen, gehechtheid |
| **SimCity / Cities: Skylines** | Je ziet het systeem leven, en kijken is al leuk | De competitie en de fabriek als levend beeld |
| **Democracy 3/4** | Beleid als knoppen met zichtbare effectwebben | Oorzaak en gevolg tonen bij elke regel |
| **Crusader Kings / Paradox-spellen** | De tijd loopt en pauzeert alleen bij momenten die ertoe doen | Door naar het volgende moment |
| **No. 10: Full Confidence / Suzerain** | Facties die je kunnen afzetten, problemen die zich opstapelen | Het Congres, de blokken, de dossiers als politieke laag |
| **RimWorld** (verhalenverteller) | De simulatie maakt verhalen, het spel licht ze uit | Momenten selecteren uit de engine in plaats van ze te scripten |

### 6.3 Haalbaarheid in de engine
| Nodig | Status |
|---|---|
| Jeugdinstroom per club per jaar | ✅ Bestaat |
| Ontwikkeling per speler per seizoen, met de vorige rating | ✅ Bestaat (`p.development`) |
| Het effect van de commissioner op groei en instroom | ✅ Bestaat, maar wordt nog niet per speler gelabeld |
| Toeschrijving per speler (welke regel hielp hoeveel) | ❌ Moet nog gebouwd worden. Te doen: label opslaan op het moment dat de bonus wordt toegepast. |
| Mijlpalen (debuut, interland, transfer) | ⚠️ De data bestaat (minuten, selecties, transfers), maar er is nog geen detectie |
| Een tegenfeitelijk "zonder jou"-scenario | ❌ Duur: een tweede simulatie is te zwaar. Alternatief: alleen toeschrijven wat direct gelabeld is. |
| Snelheid | ⚠️ Een seizoen kost enkele seconden en de selecties van het nationale team ~0,9 s (gecached). Doorspelen naar het volgende moment moet vlot blijven. |

### 6.4 Risico's en eerlijke zorgen
1. **De effecten zijn te klein om te voelen.** +1 tot +3 rating per seizoen is realistisch, maar valt misschien niet op. Moeten effecten groter, of moet de presentatie het kleine verschil uitvergroten (cumulatief over jaren)?
2. **Het wordt een idle-spel.** Als kijken het leuke deel is, wat doe je dan nog? Het risico is dat de speler alleen doorspeelt. Tegengif: schaarste. Regels kosten geld en invloed en stuiten op blokken. Je kunt niet alles tegelijk.
3. **Valse toeschrijving.** Als het spel overal "dankzij jou" op plakt, verliest het betekenis. Alleen aantoonbare effecten, en ook eerlijk tonen wat níét door jou kwam.
4. **De politiek verdwijnt.** De blokken en het Congres zijn het echte spel van keuzes en tegenstand. Als de fabriek alle aandacht krijgt, worden die een formaliteit.
5. **De wachttijd tot de beloning.** Een talent doorbreekt pas na 3 tot 5 seizoenen. Wat geeft dopamine in seizoen 1? Kandidaten: de intakedag, de eerste debuten en de competitie op korte termijn.
6. **Echte namen en echte clubs.** De engine gebruikt echte clubnamen. Fictieve jeugdspelers zijn geen probleem, maar dat vraagt aandacht bij verdere verhaallagen.

## 7. Open vragen (graag kritisch beantwoorden)

1. **Is de talentenfabriek sterk genoeg als kern**, of is het een sterk onderdeel van een grotere kern? Wat is dan de echte kern?
2. **Hoe zorg je voor dopamine in het eerste seizoen**, als talenten jaren nodig hebben?
3. **Hoe houd je keuzes betekenisvol** als de wereld zelf draait? Wat zijn de echte dilemma's? Bijvoorbeeld: een academieregel helpt talent maar kost kleine clubs geld, en de Elite wil een gesloten competitie maar dat doodt de piramide.
4. **Hoe toon je oorzaak en gevolg eerlijk en leesbaar** op een telefoonscherm?
5. **Welke rol houdt de politiek** (Congres, blokken, dossiers)? Het voorstel is: instrument in plaats van doel. Klopt dat, of verliest het spel dan zijn spanning?
6. **Welke momenten verdienen een onderbreking** bij doorspelen, en welke niet?
7. **Wat is het eindspel?** Een WK winnen? De sterkste competitie van Europa bouwen? Een eigen scorebord? Hoe lang moet een sessie of een carrière duren?
8. **Welke referentiespellen missen we?** Bijvoorbeeld de commissionermodus van Out of the Park Baseball, Motorsport Manager of Two Point Hospital.
9. **Wat zou je schrappen?** Welke bestaande systemen zitten de kern in de weg?

## 8. Voorgestelde bouwvolgorde (na validatie)

1. **Toeschrijving in de engine:** per speler opslaan welke regel instroom, groei of minuten gaf.
2. **Jaargangen en mijlpalen:** detectie van debuut, doorbraak, interland en transfer.
3. **Het fabrieksscherm.**
4. **Door naar het volgende moment:** de weekklik vervangen door momenten.
5. **De competitie als levend scherm**, met jouw invloed erbij.
6. **De oogst aan het seizoenseinde.**
7. **Het hoogtepunt van het toernooi**, met de afkomst van elke speler.

---

## Opdracht voor de reviewer

Je bent een ervaren gamedesigner (management- en simulatiespellen). Lees dit document en:
1. Beoordeel of het concept in hoofdstuk 5 een **verslavende, kwalitatieve gameplayloop** oplevert. Wees eerlijk en concreet.
2. Beantwoord de open vragen uit hoofdstuk 7.
3. Benoem de **grootste zwakte** van het concept en stel een betere oplossing voor.
4. Stel waar nodig een **alternatieve kernloop** voor, die binnen de ontwerpprincipes van hoofdstuk 2 blijft.
5. Geef een top 3 van mechanieken die het meeste speelplezier per bouwuur opleveren.


---

# Revisie 2 — besluitvoorstel (nog niet goedgekeurd)

De oorspronkelijke tekst hierboven blijft als historisch ontwerp behouden. Bij tegenstrijdigheid geldt deze revisie als nieuw voorstel, niet als implementatiecontract.

## Kern: een voetballand veranderen

De tuin is de beloning, niet de volledige game. De speler ontdekt een kans, kiest een haalbare hervorming, verwerft steun, ziet clubs autonoom reageren en krijgt daardoor andere toekomstige mogelijkheden. Geen strategie-selector: de combinatie van beleid en resultaten bepaalt de identiteit van het land. Geen verplichte weektaken.

De cruciale hypothese is dat een speler na een resultaat een nieuw plan bedenkt. Als hij alleen verder klikt om een hogere rating te zien, is de loop niet geslaagd.

## Referentieonderzoek en grenzen

- [Victoria 3, ontwikkelaarsdagboek 57](https://www.paradoxinteractive.com/games/victoria-3/news/dev-diary-57-the-journey-so-far): economische ontwikkeling verandert de samenstelling en macht van belangengroepen. De ontwikkelaars beschrijven ook waarom voortdurend wisselende groepen onbegrijpelijk waren. Vertaling: behoud herkenbare clubblokken, maar laat hun leden en concrete belangen veranderen; wijzig geen formeel stemgewicht zonder regelwijziging.
- [Victoria 3, dagboek 80](https://www.paradoxinteractive.com/games/victoria-3/news/dev-diary-80-law-enactment-and-revolution-clock-in-13): politieke groepen kunnen zelf beleidsverzoeken doen die de speler mag negeren. Vertaling: een voorstel van clubs is een mogelijkheid, geen verplichte inbox-taak.
- [Football President](https://www.footballpresidentcareer.com/play): het publiek toegankelijke scherm toont formele hervormingen met lobbyperiode, congresbeperking en stakeholderreacties. [Modusoverzicht](https://www.footballpresidentcareer.com/) toont dat FA President nadruk legt op kwalificatie en infrastructuur, FIFA President op wereldbestuur. Onze differentiatie: een persistente nationale clubwereld die onder beleid autonoom evolueert, niet een reeks presidentiële incidenten of AI-beoordelingen van tactiek.
- [OOTP player development](https://wiki.ootpdevelopments.com/index.php?title=OOTP_Baseball%3AScreens_and_Menus%2FTeam_Menu%2FPlayer_Development): ontwikkelingsbudget beïnvloedt kansen, zonder garantie, en wordt in de voorbereiding vastgesteld. [Spelerontwikkeling](https://wiki.ootpdevelopments.com/index.php?title=OOTP_Baseball%3AScreens_and_Menus%2FPlayer_Profile%2FPlayer_Ratings%2FPlayer_Development) koppelt ontwikkeling ook aan speeltijd en begeleiding. Vertaling: beleid verandert kansen, geen gegarandeerde wonderkids. Jaarlijkse intake is een herkenbaar ritueel, maar bestaande spelers geven onmiddellijk verhaal.

Onderzoek betreft concrete gedocumenteerde mechanieken en publiek leesbare schermen; geen hands-on sessies uitgevoerd. Concurrentieanalyse en spelplezier blijven dus voorlopig. Voor bouwgoedkeuring: speel Football President FA/FIFA, OOTP meerdere seizoenen en Victoria 3 minstens één hervormingscyclus; log beslissingen, wachttijd, terugkoppeling en redenen om verder te spelen.

## Vijf papieren carrières

Alle voorbeelden gebruiken dezelfde hypothetische Nederlandse startwereld: financieel kwetsbare lagere clubs, enkele kansrijke U21-spelers, rijke topclubs en een nationale kwalificatiecampagne. Namen en uitkomsten zijn illustratief, geen engine-resultaten. Elk seizoen bevat keuze / autonome ontwikkeling / gevolg en nieuw dilemma. Vier jaar is een testmandaat, geen verplichte carrièredduur.

### A. Exporterende talentenfabriek
| Jaar | Keuze | Autonome wereld | Consequentie en volgende vraag |
|---|---|---|---|
| 1 | Lichte academieregel, bestaande U21 volgen | Een 19-jarige debuteert; nieuwe lichting verschijnt | Extra instroom aantoonbaar; kleine clubs vrezen kosten. Financiering of tempo aanpassen? |
| 2 | Solidariteit als financiering voorstellen | Een opleidingsclub verkoopt een talent; andere talenten stranden op de bank | Verkoop maakt club minder afhankelijk; speelminuten blijken bottleneck. Quotum of vrijheid? |
| 3 | Licht homegrownquotum, indien uitvoerbaar | Clubs selecteren vaker eigen jeugd; een talent vertrekt alsnog | Extra minuten alleen claimen bij aantoonbare selectieverschillen. Topclubs vragen uitzonderingen. |
| 4 | Quotum behouden of versoepelen | Eerste gevolgde speler bereikt nationale selectie; andere mislukt | Verkiezing draait om opbrengst versus kosten. Volgend mandaat: talent behouden of exportmodel versterken? |

### B. Europese concurrentiekracht
| Jaar | Keuze | Autonome wereld | Consequentie en volgende vraag |
|---|---|---|---|
| 1 | TV-verdeling richting topclubs | Een topclub investeert; een middenclub verkoopt noodgedwongen | Geldstroom direct zichtbaar, Europese winst onzeker. Solidariteit als compromis? |
| 2 | Beperkte solidariteit of niets doen | Topclub bereikt Europese knock-outfase; binnenlandse titelrace wordt eenzijdiger | Europese inkomsten kunnen kloof vergroten. Middenclubs organiseren tegenvoorstel. |
| 3 | Uitgavenregel of behoud vrije markt | Een ambitieuze club mist Europees voetbal en krijgt financiële problemen | Regulering kan risico beperken maar investeringen remmen. Coalitie verandert. |
| 4 | Onderhandel over verdeling | Europees resultaat valt tegen ondanks hogere budgetten | Geen gegarandeerd succes; verkiezing kan verloren gaan. Volgend mandaat: bredere competitieve basis? |

### C. Gezonde piramide en volksvoetbal
| Jaar | Keuze | Autonome wereld | Consequentie en volgende vraag |
|---|---|---|---|
| 1 | Solidariteit invoeren | Een kwetsbare club blijft overeind; een andere blijft verlieslatend | Directe uitkering zichtbaar, overleving niet automatisch toegeschreven. Licenties nodig? |
| 2 | Gefaseerde licenties | Een promovendus investeert voorzichtig; topclub verzet zich tegen verdeling | Financiële discipline kan sportieve groei vertragen. |
| 3 | Ticketplafond alleen indien echte inkomstenkoppeling bestaat | Een regionale club promoveert; bezoekersontwikkeling kan tegenvallen | Betaalbaarheid versus inkomsten; zonder enginekoppeling geen effectclaim. |
| 4 | Herzie solidariteit op basis van resultaten | Nieuwe promovendus verandert belangen en stemgedrag | Coalitie van jaar 1 is niet meer vanzelfsprekend. Volgend doel: Europese groei zonder piramide te verzwakken. |

### D. Slecht beleid
| Jaar | Keuze | Autonome wereld | Consequentie en volgende vraag |
|---|---|---|---|
| 1 | Zware academie-eisen zonder financiering | Kwetsbare clubs kampen met kosten | Indien kosten echt gemodelleerd zijn: tegenstand groeit; herstel mogelijk. |
| 2 | Ook zwaar quotum en uitgavenbeperking | Clubs met dunne selecties worstelen; talent vertrekt | Conflicterende regels beperken opties. Voorstellen kunnen stranden. |
| 3 | Weiger compromis | Blokken dienen tegenmoties in; resultaten kunnen ook toevallig goed zijn | Geen kunstmatige straf voor iedere keuze. Afzetting mogelijk op bestaande vertrouwensregels. |
| 4 | Indien nog in functie: herstelpakket of volhouden | Clubs reageren op gewijzigde middelen | Verkiezingsverlies of herstel; bij eerdere afzetting eindigt de carrière eerlijk, geen geforceerd vierde jaar. |

### E. Vrijwel niets doen
| Jaar | Keuze | Autonome wereld | Consequentie en volgende vraag |
|---|---|---|---|
| 1 | Geen hervorming | Debuten, transfers, titelrace | Wereld blijft interessant; geen gratis beleidseffecten. |
| 2 | Laat clubmotie passeren zonder eigen initiatief | Een club groeit, andere krimpt | Bestaande regels en economie bepalen resultaat. |
| 3 | Behoud status quo | Nationale ploeg kwalificeert zich mogelijk; kwetsbare clubs kunnen herstellen of verslechteren | Niet ingrijpen is soms rationeel. Alleen echte gevolgen tellen. |
| 4 | Verkiezing op feitelijke staat van het voetbal | Nieuwe talenten en clubhistorie bestaan ook zonder speler | Herverkiezing mogelijk bij goede autonome resultaten; geen verborgen inactiviteitsstraf. Vergelijk met actieve carrières. |

## Mechanische contracten

1. Politieke steun per voorstel volgt uit verwachte clubimpact (kosten, inkomsten, selectiebeperkingen) plus bestaande houding en eerder ervaren gevolgen. Blokken geven begrijpelijke redenen; formele stemmen blijven volgens bestaande congresregels. Geen koopbare universele goedkeuring.
2. Een hervorming heeft een ingangsdatum, concrete engine-hook, begunstigden, kosten en onzekerheid. Als een hook ontbreekt, is de regel voor de test niet beschikbaar. Geen cosmetische effecten.
3. Interactie tussen regels ontstaat via gedeelde toestand: academie verhoogt instroom; speeltijd beïnvloedt groei; solidariteit verandert beschikbare middelen. Vermijd een handgeschreven matrix met tientallen magische bonussen.
4. Een bewijsrecord bevat datum, entiteit-ID, regel-ID, directe wijziging en eenheid. Alleen extra instroom of expliciete groeibonus direct claimen wanneer de engine die daadwerkelijk toepast. Voor minuten is vergelijking met selectie zonder beperking nodig; voor transferbehoud idem. Anders label 'sinds invoering', niet 'dankzij'.
5. Politieke terugkoppeling gebruikt dezelfde gemeten toestand, niet de tekst van een nieuwsbericht. Een club die financieel herstelt kan andere prioriteiten krijgen. Verandering moet uitlegbaar en niet iedere week willekeurig zijn.
6. Gebeurtenissen krijgen stabiele ID, datum, type, relevantie, betrokken entiteiten en eventueel bewijsrecord. Deduplicatie en cooldown voorkomen repetitie. Reguliere uitslagen blijven raadpleegbaar. Hoogtepunten stoppen optioneel; urgente constitutionele momenten stoppen altijd, met geldige optie niets te doen waar mogelijk.
7. Jaaroogst toont start/eind, direct beleidseffect, autonome ontwikkeling, gemiste verwachting en nieuw voorstel. Historie bewaart namen en mijlpalen over seizoenen; geen verborgen potentieel tonen als scouting het niet rechtvaardigt.

## Alternatieven en keuze

A: pure observer met jaargangen — goedkoop, sterke emotie, zwakke agency.
B: politieke onderhandelingsgame — sterke agency, risico dat voetbal decor wordt.
C: voetbalecosysteem met beleidsfeedback — aanbevolen hypothese; combineert A en B, maar vereist echte koppelingen.
D: campagne met vaste missies — duidelijke doelen, maar strijdig met vrijheid als verplicht. Optionele persoonlijke ambitie kan later zonder nieuw scorestelsel.

Kies C voor één verticale slice; geen volledige vijf modellen bouwen. De scenario's zijn hypothesen die uit bestaande regels moeten ontstaan.

## Inventaris en minimale scope

Status gebaseerd op oorspronkelijke IDEATION, niet op nieuwe code-audit. Eerst hooks verifiëren.
| Onderdeel | Besluit |
|---|---|
| Weekengine, clubs, spelers, competities, transfers | Hergebruiken; geen uitbreiding |
| Academie en opleidingsbonus | Hergebruiken en direct bewijs loggen |
| Solidariteit/TV-verdeling | Alleen activeren in slice na verificatie van echte geldstromen |
| Homegrown, licenties, ticketplafond en overige regels | Achter verdieping of tijdelijk niet beschikbaar indien hook ontbreekt |
| Congres, blokken, verkiezing | Hergebruiken; steun koppelen aan concrete impact |
| Dossiers | Alleen relevante toestandsovergangen publiceren; geen parallelle takenlijst |
| Vertrouwen/invloed | Bestaand behouden voor test, niet uitbreiden; uitleg bij wijzigingen |
| Nationale selectie | Hergebruiken; mijlpalen koppelen aan stabiele speler-ID |
| Gazette | Primaire startpagina; nieuws uit echte gebeurtenissen |
| Radar, losse dashboards | Verbergen achter detail; geen engine verwijderen |
| Jaargangen, historie, eventdetectie | Minimale nieuwe gegevenslaag |
| Tijdknop | Week, volgend hoogtepunt, congres, seizoenseinde; geen nieuwe kalenderengine |

### Verticale slice
Eén land, bestaande wereld, vier seizoenen, maximaal drie geverifieerde beleidshefbomen (academie, opleiding, één geldverdelingsregel indien aanwezig). Eén bestaand congres, één verkiezing, bestaande blokken. Volg drie bestaande talenten en één nieuwe lichting plus twee clubs. Nieuws: debuut, intake, transfer, titel/promotie, nationale selectie, financiële omslag en congres. Eén seizoensrapport. Geen nieuwe competities, incidenten, dashboards, valuta, tactiek of scripted uitkomsten.

Volgorde: (0) code-audit en nulmeting; (1) één echte hervorming met bewijs en terugkoppeling end-to-end; (2) nieuws en tijdsprongen rond die slice; (3) tweede concurrerende beleidsroute en vierjaars historie; (4) playtest en pas dan uitbreiden. Dit voorkomt dat een aantrekkelijke nieuwsfeed een ontbrekende gameplayloop maskeert.

## MVGL en falsifieerbare playtest

Ontdek → kies tussen hervormingen of status quo → congres → autonome wereld → zichtbaar effect en neveneffect → veranderd politiek voorstel → vrijwillig volgende cyclus.

Technisch: vaste startseed, gelijke uitgangspositie, minimaal vijf runs per route plus status quo; waar mogelijk afzonderlijke RNG-stromen zodat beleidswijzigingen niet alle toevalsuitkomsten verschuiven. Vergelijk directe geldstromen, instroom, groei, clubstatus en stemmen; rapporteer spreiding. Geen statistische causaliteitsclaim op basis van vijf runs. Controleer behoud van geld bij herverdeling, geen dubbele events, correcte datums en save/reload. Tijdsprongen mogen geen congres of verkiezing overslaan. Mobiel 393px zonder horizontale scroll. Meet simulatietijd op werkelijk testapparaat.

Menselijk: minimaal vijf onafhankelijke testers, zonder uitleg behalve startscherm. Eerste seizoen streefwaarde 5–10 minuten, mandaat 30–45 minuten; meet in plaats van afdwingen. Minimaal vier kunnen hun eerste dilemma en één aantoonbaar effect in eigen woorden uitleggen; minimaal drie kiezen vrijwillig een volgende cyclus en kunnen benoemen wat zij anders willen doen. Laat spelers twee routes vergelijken. Log verveling, onbegrijpelijke causaliteit, zinloze keuzes en aantal verplichte klikken. Kleine steekproef is formatief, geen bewijs van marktfit.

Stopcriteria: als beleid alleen cijfers verandert zonder nieuw dilemma, herontwerp terugkoppeling; als niets doen structureel wordt gestraft zonder wereldreden, herstel; als spelers alleen doorklikken, test andere kern voordat nieuwe features worden gebouwd.

## Besluit gevraagd

Goedkeuring uitsluitend voor de verticale slice na code-audit en hands-on referentietest. Geen main-merge. Geen gameplaycode in deze revisie. Onbevestigde hooks, voorbeeldscenario's en tijdsdoelen zijn expliciet aannames.
