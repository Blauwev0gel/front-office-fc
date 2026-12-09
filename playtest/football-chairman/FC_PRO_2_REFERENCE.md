# Football Chairman Pro 2 — reference design & parity audit
Research date: 2026-12-08. Status: evidence-backed design baseline, NOT a completed hands-on reverse-engineering study.
Scope: independent browser game using our existing simulator. No extraction of proprietary code/assets. Reference gameplay mechanics, independently authored visual assets. No changes to shared engine or production game in this research round.

## 1. Evidence and limits
D = developer/product documentation; S = directly observed published screenshot; C = player account (anecdotal); I = inferred design proposal for our implementation; U = unverified. Historical Pro documentation is evidence of the inherited formula, not proof that all numeric rules remain unchanged in Pro 2. The current store listing includes the 2026/27 update. Videos below are located, not viewed end-to-end; no hands-on app access. Do not describe exact event order, frequencies, contract thresholds, starting balance, hidden probabilities, or difficulty curves as confirmed until captured.
The earlier V1 and V2 are NOT parity builds. V2 commit 048f8a3f2174ad380411fa88a020d95178e7e49c is the audited interface; it passed a controlled four-club season test, which says nothing about fun or reference parity.

## 2. The actual design thesis
The player allocates scarce capital and trusts a fallible football manager. The manager selects the team, finds talent and manages football; the chairman hires, negotiates, funds, sells and decides when to intervene. Winning today versus building a viable club tomorrow creates the recurring dilemma. Good decisions change the economic capacity for the next round, not merely a satisfaction meter.
Loops:
- Match: anticipation -> autonomous football -> emotion -> result / table / gate -> next event.
- Week: relevant proposal or news -> consider context -> negotiate/accept/reject/defer -> state change -> match. The order is a proposed abstraction, not verified app sequencing.
- Season: estimate affordable payroll -> budget -> recruitment / sponsorship / facilities -> matches and setbacks -> promotion/relegation -> awards and new economic baseline -> repeat.
- Dynasty: invest in youth and manager -> development -> sell or retain -> reinvest -> reach new divisions -> accumulate history and identity. Failure can mean financial collapse, not just a poor table position.
Historical developer target: season in 15–20 minutes [D1]. Use this as our benchmark, not a measured modern Pro 2 duration. 42 league games in the reference's 22-club double round robin [D2]. Predictable rhythm deliberately wins over literal real-world calendar fidelity. Our 46-week engine is not automatically a good player-facing clock.

## 3. Reference mechanics and engine mapping
Status refers to existing V2 presentation and the public engine API audited in this chat. Existing API is not proof of functional equivalence. Build adapter first; no parallel fictional cash ledger or duplicate football sim.

