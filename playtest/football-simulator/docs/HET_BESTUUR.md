# Het Bestuur — conceptdocument

> Status: **concept, nog niet goedgekeurd.** Er wordt niets gebouwd voordat dit document akkoord is.

## 1. De pitch

Je bent geen eigenaar en geen trainer. Je bent **één van vijf bestuursleden** van een voetbalclub. Je beslist niets alleen: elke beslissing is een stemming. De andere vier hebben elk hun eigen, **geheime agenda**. Jij ook.

De club zelf draait op de seizoensengine die we al hebben: wedstrijden, financiën, transfers en supporters lopen gewoon door. Het spel zit níét in het managen van de club, maar in **de macht over de club**: wie krijgt zijn zin, wie betaalt de prijs, en wie zit er volgend jaar nog aan tafel?

Kernzin: *de club speelt het seizoen, jij speelt het bestuur.*

Inspiratie op spelniveau: sociale deductie en politiek (Twilight Imperium-politiek, Diplomacy, Suzerain, Werewolf), niet een managementspel met extra knoppen.

## 2. De spelers aan tafel

Vijf zetels. Jij hebt er één, vier zijn AI-bestuursleden. Elk lid heeft:

| Eigenschap | Wat het doet |
|---|---|
| **Stemgewicht** | Aandelen of zetel. Meestal 1 stem; een grootaandeelhouder kan 2 hebben. |
| **Geheime agenda** | Wat hij écht wil. Bepaalt hoe hij stemt en wat hij achter je rug doet. |
| **Publieke rol** | Penningmeester, supportersvertegenwoordiger, sponsor, oud-speler, enzovoort. |
| **Vertrouwen in jou** | -100 tot +100. Bepaalt of hij luistert, ruilt of je verraadt. |
| **Geheugen** | Onthoudt beloftes, gebroken beloftes, gunsten en lekken. |

Voorbeelden van geheime agenda's (per spel worden er vier uit een grotere pool getrokken):

- **De Verkoper**: wil de club verkopen aan een buitenlands staatsfonds en daar zelf aan verdienen.
- **De Projectontwikkelaar**: wil een nieuw stadion op zijn eigen grond.
- **De Oom**: wil zijn neef als hoofdtrainer.
- **De Idealist**: wil dat de club op eigen jeugd draait, ook als dat punten kost.
- **De Uitbetaler**: wil dividend en winst, geen investeringen.
- **De Supportersman**: wil lage ticketprijzen en geen omstreden sponsors.
- **De Gloriezoeker**: wil promotie of een prijs, koste wat het kost, desnoods met schulden.

Je eigen geheime doel trek je aan het begin. Het kan overlappen met dat van een AI-lid, en dat is zowel een kans als een risico.

## 3. Hoe een seizoen speelt

Een seizoen kent **vijf bestuursvergaderingen**. Ze vallen samen met de seizoensblokken die we al hebben:

1. **Zomer**: begroting, trainer, transfers.
2. **Herfst**: eerste resultaten, sponsors, ticketing.
3. **Januari**: winterstop, transferwindow, eventueel trainersontslag.
4. **Voorjaar**: stadion- en infrastructuurplannen, overnamebod.
5. **Algemene ledenvergadering (ALV)**: verantwoording, verkiezing van de voorzitter.

Elke vergadering volgt dezelfde vier stappen.

### Stap 1: Briefing

Je krijgt de stand van zaken uit de engine: resultaten, kas, stemming bij fans en staf. Daarbij komen **geruchten**: halve informatie over wat de anderen van plan zijn ("De penningmeester heeft gisteren geluncht met een makelaar"). En de **agenda** van de vergadering, gegenereerd uit de clubsituatie:

- Ontslaan we de trainer na vijf nederlagen?
- Accepteren we een gokbedrijf als shirtsponsor?
- Verkopen we onze beste speler voor €4 miljoen?
- Lenen we geld voor een nieuwe tribune?
- Gaan we in op het overnamebod?

### Stap 2: Lobby

Je hebt een beperkt aantal acties, bijvoorbeeld drie per vergadering. Elke actie kost iets:

| Actie | Effect | Prijs of risico |
|---|---|---|
| **Gesprek voeren** | Je leert een stuk van iemands agenda of zijn stemintentie. | Kost een actie. |
| **Gunst ruilen** | "Ik steun jouw tribune als jij tegen de sponsor stemt." | Hij onthoudt het. Breek je je belofte, dan zakt zijn vertrouwen hard. |
| **Belofte doen** | Je zegt iets toe voor later. | Wordt een schuld die je moet inlossen. |
| **Lekken naar de pers** | Zet publieke druk op een agendapunt. | Fans en board verschuiven. Word je betrapt, dan verlies je geloofwaardigheid. |
| **Dossier aanleggen** | Je verzamelt bewijs tegen een lid. Bij genoeg bewijs kun je hem chanteren of ontmaskeren. | Kost meerdere acties. Ontdekt hij het, dan wordt hij je vijand. |
| **Agendapunt indienen** | Je zet zelf een voorstel op tafel. | Verlies je de stemming, dan kost dat geloofwaardigheid. |

De AI-leden lobbyen ook, onderling én bij jou. Je krijgt voorstellen, dreigementen en verzoeken.

### Stap 3: De vergadering

