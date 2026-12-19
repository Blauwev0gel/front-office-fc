# De Levende Club: een wereld die doorloopt

*19-12-2026. Voorstel, geen regel. Dit stuk vervangt het ontwerp met vaste momenten in [PSV_NAAR_SPEL.md](PSV_NAAR_SPEL.md) (deel 3–5). Het PSV-onderzoek in dat stuk (deel 1–2) blijft geldig. Hier komt Ajax 2022–2026 bij. De bronnen staan onderaan.*

De eigenaar wil een spel dat doorloopt, zonder vaste momenten, in een dynamische wereld. Dit stuk legt uit hoe.

## Vastgelegd door de eigenaar (19-12-2026)

| Basisconcept | Besluit | Wat het betekent |
|---|---|---|
| Rol | **Gekozen voorzitter en CEO** | De leden (ALV) kiezen je. Je leidt de club en de directie, en een raad houdt toezicht en kan je schorsen. Je mandaat is geleend, niet gekocht |
| Identiteit | **De speler maakt haar zelf** | Er is geen keuzemenu. Het spel kijkt naar wat je werkelijk doet (jeugdminuten, verkoopbeleid, kaartprijzen, regionale spelers, uitgaven). Na een paar seizoenen noemen de pers en de leden de club zo, en dan verwachten ze het ook. Een breuk met de identiteit kost vertrouwen |
| Voetbal | **Je moet het voelen** | De wedstrijddag is de hartslag, beleefd vanaf de bestuurstribune. Uitslag, publiek en sfeer werken direct door |
| Verliezen | **Uitgestemd = verloren** | Er is één manier om te verliezen. Alle druk (resultaten, geld, beloftes, identiteit, schandaal) komt samen in het vertrouwen van de leden. De jaarlijkse ALV hoort bij de wereld. Een buitengewone ALV of motie van wantrouwen ontstaat uit druk |

**Wereld: Engels. Startclub: 1874 Northwich** (NPL West, niveau 8, 1.103 plaatsen). De club staat in `play/england.json` en is al de testclub van `tests/northwich-summer.test.cjs`. Het is een echte supportersclub: in 2012 opgericht door fans na de ondergang van Northwich Victoria, een community benefit society met één lid, één stem.

| Echt voorbeeld | Spelmechaniek |
|---|---|
| 1874 Northwich: de leden kiezen het bestuur op de AGM (de stukken gaan 7 weken vooraf rond), daarna kiest het bestuur zijn voorzitter [N1][N2] | Twee lagen politiek: je hebt een meerderheid in het bestuur nodig (vrijwilligers met elk een portefeuille en een agenda) én vertrouwen bij de leden |
| FC United 2015: minder dan 10% van de leden stemde op de AGM. Statutenwijzigingen vragen twee derde [F1][F2] | De opkomst is een toestand: een kleine, felle groep kan winnen als de rest thuisblijft |
| FC United 2016: oprichter en GM Andy Walsh vertrekt na kritiek dat de club van haar principes is afgedreven. Bestuursleden treden af en er komt een EGM [F3] | Een breuk met de (zelf gemaakte) identiteit leidt tot een buitengewone vergadering |
| Portsmouth 2017: de trustleden stemmen bij 93,6% opkomst met ongeveer 80% vóór verkoop aan Eisner [P1] | Het grote aanbod: geld van buiten tegen het einde van het ledenbezit. Dit kan op elk niveau opduiken |
| Northwich Victoria (niveau 9), sinds 2016/17 ook door fans gerund [N3] | Een rivaal in dezelfde stad: concurrentie om leden, sponsors en de gemeente |

Bronnen:
- [N1] 1874 Northwich, *Board roles and sub committees*. https://1874northwich.com/1874-board-roles-and-sub-committees/
- [N2] 1874 Northwich, *Roles and responsibilities*. https://1874northwich.com/1874-roles-and-responsibilities/
- [N3] Northwich Victoria, *Membership and community share scheme launch*. https://www.northwichvictoriafc.com/news/membership-and-community-share-scheme-launch-2335899.html
- [F1] Irish Times, *FC United of Manchester: the infighting killing punk football*. https://www.irishtimes.com/sport/soccer/english-soccer/fc-united-of-manchester-the-infighting-killing-punk-football-1.2593645
- [F2] FC United, *AGM resolution results*. https://fc-utd.co.uk/news-story/fc-united-agm-resolution-results
- [F3] Vice, *FC United board offers to resign*. https://www.vice.com/en/article/fc-united-of-manchester-board-offers-to-resign-following-recent-unrest-at-club/
- [P1] Pompey Supporters' Trust, *Shareholders vote to sell to Tornante*. https://pompeytrust.com/news/pst-shareholders-vote-to-sell-to-tornante Visueel concept: [spelconcept.html](spelconcept.html).

