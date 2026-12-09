# Football Chairman V11.1 — Volledige game-audit

**Datum:** 9 december 2026  
**Branch:** `experiment/chairman-2`  
**Scope:** zelfstandig mobiel football chairman- en dynastyspel; Football Chairman Pro 2 als referentie voor toegankelijkheid.  
**Status:** ontwerp- en codeaudit, geen spelcode gewijzigd tijdens de audit.

## 1. Onderzoek en eerste resultaten

De actuele broncode is opnieuw opgehaald: gedeelde voetbalengine, Chairman-uitbreidingen, schermfuncties en testbestanden. Eén volledig headless UI-testseizoen met twintig synthetische clubs, plus drie directe enginecarrières van maximaal drie seizoenen. Geen volledige visuele inspectie op fysieke telefoon of representatieve spelersstudie.

**Hoofdconclusie:** we hebben een uitgebreide voetbalsimulator, maar het spel erboven benut die diepgang onvoldoende. Technische complexiteit is niet hetzelfde als spelkwaliteit.

| Meetwaarde | Resultaat |
| --- | ---: |
| Weken | 46 |
| Wedstrijden | 38 |
| Afzonderlijke handelingen | 346 |
| Daadwerkelijke beslissingen | 23 (6,6%) |
| Overige handelingen | 323 |
| Financiële weekrapporten | 46 |
| Weken zonder wedstrijd | 8 |
| Wedstrijdnieuws | 38 |

Circa vijftien handelingen per daadwerkelijke beslissing. Niet alle overige handelingen zijn zinloos: wedstrijdbeleving telt mee. De verhouding is wel scheef. Geen blokkades in het testseizoen; engine-integriteit geslaagd.

V11.1 is gepubliceerd. De mobiele browsertest is **niet volledig geslaagd**: op 320 px stopte de test bij het terugnavigeren vanuit een spelersprofiel (assertie op aanwezigheid van selectierijen). Mogelijk synchronisatieprobleem in de test; oorzaak niet vastgesteld. Voorafgaande schermcontroles slaagden. 393 en 430 px zijn hiermee nog niet gevalideerd.

### Bronverwijzingen en reproduceerbaarheid

