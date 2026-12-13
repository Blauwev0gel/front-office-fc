# The pre-season: design

**Status:** draft for owner review, 13 December 2026. Nothing is built until the owner approves.

This rewrites the pre-season design of 12 December for the new game on `engine/`. The earlier version was written for the Terrace code and its fictional 1996 world; it remains in history.

**Owner decisions:**

| Decision | Choice | Decided |
|---|---|---|
| The interim coach | A real candidate for the job, with their own ambition | 12 Dec |
| Length | Six weeks before the first league match | 12 Dec |
| Variation | Everything that happens comes from the world, so every start is different | 12 Dec |
| World | The real football world of today, from the engine database | 13 Dec |
| How you became president | Elected by the members of a members' club | 13 Dec |
| Level | Low in the pyramid | 13 Dec |

---

## 1. What it should feel like

You were elected president of a semi-professional members' club in English non-league football a few weeks ago. It is July.

The players come back to training on Tuesday and Thursday evenings, after their day jobs. The manager who got the club this far has just left for a bigger club and taken the best striker with him. The youth coach is taking training and wants the job. Clubs from the division above are asking about your goalkeeper. The league's ground grading inspector is booked for week four, and the covered terrace behind the goal has needed work for years.

Nobody waits for you. After six weeks you know your squad because you saw it play. You have made a few hard choices, and the members, the dressing room and the local paper know what kind of president you are.

## 2. The starting position

Everything here is read from the world, so it differs per career.

| Element | Source in the world |
|---|---|
| **The club** | A real club in the English pyramid at tier 5 or lower, the levels the engine treats as non-league. The player chooses from the clubs the database holds at those tiers. In this game every club the player can lead is a members' club. |
| **The squad** | The club's real players from the database: their ages, positions, contracts, wages and fitness. |
| **The departed manager** | The club's own coach moves to a club higher up the pyramid that has a vacancy. A player follows if they want a step up and the new club needs that position. |
| **The interim** | The club's youth coach, generated as a person with their own style, age and ambition. |
| **Money** | The club's real cash position. Tight at this level by nature. |
| **The ground** | The club's stands and their condition from the engine. The worst stand is the one the inspector looks at. |
| **The election** | The members' vote that made you president. Each members' group voted mostly for or against you, and for a reason (§4). |

## 3. Six weeks of football

These things happen whether or not the president does anything.

| Week | At the club | In the world |
|---|---|---|
| **1 · Back to training** | First sessions: who comes back fit, who comes back heavy, who is still injured from last season. The interim takes training. | Managers' jobs open across the pyramid; candidates come forward. In later seasons these include coaches the world sacked elsewhere. |
| **2 · First friendly** | Home to a club two levels below. The interim picks the side. | Clubs look for players they really need. Bids arrive, some for ours. |
| **3 · An equal** | Away to a club from our own division. | Candidates for our job get offers from other clubs and can sign elsewhere. Free agents look for a club. |
| **4 · A test** | Home to a club from the division above, or a professional club's development side. Season-ticket sales open. | The ground grading inspector visits. |
| **5 · The fixtures** | Friendly. The fixture list is published: opening day and the first match that matters to the members. | Inspection outcome. The last bids before the league starts. |
| **6 · Dress rehearsal** | Last friendly. The squad for the opening day is settled. | The local paper wants an interview with the new president. |

**Friendlies are real matches with the engine's match simulation:** lineups, tactics, goals, cards, injuries and fitness. They do not count for any table or player statistic. A friendly injury is a real injury.

## 4. Who acts on their own

| Who | What they do by themselves | How it reaches the president |
|---|---|---|
| **Other clubs** | Look for players out of real need: positions where they are short or weak, within their own budget. | A bid for one of our players when their need is greatest. Some summers none comes, some summers two. |
| **Players** | Get fitter or not, play well or not in friendlies, and decide whether a club is good enough for them. A player with offers from higher up wants to go. | Through the dressing room, the captain and what the president sees in the friendlies. |
| **Managerial candidates** | Each has a real or generated career: promoted somewhere, sacked after a bad run, an assistant who wants their first job. They have demands, weigh other offers and can say no. | The vacancy runs on a clock. A candidate the president keeps waiting may sign elsewhere. |
| **The interim** | Takes training and picks the friendly sides in their own style (for example: young players first). Wants the job. Part of the dressing room backs them, and that grows or shrinks with the friendlies. | What the president sees in the friendlies is the interim's choice. Passing them over has consequences. |
| **The club secretary** | A volunteer who runs registrations, fixtures and season-ticket sales. Sets the season-ticket price within the range the board agreed. | Only when the members' groups want something the agreed range cannot give. |
| **The treasurer** | Keeps the club solvent and pays the bills. | When money for one thing means no money for another. |
| **The ground grading inspector** | Grades the ground on the actual condition of the stands and facilities. | Passed, passed with conditions and a deadline, or capacity cut. |
| **The members' groups** | Watch what happens and judge it by their own interest (below). | Through their representatives, only when their interest is at stake. |
| **The local paper** | Reports the friendlies and transfers, and wants to know what the new president intends. | What the president says in public becomes an expectation. |

**The members' groups at a non-league members' club:**

| Group | Wants | Voted for you because… |
|---|---|---|
| **The old guard** | Volunteers and long-time members. Wants the club to stay theirs: affordable tickets, the clubhouse, local players. | …or against you, depending on what you promised in the election. |
| **The ambitious** | Promotion and a step up. Accepts risk for it. | |
| **The careful** | The club must survive. No debt; the ground first. | |
| **The young** | Younger supporters and families. Wants a club that grows: youth teams, the women's team, the community. | |

## 5. What reaches the president

