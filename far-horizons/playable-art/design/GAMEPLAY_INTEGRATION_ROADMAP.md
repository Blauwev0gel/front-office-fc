# FAR HORIZONS — Gameplay integration and delivery roadmap

**Status:** G1 implemented and regression-tested; G2 connected merchant and coastal survey slice integrated and regression-tested; full G2 gate not yet complete. 2026-12-19 (US Eastern). See [primary manual register](MANUAL_SOURCE_REGISTER.md) and [worklog](../../WORKLOG.md) for actual evidence.
**Branch:** `far-horizons-playable-art`, baseline `0a4259c9abb50ecb51396e63f95f81888992af28`. Preserve the existing playable entrypoint and approved original art. Never copy benchmark assets, story, maps or characters.

Read [MANUAL_RESEARCH_INDEX.md](MANUAL_RESEARCH_INDEX.md), [GAMEPLAY_SYSTEMS_SPEC.md](GAMEPLAY_SYSTEMS_SPEC.md), [VOYAGE_EXPLORATION_RESEARCH.md](VOYAGE_EXPLORATION_RESEARCH.md) and [WORLD_NAVIGATION_GAMEPLAY_CONTRACT.md](WORLD_NAVIGATION_GAMEPLAY_CONTRACT.md) together. The complete original SNES manual informed the research; the FH rules, numbers, scenarios and interfaces below are our own design proposals, not reconstructed benchmark formulas.

> **F0 gate (user priority 2026-12-19):** defer G3 and further systems expansion. Read [FOUNDATION_REDESIGN.md](FOUNDATION_REDESIGN.md) first; a separate playable F0 candidate demonstrates original captain, contacts, opening story/choice and actual evidence-linked progress. Existing G2 entrypoint remains authoritative until visual and integrated experience approval. F0 is not complete.

## 1. Product contract: one game, not fifteen features

The captain's goal is to create opportunities by converting finite money, time, cargo space, crew capability and knowledge into valuable journeys. Risk, uncertainty and opportunity cost are essential. A voyage must change the player's options upon arrival; an arrival must change the choices before the next departure. Every mechanic needs a player decision, observable consequence, feedback, and a reason to exist in this loop.

Minimum viable gameplay loop (MVGL):
1. Walk to a useful port service, hear a concrete opportunity (cargo demand or unconfirmed landmark report).
2. Inspect your ship, crew, cash, cargo and known charts; select a feasible destination or heading. Assess local weather, route distance, estimated arrival range, supplies and return margin.
3. Choose provisions versus trade payload, optional repairs, direction and departure time; pay real costs; sail.
4. Passage consumes game hours and daily provisions. Wind/current, navigation competency, hull and crew affect travel. Respond to a changing situation: stay on course, alter heading, turn back, or divert to a known haven. No mandatory popup asking a trivial yes/no every few seconds.
5. Arrive in an actual port or land at a permitted expedition location. Chart observations become persistent. Enter a real service; sell cargo, resupply, repair, submit findings or pursue local information. Results depend on actual remaining resources and arrival time.
6. Assess net profit/loss, crew and ship health, new information, and what can be afforded on the next trip. Return to step 1 with changed conditions.

No teleport or unrestricted auto-route shortcuts. A world map containing a physical anchor is NOT evidence its location/name is known to the player. No provision-free travel. No shopping catalogue divorced from the map. No fresh balance reset on docking. No feature is considered shipped because a button or UI panel exists.

## 2. Baseline and readiness assumptions

The current navigable game is a technical starting point, not yet the design above. The existing code/render already has 109 port anchors, global geography, original assets, town scenes, keyboard/touch controls, route finding, some interactions, basic trade/provision/hull/crew values and a quest. Do not break them accidentally. These are capabilities, not a complete economy, career or discovery engine.

Actual timing measurements from the previous audit: Lisbon–Porto nominal 1.90 seconds/0 game hours; Cadiz 2.70 seconds/0 hours; Madeira 7.30 seconds/0 hours; Amsterdam 16.20 seconds/0.5 hours; Veracruz 56.67 seconds/2 hours. Zero food consumption on all five passages. These are regression examples, not current target timings. Fixed port-index prices, incomplete supply model and unrestricted chart visibility cannot deliver the MVGL. Full source and measurement methodology remain in VOYAGE_EXPLORATION_RESEARCH.

Do not attempt the full historical world economy or all later content before the first loop works. Use a compact representative region of the existing world for the first playtest; retain all physical anchor data and the ability to expand later. Do not replace the game with an isolated prototype or replace approved art.