---

## Deel 1 — Ajax 2022–2026: hoe een club ontspoort

PSV laat zien hoe het goed gaat. Ajax laat zien hoe het misgaat, en hoe het zich daarna misschien herstelt. Niets daarvan stond in een kalender: het ene leidde tot het andere.

### 1.1 De keten

| Wanneer | Wat er gebeurde | Waarom (wie reageerde op wie) |
|---|---|---|
| 2022 | Overmars (TD) vertrekt, daarna Van der Sar (AD) | Het begin van het vacuüm |
| Mei–sep 2023 | Mislintat (DV) geeft meer dan €100 mln uit aan 12 spelers en wordt ontslagen | Een speler kwam via een zaakwaarnemerskantoor dat aandelen had in Mislintats eigen bedrijf, en Ajax wist dat niet. De officiële reden was "te weinig draagvlak" [A10] |
| Sep 2023 | "Zonder algemeen directeur en technisch directeur ben je stuurloos." De voorzitter van de RvC treedt af | Volgens een analist was het een "machtsvacuüm". In 2011 bemoeide de RvC zich te veel met alles. Nu liet de RvC Mislintat "zijn gang gaan" [A14] |
| 15 mrt 2024 | Kroes begint als AD: "structuur neerzetten, richting geven, rust creëren" [A11] | |
| 2 apr 2024 | Twee weken later schorst de RvC Kroes. Hij handelde in aandelen met voorkennis | Er volgt een BAVA [A10] |
| Apr 2024 | De bestuursraad (de vereniging, 73% van de aandelen) zet de RvC onder druk. Kroes blijft, maar als TD | De bestuursraad heeft een "doorslaggevende stem" bij de samenstelling van de RvC [A1] |
| 2024/25 | Kroes kiest Farioli als trainer. Het eerste seizoen gaat "boven verwachting", maar de titel wordt gemist en Farioli vertrekt [A2] | |
| 2025 | Kroes kiest Heitinga. RvC-commissaris Blind, Kroes' klankbord bij transfers, vertrekt nadat zijn advies "voor de zoveelste keer" is genegeerd. Hoofdscout De Lang vertrekt "mede door die starre houding". De twee hadden "nauwelijks contact" [A2] | Vertrouwen dat niet wordt onderhouden, breekt |
| Nov 2025 | Heitinga wordt ontslagen. Dezelfde dag biedt Kroes zijn ontslag aan. Hij blijft tot er een opvolger is [A9] | De oud-hoofdscout zegt: "Deze selectie is een brevet van onvermogen." En: "Er is nooit enige evaluatie van transferperiodes geweest." [A9] (claims, niet bewezen) |
| Jan–feb 2026 | Jordi Cruijff wordt TD (vanaf 1 februari), en dat gebeurt vóór de keuze van een nieuwe trainer | De erfenis: een transferbalans van meer dan €100 mln plus, maar een oude selectie zonder doorverkoopwaarde. "Het is nu aan Cruijff." [A2] |
| Feb 2026 | Na ongeveer tien dagen ontslaat Cruijff de trainer van Jong Ajax: "Soms moet je een signaal afgeven. Verliezen heeft consequenties." [A3] | Een cultuurbreuk: "Als je alleen maar vrienden wil maken, ga je niet winnen." [A3] |
| Zomer 2026 | 11 aankopen, waarvan 8 transfervrij of gehuurd, deels met optie. Míchel wordt trainer. "Alle beslissingen nemen we samen." [A4][A5] | Er is geen CL-geld: "you have to be extremely creative". "The real risk is buying and hoping for the best." [A8] |

### 1.2 Wat dit leert over een levende wereld
1. **Niemand plande de crisis.** Elk besluit was een reactie op het vorige. Een spel kan dit alleen nabootsen als mensen een geheugen hebben en op elkaar reageren.
2. **Vertrouwen is het netwerk dat breekt.** Kroes en Blind, Kroes en De Lang: het waren steeds lijnen tussen mensen die braken, niet een getal "moraal".
3. **Een machtsvacuüm vult zich.** Als niemand leidt, doen anderen het met hun eigen belang: een DV met een privébelang, zaakwaarnemers die naar de pers stappen, een vereniging die de RvC opzij zet. Een afwezige voorzitter is dus niet neutraal.
4. **Macht is gelaagd en kan omdraaien.** De vereniging stuurt de RvC, de RvC stuurt de directie, de directie stuurt de TD en de TD kiest de trainer. Wie onderaan zit, kan bovenaan druk zetten (de bestuursraad in april 2024).
5. **Geld bepaalt de stijl.** Zonder CL-geld wordt Cruijffs lijn: huren met een optie, transfervrij halen en het risico spreiden. Dezelfde rol leidt in een andere financiële toestand tot ander gedrag.
6. **Herstel is ook een keten.** Een nieuwe TD, een signaal, een cultuurbreuk, een gezamenlijk besluit. Pas daarna komen de resultaten, of niet.