| Domain | Reference behavior and evidence | Existing implementation / gap | Priority |
|---|---|---|---|
| Career start | Create club at lower end of pyramid; takeover also supported [D3,D4,S1]. | V2 renames weakest team near tier 7 and inherits squad/assets; not true founding. Seed fictional club with calibrated squad, ground, income, unique IDs; preserve league integrity. | P0 |
| Chairman role | No lineup control or open-ended scouting [D3,D5]. | E.lineup, E.step, E.updateRecruitment; UI still exposes departmental proposals. Keep AI selection, hide generic department management. | P0 |
| Manager | Eight candidates; age, personality, passing/mixed/direct, attacking/defensive preferences; wage and fixed/rolling/interim terms negotiable [D3]; screenshot shows avatar, 3 ratings, happiness and salary options [S2]. | E.coachMarket returns mostly 3 generated options + free staff; E.hireCoach immediate, one quality and style, no negotiation/term UI. Adapter or isolated extension required; exact three rating definitions/ranges need observation. | P0 |
| Manager growth | Performance relative to expected finish, promotion, relegation, awards, experience, training courses and assistants affect ratings [D6]; age sensitivity changed in Pro 2 [D3]. | Need audit evolution of coach quality and poaching; no V2 manager contract/morale career arc. | P1 |
| Manager dialogue | Transfer focus by position, request style/formation change, backroom additions, training course, budget preferences [D3,D6]. | E.sportingMeetingStatus / squadNeeds / recruitmentPolicy are partial underlying facilities; replace bureaucratic language. No direct selection. | P1 |
| Budget | Transfer budget options incl. zero/normal/generous/max; community describes strict and zero strategies [D3,C1]. Recommended max wages is forecast surplus after non-wage running costs [D7]. | E.financeForecast, E.clubBudget, E.payroll, E.weeklyUpkeep; V2 lacks central weekly wages comparison and persistent budget selection. Show actual / sustainable / projected delta. Do not just relabel hard-coded 78% revenue rule as reference formula. | P0 |
| Buy player | Manager proposes, shortlist permits delayed decision, bargaining may continue [D3]. | E.recruitmentDesk, E.quote, E.buyPlayer, E.decideRecruitment, E.signFreeAgent. V2's discuss action is rudimentary; immediate buy skips some recruitment handling and wage/length negotiation. Need consistent transaction path and distinct shortlist state. | P0 |
| Sell player | Bids identify buying clubs, profit from sales may outweigh sporting loss [D1,D3]. | E.saleOffers, E.sellPlayer; no unsolicited sale event in V2. Need manager opinion and replacement cost; actual fee, financial and fan effects. | P0 |
| Renewals | Manager recommends renewal; player chooses terms, may decline [C2]; wage reduction clause for relegation [D3]. | E.contractPlan, E.contractQuote, E.renewContract, E.declineContract; V2 hides all renewal decisions. Routine automation vs consequential renewal; exact negotiation options unverified. | P0 |
| Loans / free agents | Available within transfer rules, loans can be recalled only in windows [D3]; community reports zero-budget recruitment [C1]. | E.loanStatus, E.decideLoan, E.freeAgentOffers, E.signFreeAgent. Audit if engine supports inbound loans; V2 lacks explicit flows. | P1 |
| Squad | Manager overview across rating, age, depth, style, first team/bench/reserves [D3,D8,S3]. | E.lineup, E.strength, E.squadNeeds and player data; V2 sorted by rating only. Show manager-selected lineup read-only, compact four diagnostics. | P0 |
| Player identity | Rating, form, fitness, happiness affect selection [D5]; distinct personalities trade off discipline, nerves, bargaining and commercial appeal [D9]. | Existing players/fitness/injury/skills and performance; check form/happiness and personality before mapping. Never invent scores. | P1 |
| Youth | Annual intake around age 15 (historical), quality tied to division and academy, delayed payoff, continued first-team development [D10,D3]. | E.pathwayStatus, E.trainPathways, E.updatePathways; current generated prospects need audit for distinct academy cohort and chairman promotion/loan decisions. | P1 |
| Match | live score and possession momentum, substitutions, penalties, top-flight VAR; post-match player ratings, cards and injuries [D3,D4,S4]. | Engine match events, goals, matchStats, lineup and minutes. V2 only first own fixture in lastRound and generic 5-minute replay; no pitch lineup, per-minute possession or complete cup handling. Do not claim final possession is live momentum; add real event timeline or label explicitly. | P0 |
| Match aftercare | Other results, league table, optional full commentary/momentum [D4]. | E.sortedTable, S.lastRound; V2 button leads to table, not other results; week may include multiple or no fixtures. Need queue for all owner matches incl cups, atomic checkpoint on each presentation. | P0 |
| Facilities | Incremental 1–99 rating, upgrade price and current/new weekly cost, relative standing [D11,S3]; Pro 2 limits large reductions [D3]. | E.projectQuote, E.invest, E.facility; V2 project catalogue and land blocker aren't equivalent. Show price and incremental maintenance, league benchmark; don't fake linear rating mapping without calibration. | P0 |
| Stadium | Four stand conditions/capacities, gradual deterioration, pitch quality, VIP options [D3,S5]. | E.estateSummary, E.estateQuote, E.buildEstate, E.stadiumCondition, E.usableCapacity. V2 generic stadium/land upgrade obscures per-stand choice. | P1 |
| Revenue | Ticket prices, season ticket discounts, food/drink/merch, sponsors, crowds, TV and prizes [D3,D7]. | E.ticketingOptions, E.commercialStatus, E.growth and finance; V2 offers simplified prices/sponsors. Season discount and concessions support not verified. | P0 |
| Supporters | Results, star sales and pricing affect demand; avoid excess capacity [D1,D3]. | E.stakeholders, E.supporterOverview; show both actual crowd/fan base and approval; not interchangeable. | P0 |
| Club failure | Overdraft, wage pressure, financial survival [D1,D7]; relegation may produce several years of struggle [C3]. | Owner confidence/tenure and cash reserve rules differ. Audit bankruptcy and debt thresholds; prevent termination for ordinary bad results without a corresponding club-governance reason. | P0 |
| Season change | Division information, cups and league history, yearly kits, awards, financial consequences [D3]. | E.nextSeason, S.history, owner.seasons; current summary minimal. Show promotion impact on receipts, payroll, facilities, squad and manager expectations before new commitments. | P0 |
| Legacy | Player annual history, records, Hall of Fame, trophy cabinet, 99 achievements, club sales/return [D3,D4,S6]. | S.history, performance, playerProfile, transferLog, staffLog; V2 lacks meaningful long-term record UI. Derive from persisted actual events. | P1/P2 |
| World | Seven uniform divisions, European/cup and world cup [D2,D3]. | Existing broader real-world pyramid and international competitions. Keep as deliberate deviation from parity unless approved otherwise; don't create another engine. | P1 |

