# NORTHMARCH — Core Gameplay Loop & Institutional Orchestration
**Design review and implementation report | 3 December 2026**

**Status:** Round I implemented on main; full gameplay consolidation not yet accepted. Baseline: 9e3e6bd. Code: 173a29d, 71f0b29. Regression suite: 02a2a71.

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

## 8. Remaining work — highest priority first

### Round II: real decision ownership and cross-engine consolidation

1. Inventory every legacy ORDERS action and CW stream pair. Classify as routine, strategic, or genuinely unique. For duplicates use one executor and shared capacity. Keep specialised legacy operations until equivalence is established.
2. Unify decision visibility in Inbox Replies, Home, action bar and meetings. Currently CW notices are still informational (done=true); Reply filter remains inbox-only. Avoid a shadow inbox decision object: adapter/filter should project canonical status. Extend links to historic notices only if unambiguous.
3. Provide direct meeting focus without making the player navigate a long combined Work page; route to the meeting itself or open a concise meeting view, using existing handlers. Show outcome or explicit default after closing. Preserve no-decision weeks.
4. Link completed work and commitments to concrete outcomes, with material changes in Gazette and details in department records. Suppress duplicate legacy reports only after auditing content and source ownership.
5. Audit cash requests/forecasts, stale candidates, expired meetings and failed repairs: a rejected action must not masquerade as a completed outcome. Track actual consequences, not just actions clicked.

### Round III: chairman agenda and relationship incentives

- Present relevant strategic opportunities directly, without displaying every possible pursuit by default. Use existing initiativeOptions and state; highlight active goals, next milestone and blockers. Keep legacy personal options under explicit personal intervention.
- Audit personAct eligibility at execution boundary, not only UI disabling; enforce existing cooldown and affordability where intended. Praise, criticism, gifts and dinner should have contextual effects, diminishing repetition or real cost. Do not blindly add a universal relationship penalty.
- Drive relationships primarily from allocations, authority, fulfilled promises, public backing, conflict, shared history and character ambitions. Existing narrCase/commitment/characterProfile mechanisms are foundations; use them rather than add parallel opinions.
- Test that a chairman who never clicks social actions can keep good relationships by honouring commitments and acting fairly, while poor management genuinely damages them.
- Preserve player agency: can manually override priorities when warranted; intervention consumes existing attention/capacity. No new daily checklist.

### Round IV: full gameplay validation and release gate

Use paired baseline/final saves, deterministic seeds and actual mobile browser sessions at 360/390/430 px, plus desktop. Instrument user actions only in test harness; do not introduce production telemetry without approval.

Scenarios:
- first four weeks from actual grassroots founding;
- full season of modest club, passive/delegating and interventionist strategies;
- mature institution with staffed departments;
- cash distress and reserve warning;
- promotion/relegation with changed priorities;
- institutional conflict, rejected proposal, expired request;
- long initiative with checkpoint and outcome;
- family event and succession with inherited commitments.

Measure mandatory decisions/week, screens and clicks to find/resolve them, stale links, duplicate requests, routine approvals, optional intervention success, visible outcomes, save compatibility, decision latency and week-to-week diversity. Suggested goals (hypotheses): zero hidden live CW decisions, no duplicated execution, no requirement to visit each department weekly, material decisions available within two actions from Home, no compulsory social upkeep. Compare with baseline; do not optimize click count at cost of meaningful choices. Human playtest decides whether it actually feels like a game.

## 9. Release and honest limitations

Implemented first-pass integration commits are on main: [173a29d](https://github.com/Blauwev0gel/front-office-fc/commit/173a29daf9730e48a2ba0604e838dfd2461ca71b), [71f0b29](https://github.com/Blauwev0gel/front-office-fc/commit/71f0b29ea095f4d9f65a4c8f1a81794fa7bcd19c), [02a2a71](https://github.com/Blauwev0gel/front-office-fc/commit/02a2a71433d0953a436ff0627285c716ce7c8d33). [Existing playable route](https://blauwev0gel.github.io/front-office-fc/chatgpt/?v=02a2a71). Deployment not independently verified.

The larger assignment is not complete: relationship balance and legacy order/initiative consolidation remain open; no actual mobile browser/human playtest, no new full-season scenarios or measured click telemetry. The first block is intentionally a narrow architectural integration, not a claim of a solved gameplay loop. Continue from this state, do not rebuild the engine or add more disconnected features.
