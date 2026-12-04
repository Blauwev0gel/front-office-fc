# NORTHMARCH — System matrix
Evidence snapshot: 4 December 2026 | PR #61 merge f2b2e489 | playtest/chatgpt.html blob 5dc793f0
Governing documents: [Constitution](NORTHMARCH_GAME_CONSTITUTION.md) · [Validation](NORTHMARCH_VALIDATION.md) · [Gameplay loop](NORTHMARCH_GAMEPLAY_LOOP.md) · [Silent systems audit](NORTHMARCH_SILENT_SYSTEMS.md).

## Reading the matrix

A living system is more than a function. For each row distinguish source implementation, autonomous activation, interaction, execution/consequences, visible feedback, cross-system continuity and validation. A = observed activation in the cited audit; S = silent in that specific scenario; P = partial or constrained by a prerequisite; U = unverified; M = intentionally player-initiated. None of these is a universal rating of correctness. A zero execution count does not prove a missing proposal, and a function call does not prove successful execution. Verify conditionally eligible scenarios, not forced activity.

## Baseline evidence

Independent review of PR #61 on main: proposal suite 44/44, three quick-start runs of 138 advance calls each (seeds 321, 4242, 999), mocked DOM, no runtime exceptions reported by harness. Same source baseline; no human/browser/live hash verification. Harness resolves legacy inbox decisions immediately to default (not actual expiration), AGM takes suggested budgets with no plan; CW requests expire naturally. Not a rigorous paired leadership comparison. Source note (blob 5dc793f): simulation randomness goes through the seeded `rnd()` PRNG on `S.rs`; `Math.random`/`Date.now` appear only when the new-game wizard picks a seed. Same seed + same decisions should therefore replay identically, but this has not yet been verified by an actual double run.

| Metric | 321 | 4242 | 999 |
|---|---:|---:|---:|
| Weeks advanced | 138 | 138 | 138 |
| End division index (0=highest) | 7 | 6 | 7 |
| Cash (£) | 40111 | 29948 | 13555 |
| Average squad size | 19.8 | 20.9 | 19.0 |
| Departments established (incl. manager) | 8 | 8 | 8 |
| cwApproach calls (not completed signings) | 6 | 7 | 9 |
| cwYouthFound calls | 10 | 9 | 13 |
| CW requests created | 37 | 34 | 34 |
| CW resolutions called | 36 | 31 | 32 |
| Meetings opened (incl. empty reviews) | 10 | 9 | 10 |
| aiTransfers calls | 24 | 24 | 24 |
| aiBidsForMine calls | 0 | 0 | 0 |
| startProject / recruitKid / takeLoan / boardVote / initiativeStart calls | 0 each | 0 each | 0 each |

All three ended with stadium 1, other facility levels 0, no academy players, no active projects or agenda. Prior PR reports broader five/ten seed runs; those are not independently reproduced here. Other suites reported by PR (work 52/52, gameplay-loop, circle, ux13, narrative, narrative-scenarios, town-council, traditions, headless); ux12 one pre-existing failure. Treat as reported, not independently rerun in this audit.

