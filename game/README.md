# game/

The Front Office FC game. One playable page, mobile-first, running on `engine/` through `engine/world.cjs`.

## Playable test 01, slice 1: the club grows

Designed in [PLAYABLE_TEST_01.md](../docs/game-design/PLAYABLE_TEST_01.md) and approved by the owner. You are president of an English non-league club (tier 7–9) in the real engine world. Four views:

- **Club**: one card per department (coach, technical, scouting, youth, medical, commercial, infrastructure, finance). Each shows who leads it, what mandate they have, what they are doing and what they did. You can change a mandate (delegate or ask), set the recruitment direction, replace a head, and look at the squad as the scouts see it (no true ratings).
- **Desk**: only what reaches the president: a proposal above a mandate, a contract finance cannot fund, a staff review, the annual meeting. Each item says who wants what, and why.
- **Week**: what happened, by department, plus matches and the table.
- **Numbers**: the season in numbers, with start, end and causes (supporters, members, money, projects, people).

The next slices (members as voters, the pre-season of [PRESEASON_DESIGN.md](../docs/game-design/PRESEASON_DESIGN.md)) are not built yet.

## Build and play

```bash
# first generate data/world.json: see ../data/README.md
node game/build.cjs          # writes game/dist/ with england.json and the page
cd game/dist && python3 -m http.server 8765
```

Open `http://localhost:8765/` on a phone or a narrow window. The engine runs in a Web Worker (`sim-worker.js`), with a main-thread fallback. The career is saved in IndexedDB in the browser.

`game/dist/` and `data/world.json` are generated and not committed. The data is from OpenFootballBase (CC BY-SA); keep the attribution on the start screen.

## Files
- `index.html`, `app.js`: the page and its four views.
- `sim.js`: commands (start, view, decide, advance, rollover) and the IndexedDB save; runs in the worker or the page.
- `sim-worker.js`: the worker shell.
- `build.cjs`: builds `dist/` with the English subset of the world.

## Known limits
- The engine's stakeholder events ("supporters ask for a community day") are a decision generator, contrary to the vision. They appear on the desk as legacy engine behaviour until the engine replaces them.
- The engine's confidence counter is hidden but still drives the annual meeting and tenure.
- The engine reports English clubs in euros.
- A season takes roughly 13 seconds of simulation in total on a laptop; slower on a phone.

## Rules for code here
- Football comes from `engine/` through `engine/world.cjs`. No second simulation.
- Mobile-first. One playable page.
- Every system has an actor, a trigger, an authority, a real consequence and visible feedback. See [AGENTS.md](../AGENTS.md).
