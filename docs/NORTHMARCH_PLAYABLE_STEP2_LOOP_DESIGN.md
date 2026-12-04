# NORTHMARCH — Step 2: the game loop on the existing game

Brief: [Playable Game Brief](NORTHMARCH_PLAYABLE_GAME_BRIEF.md), step 2. Built on: [Step 1 playtest](NORTHMARCH_PLAYABLE_STEP1_PLAYTEST.md). Status: **approved by the owner (1 OK, 2 yes, 3 yes, 4 "Academy", 5 yes). PR 1–3 built; PR 4 candidate implemented, browser validation outstanding; see §11.**

## 1. The idea in one paragraph
The season plan already *is* the game's ambition system. Each plan item has a goal, an owner, a progress measure, AGM accountability, and quiet influence on the engines: `planHas('pathway')` already biases selection, academy places and recruitment. What it lacks is the thread from **"I want this"** to **"this is what stands in the way, and this is what I can do about it"**, and back from **"this happened"** to **"this is what it did for my goal"**. We add that thread. No new engine: one player-facing layer over existing state. Its centrepiece is a **path** for every ambition, derived live from the club's state. Every step of the path links to the route that already exists.

## 2. The spine: Ambitions
**What it is.** An *Ambition* is a season-plan item (`S.my.plan.items`, defined by `PLAN_GOALS`) with three additions, all computed rather than stored where possible:

| Addition | Built from existing code | What the player sees |
|---|---|---|
| **Path**: ordered steps between now and the goal, each *done / in progress / blocked / next* | Derived each render from state: `OD(k).lvl`, `staff(k)`, `c.fac[k]`, `facilityInvestmentCheck`, `cwUpgradeCase`, `acadPlayers()`, planning/board status, active `cw().streams`, commitments | "Academy building: not affordable (£18k; £6.8k short of a safe reserve)", with the existing ways to resolve it |
| **Moves**: the actions that advance the next step | Existing actions only: `deptLvl` (establish), `hire`, `build`/`facilityBrief`, `inject`/`askLoan`/investor `OPP`, `cwStart` (ask department), `PLANS` department projects, `ORDERS` (Intervene), agenda/initiatives, meeting items | Two or three buttons under the blocked step, each opening the screen that already does it |
| **Story**: what has happened for this ambition and why | Source reference recorded at execution (constitution §5, gameplay-loop §8.9) on the existing log/inbox entries: `{goal, cause}` | "Dragan Tattersall: five games since his debut. Possible because you built the academy in week 9 and backed youth in the pre-season meeting." |

