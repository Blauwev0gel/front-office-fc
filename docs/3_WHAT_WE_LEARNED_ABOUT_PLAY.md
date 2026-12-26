# 3 — What we learned about play

What happened when people (mostly the owner) and bots played earlier versions, and what other games suggest. These are observations with their limits, **not design rules**: any of them can be challenged by a new idea that gets around the problem. The originals are in the [archive](archive/README.md#lessons-and-audits).

## 1. What was built, 2024–2026

| Line | What it was | How it ended |
|---|---|---|
| Terrace '96 Manager v1–v9 | Single-file manager games in a fictional 1996 pyramid | Each restarted presentation, rules and economy |
| Terrace '96 Club President | President with four member blocs, departments, AGM, agreements | Political play worked, but football did not matter enough (see §3) |
| Northmarch | Layered single-file game with a constitution, system matrix and validation contract | Process came before play; systems were wide and shallow |
| Chairman, commissioner, national-president and chronicle experiments | Branches exploring other roles | Not continued |
| Front Office FC on `engine/` (Dec 2026) | One real-data engine, a boundary (`world.cjs`) and a mobile page. Slices: club departments; daily pre-season; TD conference; PSV-style executive board; strategy room | Technically sound; the owner rejected the experience (see §2) |

There were about 150 branches. Several prototypes "worked", and none became a game the owner wanted to keep playing.

## 2. What the owner said (December 2026, in order)

These are direct playtest reactions: qualitative evidence from one important player, not a diagnosis.

- **12–13 Dec, first summer.** A pre-season of "two people ask to see you, pick one", with promises and trust. It met its specification and passed every test. Verdict: functionality for its own sake, the minimum, no depth. A manifesto demanded before the player knew the club was rejected.
- **13 Dec, paper prototypes.** Within week one the owner:
  - read an outside proposal as a build already under way ("we don't have money for that");
  - said there were "no choices at all";
  - asked where the academy, scouting and commercial departments were.

  The owner wanted to scout for a striker, know the youth players, find the team's weakness, find sponsors and build ties with the town. The owner defined growth in two layers:
  - **base growth:** members, the town, youth intake and the quality of sponsors;
  - **club growth:** better facilities, staff and players, and a bigger stadium.

  Verdict: paper does not work; build something playable.
- **14 Dec, slice 1 (departments, desk, week, numbers).** Playable on a phone. Bot runs showed the problem:
  - a president who never answered anything finished 6th, 1st and 13th, with supporters growing from 588 to 714;
  - a president who always took the first option finished 10th, 14th and 14th, with supporters falling from 588 to 533.

  A thoughtful president had no edge over an absent one.
- **15 Dec, transfer summer.** Functionally adequate but "not like Football Manager or any recognisable game". Decisions were reading a plan and approving it. Owner feedback had previously:
  - asked for squad-first analysis and the PSV-style roles;
  - rejected discovery-first owner scouting;
  - complained that transfers and scouting were invisible (no reports, no free agents, no monthly updates). Much of the mechanics was then built.
- **15–16 Dec, strategy room.** "Not a computer game." No notification appeared when a transfer completed.
- **16 Dec.** The prompts had become rules instead of creativity. The owner wants the knowledge preserved and the design started again.

Recurring complaints across sessions:
- too much text, scrolling, dropdowns and vague screens;
- approvals instead of play;
- staff autonomy turning the chairman into a spectator;
- outcomes hidden in logs.

## 3. What bots and audits measured

**Decision generators (Club President, 12 Dec).** An audit counted about 25 separate generators creating "cases": bids, complaints, sponsors, board questions. Each was reasonable alone; together they made a queue of pop-ups. Four seeded passive careers (70 rounds) all ended in dismissal or failure. That run checked robustness, not balance.

**Silent systems (Northmarch).** In three passive careers over three seasons, recruitment, facilities, the academy, finance instruments, governance votes and outside bids never ran once, because:
- every default was the cautious option;
- missing departments had no voice;
- many systems could only be started from a menu.

After defaults followed staff advice, 5–8 departments formed and signings happened. Earlier, AI clubs had been moving players out of the player's own squad every four weeks with no consent or message.

**Politics as a route around football (Club President, 48 bot careers, 12 Dec).**

| Bot strategy | Survived 10 seasons | Promoted (of 8) | Mean AGM support |
|---|---:|---:|---:|
| Populist | 4/4 | 6 | 74.4% |
| Balanced | 3/4 | 6 | 74.2% |
| Youth development | 4/4 | 0 | 73.2% |
| Financially conservative | 2/4 | 0 | 68.0% |
| Promotion-focused | 1/4 | 6 | 65.9% |
| Passive | 0/4 | 0 | 57.7% |

- Of 433 political agreements, 62% were financial and 97% were kept.
- Making the same policy choice via an agreement instead of directly gave about +2.9 points of election support.
- Cheap, repeatable promises bought votes without improving the club.
- Only one of 48 careers reached the top division.

**Leadership benchmark (Northmarch, 4 Dec).** Twenty careers over three seasons (passive, delegated, active and poor profiles) showed no runtime errors and zero unexplained cash deltas. A *delegated* chairman ended with more cash than an *active* one on the seed shown (£35.9k vs £22.2k).

**Northwich pre-season (engine, Dec).** Same club and seed, different recruitment mandates:

| Mandate | Signing | End cash |
|---|---|---|
| Default TD | Josh Smith, €35/wk | €15,070 |
| Midfield priority | George Turner, €25/wk | €14,080 |
| No mandate | Nobody | €12,137 |

The lever changed what happened, but the run did not show whether that felt like a decision.

## 4. Reference games

These are desk research from manuals, developer posts, reviews and community threads. Nobody on the project has played them hands-on for this purpose.

| Game | What people value or report | Watch out for |
|---|---|---|
| Football Manager | A living world; staff delegation; squad planner and recruitment hub; long careers | Inbox volume and scouting overload are common complaints |
| Football Chairman Pro 2 | Chairman without team selection; brisk loop; players report 150+ season careers balancing sales, youth and debt | Repetitive approvals; requests that ignore the squad |
| President FC (2026) | Owner role with inbox, delegation policies, live matches and youth contracts | Players ask for digests: shortlist notifications overwhelm the start of a season |
| Hometown FC | Squad planning with alternative targets; money, contract length and minutes as separate levers; AI-to-AI transfers; a post-window gazette | — |
| Non-League Manager (2026) | Models day jobs, seven-day approaches, ground grading and clubs folding; praised for the feel of non-league | "Minimal to zero interaction with players, coaches or fans" |
| Club Soccer Director | You hire a manager who does everything | Reviewer: "devoid of much responsibility". This is exactly the risk of a chairman game. |
| Football Executive | Owner-nominated primary benchmark. Office, "watch" and full-time surfaces in portrait; quiet weeks are allowed; the chairman scouts and trades directly. The developer asked testers about first-season boredom and financial clarity | Never played hands-on by the project |
| Football Coach: College Dynasty | Restricted authority creates interesting influence; added an explicit play-game button so players do not skip a match by accident | — |
| Suzerain, No. 10, Crusader Kings III, John Company, Old World | Persistent people, factions, offices with formal powers, promises and their permanence, succession | Critics dislike hidden outcomes; intrigue detached from the core activity |
| News Tower, Software Inc, GearCity, Motorsport Manager | Many specialists' work converging on one shared product; capability rather than upgrade bars | — |

From design literature (Sid Meier, Soren Johnson, Tynan Sylvester, self-determination research):
- agency is the ability to achieve intentions, not the number of prompts;
- interesting decisions depend on context;
- a rich simulation is wasted if its causes cannot be read;
- autonomy, competence and attachment are associated with engagement.

## 5. Inbox, messages and choices

The owner's reaction to an outside mockup (16 Dec) was that our screens cram data into small spaces while the inbox and the act of choosing are neglected. This section collects what the archive already knew about that.

### What other games do

- **Football Manager.** Developer usage data showed players spent far less time on the Home screen than in the Inbox. FM26 merged fixtures, the calendar, messages, tasks and news into the inbox, and FM27 revised navigation and message readability. The community still complains about inbox volume, scouting overload and duplicate recommendations.
- **President FC.** Each item carries a subject, a deadline and a counterparty, and it persists until it is settled. An unanswered sponsorship signs itself. Players asked for grouped, daily-digest scouting and shortlist notifications, and the developer agreed. Its delegation is routing (approve or decline by default), not judgement.
- **Hometown FC.** Cut the weekly click burden with delegation bounded by budget and with weekly summaries. It added a comparison of candidates that says *why* a signing was blocked, and a gazette after each window. It removed questions that kept repeating.
- **Football Chairman Pro 2.** Its compact decision screens show the cost before you commit. Developer and players both report that the transfer screen carries too much cognitive load.
- **Football Club President (two mobile titles).** Desk-card dilemmas and elections. These are direct competitors, and an example of the random card queue to avoid.
- **Reigns and Yes, Your Grace.** Fast, readable decisions on a phone, from recurring people who remember. The risk is random mandatory cards and four meters as the whole game.
- **Into the Breach.** Mechanics were cut until every consequence could be read before acting.

### What we built and decided ourselves

- **11 Dec, Club President inbox.** It was built on the owner's request, after FM Mobile and President FC, replacing a news list with no sender. The design:
  - one inbox where every message has a sender with portrait and name;
  - tags: *reply by Saturday*, *needs you*, *dossier*, *milestone*;
  - filters for *needs you* and *unread*;
  - opening a message goes straight to the place where it is handled;
  - match reports already seen are marked read.

  Together with delegated contract renewals, blocking decisions on one seed fell from 20 to 4 over two seasons. Later layers then covered the inbox again:
  - departments;
  - policies and plans;
  - member blocs, with a strip on the week screen.
- **12 Dec, vision.** "Make the inbox a report of a living club, not a task list." A matter reaches the president only at a seam:
  - interests collide;
  - a mandate ends;
  - something is irreversible or large;
  - an outside party asks for the president.

  A quiet week costs about two taps. The original brief already said the inbox is "an important communication mechanism, but not a substitute for actual gameplay".
- **12 Dec, "A club divided".** This is the clearest choice the project designed. The club is in the top three, the licence is missing an item, and the money covers one thing:
  - the coach wants a striker;
  - the finance officer wants the ground;
  - the scout offers a young free agent who needs time.

  It offered three feasible options, each showing its likely reactions in advance, and a follow-up note six weeks later. Built and screenshot-tested; never judged by a human player.
- **15 Dec, integration design (owner-approved direction).** The main surface was to be "an inhabited football office with inbox/calendar and contextual navigation, not a wall of departmental tiles". It also called for:
  - progressive disclosure;
  - people before departments;
  - context before choice.

  What was then built was a dense strategy room, which the owner rejected. The week-first inbox that followed still missed a completed transfer.
- **Escalation, from the recruitment study.** An escalated matter should state:
  - the recommendation;
  - the alternatives;
  - the time left to decide;
  - the effect on other needs;
  - what happens if nobody intervenes.

  Declining it means the staff pursue a fallback. It does not stop the work.
- **Long-term audit.** Prefer one board-level dossier with conflicting advice over many small agreements, and "make the vote interesting to earn".

## 6. Patterns worth taking seriously

These are observations, not commandments; a design may break any of them on purpose.

- **Invented moments read as invented.** When the game creates decisions to fill quiet time, players experience a queue.
- **Autonomy without readable consequence reads as spectating.** Every passive-versus-active comparison so far had the passive club doing as well or better.
- **Counters get farmed.** Trust, mood and agreement systems were exploited by both bots and design.
- **Tests passing is not the game working.** Every rejected version passed its tests.
- **Restarting is expensive.** Each restart rebuilt presentation and economy instead of deepening one thing.
- **Football has to matter.** When politics, promises or approvals carried the play, the owner lost interest.
- **Good cores get buried.** A calm, working core (the 11 Dec inbox, the 15 Dec office direction) was repeatedly covered by new systems, meters and panels until the screen became a dashboard again. The problem was adding, not missing knowledge.
- **Players live in the inbox.** In the games that report it, the inbox is where players spend their time, and its failure modes are volume and repetition, not its existence.

## 7. Questions still open

- What is the chairman's satisfying activity, minute to minute?
- Why does a match matter when the player does not pick the team?
- How do staff and player histories create attachment?
- How do success, failure and possibility become something the player sees and feels rather than reads?
- What would make someone come back to the game of their own accord?
- What is the smallest set of messages that makes a quiet week feel like a living club rather than an empty one?
- Can a choice between people ("A club divided") carry a season without becoming a card queue?
