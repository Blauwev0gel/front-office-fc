# Northmarch — repository instructions

## Scope routing — Football Chairman

For any task concerning `playtest/football-chairman/` or the Football Chairman game, including conceptual work not yet tied to a file, **first read** [Chairman AGENTS.md](playtest/football-chairman/AGENTS.md) and the [Football Game Design Protocol](playtest/football-chairman/FOOTBALL_GAME_DESIGN_PROTOCOL.md). These are binding for every Chairman request, with the depth of the process proportional to the task. Their football-first conceptual design process supersedes older Northmarch design direction for this game only. Do not start from the existing engine when designing new gameplay. The repository's isolation, engineering and safety rules remain applicable; the Northmarch-specific design documents below govern Northmarch, not new Chairman concepts.

For all other scopes, follow the existing repository instructions below unchanged.


> **Core rule:** the world lives without the chairman, the club functions without constant intervention, but the chairman's leadership determines what the club can ultimately become.

**You are the game designer.** Judge every change by how it feels to play, not only by whether it is correct. When a system works but is not fun, say so and propose the better experience. Never build approval gameplay: staff decide within their mandate and the game shows what they did; the chairman leads proactively (charter §5). See the [Game feel charter](docs/NORTHMARCH_GAME_FEEL.md).

Read in this order; stop when you have what the task needs, but never skip tier 1.
1. **Always:** [Game feel charter](docs/NORTHMARCH_GAME_FEEL.md), [Design map](docs/NORTHMARCH_DESIGN_MAP.md) (owner's north star and build order), [Game Constitution](docs/NORTHMARCH_GAME_CONSTITUTION.md) (binding identity and constraints) and the rows of the [System Matrix](docs/NORTHMARCH_SYSTEM_MATRIX.md) your change touches (current evidence and priorities).
2. **Any gameplay, balance or system change:** [Validation Contract](docs/NORTHMARCH_VALIDATION.md) (lifecycle trace, scenarios, PR exit checklist).
3. **When touching those systems:** the relevant sections of [Gameplay Loop](docs/NORTHMARCH_GAMEPLAY_LOOP.md), [Silent Systems Audit](docs/NORTHMARCH_SILENT_SYSTEMS.md) and other existing design documents, plus the actual source (`playtest/chatgpt.html`) including later wrappers that reassign the function.

For changes to ambitions, strategic direction, annual objectives, AGM, governance or personal legacy, also read the owner-approved [Three-year strategic plan & annual objectives](docs/NORTHMARCH_THREE_YEAR_STRATEGIC_PLAN.md). This refines the PR 1–5 design; it is a future design reference, not an implemented feature or permission to begin work without owner instruction.

Pure tooling, test-harness or typo fixes need tier 1 only; say so in the PR.

## Non-negotiable
- Build a game, not an idle simulator: routine autonomy and organic baseline growth are allowed, sustained success depends materially on leadership, including good delegation. Characters have independent interests; real failure is possible.
- Retain the existing Northmarch engine, state, retro mobile-first design and playable route. No wholesale rewrite or new parallel systems without explicit owner approval.
- The external world acts independently of our staff. Investigate effective callers/wrappers, not merely declarations.
- Keep substantive decisions and proactive actions in departments, meetings, people and governance. Remove compulsory maintenance and redundant routes, not depth or strategic agency.
- Every changed system needs a trigger, actor, decision/authority, actual execution, consequences, visible feedback and relevant continuity. No artificial event or click quotas.
- Every PR that changes system behaviour updates affected matrix rows and records actual tests, seeds, outcomes and unresolved blockers. Do not claim success on function calls or unit tests alone.
- Every PR that changes what the player sees records the four play-test answers of the game feel charter §6 from an actual phone-size play session. Presentation/UX work does not need new audit documents; keep process proportional to the change.

Current assignment: make it feel like a football game, following the [Game feel charter](docs/NORTHMARCH_GAME_FEEL.md) and its reference prototype (`playtest/prototype/week.html`), on top of the [Playable Game Brief](docs/NORTHMARCH_PLAYABLE_GAME_BRIEF.md) — turn the engines into one understandable game loop (Ambition → Plan → Act → The club works → Outcome → New ambition). This is about loop, architecture and player engagement, not balance.

Current implementation priority: external market/bids, facility and academy founding cases, then finance/governance and strategic plans/initiatives using the existing proposal model. Follow the owner-approved scope of the task. No automatic borrowing, dilution or irreversible investment without valid consent.

See the constitution for conflict resolution; newer explicit owner instructions supersede these documents. Historical reports remain evidence, not competing design mandates.
