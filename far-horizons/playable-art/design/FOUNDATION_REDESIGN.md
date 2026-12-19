# Far Horizons — F0: foundation before systems expansion
2026-12-19 · original game; isolated proof, awaiting artistic/UX approval. G3 is paused.

## Source-to-design translation
Primary evidence: [MANUAL_SOURCE_REGISTER.md](MANUAL_SOURCE_REGISTER.md), the full user-supplied SNES manual, SHA-256 e966023d66f3ad4a57538304d6558a8a99d5271df56bc897c221bbc1782005dc. Re-read OCR sheet sides 03R (personal victory), 04L/R–05L/R (background and opening), 06L/R–12L/R (controls, services, NPC knowledge and outcomes), 18L/R–19R (local information and commissions), 23L/R (patrons, reports), 32L/R–34L (early trade and preparedness). Sheet identifiers are the register's scan IDs, not definitive printed page numbers. Screenshot research: [SNES gallery](https://www.mobygames.com/game/1904/new-horizons/screenshots/snes/595265/), including character selection and user-supplied town, sailing and parchment dialogue screenshots. See SNES_VISUAL_RESEARCH.md, SNES_ART_UI_CONTRACT.md and MANUAL_UX_CONTRACT.md. These are structural observations, not a license to copy the title's art, text, names, layouts or scenarios.

| Benchmark observation | Current G2 problem | Original FH design decision |
|---|---|---|
| Individual starting identities, relationships and aims drive the voyage | Anonymous captain in a service room; objectives are mostly economic UI | A specific captain, an obligation, a named local relationship, one understandable first choice |
| Town services and NPCs have different purposes | Same generic NPC lines and room art everywhere, even foreign rumours refer to Lisbon | Local contacts with distinct agendas; contextual speech; geography and institutions govern access |
| Decisions are grounded in travel, information, stores, income, timing | Connected systems now exist but contracts feel like arbitrary chores | First chapter uses actual freight and reported survey evidence, asks for return and review |
| Dialogue uses sparse, clear bitmap lettering and a readable world behind it | Long generic dialogue, crowded panes, portraits and labels inconsistent | Native 8x8 glyph cells, 16px line rhythm, three rows max per page, visible actors, short contextual choice panel |
| Original benchmark portraits/icons recognizable at play scale | Shared portraits and low distinctiveness in FH, repeating interiors | Preserve existing own source; next gate is character identity sheets and region-specific modular architecture, not copied assets |

## F0 story: The Coastal Promise (original)
Portugal, 1523. Duarte Faro is a coastal pilot entrusted with the use of an old caravel. Small independent captains need a route they can trust. Rui will recommend him if he proves that coastal carriage can pay and that dangerous waters can be charted. No inherited magic ship, money or widespread knowledge; existing G2 1200g, ship, crew, discovered chart and supplies are unchanged.
- Rui Cordeiro, harbour officer, Lisbon: cautious mentor; wants evidence before offering recommendation. Existing merchant portrait is reused provisionally.
- Ivo Martins, Lisbon tavern contact: lost goods on an unmarked shoal; trades in time-sensitive news, not certainty. Existing navigator portrait reused provisionally; greeting changes after meeting.
- Beatriz Rocha, Lisbon guild clerk: values fulfilled terms and useful charts, not promises. Contextual freight/field guidance; no dedicated portrait yet.
- Leonor Vale, Lisbon trader: knows inventory, prices and hold constraints. No dedicated portrait yet.
- Mateus Faria, Porto guild clerk: checks real delivery terms; not the same person as Lisbon's clerk.
- Nuno Reis, Lisbon deckhand: remarks change as actual food/water reserves decline.
Narrative is original; no use of benchmark characters, missions, levels or art.

