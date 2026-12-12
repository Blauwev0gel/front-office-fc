# TERRACE '96 — Club President

A retro, mobile-first football club game. You are the president of Northport FC, a small club at the bottom of the third division. You lead the club; your staff run their departments within the policies you set.

> **Start here:** [GAME_VISION.md](GAME_VISION.md) — what kind of game this is and how gameplay should come about. It sits above every other design document.

## Play

| | Link |
|---|---|
| **Live (this branch, always the latest commit)** | https://htmlpreview.github.io/?https://github.com/Blauwev0gel/front-office-fc/blob/claude/loving-goodall-uv00vn/terrace-96-president/index.html |
| GitHub Pages (`main`) | https://blauwev0gel.github.io/front-office-fc/terrace-96-president/ |
| Source (single file) | [`index.html`](index.html) |

GitHub Pages shows the version on `main`: `pages.yml` copies this folder to `/terrace-96-president/`. The live branch link shows work that has not been merged yet. The members system (§18) is on the branch only, until it is merged. Best played on a phone or in a narrow browser window (390 px wide).

## Design principle

The game follows one rule: **staff decide within their mandate, the president leads.** You do not approve every action. You set policies, budgets and people. Staff act on them every week and report back in the inbox. Their choices have consequences, and a club can go bankrupt or vote its president out.

## What each department does

| Department | Your lever (policy) | What the staff do themselves | Design doc |
|---|---|---|---|
| **Departments & club development** | Build or upgrade departments (levels, division gating); policies per department | Department heads propose upgrades, run plans (friendlies, fitness screening, trial days, scouting trips, community days, race nights, sponsors' evenings) | §10–11 |
| **Recruitment** (technical director, chief scout, analyst) | Transfer budget, player profile, who negotiates, priority position | Continuous scouting with knowledge levels and report grades; shortlist; bids, counter-offers and personal terms in summer and winter windows; free-agent market | §12 |
| **Outgoing transfers & contracts** | Sell policy (keep / fair / trade), what happens to sale money, player status (key / squad / for sale) | The director judges bids, lists players, sells, renews contracts by status. Higher-division clubs try to poach. Only a key player sold at 2× value or more reaches you | §13 |
| **Head coach** | Club direction, evaluation, targets, contract | The coach chooses tactics and adapts them himself. KPI evaluation (target, points per game, xG difference, development, supporters). Under pressure: back him, set a target, or part ways. The coach asks for new deals, and other clubs approach him | §14 |
| **Youth academy** (head of youth) | Pathway: Patient / Balanced / Fast track; loans on/off; sign, keep or release a prospect yourself | Hidden potential, rated as stars compared with our starters at the same position. Promotes ready prospects. Week-10 intake preview, week-12 draft retained list, published retained list each summer. Loans out graduates who do not play, with reports and recall | §15 |
| **Finance & governance** (finance officer) | Financial reserve: Spend (2 weeks) / Balanced (6) / Prudent (12). It applies to *every* staff decision | Season budget and forecast: end-of-season cash, how long the cash lasts, wages as a share of turnover with a 70% guideline. The finance officer cuts costs when the forecast drops below the reserve: wage freeze, transfer budget to zero, sale request, policy change. Proposes a policy change rather than switching it himself | §16 |
| **Commercial & ticketing** (commercial manager) | Sponsor policy: Security / Best value / Upside; season-ticket discount 0 / 15 / 30% | Sponsor tender each summer with three offers, chosen by policy (fixed, best value, or bonuses per win and for promotion). Season-ticket sale: cash up front and a guaranteed crowd, but less at the gate | §17 |
| **Analysis** (data analyst) | Focus: Opponents / Recruitment / Player load | Weekly opponent report on the match preview (weakest unit, player to watch, plan). The coach follows it or not. Or full recruitment data screening, or 20% fewer injuries | §17 |
| **The members** (members' committee) | Manifesto (max. 2 feasible promises), forum, motions, member votes on projects ≥ £100k | Four blocs (Terrace, Promotion Party, Treasurers, Next Generation) react weekly to what the club does, with visible reasons. Credibility damps or amplifies. Petition → extraordinary meeting (⅔ removes you). Opposition candidate. Deterministic annual meeting: under 50% means game over | §18 |

The inbox (`Week → Post`) shows who sent each message, and marks what **needs you** apart from what is only information.

## Documentation

| Document | Contents |
|---|---|
| [`FIRST_SUMMER_DESIGN.md`](FIRST_SUMMER_DESIGN.md) | The start of a career: two requests each evening, the people who want to see you, what you learn and what you promise |
| [`GAME_VISION.md`](GAME_VISION.md) | **Guiding vision.** The game concept: the world acts, the organisation absorbs, only the seams reach the president. Every other document follows it |
| [`LOWER_LEAGUE_CLIMB_DESIGN.md`](LOWER_LEAGUE_CLIMB_DESIGN.md) | The main design record. §1–9 cover the lower-league climb (licence, scarcity, delegation, stakes). §10–17 cover each department, §18 the members and votes: the problem, benchmark (FM26/27 and real clubs), model, and tests with seeds and outcomes |
| [`GAMEPLAY_ASSESSMENT_FRESH_EYES.md`](GAMEPLAY_ASSESSMENT_FRESH_EYES.md) | Independent review that started this work |
| [`IMPLEMENTATION.md`](IMPLEMENTATION.md), [`WEEKLY_FLOW_BENCHMARK.md`](WEEKLY_FLOW_BENCHMARK.md), [`VISUAL_FLOW_AND_CLUB_EVOLUTION.md`](VISUAL_FLOW_AND_CLUB_EVOLUTION.md), [`POST_INTEGRATION_FLOW_AUDIT.md`](POST_INTEGRATION_FLOW_AUDIT.md) | Earlier implementation and flow records |

## Test status

Last run with the members system (§18):

- **Phone-size UI bot** (390×844, seeds 424242 and 777, 60 steps): 0 page errors.
- **Engine scenario tests:** 0 errors. Covered: units, inbox, actions, recruitment, sales and contracts, coach, academy, finance, commercial, analysis and members.
- **Strategy simulations** (6 seeds × 8 seasons):
  - A passive president survives 1/6. The members slowly turn away when the club stands still.
  - The blind builder and chairman bots survive 2/6.
  - The *leader* bot, which makes promises and answers the forum, survives 4/6.
  - A real failure is possible: bankruptcy, losing the re-election vote, being voted out at the annual meeting, or removal after a petition.
- **Not done yet:** a human play session on a phone. The game-feel play-test answers are still open.
