# Academy scenario library — design hypotheses
14 December 2026. Derived from the four research documents in this directory; not implementation approval. All examples fictional. No new empirical research or engine audit in this round.

## Shared contract
A scenario is a view of existing world state, not an event that manufactures state. Store subject IDs, evidence IDs, observer, observed date, interpretation and uncertainty, authority, available actions, costs/dependencies, review date and outcome references. Staff act autonomously within mandate; president may initiate a review or negotiate resources/strategy without selecting lineups, overriding clinical restrictions or bypassing player consent. Alert only on material observed change, deduplicate by subject and issue, allow resolution without player involvement, keep persistent history. No weekly quota, fixed outcome or hidden reward for clicking. Quiet weeks are valid. No invented data beyond available observations. All triggers below are hypotheses; thresholds require calibration.

## Library
| Scenario | Required evidence/state | Autonomous response and presidential seam | Persistent consequences |
|---|---|---|---|
| Late Bloomer | Repeated contextual skill evidence and qualified maturation assessment | Coach adjusts challenge; fund specialist or independent review | Actual exposure, revised assessments, retention; no guaranteed success |
| Wrong Position | Repeated role-relevant actions, weak current-role fit, alternative role available | Coach trials role; president may fund specialist capacity | Role familiarity, match actions, comparative reports; revert possible |
| Golden Generation | Several cohort members independently progress toward senior demands | Director coordinates capacity; president considers expansion or partnerships | Actual staff/slot allocation, retention, senior opportunities |
| Training Ground Star | Repeated training evidence diverges from competitive actions with sufficient exposure | Coach investigates context and adapts training | Observed match execution; may remain unresolved |
| Missing Generation | Multiple cohorts with few credible senior-ready assessments | Director reviews recruitment/coaching; president commissions programme review | Changed recruitment coverage and curriculum, future cohorts |
| Second Chance | Released persistent player progresses elsewhere and becomes observable | Scout reassesses fit; TD may pursue within mandate | External career, competing offers, possible return |
| Blocked Pathway | Senior-ready assessment, actual low minutes and depth/contract conflict | TD coordinates succession/loan; president reviews strategy | Contract decisions, actual minutes, player consent and career |
| Breakthrough | Actual senior opportunity and strong role-specific performance | Coach reassesses selection; TD reviews retention | Further minutes, contract interest, no guaranteed starts |
| Failed Loan | Actual minutes/challenge below agreed expectations over review period | Pathway lead negotiates remedy or eligible recall | Changed environment, minutes, costs and relationship |
| Succession Plan | Expiring senior contract and credible internal candidate | TD compares renew/recruit/promote; president sets budget and direction | Real contracts and squad depth; coach retains selection |
| Released Prospect | External registration ends and scout has access to candidate | Scout observes, TD assesses trial and consent | Actual trial, registration or rejection; no guaranteed bargain |
| Academy Raid | Credible competing offer to multiple registered players | Director discusses pathway and retention; president funds feasible improvements | Individual choices, lawful compensation, capacity changes |
| Untapped Region | Observable local fixtures and incomplete coverage, evidence of viable candidates | Scout lead reallocates; president funds coverage or partnership | Travel/time costs, actual reports and uncertain discoveries |
| Local Rival | External club offers better accessible programme and players consider it | Director assesses losses and service gaps; president considers investment | Player choices, participation, costs; no abstract rivalry bonus |
| Coaching Disagreement | Independent assessments differ materially on same evidence | Director coordinates second observation; president can commission review | Revised evidence or persistent disagreement, no forced consensus |
| Specialist | Repeated skill-specific improvement associated with coach exposure, uncertainty retained | Director reviews assignment; president considers contract expansion | Actual coaching capacity and comparative development, no causal certainty |
| Departing Coach | External employer offer, contract and staff preference | Director negotiates or plans succession; president authorises terms | Departure/retention, workload redistribution, actual costs |
| Overloaded Academy | Scheduled work exceeds available qualified staff hours | Director reprioritises; president can fund staff or reduce programme | Deferred sessions/reviews, capacity and expenditure |
| Pitch Bottleneck | Conflicting actual bookings and insufficient alternative slots | Director reschedules; president negotiates hire or capital project | Actual pitch access, training exposure and ledger |
| College Partnership | External partner with available programme and feasible terms | Director evaluates; president negotiates institutional commitment | Signed obligations, education access, capacity; no automatic subsidy |
| Academy Windfall | Qualifying transfer or contractual contingent payment becomes due | Finance records receivable/cash; president allocates after liabilities | Actual ledger and future commitments; no invented compensation |
| Affordability Crisis | Collection shortfall, rising costs or participant withdrawals | Director reviews access and costs; president considers fees/subsidy | Participation, cash and programme viability |
| New Football Identity | Sustained curriculum and observed role-specific development across cohorts | Director reviews evidence; president aligns long-term strategy | Actual skill profiles and senior fit; no flat identity bonus |
| Academy Expansion | Demand and feasible competition access, staffing, tenure and funding | Director prepares options; president commits only feasible resources | New groups/fixtures/contracts, eligibility and operating costs |

