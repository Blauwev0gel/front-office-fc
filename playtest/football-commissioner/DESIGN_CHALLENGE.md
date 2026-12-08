# Design challenge — The Commissioner
Status: ontwerpadvies, 8 december 2026. Baseline: IDEATION.md inclusief revisie 2 op c8e6ca9. Zie ENGINE_CAPABILITY_AUDIT.md voor de nieuwe broncodebevindingen.

## Verdict
De fantasie is sterk, maar "bouw een voetballand" is te abstract als eerste activiteit. De vijf carrières uit revisie 2 zijn plausibele resultaten, geen vijf bewezen speelstijlen. A, B en C gebruiken dezelfde handeling (regels stemmen), D en E zijn controlecondities. Bovendien veronderstellen voorbeelden academiekosten en directe talentproductie die niet overeenkomen met de huidige academy-law. We moeten niet nog eens een algemene systeemsimulator ontwerpen.

De speler heeft een concreet object van aandacht nodig vóór hij een regel ziet: een bestaande generatie, een club die talent opleidt of een race die het land kan winnen. Vervolgens een hefboom waarmee hij de kansen verandert, een zichtbare inzet en een herkenbaar volgend resultaat. De regel is het werkwoord; het voetbal is het zelfstandig naamwoord.

### Kritiek per hypothese
| Vraag | Beoordeling | Tegenproef |
|---|---|---|
| Is het transformeren van een land aantrekkelijk? | Alleen indien de transformatie zichtbaar is in mensen en clubs. | Kan iemand na 5 min een naam en een eigen doel noemen? |
| Is de feedbackloop gameplay? | Nog een schema. Een volgende hervorming moet door de veranderde toestand aantrekkelijker/lastiger worden, niet door een teksttrigger. | Vergelijk dezelfde save vóór/na betaling: verandert het concrete voorstel of stemmotief? |
| Verschillende carrières? | Momenteel vooral verschillende beleidslabels; verschillende speelstijl vereist andere afwegingen en ritmes. | Laat testers tussen opties kiezen zonder vooraf een strategie te labelen. |
| Politieke weerstand? | Code bevat al stemprognose, red lines, transacties, moties; risico is betaalbare stemmen als dominante puzzel. | Test of twee plausibele coalities bestaan zonder herhaald lobbyklikken. |
| Spanning? | Voorspelling vóór uitslag. | Laat speler vóór simulatie zeggen welk resultaat hij wil weten. |
| Na succes? | Nieuwe knelpunten moeten uit de wereld komen; geen gegarandeerde escalatie. | Een succesvolle route mag ook gewoon stabiel zijn. |
| Na mislukking? | Een onverwacht resultaat of mislukte stemming kan nieuwe informatie geven. | Kan speler een reparatie bedenken, of moet hij enkel invloed sparen? |
| Minimale scope? | Eén volledige beleidsloop met keuze én alternatief is genoeg voor eerste test, geen vierjarige bouw vooraf. | Speel een seizoen met dezelfde engine in verschillende presentatievormen. |

## Drie echte alternatieven
A National Talent Chronicle: kiezen wat te stimuleren, daarna spelers en doorbraken volgen. Tijdseenheid voetbalmoment. B Congress: een controversieel voorstel door een herkenbare coalitie krijgen, rekening houdend met toekomstige verkiezingen. Tijdseenheid wet. C Football Economy: geldstromen herverdelen en investeringsruimte/competitie volgen. Tijdseenheid financiële afrekening. Zie GAMEPLAY_CONCEPTS.md.

Niet samenvoegen tot drie nieuwe dashboards. Begin met A, gebruik precies één B-beslissing als weerstand en laat C via bestaande betalingen zichtbaar worden. Dat is een toetsbare combinatie, geen opdracht om alle drie te bouwen. De sterkste concurrent voor A is C, omdat geldstromen directer aantoonbaar zijn.

## Emotie zonder bedrog
- Verwachting: voor een hervorming toon drie echte U21-spelers met leeftijd, club, gemeten minuten en positie in selectie; geen verborgen potential. Vraag niet verplicht wie gevolgd moet worden.
- Herkenning: dezelfde naam, stabiel ID, club en datum door het seizoen; verkoop is niet het einde van het verhaal.
- Rivaliteit: vergelijk de eigen generatie met een concrete buitenlandse generatie op dezelfde definitie en meetperiode; ranking op zichzelf is geen verhaal.
- Kwetsbaarheid: een speler die niet doorbreekt hoort erbij. Geen scripted gouden generatie of gegarandeerde held.
- Trots: de directe prikkel/uitkering en latere uitkomst apart tonen; een doelpunt blijft van de voetballer.
- Cultuur: pas na meerdere jaren een terugblik op gemeten patronen; geen los identiteitspuntensysteem.

## Wat te schrappen uit de eerste ervaring
Verberg platformkeuze, diary, drafting en herhalende blokmeters in de eerste test; verwijder geen enginecode. Een optioneel persoonlijk doel kan uit de waargenomen wereld ontstaan. De politieke agenda mag kansen bieden, maar geen automatische straf omdat een kaart niet geopend is. Het huidige mandaat is drie seizoenen, niet vier. Een vierseizoenenverhaal overschrijdt dus een verkiezingsgrens.

## Open onzekerheden
Geen live playtest of hands-on referentiegame voltooid; statische code-audit is geen bewijs van gedrag of speelplezier. De revisie 2 bevat onbevestigde aannames over causale jeugdinstroom, budgetgedrag en competitie-uitkomsten. Het is te vroeg om retentie over twintig seizoenen te voorspellen. Geen gameplaycode veranderen voor goedkeuring.