### Block 0a follow-up (same game blob, new benchmark)
See [full audit, block 0a](NORTHMARCH_FULL_GAME_INTEGRITY_AUDIT.md#block-0a--implementation-and-evidence-4-december-2026). Seed 321: four preliminary policies x 138 advances, each replayed exactly (1,104 advances including repeats); same initial state, no runtime errors or game over. Natural legacy expiration observed. Not a certified paired leadership comparison: policies and metrics incomplete, one seed, quick-start and mocked DOM only. Passive regular bid calls 0 but 19 legacy bid events; other profiles 19 regular bid calls each. Poor policy started one training project and ended in division 7; others division 8. All academy counts 0. Active policy started 14 contextual orders; outcome attribution not yet established. These are new observations, not a controlled comparison with historical baseline. No changes to gameplay code.

### Block 0b — measured multi-seed baseline (same game blob)
[Detailed results and method](NORTHMARCH_LEADERSHIP_BENCHMARK_0B.md): five seeds x four policies x 138 advances, four exact replays at seed 321, four 460-advance careers at seed 321. 5,152 advances in main sample; 920 additional diagnostic advances. All completed, no runtime errors or game over, equal initial state per seed and zero unexplained player-club cash delta. Still exploratory, not T5. Passive: zero regular bid calls across five three-season careers but 86 legacy bid events. All twenty three-season careers academy level 0; long delegated/active runs reach academy level 2 with zero startProject calls, two councilGift events each, alternate grant route strongly indicated. Four poor three-season runs started a training project; poor squad reached minimum 7 in long sample, needs P0 retention/match viability scenario. Long active reached division 3, passive/delegated/poor division 7; poor relegated and re-promoted. Five-seed average final cash passive £19,775 / delegated £34,143 / active £20,876 / poor £16,234. No causal claim from these samples. Production game unchanged.

### Block 1 — production source changed
[Market integrity evidence](NORTHMARCH_MARKET_INTEGRITY_BLOCK1.md), game commit 98c3db8, blob 4ffed6f1. 17/17 focused contract checks and 3,312 advances including replays on five seeds; actual 42 regular bids, 16 without DoF, seven sales, eleven passive expiries without sale; club cash and observed settlements reconciled. Historical evidence above remains pinned to old blob. No human/browser/live validation; no T5 claim.

## Football and world

| System | Existing source / trigger | Activation | Player interaction and effect | Feedback / integration gap | Next evidence / priority |
|---|---|---|---|---|---|
| Matches, leagues, cups | advance, playLeagueRound, playCupRound, seasonEnd | A: season progression | Appoint, set direction, develop squad; results and division change | Match/Gazette; long-run competitive balance not certified | P1 paired 10–20 seasons, promotions/relegations, AI sustainability |
| Player progression/contracts | develop, weeklyPlayers, pickXI | A/P: weekly engine and CW development | Staff, facilities, contracts, development commitments | Measure actual selection/ability/retention, not just training | P1 outcomes and differentiated leadership |
| AI club recruitment/economy | aiTransfers, affordableAIBuyer, worldWeekly | A: transfer tick 24/run | Indirect via market competition | AI transfers not all integrated with persistent finances; audit actual cash/squad deltas | P0 market integrity scenarios |
| Incoming bids on our players | advance -> aiBidsForMine -> marketBuyerNeeds/marketSaleAdvice -> EV.bid -> regularBidResolve -> transferPlayer | A: block 1, 42 regular offers, 16 without DoF, 7 sales in 20 three-season careers; 17/17 focused tests | Chairman consent without DoF, consult or protected player; safe delegated surplus only; expiry rejects | Actual transfer inbox, ledger and selection-review note; replacement delivery and real UI unverified. Historical legacy/narrative bids separate. | P0 regular trigger/settlement passed T1/T2 and partial T3; remaining mature/long-run, save and UI/legacy/AI market tests |
| Player agents, requests, loans | EV.transferRequest, loanWindow, player morale/contracts | P/U | Negotiation, retention, youth loans | Verify who initiates and whether player agency exists; no forced events | P1 market scenarios |
| Foreign leagues/Europe | Existing world/Europe architecture, actual current effective handlers to inventory | U | Sporting progression and world competition | No new audit evidence; avoid claiming completeness | P2 source trace + mature club tests |

## Institution and club development

| System | Existing source / trigger | Activation | Player interaction and effect | Feedback / integration gap | Next evidence / priority |
|---|---|---|---|---|---|
| Recruitment | cwPlan, cwAssess, cwApproach, search/followup | A: approaches 6/7/9 | Mandate, reports, targeted scout, proposals, sign | Count successful signings, fees/wages and selection effect; no fake success | P0 maintain PR #61 fallback; P1 evaluate fit and ROI |
| First Team | cwPlan develop, minutes proposal, pickXI, cwCommitTick | P: proposal tests pass; real delivery unmeasured | Manager objectives, youth game-time, staff performance | Form boost is not guaranteed minutes; commitment may fail, report reasons | P1 actual fulfilled/missed promises |
| Youth scouting | cwPlan local, cwYouthFound, cwAmateurJoin | A: actual local discoveries now recorded for founding evidence | Local links and academy/amateur decisions | Two distinct recent local prospects plus available manager/youth coverage can trigger affordable academy case | Block 2 natural proposals observed; retention and graduate pathway open |
| Academy establishment/development | cwUpgradeCase -> cwFacilityProposals -> cwResolve -> startProject -> projectsTick -> academyIntake | A: seven academy end states across 20 careers (one alternate route); 10/10 facility suite | Reserved explicit consent; no mandatory DoF or Head of Youth for founding | Actual opening intake and review; costs and reserves checked | T1/T2 partial T3; internal promotion, save/UI/long-run open |
| Facilities/maintenance | cwPlan, cwFacilityProposals, facilityInvestmentCheck, startProject, projectsTick, cwStartReview | A: 20 proposals, 18 starts, seven training and four shop end states | Existing Work/meeting and Grounds; capital, running costs, reserve, stale checks. Round 1 (playable brief): the chairman's own Grounds → Build now shows terms, upkeep, Finance's reserve verdict, who makes it pay off and measured need *before* committing, and offers no Build button when unaffordable or planning-gated (`facilityBrief`, `tests/build-brief.cjs` 4/4; browser-checked at 390px) | Exact construction charges; actual completion and review; level-one training effect | T1/T2 partial T3; T4 partial (one browser pass, no human playtest); mature planning/board, alternate routes, ROI open |
| Finance | financeRisk, forecast/wages/surplus, cwWeekly | P: proposals and forecast routes, density/actual effect unmeasured | Budget, trade-offs, forecasts, allocation | Reserve, affordability, stale proposals, actual cash effects | P0 correctness; P1 funding integration |
| Commercial | commercialWeekly, cwpTick terms, CWP_RESOLVE | A: end deals 3/4/3 | Terms, pipeline, renewal, targeted prospects | Renewal behavior and actual revenue attributable to choices not independently measured | P1 real renewals, negotiation outcomes |
| Medical | medrev, prevent, specialist | P: tests, department establishment | Investment, prevention, targeted review | Actual injury risk and cost comparison needed | P1 controlled benefit/affordability |
| Community | cwPlan schools/junior/volunteers, commday | P: requests observed | Partnerships, events, local ties | Verify ties drive youth, attendance and political consequences | P1 real follow-through |
| Organisation and staffing | setDeptLevel, hireEmp, cwShortTick, establish | A: 8 departments, 7 level increases/run | Appoint, delegate, expand or defer | Volunteer vs professional capability; passive growth must not equal leadership success | P0 staffing constraints; P1 differentiated trajectory |
| Work / meetings | cwOpenMeeting, cwAgendaV2, cwDecideItem, cwCommitTick | A: 9–10 opens/run; contents/outcomes unmeasured | Joint proposals, conflict, targeted orders, call meetings | Preserve substantive gameplay; bulk delegation/default actual outcome; no empty compulsory agenda | P1 trace genuine proposals, outcomes and proactive access |

## Ownership, strategy and people

| System | Existing source / trigger | Activation | Player interaction and effect | Feedback / integration gap | Next evidence / priority |
|---|---|---|---|---|---|
| Season plan / AGM → **Ambitions (loop spine)** | showAGM, showPlanner, finishAGM, setPlan, revisePlan; playable PR 1: ambSteps, ambitionsCard, showAmbition, ACT.ambPick/ambView/ambDo | A (browser, 1 career, playable PR 1): founding question → pathway chosen → establish, appoint, bank loan, build, local scouting, academy opens wk 14, head promotes graduates, chairman pushes one forward → 2/3 at season end, MISSED at AGM. tests/ambitions.cjs 19/19 (PR 3: tagging, collapse, cash threat, noise rule, founding step; PR 2: return to path, navigation not dragged back, more moves are existing actions, dead ends fixed, Intervene tags) | Every PLAN_GOALS item has a live path (department, head, facility, planning, money, department work, goal); actionable steps carry existing actions only; a default plan the game filled in is provisional and Home asks "What do you want this club to become?" | PR 2 built: every move starts from and returns to the path (changed steps marked), per-ambition *More moves* lists fitting opportunities, Intervene orders, initiatives and personal pursuits; PR 3 built: decisions, department requests, project proposals and the Planning table are tagged to the ambitions they help, threaten or decide (AMB_TPL/AMB_REQ), shown as chips on Home *Needs you* and in the ambition; routine untagged decisions collapse; the founding ends with step IV *Ambition*; PR 4 candidate: bounded source-linked ambition story, review by actor and last unfinished step captured before league reset, Continue preserves ambition ID and history, Change ends it, AGM choices/draft stored in S.my.agm. Existing objective/legacy still separate (PR 5). | PR 4: 26/26 ambition checks, 3-season headless seed 12345 and narrative seeds 12531/20441/7919 (138 weeks each), no runtime errors after season-transition fix. JS harness in V8 with mocked DOM/Node I/O; no browser/live or human validation. |
| Initiatives / growth projects / Intervene orders | initiativeStart, initiativeTick, startAgenda, growthProposal, ORDERS/placeOrder; playable PR 2: ambMoreMoves, ambFitTag | P (browser, playable PR 2): initiatives, legacy pursuits and orders offered under the ambition they serve; Strategic agenda and Intervene keep the full catalogue and tag fitting items "FOR: <ambition>"; Intervene departments with nobody in charge now offer Establish/Appoint instead of a dead end | Player-initiated and actor-proposed goals, milestones | Department projects (PLANS) still arrive only as head proposals (PR 3 tags them); mapping is a fixed table (AMB_ORDERS/AMB_AGENDA/AMB_SCOPE) | P1 contextual route, existing capacity, actual progress |
| Loans | OPP.loan, takeLoan, weeklyFinance | S execution; opportunity generation unmeasured | Explicit consent, cost/debt service | Not all clubs need debt; forecast funding gap and realistic credit eligibility | P1 qualified finance cases; no automatic loans |
| Investors/shares | OPP.investor, investorOffer, issueShares, openVote | S execution; OPP path exists, generation unmeasured | Negotiation, equity, control, consent | Not all investors enter via investorOffer; count actual external approaches and decisions | P1 credible investor case, no dilution without consent |
| Governance | boardVote, needsBoard, openVote, agmConfidence | S in grassroots test | Consent, coalitions, reserved matters, control | A sole owner with small projects may not need a vote; test divided ownership and large decisions | P1 real votes, reject/approve/control loss |
| Circle & character interests | cirWeekly, WISH, cirAsk/cirChat, personAct | P: departmentWish 0–1; other wishes unmeasured | Contextual conversations, wishes, favours, leverage | Weekly budget/reward farming and hidden ignore remain; preserve proactive agency | P1 remove compulsory upkeep, test actor agendas and consequences |
| Dynasty and succession | familyWeekly, dynastyMembers, succession, heir | U: source known, long-term behavior unmeasured here | Family, education, inheritance, succession | Verify family careers, births/deaths, control and long-term save integrity | P1 multi-generation scenarios |
| Local politics and traditions | politicsWeekly, town projects, traditions | U/P: existing routes, no independent current suite | Council, supporters, traditions and identity | Real world decisions feed club development; don't force every system every season | P2 scenario-specific |
| Personal business/wealth | addBusiness, OPP.business, wealth | M: deliberately player-initiated purchase; external offers possible | Private investment and consequences | Keep private and club money separate | P2 invariants |

## Experience and technical foundation

| System | Existing source | Status | Acceptance gap |
|---|---|---|---|
| Proposal model | cwRequest, cwPropose, cwResolve, cwDelegate, CWP_RESOLVE, cwpLowRisk | A/P: 44 checks pass | Advice reflects actual character/mandate, revalidate, distinguish choice from outcome; no artificial spam |
| Home / inbox / department routes | officeItems, officeDepartmentsHTML, cwPulse, cwReqHTML, ibReader | P: round 1 browser auto-play, 140 weeks through the real UI (founding wizard, inbox, weekly recap, two AGMs), 0 page errors; unstaffed areas on Home now say "Not established · the manager covers" instead of a phantom "Routine monitoring". Playable PR 1: Home opens with "What you're building" (each ambition, progress, next step with its moves, "Meanwhile" when the next step is blocked or under way, season-over state before the AGM); the old season panel keeps only identity/expectations/warnings. Playable PR 3: Chairman's desk is now *Needs you*: items tagged to an ambition first, with chip and one-line relevance ("At risk: Give the academy a pathway — cash is running short."); untagged items stay only if due and high priority, the rest collapse into "+ n other decisions"; recent info shown only when tagged; monthly academy report suppressed while it could only say nothing (no building, players or graduates) | Real mobile navigation, substantive meetings, canonical identity and no stale links |
| Weekly recap / Gazette | makeNewspaper, showPaper, S.wire | P | Causal metadata + visible feedback; missed coverage diagnosed; private detail stays private |
| Save/migration | migrate, autosave, existing serialization | U/P | Existing fixture tests reported; active legacy orders/wishes and multi-generation saves require explicit regression evidence |
| Difficulty and leadership | financial/sporting systems combined | P: five seeds/profile three seasons, exact replay seed 321, four ten-season runs; see 0b. Round 1 rerun on f0a7bd3 + round-1 UI changes (Node CLI, first time in a real checkout): 20 careers, 0 errors; exact replay verified for all four profiles at seed 321. **Open P0 balance finding:** the `poor` profile promotes in 5/5 seeds and has the highest mean cash; passive 0/5. Check first whether the profile actually plays badly before rebalancing | Complete policy/metric validation, focused fixtures, multi-seed long-run and human play; no T5 claim |

## Update protocol

Update only affected rows in each implementation PR; include source commit/blob, exact scenario/seed, actual observed trigger/decision/execution/result/feedback and test evidence. Add missing engines found in source rather than duplicate them. Treat unverified rows as open; do not promote a row to complete on code presence alone. Track status for proposal generation and execution separately. Retain historical evidence and explain changed assumptions. Priority order P0 external bids + facility/academy activation and integrity, P1 finance/governance/strategy/character agency and feedback, P2 conditional breadth/long-run audit; validation accompanies every block. This is a working inventory, not a claim that every wrapper or system has been exhaustively audited.

Block 2 evidence: [facility integrity](NORTHMARCH_FACILITY_INTEGRITY_BLOCK2.md), game blob 119f1ec6. 3312 advances incl replays, 10/10 facility and 17/17 market focused checks. Owner playtest requested; not final acceptance.


## Historical parallel audit (pre-block 1/2)
Earlier independent evidence retained; newer block-specific findings supersede baseline where relevant.

## Constitution audit update — 4 December 2026

Read the [full-game audit](NORTHMARCH_FULL_GAME_AUDIT.md) for current evidence, reproduction details and priorities. It supersedes interpretations of the original function-call-only baseline, not the historical numbers. Same game blob 5dc793f0. Seven suites independently rerun (175/175), eight two-season quick-start careers (736 advance calls, seeds 321/4242, four exploratory policy proxies), two detailed passive replays, two ten-season passive runs and capital/consent fixtures. No browser/live/human certification.

| Affected system | Updated evidence/status | Priority |
|---|---|---|
| Incoming bids | P: 89 bid events despite zero aiBidsForMine calls. Detailed replays: 20/20 actual inbox offers and Home reachable without DoF; 16/20 failed buyer eligibility on arrival, 18/20 outside window, one sale on expiry. Living World raid/interest paths exist; unify existing market routes. | P0 |
| Capital/finance integrity | T1 confirmed: CW blocks academy below reserve, direct ACT.buildDo starts £18k liability at £4307 cash; repeated handler creates two same-level projects (£36k). Shared final validation across meeting, direct, planning, board, grant and opportunity routes required. | P0 |
| Academy/facilities | P: capitalised £100k fixture, no CW founding proposal or project in 46 weeks; approved existing executor builds £18k academy and has 12 pupils after 46 weeks. Both ten-year passive runs reach academy level 2; training remains 0. Distinguish unaffordable inactivity from missing eligible case. | P0 |
| Finance/investors | P: 65 bank and 19 investor opportunity records in eight runs; no take by those policies. Existing loan and investor/vote fixtures settle; serviceability and explicit consent need validation. | P1 |
| Governance | P: investor vote fixture passes, owner 100->80%, club cash +£25k. No ordinary vote is not a defect in sole-owner small club; test multi-owner veto and capital executor revalidation. | P1 |
| Strategy | P: default season plan exists from migration; stale at year 1994 in two passive runs. 9 staff plan proposals in detailed replays all shelved, not absent. Integrated AGM and contextual initiatives pending. | P1 |
| Proposal outcomes | P: specialist decision logged as Approve despite reserve refusal and zero payment; decision log lacks outcome/ID. Distinguish accepted/failed/deferred/executed. | P0 |
| Circle | P: 48 actual hidden wish expiries in 736 weeks; weekly reward/count remains. Remove hidden-ignore/farming while preserving contextual interactions. | P1 |
| Dynasty/world | A/P: 128 domestic clubs, 8 divisions; 371 observed AI-to-AI transfers; two 10-year passive runs finish bottom level with 2 promotions/2 relegations each, one succession and Europe history activity. Long-run AI resilience unverified. | P1/P2 |
| Gameplay/leadership | P: pending office decisions 0–3 in 74.7% passive, 96.2% delegated proxy, 96.7% active proxy, 91.2% poor proxy (182 non-AGM observations/profile, excludes unindexed Circle/opportunities, no crisis exclusions). No reliable proof of leadership-dependent success. 184 newspaper snapshots lack explicit cause metadata. | P0 tooling / P1 gameplay |

The audit updates evidence, not implementation. Do not force loans, votes, transfers or building for coverage. An eligible meaningful opportunity and a valid decision/actual result are different from a function call. Use audit blocks 0–6 as the next execution sequence, subject to owner direction.
