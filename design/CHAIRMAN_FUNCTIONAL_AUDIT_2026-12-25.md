# Northwich • functional audit of the chairman game
25 December 2026 · [Audited build 144771c](https://github.com/Blauwev0gel/front-office-fc/tree/144771cb02b98bcccea2a887c71ff796373db449) · play/northwich-politics

**Verdict.** A playable football and club operations model exists. The remaining work is enforceable decision rights, consequences that survive the week, and complete routes to the existing systems. Do not add another match engine. The club is member-owned. The chair's powers must be bounded by votes, mandates and available cash.

## Evidence and scope

Matched Git object IDs for [client](../club/app.js), [club](../engine/club.cjs), [world adapter](../engine/world.cjs), [football rules](../engine/engine.js) and [route test](../tests/chair-routes.test.cjs) to the branch and build above. References below use line numbers from that build. E = engine.js, W = world.cjs, C = club.cjs, UI = club/app.js.

Ran node tests/chair-routes.test.cjs. 53 department views rendered on its fixture, including checks of routing, budget draft restoration, calendar guards and static scoreboard states. Used additional isolated day-zero inputs to probe rights and failure paths. No career advanced, no saved game modified. No season simulation, real transfer frequency, balance, performance, mobile usability or long-term persistence claim. Code paths below are static findings unless marked reproduced.

## What actually runs

UI home → C chairStep (2534) → tick (594) → W.step (38) → E.step (2493). The world adapter records matches and changes to cash. C adds matchday services, daily operating costs, projects, trust, board cases and politics. C.inbox (2338) selects what the chairman can see. A click can reach W.apply, C.act or C.respond. These paths currently enforce different checks.

|Area|Active machinery|Where player agency stops|
|---|---|---|
|Calendar|Summer runs in days. League rounds use engine dates. Preview, queued fixtures, reaction and Sunday edition exist.|Next-match lookup covers friendlies and league. Early-season decisions are advisory. Several reporting periods coexist.|
|First team|Lineup, tactical plans, chance creation, substitutions, injuries, form and line strength. Coach can disagree with TD.|A negotiated right to influence recruitment does not change who decides.|
|Technical director|Squad plan, priority reviews, trading policies, wage room, authorisation, talks, signings and early appearance reports.|The richer board-agreement route is filtered out of Northwich. The main brief is the visible unit of work.|
|Scouting|Network, availability, assignment, player interest, free agents, observations, confidence, comparison and a secondary search.|Background search is bounded and can fail silently. No visible portfolio of independent custom searches with separate owners and deadlines.|
|Academy|Intake, staff, U18 fixtures, skills, training focus, pathway minutes, loans, development reviews and senior decisions.|Profiles and following exist. No unrestricted recruitment-profile editor. A failed development review may still award trust.|
|Medical|Medical staffing affects injury and recovery rules. Availability informs football screens.|No comparable delegated medical decision process with rehabilitation alternatives and explicit return-to-play escalation found.|
|Women and girls|Team formation, players, fees, shared pitch hours, hiring costs, participation and conflict.|Growth model. No equivalent senior match career surfaced for those teams.|
|Commercial|Ticket demand, sponsor search, term length, renewals, exclusivity, reach and matchday spending.|Delegated non-exclusive offers at least as lucrative as the old deal can be accepted automatically. Limited direct negotiation.|
|Media|Reach, campaigns, local attention, losing runs and staff leaks.|Communication policy changes reach. Few persistent relationships or structured responses to an individual journalist.|
|Ground|Stand condition, expansion, land, planning, upkeep, facilities, grants, loans and volunteer capacity.|Grading criteria are informational. Promotion eligibility ignores them. Club illustration is a navigation surface.|
|Members|Membership, four voting factions, pledges, alliances, motions, trust and AGM.|The displayed vote is only one possible loss condition. Binding motions have inconsistent enforcement.|
|Volunteers|Morale, participation, staffing shortages, overwork and mandated appreciation.|Mostly aggregate capacity rather than named shift planning.|
|Finance|Revenue, wages, loans, forecast, reserves, operating and construction costs, department budgets.|Authorised spend and actual costs differ. Annual, weekly and daily accounting need reconciliation tests.|
|World and opponents|Rival transfer behaviour, contracts, construction, competition tables, regional movement and reputation.|Domestic cup initialisation requires six top divisions. Playoff ties bypass the regular match queue. Rival clubs do not all run the chairman's political layer.|
|Career and saves|IndexedDB current career, season summaries, reputation, tenure and rollover.|Save errors can be console-only. No verified restore under a mid-match close or long career.|

## Autonomy by authority

Day-zero test confirmed 12 departments, 17 mandates across 9 departments, and 4 direct ask/delegate roles. W.start delegates all four, C.init switches infrastructure to ask. C.initGov delegates the TD. Finance, commercial and TD start delegated. Staffing is a separate automated process. It checks status, cash and budget, can cut or recruit one level, and handles contracts, girls' team growth and volunteer care under local rules (C 1945–1993, 2106–2126). Coaching, scouting and medical have no separate entries in MANDATES. This does not imply inactivity.

The 17 controls cover recruitment profile, signing rights, contracts, academy training, girls' expansion, tickets, bar prices, sponsor rights, media voice, maintenance, pitch use, project authority, consultation, volunteer care, reserves, debt and financial intervention. Sponsor and finance rules differ from infrastructure approval (E 1222, 1278, 1306, 3158). Delegation is rule-based. No general system for department heads to bid against one another for shared resources was identified.

## Decision flow and missing connections

```mermaid
flowchart TD
  A["Week"] --> B{"Calendar stop?"}
  B -->|Required| C["AGM, disagreement or shortlist"]
  B -->|Deadline| D["Case or local request"]
  B -->|None| E["Next dated event"]
  D -->|Defer| F["Stay in inbox"]
  F -->|Expires| G["Last option attempted"]
  D -->|Choose| H["Apply action"]
  C --> H
  H --> A
  E -->|Scheduled fixture| I["Preview and match queue"]
  I --> J["Report and reaction"]
  J --> A
  E -->|Sunday| K["Publish week"]
  K --> A
```

An acknowledged deadline may be resolved later. An unanswered item does not imply that a named director evaluated the options. C 420 and 1279 choose the last item in two queues. A failed expired case can be removed without explanation. C 2509–2521 does not turn every outstanding offer or budget request into a stop.

There are **11 explicit board dossier families** in openCase calls, separate from ordinary desk, operational and stakeholder requests. These are losing streak, pledge, capacity bottleneck, cash shortage, motion, schools, internal clash, dissent, coach approached, youth pathway and alliance. C 1275–1307 checks conditions and cooldowns. Cases are capped in this generator, several are checked in fixed priority order. Most resolve in one choice. Four-week staff reviews (C 2155), six-week alliance trials and player arrival follow-ups (C 2544) are good counterexamples. No need for a large branching narrative script.

### The director and the transfer summer

E 1866–1916 can generate needs, reject unaffordable targets, evaluate free agents, request reports and prepare a secondary search. Opening review can be preliminary. C 1537 reserves background search capacity for the active hunt. E 2423 handles summer talks and specifically distinguishes the club route from board briefs. C 2320 exposes the main brief. W 86–87 and 217–219 support football plans and a board agreement. C 2338 filters football-conference and board-perimeter. The day-zero world desk included football-conference, while the club inbox exposed only gov:plan and desk:ambition. No calendar stop was present. Do not simply remove the filter. Existing board mode changes transfer authority, scouting and permitted actions.

Recommended entry is Football → TD → line review → agreed priorities, cost limits and exceptions → search files → talks → review minutes and contribution. Use the same plan across the summer and mid-season. An owner should be able to approve a profile once and hear only about exceptions.

## Reproduced failures

All probes used a fresh copy of the route test fixture, day 0. They demonstrate behaviour given a state, not how often that state arises.

1. **Binding vote bypass.** Set gov.locks['commercial.bar'] to 180 and bar policy low. C.act mandate to high throws. C.act policy to high succeeds, the path used by UI 669. Compare C 479, 503 and 2185. Enforce locks on underlying changes, including delegated actions. Check expiry by date in C 1292 as well.
2. **Partial mandate commit.** Submit a single mandate-plan switching technical.signings to ask followed by a locked commercial.bar change. The call throws, but authority becomes ask. C 2211 mutates inside the loop. Validate the full set before committing.
3. **Rejected command changes trust.** Give a ready brief one recommended ID, then submit an unknown different ID through C.respond. Unknown candidate was thrown, yet TD trust fell from 55 to 50. C 2367 writes before validation. Charge trust only after a successful choice and distinguish talks from a signing.
4. **Coach gains no recruitment power.** Inject a poach case, then choose Give him a say in signings through the inbox. Coach trust +8, TD trust −5 and memories changed. No coach authority or transfer role changed. See C 1351, 1418. Record the right and exercise it on the next shortlist, or change the promised effect.

## Other high-impact risks found by inspection

- E 2128 → 3186 → 2847 can warn or dismiss the chairman through a three-group vote. C 648 separately runs a four-faction election only if tenure is still active. C 2147 uses confidence for an extraordinary vote. Administration and zero confidence are further exits. The HUD's C 2408 value is a faction forecast, not job security.
- E 850–851 skips domestic cups with fewer than six top divisions. E 2042 and 2084 settle playoff matches in movement. W 38–49 copies lastRound, C 780 looks ahead to friendlies and league. Competition coverage needs an explicit fixture contract before promising every match.
- C 2434 and E 2038 show a gap between ground compliance and eligibility. Decide which requirements are binding before changing sporting results.
- C 271, 272, 2108 and 2522 use day counters, 28-day cycles and Sundays. July 4 is a Saturday and the initial review is one day later. Financial close, member judgement and review are different periods. Label intervals and reconcile them.
- C 1019–1022 creates a new departmental meeting every reporting cycle. A previous open agenda can be displaced. C 674 resets planSet while mandatesSet has no corresponding annual reset there. Specify carry-over, expiry and renewal.
- UI 24–27 logs persistence failures. C 2110 silently ignores scouting failures. A missing report, an inactive search and a failed job should have distinct, visible outcomes.

## Release order and acceptance

1. **Decision integrity.** Repeat the four probes. Failed actions must leave cash, mandates, memory and history unchanged. A binding vote works through every route. Name the fallback owner and show the expiry consequence.
2. **Calendar and continuity.** Confirm exactly one report per fixture, including playoff, two-match week, Sunday match, empty week and reload. Show the same financial interval and explicit end-of-tenure reason everywhere.
3. **Chairman authority.** One primary squad agreement, named owners, concurrent needs and explicit exceptions. Test delegated and retained control on the same data, including an unsigned free agent and a failed negotiation.
4. **Connected investment.** Trace one real project from reserve through lost transfer headroom, completion, usable capacity, attendance, sponsor value and member reaction. Verify each link with before/after values. Do not guarantee an uplift.
5. **Depth.** Add missing decision rights and reviews in medical, academy, recruitment and commercial only after the above. Then validate season balance separately with owner approval for time-advancing tests.

This is an analysis-only revision. No runtime, balance, save or rule changes.
