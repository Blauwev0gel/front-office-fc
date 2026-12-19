# club/ — playable club-building prototype (pillar 1)

You are the elected chairman of 1874 Northwich (English tier 8, fan-owned). Time runs on by itself, a day at a time, and pauses when someone addresses you. You build the ground, set policies, hire people, raise money and answer questions. You lose one way: the members vote you out (the AGM every summer, or an extraordinary meeting when trust reaches 0).

Design: [docs/proposals/CLUB_BUILDING.md](../docs/proposals/CLUB_BUILDING.md).

## Run

Open `club/index.html` through any static server from the repository root (it loads `../engine/*.js` and `../play/england.json`), or build the single file:

```bash
node club/build.cjs
```

That writes `club/dist/Northwich-Chairman.html` (about 7.8 MB, everything inline: page, engine, world boundary, club layer, English data). `club/dist/` is not committed.

Saves go to IndexedDB (the world is about 30 MB of JSON), every 14 game days and at every pause.

## What the player sees (v2, after owner feedback 19 Dec)

The first version read like a data sheet and hid what you could do. v2 is built as a game:

- **The ground is the home screen**: an illustrated plan of the ground. Buildings change as you upgrade them (trestle bar to clubhouse to terrace, burger van to kiosks, 2 to 5 turnstiles, LED lights glow, a 3G pitch, roofs on stands). The crowd you drew last match sits in the stands. Red ! marks a bottleneck; an orange hammer shows work in progress with days left.
- **Every choice shows its effect before you make it**: euros per home match, fans served, weekly income, upkeep, volunteer jobs, members' trust per month, payback in seasons. `FrontOfficeClub.preview()` runs the game's own sums on a temporary change and undoes it, so the preview is what will happen at today's crowd.
- **"Needs you"**: the biggest problems right now (bar too small, queues, worn things, money, nothing being built), each with a one-tap fix (`advice()`).
- **Build menu**: every building as a tile (matchday, ground, club and community), so it is clear that much more than the stadium can be built.
- **Matchday**: each match is replayed from the engine's own events (goals, scorers, injuries); after a home match you get the takings, what was missed and the fix.
- **People who address you** (volunteer coordinator, county FA, a businessman, supporters) come as cards; every answer shows its consequences.
- **Members tab**: the re-election gauge (50% needed), why trust moved (with the real reasons), what the club is becoming.

## How it is built

- **One engine.** Matches, attendance, gate, ticket prices, stands, facilities (training, medical, academy, community …), the board objective, confidence and the engine's own AGM all stay in `engine/engine.js`, reached through `engine/world.cjs`.
- **`engine/club.cjs`** is a layer on the same world state (`world.ops`), not a second simulation. It adds what the engine does not model: bar, kiosk, shop, turnstiles, floodlights, pitch, function room, solar roof; volunteers; members; grants, bank loans and community share issues; the matchday ledger; the days between matches; identity tallies; people who address the chairman.
- **One clock.** One tick is one day. In the daily summer the engine steps every day; in the season the club layer steps the engine whenever the engine's next calendar date has come (`E.calendarDate(year, calendarTick+1)`), so matchdays fall on the engine's own dates.
- **One ledger.** Club income and costs go into the club's engine cash (`c.finance.cash`).
- **One trust number.** Members' trust is the engine's owner confidence. The club layer moves it with a monthly members' view (with its reasons shown), project openings and first-time moments; the engine moves it with results and the season objective.
- **Engine changes (deliberate, tested):** the chairman is no longer limited to two concurrent projects (`projectQuote(c,type,limit=2)`; `invest` passes `Infinity`; `estateQuote` is uncapped for the owner's club; AI clubs and staff proposals keep the cap). `shiftConfidence` and `endTenure` are exported. `tests/engine-data.test.cjs` was updated for the cap and `tests/club.test.cjs` covers it.

## Tested (19 Dec 2026)

- `tests/club.test.cjs` passes (about 2.5 minutes): project cap for chairman vs AI; summer clock; determinism; projects paid as they go and opening; work stopping when cash runs out; bank refusal; grant as contingent money; matchday ledger traced to the engine's gate and attendance; identity tallies; answering a question; three bots over two seasons.
- Three bots, two seasons each, seed 17: **absent** (does nothing) is not re-elected after season 2 (43%); **steward** (builds within its means, share issues, community pitch, thanks volunteers, declines the backer) is re-elected both summers and ends at trust 100; **dictator** (rents the pitch out, high prices, patch maintenance, borrows, sells to the backer) survives with trust 54 and loses about 12% of members.
- Full suite (19 Dec): 13 of 14 files pass. `engine-data.test.cjs` fails because `data/world.json` is missing (it failed the same way before these changes).
- Browser (Playwright, Chromium) at 390 px and 1200 px: new game, building from the ground plan (stand roof, 3G grant, training facility), about 200 days at top speed with pauses answered, all five tabs, reload and continue from the save. No page errors, no sideways scroll.

v2 checks (19 Dec): `tests/club.test.cjs` passes, now including previews (they leave the world unchanged, show the bar's matchday gain) and advice. Browser at 390 px and 1280 px: start, tap the bar, build, every tab, 110 days at top speed with match replays and questions answered; no page errors, no sideways scroll.

## Not tested / known limits

- `tests/engine-data.test.cjs` needs `data/world.json`; the OpenFootballBase release named in `data/README.md` returned 404, so this test was **not run** after the cap change.
- Balance is first-pass: the steward reaches trust 100 too easily; the dictator's football benefits from borrowed money and the backer's €150,000, and is not punished hard enough. Only seed 17 was played by bots.
- Ground grading is shown as advice; the engine does not yet refuse promotion on it.
- Figures for bar spend, volunteers per job, costs and grant size are plausible estimates, not sourced club accounts. Money is in euros because the engine keeps euros.
- Not played by a person for more than a few minutes. No sound. The matchday is a replay of engine events on a scoreboard, not a pitch animation.
- UI text is English (the game world is English); not translated to Dutch.
- 1874 Northwich really ground-shares; the ground plan here is a game ground.
