# Far Horizons — wereld, navigatie en havens: gameplaycontract
Status: aanvullende gebruikersregels 2026-12-17. Dit is een originele Far Horizons-ontwerpspecificatie; externe screenshotbeweringen over het benchmarkspel zijn niet onafhankelijk bewezen. Geen benchmarkkaart, havenlijst, missies, exacte statistiek/formules, namen van unieke items of andere bestaande spelcontent overnemen. Bouw onze eigen data, balans, verhalen en historische locaties.

## N — Navigatie
- N01. 72×72 kaartsectoren als logisch veld voor wind en stroming. Dit is een voorgestelde schaal uit de gebruikersscreenshots, **niet** het bestaande collision-grid (720×314 geografische cellen op 0,5°) en geen scherm- of spritepixelmaat. Behoud de bestaande wereld/data/reachability. Leg eenduidige mapping lat/lon → sector vast met longitudewrap en begrensde breedte; behandel latitudes zonder bestaande data expliciet. Geen resample van landmasker naar 72×72; geen havens verwijderen. Verifieer vóór implementatie de verdeling omdat screenshot zowel 72×72 grid als "elke 72×72 sector" noemt.
- N02. Windveld: twee kalenderregimes, A oktober–maart, B april–september, zoals aangeleverd; vermijd de labels zomer/winter omdat de hemisferen verschillen. Richting/kracht per sector op basis van klimatologische trade winds/regionale circulatie; beperkte reproduceerbare variatie. Wind verandert werkelijk bij seizoen/sector, niet alleen icoon.
- N03. Stromingen: vaste richting en kracht per sector; representatieve historische/klimatologische kaartdata, geen claim op exacte historische metingen. Bij windstilte blijft drift mogelijk, zonder door land te gaan. Zeekaart toont wind en stroming afzonderlijk met leesbare pijlen.
- N04. Zeilfysica: basispropulsie, zeiltype/hoek ten opzichte van wind, tacking, navigatie/seamanship van kapitein, roeiaandrijving waar aanwezig; combineer vaart door water en stroomvector tot netto grondverplaatsing. Gunstige wind moet beter presteren dan ongunstige; vierkante tuigage verliest relatief veel bij tegenwind, beter kruisend tuig maakt voortgang via slagen. Roeiers maken enige voortgang bij windstilte en tegenwind, maar kosten uithoudingsvermogen/voorraad, niet onbeperkte gratis snelheid. Eigen parameters, getoetst op reistijd en scheepstype; geen bronformules kopiëren.
- N05. Iedere vier in-game uren één deterministische/seeded risicocheck per vloot op zee, onafhankelijk van framerate en input. Geregionaliseerde storm, mist en windstilte; voor fictieve anomalieën eigen namen/verhalen, duidelijk gescheiden van reëel weer. Kans/impact beïnvloed door relevante officieren, ervaring/luck, scheepsconditie en beschermende boeguitrusting of consumables met eigen betekenis en balanceerbare effecten. Geen magische absolute bescherming of identieke benchmark-itemladder. Weer beïnvloedt waarneming, vaart, tijd, conditie en bemanning; speler kiest omvaren, reven, wachten, doorvaren enz. Save/load en versnellen mogen niet dubbel rollen of events overslaan.
- N06. Eén autoritatieve gameklok voor handmatig varen, routeplanner, benadering, stadsrust en service-opening. Iedere verstreken tijdstap werkt door in voorraad, bemanning en kalender; routeplanner gebruikt dezelfde vaarregels als handmatige route en herplant bij veranderende omstandigheden. Verkenning/kaartstatus persistent (zie art W06) en beperkt wat kaartplanner over onbekende bestemmingen mag tonen; collision blijft autoritatief en technische routebereikbaarheid blijft toetsbaar.

**N07 — gebruikersbesluit 2026-12-19:** A bij een bereikbare bekende haven op de wereldkaart meert direct aan en opent het beloopbare stadsplan. Geen extra lokale vaarfase, dialoog of tweede bevestiging. De bestaande 45 minuten aanmeertijd en bijbehorend voorraadverbruik blijven op de centrale klok; oude saves in de lokale benadering krijgen geen dubbele kosten. Automatische routes stoppen bij de haven; A is de bewuste aankomstactie.

## P — Locaties en werelddata
Doel uit aangeleverde screenshots: 130 aanlegplaatsen, waarvan 100 gewone havens en 30 supply ports, plus landinwaartse ontdekking. Dit is een **eerste release-doel (100 regulier + 30 supply)**, geen limiet op onze historische wereld of opdracht om bestaande 109 voorlopige locaties op basis van een externe spelcatalogus te vervangen. Classificeer de bestaande 109 records eerst op werkelijk aanwezige services; bij conflict met de verdeling geen historische locaties schrappen of stilzwijgend degraderen, maar voorleggen. Huidige 1523 kalender behouden tot expliciete beslissing 1600; leg per locatie bron, historische bestaansdatum, gezag, positie, taal/regio en eigen services vast. Geen 130 generieke duplicaten. 
| Type | Gameplay | Kaartvereiste |
|---|---|---|
| Reguliere haven | Beloopbaar 16×16 metatile stadsplan, economie, politiek gezag/invloed, diensten, NPC's. | Eigen berth/ingang, regionaal passende bouwfamilie; eigen goederen en marktomstandigheden. |
| Supply port | Buitenpost, geen volledige stad/winkelstraat: gratis water, eten/hout kopen, bemanning laten rusten. | Eigen compacte marker en supply-interactie; bereikbaar voor langere routes. |
| Ontdekking | Landinwaarts via veilige aanleg/expeditie; flora/fauna, ruïnes, lokale contacten; eigen ontdekkingsreputatie. | Landroute/expeditiepad vanaf kust, geen zee-docking op een willekeurige inlandse tile; geen historische of inheemse plaats als louter verzamelobject. |

