# Football Commissioner — spelconcept

> Je bestuurt het voetbal van een land. Clubs, supporters en het buitenland leven hun eigen leven. Jij bepaalt de regels waarbinnen dat gebeurt, en je moet een meerderheid vinden om ze te veranderen.

Dit document beschrijft het spel als geheel. V1–V3 bouwden de onderdelen (Congres, wetten, crises, verkiezingen, jeugdbeleid). Dit concept zegt wat de speler de hele carrière doet, waarom, en wat het moeilijk en leuk maakt. Het is een ontwerprichting, geen toestemming om alles tegelijk te bouwen: de bouwvolgorde staat onderaan.

## 1. De fantasie

Je bent geen clubeigenaar die wint of verliest op het veld. Je wint als het voetbal dat jij achterlaat beter is dan het voetbal dat je aantrof, en als je lang genoeg aan de macht blijft om dat af te maken. Elke regel helpt iemand en kost iemand anders iets. Het spel draait om die ruil.

## 2. Vijf pijlers: wat "goed voetbal" is

Nu meet het spel per platform één getal. Het concept vervangt dat door vijf pijlers die altijd zichtbaar zijn, allemaal uit bestaande engine-data:

| Pijler | Meet (bestaande data) | Wie geeft erom |
|---|---|---|
| **Competitie** | Krachtverschil in de topdivisie, spanning in de titelrace, aantal verschillende kampioenen | Middenmoot, supporters |
| **Financiële gezondheid** | Clubs in het rood (div. 1–4), mediane kaspositie in de piramide | Football League, Degradatiekandidaten |
| **Talent** | Minuten voor spelers onder de 21, per domein (topdivisie / div. 2–4) | Football League, supporters |
| **Europa** | Coëfficiëntpositie → aantal Europese startplaatsen | Elite |
| **Supporters** | Bezettingsgraad en sentiment van de supporters | Supporters, iedereen indirect |

Elke wet duwt pijlers omhoog en omlaag. TV-solidariteit helpt Financiën en kost Europa. Een gesloten topdivisie helpt Financiën van de topclubs, maar kost Competitie en Supporters. De speler ziet die ruil vóór de stemming (verwachte richting) en erna (gemeten verandering met clubverhalen, zoals nu bij jeugd).

**Platform = twee pijlers die je belooft te verbeteren**, gekozen bij de start. De mandaatbeoordeling en verkiezing kijken naar die twee. Dat maakt de V3-jeugdlogica generiek in plaats van een aparte modus.

## 3. De carrière in vier bedrijven

1. **Aantreden: de stand van het voetbal.** Bij de start leest het spel de echte wereld en schrijft een briefing: de twee zwakste pijlers van dit land, met voorbeelden. Engeland: rijk, ongelijk, weinig jeugd. Nederland: talent, maar de Elite vertrekt naar het buitenland en de coëfficiënt is kwetsbaar. Italië: schulden. Dat is de ambitie van de MVGL: de speler kiest zijn platform op basis van een probleem dat hij ziet, niet uit een lijstje.
2. **Het eerste mandaat: leren regeren.** Drie zomercongressen, vier momenten per seizoen. Wetten worden aangenomen, clubs passen zich aan, blokken reageren, beloftes stapelen zich op.
3. **De verkiezing: een tegenkandidaat.** Herverkiezing is nu een stemronde. In het concept staat er een tegenkandidaat op uit het blok dat het meest ontevreden is (bestaand: stemming per blok, woordvoerders). Hij heeft een programma: "Ik schaf het balansfonds af." In het laatste seizoen voer je campagne: tegenbeloftes, deals, zetels. De verkiezing wordt het hoogtepunt van het mandaat in plaats van een rekensom.
4. **Nalatenschap.** Wie wordt weggestemd of stopt, ziet het voetbal toen en nu op vijf pijlers, welke wetten je overleefden, en de verhalen die erbij horen ("Wolfsburg drie jaar promotie geweigerd", "Stockport gered"). Later kan dit de opstap worden naar een Europese rol (zie fase C).

