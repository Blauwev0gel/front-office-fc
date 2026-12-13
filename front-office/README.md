# Front Office — clean foundation (December 13, 2026)

This is the single consolidation workstream, **not a new published game variant**. Existing game files, saves, branches and Pages workflow remain untouched. The new code lives under this directory; the parent branch preserves the historical repository as evidence.

## What runs today
A headless, deterministic club-world foundation using the original FootballSim engine unchanged. A thin boundary owns start, advance, factual match and financial report, delegated mandates, save/load and season rollover. Test fixture is synthetic. No UI, no new narrative engine, no custom voting model, no claim of fun or calibrated finances.

Run from repository root:
```
node front-office/test/world.test.cjs
```

Pinned source: main c6241a8c412128006019a9539d72ed9511977615, FootballSim blob cf8e03c9462d7b83ff98dee3793878d285c5be82. The legacy file remains the sole football engine dependency in this branch. Do not use string replacement, copy the engine or introduce a second clock. Future upstream changes require deliberate review and new baseline.

Read [FOUNDATIONS.md](FOUNDATIONS.md) and [AGENTS.md](AGENTS.md) before developing.
