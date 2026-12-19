# UX-analyse: De Haven (Harbor) — verwerking in Far Horizons

**Bron:** [UX_Analyse_UWNH_De_Haven.pdf](UX_Analyse_UWNH_De_Haven.pdf). Aangeleverd door de gebruiker op 2026-12-19. Deel 1 gaat over interactie- en menuontwerp en is gebaseerd op de SNES-handleiding (p. 31–32). De PDF bevat benchmark-screenshots en dient alleen als onderzoek. Kopieer daaruit geen art, iconen, portretten of letterlijke teksten.

## Kernpunten uit de analyse
1. De haven is 24 uur open. De speler loopt naar de balie, staat oog in oog met de havenmeester en drukt op A.
2. **Hoofdmenu** met drie commando's in een klein zwevend perkamentmenu naast de balie; de kamer blijft zichtbaar.
   - **Sail** staat bovenaan en is standaard geselecteerd. Vóór vertrek de voorraden controleren.
   - **Supply** is de meest gebruikte beheeractie en opent een rasteroverzicht van de vloot.
   - **Moor** bestaat alleen in hoofdsteden: ongebruikte schepen gratis in het dok, maximaal 5 per hoofdstad.
3. **Moor-submenu** in een nieuw perkamentvenster op dezelfde plek: Store, Commission, Exchange. Geen diepe menubomen over het personage heen.
4. **Supply-tabel:**
   - "Supply All" staat apart in de hoek. Daaronder één rij per schip, met kolommen water (gratis), voedsel (prijs per haven), hout, buskruit en Left (resterende ruimte).
   - Een nul is in één oogopslag zichtbaar.
   - De prompt "welk schip?" staat onderin, zonder portret.
5. **Bevestiging en foutpreventie:**
   - Supply All verdeelt water en voedsel gelijk over de resterende ruimte.
   - De havenmeester (portret) noemt het totaalbedrag, met het saldo erboven.
   - Ja/Nee via twee knoppen: bevestigen met A, annuleren met B.

## Implementatie (playable-art/index.html)
| Analysepunt | Far Horizons | Status |
|---|---|---|
| Balie → A → hoofdmenu | Bestaande havenkantoor-scène, gesprek met de Harbour Helper → `dock` | Aanwezig |
| Sail / Supply / Moor, compact perkamentmenu, kamer zichtbaar | `dock` met `drawCompactMenu` (bestaand perkamentkader en papiertextuur), Sail standaard geselecteerd | Gebouwd |
| Sail: voorraad controleren | Sail → vertrekscherm met voorraaddagen; reisplan met reserve en "Stock for this trip" | Gebouwd |
| Moor alleen in hoofdsteden, max. 5 | `CAPITALS` (voorlopige lijst: Lisbon, Seville, London, Amsterdam, Venice, Genoa, Constantinople), `s.moored` per haven, Store/Commission/Exchange | Menu en state gebouwd. Echte opslag of omwisseling kan pas met een tweede schip (vloot/scheepswerf, latere gate). Nu volgt een eerlijke melding. |
| Supply-tabel met "Supply all" in de hoek, schip-rijen, Left | `supplyG1` / `drawSupply` | Gebouwd |
| Prompt onderin zonder portret | Overzicht en scheepsscherm: prompt linksonder | Gebouwd |
| Bevestiging met portret, bedrag, saldo en Ja/Nee | `supplyAllG1` en getalinvoer `qtyG1`: Harbour Helper-portret (bestaande art), Gold boven het portret, Yes/No-knoppen | Gebouwd |
| Iconen in plaats van tekstlabels | Tekstkoppen | Open. Vereist eigen, nieuw ontworpen itemiconen met visuele goedkeuring (AGENTS: geen nieuwe art zonder verzoek/goedkeuring). |
| Buskruit-kolom | Ontbreekt | Open. Komt pas met gevecht/bewapening. |
| Goudstaven (10.000 per staaf) | Alleen goud | Open. Nog niet relevant voor de bedragen in het spel. |

Overige havenacties uit de oude G1-lijst zijn verplaatst om het hoofdmenu zuiver te houden: Rest 8h staat nu in de taverne, sailors werven kan in de taverne (Recruit), en opslaan via het statusmenu (Save voyage).
