# engine/

- `engine.js`: the FootballSim engine, copied unchanged (git blob `cf8e03c9462d7b83ff98dee3793878d285c5be82`). It is the only football simulation in this repository.
- `world.cjs`: the boundary the game talks to: start, advance, factual match and financial report, delegated mandates, save/load and season rollover.

Do not string-patch `engine.js`. A change to it is deliberate, reviewed, and comes with a new test baseline. See [FOUNDATIONS.md](../docs/architecture/FOUNDATIONS.md).
