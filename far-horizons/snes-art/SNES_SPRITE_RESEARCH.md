# SNES-sprites: onderzoek en toepassing

## Bevindingen
| Onderwerp | Bevinding | Bron |
|---|---|---|
| Hardware | Een sprite heeft 15 kleuren plus transparant (4bpp). Er zijn 8 paletten van 16 kleuren. Maten zijn onder meer 16×16 en 16×32. | [SNESdev wiki: OAM](https://snes.nesdev.org/wiki/OAM), [superfamicom.org: sprites](https://wiki.superfamicom.org/sprites) |
| Maat RPG-personage | FF6 gebruikt 16×24, 4 richtingen en een loopcyclus van 4 frames. 16×32 (1×2 tegels) komt ook veel voor. | [jbahamon: Graphics and Sprites](https://jbahamon.github.io/jrpgs/2021/01/22/graphics-and-sprites.html), [SLYNYRD 22](https://www.slynyrd.com/blog/2019/10/21/pixelblog-22-top-down-character-sprites) |
| Verhoudingen | Het hoofd is een derde tot de helft van de sprite. Realistische verhoudingen geven een stokfiguur. | SLYNYRD 22 |
| Animatie | 3 aanzichten tekenen (boven, onder, zij); de andere zijkant is gespiegeld. Eerst een dummy van effen vlakken maken om de beweging te testen. | SLYNYRD 22 |
| Kleurverlopen | Een verloop gebruikt toonverschuiving: lichter wordt warmer, ongeveer 20° per stap. De verzadiging piekt in het midden. Geen "rechte" verlopen die alleen in helderheid verschillen. | [SLYNYRD 1](https://www.slynyrd.com/blog/2018/1/10/pixelblog-1-color-palettes) |
| Contour | Een gekleurde contour is een donkere tint van het object zelf (selectief). Hij moet altijd het contrast verhogen. Waar twee delen elkaar raken, krijgt de grens de kleur van het voorste of het donkerste deel. | [Lospec: outlines part 2](https://lospec.com/articles/pixel-art-outlines-part-2-using-color) |

Niet gevonden in deze bronnen: exacte pixelmaten voor ogen, opbouw van haarplukken en loop-offsets. Daarvoor zijn eigen keuzes gemaakt.

## Wat er mis was met de vorige kapitein (`captain16.py`)
1. Overal een zwarte contour in plaats van een selectieve contour.
2. 2 tinten per materiaal, zonder toonverschuiving, en daardoor vlak.
3. Geen lichtbron en daardoor geen volume.
4. Het haar als één vlak in plaats van plukken.

## Toepassing (`captain_v3.py`, eerst alleen vooraanzicht)
- 16×24, ongeveer 30 kleuren. De hardware staat 15 per palet toe; dat moet bij de definitieve versie nog worden teruggebracht of over 2 paletten verdeeld.
- Haar in 5 tinten (lichtgeel-oranje tot donker magenta-rood), huid in 4, jas in 4, goud in 3 en laarzen in 3.
- Licht van linksboven. Elk materiaal heeft een contour in zijn eigen donkerste tint.
