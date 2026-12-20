# Making it a game

Proposal, 20 Dec 2026, for the owner's approval. Nothing here is built.

The owner, after the dossiers: "We now have functional possibilities. Now it has to be translated into impact, growth: a real game. It is not that yet, and this is where we always get stuck. I want to avoid failing for the tenth time to create a complete game."

## 1. Why it is not a game yet

The club layer now has many **inputs**: budgets, mandates, dossiers, a meeting, a board. What it lacks is what turns inputs into a game. Measured against [3_WHAT_WE_LEARNED_ABOUT_PLAY.md](../3_WHAT_WE_LEARNED_ABOUT_PLAY.md):

1. **No goal you are playing towards.** There is a re-election number and a league target, but no ladder: no "where can this club be in five seasons, and how far up are we".
2. **Growth is not visible.** Members, crowd, ground and town change in numbers on panels. Nobody *sees* the club get bigger.
3. **Choices do not pay back where you can see it.** You approve a bar extension; what it earned is spread over matchday ledgers. Nothing says "your bet paid off".
4. **No proof that a good chairman beats an absent one.** Every earlier version failed this (§3 of the play document: the passive president did as well or better). We have not measured it for this version.
5. **We keep adding instead of deepening.** The dossier generators I built last are a new list of situations. That is close to the "25 case generators, a queue of pop-ups" failure. They are useful as texture, not as the game.

The pattern: each version builds the *machinery of a club* and assumes the game will emerge. It does not.

## 2. The game in one sentence

**You take over a small members' club and, season by season, make it bigger: a better team, a fuller ground, a stronger town behind it. Every season you promise the members something; at the AGM they judge whether you delivered.**

## 3. The three things the game is made of

### 3.1 The ladder (the goal)
- The club's **level** is visible at all times, as a ladder with rungs. Examples: league tier, crowd, members, ground grading, youth players in the first team, women's teams.
- Each season has a **season promise**, chosen at the AGM from what the members want: "promotion push", "a full ground", "our own youth", "debt-free", "a club for the whole town".
  - The promise is your mandate. Delivering raises your standing; breaking it is how you lose.
  - It replaces the abstract re-election percentage as the thing you play for.
- The long game: from step 7 towards the National League, and from a rented corner of a ground to a home of your own. How far is up to the player. Losing the vote ends it.

### 3.2 The flywheel (how growth works)
One loop that the player can see turning and can push:

```
results ──► crowd ──► matchday money + members ──► budget
   ▲                                                   │
   └── players, staff, facilities ◄── investment ◄─────┘
          town, volunteers, community ──► members, volunteers, grants
```

- **The main club screen is this flywheel, drawn as the ground and the town**: the crowd in the stands, the bar queue, the girls' pitch, the stand under construction. When a number grows, the picture grows.
- The weakest spoke is marked: "this is what holds the club back now". The game already computes this (`growthLoop`); today it is one panel among many.

### 3.3 Bets (what the chairman actually does)
- The chairman's play is **big bets with a payback you can follow**, not approvals:
  - a 3G pitch;
  - a bar extension;
  - a paid striker;
  - a girls' section;
  - a youth coach;
  - a fan campaign;
  - a loan to build a stand.
- Every bet gets a **tracker**: cost, what it has returned so far, and what it changed. For example: "Bar extension: €8,000 · returned €2,340 in 9 matches · queues gone". Or: "Striker: 11 goals · 4 points won · crowd +60".
- No action limits (owner's rule). The limits are money, time, the cash floor and the members' patience.
- Heads of department stay autonomous. Their **proposals become bets you can back**, with their reasoning, rather than permissions you must give.

### 3.4 Feeling it
- **Matchday is the heartbeat.** You are there: the crowd figure, the gate, the bar, the result, the league race. What your bets did shows on that day.
- **The season review** says what *your* choices did. For example: "Your three bets: +240 crowd, +€11,000, promotion race lost by 4 points". It says what the club became, and what the members will judge you on.
- **People texture stays, but thinner.** Dossiers appear only where they touch a bet or the promise: the bar manager, the striker, the girls' pitch. Never as a queue of their own.

## 4. What changes in what exists

| Keep | Change | Freeze or remove |
|---|---|---|
| Engine, data, world state, clock | Club tab becomes the drawn flywheel (ground and town), not a list of 12 departments | No new departments, panels or case generators |
| Budgets and mandates (set once a season) | Inbox shows bets, their returns and matchday; the meeting judges heads by the promise | "Your staff noticed" lists: they become bets |
| Dossiers, as context for a bet or the promise | AGM gets the season promise and the verdict | Dossier kinds that do not touch a bet or the promise |
| Heads as people with trust | Heads propose bets | — |

## 5. How we avoid the tenth failure

1. **The skill test decides, not the tests and not the feature list.** Four bots play the same three seasons on the same seeds:
   - absent;
   - random;
   - short-term greedy;
   - thoughtful long-term.

   The game only counts as a game if the thoughtful chairman clearly beats the absent one on the ladder: tier, crowd, members, a ground of their own, and still in office. If it does not, we fix the balance before adding anything. This is the one test I ask permission to run, every step.
2. **The ten-minute question.** After each step, the owner plays ten minutes and answers three questions:
   - Did I want to press ▶ again?
   - Did I see something grow because of me?
   - Did a match matter?
3. **No additions outside the plan.** Each step deepens the flywheel or makes it visible. Anything else waits.
4. **Small steps, each playable:**
   1. **Ladder and season promise:** AGM promise, ladder visible, end-of-season verdict. Skill test.
   2. **Bets with trackers:** every investment and head proposal becomes a bet with a payback tracker; matchday shows what bets did. Skill test.
   3. **The drawn club:** the flywheel as the ground and the town, growing visibly. Ten-minute test.
   4. **The season review:** what your choices did. Then decide what comes next, from the owner's play.

## 6. Questions for the owner

1. Is the sentence in §2 the game? If not, what is missing or wrong?
2. Is the ladder right: the climb up the pyramid plus a ground and a town of your own? Or is the goal something else (for example a club that lasts, or a club that is loved)?
3. May I run the bot skill test at every step? It is the only thing that has ever shown whether a version is a game, and it costs credits.
