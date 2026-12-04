# NORTHMARCH — Three-year strategic plan & annual objectives

Date: 4 December 2026  
Status: Owner-approved design direction; implementation candidate built, browser acceptance outstanding.  
Scope: Evolve the playable PR 1–5 ambition loop. This is a design reference, not authorization to rewrite the game or begin implementation without the owner's next instruction.

## 1. Why this change

The current Home question, "What do you want this club to become?", mixes club identity with a single season's results. Winning promotion is an annual outcome; building a club that consistently develops its own players is a longer-term institutional direction. A chairman should not have to redefine the club every summer.

The agreed direction is a three-season strategic plan, annual club objectives, and an independent personal legacy. These are different horizons of the same game, not three competing systems of club accountability.

> The strategic plan defines where the club is going. The season objectives define what it will do now. The personal legacy defines what the chairman wants to be remembered for.

## 2. Three horizons

| Horizon | Duration | Purpose | Review |
|---|---|---|---|
| Personal legacy | Career or generation | Personal achievement, inside or outside the club | Existing Dynasty and legacy progress; choose another when fulfilled |
| Strategic plan | Three consecutive seasons | Club's institutional direction and measurable outcomes | Annual progress review; full review and renewal after the third season |
| Season objectives | One season | Concrete steps and sporting/financial/institutional outcomes appropriate to the strategy and current circumstances | Every AGM |

The legacy may align with the club strategy but does not have to. For example, a chairman may pursue the mayoralty while building a financially sustainable club. Do not silently force a matching legacy.

## 3. Strategic choices

Illustrative directions (not a finalized catalogue or new state schema):

- **Homegrown club:** develop academy capacity, recruit and retain suitable people, create first-team pathways.
- **Footballing powerhouse:** build a competitive squad and pursue sporting success.
- **The people's club:** supporter relations, local partnerships, accessibility and community.
- **Self-sustaining club:** stable operations, financial discipline and recurring revenues.
- **A modern institution:** facilities, professional departments and effective infrastructure.
- **Talent factory:** identify, develop and sell players sustainably.

At foundation, choose the first three-season direction. Targets must be grounded in the actual starting state, resources, division and opportunities, not professional-club expectations imposed on a grassroots club. Strategic choices should influence existing departmental advice, initiatives, investment priorities, staffing needs and board expectations. They are not hidden growth bonuses or guarantees of success.

## 4. Three-season commitment and renewal

The normal strategic term covers exactly three sporting seasons. Example: the 1992/93, 1993/94 and 1994/95 seasons, with the renewal decision at the AGM after 1994/95.

The strategy remains in force between annual AGMs. At the three-year review, the chairman may renew the same direction, adjust its targets, or choose a different direction. Assess what was actually delivered, missed, or remains unfinished, using existing state and recorded decisions. Do not erase institutional history or unfinished work merely because the term ends.

The approved design preference is a meaningful lock, not an absolute prohibition. An exceptional early change must be possible in circumstances such as relegation, financial distress or a board crisis. Use real governance and relationships to handle it; changes may cost trust, create disagreement or require reconsidering investment plans. Never fabricate a board veto, automatically cancel a valid contract, or assign arbitrary punishment simply for inactivity.

Exact exceptional triggers, voting authority, consequences and whether an early revision resets the three-season term remain implementation design decisions to validate against the existing engines before coding.

## 5. Annual objectives and department ownership

Each AGM sets achievable annual objectives in the context of the current strategic plan and the club's actual state. Department heads can propose steps based on their capacity, finances, evidence and competing interests; the chairman accepts, revises or rejects them. Keep the player's ability to change course when warranted, with meaningful consequences for existing commitments.

Use a small, comprehensible set of measurable objectives. Some will be sporting; others may be institutional, commercial, financial or community-related. Not every objective needs to be a league position. Each should identify the responsible actor, the path to delivery, constraints, and evidence of success or failure.

Illustrative academy strategy:

| Season | Plausible focus, not a scripted sequence |
|---|---|
| 1992/93 | Establish the Academy department, appoint a head, assess affordable funding and facilities, set a realistic sporting objective |
| 1993/94 | Develop the academy building if affordable and approved; recruit or develop talent |
| 1994/95 | Turn development into credible first-team opportunities and assess the strategic outcomes |

These are examples, not compulsory milestones or automatic outcomes. A club might move faster, remain blocked by finances, lose key staff, be promoted or relegated, or pursue other viable steps. Annual plans adapt to what has really happened. A well-led delegated club can make progress without constant chairman intervention.

