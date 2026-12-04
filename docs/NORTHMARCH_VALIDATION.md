# NORTHMARCH — Validation and development contract
Version 1.0 | 4 December 2026
Binding design: [Game Constitution](NORTHMARCH_GAME_CONSTITUTION.md). Evidence inventory: [System Matrix](NORTHMARCH_SYSTEM_MATRIX.md). Detailed gameplay scope: [Gameplay Loop](NORTHMARCH_GAMEPLAY_LOOP.md).

## 1. Workflow before and during implementation

1. Read repository instructions, constitution, matrix and affected existing design docs. Identify current main/target branch, code blob and current playable route. Do not restart from older experimental engines.
2. Trace the effective call graph, including wrappers, scheduling, role/level gates, actor eligibility, state, authority/default, executor, costs, outcomes, views, saves and downstream consumers. Identify root cause and existing code to reuse. Distinguish a missing feature from dormant code, failed eligibility, legitimate inactivity and hidden output.
3. Set a small scope with measurable player-facing outcome; write the lifecycle and regression cases first. If removing a path, identify the tested replacement and preserve meaningful agency. Document affected matrix rows and baseline behavior.
4. Implement within existing architecture; reuse proposal, finance, department work, world, governance, agenda and narrative state; avoid parallel engines. Revalidate at execution time. Record actual cause/outcome, not a success-looking message for a failed action.
5. Run the tests below, update matrix evidence and report unresolved problems. Do not claim completion if relevant gates remain open.

## 2. Five separate evidence levels

| Level | Question | Minimum evidence |
|---|---|---|
| T1 Functional correctness | Does it work when invoked? | Actual engine tests for valid, rejected, unaffordable, stale and repeated inputs; state deltas and no double execution |
| T2 Natural activation | Does it arise through ordinary time progression? | Trace advance/season ticks in a plausible eligible scenario, without calling the feature directly; also test ineligible scenario |
| T3 Integration and consequences | Do connected systems actually react? | Before/after state, financial ledger, player/staff/club outcomes, commitments and source-linked feedback; not just a function count |
| T4 Player interaction | Can the chairman understand, initiate and decide in the proper context? | Real browser/mobile clicks for changed paths, visible proposals, targeted interventions, navigation, result, save/reload; no compulsory maintenance |
| T5 Career balance | Do leadership and character choices matter across time? | Paired seeded strategies, long-term outcomes, genuine risks and human playtest |

Do not conflate levels. A constructed fixture is T1 evidence, not T2. A headless career is not a human playtest. A screenshot or HTML substring is not a successful interaction. No reported live deployment without verifying the actual deployed version.

## 3. Leadership comparison (mandatory for gameplay/balance changes)

Use the same starting world/save and comparable random streams where possible. First audit all randomness (including Math.random, time-dependent setup and wrapper ordering); replay identical policy/seed to verify determinism before calling comparisons deterministic. Store seed, start fixture, source commit, strategy, actual decisions and relevant state snapshots. If random trajectories diverge legitimately, compare distributions and report uncertainty, not a causal claim from one matched run.

| Profile | Rules |
|---|---|
| Neglected/passive | No proactive investment, staffing strategy or manual goals; actual decisions expire naturally; AGM safe baseline/carry-forward only where the game requires a choice |
| Well-led delegated | Deliberate initial appointments, affordable plan, standing mandates, reserve and sensible authority; competent staff handle routine matters; respond to reserved strategic decisions and material deviations |
| Active strategic | Same resource constraints; context-driven targeted orders, recruitment/academy/commercial or infrastructure strategy, proactive meetings and mid-season adaptation |
| Poor leadership | Plausible inconsistent mandates, imprudent allocation or poor appointments, missed commitments; no deliberate rule bypass, unlimited spending or artificial self-sabotage |

