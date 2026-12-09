# National President — functional remake scope and retrospective
8 December 2026 · paper specification · no implementation approval implied
Independent national-federation game, using our football engine. Working title only. Not League Builder. Do not copy another game's code, artwork, prose, branding or screen-for-screen layout. Keep all existing game paths, saves and live releases untouched.

## 0. Evidence and limits
Reference: user's 18 screenshots IMG_8937–IMG_8954 (first ten previously catalogued in FA_PRESIDENT_REFERENCE.md). The second batch shows a centre built in Eindhoven, facilities, stadium, August TV distribution incident, decision aftermath, September dashboard and newspaper. Source evidence is observable UI and displayed descriptions, not the competitor's underlying algorithms. No full competitor career or independent human test performed. Prior internal paper playtests 01/02 and revision 02 are diagnostic manual walkthroughs with known rolls, not playability evidence. Current source inspected on main: football-simulator/engine.js blob cf8e03c9462d7b83ff98dee3793878d285c5be82 and football-commissioner/commissioner.js blob f26c4182d000ec513d7fa9a8b9e8c5505d0675a4.
Reference links: [previous audit](ENGINE_CAPABILITY_AUDIT.md), [first screenshot analysis](FA_PRESIDENT_REFERENCE.md), [paper mandates](PAPER_PLAYTEST_02.md). No current browser/runtime execution in this scope round.

## 1. What the second screenshots demonstrate
- A national centre begins absent; the UI states construction £15m and annual maintenance £2m; choose a town. Later the centre is named Eindhoven and separate pitches can be added: grass £1.5m plus £0.15m annual; all-weather £2m plus £0.2m annual. The facility panel describes mothballing (no cost/effect while closed, reopening at one quarter build price), and output categories for development, matchday, medicine, intake and commercial. Not proof of their actual effect or calculation.
- Stadium is a visual asset with capacity 55,865, home advantage 62, and incremental income/upkeep fields. The supplied screens do not show completed stadium upgrades.
- A TV distribution conflict is framed as a recognizable dispute between elite clubs and the rest of the league. The player can support solidarity, broker a compromise or support reweighting. Estimated changes appear beside each answer. It is unclear whether the competitor actually transfers money between individual clubs; don't assume that.
- Chosen solidarity option yields displayed changes +3 supporters, +2 club/union group, −1 establishment, +1 media. Ledger displays reserves £13.2m, unchanged annual revenue £195m, annual net +£2.6m. Earlier screenshot had £28m reserves and £4.6m implied net before centre costs. £2m upkeep is consistent with £2.6m net, but the full reserve movement cannot be attributed solely to the TV choice because construction/month settlement happened between views. Our design must show per-action delta separately from total state.
- Continue brings the player from August to September; next fixture remains in October. Optional friendly appears in September. Newspaper tells of domestic clubs and nationals abroad. It explicitly permits a month with no presidential incident. Whether each newspaper story derives from simulation or text generation is unknown.

## 2. Product definition
You are appointed to lead a national football federation. A clear mandate frames sport, stewardship and tenure. Your decisions concern the manager, national programme, scarce capital and selected football disputes. Clubs act autonomously in a persistent world. The player has a concrete football result to anticipate, and can build a lasting institution even between internationals.

Five interlocking loops:
1. Match: upcoming opponent, actual selection, actual result, standings and next match.
2. Mandate: measurable sporting expectations and board support, review and possible dismissal.
3. Build: national centre with named site, capital costs, phases, ongoing upkeep and effects on actual players.
4. Decisions: occasional contextual dispute, alternative interventions, binding choice, separate immediate and later outcome.
5. Chronicle: domestic and abroad stories, actual player careers, tournaments and yearly results.

Main progression is monthly, with optional jump to next national fixture. Advance still processes every underlying simulation week, transfer window, settlement and year rollover once. Stop only for a requested sporting moment, genuine required decision or career end. No obligatory weekly administration, points farming or artificial incidents.

