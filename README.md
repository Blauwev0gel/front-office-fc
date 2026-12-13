# Front Office FC

One repository. One active engine. One game in development.

Front Office FC is a football strategy game about running a club as its president. The world plays its own football, the club's staff run their own departments, and the president leads: chooses the people, sets the direction, keeps the promises and answers for the outcome.

This repository was reset on 13 December 2026 to start again **with the knowledge, without the code**. Nine Terrace prototypes, Northmarch, the chairman and commissioner experiments and roughly 150 branches taught us what the game should be; they are archived, not continued.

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

## Before you change anything

Read [AGENTS.md](AGENTS.md). It is short and it is binding.

## History

The full previous repository, including every historical branch, is preserved in a verified git bundle (`front-office-fc-backup-2026-12-13.bundle`) and in this repository's history before the reset commit. Moved documents keep their original text; links inside them may point to paths that only exist in that history.