## 3. Shared implementation structure

One authoritative campaign state (see systems specification). Separate pure domain logic, simulation and presentation, while keeping current delivery as a directly playable game. Expose domain actions to the existing keyboard/touch controls. Avoid duplicated independent copies of cash, cargo, calendar and ship condition in different menus.

Suggested interfaces (module names are design, not existing code):
- Campaign: schema version, seed, calendar, controlled vessel/fleet, crew assignments, hold, ledger, knowledge, market/port/service state, contracts, world actors, event history.
- Actions: query available services, provision, transfer cargo, repair, hire/reassign, depart, set heading, advance time, divert, berth, land, report survey, transact, accept/resolve contract. Return success/failure plus reasons and changes; validate before committing costs.
- Nautical geometry: true-world coordinates separate from visual pixels and camera. Collision/land detection, navigable berth topology, water-sector lookup, route length. Player-facing route finder uses known data; QA connectivity can still access hidden geography.
- Clock: a single monotonic integer world-minute domain clock. Use rate settings to change real-time pacing only. Every crossed hour/day/weather/market tick is processed once; no frame rate-dependent resource usage; town actions and waiting advance the same clock. A paused menu should not silently consume days.
- Knowledge: independent hidden authoritative geography and per-player observation/history. Route planning may use charted regions only; rumours provide coarse search area but not a discovered point. Allow manual exploration into uncertainty. Never leak hidden port names through Chart, route autocomplete, menus, NPC lists or unexplored map labels.
- Registry: stable IDs, data schemas, deliberate authored regional patterns, no arbitrary prices from array position. Versioned save migrations; serialize enough to resume mid-voyage exactly including RNG/event schedule/arrival/knowledge. Provide an explicit New Game and reset only with consent.
- Output: discrete named events (Departed, TimeAdvanced, StoresConsumed, EventResolved, BerthReached, PlaceObserved, MarketTraded, SurveyFiled, ContractResolved...) with time, location and state deltas. One ledger transaction per monetary accounting event; no double debit or double event on save/load.
- Testing: deterministic seeded test runner may accelerate simulation, but final gate requires actual normal-speed keyboard and mobile touch play, native view, readable menus and no fake progress or hidden debug shortcuts in production.

## 4. Delivery gates (strict dependencies)

| Gate | Scope / integrated slice | Evidence required to advance |
|---|---|---|
| G0 — baseline & architecture | Lock actual entrypoint and baseline blobs; document source/runtime flow, tests and port topology. Design schema, test harness and migration plan; capture old controls/art. | Reproduce old voyage metrics; show exact files changed; public branch untouched outside scope, existing navigation/collision/town/inputs pass. |
| G1 — first meaningful voyage | FH-03/04/05/06/07/09/11 + minimum FH-02/08/01. Ship and crew manifest, shared hold, food + water, authority clock, consistent wind/current/headings, known vs observed charts, a risky journey with a real resupply/repair arrival and return. One existing starting region. | Complete a normal-speed round trip with visible before/after ledger/hold/time and newly learned information. Cannot sail indefinitely without resources; route changes meaningful. Two viable strategies, no free passage. |
| G2 — profit and discovery careers | Expand FH-08/09/10/11. Regional stock and demand, buying/selling and price movement; rumours and survey evidence; pay for expeditions; real deadlines and settlement. Minimal record/quest state; services linked to resources. | Play both merchant and survey loops from one save; compare risk/return results, knowledge changes, rewards and trade margin with and without diversion. No repeatable free gold/reward exploit. |
| G3 — upgrade and investments | FH-04/05/08/10/11/15. Hire competent crew, training, vessel upgrades, shipyard capacity, local investments and delayed market/workshop effects. | Same journey becomes feasible for a better-equipped captain; opportunity cost demonstrable; market reactions persist; no instant universal upgrades. |
| G4 — political and world pressures | FH-12/15 with selected FH-11/13. Permissions, rival firms, port news, faction relations, dynamic opportunities and consequences. Independent actors on routes. | One political or economic choice opens a route/service at a cost or closes another. Two different careers progress through the same simulation without identical outcomes. |
| G5 — conflict and interpersonal challenges | FH-13/14/15. Encounter avoidance, negotiations, escorts, tactical naval conflict, surrender/retreat, optional duels/skill challenges with original content. | Contact has information and exit paths, not forced combat. Combat damage, cargo loss, crew, time and reputation carry back to the same campaign. Tactical actions tested and exploit-resistant. |
| G6 — world/content progression | Scale regional content, geography, cultures, discoveries, port functions, rival careers, larger fleets and multiple personal objectives. | Long-term campaign in at least three regions; save/load, deaths/failure/recovery, progression, economy sustainability, chart integrity, long-seed gameplay; native mobile readability and assets approved under visual contract. |

