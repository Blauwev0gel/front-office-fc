# Engine capability audit — source inspection
8 december 2026. Branch claude/commissioner-ideation. Immutable baseline c8e6ca9a1f647a0b2111a889b58b2e3baf13971d.
Inspected source blobs: commissioner.js f26c4182d000ec513d7fa9a8b9e8c5505d0675a4; ui.js 1a82090bf4736c1a8dca80a95fad7857828abcf7; engine.js cf8e03c9462d7b83ff98dee3793878d285c5be82. index.html loads engine.js? v=commissioner-full-v1 and commissioner/ui v=9. Header V2 is stale relative to asset version. No deployed version equivalence claimed.

Links: [commissioner](https://github.com/Blauwev0gel/front-office-fc/blob/c8e6ca9a1f647a0b2111a889b58b2e3baf13971d/playtest/football-commissioner/commissioner.js), [engine](https://github.com/Blauwev0gel/front-office-fc/blob/c8e6ca9a1f647a0b2111a889b58b2e3baf13971d/playtest/football-simulator/engine.js), [UI](https://github.com/Blauwev0gel/front-office-fc/blob/c8e6ca9a1f647a0b2111a889b58b2e3baf13971d/playtest/football-commissioner/ui.js).
Status terminology: wired = concrete write/read path found, NOT runtime validated. Partial = real mechanism with known limitation or missing verification. UI/model = display/expected score not proof of effect. Missing = no relevant path in inspected sections. No Node/browser tests executed; none can be called fully verified.

## Critical corrections
- Commissioner seasonEnd line 665 elects every THREE seasons; noConfidence 730–735 starts below 30, not confidence=0. League delegates cast round(top-flight count*.4) votes as a bloc (386–394), not one vote. Update design terminology.
- Academy law is academy SOLIDARITY, not an obligation to create academy places: actual youth-minute weighted transfers (410–436) and youthResponse incentives (112–126). Coaching programme, not academy law, sets extra intake target and growth in applyRuleHooks (906).
- In engine 1730 conditional expression target = tier<=2 ? 5 : 4 + commissioner bonus. Thus tiers 1/2 receive NO direct intake increment from this programme, contrary to the stated tier 1–4 promise. Tiers 3/4 receive target increment, subject to max 2 intake and squad cap. Reserves may need explicit handling. Test before changing.
- Coaching raw bonuses .25/.5/.75 (commissioner 906), not +1–3 rating. Engine 1710–1712 rounds combined change and caps it; no per-rule realized bonus record. A player may receive zero realized additional points.
- Homegrown quota is U21 league-minute financial incentive, not a guaranteed homegrown nationality requirement; verify age and nationality definitions before presentation.

## Law audit
| Law | Static evidence | Status / gap |
|---|---|---|
| solidarity | C417,555–562: media share → pyramidWeights → cash/income | Wired; downstream investment indirect |
| balance | C418 cash-ranked halves, media levy, redistribution | Wired; description richest vs cash definition |
| europe | C422 European participants receive media levy from other top clubs | Wired; not direct coefficient bonus |
| parachute | C423 prior relegations | Wired; eligibility and distribution test |
| grassroots | C424 lower tiers | Wired; no explicit facility earmark |
| transferlevy | C426–438,557 prior foreign sales flagged fedLevy | Wired ex post; no direct retention effect; cash cap means undercollection possible |
| spending | C425 quarterly net fees penalty | Wired; cumulative net fees reused quarterly, test whether intentional repeated charge |
| wagecap | C420 payroll*52 excess levy | Wired fine, not hard wage ceiling |
| academy | C419,404,112–126,595 | Wired grants and selection/recruitment bias; no direct forced youth intake |
| homegrown | C421,112–126, engine 922,1035 | Wired fine and incentives, not hard quota; cumulative minutes used in quarterly tests |
| extraplace/protected/closed | C621–648 adjusts movement record; E1684–1690 applies season transition | Wired route; test all permutations and reserve exclusions |
| licensing | C578 calls enforceLicensing C800 | Partial: enforcement called; exact table mutation and season history ordering not fully traced |
| foreignlimit | C898–904 writes club property → E928–930 adjusts XI | Wired best effort; fails if no eligible replacement, not guaranteed hard cap; lineup used beyond league? test |
| coaching | C906, E1710–1733 | Partial: actual growth and intake, misleading tier target / rounding |
| priority | C908 syncNational C960, E735 national fed state | Partial; exact camp/fatigue flow needs runtime and detailed trace |
| ticketcap | C903–904 → E410–412 ticket price and demand, E499–521 gate cash | Wired price/demand; season-ticket commitments and timing test |
| fanseat | C907 fanSeat, forecast/vote path | Partial: flag set; verify delegate inclusion across votes |

## Chain through the world
Youth: C112 calculates incentives from estimated grant + fine divided by revenue, vulnerable clubs get .65 multiplier; selection capped 4, recruitment 5. E922 adds selection bonus to U21 scores, E196 adds recruitmentFit bonus. Actual domestic noncontinental nonplayoff minutes recorded E1035. C75–110 builds youth dossier and stories; current narratives attribute club reason from presence of incentive, not counterfactual decision. Verify recruitmentFit consumers in transfer window E1475 onward and run with/without incentive.
Transfers: E1213 affordability uses cash reserve and wage budget, E1221 fees move cash, E1492 budget uses buyer cash, E1508 distressed seller price reduction. Levy after export does not prevent it. Direct cash transfer may affect later budgets, but this is conditional, not guaranteed. AI development investments E1879–1881 also use cash.
Club finance: C555–562 mutates cash, expenses and income; C571–618 collects dues, flows, treasury spending and updates moods. advance opts.audit computes checkpoint cash drift accounting for external TV payments (C1102–1103); not yet executed. C588–589 rescue story uses cumulative ledger and before/after checkpoint cash; confounding other payments/dues. Correct to describe observed transition after payments rather than strict causal rescue unless isolated.
Competition: E921–938 lineup changes sideStrength, actual match results may change; league points, promotion and title not deterministic from a policy. C644–666 captures champion and coefficient plus history. European pool affects cash, not automatic wins. 
National: E735 reads s.commissionerNational; C923 nationalSnapshot, C939 coach, C950 staff, C952 payNational, C960 syncNational, C975 scan and tournament verdict. Actual squad selection and match impact need further detailed tests. Do not claim young domestic players automatically become internationals.
Politics: C386 reassigns blocs each season based on revenue/strength/tier. C445–462 forecasts law-specific cash impact, static interests, mood, youthPosition from observed minutes and vulnerability, groundwork and deals. C596–608 mood changes from realized net transfers plus static law interests and other indicators; personal vote C711, election C722. Dynamic feedback partly exists; no need to rewrite. Supporters metric partly scripted via law fan modifiers. C238 UI effect chips are expected effects, not evidence.
Events: C1094–1118 advance auto-closes congress, steps E, scans national, weekly, dossiers, quarterly checkpoint; returns stop for nonreview events. UI367–372 loops until stop/week/end/max60; already next-event capability. Not need new time engine. Existing G.news capped 120 (C505); not durable player milestone archive. UI165–176 stacks mandate, crises, agendas, diary, calendar, pillars and press; news is secondary. Persistent save UI16–17 uses IndexedDB. Player performance history E1704 retains five entries; stable IDs/transferLog/retired support a lightweight Chronicle, but debut and cohort event history missing or approximate.

## Reuse, hide, change
Reuse: money plans and ledger; youth response; real youth minutes; vote forecasts; promotion; match/national results; annual snapshots; existing advance and storage. Underused: youth review/story, club actual payer/recipient, player performance history, election feedback. Hide: platform checklist, diary and drafting for first test; expected effect chips unless labeled forecast. Change only after approval: trace exact selection comparison with zero youth bonus, snapshot direct flows per checkpoint, real player event IDs, prioritize events and follow. Remove fake claims, not real engine.
Missing: attributable extra minutes (requires paired XI or explicit comparison); reliable youth intake origin tag; full career archive; visible named watchlist; causal counterfactual across entire season. No need for full second world in live gameplay.

## Runtime test gate
1. Identical initial seed; status quo, academy, homegrown and combination; at least five seeds initially. Record eligible clubs, pre/post minutes, grants, selection score and actual XI changes. Same seed not sufficient for causal late outcome if RNG diverges.
2. Assert money conservation for each flow and checkpoint audit, no repeated transfer levy; no negative charge; empty recipients; rounding; loan/transfer timing.
3. Coaching levels in tiers 1–4; compare realized rounded rating with same delta without bonus; check intake caps and timing.
4. Foreign limit without eligible substitutes; ticket cap price/gate; promotion movement before nextSeason; licensing table points ordering.
5. Elections after 3 years, no-confidence, skip Congress, autonomous bloc motions; no hidden inactivity penalty. Compare player choices with no policy and no interactions. 
6. Measure actual UI timing, mobile 393px, save/reload, event duplicates and chronological order. Test all 19 individually before advertising them as functioning; current static audit does not certify.
