# NORTHMARCH — Full Game Integrity Audit
Date: 4 December 2026 | Review basis: PR #62, commit 93ac64e; game blob 5dc793f08f5c0b02aa0bc489aa7259e10c5a8e38 (PR #61 baseline).
Status: working audit and implementation tracker, not a release certificate.

## Authority and purpose
Read [Game Constitution](NORTHMARCH_GAME_CONSTITUTION.md), [System Matrix](NORTHMARCH_SYSTEM_MATRIX.md), [Validation Contract](NORTHMARCH_VALIDATION.md), [Gameplay Loop](NORTHMARCH_GAMEPLAY_LOOP.md) and [Silent Systems](NORTHMARCH_SILENT_SYSTEMS.md). The existing A–E replacement roadmap and owner-approved constraints remain binding; this audit does not supersede them.
**The world lives without the chairman, the club functions without constant intervention, but the chairman's leadership determines what the club can ultimately become.**
Northmarch is a grassroots-to-dynasty ownership game, not an idle simulator, task scheduler or football-coach game. Preserve the retro mobile-first UX, existing architecture and player agency. No new engines or top-level menus as a substitute for integrating existing functionality.

## Executive assessment
Broad technical foundations exist; integration and meaningful leadership are not yet established. Separate functionality, natural activation, persistent results, player interaction and long-term balance (T1–T5). Do not equate a function call, a proposal, a passing unit test or a positive cash balance with successful gameplay.
PR #62 is documentation only. Source inspection confirmed several problems; the other rows below are audit questions, not proven bugs. No fresh browser/human/live verification or full code audit was performed for the original review.

### Baseline evidence (historical, not rerun for original review)
Three mocked-DOM passive careers, 138 advances each; proposal suite 44/44 reported independently in the matrix. Legacy inbox defaults resolved immediately rather than naturally expiring; AGM used suggested budget without setting a plan. No paired strategy comparison or verified deterministic replay.
| Metric | 321 | 4242 | 999 |
|---|---:|---:|---:|
| End division (1 highest) | 8 | 7 | 8 |
| Cash GBP | 40111 | 29948 | 13555 |
| Average squad | 19.8 | 20.9 | 19 |
| Departments incl manager | 8 | 8 | 8 |
| Recruitment approaches | 6 | 7 | 9 |
| Youth discoveries | 10 | 9 | 13 |
| CW requests | 37 | 34 | 34 |
| CW resolutions called | 36 | 31 | 32 |
| Meetings opened | 10 | 9 | 10 |
| AI transfer ticks | 24 | 24 | 24 |
| Regular incoming bid calls | 0 | 0 | 0 |
| Projects / recruitKid / loans / votes / initiatives started | 0 | 0 | 0 |
All ended with stadium level 1, all other facilities level 0, no academy players, no active project or agenda. Totals: 414 advances, 105 requests, 72 AI transfer ticks, 32 talent discoveries, 29 meetings, 22 approaches. Not proof every club should invest or borrow; investigate eligible opportunities and legitimate inactivity.

## Audit by system
### Football and world
- **P0 incoming bids (confirmed):** advance -> inWindow -> dofWork -> early return if no DoF -> aiBidsForMine. Source lines 1220, 1477–1535; wrapper around 4843 is pass-through. Founding wizard starts without DoF. Separate EV.wonderkidBid narrative route exists; do not claim all bids impossible. Transfer market initiative must come from other clubs, not receiving staff. Use buyer needs, affordability and player fit; currently a random buyer is selected before compatibility checks, potentially missing viable pairs. Handle through existing sale authority or explicit chairman decision if no DoF; no fake appointment, no silent reserved sale. Revalidate and settle once; update cash, squad, morale, replacement planning and news. Test no eligible buyer, stale offer, accept/reject/delegate and with/without DoF.
- **P0 AI market integrity (open):** aiTransfers and transferPlayer active, persistent AI financial debits/credits not yet independently verified. Test affordability, buyer/seller ledgers, wages and squad integrity. Check legacy and CW recruitment share budget/capacity and do not double-execute.
- **P1 competition and player development:** leagues/cups/season transitions active. Measure ability, selection, contract retention, coaching/facility synergy, promotion and consecutive relegation. Difficulty must arise from economics, opposition and decisions, not hidden click/activity bonuses.
- **P1 agents and requests:** trace EV.transferRequest, loanWindow, morale, player agency, contract choices. Test credible initiatives without a DoF.
- **P2 foreign leagues, Europe and AI world:** inventory final handlers; rival strategies, staff careers, world finances, infrastructure, autonomous competition and European qualification/financial effects are unverified in this audit.

