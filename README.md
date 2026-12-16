# Front Office FC — fresh creative start

The accumulated research and technical work are preserved. Game design starts again from a blank page. Begin at [docs/core/README.md](docs/core/README.md), then [the creative starting point](docs/core/08_CREATIVE_STARTING_POINT.md).

The existing implementation is the preserved technical and playtest baseline, not the design of the next game. No code or production deployment changed in this reset.

## Repository layout and historical context

The previous README is preserved verbatim at [the pinned baseline](https://github.com/Blauwev0gel/front-office-fc/blob/1e8b7f3c9fa628dd9b5b9b232c95ec3b233aad52/README.md). Its historical context follows (the prior design instructions are not binding on this branch).

## Layout

| Path | What it holds |
|---|---|
| `docs/game-design/` | What the game is: vision, feel, constitution and the designs approved for building. Start with `GAME_VISION.md`. |
| `docs/research/` | Real-world football governance, operations and recruitment, and studies of other games. |
| `docs/architecture/` | How the engine and world boundary work, and how we validate. |
| `docs/lessons-learned/` | What went wrong before and why. Read `LESSONS.md` before building anything. |
| `engine/` | The single football engine (`engine.js`, unchanged) and the world boundary (`world.cjs`). |
| `data/` | The importer that builds the real-world database, and its hand-made allocations. |
| `game/` | The new game. Built on `engine/`, designed in `docs/game-design/`. |
| `tests/` | Deterministic tests for the engine boundary and the data. |

## Run the tests

```bash
node tests/world.test.cjs
```

The data test needs a generated `world.json`; see [data/README.md](data/README.md).


## Start here

[AGENTS.md](AGENTS.md) now routes contributors to the core knowledge library rather than earlier gameplay designs.