## 3. Screen and feature scope
P0 = required for a complete first playable career, not isolated demos. P1 = only after P0 is stable and tested. P2 = optional expansion, not a hidden promise.
| Screen | Actual player action | Reuse | Gap / required work | Priority |
|---|---|---|---|---|
| Start/continue | select federation, start, load, confirm reset | engine world, IndexedDB | separate save namespace; choose only eligible countries with enough actual teams/players; first test Netherlands, second contrasting country | P0 |
| Office/home | read next fixture & stake, advance month, open latest event | engine weekly step, Commissioner advance, Chronicle | coherent month calendar, single primary action, no long list of controls | P0 |
| Mandate | see expectations, review progress, accept renewal or retire | election/no-confidence partially | explicit four-year review aligned to two actual cycles, measurable contract; existing three-year election cannot silently coexist | P0 |
| Stakeholders | understand support, decide in actual dispute | bloc interests, vote forecast, actual financial memory | distinct transparent board mechanism, locally grounded descriptions, distinguish advisory support from formal vote | P0 |
| Coach | inspect, compare offers, replace with compensation, keep | coachMarket, hireCoach, nationalCosts, syncNational | actual tactical/selection effects, affordability, tenure; no private-chat button until it does something | P0 |
| Squad | inspect senior selection and U21 pool, follow named players | nationalSnapshot, actual player data and club IDs | match-specific actual XI, caps/goals history if recorded, reliable form, no omniscient potential; labels if unavailable | P0 |
| Campaign | see qualifiers table, fixtures, result, advancement/bracket | qualifiers, internationalWeek, nationalMatch | hard qualification eligibility, correct tournament identity, dates/opponents and national match history | P0 |
| Finance | inspect free cash, reserves, annual commitments; make affordable choices | treasury, nationalCosts, quarterly checkpoint | actual sources/sinks and liabilities; reserve vs available, recurring asset costs, chronological ledger | P0 |
| National centre | pick site; commission base centre; build one of two different facilities; close/reopen when useful | club projects as reference, youth/coaching hooks | federation-owned asset model, construction dates, upkeep and concrete outputs; cannot pretend club projects are federation assets | P0 |
| Dossiers | act, negotiate actual package, decline or defer where lawful | existing cases, vote plans, actual flows, room/outcome | curated few scenarios grounded in state; routes and jurisdiction; don't show all 19 laws | P0 |
| Aftermath | see result and return to office | Chronicle snapshot/ledger, actual vote | per-action before/after and measured delta; later follow-up separated from forecast | P0 |
| Gazette/chronicle | read football month, open player/club, review season | league results, transferLog, actual histories, Chronicle | persistent event IDs and source evidence; no invented transfers or quotes as actuals | P0 |
| Stadium | inspect ground, negotiate use, invest, select home venue | club estate, supporter/attendance models | federation venue rights, national match gate and home effects. Real-world ownership is not assumed | P1 |
| Hosting | prepare venue requirements, bid, fund and stage tournament | tournament calendar only | bid competition, contract, actual host eligibility and cash; significant integration | P1 |
| Identity | multi-year style alignment | coach style partially | verified academy/training/selection path and switching cost, not extra score | P1 |
| Diaspora | send scout mission, inspect eligibility, recruit where valid | player nationality and scouting pieces | actual dual-eligibility registry/decision and prospect pool; no false real-world citizenship data | P1 |
| Statements/conversations | communicate stance, agree a concrete commitment | possible existing event hooks | dialogue intent and bounded executable consequence; no free-form AI oracle in P0 | P2 |
| Multiplayer and other modes | compete with other users | none relevant | separate scope, security, online persistence | P2 |

P0 includes centre construction because tangible capital progress is central to the reference. P1 hosting is especially compelling, but first complete the qualification and financial system; a hosting bid without a working tournament would be another decorative feature.

