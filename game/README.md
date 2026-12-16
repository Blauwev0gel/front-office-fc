# game/

Source of the browser client that runs the engine. It is preserved as working technology. Its screens are the presentation of the last experiment (December 2026) and were rejected as a game experience; see [docs/3_WHAT_WE_LEARNED_ABOUT_PLAY.md](../docs/3_WHAT_WE_LEARNED_ABOUT_PLAY.md). A new design may replace them entirely.

## What is here
- `index.html`, `app.js`: a mobile page with club, desk, week, numbers, academy and development screens, a start screen with club search, and a resume/abandon flow.
- `sim.js`: commands (`boot`, `clubs`, `start`, `resume`, `view`, `squad`, `market`, `decide`, `advance`, `rollover`, `abandon`) and the IndexedDB save. Runs in a worker or in the page.
- `sim-worker.js`: worker shell (`importScripts` of engine, world and sim).
- `build.cjs`: writes the page, the engine, the boundary and the English data subset to `game/dist/` (ignored) or `--out <dir>`, e.g. `play/`.
- `standalone-preview.cjs`: inlines everything from `play/` into one HTML file in `preview-build/`.
- `preview-smoke.cjs`: Playwright check of that file at 390×844.

## Build

```bash
node game/build.cjs --out play
```

The build reads `data/world.json` (see [data/README.md](../data/README.md)). Keep the OpenFootballBase attribution on any published build.
