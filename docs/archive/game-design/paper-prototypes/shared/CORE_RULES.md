# Core rules — shared by prototypes A, B and C

**Facilitator material. Do not show to the player.** These rules run the world in all three prototypes. Each prototype adds its own player verbs and a few extra rules in its own `FACILITATOR_RULES.md`; where a prototype rule and a core rule conflict, the prototype rule says so explicitly. All numbers are **prototype assumptions**, not approved game balance.

Read with [WORLD_STATE.md](WORLD_STATE.md) (who exists and what is true) and [DICE.md](DICE.md) (every random outcome).

---

## 1. The facilitator's four duties

1. **Run the world by the rules.** Every outcome comes from a rule in these files, a table in WORLD_STATE, or a pre-rolled number in DICE. You may not invent an outcome to make the session more exciting, to rescue the player, or to punish them.
2. **Show only what the president would know** (§9).
3. **Accept any reasonable action the president initiates** and resolve it through §7 (negotiation) or §8 (projects). The player is not limited to a menu.
4. **Record a design gap** whenever an action or situation is not covered. Resolve the gap conservatively: the counterparty "needs time to think", nothing changes this week, and the gap goes in the playtest log with the player's intention. Never improvise a favourable or unfavourable result.

## 2. Time

One turn is one week, Monday to Sunday. The session covers weeks 1–10: six pre-season weeks and the first four league rounds. Block resolution (§10) can carry the game to the AGM in May 1997.

| Week | Dates (1996) | Fixture (Saturday) |
|---|---|---|
| 1 | 1–7 Jul | none: players report back, fitness tests |
| 2 | 8–14 Jul | F1 Northport v Harbour Amateurs (home) |
| 3 | 15–21 Jul | F2 Riverside v Northport (away) |
| 4 | 22–28 Jul | F3 Eastbank Rovers v Northport (away, Division Two) |
| 5 | 29 Jul–4 Aug | F4 Northport v Castleford City XI (home, Division One side) |
| 6 | 5–11 Aug | F5 Northport v Dunmere (home, dress rehearsal) |
| 7 | 12–18 Aug | **R1 Northport v Westfield Town** (derby, opening day) |
| 8 | 19–25 Aug | R2 Saltmarsh Town v Northport |
| 9 | 26 Aug–1 Sep | R3 Northport v Kelby Athletic · transfer window closes Friday 30 Aug |
| 10 | 2–8 Sep | R4 Holmbridge United v Northport · session ends Sunday |

