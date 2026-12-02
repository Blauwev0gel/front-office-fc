# NORTHMARCH — Leidend document

Dit is het enige leidende document voor het spel. Alles wat gebouwd wordt, moet hierop terug te voeren zijn. Oudere documenten en code staan alleen nog in de git-geschiedenis.

## 1. Kern
Richt een voetbalclub op, bouw een instituut, laat geschiedenis na. Je bent **voorzitter, geen trainer**. Een levende voetbalwereld en zelfstandige mensen zorgen voor kansen en beperkingen. Elke belangrijke beslissing heeft een oorzaak, een afweging, iemand die hem uitvoert, een uitgesteld resultaat en zichtbaar bewijs. Geen gegarandeerd succes, geen verplicht klikwerk.

## 2. Product
Retro voetbalmanagement: leesbare tekst, mobiel eerst, clubkleuren, portretten, ranglijsten en een krant. Single player, offline speelbaar, geen betaalde AI nodig. Inspiratie (als lens, niet kopiëren): de wereld van managementspellen, de mensen van Crusader Kings, lokale clubgevoel.

## 3. Start en rol
- Richt een club op in de laagste divisie in drie hoofdstukken (oprichter, club, oprichtingsakte): naam, plaats, kleuren, eigen inleg, partners, eventuele eigenaarslening. Elke pond startkapitaal heeft een bron; geen vooraf gekozen identiteit (zie `docs/NORTHMARCH_FOUNDING_II.md`).
- Klein beginnen: trainer en technisch directeur bij de start (twee kandidaten per post); Jeugd, Commercie en Financiën bestaan pas als de voorzitter ze instelt. Woorden scheppen verwachtingen, daden scheppen identiteit.
- De voorzitter stelt doelen, benoemt leiders, verdeelt middelen, laat onderzoek doen, roept overleg bijeen, keurt uitzonderlijke verplichtingen goed en vertegenwoordigt de club.
- De trainer kiest team en tactiek, de technisch directeur haalt spelers. De voorzitter kiest niet zelf spelers.

## 4. Drie lussen (één gedeelde staat)
- **Week:** inbox en nieuws lezen, wedstrijd en club bekijken, eventueel ingrijpen, Doorgaan.
- **Strategisch:** ambitie kiezen, werk uitzetten, opties vergelijken, delegeren, mijlpalen volgen, bijsturen.
- **Carrière:** seizoensbudget, transferperiodes, sportieve race, clubontwikkeling, ALV, groeiende identiteit en geschiedenis.

Geen actiepunten-quotum: tijd, capaciteit, geld en bevoegdheid zijn de grenzen. Rustige weken mogen. Geen kunstmatig drama.

## 5. Systemen
- **Voetbal:** wedstrijd- en transfersimulatie; doel is vijf divisies van zestien plus een beker. Alle weken worden gesimuleerd; de transferperiode stopt alleen bij echte uitzonderingen.
- **Financiën:** kas, gedateerde inkomsten/uitgaven, verplichtingen, bestemde fondsen, reserve en prognose. Simpele weergave, detail optioneel. Geen automatisch lenen.
- **Organisatie:** bezetting, capaciteit en kwaliteit van rollen; personeel werkt zelfstandig via doorlopende plannen.
- **Ontwikkeling:** faciliteiten leveren alleen iets op als ze bemand en nodig zijn; haalbaarheid, vergunning, financiering, ledeninstemming, mijlpalen en onderhoud.
- **Mensen:** kwaliteit, filosofie, ambitie, relatie en herinneringen. Clubidentiteit groeit door wat je doet; cultuur is iets anders dan reputatie.
- **Bestuur:** de leden zijn eigenaar, jaarlijkse verkiezing, instemming voor grote projecten, geloofwaardig falen en herstel.
- **Wereld:** andere clubs en lokale partners handelen met beperkte middelen.