G1 is implemented. G2 merchant slice is live at `7e8a47db`: dated local quotes, finite stocks and funds, responsive prices, quantity confirmation, timed freight and cashflow accounts. G2 connected increment adds repeatable demand-derived contracts, three additional goods, dated tavern leads, commissioned coastal fieldwork requiring time/stores at two distinct shore stations, physical reporting and a one-save merchant+survey+supply-stop comparison in tests/test-expansion.cjs. Full G2 gate remains open pending independent normal-speed human/mobile runs, broader seeds, collector/village and deeper regional economy calibration. See worklog for measured outcomes. G3–6 are design backlog, not promises of current functionality. Check G1–2 balancing before committing numerical economies globally.

## 5. Playable scenarios (original, test fixtures)

These are deliberately authored examples for the first region, not exact historic prices or stock claims. Use actual route-distance and supply calculation for all in-game estimates. Existing anchor names may be used for testing geography. The story/fictional opportunities are new.

### S1 — Test merchant passage (G1/G2)
Captain at Lisbon hears that a buyer in Cadiz expects a shipment of cloth before a stated date and has a limited amount of cash. Need a genuine departure and real sailing, not an instant command menu. Give an alternative small coastwise trade: risk lower, margin lower. The initial reserve allows either extra provisions or maximum payload, not both. Compare planned arrival and food/water. At sea the weather shifts; captain can continue with reserve or divert, potentially miss contract date. On arrival actual sale price/quantity, remaining crew, hold, stores and repair cost explain net gain. No predetermined victory. A second shipment faces changed demand. If late, there is a market alternative rather than a magical mission reset.

### S2 — Test survey passage (G1/G2)
At a service in a known starting region the player receives a report indicating a small island or headland with possible survey value, without exact coordinates. A report reveals a coarse zone; no port rediscovery payout from a known position. Player can chart a safer intermediate berth or take a longer unknown approach with a larger water reserve. Observe coastline, land if feasible, spend time and supplies recording evidence; optional premature return gives incomplete notes and weaker reward. A real port contact reviews the report and may pay for new credible knowledge only once. Chart changes persist after save/load and affect subsequent voyage planning. Unknown locations remain absent from city lists until actually learned.

### S3 — Crew and investment (G3/G4)
Use the proceeds from two voyages to choose between hiring an experienced pilot, modifying the ship for more stores, or investing in a port workshop. Pilot reduces estimated route uncertainty, hold upgrade increases endurance at cost of cash/other capacity, investment influences later local service capacity with delay and uncertainty. Compare costs and a repeat voyage using a common seed. Local influence and business ties produce opportunities and obligations, not a universal progression currency.

### S4 — Maritime contact (G4/G5)
While on the return leg, encounter another vessel. Visibility and information depend on conditions. Can diverge course (time and water cost), negotiate passage or escort (cash/relationship), or engage (risk to hull/crew, legal consequences). If combat occurs, integrate damage/depleted stores/resolution into actual next port arrival and ledger. No separate tactical victory currency disconnected from campaign.

### S5 — Failure is playable (G1+)
Test an under-provisioned departure, delay, crew shortage, and hull damage. Player gets clear warnings with feasible alternatives; resource constraints remain enforced even when ignored. Where appropriate slow movement/crew impairment, a diversion or rescue with costs, selling assets, debt/contract failure, or final defeat when genuinely unrecoverable. No silently refilled inventory, free rescue loop, long softlock or forced infinite retry.

## 6. First balancing fixture (illustrative, not shipping constants)

Use a tiny deterministic example to test whether shared capacity creates a decision. A fictional small ship has 40 equivalent hold units. Reserve 8 for mandatory gear/other existing goods, leaving 32 for provisions and cargo. For this fixture only, daily food and water each cost 1 hold unit for the assigned crew (2 in total).

- Direct route expected 5 days; uncertainty up to 2 additional days. With 7 days provision, 14 storage units used and 18 left for cargo. With only 5 days provision, 10 units used and 22 left for cargo: 4 extra sale units in exchange for no reserve. 
- Coastal plan: 3 days to a known supply port plus 3 to destination, with 1 day reserve on each leg. Provision space 8 units at departure and at resupply; 24 units for cargo. Must pay for another batch and risk the local market/service hours/weather. Total passage takes longer in this fixture than direct and can miss the contract deadline.
- At illustrative margin 5 cash per cargo unit, potential gross margins 90, 110 and 120 cash respectively if all cargo sells. Subtract purchase/resupply costs, docking, damage, delays and missed deadlines; do not compare gross margin as final profit. Prices, capacity units, crew needs and timing for the real prototype must be calibrated independently.

