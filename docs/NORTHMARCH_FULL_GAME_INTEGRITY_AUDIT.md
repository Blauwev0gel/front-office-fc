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
| 0 P0 | Leadership benchmark: identical seed/policy replay; natural expiration; four fair policies via actual handlers; record inputs, outcomes, counts, failures; five seeds/profile x three seasons then 10–20 season samples; compare delegated/active/passive/poor without hidden bonuses. | PARTIAL — 0a + 0b multi-seed baseline measured; focused acceptance gaps open |
| 1 P0 | Independent external market + settlement: naturally eligible and negative cases with/without DoF, no reserved silence, buyer/seller ledger, player effects and replacement. | PARTIAL — regular bid trigger/settlement passed; remaining T3/T4/T5 and general AI market open |
| 2 P0 | Academy founding and facilities: level-0 proposals, affordability, approvals, delivery, ongoing costs and measured effect. | PARTIAL — implemented, T1/T2 and partial T3; owner playtest pending |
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

## Block 0a — implementation and evidence, 4 December 2026
Tool: [tests/tools/leadership-benchmark.cjs](../tests/tools/leadership-benchmark.cjs), tested commit 1fe6601b289442a8889da7cdb84af14bb05de33e, game blob unchanged 5dc793f08f5c0b02aa0bc489aa7259e10c5a8e38. Original passive harness preserved for historical reproduction.
- Executes actual HTML game script in isolated JS runtime with mocked DOM, console and storage; fixed Date.now=seed and Math.random=0 for wizard; one Math.random call per run. Both full initial and final serialized states and report traces compared, not just checksums. Different profiles use same starting state, not necessarily same later random streams.
- No direct writes to simulation state from policies. Existing handler calls for AGM, mandates, authority, appointments, plans, CW proposals, meetings and targeted orders; passive legacy decisions expire in engine. Capture actual handler return/closure, snapshots, visible forecasts, call counts, logged errors, failure and gameOver; calls are not proof of success.
- Preliminary profiles: passive AGM only; delegated standing policy and prudent staffing, explicit decisions and some routine defaults; active also targeted department tasks using existing cwAsks/cwStart, contextual plan adaptation; poor bold financial stance, premium pricing, consult authority and plausible riskier choices. All have identical quick-start state. Poor does not deliberately bypass rules.
- First four-week smoke (before final policy refinement), all four completed; passive exact replay. First 46-week smoke (before final refinement), all four completed and replayed identically.
- Final scaffold: seed 321, 138 advances for each profile and exact replay of each, 8 careers / 1,104 advances / 24 season-equivalents including repeats. All complete, no failure/game over/logged errors, same initial serialized state and same final/trace on each replay. Executed through the connector-provided source in JS runtime; not a Node CLI, browser, live or human playtest. Local git network unavailable.

| Metric (unique careers, seed 321) | Passive | Delegated | Active | Poor |
|---|---:|---:|---:|---:|
| Advances | 138 | 138 | 138 | 138 |
| Final division (1 highest) | 8 | 8 | 8 | 7 |
| Final cash GBP | 5668 | 31510 | 116702 | 24121 |
| Min weekly cash GBP | 1618 | 5517 | 6327 | 1944 |
| Logged policy actions (not all distinct decisions) | 2 | 54 | 69 | 96 |
| Targeted orders created | 0 | 0 | 14 | 0 |
| Regular aiBidsForMine calls | 0 | 19 | 19 | 19 |
| Legacy inbox bid events observed | 19 | 14 | 13 | 13 |
| Legacy automatic expirations observed | 48 | 34 | 34 | 57 |
| startProject calls | 0 | 0 | 0 | 1 |
| End training level | 0 | 0 | 0 | 1 |
| End academy players | 0 | 0 | 0 | 0 |
| End squad size | 15 | 18 | 18 | 18 |

Interpretation: single-seed results are not causal evidence of difficulty or leadership quality. The poor policy alone promoted; active has higher cash but attribution not proven; no regular bids without DoF does not imply zero legacy bids. A training project is possible with active decision input (poor policy), so no universal facility deadlock. Academy remains silent here. Distinguish source-proven normal bid gate and academy founding circularity from conditional inactivity. Historical baseline used different seed procedure and immediate inbox defaults; do not compare numerically as a controlled before/after.

