# NORTHMARCH — Van verzameling systemen naar een publiceerbaar spel

Owner-approved development brief, 4 December 2026. Round reports: [Round 1](NORTHMARCH_PLAYABLE_ROUND1.md).

## Doel
Northmarch is een volledig spel met een levende wereld, afdelingen, financiën, personeel, politiek en dynastie.
Wat ontbreekt is samenhang: de systemen moeten samen één levend organisme vormen waarin de speler een club opbouwt.
Het doel is een spel dat we met vertrouwen kunnen publiceren.

De toets voor het geheel:
> Kan een speler bewust een bepaald soort club bouwen, zijn mensen daarin meenemen, moeilijke keuzes maken
> en na vijf seizoenen herkennen welke invloed het eigen leiderschap had?

Rol: senior game designer en gameplay developer. AGENTS.md, de Game Constitution en het validatiecontract
blijven bindend; lees ze, herhaal ze niet. Werk in het bestaande spel (`playtest/chatgpt.html`), geen rewrite.
Documenten in het Engels.

## Kwaliteitslat — geldt voor iedere loop in het spel
1. **Eigen initiatief:** de speler kan ontwikkeling zelf in gang zetten vanuit een ambitie, via bestaande routes
   (afdelingen, vergaderingen, Pursue, Boardroom, Circle). Niet afhankelijk van toevalsvoorstellen.
2. **Begrijpelijke informatie:** vóór een besluit ziet de speler kosten, verwachte opbrengst, risico en de
   (soms tegenstrijdige) adviezen van betrokken mensen.
3. **Echte afweging:** meerdere verdedigbare opties met een echte prijs; geen dominante keuze.
4. **Mensen voeren uit:** staf werkt binnen capaciteit en bevoegdheid; kwaliteit en loyaliteit beïnvloeden het
   resultaat; uitvoering kan mislukken of uitlopen.
5. **Voelbaar gevolg:** binnen weken een zichtbaar signaal, binnen seizoenen een blijvend resultaat, getoond in
   krant, afdeling, vergadering of inbox.
6. **Verbonden:** elk resultaat opent of sluit nieuwe keuzes en raakt andere systemen. Geen geïsoleerde minigames.
7. **Herkenbaar:** na vijf seizoenen kan de speler aanwijzen wat die gebouwd heeft, in mensen, plekken, identiteit
   en geschiedenis, niet alleen in cijfers.
8. **Leiderschap maakt verschil:** passief geeft bescheiden organische groei, goede delegatie werkt zonder
   micromanagement, actief leiderschap ontsluit meer, slecht leiderschap kost echt. Geen verborgen activiteitsscores
   of geforceerde events.
9. **Speelt prettig:** geen tekstmuren, geen verplicht onderhoud, geen overbodige pop-ups; past in de retro
   mobile-first stijl.

Maatstaf: houden de momenten in Northmarch stand naast vergelijkbare momenten in Football Manager,
Football Chairman Pro 2, Crusader Kings III, Hometown FC en de andere referenties in
`docs/NORTHMARCH_NINE_GAME_DESIGN_RESEARCH.md`? Gebruik die research; begin geen nieuw breed onderzoek.

## De spelersreis als leidraad
1. **Oprichting en eerste weken:** begrijpt de speler wat er kan en wat de eerste ambitie wordt?
2. **Eerste seizoenen (amateur/vrijwilligers):** zijn er echte keuzes, groeit er iets door eigen toedoen?
3. **Groei:** academie, faciliteiten, staf, commercie, financiering, promotie of tegenslag. Werken de systemen samen?
4. **Gevestigde club:** governance, investeerders, politieke belangen, conflicten tussen mensen, grotere risico's.
5. **Crisis en herstel:** degradatie, financiële nood, verlies van controle. Zijn waarschuwingen en uitwegen eerlijk?
6. **Dynastie en opvolging:** familie, vermogen, nalatenschap. Voelt een volgende generatie als vervolg op wat je bouwde?

## Werkwijze in rondes
Iedere ronde verbetert het hele spel en eindigt met een complete, speelbare build.
1. **Speel** een carrière in de browser (mobiel formaat) vanaf oprichting en draai de headless profielen.
   Noteer per fase waar het spel faalt op de kwaliteitslat.
2. **Prioriteer** op impact op de speelervaring; oorzaken in de basis en de P0 uit de systeemmatrix eerst.
3. **Verbind en repareer** in het bestaande spel. Kleine PR's met levenscyclustrace en bijgewerkte matrixrijen.
4. **Speel opnieuw** en controleer dat niets anders is gebroken.
5. **Rapporteer** per ronde: wat gespeeld, wat slecht was, wat veranderd is, welke punten gehaald zijn, wat open staat.

## Publicatiecriteria
- De volledige reis speelbaar zonder fouten, doodlopende routes of verplicht onderhoud.
- Alle negen punten van de kwaliteitslat in elke fase aantoonbaar gehaald, of bewust door de eigenaar geaccepteerd.
- De profielen geven over vijf seizoenen en meerdere seeds herkenbaar verschillende clubs; slecht leiderschap kan echt falen.
- Oude saves migreren zonder dubbele effecten.
- Minstens één volledige menselijke playtest vastgelegd.

Iedere ronde mag op de speelversie na groene tests, een echt doorlopen browserpad, een bijgewerkte matrix en een merge
door de eigenaar. Controleer daarna dat de live versie de verwachte commit draait.

## Niet doen
Clean-slate rewrite, nieuwe hoofdmenu's of visuele stijl zonder goedkeuring; brede nieuwe auditdocumenten in plaats van
spelen en repareren; kunstmatige activiteit; automatisch lenen of aandelen uitgeven; "af" of "publiceerbaar" claimen
zonder dat de criteria aantoonbaar gehaald zijn.
