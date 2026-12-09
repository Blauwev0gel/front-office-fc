# PAPER GAME REVISION 02 — Build a football institution
8 December 2026 · paper only · proposed replacement mechanics for a focused one-season experiment.
Basis: PAPER_GAME_DESIGN.md, PAPER_PLAYTEST_KIT.md, PAPER_PLAYTEST_01.md and PAPER_PLAYTEST_02.md. Preserve those files. This is a new test, not a claim that the digital engine supports these mechanics. All clubs, people, contracts and amounts in this scenario are fictitious.

## 1. The hypothesis
The player should build something that does not yet exist, not buy a bonus or approve a regulation. The recurring activity is putting together a partnership between football institutions whose interests diverge. Football results can change those interests, and actual club resources can make a formerly impossible expansion possible.

We test one institution: a regional first-team development network. It competes for the federation's money with immediate European and national ambitions. Alongside it we test a media-rights consortium which cannot proceed without actual club commitments. Both are possible models for a future game, not additional systems to immediately implement.

A player can ignore both. If merely watching football remains more interesting than constructing the institution, the hypothesis fails.

## 2. Material and unchanged rules
Use the six clubs, players, opening treasury (12 units, €100k each), match formula, ordinary club income/wages, calendar, transfers, autonomous investment threshold, promotion, ageing and season-end solvency rules from the original PAPER_PLAYTEST_KIT. Use the original fixed first-year match rolls. Replace sections 4A, 4B, 4C and 4E with the rules below for this experiment. Section 4D (European cash support) remains. No old TV distribution or first-team programme can be stacked with these replacements. We test one year and the opening of the next; this is not a new twenty-year rulebook.

A club's alternative is always its ordinary football operation. No fabricated relationship points. All offer conditions are visible. Once a club accepts, its contract is binding; the president cannot retroactively withdraw earned payments. Offers that do not satisfy the conditions receive a refusal and can be revised before signing. No time cost or random reroll for resubmitting the same terms.

## 3. Opening scene: a real place, a real opportunity
Duinwijk's academy coordinator proposes a regional training centre. Elias Smit is 18, one quality point below the senior in his position. Duinwijk can operate as a hub, but it needs money and an affiliated club.

The player can inspect four relevant parties:
- Duinwijk: wants a durable academy, will contribute real money but must retain one unit of cash.
- Polder FC: wage bill exceeds revenue; Samir Vos is one point below his senior. Will consider giving him opportunities if there is a per-start payment.
- Rijnstad: Theo de Wit is two points below his senior. Club will not expose its league position on the same terms as Polder. Wants stronger compensation and relegation protection.
- Havenstad: has an immediate European window. A grant can push it over the autonomous investment threshold. This is an alternative use of federation funds, not a compulsory part of the hub.

The federation has 12 units. The opening question is not "raise youth norm?" but "who do you want to build this with, and what are you willing to guarantee?"

### The table on paper
    DUINWIJK REGIONAL CENTRE
    Proposed: host 2 seasons, one affiliated club
    External setup cost: 5
    Host contributes: 2 (cash 3 → 1)
    Federation contributes: 3 (cash 12 → 9)

    POLDER FC:   willing at 1 per U21 start, max 2
    RIJNSTAD:    refuses at 1; asks 2 per start
                 + 3 if relegated, max commitment 7
    HAVENSTAD:   separate European project costs 4
    ORANJE:      staff contract costs 5

A single agreement can be composed by writing the selected partner and terms on the sheet. Do not display all parameter variants as parallel cards. One live proposal, counterparty response, total available funds and actual contract implications.

## 4. The network contract
### Host and financing
Duinwijk accepts if its own contribution 2 leaves at least 1 cash and the federation pays 3 to external setup costs. Pay 2 from club and 3 from federation; no cash appears at another club. Host licence lasts for the current and next season. The host can activate only when at least one affiliate signs; offers can be explored without spending anything. Initial capacity is one affiliate, because there is one shared coaching placement in the setup. No arbitrary player action limit.

The host's youth policy is part of its voluntary institutional commitment: its U21 selection evaluation gets +1 while the centre is active. Its own youth receives the original training growth bonus (+1 at year end if at least one competitive start), in addition to ordinary growth. No extra rating for actual match strength. At intake while active, the host gets the original training intake bonus. The affiliate shares the training resource, gaining the same growth/intake rule while contracted; there is no automatic permanent selection bonus at the affiliate.

