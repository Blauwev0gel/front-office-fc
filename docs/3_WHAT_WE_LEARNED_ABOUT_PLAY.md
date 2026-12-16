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
| Suzerain, No. 10, Crusader Kings III, John Company, Old World | Persistent people, factions, offices with formal powers, promises and their permanence, succession | Critics dislike hidden outcomes; intrigue detached from the core activity |
| News Tower, Software Inc, GearCity, Motorsport Manager | Many specialists' work converging on one shared product; capability rather than upgrade bars | — |

From design literature (Sid Meier, Soren Johnson, Tynan Sylvester, self-determination research):
- agency is the ability to achieve intentions, not the number of prompts;
- interesting decisions depend on context;
- a rich simulation is wasted if its causes cannot be read;
- autonomy, competence and attachment are associated with engagement.

## 5. Patterns worth taking seriously

These are observations, not commandments; a design may break any of them on purpose.

- **Invented moments read as invented.** When the game creates decisions to fill quiet time, players experience a queue.
- **Autonomy without readable consequence reads as spectating.** Every passive-versus-active comparison so far had the passive club doing as well or better.
- **Counters get farmed.** Trust, mood and agreement systems were exploited by both bots and design.
- **Tests passing is not the game working.** Every rejected version passed its tests.
- **Restarting is expensive.** Each restart rebuilt presentation and economy instead of deepening one thing.
- **Football has to matter.** When politics, promises or approvals carried the play, the owner lost interest.

## 6. Questions still open

- What is the chairman's satisfying activity, minute to minute?
- Why does a match matter when the player does not pick the team?
- How do staff and player histories create attachment?
- How do success, failure and possibility become something the player sees and feels rather than reads?
- What would make someone come back to the game of their own accord?
