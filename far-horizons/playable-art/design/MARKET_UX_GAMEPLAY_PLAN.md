# Far Horizons — Market UX & Gameplay (F0.2) · research-to-build contract

**Decision:** user approved the Market UX & Gameplay next slice on 2026-12-20. Work in existing `far-horizons-playable-art` branch. **This is a design/implementation specification, not a claim that the slice is implemented or visually approved.** No new branch, no change to the live `playable-art/index.html`, and no replacement of the isolated F0.1 candidate until visual approval.

## Canonical sources and priority
1. [../../AGENTS.md](../../AGENTS.md) and [../../ASSET_REGISTRY.md](../../ASSET_REGISTRY.md): first read, source art, regression and publication rules.
2. [MANUAL_SOURCE_REGISTER.md](MANUAL_SOURCE_REGISTER.md): uploaded 34-sheet manual, especially sheets 16–18 for trading/market interactions, 25–27 for supply and voyage; verify uncertain visual specifics against the original scan, not from assumptions.
3. [MANUAL_RESEARCH_INDEX.md](MANUAL_RESEARCH_INDEX.md) and [GAMEPLAY_SYSTEMS_SPEC.md](GAMEPLAY_SYSTEMS_SPEC.md): FH-02/03/06/07/08/11/15; original game mechanics rather than copied benchmark content.
4. [ux-research/HARBOUR_UX_ANALYSIS.md](ux-research/HARBOUR_UX_ANALYSIS.md): harbour sequence and supply/exit links.
5. [MANUAL_UX_CONTRACT.md](MANUAL_UX_CONTRACT.md): UX02, UX04, UX06–UX10, navigation and quantity handling.
6. [context-ux-preview/INTERACTION_CONTRACT.md](context-ux-preview/INTERACTION_CONTRACT.md): F0.1 mandatory hierarchy; greeting, compact contextual actions, task data, explicit confirmation.
7. [GAMEPLAY_INTEGRATION_ROADMAP.md](GAMEPLAY_INTEGRATION_ROADMAP.md), [FOUNDATION_REDESIGN.md](FOUNDATION_REDESIGN.md), [snes-contract/SNES_ART_UI_CONTRACT.md](snes-contract/SNES_ART_UI_CONTRACT.md): gating; F0 before G3; native 256×224, 8px grid, original SNES-style artwork.

### Current implementation: preserve and integrate, do not recreate
- The main `playable-art/index.html` is the published G1/G2 baseline; market engine already includes real trade quotes, supply/demand and finite stock/cash, quantity editor, cargo/hold, ledgers, dated market intelligence and freight.
- `playable-art/design/context-ux-preview/index.html` is isolated F0.1 candidate; it already exposes `Market -> Buy / Sell / Stock / Accounts` in a compact NPC-led service hierarchy, with live G2 transactions. It is **not** accepted or substituted for the primary build.
- The harbour has Sail/Supply, actual route and stores checking; Moor is a future fleet-related capability, not a new mechanic for this slice.
- The full G2 human/mobile gate and F0 visual acceptance remain open. The next step is not a new economy and not an abstract web-page simulation.

## Design objective
Make one market visit meaningful inside a whole **physical merchant voyage**: **receive a locally grounded piece of information → speak with the trader → inspect local supply/quotes → decide what to buy, how much and what capacity to sacrifice → confirm transaction once → visit the harbour, provision and depart → sail physically → sell/deliver at the destination with different actual conditions → read net financial result and decide the next trip**.

Market screens are **situated interactions** with an actual NPC and place, not global stock dashboards. Market does not reveal unknown ports or perfectly current distant prices.

## F0.2 interaction states (original wording/content; visual study before implementation)
| State | Player action / window | Required real state, consequence and cancellation |
| --- | --- | --- |
| M0 — shop/approach | Walk to market counter, face trader, press A; shop remains visible | No money/time change merely for talking; use region-appropriate existing assets |
| M1 — trader speech | Short individual greeting, one page; contextual prices, demand, or character reaction | A progresses to M2, B dismisses and returns to room. No 5-option modal inside speech |
| M2 — market actions | Small paper menu `Buy / Sell / Prices / Accounts`, by counter, with remembered cursor | B returns to NPC/room; opening a menu is free, no state mutation |
| M3 — actual market task | Goods list: name, unit buy/sell quote, available stock or local buying power; selected good opens detail | Prices and availability must come from the authoritative current local economy. Distinguish dated external rumours from local quotes |
| M4 — amount | Established digit-based quantity editor + total price, available money, load margin and remaining ship capacity | Invalid over-stock/over-funds/over-capacity visibly blocked; B returns to same selection, unspent |
| M5 — final transaction | Distinct short confirmation with trader, price, quantity, total and before/after gold/cargo | A commits **once**; B no-spend return; no double debit or inventory from repeated input |
| M6 — after transaction | Short trader acknowledgement + next useful choice (further trade or exit) | Market state recalculated, quote change/remaining funds shown accurately; actual cargo and accounts persist |
| M7 — ship/harbour handoff | Player walks to the harbour; supply/route show **same** cargo, water, food, cash and hold | Cannot purchase supplies from already spent funds, cannot carry impossible load; no teleport |
| M8 — destination sale/return | Physical voyage, local market, sale or freight settlement, time advance and ledger | Show **net** outcome including shipping/supply/taxes/repairs, not just gross resale margin. Next opportunity changes with local state |