### 1.3 PSV en Ajax zijn één systeem
Beide clubs hebben dezelfde onderdelen: een vereniging of RvC, een directie, een TD of DV, een trainer, scouting en geld. Het verschil zit in de **toestand van de verbindingen**:
- Bij PSV is het trio hecht, ligt er een grondwet en sorteert de club vóór.
- Bij Ajax negeerde de TD zijn adviseurs, was de RvC verdeeld en had de club geen evaluatie.

Een goed spel heeft daarom **één model dat beide verhalen kan voortbrengen**, afhankelijk van wat de speler doet en nalaat.

---

## Deel 2 — Het ontwerp

### 2.1 Het principe
> **De tijd loopt. Mensen willen iets. Jij grijpt in wanneer jij dat wilt, of je laat het gebeuren, en de wereld onthoudt het.**

Er zijn geen vaste momenten en geen wachtrij met besluiten. Er zijn vier lagen.

### 2.2 Laag 1 — De klok loopt
- Het spel loopt per dag en versnelt als er weinig gebeurt. Je kunt het altijd pauzeren.
- Het spel pauzeert zelf alleen als iemand **jou persoonlijk** aanspreekt, en alleen als het iets is waar jij over gaat.
- Transferwindows, wedstrijden en speelronden horen bij de **wereld**, niet bij het spel: ze bestaan, en mensen gedragen zich ernaar. Stewart zegt het zo: "Als de deadline dichtbij komt, worden dingen vloeibaar." Clubs worden makkelijker, zaakwaarnemers drukker en er volgen nachtelijke telefoontjes ("om een uur 's nachts moet je opnemen" [A4]). Dat moment ontstaat uit gedrag, niet uit een script.
- De engine heeft al een dagelijkse pre-season en een wekelijks seizoen op één klok (doc 4). Die moet het hele jaar per dag gaan lopen.

### 2.3 Laag 2 — Mensen met een agenda
Elke persoon in en rond de club is een **actor** met:
- **een belang:** wat hij wil (een titel, zijn baan, zijn speler, rust, geld);
- **een stijl:** bijvoorbeeld de PSV-architect, de Mislintat-shopper, de Cruijff-huurder of de Kroes-eenling;
- **geduld:** hoe lang hij genegeerd kan worden;
- **een geheugen:** wat jij en anderen eerder deden (beloftes, overrulingen, publieke steun);
- **vertrouwen:** naar jou en naar elkaar.

Actoren **handelen zelf**, ook zonder jou:

| Actor | Wat hij uit zichzelf doet |
|---|---|
| Directeur voetbalzaken / TD | Koopt, verkoopt, verlengt en kiest de trainer, volgens zijn stijl en binnen jouw kaders. Zonder kaders volgt hij zijn eigen smaak |
| Trainer | Kiest het team, vraagt om spelers, zegt iets in de pers, verliest de groep |
| Hoofdscout | Maakt lijsten. Wordt hij genegeerd, dan vertrekt hij (De Lang) of praat hij (Van der Zee) |
| RvC-voetbalcommissaris | Is klankbord. Wordt zijn advies te vaak genegeerd, dan treedt hij af (Blind) |
| RvC | Houdt toezicht, kan schorsen, ontslaan of de BAVA bijeenroepen |
| Vereniging / bestuursraad / leden | Kiest de RvC en kan die omverwerpen. Reageert op resultaten, identiteit en schandalen |
| Zaakwaarnemers | Zetten interesse uit ("zaakwaarnemerspraat"), stappen naar de pers, hebben soms een belang bij jouw TD |
| Spelers | Willen speeltijd, een nieuw contract of een transfer. Een kort contract kost waarde (Bakayoko) |
| Andere clubs | Doen biedingen, vooral als ze zien dat jij geld nodig hebt |

### 2.4 Laag 3 — Druk die oploopt
Problemen komen niet uit een generator. Ze ontstaan uit **toestanden die oplopen** tot iemand iets doet. Voorbeelden:

