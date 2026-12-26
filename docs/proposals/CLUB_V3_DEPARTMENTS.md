# Club game v3 — the club grows through its departments

*19 Dec 2026. Proposal after owner feedback on the v2 prototype ([club/](../../club/README.md)). Not built yet.*

## Why

v2 exposed only the ground: bar, kiosk, shop, turnstiles, pitch. Most of the research (document 1: how a club is organised, recruitment, youth; the owner's own two-layer definition of growth in document 3 §2) was not used. The engine already has department leaders (technical, scouting, academy, medical, commercial, infrastructure, finance), scouting reports and free agents, an academy with players and curriculum, sponsorship contracts and a coach market. v2 was built beside them instead of on them. The owner also found the UX inefficient: five tabs with separate sheets per building.

## Owner decisions (19 Dec)

| Question | Decision |
|---|---|
| Separate departments game? | No. Departments are how the club grows; buildings are their tools |
| Starting state | Every department exists from day one, small and volunteer-run. Growth is scaling them up |
| Chairman and football | The chairman sets the squad need and signs the big deals. Scouts search, the manager picks the team |
| Main screen | Inbox first. The club and the ground open from there |
| Departments | Twelve, below. Ground and matchday stay one department |

## The twelve departments

| Department | Produces | Engine today |
|---|---|---|
| Technical (TD) | Squad plan, succession, coordination of the four below | Leader exists (`technical`) |
| First team | Results; manager picks the team | Head coach and coach market exist |
| Scouting | Dated reports, shortlists, free agents | Leader, reports and free agents exist |
| Youth | Intake, development, debuts | Leader and academy programme exist |
| Medical | Availability, recovery | Leader and facilities exist |
| Women and girls | Teams, players, members, a share of pitch time and money | Missing; new state needed |
| Commercial | Sponsors, bar, kiosk, shop, hire | Leader and sponsorship exist; bar etc. in `club.cjs` |
| Media and communication | Reach, image, members' and sponsors' perception | Missing |
| Ground and matchday | Pitch, stands, safety, turnstiles, matchday service | Leader (`infrastructure`) and estate exist; matchday ledger in `club.cjs` |
| Members and town | Members, community use, local ties | Supporters exist; members in `club.cjs` |
| Volunteers and HR | Recruiting, deploying and keeping volunteers and staff | Volunteers in `club.cjs` |
| Finance | One ledger, forecasts, loans, grants | Leader and finance exist |

Each department is shown the same way: a person (name, style, quality), its capacity (hours, people, volunteer or paid), what it produced this month, and what it needs. The chairman's levers: appoint, budget, focus, mandate (decide alone or ask), and the facility it asks for. Scale per department: volunteer → part-time → full-time → head with staff (document 1 §1: scale changes the organisation).

## Screens

1. **Inbox** (home). Department heads write only at a seam: interests collide, a mandate ends, something large or irreversible, an outside party asks for the chairman. Each matter states the recommendation, alternatives, time left and what happens if nobody acts.
2. **The club**: the twelve departments and the ground, with the growth loop (results → crowd → money → people → facilities → players → results) showing where it is stuck.
3. **Match and league.**

## Build order

1. Departments on the engine's leaders; the inbox; the club screen; the v2 ground and matchday folded into Ground and matchday / Commercial.
2. Scouting and youth depth, the squad need and big-deal signing.
3. Women and girls, media; ground grading with the 31 March deadline.

## Open

- Women and girls and media need new engine state; they must be added to the world state, not invented in the client.
- Numbers for every department's cost and effect are not calibrated.

## Step 3: what departments do, transfers, the monthly meeting (19 Dec)

Owner's questions: how do we see what departments do; why no monthly meetings; why no transfers in and out; why are decisions only about money. Agreed order: transfers, work board and logbook, monthly meeting, then a list of non-money decisions for approval before building.

Built:
- **Transfers** (technical room, "In & out"): every move in or out from the engine's `transferLog`, players who left at the end of their contract (`freeAgents` with our club as previous club), money spent and received this season, and the moves around the league. Each move involving the club now arrives in the inbox as news.
- **At work** (first tab of every room): what the department is busy with now, with progress (hunt stage, scout observations, treatment weeks, building days, rota cover, loans, renewals, hires), and a dated logbook of everything it reported. The club screen shows each department's top job on its tile.
- **Monthly meeting**: on the monthly report day a meeting opens in the inbox (and pauses time). Twelve heads sit round a table, each reports one line from the state, then the agenda: the open matters from the desk plus up to three staffing requests from departments that are struggling (approve or "not now", which is remembered for the month). Closing the meeting is logged.

## Step 4 proposal: decisions that are not about money (for owner approval)

| # | Decision | Choices and what they change | Where |
|---|---|---|---|
| 1 | A player wants more minutes or wants to leave | Promise minutes (the coach is told; checked after six weeks), let him go, refuse: squad mood, the player's form, trust if he was a favourite | Engine: needs player satisfaction from minutes (minutes already exist) |
| 2 | Coach and TD disagree | Back the coach, back the TD, solve within the squad (exists in the engine; now on the meeting agenda) | Engine, exists |
| 3 | A youth player knocks on the door | Academy wants minutes for a 17-year-old, the coach wants experience: pathway decision | Engine pathway exists; needs to reach the inbox |
| 4 | Discipline: a player sent off or in trouble | Back him, club fine (symbolic), drop him: dressing room, fans, media tone | Engine bans exist; reaction is club layer |
| 5 | Members' motion at the AGM | Accept (binds a policy: cap prices, equal pitch time for the women's side, keep the colours) or oppose (risk at the vote) | Club layer |
| 6 | School or council asks for pitch time | Give hours (members, trust, town) or keep them for our teams and hire income | Club layer |
| 7 | Volunteers clash with a paid manager | Side with the volunteers (morale) or the staff member (the department works better) | Club layer |
| 8 | Media storm after a bad result or a player's post | Statement, back the player, say nothing: trust, fans, how much the media head softens | Club layer |
| 9 | Another club wants your coach or TD | Let him go, offer a bigger role, block it: staff loyalty, results | Engine staff market exists; approach is new |
| 10 | A board member questions your direction | Give him a portfolio (delegate a department), confront him, ignore: board split, delegation | Club layer |

Not built yet; the owner chooses which to build first.