### Information hierarchy / UI
- **Speech** is a short NPC message with visible room, not a ledger.
- **Action selection** is a compact contextual popup with short verbs; avoid an oversized one-piece dashboard.
- **Goods/prices** use a sufficiently large, native 256×224 dedicated ledger only when requested; no fake goods icons, reused benchmark sprites or new unapproved portraits.
- **Amount and confirmation** are separate states with explicit B cancel/parent return and full live totals.
- Do not depend on mouse, scrolling, dropdowns or CSS cards. D-pad, A/B, touch equivalents and parent cursor must work.
- Use current original pixel assets and palette. New market art/portrait/icon candidates require 256×224 and 4× proof, validator and explicit user visual approval before runtime integration.
- Preserve character/story specificity: Lisbon trader Leonor Vale provides a contextual motive; other ports do not magically share Lisbon dialogue. Dialogue may mention opportunities only when supported by real dated knowledge, price or contract data.

## Deliberate trade-off (test fixture, not guaranteed game balance)
**Lisbon → Cadiz → Lisbon** with the existing ship and economy. The player has limited funds, hold and food/water. Buying extra cloth (or existing cargo suitable in the current seeded market) leaves less space or money for provisioning; a leaner load permits a safer reserve. Port prices and stocks may change during the actual trip. A timed freight offer is an optional additional risk, not mandatory tutorial rails. Compare at least two valid strategies and one invalid purchase; real outcome must depend on actual state and route.
- The seed, actual goods, prices, distances, starting inventory and route conditions must be inspected in the current runtime before test values are fixed.
- No invented guaranteed profit, no supernatural knowledge of Cadiz price, no automatic departure or auto-delivery.
- The arrival town's trader and guild must show appropriate local context, not identical global offers.
- The outcome report includes opening gold, purchase spend, stores, sail/repair costs, actual sale revenue, freight reward/penalty, closing gold, cargo remaining, hold and days elapsed.

## Required implementation order and gates
1. **Research audit:** inspect real benchmark screenshots **and original manual market pages**, distinguish verified elements from inferred behavior, and document native visual/window decisions. Do not copy game art/text/screens.
2. **Runtime audit:** inspect existing published index and F0.1 candidate; trace market, buy/sell, goods list, quantity, confirmation, trade state, local quotes, route and ports; identify exact functions/tests. No duplicative engine.
3. **Visual approval candidate:** create original market interaction **screens at 256×224 plus nearest-neighbor 4×** for M1/M2, M3, M4/M5 with current approved/candidate art **without changing the live build**; compare with real harbour window sequence. User approval remains mandatory.
4. **Integrate after approval** into the existing game on the same branch, keeping the live entrypoint intact until checks pass. Respect any concurrently updated branch head and saves; no force pushes or new branch.
5. **Functional tests:** A/B transitions including cursor return, price and capacity previews, stock, gold and market cash conservation, no-spend cancel, exact-once commit, known vs rumoured prices, time ticks, market changes, save/load, contract and sailor supply.
6. **Actual complete loop:** independently play buy → harbour supply → depart → actual passage → arrive → sell/deliver → return/next purchase; keyboard AND mobile touch, one safe and one risky strategy, normal speed, compare ledger and clock.
7. **Publish/hand-off:** pin head SHA; commit only scoped files, record screenshots/test evidence and remaining open items. No approval or completion claim if a gate is untested.

## Deferred by user decision
- **Moor** (functional ship storage, commissions, transfers) and expanded fleet UI until more than one vessel is supported.
- G3 upgrades, additional economies/characters, banking, new combat goods, bespoke item icons, global market omniscience.
- Any wholesale visual replacement before the existing F0.1 visual acceptance.

## Acceptance checklist
- [ ] Original manual market screenshots independently verified
- [ ] Current runtime market functions/state/tests mapped
- [ ] Original native + 4× market sequence proof delivered
- [ ] User visually approves market look and interaction
- [ ] Integrated market task and harbour handoff regression passes
- [ ] One real physical, time-consuming merchant trip with positive or negative net result
- [ ] No double spend, free goods, cargo overfill, knowledge leak or cancel mutation
- [ ] Save/load and mobile controls passed
- [ ] Published commit-pinned playable build and honest worklog
