# The first summer: taking office

Follows [GAME_VISION.md](GAME_VISION.md). This document replaces the old start of a career: a table of numbers with five menu buttons ("Review finances", "Walk the ground"…).

## 1. Idea

You are not handed a dashboard. You walk into a club that already exists, with people who already want things.

> Summer 1996. Ron Whitlock resigned as chairman in May, after a season that lost money. The coach left with him. On Tuesday night the members chose you, by a margin. The first match is in four weeks. You have **six free evenings**.

There are more people who want to see you than you have evenings. Who you see decides three things:
- what you **know** about the club;
- who **trusts** you;
- what you have **promised**.

The season starts either way.

## 2. How it works

| Element | What it does | Where it comes from |
|---|---|---|
| **The election** | Shows your margin and which groups mostly voted for or against you | The real starting moods of the four members' groups (they differ per career) and the real deterministic tally |
| **Six evenings** | Each first meeting costs one evening. Talking to someone again is free | Time is the scarce resource of the summer |
| **The people** | Club secretary, chief scout, captain, the four members' representatives, the shirt sponsor, and up to three coach candidates (11 in total) | Each says only what the real club state supports: forecast, weekly result, weakest line, contracts, unsettled players, licence gaps, crowds, the academy |
| **What we know** | A picture of the club in eight areas, filled only by the people you met. Unknown areas say whom to talk to | Facts are recorded at the moment of the meeting, with their source |
| **Asks and promises** | Most people ask for one concrete thing. You answer "You have my word" or "I can't promise that" | Every ask is feasible and measurable (see below) |
| **Objections** | Each ask shows who would object and why, but only if you have met that person. Otherwise: "You have not spoken to Graham Ellis yet" | Interests collide; what you know limits what you can foresee |
| **Coach interviews** | An interview costs an evening and shows how his style fits this squad and what he wants. You can also appoint without an interview | The coach's wish is remembered and judged in week 10 |
| **First board meeting** | Your promises, your coach, and the choice of direction. For each direction you see who you met is for and against it | The positions of the people you met |

## 3. The promises

| Who | Asks | Checked | Consequence |
|---|---|---|---|
| Arthur Bennett (Terrace) | Keep tickets at the current price all season | Broken immediately if you raise the price | Existing agreement system (trust, mood, AGM) |
| Graham Ellis (Treasurers) | Balanced budget with no transfer fees, or a 12-week reserve (depends on the forecast) | Existing policy checks | The policy is set at once |
| Helen Shaw (Promotion) | Complete the missing licence item before the AGM, if affordable; otherwise finish top three | Project completed, or final position | — |
| Sarah Doyle (Next Generation) | Found the academy this season (if affordable) | Project completed | You still have to start it yourself |
| The captain (only if aged 28 or over) | "Let me finish my career here" | Broken if he leaves the club this season | He becomes untouchable for staff. If broken, the whole dressing room loses morale |
| Dennis Marsh (sponsor) | Finish in the top half | Final position | Kept: £10k loyalty bonus. Broken: he takes his shirt deal to tender |

Saying no is honest and costs a little trust with that group. Saying yes to something that someone you met objects to costs trust with them. Groups you did not meet start the season slightly cooler: "The president never came to see us".

## 4. What this replaces

- `boardBrief` (the "Your first day" table) is no longer part of the route. The new career opens on the summer.
- Choosing a direction is no longer a menu of three buttons. It is a board decision, with the positions of the people you met.
- Promises at the start are recorded in the existing agreement system (`M.pacts`) and judged there. The captain and sponsor promises use a small register of their own (`S.fs.prom`).

## 5. Tests (seeds 11, 44, 777, 424242)

- **Browser flow at 390×844:**
  - title → election → summer → three meetings → promise → coach interview and appointment → "What we know" → board meeting → direction → season. 0 page errors.
  - Raising the ticket price after the Terrace promise breaks the agreement immediately; Terrace trust drops to 47.4.
- **Two seasons per seed,** with a bot that promises everything and then builds nothing: 0 errors.
  - The academy and licence promises are broken on every seed.
  - Seeds 44 and 777 are voted out at the AGM. 11 and 424242 survive.
  - A kept captain promise raises his morale.
  - This is the intended outcome: promising everything costs you.
- **UI bot** (seeds 424242 and 777, 120 steps): through the whole summer and a full season to round 14, 0 page errors.

## 6. Open

- Not yet played by a person on a phone.
- The coach's wish "a settled side and no interference" is not measured yet.
- People you did not see this summer do not seek you out later. A next step is for them to come to you, on their own initiative, when their interest is at stake.
- Founding promises use the existing AGM judgement. Whether six evenings is the right amount still needs a play session.