### Affiliate offer — two match periods
The first affiliate signs for P1 and P2. The club gets +g selection evaluation while its per-start grant is payable, where g is the promised payment per start (1 or 2). Each actual youth start earns g. Maximum two competitive starts. Reserve the maximum grant and any contingent insurance in the federation treasury. No payment on a missed start. No other matches count.

Acceptance is based on current sporting disadvantage d = max(0, senior quality minus youth quality), not a mood score.
- At d=1, a club accepts payment g>=1 if it is a genuine development opportunity and no conflicting commitment exists.
- At d=2, a top-flight club requires g>=2 AND relegation insurance 3. It refuses the cheaper offer; this reflects its sporting downside.
- At d>=3 or no U21, it declines this model; a training-only initiative might be designed later.
- At d=0, it already fields the player and does not qualify for the paid-start programme.
- Insurance is paid at year-end only if that affiliate actually relegates; otherwise return it to the federation. Unused appearance reserve returns after P2. Selection evaluation bonus ends after P2; the training access lasts until year end. Club selection still uses the original rule, and actual match quality never receives the subsidy bonus.

Thus D costs 2 maximum, C costs 7 maximum, not two interchangeable percentages. The host plus D costs 5; host plus C costs 10. The club's demand changes if the senior/player situation changes in a later year. We are explicitly testing fixed rational reservation conditions, not a fully autonomous negotiation AI.

## 5. The media consortium — new external income, competing interests
A broadcaster has an offer to buy an incremental set of regional coverage rights. This does not replace or double count ordinary club income. It requires signatures from exactly three of the four current top clubs and both lower clubs. Each included club grants the new rights exclusively for the remaining season; a club outside the consortium receives nothing and keeps its incremental rights unsold. It does not require a federation vote because these are voluntarily contributed rights, not a compulsory redistribution law.

The offer is for a one-off six units of external money, divided among the five signatories. Assign integer amounts; sum exactly 6; no federation contribution, no negative payments. Payment at the next completed period. Once signed, no new consortium during this season. Can sign before P1 or, if not signed, before P3; the same broadcaster offer remains until that second window. An unaccepted proposal costs nothing.

Club reservation terms:
- A current European participant still active asks at least 2; after elimination it asks 1.
- Other top clubs ask at least 2 if current cash <=2, otherwise 1.
- Both lower clubs ask 1 each.
- No club signs for less; a club that is excluded is not penalised in its ordinary income.

At opening A demands 2, B 1, C 1, D 2, E/F 1 each. One cannot include A AND D together with a third top club and both lower clubs: minimum 7 exceeds the broadcaster's 6. One can include A/B/C or B/C/D. This is a true participation constraint. The player may try any allocation, get concrete counterparty responses, and revise. There is no vote bar, approval bonus or arbitrary action cost. The existing election can record these real receipts (from external commercial contract) as a separate career record; for this one-year test do not modify the original election formula or claim a political outcome.

The choice of beneficiary changes cash and possible investment/senior sales. This is where football and negotiation meet. The consortium is intentionally small: it does not represent the real complexity of collective broadcasting.

## 6. The alternative: Oranje staff availability
Keep the European grant of 4 from original rule 4D. Replace national preparation with a single contracted staff team for 5: available only before P1, works through all three periods, +1 national strength. If not signed, the team takes another job; no late identical purchase. Explicit scenario assumption, not inferred from current digital engine. The real opportunity cost is a staff contract and a season of preparation. The player can still invest elsewhere or preserve cash. Do not add a late +1 equivalent button.

## 7. The new opportunity must come from actual football
At the start of season 2, an active host that promoted AND has at least 2 cash can expand its coaching capacity. It contributes 1, federation 2, retaining at least 1 club cash. This buys one additional affiliated coaching placement for the remaining active season. It does not give a rating bonus by itself. The new affiliate must still agree to terms under section 4, using then-current d and division. Existing affiliate contracts expire; the original capacity remains for renewing or replacing it. If host does not promote or lacks cash, this expansion is not available. The reason is its increased division income plus ability to cofund; no bonus card spawns merely because a player clicked the previous programme.

The paper test stops at this new decision. The full game's long-term institution mechanics, alternative hubs, staff market, multiple competing broadcasters and real external negotiations remain design work, not implied by this scenario.

## 8. Manual paired playthrough — identical fixture rolls, different agreements
All amounts in €100k. Programme payments are after league matches; media receipts after matches but before European result (no effect on match strength because no investment window occurs between); external cash transfers conserve the stated source/sink. At year end apply growth, forced sales and promotions. The national match rolls are the original kit ones. All three branches use the same slot rolls, not new randomly chosen draws. The player personas are hypothetical, not independent test subjects.