## 4. UX inventory and what is actually observed
Published screenshots show standalone screen compositions, large central focus, compact data, human faces, distinct news stories and illustrated football spaces. These are NOT interchangeable generic white admin cards.
S1 newspaper takeover announcement: headline, chairman portrait, date, short story. Reuse the *concept*, not protected assets.
S2 manager negotiation: person, age, three ratings, happiness, highlighted preferred salary and alternatives, contract-expiry control.
S3 academy: illustration, rating, +/- increments, upgrade cost, old and new weekly costs, bank and divisional comparison. Squad screenshot: four manager assessment indicators, position-colored rows, form/fitness/happiness markers, age/expiry, first team and substitutes.
S4 match: result, minute, crowd, possession strip, illustrated formation with player names/ratings. Exact live update cadence unknown.
S5 stadium: isometric ground and per-stand capacity/condition.
S6 player profile: portrait, age, rating/position, stats/info/history tabs, seasons and awards.
Proposed navigation: persistent play progression with secondary club/team/manager/ground/finance/history screens reached on demand. Actual original home layout, tab labels, back behavior, onboarding prompts and transitions have not been observed in continuous sequence. Do not assert V3 is pixel-perfect. Use own art, names and layout assets.

## 5. Proposed concrete game-state contract (not claimed original sequence)
START -> create identity -> appointment candidate -> negotiate -> signed -> preseason budget -> financial setup -> EVENT_QUEUE -> MATCH_PREVIEW -> MATCH_REPLAY -> POST_MATCH -> NEXT.
EVENT_QUEUE takes the next meaningful engine-derived event; optional shortlist stores deferred targets; no event returns automatically to next playable fixture. Off weeks run without requiring an empty acknowledgement. Multiple fixtures must queue separately; cup ties must not disappear. At season end -> awards/finance/movement -> division introduction -> planning -> repeat.
Every decision has stable id, actor, reason, alternatives, cost now, recurring cash impact, sporting tradeoff, response and engine mutation. A decision is never resolved simply by hiding it. Reopen a deferred shortlist later; expire stale offers; save atomically. No advancement through irreversible pending decisions without explicit informed delegation. News is not necessarily a decision.
Example, proposed: manager recommends 19yo midfielder; fee 4k, wage 90/wk, current wage bill 1,050 vs affordable 1,100. Counter fee, negotiate contract, shortlist, decline. Signing raises weekly wage bill 40 above target; 52-week cost and cash reserve shown. Values illustrative, not measured FC Pro 2. A good sale may fund the signing or an academy upgrade. Player sees why two choices conflict.

