# club/ — playable chairman prototype

You are the elected chairman of 1874 Northwich (English tier 8, fan-owned). Time runs on by itself, a day at a time, and pauses when a matter needs you. Twelve departments run the club; their heads report to your inbox. You staff them up, build what they need, sign the players they find, set policies, raise money and answer questions. You lose one way: the members vote you out (the AGM every summer, or an extraordinary meeting when trust reaches 0).

Design: [docs/proposals/CLUB_V3_DEPARTMENTS.md](../docs/proposals/CLUB_V3_DEPARTMENTS.md) (v3, current) and [docs/proposals/CLUB_BUILDING.md](../docs/proposals/CLUB_BUILDING.md) (building).

## Run

Open `club/index.html` through any static server from the repository root (it loads `../engine/*.js` and `../play/england.json`), or build the single file:

```bash
node club/build.cjs
```

That writes `club/dist/Northwich-Chairman.html` (about 7.8 MB, everything inline: page, engine, world boundary, club layer, English data). `club/dist/` is not committed.

Saves go to IndexedDB (the world is about 30 MB of JSON), every 14 game days and at every pause.

## What the player sees (v2, after owner feedback 19 Dec)

The first version read like a data sheet and hid what you could do. v2 is built as a game:

- **The ground is the home screen**: an illustrated plan of the ground. Buildings change as you upgrade them (trestle bar to clubhouse to terrace, burger van to kiosks, 2 to 5 turnstiles, LED lights glow, a 3G pitch, roofs on stands). The crowd you drew last match sits in the stands. Red ! marks a bottleneck; an orange hammer shows work in progress with days left.
- **Every choice shows its effect before you make it**: euros per home match, fans served, weekly income, upkeep, volunteer jobs, members' trust per month, payback in seasons. `FrontOfficeClub.preview()` runs the game's own sums on a temporary change and undoes it, so the preview is what will happen at today's crowd.
- **"Needs you"**: the biggest problems right now (bar too small, queues, worn things, money, nothing being built), each with a one-tap fix (`advice()`).
- **Build menu**: every building as a tile (matchday, ground, club and community), so it is clear that much more than the stadium can be built.
- **Matchday**: each match is replayed from the engine's own events (goals, scorers, injuries); after a home match you get the takings, what was missed and the fix.
- **People who address you** (volunteer coordinator, county FA, a businessman, supporters) come as cards; every answer shows its consequences.
- **Members tab**: the re-election gauge (50% needed), why trust moved (with the real reasons), what the club is becoming.

## v3: departments and inbox first (owner decisions 19 Dec)

The owner found v2 too thin (only the ground could be built, departments did not exist) and the UX inefficient. v3:

