# Paper playtest 01 — attack the design, not the code
8 December 2026. Based on PAPER_PLAYTEST_KIT.md, blob abb90b11b006372fbf6f843e570c7f6498ead744. Manual rules walkthrough using its fixed rolls, with knowledge of the rolls. This is an adversarial designer test, not a blind human playtest. No code or live build changes.

## Test: can I combine the supposed competing ambitions?
Choose the three-club first-team partnership (6), national preparation (4), and broad TV solidarity (no federation cash). Start 12, reserve 6, pay 4, free 2. The vote is 4–2 by the existing rules. No club invests in summer. Club IDs and rolls as in the kit.

| After period | A | B | C | D | E | F | Free federation cash | Remaining reserve |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| P1 | 9 | 5 | 6 | 3 | 5 | 2 | 3 | 3 |
| P2 | 8 | 4 | 8 | 4 | 7 | 2 | 4 | 0 |
| P3 | 7 | 3 | 9 | 4 | 8 | 2 | 5 | 0 |

P1 and P2 competition scores follow youth route A. A wins both league games, B–C draws, D beats B. E draws then wins. A wins first European match and loses second. B refuses the transfer offer (cash 4). A cannot invest at winter (cash 8). P3 A–B draws (13+3 vs 11+5); C–D draws; F beats E. Final points A7, D4, B2, C2; B stays up on kernel strength, C relegates; E promotes on kernel strength. Cup A beats E (13+3 vs 9+4). No distressed club is forced to sell at year end. National preparation yields six qualification points and EK qualification. Six extra funded starts; Theo, Samir and Elias each gain one quality point. Federation has €500k free. No remaining reserve. The solidarity agreement continues. This is not a strictly dominant route: it sacrifices club strength, cash and Rijnstad's survival relative to some alternatives. But it buys three supposedly competing strategic rewards in one opening sequence.

## What breaks
1. Opening ambitions do not compete sufficiently. The player can buy national qualification advantage and youth starts while passing the broad TV fund, without meaningful negotiation. The combined route produces a credible trade-off for Rijnstad, but not an interesting initial budget dilemma for a player who values all three outcomes.
2. Political memory is weaker than advertised. For any nonzero delta, 2*sign(delta) outweighs the maximum memory of +/-1; liquidity reinforces the same sign. A club cannot reverse its vote on a proposal that makes or costs money solely because of memory. It only affects zero-delta voters. Broad solidarity starts with a guaranteed majority; repeal starts with the inverse allocation. Negotiation is optional rather than central.
3. National preparation can be bought immediately before the decisive last game for the same +1. Under the published fixed rolls, waiting until P3 yields the same qualification result as paying at the opening. The strategic choice is often to wait for more information. Waiting can be good gameplay; here the contract offers no reason to commit early other than protection against different earlier rolls. There is no preparation lead time or different staffing benefit in the paper model.
4. In this simplified youth programme, eligibility Y>=V-2 and bonus +2 mean all selected clubs will start the youth player if no other conditions change. The advertised uncertainty about whether clubs participate is absent in this opening. The real uncertainty is sporting cost and long-term development. Do not claim otherwise.
5. Election rewards net receipt and cash, not football achievements or actual commitments. A successful national programme could be irrelevant to political survival. This undermines the intended multiple career fantasies.
6. More fundamental: after my initial purchases I mainly roll results. I can name Theo and await qualification, but there is no demonstrated recurring player activity beyond allocating the budget and occasional votes. The world needs opportunities that change my plan, not a demand that I select something every period.

## Revised design hypothesis (proposal, not silently changed rules)
The core should be competing football projects with autonomous partners and constrained opportunities, not a budget shop. Keep direct execution, but make a project a football relationship: named participants, different offers they can genuinely accept or reject, a specific shared ambition, conditional commitments and a visible result. A club's sporting risk and alternative source of money should change participation. A successful project should create a concrete new option, such as a club qualifying for a development partnership it could not fund previously, or a promotion changing a collective contract. No artificial event to force this.

For the next paper revision, test just three coupled decisions:
- A limited multi-season development agreement with two clubs, where sporting opportunity cost matters and clubs decide participation.
- A collective media deal whose supporters require materially different guarantees; a compromise must alter at least one actor's willingness AND actual money or contractual rights. Do not solve this with an extra political currency.
- An upcoming international sporting campaign with an early commitment versus later flexibility. Make the difference real (staff availability or actual training period), not a penalty for waiting.

Use a smaller set of starting choices and two realistic windows with real alternatives. Preserve the ability to pass. Explicitly define changes to the paper rules, then recalculate the same four routes and mixed route. Don't inflate difficulty by simply cutting every budget or introducing arbitrary action slots. Retain the existing first kit for comparison.

## Decision
Do not approve implementation. A manual mixed-strategy run reveals real differentiation in football outcomes but inadequate initial scarcity and a largely predetermined political puzzle. No evidence of fun from independent players. The next gate is a revised paper scenario and an uncoached player session, with a recorded choice and reason to continue. The fixed-roll comparison is useful for diagnosis but does not establish general dominance, balanced probabilities or real engine behaviour.
