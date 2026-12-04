# NORTHMARCH — Game Constitution
Version 1.2 | Owner-approved direction, 4 December 2026 (1.1: §0 game feel; 1.2: no approval gameplay, by owner instruction)

> **Core rule.** The world lives without the chairman, the club functions without constant intervention, but the chairman's leadership determines what the club can ultimately become.
>
> Every section below elaborates this sentence. When a rule seems ambiguous, choose the reading that keeps all three halves true.

## 0. It must feel like a football game (owner instruction, binding)

Northmarch is a game first. A correct engine that plays like a boring clicker is a failure. Every contributor acts as game designer: judge changes by how they feel to play at phone size, propose the better experience when a specified system is not fun, and never treat documents, matrices or audits as the deliverable. Football is the heartbeat: the week is the game round (Monday desk → Saturday matchday → Sunday paper), the season has a visible shape, staff decide within their mandates and the game shows what they did, the chairman acts proactively through people, money, structure and relationships, and departments are findable rooms in the club. Approval-based gameplay, player-level selection choices and action-point allowances are forbidden (charter §5). The [Game feel charter](NORTHMARCH_GAME_FEEL.md) defines this and its play test; where an older rule in this constitution conflicts with it, the charter wins for presentation and player experience, while the engine rules (§2, §5, §6) stay binding for simulation integrity.

## 1. Identity and authority

Northmarch is a football club ownership, chairman and dynasty game. Start at the foundation of a grassroots club; build an institution through people, resources, decisions and relationships, across seasons and generations. The football world continues independently of the player.

Reference pillars: Football Manager (institutional management), Football Chairman Pro 2 (ownership and pacing), Crusader Kings III (characters, power, succession), Hometown FC (club and community), No. 10: Full Confidence (conflicting advice and consequences). John Company, The Guild 3, Software Inc. and Old World remain design references from the original brief. These are inspirations, not instructions to clone mechanics or redesign the game.

This constitution governs implementation, not a replacement for the original game design or existing architecture. Owner instructions take precedence. Read the [gameplay loop](NORTHMARCH_GAMEPLAY_LOOP.md), [system matrix](NORTHMARCH_SYSTEM_MATRIX.md), [validation contract](NORTHMARCH_VALIDATION.md) and relevant existing design documents. When an older roadmap contradicts this constitution, preserve its technical evidence and apply the current owner-approved direction; document the conflict. Do not silently reinterpret scope.

## 2. Three owner decisions (binding)

1. **Baseline autonomy, leadership-dependent success.** A passive chairman has a living club: staff perform routine work, the squad remains playable when resources permit, volunteers can establish modest capability, the world generates opportunities and threats. Some organic growth and even promotion are possible. But sustained sporting, financial and institutional success should materially depend on wise appointments, investments, priorities, mandates, negotiation, strategic decisions and adaptation. The passive route must not be a reliably optimal strategy. Never force success or failure with a hidden activity score or arbitrary penalties for not clicking. Good delegation is leadership: a well-planned, well-staffed club can succeed with few subsequent interventions. Distinguish a neglected club from a well-governed delegated club. Growth is not guaranteed; no forced promotion or investment quota.
2. **Independent character interests.** People have their own ambitions, competencies, loyalties, memories, resources and interests. They may disagree, obstruct, leave, seek power, pursue another club or act against the owner's interests. Ground these actions in actual state and history; no fabricated conflict just to fill an inbox. The player can deliberately influence people without farming weekly opinion bonuses.
3. **Real failure.** Stagnation, relegation (including consecutive relegations), financial distress, loss of control, failed projects, broken commitments and dynasty setbacks are legitimate outcomes. The player must have legible warning signs and meaningful options where appropriate, not guaranteed rescue. Keep fair rules, real costs, consequences and recovery paths. A chairman who delegates well must not be punished simply for fewer clicks.

## 3. The living world and the player's role

WORLD <-> CLUB <-> CHAIRMAN <-> DYNASTY. These are connected simulation layers, not separate games.
- External clubs, agents, investors, sponsors, council, supporters and press act from their own circumstances; their existence and initiative do not depend on the player's department staffing, opening a menu, or pressing a special interaction. An absent role changes who handles an approach, not whether the world exists.
- Departments own real routine work within actual staff capacity, mandates, authority and finances. Missing heads have credible coverage, limitations or a visible vacancy. A proposal is not execution, and an executed choice is not necessarily success.
- Chairman is a decision maker, not a football coach or task scheduler. Four gameplay verbs: Direct, Build, Influence, Decide. These are design lenses, not new menus or engines. Proactive investigation, targeted commissions, meetings and personal initiatives are protected.
- Family and other people live beyond club operations, with their own careers, relationships and consequences. Keep personal wealth separate from club funds.
- The world changes even when the player does nothing; the player changes its direction and trajectory through leadership, not through routine upkeep.

