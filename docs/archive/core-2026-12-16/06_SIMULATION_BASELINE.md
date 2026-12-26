# 06 — Simulation baseline and known gaps
Pinned preserved implementation: [1e8b7f3](https://github.com/Blauwev0gel/front-office-fc/commit/1e8b7f3c9fa628dd9b5b9b232c95ec3b233aad52), originally on experiment/calendar-transfer-summer-20261215. This is a reusable technical asset and a record of rejected player experience, not the required structure of a new game interface.

## What exists
- Canonical football engine: [engine/engine.js](../../../engine/engine.js); world boundary: [engine/world.cjs](../../../engine/world.cjs). Real starting club/player data imported; future results/model values simulated. Existing England build covers an extensive pyramid; current browser start selection targets tiers 7–9.
- Seeded world, matches, tables, calendar, finances, player contracts, staff, squad/skill estimates, scouting, recruitment, pathways, season rollover and save/load. Implementation depth differs by subsystem; no assumption that all foundation roles or asset/governance hypotheses exist.
- Browser: [game/app.js](../../../game/app.js), [game/sim.js](../../../game/sim.js), [game/index.html](../../../game/index.html), worker and standalone build. Committed [play/](../../../play/) snapshot is the rejected presentation baseline, not the new design.
- Daily pre-season 4 July–15 August 2026 (42 days), actual three friendly fixtures and six payrolls; advance one day or to next event (bounded quiet advance). Existing regular season still uses coarser steps. One shared simulation clock, not separate transfer-world state.
- TD/squad conference has four units, projected depth and supported external/retain/internal/monitor routes. Board mandates validate annual fees, per-deal cap, additional player wages, reserves, staff, protection and financial headroom; real additional staff contracts affect payroll. Recruitment maintains parallel briefs, rotating scout allocations; urgent vacancy takes precedence. Staff choose candidates and negotiate. Two genuine free-agent desk assessments; paid targets require actual match evidence (two observations, 90 minutes in documented daily path). Actual transaction registration, not fabricated reports.
- Latest experiment adds persisted board unit priority, influences discretionary scouting ordering and negotiations while vacancies take precedence and rotation continues. Unit case displays starting/current benchmarks. Current UI has a Strategy Room and compact squad matrix; owner rejected it as game experience.

## Prior reproducible result, not new run
Northwich actual shipped data, seed 17, opening €20,695, 22 players, default €0 fee and €36/wk extra wage ceiling, 42 days. In previous turn the engine was run directly in a JS environment with CommonJS shims.
| Approach | Signing | DF distribution | MF recovery | End cash | Desk assessments |
|---|---|---:|---:|---:|---:|
| Opening | — | 24 | 33 | €20,695 | — |
| Default TD | Josh Smith €35/wk, free | 52 | 29 | €15,070 | 24 |
| DF priority + MF monitor | Josh Smith €35/wk, free | 52 | 29 | €15,070 | 25 |
| MF priority + DF monitor | George Turner €25/wk, free | 24 | 43 | €14,080 | 25 |
| No mandate | None | 24 | 29 | €12,137 | 0 |

All four integrity checks passed; no match reports in these runs. Different outcomes demonstrate a combined policy intervention, not isolated proof of the priority lever. Percentiles are relative staff estimates, not absolute player attributes. Cash difference needs separate reconciliation. No mandate means no delegated board recruitment in this path, not no activity of any kind. No guarantee of a signing or similar result for other clubs.

Prior CI: [Tests #122](https://github.com/Blauwev0gel/front-office-fc/actions/runs/49695117921), [Full preview #32](https://github.com/Blauwev0gel/front-office-fc/actions/runs/49695117668), both completed success for pinned SHA. [Northwich regression](../../../tests/northwich-summer.test.cjs), [strategic agency regression](../../../tests/strategic-agency.test.cjs), [browser smoke](../../../game/preview-smoke.cjs). Historical test evidence is technical, not proof of good game feel. The external CDN URL was not independently verified. No new test run is implied by this documentation reset.

## Limits and unknowns
Owner reports missing transfer-completion notification. Prior engine audit identified external plan completion upon a same-position signing, not proof the original skill gap is solved. Legacy logs are not a demonstrated durable event bus with delivery/read/deduplication. Staff identity, workload, staffing market, authority, all department handoffs, long-run economic calibration, rival behaviour, youth cohorts/loans/trials, full constitutional elections, estate and personal/family models have varying coverage and unimplemented research ambitions. Audit the relevant current code before relying on a particular capability. Preserve shared state and actual evidence in any reuse; avoid parallel truth.

Technical sources: [calendar](../game-design/CALENDAR_TRANSFER_SUMMER.md), [unit-first](../game-design/UNIT_FIRST_RECRUITMENT.md), [transfer architecture](../game-design/TRANSFER_SUMMER_FLOW_ARCHITECTURE.md), [architecture foundations](../architecture/FOUNDATIONS.md), [historical validation](../architecture/VALIDATION.md), [engine audit](../architecture/ENGINE_ARCHITECTURE_AUDIT.md).
