# Gameplay concepts — three genuinely different games
8 December 2026. Paper prototypes, NOT scripted events, actual save results or confirmed retention. AZ, Ajax, PSV, FC Groningen and FC Dordrecht are illustrative real clubs; names must be resolved from the starting database in implementation. Every number, selection, financial outcome and timeline example below is hypothetical. The current mandate lasts three seasons, so season four is conditional on re-election.

## Concept A — National Talent Chronicle
Fantasy: I am the president whose country becomes known for producing footballers. Main action: discover a bottleneck in the path from academy to senior football and change incentives for clubs, then follow the people affected.

Short: discover a player/club → inspect minutes/opportunity → decide whether to change incentive → advance to a football moment → see named outcome. Medium: follow cohort through transfers and annual intake, adjust policy only if evidence suggests a bottleneck. Long: compare generations and national-team representation; success opens different questions, failure reveals a different bottleneck.

Reward: anticipation of a debut, an intake or selection announcement; attachment to imperfect players; surprise when an overlooked player emerges. Agency is policy, not choosing lineups or signing players. No scouting minigame or personal control.

### First ten minutes (paper walkthrough)
| Minute | What I see and do | What creates curiosity |
|---|---|---|
| 0–1 | Newspaper opens on Netherlands, current U21 minutes and three named existing prospects with clubs, positions and appearances. I open one name. | Which of these players will actually get a chance? |
| 1–2 | Two clubs have different minutes patterns; existing academy solidarity and homegrown options show payer/recipient forecasts and selection incentive. | Is the problem opportunity or financial incentive? |
| 2–3 | I compare a mild academy grant, a homegrown fine and keeping current rules; preview likely opposition and exact terms. | Can I achieve change without forcing clubs to choose weak players? |
| 3–4 | Congress; I may submit a proposal, accept one meaningful existing concession or leave it. A failed vote is legitimate. | Will the coalition carry the proposal? |
| 4–5 | Continue to first qualifying football highlight, e.g. measured U21 debut or a club youth-minute milestone. Show club name, opponent and actual minutes. | Was the player selected because of the incentive? Show paired XI if available, otherwise only observed change. |
| 5–7 | First quarterly payment: biggest donor/recipient, club's current selection pattern; if youth did not improve, report that too. | Will the next selection differ? |
| 7–9 | Transfer or international selection, or next genuine sporting event. Follow the same ID even if the player moves abroad. | Will the prospect disappear from the domestic league but help the national team? |
| 9–10 | Season recap if reached, otherwise current progress; compare original question with evidence. Offer next event, not a compulsory review. | Should I keep the grant, change incentive, or wait? |

Actual timing depends on engine/device. If no breakthrough, do not generate one. Show a real match or the quarter review. Passive route: skip congress, follow any names, see real football and zero new policy impact. If testers enjoy passive equally but cannot explain why to act, hypothesis fails.

### Four-season example
1. AZ and Groningen already have young players with contrasting opportunities. Introduce a mild grant if voted through. A measured selection incentive and payment are visible; a prospect stays on the bench.
2. Clubs recruit more youngsters or do not; investigate genuine minutes. Consider a quota only if it addresses the observed bottleneck. One young player transfers abroad; no retention claim.
3. A followed prospect receives international selection, or another player emerges unexpectedly. Review financial burden on clubs and election. Lose office if real votes demand it.
4. If re-elected, follow next cohort while earlier players mature. Consider keeping existing policy if effective; no new law required.

Twenty seasons: generational turnover, clubs becoming recognizable developers, former prospects becoming internationals or fading; changing country comparisons and different bottlenecks. This is a hypothesis. Repeated intake screens without meaningful change will become stale.

Reuse: youthResponse, academy/homegrown flows, youthDossier/youthReview/youthStories, existing lineup scores, player IDs, national scan, history and advance. Minimum additions: persistent 3–5 tracked players, event identity/dedup, exact direct effect trace at selected XI, inline news-first entry and current player lookup. Risk: sports news interesting independent of presidential agency; false causality; hidden potential. Use observed stats and no forced follow choices.

## Concept B — Congress: the football parliament
Fantasy: I can pass a reform that seems politically impossible, without destroying the sport or losing office. Main action: construct a credible coalition around a policy with named winners and losers. The unit of play is a proposal, not a calendar week.

Short: identify proposal → inspect concrete objections → revise terms or offer a substantive concession → vote → see implementation. Medium: changing club circumstances and earlier commitments influence next coalition. Long: political history, rivals, election and shifting club memberships.

Reward: tension before roll call, surprise defection, satisfaction when trade-off succeeds, new options from previous commitments. No compulsory diplomacy each week or grinding influence.

