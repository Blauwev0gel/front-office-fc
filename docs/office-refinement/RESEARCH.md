# Chairman's Office — research and design decision

**Correction:** the selected composition below preserved inappropriate Staff
report/Club shortcuts and a modal inbox. See [the ownership correction](STRUCTURE_CORRECTION.md)
for the current structure and the specific flaw in that reasoning.

29 November 2026. Target `northmarch-chatgpt` at `cc57915`; Claude reference
`48b2e7ab40d9334335cec50bea8a83ccfc83f186`, latest fetched head. This continues
Release 05, correcting its mobile interaction problems. No new gameplay.

## Evidence and transferable lessons

| Reference and evidence actually inspected | Observation | Interpretation for Northmarch |
|---|---|---|
| [FM26 official UI walkthrough](https://www.footballmanager.com/fm26/features/fm26s-reimagined-user-interface), Portal, tiles/cards and calendar documentation | Home and inbox share the Portal; tiles expose deeper cards; upcoming fixtures are contextual. | Combine context with messages, but avoid importing a desktop's density, filters and dropdowns. More panels are not inherently better. |
| [Football Chairman official site](https://www.football-chairman.app/) and linked Pro 2 product information | Developer describes fast play, chairman responsibilities and separate financial/stadium development. The website text alone does not establish exact home-screen ordering. | Keep Continue immediate and preserve strategic delegation. No claim about an unobserved current Pro 2 layout. |
| [Hometown FC press kit](https://hometownfc.app/press/), actual [home screenshot](https://hometownfc.app/assets/press/hometown-fc-screenshot-home-v11.png) visually inspected | Club/date header, metric destinations, objectives, Gazette and a large bottom match action coexist. | Keep football calendar and progression together. Its nine-tile dashboard and tiny three-column text are unsuitable to copy into Northmarch's pixel typography. Staff's handled work has a separate documented channel. |
| [No. 10 official gallery](https://fullconfidence.co.uk/), actual [decision screenshot](https://fullconfidence.co.uk/img/preview/redbox.png) visually inspected | A prominent situation, readable context and large response choices occupy one scene. Factions and newspaper have separate presentations. | Give a decision context and space; distinguish consequences from another task. Do not copy its timer or require a new room/navigation system. |
| [CK3 UX designers' account](https://www.gamedeveloper.com/design/deep-dive-refreshing-the-crusader-kings-iii-tutorial-mode-through-optimized-ux) | The designers describe character-led interactions and gradual contextual guidance. | Preserve named people and recognizable destinations. Desktop hover discovery and a strategy map are not mobile patterns to transplant. |
| [Old World update 125](https://mohawkgames.com/2024/06/26/old-world-update-125/) and [132](https://mohawkgames.com/2025/02/19/old-world-update-132/) | Developer notes consolidated turn-summary categories and role-relevant character information. | Prioritize meaningful outcomes in an existing report channel; keep the full record accessible. No separate consequence engine. |

The Guild 3 and Software Inc. were considered but did not add sufficiently
specific, verified mobile-home evidence within this bounded review. They do
not determine this design. No reference-game playthrough or user study was
performed. Screenshot observations and documented behavior above are distinct
from the design interpretations. Claude's original intent can only be inferred
from code, not attributed as a fact.

## UX criteria

- [Progressive disclosure](https://www.nngroup.com/articles/progressive-disclosure/):
  keep essentials visible, move optional depth into the existing modal. It
  does not require accordions or hiding urgent choices.
- [Recognition over recall](https://www.nngroup.com/articles/recognition-and-recall/):
  show ambition's purpose, named senders and recognizable report destinations.
- [Information scent](https://www.nngroup.com/articles/information-scent/):
  “Staff report” and “Match preview” identify the destination; “More” does not.
- [Touch targets](https://www.nngroup.com/articles/touch-target-size/?lm=drag-drop&pt=article):
  minimum 44 CSS pixels here, generous primary control, no hover dependency.
- Hierarchy and cognitive load: one current-week summary, then actionable
  decisions, Gazette and optional pursuits; avoid repeating all Club metrics.
- Notification priority and decision fatigue: use actual deadlines and existing
  priority/crisis state. No invented severity score, new alerts or forced tasks.
- Feedback: show the existing resolved decision result and actual staff log,
  dated; do not generate implied causal stories from unrelated numbers.
- Context: transfer balance appears during windows, full fixture detail for
  imminent matches, AGM text during the actual pending AGM, financial warning
  from actual cash/forecast/admin state. Stable section titles anchor changes.

A game also needs anticipation, club identity and optional curiosity. A
productivity dashboard optimized to clear every notification would conflict
with quiet weeks, autonomous staff and freely advancing time.

## Architecture audit

The original Claude vOffice stacked independent existing systems. This likely
made their availability obvious; that rationale is inferred. Release 05 already
consolidates them. Preserve its actual improvements, repair the interactions.

| Component/state | Existing action and relevance | Office treatment |
|---|---|---|
| `nextMatch`, `SCHED`, club/rival badges, form/table | Preview, box guest, speech; weekly, stronger when imminent | Compact distant fixture, full current fixture; preview in existing modal |
| `pendingDecisions`, `exp`, `pri`, `tpl` | `msg`/`choose`; deadline or crisis can need immediate attention | Real urgency first, every urgent request visible, remaining decisions one button away |
| `my.agenda`, `agendaSlots`, `agendaChance` | `agendaPick`, `dropAgenda`; optional ongoing personal pursuits | One compact existing agenda; no duplicate Dynasty navigation |
| `my.amb`, `AMBS` | Read the chosen ambition; long term, choice already in inbox | Name and description directly visible; no duplicated ambition decision |
| `my.promises`, `my.threads` | Existing Chronicle; obligations and outcomes | Closest promise and latest active story summarized; full Chronicle via existing destination |
| `my.opps` and expiry | `opp`; optional, time limited | First two visible; complete existing opportunities in a report pane |
| `S.news[0]` | `paper`; weekly world/club consequence | Existing Gazette teaser stays high, same newspaper identity |
| `my.inbox` completed messages/results | `msg`, `inbox`; real reports and decisions already handled | Latest/unread summaries and actual result; full inbox remains accessible |
| `my.log`, staff identity | Real autonomous staff outcomes; variable volume | Two recent entries plus existing-style report with full retained log |
| `projectedWeekly`, `weeklyNet`, cash/transfer budget | Existing Club Money | Brief context, crisis signal and proper Money button; detail stays in Club |
| `renderCont`, `doAdvance`, `inboxExpire` | Existing week/match/AGM progression | Fixed accessible control; explicit automatic default warning, no new gate |

Finance, mandates, autonomy and Academy simulation are out of change scope.
Source files had fallen behind the shipped index. First restore the exact
current modules/CSS into src, then edit UI and rebuild; do not rebuild stale src.

## Three mobile concepts

See [mobile wireframes](wireframes.html), three distinct 390px compositions.

| Concept | Weekly experience and adaptation | Tradeoff |
|---|---|---|
| A: decision desk first | Decisions, then football/calendar, reports, optional agenda. Crisis fits naturally. | Quiet weeks feel like task management; football too low. Preserves portraits and decision rows. |
| B: context-led Office, selected | Current week/football, decisions, Gazette, agenda, dispatches. Actual urgent decisions move ahead of week. | Some conditional ordering; keep labels stable. Preserves Release 05 and Claude's components with low complexity. |
| C: newspaper-led club story | Gazette/result first, then decisions, fixture and pursuits. | Most immersive quiet week; old headline can dominate crisis. Preserves newspaper but hides urgent play too easily. |

B best balances urgency, football, optional play and access cost. No second
navigation, filter menu, accordion or tab system. More tiny tiles would not
solve the information hierarchy.

## Scenario walkthrough before implementation

These are design checks; reproducible runtime checks and their limits are
recorded separately in RESULTS.md.

| Scenario | Expected hierarchy using existing state |
|---|---|
| Founding week | Summer context, distant compact fixture, welcome/ambition decision, Gazette |
| Quiet preseason | Upcoming football and Gazette; no artificial urgent task |
| Busy window | Existing transfer budget, prioritized staff requests and optional opportunities |
| Important imminent match/cup/derby | Full badges, form, rivalry and original speech/guest actions |
| Financial crisis | Cash-crisis request first; actual overdraft/admin/forecast warning visible |
| Several departmental requests | Every urgent item on home; other items accessible by one button |
| Academy development | Real staff/inbox outcome visible without turning chairman into youth selector |
| Promotion/relegation run-in | Actual league position and recent result, forthcoming match; no invented battle probability |
| Professional club | Directors' box uses visible button choices; organisational detail stays in Club |
| Long dynasty | Ambition purpose, nearest promise and latest thread summarized; records retained on demand |

## Validation boundary

User explicitly requests no heavy tests or suites. Use a syntax/build check,
one bounded browser smoke session with reproducible snapshots, before/after
screenshots and key actions. No multi-season simulation, new CI test jobs or
benchmark claims about player speed. One publication after local checks.