### Playable flow and truth conditions
1. Walk to Rui's desk and press A; original dialogue explains reason and choice. Continue to harbour; choose "Choose your first voyage", or freely sail/visit services.
2. Select freight or survey (not a class lock, no mechanical bonus, no teleport). Change only before evidence or active contract. First route determines which proof Rui reviews first.
3. Freight: visit guild, buy cargo, plan and provision, sail to destination, deliver before deadline. Completed jobHistory record is required; failure/acceptance alone does not count. Survey: hear a dated coast lead at tavern, sign a real charter, physically visit distinct stations, consume stores, file at the origin guild. A successful fieldHistory record with at least two sites is required.
4. Captain > Your coastal promise shows the next action. Return to Rui in Lisbon for his reaction. Record the actual completed contract ID, not invented fame. He asks for the other proof.
5. After both successful records, Rui acknowledges the result and logs completion; no invented reward or unlocked chapter. Chapter 2 is deliberately not authored until F0 approval.
Existing branches of play are not blocked. Other possible arcs for later original character development, not implemented: an apprentice cartographer tracing a missing survey ship; a shipyard heir securing repair partnerships across rival ports. These need independent character motivations and visual designs, not simple career skins.

## Visual and UX proof
[Candidate](foundation-preview/index.html) derives from exact G2 runtime blob 4107d09e1ea4ab4ce42faae2428f4b5dc2b918ad, published baseline commit 245d13f196e264250c91ee8c53a70271010fc3e7. Existing actual runtime landscape, ship sprites, interior art, animation, collision, economy, crew and clock retained. Separate storage key. Original authored no-antialias 5x7 letterforms in 8x8 cells, ink, parchment, highlight and transparent notches; hard double border with 2px shadow. Bottom panel sized 240x88, 8px grid, 16px line step, pagination before draw; a compact evidence/choice overlay instead of a whole-screen story ledger. Both portrait and text are drawn in real game canvas.
Native and integer 4x proofs: [opening](foundation-preview/01-opening-4x.png), [first choice](foundation-preview/02-choice-4x.png), [objective](foundation-preview/03-objective-4x.png), [return](foundation-preview/04-return-4x.png), [next objective](foundation-preview/05-next-4x.png). Not mockups. Existing portraits are 40x48 (not the contract's target 64x80) and this dialogue is 88px high rather than the target 64px plus portrait overlap. Those deviations are explicitly candidate-only; do not call the art/UI contract satisfied.
Still not satisfactory: existing reused/coarse regions; lack of unique protagonist portraits, facial expressions and complete NPC sprites; town collision/route guidance, menu consistency across market/shipyard, proper portrait atlas and regional building/city tiles. Current candidate does not redesign the world or claim hardware-accurate Mode 1.

## Next development order (do not start G3 until F0 foundations approved)
1. F0-A art: present the existing original source and native full-frame side-by-side for character portraits (captain/mentor/clerk), 16x16 walking sprites with dedicated silhouettes and three town/room compositions; a coherent material/lighting/palette grammar. Check 256x224 and 4x, native pixel clusters, palette banks, repeat seams; no scaled illustration. Do not replace live art until user approval.
2. F0-B narrative: pilot the first two real contracts; expand dialogue reactions, failed voyages and relationship-led consequences, chapter-level stakes, a meaningful end to the opening. Map each dialogue to a change in player options, actual records or local knowledge. Then design the two additional original starts with independent personal goals.
3. F0-C UX: one consistent bitmap type system, context windows and readable menus, physical doors with signs, predictable A/B/Chart/Captain transitions. Audit at mobile size and compare actual screenshots. At any point show what is available here, not a laundry list of future features.
4. F0-D integration: visual acceptance, playtest complete beginning-to-meaningful outcome, survey and freight path, save/reload, expiry, navigation and supply regression, mobile input. Only then return to G3 per roadmap.
Do not treat "looks retro" or tests alone as artistic approval. No loose functions masquerading as a game.

## Tests in candidate
PASS native VM/canvas regression: G1 actual voyages and resource conservation, G2 trade lifecycle/dated market data, G2 connected freight + coastal fieldwork/settlement, nautical controls/direct city arrival, UX nested menu/quantity cancellation, F0 story (named opening, no free resources, real freight deliver/return, next valid objective + save/load, alternate survey choice and true charter). F0 entire second chapter and survey-first story completion are not end-to-end verified; G2's real survey report loop was verified independently. No live browser/mobile playtest yet. Candidate only, no main entrypoint replacement.


## 2026-12-19 user rejection and contextual correction
The initial F0 combined harbour ledger is not accepted. Use the [F0.1 contextual interaction proof](context-ux-preview/INTERACTION_CONTRACT.md), with original art and actual gameplay. It separates greeting, menu, task and confirmation, and remains isolated while the user reviews it. G3 still paused.