Per agendapunt wordt er gestemd. Je ziet de stemmen pas als ze vallen, al kun je ze uit je lobby wel voorspellen. **De meerderheid beslist, en die beslissing wordt echt uitgevoerd in de engine**: de trainer vertrekt, de sponsor tekent, de speler wordt verkocht.

Stem je mee met de verliezende kant, dan staat dat in de notulen. Leden onthouden wie er tegen ze stemde.

### Stap 4: Het seizoensblok speelt

De engine speelt het volgende blok wedstrijden. De gevolgen van de besluiten worden zichtbaar in de resultaten, de kas en de reactie van de fans. Daarop verschuift de **geloofwaardigheid** van wie het besluit steunde of bestreed: wie voor de nieuwe trainer stemde en die trainer wint, stijgt.

Daarna volgt de recap, net als nu, maar vanuit het bestuur verteld: "De tribune ligt stil, de bank belt, en de penningmeester kijkt naar jou."

## 4. Middelen

- **Stemmen**: je zetel en eventuele aandelen. Je kunt aandelen bijkopen als de club geld ophaalt.
- **Geloofwaardigheid**: hoe serieus de buitenwereld (fans, pers, leden) je neemt. Dit is je kans om verkozen te worden.
- **Gunsten**: wat anderen jou nog schuldig zijn, en wat jij hen schuldig bent.
- **Dossiers**: bewijs tegen anderen. Krachtig, gevaarlijk en eenmalig bruikbaar.
- **Persrelaties**: hoeveel lekken je je kunt veroorloven voordat je betrapt wordt.

## 5. Winnen en verliezen

**Winnen** kan op twee manieren:

1. **Voorzitter worden**: bij de ALV kiezen de leden een voorzitter. Hun stem hangt af van je geloofwaardigheid en van de prestaties van de club onder besluiten die jij steunde. De andere bestuursleden kunnen campagne voeren voor of tegen je.
2. **Je geheime doel halen**: bijvoorbeeld de jeugd op de eerste plaats, het stadion gebouwd of de club verkocht.

**Verliezen** kan op drie manieren:

- **Weggestemd**: het bestuur zet je eruit. Dat gebeurt als genoeg leden je vertrouwen opzeggen.
- **De club gaat failliet**: dan verliest iedereen, ook als jij gelijk had.
- **Schandaal**: een dossier tegen jou komt uit, of een lek wordt naar jou herleid.

Zo ontstaat de spanning: je wil je eigen doel, maar als iedereen alleen aan zichzelf denkt, gaat de club eraan.

## 6. Wat we hergebruiken uit de huidige engine

| Bestaand | Rol in Het Bestuur |
|---|---|
| Seizoensengine (wedstrijden, competitie, promotie/degradatie) | De wereld die doorloopt, ongeacht wie er wint aan tafel. |
| Financiën, kas, schulden, administratie | Bron van agendapunten en van de faillissementsdreiging. |
| Afdelingen en afdelingshoofden | De directie die voorstellen indient bij het bestuur. |
| Transfers, contracten, scouting | Agendapunten ("verkopen we X?") en de uitvoering van besluiten. |
| Stadion en infrastructuur | Agendapunten met grote, trage gevolgen (projectontwikkelaar). |
| Supporters, staf en board-meters | Externe druk en de basis voor geloofwaardigheid. |
| Dilemma's (`o.event`) | Worden agendapunten waarover gestemd wordt. |
| Seizoensblokken en recapschermen | Het ritme van vijf vergaderingen per seizoen. |
| ALV-stemming | Wordt de voorzittersverkiezing. |

## 7. Wat er nieuw moet komen

- **Bestuurslidmodel**: agenda, vertrouwen, geheugen, stemgedrag.
- **Agendagenerator**: haalt uit de clubstaat welke besluiten er nu op tafel liggen.
- **AI-stemlogica**: hoe een lid stemt op basis van agenda, vertrouwen, gunsten en druk.
- **Lobbysysteem**: acties, gesprekken, ruilen, beloftes, lekken, dossiers.
- **Geruchten**: gedeeltelijke informatie over de anderen.
- **Eigen modus**: `?mode=board`, naast Football Owner. Football Owner blijft ongewijzigd.

## 8. MVP: de kleinste versie die al een spel is

- Eén fictieve club.
- Vier AI-bestuursleden, getrokken uit zes agenda's.
- Eén seizoen met vijf vergaderingen, eindigend in de voorzittersverkiezing.
- Ongeveer zes typen agendapunten: trainer, verkoop speler, sponsor, begroting, tribune, overnamebod.
- Vier lobbyacties: gesprek, gunst ruilen, lekken, agendapunt indienen. Dossiers komen later.
- Bestaande recapschermen, herschreven vanuit het bestuur.

Testvraag voor de MVP: **wil je na één seizoen nog een keer spelen, met andere agenda's aan tafel?** Zo niet, dan klopt de kern niet en schaven we eerst daaraan.

## 9. Open vragen voor de eigenaar

1. **Club**: een echte club uit de bestaande data, of een fictieve?
2. **Toon**: serieus politiek drama, of satirisch met een knipoog naar de Nederlandse voetbalbestuurscultuur?
3. **Lengte**: blijft de MVP één seizoen, of gaan we meteen voor een carrière van meerdere seizoenen?
4. **Jouw geheime doel**: trek je het willekeurig, of kies je het aan het begin?
5. **Zichtbaarheid**: zien de AI-leden elkaars agenda, of tasten zij ook in het duister?