- [Chairman-code](https://github.com/Blauwev0gel/front-office-fc/tree/experiment/chairman-2/playtest/football-chairman)
- [Gedeelde engine](https://github.com/Blauwev0gel/front-office-fc/blob/experiment/chairman-2/playtest/football-simulator/engine.js)
- [Geslaagde publicatie](https://github.com/Blauwev0gel/front-office-fc/actions/runs/48308057450)
- [Mislukte browsertest](https://github.com/Blauwev0gel/front-office-fc/actions/runs/48308057361)
- [Mobiele screenshots uit testrun](https://github.com/Blauwev0gel/front-office-fc/actions/runs/48308057361/artifacts/16287161317)
- Geauditeerde blob-SHA's: index.html `d7c8407c884c06889ea4a12760c75c45e456256b`; engine.js `cf8e03c9462d7b83ff98dee3793878d285c5be82`; build-engine.cjs `c9323433834a1c514e98632eab6d6b5d8c0bff`; smoke.cjs `3fc0214b69d177a4e59de884508e13952069d7f0`; browser-smoke.cjs `6793bb0b672628d9e4f6b508fddd2d3820730691`.

## 2. Algemene beoordeling

**Algemeen ontwerp-oordeel: 5,9/10.** Functioneel prototype, nog geen overtuigend eindproduct. Het afzonderlijke gewogen gemiddelde van de onderstaande negen hoofdcategorieën is 6,135, afgerond **6,1/10**. De oorspronkelijke chat noemde 5,9 eerst een gewogen cijfer; hier is dit expliciet onderscheiden als kwalitatief totaaloordeel.

Schaal: 5 = functioneel maar onvoldoende als spelonderdeel; 7 = goed en bruikbaar; 9 = uitstekend voor een commercieel mobiel managementspel. Cijfers zijn ontwerpbeoordelingen, geen objectieve meetwaarden.

| Categorie | Cijfer | Gewicht |
| --- | --- | --- |
| Voetbalwereld & simulatie | 8,2 | 15% |
| Technische functionaliteit | 7,4 | 10% |
| Economische simulatie | 7,0 | 10% |
| Strategische diepgang | 6,3 | 10% |
| Interface & mobiele UX | 6,5 | 15% |
| Kwaliteit van beslissingen | 5,4 | 10% |
| Langetermijnprogressie | 5,2 | 10% |
| Emotionele binding | 4,0 | 5% |
| Spelritme & entertainment | 4,0 | 15% |

# Deel A — De engines

## 3. Voetbalwereld en competitie-engine

| Onderdeel | Cijfer | Beoordeling |
| --- | --- | --- |
| Wereldwijde clubdatabase | 8,5 | Uitzonderlijk sterke basis voor dit genre |
| Spelerdatabase | 8,0 | Echte en gegenereerde spelers |
| Competitiestructuur | 8,5 | Uitgebreide wereld met meerdere niveaus |
| Engelse voetbalpiramide | 8,5 | Sterke road-to-glory-basis |
| Wedstrijdkalender | 8,0 | Competitie en bekers geïntegreerd |
| Promotie en degradatie | 8,0 | Structurele consequenties |
| Play-offs | 7,5 | Landspecifieke vereenvoudigingen |
| Nationale bekercompetities | 7,5 | Functioneel, beperkt gepresenteerd |
| Europese competities | 7,5 | Uitgebreid, deels vereenvoudigd |
| Internationale competities | 7,0 | Technisch aanwezig, nauwelijks relevant voor chairman |
| Ontwikkeling andere clubs | 6,5 | Autonoom, onvoldoende zichtbaar |
| Reputatieontwikkeling | 7,5 | Gekoppeld aan prestaties en aantrekkingskracht |
| Realisme over meerdere decennia | 5,5 | Onvoldoende langdurig gevalideerd |

Engine: **8,2/10**. Sterke basis; de wereld buiten de eigen club moet meer zichtbaar worden via rivalen, voormalige spelers en opkomende clubs.

## 4. Match-engine

| Onderdeel | Cijfer | Beoordeling |
| --- | --- | --- |
| Basiswedstrijdsimulatie | 8,0 | Kansen en schoten afzonderlijk gesimuleerd |
| Invloed spelersvaardigheden | 7,5 | Daadwerkelijke invloed op wedstrijdsterkte |
| Tactische AI | 7,0 | Reageert op wedstrijdverloop |
| Opstellingen | 7,0 | Posities, fitheid en beschikbaarheid |
| Wissels | 7,0 | Functioneel autonoom |
| Blessures | 7,0 | Relevant voor selectie en medische faciliteiten |
| Kaarten en schorsingen | 7,0 | Onderdeel van simulatie |
| Balbezit en xG | 7,0 | Afgeleid van wedstrijdsimulatie |
| Thuisvoordeel | 7,0 | Onderdeel van model |
| Individuele beoordelingen | 6,5 | Prestatiegebaseerd, nog niet gekalibreerd |
| Invloed manager | 6,5 | Aanwezig, moeilijk merkbaar |
| Wedstrijdrealisme | 6,5 | Meer statistische validatie nodig |

Engine: **7,2/10**; wedstrijdbeleving: **5,8/10**. Geen behoefte aan zelf formaties kiezen. De manager moet verklaren waarom we winnen of verliezen en oplossingen aandragen.

## 5. Spelers- en ontwikkelingsengine

| Onderdeel | Cijfer | Beoordeling |
| --- | --- | --- |
| Individuele skills | 7,5 | Technische differentiatie |
| Algemene spelersrating | 7,5 | Begrijpelijk |
| Leeftijd en veroudering | 7,5 | Leeftijdsafhankelijke ontwikkeling |
| Dynamische ontwikkeling | 7,5 | Speelminuten, staf, blessures en faciliteiten |
| Verborgen potentieel | 7,0 | Intern bestaat nog een ontwikkelingsplafond |
| Individuele ontwikkelingsprofielen | 7,0 | Verschillende groeitrajecten |
| Spelerswaarde | 6,5 | Economisch model, kalibratie nodig |
| Salarissen | 6,5 | Formulegedreven |
| Carrière-ambitie | 6,5 | Reputatie en verwachtingen |
| Nationaliteiten en identiteit | 6,5 | Gegenereerde spelersnamen vragen aandacht |
| Spelerspersoonlijkheid | 4,0 | Onvoldoende karaktervorming |
| Loyaliteit aan club | 4,5 | Beperkte invloed van historie |
| Spelersgeluk en moraal | 4,0 | Geen overtuigend individueel relatiesysteem |
| Pensioen en carrièreafsluiting | 6,0 | Technisch aanwezig, weinig emotionele betekenis |

Engine: **6,8/10**. Spelers zijn nog vooral eigenschappen. Karakter, ambities en ontwikkeling moeten via terugkerende gebeurtenissen herkenbaar worden; geen twintig extra statistieken.

## 6. Transfer- en recruitmentengine

| Onderdeel | Cijfer | Beoordeling |
| --- | --- | --- |
| Autonome transfers andere clubs | 7,5 | Wereld handelt zelfstandig |
| Transferwindows | 8,0 | Goed geïntegreerd |
| Selectiebehoefteanalyse | 7,5 | Posities, diepte en vervanging |
| Aantrekkingskracht clubs | 7,5 | Voorkomt deel onrealistische transfers |
| Recruitmentstrategie | 7,0 | Jeugd, resultaten en handel |
| Managerselectie kandidaten | 6,5 | Werkelijke kandidaten, beperkte keuze |
| Shortlist | 6,0 | Onvoldoende rijke vergelijkingen |
| Moneyball-analyse | 7,5 | Sterke statistische engine |
| Moneyball als gameplay | 3,5 | Nauwelijks ontsloten |
| Scoutkwaliteit | 6,5 | Beïnvloedt rapporten |
| Scoutingonzekerheid | 6,0 | Engine aanwezig, UI toont veel direct |
| Transfersomonderhandeling | 6,0 | Tegenbod, beperkte ruimte |
| Salarisonderhandeling spelers | 3,0 | Salaris grotendeels vooraf bepaald |
| Inkomende biedingen | 5,5 | Eén geselecteerde kans per window |
| Verkoop spelers | 6,0 | Werkt, weinig dynamiek |
| Transfervrije spelers | 6,5 | Onderdeel recruitment |
| Verhuur spelers | 4,5 | Engine aanwezig, onvoldoende ontsloten |
| Contractverlengingen | 6,5 | Belang versus betaalbaarheid |
| Doorverkooppercentages en bonussen | 2,0 | Geen volwaardige onderhandelbare voorwaarden |
| Transfergeschiedenis | 8,0 | Permanente registratie |

Engine: **7,0/10**; transfergameplay: **5,8/10**. Te vaak één voorgestelde speler en simpele prijsbeslissing. Bestaande Moneyball- en scoutingtechnologie beter benutten.

## 7. Manager-engine

| Onderdeel | Cijfer | Beoordeling |
| --- | --- | --- |
| Managermarkt | 6,5 | Verschillende kandidaten |
| Matchday-vaardigheid | 6,5 | Sportieve invloed |
| Coaching-vaardigheid | 7,0 | Spelersontwikkeling |
| Transfer-vaardigheid | 5,5 | Scouting, onvoldoende onderhandelingsinvloed |
| Managerpersoonlijkheid | 4,5 | Vier persoonlijkheden, beperkt gedrag |
| Managerambitie | 5,0 | Reacties, onvoldoende carrièrekeuzes |
| Managertevredenheid | 5,5 | Reageert op prestaties en beslissingen |
| Managercontracten | 6,5 | Vast en doorlopend |
| Salarisonderhandeling | 6,0 | Biedingen en tegenbiedingen |
| Manager ontslaan | 6,5 | Financiële consequenties |
| Zelfstandig vertrek manager | 2,0 | Onvoldoende geïmplementeerd |
| Interesse andere clubs | 2,0 | Geen overtuigende markt voor jouw manager |
| Managerontwikkeling | 5,5 | Jaarlijks, beperkte variatie |
| Managerhistorie | 7,0 | Wedstrijden, resultaten en prijzen |
| Ondersteunende staf | 6,0 | Kosten en vaardigheidsverbetering |
| Stafontwikkeling en carrière | 3,0 | Nauwelijks zelfstandig |
| Relatie chairman-manager | 5,0 | Reactief, onvoldoende initiatief |

Engine: **5,6/10**. De manager moet het belangrijkste personage worden. Ontevredenheid kan momenteel zonder vertrek voortduren. Succesvolle managers moeten moeilijk te behouden zijn; aanbiedingen van grotere clubs creëren natuurlijke dilemma’s.

## 8. Financiële engine

| Onderdeel | Cijfer | Beoordeling |
| --- | --- | --- |
| Banksaldo | 8,5 | Daadwerkelijke geldstromen |
| Wekelijkse inkomsten | 7,5 | Gekoppeld aan clubactiviteiten |
| Salariskosten | 8,0 | Spelers, manager en staf |
| Exploitatiekosten | 7,0 | Deels modelmatig |
| Transferinkomsten en -uitgaven | 8,0 | Direct verwerkt |
| Eigen vermogen investeren | 7,0 | Beperkte persoonlijke middelen |
| Salarisbudget | 7,0 | Adviesgrens met uitzonderingen |
| Transferbudget | 6,5 | Vooral vaste budgetopties |
| Roodstand | 7,0 | Rente, kredietlimiet, consequenties |
| Leningen | 7,0 | Aflossing en rente |
| Schuldpositie | 6,5 | Presentatie kan beter |
| Financiële prognoses | 6,0 | Onvolledig bij toekomstige rente en transacties |
| Financiële weekrapportage | 8,0 | Gereconcilieerd met banksaldo |
| Gedetailleerde kostenspecificatie | 6,0 | Sommige posten zijn allocaties |
| Sponsoring | 6,5 | Beperkte commerciële onderhandelingen |
| Kaartverkoop | 7,5 | Vraag, prijs, capaciteit |
| Seizoenskaarten | 7,0 | Inkomstenmodel |
| Merchandise | 4,5 | Vooral commerciële inkomsten |
| Hospitality | 5,5 | Effecten, weinig zelfstandige gameplay |
| Prijzengeld | 7,0 | Competitieafhankelijk |
| Financiële moeilijkheidsgraad | 5,0 | Onvoldoende gekalibreerd |
| Faillissement en gedwongen verkoop | 7,0 | Werkelijke faalconditie, presentatie beperkt |
| Financieel herstel | 6,0 | Verkoop, leningen, investeringen |
| Overname en verkoop club | 2,5 | Geen volwaardige eigendomsmarkt |

Engine: **7,0/10**. Solide geldstromen, maar onvoldoende economische kalibratie van alternatieve strategieën.

## 9. Stadion- en infrastructuurengine

| Onderdeel | Cijfer | Beoordeling |
| --- | --- | --- |
| Stadioncapaciteit | 8,0 | Beperkt toeschouwersaantallen |
| Individuele tribunes | 7,5 | Afzonderlijk uitbreidbaar en renoveerbaar |
| Stadionconditie | 7,0 | Veroudering en onderhoud |
| Grondbezit | 7,5 | Beperkt uitbreidingen |
| Bouwtijd | 7,5 | Projecten duren tijd |
| Tijdelijke sluiting tribunes | 7,5 | Capaciteit en inkomsten |
| Stadionfinanciering | 6,0 | UI benut beperkt |
| Trainingsfaciliteiten | 7,0 | Prestaties en ontwikkeling |
| Jeugdacademie | 7,0 | Toekomstige spelers |
| Medische faciliteiten | 7,0 | Blessures |
| Commerciële faciliteiten | 6,0 | Inkomsten |
| Analysefaciliteiten | 5,0 | Beperkt toegankelijk |
| Communityfaciliteiten | 5,0 | Supportersgroei |
| Vergelijking andere clubs | 6,0 | Enkele benchmarks |
| Visuele stadionontwikkeling | 5,5 | Schematische illustraties |
| Investeringsrendement | 6,0 | Prognoses, weinig langetermijnvergelijking |

Engine: **7,2/10**; spelbeleving: **6,0/10**. Stadionontwikkeling moet een zichtbaar symbool van de carrière worden.

## 10. Jeugdacademie

| Onderdeel | Cijfer |
| --- | --- |
| Genereren jeugdspelers | 7,0 |
| Kwaliteit afhankelijk van clubniveau | 7,0 |
| Uitzonderlijke talenten | 7,0 |
| Ontwikkeling via speelminuten | 7,5 |
| Individuele ontwikkelingsroutes | 6,5 |
| Doorstroming eerste elftal | 6,0 |
| Jeugdstaf | 4,5 |
| Jeugdselectie en lichtingen als gameplay | 4,0 |
| Verhuur en begeleiding talenten | 4,5 |
| Historie eigen jeugdspelers | 7,0 |
| Emotionele binding jeugdspelers | 4,5 |

Totaal: **6,0/10**. Een jaarlijkse jeugdlichting met herkenbare gezichten en managerbeoordelingen kan de bestaande engine een emotioneel waardevolle gameplayloop geven.

## 11. Supportersengine

| Onderdeel | Cijfer | Beoordeling |
| --- | --- | --- |
| Omvang supportersschare | 7,5 | Prestaties, reputatie en faciliteiten |
| Supporterstevredenheid | 7,0 | Resultaten en beslissingen |
| Stadionbezoek | 7,5 | Vraag en capaciteit |
| Gevolgen ticketprijzen | 7,0 | Financieel en sociaal |
| Groei na promotie | 7,0 | Structureel |
| Gevolgen degradatie | 7,0 | Structureel |
| Supportersprotesten | 5,0 | Beperkte gebeurtenissen |
| Rivaliteit | 3,0 | Nauwelijks onderdeel van spelbeleving |
| Supporterscultuur | 3,5 | Onvoldoende clubspecificiteit |
| Supportersbinding aan spelers | 4,0 | Legendes hebben weinig gedragsmatige gevolgen |
| Communicatie vanuit supporters | 4,5 | Weinig terugkerende stemmen |

Engine: **6,8/10**; supportersbeleving: **4,5/10**. Percentages veranderen, maar supporters zijn geen herkenbare mensen. Verkoop van een clublegende om een tribune te financieren zou een gebeurtenis moeten zijn die systemen verbindt.

## 12. AI, autonomie en afdelingen

| Onderdeel | Cijfer | Beoordeling |
| --- | --- | --- |
| Autonome voetbalwereld | 7,5 | Clubs ontwikkelen zelfstandig |
| Autonome recruitment | 7,0 | Koopt en verkoopt binnen restricties |
| Autonome contractverlenging | 7,0 | Routineverlengingen |
| Financiële afdeling | 6,5 | Besparingsvoorstellen |
| Infrastructuurafdeling | 6,5 | Investeringsprioriteiten |
| Commerciële afdeling | 6,5 | Sponsoring en ticketing |
| Technische afdeling | 7,0 | Selectieanalyse en recruitment |
| Samenwerking afdelingen | 5,5 | Coördinatie beperkt zichtbaar |
| Zelfstandig problemen signaleren | 6,0 | Financiële en sportieve blockers |
| Delegatie als spelersfunctie | 4,0 | Onvoldoende toegankelijk in Chairman |
| Prioritering voorstellen | 4,5 | Veel voorstellen vragen dezelfde aandacht |
| Afhandeling na afwijzing | 3,5 | Voorstellen keren te vaak terug |
| Rapportage autonoom werk | 4,5 | Veel achter de schermen |

Engine: **6,5/10**; gebruikerservaring: **4,8/10**. Autonome afdelingen moeten strategie begrijpen en binnen kaders werken. Hetzelfde besparingsvoorstel niet iedere zes weken opnieuw aan de chairman voorleggen.

# Deel B — Gameplay en spelmechanieken

## 13. Core gameplay loop

Huidige dominante cyclus:

```text
Clubdashboard
  -> Clubvoorstellen behandelen
  -> Wedstrijdvoorbereiding
  -> Wedstrijdcommentaar
  -> Ratings, uitslagen en stand
  -> Financieel weekrapport
  -> Wedstrijdnieuws
  -> Terug naar dashboard
```

| Aspect | Cijfer |
| --- | --- |
| Begrijpelijkheid loop | 7,0 |
| Speltempo | 4,0 |
| Variatie per week | 4,5 |
| Aantal betekenisvolle keuzes | 4,5 |
| Kwaliteit keuzes | 5,5 |
| Direct zichtbare consequenties | 5,5 |
| Langetermijnconsequenties | 5,5 |
| Spanningsopbouw | 4,0 |
| Onvoorspelbaarheid | 4,5 |
| Nog-één-wedstrijd-gevoel | 4,0 |
| Nog-één-seizoen-gevoel | 4,0 |
| Beloning voor goed spelen | 5,0 |

**Core gameplay loop: 4,8/10.** Grootste onvoldoende. Te veel informatieschermen, te weinig betekenisvolle interacties.

## 14. Analyse testseizoen

| Beslissingstype | Aantal |
| --- | --- |
| Financiële voorstellen | 7 |
| Infrastructuurvoorstellen | 6 |
| Sponsoring | 4 |
| Spelersverkoop | 2 |
| Spelersaankoop | 2 |
| Ticketprijzen | 1 |
| Overige gebeurtenissen | 1 |

Meer dan de helft van de beslissingen betrof financiën en infrastructuur. Slechts vier van 23 gingen over spelers aan- of verkopen. Test speelde voorzichtig en wees voorstellen grotendeels af.

| Statistiek | Start | Einde |
| --- | ---: | ---: |
| Banksaldo | €19.484 | €26.962 |
| Selectiesterkte | 36,6 | 36,6 |
| Supporters | 384 | 381 |
| Managertevredenheid | 75% | 39% |
| Aantal spelers | 22 | 22 |
| Competitiepositie | — | 17e van 20 |

Technisch voltooid, maar weinig aanleiding om enthousiast te worden over het volgende seizoen.

## 15. Strategische vrijheid en economische balans

Drie afzonderlijke directe enginecarrières met dezelfde synthetische clubs en startseed: passief, delegatie en delegatie plus jeugdbeleid. Geen volledige interactieve playtests of representatieve steekproef.

| Jaar | Sterkte passief | Sterkte delegatie | Sterkte jeugd | Cash passief | Cash delegatie | Cash jeugd |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Start | 36,64 | 36,64 | 36,64 | €19.484 | €19.484 | €19.484 |
| 2026 | 36,64 | 40,45 | 40,18 | €23.914 | €6.936 | €8.718 |
| 2027 | 37,00 | 41,45 | 41,18 | €20.811 | €13.953 | €8.142 |
| 2028 | 37,45 | — | 42,09 | €17.539 | — | €3.896 |

| Uitkomst | Passief | Delegatie | Jeugdbeleid |
| --- | ---: | ---: | ---: |
| Beste eindklassering | 17e | 5e | 13e |
| Aankopen seizoen 1 | 0 | 5 | 5 |
| Verkopen seizoen 1 | 0 | 2 | 2 |
| Afgeronde bouwprojecten | 0 | 0 | 4 |
| Laatst gemeten selectiesterkte | 37,5 | 41,5 | 42,1 |
| Carrière | Actief | Beëindigd | Actief |

Delegatiecarrière eindigde vanwege eerdere langdurige overschrijding kredietlimiet, ondanks een later positief banksaldo. Dit toont dat beleidskeuzes werkelijk gevolgen hebben, niet dat de strategieën goed gebalanceerd zijn.

| Strategische dimensie | Cijfer |
| --- | --- |
| Verschillende mogelijke speelstijlen | 6,5 |
| Werkelijke gevolgen investeringen | 7,5 |
| Risico versus rendement | 6,5 |
| Financiële balans tussen speelstijlen | 5,0 |
| Langetermijnstrategie bepalen | 5,0 |
| Herkenbaarheid eigen clubstrategie | 4,5 |
| Mogelijkheid fout te herstellen | 5,5 |
| Moeilijkheidsgraad | 5,0 |

## 16. Gebeurtenissenengine

| Onderdeel | Cijfer |
| --- | --- |
| Contextuele gebeurtenissen | 6,0 |
| Gebeurtenissen vanuit prestaties | 6,5 |
| Financiële crisisgebeurtenissen | 6,5 |
| Managergebeurtenissen | 5,0 |
| Spelersgebeurtenissen | 4,5 |
| Supportersgebeurtenissen | 5,0 |
| Beloftes met toekomstige evaluatie | 6,5 |
| Terugkerende verhaallijnen | 3,5 |
| Verrassingen | 4,0 |
| Diversiteit | 4,5 |
| Gevolgen andere systemen | 5,0 |
| Geheugen eerdere keuzes | 5,5 |

**Totaal: 5,2/10.** V10 is vooruitgang, maar nog geen storytelling-engine. Gebeurtenissen vormen zelden een verhaal over meerdere weken of seizoenen. Financiële herstelbelofte kijkt voornamelijk naar banksaldo na zes weken; een lening kan de belofte vervullen zonder gezonde exploitatie.

## 17. Dynasty-engine en clubhistorie

| Onderdeel | Cijfer |
| --- | --- |
| Permanente wedstrijdrecords | 8,0 |
| Permanente transferrecords | 8,0 |
| Historische spelersstatistieken | 8,0 |
| Seizoenshistorie | 8,0 |
| Prijzenkast | 7,0 |
| Hall of Fame | 6,5 |
| Managerlegendes | 6,0 |
| Academy Alumni | 7,0 |
| Mijlpalen | 6,5 |
| Clubkroniek | 6,0 |
| Terugkijken oude selecties | 5,0 |
| Spelers die terugkeren als staf | 2,0 |
| Historische prestaties beïnvloeden nieuwe keuzes | 3,5 |
| Clubidentiteit door de jaren | 4,5 |

**Technische registratie: 8,0/10; dynastybeleving: 5,5/10.** Geschiedenis registreren is niet hetzelfde als geschiedenis onderdeel maken van het spel.

Gewenste, nog niet volledig geïmplementeerde dynastyloop:

```text
Eigen jeugdspeler debuteert
 -> wordt belangrijk voor team
 -> grotere club brengt bod uit
 -> supporters willen dat je hem houdt
 -> verkoop financiert nieuw stadion
 -> keert later terug als manager
```

Dergelijke verhaallijnen geven twintig seizoenen betekenis; een Hall of Fame met statistieken alleen niet.

# Deel C — UX, UI en individuele schermen

## 18. Beoordeling per scherm

Visuele cijfers zijn voorlopig: actuele schermimplementatie, CSS, render- en gedeeltelijke browsertests; niet elk scherm opnieuw visueel bekeken op telefoon.

| Scherm | Visueel | Functioneel |
| --- | --- | --- |
| Start New Game | 7,0 | 6,5 |
| Club oprichten | 7,0 | 6,5 |
| Home dashboard | 7,5 | 6,5 |
| Club News | 6,5 | 5,0 |
| Competitiestand | 7,5 | 8,0 |
| Wedstrijdkalender | 6,5 | 6,0 |
| Wedstrijdvoorbereiding | 7,0 | 5,5 |
| Live wedstrijd | 7,0 | 6,0 |
| Wedstrijdbeoordelingen | 7,5 | 7,0 |
| Alle uitslagen | 7,0 | 7,0 |
| Wedstrijdnieuws | 6,0 | 4,5 |
| Selectieoverzicht | 7,0 | 7,0 |
| Spelersprofiel | 7,0 | 6,5 |
| Spelersstatistieken | 6,5 | 7,0 |
| Managerprofiel | 7,5 | 6,0 |
| Managerinteracties | 6,5 | 6,0 |
| Managerstaf | 7,0 | 6,0 |
| Beschikbare managers | 6,5 | 6,5 |
| Managersinterview | 6,5 | 6,0 |
| Managercontract | 6,5 | 6,5 |
| Managerontslag | 6,5 | 6,5 |
| Transferbudget | 6,0 | 6,0 |
| Transferstrategie | 6,0 | 6,0 |
| Transferprioriteiten | 6,0 | 6,5 |
| Speelfilosofie | 6,0 | 5,5 |
| Transfershortlist | 6,5 | 6,0 |
| Transferonderhandeling | 7,0 | 6,0 |
| Transferaanbiedingen | 7,0 | 6,0 |
| Open transfermarkt | 6,5 | 6,0 |
| Risicovolle transfer | 6,5 | 7,0 |
| Contractverlenging speler | 6,5 | 6,5 |
| Financieel dashboard | 7,5 | 7,0 |
| Wekelijkse financiële rapportage | 8,0 | 8,0 |
| Financiële historie | 6,5 | 7,0 |
| Financiering en leningen | 6,5 | 7,0 |
| Eigen vermogen investeren | 6,5 | 6,5 |
| Sponsoring | 6,0 | 5,5 |
| Ticketprijzen | 6,5 | 7,0 |
| Stadion | 7,0 | 7,0 |
| Tribunes | 7,0 | 7,0 |
| Faciliteiten | 6,5 | 6,5 |
| Trainingscomplex | 7,0 | 7,0 |
| Jeugdacademie | 7,0 | 5,5 |
| Supporters | 6,5 | 6,0 |
| Clubhistorie | 7,0 | 7,0 |
| Clubrecords | 7,0 | 7,5 |
| Hall of Fame | 7,0 | 6,5 |
| Prijzenkast | 7,0 | 6,5 |
| Managerhistorie | 6,5 | 7,0 |
| Clubkroniek | 6,0 | 5,5 |
| Chairman-profiel | 6,5 | 5,5 |
| Seizoensafsluiting | 6,0 | 5,5 |
| Begin nieuw seizoen | 5,5 | 5,0 |
| Carrière beëindigd | 4,0 | 4,0 |

## 19. Algemene mobiele UX

| Aspect | Cijfer |
| --- | --- |
| Visuele consistentie | 7,0 |
| Typografie | 7,0 |
| Kleuren en contrast | 7,0 |
| Informatiehiërarchie | 6,5 |
| Mobiele leesbaarheid | 7,0 |
| Aanraakvlakken | 7,5 |
| Gebruik schermruimte | 6,5 |
| Beperking scrollen | 6,0 |
| Navigatie | 6,5 |
| Terugkeer vorige schermen | 6,0 |
| Toegankelijkheid | 5,5 |
| Feedback na handelingen | 5,5 |
| Duidelijkheid primaire actie | 7,0 |
| Professionele uitstraling | 6,5 |

**UX: 6,5/10.** V11.1 is verbeterd, maar te veel vergelijkbare tekst-, statistiek- en knop-patronen. Toon precies genoeg informatie voor een beslissing.

## 20. Presentatie en grafische identiteit

| Aspect | Cijfer |
| --- | --- |
| Eigen visuele identiteit | 6,0 |
| Spelersportretten | 5,5 |
| Managerportretten | 5,5 |
| Stadionillustraties | 6,0 |
| Faciliteitenillustraties | 6,0 |
| Wedstrijdvisualisatie | 7,0 |
| Iconografie | 6,0 |
| Grafische beloningen en vieringen | 3,5 |
| Animaties | 4,0 |
| Geluid en muziek | 1,0 |
| Verschillen tussen clubs | 4,5 |
| Visuele progressie door de jaren | 4,5 |

**Totaal: 5,2/10.** Bijzondere momenten — promotie, titel, eerste eigen international, stadionopening — verdienen een bijzondere presentatie, geen standaardpaneel.

# Deel D — Technische architectuur

## 21. Code en betrouwbaarheid

| Onderdeel | Cijfer | Beoordeling |
| --- | --- | --- |
| Herbruikbaarheid voetbalengine | 8,5 | Waardevolle gedeelde basis |
| Scheiding spelversies | 8,0 | Chairman geïsoleerd |
| Deterministische simulatie | 8,0 | Reproduceerbare seeds |
| Integriteitscontroles | 8,0 | Wereld en gegevens |
| Financiële rekenkundige validatie | 8,0 | Reconciliatietests |
| Opslaan carrières | 7,0 | IndexedDB |
| Exporteerbaarheid | 6,0 | Geen even volwassen herstelworkflow |
| Compatibiliteit oude saves | 6,5 | Migraties, ontbrekende oude statistieken |
| Regressietests | 7,5 | Concrete spelmechanieken getest |
| Meerjarige simulaties | 6,0 | Beperkt getest |
| Volledige wereldvalidatie | 6,5 | Engine/importtests, beperkte Chairman-playtests |
| Browsertests | 4,5 | Nieuwste ronde niet volledig geslaagd |
| Fysieke mobiele tests | 3,0 | Onvoldoende bewijs |
| Performance lange carrières | 5,0 | Niet adequaat gemeten |
| Onderhoudbaarheid UI | 4,5 | Groot inline HTML/CSS/JS-bestand |
| Onderhoudbaarheid Chairman-engine | 5,0 | Exacte tekstvervangingen |
| Deployment | 8,0 | Automatisch met regressietests |
| Foutafhandeling | 6,0 | Basis, weinig gebruiksvriendelijke herstelopties |

**Technische architectuur: 6,7/10.**

### Technische schuld

- UI: ruim 140.000 tekens HTML, bijna 39.000 tekens CSS. Engine-adapter met tientallen exacte tekstvervangingen.
- Managerstatistieken deels in UI, deels engine: twee mogelijke bronnen van waarheid.
- Quick-advance bevat een codepad dat meerdere weken kan verwerken zonder iedere bestaande wedstrijdrecap af te handelen.
- Academy- en scoutingengine zijn rijker dan de Chairman-interface.
- Oude en nieuwe CSS-regels overschrijven elkaar.
- Geen volledige herschrijving nodig; verantwoordelijkheden beter scheiden voordat nieuwe functionaliteit wordt toegevoegd.

# Deel E — Is het daadwerkelijk een goed spel?

## 22. Beoordeling vanuit speler

Voorspellingen vanuit game design, geen onderzoek onder daadwerkelijke spelers.

| Stelling | Cijfer |
| --- | --- |
| Ik begrijp mijn rol | 7,5 |
| Ik weet wat ik moet doen | 7,0 |
| Mijn keuzes zijn belangrijk | 5,5 |
| Ik merk dat mijn club groeit | 5,5 |
| Ik geef om mijn manager | 4,0 |
| Ik geef om mijn spelers | 4,0 |
| Ik kijk uit naar de volgende wedstrijd | 4,5 |
| Ik wil nog een seizoen spelen | 4,0 |
| Ik wil een tweede carrière starten | 4,5 |
| Ik zou betalen voor dit spel | 3,5 |

Functioneel genoeg om te spelen, niet interessant genoeg om langdurig te blijven spelen.

## 23. Football Chairman Pro 2 als referentie

Gebaseerd op eerdere analyse en referentieschermen; geen nieuwe vergelijkende playtest in deze audit.

| Aspect | Onze kracht | Onze zwakte |
| --- | --- | --- |
| Simulatiediepte | Uitgebreide voetbalwereld | Diepgang blijft verborgen |
| Speelbaarheid | Veel werkende functies | Te veel verplichte handelingen |
| Transfers | Rijke engine | Onvoldoende interessante onderhandelingen |
| Manager | Verschillende vaardigheden | Onvoldoende zelfstandig karakter |
| Economie | Echte geldstromen | Onvoldoende gekalibreerd |
| Dynasty | Permanente carrièrehistorie | Onvoldoende emotionele waarde |
| Interface | Herkenbare schermstructuur | Te veel vergelijkbare panelen |

Combineer de toegankelijkheid van Football Chairman met een rijkere, levende voetbalwereld. Niet proberen FCP2 te verslaan door meer statistieken, schermen en engines toe te voegen.

# Deel F — Waar zit onze grootste winst?

## 24. Prioriteiten op basis van impact

| Prioriteit | Impact / 10 |
| --- | --- |
| Spelritme en minder verplichte schermen | 10 |
| Manager als zelfstandig hoofdpersonage | 9,5 |
| Interessantere transferbeslissingen | 9 |
| Economische balans | 8,5 |
| Betekenisvolle langetermijnprogressie | 8,5 |
| Autonomie en prioritering clubvoorstellen | 8 |
| Verhaallijnen rondom spelers | 8 |
| Presentatie bijzondere momenten | 7 |
| Verdere algemene visuele polish | 5 |
| Nieuwe competities en extra engines | 2 |

## 25. V12 — voorgestelde aanpak en acceptatiecriteria

Deze blokken zijn aanbevelingen uit de audit, nog geen geïmplementeerde werkzaamheden.

| Blok | Werk | Acceptatiecriterium |
| --- | --- | --- |
| A — Spelritme | Verplichte informatieschermen samenvoegen, niet elke week volledige financiële onderbreking, optionele wedstrijdstatistieken | Minimaal 40% minder verplichte handelingen per seizoen |
| B — Manager | Zelfstandig initiatief, consequenties ontevredenheid, aanbiedingen andere clubs, signaleren en oplossen problemen | Persoonlijkheid en kwaliteit leiden tot aantoonbaar verschillende carrières |
| C — Transfers | Betekenisvolle dilemma’s, kandidaten vergelijken, onderhandelingen en bestaande scouting benutten | Meerdere levensvatbare keuzes met herkenbare sportieve en financiële consequenties |
| D — Balancing | Honderden gesimuleerde carrières met diverse strategieën; groei, stagnatie, faillissement, onrealistische rijkdom onderzoeken | Minimaal drie aantoonbaar levensvatbare clubstrategieën |
| E — Progressie en beloningen | Promotie, jeugdspelers, clublegendes en stadionontwikkeling tijdens het spelen betekenis geven | Iedere clubcarrière ontwikkelt een herkenbaar eigen verhaal |
| F — QA en gebruikerstests | Mobiele browsertests, volledige carrières, bestaande saves, echte spelers observeren | Geen kritieke navigatieproblemen of vastlopende carrières in geteste scenario’s |

# Eindbeoordeling

| Hoofdonderdeel | Cijfer |
| --- | --- |
| Voetbalengine | 8,0 |
| Managementengines | 6,8 |
| Technische implementatie | 7,0 |
| Visuele presentatie | 6,5 |
| Gameplay | 4,8 |
| Entertainmentwaarde | 4,0 |
| Commerciële gereedheid | 3,5 |

**Algemeen ontwerp-oordeel: 5,9/10. Gewogen hoofdcategorieën: 6,1/10.**

Beperkingen: één actieve synthetische seizoenstest; directe strategieproeven maximaal drie seizoenen; volledige mobiele visuele validatie ontbreekt. Geen echte gebruikerstest. Scores en acceptatiecriteria zijn ontwerpkeuzes, niet empirisch bewezen.

**We hebben genoeg gebouwd. Nu moeten we er een goed spel van maken.**

Fundamentele toets voor iedere ontwikkelronde: zou iemand die niets met de ontwikkeling te maken heeft uit zichzelf vijf seizoenen achter elkaar willen spelen? Zolang het antwoord onvoldoende overtuigend is, hebben nieuwe engines, competities en extra managementschermen geen prioriteit.
