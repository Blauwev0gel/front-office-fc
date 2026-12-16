# The pre-season: design

**Status:** second draft for owner review, 13 December 2026. Based on [NON_LEAGUE_SUMMER_RESEARCH.md](../research/NON_LEAGUE_SUMMER_RESEARCH.md). Nothing is built until the owner approves.

The first draft of today assumed a professional club's summer. The owner rejected it as weak and not based on reality. Every element below is traced to the research (§ references in brackets), or is marked as a design assumption.

**Owner decisions:**

| Decision | Choice |
|---|---|
| The interim | A real candidate for the job, with their own ambition |
| Length | Six weeks before the first league match |
| Variation | Everything comes from the world, so every start is different |
| World | The real football world of today, from the engine database |
| Presidency | Elected by the members of a members' club |
| Level | Low in the pyramid |

---

## 1. What it should feel like

It is the last week of June. You were elected chair of a supporter-owned club in English non-league football at the members' meeting. Three days after the season ended, the manager took a job a level higher. Since then the club secretary has received seven-day approach notices for four of your players, and two of them have already gone.

The assistant manager is holding pre-season training with eleven registered players and whoever turns up on trial. The treasurer has last season's playing budget on one page and this year's electricity quote on the other. The fixture list comes out in two weeks. The league kicks off on the first Saturday in August.

Nobody waits for you. The other clubs build their squads from yours, and players go where the money and the minutes are.

You cannot pick the team, and you cannot sign the players yourself. What you can decide:
- who builds the squad;
- what they can spend;
- which players the club binds to a contract;
- where the money comes from;
- what you promise the members.

At the end of six weeks the team sheet for the opening day shows what those choices were worth.

## 2. The starting position

Everything comes from the world, so it differs per career.

| Element | How it is set | Research |
|---|---|---|
| **The club** | A real club at a non-league tier from the database (England, tier 5 and lower). In this game the clubs the player can lead are supporter-owned. | §1.8 |
| **The departed manager** | Moves to a club higher up with a vacancy. Takes players with them where those players are on non-contract terms and the new club needs them. How many depends on the manager's standing and the players' bond with them. Sometimes none; sometimes half the squad. | §1.2 |
| **The retained list** | Players under contract stay. Non-contract players are registered but free to be approached. Some were offered new terms and have not answered. | §1.1, §1.3 |
| **The interim** | The assistant or youth-team manager. Wants the job, has a style, and is backed by some of the players who stayed. | design assumption |
| **Money** | The club's real cash. The treasurer brings a budget proposal: last season's playing budget, rising running costs and expected gate. | §1.6 |
| **The ground** | Its current grade, and the grade the step above requires. If the club wants to be eligible for promotion, the gap must be closed by 31 March. | §1.7 |
| **The members** | The election result and what the members voted for. | §1.8 |

## 3. Six weeks

These things happen whether or not the president acts.

| Week | At the club | In the world |
|---|---|---|
| **1 · Last week of June** | The interim starts training with the remaining players and the first trialists. | Managers across the pyramid recruit. Approach notices land for our non-contract players. Candidates for our job come forward. |
| **2 · First week of July** | Training continues, twice a week, in the evening. Players with day jobs miss sessions. | More notices. Candidates take other jobs if no one has called them. Trialists come and go. |
| **3** | First friendly, against a side from a step below. The team sheet is full of "Trialist". | The fixture list is released. |
| **4** | Second friendly, against a side at our level. | Players weigh offers: money, minutes, travel, loyalty. |
| **5** | The big friendly, against a professional neighbour, if one was arranged. Otherwise a regular friendly. | The last signings across the league. The squads are almost set. |
| **6** | The dress rehearsal. The manager settles the squad and registers it with the league. | The local paper asks for an interview. |

**Friendlies** use the engine's match simulation (lineups, goals, cards, injuries, fitness). They count for no table or statistic. Trialists play in them.