## 6. Informatie en scherm
Eén hub; Doorgaan is altijd beschikbaar met duidelijke standaardkeuzes. Beslissingen komen van mensen met een naam. Rapporten en nieuws zijn gescheiden. Een dossier koppelt oorzaak, opties, besluit, mijlpalen en uitkomst. Afdelingsknoppen zitten in de afdelingstegel. **Geen nieuw scherm zonder echte beslissing of nuttig bewijs.** Wekelijkse krant vat voetbal en club samen, geen verplichte pop-up. De wedstrijd is zichtbaar, maar geen tactisch speelveld.

## 7. Voortgang en falen
Geen vaste upgradeladder, geen highscore, geen gegarandeerde promotie. Succes kan lokale identiteit, een jeugdpad, financiële gezondheid of sportief succes zijn. Degradatie, afgewezen projecten, mislukte transfers, financiële nood en wegstemming op de ALV zijn echte uitkomsten. Geen willekeurige reset of redding; wel geloofwaardige herstructurering.

## 8. Techniek
Eén staat, één klok, seeded random, commando's via één ingang, een financieel grootboek, typed events en opslaanbare dossiers. Eén HTML-bestand als product. UI leest alleen en stuurt commando's. Geen tweede engine, geen herschrijving zonder reden.

## 9. Bouwvolgorde
1. **Eerste verticale plak:** oprichting → budget → sponsor verlengt (of alternatief) → initiatief van de voorzitter → gedateerde effecten op kas en capaciteit → een seizoen voetbal → ALV.
2. Voetbal- en jeugdpad.
3. Organisatie die meegroeit.
4. Infrastructuur en bestuur.
5. Identiteit en externe wereld.

Elke fase is speelbaar en getest; vroeg laten spelen door een mens.

## 10. Werkafspraken
- Dit document is leidend. Wijzigingen hier vastleggen, niet in losse bestanden.
- Status eerlijk benoemen: Ontworpen → Gebouwd → Getest → Gespeeld → Gevalideerd.
- Geen zware CI, extra tooling of nieuwe documenten zonder toestemming van de eigenaar.
- Zuinig werken: klein, gericht, geen onnodige analyses.

## 11. Status (november 2026) — Gebouwd, Getest
Volledig speelbaar spel in `index.html` (één bestand, offline, opslaan/laden via localStorage + export/import). Bron in `src/` (`01_core` … `09_main`, `shell.html`); `./build.sh` voegt ze samen tot `index.html`.
- **Rol:** eigenaar-voorzitter met 70% van de aandelen (twee medeoprichters 15%). Afwijking van §5 Bestuur: geen ledenclub maar aandeelhouders; de jaarlijkse AVA kan je wegstemmen als je onder 50% zakt.
- **Voetbal:** 4 divisies × 16 (3 promoveren/degraderen) + Northmarch Cup (64 clubs), wedstrijdsimulatie met live-verslag, transfers door de technisch directeur, jeugdinstroom, veroudering.
- **Organisatie:** vijf afdelingen (trainer, TD, jeugd, commercie, financiën) met mandaat, autonomie (vrije hand / overleg), teamgrootte en eigen projectvoorstellen; filosofie-conflicten en ruzie trainer↔TD.
- **Macht:** supporters, bestuur, gemeente, pers, sponsors; bestuursstemmingen, bouwvergunningen, burgemeestersverkiezing, League Assembly, chantage/hefboom, schandalen.
- **Dynastie:** eigen agenda (persoonlijke acties met slaagkans), gezin, opvoeding, huwelijken, erfgenaam, overlijden en opvolging, privévermogen en bedrijven.
- **Getest:** headless simulaties tot 30 seizoenen zonder fouten; divisieniveaus blijven stabiel; UI doorgeklikt op 390px breed.

