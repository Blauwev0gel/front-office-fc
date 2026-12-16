# UWNH SNES — gap audit and next vertical slice
Date: 2026-12-16. Scope: currently playable Animation V3, not abandoned earlier branches. Evidence: source index.html at b7f86326 and player screenshots. Reference version: New Horizons (SNES), not the first Uncharted Waters or DOS version.
## Research sources
- SNES screenshots: https://www.mobygames.com/game/1904/new-horizons/screenshots/snes/ (index surfaced by search; individual pages not all accessible).
- SNES review: https://www.nintendolife.com/reviews/vc/uncharted_waters_new_horizons_snes
- SNES FAQ: https://gamefaqs.gamespot.com/snes/588823-new-horizons/faqs/2873 (search excerpts; full page unavailable).
- SNES facilities/overview: https://snesguide.com/games/uncharted-waters-new-horizons/ (search excerpts).
- Community systems overview: https://koei.fandom.com/wiki/Uncharted_Waters:_New_Horizons
- Community facility commands: https://koeitecmo.wiki/wiki/Uncharted_Waters:_New_Horizons/Legend
- Reference materials and data sheets catalog: https://unchartedwatersnewhorizons.com/downloads/
- Manual search excerpt, New Horizons USA p33: https://www.videogamemanual.com/snes/New%20Horizons%20%28USA%29.pdf (not a complete manual inspection).
- Primary visual evidence: player-provided screenshot of original harbor helper and town. The full ROM and gameplay sequence were not audited. Community claims need validation where exact rules matter.
## Current code audit
interact() switches to a menu at the dock and guild; market has one interior and counter. menu() offers single commodity wine, gold and food, fixed port prices, purchase/sale of one unit; town and shop options can teleport the player to a location. The same sea/town/shop backgrounds are used for ports. plot() performs a regional path search. No dedicated dialogue state, speaker NPC or branching conversation. Player animations are V3; NPC atlas exists but NPCs are not fully autonomous. Date/time displayed; clock is not yet a complete world schedule. Existing regional route is not a world map. No evidence of a full original-style campaign, naval combat, diplomacy or save/progression in this slice. Do not confuse features in older experiments with features in current build.
## Gap matrix
| System | Original/reference evidence | V3 gap | Dependency / priority |
|---|---|---|---|
| Conversation | Named speaker and parchment overlay in supplied original screenshot; NPCs convey information in community guide | Direct service menu; no dialogue | P0 scene + dialogue engine |
| Town facilities | Harbor, merchant, inn, cafe, item shop, shipyard, guild, church, palace | Only merchant room and direct dock/guild interactions | P0 harbor room; then cafe/guild |
| Time | Time display, facilities have opening times; harbor 24h per community guide | Basic clock without service schedules | P0 world clock; facility hours |
| Economy | Multiple trade goods, regional markets, taxes and investment | One item, fixed prices | P1 stock, prices, quantities, costs |
| Ship/crew | Fleet capacity, provisions, crew, mates, roles, shipyard refit | Food counter; no operational fleet | P1 supplies, ship hold, crew, first mate |
| NPC social layer | Recruitment, rumors, navigator trust, jobs | Baked/static NPCs, no autonomous actors | P1 identity, movement, dialogue state |
| Guild/story | Jobs, payment, character-specific goals, fame gates | Static trade hint | P1 persistent contract and journal; P2 story gates |
| Sea | World travel, weather/current, navigation tools, hazards | Six-port regional map, local scenes and pathfinding | P2 geography, exploration and navigation |
| Fame | Trade/adventure/piracy; unlocks events | Absent | P2 progress, reactions |
| Diplomacy | Nation influence, trade restrictions and exemptions | Absent | P3 politics and ports |
| Combat | Fleet combat and duels | Absent in V3 | P3 separate scene, fleet and AI |
| Exploration | Discovery rewards and cartography | Absent | P2 discovery ledger and sponsors |
| Audio/presentation | Music and effects; varied town/interior artwork | Incomplete or absent | Continuous art/audio passes |
| Save | Long-form adventure | No complete persistence layer identified | P1 save/load before long journeys |
## Proposed architecture — not a claim about original source code
Scene registry: overworld, town, harborInterior, merchantInterior, cafeInterior, guildInterior, etc. Each has map geometry, doors, spawns, NPC IDs, interaction range, collision and time rules. A door maps to a destination scene and return anchor; never substitute menu teleport for walking.
Dialogue state machine: idle -> proximity/facing check -> speaker intro -> paginated text -> choices or service screen -> state mutation -> response -> exit. Fields: nodeId, speakerId, text, next, choices[{label, condition, next, effects}], context (port, time, ship, cargo, contracts, reputation). Separate service transactions from dialogue. Execute effects once, on explicit confirmation. Cancel must not mutate. Input is exclusive while dialogue is active, and no movement leakage is permitted.
Data entities: port, facility, npc, vessel, inventory, commodity, contract, clock, dialogueNode. Original writing/assets; no reproduction of original scripts.
## Next vertical slice: A day in Lisbon
1. Walk to the anchor-sign harbor building; enter physical harbor office.
2. Approach the clerk and press A; parchment greeting over the room, then service choices.
3. Ask about the voyage, buy water/food in chosen quantities with clear capacity and cost, or ask about weather. Confirm or cancel. Clerk responds based on actual result.
4. Visit merchant room, purchase cargo after dialogue. Visit cafe for rumor/recruitment and guild for a delivery offer only after their own interiors exist.
5. Depart via clerk; travel to Porto, enter equivalent services with port-specific data, sell or deliver, receive reward and persist the result.
6. Return without losing gold/cargo/contract state; save/reload once persistence exists.
## Acceptance gates
- First release of dialogue: harbor entrance and return, actual NPC facing player, no permanent dialog overlay, parchment top window, named speaker, 2+ pages, A advances only once, B cancels, movement locked, response after transaction, no negative inventory or gold, no repeated confirmation effects.
- Keep Animation V3 visual baseline unchanged; verify both directions, no sprite clipping, and original trade loop. Test touch on real iPhone or explicitly mark not verified.
- Capture real in-game screenshots of town -> harbor room -> greeting -> choices -> confirmation -> exit; compare to original reference. Do not mark dialogue or full port system done when only a mockup exists.
- No new features should be presented as implemented until source and playable path are tested.
## Order
P0: dialogue and harbor interior; then NPC interactions and time-aware facility registry. P1: linked merchant/cafe/guild loop, economic quantity and inventory, crew, save. P2: regional expansion and global geography, navigation, discovery, fame/story. P3: fleets, naval battle, duels, diplomacy. This ordering is a design recommendation, not original progression chronology.