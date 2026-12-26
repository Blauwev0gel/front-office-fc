# Front Office FC

Lead a football club as its elected chairman. Build the organisation, delegate football operations and earn the support of members over multiple seasons.

- [Gameplay blueprint and founding principles](docs/BLUEPRINT.md)

- **What we know:** [docs/README.md](docs/README.md), four core documents.
- **Original material:** [docs/archive/](docs/archive/README.md).
- **How to work here:** [AGENTS.md](AGENTS.md).

## Code

| Path | What it holds |
|---|---|
| `engine/` | The football simulation (`engine.js`) and the world boundary (`world.cjs`) |
| `data/` | The importer that builds the real-world database |
| `game/` | The browser client source |
| `play/` | A committed playable build, with the English data |
| `tests/` | Deterministic tests |

Run the tests:

```bash
for t in tests/*.test.cjs; do node "$t" || echo "FAILED $t"; done
```

Play locally:

```bash
cd play && python3 -m http.server 8765
```

Details: [docs/4_TECHNICAL_BASELINE.md](docs/4_TECHNICAL_BASELINE.md).