### Route H — build with Polder FC
Opening: attempt host plus Rijnstad using 1 per start. C refuses: quality disadvantage 2, requires 2 plus insurance. Rather than commit 10, choose D for 2. Host E pays 2 (cash 3→1), federation 3 setup plus 2 reserve, free 7. No national staff or European subsidy. Media negotiation first tries A/B/D/E/F; required total 7, broadcaster rejects. Choose B/C/D/E/F at 1/1/2/1/1. This excludes A and favours D, which is also the network partner. A retains its unsold incremental rights. All offers execute immediately; actual appearances and revenue are settled when earned.

P1: A beats D (13+2 vs 8+6); C beats B (11+5 vs 11+3); E draws F (8+3 vs 9+2). D and E youth start. D receives 1; consortium pays 6. A wins European round; Oranje beats Denmark. Cash A11 B8 C5 D4 E2 F2; federation free 8, appearance reserve 1.
P2: A beats C; D beats B; E beats F. D earns final 1. A loses in Europe. Oranje loses Belgium. B refuses offer 6 for Ravi (cash 9). A invests 3, core 9. Cash A9 B9 C5 D4 E2 F1; free 9, reserve 0. D's subsidy ends, E's voluntary selection policy continues.
P3: A beats B, C draws D, F beats E. Oranje draws Portugal and misses EK. A wins cup against E. End cash A10 B10 C5 D3 E2 F0. No forced sales. Top points A9 C4 D4 B0; E/F both 4, E promoted by core; B relegated. D and E receive ordinary +1 growth plus training +1: Samir and Elias quality 5 (three E starts, two D starts); Theo unchanged at 3. Federation free 10. E promoted with cash 2: expansion now possible; E could cofund 1, federation 2, leaving federation 8 before affiliate contract. This is an offer, not an automatic expansion.

Moment to continue: Elias is now first-choice at a promoted club; Samir no longer needs subsidy. Do I fund expansion to reach Theo, whose club refused my original offer, or preserve resources for the next national campaign? The new coaching seat did not exist before promotion.

### Route R — accept Rijnstad's demands
Opening: use C as affiliate at 2 per start with insurance 3. E contributes 2; federation pays setup 3 and reserves 7, leaving free 2. Cannot buy the national contract or European grant. Sign media consortium A/B/C/E/F at 2/1/1/1/1, excluding D. C accepts; A also gains external cash. This protects the difficult development opportunity at the expense of more flexible federation money and D's commercial opportunity.

P1: A draws D (15–15 totals); B draws C (14–14); E draws F (11–11). C earns 2; A wins Europe. National wins. Cash A13 B8 C7 D1 E2 F2; federation free 3, reserve 5.
P2: A beats C; D beats B; E beats F. C earns 2; A loses Europe; national loses. B refuses offer for Ravi. A invests 3 (14→11, core 9). Cash A11 B9 C9 D0 E2 F1; free 4, insurance reserve 3.
P3: A beats B; C draws D; F beats E. National draws; misses EK. A wins cup. Top A7 D5 C2 B1; E promotes on core. Cash before forced sales A12 B10 C9 D−1 E2 F0; D forced sale +3, senior place drops 4→3, wage 6→5. End cash D2. C stays up, so insurance 3 returns. Federation free 8 (12−3−4+3), reserve 0. Theo and Elias both grow +2 to quality 5; Samir stays quality 3, but his club's forced senior sale now opens a first-team spot independently. E can again cofund expansion. New available funds after possible expansion 6.

Moment to continue: Theo now matches his senior without grants. The same model no longer qualifies for him. D's forced sale opens a different pathway, but at a sporting/financial cost. I could use the new seat for another club rather than renew C. The insurance was genuinely binding through the season even though unused; it made other choices unaffordable.

### Route I — immediate international ambition
Opening: no network. Fund A with 4, national staff 5, free 3. A invests immediately (cash 8+4−3=9, core 9). Sign media A/B/C/E/F; D excluded.
P1: A beats D (16–15); C beats B; E beats F. A wins Europe, national wins. Cash A14 B8 C5 D1 E4 F2; free 4.
P2: A beats C; D beats B; E beats F. A loses Europe despite the grant (17–18 totals). National loses. B refuses Ravi offer. A winter investment core 10, cash 12. Other cash B9 C5 D0 E4 F1; free 5.
P3: A beats B; C draws D; F beats E. National beats Portugal; six points, EK qualification. A wins cup. Final points A9 C4 D4 B0; E promoted with 6. Cash A13 B10 C5 D−1 E4 F0; forced D sale makes cash 2, senior V3, wage5. Federation free 6. No host institution; E's promotion and cash do NOT unlock coaching expansion (no active centre). Theo/Samir/Elias no extra growth; Ravi grows normally.

