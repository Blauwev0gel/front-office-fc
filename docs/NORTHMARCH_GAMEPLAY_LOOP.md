# NORTHMARCH — Core Gameplay Loop & Institutional Orchestration

> **Current governing contract:** read [Game Constitution](NORTHMARCH_GAME_CONSTITUTION.md), [System Matrix](NORTHMARCH_SYSTEM_MATRIX.md) and [Validation Contract](NORTHMARCH_VALIDATION.md) before implementation. This document preserves historical design/measurement evidence; the latest owner-approved constitution governs conflicts.
**Design review and implementation report | 3 December 2026**

**Status:** Round I implemented on main; owner review rejects presentation-only consolidation as the endpoint. Section 8 supersedes the original roadmap; owner reviews add weekly consequence visibility, staff-led AGM proposals, direct authority access, causal provenance, migration/testing, density acceptance and block exit gates. The latest clarification explicitly protects active meetings, departmental gameplay and proactive interventions; see §8.4a. Subtraction-first implementation is pending. Baseline: 9e3e6bd. Code: 173a29d, 71f0b29. Regression suite: 02a2a71.

## 1. Executive finding

Northmarch has enough simulation systems to support a compelling chairman game. Its current weakness is that the player must orchestrate the interfaces themselves. Work, staff, personal actions, Pursue, commission orders, inbox, governance and meetings each create their own invitation to act. The result is an interface-led rather than situation-led game.

The most consequential verified defect: Club at Work creates live requests in S.my.work.req, then sends a completed informational inbox message. The Home desk and pendingDecisions() only read unfinished inbox messages. Therefore some of the real decisions are invisible in the primary action flow. The same request can also be represented on the meeting agenda. This is not a missing simulation mechanic: it is fragmented ownership and presentation.

The design target is **lead the club, see it work, face the consequences**. The player should be able to advance a quiet week without inspecting seven departments, while an active player must still be able to intervene when desired.

## 2. Research: verified mechanisms versus design interpretation

These are desk-research findings from developer/publisher descriptions and manuals, not independent hands-on benchmark tests.