### First ten minutes
| Minute | What I see and do | Anticipation |
|---|---|---|
| 0–1 | Headline: existing club demand based on actual financial or youth metrics; top-flight and league blocs identifiable. | Is it worth acting now? |
| 1–2 | Open one proposal, e.g. competitive balance fund. See exact projected net payer/recipient and threshold. | Who loses and why? |
| 2–3 | Compare intensity levels, red lines and possible compromise; show cost in cash/influence and actual policy effect. | Is a narrower law enough? |
| 3–4 | Choose no law, mild law or stronger law with existing cap deal. | Which votes really move? |
| 4–5 | Roll call reveals vote; rejected proposal is not a forced retry. | Did I read the coalition correctly? |
| 5–7 | Advance to quarter; actual cash flow and mood changes, one autonomous result from football. | Did compromise deliver what I promised? |
| 7–9 | Club demand may emerge from measured state, not guaranteed; open or ignore it. | New coalition opportunity or no need to act? |
| 9–10 | Review commitments and next Congress only if relevant, otherwise follow league or advance. | Will the original supporter still back me? |

Passive route: existing bloc motions and election may proceed; spectator keeps lawful default, no diary action requirement. No guaranteed hostile event. Need check expiry penalties before declaring passivity safe.

### Four-season example
1. Try balance levy; elite red line leads to cap concession or failure. Actual smaller redistribution leaves more money at big clubs.
2. Smaller clubs support stronger change, but one promoted club enters a different bloc. Revised terms might pass or not.
3. Rival campaigns on real dissatisfaction; election depends on existing votes/ledger. Player can defend compromise, repeal, or accept defeat.
4. If re-elected, new club composition opens a different coalition. Old commitments still matter where applicable.

Twenty seasons: shifting institutional constraints, named chairs and changed power balance. Risk: optimal formula reduces politics to manipulating sliders and mood. Votes must relate to understandable economic interests; no new currency. Avoid endless legislative tasks and don't import Suzerain's fixed authored plot.

Reuse: score/forecast, terms, red lines, deals, Congress, bloc demands, annual bloc assignment and election. Minimum: one proposal comparison card showing delta in concrete terms and reasons, expose real cash feedback with before/after votes, reduce optional diary UI. Main risk: football becomes wallpaper. Stop if testers remember vote score but no club or player.

## Concept C — The Football Economy
Fantasy: I build the most resilient and competitive football economy in Europe. Main action: direct scarce existing revenue through a chosen distribution system, then watch which clubs can afford development and whether the league changes.

Short: inspect two clubs' real budget position → compare money law and status quo → vote → observe direct cash transfer. Medium: club spending, sales, sporting outcomes, European prize money, competition balance. Long: self-reinforcing or fragile league model, rivalry with other countries and changing constraints.

Reward: immediate money movements plus longer sporting uncertainty. Unlike concept A, primary entity is club/league, not player. Unlike B, primary puzzle is allocation, not vote.

### First ten minutes
| Minute | What I see and do | Anticipation |
|---|---|---|
| 0–1 | Gazette shows current cash vulnerability and European performance, with real named examples from save. | Why is one league club richer than another? |
| 1–2 | Inspect two club financial records (income, cash, wages, transfers). | Is liquidity or competitiveness the priority? |
| 2–3 | Compare solidarity vs European pool, actual forecast payer/recipient and cash cap. | Who gives up money? |
| 3–4 | Choose a single reform or none; congressional threshold shown. | Will top clubs accept the cost? |
| 4–5 | Vote and advance; note next quarter date. | How much actually arrives? |
| 5–7 | Actual quarter ledger, no invented spending. A recipient may buy nobody; next transfer window available. | Can recipient turn cash into a stronger squad? |
| 7–9 | Transfer window, actual club buys/sales; compare measured budget and European results. | Is money accumulating in a few teams? |
| 9–10 | Review direct transfer versus observed sporting change. Continue or reconsider allocation. | Does my model need correction? |

Passive: cash still moves through ordinary revenues/fees and European competitions; no federation transfer tagged. No intervention may be rational.

### Four-season example
1. Solidarity sends cash down pyramid. Dordrecht or another actual eligible club receives payment; no guaranteed purchase.
2. A recipient invests or retains cash; another continues losing. Compare limited solidarity and targeted promotion support. 
3. A promoted club changes finances and bloc; European results may lag despite strong top clubs. Election tests whether constituency accepts model.
4. If re-elected, choose to maintain, alter distribution or wait. International comparison gives a benchmark, not a compulsory objective.

Twenty seasons: changing leagues, rival countries, growth and failure of clubs. Risks: money is too fungible to attach to a specific subsequent purchase; cash injection can break simulation balance, or no visible downstream effect. Do not state "thanks to our policy they bought X" without isolated evidence. 
Reuse plan/settleLaw, affordability, AI transfer and infrastructure hooks, promotion, coefficient and annual snapshots. Minimum: two comparable club financial snapshots and direct flow links, one financial highlight, optional next transfer window. No new economy engine or funding projects.

## Side-by-side test, not three separate products
Same initial state and match outcomes when no policy changes, same time controls. Give each prototype a single primary viewpoint (named player, proposal, club ledger) with the other two available as context. Counterbalance order to reduce novelty bias. Record voluntary actions, what testers remember, and why they continue. An attractive headline without agency is not a win.