## 4. Nonnegotiable engine truth before UI
Source inspection on main:
- E.initInternational lines 721–731: prior qualifiers table is sorted by standings globally and used to order candidates; finals participants are sliced to limit. This does not enforce a per-group qualifying cutoff or explicit qualifying places. A non-qualified team can still enter. Fix and test in an isolated mode/adapter before contract can judge qualification. This is the biggest actual blocker.
- E.initInternational uses simulated year modulo rules; 2026/2027/etc schedule differs from reference dates and real calendar. Do not copy competitor's Euro 2028 fictional draw or label existing season integers as official FIFA calendar. Define our own explicit calendar mapping and document it. Use actual generated fixtures.
- C.nationalSnapshot lines 923–927 derives rank from average top XI strength, not a results-based FIFA ranking. Label it squad-strength rank in P0; if mandate uses ranking, either use that label or implement a transparent results rank, not FIFA claim.
- C.hireCoach 939–948 currently pays half previous annual salary as compensation and mid-season costs influence; C.coachMarket refuses on actual conditions. Reuse and make UI explicit. For new mode decide whether political cost is a real restriction or eliminate it; no generic point purchase. C.syncNational 960–964 maps youth style versus balanced only. Attack/defensive market labels are not meaningfully different on that path. Do not advertise their tactical effects until real.
- E.nationalMatch 733–744 makes temporary clubs, uses neutral-style match call, no national venue mechanism in inspected path. Actual international XI and individual caps/goals must be checked for persistent records; do not invent history. National coach/staff fields feed match simulation, exact effects require paired tests.
- C.nationalCosts and payNational 951–958 are quarterly; presentation must not charge full annual salary again monthly. Staff downgrades if unaffordable; disclose real policy.
- E.newFinance 614 and financeWeek 1194 recalculate club media amounts from fixed country/tier values. TV redistribution must use real net transfers/authorized existing C.plan/settleLaw, never write finance.media once and call it changed. External TV revenue deal requires explicit source override or incremental ledger.
- Existing C.applyRuleHooks and E youth growth/intake audit: coaching intake bonus is applied only in lower tiers in the inspected expression; growth rounding can erase advertised benefits. Fix or design narrow traceable programme in separate mode. Avoid attributing all U21 growth to centre.
- C.advance 1094–1118 already settles week, news, national match and quarter; use this or a verified isolated equivalent. It automatically closes/skips congress before a step. New mode must make the constitution consistent and not silently lose decisions or contracts.
All source observations require runtime verification. Do not modify shared engine behavior globally without regression tests and explicit authorization.

## 5. Paper contract and gameplay rules proposed for P0
### Mandate
Four-year cycle is our proposed design (reference screen shows June 2030 from Aug 2026). At start define three objectives from actual country baseline and achievable tournament entries: minimum stage at one major finals, qualification to both scheduled major competitions, and maintain/improve explicitly defined squad-strength benchmark. Example Netherlands: semifinal weight 2, qualify both weight 1, strength rank at review <= 8 weight 1, 3/4 renewal; use actual starting rank, not competitor's fixed 9. A weaker federation could have one qualifying campaign target and modest relative improvement instead. If a tournament is unavailable because data coverage insufficient, don't assign it. A failed objective never silently resets. Review uses stored completed campaigns, not current snapshot only. Early dismissal uses existing political/financial condition only after clear warning and actual governance state; no per-click penalty. Exact thresholds for other countries remain balancing decisions.

### Finance and time
Illustrative independent paper budget: free €28m, recurring revenue €195m/year, operating costs €184m/year, coach €2.4m/year, youth €4m/year, baseline forecast +€4.6m/year. These are example values inspired by visible arithmetic, not proposed production calibration or real association data. Use existing national treasury values in digital version only after audit; no double count. Month UI may show forecast annualized and exact actual period settlements separately. Construction commits capital once; maintenance only while asset is operational. Never spend reserved money twice; show obligations and next payment.

### Asset development
Centre is a real federation-owned project, site chosen from eligible towns with land and access; site choice must matter or be removed. Initial proposed paper costs: centre 15m build, 2m/year upkeep, grass pitch 1.5m +0.15m/year, all-weather facility 2m +0.2m/year. These are reference-observed example magnitudes; independent balance and effect sizes must be designed and tested, not copied wholesale. A centre with no active training component is a site, not a development boost. Build time 3 monthly boundaries for base and 1 for pitch is a provisional independent rule. Active component must specify capacity and eligibility (named U21 cohort), actual applied training sessions/effect, costs and commissioning. No passive +rating without a trace. Cannot build until funds and site are available; no permanent phantom construction. Mothball only completed components, stop both upkeep and benefit, reopening has explicit cost. Use independent reactivation price after balancing; no claim competitor's exact model is validated.