## 12. Northmarch II (november 2026) — Gebouwd, Getest
Uitbreiding in `src/10_deep.js` en `src/11_ui_deep.js`; oude saves worden automatisch gemigreerd.
- **Groei:** clubstatus Village → Giant ontgrendelt leden + referendum, directors' box, CEO-afdeling, feederclub, Foundation, League-politiek, naamrechten, Hall of Fame, wereldtournees, breakaway-vraag. Vijf doctrines (max. twee) maken van identiteit een strategie met voor- en nadelen.
- **Mensen:** blijvende herinneringen en wrok (ook overgeërfd), levensloop per persoon; ontslagen staf duikt op bij rivalen, legendes worden trainer of burgemeesterskandidaat; interim-benoeming bij lange vacatures.
- **Macht:** gunsten (verdienen, inzetten, terugbetalen), pacten met voorzitters, League Council en presidentschap (TV-verdeling), zelf of familie burgemeester worden, overnamepogingen.
- **Dynastie:** levensambities per voorzitter, kinderen met eigen doelen en carrières, erfrecht (gekozen/oudste/verdeling), legitimiteit, betwiste testamenten, broedertwist, emeritus.
- **Verhalen:** kroniek met lopende verhaallijnen, beloftes die gehouden of gebroken worden, jubilea en "uit het archief" in de krant.
- **Getest:** simulaties tot 35 seizoenen en drie generaties zonder fouten.

## 13. Northmarch III (november 2026) — Gebouwd, Getest
De club is nu een organisatie van mensen. Nieuwe code in `src/12_org.js` en `src/13_ui_org.js`; bestaande saves worden gemigreerd.
- **Acht afdelingen** (First Team, Football Operations, Academy, Medical & Sports Science, Commercial, Finance, Operations, Community), elk met een hoofd, eigen medewerkers met specialisme, dagboek, KPI's en seizoenshistorie. Structuur per afdeling: Niet opgericht → Vrijwilligers → Parttime → Professioneel → Elite (max. staf, vaardigheidsplafond, opstartkosten, vereiste clubstatus). Elke club bouwt zo een eigen structuur.
- **Autonomie:** hoofden werven zelf (ook bekende oud-medewerkers), laten mensen gaan bij inkrimping, stellen projecten voor en vragen alleen bij grote stappen om een upgrade. Bij rood staat Finance een wervingsstop af. Interne promotie bij vacatures; medewerkers groeien, vertrekken naar grotere clubs en komen soms terug.
- **Scouting:** scouts met regio en opdracht (behoeftepositie, jeugd, algemeen) schrijven doorlopend rapporten met schatting, potentie, zekerheid en advies. De TD tekent alleen spelers die de afdeling kent (plus vrije spelers); scouts houden een trefferscore bij en worden ontslagen na te veel missers.
- **Academy:** blijvende jeugdspelers vanaf 12 in U14/U16/U18 (afhankelijk van het academyniveau), jeugdtrainers per leeftijdsgroep, mentoren uit de selectie, jeugdcompetitie en Youth Cup, beurzen op 16, profcontracten, vrijlatingen, uitleen, reserveteam vanaf niveau 4. Spelers houden een volledige carrièrehistorie (academy → debuut → aanvoerder → transfer → terugkeer → trainer). Overzicht "Where are they now?".
- **Medisch:** blessurepreventie en herstel door fysio's, sportwetenschappers en clubarts; dilemma trainer vs. medische staf over vroegtijdig terughalen.
- **Operations:** staat van faciliteiten vervalt en wordt onderhouden; slechte staat kost capaciteit, trainingseffect en reparaties; grondsman verbetert het veld (thuisvoordeel); stadionmanager versnelt bouw en matchdays. All-seater-regel nu echt toegepast.
- **Community:** banden met scholen, amateurclubs en supporters; voedt de lokale jeugdinstroom, fans, gemeente en minder protesten.
- **Commercial:** sponsorpijplijn (lead → gesprek → voorstel → getekend), partnerverlengingen, winkelmanager voor merchandise.
- **Finance:** kasprognose met waarschuwingen, investeringsbeoordeling, kostenbeheersing door accountants.
- **UI:** Club › "Club org" (afdelingskaarten + volledig afdelingsscherm: wie, taken, wat ze doen, problemen, prestaties, structuur, dagboek) en Club › "Academy".
- **Getest:** korte rooktest van 3 seizoenen met alle schermen en afdelingsschermen gerenderd: geen fouten. Balans bijgesteld (doorstroom academy, sponsorpijplijn, onderhoud).