### Block 0b — remaining gates
- [x] Versioned audit and separate benchmark scaffold
- [x] Four preliminary policies and equal starting state
- [x] Natural legacy expiration and exact three-season replay for all profiles at one seed
- [ ] Validate actual Node CLI in checkout; add assertions for decision eligibility, reserved authority, financial ledger, mandatory interactions, failed/stale outcomes and downstream effects
- [ ] Complete fair policies: visible candidate selection/affordability including costs, contextual reserved legacy matters (currently only bid/cashCrisis explicitly handled), standing delegation for new heads, diverse strategy variants, meaningful investment/initiative and midseason adaptation; validate choices against visible player information. Current profiles are exploratory, not accepted proxies for leadership quality.
- [ ] Capture full activation funnel (eligible/proposed/visible/resolved/executed/failed/deferred/result/feedback/downstream), actual sporting rank at season close, transfers and signed/fulfilled commitments, financial operating results and debt, institution/dynasty and decision density. Current counters are partial; end rank is next-season table.
- [ ] Run >=5 seeds per profile for 3 seasons, report distributions, failures and uncertainty; mature/failure scenarios and 10–20 season runs; human/mobile play.
- [ ] Update System Matrix and Validation Contract as evidence matures. Do not claim T5 or gameplay release yet.

Next: finish 0b before making balance claims; then address P0 market/academy activation following existing A–E constraints.

## Block 0b — measured baseline and remaining acceptance
Full evidence saved separately in [NORTHMARCH_LEADERSHIP_BENCHMARK_0B.md](NORTHMARCH_LEADERSHIP_BENCHMARK_0B.md). Tested benchmark b97fcf5, unchanged game blob 5dc793f0.
- [x] Refined exploratory policies and instrumented actual season finish, cash ledger, transfer changes, CW outcomes and commitments.
- [x] Five seeds x four profiles x three seasons completed, plus seed 321 exact replay for all four, and ten-season samples for all four. Main sample 5,152 advances, no runtime failures, equal start per seed, club cash reconciled. Additional academy diagnostic 920 advances.
- [x] New evidence corrects overbroad assumptions: normal bid route silent without DoF but legacy bids do occur; academy can emerge through alternate council-grant path; four poor profiles started training projects in three seasons. Normal academy founding proposal circularity remains.
- [ ] Full T1–T5 acceptance remains open: Node checkout and browser/human unavailable, incomplete policy choices and activation/visibility metrics, valid reserved authority and stale/save fixtures, AI-side finance, mature club/failure/succession, 20-year multi-seed and meaningful causal result validation. No T5 or release claim.
- [ ] P0 squad viability regression: trace and test passive vs poor retention/release, minimum eligible XI, warning and fallback; observed poor squad minimum 7. A small squad can be a legitimate consequence but match/selection and recovery rules must be explicit and tested.
Next implementation scope: targeted P0 tests of independent regular bids and settlement, followed by the narrow trigger/authority fix; complete the relevant 0b gaps before any balance claim. Existing gameplay A–E gates remain binding. No production changes in 0b.

## Block 1 — regular market implementation (4 December 2026)
[Detailed implementation and evidence](NORTHMARCH_MARKET_INTEGRITY_BLOCK1.md). Game commit 98c3db8, blob 4ffed6f1. Regular market trigger now called independently of DoF, candidate pairs based on buyer needs and affordability, existing inbox resolver/settlement reused; no DoF/consult/protected sale requires explicit choice, safe delegated surplus only, rejection default. Focused contract 17/17; five seeds x four profiles x 138 advances plus exact replays for seed 321 (3,312 advances). 42 actual regular offers, 16 without DoF, 7 completed paid sales, 11 passive expiries without sale. No errors or unexplained club cash delta. Legacy bids unchanged. Real UI, mature/long-run, general AI transfer economics, save fixtures and actual replacement delivery open. No deployment. Next targeted development: normal academy founding and level-0 facilities; maintain council gifts; squad viability P0 remains.

## Block 2 — facility founding
[Evidence and remaining gates](NORTHMARCH_FACILITY_INTEGRITY_BLOCK2.md). Commit c0660a0: 10/10 focused checks; 17/17 market regression; 3312 advances including four replays. 20 actual proposals, 18 starts, seven academy end states (one alternate route); no runtime errors or unexplained cash delta. Owner requested live human playtest, not final T4/T5 certification.
