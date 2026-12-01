# Northmarch — Nine-game comparative design research

30 November 2026. Companion to [Original Game Vision](NORTHMARCH_ORIGINAL_GAME_VISION.md), [Department Audit](NORTHMARCH_DEPARTMENT_ARCHITECTURE_AUDIT.md) and [Comparative Governance Research](NORTHMARCH_COMPARATIVE_GOVERNANCE_RESEARCH.md). Desk research and design synthesis, not a fresh runtime audit or hands-on benchmark. Preserve existing retro mobile UI, tiles, owner viewpoint and football focus. No rebuild.

## Reference mechanics and adaptations
| Game | Documented mechanic | Northmarch adaptation | Avoid |
|---|---|---|---|
| Football Manager | Qualified staff responsibilities and delegation | Autonomous football decisions, staff suitability, persistent careers | Tactical micromanagement |
| Football Chairman Pro 2 | Manager personalities, contracts, facilities, finances, relegation clauses, hall of fame | Short weekly loop, tangible progression and reversible success | Repetitive approval treadmill |
| Hometown FC | Town stakeholders affect sponsorship, youth, investment; delegated business and football; family derby history | Community/academy/commercial links, autonomous family businesses, rival family histories | Full citybuilder or copying features indiscriminately |
| Crusader Kings III | AI evaluates personality, resources, risks and relationships | Staff pursue goals, negotiate, leave and cooperate according to context | Intrigue disconnected from football |
| No. 10: Full Confidence | Decisions affect competing factions and political survival | Club-state-driven stakeholder dilemmas, tradeoffs and reputational consequences | Mandatory weekly crises or simple meter balancing |
| John Company | Offices confer formal powers, appointments follow procedures, negotiation and family interests | Separate competence, authority, influence, loyalty, ambition, reputation; credible appointment constraints and negotiations | Forced board-game phases |
| The Guild 3 | Autonomous characters, businesses, wealth, social status and political office | Separate personal and club accounts, delegated business income and risk, ownership consequences | Parallel business micromanagement or unlimited cash |
| Software Inc. | Delegated HR and project cycles, team composition and effectiveness | Needs-based plans, staff specialisation, workload, resource constraints and feedback | More employees always equals better results |
| Old World | Personal ambitions, inherited legacies, memories and succession | Contextual ambitions, persistent family and club history, successor inherits obligations and relationships | Action points and mandatory victory targets |

## Sources
- FM official staff manual: https://community.sports-interactive.com/sigames-manual/football-manager-2024/staff-r4959/
- FC Pro 2 developer changes: https://football-chairman.net/blog/posts/whats-new-in-football-chairman-pro-2
- Hometown developer press kit: https://hometownfc.app/press/ ; https://hometownfc.app/nl/ ; store confirms availability although press kit release wording is stale: https://play.google.com/store/apps/details?id=app.hometownfc
- CK3 developer diary mirror: https://devtrackers.gg/crusader-kings/p/059cf6b8-dev-diary-104-ai-ai-ai
- No 10 official listing: https://apps.apple.com/us/app/no-10-full-confidence/id6761129391
- John Company rulebook transcription: https://cardboardappendix.com/games/john-company-second-edition/rulebook/
- The Guild 3 official store: https://store.steampowered.com/app/311260/The_Guild_3/
- Software Inc developer press kit: https://coredumping.com/presskit/sheet.php?p=software_inc ; historical wiki pages https://softwareinc.coredumping.com/wiki/index.php/Teams and https://softwareinc.coredumping.com/wiki/index.php/Project_Management (older alpha mechanics, not current precise balancing)
- Old World developer overview: https://mohawkgames.com/oldworld/gameplay/ ; https://wiki.hoodedhorse.com/Old_World/Legitimacy

## Additional real-world evidence
- Brighton governance: https://www.brightonandhovealbion.com/committees_and_roles ; https://www.brightonandhovealbion.com/the-board ; succession planning https://www.premierleague.com/en/news/3485472 . Chair sets strategy, board reserves key decisions, CEO executes; institutional knowledge should survive staff departures.
- Portsmouth repeated administrations: UK government commissioned report https://assets.publishing.service.gov.uk/government/uploads/system/uploads/attachment_data/file/1071503/Assessing_the_financial_sustainability_of_football__web_accessible_.pdf#page=32 . Model persistent liabilities and reversible club progress.
- Inter 2024 change of control following enforcement of share pledge: https://www.inter.it/media/downloads/2024/2024_10_29_13_30_335.%20FC%20Inter%20Group_%20FY24%20Annual%20Financial%20Statements_ENG%20Translation.pdf#page=48 . Separate sporting success, cash, wealth and ownership control.

## Integrated architecture
Five current gameplay layers share persistent world, people, financial obligations and history. Football remains the core. Owner sets direction, resources and authority; staff identify needs, plan, allocate, execute, evaluate and adapt. Escalate exceptional conflicts or commitments, not routine work. Political influence derives from role, tenure, performance, coalitions and history. Personal finances must not bypass club budget controls. Successors inherit assets, obligations, relationships and unfinished ambitions.

## Gameplay and UX
Weekly: matches, newspaper, meaningful developments, optional proactive choices. Seasonal: budgets, mandates, reviews, appointments and investments. Generational: inheritance, ownership, family ambitions and history. No compulsory meetings, action points or random crisis quota. Keep information and actions within existing departmental tiles; use existing inbox and newspaper for state-driven developments. No new navigation design. Matchday is central. Examples are hypothetical, not engine outputs.

## Gaps and implementation sequence
Earlier static code audit identified existing football, organisation, finance, relationships, family and politics systems. Do not duplicate these. Reinspect exact current runtime before editing.
1. D01/D02: consistent authority, commitment accounting, capacity and financial safety.
2. D03/D04: causal mandates and autonomous needs-based planning, incl. staff preferences.
3. D05/D06: performance accountability, relationships, negotiations and cross-department dependencies.
4. Extend existing personal/dynasty systems with separate finances, persistent memories, meaningful succession, rival histories; no parallel minigame.
5. D07: expose working information and choices in existing UX test route /chatgpt/; preserve styling and regular playtest.
6. D08: matched-seed 10–20 season tests; baseline vs changed, good and poor governance, divergent styles, reversals, succession and save/load. Test every phase, not only the end.

## Acceptance criteria
- Different staff with same skill but different philosophies choose different credible plans.
- Routine authorised tasks proceed without player approval; unauthorised spending cannot bypass reservations.
- Conflicts arise from actual goals/resources/relationships, not forced events.
- Same-seed view-only navigation does not change match results or state.
- Staff departure is survivable for a well-organised club; knowledge/relationships not automatically retained in full.
- Promotion not guaranteed; expensive commitments can lead to successive relegations.
- Owner can pursue opportunities proactively without micro-managing footballers.
- Family business failure affects personal capacity but no direct match rating modifier.
- Succession preserves club history, contracts, debt and ownership structure.
- All actual effects visible in existing screens and reports; no new fake metrics or cosmetic controls.

No game code or deployment changed. No headless or hands-on tests performed in this research round. Source quality varies: developer descriptions, rulebooks, historical wiki pages and real-world official reports; design adaptations are proposals.