## 14. Northmarch IV (november 2026) — Gebouwd, Getest
Speelruggengraat Commit → Equip → Pursue → Watch → Reckon, door bestaande systemen te verbinden (`src/14_loop.js`, `src/15_ui_loop.js`).
- **Seizoensplan** (op de AVA, op elk moment te herzien): één hoofdambitie + max. twee nevenambities, elk met een eigenaar (afdelingshoofd). Hoofden dragen zelf hun voorkeur aan. Het plan stuurt hun werk: trainer kiest jeugd bij "pathway", academy promoveert extra, commercie verlaagt prijzen bij "fill the ground", operations vraagt zelf vergunning aan, finance remt bij "books", community versnelt. Tussentijdse evaluatie in week 23, afrekening op de AVA (vertrouwen, fans, bestuur, track record). Herzien kost geloofwaardigheid bij eigenaren; kansen die bij het plan passen krijgen een label.
- **Pursue:** opdrachten aan elke afdeling zonder op de inbox te wachten (speler laten scouten, TD opdragen een speler te halen, regio uitkammen, open trials, jeugdspeler doorschuiven, dossier tegenstander, marketing, sponsorlead najagen, open dag, kostenreview, renovatie, fitnessscreening). Beperkt door capaciteit, mensen en geld, niet door actiepunten. Resultaat hangt af van competentie.
- **Voorstellen met alternatieven:** transfer-shortlist per window (drie opties uit scoutrapporten, met keuze van TD, trainer en scout), "jeugdspeler is klaar" (academy vs. trainer), "we zitten vol" (tijdelijke tribune / prijzen / uitbreiding).
- **Track records:** blijvend overzicht van beslissingen en resultaten per persoon (geleverde/gemiste plannen, gesteunde transfers beoordeeld na 16 weken, doorgebrachte jeugdspelers).
- **Wedstrijdinzet en nasleep:** "On the line" (tabel, promotie-/degradatierace, derby/vete, plan, oud-spelers, debutanten, jubilea, gast in de loge, verwachte opbrengst) en "Last match" (positie, fans, recette, eerste goals/mijlpalen, plan, reeksen, blessures), ook in het wedstrijdscherm.
- **Opvolging:** de erfgenaam krijgt een overzicht "Unfinished business" (plan, beloftes, verhaallijnen).
- **Getest:** korte rooktest van 3 seizoenen met plan, herziening, opdrachten, shortlists en alle schermen: geen fouten.