## 4. Het ritme: wat je doet en wanneer

| Moment | Wat jij doet | Wat de wereld doet |
|---|---|---|
| **Zomer · Congres** | Eén motie: nieuwe wet, amendement of intrekking. Lobbyen, deals, stemmen. Ingeloste en gebroken beloftes. | Blokken herschikken na promotie en degradatie. |
| **Vier momenten per seizoen** | Reageren op crises en eisen met een deadline. Proactief: uitvoerende acties uit je eigen mandaat (zie §5). | Wedstrijden, geldstromen, clubs passen opstelling en werving aan, pers. |
| **Eens per mandaat · TV-contract** | De grootste beslissing van het mandaat (zie §5). | Omroepen bieden; de pot voor alle wetten wordt vastgelegd. |
| **Einde mandaat · verkiezing** | Campagne tegen de tegenkandidaat. | Clubs stemmen op stemming, eigen financiën en jouw pijlerresultaat. |

Regel: elk moment heeft een beslissing die ertoe doet, of het spel gaat door zonder te stoppen. Geen verplichte kliks.

## 5. Twee nieuwe hefbomen, op bestaande systemen

**Het TV-contract (eens per mandaat).** Nu staat het mediageld per divisie vast. In het concept onderhandel je het: een exclusief betaalcontract (meer geld, lagere bezetting, supporters boos) of een vrij-te-ontvangen pakket (minder geld, groeiend publiek). De pot bepaalt hoeveel je wetten kunnen herverdelen. Het spel kan dat realiseren via `newFinance`, door het mediabedrag per land te schalen. Dat raakt de gedeelde engine, dus het moet achter de Commissioner-vlag, zoals de jeugdtelemetrie.

**Licenties en sancties (uitvoerende macht).** Wetten worden nu automatisch geïnd; clubs die weigeren, betalen gewoon. In het concept heb je een licentiecommissie: een club die herhaaldelijk de loonnorm overschrijdt of in het rood blijft staan, komt op je bureau. Je kiest zelf: waarschuwing, boete of puntenaftrek (bestaand mechanisme, zie administratie). Hard zijn geeft gezag en boze blokken, zacht zijn het omgekeerde. Een machtige topclub straffen is spannend.

## 6. Wat het uitdagend maakt

- **Beperkte middelen:** één motie per jaar, invloed, schatkist.
- **Conflicterende belangen:** vijf pijlers, vier blokken en de supporters. Geen wet helpt iedereen.
- **De wereld werkt tegen:** clubs ontwijken regels, de coëfficiënt hangt af van Europese uitslagen, en de engine drijft (zie de afnemende jeugdinstroom).
- **Beloftes binden je toekomst:** wat je nu belooft, kost je volgende Congres.
- **Echte mislukking:** een motie van wantrouwen, verloren verkiezingen, gebroken beloftes, clubs die failliet gaan.

## 7. Wat het leuk maakt

- **Gevolgen met een naam:** clubs, spelers en woordvoerders in de pers, niet alleen percentages.
- **Momenten met spanning:** de stemming met twijfelaars, de deadline, het TV-contract, de verkiezing tegen een persoon.
- **Zichtbare verandering:** de vijf pijlers bij de start naast nu, en een nalatenschap die je kunt vergelijken.

## 8. Wat eruit moet

- De jeugdlogica als losse modus verdwijnt in de generieke pijlers. Telemetrie, verhalen en domeinmeting blijven.
- Getallen zonder beslissing gaan van het kantoorscherm af. Het kantoor toont: wat nu (crisis, deadline of volgende stap), je platform op twee pijlers, de blokken, laatste nieuws.
- Geen nieuwe systemen naast de bestaande: pijlers, TV-contract en licenties gebruiken de bestaande wetten, schatkist, crises en engine-data.

## 9. Bouwvolgorde