Paper financial example (not full engine play): starting 28, pay 15 for base, free 13, future annual forecast +2.6 once operational. Add all-weather 2, free 11, future net +2.4 once active, before other transactions. If coach replacement costs 1.2 compensation plus higher salary, both current and recurring impact are shown. If instead save for hosting later, funds remain liquid but centre remains unbuilt. This demonstrates competition for resources, not sport causality. No build button should show a benefit before commissioning.

### Contextual dispute
Example in independent wording: top clubs want more pooled media revenue; smaller clubs want stability. If current media pool €100m for four representative clubs, status quo 25 each. Propose elite-weighted 35/35/15/15; balanced compromise 30/30/20/20 with limited-term floor; retain 25/25/25/25. Each conserves 100. In a real league use actual 18-club shares/eligibility, never apply toy values. Federation can advocate without direct rights to impose; actual club congress decides if binding. Forecast names, net gains/losses and uncertain support. Outcome: actual vote, signed allocation and effective date; actual cash settlement later. Reject/keep status quo is meaningful. No revenue increase unless separately modeled external commercial contract. Keep no more than three prominent alternatives; optional deeper terms. Do not generate issue simply because a month passed.

### Newspaper
One story from actual national result, top club results/title race, a domestic talent or player abroad, completed project/finance impact if material. One month with no case is valid. A story may describe implications clearly as inference, never present invented bids, statements or shared scouting agreements as simulation facts. Link to player/club actual ID, preserve archive. No decorative repeated rumours.

## 6. Phone experience: first screen and flow (original wireframe)
    NATIONAL PRESIDENT                AUG 2026
    NETHERLANDS
    Your term: 2026–2030    Review: 2030
    Next match: [actual generated fixture]
    Qualification: [real group state]
    Cash available: [actual €]    Board: [status]
    
    THE MONTH AHEAD
    [one relevant optional story / pending project]
    
    [ PLAY AUGUST ]
    Office | Football | Projects | Finances | History

Football opens squad/campaign; office opens mandate and staff; projects opens national centre; finance opens ledger; history opens Gazette. The navigation is proposed; validate one-handed 393px view. No long dashboard with council, coach, projects, diaspora and contracts stacked permanently. Put deep views behind contextual links. A true decision opens a full focused view, includes current state and three concrete options, then a result with return to month.

First session target (not measured):
- Start new career, see actual fixture and mandate.
- Decide keep/replace coach, inspect one investment, choose or preserve capital.
- Play month; if quiet, short edition and next meaningful event, no mandatory approval.
- Play to qualifier; see actual score, table, selection, next sporting question.
- See one real contextual dispute when conditions arise; make decision, see actual binding result.
- Optional player detail/follow. Continue to next month without checking all menus.
No need to introduce all features before first match. Never fabricate an incident to satisfy the sequence.

## 7. Acceptance: whole game, not isolated functionality
Release gate A — data/engine invariants:
- Qualification result changes eligibility: two paired group cases, qualified and unqualified; eliminated country absent from finals unless lawful host path explicitly exists; group counts, ties, qualifiers and finals history consistent.
- Actual coach replacement costs once; staff recurring costs once per scheduled accounting period; paired same-state inputs verify real match/selection influence; label only measured effects.
- Identical seed and no-action mode works through four years; all weekly steps processed exactly once across months, summer/winter, tournament and rollover; no double payments/events on reload.
- Cash conservation across internal transfers; external revenue/expenses accounted; site/asset and upkeep ledger reconcile; construction time elapses, benefit activates only after commissioning and stops on closure.
- Youth cohort and observed effect trace: same state with/without intervention isolates direct change; actual club minutes and development recorded, no causal claim for later match result without evidence. Check intake tier bug and rounding.
- Review actual objectives and defeat/renewal: both paths tested, no auto-win due to squad strength. A failed qualification is a valid story and possible dismissal, not a broken save.
- Save/reload separate namespace, no impact on original Commissioner, Chronicle, Owner, League Builder concept or existing live paths.