## 4. Who acts on their own

| Who | What they do | Research |
|---|---|---|
| **Other clubs' managers** | Recruit from real squad needs within their own budget. They serve seven-day notices on non-contract players at clubs below or alongside them, including ours. Each club may approach a given player of ours once per season, and must leave 28 days after a notice before targeting another. | §1.2, §1.3 |
| **Players** | Decide where to play: pay, minutes, distance from work and home, and loyalty to a manager or the club. A non-contract player who gets a better offer usually goes. A player under 24 who leaves after refusing our re-engagement offer earns the club compensation. | §1.3, §1.5 |
| **Trialists** | Arrive through the manager's contacts and agents, play in friendlies, and are signed or sent away. | §1.4 |
| **Managerial candidates** | Each has a career and their own idea of what the job needs: a budget, a contract, players they would bring. They take other jobs if kept waiting. | §1.2 |
| **The interim** | Runs training and picks the friendly sides in their own way. Wants the job. If passed over, they accept it, stay resentfully, or leave. | design assumption |
| **The manager (once appointed)** | Recruits within the playing budget: brings players with them, signs trialists, offers contracts. Plays their own way. | §1.2 |
| **The secretary** | A volunteer. Handles registrations and notices, arranges friendlies and season tickets, and sends in the squad. | §1.6 |
| **The treasurer** | Pays the bills, forecasts cash, and proposes the playing budget. Cuts running costs within their remit, for example floodlight hours. | §1.6 |
| **The league** | Releases the fixtures. Holds clubs to the ground-grading deadline. | §1.1, §1.7 |
| **The professional neighbour** | Will play a friendly if asked and if it suits them. Often wants a 50:50 gate split. | §1.6 |
| **Members** | Follow it all. Some care most about the club staying affordable and theirs, some about promotion, some about the ground and the books. They speak through the members' forum and at general meetings. Large capital decisions and share issues need their vote. | §1.8 |
| **The local paper** | Reports signings, departures and friendlies. Wants to know what the new chair intends. | design assumption |

## 5. What reaches the president

Only at the seams of the [vision](GAME_VISION.md):
- interests collide;
- a mandate ends;
- something is large or irreversible;
- an outside party wants the president personally.

### The manager: the decision of the summer

Appointing the manager is appointing a recruitment plan.

- **Candidates come with a plan and a price.** Typical plans:
  - "I bring six players from my old club, and I need £X a week."
  - "Give me the young players and I will build."
  - "Keep the budget; I know this league."
- **The interim's case** is the players who stayed and the friendly team sheets.
- **Every week of waiting costs.** Candidates take other jobs, and players without a manager listen to other offers.
- **The deal binds the club:** the contract, the budget promised, and any say over the club's direction.

### The playing budget

The treasurer proposes and the board decides.
- **A budget the club cannot sustain** is a risk the members will judge.
- **A budget too small to compete with** loses the players who have options.
- **A manager who leaves budget unused, or spends beyond it,** is a matter for the president to take up.

### Keeping a player

An approach notice for a key player reaches the president when three things are true:
- the manager wants the player kept;
- keeping the player needs a contract the budget cannot cover;
- the player is weighing the offer.

The options:
- fund a contract outside the budget;
- let the player go;
- talk to the player, who may stay out of loyalty or may not.

Routine notices are handled by the secretary and the manager, and the president only reads about them.

### The big friendly

A friendly against a professional neighbour can bring more gate money than months of league football. The neighbour decides whether it suits them and names the terms: a gate split, the date, and whether season tickets are valid. Some neighbours say no.

The president's job here is to make the call.

### The ground

If the club wants to be eligible for promotion, the work must reach the required grade by 31 March.
- **Starting now** costs money that does not go into the playing budget.
- **Waiting** keeps the money but means the club cannot go up this season, whatever happens on the pitch.
- **A large project** needs a members' vote, for example one funded by a loan or a share issue.