**Prerequisite partially met (blocks 0a–0b):** the original passive harness remains; `tests/tools/leadership-benchmark.cjs` implements four exploratory policies with outcome telemetry. Five seeds per profile completed 138 advances, with exact replay at seed 321 for all four profiles; four 460-advance samples at seed 321 completed. See [Block 0b evidence](NORTHMARCH_LEADERSHIP_BENCHMARK_0B.md) and [Full Game Integrity Audit](NORTHMARCH_FULL_GAME_INTEGRITY_AUDIT.md). Numerical three-season coverage is met, but full policy/metric validation, additional long-run seeds, focused fixtures, actual Node CLI/browser and human testing remain open. No T5 or balance claim is permitted.

A successful delegated strategy is valid and must not be punished for low interaction count. Passive baseline may have organic growth, sometimes promotion, but sustained success should not be reliably obtained without quality leadership. Poor decisions must create real failure risk; no forced relegation, fixed promotion quota or hidden activity bonus. Compare strategies across seeds and stages; seek meaningful differences in club outcomes, not a guarantee that every active run beats every passive run. Include academy-first, commercial-first and prudent sporting/infrastructure variants as relevant. Do not make the benchmark AI omniscient or exploit hidden state; decision rules use player-accessible facts and actual handlers.

## 4. Scenario matrix and duration

For each affected system include both a naturally eligible and a negative/control case. Accelerated fixture setup is acceptable if it represents a valid reachable state and only sets preconditions; exercise normal ticks rather than manually launching the feature under test.

| Scenario | Assertions |
|---|---|
| Newly founded grassroots (first 4 weeks, then full season) | Playable squad, affordable staffing, correct fallback, useful decisions, no phantom departments or debt |
| Volunteer/part-time club, 3 seasons | Baseline operation and organic opportunities, no structural stagnation from disconnected triggers, leadership-dependent growth |
| Mature professional / multi-shareholder club | Independent departmental advice, real governance, competing priorities, budget and reserved authority |
| External transfer market | Eligible bids without DoF and with DoF; clubs' needs, affordability, player willingness and window; no feasible match -> no fake bid; accept/reject/delegate, stale offer, transfer settlement, seller/buyer ledgers, player morale, squad and replacement planning |
| Facility / first academy | Real founding case without existing level or academy players, cost/reserve/permission, alternative or decline, approved project delivery, maintenance/operating costs and downstream effect; insufficient funds -> legitimate deferral |
| Finance / investors / governance | Real financing gap and serviceable debt, genuine external interest, equity/control and approvals; healthy club need not borrow, sole owner need not fabricate a vote; rejected vote prevents execution |
| Strategic plan / initiative | Staff-proposed AGM, player-initiated and character-initiated goals, milestone/expiry, cancellation and revised circumstances |
| Crisis, promotion, relegation | Actual change in revenue, squad costs, priorities and advice; recovery possible; repeated relegation and administration/loss of control possible |
| Character and dynasty | Independent ambitions, conflicting recommendations, voluntary conversation, relationship memory, succession and inherited commitments |
| Save transition | Actual old saves with open orders/wishes/offers/projects, migration twice, before/after decision, season change, no replay or double charge |

For focused PRs run relevant fixtures and at least one ordinary career smoke. For gameplay loop releases run minimum five seeds per applicable profile for 3 seasons, then long-run 10–20 season samples (including mature and failure scenarios); these are initial coverage floors, adjust upwards if variance is high. Report interrupted runs and denominator, including game over as a valid outcome rather than dropping it. Never present test targets as completed tests.

## 5. Metrics: count events and results, not just functions