### Club and institution
- **P0 academy (confirmed):** cwUpgradeCase('academy') requires staff('youth') and >=6 academy players at level <2 (around 10170–10176); this creates circular founding eligibility on normal autonomous route. Manual building may exist. academyRecruitmentTick (7157–7173) additionally requires DoF, youth and manager, all free authority, within window; distinguish internal first-team opportunity from delegated professional contract approval. Separate founding from expansion, connect local youth discovery and missed opportunities to feasible founding proposal; preserve local amateur route. Prove recruitment, training, costs, progression, selection and graduates.
- **P0 facilities:** no startProject calls in passive baseline. Existing cwUpgradeCase, cwFacilityDone, startProject, projectsTick, cwStartReview must be reused. Level-0 feasibility differs from existing-site inspection. Need-driven cases: training capacity, academy demand, medical injuries, stadium attendance, shop demand, hospitality prospects. Test cost/reserve/permissions, alternatives, planning, delivery, operating costs and downstream benefits. Existing 12-week review is useful. No automatic investment merely for activity.
- **P0/P1 finance/capacity:** distinction cash, operating profit excluding financing, wage/transfer budget, reserve, loan servicing, personal wealth. Week-one budget-overrun regression remains required (current status unknown). Validate actual opening obligations, volunteer vs paid capacity, staffing costs, shared authority, stalled work and realistic resource trade-offs.
- **P1 departments:** cwWeekly assigns capacity, progresses work, expires requests, opens meetings and tracks commitments. Eight departments in passive runs does not establish effective performance. First Team training/selection; Recruitment scouting/shortlist; Youth local talent/development; Finance forecast; Commercial pipeline/renewal; Operations inspections/projects; Medical prevention/recovery; Community schools/supporters. Each needs actual outcomes, proactive contextual actions and viable delegation.
- **P1 recruitment:** 22 approaches not completed transfers. Trace squad need -> scout -> evidence/shortlist -> decision -> contract and ledger -> selection/ROI. Verify legacy and CW routes share finance and capacity, not alleged duplicate charges without evidence.
- **P1 commercial/medical/community:** measure actual renewals, revenue, injury risk/costs, local ties and talent/attendance/political outcomes, not counts alone.

### Ownership and strategy
- **P1 finance/governance:** zero loans/votes does not indicate failure in healthy sole-owner grassroots clubs. Test financing gap, credit eligibility, realistic investor interest, equity/control, reserved consent, votes rejected and recovery. Separate private and club wealth.
- **P1 AGM/season plan:** historical harness skips plan setters; integrated staff-proposed plan/carry-forward/amend not established. Preserve strategic reviews weeks 2/18/34 where substantive; midseason changes, affordable mandates, competing advice and accountability. AGM must remain light.
- **P1 initiatives/Pursue:** no starts in passive baseline; some are intentionally manual. Retire generic repetitive catalogue per gameplay roadmap only after equivalent contextual player- and actor-initiated strategic objectives work. Milestones, people, costs, cancellation, failure, feedback. Do not generate random goals to fill quotas.

### People, dynasty, narrative
- **P1 character agency:** cirWeekly (9656 onward) creates wishes, expires them, sometimes hints after delay. Hidden deadlines/ignore penalties and conversation allowance are risks acknowledged in existing roadmap. Preserve meaningful voluntary conversations and favours, no farming. Ambition, skill, history, competing interests and authority must affect advice, departures and conflict. No fabricated disputes.
- **P1 dynasty:** multi-generation careers, births, marriages, family tree, education, careers, personal wealth, succession and inherited commitments not independently validated. Test decades and meaningful differences in leadership; family life is not only club events.
- **P1/P2 narrative/world stakeholders:** promotion/degradation, sponsors, agents, supporters, press, council and family should react causally where relevant. Use existing record metadata at execution, not inferred causes at rendering; private facts stay private. Local politics/traditions and personal business are conditional; no forced annual events.

