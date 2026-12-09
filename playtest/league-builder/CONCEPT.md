# LEAGUE BUILDER — concept 01
8 December 2026 · paper design only · no approval to implement
Working title; independent from Football Commissioner. Preserve existing game versions and engine. This is a deliberately small concept test, not yet a complete validated game.

## 1. Player fantasy
Take charge of a professional football league and turn it into a football competition the world wants to watch. Starting with the existing Dutch football world, compete against other leagues for viewers, commercial value, desirable footballers and continental results. Clubs own their squads and play their own matches. The player owns the commercial and organizational strategy of the league, not the clubs or the national federation.

What can be mine? A league-wide broadcast and sponsorship portfolio, the calendar and match presentation rights within agreed boundaries, collectively authorized distributions and investment agreements, and a history of increasingly valuable competition seasons. These are contractual assets, not an invented prestige currency. The league is a recognizable entity that can grow or decline. Domestic match outcomes remain autonomous.

The player can define what kind of league to build through real decisions: a competitive league with several title contenders, an elite European export league, a talent destination, or a strong supporter-oriented competition. No mandatory strategy selection. No fake objective to reach 100 reputation.

## 2. Fundamental loop (different from Commissioner)
Build the next season's football product → sell scarce rights / negotiate investment → commit money and obligations → watch clubs play and autonomously develop → receive actual revenue and performance results → enter the next negotiation with a materially different competition and balance sheet.

A contract window is a natural strategic moment; a round of football is a natural entertainment moment. The main question is: can I make the next season more valuable or more compelling without sacrificing what makes this league worth watching?

The player chooses what to offer, not which problem to solve. No pile of dossiers. One potentially recurring decision puzzle is deciding how to package league coverage and allocate its proceeds. A second is choosing how to build club capacity with the league's share. Both must be enjoyable on paper before adding any other management system.

## 3. Existing engine: source inspection
Source: playtest/football-simulator/engine.js, main, blob cf8e03c9462d7b83ff98dee3793878d285c5be82, inspected 8 December 2026.
| Capability | Evidence and boundary |
|---|---|
| League schedules and results | fixtures lines 626–637; sortedTable 261; step 1746. Reuse sporting calendar. |
| Club reputation and recruitment | tierReputation 166, reputationYear 170, transfer filters 199–202. Reuse actual club attractiveness; no dynamic league-wide media brand currently established. |
| Actual stadium demand and attendance | fanDemand 417; supporterMatch/settleSupporters 478–492; gate/attendance records 515–525. These are domestic stadium metrics, NOT TV audience. |
| Club finances | newFinance 614–625, financeWeek 1194–1204. Media income is fixed by country/tier and regenerated weekly. A one-off change to finance.media would be overwritten. A future contractual revenue input must replace or supplement the proper source and avoid double counting. |
| Club infrastructure and development | projects/upkeep 529–555, offseason snapshot 1637, youth intake 1728–1735. Reuse where verified; owner-specific project behavior is not automatically available to an independent league. |
| Europe and ranking | EURO_BASE 641, euroCredit 643, euroSecond/euroFinal 650–655, initEurope 656. Actual results and prize cash exist. Existing access model needs verification before asserting dynamic UEFA ranking changes. |
| Promotions and persistent world | nextSeason 1684 onward. Reuse league identity and movements. |
| Missing | Independent league treasury and rights ownership, contractual audience and renewal model, competing commercial bidders, collective distribution control. No claim these exist. |
No new runtime test in this design round. Do not write code for missing systems yet.

## 4. Product and limits
The league controls a finite set of coverage rights. A rights contract cannot be sold twice. A domestic fixture is not a TV viewer count: digital audience must be separately modelled or omitted. Contracts include actual money, duration, covered matches, access restrictions, delivery obligations and expiry. Money from the broadcaster is external to the clubs/league and counted once. Existing baseline media income should be replaced by an active domestic rights agreement, not paid on top, unless explicitly an incremental product.

Possible levers: packaging free-to-air vs subscription, exclusivity and international distribution, timing of selected fixtures within sporting constraints, number of rights packages, club revenue distribution agreed collectively, direct reinvestment into shared football infrastructure. No player chooses lineups, transfers, match winners or individual club spending. Promotion/relegation preserved; changing competition format is not in the initial experiment.

What makes this game different: the league has finite commercial assets, actual counterparties, revenue that can rise through observable football outcomes, and a portfolio of commitments that changes from season to season. If the player still just adjusts a revenue slider, this fails.

## 5. Playable paper slice: sell the season
All figures fictional, illustrative game units €1m, NOT actual Dutch contracts or broadcaster offers. Four representative top clubs (A/B/C/D); a toy full season has four featured broadcast slots, each one match package. Existing season results and next-year terms are represented by this small test. Clubs retain ordinary gate/transfer/commercial income outside these rights.

League treasury opening 3. Rights bidders:
| Offer | Slots | Gross guaranteed payment | Cost/obligation |
|---|---:|---:|---|
| Premium exclusive | all four | 12 | Cannot sell any slot to another broadcaster. |
| Domestic subscription | 3 | 7 | Leaves one slot free. |
| Public broadcaster | 1 | 2 | Free-to-air slot. |
| International broadcaster | 1 | 3 | International slot; bonus 2 next season only if 2 distinct clubs reach continental knockouts. |