| Druk | Waar die vandaan komt | Hoe die vanzelf ontlaadt als jij niets doet |
|---|---|---|
| **Kasdruk** | Afschrijvingen en salarissen tegenover inkomsten, en geen CL-geld | Andere clubs ruiken het en bieden laag. De TD verkoopt onder de prijs |
| **Contractdruk** | Aflopende contracten | De speler vertrekt transfervrij of dwingt een verkoop af |
| **Sportieve druk** | Resultaten tegenover de verwachting (de 28 punten achterstand op PSV) | De trainer ligt onder vuur, de leden mopperen, de RvC stelt vragen |
| **Vertrouwensdruk** | Genegeerd advies, gebroken beloftes, overrulingen | Een adviseur vertrekt, iemand lekt, een conflict komt in de pers |
| **Integriteitsdruk** | Een actor met een eigen belang (de Mislintat-route) | Een schandaal, daarna onderzoek en ontslag, en de vereniging grijpt in |
| **Machtsdruk** | Weinig leiding van jou, of een verdeelde RvC | Het vacuüm vult zich: de leden of de RvC nemen het over, of jij wordt geschorst |

Druk is zichtbaar als een **toestand**, niet als een melding. Je ziet hoe het ervoor staat. Wie het ziet aankomen, kan het voor zijn, zoals Brands: "we zagen intern bepaalde signalen".

### 2.5 Laag 4 — Wat jij kunt doen, altijd
Jij bent de algemeen directeur. Je hebt geen besluitenlijst, je hebt **werkwoorden**:

| Werkwoord | Voorbeelden | Prijs |
|---|---|---|
| **Aanstellen / ontslaan / verlengen** | Een TD, een trainer, de hoofdscout. Of eerst de TD en dan de trainer, zoals Ajax in 2025 | Geld, tijd, en een nieuwe man met zijn eigen stijl |
| **Kaders zetten** | Budget, risicohouding ("huren met optie" of "kopen"), een profiel per linie (de grondwet), een contractlijn, een verkoopregel | Kaders beperken je TD. Te strak kost vertrouwen, te los laat ruimte voor een eigen agenda |
| **Praten** | Iemand steunen (publiek of privé), waarschuwen, om advies vragen, bemiddelen tussen twee mensen | Tijd. Je kunt niet met iedereen tegelijk praten |
| **Ingrijpen** | Een transfer doordrukken (de Everton-route), een verkoop tegenhouden (Lang in de winter), een signaal afgeven (Cruijff en Jong Ajax) | Het werkt, maar het staat in ieders geheugen |
| **Verantwoorden** | Naar de RvC of de leden gaan, een window evalueren, iets laten onderzoeken (KPMG) | Je laat zien wat er misging, ook bij jezelf |

Er is **altijd** iets te doen, maar er is nooit iets dat **moet**. Wat je laat liggen, beslissen anderen.

### 2.6 Wat het verhaal zichtbaar maakt
- **De ketting.** Bij elk voorval laat het spel zien hoe het ontstond: "Blind trad af ← derde genegeerd advies ← de transfer van X die je doordrukte op 12 augustus." Zo zien uitkomsten er niet meer uit als toeval. Dit raakt de oude klacht "uitkomsten verstopt in logs".
- **De krant** schrijft het verhaal achteraf, met de woorden van de actoren zelf (quotes van de gegenereerde mensen).
- **Het netwerk** is één scherm met de mensen en de lijnen tussen hen: dik, dun of gebroken. Daar zie je in één oogopslag of je een PSV of een Ajax aan het worden bent.

---

## Deel 3 — Waarom dit het oude probleem oplost

| Oud probleem (doc 3) | Hoe de levende club het oplost |
|---|---|
| De afwezige voorzitter wint | Het vacuüm vult zich met andermans belang: druk ontlaadt slecht, adviseurs vertrekken, de RvC grijpt in |
| Spelen is goedkeuren | Er is geen besluitenlijst. Jij kiest wanneer je ingrijpt, met werkwoorden |
| De staf maakt je toeschouwer | De staf handelt zelf, maar binnen jouw kaders en op basis van zijn vertrouwen in jou. Dat vertrouwen stuur jij |
| 25 generatoren, een wachtrij met pop-ups | Er is geen generator. Problemen ontstaan uit druk en uit actoren |
| Uitkomsten verstopt in logs | De ketting legt bij elk voorval uit waar het vandaan komt |
| "Niet zoals FM, geen herkenbaar spel" | Een doorlopende klok met autopauze is de FM-vorm. De inhoud is anders: mensen en macht in plaats van een opstelling |

---