Moment to continue: the EK exists and A has reached core 10, but the international club ambition has failed this year. I cannot expand an institution I did not build. I can reconsider a development project in season 2.

## 9. Compare outcomes and what the player did
| Outcome | H: Polder network | R: Rijnstad network | I: international |
|---|---:|---:|---:|
| Bond free at end | 10 | 8 | 6 |
| Federation max network commitment | 5 | 10 | 0 |
| Actual paid affiliate starts | 2 | 2 | 0 |
| Named development | Samir +2, Elias +2 | Theo +2, Elias +2 | none of these three |
| C end cash | 5 | 9 | 5 |
| D forced senior sale | no | yes | yes |
| A core | 9 | 9 | 10 |
| EK qualification | no | no | yes |
| European trophy | no | no | no |
| Host promoted | yes | yes | no host |
| Can cofund new placement | yes | yes | no |

The media proposal that attempted to include A and D was genuinely infeasible, and the host negotiation with C at one per start genuinely rejected. Changed signed terms have observable economic effects. The institution can create an expansion opportunity contingent on promotion and cash. All calculations use manual fixtures; we have not sampled other rolls. This test is narrower than a full career and does not validate actual game enjoyment.

## 10. Critique: still a risk of a solved puzzle
The host acceptance threshold and affiliate reservation rules are transparent and deterministic, therefore solvable. This is useful for a first paper test, but not sufficient political intrigue. There is no hidden personality or tactical deception; the only tension is actual competing interests. The broadcaster deal has only two feasible opening coalitions. In H the player can also afford the 5-unit national staff contract and still have 2 free; buying both may be attractive. On these same rolls H+national ends with 5 free and EK qualification, while retaining the network. It sacrifices the alternative of European grant and future expansion funds, not all other ambitions. This is not a proof of a dominant strategy, and we should not claim we have solved scarcity.

More importantly, the second-year expansion is the first genuinely new decision created by a football outcome. It still resembles buying an extra placement unless the new partners' terms and opportunity costs change. Before expanding to multiple institutions, test whether an actual player values the new choice enough to continue. Do not add more dossiers to fill quiet periods.

### Stress test: same project, no promotion
Repeat H unchanged except for lower-division P2 rolls 1/5 instead of 5/2. E loses (8+1 versus 9+5) rather than wins. P1 draw, P3 F wins; final lower points E1/F7. F promotes. E still records three youth starts, Elias still gains two quality points and the host still has 2 cash, but remains in division 2. No expansion under section 7. All federation and affiliate payments are unchanged; A beats F in the cup (14+3 versus 9+4). This separates institutional outcome from individual talent development: the programme works as a development intervention without unlocking the next seat. The continuation choice is whether to persist with the current centre, not an invented consolation event.

### Stress test: is expansion actually worth buying?
In H at the start of year two, D has youth quality 5 versus senior 4, so it no longer qualifies for paid starts. E already has a free original affiliate seat. C still requires 7; A's Milan is 4 versus senior 5, so A requires 2 under the simplified rules. Expansion costs 2 federation units. With 10 available, funding both affiliates plus expansion would cost 11. Buying the new seat immediately therefore leaves an unused seat if we choose C and cannot also fund A. We can simply choose C in the original seat for 7, or A for 2. The new capacity is a real option but not necessarily a useful one. This is an important design failure: a project must produce new opportunities the player actually wants to pursue, not merely unlock another purchase. The model should allow an expansion when a credible second partner can cofund its own participation or when a new market creates a real reason to have multiple partners. Do not assume the proposed expansion is a reward yet.

### Next gate: play the decision, not the mathematics
Ask an independent player to choose the host agreement, compose the media contract, decide whether to pay the national staff and then see P1–P3. Record the reason for each changed offer and whether they voluntarily want to use the expansion. Use the no-promotion fixture above alongside the promotion fixture. Compare actual players' desire to continue without inventing an extra event. If the player treats the negotiation as a solved arithmetic problem, test a materially different core (competition-building or an active football market) instead of adding complexity.

No implementation approval. No change to digital game or main.
