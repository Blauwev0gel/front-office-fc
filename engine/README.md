# engine/

- `engine.js`: the FootballSim engine, the only football simulation in this repository. It started as a copy of an earlier engine and has since been extended with tests; the current file is the baseline.
- `world.cjs`: the boundary the game talks to: start, advance, factual match and financial report, delegated mandates, save/load and season rollover.

Do not string-patch `engine.js`. A change to it is deliberate and comes with tests. See [docs/4_TECHNICAL_BASELINE.md](../docs/4_TECHNICAL_BASELINE.md).

## world.cjs for the game
`world.cjs` is a UMD module: in Node it requires `./engine.js`; in a browser it reads `FootballSim` and exports `FrontOfficeWorld`.

- `start`, `advance`, `newSeason`, `decide` are pure (they work on a clone). `step`, `rollover` and `apply` mutate in place, for the browser, where a deep clone of a full career costs about a second.
- `apply(game, action)` is the only way the president acts. It routes to the engine's own decision functions and records the action in history. Unknown actions are refused.
- `president(game)` is the read model used by the current client: departments, desk (with who wants what), recent week, table and season numbers. Engine counters such as confidence are not shown.
- `market`, `squad` and `clubs` serve the club screen and the start screen. The squad shows the scouts' view, never true ratings.

Tested by `tests/world.test.cjs` and `tests/president.test.cjs`.
