# NORTHMARCH — Step 1: playing with a goal

Brief: [Playable Game Brief](NORTHMARCH_PLAYABLE_GAME_BRIEF.md), step 1. Date: 4 December 2026. Build: main `f0a7bd3` plus PR #64 (build dialog, honest Home).

**Goal I played for:** "I want to build an academy club." One career, browser at phone size (390×844), two full seasons (1992/93–1993/94) plus the following AGM. I made the decisions that mattered to the goal myself in the UI. To keep moving, routine decisions in stretches of weeks were left to their defaults, and a few department proposals were answered by script with the recommended option. This is one player and one seed. It is a design reading, not a measurement.

## What happened
| When | What I did / what happened |
|---|---|
| Week 1 | Looked for where to say "academy club". Found it in the small "plan ›" link: headline ambition *Give the academy a pathway* (3 graduates with 5+ games). Chose it. Home changed one line: "0/3 graduates". |
| Week 1 | Searched for a path. Strategic agenda is a generic catalogue; nothing is marked as fitting the plan, although the planner says fitting opportunities are marked. Intervene: 7 of 8 orders say "Nobody to do it — appoint a …" with no link. |
| Week 1 | Chose the manager. The card shows skill and traits but not his football beliefs; I learned he "wants young players" only on the agenda screen. |
| Week 1 | Club › Organisation › Academy › *Establish*: one tap, no cost or explanation. Academy › Staff › *Appoint*: four candidates with beliefs ("Fast-track graduates", "Local roots"), a real choice. Academy › Overview › *Watch local schools*: NOW/NEXT says "an academy proposal in ~6 wk". |
| Weeks 3–6 | **Best moment of the game:** the pre-season *Planning table* (Club › Work). "Who plays defender?": the manager wants experience, the Head of Academy says Peter Clarke (19) is ready, the books say there is no wage room. I backed Clarke, and it became a commitment "Give Peter Clarke a real chance — due in 14 wk". |
| Season 1 | Top of the league all season; champions. Clarke is repeatedly "main individual development". My ambition stays at 0/3 for 46 weeks. Every month: "Academy report — We currently have no academy players". Two 14-year-olds were found: "We have no academy, so we will keep in touch." The promised academy proposal never came. A "local prodigy" scholarship arrived as a stand-alone event. Only signal that the goal was stuck: Lars Hill in week 24, "I need more from the club." |
| AGM 1 | Champions. "MISSED Give the academy a pathway — Lars Hill." Also "Objective: Blood the youngsters — met", a goal I never knowingly set. The new season's plan menu is identical to last year's; nothing explains why the goal failed or what is needed. |
| Season 2, week 1 | Went looking for the real blocker. Grounds › Build Youth Academy: £18k, not affordable, but "3 local prospects have been identified". Money › Invest personal funds: "You have nothing to spare". Money › Ask the bank: £45k at 8% (≈£395/wk), no question about purpose and no Finance view. Took it, built the academy and a training ground. |
| Season 2 | Once the academy opened, the youth engines came alive: children asking to join, "Dragan Tattersall is ready" (with scout estimate and rivals at his position), a first professional contract, then "five club appearances since the academy debut". All of it arrived as separate inbox items among 40 messages ("10 of 40"), interleaved with sponsor scandals and rival chairmen's quotes. None said it advanced my goal. |
| AGM 2 | Relegated (15th). Loan still running. A real consequence of my choices. |

**Per-session questions**
- *Did I know what to do?* No, not in week 1 and not at the start of season 2. Yes in the Planning table and inside the Academy department.
- *Did I find the route?* Only by searching six screens, and the funding route only a season later.
- *Did I understand the result?* Partly. Outcomes were reported but not connected to my choices or my goal.
- *Did I want to continue?* Yes, when something concrete was pending (the "~6 wk" proposal, the academy under construction, Tattersall's debut). Not while staring at "0/3".

## Sharpened diagnosis
The engines are rich, and when they fire around a goal they produce exactly the game the brief wants. What is missing is the thread that connects them.

1. **No spine. Four unconnected "goal" systems.** The season plan (headline ambition plus supporting commitments), the chairman's life ambition (business empire / Division One / league title; no youth goal), the AGM "objective" ("Blood the youngsters"), and the Strategic agenda and initiatives. None refers to the others.
2. **An ambition does not produce a path.** Choosing *academy pathway* with no academy facility made the goal impossible for a whole season, and nothing said so. The blockers (no facility, £18k, funding through Money › bank) were scattered across Organisation, Staff, Grounds and Money. The game knows them all: `cwUpgradeCase`, `facilityInvestmentCheck` and the loan offer exist. It never assembles them into "this is what stands between you and your goal".
3. **Concept confusion that breaks the mental model.** The *Academy department* (established, with a head) and the *Youth Academy facility* (level 0) share a name. After setting up the department, the player is told "we have no academy" every month.
4. **Relevant moments are not tied to the goal.** Prodigy scholarship, local football network, regional youth scouts, youngster found, "ready for the first team": each is a step in the academy story, but they arrive as interchangeable inbox items among routine noise.
5. **Initiative is scattered.** One ambition needed Establish (Organisation, one tap, no information), Appoint (Department › Staff), Ask (Department › Overview), Build (Grounds), Fund (Money), plus Intervene (blocked, no link) and Agenda (generic). Each works on its own; together they read as six separate games.
6. **Feedback is reported, not attributed.** Clarke's breakthrough and the title were not linked to backing him. The AGM blamed the Head of Academy for a structurally impossible goal. "Opportunities that fit the plan are marked" is promised and not visible.
7. **Home is a dashboard.** The best gameplay (Planning table, department NOW/NEXT) sits two to four taps deep, behind a one-line inbox notice. Home offers about ten equal entries and no "this is what you're working on".
8. **Noise competes with signal.** Inbox at 40 items. Monthly "no academy players" reports for a whole season. Repeated "X demands to play" and "rival chairman takes a swipe".

## Raw material that already works (to build the loop from)
- **Season plan items**: a goal with an owner, a measurable target, department link ("Season commitments" on the department page) and AGM accountability. This is the strongest candidate for the spine.
- **Planning table / meetings**: competing views, a real trade-off, and decisions that become **commitments** with due dates.
- **Department page**: NOW/NEXT, "Ask the department", authority, season commitments, "Development plan: appoint a head to develop a plan".
- **Hiring with beliefs**, and the **Build dialog** with evidence of need.
- **Causal feedback lines** already exist in places ("five appearances since the academy debut we reported in week 15").
- **Real consequences**: loan, relegation, missed plan items.

## What step 2 has to answer
Step 2 is the design document for owner approval. It has to answer:
- How does one ambition (built on the season plan item) show its **path**? That means the prerequisites derived from existing state (department, head, facility, funds, permission), each linking to the existing route that resolves it.
- How do the scattered initiative routes become **steps** reachable from that ambition?
- How do incoming events and proposals get **tagged** to the ambition they help or threaten, so the rest can recede?
- How does Home become "what you're working on, what needs you, what you can do next"?
- How do the four goal systems collapse into one?
