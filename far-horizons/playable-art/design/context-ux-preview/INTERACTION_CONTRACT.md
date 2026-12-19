# F0.1 — In-world interaction hierarchy (19 Dec 2026)
Base: branch head 471b8de1c33c19ebe03c52f029927ffea76c0dd9, original F0 index blob a45989a2153f0b0840025dc0fa45a7ac4351a83a. Candidate index blob 1cce4137f6cbae4c8aef8eba570d4b4d4a4c81a8.

## Evidence
- Philip's four supplied shots, in order: IMG_9079 (Far Horizons), IMG_9080–9082 (external benchmark). The latter are never embedded or copied. They show three sequential interaction states rather than a single large service dashboard: greeting, compact actions in a visible room, specific departure question and separate confirmation.
- Original manual, source register (34-sheet user upload), sheet 16R–17L: face-to-face A, distinct harbour commands, provision check before departure, supply item/ship/amount and separate storage; 17R: separate buying, selling and price information; 18L/R: person-specific tavern interactions; 19R and 20R: work and shipyard services. Full manual coverage is not implied. Moor/ship storage remains absent because there is one ship, not a fake menu item. See MANUAL_UX_CONTRACT.md.
- The previous F0 browser view and user screenshot demonstrate the actual defect: a generic title/ledger covering the scene, excessively mixed status/commands and no separate narrative confirmation.

## Rules for every future service
1. Door -> face NPC -> A: short dialogue separate from actions, default upper speech, no portrait for routine single-page greetings. Fit height to spoken lines; show NPC/actor scene as much as possible. Story dialogue may have original portrait inset at bottom. A advances one page; B dismisses.
2. After speech, show a contextual list of short verbs only: no status, extra title or instructions within that panel. Menu occupies only the required corner. D-pad moves focus, A selects, B returns exact parent and selection. Reuse original bitmap forms; large original labels in compact selectors, dark ink on calm paper. Actual ledger may use full view when explicitly requested, not on greeting.
3. Selecting a specific task opens only the information/actions required by the task. Existing transactions, capacity, route and world systems remain authoritative. Detailed stock, cargo, contracts, ship records and crew costs remain accessible. No fabricated options.
4. Before departure, show original navigator portrait and live min(food days, water days) including crew/ration; separate Depart/Stay choices, default Stay; left/right or up/down and A, B cancels. Existing risk checks and manual/route paths still apply. Do not spend merely opening, inspecting or declining. Prevent global shortcut bypass during confirm.
5. Keep speech, selection, ledger and confirmation distinct visual states. Compare actual game native and 4x renders; preserve original scene and assets. Do not copy original benchmark wording, layout artwork, portraits, icons, maps, or assets.
6. Layout is an original candidate, not approved or measured full SNES hardware compliance. F0 approval required before main integration, no feature expansion while open.

## Original runtime paths
- Rui greeting -> Depart / Stores / Crew / Promise. Promise contains optional original story briefing and route-choice record; no automatic assignment. Depart -> Route (known harbours -> course plan) or Compass -> navigator -> decision -> pre-existing risk/seaworthiness -> sea. Direct town entry and same nautical state retained.
- Market -> Buy / Sell / Stock / Accounts. Stock opens actual market ledger and recorded prices.
- Tavern -> Trade / Coast / Crew; Guild -> Freight / Survey; Yard -> Repairs / Refit. Existing detailed screens and real actions retained. Accounting classifier updated to preserve category across nested menu aliases.
- Existing supply/quantity, chart, and full ledgers remain older dedicated views; additional service UX still needs iteration/approval. No multi-ship, combat, complete character/relationship, staff, or hour-of-business systems added.

## Verification
Native 256x224 and nearest-neighbor 4x render proof: greeting, actions, departure confirmation, plus supply and market locally. New test verifies unchanged actor pixels under opening greeting, controller path, no-spend cancel, exact reserve and route risk, shortcuts, direct arrival, freight and survey initiation, and save. Adapted existing G1/G2, UX, nautical and G2 expansion tests: same underlying outcome assertions, updated command paths. Candidate only; separate save and no changes to published main or previous F0.
