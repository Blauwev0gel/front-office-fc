# Front Office FC — working agreement

A football chairman game in development. **Before building, read [docs/BUILD_PROMPT.md](docs/BUILD_PROMPT.md).** Start at [docs/README.md](docs/README.md): four core documents hold what we know; [docs/archive/](docs/archive/README.md) holds the original research and every earlier design.

## Design is open
No interface, gameplay loop, menu structure, onboarding or earlier design obligation is in force. The archive records past decisions; it does not bind new work. The premise (the player leads a football club as its chairman) stands unless the owner changes it. Bring design proposals to the owner before building them.

## Keep the technology
- One football simulation: `engine/engine.js`, reached through `engine/world.cjs`. Do not add a second engine or a copy of it; extend this one.
- Change `engine.js` deliberately, with tests that show the change. Do not string-patch it from elsewhere.
- One authoritative world state and one clock. What the player sees must trace to that state, not be invented for display.
- Keep the data pipeline (`data/`) and the OpenFootballBase attribution in any published build.
- Keep the tests passing: `for t in tests/*.test.cjs; do node "$t" || echo "FAILED $t"; done`. Passing tests prove consistency, not that the game is good.

## Repository
- Work on a branch; the owner merges to `main`.
- Documents in English; talk to the owner in Dutch.
- Record what was tested and what was not.

## Chairman interface research
For work on the chairman client, consult [the design review](design/README.md) and its visual QA notes. The owner approved B for everyday management, A for match presentation and C for the club environment. Preserve the single calendar and use actual game data.
