# TERRACE '96 — Club President: long-term gameplay audit

**Date:** 12 December 2026  
**Status:** independent assessment; no game changes authorised by this document alone.  
**Repository:** Blauwev0gel/front-office-fc  
**Branch:** main  
**Game:** terrace-96-president/index.html  
**Tested gameplay commit:** [2c14680](https://github.com/Blauwev0gel/front-office-fc/commit/2c146801d0aa33ccab54ecac19c14b86ba09f212)  
**Tested game blob:** 9203d495036dce46bf04ff71c218cf706ea53ee8  
**Playable version:** https://blauwev0gel.github.io/front-office-fc/terrace-96-president/

This concerns Club President only, following PR #169, the P0 fixes and the P1/P2 political gameplay implementation. Do not confuse the tested main snapshot with the separate Claude working branch. Read [PRESIDENTIAL_MANDATE_TRUST_DESIGN.md](PRESIDENTIAL_MANDATE_TRUST_DESIGN.md), [POLITICAL_GAMEPLAY_P1_P2.md](POLITICAL_GAMEPLAY_P1_P2.md), [LOWER_LEAGUE_CLIMB_DESIGN.md](LOWER_LEAGUE_CLIMB_DESIGN.md), [GAMEPLAY_ASSESSMENT_FRESH_EYES.md](GAMEPLAY_ASSESSMENT_FRESH_EYES.md), and the original [club leadership contract](../terrace-96-club-post/CLUB_LEADERSHIP_GAME_DESIGN.md).

## 1. Executive conclusion

The political gameplay works, but the long-term simulation reveals that it is relatively easy to become a successful politician without building a particularly successful football club. Political support should enable club development, not become an alternative route to winning the game.

Passivity is no longer a reliable long-term strategy. However, predictable, inexpensive and repeatable agreements can generate electoral support without a corresponding improvement in club outcomes. The next challenge is **not to make the vote harder to win, but to make earning the vote more interesting.**

An additional critical bug crashes careers when player renewals occur while the technical director is employed but the coach post is vacant. Fix this before trusting long-term balance data.

## 2. Method and limitations

- 48 careers in the completed main comparison: six bot strategies, eight start seeds per strategy. Four seeds were run for up to five seasons, another four for up to ten.
- 45 non-crashed careers yielded 4,522 competitive matches, 323 AGMs and 433 political agreements. Three crashed careers are excluded from these aggregate totals because complete histories were unavailable.
- All 40 earlier P0/P1/P2 targeted regression checks passed again in Chromium.
- Additional directed exploit checks and paired-state tests were performed.
- The original larger batch hit the execution time limit. Preliminary results are not added to the 48-career sample.
- Bots use analyst-defined, partly overlapping heuristics rather than optimal play. They deliberately favour certain agreement types. These are not human playtests, and the small sample cannot establish statistical balance or enjoyment.
- The five- and ten-season cohorts use different seeds. Cash averages mix different lengths and include only non-crashed careers. Mean AGM support is over recorded votes, not an equal-weight average of every career.
- The tested game matches the identified source blob. No code changes were made during this audit.

## 3. Survival and sporting outcomes

| Strategy | Survived 5 seasons | Survived 10 seasons | Mean AGM support | Confirmed promotion (8 starts) |
|---|---:|---:|---:|---:|
| Populist | 4/4 | 4/4 | 74.4% | 6/8 |
| Balanced | 4/4 | 3/4 | 74.2% | 6/8 |
| Youth development | 4/4 | 4/4 | 73.2% | 0/8 |
| Financially conservative | 4/4 | 2/4 | 68.0% | 0/8 |
| Promotion-focused | 3/4 | 1/4 | 65.9% | 6/8 |
| Passive | 4/4 | 0/4 | 57.7% | 0/8 |

Ten-season outcomes: the balanced and promotion-focused cohorts each contain one crash; the remaining failed runs in that cohort ended in removal. Three crashes in total in the full main comparison. Crashes are not electoral defeats. Only one of 48 careers reached Division One. Promotions are confirmed recorded outcomes, not a guarantee that the strategies are equally competent.

All four ten-season passive runs eventually lost the mandate. Youth-focused runs retained the mandate and had five to eleven academy graduates still at the club at test end, but did not achieve promotion. This may be a legitimate local-club identity; promotion must not be the only definition of success. The question is whether academy success actually creates meaningful future sporting and commercial opportunities.

### End-of-test cash

| Strategy | Mean ending cash |
|---|---:|
| Youth development | £738.6k |
| Financially conservative | £676.8k |
| Promotion-focused | £657.9k |
| Passive | £556.4k |
| Balanced | £543.7k |
| Populist | £491.8k |

No career in this main test ended in bankruptcy. Clubs often accumulate substantial cash despite political pressure. Do not infer from these mixed-duration cash balances that a strategy is economically optimal; measure income, expenses, investment, wages and liquidity across matched career periods. Earlier shorter runs showed financial vulnerability.

## 4. Agreement repetition

| Agreement | Count |
|---|---:|
| Protect financial reserve | 209 |
| Balanced budget / fee freeze | 60 |
| Promotion licence | 58 |
| Development-focused training | 37 |
| Build academy | 23 |
| Recruit striker | 16 |
| Reduce ticket prices | 15 |
| Freeze ticket prices | 15 |
| **Total** | **433** |

62.1% were financial agreements; 96.8% were kept. The bots intentionally choose financial options when offered, so the frequencies reflect both policy design and player heuristic. Nonetheless, the dominant cheap route exposes a real weakness: political offers largely repeat existing settings instead of confronting new club problems or incompatible demands.

We have negotiations, but not yet enough negotiation dynamics. Unlike the intended Frostpunk 2 / Suzerain inspiration, the political situation does not sufficiently change what the player can negotiate or what the player must sacrifice.

## 5. Paired exploit test: earning trust without materially different policy

Four identical starting states from week 12 were split. A: directly choose balanced financial policy. B: choose effectively the same policy via an agreement with The Treasurers. No transfer negotiations were active at the start.

| Seed | A: no agreement | B: agreement |
|---|---:|---:|
| 11 | 60.15% | 63.33% |
| 44 | 57.20% | 60.08% |
| 777 | 61.13% | 64.00% |
| 424242 | 55.93% | 58.54% |

Mean additional electoral support: approximately 2.9 percentage points. Nine additional trust points were earned with the Treasurers despite only three fixtures remaining. Subsequent sporting outcomes diverged somewhat, so the election delta is not a perfectly isolated causal estimate; the direct trust award is reproducible.

A player may switch policy at the start of each season and negotiate a stricter reserve again, repeatedly gaining trust for essentially the same behaviour. Sanctions for reversing existing commitments do work. The issue is the reward for agreeing / short-term compliance, especially late in a season and across annual resets.

**Design requirement:** reward sustained, observable delivery under real constraints, not merely changing a policy setting. Avoid bluntly increasing election difficulty or removing the value of genuine negotiation. Explore continuity, previous agreements, material change, proportionality of reward, evidence and elapsed time.

## 6. Critical technical finding: vacancy crash

P0. Three main-test careers and three preliminary-test careers crashed in coachContracts() when the technical director was employed, the head coach position was vacant and a player contract needed renewal. The engine attempts to reference a missing coach. In a directed check £1,000 was debited and the contract extended before the exception, leaving a partially executed action.

Required fix:
- Renewal authority belongs to the TD where delegated; vacant coach is a normal state.
- Validate required actors and affordability before mutating finances/contracts.
- Ensure the transaction executes once, or not at all; no partial application or double renewal on retry.
- Test coach dismissal, resignation, contract expiry, caretaker, TD present/absent, affordable/unaffordable renewal, save/reload and subsequent season.
- Repeat previously failing seeds and long-run regression after repair.

Earlier checks passed: deterministic navigation, protected political dossiers, binding financial agreements, fee freeze, breach penalties, weakening opposition coalitions, saved AGM result, final-round processing. A passed short regression is not proof of career stability.

## 7. Gameplay shortcomings

### Static agendas
Electoral composition changes, but the demands of each bloc remain too similar across seasons. A local club values affordability and identity; a growing club may need professionalisation; a promotion contender faces squad/ground trade-offs; an established club faces continuity and competitiveness; a major club may face reputation and governance. These should emerge from actual club state, not a fixed scripted timeline.

### Insufficient conflict between political demands
Several mutually compatible low-cost agreements can be accepted without meaningful sacrifice. Prefer one linked board-level question. Example: the Treasurers want a valuable player sold to protect the budget, Promotion wants the player retained, the coach is concerned about weakening the team, and the Terrace wants eventual proceeds invested in the ground. One decision, conflicting advice, credible conditions, staff execution and follow-up. Not four unrelated conversations.

### Success does not sufficiently change expectations
A successful small academy club need not become a top-flight club. But its identity must be observable through actual graduates, records, sales, supporter relationships and new opportunities. A club's political goals should reflect the identity the president has built. Likewise, sporting growth changes financial needs and the expectations of members.

## 8. Recommended integrated decision loop

    Real club problem
        ↓
    Conflicting interests and staff evidence
        ↓
    Negotiate a feasible decision and conditions
        ↓
    Autonomous staff execute with real resources
        ↓
    Evaluate actual delivery and consequences
        ↓
    New trust, expectations and future opportunities
        ↺

Use the existing inbox, dossiers, representatives, contracts, budget, recruitment, academy, commercial and club systems. Do not add extra departments, more generic policy toggles or a second detached political minigame. Preserve mobile brevity and two-click quiet weeks. Do not force filler decisions just to generate activity.

## 9. Subjective design assessment

| Dimension | Score /10 |
|---|---:|
| Management depth | 8 |
| Political simulation | 8 |
| Political gameplay | 6.5 |
| Strategic freedom | 6 |
| Decision diversity | 5 |
| Long-term balance | 5 |
| Technical stability | 6 |
| Seasonal tension | 8 |
| Personal involvement | 5.5 |

These are qualitative assessments, not measured player ratings.

## 10. Recommended priorities (not implemented)

| Priority | Work |
|---|---|
| P0 | Repair contract handling without a coach; prevent partially executed actions. |
| P0 | Limit repeatable trust rewards through policy switching and late cheap agreements. |
| P1 | Evaluate agreements on actual delivery and duration. |
| P1 | Connect multiple blocs and departments to the same substantive board-level dossier. |
| P1 | Evolve political expectations with club identity and genuine progress. |
| P1 | Validate distinct viable club development paths, including youth-led sporting growth. |
| P2 | Repeat matched long-term simulations; economic balance; human mobile playtests. |

## 11. Independent review brief

Challenge the conclusions rather than automatically implementing them. Inspect the exact source revision, reproduce the vacancy crash and exploit, and distinguish bot behaviour from flaws in game mechanics. Test whether political bargaining creates real strategic trade-offs and whether the existing model can be improved by fewer, more consequential decisions rather than more systems.

Before changing the game, propose a concrete example of a multi-party dilemma rooted in actual state, map its clicks, costs, authority, execution and later review, and explain why the player would want to return for another week. Compare sustained delivery with cheap agreement farming; compare equivalent strategies across matched seeds. Report failures separately from crashes and report cash alongside sporting and political outcomes. Verify save compatibility and test real human comprehension and motivation before claiming a successful gameplay loop.

**Final principle:** make the vote interesting to earn, not just harder to win.

## 12. Supporting materials

The preceding chat delivered the original JSON simulation output (club-president-longterm-audit.json) and JavaScript simulation harness (club-president-simulation.cjs). The tables above preserve the reported results and limitations. This audit document is an assessment, not a new simulation run.