- **Inbox (home).** Matters that need the chairman: the engine's own desk (signings the technical director proposes, contract renewals, loans, sponsor offers, ticket and infrastructure proposals, finance proposals, stakeholder questions, the board's season target, the AGM direction) and the club layer's own questions (volunteers, the county FA grant, the backer). Every option is one tap; engine answers go through `world.apply`. Below: what the staff noticed (one-tap fixes) and reports (match reports, a monthly digest from the heads of department, the engine's department reports).
- **Club.** The growth loop (results → crowd → money → people → facilities → players), each link measured from the world, with the weakest one named. Then twelve departments: technical, first team, scouting, youth, medical, women and girls; commercial, media, ground and matchday, members and town, volunteers and people, finance.
- **A department page**: its head (the engine's own person for eight of them), what it is doing, facts, what needs attention, decisions (who decides, the squad need by line, recruitment direction, youth curriculum, replace the head from the engine's market, hire a head coach, ticket prices, policies, share issue, campaigns, teams), its buildings (the v2 ground plan and build sheets now live under Ground and matchday, Commercial, First team, Medical, Youth, Members), and a staffing ladder: volunteers → part-time → full-time → head and staff, each with wages and a preview.
- **What staffing does.** First team, technical, scouting and medical staff raise the engine's own `c.staff` qualities (training, scouting, injuries and recovery), added as a difference and removed exactly when cut back. Youth part-time is the engine's academy specialist; more raises the youth coach. The other departments change the club layer's sums: commercial (bar manager, bookings, shop, evening bar), ground (wear, overhaul cost, build time), volunteers (recruiting, morale, a paid matchday crew), members (member growth, trust), media (reach → members, shop, share issues; softens bad news in the members' month), women and girls (how many teams can run), finance (the bank's lending line, grant bids, share issues). A hire starts ten days after the advert; recruitment costs two weeks' wages.
- **Women and girls** (new state): girls' teams and a women's first team need pitch hours; what the club's pitch cannot give is hired from the council at €35 an hour. Players pay subs. Teams bring members and volunteers and help grant bids. No women's matches are simulated: there is one football engine.
- **Media** (new state): reach, grown by staff, wins, crowds and campaigns.
- The technical director now **asks** before signings (the owner's decision: the chairman sets the need and signs the deals). The engine's season squad conference (board mandate) is not shown yet.

## How it is built

- **One engine.** Matches, attendance, gate, ticket prices, stands, facilities (training, medical, academy, community …), the board objective, confidence and the engine's own AGM all stay in `engine/engine.js`, reached through `engine/world.cjs`.
- **`engine/club.cjs`** is a layer on the same world state (`world.ops`), not a second simulation. It adds what the engine does not model: bar, kiosk, shop, turnstiles, floodlights, pitch, function room, solar roof; volunteers; members; grants, bank loans and community share issues; the matchday ledger; the days between matches; identity tallies; people who address the chairman.
- **One clock.** One tick is one day. In the daily summer the engine steps every day; in the season the club layer steps the engine whenever the engine's next calendar date has come (`E.calendarDate(year, calendarTick+1)`), so matchdays fall on the engine's own dates.
- **One ledger.** Club income and costs go into the club's engine cash (`c.finance.cash`).
- **One trust number.** Members' trust is the engine's owner confidence. The club layer moves it with a monthly members' view (with its reasons shown), project openings and first-time moments; the engine moves it with results and the season objective.
- **Engine changes (deliberate, tested):** the chairman is no longer limited to two concurrent projects (`projectQuote(c,type,limit=2)`; `invest` passes `Infinity`; `estateQuote` is uncapped for the owner's club; AI clubs and staff proposals keep the cap). `shiftConfidence` and `endTenure` are exported. `tests/engine-data.test.cjs` was updated for the cap and `tests/club.test.cjs` covers it.

## Tested (19 Dec 2026)

- `tests/club.test.cjs` passes (about 2.5 minutes): project cap for chairman vs AI; summer clock; determinism; projects paid as they go and opening; work stopping when cash runs out; bank refusal; grant as contingent money; matchday ledger traced to the engine's gate and attendance; identity tallies; answering a question; three bots over two seasons.
- Three bots, two seasons each, seed 17: **absent** (does nothing) is not re-elected after season 2 (43%); **steward** (builds within its means, share issues, community pitch, thanks volunteers, declines the backer) is re-elected both summers and ends at trust 100; **dictator** (rents the pitch out, high prices, patch maintenance, borrows, sells to the backer) survives with trust 54 and loses about 12% of members.
- Full suite (19 Dec): 13 of 14 files pass. `engine-data.test.cjs` fails because `data/world.json` is missing (it failed the same way before these changes).
- Browser (Playwright, Chromium) at 390 px and 1200 px: new game, building from the ground plan (stand roof, 3G grant, training facility), about 200 days at top speed with pauses answered, all five tabs, reload and continue from the save. No page errors, no sideways scroll.

v2 checks (19 Dec): `tests/club.test.cjs` passes, now including previews (they leave the world unchanged, show the bar's matchday gain) and advice. Browser at 390 px and 1280 px: start, tap the bar, build, every tab, 110 days at top speed with match replays and questions answered; no page errors, no sideways scroll.

v3 checks (19 Dec): `tests/club.test.cjs` passes with a new block: twelve departments with heads, the TD asks first, a staffing preview leaves the world unchanged, a part-time physio starts after ten days and raises the engine's medical quality by exactly 5 and cutting back removes it, a girls' team needs two pitch hours and a volunteer organiser cannot run a third team, v2's bar manager is commercial staffing, the board's target arrives in the inbox and the answer is recorded as an engine decision, the growth loop and the monthly digest exist. Browser (Playwright) at 390 px and 1280 px: inbox, club, five department pages, a hire, a build sheet from a department, 120 days at top speed answering the inbox; no page errors, no sideways scroll. With the engine's questions no longer wrapped by the club layer, the dictator bot (who never answers them) now ends season 2 with trust 0 instead of 54.

## Technical director's room (19 Dec, owner: "per department, more visual and playable; start with technical")

Club → Technical opens a room instead of a list page. Everything comes from `club.technicalRoom()`, a read of the engine state (lineup, squad plan, recruitment desk, contract plan, scouting); answers go through `world.apply` as before.

- **Hero**: the director as a badge with planning / negotiation / development bars, employment and philosophy.
- **Squad**: a pitch with the coach's eleven (shirt number, rating badge, red ring when the contract ends within a year, injury cross). Each line (goalkeeper, defence, midfield, attack) is a card: our starters against the league middle, rank of 22, the engine's role percentiles against the target, the bench, the director's priority, and "Strengthen" (a sporting review the director may push back on). Tap a player for a player card (skills, contract, season, follow).
- **Transfer hunt**: the five club directions as cards, a five-step track (need, scouting, proposal, deal, signed) and the candidates as player cards with rating, fee, wage, cost per year, gain over the player they replace and what the scouts have seen. "Sign" appears when the director has a proposal.
- **Contracts**: wage bill against room, renewals waiting, and a column per year of who runs out.
- **Office**: who decides (ask me / delegate), director-coach fit, other directors to appoint, staffing ladder.

Checks: `tests/club.test.cjs` adds a room block (eleven starters across four lines, each line ranked, every player once on the contract timeline, five directions). Browser (Playwright) at 390 px and 1280 px after 55 days: every room tab, a player card, Strengthen; no page errors, no sideways scroll; screenshots reviewed. Not tested: played by a person; a full signing from proposal to arrival through the room in the browser (the engine path is the one the tests already cover).

## A room for every department (19 Dec, owner: "apply this logic to all departments")

Every department now opens as a room like the technical director's: the head in a coloured header (skills where the engine has them), tabs to play in, and an Office tab last (who decides, replacing the head, buildings, a staffing track and ladder). The figures come from `club.deptRoom(game, key)`, a read of the world state.

| Department | Tabs |
|---|---|
| First team | Matchday (next match, form, position, strength, training bonus, top scorers) · League (table with the board's target line) · Coach (your coach card, coaches to hire as cards) |
| Scouting | Watchlist (every player a scout follows, with confidence and outlook from the engine's reports) · Scouts (the network as cards) |
| Youth | Academy (curriculum cards, under-18 player cards) · U18 league (table, results, academy stories) |
| Medical | Treatment (fit-to-play gauge, engine medical quality, injured players on beds with weeks out) |
| Women and girls | Teams (team slots up to the organiser's limit, add a team in one tap, found a women's team) · Pitch time (hours needed, own pitch, hired) |
| Commercial | Matchday (what each outlet took last home match, sales missed, service) · Sponsors (contracts as cards) · Prices (ticket and bar price cards with previews) |
| Media | Reach (gauge to the next milestone, reach funnel, campaign) · Headlines |
| Ground and matchday | Ground (the illustrated ground, condition of every building) · Grading (checklist gauge) |
| Members and town | The vote (re-election gauge, trust, why trust moved as +/- bars) · Identity (what the club is becoming, your seasons) |
| Volunteers | Rota (matchday jobs filled vs needed, morale, volunteers' evening) |
| Finance | Money (bank, commitments, debt, a normal week as bars, loans) · History (net per week and per home match from the club's books) |

Checks: on the owner's instruction no test suite and no screenshot review was run. One short browser check at 390 px after 75 days opened every room and every tab: no page errors, no sideways scroll. `deptRoom` was called once for each department without errors. Not tested: `tests/club.test.cjs` and the full suite after this change (the owner runs them); how the rooms look (not reviewed); played by a person.

## At work, transfers and the monthly meeting (19 Dec)

Every room opens on **At work** (current jobs with progress, then a dated logbook). The technical room has **In & out** (transfers from the engine's log, players released, league moves) and each move touching the club becomes news. A **monthly meeting** opens in the inbox every month: heads round a table, one line each, then the agenda (open desk matters and staffing requests). See step 3 in `docs/proposals/CLUB_V3_DEPARTMENTS.md`.

Checks: on the owner's instruction no test suite and no screenshot review. One short browser check at 390 px after 75 days: every room and tab including technical opened, the meeting opened with four agenda items and closed; no page errors, no sideways scroll. Not tested: the test suite; a transfer window with signings (only sales from the engine's opening moves were seen); how it looks; played by a person.

## Running the club (20 Dec)

The chairman no longer approves staff. He sets a season budget plan and a budget per department, a mandate per head, backs or warns or replaces heads, settles collisions at the monthly meeting and keeps a board majority. Heads staff and act within their budget and mandate themselves, remember what the chairman did, and resign when trust runs out. Details and the numbers: `docs/proposals/RUNNING_THE_CLUB.md` ("Built").

Checks: no test suite and no bot test run (owner's instruction). One browser check at 390 px: no page errors, no sideways scroll. Not tested: whether a steward beats an absent or dictator chairman under this model; balance; played by a person.

## Budget planner (20 Dec, owner: "more fun, interactive and visual, per department, with advice and pros and cons")

The season plan opens a planner instead of three buttons. Per department: a four-step budget track (what each step buys, what it costs a year, what happens without it), the head's advice with his argument (★, from the department's status, its target and the head's agenda), and his trust. On top, live: the plan's weekly cost against what the club earns after players and upkeep (an estimate from the engine's season revenue), a stacked bar per department, how long cash lasts if it runs short, and presets (lean, balanced, ambitious, what the heads advise). Approving gives heads who got what they advised +3 trust and the others −2 (−6 below what they already spend). Also reachable from the club screen.

Checks: one browser run at 390 px (open, a step, the advice preset, approve; no errors, no sideways scroll; screenshot looked at). No test suite.

## Mandate planner (20 Dec, owner: "do the same for the mandates")

After the budget plan, a mandate planner arrives in the inbox (also on the club screen and in every office). Per head and per frame choice: option cards with what it does (✅) and what it costs (⚠️), taken from the actual effects in the club layer and engine; ★ marks the head's preference, "now" the current setting, and his agenda is quoted. On top: number of changes and the trust each costs or gains (±3 against or with his wish), presets "what the heads prefer" and "keep as it is". The office tab shows the same cards and changes a single mandate at once. Also fixed: every action toast read "Work has started" (operator precedence in `label`).

Checks: one browser run at 390 px (budget plan, mandates card, a card, the preset, set; an office mandate); no errors, no sideways scroll; screenshot looked at. No test suite.

## Dossiers and people matters (20 Dec, owner: "again only financial items, and no screens with context")
Every decision that is not routine now opens a **dossier**: the situation (numbers, bars, a verdict), who thinks what (each person with their trust in you, a quote and what they want), your options with what each changes and what happens next, and how it came to this. Inbox and meeting show a short card that opens it.

New matters grow from the club's state (`govCases` in `engine/club.cjs`, stored in `ops.gov.cases`, answered with `{type:"case",id,choice}`; no answer by the deadline means the last option):
- **Members' motion**: cap ticket prices (supporter sentiment low), girls' teams first on the pitch (girls hire council pitches), lower bar prices (high prices), consult members (members' trust low). Accept binds the policy for a season (mandate locked); oppose goes to a vote; promise to look at it.
- **The schools ask for pitch time** when community hours are low. Yes adds four community hours and lowers rent, and raises the council relationship.
- **Clashes**: bar volunteers vs the paid bar manager (volunteer morale low); the groundsman vs the girls (pitch worn, two or more girls' teams). Resting the pitch lowers wear for six weeks.
- **After a losing run**: back the coach, demand improvement, say nothing.
- **A board member questions your direction** (support below 45): meet, give a portfolio, confront, ignore (below 30 he resigns).
- **A bigger club wants your coach** after a good run: give him a say in signings, tell him he is wanted (stays if his trust is 60+), let him go (a successor from the engine's coach market; if the club cannot afford one he stays, unhappy).
- **A young player behind on his development plan** (engine pathway): ask for the engine's development review, or leave it to the coach.

**Fair accountability.** `diagnose(s,k)` says whether a missed target is in the head's hands: the bar's capacity below the crowd is not the commercial manager's fault (option: approve a bigger bar and back him); no transfer hunt running means scouting has nothing to report on; patch-and-mend maintenance is your mandate; the coach's league position follows the squad strength. A missed target outside his hands does not count towards "missed twice"; warning him for it costs −9 trust instead of −4; replacing him costs members' trust −1.

The "Your staff noticed" building and money advice is gone from the inbox; it stays in the department rooms, with a count and a link in the inbox.

Tested: `node --check` on both files; one browser run at 390 px over about 200 days: schools, losing-run and youth dossiers appeared, the dossier opened and an option was chosen, no page errors, no horizontal scroll. Not seen in that run and not tested: motions, clashes, board dissent, coach poaching, the performance dossier. Not run: the test suite and the three-bot test (owner's instruction).

## Polish pass (20 Dec, owner: "first make everything we have better and more playable")
From a 130-day playthrough at 390 px:
- **Every decision is a dossier.** The engine's own questions now open the same context screen as the club matters: signings, the season target, building proposals, grants, money requests. Views such as "Finance (name): …" become people with their trust and a quote. Scout certainty is shown as bars. The season target shows squad strength, the board's target, and per option the trust change now plus the reward and penalty factors from the engine's `ambitionOptions`.
- **Signings are delegated by default** in new games. The technical director signs within budget and profile (`E.setDepartmentAuthority(s,"technical","delegate")` at the start of governance). The mandate can be set back to "ask". Existing saves keep their setting.
- **Fixes:**
  - the header showed "#1 of 22" before any league match; it now shows "—, no league match yet";
  - the scouting work board showed raw opening ids; it now shows "a player at <club>";
  - routine engine lines (payroll settlement, summer progress review, the weekly department report) are hidden from the reports feed.

Tested: `node --check`; browser runs at 390 px. The season-target dossier was opened, and no plain button cards were left in the inbox. No page errors. Not tested: the test suite and the bot runs (owner's instruction); a signing dossier in a game where signings are set to "ask".

## Bottlenecks, money, matches and the climb (20 Dec, owner: "tackle what you saw")
- **Matchday bottleneck dossier.** When the bar loses €250 or more a home match, or the turnstiles queue, the commercial or ground head brings a dossier. It shows fans per match, how many were served, the loss per match, the next two building levels with what each recovers per match and its payback in home matches (best value marked), cash against the floor, and the finance director's view. Options: build either level from cash, build the best one with a bank loan (when the bank says yes), or not now (it returns after six weeks). Takings come from `takings()`, costs from `quote()`.
- **Money runway.** Cash is logged weekly (`gov.cashLog`). The header shows the weekly trend under the cash ("−€1,079/wk"). When cash would hit the floor within 14 weeks at that rate, the finance director brings a dossier: cash, the weekly trend, weeks to the floor, department budgets. Options: lean budgets (the existing plan), raise bar and ticket prices (members' trust −1), or accept it.
- **Matches stand out in the reports.** Each match is a score card: W/D/L colour, a big score, home or away, crowd and takings, and the chain of what went wrong at the ground.
- **The climb is visible.** The league tab shows the ladder of tiers with yours highlighted, points to the play-offs or promotion, and points above the drop. Promotion, play-off and relegation rows are marked. The zones follow the engine's `movement()` rules for England (tier 4+: one up directly, play-offs 2–5). The number relegated is derived from the leagues below, so it can differ by one from what the engine settles at season end.

Tested: `node --check`; one browser run at 390 px: the runway, schools and bar dossiers appeared, the bar dossier opened and a build started, and the league ladder rendered. No page errors. Not tested: the runway dossier's options; the turnstile dossier; the test suite and the bots.

## Why no scouting? (20 Dec, owner question)
The scouts only watch players the technical director asks about. Once his hunt is "approved" (he has chosen a player), scouting has nothing to do. The signing then waits for money or the window, and nothing said so. Now:
- the technical director's work board names the chosen player and what the signing waits for: money (fee against cash above the floor, or how far cash is below the floor), the window, or your answer;
- the scouting board explains why nobody is being watched ("the hunt for defence is done … scouts wait for the next hunt"), and lists only live assignments;
- scouting is no longer judged on its target while no hunt is in the scouting phase.

Tested: `node --check`; a node run of the work boards in both states. Not tested in the browser.

## Scouting always on, and a cash forecast (20 Dec, owner: "scouting is an always-on concept" and "a projected view based on income")
- **Scouting never stops.** Every week (`scoutAlwaysOn`), idle scouts get assignments through the engine's own `requestScout`:
  - the best player at the next two squad-plan needs, in tiers one up or down and better than our weakest player there;
  - a free agent at a need;
  - every other fortnight, a young talent (20 or younger).

  The technical director's hunt keeps first call. While it is scouting, one scout stays free for it, and if a hunt candidate has nobody watching, an always-on assignment is handed back. The work board shows why each player is watched ("Next need: defence", "Free agent: attack", "Transfer hunt"). Free agents are named.
- **Cash forecast to the end of the season.** This is an engine change, deliberately additive: `clubBudget` now also returns its week-by-week `series` (cash, home matches per week), `perGate`, `weeklyIncome` and `weeklyExpense`. Nothing in its existing results changes. Test: `tests/finance-forecast.test.cjs` checks that the lowest point of the series equals `minimumCash` and that home matches are placed in weeks.
  - The club layer's `forecast(game)` adds its own flows on the same weeks: matchday takings at today's crowd on home weeks, rent/hall/evenings/fees, department wages, upkeep, club loans, and building still to pay.
  - **Finance room, new "Forecast" tab:** a line chart to season end with the cash floor and home matches marked; cash now, lowest point and date, season end; and a breakdown of the rest of the season (gate money = home matches × gate, bar and kiosk, sponsors, rentals, player wages, staff, upkeep, loans, building).
  - The finance director's work board shows the forecast in one line.
  - The money dossier now opens when the forecast goes below the floor within 12 weeks, and shows the chart.
  - Not in the forecast: cup runs, transfers, new sponsor deals.

Tested: `node --check`; `node tests/finance-forecast.test.cjs` (passes); a node run of 120 days showing scouts busy all summer and the TD's hunt taking over in September; one browser run at 390 px of the forecast tab and the scouting room, with no page errors. Not run: the rest of the suite, the bots.

## Binding and the match week (20 Dec, owner: "Bouw in die volgorde", proposal `docs/proposals/BINDING_AND_MATCHWEEK.md`)
1. **Faces and the squad wall.** `club/people.js` draws a deterministic portrait from a player's id, age, nation and shirt number; staff and fans get their own style. The technical room's squad tab shows the whole squad as a wall of faces with a one-line role ("Top scorer · 9 goals", "Academy · 18", "Contract ends this summer"). A player page tells his season from the match history (goals, assists, injuries, signing).
2. **The match week (new Match tab).** From `C.matchWeek(game)`:
   - Build-up: both crests, ranks and form, expected crowd against capacity, their danger man, our in-form players, who is out, and the likely eleven on a pitch.
   - Full time: score, scorers with faces, table move, crowd and bar takings, man of the match and a mark for every player. The mark is the club layer's reading of the engine's events (6, plus goals, assists, a clean sheet for keepers and defenders, and the result); the engine has no player ratings per match.
   - The live replay shows our scorers' faces.
3. **Stories, the paper and the honours board.** After each of our league matches, `storyMatch` keeps threads in `world.ops.stories`: debuts and first goals of kids, droughts (five games without a goal for a 3+ scorer) and their end, injuries and comebacks, unbeaten and winless runs, record wins and crowds, the scoring race, a new signing off the mark, 50/100/150 games. The strongest beat leads a weekly front page of **The Weaver Chronicle** (a fictional local paper; the proposal said "Guardian", renamed because the *Northwich Guardian* is a real paper). Club records (goals and appearances for the club, biggest win, heaviest defeat, record crowd, longest unbeaten run) and each season's finish and top scorer collect on the honours board in the League tab. Counted from the player's first match as chairman.
4. **The compact home.** Three tabs: Club, Match, League. Club shows the identity crest card (with the identity tallies), the paper, the next match, your decisions as chips (dossiers, meeting, budget, mandates; other questions stay as cards), the twelve departments as an icon grid, budgets/mandates/board, this week's five reports and the growth loop folded away. The old inbox list is behind "All reports".

Tested: `node --check` after each step; node runs of `matchWeek` (80 days) and of stories/paper/honours (220 days); one browser run at 390 px per step (Match tab, League tab with honours, Club home), no page errors. Not run: the test suite, the bots. Not done: stories about the chairman's own decisions; the identity crest does not yet change shape, only its label and bars.

## The climb, the promise, the factions and chairman XP (20 Dec, owner: "Spel voortgang"; step 1 of `docs/proposals/MAKING_IT_A_GAME.md` §6.7)
- **Four factions** (`world.ops.factions`): the Old Guard, the Families, the Young Fans, Town Business.
  - **Vote share.** Each holds a share of the AGM vote: a base share, shifted by the club's identity tallies (prudence → Old Guard, community → Families, football → Young Fans, commercial → Business).
  - **Mood.** Each week a faction's mood moves 15% toward what it sees in the club. Every reason is named and scored (`factionWhy`):
    - ticket policy;
    - rank against the board's target;
    - form;
    - cash against the floor, and debt;
    - community hours and girls' teams;
    - signings;
    - how full the ground is;
    - the pitch;
    - how professional the commercial side is.
  - Match results nudge the Young Fans (±2) and the Old Guard (±1).
- **The season promise.** In the summer the club secretary brings a dossier. You promise one of five things, each to two factions; the default is no promise.
  - **The five promises:**
    - play-offs or a top place;
    - supporter-price tickets all season;
    - +20% members;
    - more cash at season end;
    - league minutes for N players aged 19 or under, where N = under-19s in the current eleven + 2.
  - **Making it:** the factions you address gain +6 at once; the others lose 2. Promising nothing costs everyone 4.
  - **The tracker** sits on the Club screen. Raising ticket prices during a price promise breaks it at once.
  - **At the AGM:** a kept promise gives the addressed factions +15 and the others +5. A broken one costs them −20 and the others −8.
- **The AGM vote is now per faction.** Each faction's yes share = 18 + 0.8 × (half members' trust + half that faction's mood). Re-election is the vote-weighted sum; before, it was 18 + 0.8 × trust. The engine's own stakeholder vote (fans, staff, board) is unchanged. The season-end report lists each faction's vote.
- **Chairman XP** (`world.ops.chair`) comes from outcomes only:
  - promise kept: 100;
  - promotion: 200;
  - beating the board's target: 50;
  - re-election: 30, or 50 with 70% or more;
  - a faction's mood crossing 70: 25, once per season;
  - a player aged 19 or under making his league debut: 15;
  - a record crowd after the first season: 10.

  Level L is reached at 50·L·(L+1) XP. Each level gives a trait point. Traits are step 2 and not built: the points are kept, not spent.
- **The climb.** A pyramid card shows the Football League, the National League, the tiers up to ours, and the tier below, with our place and the gap to the play-offs or promotion. It is built from the engine's leagues.
- **On the Club screen:**
  - the chairman level ring is on the identity card; tap it for the chairman page (XP log, promises, what each faction sees);
  - the promise tracker;
  - the following, with the AGM vote today;
  - the climb.

Tested: `node --check`; a node run of 420 days. In that run the promise case opened on day 2; the kids promise was kept; there were level-ups; re-election came at 74% with the per-faction votes; the second summer's case closed by default. One browser run at 390 px. Not run: the test suite, the bots, the skill test. Balance is first-pass: in the node run, the Young Fans fell to 24 in a losing autumn and recovered to 74.

## Release track (26 Dec, owner: "the blueprint leads; a working game, production ready; depth later")
Synced with `play/northwich-politics` (8c99f3a5) and `main`.

**Decision integrity** (the four failures in `design/CHAIRMAN_FUNCTIONAL_AUDIT_2026-12-25.md`):
- **Binding motions hold on every route.** One guard (`bound`, `guardPolicy`, `guardTickets`, `setTickets`) covers bar, pitch and tickets on the policy, mandate, case, promise and engine ticketing paths. Locks expire by day, and an expired lock lets a motion return.
- **A mandate plan is all or nothing.** The whole plan is validated before any change.
- **Approving an unknown candidate throws** before any trust or memory changes. The technical director's "against my advice" memory is written only after the signing call succeeds.
- **The coach option now promises what it does** ("Promise him a bigger role"). It no longer offers a recruitment right that nothing enforces.
- **A failed development review no longer moves trust.**

**Release build:**
- The start screen shows a build label (git hash and date).
- `club/build.cjs` works again with the current client: styles, art, the world and club modules and the data are all inlined.
- `release.html` is regenerated.

Tested: `node --check`; `node tests/decision-integrity.test.cjs` (new, day-zero fixture, 4 checks pass); one static browser load of the single-file build at 390 px (start, Office), with no page or console errors. Not run: the rest of the suite and any simulation, by the owner's instruction.

## Office follows the blueprint (26 Dec, owner: "the menus make no sense; use the blueprint to make the game playable through the UI")
- **Office** (`office()`) is built around the blueprint's three questions:
  - **What you are aiming for:** the board target and our position, the season promise and its progress, the club direction and its first target, and the re-election forecast with the weakest faction.
  - **Since last week:** cash and vote change this week, cash now, our results, and up to four events from the last seven days (routine payroll and meeting lines are filtered out).
  - **Look into now:** decisions waiting for you, the weakest line of the squad, the season's lowest cash point against the reserve, the unhappiest faction, and the existing next-move suggestion.
- **One action bar** sits above the navigation and always says what happens next.
  - **Pre-season:** the bar walks through the blueprint's opening loop (season target, budget plan, mandates, club direction, season promise) with a counter. "Play on" stays available underneath; heads use their own judgement for anything left open.
  - **A deadline:** "Decide: …", plus "Leave it to the club and play on" when it is not required.
  - **Otherwise:** "Play on to <date> · <opponent>", or to Sunday.
- Line icons replace emoji on Office. Matchday phases (preview and full time) keep their existing screen, and the 7-day strip with "Review" is no longer on Office.

Tested: `node --check`; one browser load at 390 px of the day-zero Office, and one tap on the action bar opening the season-target decision. No page errors. No simulation run.

## Continue and the weekly report (26 Dec, owner: "a fixed next-week / continue button, as in Football Manager, and a weekly report; start simple")
- **A fixed Continue button** sits top right in the header on every tab.
  - It plays on to the next stop: a match, a required decision or Sunday. It uses the existing `chairStep("continue")`, so the calendar and the match queue are unchanged.
  - A required decision turns it amber ("Decide") and opens that decision.
  - A match day turns it into "Kick off".
  - A deadline that is not required is left to the club, with a toast that says so.
- **The weekly report** opens each Sunday: cash, vote and league position for the week, results, what happened (department reports, filtered for routine lines), what needs you, and a Continue button.
- **Office** no longer has its own action bar. Pre-season setup is a checklist on Office instead (season target, budget, mandates, direction, promise). Anything left open is decided by the heads.

Tested: `node --check`; one browser run at 390 px: start, one Continue press to Sunday 5 July, the weekly report opened, no page errors. No longer simulation.

## Stuck departments come to the chairman (26 Dec, owner: "it says nothing is possible, but nobody comes to me and no clear solution is offered")
- **A new dossier kind, `stuck` (`engine/club.cjs`: `stuckNow`, `stuckDossier`).** When a head cannot do his job, he brings it to you as a dossier with real ways out, instead of only logging a blocker. The check runs daily, with at most one open per situation and a 21-day cool-down.
  - **Recruitment blocked** (no affordable improvement within cash or the wage budget). The technical director offers:
    - give him the full wage room (payroll mandate);
    - look for younger, cheaper players (recruitment profile, unless the members locked it);
    - strengthen another line instead (a sporting review of that line);
    - leave it.
  - **Building stopped for lack of cash.** The head of ground offers:
    - lean budgets;
    - put the project on hold;
    - wait for the money.
  - If you do not answer, the last option happens at the deadline. Answering with a way out earns the head's trust; leaving him stuck costs a little.
- **Extended (same day)** to every blocker the game raises:
  - **Recruitment, no money:** wage room, cash above the reserve, or a target that is no longer affordable.
  - **Recruitment, market** (no eligible target for the profile). Options: widen the profile two ways (unless the members locked it), another line, or keep looking quietly.
  - **Hiring blocked by the cash reserve** (any department, the day it happens). Options: raise bar and ticket prices, pause the hire for four weeks, or wait.
  - **The infrastructure plan has no funding.** Options: lean budgets, raise prices, or wait.
  - The finance reserve gap is already covered by the existing runway dossier.
- **On the Deals tab,** a blocked search no longer says "Stuck. Free wage room…". It says the director has come to you, with a "Hear his proposals" button that opens the dossier.

Tested: `node --check`; `tests/stuck-dossier.test.cjs` (4 checks, incl. widening the profile and raising prices on the day-zero fixture: the dossier appears in the inbox, more wage room changes the mandate, hold really holds the project) and `tests/decision-integrity.test.cjs`. Not tested: that the trigger fires at the right moment in a played season (no simulation run), the full suite.

## Match report and monthly meeting (26 Dec, owner: "why 'upgrade the bar' after a match?" and "a monthly meeting must let us do something")
- **Match report:** no more build buttons ("Upgrade the bar", "More turnstiles").
  - The bottleneck is shown as evidence, with the head who owns it (commercial for bar and food, ground for the turnstiles). It says he will come with a proposal; the existing bottleneck dossier is that proposal.
  - Other advice (wear, volunteers) is no longer shown after a match.
- **Monthly meeting:** every head at the table now has actions under his report.
  - **Hear his proposal:** shown when he has an open dossier, such as a stuck transfer search.
  - **Otherwise the fix for the cause he names:** when he misses his target and `diagnose()` finds a fix (e.g. "Approve a bigger bar").
  - **Back him or press him:** when he is missing his target or blocked.
  - **Thank him:** when he is on target.
  - Backing or pressing lasts four weeks and is shown on his card. `meetingView` now carries `fix` per report.

Tested: `node --check`; a day-zero check with a hand-made meeting (the technical director is red without a fix, commercial is red with a fix, and "back" records the backing). Not tested: the meeting in a played season, or a browser render of the meeting sheet.

## Applying the build prompt (26 Dec)
- **No dead ends.** Every "stuck" card on a department's At work tab now names who handles it and where you can act:
  - "<head> has a proposal ›" when he has an open dossier;
  - otherwise "<head> works on it within your frame · Change his frame ›", which opens his Office tab.
- **Injuries are no longer "stuck"** for the first team; the medical team treats them.
- **Office stays Office around matches.** Preview and full time no longer swap Office for the old football-meeting screen (the "Football meeting · week 2" screen from the owner's screenshot). The match runs from Continue / Kick off. The TD meeting stays on the Football tab. The unused `officeAction` bar was removed.

Tested: `node --check`; one 390 px browser run (start, Continue, weekly report) with no page errors. No simulation.

## The game layer: bets, the town, the chairman (26 Dec, owner: "it feels like an empty shell; I want a real game")
Built from the owner's own description in `docs/proposals/MAKING_IT_A_GAME.md` §3 and §6 (`engine/club.cjs`, "the game layer").
- **Bets.** Every building, signing, staff hire and supporter campaign becomes a bet with a tracker: what it cost so far and what it brought back, read from the ledgers and player records.
  - A bar or kiosk: extra takings per home match against the three matches before, and missed sales before → after.
  - Turnstiles: share of home matches with queues.
  - Function room: bookings since it opened.
  - A signing: games, goals, minutes, rating then → now, and fee plus wages so far.
  - A hire: the department's number then → now.
  - A campaign: members and reach then → now.
  - States: building, running, paying back, paid for itself, no return yet. Bets show on Office ("Your bets") and in the weekly report. A building that opens posts a news item.
- **The town: from village to city.** A new `ops.town` (6,200 people, a village).
  - **Grows daily from:** community pitch hours, media reach, the crowd, league position and promotions.
  - **Stages:** village, large village, town, large town, city. Each new stage is news and earns 60 XP.
  - **Feeds back:** a bigger town makes members and volunteers join faster (×√(population/6,200)), which also busies the weekday bar.
  - **On screen:** a drawn town on Office that fills with houses, a church and a school, plus a town sheet.
- **The chairman.** XP already came only from outcomes. Trait points (one per level) now buy five traits, each up to three levels, each on a real lever:
  - **Builder:** −7% build cost and time;
  - **Dealmaker:** +5% bar, food and shop takings;
  - **Networker:** +20% town and membership growth;
  - **Orator:** +2% AGM vote;
  - **Leader:** heads' trust rises 25% faster and falls 15% slower.

  Bought on the chairman sheet. Office shows your level and unspent points.
- **Fix (same day):** the TD's and the builders' spending room. With a club direction set, the strategy's extra reserve (12% of revenue) exceeded the summer cash trough. That froze every signing and building for a season forecast to end €28k up. Now the trough must clear the base safety reserve, the strategy cushion is a season-end floor, and a new wage counts only up to the trough against the trough. Test: `tests/budget-trough.test.cjs`.

Tested: `node --check`; day-zero fixture checks (town view; a trait refused without points and bought at 120 XP; a bar build creates a bet at the Builder price); a real-data day-zero check (450 affordable free agents better than our best player; a €104/wk wage now fits); one 390 px browser run with no page errors. Not tested: how fast the town grows or bets pay back over a season (no simulation run), balance of the traits.

## Not tested / known limits

- `tests/engine-data.test.cjs` needs `data/world.json`; the OpenFootballBase release named in `data/README.md` returned 404, so this test was **not run** after the cap change.
- Balance is first-pass: the steward reaches trust 100 too easily; the dictator's football benefits from borrowed money and the backer's €150,000, and is not punished hard enough. Only seed 17 was played by bots.
- Ground grading is shown as advice; the engine does not yet refuse promotion on it.
- Figures for bar spend, volunteers per job, costs and grant size are plausible estimates, not sourced club accounts. Money is in euros because the engine keeps euros.
- Not played by a person for more than a few minutes. No sound. The matchday is a replay of engine events on a scoreboard, not a pitch animation.
- UI text is English (the game world is English); not translated to Dutch.
- v3 not played by a person. Department wages and effects are first-pass numbers; whether staffing up pays off over a season is not yet balanced or measured by bots.
- The inbox shows every engine report; it can get long. Grouping and digests per week are not done.
- Scouting and youth are shown and steerable (need, direction, curriculum) but not deepened yet (step 2): no shortlist to browse, no following individual players from the page.
- 1874 Northwich really ground-shares; the ground plan here is a game ground.

## Joint letters and pledge coverage · 20 December 2026

Ten days after the summer decision the two groups outside the pledge petition the chair. With no pledge, the least satisfied pair signs. The dossier waits for space in the existing inbox. Delegates offer six-week terms using actual pitch allocation or bar prices. A binding motion removes conflicting offers. Refusal, expiry, keeping terms, switching sides and a second breach have distinct ballot consequences. A deal cannot earn an endorsement before 42 days. Swing is in percentage points within the group, before weighting by exact vote share. Annual election forecasts use the same calculation as the ballot. The separate emergency vote retains its trust rule.

The Chronicle follows two threads. One records the pledge, changes in progress (42-day reporting interval, immediate price breach) and final verdict. The other records the letter, negotiations and ballot. The next league edition carries the latest update per thread. Earlier updates remain in the story history. Existing saves with a current pledge start the ten-day timer on the next tick.

Tested with node tests/alliance.test.cjs on synthetic clubs, including a saved negotiation, deadlines, reversal, repair, press and the annual vote. The ballot test holds board support and confidence up to isolate the AGM from early dismissal. Home and dossier templates rendered in Node. No real English dataset balance run, browser layout check or full regression suite in this pass.

## Weekly playtest · play/northwich-politics

Open club/play.html. The Week tab replaces the automatic timer. A saved cursor on world.ops.chairWeek holds the current agenda and pending match records. The opening uses the coach and technical director's requests, the active shortlist and the technical room. Confirm or change recruitment policy, delegate deals, request a review, or settle a conflict. The director can decline a review. The existing engine handles scouting and negotiations. The chairman can inspect the other tabs without consuming time.

Club business advances the daily simulation to midweek, a new case, a football decision or the eve of a fixture. League dates use the engine's roundTarget. The replay is mandatory and uses already simulated events. Full time opens the debrief. The weekly report compares cash and the AGM forecast with the opening. The meeting log records transfer stages, squad arrivals and decisions. New transfer arrivals get a four-appearance story.

Checks: node tests/chair-week.test.cjs (nine weeks, five matches including three friendlies, free week, saved match, policy), node tests/alliance.test.cjs, node --check. Synthetic fixture. Full regression suite and multi-season balancing not run.

## Sunday calendar · supersedes the mandatory opening

[Design audit](../docs/proposals/WEEKLY_FLOW_AUDIT_2026-12-20.md). Week now runs to the next Sunday, stopping for required sporting decisions, the summer AGM mandate, final-day club deadlines and fixtures. Meet the TD opens the optional conference. Continuing does not reconfirm policy. Default acknowledgement is recorded per case. Ordinary updates stay in Inbox. The last twelve editions live on Week, distinct from league match coverage. Existing saves retain the current date and open files.

The revised chair-week and chair-view tests cover a partial weekend, one-click quiet week, 65 simulated days, five matches, save restoration and rendered match controls. Additional checks inject two deadlines before kick-off and duplicate a queued fixture to verify draining. Alliance regressions passed. The synthetic queue check does not test scheduling a real cup tie. No real-device, browser or full season check on this revision.

## Technical department · summer talks

On the Sunday-calendar branch, open Transfers from Week. The club without a formal board mandate now uses daily summer negotiations. The TD presents preliminary assessments and contacts an approved target. Ask mode requires explicit approval. A bid can lead to a counter, club terms, personal terms, then registration with a new affordability check. A failed target can release an alternative. Rejecting the list delays review for four recruitment ticks and excludes those names for eight. New talks stop after summer day 37. The last 24 negotiations are stored with dated terms and first appearances. An arrival below four games gets a review after 28 days.

Synthetic tests cover delegated free transfers, approval gating, save during talks, rejection, lost budget, calendar, rendering and faction votes. Transfer activity changed faction order, so the political fixture now picks groups by key. No full English database, browser, paid counteroffer or multi-season verification in this revision. This adds a primary summer negotiation path. Parallel budget reservations and incoming loan searches remain open.