### 2.1 Order of a turn
1. **Monday — the world moves.** Resolve, in this order: (a) commitments falling due this week (payments, contract starts, deadlines); (b) the scheduled world events for this week (WORLD_STATE §6); (c) every autonomous actor rule whose condition is met (WORLD_STATE §5 and the prototype's rules), reading the labelled world roll the rule names; (d) replies to offers the president made last week.
2. **The week's report** goes to the president: what happened, who did what and why, what arrived, the coming fixture. Each prototype defines the form of this report.
3. **The president's week.** The player may ask questions, investigate and act, as much as they like. There is no action allowance. What limits them is the tempo of other people (§2.2), money, authority and deadlines.
4. **Saturday — the match** (§3). The coach selects; the facilitator resolves.
5. **Sunday — consequences**: finance (§5), morale (§4), the Gazette, and the state sheet update.

### 2.2 Tempo: the world sets the pace, not an action budget
- **People inside the club** (staff, players, board members) answer questions immediately. An instruction to staff takes effect next Monday.
- **People outside the club** (other clubs, candidates, agents, council, sponsors, bank, suppliers) answer **one exchange per week**: the president makes an offer or request this week, the reply arrives next Monday. A president can talk to as many outside parties as they like in one week, but cannot have two rounds with the same party in one week.
- **Exception:** if an outside party's deadline falls this week, they give an immediate yes/no to an offer that meets their terms.
- A party met in person and asked a plain question (not an offer) answers immediately with what they are willing to say (§9).

## 3. Match resolution

Football results come only from this procedure. It is a deliberately simple stand-in for the engine; it is not the engine and must not be described to the player as a full simulation.

### 3.1 Selection
The coach in charge picks the eleven by his own selection rule (WORLD_STATE §4.2). Formation is always 4-4-2 (1 GK, 4 DF, 4 MF, 2 FW); positions within a line are not modelled. The president never picks the team. If the president asks the coach to pick someone, resolve it as a request to staff (each prototype says how the coach reacts).

### 3.2 Team strength (TS)
**Northport TS** = average of the eleven players' current ratings (rating minus any fitness penalty, plus or minus development) + coach effect + cohesion + morale (league only) + any active event modifiers.

| Factor | Value |
|---|---|
| Coach effect | Rourke 0 · Doherty +0.5 · Garvey 0 for his first three matches in charge, then +1.0 · Gale −0.5 |
| Cohesion | −0.5 for a new head coach's first two matches in charge (friendlies count). Not for Rourke, who already runs training |
| Morale (league matches only) | +0.5 after two league wins in a row, until a league loss · −0.5 after two league losses in a row, until a league win · a draw returns morale to 0 |
| Event modifiers | As listed in rules, e.g. "−0.5 for 2 matches". Several modifiers add up |

Opponent TS is in WORLD_STATE §7. An opponent's TS changes only where a rule says so (e.g. Westfield sign a player).

### 3.3 Score
1. **Edge** = 2 × (Northport TS − opponent TS), rounded to the nearest whole number (halves away from zero), capped at ±4.
2. **Northport roll** = the two N dice for this fixture + Edge if Edge is positive + 1 if Northport are at home.
3. **Opponent roll** = the two O dice + the size of Edge if Edge is negative + 1 if the opponent is at home.
4. Each side's goals from its roll:

| Roll | ≤6 | 7–8 | 9–10 | 11–12 | 13+ |
|---|---|---|---|---|---|
| Goals | 0 | 1 | 2 | 3 | 4 |

### 3.4 What else the dice say
- **Scorers** (Northport only), one S die per goal in order: 1–2 the higher-rated forward; 3 the other forward; 4 Lowther if playing, otherwise the higher-rated midfielder; 5 the second-highest-rated midfielder; 6 the highest-rated defender (a set piece).
- **Injury**: if I1 = 1, a Northport starter is injured. I2 picks the line (1 GK · 2–3 DF · 4–5 MF · 6 FW), and within that line the highest-rated starter. I3 gives the length: 1–3 misses the next match · 4–5 the next three · 6 the next six.
- **Impressions** (friendlies, and any match the president attends and asks about): see §9.3.

### 3.5 Development and fitness (the only automatic changes to player ratings)
- **Mottram** starts at fitness −4. After each pre-season week his penalty shrinks by 1 under Rourke, by 2 under Doherty or Garvey (the coach in charge that week).
- **Lowther** gains +1 once he has started five league matches.
- **Pickles** gains +1 once he has started six league matches under a coach whose rule or mandate develops young players (Rourke always; others only where a prototype rule says so).
- **Mallory** gains +1 for every three matches he starts (friendlies count).
- **Kerr** loses 1 from round 12 (age). **Sully**, if signed, loses 1 from round 12.
- Transfer requests, resentment and similar states change a player's *effective* rating only where a rule says so (e.g. Lowther −1 while a transfer request stands).

### 3.6 Morale and dressing room outside matches
- **Rourke's backers**: the number of senior players who openly back the interim for the job. Starts at 8 (of 18). Each pre-season friendly under Rourke: win +1, draw 0, loss −1. This is a description of real players (WORLD_STATE §3 lists who they are, in order), not a meter the president can act on directly. It matters only through the rules that read it.

## 4. The league
Twelve clubs, 22 rounds, three points for a win. Top two are promoted. The bottom club must apply for re-election (career-scale failure). Northport's fixtures are in WORLD_STATE §7; the other results are pre-resolved in DICE §3. League position is decided by points, then goal difference, then goals scored; other clubs' goal difference is in DICE only implicitly, so where Northport tie on points with a club, the facilitator computes that club's goal difference from DICE §3.

## 5. Money

One cash figure, updated every Sunday. Wages are paid weekly. All amounts are in pounds.

### 5.1 Weekly outgoings at the start
| Item | £ per week |
|---|---|
| Player wages (18 players, WORLD_STATE §3) | 1,515 |
| Staff: Rourke 150 (U18 job 110 plus interim top-up 40), Oakes 120, Harper 40, Fielding 50, Pike expenses 10 | 370 |
| Running costs: travel, kit, utilities, insurance, league fees | 400 |
| **Total** | **2,285** |

Any signing, appointment or departure changes these from the following Monday.

### 5.2 Income
| Source | Rule |
|---|---|
| Bar and lottery | £150 a week in weeks 1–6; £350 a week from week 7; plus £300 in a week with a home league match |
| Pre-season friendlies | Home: attendance × £3 (F1 400, F4 700, F5 350). Away: £300 share |
| League gate | (attendance − season-ticket holders) × £4.50 for each home league match |
| Season tickets | Sales total from §5.3. 60% is received Sunday of week 6, 40% Sunday of week 8 |
| League central payment | £2,000, Sunday of week 7 |
| Shirt sponsor (Marsh Motors) | Current contract ends 30 September and pays its final £2,000 in week 9. The renewal (WORLD_STATE §5.2) pays a quarter of its annual value in block B and again in block C |

### 5.3 Season tickets
Price is set by the club secretary within his mandate (last season £65; his proposal for 1996–97 is £75) and goes on sale Monday of week 4. Sales close Sunday of week 8.

**Sales = 380 − 4 × (price − 65)**, then add:
| Modifier | Change |
|---|---|
| Dock End closed after the inspection (week 5) | −40 |
| Dock End open but capacity cut (partial repair) | −15 |
| Head coach announced by Sunday of week 6: Doherty +30 · Garvey +10 · Rourke confirmed 0 · Gale −10 |
| Lowther sold before sales close | −30 |
| Sully signed before sales close | +15 |
| Each pre-season friendly won +5, lost −5 |
| Prototype-specific modifiers (e.g. Terrace sales push) | as stated in that prototype |

### 5.4 League attendance
**Attendance = 1,450**, then add:
| Modifier | Change |
|---|---|
| Derby v Westfield | +900 |
| Each of the last three league results: win +60, loss −60 |
| Lowther sold | −80 for the rest of the season |
| Doherty appointed | +100 for his first three home league matches |
| Each signing rated 12 or more (as seen by the crowd: Sully, Crane) | +50 for his first three home league matches |
| Capped at ground capacity | full 3,200 · Dock End partially repaired 2,500 · Dock End closed 2,000 |

### 5.5 Obligations the president does not yet know about
- **VAT arrears £9,000**, due Thursday of week 9 (deferred by the previous chairman). Margaret Pryce knows.
- The overdraft facility at Northern Counties Bank is **£20,000**. Interest: the facilitator deducts 1% of any overdrawn balance each Sunday.

### 5.6 When money runs out
- Cash below −£20,000 on a Sunday: the bank bounces the wage run. The players are not paid that week; the league is notified. If cash is still below −£20,000 the following Sunday, the club enters **administration**: the session ends in failure (the president is removed by the board under the constitution's insolvency clause).
- Margaret Pryce refuses any payment that would take cash below her floor of **£5,000** unless the board has passed a resolution for that spend (WORLD_STATE §2.2). This is a rule of the club, not a game limit: the board can change it.

## 6. Authority

The constitution (WORLD_STATE §2) says who may decide what. Staff act within their mandate without asking. They refer to the president only what lies outside it. The board (five members including the president) decides reserved matters by simple majority; the president has the casting vote on a tie. Board members vote by their rule in WORLD_STATE §5.3. A board meeting can be called any week; it sits on Thursday.

## 7. Negotiation and consent (every outside party and every person)

Every person who can say yes or no has an **interest sheet** in WORLD_STATE §5 or a prototype file: **Wants** (each with a weight 1–3), **Won't** (hard lines), **Threshold**, **Clock** (when they act on their alternative) and **Alternative** (what they do if there is no deal).

1. List the terms offered. For each Want the offer satisfies, add its weight. Partly satisfied Wants score nothing unless the sheet gives a partial value.
2. If the offer breaks any **Won't**: refusal, and they say which line.
3. If the total ≥ **Threshold**: acceptance.
4. If the total = Threshold − 1: a **counter-offer** naming the cheapest unmet Want.
5. Otherwise: refusal, with the person saying in their own words what mattered most to them (their heaviest unmet Want).
6. Repeating an identical offer gets the identical answer. Nobody is won over by being asked again.
7. When the clock runs out, the party takes its alternative, whether or not the president is still talking to them.

Negotiation is deterministic. Uncertainty sits in what the president knows about the sheet, not in a dice roll.

## 8. Projects without a counterparty
If the president wants something done that no rule covers and that involves no outside party (paint the stand, start a programme, reorganise the shop):
- Small (≤ £500, one week), medium (≤ £3,000, three weeks) or large (≤ £15,000, eight weeks) by the facilitator's judgement of scale; the cost is paid.
- It has **a mechanical effect only if a rule gives it one.** Otherwise it happens in the fiction and has no effect on matches, money or votes. Record the player's expectation as a design gap.

## 9. Information
### 9.1 What the president always has
The player-facing [NORTHPORT_1996.md](NORTHPORT_1996.md) brief, the fixture list, the league table, the cash figure on Sunday, the squad list with ages, wages and contract ends, and whatever the week's report contains.

### 9.2 What the president never sees
True ratings, coach effects, interest-sheet weights and thresholds, future world events, rule numbers, dice tables. Describe them only through people.

### 9.3 Ratings in words
Staff describe a player with this scale, after applying their own bias (WORLD_STATE §3):

| Rating | ≤8 | 9 | 10 | 11 | 12 | 13+ |
|---|---|---|---|---|---|---|
| Words | not ready / past it | a squad player | solid at this level | good at this level | one of the best in the division | too good for this division |

**Impressions from a match.** After each friendly, and after any match the president asks about, the facilitator reports what the president saw of three players: the youngest starter, then the two the president asked about (or, if none, the two most recently signed or returned). Use Imp1–Imp3 in that order: 1 → rating −2 · 2 → −1 · 3–4 → true · 5 → +1 · 6 → +2. Describe the result in the words above, framed as "on Saturday he looked …". A single match is weak evidence and the facilitator never says otherwise.

### 9.4 Questions
A person answers what they know and are willing to say (WORLD_STATE §5 lists this as **Knows** and **Will tell**). If nobody the president can reach knows the answer, the answer is "nobody seems to know". Never volunteer a hidden fact because the player is stuck.

## 10. After week 10: block resolution to the AGM
To test seasonal and career consequences without playing 30 more turns, the rest of the season is played in three blocks:

| Block | Rounds | Weeks | Includes |
|---|---|---|---|
| A | R5–R10 | 11–19 (9 weeks) | Members' quarterly meeting (week 12); sponsor renewal starts |
| B | R11–R16 | 20–31 (12 weeks) | January transfer window (week 27); sponsor payment; winter |
| C | R17–R22 | 32–44 (13 weeks) | Easter; season end; AGM in week 46 |

At the start of each block the president may make any decisions, as in a normal week (outside parties still answer once per block). Then the facilitator plays every match of the block in order with §3, applies money per week (§5) and fires any rule whose condition falls in the block, and reports the block as one longer report. **Winter rule:** in block B every Northport match gets −0.25 TS (frozen pitches, lost training), unless the club has indoor training access (prototype B can create it).

## 11. The members' verdict (AGM, May 1997)
The constitution gives every member one vote on a motion of confidence in the president at the AGM. If Ray Tolland stands against the president (WORLD_STATE §5.3), the vote becomes an election between the two. Either way, the president keeps office with more than 50% of votes cast.

Each group's support for the president is computed **once, at the verdict**, from what actually happened. Nothing during the season adds to it. The player can learn what each group cares about from its representative, never the numbers.

| Group (members · turnout) | Starts at (share that voted for you in June) | Judged on (all from final state) |
|---|---|---|
| **Terrace** (220 · 70%) | 43% | Dock End at full capacity +12, partly open +4, closed −15 · season ticket ≤ £70 +8, ≥ £80 −8 · Lowther sold −8 (−4 if the fee was £25,000 or more) · Kerr dropped from the side without the president speaking to him −6; Kerr still captain or given a role he wanted +4 · league finish top four +10, ninth or lower −10 · each league win against Westfield +4, each loss −4 |
| **Treasurers** (130 · 85%) | 62% | cash at the AGM ≥ £10,000 +12, ≥ £0 +4, overdrawn −12 · VAT paid on time 0, missed −10 · any borrowing beyond the overdraft −8 · player wage bill more than 15% above the start −6 · transfer income of £20,000 or more +6 |
| **Promotion** (170 · 75%) | 50% | promoted +25 · third or fourth +10 · fifth to eighth −5 · ninth or lower −15 · head coach with a promotion record (Doherty) or Division Two experience (Garvey) +5 · each signing rated 12 or more +3 (max +9) · Lowther sold −6 |
| **Next Generation** (120 · 65%) | 59% | league starts by players aged 20 or under: 40 or more +10, 20–39 +3, under 20 −8 · Rourke still at the club in any role +5, gone −10 · Lowther sold for £20,000 or more with a sell-on +4, otherwise sold −4 · Mallory makes a league debut +3 |
| **All groups** | | each public promise to that group kept +8, broken −12 (prototype C replaces this line with its own pledge rules) · the president gave no public account of his plans all season (no interview, no forum, no statement) −5 |

Clamp each group to 0–100%. In block resolution, overdraft interest (§5.5) is not charged; this flatters a club that lives in its overdraft and is a known simplification. **Votes for the president** = Σ (members × turnout × support). Votes cast = Σ (members × turnout) = 470. Tolland's challenge does not change the arithmetic; it changes who stands and what the members hear (prototype C uses it more fully).

This is a formula, and the vision forbids counters the player can click. It is acceptable here only because it is computed once from facts the player could have known about and cannot be moved by any action other than changing those facts. Whether it *feels* like a counter is a playtest question (COMPARATIVE_ASSESSMENT).

## 12. Declared simplifications and known gaps
- The match rule is not the engine. Positions inside a line, tactics, substitutions and red cards are not modelled. If the group later wants engine outputs, the engine must be run outside this paper exercise and its results substituted; the engine is not changed for this.
- Other clubs' results are pre-resolved from base strength (DICE §3). A rival's signing changes only its matches against Northport.
- No cup competitions.
- Player ratings change only through §3.5 and named rules. Ageing is minimal.
- Coach effects are point estimates (a "good coach" is +1.0 TS). Real coaching quality is not one number.
- The world roll sequence was generated before the rules were finalised. Two rules were written after it existed: Lowther's response to a lapsed bid (WORLD_STATE §5.2) and Kerr's response to being dropped. Their thresholds (1–3 and 1–2) follow the same pattern as the other personality rolls and were not chosen to produce a particular result; a reviewer should still check them for bias.
- Anything else not covered: §1.4, record a design gap.
