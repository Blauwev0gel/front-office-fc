# TERRACE '96 — Club President: gameplay assessment & fresh-eyes review

**Date:** 11 December 2026  
**Reviewed game:** `terrace-96-president/index.html` on main  
**Game commit:** `2d4edd0ddf33370177d6ac08e1c35e8136332d3b`  
**Game blob:** `81139d1cd33597db99ab35906fc287f136d064d5`  
**Status:** assessment only; proposed next development phase is NOT implemented.

[Play current game](https://blauwev0gel.github.io/front-office-fc/terrace-96-president/) · [Game source](index.html)

## 0. Exact project scope — read before reviewing

| Identifier | Value |
|---|---|
| Repository | [Blauwev0gel/front-office-fc](https://github.com/Blauwev0gel/front-office-fc) |
| Active branch | `main` (the game is already published in this branch; no separate active feature branch is required to locate it) |
| Game / working title | TERRACE '96 — Club President |
| Active game directory | `terrace-96-president/` |
| Playable entry point | [`terrace-96-president/index.html`](https://github.com/Blauwev0gel/front-office-fc/blob/main/terrace-96-president/index.html) |
| Exact assessed revision | [`2d4edd0` — game snapshot](https://github.com/Blauwev0gel/front-office-fc/blob/2d4edd0ddf33370177d6ac08e1c35e8136332d3b/terrace-96-president/index.html) |
| Internal save schema | `VERSION=1` (not a gameplay release number) |
| Live URL | https://blauwev0gel.github.io/front-office-fc/terrace-96-president/ |

**This is the only game variant in scope.** Do not confuse it with Front Office FC / Northmarch, Football Simulator, Football Commissioner, TERRACE '96 Manager V1–V9, Saturday, Clubhouse or Club Post. Those are separate prototypes or earlier experiments, not the current implementation target. Continue development of Club President in its existing directory; do not replace other prototypes or create another game variant simply to implement recommendations.

The pinned commit is the gameplay baseline for this assessment. Subsequent documentation commits on main do not change that game snapshot. For a fresh-eyes review, open the pinned source or the current entry point after verifying its blob SHA. Review first; any subsequent coding should preserve the other games and follow explicit approval. No new branch or numbered gameplay release has been created by this assessment.

## 1. Executive assessment

We have the foundations of a football management game, but not yet the coherence, personality or appeal of the strongest references. A functioning flow is not necessarily an engaging gameplay loop. The game should make a chairman want to play another week because of a pending decision, a promising player, a staff commitment or a sporting ambition, not merely because a Continue button exists.

The strongest potential positioning combines the accessibility of Football Chairman Pro 2, the physical club environment of Whistle1, the staff and recruitment depth of Football Manager Mobile, the organisational responsibility of President FC and the visual progression of Pocket League Story. Do not try to become Football Manager: the player is a chairman, not a coach.

**Indicative assessment:** technical foundation 7/10; gameplay loop 5.5/10; visual experience 5/10; long-term playability 4/10. These are subjective design judgments, not measured player scores.

## 2. Comparative assessment

Scale 1–5, equal weighting, qualitative judgments. Competitor flows were reconstructed in earlier desk research; no controlled comparative human playtest or exact measured click counts. Treat this table as a hypothesis to challenge, not as a benchmark with statistical precision.

| Criterion | FCP2 | FM Mobile | Whistle1 | President FC | Pocket League Story | Club President |
|---|---:|---:|---:|---:|---:|---:|
| Accessibility | 5 | 4 | 4 | 3 | 4 | 4 |
| Weekly gameplay | 5 | 5 | 4 | 4 | 4 | 3 |
| Meaningful decisions | 5 | 5 | 4 | 5 | 4 | 3 |
| Autonomous staff | 5 | 4 | 3 | 5 | 3 | 3 |
| Match experience | 4 | 5 | 4 | 4 | 4 | 2 |
| Scouting | 3 | 5 | 3 | 4 | 2 | 3 |
| Youth development | 4 | 5 | 4 | 4 | 3 | 3 |
| Club development | 5 | 3 | 5 | 5 | 5 | 3 |
| Visual rewards | 4 | 3 | 4 | 3 | 5 | 2 |
| Personalities | 4 | 5 | 4 | 4 | 4 | 2 |
| Season rhythm | 5 | 5 | 4 | 5 | 4 | 2 |
| Long-term career | 5 | 5 | 4 | 5 | 4 | 2 |
| Mean | 4.6 | 4.5 | 3.9 | 4.3 | 3.8 | 2.7 |

### Reference loops (reconstructed, not firsthand measured)
- **Football Chairman Pro 2:** club news / manager recommendation → shortlist and negotiation → approval → coach selects team → match momentum and commentary → individual performances and consequences → next week. Facilities, finances and hall of fame support the career.
- **FM Mobile:** home/inbox → continue → response-needed event → decision → match → ratings, stats and standings → inbox. Recruitment evidence and player stories support anticipation.
- **Whistle1:** preseason planner → office, calendar, newspaper → match preview → match presentation → result / contextual interview → office. Physical stadium development, including closure during works.
- **President FC:** portal / pending messages → continue to event → decision or match hub → coach XI → live/skip → ratings and events. Market needs, facilities and youth pathways support owner responsibilities.
- **Pocket League Story:** visible facility use → player development → matches → resources / reputation → further construction. Feedback is visual and immediate.

See earlier research documents: [weekly flow benchmark](WEEKLY_FLOW_BENCHMARK.md), [visual flow and club evolution](VISUAL_FLOW_AND_CLUB_EVOLUTION.md), [post-integration flow audit](POST_INTEGRATION_FLOW_AUDIT.md).

## 3. Current playable possibilities

| System | Existing capability | Maturity |
|---|---|---|
| Pyramid | 24 clubs, 3 divisions, 14 matches per season | Moderate |
| Head coach | Hire/fire, contracts, style, formation, compensation; autonomous selection | Moderate |
| Scouting | Brief, budget, observation, uncertain estimates, candidate comparison | Moderate |
| Analyst | Diagnosis, assignment and follow-up | Basic |
| Transfers | Offers, counteroffers, contract and wage constraints | Moderate |
| Academy | Construction, intake, youth matches | Moderate |
| Player development | Development, promotion to senior squad | Basic |
| Stadium | Four independently expandable stands, reduced capacity during works | Moderate |
| Training | Construction and development effects | Basic |
| Finance | Cash, wages, revenue, commitments and costs | Moderate |
| Staff | Authority, trust, work history | Basic |
| Strategy | Three measurable objectives | Basic |
| Club history | Yearbook, seasonal results, before/after snapshot | Basic |

Current fast route:

    Monday desk → Play Saturday → short automatic match reveal → result → Next week

Optional branches: preview, staff, club campus, dossier, post, squad. Due decisions (e.g. expiring contract, transfer counteroffer) block play until explicitly resolved. Keep quiet weeks fast; do not manufacture mandatory filler.

## 4. Four integrated loops

### A. Football loop — indicative maturity 55%

Current: coach briefing → match → result.
Desired: sporting expectation → coach approach → suspense/momentum → individual performances → coach and supporter reaction → consequences for selection and club policy.

The engine precomputes the match in `playWeek()`, and `animateQuickMatch()` replays generated events. It is not a live causal simulation. That is not inherently bad for a chairman game, but the presentation must give earlier decisions meaning. Debuts, momentum, rivalries, form and promotion stakes should matter. Do not add manual tactical control just to create interaction.

### B. People loop — indicative maturity 60%

Current: staff appointment → command → task → report → limited work history.
Desired: staff appointment and mandate → autonomous recognition of a need → independent task → cross-department collaboration → proposal / result → review → trust, development and future authority.

**Confirmed structural bottleneck:** `active(c,'performance')` is shared by the coach, analyst and scout. `caseNew()` returns the existing active case of that type. `postWeek()` only generates another performance case when one is not active. `askanalyst`, `askcoach`, `newscout` and the staff conversation screen all reuse the same case. An existing recruitment search can prevent an independent analysis. Changing only the UI does not solve this.

Potential solution (not implemented): independently addressable dossiers by role, subject, originating evidence and objective. Coach can review team performance while analyst investigates a distinct problem and scout researches one or more positions; youth staff follow individual prospects. Preserve the link between a diagnosis and the recruitment work it motivates. Staff capacity, cash commitments and wage room must constrain the work. Avoid duplicate searches, generic recurring recommendations, arbitrary event spam and silent spending. Let the chairman set authority and make escalated decisions rather than run each department.

Personnel should differ in preferences, network, working style, ambition and relationships, with observable effects beyond ability numbers.

### C. Club building loop — indicative maturity 65%

Current: need → investment → construction → opening → some first-use feedback.
Desired: observation → staff proposal → competing investments → construction → visible operation → measured benefit / cost → next opportunities.

The interactive campus and stadium's first gate feedback are promising. But academy is primarily a one-time establishment, training is a limited upgrade path, and club growth lacks enough changes to organisational capability.

Illustrative progression (not implemented, not mandatory):
- Local club: 3,500 seats, basic training field, no academy, small staff.
- Professional club: 8,500 seats, specialist staff, local academy, training complex.
- Regional powerhouse: 18,000 seats, departments, regional academy, performance centre.
- Football institution: 35,000 seats, international staff, elite academy and campus.

Allow alternative trajectories and setbacks. Bigger is not automatically better: attendance, maintenance, funding, talent supply and actual use should justify investment.

### D. Season loop — indicative maturity 40%

Current: 14 league rounds; labels for opening, mid-season, run-in and finale; midseason review; yearbook; next-season objective.

`seasonStage()` mainly changes labels. `objective(c)` measures three mandates: 28 U22 starts, top two finish, or avoid bottom place. `seasonEnd()` changes divisions, ages players, archives results, resets the league and opens planning. This is more than a cosmetic reset, but distinct season activities remain limited.

Desired rhythm (illustrative, not implementation):
- Preseason: ambition, sponsor, budget, staff, squad needs and contract review.
- Opening: assess team and new signings.
- Transfer period: scouting, bids, negotiations and deadlines.
- Midseason: reassess objectives, problems and investments.
- Run-in: promotion/relegation pressure and sporting stakes.
- Season end: review finances, people, youth, club growth and records; decide next ambition.

Keep a compact season; do not add unnecessary mandatory screens or time ticks. Make phases change real opportunities and decisions rather than merely labels.

## 5. Long-term career fantasy

Example only, not scripted milestones: season 1 stabilise the club and appoint a coach; season 2 define football identity and recruitment approach; season 3 promotion or academy breakthrough; season 5 professionalise the organisation; season 10 compete with bigger clubs or specialise as a selling club; season 20 enjoy a distinct institution and legacy. Failure, relegation, stalled growth, and deliberately remaining a smaller club are valid outcomes.

The current world is too narrow to assume twenty interesting seasons. Twenty is an illustrative horizon, not a requirement. The key test is whether each era changes what the chairman can do and why.

## 6. Priorities from the assessment

| Priority | Work | Outcome |
|---|---|---|
| P0 | Living autonomous organisation | Concurrent work, staff initiative, cooperation, proposals driven by simulation |
| P0 | Meaningful decisions | Credible alternatives, opportunity cost, risk and downstream consequences |
| P0 | Full season cycle | Different activities and opportunities in different phases |
| P1 | Deeper club development | Facilities, departments, youth and commercial growth |
| P1 | Match experience | Momentum, stakes, milestones, individual player stories |
| P1 | Visual identity | Characterful retro formats, visible activity and distinctive rewards |
| P2 | Long-term world | Pyramid, rivals, legends, records and changing football ecosystem |

Do not start over. Do not implement all these ideas unquestioningly. First validate which ones make the game more enjoyable and which create management overhead. The next proposed phase is an independent organisation plus a meaningful season cycle.

## 7. Fresh-eyes review brief

Review the actual current game before treating this document as a design specification. Challenge its premises. Compare playable flows with the references where access allows; mark desk research separately. No code changes are authorised by this document alone.

Questions:
1. Is there a compelling reason to press Continue after a quiet week? After a loss? After completing a project?
2. Which decisions require chairman judgment, and which are staff chores that should be delegated?
3. Does the player understand trade-offs BEFORE committing and see consequences AFTER committing?
4. Could a player ignore most systems and get the same results? Test a passive baseline versus youth-first, promotion-first and financially conservative approaches using comparable seeds; don't confuse RNG with causal impact.
5. Does the physical club environment communicate progress and actual use, or merely decorate a menu?
6. Which competitor mechanisms are genuinely worth adopting and which would make the game worse?
7. Are four integrated loops sufficient, too ambitious, or missing a central fantasy?
8. Do the 14-match season and three-division world work for a quick arcade career, or do they constrain replayability?
9. What would a minimum viable enjoyable game look like? Identify a small number of changes with high player value; avoid a shopping list of features.
10. Does the UI remain mobile-first (short, legible screens, clear actions, no dropdown-heavy dashboards or lengthy scrolling)?

### Proposed acceptance tests (not yet run for the next phase)
- Scout, analyst and youth coach can work concurrently on distinct tasks; reports have correct owners, deadlines and consequences. Independent recruitment tasks do not overwrite each other. Spending/reservations remain valid.
- Season phases produce distinct decisions and constrain actions in credible ways; deadlines cannot be skipped accidentally.
- Youth-first versus immediate promotion strategies lead to meaningfully different development, choices and risks relative to a passive baseline. No predetermined winner.
- Keep ordinary weekly progression quick; return from every optional action to the right phase.
- Play full seasons through actual mobile UI, log confusion and boredom, inspect screenshots and verify saves. Human playtests are needed to assess appeal, not just successful JS execution.

## 8. Evidence, limitations, and status

The source at game blob `81139d1...` was fetched and inspected after the previous implementation. Earlier tests reported two seasons, analyst → scout → transfer → debut, academy → youth fixtures → senior contract, stadium → opening → revenue, and mobile layout checks. These are technical and chain tests, not proof of enjoyment or competitive parity. No new browser test was performed for this assessment. Deployment on GitHub Pages was not independently verified.

The previously approved next phase is still **not implemented**. The last two turns located the shared performance-dossier issue; neither published a gameplay change. This document captures the assessment and the diagnosis for an independent review. Keep the existing game and other versions intact.