No universally optimal route: a fast deadline favours direct, limited hold and reliable supply port may favour staging, severe weather or closure can reverse the result. If one strategy wins too consistently across voyage profiles, tune actual costs rather than adding artificial punitive randomness.

## 7. Gate acceptance matrix

| Check | Required test | Pass condition |
|---|---|---|
| Time & input | Same route/actions with seeded conditions, 30/60/120 FPS, keyboard and touch, normal/accelerated clocks | Equal authoritative time and resource outcome for same elapsed simulation/actions; actual travel lasts nonzero days/hours appropriate to distance; no input drift, snap to distant destination or missing tick. |
| Geography | Run old all-anchors connectivity test, separate player chart tests | No crossing land, no invalid berth, longitude wrapping correct; hidden destinations not directly selectable; hand exploration remains possible. |
| Weather/course | Compare upwind/downwind/crosswind/calm, season change and opposing current, manual helm/planner | Vessel stat and heading influence actual progress; estimates show uncertainty; weather is sampled at defined time boundaries, not render frames. |
| Ledger & hold | Purchase, load, reserve, sell, return, hire, repair, overcapacity, insufficient cash | Conservation of cargo/food/water and cash against transactions, no negative or duplicate stock, legitimate costs and failure messages. |
| Survival | Consume stores fully, simulate low morale/hull/crew, diversion and storm | No unlimited travel; consequences and recovery/failure visible, no resource underflow or softlocks. |
| Knowledge | Start new, hear rumour, scout, submit, revisit and reload | Information starts limited; only credible interactions reveal; discoveries persistent and one-time rewards; no label leaks. |
| Economy | Buy/sell/oversupply, deadline, restock after time; replay with changed demand | Prices/stock and cash evolve through state; no arbitrary SKU/index pricing as final design; transactions produce measured profit or loss. |
| Save | Snapshot before/after event and midsea, reopen, replay | Time, RNG, movement, hold, status, contract, market and discoveries consistent; no duplicate event/award; legacy saves migration documented. |
| UI / art | Normal-size iPhone touch layout + desktop & native render of voyage, chart, dialogue, port menus | Legible status and controls, no clipping/overlays hiding crucial actionable info, original visual assets/scale preserved. Players know why a choice is blocked and what it changes. |
| Human loop | Two independent live runs of S1/S2, repeat with alternate strategies | Decisions, information and trade-offs clearly reported; no debug skipping, no feature-only completion claims; feedback and ledger agree. |

Record each playthrough: build SHA, seed, route, start/end world time, real elapsed time, input mode, ship/crew, quantities bought/consumed/traded, cash deltas, weather events, knowledge delta, user choices, end state and next options. Run adversarial scripted tests across seeds in addition to human runs; do not substitute unit checks for player experience. Compare same inputs and seed for repeatability; vary seeds for balance. First tuning goal is a thoughtfully paced phone session with a meaningful voyage, not a claim of literal 1:1 real-world time. Exact travel/UI pacing must come from playtest.

## 8. Handoff and sequencing

Before writing implementation, read current AGENTS and all linked design documents, re-open current source, make a task-scoped change plan and report which gate is being worked on. Update worklog with specific evidence after each increment. Do not change art while resolving a domain-system issue; coordinate a separate approval for new artwork. Keep in-progress work away from unrelated branches. Publish a tested playable version only when the relevant conditions hold, not because a manual or design doc is complete.

No runtime changes in this research iteration. G1 is approved as a *direction of design* only to the extent the user's request describes it; concrete formula values, difficulty, real-time pacing and content density are open for calibration and review. Specs have been derived from full manual topic coverage; benchmark implementation internals and ROM behavior have not been independently measured. Preserve original FH content and identity.

## Binding UX gate (2026-12-18)
Each subsequent gameplay gate also requires the source-to-runtime interaction acceptance in [MANUAL_UX_CONTRACT.md](MANUAL_UX_CONTRACT.md). The current UX pass integrates a consistent controller and parent navigation, original paper-based menus, digit input, chart/Captain/System split. It does not upgrade G2 to complete nor certify unimplemented manual systems. Run the UX suite alongside the G1/G2/nautical regressions and document all open deviations.