## Three vertical case studies
### Wrong Position
Fictional Lewis Hart, 17 CB. Repeated progressive distribution and scanning observed; aerial defending less strong; receiving under pressure unknown. Coach proposes DM trial only if training and fixture capacity exist. Week 1 observation, week 3 training, week 5 match, week 8 comparative review, week 12 plan revision are illustrative, not scheduled script. President can fund specialist or request programme review, not change position directly. Evidence must come from actual role-specific actions. If engine cannot represent these, defer spatial claims. Outcomes include improvement, no difference, worse fit or insufficient evidence.
### Blocked Pathway
Fictional Morris 18 CM, senior depth Cooper 32 £220/wk expiring, Walker 29 £180 expiring, Davis 25 £160 continuing, Morris £40 continuing. Current wage total £600; retain Cooper only £420, Walker only £380, neither £200, assuming unchanged wages and no replacements. These are exploratory projections, not unilateral renewals. TD evaluates contracts, coach needs, player willingness and loan options; president can set budget or commission succession review. Actual senior minutes determine whether pathway opens. No guarantee of selection. Link to recruitment, finance, contracts and staff disagreement.
### Golden Generation
Five fictional cohort members improve independently; illustrative capacity 18/24 coaching hours, 8/12 pitch hours, 3/5 individual sessions. Director reallocates existing work, proposes partnership or additional resources if actual constraints bind. President evaluates costs and alternatives. Outcomes include retention, loss, delayed development or progression. No special golden-generation multiplier.

## Cross-scenario chain
Wrong Position -> revised role assessment -> blocked pathway -> succession or loan -> actual senior opportunity -> external interest -> qualifying transfer/contingent payment -> expansion -> staff/pitch bottleneck. Every arrow conditional, not scripted. Multiple cases may share player/staff/asset IDs and must not duplicate state.

## First vertical slice recommendation (subject to engine audit)
Blocked Pathway + Succession Plan + Breakthrough: existing senior squad, contracts, selection and minutes likely reusable; inspect actual implementation before committing. Wrong Position requires role-specific match evidence; defer if unavailable. Golden Generation requires cohort and capacity records. Do not build 24 separate systems.

## Acceptance tests
Same seed and initial state, autonomous baseline versus feasible presidential intervention; verify actual changes to contracts/resources/exposure and later observations. No alert without evidence, no repeat without material change, no fabricated causal claim, no forced approval, no omniscient scout, no guaranteed success. Test insufficient budget, absent specialist, declined player consent, no available loan, coach disagreement, save/reload and long quiet periods. Human test voluntary dossier revisits, ability to explain consequence, interest in next fixture. No calibrated thresholds, runtime tests or production changes.