## 15. Northmarch V (november 2026) — Gebouwd, Getest
Diepte en identiteit (`src/16_identity.js` plus gerichte koppelingen).
- **Initiatieven met context:** waarde hangt af van de situatie (campagne alleen zinvol bij lege stoelen, screening vooral voorseizoen, review na jaren zonder, dossier vooral voor grote wedstrijden, trials alleen bij ruimte in de groep, open dag met afnemend rendement). Effecten zijn tijdelijk (boosts met einddatum) in plaats van stapelende permanente modifiers; ook kit-stemming, wereldtournee en screeningsplan stapelen niet meer. Opdrachten kunnen mislukken ("Not done") en tellen dan anders mee in het track record van wie ze uitvoerde.
- **Menselijke afdelingen:** opdrachten van de voorzitter vertragen het routinewerk van de afdeling (scouting, academy, sales, onderhoud). Een koppige/trotse TD of een TD met vrije hand buigt het mandaat naar zijn eigen filosofie. Spanning trainer↔academy groeit bij opgelegde jeugd en daalt als jeugdspelers scoren; conflict-dilemma bij escalatie. Finance verliest geduld bij budgetoverschrijdingen (ultimatum). Vrije hand voor bewezen hoofden bouwt vertrouwen; "consult me" frustreert sterke hoofden.
- **Governance:** voorzittersaankopen verhogen het transferbudget niet meer automatisch; bij overschrijding kies je: zelf bijleggen (eigenaarslening), uit clubkas (bestuursstemming boven drempel, Finance onthoudt het) of afzien. Finance blokkeert discretionaire uitgaven als de kas te krap is. Planverantwoordelijkheid gaat naar wie het plan aannam (ook na vertrek); de opvolger krijgt "inherited" in zijn record. Zelfstandige aankopen van de TD worden ook beoordeeld.
- **Clubidentiteit:** reputatie (academy, gemeenschap, ambitie, voorzichtigheid, commercie) groeit uit gedrag en vervaagt langzaam (8% per seizoen). Ze bepaalt wie wil komen (jonge talenten, ambitieuze sterren, lokale spelers, professionals), looneisen, wat supporters verwachten (wekelijks getoetst), of staf zich thuis voelt en of kandidaten willen komen, en de kwaliteit van nieuwe medewerkers. Identiteitsgebonden kansen en conflicten: grote club wil je jeugdproduct, ster wil komen op absurde lonen, fans eisen dat opgepotte cash wordt uitgegeven, wereldmerk wil je clubkleuren, gemeente wil academyvelden betalen. Elke voorzitter krijgt een tijdperk ("the Academy years") en een nieuwe voorzitter kiest tussen traditie en breuk.
- **Scouting eerlijker:** schattingen met lage zekerheid worden naar het niveau van de divisie getrokken (geen winner's curse meer); rapportdrempel 15% zekerheid. Daardoor tekent de TD weer betaalde transfers in plaats van vooral dure transfervrije veteranen (bug gevonden en opgelost).
- **Week:** nieuwe Office-kaart "The club this week": identiteit, supportersverwachtingen, afwijkende TD, spanningen, drukke afdelingen, actieve tijdelijke effecten. Opdrachtenmenu toont waarom iets nu wel/niet zinvol is.
- **Getest (licht):** budgetintegriteit (budget blijft gelijk, besluit in inbox), 3 seizoenen herhaalde opdrachten (permanente modifiers alleen via eenmalige projecten, boosts verlopen), savecompatibiliteit (oude velden ontbreken → gemigreerd, oude stapelwaarden afgetopt), drie speelstijlen × 4 seizoenen met uiteenlopende identiteiten, UI-rooktest: geen fouten.

## 16. Northmarch V.1 — UX & navigatie (november 2026) — Gebouwd, Getest
Zelfde stijl, andere ordening (`src/17_ux.js`, CSS in `shell.html`).
- **Navigatie naar intentie:** HOME (wat vraagt mij nu) · FOOTBALL (Squad, Academy, Table, Fixtures, Cup, Stats) · CLUB (Organisation, Grounds, Money, Identity, History) · POWER · DYNASTY. Selectie en academy verhuisd van Club naar Football; de losse "Wire" vervalt (de krant met archief is de nieuwsplek).
- **Home als compacte hub, in vaste volgorde:** (1) wedstrijdkaart in clubkleuren met tegenstander, vorm, de drie belangrijkste inzetten (rest uitklapbaar), logegast en speech, en het laatste resultaat als uitklapbare regel; (2) Needs you, alleen als er iets te beslissen is, gesorteerd op belang; (3) Seizoen: plan in één regel per onderdeel, levensambitie, identiteit met supportersverwachtingen als chips, ontwikkelingen (waarschuwingen zichtbaar, overige uitklapbaar); (4) Your moves: lopende persoonlijke acties en opdrachten als chips, twee knoppen, kansen; (5) Krant · Inbox · Stories als drie compacte tegels.
- **Informatie één thuis:** staff room verplaatst naar Club › Organisation (inklapbaar); financiën alleen in de topbalk en Money (waarschuwing in ontwikkelingen); verhaallijnen in de kroniek; inbox is het archief (beslissingen staan op Home). Afdelingsschermen linken naar hun eigen wereld (Academy → academy-squads, Operations → bouwen, Finance → boeken, First Team → selectie).
- **Getest (licht):** alle tabs/subtabs en afdelingsschermen renderen, 10 weken via de UI gespeeld, links werken, geen fouten. Home op 390px breed: ~1000px hoog (was ruim twee keer zo lang).

## 17. Northmarch V.2 — De week die voorbijgaat (november 2026) — Gebouwd, Getest
`src/18_week.js` + CSS. Geen nieuwe spelsystemen; alles uit bestaande uitkomsten.
- **Weekovergang (teletekst-stijl):** na Doorgaan (en na de wedstrijdviewer) een kort overzicht: datum → nieuwe datum en seizoensfase, onze uitslag en wat die betekende, "Around the grounds" (echte uitslagen van de ronde, derby's/rivalen en grote zeges uitgelicht; in bekerweken de stunts), "At the club" (wat afdelingen en mensen echt deden), "The books" (alleen als het opvalt), "Elsewhere" (nieuws uit de voetbalwereld), "On your desk" (nieuwe beslissingen, aanklikbaar). Regels verschijnen snel na elkaar; tik = overslaan. Stille weken flitsen voorbij (<1 s), gewone weken sluiten vanzelf na een paar seconden (tik om vast te houden), grote weken (derby, beker, grote uitslag, belangrijk nieuws, seizoenswissel) blijven staan met "To the office" of "Next week ▶" om door te spelen. Instelling in het menu: Smart / Always brief / Off.
- **Aankomst:** Home toont bovenaan "Since last week": uitslag, stijging/daling, fans, geld, nieuwe beslissingen en de krantenkop.
- **De Gazette als echte krant:** de kop is een wedstrijdverslag (hattrick, late winnaar, derbyheld, vernedering, bekerglorie) met doelpuntenmakers, publiek, een citaat van de trainer naar karakter en man of the match; brievenrubriek van supporters (spiegelt stemming en onvervulde verwachtingen); column van een familielid dat columnist is; speciale edities (derbydag, halve finale, bekerfinale, slotdag). De weekovergang geeft feiten, de krant duiding — de kop staat als link in beide.
- **Getest (licht):** 70 weken via de echte flow (snelle en kijkmodus, inclusief seizoenswissel en AVA): geen fouten; ~30% van de weken blijft staan, de rest sluit vanzelf.

## 18. Northmarch V.3 — Inbox centraal, projectbudget, tijd boven geld (november 2026) — Gebouwd, Getest
`src/19_inbox_budget.js`.
- **Inbox als hart van Home** (direct onder de wedstrijd): eerst alle openstaande beslissingen (gemarkeerd DECIDE, met resterende tijd), daarna de nieuwste berichten; link naar het volledige archief. Nav-stip toont beslissingen of ongelezen berichten.
- **Projectbudget per seizoen** (op de AVA vastgesteld, aanpasbaar onder Club › Money): één pot voor opdrachten, afdelingsprojecten en bouwaanvragen. Afdelingshoofden starten zelf alleen projecten binnen wat er over is; daarboven komt een voorstel met het resterende budget erbij. Opdrachtscherm en Your moves tonen wat er nog over is, plus kas en verwachte week.
- **Tijd boven geld:** de meeste opdrachten zijn gratis maar kosten weken en afdelingscapaciteit (en vertragen routinewerk): dossier, open dag, screening, open trials, kostenreview, regio uitkammen, sponsor najagen, speler laten scouten. Alleen marketingcampagne en renovatie kosten geld (uit het projectbudget).
- **Getest (licht):** budget wordt correct verbruikt en per seizoen gereset, opdrachten respecteren het budget, 70 weken via de echte flow zonder fouten.

## 19. Northmarch V.4 — Een spel, geen tekstpagina (november 2026) — Gebouwd, Getest
`src/20_look.js` + CSS. Zelfde kleuren en retrostijl.
- **Eigen pixel-iconen (8×8)** voor positie, geld, fans, vorm, inbox, krant, verhalen, plan, identiteiten, inzet, loge, speech, opdrachten.
- **Topbalk:** kleine clubnaam met daaronder de datum en speelweek; divisie/positie en CLUB/YOU verwijderd; inbox-icoon met teller naast het menu.
- **Health-dashboard (Home):** vier tegels — positie (met pijl), kas (met verwacht weekresultaat), fans (balk), vorm (gekleurde blokjes) — die doorlinken naar tabel, geld, standing en fixtures.
- **Teletekst-ticker:** rollende regel met de vorige week (uitslag, nasleep, fans, geld, uitslagen rivalen, krantenkoppen, nieuwe beslissingen); vervangt de "since last week"-strook. Tik = krant.
- **Wedstrijdkaart:** grote badges, VS, kanssignaal (bolletjes), max. twee inzetten met icoon, logegast en teamtalk als compacte knoppen (gastkeuze via een eigen lijst). Laatste uitslag niet meer dubbel.
- **Inbox, seizoen en acties visueel:** inbox als personen met titel (beslissingen geel); seizoensplan als regels met balk en eigenaar; identiteit en supportersverwachtingen als iconen; waarschuwingen ingeklapt achter één regel; twee grote knoppen Pursue / Commission met wat er vrij is, lopende acties als balkjes.
- **Getest (licht):** visueel gecontroleerd op 390px, 70 weken via de flow zonder fouten.

## 20. Northmarch VI — De voorzitter als personage (november 2026) — Gebouwd, Getest
`src/21_rpg.js`.
- **Ervaring & talenten:** XP per vaardigheid uit wat je doet (persoonlijke acties, deals, verkiezingen, aankopen, teamtalks, opdrachten, bestuursstemmingen). Per vaardigheid drie niveaus, elk met een keuze uit twee talenten (bijv. Hard Bargainer / Old Money, Silver Tongue / Touchline Presence, Spymaster / Networker, Eye for Talent / Tactician … tot Magnate, Living Legend, Puppet Master, Hands-on Director). Talenten werken echt door in transfers, verkiezingen, stemmingen, academy, teamtalks, leningen enz.
- **Stress:** stijgt door nederlagen, schulden, overname-dreiging, ontslagen, een volle agenda en veel open beslissingen; daalt door winst, familie, rust en levensstijl. Hoge stress kost gezondheid en kan tot een inzinking leiden met keuzes (drank, woede, terugtrekken, je partner in vertrouwen nemen) die eigenschappen kunnen opleveren.
- **Verdiende eigenschappen:** Ruthless, Beloved, Builder, Patron, Scandalous, Drunkard, Wrathful, Shrewd — met effect op hoe mensen je zien.
- **Opvoeding:** kies een tutor (stafleden, partner, emeritus) voor kinderen van 6–17; op 16 "comes of age" met resultaat en mogelijk een eigenschap van de tutor.
- **Familie-erfenis:** per 150 prestige een blijvend familiekenmerk (Football Family, Merchant House, Political Dynasty, The People's Family).
- **Bedrijven moeilijker:** lager rendement, 25% belasting, sterkere economische cycli en recessies, management telt (familielid of zelf), schokken (brand, verloren contract) en booms, krimp zonder investering, duurdere uitbreidingen (niveau 4 alleen met Magnate), minder aanbod. Huishouden kost meer met elk volwassen familielid en met vermogen. Passief daalt het vermogen langzaam; een actief bedrijvenimperium vraagt jaren en kapitaal.
- **Getest (licht):** 6 seizoenen passief vs. "magnaat": geen fouten; vermogen passief 1,06m → 0,82m, magnaat investeert ~1m en bouwt ~£8k/wk bedrijfsinkomen op.
- **Live link:** het spel staat ook als artifact op claude.ai (privé link). Opslaan gebeurt in de browser (autosave per week + 3 slots) en blijft bewaard bij updates van dezelfde link. Export via het klembord ("Copy / export save") en import via "Paste save", omdat downloads daar geblokkeerd zijn.

## 21. Northmarch VI.1 — Leesbaarheid & spel-UI (november 2026) — Gebouwd, Getest
`src/23_polish.js` + CSS-overrides in `shell.html`. Geen functies veranderd.
- **Leesbare tekst:** lopende tekst in een smalle, heldere sans (Barlow Semi Condensed); de pixel-letter blijft voor koppen, knoppen, score, teletekst en wedstrijdverslag. Groottes en regelhoogtes herzien.
- **Actiebalk i.p.v. grote gele knop:** compacte balk boven de tabs met tegenstander (badge), competitie/thuis-uit, waarschuwing voor beslissingen die verlopen, en één knop: PLAY (groen, wedstrijdweek), NEXT WEEK of AGM. Geen tekst meer onder de balk door.
- **Tabbalk met iconen** en een duidelijke actieve tab; subtabs als gesegmenteerde balk.
- **Vensters als paneel van onderen** op telefoon (met vaste kop), lichtere panelen en rustigere achtergrond.
- **Getest (licht):** visueel gecontroleerd op 390px, 70 weken via de flow zonder fouten.