### What the chair says in public

The local paper asks. What the chair says becomes the members' measure of the season: promotion, staying affordable, the ground, our own players.

### Promises are not a separate system

They arise inside these situations:
- a contract promise to a player;
- a budget promise to a manager;
- a ticket-price promise to the members.

The people they were made to remember them.

## 6. What the president sees

- **Team sheets and match reports** from the friendlies: trialists, injuries, who played where.
- **The secretary's register:** registered players, notices received, players gone, contracts.
- **The treasurer's cash forecast:** committed costs against expected income.
- **What people say:** the interim, the candidates, the captain, the treasurer and the members' forum.

**No true ratings.** The president judges players the way a non-league chair does: by watching them and listening to people.

## 7. After six weeks

- Who the manager is, what they were promised, and what the interim did about it.
- The squad registered for the opening day: who stayed, who left, and who came with the manager or from trial.
- The playing budget and the cash forecast.
- Whether ground work for the 31 March deadline has started.
- What the chair said in public, and how each part of the membership took it.
- Then the season starts and everything carries on.

## 8. Check against the vision

| Element | Happens without the player? | Who wants something different? |
|---|---|---|
| Approach notices, departures | Yes, out of other clubs' real needs | The player, the manager, the treasurer |
| The vacancy | Yes: candidates go elsewhere; the interim carries on | The interim, candidates, the remaining players |
| Trialists and friendlies | Yes | The manager's choices against the chair's hopes |
| Playing budget | The treasurer proposes one regardless | Manager, treasurer, members |
| Big friendly | No; it needs someone to ask. But the opportunity exists in the world | Neighbour, treasurer, season-ticket holders |
| Ground grading | The deadline runs regardless | The ambitious against the careful |
| Interview | Yes: the paper asks | Each part of the membership wants to hear something different |

**A chair who does nothing still gets a summer:**
- the interim keeps going;
- players leave on notices;
- the treasurer's budget applies;
- the season starts with whoever is left.

**There is nothing to click to raise trust or mood.**

## 9. The engine

**Used as it is:**
- clubs and players;
- the match simulation;
- each club's squad needs;
- player interest in clubs;
- free agents;
- finances and stands.

**The engine does not model the rules of this level** (research §3.8):
- no contract and non-contract players, and no seven-day notice;
- no trialists or day jobs;
- no friendlies or gate-share friendlies;
- no ground grade or 31 March deadline;
- no utilities costs.

**Two of these must be engine extensions, not game-layer additions,** because the rest of the world must follow the same rules as our club:
- contract and non-contract registration, with approach notices;
- summer recruitment spread over weeks, instead of the engine's single transfer step.

This is a deliberate engine change and needs the owner's approval. Without it, AI clubs would recruit by professional rules while our club plays by non-league rules.

**Built in `game/`:**
- the six-week calendar;
- trialists and day-job availability;
- friendlies, simulated on a copy of the world;
- the interim and the candidates;
- the members;
- the ground deadline;
- the interview and promises.

**Not used:** the engine's own decision layer (events, demands, the confidence number, automatic objectives). The vision forbids it.

## 10. Acceptance

- Two careers give different summers, for reasons traceable in the world. Examples:
  - a manager who took half the squad against one who took nobody;
  - a neighbour who agreed to a friendly against one who declined.
- A chair who does nothing gets a coherent summer.
- Every decision on the president's desk passes both vision tests, and the research shows it happens at real clubs.
- No true ratings are shown.
- A phone-size play session answers the four questions of the game feel charter.

## 11. Questions for the owner

1. **Approve extending the engine** with non-league registration (contract and non-contract players, seven-day notices) and week-by-week summer recruitment, so that the whole world follows the same rules (§9).
2. **The pyramid depth:** which tiers the database holds, and therefore which clubs can be chosen. This is known once `world.json` can be generated, which is currently blocked by the network in this environment.
