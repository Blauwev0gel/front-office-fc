# Northmarch prototype: source layout

`week.html` is the playable game and the file GitHub Pages publishes. It is a **build output**. Edit the files in `src/`, then rebuild.

```
src/template.html     page shell, with /*@CSS*/ and /*@JS*/ placeholders
src/css/game.css      all styles (retro, mobile-first)
src/modules.json      build order of the JS modules
src/js/
  00-core.js          helpers ($, money, clamp, random, hashing)
  05-actions.js       the ACT map: every data-a="..." button lands here
  10-world.js         static world: clubs, people, squad, fixtures, rooms, plans
  20-state.js         the save state `st`, defaults, save/load (localStorage)
  30-club.js          departments and staff, the weekly pipeline staffWeek(), initiatives, academy centre
  31-economy.js       money: settle() after a match, gate, reserve, forecasts, cash journal
  35-people.js        relationships, careers, staff mobility
  40-football.js      squad, youth, scouting, player profiles
  45-office.js        mail and owner matters (post, resolveMail, leadership issues)
  50-match.js         Saturday: pre-match, live match, half-time
  55-league.js        the living league: AI clubs and chairmen, fixtures, results, promotion/relegation
  60-season.js        advanceSeason(), AGM, verdicts and ambitions
  70-ui-week.js       Week tab (Monday desk, hero card, ambition card)
  71-ui-club.js       Club tab and department rooms
  72-ui-team-town-family.js
  73-ui-sunday.js     Sunday paper
  80-ui-shell.js      render(), top bar, nav, action bar, sheets, toasts
  90-v7-matchweek.js  V7 presentation (loaded AFTER 98-wiring): Matchweek home, reader, matchday programme, goal flash, Sunday broadsheet, Club hero
  91-v8-horizons.js   V8 presentation: arrival for new saves, the reign / honours board / legends in Family › Legacy, AGM reign line
  92-v9-pitches.js    V9 gameplay: pitches (people disagree, you back one), the bet settled over six matches, AGM archive and expectations ratchet
  98-wiring.js        remaining version layers: `X=X__vN` picks the active one
  99-boot.js          load the save and render
```

## Build and check

```bash
node playtest/prototype/tools/build.cjs
```

```bash
node playtest/prototype/tools/build.cjs --check
```

The Pages workflow runs `--check` and stops when `week.html` does not match `src/`.

## Golden replay (behaviour must not change during a refactor)

A seeded bot plays the game in Chromium. It plays matches, answers matters, tours every tab and room, and holds the AGM. At every step it records the saved state and the screen text.

```bash
cd playtest/prototype && node tools/replay.cjs week.html 40 7 /tmp/before.json
```

Then make your change, rebuild, and compare:

```bash
cd playtest/prototype && node tools/replay.cjs week.html 40 7 /tmp/after.json && node tools/replay.cjs --compare /tmp/before.json /tmp/after.json
```

`IDENTICAL` means a pure refactor. A gameplay change is expected to differ: report the first divergence and play-test it as required by the game feel charter.

## Version layers

Older code redefined a function by wrapping the previous one. Those layers are now separate functions, `name__v0 … name__vN`, and `98-wiring.js` picks the active one.

These core flows have been collapsed into a single pipeline that reads top to bottom:

- `staffWeek` (the week)
- `settle` (after the match)
- `advanceSeason`
- `render`

The rest are still layered, mostly UI that patches HTML strings. `vRoom` has 24 layers. Collapse a layered system into one function when you next change that system, and verify the change with the replay.