**Example path: *Give the academy a pathway*** (every condition already exists in code):
1. Academy department exists: `OD('youth').lvl≥1`. Move: *Establish* (Organisation).
2. Someone leads it: `staff('youth')`. Move: *Appoint Head of Academy* (shows candidates' beliefs).
3. An academy building: `c.fac.academy≥1`. Move: *Build* (with the round-1 brief). If unaffordable, the funding moves appear: *Invest personal funds*, *Ask the bank*, investor/council opportunities when they exist.
4. Talent coming in: academy players and local scouting. Moves: *Watch local schools* (department), *Schools programme* / *Regional youth scouts* (`PLANS.youth`).
5. A route into the first team: the manager's stance or a minutes commitment. Moves: meeting item, game-time commitment.
6. The goal itself: `planProgress` → "1/3 graduates with 5+ games".

Each `PLAN_GOALS` entry gets a path like this (promotion: squad versus division level, recruitment department, wage room, training ground; ground: Operations, planning permission, funds, board vote; crowds/partners: Commercial; books: Finance; town: Community; cup: squad and fitness). The path is a **view on state**, so it stays correct when the world changes it, for example a council grant that builds the academy.

**Multi-season.** An ambition whose path is unfinished at the AGM is offered as *continue*, keeping its story. The `ground` item already carries over (`by`); the others get the same rule.

## 3. One goal system instead of four
| Today | Becomes |
|---|---|
| Season plan (headline + supporting) | **Ambitions**, the spine (one headline + up to two supporting, as now) |
| AGM "objective" (`man.manager.obj`, e.g. "Blood the youngsters") | Not shown as a separate goal. It is already derived from the headline by `setPlan`; the AGM review shows ambitions only |
| Chairman's life ambition (`AMBS`) | Stays personal and long-term, shown as *Your legacy* above the ambitions. Offers include a club-building legacy that matches the headline (today there is no youth legacy) |
| Strategic agenda / initiatives / Intervene orders | **Moves**: listed under the ambition they serve (mapping table, §5). The generic catalogue remains reachable as *Other moves* and is not removed |

## 4. Home: what you're building, what needs you, this week
Home stays one screen in the existing retro style; nothing new at top level. Order and emphasis change:

```
┌ WHAT YOU'RE BUILDING ───────────────────────────────┐
│ ★ Academy pathway     1/3 graduates      ▓▓░░░░      │
│   Next: Academy building — £6.8k short               │
│   [Build ›] [Ask the bank ›] [Invest ›]              │
│   Win the town over   supporters 68/75   ▓▓▓▓▓░      │
│   Your legacy: Win a league title ✓ → choose next    │
├ NEEDS YOU (3) ──────────────────────────────────────┤
│ ACADEMY  Dragan Tattersall is ready      today ›    │
│ ACADEMY  Pre-season table: who plays DF? 2 wk ›     │
│          Bid £3k for Dunn                  2 wk ›    │
│ + 5 other messages                                  │
├ THIS WEEK ──────────────────────────────────────────┤
│ Sat: v Portmarch City (1st) · Gazette ›             │
└ The club ›  People ›  Agenda ›                      ┘
```
- **What you're building**: each ambition with progress, the *next* path step and its moves. Tapping opens the ambition (full path + story).
- **Needs you**: open decisions, each carrying the chip of the ambition it helps or threatens and one line on why. Untagged routine items collapse into "+ n other messages".
- **This week**: match and Gazette, as today.
- Departments, People/Circle and Agenda remain one tap away; they are the *places* where moves happen.

## 5. Engines and their role in the loop
| Engine (existing) | Feeds ambitions | Player choices it offers | Returns to the loop | Role |
|---|---|---|---|---|
| Season plan (`PLAN_GOALS`, `planProgress`, `planKept`) | all | choose / continue / revise | progress, AGM verdict | **Spine** |
| Work: requests, meetings, commitments (`cwRequest`, Planning table, `cw().commits`) | all | approve, back a side, delegate | commitment kept/missed | **Main decision venue**; items tagged by goal |
| Departments (`OD`, `staff`, `cwStart`, NOW/NEXT) | per department | establish, appoint, ask, authority | work done/failed | **Path steps + moves** |
| Facilities (`facilityInvestmentCheck`, `startProject`, review) | pathway, promotion, ground, crowds | build, defer | level, 12-week review | **Path step** |
| Finance (`financeRisk`, loans, `inject`, investor `OPP`) | any blocked by money | borrow, invest, sell equity | cash, debt | **Funding moves** (shown only when a step is blocked by money) |
| Youth (`cwYouthFound`, academy intake, `pathway` event, promote) | pathway | sign, promote, keep | graduates, debuts | **Tagged events + story** |
| Market (bids, recruitment, `dofSign`) | promotion, books, pathway (blocking a graduate) | accept/reject/sign | squad, cash | **Tagged events** ("could block a graduate" already exists in one place) |
| Commercial, Community, Medical | crowds, partners, town; injuries for promotion | terms, events | income, mood | Tagged events + moves |
| Circle / people (`WISH`, opinions) | owner of each ambition; any goal a person cares about | talk, favours | loyalty, departures | **People around the ambition** (owner's mood, who disagrees) |
| Agenda / initiatives / `ORDERS` | mapped per goal | start a move | result | **Moves** |
| Governance (board votes, planning) | ground, big builds | vote, lobby | approval | **Path step** when required |
| Narrative events, Gazette, rival quotes, family | — unless tagged | respond | flavour, memory | **Background** unless they touch an ambition |
| Life ambition (`AMBS`) | long horizon | choose legacy | prestige | **Legacy** above ambitions |

The tag mapping is a small table: request kinds, inbox templates and opportunity kinds → goal keys. It extends the existing `OPP_FIT`. An item fitting no active ambition stays available but loses its Home slot.

## 6. Outcomes that point back
- **At execution, not later**, the acting code records `{goal, cause}` on the log or inbox entry when a move or tagged decision resolves (for example a build approved from an ambition, or a graduate promoted). Existing lines like "five appearances since the debut we reported in week 15" get a second clause naming the decision.
- **AGM review per ambition**: what you did, what the club did, what blocked. A missed goal names the unfinished path step ("No academy building until week 9"), not just the owner. The next season opens with *continue / change*.
- **Noise rule**: a recurring report that can only say "nothing" (for example the monthly "no academy players" with no building) is replaced by the path step that explains why.

## 7. One naming fix
The department *Academy* and the facility *Youth Academy* share a name, so after establishing the department the player hears "we have no academy". The facility becomes **Academy building** in UI text, and "we have no academy" becomes "we have no academy building yet". State keys stay the same.

## 8. Two seasons as the player will experience them
*Season 1.* Founding ends on Home with one question: *What do you want this club to become?* I pick **Academy pathway**. The path appears: department, head, building, talent, route into the first team. Two steps are tappable now. I establish the Academy and appoint Lars Hill ("fast-track graduates"); both steps tick. The building step says £18k, not affordable, with a projection of when the club could afford it. The pre-season table arrives under *Needs you* with an ACADEMY chip: back the 19-year-old defender? I do; it becomes a commitment under the ambition. Through the season the path step "talent coming in" fills as Lars's scouting finds two 14-year-olds, "who join once there is a building". A prodigy scholarship arrives tagged ACADEMY. Champions in May. The AGM says: *Academy pathway not reached: no building yet. Peter Clarke established himself as you asked. Continue?*

*Season 2.* Continue. Promotion raised income, and the building step now shows *Ask the bank* (Finance: £395/wk is serviceable). I borrow and build. Six weeks later the step ticks, the youngsters join, and "Dragan Tattersall is ready" appears with the ACADEMY chip. I sign him; the ambition reads 1/3, with the story line "debut possible because you built the academy in week 9". The bank repayment shows on the Finance moves. We go down in May. The AGM: *Academy pathway 1/3; relegation; debt £38k. Continue the academy, or switch to Stay up?* That is a real decision about what this club is.

## 9. Build order (each a PR, each followed by playing it)
1. **Path model + Home "What you're building"**: path functions for all `PLAN_GOALS`, Home block with next step and moves, ambition detail view. Includes the naming fix.
2. **Moves**: route the existing actions (establish, appoint, build, fund, ask department, `PLANS`, `ORDERS`, agenda) from path steps; *Other moves* for the rest.
3. **Tagging and Needs you**: goal-tag map for requests, inbox templates and opportunities; chips and one-line relevance; collapse untagged routine; noise rule.
4. **Story and AGM**: record `{goal, cause}` at execution, causal lines, per-ambition AGM review, continue/change, carry-over.
5. **One goal system**: hide the separate AGM objective, present the life ambition as legacy, add club-building legacies.

Existing tests stay green after every PR; new tests cover path derivation (state → steps), tagging, and that moves call the existing executors (no parallel execution).

## 10. Questions for the owner
1. **Home**: is reordering Home around *What you're building / Needs you / This week* acceptable, with departments, people and agenda one tap deeper?
2. **Founding**: may the end of the founding wizard ask "What do you want this club to become?" (choosing the first headline ambition), instead of leaving the season plan to a small "plan ›" link?
3. **Life ambition**: keep it as a separate personal *legacy* above the ambitions (proposed), or fold it into the ambitions entirely?
4. **Naming**: "Academy building" for the facility. Is that acceptable, or do you prefer another name?
5. **Scope of PR 1**: all plan goals get a path at once (proposed), or start with pathway, promotion, ground and town and add the rest in PR 2?

## 11. Build log
**PR 1 (path model, Home, naming): built.**
- `ambSteps(it)` derives the path for every `PLAN_GOALS` item from live state; `ambitionsCard()` puts *What you're building* at the top of Home; `showAmbition(id)` shows the full path. Moves are existing actions only (`deptLvl`, `hire`, `build`, `planning`, `inject`, `askLoan`, `cwStart`, `order:fasttrack`, `dept`, `sub`).
- Founding question: the plan the game fills in for a new club (or an old save) is marked provisional, and Home asks *What do you want this club to become?* until the chairman chooses. The planner opens in a *found* mode; confirming opens the chosen path.
- Naming (owner answer 4): the facility is called **Academy**; "we have no academy" now reads "we have no academy building yet", and the monthly youth letter says players can only come in once there is a building. The department is also still called Academy; the path keeps them apart as *Academy department* and *Academy*. If that is still confusing in play, the owner decides on a different label.
- Life ambition shown as *Your legacy* above the ambitions (light touch; PR 5 does the rest).
- Played in the browser (390×844), one career: see the matrix row *Season plan / AGM → Ambitions*.

**PR 2 (moves): built.**
- Every move, on Home or in the path, goes through `ACT.ambDo`, which calls the existing action. A move that finishes at once (establish, ask a department, apply for planning, commission an order) reopens the path; a move that opens its own screen (appoint, build, invest, borrow, an opportunity, an initiative) reopens the path when that screen closes. Changed steps are outlined and listed at the top ("✓ Head of Academy: Julie Burns"). Navigation moves (squad, department page) do not drag the chairman back.
- The path ends with *More moves for this ambition*: fitting opportunities (`OPP_FIT`), department orders (`ORDERS`, with the reason it helps), initiatives (`initiativeOptions`, matched by scope/department) and personal pursuits (`AGENDA`). A move nobody can carry out shows the fix (Establish / Appoint) instead of "Nobody to do it".
- The catalogues remain as *Other moves* (Strategic agenda, Intervene) and tag items that serve an open ambition: "FOR: WIN THE TOWN OVER". Intervene departments with nobody in charge offer Establish/Appoint.
- Not in PR 2: department projects (`PLANS`) still reach the chairman only as head proposals; PR 3 tags those with their ambition.

**PR 3 (tagging, Needs you, noise, founding): built.**
- A fixed map ties incoming items to goals: inbox decisions by template (`AMB_TPL`: e.g. `pathway`, `plan` by department, `bid` and `transferRequest` with a graduate also threatening the pathway, `cashCrisis` threatening Books and the headline), department requests by kind (`AMB_REQ`), and the Planning table by its agenda (a position gap with a young alternative also decides the pathway). Each tag is *helps*, *threatens* or *decides*, with one line of why.
- Home's desk is now **Needs you**: tagged items first with an ambition chip and the relevance line; an untagged item stays only if it is due and high priority; the rest collapse into "+ n other decisions · staff apply their advice". Recent information is shown only when it is tagged. Each ambition on Home says "n need you"; the ambition view lists them under *Needs you for this ambition* with *Decide*, which returns to the path.
- Department project proposals (`PLANS`, inbox template `plan`) now carry the chip of the ambition they serve (academy projects → pathway).
- Noise rule: the monthly academy report is not sent while it could only say "nothing" (no building, no academy players, no graduates); the path step says why.
- Founding: the wizard has a fourth step, **IV Ambition** ("What do you want this club to become?"); *Found your club* on step III leads there, and founding needs a choice. The club starts with that headline ambition (not provisional). Quick start still skips it; then Home asks.


**PR 4 (Story and AGM): implemented, validation incomplete.**
- Existing executors capture bounded `S.my.ambStory` rows with ambition ID, actor, week and source reference. Opening a screen is not execution. Project starts and completions, council gifts, youth promotions/debuts, department changes, appointments/departures, orders, work streams, requests and commitments have instrumentation. Existing notifications for projects, work, orders and graduate milestones reuse actual source references when available; no inferred claim that a project caused a player's performance.
- AGM review shows delivered/missed/continues, recorded chairman/club/world actions and the first unfinished path step. Snapshot is captured before league membership resets; blocker duration is explicitly first observed, not reconstructed. Continue retains IDs/story, Change ends the old goal and uses existing memory penalties. Draft, dividends and budgets persist in `S.my.agm`; migration restores UI pointers. Annual targets still use the existing verdict criteria. No change to economy or balance intended.
- Evidence: 26/26 ambition checks (7 new); council test mocks eligibility in a fixture only. Build-brief 4/4, circle 15/15, gameplay-loop, narrative-scenarios 29/29, proposals 44/44, town-council, traditions 16/16, ux13 and work 52/52 passed before the final season-transition fix. UX12 has only the documented pre-existing restructure failure. Final gameplay blob `5bbcbe722ec0891f1edf0d9f61a0cda00cd6abdb`: ambition 26/26 rerun; headless seed 12345 three seasons, narrative seeds 12531/20441/7919 138 weeks each, zero runtime errors. Executed actual suite scripts in V8 using mocked Node I/O and DOM, not Node CLI. Initial long-run regression revealed invalid league lookup after reset; fixed before final retests.
- Open: required two-season 390×844 real browser playthrough, actual browser save/reload and human/live checks not performed (local checkout unavailable: DNS resolution blocked). Full attribution coverage across every rare route and full suite rerun against final blob remain to verify. No claim of T4/T5 or ready-to-merge. PR 5 not started.


**PR 5 (one goal system): implementation candidate; browser acceptance open.**
- `S.my.plan.items` is the source of the headline; `man.manager.obj` is a derived compatibility value. Direct mandate selector removed from board and old staff UI; manager request, pathway situation and negotiated/institutional concessions route through existing `revisePlan`. Department/football reports show the recorded headline and progress; old independent target metric and AGM verdict removed. The annual judgement comes from `planKept`/`reckonPlan` and plan owners; `lastObj` retains sporting facts and derived headline result for existing consumers. Older AGM callers without a plan carry forward the existing plan, never set it via `obj`.
- Governance investigation: the original `boardLocked` implementation only locked commercial ticket prices. Existing binding promises, policy commitments, opinions and votes remain. Added support for a real explicit `plan.headLock` with expiry, guarded at revision, planner and AGM; tested with a constructed lock. No existing manager-lock producer was found and none invented. This is not proof of natural board intervention.
- Personal legacy remains above club goals. Home/Dynasty use existing chooser; no automatic selection by expiry. Eligible unfulfilled legacies are offered with preferred eligible fit to current headline, progress from existing state, contributing ambitions, fulfilment record, AGM and next choice. If all relevant eligible legacies have already been exhausted, remaining eligible choices can be unrelated; no artificial repeat achievement. Delivered plan items show Built on and a state-derived suggestion using headSuggestions/PLAN_GOALS.
- Candidate blob `fe188edddf62fa63aced51f71bd94ea6eef39810`: ran all 13 top-level tests/*.cjs scripts in V8 with mocked Node I/O and DOM (not actual Node CLI): ambitions 35/35, build-brief 4/4, circle 15/15, gameplay-loop pass, narrative-scenarios 29/29, proposals 44/44, town-council pass, traditions 16/16, ux13 pass, work 52/52, headless seed 12345 (1992–94) no errors, narrative seeds 12531/20441/7919 (138 weeks each) no thrown/runtime errors. UX12 only known failure: underperforming head surfaces restructure option. Added separate two-season fixture via founding wizard handlers with FixedDate seed 321: pathway, choose Homegrown heroes using existing chooser, establish academy department, 1992 and 1993 both missed, Continue preserves pi9800, legacy remains at 0/5, no errors. No claim of actual browser clicks or human feel.
- Open: 390×844 Chromium actual two-season playthrough, live browser/reload, full direct situation-resolution and natural board-governance coverage, and human ten-minute acceptance from the brief. Container DNS cannot resolve GitHub; no browser connector. No new balance or visual redesign intended. Step 2 implementation sequence complete, acceptance not complete.


**Three-year strategic plan (implementation candidate).** The approved [strategy design](NORTHMARCH_THREE_YEAR_STRATEGIC_PLAN.md) extends PR 1–5. The first commit was the [pre-code audit](NORTHMARCH_STRATEGY_ARCHITECTURE.md). Existing growthDirection is synchronized from strategy; six directions, relative targets, three-year term, optional independent legacy and annual plan in founding, existing AGM review/renew/adjust/replace, early proposal/vote. No second annual verdict. Target adjustment uses a moderated-target preset, not free individual editing. Pending vote and AGM choice persist in state. See architecture evidence and limitations; real mobile playtest outstanding. No balance claim.