| Reference | Documented mechanic | Northmarch interpretation |
|---|---|---|
| [Football Manager – Inbox](https://community.sports-interactive.com/sigames-manual/football-manager-2024-touch-and-console/your-inbox-your-home-r4973/) and [Recruitment Revamp](https://www.footballmanager.com/features/recruitment-revamp) | Staff raise concerns; delegated responsibilities; recruitment priorities and periodic planning reports | Show decisions and evidence at the point of relevance; keep operational work under staff control |
| [Football Chairman Pro 2](https://apps.apple.com/us/app/football-chairman-pro-2/id6499549945) | Chairman role, manager employment, contracts, recruitment, finances, stadium and honours; fast-paced positioning | Preserve short decision cycles and visible football progress; avoid making the chairman a tactical manager |
| [Crusader Kings III](https://www.paradoxinteractive.com/games/crusader-kings-iii/about) and [Friends & Foes](https://www.paradoxinteractive.com/games/crusader-kings-iii/add-ons/crusader-kings-iii-friends-and-foes) | Characters have traits, schemes and character-driven stories | Tie relations to conflicting ambitions, decisions and remembered outcomes; personal actions should not become upkeep |
| [Hometown FC](https://hometownfc.app/press/) | Developer materials show weekly briefing, Gazette, owner transfer approval, town development, personal and succession screens | Connect weekly football, club growth, town and life into one career; don't make family an isolated minigame |
| [No. 10: Full Confidence](https://fullconfidence.co.uk/) | Political survival across competing factions; [store description](https://apps.apple.com/us/app/no-10-full-confidence/id6761129391) describes continuing storylines and reactive newspaper | Let decisions create winners and losers, subsequent pressure and public interpretation; do not force artificial crises or timers |
| [Old World](https://mohawkgames.com/oldworld/gameplay/) | Limited Orders, dynamic ambitions and character-driven events | Scarce chairman attention and long-term ambitions are preferable to unlimited maintenance clicks |
| [John Company, second edition](https://johncompanygame.com/) | Negotiation and future promises; [rulebook transcription](https://cardboardappendix.com/games/john-company-second-edition/rulebook/) describes distinct offices | Authority and resources belong to offices; appointments, allocation and promises should drive gameplay |
| [The Guild 3](https://guild3.thqnordic.com/) | Dynasty across generations, business and society; [official announcements](https://steamcommunity.com/app/311260/announcements/) describe managerial privileges | Let family careers and institutional appointments create opportunity costs and conflicts |
| [Software Inc.](https://store.steampowered.com/app/362620/Software_Inc/) | Teams carry out production work and leaders can take responsibility for management tasks | Invest in capabilities to reduce operational burden, not to unlock more chores |

Conclusion: no single reference supplies the whole solution. Football Chairman's pace, FM's information routing, CK/Old World's continuity and John Company/Software Inc.'s division of responsibility fit the intended experience. These are transferable principles, not a claim that every referenced mechanic is superior or fun.

## 3. Player fantasy and loop

You own a club with a home, a family and a public reputation. The football result is the weekly emotional anchor. Your achievement is building an institution that outlives you, not personally selecting every operational task.

**Moment:** notice a material development; understand its cause, options and stakes; decide or consciously delegate; return to football.

**Week:** review the desk → watch/advance the fixture → Gazette and material changes → resolve strategic decisions if any → see the club carry out existing plans → continue. The desk is a projection, not a mandatory checklist. Optional exploration can happen at any point.

**Season:** agree direction and budget → appoint and empower people → review progress at meetings (existing weeks 2, 18, 34) → adapt to results and changing cash → season review/AGM. Keep existing calendar; don't add artificial checkpoints.

**Multi-season:** develop capabilities, facilities, commercial relationships and reputation → promotion/relegation and financial pressures test strategy → successes/failures become institutional memory and traditions.

**Generation:** family develops independently → responsibility, influence and succession become relevant at consequential moments → successor inherits institutional history, promises and consequences.

No universal obligation to respond every week. A quiet week is legitimate. Crisis weeks can exceed ordinary decision volume. The correct distinction is strategic importance, not frequency.

## 4. Source audit and consolidation map

Reviewed playtest/chatgpt.html (single-file engine with layered wrappers), docs/NORTHMARCH_CLUB_AT_WORK.md, tests/work.cjs and existing institutional/narrative context. Original design prompt exact repository path could not be located in this session (three guessed paths and README returned 404); the established project design brief was used as context, not represented as a fresh read of the original file.

| Surface/system | Existing implementation / friction | Ownership, frequency and target |
|---|---|---|
| Home | UX01 local desk(), areas(), vHome; separate agenda and headlines | Primary decision index and selected club activity; every week; direct routes. Implemented first pass |
| Inbox | pushInbox, pendingDecisions, ibReader, ibListData; decisions and reports mixed; CW requests were informational | Messages/history and direct access to decisions; no duplicate execution; link implemented for new CW notices; filters still separate |
| Gazette | makeNewspaper, paper, matchday flow | Weekly public story and sporting/financial recap; not a second decision queue; retain |
| Match experience | advance, matchday UX02 preview/live/full-time/Gazette | Emotional centre; preserve and test transitions |
| Department pages | showDepartmentPage, departmentPageHTML, DP_TABS, cwDeptPanel | Deeper investigation, appointments, mandates, results; direct Home shortcuts; retain |
| Department Desk | deskMsg, deskAsk, deskNeedText, specialist reports | Evidence/reporting and proposals. Audit overlap with CW recruitment, medical and finance before suppressing messages |
| Club at Work | cwPlan, cwAllocate, cwWeekly, cwRequest, cwResolve, cwMeetingHTML | Autonomous operational system, canonical requests; Work becomes planning and execution ledger, not required weekly destination |
| Mandates/authority | S.my.man, S.my.auto, cwFree, governanceAllowance | Chairman sets boundaries episodically; staff perform normal tasks; no free bypass of financial checks |
| Commission | S.my.orders, ORDERS, placeOrder, commission action | Older targeted orders; keep optional; map to CW stream equivalents in future phase; do not execute both |
| Staff/personnel | roles, appointStaff, staff profile, department investments | Hiring and dismissal strategic; staffing capacity controls what can be delivered |
| Character interactions | personAct, memories, cooldown p.cd, gifts/praise/dinner | Optional exceptional interventions; verify server-side eligibility, affordability and contextual incentives in next block |
| Pursue | legacyPursuitEligible, startAgenda, AGENDA, agendaTick | Existing long-running personal actions share slots; surface under Strategic agenda, not mandatory social maintenance |
| Initiatives | initiativeOptions, initiativeSelect, initiativeResolve, initiativeState, UX13 and UX15 wrappers | Real goals, phases, negotiations and cooldowns; preserve; consolidate entry points rather than invent a new agenda engine |
| Governance/board | boardVote, openVote, execVote, commitments | Consent for reserved matters; vote persuasion and conflicts remain meaningful; only relevant motions reach desk |
| Club meetings | cwOpenMeeting, cwDecideItem, cwCommitTick | Periodic strategic alignment and accountability; direct route from Home; shared request resolution synchronised |
| AGM | pending AGM, finishAGM, annual plan | Annual hard decision point; retain |
| Infrastructure/projects | startProject, canStartProject, projectsTick, facilityCondition, reviews | Capital allocation and constraints; departments report need and measured impact; no compulsory weekly building management |
| Finance | financeRisk, projectedWeekly, financeHealth, forecasts, recruitmentPolicy | Budget/reserve authority; actionable warnings versus periodic reports; no new financial engine |
| Recruitment | dofWork, scout reports, CW search/followup, continuity, attemptSign | Staff search/assess; chairman approves only when mandate/budget demands; next audit: dedup across legacy and CW pathways |
| Player development | develop, training reports, programmes, academy | Staff train and select; chairman invests and reviews; retain specialist evidence |
| Medical | injury engine, cw medical/prevention | Staff deliver care; escalate resource/policy conflicts rather than individual routine treatment |
| Commercial/community | CW prospect, commercial pipeline, cwRelTick, schools/volunteers | Autonomous relationships and revenue; strategic trade-offs and hiring become relevant |
| Town/politics | town council, planning, assembly, civic roles | External context; important opportunities/decisions, not weekly approval farming |
| Press/Narrative Director | narrCase, recall, stakes, history, wire | Causal continuity; show previous decision and outcome; no invented relationship changes |
| Family/dynasty | familyWeekly, succession, initiatives, traditions, legacy | Autonomous lives and generational objectives; decisions when significant; no compulsory weekly conversations |
| Football world | AI transfers, competition, worldWeekly | Independent sporting context; show relevant opportunities and threats; retain |

## 5. Architecture: before and after

Before: Home -> inbox decision subset; CW request -> informational notice -> Club -> Work -> decision; meeting -> repeated request; Pursue and Commission at equal prominence; departments via generic organisation.

Round I after: canonical request/event/meeting -> read-only officeItems() -> prioritised Home desk -> existing resolver -> same underlying state -> updated projections. Inbox notices contain a link to the canonical request or meeting. Department summaries point to actual departments. Existing agenda and orders remain in place.

Authoritative state:
- inbox decisions: S.my.inbox; resolveMsg handles existing events and expiry.
- departmental requests: S.my.work.req; cwResolve handles decisions/defaults.
- meeting: S.my.work.meet; cwDecideItem handles genuine agenda items.
- initiatives and personal pursuits: S.my.agenda; existing agendaTick and initiativeTick.
- staff orders: S.my.orders; existing order engine.
- narratives: existing case and memory state; no duplicated story records.
- meetings reference CW requests by ID rather than creating another request. Resolving a CW request updates corresponding open meeting rows. Invalid choices and replays are rejected.

The projection currently orders by deadline, then priority; up to four decisions on Home, remaining accessible through an overflow. It groups non-request meeting items into one meeting entry. It does not count meeting-linked requests twice. Three active departments are prioritised; other departments and direct Money/Grounds/Squad shortcuts are available under the expanded section. These are design choices, not validated optimal thresholds.

## 6. What was implemented

- Replaced the old inbox-only Home desk with a combined live decision projection.
- Added direct review of CW requests from Home, with existing options and default/deadline.
- Added meeting entry, excluding requests already represented as individual actions.
- Linked new CW informational messages to the relevant canonical request/meeting; closed links explicitly show closed status.
- Kept the existing resolver and underlying consequences; validate action codes and prevent duplicate meeting execution.
- Included CW/meeting deadlines in the Home urgent banner and Home navigation badge.
- Exposed real departmental activity/status and direct departmental routes; retained quick links to existing management screens.
- Relabelled Pursue to Strategic agenda and Commission to Intervene; manual CW tasks labelled optional. This is presentation consolidation only, not yet a complete merge of orders, pursuits and initiatives.
- Used existing retro styles/components; no new simulation tick or visual identity.
- Added tests/gameplay-loop.cjs.

## 7. Validation and evidence

Headless JavaScript execution with mocked DOM/localStorage, using the repository's actual embedded game script. No real browser or human gameplay observations in this round.

| Check | Before (source observation) | Round I |
|---|---|---|
| CW decision discoverable from Home | No | Yes, synthetic live request in rendered Home HTML |
| Inbox notice links to same request | No | Yes for newly generated notices |
| Meeting and direct request share resolution | Meeting can show stale request | Tested synchronous update |
| Invalid action | Not validated in cwResolve itself | Rejected; test passed |
| Request replay | Missing request ignored | Tested no second execution |
| Department entry | Generic organisation route | Actual department buttons rendered |
| Old save / JSON state | Existing migration | New projection smoke-tested after round trip and missing work state |

52/52 Club at Work tests passed on first code commit. Twelve new projection checks passed on follow-up code: home, fullHome, dept, link, dedup, meeting, invalid, closed, freeze, noReplay, roundtrip, oldSave (12 checks in total). The regression suite is committed. Tests exercised the true state handlers but not clicks in an actual browser. No full-suite green claim.

Static path comparison: Home -> review request (one opening action) -> choose (one action), versus prior Home -> Club -> Work -> find/choose. Exact old click count and time-to-decision not measured. No invented before/after click telemetry, subjective satisfaction ratings or mobile screenshots.

## 8. Revised design decision — preserve simulation depth, remove compulsory maintenance

**This section is the current implementation contract and supersedes earlier recommendations that centralised all decisions on Home, reduced Work to a passive ledger, or restricted meaningful manual intervention.** Round I was routing repair, not a completed simplification. Retain Northmarch's existing simulation engines, retro UI, institutional complexity, character autonomy and player agency. Remove redundant interaction paths and compulsory maintenance, not meaningful mechanics. Do not create a new architecture, extra gameplay layer or additional top-level menus. Exact numerical balance targets are provisional.

### 8.1 Missed root cause: The Circle

Source audit (actual embedded JS, baseline blob de2826dd): ERAS grants 3/2/2/1 conversations weekly by institutional era; cirTalks adds one for charisma >=14; cirTalksLeft and cirUseTalk reset/consume the weekly allowance. cirCard inserts a portrait grid and remaining conversation chips on Home. cirAsk spends a conversation and adds +2 memory to reveal a wish. cirChat spends a conversation, adds +3 memory, and may generate a new wish with 35% chance. cirNewWish creates hidden wishes with a fuse. cirWeekly only sometimes hints at a hidden wish; cirExpire applies ignore consequences even when the player never discovered it. This creates a rational incentive to exhaust conversations, hunt for hidden problems and accumulate goodwill. It is a structural problem, not an affordability problem. The older personAct is a separate overlapping path.

**Decision:** remove the conversation allowance, its display and the generic repeatable relationship reward. Retain characters, wishes, favours, histories, eras, founders and actual consequences. A character with a material request approaches the chairman with the request itself. A hint may foreshadow a future request, but must never be the only means of discovering a consequential choice. A hidden desire may shape autonomous behaviour; it cannot incur a penalty explicitly framed as ignoring a request that was never communicated. Persist the original wish identity and apply exactly one resolution. Old wishes are surfaced safely with a fresh reasonable response window, not silently failed.

### 8.2 Hard deletion and merger list — remove chores, retain agency

| Remove from player-facing gameplay | Destination / retained depth |
|---|---|
| Weekly Circle conversation count and chips | Delete; no replacement points, energy or weekly social currency |
| Ask what is on their mind / Spend an evening together as repeatable upkeep | Remove repeatable opinion rewards and obligatory discovery. Retain meaningful player-initiated conversations about a concrete person, objective, conflict, wish or favour; character-initiated requests use existing WISH and resolver |
| Permanent Your People grid on Home | Remove the weekly maintenance panel and allowance; surface relevant approaches and retain direct access to people through existing organisation, dynasty and power pages |
| Generic Praise / Dinner / Gift as repeatable opinion boosts | Remove farming incentives; retain deliberate player-initiated backing, gifts, family support and relationship-building tied to an actual objective or context, with costs/consequences where appropriate |
| Pursue / Strategic agenda action catalogue as weekly activity | Retire the generic repetitive catalogue; retain player-initiated and character-initiated strategic goals through existing agenda/initiative state, relevant people, departments, governance and opportunities. Show active commitments and progress |
| Commission / Intervene as separate general action catalogue | Retire the duplicate universal menu; routine orders become autonomous work under priorities. Preserve meaningful targeted commissions inside the relevant department/meeting, using a single execution route |
| Give someone a task / Optional: prioritise a task | Retire the universal routine-task picker; preserve contextual departmental actions such as commission a second scout report, request a budget scenario, investigate a facility issue or prioritise a particular development project. They share actual capacity, authority and cost checks with autonomous work |
| Parallel legacy order and CW task initiation for equivalent work | One authoritative executor for new work; adopt CW where it supports the purpose; finish already-running legacy orders once, then retire the entry point |
| Club → Work as compulsory weekly task destination | Retain as an active planning, coordination and execution workspace: decisions, joint commitments, progress and meaningful interventions. No duplicate universal task menu or requirement to check it every week |
| Repeated decision copies across inbox, meeting, Home | One identity and resolver; projections may show the same status, never require a second response |
| Routine information mixed with urgent attention | Routine reports in department records or weekly recap; important changes surface once, with a direct choice if required |

Exceptions: contract renewal, dismissal, appointments, capital allocations, votes, succession and specific favours/leverage remain meaningful actions in their existing context. Do not delete mechanics necessary for ownership or private life. Favour use should relate to a concrete objective, not a new farming loop. Existing commitments and in-flight work finish/migrate; do not erase history or duplicate effects. Missing parity is not a reason to preserve an entire general-purpose action menu: preserve uniquely useful work as a staff capability or meaningful contextual player action with one owner. Do not remove the last functional route to a meaningful action before its destination is implemented and tested.

### 8.3 Actual player verbs and budgets

Normal week: **Play/Continue + a small number of meaningful decisions, normally 0–3 incoming decisions; no compulsory maintenance tours.** Home makes relevant decisions, opportunities and meetings discoverable and links directly to their proper context. Simple decisions may resolve there; substantive decisions belong in departments, meetings, personal conversations or the boardroom. Visiting an actual gameplay location is not a failure. Preview, match and recap form the existing time-progression flow. Voluntary investigation, targeted interventions, new initiatives, staff conversations and strategic changes are unrestricted by the incoming-decision target. Primary chairman verbs are Direct (mandates/priorities), Build (people/resources/facilities), Influence (relationships/negotiation/initiatives), Decide (proposals/dilemmas/consent). These describe gameplay, not four new menus. Continue is the temporal verb.

The 0–3 target counts all actionable sources, not only inbox events: Circle wishes, CW requests, meeting matters, governance, initiative checkpoints, and normal decisions. No hiding an essential deadline to meet a quota. Crisis/AGM/major transition can exceed it with explicit rationale. Aim for at least 90% of non-crisis, non-AGM weeks within 0–3 in validation; this is a proposed acceptance threshold, not measured performance. Count individual meeting matters, not just the meeting card. Routine and social upkeep target exactly zero. The desk must make the whole normal-week set discoverable and directly reachable; it need not resolve everything on Home. Count meaningful visits separately from routine navigation and never reduce substantive choice to hit a click target.

Major discretionary chairman initiatives: initial observation target 2–4 major launches per 46-week season, typically 1–2 simultaneous major commitments, with actual opportunity costs and milestones; not a limit on a deliberately active chairman. Not a replenishing token budget or artificial annual allowance. Balance through relevance, cooldowns, commitment duration and existing agenda capacity; do not constrain emergency governance, health or family needs by the strategic target. Personal promises occupy real time, not arbitrary mandatory clicks.

### 8.4 Research must change a design choice

Treat the earlier source survey as exploratory, not proof of player experience. Its useful consequences must be falsifiable:
- FM-style delegation and staff/recruitment meetings: routine duties execute under authority and standing priorities; staff reports, meetings, shortlists and departmental investigation remain active gameplay. Remove duplicate universal task menus, not targeted orders. Home points to the context, rather than flattening all decisions into an inbox.
- CK character schemes and stories: remove weekly social farming; actors initiate concrete requests with memory and consequences.
- Old World attention economy: preserve scarcity in major commitments, not a weekly conversation counter.
- Football Chairman pacing: normal weeks require only time progression and a small number of consequential decisions; avoid forcing users into a workflow for every role.
- John Company office authority: a department owns operational execution, and board consent is reserved for real reserved matters.
- Hometown FC/Gazette: consequences return via the football week and public story, not a separate dashboard of every engine.

These are design decisions informed by the earlier survey, not claimed mechanics measured in hands-on benchmark sessions. A later research pass should compare actual week-to-week flows and interaction counts in reference titles where access permits; no additional layers merely because another game has them.

### 8.4a Active gameplay locations — existing screens, distinct purposes

The FM-inspired design principle is management through the organisation, not management exclusively through Home or Continue. A chairman can initiate gameplay instead of merely waiting for generated events. Preserve meaningful choice both reactively and proactively. The existing venues retain different jobs:

| Location | Player activity | Existing foundation |
|---|---|---|
| Home / inbox | Discover relevant developments, simple decisions, direct links to substantive cases | officeItems, ibReader, existing Home |
| Club meetings / Work | Review evidence together, compare competing departmental recommendations, set joint direction, record commitments, resolve conflicts; call a meeting when an actual topic warrants it | cwOpenMeeting, cwMeetingHTML, cwDecideItem, cwCommitTick |
| Department pages | Investigate specialist evidence, approve proposals, set policy and authority, commission specific work, evaluate people and results | departmentPageHTML, cwDeptHead, cwDeptPanel, existing orders and CW |
| People / Circle | Initiate a contextual conversation, negotiate, use a favour, support or challenge someone, resolve wishes | WISH, cirModal, personAct, agenda/initiative state |
| Boardroom | Strategic consent, competing interests, major financial or governance decisions | boardVote/openVote, existing governance |
| AGM / season plan | Agree annual direction efficiently, with staff proposal and room for later changes | showAGM, finishAGM, showPlanner |
| Gazette / recap | Experience material consequences and the living football world | existing matchday and newspaper flow |

Do not add these as new tabs. Use the existing places and actions. A meaningful visit should have a reason, useful evidence, a choice or an optional intervention. It must never be a required check-in just to keep the simulation running.

Department gameplay (examples to connect existing functionality, not requests for new engines):
- Recruitment: inspect real scout reports/shortlists, compare affordability and suitability, request a specific second look or pursue a target. Default scouting happens autonomously.
- First Team: assess manager and squad progress, agree objectives, challenge selection/development policy, request an analysis when relevant. Manager retains tactical execution.
- Academy: review talent and pathways, agree development and promotion commitments, invest in coaching.
- Medical: review availability and aggregate injury trends, choose preventive investment or request review of a specific problem, respecting authority and confidentiality.
- Finance: inspect forecasts, choose a budget response, ask for a targeted scenario, evaluate reserve and expenditure trade-offs.
- Commercial: assess existing prospects/deals, prioritise a particular opportunity, agree terms and direction within authority.
- Operations: assess actual condition and capacity, commission an inspection when useful, choose repair or expansion subject to financial/governance gates.
- Community: review local ties, supporters and volunteers, initiate a meaningful partnership or respond to tensions.
- CEO, where present: negotiate direction and authority, evaluate performance and mediate cross-department disputes.

Meetings should make competing views and evidence legible, not merely surface a list of overdue requests. Scheduled meetings and chairman-called meetings are legitimate strategic gameplay even in the absence of a crisis: decisions such as invest vs retain reserves, youth vs experienced recruitment, or local vs wider market strategy should emerge from real state. Each agenda item has a clear issue, affected people, grounded options/trade-offs, and an accountable outcome or delegation. Use existing commitments and memory. Do not manufacture disagreement or force a meeting for an empty agenda. An already-resolved request cannot be executed again from the meeting.

**Acceptance:** a player can proactively start at least one meaningful existing contextual action in each relevant staffed department, initiate a relationship/strategic action when justified, and call a substantive meeting without waiting for an inbox prompt. Verify actual consequences, costs and shared capacity, not just buttons. Compare a delegating career and a hands-on chairman career: both are viable and differ materially; neither requires social farming or routine task starts.

### 8.5 Avoiding an empty game — observable consequences, not more chores

Owner review II: simplification is not successful if the resulting experience is mostly clicking Continue. The player needs to see the institution exercising the authority they granted, including in weeks with no decisions. No-decision weeks are welcome; empty weeks are a warning.

**Use the existing post-match weekly recap and Gazette, not another mandatory screen.** The current makeNewspaper() can fall back to "Quiet week ... Nothing much doing"; it already consumes S.wire and is wrapped by enrichPaper() and narrFlushBulletin(). Extend this existing presentation from actual engine outcomes. Use the matchday Gazette flow and existing Home Gazette teaser; do not require a second report-reading visit. The public Gazette must not reveal confidential salaries, private wishes, board disputes or medical details: put sensitive consequences in the private portion of the existing weekly recap, not public news. One or two short lines on the completed week, with additional evidence available in the existing department record. A line names the work/person, result or constraint, and policy/decision where causality is supported.

Examples (illustrative, not simulated results):
- "Recruitment — your local-first brief: 3 local defenders assessed, none within the wage ceiling."
- "Youth — the agreed development programme advanced; the youngster made his second senior appearance."
- "Grounds — the maintenance allocation funded pitch repairs; condition rose from 62% to 87%."
- "Finance — the wage freeze kept two paid approaches on hold; the projected reserve remains under pressure."
- "Family — the promised Sundays were honoured; your partner remembers that commitment."

A negative result, failed attempt, a quantified constraint or a genuine continuation can be compelling. No fake success, no random decorative report, no inference that a change was caused by the chairman merely because it occurred after a decision. Do not promise an observable causal event when the engine produced none. Instead show the honest state, record a failed coverage week and use the failure to diagnose gaps in the simulation/feedback loop.

**Acceptance:** target at least one visible, verifiable policy-linked consequence or meaningful progress/constraint every completed week, including non-match weeks; measure actual coverage against the 100% design target (no padding to pass). Release acceptance requires a diagnosed cause for every missed week, rather than perfect numerical coverage. Classify genuine inactivity (off-season, grassroots capacity or no material change), simulation not producing an expected result, missing causal metadata, or presentation failure. For defects record an owner, remedy and severity; unresolved systemic or material gaps block release, genuinely quiet weeks do not. Do not count a repeated status line or invented outcome as coverage. Distinguish a completed outcome from progress and a constraint; count only a fresh change or evidence, never a repeated unchanged status line. Link to an actual standing mandate, allocation, priority, authority or earlier decision and underlying source record. If real causality is not available, label observation rather than attribution and do not count it as policy-linked. Measure whether this is visible in normal play without opening another screen. The requirement is a design target, not a claim that all existing weeks satisfy it.

### 8.6 The substantial game — one annual planning session

Source audit: showAGM() already handles review/confidence and is wrapped to call showPlanner('agm') at step 2; finishAGM() already applies the budget, plan and project envelope through wrappers, and calls deskSeasonBriefing(). cwDeptHead() exposes S.my.auto and cw().pri through separate controls. Therefore the foundation is already there. Consolidate the existing AGM + pre-season planning workflow instead of creating an extra annual planning system or duplicating data.

The AGM/season launch is the main annual planning moment (not the sole strategic moment), **not a mandatory form-filling wizard**. Finance and the DoF/manager propose a feasible integrated plan using existing budgets, previous mandates, actual capacity, objectives and current forecasts. At grassroots level the available responsible people propose only what they can reasonably assess; otherwise show a clearly labelled carry-forward baseline, not imaginary staff advice. Show the recommendation and the most consequential changes/conflicts first. Offer three routes: Accept staff proposal, Carry forward last season (revalidate for division, payroll, reserves and commitments), or Amend selected items. Keep existing data as the single source of truth. Expand individual department settings only on demand. One summary and confirmation path for ordinary seasons; detailed review, governance votes and exceptional decisions remain available or required when materially relevant.

**Usability target:** a standard AGM takes 2–3 minutes, preferably no more than five deliberate inputs from opening to confirmation (excluding optional deep reading and mandatory exceptional votes). These are provisional design/test targets, not measured timings. Track actual completion time and interactions with both unchanged and amended proposals. A proposal must not silently extend or launch commitments, override an explicit mandate, or accept an invalid inherited budget. Explain changed defaults and let the chairman edit just those items.

The integrated plan contains the following content (not necessarily five screens):
1. Review previous season: sporting results, finances, fulfilled/missed commitments, institutional capability and any confidence vote.
2. Set feasible transfer, wage, project and existing department envelopes; forecast reserve and trade-offs. Respect governance and financing safeguards.
3. Agree sporting and institutional direction, standing mandates, authority and priorities for all actual departments; show staffing constraints and conflicts before committing.
4. Select a small number of meaningful season objectives and major strategic commitments using the existing plan/initiative engines, not another objective currency. Aim for 2–4 major launches over the season; at the planning session select credible intentions/commitments, not forced launches or fictional opportunities. Reserve room for unforeseen opportunities and existing commitments; no quota requiring all slots to be filled.
5. Confirm the integrated plan; staff carry it out and bring back results. Scheduled meetings in weeks 2, 18 and 34 are active strategic reviews: week 2 aligns execution and resolves pre-season issues, week 18 evaluates results and revises mid-season direction, week 34 reviews commitments and next-season opportunities. Staff present proposals and alternatives backed by actual evidence; the chairman may introduce relevant topics, change direction and make joint decisions. These are not crisis-only or passive reports. If no genuine topic exists, staff perform a short autonomous review and report only a fresh meaningful finding; no empty compulsory meeting or artificial agenda. Retain chairman-called and staff-requested/emergency meetings for substantive matters.

For a newly founded club without a previous season, present the same planning stage in abbreviated form after founding, without an artificial retrospective AGM. For an existing club, no separate pre-season wizard in addition to AGM. Keep existing save/migration semantics, board votes and actual AGM financial validation. Reuse the canonical budget, S.my.plan, S.my.man, S.my.auto, cw().pri, agenda and governance state; stage any draft only until confirmation. Do not commit partial financial or mandate changes accidentally if the session is cancelled.

**Home access:** one direct "Club direction" / "Season plan" entry from Home, reopening the relevant existing planning/mandate controls for optional mid-season changes. A visible department row opens that department's authority and priority controls directly (no mandatory Club > Work detour). Show current settings and accountability; no need to review them weekly. Do not move all controls into a dense dashboard. Reuse cwDeptHead(), mandate handlers and existing validation/permissions. Vacant departments cannot receive delegated authority; show who covers them and capacity. Planning must work at grassroots and mature levels.

**Acceptance:** one coherent annual session with an actionable staff proposal and validated carry-forward route; measure the standard 2–3 minute / five-input target in actual play, no repeated entry of budget/mandate/priority/objectives, no separate compulsory Work or Pursue visit. Test founding, AGM, cancellation, re-entry, changes and carry-over. From Home the player reaches any department's authority/priority in at most two navigation actions, and from planning all available department controls are reachable directly. Verify actual handlers, not only label presence.

### 8.7 Save transition and test contract

Before deleting entry points, inventory active legacy orders, pursuits, Circle wishes and promises, their expiry, costs and effect markers. Add a versioned, idempotent migration to the existing migrate() chain; execute on old saves, preserve identifiers/history and don't replay charges, grants, memories or outcomes. No new start through retired duplicate legacy entry points after cutover; targeted new commissions remain available through the canonical departmental route.

- In-flight ORDERS: retain original executor until the specific order completes once, or migrate the remaining work to the canonical CW equivalent with original progress, paid cost, owner and identity. Never execute both. If impossible, close with an explicit documented outcome/refund where justified, not silent deletion.
- Existing strategic pursuits/personal promises: finish under original rules or map one-to-one with remaining duration; keep memories, commitments and associated favours. No automatic new launch.
- Existing Circle wishes: reveal legitimate pending requests, allow a reasonable fresh response window once, preserve actual wish and prior history; don't apply an ignore penalty merely because a previously hidden wish wasn't discovered. Closed wishes stay closed. Stale/dead/ineligible cases close honestly without replay.
- Existing financial and governance constraints remain in force. Verify autosave, manual save/load and repeated migration, including save right before and after resolution and across a season change.

Tests are a specification of the intended game, not a reason to keep retired mechanics alive. Capture current main test baseline first (including ux13 and Circle suites; earlier ux13 fixture repairs passed, but the current full-suite state is unverified). Explicitly classify every affected test: invariant retained, deliberately obsolete mechanic removed, or regression to fix. Replace assertions about conversation allowances, compulsory generic order starts and redundant UI paths with new behaviour assertions. Add positive tests for meaningful player-initiated departmental orders, conversations, initiatives and meeting decisions; preserve agency rather than testing only the absence of actions. Do not weaken financial, authority, identity, relationship consequence, deterministic progression or save integrity checks to turn the suite green. Preserve equivalent coverage, document changed tests and rationale, and report failures separately. Test real old-save fixtures with active orders/wishes; a JSON roundtrip alone is not sufficient evidence of compatibility.

### 8.8 Gameplay density — upper and lower bounds

Measure distribution across ALL real decision sources, not cards or messages. Report per seed and institutional stage:
- share of weeks with 0, 1, 2, 3 and 4+ meaningful actionable decisions; count newly presented items and unresolved carry-over separately;
- p50/p90 decisions and mandatory interaction count, longest run of zero-decision weeks, and longest run of weeks with neither a decision nor material policy-linked feedback;
- share of weeks with at least one visible verifiable policy-linked consequence (100% design target); distinguish material outcomes, progress and constraints; diagnose every uncovered week, report defects and severity instead of fabricating coverage;
- actual strategic commitments launched and completed; optional interventions and real authority changes;
- decision quality through human playtest, not manufactured volume.

Provisional tuning guardrails, not hard generation quotas: retain >=90% normal weeks within 0–3 decisions, flag >50% zero-decision normal weeks or a run of >4 consecutive zero-decision weeks for review, segmented by club maturity and strategy. Do not automatically fail a richly eventful, intentionally delegated quiet period merely for being quiet; do fail recurring empty weeks without meaningful feedback. Do not add synthetic choices or withhold urgent ones to hit a number. If decision density is low, inspect whether real conflicts, opportunities, planning commitments and departmental escalations have been suppressed, and whether the annual planning session provides sufficient meaningful control. Validate with human play, including a deliberately hands-off chairman and an engaged strategic chairman. These numbers are proposed review triggers and must be calibrated with evidence.

### 8.9 Minimal causal metadata contract

Before implementing recap attribution, inspect the existing record shapes and attach a small optional source reference where a policy actually governs an action or outcome: `cause: {type, id}`. This is metadata on existing records, not a new event store, gameplay engine or UI. Use existing stable decision/commitment/order/wish IDs where present. For standing settings use a stable department + setting key and capture the effective value/revision at execution time (e.g. `{type:'mandate',id:'dof:focus',value:'local',t:42}`); a later setting change must not rewrite history. Distinguish the direct cause from context: e.g. a priority determines resource scheduling but does not by itself prove a transfer succeeded. Where more than one source materially contributed, optional secondary references are allowed, but keep the primary record compact.

- Record the reference when an existing authority, mandate, priority, decision or commitment is actually applied, not when rendering a report.
- Propagate from CW/ORDERS, wishes/resolutions, commitments, relevant financial/project outcomes into the existing result/log/news/recap records, including S.wire items when appropriate. Existing CW department/priority fields are not proof of attribution by themselves.
- A wish initiated by a character is an autonomous development; link its resolution to the actual chairman decision, not an unrelated mandate. Unrelated results remain autonomous observations.
- Old saves and records without reliable attribution remain valid and explicitly unattributed. Never infer historical causes from current settings. Do not generate new IDs or mutate outcome state during rendering.
- Test reference stability across policy changes, save/load, order migration and expiry, exactly-once outcomes and privacy boundaries. A public wire item must not expose private causal evidence; only its permitted public result.

**Required in block A**, alongside migration/baseline tests and before any policy-linked recap claims. Later blocks extend the same minimal contract to their existing executors.

### 8.10 Replacement roadmap (order is mandatory)

**A — Remove maintenance (first playable block).** Establish old-save migration, baseline test contract and minimal causal metadata (§8.9) before deletion. Deliver first verifiable recap lines. Remove the Circle weekly conversation allowance, compulsory discovery and generic repeatable farming rewards. Retain meaningful player-initiated contextual conversations and existing wishes/favours/relationships; characters also approach the chairman themselves. Use canonical wish identity, visible deadline, same effects and default. Preserve founders, memories, favour balances and succession. Validate proactive interaction, visible requests, no hidden-ignore penalty, no replay, old saves and a no-maintenance career. Audit overlapping wishes; use authoritative executor. Do not add a new relationship engine.

**B — Consolidate departmental gameplay.** Before retiring duplicate universal Commission/Intervene and Give someone a task menus, preserve meaningful targeted orders in the relevant existing department or meeting. Map ORDERS to autonomous work/standing priorities and contextual commissions: scouting -> recruitment search/followup, opposition analysis -> first-team routine, individual development -> training programme, cash review -> finance forecast/wage review, commercial pitch -> prospect pipeline, inspection -> operations, local trials -> academy/recruitment. Specialised functions with no CW counterpart retain a real execution route. One capacity/finance gate for equivalent work; finish existing orders safely. Work remains an active planning/coordination workspace, not a passive ledger. Strengthen meetings with evidence, competing views and decisions. Deliver direct planning/authority access through existing AGM/season planner and department settings; no parallel settings.

**C — Major commitments only.** Complete the annual planning session with seasonal strategic commitments and opportunity space; no separate mandatory pursuit catalogue. Remove the standalone pursuit catalogue. Offer context-driven initiatives via existing situations, opportunities, people, departments and planning; permit the chairman to initiate a relevant strategic objective without waiting for an event. Keep ongoing goals visible with meaningful milestones and outcomes; no weekly re-selection. Drop low-value generic pursuits or absorb their outcomes into existing autonomous relationships and operations. Preserve meaningful manual strategic intervention, not passive autoplay.

**D — Simplify information delivery after subtraction.** Complete recap/Gazette policy consequence coverage and privacy boundaries using existing feedback surfaces. Keep the useful Round I canonical links and request synchronisation; eliminate redundant panels, messages and routes. officeItems may remain a small read-only projection, not an additional engine or an additional player-facing verb. Use direct navigation to the appropriate decision context, meeting focus, closed outcomes and department reporting; do not flatten substantive decisions into generic Home replies. Reply filter and action bar must agree about live obligations. Do not add new surfaces.

**E — Acceptance validation.** Paired baseline/final careers: actual grassroots opening, modest full season, mature staffed club, financial crisis, promotion/relegation, conflict, major initiative and succession. Test mobile 360/390/430 px and desktop; measure total decision count across all sources, action paths, mandatory screens, hidden penalties, social farming, duplicate actions, outcome visibility and seasonal initiative starts. Record p50/p90, zero-decision share, longest quiet/empty runs, weekly policy-linked feedback coverage and exceptions, not just averages. Apply the planning, migration and density acceptance criteria in sections 8.5–8.8. Require zero compulsory conversation/task upkeep and routine maintenance visits, no duplicated effects, existing saves and demonstrated proactive strategic agency. Test real departmental and meeting gameplay as well as incoming decision volume. Test whether a chairman who never farms relationships can prosper through fair decisions and commitments. Test different philosophies and an active versus delegating chairman. Human playtesting remains a release gate; passing unit tests alone is not sufficient.

### 8.11 Block exit gates — implementation checklist

These are the short operational gates; the preceding sections define the details. Check off only after evidence is recorded in the development log. A passing label or source-code string is not proof of a working player interaction.

**A — Remove maintenance**
- [ ] No weekly conversation budget, generic social farming actions or hidden-request ignore penalties remain in player-facing or executable entry paths.
- [ ] Character-initiated wishes are discoverable from Home and resolve once in context; meaningful player-initiated conversations remain available; existing wishes, promises, memories and favours survive idempotent migration.
- [ ] Causal metadata is recorded at source, survives save/load and policy changes; first truthful policy-linked recap lines render without another required screen.
- [ ] Baseline and updated Circle/relationship tests documented; no-social-click career tested without weakened consequence checks.

**B — Remove micromanagement**
- [ ] Duplicate universal Commission/Intervene and Give someone a task routes are retired; targeted contextual commissions work from their relevant departments/meetings; in-flight orders complete/migrate once with original cost and progress.
- [ ] Equivalent departmental work uses one executor and shared authority/capacity/budget checks; retained specialised work has a documented owner; test active and delegated department management with real outcomes.
- [ ] Every department's real priority and authority can be changed from Home within two navigation actions and directly from the annual plan; vacancies and invalid settings are handled.
- [ ] Integrated AGM staff proposal and validated carry-forward path work with budget/mandate changes, cancellation and existing saves; substantive mid-season policy changes and meeting decisions remain possible.

**C — Strategic commitments**
- [ ] Generic pursuit catalogue is retired; meaningful player- and character-initiated strategic objectives start through existing canonical state and progress without weekly maintenance clicks.
- [ ] Annual plan supports credible major commitments, preserves room for emerging opportunities, and does not silently launch or extend them.
- [ ] Ordinary AGM proposal/carry-forward route is tested against the 2–3 minute / five-input target; optional detail and exceptional governance still work.
- [ ] Outcomes, trade-offs and failed commitments are visible and existing strategic commitments survive once-only migration.

**D — Consolidate information**
- [ ] One actionable identity/resolver per decision; Home, inbox, action bar and meeting views agree, including deadlines and closed outcomes.
- [ ] Recap/Gazette shows concise source-backed outcomes/progress/constraints when present; private evidence stays private; no additional compulsory screen.
- [ ] Weeks 2, 18 and 34 are substantive strategic reviews; chairman-called and staff-requested meetings support real decisions and commitments; no actual topic means no empty compulsory agenda.
- [ ] Redundant notices and panels removed without hiding urgent decisions or optional deeper management.

**E — Acceptance and release**
- [ ] Paired grassroots, mature, distressed, promoted/relegated and succession scenarios report decision distributions, quiet/empty streaks, actual AGM effort and weekly causal feedback coverage.
- [ ] Normal-week 0–3 target and zero-decision review triggers evaluated; every uncovered recap week diagnosed, with genuine quiet weeks distinguished from defects and unresolved material/systemic gaps fixed.
- [ ] Zero compulsory social/task upkeep or routine department check-ins, no duplicate outcomes; substantive decisions in departments and meetings remain active and discoverable; migration tested on old active saves and affected regression suites compared with baseline.
- [ ] Real mobile/desktop interaction and human gameplay validation completed or explicitly flagged as an unfulfilled release gate; no claim of fully accepted gameplay without it.
- [ ] All remaining blockers, test changes, numerical deviations and actual deployment status documented.

No new simulation engines or unrelated features during this consolidation. The player must feel a reduction in meaningless work while retaining the pleasure of actively managing the club. Do not implement a removal unless meaningful alternative actions remain accessible. Preserve the current architecture and design.

## 9. Release and honest limitations

Implemented first-pass integration commits are on main: [173a29d](https://github.com/Blauwev0gel/front-office-fc/commit/173a29daf9730e48a2ba0604e838dfd2461ca71b), [71f0b29](https://github.com/Blauwev0gel/front-office-fc/commit/71f0b29ea095f4d9f65a4c8f1a81794fa7bcd19c), [02a2a71](https://github.com/Blauwev0gel/front-office-fc/commit/02a2a71433d0953a436ff0627285c716ce7c8d33). [Existing playable route](https://blauwev0gel.github.io/front-office-fc/chatgpt/?v=02a2a71). Deployment not independently verified.

The larger assignment is not complete: the weekly Circle conversation budget, generic personal actions, manual order menus and pursuit catalogue are still present in code. Section 8 mandates their removal or merger before more presentation work; no actual mobile browser/human playtest, no new full-season scenarios or measured click telemetry. The first block is intentionally a narrow architectural integration, not a claim of a solved gameplay loop. Continue from this state, do not rebuild the engine or add more disconnected features.

## 10. Proposal model — the department advises, the chairman decides (implemented)

Owner direction after review III: keep the complex systems, operate them through one recurring game form, and prevent departments from going silent. FM-style: the staff do the work and bring evidence; the chairman decides in departments and meetings.

**One form for every system: advice → decision → execution → result.** CW streams keep running autonomously. At a real fork a department brings a *proposal*: issue, evidence, two to four options with their consequences, and a recommendation. The recommended option leads; "backed my recommendation" now means exactly that.

| Element | Implementation (playtest/chatgpt.html, block `PROPOSALS`) |
|---|---|
| Proposal format | `cwRequest` wrapper adds `rec`, `ev` (evidence) and `notes` (consequence per option) for sign, acad, amateur, release, cash, fac, hire; `cwReqHTML` renders them |
| Leave it to the staff | `cwDelegate` resolves with the recommendation once (+1 trust memory, recorded as a staff decision); meetings get "Leave the remaining matters to the staff" (`cwMeetStaff`) and a staff option on investment items |
| Authority = density | `cwPropose`: under Free hand routine kinds (minutes, terms, specialist, community day within department funds) are decided by the department and reported; under Ask me first they come to the chairman. Cash, hiring, releases and surplus always come up. The department head shows what Free hand covers (`CWP_SCOPE`) |
| Departments that were silent | Structure: a department that does not exist yet is proposed when there is a concrete need (squad gaps, injuries, losses or office load, no partner, slipping ground, weak supporter ties) — by the manager or a local volunteer; never automatic, at most one every four weeks, twenty weeks after a "not now". First Team: game time for an improving young player → a commitment the manager honours in `pickXI`. Commercial: terms at the proposal stage (two seasons / one season higher / push / walk away; real walk-away risk; the lead waits instead of signing itself). Medical: outside specialist when injuries keep coming (money vs availability). Community: community day (money vs goodwill). Finance: surplus — wage budget, facilities or reserve |
| Pulse | `cwPulse`: Now / Next (expected proposal) / Last, on the department page and in the Home department rows |
| Proactive play | "Ask the department" on each department page starts the existing contextual work; the universal "prioritise a task" button is removed from Work (`cwGiveModal` stays for old references) |
| Accountability | `w.dec` decision record (who decided, with or against advice, defaults) shown per department |

**Tests:** `tests/proposals.cjs` (37 checks): format, recommendation first, delegation once, Free hand vs Ask me first, no duplicate proposals, commitment honoured in selection, money gates and reserve, no replay, terms waiting and resolving once, surplus never delegated, pulse/asks/scope/Home rows, meeting delegation, expiry to default, save/load, forty weeks without input across several departments. `tests/work.cjs` 52/52, `tests/gameplay-loop.cjs` 12/12 (harness newline bug fixed), circle, ux13, narrative, narrative-scenarios, town-council, traditions and headless pass; ux12 keeps its one pre-existing failure (also on main).

**Mandates and defaults (follow-up):** without a head the manager covers recruitment/academy/medical under his own authority; unanswered low-risk proposals follow the staff's advice; money, structure beyond volunteers and irreversible choices keep the cautious default. See docs/NORTHMARCH_SILENT_SYSTEMS.md.

**Not done in this round:** removal of the Circle weekly conversation budget, the pursuit catalogue and Commission/Intervene (§8.10 blocks A and C); weekly policy-linked recap lines (§8.5); the integrated AGM proposal (§8.6); empirical density measurement (§8.8); human playtest.