**Fase A — één spel van begin tot eind (eerst)**
1. Briefing bij de start: de stand van het voetbal uit echte data, met een platformkeuze van twee pijlers.
2. Pijlerbord en generieke mandaatbeoordeling. Per wet een verwachte richting vóór de stemming, en gemeten verandering met clubverhalen erna, voor alle pijlers.
3. Een tegenkandidaat bij de verkiezing, met een programma uit het meest ontevreden blok.

*Status fase A (gebouwd):* briefing met rang per pijler onder de zes grote competities en platformkeuze van twee pijlers; pijlerbord "Stand van het voetbal" op het kantoor; per wet verwachte effecten als chips bij de motie; generieke mandaatbeoordeling (alleen pijlers waar een eigen wet op gericht was tellen mee); tegenkandidaat uit het meest ontevreden blok met programma, campagne (blok hofmaken of publiek debat, één actie per moment) en overname van zijn programma via het Congres. Klubfinanciën en de trekkracht van de tegenkandidaat zijn getemperd zodat een goed bestuurder kan winnen en een passieve verliest.

*Status het seizoen tussen de congressen (gebouwd):* het seizoen stopt op acht momenten (week 6, 12, 18, 24, 30, 35, 40, 46). Bij elke stop leest het spel trends uit de wereld: talent dat naar het buitenland vertrekt, clubs in het rood, een beslist titelrace, Europese uitschakelingen, loonkosten. Een blok maakt daar een beleidseis van met een motie (aannemen of intrekken). Jij belooft het voor de zomer, legt het direct voor aan een buitengewoon congres, biedt overgangssteun of weigert. Weiger of negeer je het, dan dient het blok zelf een motie in op het volgende zomercongres; jij kunt alleen campagne voeren of het steunen. Nieuwe wetten: Europese prestatiepot (Elite) en financiële licentie-eisen (de licentiecommissie trekt zelf punten af). Eens per mandaat onderhandel je het tv-contract (betaal-tv, vrij te ontvangen tv of verlengen). Individuele incidenten (tucht, transfers, losse clubs) blijven bij de commissies.

*Status het volledige spel (gebouwd):* de vraag is nu "hoe leid je een voetbalnatie naar succes, in de competitie én met het nationale team".
- **Wekelijks ritme.** Het seizoen loopt week voor week ("Volgende week" of "Speel tot er iets gebeurt"). Elke week heb je twee afspraken in je agenda: lunch met een blokleider (zijn grootste zorg of de regel die hij wil), een persconferentie over een pijler (moties voor die pijler winnen steun), een wetsvoorstel voorbereiden (tot drie keer, elke ronde levert stemmen op), het trainingskamp van het nationale team, het noodfonds, een toespraak of een buitengewoon congres. De week toont de speelronde, de top en de staart van de ranglijst, de uitslagen van het nationale team en een kalender van wat komt. Eisen van de blokken komen hooguit eens per drie weken en hebben minstens drie weken bedenktijd.
- **Het regelboek.** 19 regels in vijf hoofdstukken (tv en geld, competitievorm, financiële regulering, talent en nationaal team, supporters), zonder plafond van drie wetten. De meeste regels hebben drie niveaus. Het niveau bepaalt het effect én hoe hard de betalende blokken terugduwen. Nieuw: parachutefonds, grassroots-heffing, transferheffing, degradatiebescherming, bestedingsregel voor transfers, buitenlanderslimiet (engine: opstelling), nationaal opleidingsprogramma (engine: ontwikkeling en jeugdinstroom), internationale voorrang (staf nationaal team tegen vermoeide clubspelers), ticketplafond (engine: ticketprijs) en supporters in het Congres. Blokken eisen nu ook een hoger of lager niveau, niet alleen aannemen of intrekken.
- **Congres.** Tot drie moties per zomer, één op een buitengewoon congres. Elke nederlaag in hetzelfde congres kost meer vertrouwen. De moties van de blokken worden gestemd als het congres sluit.
- **Nationaal team.** De engine kiest de beste spelers per nationaliteit en speelt kwalificatie, Nations League, EK en WK. De bond benoemt de bondscoach (een markt met kwaliteit, stijl en salaris; topcoaches weigeren zonder project of bij een zwakke president), betaalt de staf uit de schatkist en stelt de regels. Elke uitslag wordt gemeten tegen de verwachting op basis van de selectiesterkte. Een toernooi levert een oordeel op (rang van de selectie tegen bereikte ronde), prijzengeld, steun van supporters en vertrouwen, en telt mee bij de verkiezing. Niet kwalificeren is een ramp. Het nationale team is de zesde pijler.
- **Gecontroleerd:** headless carrières van drie seizoenen (ENG, NLD, ESP, DEU, FRA en ITA met verschillende strategieën). Geld is bij elke kwartaalafrekening behouden, rekening houdend met extern tv- en prijzengeld en uitgaven aan coach, staf en programma. De integriteit van de engine blijft intact. Speelsessie op telefoonformaat (390 px) zonder horizontaal scrollen en zonder fouten in de console.
- **Open:** verkiezingen blijven soms extreem (unaniem herkozen bij een hoog humeur). Moties van blokken gaan vaak door op humeur in plaats van belang.

