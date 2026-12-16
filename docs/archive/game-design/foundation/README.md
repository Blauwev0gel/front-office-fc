# Terrace '96 — integrated game foundation
Version 0.9 | 13 December 2026 | Design only, proposed for owner review

## Purpose and reading order
The owner agreed that the game's foundations must be documented before implementation. The approved [Game Vision](../GAME_VISION.md) and [Pre-season](../PRESEASON_DESIGN.md) remain binding. This library defines the institution that exists before events are produced. It is not a backlog of features or a mandate to code.

| Document | Owns |
|---|---|
| [01 Club operating model](01_CLUB_OPERATING_MODEL.md) | Functions, organisational structure, coverage and growth |
| [02 People and authority](02_PEOPLE_AND_AUTHORITY.md) | Jobs, careers, employment, delegation and appointment rights |
| [03 Physical club](03_PHYSICAL_CLUB.md) | Estate, assets, construction, capacity and maintenance |
| [04 Club economy](04_CLUB_ECONOMY.md) | Resources, obligations, cash, budgets and trade-offs |
| [05 Football operations](05_FOOTBALL_OPERATIONS.md) | Squad, coach, recruitment, academy, medicine and development |
| [06 Governance and ecosystem](06_GOVERNANCE_AND_ECOSYSTEM.md) | Members, authority, external actors, institutional relationships |
| [07 Autonomous gameplay](07_AUTONOMOUS_GAMEPLAY.md) | Causal decision production, player agency, calendar and experience |
| [08 Validation and decisions](08_VALIDATION_AND_DECISIONS.md) | Evidence status, unresolved questions, design and play gates |
| [09 Modern club research](09_MODERN_CLUB_RESEARCH.md) | Evidence, transferability, comparative game lessons |
| [10 Work and dependency catalog](10_WORK_AND_DEPENDENCY_CATALOG.md) | Operational responsibilities across every function, cadence, dependencies, capacity, exceptions and player levers |
| [11 Asset and construction catalog](11_ASSET_AND_CONSTRUCTION_CATALOG.md) | Buildable and rentable assets, service units, staff, dependencies, operations and project alternatives |
| [12 Financial and capital model](12_FINANCIAL_AND_CAPITAL_MODEL.md) | Seasonal cash model, financial planning, capital trade-offs and worked scenarios |
| [13 Estate and economy research](13_ESTATE_AND_ECONOMY_RESEARCH.md) | Official source evidence and calibration limitations |
| [14 Comparative club operating models](14_COMPARATIVE_CLUB_MODELS.md) | Documented real club decisions, structural differences and testable game mechanisms |

## Research versus game design
The owner clarified that this library is research, not a translated or validated game design. Read the separate [game development methods study](../../research/GAME_DEVELOPMENT_METHODS.md) before proposing the next playable design. All proposed systems here are candidates, not a feature checklist. Do not assume that integrating all domains makes an enjoyable game.

## Canon and conflicts
1. Latest explicit owner instructions: foundation before building; onboarding may be guided; ongoing play must generate meaningful situations autonomously; 1996 is a fictional setting, not a restriction on modern football organisation or technology.
2. Current Game Vision and approved Pre-season: member-elected club president, Northport FC, summer 1996, six weeks of onboarding. A guided onboarding may arrange exposure to existing processes, not invent their outcomes.
3. This library: research, design hypotheses and possible mechanisms, not approved playable specifications. Illustrative numbers, job combinations and future eras are not fixed balance rules. Owner agreement to research is not approval to implement every hypothesis.
4. Earlier design/research: evidence, hypotheses and historical implementation; not automatically current canon. In particular, the original Northmarch owner/dynasty fantasy is not the same constitutional role as the Terrace president. Do not import owner cash injections, shareholder votes, family mechanics, or old action quotas by default.

## Integration contract
One football world, clock, club identity, people registry, contract register, financial ledger and history. The domains below are ownership boundaries within that world, not separate engines. A person may hold multiple jobs; a building may support multiple functions. Both have finite capacity. The absence of an employee does not delete the function or the outside world. One executed commitment is recorded once; all consequences consume the same record. Knowledge is actor-specific. A forecast is not cash; a proposal is not a contract; a contract is not completed execution.

## Sources
- [Real-world football operating model](../../research/REAL_WORLD_FOOTBALL_OPERATING_MODEL.md), particularly sections 3–6.
- [Football operations architecture](../../architecture/FOOTBALL_OPERATIONS_ARCHITECTURE.md): existing domain and lifecycle proposals.
- [Recruitment design study](../../research/RECRUITMENT_GAME_DESIGN_STUDY.md): four interacting lifecycles.
- [Governance research](../../research/FOOTBALL_GOVERNANCE_RESEARCH_LIBRARY.md) and [comparative governance](../../research/COMPARATIVE_GOVERNANCE_RESEARCH.md).
- [Nine-game research](../../research/NINE_GAME_DESIGN_RESEARCH.md); [lower league climb](../LOWER_LEAGUE_CLIMB_DESIGN.md); [presidential mandate](../PRESIDENTIAL_MANDATE_TRUST_DESIGN.md).
- [Lessons learned](../../lessons-learned/LESSONS.md); [engine baseline](../../architecture/FOUNDATIONS.md); current [engine](../../../../engine/engine.js).

Contemporary clubs are legitimate references: no historical reconstruction or artificial technology locks. The fictional league and constitution require their own explicit rules and balanced economy. See [09 Modern club research](09_MODERN_CLUB_RESEARCH.md) for new official sources and limitations. No runtime or human playtests performed.

### Lower-league evidence extension
Read [15 Lower-league longitudinal evidence](15_LOWER_LEAGUE_LONGITUDINAL_EVIDENCE.md) alongside 14. It compares real changes in income, costs, organisation, staffing, financing and football pathways. Reported data are source-specific, not calibrated game defaults.

[16 Organisational transitions](16_ORGANISATIONAL_TRANSITIONS.md): employment regimes, promotion readiness, restructuring and financial recovery.

[17 Player career and labour market](17_PLAYER_CAREER_AND_LABOUR_MARKET.md): research evidence, autonomous player choices, three-party negotiation, career pathways and world tests. Extends, not replaces, earlier player identity and recruitment research.

[18 External football ecosystem](18_EXTERNAL_FOOTBALL_ECOSYSTEM.md): evidence on independent institutions, shared resource competition, multi-party agreements, information and world simulation boundaries.

[19 Presidential politics and game benchmarks](19_PRESIDENTIAL_POLITICS_AND_GAME_BENCHMARKS.md): comparative football and political game research, real member-club governance, proposed constitutional options and playable political loop. Read with the earlier [Presidential Mandate design](../PRESIDENTIAL_MANDATE_TRUST_DESIGN.md) and approved Game Vision.
