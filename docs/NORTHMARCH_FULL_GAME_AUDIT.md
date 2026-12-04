# NORTHMARCH — Constitution audit: whole-game integration and leadership

4 December 2026 | Source: main at cf1debd (game blob 5dc793f08f5c0b02aa0bc489aa7259e10c5a8e38, PR #61 merge f2b2e489). PR #62 (93ac64e, documentation only) was still open when inspected. This audit does not merge it or modify game code.

Governing contract: [Game Constitution](NORTHMARCH_GAME_CONSTITUTION.md), [System Matrix](NORTHMARCH_SYSTEM_MATRIX.md), [Validation](NORTHMARCH_VALIDATION.md), [Gameplay loop](NORTHMARCH_GAMEPLAY_LOOP.md), [Silent systems](NORTHMARCH_SILENT_SYSTEMS.md).

## Executive verdict

**Not yet release-accepted against the constitution.** The game has a substantial functioning football world, a working operational institution, real character activity, and a usable proposal foundation. Its central deficit is inconsistent integration: multiple historical routes to the same effect, some unreachable triggers, missing shared guards, fragmented feedback, and no adequate proof that competent leadership changes the long-term trajectory. This is not a reason to rewrite the game or remove meaningful interaction. Fix and connect the existing mechanisms.

Three important corrections to earlier audits:
- No calls to aiBidsForMine does NOT mean nobody bids. Living World raid and interest processes emit real EV.bid inbox decisions independently of a DoF. Those decisions are frequently invalid at creation; the normal recruitment market still excludes the player club.
- Bank/investor opportunities and department plans DO arise autonomously. Lack of accepted loans, votes or growthProposal calls is not proof of silence. Their execution and integration must be evaluated separately.
- Academy development is not permanently absent. Both ten-year passive careers acquired academy facilities and pupils late in their careers. This does not establish a reliable, strategic founding pathway; an adequately capitalised grassroots club still had no such department proposal in a dedicated scenario.

## 1. Evidence and methods

Evidence labels: S = source trace; T1 = direct/constructed fixture; T2 = normal progression; T3 = observed effect; T4 = actual browser/player interaction; T5 = comparative long-term human gameplay. A source trace or a green regression cannot substitute for an unperformed level.

- Inspected current embedded JS (approx. 1.38 million characters including HTML/CSS), selected effective wrappers, source functions and relevant documents. This is a broad audit of the major gameplay systems, NOT an exhaustive line-by-line review of every historical wrapper.
- Reran seven repository test suites in JS isolate with mocked DOM/storage and fixed clock where required: proposals 44/44, work 52/52, gameplay-loop 12/12, circle 15/15, narrative-scenarios 29/29, town-council 7/7, traditions 16/16 = **175/175**. A first harness attempt lacked global console; corrected harness and reran those five suites. No game/test code changed. ux12/ux13/institution filenames were not found at guessed paths; do not claim full-suite validation. No independent rerun of narrative metrics or existing headless suite in this audit.
- Exploratory comparative careers: real startWizard / wizardAct quick start, fixed Date.now=0 and Math.random=(seed+0.1)/1e9, actual S.seed confirmed 321 or 4242. Two seeds × four policy profiles × 92 advance calls, 736 weeks, no reported thrown/console errors. No forced world event, no artificial cash in these eight runs. Same starting world per seed. Mocked UI, no browser. AGM resolved through finishAGM, not clicked through real UI. Passive profile lets actual inbox and CW expiry execute (unlike old passive-audit immediate default). Instrumented queueEvent return, CW proposals, meeting open/empty, actual transferPlayer club changes, circle expiry and opportunities by unique ID. Current hooks can capture calls through mutable global bindings but may miss captured references; observe state as well.
- Two 92-week passive replays with deeper bid/plan/cause instrumentation (184 advance calls, same seeds; NOT new independent careers).
- Two ten-season passive runs (920 weeks; same two seeds, overlap early careers; actual S.t checked; no reported errors).
- Constructed capitalised grassroots case (£100k cash, all other initial conditions unchanged) through 46 normal weeks; another identical capital fixture explicitly approves academy via existing CW executor then advances 46 weeks. Direct negative/settlement fixtures for reserve, replay, loan, shares and decision log. These are T1/T3 except capitalised no-action progression (T2 for that scenario). Cash fixture is not a natural game start and not a balance claim.
- No new persistent executable harness added; this report records reproducible inputs/policy logic but the exploratory scripts ran in the audit environment. No T4 browser/device/human playtest, old-save corpus, independently verified live hash, formal 5-seed-per-profile acceptance, 10–20 season comparative active strategies or professional-stage full scenario coverage. Prior PR #61 reported other suites pass except pre-existing ux12 failure; not independently certified here.

## 2. Leadership and career balance

Profiles are exploratory, not the final validation harness:
- Passive: ordinary time progression, actual expiry, suggested AGM budgets, survive objective, no proactive work or investment. Existing migration creates a default top-half/books plan in 1992; no new annual plan supplied. This corrects earlier wording implying no plan exists at all.
- Delegated proxy: use Free hand on actual heads, follow low-risk advice through cwDelegate; otherwise resolve CW to recommendation and choose relevant meeting responses; supply top-half/books at AGM. Legacy plan/bid/wonderkidBid/cashCrisis answered by existing default, remaining expire. No active staff hiring strategy. 
- Active proxy: consult on actual heads, Recruitment priority 2, top-half/partners/books at AGM, accept CW recommendations, select plausible meeting options and request existing targeted Recruitment work when capacity permits (3 starts per seed); attempt affordable academy/training founding at W1/13/25/37 with cash minus project cost >=1.5× reserve, no board/eligibility violation. None met the gate. Legacy selected responses as delegated. Does NOT represent a fully competent strategic player.
- Poor proxy: consult, choose first alternative to CW recommendation, higher wage budget (1.5× suggested) at AGM and promotion objective, defer/maintain in meetings, same selected legacy defaults. Not a certified UI-feasible or comprehensive poor leadership policy. Do not infer that it must lose every run.

All begin with £11,500 club cash, internal div index 7 (level 8), 1 head. Two-season outcomes:

| Seed | Policy | Cash £ | Squad end | Avg ability | Depts / heads | Outgoing sales | Incoming transfers* | Facility build | Hidden wish expires |
|---|---|---:|---:|---:|---|---:|---:|---:|---:|
|321|Passive|17278|17|13.5|8 / 3|0|1|0|6|
|321|Delegated|18247|19|13.1|8 / 3|1|3|0|5|
|321|Active|13706|13|13.2|8 / 3|1|0|0|7|
|321|Poor|12421|15|12.9|1 / 1|0|0|0|6|
|4242|Passive|12725|14|14.3|7 / 2|1|0|0|6|
|4242|Delegated|15385|16|13.3|8 / 2|0|1|0|7|
|4242|Active|14804|13|14.4|8 / 4|1|1|0|6|
|4242|Poor|28687|12|13.2|4 / 1|0|0|0|5|

*Instrumented transferPlayer actual club changes, not all ways of recruiting amateur players. End snapshot follows season turnover; not in-season squad average. All eight remained at level 8 and survived. No facility or academy, no debt or equity change; no active agenda at end. Poor strategy seed 4242 has more cash but fewer players/departments; cash alone is not success. Delegation appears beneficial for depth in these small samples; active proxy did not outperform passive on results. Cannot infer leadership balance from eight two-season runs. Need meaningful strategy policies, matched feasible choices, much larger samples and stage-dependent success metrics, not artificially penalising inactivity.

### Ten seasons, neglected/passive (actual expiry)

| Seed | Final cash | Promotions | Relegations | Final level | Academy | Training | Academy players | Chairman changes | Dynasty alive start/end |
|---|---:|---:|---:|---:|---:|---:|---:|---|---|
|321|£194115|2|2|8|2|0|18|1|14 / 13|
|4242|£58105|2|2|8|2|0|21|0|14 / 16|

Both complete 460 advance calls and remain playable. Seed 321 first academy observed at 2000 season snapshot; 4242 at 1998. The club can grow organically and bounce between levels, as intended, but it hoards capital and has no training facility after ten years. Academy level increases are actual state changes; exact source route was not instrumented in these runs. Existing councilGift narrative path can fund an academy with two accept options and an acceptance default, subject to academyGiftAffordable, but do not assert this was the actual cause without a trace. Need assess whether gift authority/default conforms to reserved investments and real ongoing liabilities. One observed succession (owner changes to 18-year-old heir), family size changes and European history (27 records each) show long-term activity, not a proof of all dynasty or foreign-world rules. At end, minimum domestic AI club cash was -£109234 / -£230427; audit how distressed AI clubs recover or fail rather than assuming all remain solvent.

## 3. External world: urgent integrity gaps

### Market: two active routes plus a dormant core path (P0)

S: advance -> transfer window -> dofWork -> early return if !staff('dof') -> aiBidsForMine. aiBidsForMine chooses buyer first then candidate, with affordability/willingness gate; final identity wrapper pass-through. Core AI recruitment (effective aiTransfers replacement) deliberately excludes from.mine and selects free/other AI players; it has persistent AI cash, reserve, affordability logic. Independent Living World LW_ACTS.raid and lwProcesses interest -> queueEvent('bid') exist, plus EV.wonderkidBid narrative route. The latter is distinct and not DoF-gated. Do not build another transfer engine.

T2: 89 bid events returned by queueEvent across the eight exploratory runs, zero aiBidsForMine calls. Detailed two passive replays: **20 actual retained inbox offers, all 20 accessible in officeItems, all 20 without a DoF**. 16/20 failed affordableAIBuyer at creation, 18/20 outside inWindow; 19 expired to rejection, 1 expired to acceptance and sold for £1000. Outside-window interest/offer can be legitimate if future execution is scheduled; EV.bid.fx currently checks affordability at acceptance but no inWindow scheduling/settlement guard. It also calls the absent DoF's advice in the message. Source raid's check uses typeof eco although eco is scoped inside an IIFE; when inaccessible the intended buyer cash filter is bypassed. Validate candidate ability, buyer needs, actual funds, willingness, valid registrations/window or explicit future agreement at offer creation and again at settlement. Explicit owner consent for irreversible/strategically material sales; personality-based recommendation must not automatically authorise such sale by silence. Identify manager/owner coverage honestly. Reuse EV.bid/transferPlayer and canonical proposal identity; interested clubs may scout now, make an eligible offer later. Protect no-offer negative scenario. Track offer->eligible->visible->negotiation/decision->actual transfer->both ledgers/squad/relationship effects; reject stale/duplicate/moot offers safely. T3: transfer wrappers update both club cash ledgers and messages; actual settlement in one passive case was observed, two-sided ledger reconciliation not independently certified.

### Wider world (P1/P2)

128 domestic clubs, 8 divisions confirmed in real quick start. Domestic AI club transfers 371 actual AI-to-AI club changes in exploratory runs; world managers and characters act. Foreign and Europe state exist, European history progressed. Full regional/foreign pyramid, qualification, scheduling, AI insolvency and transfer market calibration remain unverified. Do not expand the world before fixing market integrity. Test league/club membership, financially constrained clubs and independent long-term trajectories. Existing finance and strategy wrappers must remain authoritative.

## 4. Institution and club development

### P0 — one authoritative capital approval/execution path

S: canStartProject checks level, duplicate project, prerequisites and planning but not cash. cwFacAct2 checks reserve and threshold (except planning branch before cost check). ACT.buildDo calls startProject directly; execVote project branch also directly starts it. startProject pushes project without duplicate/eligibility/finance revalidation. projectCost wrapper for newly founded clubs sets training level 1 £12000 and academy level 1 £18000, while FAC arrays still contain zero at level 1; other routes reading base cost (OPP.land, academyGiftAffordable, upkeep) need reconciliation. Direct construction and cost/upkeep routes have different gates. UI may guard some entry points; reproduce actual confirmation handler rather than claiming player can always see an unsafe button.

T1/T3:
| Scenario | Actual result |
|---|---|
| Initial £11500, attempt academy via cwFacAct2 | Rejected (would breach operating reserve); no project |
| Cash equal to reserve £4307, ACT.buildDo academy | £18000 project created, despite insufficient funds |
| £100000, repeat ACT.buildDo academy twice | Two projects for same level, combined £36000 liability |
| £100000, approved cwFacAct2 academy | £18000 paid, facility 0->1 after ordinary weeks |
| Same approved project after 46 weeks | 12 academy pupils, 0 graduates, £83211 cash |
| Upkeep before/after level 1 completion | £258 / £258 in the tested snapshot; not proof that academy has no costs (staff/other expenses and future levels matter) |

This is a genuine T1 execution guard defect, not a browser exploit claim. Repair by centralising validation at final existing executor, including reserved commitments, prior consent, affordability and duplicate ID/level, revalidate at vote execution and planning approval. Preserve legitimate alternatives (staged work, grant, consent, deferral). Add tests through all existing routes, one canonical financial authority. Do not add a second project engine.

### P0 — academy/facility founding and advancement

S: cwPlan inspects existing facilities level>0 only, condition<70; cwUpgradeCase academy requires staff youth and >=6 academy players. That is an expansion test, not a founding test. cwAgendaV2 uses the same case and cash >=70% of full cost; decisions via meeting exist but missing level-0 business case. cwYouthFound scouts even without academy; those findings should inform case and alternative pathways. academyRecruitmentTick has separate DoF + youth + manager and all-free transfer-window gate; youthIntake seasonal route also promotes, so do not assert graduation universally needs a DoF. Need distinct eligible founding and improvement scenarios, evidence from scouting/training capacity, demand and financial forecasts, not mandatory projects.

T2: capitalised £100k grassroots club, no direct action, 46 weeks: £98031, no facility/academy proposals via cwRequest (fac/academy/invest checked), no projects, academy remains 0. Compare explicit approved construction same initial cash/seed (12 academy pupils after season). Genuine availability gap in the department/meeting proposal route, not merely unaffordability. In ordinary £11500 starts no tested passive week reached the conservative training investment threshold (cash minus £12000 >=1.5× reserve); lack of building there is legitimate. Need affordable smaller ground options only if already supported or explicitly approved, not forced progress. Existing council gift and land offers are alternative routes; integrate with same gates. Academy and facility effects should influence staffing, recruitment, player development, operating expense and retrospective investment review; verify actual effect and opportunity cost.

### Operational departments — retain active gameplay

| Department | Evidence | Gap / required validation |
|---|---|---|
| First Team | cwPlan programmes, minutes requests, pickXI form boost, cwCommitTick verifies 4 apps | Actual commitment delivery/why missed, selection across season boundary (sApps resets), managers' personality/ability, coaching ROI |
| Recruitment | cwFree fallback, shortlist and sign/amateur requests, actual transfers | Fit and affordability, transfer funnel and replacement plan, credible manager coverage when DoF absent; not all recruitment goes through transferPlayer |
| Youth | cwYouthFound, local networks, academy pipeline | Founding/expansion distinction, graduation authority, actual coaching/playing time |
| Finance | forecast, cash, surplus, allowance and project controls | Inconsistent approval routes; actual liquidity, committed costs, reserve and sustainable debt; stale surplus choices |
| Commercial | pipeline, terms and actual recurring deals; renewals exist | Trace deal lifecycle and renewal; outcomes vs promises, staff-specific risk/advice |
| Medical | injury reports, prevention and specialist proposals | Actual injury rate / impact control, no double spending, budget and skill effects |
| Operations | condition, inspection, repair, capital proposals | No proactive level-0 case; direct construction bypass; meaningful reviews/maintenance |
| Community | local partnerships, volunteers, events, identity, council | Real effect on youth/attendance/politics; preserve community strategy |
| Organisation | volunteer depts establish, heads can leave, shared CW capacity | Not the same as professional institutional growth; measure vacancy, authority and actual capabilities, shared capacity across old ORDERS/PLANS and CW |
| Meetings | 41 substantive and 10 empty review opens in eight runs | Preserve decisions and proactive call; cross-department proposals and real conflict; bulk delegation currently gap->none, invest->staff (no explicit recommendation/actual decision required), expiry remembers without execution |

Source cwpRecord contains choice/by/rec and time, not execution status or canonical request ID. In T1 specialist proposal approved at reserve, result "Finance: it would breach the operating reserve.", cash unchanged, request closed and decision log records "Approve", rec=true without failed outcome. Fix all resolvers to distinguish declined/expired/deferred/approved/failed/executed, record source and actual result. If a reversible decision cannot execute, offer real follow-up or honest closure; do not reward trust for failure. cwpLowRisk classifies at creation; revalidate risk/authority/capacity at execution time. Keep explicit owner approvals for material irreversible action.

## 5. Ownership, capital, strategy and dynasty

- **Finance instruments (P1, not absent).** 65 bank and 19 investor opportunities appeared across eight careers (unique opportunity IDs). No loans or ownership change because policies did not accept these offers. OPP.loan and OPP.investor produce offers independently of investorOffer. T1 normal existing takeOpp loan acceptance: £20000 received, 8% rate, £145 principal repayment/week (plus interest). T1 investor offer with valid 20%/£25000 context -> existing vote -> club cash £11500->£36500, owner 100->80%, offer removed. Distinguish opportunity generation, offer validity, consent, settlement and future servicing. S: loan offers weighted by cash, amount based on revenue, take path lacks explicit serviceability/committed exposure gate in OPP.loan; needsBoard plus >£500k rule is inconsistent with other reserved criteria. Finance should present funding alternatives tied to a real investment or crisis, not prompt borrowing just because cash is low. Revalidate affordability and consent at settlement; no dilution or major capital movement by default.
- **Governance (P1).** No votes in eight ordinary careers; sole ownership, no big projects makes this legitimate inactivity. Constructed investor vote works; execVote shares wrapper checks offer/funds and debits investor. Large project/loan vote execution needs unified final guards. Test multi-owner veto, coalition/favour, 75% threshold, stale offers, exactly-once and control loss. Do not force an artificial board vote every season. Existing council politics and town-council 7/7 support real local gameplay; need multi-season transfer into club development.
- **Plans & initiatives (P1).** Passive replays contain 9 actual staff plan messages (7+2), all shelved at expiry. These are real proposals, not silent. Default explicitly protects spend; do not auto-approve strategic expenditure to raise a counter. Need prioritised needs/benefits, staff plan at AGM, carry-forward validation, continuity. In passive replays plan is from 1992 at 1994 start; finishAGM only sets a new one if supplied. Pursue/initiative engine supports contextual commitments and milestones, but generic catalogues/Commission remain. Preserve meaningful proactive starts and staff/person-initiated opportunities, remove repetitive maintenance. Annual plan is one staff-proposed decision sequence; mid-season meetings are substantive, not relegated to passive reports.
- **Characters & dynasty (P1).** Living World raids, poach, relationship processes, staff advice, ambitions, dynasty careers, family stake opportunities, traditions, succession exist. Across exploratory runs, 48 actual hidden wish expirations counted at cirExpire. Source calls WISH.ignore even if unknown. Weekly conversation count/chips and cirAsk/cirChat positive repeatable memory rewards remain. This directly violates the constitution: remove compulsory discovery/weekly farming; keep contextual chairman- and character-initiated conversation, real wishes/favours/relationships, explicit deadlines and persistent identities. Test old hidden wishes and existing commitments migrated once. Family control changes, career autonomy, inheritance and personal vs club wealth need targeted and generational tests; one natural succession observed is not enough. Personality-driven proposals still largely rule-based in CWP_ENRICH; existing characterProfile/traits/skills/mandates should influence actual judgment, not merely dialogue. No new character engine.
- **Failure (P1).** financeHealth provides overdraft warning, administration, point deduction and eventual liquidation; AGM confidence vote may remove owner. Ten-year grassroots trajectories include promotion/relegation reversals but not sustained top-flight challenge or actual liquidation here. Test realistic poor strategy, cash distress, administration/recovery, consecutive relegation and ownership loss in eligible scenarios. No hidden click penalty or forced failure.

## 6. Gameplay, UX and consequence continuity

The core flow is Home -> existing action bar/football week -> autonomous world/club/people -> department evidence/meeting/decision -> execution -> recap. Preserve existing retro design, direct department and meeting access, targeted work, meaningful social influence and annual plan. Do not funnel every decision into Home or convert Club at Work to a ledger.

Measured decision density (182 non-AGM observations per profile, excluding AGM only; not corrected for crises; pending officeItems expanded into individual non-request meeting matters, CW requests deduplicated from meeting; excludes Circle/opportunity actions not in desk, so lower bound). New arrivals measured by first seen identity rather than number of outstanding notices.

| Profile | Weeks with 0–3 pending | Zero pending | Zero new | Longest zero pending streak |
|---|---:|---:|---:|---:|
|Passive|136/182 (74.7%)|3/182 (1.6%)|82/182 (45.1%)|1|
|Delegated proxy|175/182 (96.2%)|45/182 (24.7%)|74/182 (40.7%)|6|
|Active proxy|176/182 (96.7%)|34/182 (18.7%)|66/182 (36.3%)|4|
|Poor proxy|166/182 (91.2%)|31/182 (17.0%)|59/182 (32.4%)|3|

Passive pending backlog fails provisional 90% normal target in this measure; arrivals are generally low, so backlog/expiry and decision context matter more than generating new events. Delegated 6-week quiet streak triggers review, not failure. This does not measure voluntary actions, real clicks or enjoyment. Need measure cause-linked feedback in quiet weeks. Two passive replays had 184 newspaper snapshots and zero explicit cause fields in news/head/stories; source has no implemented agreed cause:{...} object contract. Existing reports may contain truthful results; do not equate missing metadata with zero news. Implement provenance on existing records when policy/decision applied, preserve privacy, distinguish fresh outcome/progress/constraint, diagnose uncovered weeks, never manufacture filler.

Other source concerns:
- officeItems connects live CW requests and meetings to Home, but ibListData(action) still filters only unfinished inbox records, not completed CW notice links; canonical state vs presentation must agree.
- Circle hidden wishes and opportunities lie outside desk decision count; make real approaches discoverable without mandatory extra check-ins.
- Department pulse and targeted asks are useful. Show actual progress, ownership, authority and outcome, not repeated stale labels. Preserve department-specific evidence.
- Browser flows including founding, match preview/play/full-time/Gazette, departmental tabs, meetings, AGM, long dynastic tree, mobile 360/390/430 widths, saved state and visual legibility have not been independently tested. Headless stubs do not prove those paths or UI timing work.

## 7. Architectural quality and save integrity

Effective main is a single HTML app with many reassigned functions from sequential game versions. Existing single state S and wrappers are authoritative; don't rebuild it. Repeated additions make it easy to misread the first definition, audit only a function name, or add duplicate entry routes. advance wrapper provides rollback on exception, finite financial and league membership checks, persisted AI cash; narrative/department code can catch errors internally, so log console errors and actual S.t changes. Regression suites include save roundtrips and missing-state migration; no real old-save corpus exercised. Ensure render does not create game outcomes or consume simulation random unnecessarily; check actual replay with browser and save/reload across decision boundaries. Separate financial/board/transfer execution from UI: shared canonical validation, identity, consent, transaction outcome and cause. Retire only redundant routes after working equivalence. Do not replace modules or visual style because of wrapper complexity.

## 8. Prioritised execution contract (not a feature wishlist)

| Block | Severity | Scope | Exit evidence (existing engines only) |
|---|---|---|---|
| 0 | P0 tooling | Commit reproducible audit/leadership harness: exact world seed, actual expiry, 4 meaningful policies, state deltas, eligible/invalid offers, all decision sources, error capture | Repeat identical seed/state, verify S.t and no hidden errors; update matrix, compare scenarios; tooling should not delay urgent integrity fixes |
| 1 | P0 | Canonical capital/finance execution guards, stale approvals, replay, actual decision results | Existing direct/meeting/board/opportunity routes cannot breach guard or duplicate project/charge; approved capital case completes and logs true outcome |
| 2 | P0 | Independent external market, unify existing narrative and market bids | No DoF required; actual eligible bid in natural valid fixture, invalid candidate suppressed, correct authority, acceptance/rejection/delegation and window, both ledgers and follow-up |
| 3 | P0 | Facility/academy founding and development via evidence-backed department/meeting proposal | £100k eligible founding scenario produces viable case; ordinary low-cash club defers; explicit approval triggers real build, staffing/intake/benefits, council gift & funding gates consistent |
| 4 | P1 | Finance/investor/governance + annual and mid-season plans | Real funding gap, valid investor, board decision, settlement/decline, serviceability; staff-proposed AGM, carry-forward, contextual commitments; no auto irreversible decisions |
| 5 | P1 | Character-driven proposals, Circle/Pursue/Commission consolidation and outcome provenance | No hidden-ignore or social upkeep; proactive actions remain; staff quality matters; causal outcome linked to decision, weekly recap honest and private where appropriate |
| 6 | P0 release | Integrated regression, eligible scenario matrix, actual mobile/browser, human play and long-horizon four-policy validation | Contract thresholds evaluated rather than forced; documented evidence for leadership-dependent success, risk, organic growth, saves, external autonomy and gameplay. No unverified release claim |

Blocks 1–3 can be developed as small sequential patches with tests in each. No new top-level screen, parallel simulation engine or unrelated feature. Block 0 is a lightweight test harness deliverable, not a prerequisite to acknowledging/fixing a confirmed defect. More detailed original gameplay-loop gates continue to apply. All P0 findings require concrete correction; P1/P2 gaps must be tested and resolved or explicitly scoped. The audit's new highest integrity priority (direct duplicate/unaffordable capital executor) is an evidence-based change to prior roadmap, not a change in game design.

## 9. Conclusion and limitations

The world does live without the chairman, but not all actions are valid or connected. The club can operate and develop modestly without constant intervention. The effect of good leadership on sustained success is **not yet demonstrated**, and the way to prove it is by improving existing gameplay and running valid, reproducible comparative careers, not adding more buttons or rewarding clicks. Real human play, actual browser/live verification, full suite, professional/financial crisis/multi-owner/succession fixtures and formal long-run comparative strategies remain open. This document is an evidence-based whole-game review, not a claim of exhaustive source verification or release readiness. No changes to game code, design or deployment.
