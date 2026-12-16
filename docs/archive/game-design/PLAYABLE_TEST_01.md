# Playable test 01: the club grows

14 December 2026 · **Design proposal for owner review. Not approved. Nothing is built.**

## 0. Why this document exists
The first human session with the paper prototypes ([playtest log, session 1](paper-prototypes/PLAYTEST_LOG.md#session-1--prototype-a-partial-stopped-in-week-1)) stopped in week 1. What the owner did and said:

1. Wanted to know the squad and find its weakness before anything else, and acted on staff opinions within minutes ("we need a striker").
2. Looked for **departments** (youth academy, scouting, commercial) and found single people.
3. Read an open "what do you do?" as **"there are no choices"**.
4. Described the game they want: a club that **grows over seasons**, on two layers.
   - **The base:** members, the town, youth intake, the quality of sponsors.
   - **The club built on that base:** better staff, better players, better facilities, a bigger stadium. Building is part of growth; a building menu on its own is not.
5. Rejected the paper/chat format: *"we have to work all of this out in a playable test."*

This proposal turns that into a playable test on the one engine.

## 1. What the test is
- **One mobile page** in `game/`, running on `engine/` through `engine/world.cjs`. No second simulation, and `engine.js` is unchanged.
- **A career over several seasons.** The player advances week by week, watches matches through the engine and decides at the seams. A season can also be advanced in blocks, so five seasons fit in one or two sittings.
- **The question it answers:** *does a president who sets direction, chooses people and decides where growth goes feel that the club growing is their doing, and want to play another season?*

## 2. What the player sees
Four views. Nothing else.

| View | Content | Answers the player's question |
|---|---|---|
| **The club** | One card per department: head coach, youth academy, scouting/recruitment, medical, commercial, infrastructure, finance. Each card shows who leads it, their philosophy, what they may decide alone, what they did recently (with the reason) and what is waiting | "Which departments are there and what are they doing?" |
| **The desk** | Only what reaches the president at a seam, each item with who brings it, why, by when, and who wants something different | "Which choices do I have now?" |
| **The week** | The report (what the club and the world did) and the match through the engine: score, line-ups, scorers, crowd, gate | "What happened, and was it because of me?" |
| **The club in numbers** (each summer) | Base: supporters, members per group, youth intake, sponsors. Club: staff, squad strength, facilities, capacity. Money: income and costs by source. Each change with its causes | "Did the club grow, and why?" |

Fixes for session 1: the departments are always visible; the desk always says what is open; the player is never asked an empty "what do you do?".

## 3. The growth loop

```
BASE                                    CLUB
supporters & members ─┐                 staff (coach, department heads)
town ties             ├─► money,  ───►  players (recruitment, academy)
youth intake          │   people,       facilities (training, academy, medical, ...)
sponsors             ─┘   appeal        stadium (stands, capacity, hospitality)
        ▲                                        │
        └──── results, reach, capacity ◄─────────┘
```

| Element | Happens without the player? | Who wants something different? | In the engine today | New in this test |
|---|---|---|---|---|
| **Supporters** (fanbase) | Yes. Settled every summer from results against expectation, promotion or relegation, community facilities, sentiment and reputation (`settleSupporters`) | Terrace (cheap tickets) against the finance head (revenue) | Yes, including the causes of each change | Shown in "the club in numbers" with those causes |
| **Members and their groups** | Yes. Supporters and season-ticket holders join, and junior-section parents join | Each group wants a different investment and judges the president at the AGM | Partly: `stakeholders` and `agmStatus` exist, but as confidence counters, which the vision rejects | Members as voters per group, grown from engine facts; a verdict from facts, not counters (paper CORE §11 is the model) |
| **Town ties** | Yes. The community facility grows supporters every year | Commercial head (revenue) against community use | Partly: the `community` facility | Not in slice 1 (named institutions as parties are a later design) |
| **Youth intake** | Yes. Every summer, sized by academy level (`intakePreview`) | Head coach (results now) against academy (minutes) against finance (wages) | Yes: academy projects, pathways, loans | Shown as the intake in "the club in numbers"; the academy as a department card |
| **Sponsors** | Yes. The commercial head searches and proposes, and contracts expire (`updateCommercial`) | Commercial head's philosophy (Community / Partnerships / Growth) against Terrace identity | Yes, with delegation | Shown on the commercial card; exclusive deals reach the desk |
| **Staff** | Yes. Department heads, with a market, wages, ambition and loyalty (`departmentMarket`, `appointDepartmentLeader`, `coachMarket`) | Better staff want budget and ambition; cheap staff is weaker | Yes | Appointing becomes the core presidential act, shown on the cards |
| **Players** | Yes. Recruitment by the technical head with a policy, scouting, contracts and bids | Coach, technical head, finance, supporters | Yes | Bids for our players reach the desk (seam: irreversible) |
| **Facilities** | Infrastructure head proposes by philosophy (Maintenance / Expansion / Efficiency) | Each members' group wants a different project; finance wants no debt | Yes: nine project types with costs, upkeep, effects and prerequisites | Proposals reach the desk with who wants what; delegated within a ceiling |
| **Stadium** | Stand condition decays; the infrastructure head proposes; capacity limits the gate | Terrace (standing, cheap) against hospitality (revenue); large projects need borrowing | Yes: stands, land, loans, condition, usable capacity | Large projects go to the board and members (seam: large or irreversible) |

**Most of the loop already exists in the engine.** What is new is mainly how the player sees it (cards, desk, causes) and who wants what: the members' groups as voters instead of a confidence meter.

## 4. The president's acts
- **Appoint and dismiss** department heads and the head coach, from the engine's markets.
- **Set each department's mandate.**
  - *Philosophy:* chosen with the person; the engine's leaders already have one.
  - *May decide alone:* delegate, or ask me first. The engine has `delegate` / `ask`; a spending ceiling is a boundary extension in `world.cjs`.
  - *Club direction:* the engine's club strategy and recruitment policy.
- **Decide what reaches the desk:** project proposals, exclusive sponsor deals, bids for our players, a coach after a run of defeats, the season-ticket policy.
- **Do nothing.** Delegated departments carry on, and the week report says what they did.

No action points, no meetings to click, no mood buttons. The engine's sentiment and confidence values may drive behaviour inside the engine, but they are **never shown as meters**: the player sees facts (crowds, members, votes, what people said).

## 5. Vision check
| Test | Result |
|---|---|
| Would it happen without the player? | Yes for every element in §3: the engine moves departments, supporters, intake, sponsors, decay and other clubs on its own |
| Who wants something different? | Every desk item names at least two parties with different interests (§3, column 2) |
| Never build | No approval queue for routine work (delegation is the default), no invented events, no counters shown, one engine |
| Facts trace to state | Every number in "the club in numbers" comes from engine state, with its causes |

## 6. Build order (proposal)
| Slice | What | Why first |
|---|---|---|
| **1 · The club grows** | The four views on the existing engine behaviour: department cards, desk, week report with matches, summer "club in numbers"; appointing heads; delegation; project and sponsor proposals; play several seasons | Almost all of it exists in the engine, so this is the fastest route to something the owner can play on a phone. It tests the owner's core fantasy |
| **2 · Members as voters** | Members per group, grown from engine facts; each group's view of investments; a fact-based AGM verdict in place of the confidence meter | Turns "who wants what" into consequences |
| **3 · The pre-season** | The approved [pre-season design](PRESEASON_DESIGN.md): interim coach, candidates with clocks, friendlies, the inspection | Approved already; it plugs into the same loop |

This changes the order the owner approved on 12 December (pre-season first). **The order is the owner's decision.**

## 7. Open decisions for the owner
1. **Build order:** slice 1 first as proposed, or the approved pre-season first?
2. **Setting:** the engine runs on a real-world database (OpenFootballBase, euros, the present-day pyramid), not on a fictional Northport in 1996. Either play a real lower-league club in the engine's world, or make a 1996 setting, which is a separate piece of work on the data and the money.
3. **Data:** `data/world.json` is generated, not committed. The test needs it built (download plus import script) or a larger synthetic world than the four-club test fixture.
4. **Boundary:** slice 1 extends `engine/world.cjs` (more read and decide functions). `engine.js` stays unchanged.

## 8. How we will know
Played on a phone by the owner. The record answers:
- Within ten minutes, can the player say which departments exist and what each is doing?
- Does the player find a choice on the desk without asking "what do I do?"
- After one season, can the player name something that grew and say why?
- After three seasons, do two different presidents have recognisably different clubs?
- Does the player want to play the next season?

**Stop and redesign** if the player has no desk items in weeks where the engine did a lot, if the departments feel like a settings screen, or if growth reads as numbers going up with no people behind them.

## 9. Not in this test
Cups and Europe as storylines, national teams, named town institutions as negotiating parties, promises as a system, the 1996 setting (unless chosen in §7).
