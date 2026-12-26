# 4 — Technical baseline

What exists in code, what it has been shown to do, and what it does not do. The code is preserved for reuse. Its current screens are one past presentation, not a requirement. Measured on branch `claude/loving-goodall-uv00vn` on 16 December 2026 unless stated otherwise.

## 1. Layout

| Path | What it is |
|---|---|
| `engine/engine.js` | FootballSim: the single football simulation (about 346 KB, UMD; `require` in Node, `FootballSim` in a browser) |
| `engine/world.cjs` | The boundary a game talks to: `FrontOfficeWorld` (UMD) |
| `data/import_data.py` | Builds `data/world.json` from the OpenFootballBase archive (CC BY-SA / CC0; keep the attribution). Generated, not committed |
| `data/pyramid_allocations.json` | Hand-made league allocations read by the importer |
| `play/england.json` | Committed English subset of the world: 1,088 clubs, 52 leagues, snapshot 2026-12-03, season 2026/27 |
| `play/` | Committed playable build (page, engine, world, data). Rebuild with `node game/build.cjs --out play` |
| `game/` | Source of the browser client: `index.html`, `app.js` (UI), `sim.js` (commands and IndexedDB save), `sim-worker.js`, `build.cjs`, `standalone-preview.cjs` (single-file build), `preview-smoke.cjs` (Playwright check) |
| `tests/` | Deterministic Node tests (see §4) |
| `.github/workflows/` | `tests.yml` runs the tests on every push; `pages.yml` publishes `play/` to GitHub Pages from `main`; `full-preview.yml` builds the single-file preview on two experiment branches |

## 2. What the simulation does

**Inputs.** The engine is seeded and deterministic. The same data, club and seed give the same career.

**The world:**
- **Structure.** Real clubs, leagues and players at the data snapshot; after that, results, development and market values are simulated.
- **Full database.** 1,352 clubs in 68 leagues (checked by `tests/engine-data.test.cjs`).
- **Clock.** A season is 46 engine weeks: summer → window → league, with a winter window at week 23 → complete. Season rollover produces the next year.
- **Daily pre-season.** An optional calendar mode runs a daily pre-season from 4 July to 15 August 2026 (42 days), with friendlies and payrolls. The regular season still runs in weeks. There is one clock.

**Football:**
- fixtures and tables, match simulation with lineups, tactics, strength and scorers, crowds and gate;
- national squads, reputation, player profiles with skills;
- staff-estimated benchmarks: the true ratings stay internal.

**People and departments:**
- head coach market and hiring;
- department leaders (technical, scouting, academy, medical, commercial, infrastructure, finance) with philosophy, quality, contracts, payroll and authority (delegate / ask);
- staff reviews and sporting meetings.

**Squad and market:**
- contract plans with renewals and declines;
- free-agent offers;
- buying and selling with fee negotiation and counter-offers, release quotes;
- loans and pathways;
- AI-to-AI transfers;
- a recruitment desk with parallel briefs, scout rotation, evidence thresholds (paid targets need actual match observations), recruitment policies and age policy;
- a TD "football conference" by unit (GK/DF/MF/FW) with projected depth and routes (external, retain, internal, monitor);
- board agreements with fee, per-deal cap, extra wages, reserves and staff.

**Academy:**
- an academy programme (18 players in the fixture), an academy league with fixtures, development reviews and specialists;
- academy cost and policy.

**Money and estate:**
- cash, wages, budgets, forecasts (cash floor), monthly status, finance actions, loans and operating interest;
- ticketing and pricing;
- commercial status and sponsorship;
- estate: stands, capacity, condition, upkeep, land, projects (training, academy, medical, stadium, commercial, recovery, analysis, community, hospitality);
- supporters and fanbase change with recorded causes.

**Governance (legacy):**
- the AGM with club strategies and modes;
- ambition;
- stakeholders, confidence and votes.

### The world boundary

`engine/world.cjs`:

