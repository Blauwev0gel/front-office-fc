# Northmarch — The Club at Work

Brief: "The Living Football Institution". Turn departments from passive modifiers into a club where people visibly do work: direction → planning → assignments → execution → output → evaluation → investment → better capability.
Code: the `THE CLUB AT WORK` block at the end of `playtest/chatgpt.html`. Test: `tests/work.cjs`.
The Circle and The Club's Way are unchanged.

## 1. What was missing

Before this round, the game had many departments, but almost everything they did was invisible:
- Scouts filed reports (`fileReport`) in the background. A grassroots club with no director of football and no scouts filed **none**, so nothing happened at all.
- Player development (`develop()`, every four weeks) changed abilities silently. Nobody reported it.
- The department pages were dashboards of state ("Mandate indicators met 67%"), not of ongoing work.
- Facility upgrades were bought and forgotten. Nobody asked afterwards whether they had helped.

The player managed numbers rather than people doing jobs.

## 2. Three approaches considered

| | A. Workstreams | B. The planning table | C. Dossiers and evidence |
|---|---|---|---|
| **Idea** | Each department carries a few named, persistent tasks that progress week by week and end in an output | Every eight weeks the staff meet; each brings a matter from the real state of the club, colleagues agree or object, the chairman decides | Every decision is backed by an artefact with uncertainty: scouting dossiers with confidence ranges, training reports, before/after reviews |
| **Fun source** | Watching your people work; anticipation of the result | Competing opinions; scarce capacity; consequences of ignoring people | Judging imperfect information; finding out whether you were right |
| **Risk alone** | A to-do list with progress bars | Repetitive decision cards (the brief warns against this) | Passive reading; no initiative |
| **Engines used** | Scouting, development, facilities, sponsorship | Squad needs, academy, finance envelope, facility condition, people's memories | `org.rep`, `develop()`, `attHist`, injuries, facility levels |

**Choice: all three as one loop, each covering the others' weakness.** B decides *what* is done (so it is never a to-do list), A does it over time through the existing systems (so it is never a decision card), and C turns the result into something to judge (so results are never just a bonus). A meeting only carries matters drawn from the real state of the club, and those change every time, so meetings do not repeat.

Rejected along the way:
- *New abstract "department XP" meters.* More numbers, no new decisions.
- *Simulating every staff member's calendar.* Too much micromanagement; the brief wants routine work off the home screen.
- *Guaranteed outcomes.* Searches, local scouting, partnerships and development can all fail, and the game says so plainly.

## 3. What was implemented

### Who does the work (capability and professionalisation)
`cwWorker(dept)` decides who actually does a department's work and how much they get done per week. Grassroots clubs borrow: recruitment and youth scouting fall to the manager "in spare hours", and operations and commercial work fall to "you, in the evenings". Appointing a head, hiring staff and raising the department level (Volunteers → Part-time → Professional → Elite) increase the power. The number of workstreams a club can carry at once (`cwSlots`) grows with the number of appointed heads: two at the kitchen table, up to six for a full organisation. Club → Work shows this as "WHO DOES THE WORK".

### The planning table (cross-department planning)
Club meetings are held in weeks 2, 10, 18, 26, 34 and 42 (pre-season planning, winter planning, end-of-season review). Each person brings one matter based on the real state of the club:
- **Recruitment** (or the manager): a weak position from `squadNeeds`, with the reason (depth, quality, expiring contracts, succession).
- **Youth**: if an academy or young squad player could fill that gap, they object ("Before we buy: Stuart Byrne (19) plays there. Give them the chance first.") and offer the internal alternative as a second button.
- **Finance**: comments on the live recruitment envelope (`recruitmentPolicy().room`): "Wage room is £0/wk. Anyone better than we have will cost more than that."
- **Manager**: a development focus for the most promising young player; operations warns when the training ground limits it.
- **Youth**: local scouting at schools and junior clubs; a warning if there is no academy facility.
- **Operations**: the worst facility below 70% condition.
- **Commercial** (or the chairman): a named local business as a partnership lead; a warning when the town economy is weak.

The chairman decides per item: do it, take the alternative, or "not now". Agreeing or overruling is remembered by the people involved (`addMem`). The table stays open for four weeks. If nothing is decided, the staff notice ("The club meeting decided nothing … The staff noticed") and the proposers' opinion drops. The next meeting opens with "Since the last meeting": what finished, and how.