### Gameplay, UX and technical integrity
- Home discoverability; Inbox information; departments substantive evidence/targeted work; meetings coordination and trade-offs; Boardroom reserved governance; Circle personal relationships; Gazette outcomes. One decision identity, resolver and deadline; no duplicate notifications/actions or forced visits.
- Week rhythm: hub -> optional leadership -> advance/match -> Gazette -> next week. 0–3 incoming decisions is a tuning hypothesis, not generation cap. Measure longest quiet/empty streak, actual outcome visibility, mandatory actions, optional initiative, and player understanding. Quiet weeks can be good if things actually happen.
- Source is ~10,700 lines, 1.38M characters, multiple wrappers. advance wrappers include fallout, financial rollback, autosave and narrative; cwWeekly/dofWork have later wrappers. Trace final effective callers, not first declaration. Validate exactly-once, stale/invalid requests, shared budgets, migrations with real active legacy saves, privacy and rollback. No rewrite.
- T4 real mobile/desktop clicks, readability and interaction, T5 long-run and human play remain open; no live claim without deployed source verification.

## Execution tracker (audit priorities, not a replacement of A–E gates)
| Block | Scope and exit gate | Status |
|---|---|---|
| 0 P0 | Leadership benchmark: identical seed/policy replay; natural expiration; four fair policies via actual handlers; record inputs, outcomes, counts, failures; five seeds/profile x three seasons then 10–20 season samples; compare delegated/active/passive/poor without hidden bonuses. | OPEN |
| 1 P0 | Independent external market + settlement: naturally eligible and negative cases with/without DoF, no reserved silence, buyer/seller ledger, player effects and replacement. | OPEN |
| 2 P0 | Academy founding and facilities: level-0 proposals, affordability, approvals, delivery, ongoing costs and measured effect. | OPEN |
| 3 P0 | Financial/capacity integrity: founding budget, reserve, actual staffing, shared commitments, financing constraints and exactly-once. | OPEN |
| 4 P1 | Department work and impact: scouting, training, recruitment, medical, commercial, community, meaningful meetings and delegation. | OPEN |
| 5 P1 | AGM/strategy/initiatives: staff proposal, carry-forward, midseason review, context-driven objectives; preserve A–E migration order. | OPEN |
| 6 P1 | Circle and independent people: visible actionable wishes, competing advice, remove compulsory upkeep with preserved agency. | OPEN |
| 7 P1 | Narrative/Gazette causality: source-linked outcomes, privacy, canonical navigation and no duplicated decisions. Implement minimal causal metadata at required block A, not deferred to block 7. | OPEN |
| 8 P1/P2 | Governance/dynasty/world: conditional scenarios, multigeneration, competitive sustainability and failure. | OPEN |
| 9 | Human/mobile/desktop/release validation; paired careers, actual old saves, live source hash. | OPEN |

## Development protocol
For each change: read governing docs -> trace existing effective caller, actor, state, authority, capacity, constraints, executor, outcome, feedback and consumers -> reproduce baseline -> implement narrow fix -> verify T1–T5 as applicable -> update matrix and tracker -> verify release. Record source commit/blob, exact scenarios/seed, actual observed results, failing tests and remaining gates. No fake success, synthetic coverage, duplicate engines, auto-approval of reserved matters, artificial promotion quotas or hidden activity bonuses.

## Leadership benchmark specification
Profiles: neglected/passive (natural expiration, carry-forward only); well-led delegated (affordable staffing and standing mandates, reserved decisions only); active strategic (same resources, context-specific investments, orders and plan changes); poor leadership (plausible inconsistent priorities and imprudent choices without rule bypass). Good delegation may beat active play; no guaranteed ordering per seed. Use only player-visible evidence and actual public handlers. Replay same seed/policy before asserting determinism; compare distributions, not one run. Minimum 20 careers/60 seasons for first comparative release; long-run samples 10–20 seasons plus mature/crisis/succession fixtures and human play. Count state changes and reasons for failure/deferral, not only calls; report all runs including game over. No balance claims until actual comparison exists.

## Audit conclusion and limits
Accept PR #62 as contract, not proof of compliance. Prioritize benchmark tooling and proven activation blockers over new features. Original review was based on PR documentation and targeted source inspections (not exhaustive); repository could not be cloned in local environment. No new headless/browser/live/human tests were run for that review; historic evidence is explicitly labeled. The order above is an audit recommendation; binding A–E gates remain in force.