| Function | Mutates? | What it does |
|---|---|---|
| `start(data, clubId, seed, opts)` | — | Begins a career |
| `view(game)` | No | Factual report |
| `president(game)` | No | Read model: departments, desk items with who wants what, the week, the table, season numbers, the calendar |
| `advance(game)` | No (works on a clone) | Next step |
| `newSeason(game)` | No (works on a clone) | Next season |
| `decide(game, action)` | No (works on a clone) | Applies a decision |
| `step(game)` | Yes | In-place step, for the browser, where a deep clone costs about a second |
| `rollover(game)` | Yes | In-place season rollover |
| `apply(game, action)` | Yes | The only way the player acts. Routes to the engine's own functions, records the action in history, refuses unknown actions |
| `market`, `squad`, `clubs` | No | Candidate lists, the squad as the scouts see it, the start-screen club list |
| `load`, `validate` | — | Save loading and integrity checks |

## 3. Performance (measured)

| Scope | Start | State size | One season |
|---|---|---|---|
| England (1,088 clubs, Node, this container) | 0.2 s | 18.4 MB | 16.4 s for 49 steps |
| Full world (14 Dec, earlier engine revision) | 0.5 s | 23 MB | about 29 s |

- In the browser the engine runs in a Web Worker, with a main-thread fallback.
- Careers are saved in IndexedDB.
- Measured on a phone-sized Playwright profile on 14 December (earlier revision): one week about 2.3 s. Phones are slower than this container.

## 4. Tests

All twelve test files pass on this branch (16 Dec). `engine-data.test.cjs` also passes when given a generated `data/world.json`.

| Test | Checks |
|---|---|
| `world.test.cjs` | Deterministic replay, immutable views, reload, cash arithmetic, delegated authorities (fixture, 3 seeds) |
| `president.test.cjs` | Every desk item is answerable and recorded; two seasons; rollover |
| `calendar.test.cjs`, `preseason.test.cjs` | Daily calendar, six summer events, replay |
| `finance.test.cjs`, `monthly.test.cjs` | Forecasts do not mutate the accounts; board agreements; monthly reports |
| `psv-recruitment.test.cjs` | TD conference, vacancy handling, recruitment under mandate |
| `academy.test.cjs`, `development.test.cjs` | Academy programme and league; development reviews; scripts parse |
| `career.test.cjs` | Multi-season careers on real English leagues |
| `northwich-summer.test.cjs`, `strategic-agency.test.cjs` | Regressions on real data (1874 Northwich, seed 17): opening cash €20,695; different mandates give different signings |
| `engine-data.test.cjs` | The generated full database (1,352 clubs, 68 leagues) |

Run them:

```bash
for t in tests/*.test.cjs; do node "$t" || echo "FAILED $t"; done
```

CI runs all of them except the data test, which needs the generated database. They prove consistency, not that anything is fun.

## 5. Known limits and debts

- **Decision generators in the engine.** The engine's stakeholder events (`stakeholders`, `decideEvent`, e.g. "supporters ask for a community day") are a decision generator of the kind §3 of document 3 describes.
- **A hidden counter.** The engine's confidence counter still drives the AGM and tenure, though the UI hides it.
- **Currency.** All amounts are euros, including English clubs.
- **Non-league rules are not modelled:** non-contract players, seven-day approaches, trialists, day jobs, gate-share friendlies, ground grading and the 31 March deadline, utilities.
- **No event bus.** History is logs plus recorded decisions: no durable, de-duplicated event stream. A completed transfer can be invisible to the player.
- **Partial coverage** of the researched model:
  - staff workload and hours;
  - persistent outside actors (landlords, funders, sponsors as parties);
  - constitutions and elections;
  - youth cohorts across clubs;
  - player career preferences beyond the current career fit and preference functions.
- **Economics are uncalibrated.** Long-run balance (cash accumulation, passive versus active careers) has not been validated on real data.
- **Engine baseline.** `engine.js` has been extended many times since it was copied in (36 commits on 14–16 December 2026). It no longer matches the original blob recorded in older documents. Treat the current file and its tests as the baseline.
- **Pages.** `pages.yml` deploys `play/` only after a merge to `main`, and only once the repository's Pages source is set to GitHub Actions.

## 6. Build and run

```bash
node game/build.cjs --out play
```

```bash
cd play && python3 -m http.server 8765
```

Then open `http://localhost:8765/` at phone width. The default build writes `game/dist/` (ignored by git). For the full database, see [data/README.md](../data/README.md).

Original technical material (foundations, validation, engine audits, operations and governance mappings): [archive](archive/README.md#architecture-and-validation).