Player can take exclusive (12) OR domestic + public (9) OR domestic + international (10). Cannot combine exclusive with anything, or both one-slot deals with domestic. An unsold slot earns nothing. The international bonus is a contract renewal condition based on football, not a promise that exposure magically creates fans. Public deal gives one identifiable accessible match slot, not unmeasured audience growth. These simplified bids are not real market valuations.

Distribution: from gross receipts league retains 2 for operations; remaining 10/7/8 is distributed using either equal shares, or a negotiated performance package. For the paper example choose equal shares, fractions allowed, so clubs receive 2.5/1.75/2 respectively. Starting treasury 3+2=5. Choose no more than available free treasury, e.g. European support 4 to two qualifying clubs (2 each), or a shared training project 4 (longer-term, benefits must later be verified), or retain cash. No mandatory expenditure. This version of the puzzle exposes a potential flaw: identical league retention makes the premium offer purely better on immediate cash, unless access or renewal has actual value. Do not hide that.

### First adversarial pass
Premium gives each club 0.5 more than international and 0.75 more than public. If the international renewal bonus is only 2, then two years of premium still generates more guaranteed revenue than international unless future pricing changes. Public coverage is a genuine accessibility outcome, but it is not a mechanically meaningful investment yet. In a cash-only game, premium is the predictable answer.

Therefore DO NOT implement this paper slice as written. A second paper version must make each route economically and sportingly distinct: e.g. guaranteed premium cash with a binding long contract versus international package with a short term and conditional renewal; public route with an explicitly observable audience/attendance mechanism only if validated. Do not invent +5 reputation to make alternatives equal. The opportunity cost of long exclusivity should appear when a better bid becomes available, not as arbitrary punishment.

### Renewal design sketch (separate hypothesis; no engine claim)
Premium contract 12/year for 3 years, no break without compensation. Short international package 10 for year 1; a repeat offer 15 next year if 2 clubs make knockouts, otherwise 9; player may decline. Suppose year 1 and year 2 football result hits the condition and no other offer changes: 10+15=25 vs premium 24; if misses, 10+9=19. This is only a toy forecast, not a validated probability. The short contract creates real option value; the locked contract has downside if the league grows quickly and protection if it declines. Third-year commitment and rival offers need paper testing. The player should see their next expiry and the reason new bidders are willing to pay.

## 6. Football as the main screen
    LEAGUE BUILDER · EREDIVISIE
    2026/27 — Matchday 28
    PSV and Ajax separated by two points
    Tonight: Feyenoord in Europe
    The next rights negotiation opens this summer.
    [ Watch next matchday ] [ My league ]

"My league" opens existing commercial agreements and the actual next opportunity. Click a club or player from a match. Standings and title race are not administrative data to be hidden under a finance screen. On a relevant European knockout match, the player sees the existing international contract clause and knows why the outcome matters. After the match the actual result and contract eligibility are displayed separately. No invented crowd figures, no guaranteed causal attribution of sport outcomes to cash.

Long run: actual league value (annual guaranteed contract revenue, club finances and ability to retain/acquire talent, international results, domestic competitive balance, stadium attendance). Compare comparable seasons and leagues. No composite score required; rival leagues evolve through their own football economy. Meaningful long-term benchmark could be overtaking Portugal commercially and sportingly, but never equate a TV contract with UEFA coefficient.

## 7. A first session target
1. See clubs and their upcoming football calendar.
2. Compose one exclusive or modular rights offer; understand sacrificed terms and expiry.
3. Decide what portion of available league money to invest or retain.
4. Simulate a football period; watch actual matches and actual money reach clubs.
5. See whether the football result changes a future commercial opportunity.
6. Decide whether to continue, without an obligatory new task.

The entire central loop must survive without dossier cards, national team or federation politics. Later board governance only if the commercial game needs genuine counterparty constraints. Not every week must contain decisions. A contract signed in season 1 can matter in season 3.

## 8. Why this could still fail
The league director may still be a distant observer. Annual rights decisions may be too infrequent; cash-only bids may be obviously optimal; league value could become just a score. Club strengths can diverge even with equal payments. Rival leagues may have fixed media values rather than evolving markets. We have not established any of these as solved. Avoid the Commissioner mistake: a deeper simulation is not evidence of a fun game.

Next gate: paper compare three careers through 3 years of contract expiry and football results, with a bad season, a surprise European run and a promotion. Include a passive route. Explicitly compute expected and actual club income, treasury, signed rights, available future choices; assess whether people enjoy making the commercial decision and care about the next match. Do not use coding, automated prototypes or new game deployment before the paper gate. Independent human play remains outstanding.

Design decisions made without user specification: begin with Dutch league; assume independent commercial league operator and existing club autonomy; select rights-market puzzle as candidate core; all fictional cash numbers and contract lengths. User has expressed interest in League Builder, not approved these rules.