### Example: one coherent Home view

    STRATEGIC PLAN · 1992–1995
    Build a homegrown club
    Year 1 of 3
    Academy building: 0 / 2
    Academy department: 1 / 3
    First-team graduates: 0 / 3

    SEASON OBJECTIVES · 1992/93
    ✓ Establish the Academy department
    ○ Appoint a Head of Youth
    ○ Secure affordable academy funding
    ○ Finish in the top half

    PERSONAL LEGACY
    Homegrown heroes · 0 / 5 graduates in the starting XI

These target values illustrate hierarchy only. Calibrate real targets to the club and reuse the actual achievement criteria; do not introduce these numbers as universal rules. Keep Home concise and actionable, with detail accessible through existing screens rather than more long lists or compulsory pop-ups.

## 6. AGM rhythm

| Business | Every AGM | End of third season |
|---|---|---|
| Budgets and dividends | Yes | Yes |
| Department performance and annual objective verdicts | Yes | Yes |
| New annual objectives | Yes | Yes |
| Strategic progress and blockers | Yes | Yes |
| Full strategic outcome and causal review | — | Yes |
| Renew, adjust or replace strategic direction | — | Yes |
| Board and staff reactions grounded in delivery | Yes | Yes |

Use the existing AGM flow, not a second AGM. Outcomes should tell the player what decisions and delegated work contributed, where progress stalled and what is now possible. The third-year AGM should feel materially more consequential than a routine annual review.

## 7. Architecture and constraints for future LLM developers

Read [AGENTS](../AGENTS.md), [Game Constitution](NORTHMARCH_GAME_CONSTITUTION.md), [Playable Game Brief](NORTHMARCH_PLAYABLE_GAME_BRIEF.md), [Step 2 Loop Design](NORTHMARCH_PLAYABLE_STEP2_LOOP_DESIGN.md), [System Matrix](NORTHMARCH_SYSTEM_MATRIX.md) and [Validation Contract](NORTHMARCH_VALIDATION.md) first.

PR 1–5 is the foundation, not something to replace. The newer owner-approved direction refines the time horizon of its ambitions and plans; it does not repeal the one-goal-system principle of PR 5.

Before implementation, audit current main and the effective functions and callers in `playtest/chatgpt.html`. In particular, investigate `growthDirection`, `PLAN_GOALS`, `S.my.plan.items`, `setPlan` / `revisePlan` / `reckonPlan`, the AGM, governance/commitments, Work and department proposals, `ambStory`, and `AMBS` / existing legacy state.

- Consolidate existing strategic direction and annual plans; do not build a fourth independent goal engine.
- Keep the manager's derived mandate subordinate to the annual plan. No separate manager objective or competing annual verdict.
- Preserve existing action routes, authority, resource constraints, causal story, personal legacy, save compatibility and Continue/Change behavior.
- Derive progress from actual state and outcomes. Use existing execution points; never fabricate milestones, cause, approvals or guaranteed success.
- Retain autonomy, independent character interests and real failure. No forced click quotas, scripted promotions, automatic spending or arbitrary inactivity penalties.
- Preserve the existing retro mobile-first design; no new top-level menus merely to expose another planning horizon.
- Do not treat this document as a finalized technical schema or balance specification. Propose the smallest architectural extension after auditing overlaps, before implementation.

## 8. Acceptance criteria for future implementation

In addition to the repository validation contract:

1. Founding distinguishes a three-year direction from first-season objectives and optional personal legacy.
2. Annual AGM renews annual objectives without silently replacing the strategic plan.
3. A three-season career crosses the term boundary correctly; renewal or replacement is explicit and the history survives.
4. Early course changes use genuine authority, restrictions and consequences; ordinary annual adjustment is not confused with abandoning the strategy.
5. Department proposals and actions are connected to the strategy and annual plan without duplicate goals or automatic execution of reserved decisions.
6. Delivered and missed objectives use real evidence. No fabricated progress or separate "youth — met" verdict.
7. Old saves migrate without silently changing a player's chosen goals. Save/reload works during an annual AGM, a strategic review and an exceptional revision.
8. Real mobile browser playtesting at 390×844 covers founding, three annual AGMs and strategy renewal. Test financially constrained and successful careers, including delegation and changed circumstances; report seeds, actual decisions, errors and open limitations.
9. A new player can understand what the club is building, what the next meaningful step is, and what their choices achieved. Passing unit tests alone is not acceptance.

## 9. Status

Implementation candidate on northmarch-three-year-strategy. See [architecture and test evidence](NORTHMARCH_STRATEGY_ARCHITECTURE.md). No new menu, annual judgement or parallel executor. Human/mobile and live acceptance are still open; do not claim complete acceptance.
