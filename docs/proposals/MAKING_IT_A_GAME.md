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

## 6. The owner's answer (20 Dec): what the game is

> "A climb through the pyramid, a village that turns into a city, a following that grows, your players getting better, and an RPG-style system where you earn XP and can improve your own character. All of that around a political system in which you feel your bond with your club, players and staff."

This replaces the goal question. The five parts, and how each traces to world state:

### 6.1 The climb
- The league ladder, from step 7 to the National League and beyond, always on screen.
- **Where it lives:** the engine's leagues and promotion; the club layer only shows it.

### 6.2 From village to city
- The club's town grows in stages: **village → large village → town → large town → city**.
- What drives growth:
  - the club's reach: supporters and media;
  - community work: pitch hours, schools, girls' teams;
  - success.
- What growth brings:
  - more people to draw on: members, volunteers and crowd;
  - more and bigger local businesses as sponsors;
  - council grants and planning.
- It is drawn as a map that fills in: houses, a school, a high street, a business park.
- **Where it lives:** a new `ops.town` {population, stage, businesses, schools}, grown daily from club state. It feeds the existing members, sponsor and grant formulas.

### 6.3 A following that grows
- Supporters, members and season tickets, split into **factions**, each wanting something:
  - **Old Guard:** tradition, the ground, low prices;
  - **Families:** safety, prices, girls' and boys' football;
  - **Young Fans:** ambition, atmosphere, signings;
  - **Town Business:** a sound club, sponsorship, the function room.
- Factions grow or shrink with what the club does and with the town.
- **They are the political system.** Each faction votes at the AGM, and the season promise is made to them.
- **Where it lives:** `ops.factions`, derived from and feeding the engine's supporters and members.

### 6.4 Players who get better
- The engine already develops players: ratings change with age, minutes, coaching and facilities.
- Make that visible and personal:
  - every player card shows his curve and what made it move (minutes, coach, training ground);
  - the youth players you brought in;
  - a "player of the month";
  - a bond with you.
- **Where it lives:** engine player state; the club layer adds history and bonds only.

### 6.5 The chairman as an RPG character
- **XP comes from outcomes, never from clicking.** The play document warns that counters get farmed. XP sources:
  - a promise delivered;
  - a promotion;
  - a town stage reached;
  - a bet paid back;
  - a youth player debuting;
  - a faction won over.
- Each level gives a point to spend on **traits**. Each trait changes a real lever:
  - **Negotiator:** transfer fees, wages, sponsor deals;
  - **Orator:** AGM votes, how far trust falls after bad news, media;
  - **Builder:** building cost and time, grant chance;
  - **Networker:** council and town growth, board support, local business sponsors;
  - **Football mind:** scout certainty, seeing a player's potential;
  - **Leader:** trust gains with heads and players, loyalty when someone is poached.
- **Perks** at trait levels change what is possible. Examples:
  - "Local hero": the first trust loss in a season is halved;
  - "Old friends": a loyal head turns down an approach;
  - "Planning permission": a stand without a loan.
- Your build shapes the chairman you become, and so the club.

### 6.6 Bonds: the political system you feel
- Every person (head, player, board member) and every faction has a **bond** with you. The bond grows from shared history (the memory list that exists), not from button presses.
- **Bond levels:** stranger → known → trusted → loyal. Each level changes behaviour:
  - a loyal head stays when poached and defends you at the AGM;
  - a loyal player signs on for less and plays through a bad run;
  - a loyal faction forgives one broken promise.
- Broken bonds are remembered.
- The meeting, the dossiers and the AGM become where bonds are made and tested, around the climb and the promise.

### 6.7 Revised steps
Each step must pass the skill test (§5), with XP and bonds counted as farmable counters.

1. **The climb, the promise and the factions.**
   - The ladder is always visible.
   - At the AGM four factions each want something, and you make a season promise.
   - At the end of the season come the verdict and the vote.
   - Chairman XP starts here.
2. **The character.** Levels, traits and perks on real levers, plus a chairman screen.
3. **Bonds.** Levels for heads, players and factions, with their behaviour changes. Players' curves become visible.
4. **From village to city.** The town state, its growth and the drawn map, feeding members, sponsors and grants.
5. **Bets with trackers, and the season review.** What your choices did.

## 6. Questions for the owner

1. Answered in §6.
2. May I run the bot skill test at every step? It is the only thing that has ever shown whether a version is a game, and it costs credits.
