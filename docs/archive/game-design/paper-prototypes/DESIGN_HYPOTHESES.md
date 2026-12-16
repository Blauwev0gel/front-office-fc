# Design hypotheses — gameplay research synthesis for the paper prototypes

14 December 2026 · Research and design proposal for owner review · Not approved design, not implementation, not a playtest result.

## 0. Evidence status
This synthesis draws on the repository's own research ([methods](../../research/GAME_DEVELOPMENT_METHODS.md), [loops and progression](../../research/GAMEPLAY_LOOPS_AND_PROGRESSION.md), [evidence log 01](../../research/GAMEPLAY_EVIDENCE_LOG_01.md), [benchmark register](../foundation/19_PRESIDENTIAL_POLITICS_AND_GAME_BENCHMARKS.md)), the [vision](../GAME_VISION.md), the [lessons](../../lessons-learned/LESSONS.md) and the [rejected first summer](../../lessons-learned/FIRST_SUMMER_REJECTED.md), and on the designer's general knowledge of the reference games.

**No game was played or watched for this study.** Evidence grades used below:
- **D** — developer description (from the repository's sourced research);
- **R** — player report (from the repository's sourced research);
- **K** — the designer's general knowledge of a game's widely documented structure, not re-verified in this session; treat as a hypothesis about the game, not an observation;
- **H** — the designer's interpretation or hypothesis.

## 1. What the player repeatedly does in the reference games
The question asked of each game: what is the repeated activity, why might it be enjoyable, and what does it imply for a president who does not pick the team?

| Game | Repeated player activity | Why it may engage (H) | Implication for Northport (H) | Grade |
|---|---|---|---|---|
| Football Chairman Pro 2 | Choose a manager and resources; watch his choices play out in fast matches; review finances; sell, build, reinvest | A fast match beat feeds a slow career; the chairman's decisions are few but persistent | Strongest evidence that a role without team selection can sustain long careers. Its agency is in *succession and capital*, not weekly decisions | D, R |
| Football Manager | Squad planning, scouting, training, tactics, selection, the inbox, the match | Constant competence-building; the match is a weekly verdict on hundreds of small choices | We must replace the density of small choices with fewer, heavier ones. The inbox-as-task-list is the failure we already made | D, K |
| President FC | Calendar advance, inbox, delegation policies, weekly review, finance, optional team override | Breadth; owner fantasy | Its delegation is routing ("approve/decline by default"), not judgement. Its optional team override is the shortcut we refuse | D, R |
| Football Club President 2027 / Football Club President (mobile) | Store listings: elections, coach refusals, interference consequences, desk dilemmas | Unknown — listings only | Direct competitors for an elected-president fantasy; desk-card dilemmas are exactly what we must not build | D only |
| Ultimate Soccer Manager 98 | The club as a place: an office, a stadium you extend, commercial buildings | Physical transformation is visible progress | The Dock End, the Back Field and the sports hall in prototype B are physical, visible progress | D, K |
| Hometown FC / Championship Manager / OOTP | (Register only) Long careers; OOTP's GM role delegates much and keeps contracts and roster strategy | Depth through persistent records and history | Records and history are what make a long career feel like *yours* | K |
| Crusader Kings | Characters with traits and memories pursue their own goals; the player manages relationships and succession | People remember; stories emerge from interests colliding | Memory lines in A; the reps and Tolland in C. A person's behaviour must change because of what happened, not because of a mood bar | D, K |
| Suzerain | Negotiate with named actors who hold offices and constituencies; commitments persist; votes | Words have weight; a deal is made with *someone* | Prototype C's pledges and representatives | D, K |
| Democracy 4 | Overlapping voter groups; policies with lagged effects | Legible trade-offs between groups | The verdict tests by group; but a slider-economy and political-capital currency are explicitly rejected | D |
| The Political Process | Elections against opponents with records and platforms | The opponent is a person with a case | Tolland as a challenger with a factual case file | D |
| John Company | Players hold positions in a company and trade favours, offices and votes, while the company acts | Politics *inside* an institution, about the institution's business | Closest analogy for a members' club where politics is about football business, not about popularity | K |
| RimWorld | Systems produce events; the player reacts and builds; the storyteller paces them | Emergent stories from causes | We take "systems cause events", not the storyteller: no pacing director that invents crises | D, K |
| Frostpunk | Scarce resources, groups wanting different things, laws that bind future options | Every decision costs someone | Scarcity and binding commitments (Pryce's floor, pledges) | K |
| Victoria 3 | Interest groups, legitimacy, slow economic consequences | Systemic depth | A warning about legibility: large systems are hard to read | K |
| Factorio | Design a machine; watch it run; debug it | Building something that works without you | Prototype A's mandate card: write the rules your people follow, watch, adjust | D, K |

## 2. Design lessons that shaped the prototypes
1. **Agency is achieving intentions, not answering prompts** (Johnson, via study 02). Each prototype lets the player state and pursue a goal without being given a task.
2. **The player's mental model matters more than the model's size** (Sylvester, via study 02). Each prototype uses a handful of numbers and makes every outcome traceable to one rule.
3. **A football role without team selection can sustain long careers** (FCP2 reports) — but those careers rest on succession, finance and building, not on weekly decisions.
4. **Delegation as routing is not delegation** (President FC manual). A mandate must change what a person *decides*, not which button they press.
5. **Politics must be about the institution's business** (John Company, LESSONS §6). The members' groups must mobilise or block football resources, not hand out approval.
6. **Persistence and memory create attachment** (Crusader Kings; vision §11). People remember being overruled, passed over or backed.

## 3. The highest-risk assumptions in the current design
Ranked by how much of the game depends on them and how little evidence exists.

| # | Assumption (source) | Why it is risky | Prototype that tests it |
|---|---|---|---|
| 1 | **A president who appoints people and does not approve their work will stay engaged** (vision §4.2, §13) | Removing approvals removes most of what previous versions asked the player to do. If nothing replaces it, the player becomes a spectator. Evidence log 01 left this open | A directly; B and C as alternatives |
| 2 | **Quiet weeks are acceptable** (vision §5) | True for a manager who has a match to prepare; less clear for a president who has nothing to prepare. The simulated trajectories show most presidential activity in weeks 1–3 | A (does reading the back room fill a quiet week?), B (pull content), C (programme notes) |
| 3 | **The match is the moment of truth for the president** (vision §8) | The president's influence on one match is indirect and small. In the simulations, the friendlies came out almost identical in every trajectory; a +1 team-strength change rarely changes a single result | All three; C makes results personal through pledges |
| 4 | **Decisions should come only from the four seams** (vision §5) | Correct for what is *pushed* to the president. If read as limiting what the president can *initiate*, it leaves no room for ambition | B (everything is pull) |
| 5 | **Members judge the club, not the paperwork** (LESSONS §6) | The simulations show a verdict built on concrete club facts can still let a mid-table "people's club" outpoll a third-placed one | C1, and the verdict model in all three |
| 6 | **The pre-season teaches the squad through what the player sees** (pre-season design §6) | Five friendlies with noisy impressions say little; the player may still ask for numbers | All three; impressions rule CORE §9.3 |
| 7 | **Realistic organisational detail produces depth** (foundation library) | The prototypes needed a small fraction of the nineteen foundation documents. Most detail never reached a decision | All three (by omission) |

## 4. Competing hypotheses tested
The repository's current hypotheses — building the organisation, building the club, leading the institution, discovering opportunities, experiencing football through employees — were recombined into three different *sources of enjoyment*, each with a different primary verb:

| | A — The Back Room | B — The Town | C — The Word |
|---|---|---|---|
| Source of enjoyment | Judging people; designing an organisation that works without you | Discovery and deal-making; seeing what others overlook | Conviction under scrutiny; staking your name |
| Primary verb | Appoint and write mandates | Investigate and combine needs | Pledge, back, persuade |
| How football enters | Through what your people decide (selection, signings, prices) | Through the capacity deals create (pitches, money, players, the ground) | Through what your words make others do, and through results judging your words |
| The world without the player | Staff act by inherited mandates; referrals wait | The town's opportunities go to Westfield or lapse | Tolland builds a case; silence is read as weakness |
| What a quiet week offers | The back-room log; "ask why" | The map; going to look | The reps' lines; optional programme notes |
| Main risk | Spectator after week 3 | Drifts from football into civic trading | Politics outweighs football |

All three share the world, the rules, the dice, the match and the money. A player who tries a B-verb in A (going to see the school) can do it; A simply gives no map, no rumours and no keys, just as C gives no mandate cards.

## 5. Constraints this work asks the owner to review
These are proposals, not decisions taken on the owner's behalf.

1. **Seams govern what is pushed, not what the president may initiate.** Vision §5 and the methods study already lean this way. Prototype B depends on it: the town's opportunities are found only by going to look. Proposed wording: "Nothing reaches the president except at a seam. The president may always go and look."
2. **A computed verdict is acceptable if it is computed once, from facts, and shown only through people.** The vision forbids counters the player can click. All three prototypes use a verdict formula that no action can move except by changing facts, shown only through representatives' words. Whether a player experiences it as a hidden counter is a playtest question.
3. **A president may promise something they do not control** (prototype C: "a young player in every XI"). The vision says the president never picks the team; C keeps that, but lets the president *promise* and then depend on the coach. This creates a real collision at a seam and should be tested, not forbidden in advance.
4. **"If the world is quiet, the president's week is quiet" may need a corollary:** the president always has something they *can* investigate. None of the prototypes adds events to fill quiet weeks; A and B add things to look at.

## 6. Unanswered questions (for human play)
1. After the coach is appointed, does the player in A still want to do anything?
2. Does reading what staff did, with reasons, feel like ownership or like watching?
3. Does discovery through key people (B) feel clever or arbitrary?
4. Does a deal that adds +0.25 team strength feel like football?
5. Does a pledge make the next match matter more (C)?
6. Does the player feel judged fairly by the members' verdict, without seeing its numbers?
7. Which character does the player remember after the session, and why?
8. Does any prototype make the player want to play the next season?

None of these is answered by the simulated trajectories.