Capture locally in the test harness (no production telemetry unless approved):
- **Activation funnel** per system: eligible opportunity/need -> proposed or autonomously initiated -> player-visible (if relevant) -> approved/delegated/default/rejected -> executed/failed/deferred -> persistent outcome -> feedback -> relevant downstream effect. Count separately, including reason for failed gates and legitimate inactivity.
- **Sporting:** league rank, promotion/relegation streaks, squad size/quality/age, retention, wages, real youth minutes/graduation, transfer ins/outs.
- **Financial:** cash, operating profit excluding funding, wages/revenue, reserve breaches, debt and service, equity/control, project cost and benefit, insolvency/recovery.
- **Institutional:** capacity, department staffing/quality, autonomous completion, real project/academy progress, meetings with substantive matters, commitments delivered/missed.
- **Narrative/dynasty:** stakeholder conflict and agency, memories tied to real events, succession and personal/club wealth separation.
- **Gameplay:** incoming unique decisions per week (new and carryover separately, count individual meeting matters), voluntary proactive actions, deadlines, routine mandatory actions, time/clicks to find proper context, distinct decisions vs repetitive types, policy-linked outcome coverage, empty/quiet streaks, AGM effort.
- **Integrity:** errors, replay/duplicate execution, invalid/stale decisions, save round-trip/old-save migration, actual resource conservation and authority.

Existing targets from gameplay-loop: normal 0–3 incoming decisions in >=90% normal weeks as a hypothesis, review >50% zero-decision weeks or >4 consecutive quiet weeks; do not cap meaningful voluntary activity or hide urgent cases. Weekly source-backed feedback is a 100% design target, not a demand to invent events; diagnose every uncovered week, fix material systemic gaps. Standard AGM 2–3 minutes / about five inputs as provisional usability target. Zero compulsory maintenance, not zero departmental or meeting gameplay. Measure and calibrate.

## 6. Repair the current passive-audit methodology

The PR #61 script tests useful baseline liveness but is not a complete game validation. It resolves legacy inbox items immediately to defaults, bypasses actual AGM planning, counts functions (not success) and samples only one starting club stage. It can miss direct opportunity generation (OPP.investor, OPP.loan), alternate executors (cwAcadJoin vs recruitKid), or captured wrapper references. Do not use a zero function count as a universal proof of silence. Instrument authoritative state transitions, actual opportunity records, expiry paths and outcomes. Include all active sources, log failure reasons, and audit the effective call graph. Natural inactivity is not a failure if prerequisites are absent; eligible world activity suppressed by unrelated prerequisites is.

Immediate gates:
1. Incoming bids independent of our staffing; test natural offers from actual eligible buyers, no forced bids.
2. Facility/academy founding cases are state-driven, proposals arrive before construction, reserved strategic decisions require consent; test execution and actual benefits.
3. Finance and governance activate when warranted, no automatic borrowing/dilution; trace actual offers, votes and settlement.
4. Plans/initiatives connect to actors and annual/mid-season meetings, with player initiative protected. Verify visible consequences and actual career trajectory.

## 7. PR exit checklist

- [ ] Constitution and relevant source/roadmap read; baseline commit/blob and affected matrix rows recorded.
- [ ] Lifecycle trace includes trigger, actor, decision/authority, execution, state change, feedback and continuity; existing code reused.
- [ ] Functional, natural activation and actual outcome tests pass for relevant scenarios; failures and legitimate inactivity diagnosed; no duplicate effects.
- [ ] Relevant regression suites compared to baseline. Obsolete tests can change with approved design, but never weaken financial, authority, agency or save invariants. Known failures reported with evidence.
- [ ] Browser/mobile and career/human gates actually exercised when required; otherwise mark them outstanding and do not claim full release acceptance.
- [ ] Update matrix, document trade-offs, open blockers and verified deployment status. No new simulation engines or redesign without owner approval.

## 8. Evidence template (copy into PR or development log)

- Baseline / candidate SHA:
- Player problem and scope:
- Existing authoritative state and effective callers:
- Lifecycle trace and conditional prerequisites:
- Preserved player actions / retired redundant paths:
- Tests, exact seeds/fixtures and observed outcomes:
- Leadership comparison, metrics and uncertainty (if applicable):
- Save/authority/finance invariants:
- Matrix rows updated:
- Browser/human/live verification performed:
- Failures, deviations and open gates:

No CI/workflow changes are required by this document. Tests should be runnable locally/headlessly on the existing game; automated enforcement may be proposed separately, not assumed.
