# Paper prototypes — Northport FC, summer 1996

14 December 2026 · Research and design proposal for owner review · **Not approved design. Not implementation. No human playtest has been conducted.**

Three playable paper prototypes that test different answers to one question: *what does a football club president who does not pick the team actually do, and why would that be worth playing?* They share one world, one rule core and one set of pre-rolled dice, so differences in play come from the prototype, not from luck.

## Evidence status
| Kind | Where | What it is |
|---|---|---|
| Research synthesis | [DESIGN_HYPOTHESES](DESIGN_HYPOTHESES.md) | Repository research + designer's general knowledge of reference games, graded; no game played for this study |
| Simulated trajectories | `prototype-*/TEST_SCENARIOS.md` | The designer applying the written rules to the fixed dice for five president styles per prototype. Tests rule coverage and outcome spread. **Not playtests** |
| Critical review | [COMPARATIVE_ASSESSMENT](COMPARATIVE_ASSESSMENT.md) | Dominant strategies, boredom, exploits, revisions, recommendation. No enjoyment ratings, no winner |
| Human playtests | [PLAYTEST_LOG](PLAYTEST_LOG.md) | Empty |

## The prototypes
| | Source of enjoyment tested | Primary verb |
|---|---|---|
| [A — The Back Room](prototype-a/PLAYER_GUIDE.md) | Judging people; an organisation that works without you | Appoint and write mandates |
| [B — The Town](prototype-b/PLAYER_GUIDE.md) | Discovery and deal-making | Investigate and combine needs |
| [C — The Word](prototype-c/PLAYER_GUIDE.md) | Conviction under scrutiny | Pledge, back, persuade |

Each folder holds `PLAYER_GUIDE.md` (player material, with the opening scene), `INITIAL_STATE.md` and `FACILITATOR_RULES.md` (facilitator only) and `TEST_SCENARIOS.md` (simulations).

## Shared
- [Northport FC — summer 1996](shared/NORTHPORT_1996.md) — player brief.
- [Core rules](shared/CORE_RULES.md) — turns, tempo, match resolution, money, negotiation, block resolution, the members' verdict. Facilitator only.
- [World state](shared/WORLD_STATE.md) — constitution, people, squad with true ratings, interest sheets, events, fixtures. Facilitator only.
- [Dice](shared/DICE.md) — pre-rolled streams (seed 1996) and the rest of the league (seed 1997). Facilitator only.

## Running a playtest
1. Read the [protocol](PLAYTEST_PROTOCOL.md).
2. Print or copy the [state sheet](STATE_SHEET.md) and the [log template](PLAYTEST_LOG.md).
3. Start with **prototype A** (reasoning and abandon criteria in [COMPARATIVE_ASSESSMENT §8](COMPARATIVE_ASSESSMENT.md#8-critical-recommendation-play-prototype-a-first)).

## What this is not
- Not a rules proposal for `engine/`. The match rule is a paper approximation, not the engine.
- Not a replacement for the [pre-season design](../PRESEASON_DESIGN.md); it uses the same period and people to test it.
- Not evidence that any prototype is fun.

## Relation to the vision
Every prototype keeps the vision's lines: the president never picks the team or approves routine work; nothing is pushed to the president outside the four seams; no action points; no invented quiet-week events; facts trace to the rules and the dice. Where a prototype stretches a constraint (B: everything the president initiates; C: promises about things the president does not control; all: a hidden computed verdict), it is named in [DESIGN_HYPOTHESES §5](DESIGN_HYPOTHESES.md#5-constraints-this-work-asks-the-owner-to-review) for the owner to decide.