### Workstreams (execution through real systems)
| Type | Department | What happens each week | Output |
|---|---|---|---|
| `search` | Recruitment | Real `fileReport` calls on players at the target position from `scoutPool`; regions depend on who searches (one local region for a borrowed manager, all four for a department) | Shortlist of up to three, with a rating **range** from report confidence, the fee and wage, affordability under the Finance envelope, and a marker for our best current player. Actions: **Approach** (through `attemptSign`, including every finance wrapper) or **Follow** |
| `local` | Youth | Visits named local venues; the chance of a find depends on the worker, the academy facility and town size | A youngster (14–16) with a **guessed** potential range. "An estimate, not a promise." Offer an academy place, or let it go |
| `develop` | First team | Extra work for one young player inside `develop()`, limited by the manager's skill, training-ground level and condition; paused while injured | After twelve weeks: the player's change against the average change of the rest of the young squad, with an honest verdict ("no better than the peer group — the extra work did not show") |
| `facility` | Operations | Inspects the facility | Options with real costs: repair, a volunteer work day (uses one of your pursuit slots), upgrade through `startProject`, or leave it |
| `partner` | Commercial | First contact → proposal → negotiation | A deal in `S.my.deals`, or a plausible refusal |
| `review` | Operations | Waits twelve weeks | Before/after on the department's own number (see below) |

Results that nobody acts on are filed away after eight weeks. Players on the follow list are re-scouted every eight weeks; a clear change of rating, or a transfer to another club, reaches the inbox.

### Training reports (player development)
Every four weeks, the `develop()` wrapper compares abilities before and after the real development step. The First Team department page gets a "TRAINING GROUND" section: average progress of young players (≤23) compared with last month, the three biggest risers, anyone going backwards, a sparkline per player, and the training-ground level and condition ("it limits what the coaches can do").

### Investment and evaluation
Each facility type is judged on a real simulation value:
- training ground and academy: development of young players per month (from the training reports);
- medical centre: injured player-weeks per month;
- stadium: average home crowd.

When a construction project completes (detected by comparing facility levels), the baseline measured at the start of the build is stored and a review starts automatically. A repair also schedules its own evaluation. Twelve weeks later the result arrives: "Development of young players (per month): +0.29 before, +0.16 after. It has not paid off so far." Investments do not always show.

### UI
- New **Club → Work** subtab: the planning table, work in progress (cards with progress bars, the last log lines and outputs inline), who does the work, and finished work.
- Department pages (overview tab) get the matching sections: TRAINING GROUND (First Team), FOLLOWED PLAYERS (Recruitment), and CURRENT WORK.
- The inbox gets one notice per meeting and one per finished workstream. The home screen is unchanged.
- The visual style stays retro: paper-lined meeting minutes, serif quotes, coloured stance bars (for, against, warning).

## 4. Examples from scripted runs

- **Grassroots, kitchen table** (seed 9): the manager Sven Clark brought every matter himself, because nobody else existed. The treasurer objected that wage room was £0/wk. Over six seasons the manager's spare-hours searches produced shortlists. Two signings came through a workstream (Vic Allen, Henrik Whitworth), and many shortlists were "not affordable". Three of seven local searches found nobody.
- **Semi-professional** (div 4, all heads appointed, seed 7): "Graham Reid, 16, found at St Mary's school in Ferncross. Potential estimated at 15–25." John Pilling was signed from a defender shortlist with an estimate of 41 (true ability 40.2). Jamie Haworth was estimated at 33 (true 35.4). A repaired stadium was judged: "Average home crowd: 924 before, 924 after. No measurable difference yet."
- **Professional** (div 1 start, departments at Professional level, three staff each): a midfielder shortlist rated George James 57–69 against our best at 54. He signed (true 59.7). "Paul Hollins: +2.1 in twelve weeks against −0.8 for the rest of the young squad — clearly ahead of the peer group." The goalkeeper search returned three keepers who were all "not affordable".
- **Chairman ignores everything** (seed 3, three seasons): 18 meetings with nothing decided and no workstreams. Proposers' opinions fell, and the inbox recorded each meeting that "decided nothing".

## 5. Tests and validation

**Functional tests (automated):**
- `tests/work.cjs` (new, 24 checks): lazy initialisation for old saves; grassroots fallback workers and slot limit; the agenda follows real squad needs; meetings open, inform and create workstreams; searches file real reports and end in a valid shortlist or a failure; approaches go through `attemptSign` and cannot be repeated after failing; ignored meetings close; development focus reports a delta against peers; training reports come from `develop()`; facility review → repair → automatic evaluation; completed upgrades trigger a review; local scouting → academy; capacity limit; JSON round trip; rendering of Club → Work and the First Team page. **All passed.**
- Scripted careers of 2–10 seasons at grassroots, semi-pro and pro level, plus ignore/always-yes policies: no errors. A 10-season grassroots run takes about 14 s headless.
- Existing suites: circle (15), traditions (16), town-council, headless, narrative and ux12 pass. `ux13-institution` (5 failures) and `narrative-scenarios` (1 failure) fail exactly as on main without this change.

**Visual:** Club → Work at 390 px (mobile) and 1100/1280 px (desktop), with no horizontal scroll and no page errors. The planning table with an open meeting was checked on desktop.

**Not done:** human playtesting. Whether the eight-week rhythm feels right over hours of play is unproven.

## 6. Limitations (honest)