Only at the seams of the [vision](GAME_VISION.md): interests collide, a mandate ends, something is large or irreversible, or an outside party wants the president personally.

### The vacancy: the storyline of the summer

- Candidates appear over the weeks. The president can meet them, ask people in the game about them, and make an offer.
- Candidates can refuse, or sign elsewhere while the president waits.
- **The interim is a candidate**, with part of the dressing room behind them. If passed over, they:
  - accept it and go back to the youth set-up;
  - stay with resentment, which affects the dressing room; or
  - leave the club.

  Which of these depends on their ambition and how they were treated.
- A candidate can ask for something the club has to give: a budget, a say over signings, a full-time assistant. Saying yes binds the club.

### A bid for a player

There is no director of football at this level, so a bid reaches the president.

| Who | Typical position |
|---|---|
| The player | May want the step up. |
| The interim or new manager | Wants to keep the player for the opening day. |
| The treasurer | The fee pays for the terrace roof. |
| The old guard | A local lad leaving. |
| The ambitious | Sell, and lose the promotion push? |

Options:
- sell;
- ask for more;
- refuse;
- refuse and offer a better contract the club can barely afford.

Each has a price that someone pays. A player kept against their will plays and behaves accordingly.

### The ground grading

- **Repair now:** the money does not go to the squad.
- **Accept reduced capacity:** less income on matchdays and an angry old guard.
- **Ask the members for money:** a share issue or a fundraising drive. The members' groups decide whether they back it.

How serious it is depends on the actual condition of the ground.

### The season-ticket price

The secretary sets it inside the agreed range. It reaches the president only if the old guard and the careful want something the range cannot give.

### The interview

What the president says in public becomes an expectation the members' groups hold them to. Examples: promotion, no debt, our own youth.

**Promises are not a separate system.** They arise inside these situations:
- a contract promise to keep a player;
- a budget promise to win a manager;
- a price promise to the old guard.

They bind the club, and the people they were made to remember them.

## 6. How the president gets to know the club

- **From the pitch:** training reports, the fitness of returning players, and the friendlies. Each friendly has a match report: who stood out, who struggled, how the interim set the team up.
- **From people:** the interim, the captain, the secretary and the treasurer. Each sees part of the picture and has their own view.

**The player never sees the engine's true ratings.** A friendly says little, and a first impression can mislead.

## 7. What is different after six weeks

- **The manager:** who it is, what they wanted and what they were promised. If it is not the interim, how the interim took it.
- **The squad:** who left, who arrived, who is fit for the opening day.
- **The ground:** its grading and capacity.
- **Season tickets sold:** this sets the cash and the crowd.
- **What the president said in public**, and what each members' group now expects.
- **Relationships:** with the interim, the captain, the new manager and each members' group.

Then the season starts and everything carries on.

## 8. Check against the vision

| Element | Happens without the player? | Who wants something different? |
|---|---|---|
| Training, fitness, friendlies | Yes | The interim's choices against the president's preference |
| Bids | Yes, out of other clubs' real need | Player, manager, treasurer, members' groups |
| Vacancy | Yes: candidates sign elsewhere if the president waits | Interim, candidates, dressing room |
| Ground grading | Yes | The careful against the old guard |
| Season-ticket price | Yes: the secretary sets it | Old guard against the careful |
| Interview | Yes: the paper asks | Every members' group wants to hear something different |

**A president who does nothing still gets a summer:**
- the interim leads training and the friendlies;
- candidates sign elsewhere;
- bids lapse;
- the secretary sets the price;
- the inspection has its outcome;
- the season starts with whatever is left.

**There is nothing to click to raise trust, mood or support.** Relationships change because of what happened in football.

## 9. The engine: what we use, what we extend, what we do not use

**Used as it is:**
- the clubs, players, contracts, wages and finances;
- the match simulation: lineups, coach style, tactics, injuries, cards and fitness;
- each club's squad needs and the sale offers that follow from them;
- whether a player is interested in a club;
- free agents;
- the coaching market: generated candidates, and from the second season coaches sacked elsewhere;
- stands and their condition;
- supporters' sentiment and matchday income.

**Built in `game/`, around the engine:**
- the six-week calendar;
- friendlies, simulated on a copy of the world, with only fitness and injuries carried back;
- the interim;
- candidates with rival offers;
- the members' club and its groups;
- the inspection;
- the interview;
- promises.

**Not changing the engine yet.** The engine runs the summer as one step: one transfer window, then the league starts. For the first slice:
- bids to us come from the engine's own sale offers during the six weeks;
- the rest of the world's transfer window runs at the end, as the engine does now.

If that feels wrong in play, spreading the window over the weeks is a deliberate engine change with its own review.

**Not used:** the engine's own decision layer:
- its pop-up events (pay rise, protest, coach, budget, community);
- supporter demands;
- the board confidence number;
- automatic objectives and AGM approval;
- the owner's personal money.

That layer is the artificial decision generator the vision forbids. Building the slice includes checking which of these the engine runs by itself, and switching them off at the boundary.

## 10. Acceptance

- Two careers at different clubs, or the same club with different seeds, give recognisably different summers, and the reasons can be traced in the world.
- A president who does nothing still gets a coherent summer (§8).
- Every decision on the president's desk passes both vision tests.
- No true ratings are shown.
- A phone-size play session answers the four questions of the game feel charter: what did I want, what did I do, what did the club do on its own, and what changed because of me.

## 11. Open points

- **Which clubs the player can pick:** this follows from the database once `world.json` can be generated here (the download is currently blocked in the build environment).
- **The "match that matters":** a derby needs club locations. If the database has none, the members' groups simply look to the opening match and the first match against last season's top sides.
- **Promotion and relegation rules** at the lowest tiers follow the engine's pyramid allocations. These are checked when building.