## 6. Acceptance criteria before V3 public release
These are our design/test targets, not claimed benchmark measurements.
- Reference observation gate: capture first 10 minutes, full first season, summer transition, promotion/relegation and at least one manager change, sale, contract renewal and construction choice. Log screen sequence, labels, options, elapsed time, taps, events/fixture, balances before/after, and which decisions can defer. Record app version, starting mode and currency. Repeat with second season to distinguish fixed schedule and random events. If app/video unavailable explicitly mark gate unpassed.
- Mobile: 320/375/390/430 CSS px viewport, no horizontal overflow, no tiny buttons or reliance on hover, persistent next action; test real browser including Safari. No scroll hunting for routine progression. Visible decision cost and forecast.
- Functional: founding, manager negotiation, purchase & rejection & deferral, incoming sale, renewal, home and away match, cup game, budget, upgrade, season close, save/reload, next season. Engine integrity after each season. No duplicate fee or match after reload.
- Pacing target: experienced user 15–20 minutes/season (historical reference benchmark); actual measured playtime incl. replay, taps, events per match, % of empty screens. No arbitrary mandatory waiting. Record baseline and compare reference; do not force event density targets without observed reference.
- Economic validation: deterministic seeds and at least 20 seasons in low tier, promotion, relegation, youth-first and transfer-first strategies; report cash, payroll vs sustainable budget, points, capacity/attendance, transfer profit, manager turnover and failures. No guaranteed promotion, runaway cash, arbitrary game-over, or dominant free-money exploit. Compare reference ranges once captured.
- Emotional validation: human playtest logs 10 meaningful choices, 3 remembered people/events, next-season motivation, confusion and boredom. A passing smoke test alone is not acceptance.
- Isolation: branch-only game files, existing main engine unchanged; public deployment only after user-approved implementation and tests. Current live V2 stays unchanged during research.

## 7. Immediate implementation ordering after observation
P0a: repair core progression, founding baseline and meaningful financial feedback; compact reference-derived screens.
P0b: manager contract and transfer/renewal/sale negotiation as one coherent market loop.
P0c: full match queue including cups, post-match finances, season rollover and financial consequences.
P1: facilities, academy, manager career, history; P2: full achievements/trophy cabinet, kit variants, takeovers and challenge modes. Priorities are hypotheses pending observed app pacing; no extra systems unrelated to parity.

## 8. Source register
D1 https://football-chairman.net/blog/posts/five-tips-for-success-in-football-chairman (historical Pro)
D2 https://football-chairman.net/blog/posts/why-do-all-the-divisions-have-22-teams (historical design, reaffirmed in D3)
D3 https://football-chairman.net/blog/posts/whats-new-in-football-chairman-pro-2 (developer change list)
D4 https://apps.apple.com/us/app/football-chairman-pro-2/id6499549945 (current listing and release notes)
D5 https://football-chairman.net/blog/posts/how-your-manager-picks-the-team
D6 https://football-chairman.net/blog/posts/what-factors-affect-my-managers-stats
D7 https://football-chairman.net/blog/posts/how-is-the-recommended-max-wage-figure-calculated
D8 https://football-chairman.net/blog/posts/tips-to-keep-your-teams-form-consistent-all-season
D9 https://football-chairman.net/blog/posts/explaining-player-personalities
D10 https://football-chairman.net/blog/posts/how-does-the-youth-system-work
D11 https://football-chairman.net/blog/posts/making-improvements-to-your-youth-academy-and-training-facilities
S1 https://appsmenow.com/walkthrough/189454-football-chairman-pro-2
S2, S4, S5, S6 https://mwm.ai/apps/football-chairman-pro-2/6499549945 (published app screenshots)
S3 https://www.iphon.fr/post/football-chairman-pro-2-creez-club-conquerez-monde (paired facility/squad screenshots)
C1 https://www.reddit.com/r/FootballChairman/comments/1l41nod/
C2 https://www.reddit.com/r/FootballChairman/comments/1i6x9uv/
C3 https://www.reddit.com/r/FootballChairman/comments/1g5l21h/
Video leads, NOT watched: https://www.youtube.com/watch?v=dlJZhx6FAxI ; https://www.youtube.com/watch?v=_D9OIp6XSsA
Internal: playtest/football-chairman/index.html (V2), smoke.cjs, playtest/football-simulator/engine.js. Read directly through GitHub. All numeric proposals and acceptance thresholds in this document are ours unless explicitly attributed.