*Status dossiers (gebouwd):* het spel draait om problemen, niet om een sandbox. Referentie: *No. 10: Full Confidence* (een stroom kwesties, facties die je kunnen afzetten, problemen die zich opstapelen). Wat we daar bewust anders doen: de problemen komen uit de engine en herhalen zich niet, en een dossier sluit alleen als de cijfers dat zeggen.
- Tien soorten dossiers: clubs in het rood, de lagere divisies, talent dat vertrekt, geen plek voor jeugd, een competitie met twee snelheden, Europa, lege tribunes, het nationale team, degradanten die failliet gaan, en de loonkosten. Elk dossier heeft een meetwaarde, een doel, bewijs met namen, het blok dat het meest geraakt is en twee tot vier routes in het regelboek.
- Het verloop gaat van signaal naar druk (een eis van een blok, of het verslechtert) en dan naar crisis. Een dossier sluit als opgelost (een eigen route was van kracht toen het doel werd gehaald: vertrouwen en blok gaan omhoog), als weggezakt (het verbeterde vanzelf: geen eer) of als mislukt (na een Congres nog steeds niets gedaan: vertrouwen en blok gaan omlaag).
- Op het bureau in het weekscherm werk je per dossier: een wetsvoorstel per route voorbereiden, noodgeld, een lunch met het geraakte blok, of de bondscoach en de staf aanpakken.
- Het Congres opent met de dossiers als agenda: elke route met haar context en de stemmingsprognose van vandaag. De rest van het regelboek staat ingeklapt. Bij een motie zie je hoe de vloer elk niveau ziet ("waarschijnlijk 18 van de 17 nodig"). De hoofdelijke stemming verschijnt club voor club.
- Opgeloste, mislukte en onbeantwoorde dossiers wegen mee bij de verkiezing.
- Bug hersteld: de hoofdelijke stemming toonde vrijwel alle clubs als "voor", omdat de stem per club naar de lopende telling verwees.

**Fase B — macht en geld**
4. TV-contract per mandaat (vraagt een engine-aanpassing achter een vlag).
5. Licentiecommissie en sancties.

**Fase C — de grote stap (alleen met akkoord van de eigenaar)**
6. Na een geslaagde nationale carrière: een kandidatuur voor de Europese bond. Startplaatsen, Europese solidariteit, de Super League-dreiging. Dit is het oorspronkelijke idee "bestuur het Europese voetbal".

**Losstaand onderzoek:** de afnemende jeugdinstroom in divisie 2–4 van de engine. Zonder wetten valt het aandeel jeugdminuten van 18,7% naar 11,7% in drie seizoenen. Elke beoordeling die voor en na vergelijkt, lijdt daaronder.

## 10. Toets voor elke bouwstap

Voor elke stap gelden de drie vragen van de ontwikkelmethode: wat kan de speler nu wat hij eerst niet kon, welk verschil maakt dat in de wereld, en waarom is het leuker? Verificatie gebeurt met een actieve en een passieve run op dezelfde seed, en daarna met een speelsessie op telefoonformaat.