Release gate B — first real mobile play:
- Actual browser test at 393px, no horizontal scrolling; primary advance visible, no dead actions, no huge dashboard; safe-area controls readable; inspect screenshot of start, match, dispute, result and annual review. Don't assert tested without evidence.
- Play an entire mandate in both active and passive routes, at least one real failure and at least one renewal. Report actual time, # meaningful decisions, quiet months, repeated events, lost opportunities, exact reasons to continue. Use at least 3 seeds per route for diagnosis, not statistical generalization.
- Independent players (suggest 6–8) play uncoached first 10 minutes and choose whether to continue. Ask what they are trying to achieve, which tradeoff mattered, what next football moment they care about. Compare to reference only if actually played. Proposed thresholds: 5/8 can describe their own mandate and one real sacrifice; 4/8 voluntarily continue; at least 3 cite a specific pending football result or project rather than clicking for completion. No human test = no validated fun claim.
- Stop if passivity or obvious purchases dominate; do not expand with diaspora, hosting, more laws or AI to conceal weak first loop.

## 8. Delivery boundaries
If the user subsequently authorizes building: branch and independent directory playtest/national-president, separate save namespace, use existing world/engine; establish baseline and fix only isolated required semantics; finish P0 vertically, not nineteen independent features. No merge or live link until actual verification; production deployment only after explicit approval. P1 features should be individually justified by the core and validated before shipping.
This scope itself is a design document. No gameplay changed, no build or release created.

## 9. Retrospective — why we failed to reach this earlier
This is an assessment of our own design process, not a claim about hidden competitor implementation.
1. We started from available systems rather than from the player's job and desired future. A rich engine, laws and club autonomy became the design constraints; we failed to create a contract, next sporting event and identifiable personal stakes first.
2. We mistook simulation depth for gameplay. More dossiers, options, forecasts, political memory and youth data produced state changes but did not necessarily create decisions a player wanted to make.
3. We reacted locally to feedback. User asked for impact; we added logs. Asked for intrigue; added vote logic. Asked for playability; changed cards into rooms. The root cause — what the player is trying to accomplish and why the next action matters — remained unchanged.
4. We overinterpreted user objection to sliders and dropdowns. Reference uses simple buttons and even a spending level selector. The problem was the context, consequence and relevance, not control type itself. A straightforward spend choice is fine if it affects a project and budget the player cares about.
5. We made the world interesting to observe, not compelling to influence. Original Chronicle put autonomous players in the spotlight but the commissioner role remained indirect; the reference's match campaign, coach contract and ownable facilities reduce that distance.
6. We validated the wrong thing. Static inspection and isolated synthetic technical tests proved small flows; manual paper runs used known outcomes, with reviewer-created rules. None demonstrated independent enjoyment. We repeatedly delivered incremental playtests before establishing a coherent playable reference loop. Nine paper seasons later the player remained mostly a spectator.
7. We researched reference games as a list of features rather than examining how a whole session is paced. User-provided screenshots revealed the month → situation → choice → aftermath → new month/news structure clearly. The earlier research did not substitute for a hands-on game session.
8. We unnecessarily complicated the scope. Commissioner, talent factory, portfolio building, and League Builder drifted because each problem generated another concept, rather than selecting a proven reference and measuring the smallest faithful gameplay arc.
9. A technical defect underlies the design: qualification isn't a strict gate in our engine, and ranking is a strength proxy. We had not treated the reality of qualification/failure as the core acceptance criterion. A national mandate built on those values can lie to the player even if the screen looks convincing.

The consequence: user had to repeatedly point out that the result was software, not a game. The responsibility for the design/process failure lies with the assistant's approach, not insufficient user instructions. The user repeatedly stated mobile-first, actual choices, autonomous world, no artificial tasks, immediate impact, and football payoff. We did not prioritize these as a complete loop.

Corrected working method: define the experience with a clear reference; write complete scope and concrete acceptance; inspect engine gaps; play an actual end-to-end vertical slice and test it with independent users; reject weak loops before adding depth. No self-awarded build approval or claims of enjoyment from technical tests. The reference may itself become repetitive and its UI is imperfect; do not claim it is a proven twenty-season solution merely from screenshots.