## 4. Gameplay locations and rhythm

Home is the week's game round (what this week is about, what needs the chairman, how the ambition is doing), not a dashboard; simple decisions may resolve there, substantive ones belong in their proper context and are one tap away from the card that raised them. Departments remain active specialist locations with evidence, choices and targeted work. Club meetings/Work remain active coordination and decision venues: real proposals, competing views, commitments, and the ability to call a meeting. Boardroom handles reserved governance matters. The Circle supports contextual player- and character-initiated conversations and favours, not a weekly social allowance. Pursue retains meaningful contextual goals without a repetitive generic catalogue. AGM and pre-season share a light staff-proposed plan/carry-forward/amend route; mid-season change remains possible. Weeks 2, 18 and 34 are substantive strategic reviews when there is real business. Matchday and the Sunday Gazette are the emotional heartbeat of the week: the match is experienced (build-up, live play, crowd, other scores) and the paper ties results to the player's choices. They must never become an administrative step.

Normal weeks target 0–3 incoming matters that are genuinely the owner's (reserved matters, the world approaching the owner personally) as a tuning hypothesis, not a cap; staff proposals within a mandate are executed and reported, never queued for approval. No compulsory maintenance tours. Meaningful visits, discussion and investigation are not friction. Use existing retro mobile-first visual language and readable hierarchy. The navigation target is the five-tab structure of the game feel charter (Week, Team, Club, Town, Family); other top-level menus need owner approval.

## 5. Lifecycle contract for every system

Before writing code, identify the existing authoritative state, tick/caller, actor, entry points, permissions, capacity, constraints, executor, feedback and downstream consumers. A system is not complete until the relevant parts of this lifecycle are evidenced:
1. Trigger — state-driven opportunity, need or external action; reachable without an unrelated prerequisite.
2. Actor — who initiates, why, and who handles it if a position is vacant.
3. Evaluation — evidence, competing interests, viable options, resource/eligibility checks.
4. Interaction — meaningful player decision or intervention where warranted; authority and cautious default where appropriate. No need to ask the chairman for routine work; never use silence to authorise irreversible reserved matters.
5. Execution — one authoritative executor, validate again at execution; actual cost/time/capacity, no replay or double booking.
6. Consequence — real persistent state change, failure, deferral or justified no-op; never log a failed execution as completed success.
7. Feedback — player sees relevant facts, result and accountability in existing venue; private information remains private.
8. Continuity — commitments, relationships, budgets, other departments, world activity and future options react when causally relevant.

Not every private action must originate autonomously (buying a personal business, declaring an owner goal, voluntary gifts); not every event needs player consent or a new narrative. Mark intentional exceptions and conditional prerequisites in the matrix. No forced cross-system event just to satisfy coverage. For causal attribution use the small optional source reference contract in gameplay-loop §8.9; record at execution, never infer retrospectively.

## 6. Non-negotiable engineering constraints

- Existing source first. Inspect all wrappers and final effective handlers, not merely the first function declaration. Preserve architecture and retro design; no clean-slate rewrite, duplicate state machine, parallel executor, artificial activity scores or new UI layer just to fix routing.
- Fix cause, not symptom. An absent DoF cannot suppress external bids; a zero-level academy cannot require existing academy graduates to justify founding; no unrelated role/level checks on world events. Audit scheduling, gating, eligibility, default, execution and presentation separately.
- Shared authoritative state/identity, capacity, finances and governance. Revalidate changed circumstances at resolution, keep failures honest, preserve existing saves with versioned idempotent migration and exactly-once effects.
- Preserve player agency before retiring a menu. Remove only redundant routes and repetitive maintenance; ensure a meaningful action still has a tested route. Do not indiscriminately remove systems or auto-approve strategic choices.
- No fake news, scripted promotion, fabricated causal attribution, random decisions solely to hit activity targets or forced investment/loans/votes in inappropriate scenarios.
- Every PR records scope, lifecycle trace, affected systems, tests and open limitations, and updates matrix evidence. Passing unit tests is necessary but not sufficient. Follow the validation contract; do not claim browser/live/human verification that was not performed.

## 7. Acceptance

The game succeeds when leadership changes the club's long-term trajectory, staff and external actors generate real situations, the player can understand and influence them, and results remain uncertain. Demonstrate different viable leadership strategies and meaningful risks, not a single dominant policy or inevitable growth. Show both ordinary weekly rhythm and substantive decisions in meetings/departments, with outcomes and follow-through. No release claim of a living world from source presence or function-call coverage alone.

Immediate work: fix external market independence, then activate grounded facility/academy proposals, finance/governance and plans/initiatives through existing actors and routes. Complete the outstanding gameplay-loop roadmap without sacrificing these principles. See matrix for evidence and priorities.