## Deel 4 — Wat er al is en wat erbij moet

| Nodig | Status |
|---|---|
| Doorlopende klok | Er is een dagelijkse pre-season en een seizoen in weken. Dat moet het hele jaar per dag gaan |
| Transfers, contracten, scouting, trainersmarkt | Aanwezig in `engine/` |
| Afdelingshoofden met filosofie en kwaliteit | Aanwezig. Moeten uitgroeien tot actoren met een belang, geduld en geheugen |
| Stakeholders en vertrouwen | Deels (legacy). Moet een netwerk worden: vertrouwen per paar |
| **Actorlaag** (belang, stijl, geduld, geheugen, zelfstandig handelen) | **Nieuw.** De kern |
| **Drukmodel** (kas inclusief afschrijving, contracten, sport, vertrouwen, integriteit, macht) | **Nieuw.** Afschrijving ontbreekt in het geldmodel |
| **Ketting** (oorzaak bij elk voorval) | Nieuw. De engine registreert al oorzaken bij de groei van supporters, dat principe moet breder |
| RvC en vereniging als handelende actoren | Nieuw |

---

## Deel 5 — Voorstel voor de volgende stap

Bouw **één doorlopend seizoen** als test:
- op één club, met de bestaande engine;
- met vijf actoren: de TD, de trainer, de hoofdscout, een RvC-commissaris en "de leden";
- met drie soorten druk: kas, contracten en vertrouwen;
- met de werkwoorden aanstellen, kaders, praten en ingrijpen;
- met de ketting bij elk voorval.

**De test die het moet doorstaan** (dezelfde test waar het oude spel op zakte). Laat drie bots hetzelfde seizoen spelen met dezelfde seed:
- **afwezig:** doet niets;
- **dictator:** grijpt overal in en drukt alles door;
- **bestuurder:** zet kaders, praat, en grijpt zelden in.

Het spel slaagt als de bestuurder duidelijk wint, de afwezige in een vacuüm belandt (een Ajax-verhaal) en de dictator zijn adviseurs kwijtraakt (een Kroes-verhaal). Lukt dat niet, dan is het model niet goed en bouwen we niets bovenop.

## Wat we niet weten
- Vier FCUpdate-stukken gaven een 403. Het ging om: eerst de TD en dan de trainer; Cruijffs eigen oordeel tegenover de scoutingdossiers; winnaarsmentaliteit; en voorrang voor het eerste elftal. Daarvoor zijn alleen de koppen bekend.
- De uitkomst van de BAVA van 21 mei 2024 en de exacte datum waarop Kroes TD werd, zijn niet gevonden.
- De uitspraken van Van der Zee en Jansen zijn persoonlijke claims.
- Roundtable citeert ESPN uit de tweede hand.

## Bronnen (Ajax)
- [A1] NOS, 08-04-2024, *Vijf vragen over de Ajax-chaos*. https://nos.nl/artikel/2516034
- [A2] NOS, 28-01-2026, *Kroes vertrekt bij Ajax*. https://nos.nl/artikel/2600010
- [A3] NOS, 11-02-2026, *Een Cruijff die in de Cruijff Arena faalt is geen leuk verhaal*. https://nos.nl/artikel/2601922
- [A4] NOS, 03-09-2026, *Ajax moet van Cruijff gat met PSV dichten*. https://nos.nl/l/2629514
- [A5] Ajax, 03-09-2026, *Jordi Cruijff looks back positively on busy transfer window*. https://english.ajax.nl/articles/jordi-cruyff-looks-back-positively-on-busy-transfer-window/
- [A8] Roundtable (via ESPN), 04-09-2026, *It is not a risk at all*. https://roundtable.io/sports/soccer/eredivisie/afc-ajax/news/it-is-not-a-risk-at-all-jordi-cruijff-explains-ajaxs-transfer-strategy
- [A9] NOS, 10-11-2025, *Voormalig hoofdscout en zaakwaarnemer van Heitinga halen hard uit*. https://nos.nl/artikel/2589995
- [A10] NOS, 02-04-2024, *Onderzoek KPMG naar werkwijze Mislintat afgerond*. https://nos.nl/artikel/2515215
- [A11] NOS, 15-03-2024, *Kroes start monsterklus bij ontluisterend Ajax*. https://nos.nl/artikel/2512807
- [A14] NOS, 30-09-2023, *Nieuwe revolutie bij Ajax? 'Dit is een stuurloos schip'*. https://nos.nl/artikel/2492351

De PSV-bronnen staan in [PSV_NAAR_SPEL.md](PSV_NAAR_SPEL.md).
