# TERRACE '96 — The Presidential Mandate: trust, politics and the annual vote

**Date:** 12 December 2026  
**Status:** conceptual design and research hypothesis for Claude's independent review. Not implemented; not an instruction to start coding.  
**Review:** see [PRESIDENTIAL_MANDATE_REVIEW.md](PRESIDENTIAL_MANDATE_REVIEW.md) (keep / change / reject, missing comparators, paper season, minimum model).  
**Repository:** Blauwev0gel/front-office-fc  
**Active branch:** `claude/loving-goodall-uv00vn`  
**PR:** [#168](https://github.com/Blauwev0gel/front-office-fc/pull/168)  
**Game:** `terrace-96-president/index.html`  
**Verified game blob at time of writing:** `034add97285350126344d136725d461bd01b233b`  
**Playable branch:** [HTML Preview](https://htmlpreview.github.io/?https://github.com/Blauwev0gel/front-office-fc/blob/claude/loving-goodall-uv00vn/terrace-96-president/index.html)

Read alongside [README](../README.md), [Lower League Climb Design](LOWER_LEAGUE_CLIMB_DESIGN.md), [Fresh Eyes Assessment](GAMEPLAY_ASSESSMENT_FRESH_EYES.md), [Weekly Flow Benchmark](WEEKLY_FLOW_BENCHMARK.md), [Visual Flow and Club Evolution](VISUAL_FLOW_AND_CLUB_EVOLUTION.md), [Post Integration Flow Audit](POST_INTEGRATION_FLOW_AUDIT.md), and the [original club leadership contract](../terrace-96-club-post/CLUB_LEADERSHIP_GAME_DESIGN.md). The scope is Club President only; do not alter other prototypes. The earlier fresh-eyes document points at the old main baseline; this document concerns the newer PR branch above.

## 1. Owner's design question and core thesis

The owner wants a system around **trust** that culminates in a vote at the end of each year. During the season the president must make decisions, adjust course, and balance the interests of groups whose support is necessary to remain in office. Losing their confidence can mean being voted out.

This could become the **central gameplay loop**, not another optional subsystem. The present game already has a rich autonomous football organisation, but is at risk of becoming a policy-management / observer simulator. The player needs a persistent reason to care about what the staff do, to intervene selectively and to look forward to the next week and the AGM.

You do not merely run a football club: you earn and preserve a mandate to transform it. A coalition gives you the political room to pursue your vision. Sporting success, financial health, popularity, and good leadership are related but not identical. A popular short-term decision can damage the club; an unpopular investment can be correct; accumulated trust can give you time to prove it. The vote should be the consequence of the season, not a detached end-of-year die roll.

Working identity: **Football Chairman meets Frostpunk 2 meets Suzerain**. Preserve the chairman role, fast arcade flow, autonomy and physical club growth. Do not turn it into a national politics simulator or add unrelated political content.

## 2. Comparative game research — what to learn, not copy

These are the reference mechanisms identified in the preceding conceptual analysis. Evidence is desk research, not controlled comparative playtesting. The public source URLs of the prior chat's citation markers are not preserved here; the following are named research targets, not a claim to have re-verified their manuals in this save operation. Claude should verify exact mechanics and play flows from primary sources / firsthand play where possible, explicitly noting uncertainty.

| Game | Relevant mechanism | Transferable lesson | Avoid copying |
|---|---|---|---|
| Frostpunk 2 | Communities/factions with divergent values, influence, trust, negotiations, promises, pressure and possible removal | Trust as political room to govern; competing interests; promises tied to actual development; changing political composition | Heavy council administration, laws unrelated to football, constant crisis escalation |
| Suzerain | Political direction, recurring characters, negotiations, commitments, election consequences; some relationships are conveyed through dialogue rather than precise meters | Personal relationships, information asymmetry, contextual choices and remembered consequences | Long text-heavy scenes, scripted story unrelated to simulation |
| Democracy 4 | Voter-group support, policy impacts, overlapping identities and turnout | A vote emerges from support and mobilisation, not a global happiness score | Exposing a spreadsheet of every coefficient or treating illustrative exclusive blocs as empirically realistic |
| Tropico 6 | Recurring elections, factions, promises and obligations | Winning a mandate creates future expectations; campaign commitments have a cost | Trivial election manipulation or repeatedly buying support |
| Crusader Kings III | Powerful people, opinion, factions, alliances and challenges to authority | Unequal influence, credible opposition, persistent relationships | Feudal title mechanics or political intrigue detached from club events |
| Reigns | Short mobile dilemmas and competing constituencies | Readable, fast decisions on a phone | Random mandatory cards and balancing four visible meters as the whole game |
| Yes, Your Grace | Recurring petitioners, scarce resources, conflicting requests and later consequences | Recognisable representatives and people who remember previous decisions | A queue of unrelated requests or artificial weekly chores |

The intended combination: Frostpunk 2 for political structure, Suzerain for decision design, Democracy 4 for election logic, Reigns for mobile interaction. CK3, Tropico and Yes, Your Grace supply specific complementary lessons. Compare with Football Chairman Pro 2 and President FC to keep the football role authentic; Whistle1 and Pocket League Story remain visual reference points.

Research challenge: map actual player actions, information presented before each decision, feedback, when promises come due, how political groups react, how defeat becomes foreseeable and how a leader can recover. Explain which mechanics produce genuine strategy and which merely create administrative work. Do not assert exact mechanics or successful gameplay without evidence.

## 3. Constitutional premise: a member-owned club

Proposed fictional setup: Northport FC is a democratic members' club with a president answerable to its members. The AGM includes a yearly vote of confidence; defeat ends the current presidential career. This is a proposed fictional governance structure, not a claim about the constitution of real English clubs.

Illustrative initial electoral composition:

| Voting bloc | Share | Priorities |
|---|---:|---|
| Traditionalists | 35% | Club culture, affordable tickets, local players, traditions |
| Ambitious | 30% | Promotion, first-team quality, professional football, sporting success |
| Custodians | 20% | Stability, responsible budgets, long-term survival |
| Next Generation | 15% | Academy, modernisation, facilities, sustainable development |

These labels, counts and shares are hypotheses, not fixed implementation parameters. A first prototype could use four mutually exclusive blocs for clarity; actual memberships can overlap in reality. If overlapping identities are modelled later, ensure one member has one vote. Do not give everyone veto power.

Non-voting stakeholders can have real influence: coach and staff (trust, performance, departure), players (morale, contracts, team culture), sponsors (money and demands), local businesses (commercial opportunities), local newspaper (public narrative), supporters' associations (mobilisation), board members (internal opposition and possible challengers). They are not automatically entitled to vote just because they have influence. Define the constitution and voter eligibility clearly before designing the model.

## 4. Trust is not satisfaction

| Concept | Meaning |
|---|---|
| Satisfaction | How happy a group is with the present situation |
| Trust | Belief that the president will act competently, consistently and in good faith, even under pressure |
| Alignment | Fit between the president's longer-term direction and the group's values |
| Influence | Ability to persuade or mobilise others, distinct from formal votes |
| Commitment | Specific promise made, with an observable outcome and time horizon |

A group can be unhappy with recent losses yet trust a president with four years of good decisions. It may celebrate a new striker while distrusting a president who repeatedly breaks promises. Trust is accumulated political capital: slower to earn than short-term satisfaction and vulnerable to dishonesty or repeated failures. A justified, communicated change of course should not necessarily be equivalent to betrayal. Keeping a promise can matter even if the sporting result fails, provided the promise was about a controllable action.

Do not immediately implement all five concepts as independent player-facing meters. Determine the minimum set of state variables needed to make the distinction meaningful. Show understandable reasons and uncertainty, not the complete underlying coefficients.

## 5. Political consequences emerge from existing football systems

| Actual decision | Possible conflicting reactions |
|---|---|
| Increase ticket prices | Revenue and stability vs affordability and traditions |
| Sell a local club icon | Liquidity vs identity, loyalty and coach relationship |
| Hire a young coach | Enthusiasm about change vs doubts about experience |
| Sign an expensive veteran | Sporting optimism vs financial risk and blocked youth pathway |
| Expand academy | Long-term development vs immediate first-team opportunity cost |
| Sack a coach | Relief after poor results vs disloyalty, compensation and continuity |
| Delay promotion push | Prudence vs ambition and previous commitments |
| Choose a sponsor contract | Security or resources vs long-term flexibility and club values |

Reaction is contextual, not a fixed +/- table. An academy expansion in a financially stable club is not judged the same way as one that jeopardises payroll. Group history, current budget, expectations, trust, commitments, recent outcomes and the credible alternatives matter. A consequence must refer to real club state or a recorded decision.

The same principle should apply to autonomous staff decisions: the president is accountable for the mandate and resources given to staff, not asked to approve every routine transaction. Escalate genuine conflicting objectives and actions outside authority. A successful president earns more room to act; a president under pressure may face increased scrutiny, negotiation and demands.

## 6. Worked example: one cross-department dilemma, not three policies

Illustrative scenario: season 3, week 8, Northport second in the table, £185k cash, AGM in six weeks. The club needs stadium work for the promotion licence but the coach wants a striker. Existing funding cannot cover both comfortably.

- Peter Walsh, head coach: "Give me a striker and I believe we can win this league."
- Margaret Ellis, finance officer: "The ground must come first. We cannot afford another failed promotion."
- Len Harper, chief scout: "There is a young forward available on a free. He needs time, though."

A compact newspaper/dossier screen: **A club divided — Promotion ambitions collide with the club's financial future.** Show the bank, league position, qualitative AGM outlook, competing advice from recognisable staff, and the credible alternatives:

1. **Back the manager:** prioritise the first team; risk licence failure and financial opposition.
2. **Build for promotion:** fund the licence; risk losing sporting momentum or upsetting the coach.
3. **Find a compromise:** pursue the free agent and a smaller, feasible investment; risk neither solution being sufficient.

Actual costs, wages, forecast and licence implications must be derived from the game. No option should be offered if infeasible. Compromise must not be a universally superior answer. Let the chairman negotiate revised plans or defer if there is time. Six weeks later the dossier should return with evidence of what happened, including why supporters reacted as they did. Illustrative characters and amounts are not hardcoded scenarios.

This is where the four existing gameplay loops come together: football, people, club building, season. Political accountability makes the consequences matter.

## 7. Season rhythm

| Phase (14-round season) | Political gameplay |
|---|---|
| Preseason — The Manifesto | Set club direction; optional maximum two concrete, feasible commitments. Know the initial coalition and what it expects. |
| Weeks 1–4 — Honeymoon | Staff execute; early results and financial decisions establish credibility. |
| Weeks 5–7 — Growing pressure | Actual developments provoke reactions, questions, disagreements or support. |
| Week 8 — Members' Forum | A concise opportunity to defend the direction, renegotiate promises or address a genuine conflict. Do not force a meeting with no issue. |
| Weeks 9–14 — Run-in | Sporting stakes, licence, outstanding commitments, opposition and possible challenge. |
| Season end — AGM | Report on promises, results and trade-offs; vote; renewed mandate or removal. |
| Next season | Relationships and past commitments persist. Renew or revise direction in response to the club's actual position. |

The timing is illustrative; events should be state-driven, not a mandatory sequence of scripted meetings. Keep the original quiet week route: Play Saturday -> result -> Next Week, two primary actions, no artificial filler. Political matters enter the existing inbox/dossiers. Avoid forcing players to navigate a separate political dashboard every week.

## 8. AGM: understandable, uncertain, consequential

The current implementation's `agm(c)` combines club trust, profit/loss, objective achievement and a small random term. It can end a career below 50% but is not yet the culmination of group interests or political relationships. Replace or refactor the mechanism, rather than adding a second contradictory vote. Distinguish the existing league re-election vote on sporting membership from the members' AGM vote on presidential authority.

Simple demonstration with equal turnout and exclusive blocs (not proposed final formula):

    total support = sum(group share × support within group)

| Bloc | Share | Illustrative yes vote | Contribution |
|---|---:|---:|---:|
| Traditionalists | 35% | 42% | 14.70 pp |
| Ambitious | 30% | 70% | 21.00 pp |
| Custodians | 20% | 55% | 11.00 pp |
| Next Generation | 15% | 65% | 9.75 pp |
| Total | 100% | | 56.45% |

Under this simplified scenario the mandate is renewed. A possible later model weights each bloc's support by actual turnout and divides total yes votes by total valid votes. Specify a tie rule explicitly. The final vote should be consistent with group support, participation and commitments; no arbitrary last-minute reversal. If uncertainty is used, bound it and make it reproducible from the save state. The player should see credible qualitative signals or approximate poll ranges, not necessarily exact vote counts before polling day.

Presentation: a short members' meeting, recognisable group representatives, what the president delivered or missed, vote reveal, explanation of outcome and next term expectations. A loss should be understandable from prior choices; winning should not wipe political history. A comfortable win and a narrow win can lead to different political room, but avoid a snowball that makes a poor president unrecoverable.

## 9. Political evolution is part of the career

Illustrative membership mixes:

| Club stage | Traditionalists | Ambitious | Custodians | Next Generation |
|---|---:|---:|---:|---:|
| 1996 local club (alternative initial mix) | 50% | 15% | 25% | 10% |
| Established regional club | 35% | 30% | 20% | 15% |
| Professional football club | 20% | 40% | 15% | 25% |

Not a scripted timeline, not a replacement for the example initial mix in §3. Membership should evolve through credible joining/leaving and changes in priorities, linked to promotion, investment, local identity, affordability, academy development and changing club reputation. A talent factory might attract different members from a promotion-first club. A president changes the club and eventually the constituency that judges them. Avoid hardcoding changes based only on season number or allowing easy manipulation by instantly swapping voting groups.

## 10. Integration with current engine and UI

| Existing subsystem | Political role |
|---|---|
| Club mandate | Manifesto / elected direction |
| Club supporter trust | Basis to refactor into group trust and public sentiment; avoid counting same result twice |
| Inbox | Signals, questions, representatives, warnings, requests and updates |
| Persistent dossiers | Negotiations, cross-department conflicts, commitments and later review |
| Staff trust / employment | Internal relationships, departures, support and expertise |
| Finance forecast and reserve | Evidence and hard resource constraints |
| Recruitment, academy, commercial and facilities | Real actions and consequences that motivate political reactions |
| Promotion licence | Sport/infrastructure trade-off, expectations and accountability |
| Club history / milestones | Reputation, previous achievements, remembered decisions |
| AGM | Consequence of accumulated political state |

Architecture: reuse one canonical game state, existing commands and events; no separate politics minigame with fake resources. Render and polling previews must not mutate state or consume simulation RNG. Persist commitments and relationships across seasons and save/load. Ensure autonomous actions, finance commitments and election logic share correct authority and validation. The immediately preceding audit identified render-triggered RNG changes, inconsistent financial reserve checks and recruitment commitments absent from the common reservation system. Stabilise these before using them as the foundation of political promises. No implementation change is authorised merely by this document.

## 11. Risks and non-negotiables

- **Meter management:** four happiness bars maintained above 50% is a puzzle, not an engaging political simulation. Show people, reasons, uncertainty and real football outcomes.
- **Random dilemma generator:** every matter has an origin in actual club state, a relationship, an action or a commitment. Do not inject forced weekly cards.
- **Universal satisfaction:** credible interests conflict. Not every choice should increase approval, and long-term sensible choices can be unpopular.
- **Annual reset:** trust, reputation, relationships and commitments carry forward. The new term is not a new save.
- **Observer simulation:** autonomy should create moments of meaningful presidential judgement, not remove the player from the game.
- **Political micromanagement:** don't undo delegation. Players determine direction and resolve strategic conflicts; staff act within authority.
- **Unfair removal:** make danger legible, allow plausible recovery and explain defeat. Winning matches should not automatically guarantee re-election, but an informed strategy must have a fair chance.
- **Scope creep:** no extra departments, new game variant or dense administrative dashboard just to implement politics. Retain retro mobile presentation, concise conversations and clear buttons.

## 12. Proposed central loop

    EARN YOUR MANDATE
      Set vision, coalition and limited commitments
              ↓
    BUILD YOUR ORGANISATION
      Appoint people, allocate resources and authority
              ↓
    DELIVER YOUR PROMISES
      Real club operations and strategic choices
              ↓
    MANAGE THE CONSEQUENCES
      Results, stakeholder conflicts, shifting expectations
              ↓
    DEFEND YOUR LEADERSHIP
      Explain, negotiate, compromise or change course
              ↓
    FACE THE VOTE
      Renew the mandate — or lose office
              ↺

This must make the week-to-week club development the means of pursuing a bigger objective, not turn the AGM into the only interesting moment.

## 13. Claude's fresh-eyes review brief

**Review, challenge and validate before coding.** The owner asked for independent scrutiny of this approach. Do not simply endorse it or convert this document into a feature checklist.

1. Is trust and electoral accountability genuinely the best central fantasy for a football president? What could be stronger, simpler or more authentic?
2. Study the seven reference games and football comparators at the mechanic and interaction level. Identify concrete loops, choices, consequences, information disclosure, failure/recovery and pacing. Distinguish firsthand play, official documentation and inference. Supply source links.
3. Re-examine the current branch and original design contract. Identify which existing systems already generate good political dilemmas, where integration is weak, and what should be removed or changed rather than added.
4. Challenge the proposed electorate, group definitions, influence model, trust/satisfaction distinction and commitment rules. Propose the minimum viable model; explain exactly what is visible versus hidden and why.
5. Simulate a complete 14-round season on paper using credible state and decisions from this engine. Compare at least two contrasting club strategies, including a popular but risky choice, an unpopular but prudent choice, a staff conflict, a promise kept or broken, a recovery path and an AGM outcome. Show why a vote follows from the season. Include a quiet week. Do not script both paths to produce the desired outcome.
6. Map exact mobile clicks for manifesto, ordinary week, escalation, consultation, compromise, follow-up and AGM. Propose specific visual treatments grounded in our retro UI; avoid walls of text, endless scrolling, dropdowns and numerical dashboards.
7. Assess exploits: repeated gifts, costless promises, firing staff to escape commitments, reshuffling voters, switching mandates just before the vote, random rerolls via navigation, passive optimum and irreversible trust spirals.
8. Propose acceptance tests and a minimal end-to-end implementation only AFTER evaluating the concept. Test deterministic navigation, common financial validation, save/load, different political outcomes under comparable seeds, no forced filler, meaningful choice and readable reasons for failure. Human playtests remain required.

Deliver an assessment that distinguishes what to keep, change, reject and investigate. Present alternatives if this idea is not strong enough. The desired outcome is a compelling repeatable gameplay loop, not merely a technically functioning election formula.

## 14. Evidence and status

The conceptual design above captures the owner's trust/voting proposal and the assistant's preceding research-inspired analysis, including illustrative distributions, example dilemma, season rhythm, voting demonstration and risk analysis. The additional review questions are a handoff, not approved implementation decisions. No new hands-on competitor test, browser test, political balance simulation or engine modification has been performed for this document. Exact competitor mechanics should be re-verified by Claude. The branch/game blob was confirmed when saving this file.