- **Semi-pro and pro runs are set up artificially**: the test script swaps the club into a higher division and appoints staff, because a natural career rarely gets there within a test run. The systems are the same, but the economy around them was not played up to that level.
- **Grassroots recruitment is often blocked by Finance**: with the live recruitment envelope at £0/wk, shortlists are frequently all "not affordable". This is honest to the existing finance rules, but it can feel like wasted work. Free amateur signings could be a future option.
- **Partnership values are small and fixed for a season.** There is no renewal conversation yet.
- **Medical, finance and community departments** have no workstream of their own yet. They take part only through comments, metrics and the medical review.
- **Meeting voices are still template lines**, with a few variants per matter. Over long careers the phrasing repeats, although the matters themselves change.
- **Facility reviews measure noisy numbers** over short windows. "No measurable difference yet" is common, which is realistic but not always satisfying.

---

## Round II — Autonomous departments and institutional capability

**Principle:** a competent department reduces the chairman's workload. Departments plan and start routine work themselves. The chairman sets authority, priorities and money, takes strategic decisions and judges results.

**What changed (same block, `THE CLUB AT WORK (II)`):**
- **Autonomous planning (`cwPlan`)**: each department starts work from real needs:
  - Recruitment: squad needs, adapting to the market and Finance.
  - First Team: individual programmes.
  - Academy: local scouting.
  - Medical: long injuries, crowded treatment room, repeat injuries.
  - Finance: forecasts and wage reviews.
  - Commercial: prospects.
  - Operations: inspections only after condition has changed.
  - Community: school and junior-club relationships, volunteers, supporters' forum.

  Memory (`known`) and back-off stop repeated, identical work.
- **Authority**: reuses the existing Free hand / Consult setting (`my.auto`) and department funds (`governanceAllowance`). With a free hand, heads sign realistic players or repair facilities within limits. Otherwise they escalate a request with a deadline and a default. Departments without a head (covered by the manager or chairman) have no delegated authority.
- **Shared capacity (`cwUnits` / `cwAllocate`)**:
  - Each person has limited time, minus routine duties. Specialists count fully on matching work.
  - Parallel assignments split one person's time, so capacity is never multiplied.
  - The chairman's share counts towards the existing office workload (`officeLoad`).
  - Staff departures hand work over. Passive reviews use no capacity.
  - Persistent shortages lead to a request to expand the department (`setDeptLevel`).
- **Recruitment**:
  - Searches run in stages: a broad look, then second looks at a narrowed list.
  - Each candidate is assessed separately as good / suitable / affordable / available / realistic, with an explanation, a rating range and scout disagreement.
  - If the market is unrealistic, the search switches to free agents and local amateurs, who play for expenses through the unpaid squad route.
  - Approaches are revalidated at the moment they are made, through every existing finance safeguard.
- **First Team**: training reports show progress against expectation per player ("ahead / behind / on course / too early to tell"), coaching effectiveness against a typical club, and "what would help the coaches most", calculated from the engine's development formula. They also list new signings and availability.
- **Finance**: forecasts with an uncertainty band. The horizon is 10 weeks for a founder and 26 for a professional. A predicted reserve breach comes with responses (wage freeze, sponsor push, wage review, accept), and a track record shows how often Finance was right.
- **Medical**: recovery plans that genuinely shorten injuries, and prevention programmes through the existing boosts.
- **Community**: persistent named relationships that fade without contact. Partner junior clubs refer youngsters; volunteers help maintain facilities.
- **Commercial**: prospects go into the existing commercial pipeline, without duplicates; larger companies are only reachable with a professional department.
- **Academy without facilities**: youngsters stay with partner clubs or train as amateurs from sixteen, instead of being placed in an academy by a data flag.
- **Meetings**: held in weeks 2, 18 and 34, or called by the chairman or requested by staff. They deal only with strategy (who plays a position: sign, promote or both; whether to invest), plus open escalations. Decisions become **commitments** with an owner and a deadline, which are later marked delivered or missed.
- **Investment reviews**: each facility is judged on its purpose:
  - training: progress against expectation;
  - academy: academy development;
  - medical: new injuries plus length per injury;
  - stadium: utilisation plus gate receipts;
  - shop and hospitality: their income.

  Reviews say when evidence is insufficient, when circumstances changed, or when the purpose has not arisen. They are deduplicated.
- **Validation**: no double repairs; a construction start is checked; requests cannot be resolved twice; stale candidates are not approached.
- **UI**: Club → Work shows Needs your decision, the planning table with commitments, and department tiles with workload bars. Each department page gets its own panel: recruitment funnel, forecast chart, treatment-room timeline, pipeline stages, relationship pips, facility condition and "what would help".

**Tests run before the release:**
- `tests/work.cjs`: 43/43.
- circle, traditions, town-council, narrative, ux12 and headless pass. ux13 (5) and narrative-scenarios (1) failed already on main.
- Capacity comparison over 40 weeks: manager only 2 searches; one scout 10; head + 3 24; mature department 40.
- 5-season strategy runs with no errors.

**Not done (left to the project owner's own testing):**
- Investment comparison runs.
- 10- and 25-season analysis.
- Browser screenshots of the new UI.
- Human playtesting.