## S — Havenservice en gevolgen
| Service | Functies (eigen UI/content) |
|---|---|
| Havenkantoor | Uitvaren, voorraad, crew werven/ontslaan, rantsoenen en taken. |
| Markt | Goederen kopen/verkopen, prijsindex, lokale economie-investering: verandert vraag/aanbod en toekomstige handel. |
| Scheepswerf | Bouwen, kopen, verkopen, repareren, verbouwen (bewapening/ruim/capaciteit als trade-off), investeren in industrie. |
| Taverne | Geruchten en informatie, officieren ontmoeten/aanstellen, optioneel kansspel als fictieve game-economie, geen echte geldwaarde. |
| Herberg | Rust, doorspoelen tot gekozen uur/ochtend, save. |
| Gilde | Eigen opdrachten (handel, beveiliging, cartografie), items kopen/verkopen. |

Deze functies zijn connected aan één persistent world-/ship-/crew-/economy-/time-state, niet losse buttons of informatiepanelen. Openingsuren, voorraad, prijs, crew en beschikbare diensten verschillen per locatie. Bouw nieuwe eigen missies, personages en content; behoud bestaande overige diensten indien passend.

## Verplichte regressies en volgorde
1. Wind/stroomdata en sector mapping: randen/wrap, seizoenswisseling 1 april/1 oktober, dezelfde vaste stroom, bekende gunstige/ongunstige routes met originele datasets. Vaarplan vergelijkt reistijd, voedsel/water, bemanning en risico tussen minstens twee routes; geen landdoorvaart.
2. Tacking/roeien: tegenwind, meewind, dwarswind, windstilte, verschillende tuigages, roeiers met vermoeidheid en voorraad. Test handmatig én planner; ETA niet onvoorwaardelijk deterministisch wanneer weer varieert.
3. 4-uurs weer: 00/04/08/12/16/20 uur, ook save/load, versnellen over meerdere grenzen en aanmeren. Geen dubbel event, geen frameafhankelijkheid; gevolgen blijven in save.
4. Locaties: alle bestaande 109 anchors/routes behouden, uitbreidingsdata valideren op duplicaten en onbereikbare berths. Tel types afzonderlijk; bewijs unieke reguliere stadskaarten en functionele services; supply ports geen onbedoeld volledig stadsmodel. Expeditie geeft ontdekking en reputatie maar vraagt tijd/voorraad.
5. Begin met één verticale loop: vertrek uit bestaande haven → kies route op wind en voorraad → zeevaart met gebeurtenis → bevoorradingspost of gewone haven → handel/rust/reparatie → volgende route. Pas als de loop aantoonbare keuzes en gevolgen heeft opschalen. Visual approval volgens art-contract vereist voor nieuwe art-integratie.
6. Geen implementatie of runtimewijziging in deze documentatieronde. De vorige build en originele art blijven onaangetast. Exacte parameters, historische inventaris, aanvullende openingsuren, onthullingsradius en balans zijn nog te ontwerpen en testen.

## Implementatieonderzoek 2026-12-18
Lees vóór de volgende navigatie-/expeditiewijziging [VOYAGE_EXPLORATION_RESEARCH.md](VOYAGE_EXPLORATION_RESEARCH.md). Hierin staan de geverifieerde benchmarkmechanismen (SNES-handleiding), gemeten actuele engine-baseline en originele Far Horizons-voorstellen voor één geïntegreerde speelbare expeditie. Dit concretiseert N/P/S zonder nieuwe art of wijziging van de geografische data; parameterwaarden zijn nog playtestkandidaten. De oude all-ports routetest blijft een technische connectivity-test, niet een player-facing routeplanner-eis.


## Volledige gameplayarchitectuur — onderzoeksuitbreiding 2026-12-18

De volledige SNES-handleiding is onderzocht. Zie [MANUAL_RESEARCH_INDEX.md](MANUAL_RESEARCH_INDEX.md) voor hoofdstukdekking, [GAMEPLAY_SYSTEMS_SPEC.md](GAMEPLAY_SYSTEMS_SPEC.md) voor FH-01–15 en gedeelde state, en [GAMEPLAY_INTEGRATION_ROADMAP.md](GAMEPLAY_INTEGRATION_ROADMAP.md) voor geïntegreerde gates G0–G6 en acceptatiecriteria. Voor navigatie is G1 de verplichte eerstvolgende verticale gameplayloop. De bestaande nautische randvoorwaarden blijven gelden; parameters worden als originele Far Horizons-voorstellen getest. Niet verwarren met geverifieerde originele SNES-formules. Research-only; geen runtime of art gewijzigd.
