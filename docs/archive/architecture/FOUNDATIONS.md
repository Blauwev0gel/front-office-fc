# Foundation decisions and evidence
Baseline: c6241a8c412128006019a9539d72ed9511977615 (150 branch heads mapped in preceding repository audit). This is a selection register, not a certification of every historical branch.

## Source register
| Existing foundation | Reference | Decision |
|---|---|---|
| Shared football world | main: playtest/football-simulator/engine.js; test.cjs; import_data.py | Adopt provisionally unchanged: headless clock, clubs, squads, fixtures, market, money, development. Validate full-world performance later. |
| Official Northmarch | slimline-main: standalone/front-office-fc/northmarch-layered/ | Study club/family/agency, event bus and modular structure; no second simulation. |
| Extended Northmarch | main: playtest/chatgpt.html; docs/development/UX11_ENGINE_ARCHITECTURE_AUDIT.md | Preserve concepts: facts, visibility, cases, social graph, history. Not yet integrated. |
| Original direction | main: docs/NORTHMARCH_ORIGINAL_GAME_VISION.md; NORTHMARCH_GAME_CONSTITUTION.md; NORTHMARCH_GAME_FEEL.md | Preserve football-first identity, autonomous staff, leadership and rhythm. |
| Matchweek | main: playtest/prototype/README.md and src/ | Adopt Monday/matchday/aftermath as presentation hypothesis; never copy its independent state. |
| Recruitment | experiment/chairman-2: playtest/football-chairman/RECRUITMENT_GAME_DESIGN_STUDY.md, PLAYER_IDENTITY_EVALUATION_STUDY.md, V14_PLAYTEST.md | Study contextual evidence, succession, real rival competition and signing review; no source-patch builder. |
| Governance | main: terrace-96-president/GAME_VISION.md, DECISION_SYSTEM_AUDIT.md, FOOTBALL_GOVERNANCE_RESEARCH_LIBRARY.md | Study real interests, representative groups, authority and club commitments. Reject arbitrary mood buttons and forced manifesto. |
| Concrete causal story | main: terrace-96-president-ux/CAPTAIN_STORY.md | Use as a test design for an actual bid, replacement, football consequences, member response and election; conditional natural success not established. |
| Political depth | claude/het-bestuur-concept: playtest/football-simulator/docs/HET_BESTUUR.md | Study named board members, agenda, vote weight, coalitions and memory. Do not bolt on a second political game. |
| Club place | main: terrace-96-president-ux/EXPERIENCE_LAB.md; experience.js | Reuse presentation concepts for real facilities; no fake physical progression. |
| National politics | claude/commissioner-ideation: playtest/football-commissioner/PAPER_GAME_REVISION_02.md; MVGL_RECOMMENDATION.md | Study negotiation, club participation, viable institutions and measurable policy; later role. |
| Commissioner/Chronicle | main: playtest/football-commissioner/commissioner.js; playtest/commissioner-chronicle/commissioner-politics.js | Shared source candidate later; duplicated political code must not be imported twice. |
| National President | experiment/national-president: playtest/national-president/ | Study national team and facilities as later role, not a forked engine. |
| Founding | club-founders-v01: NORTHMARCH_REAL_WORLD_FOOTBALL_OPERATING_MODEL.md; voorzitter-fundering: standalone-research/ | Preserve operating-model and role research. |
| Older architectural knowledge | chatgpt: design/northmarch-rebuild/ and design/research/; claude-game: design/ | Recover relevant decisions before reimplementing any domain. |
| Classic/Terrace manager variants | experiment/northmarch-classic; main: terrace-96-manager* | Historical UX evidence; do not use as new foundation. |

## Architectural boundary
Canonical FootballSim state -> explicit domain actions -> verified football/financial outcomes -> factual reports -> role-specific experience. The new adapter is transitional; legacy logs are not yet a robust event bus. Legacy stakeholder logic remains a baseline, NOT accepted as a governance design. Its AGM currently uses three threshold votes. Legacy engine may also gate some approvals; delegating does not prove every internal process autonomous.

## First game hypothesis
A club president can shape a football club by choosing people and mandates, allocating scarce resources and resolving real conflicts, while a calendar and actual matches make those choices consequential. The first intended loop is a club's squad succession / captain situation: real match evidence and a real market approach, independent coach and TD actions, financial opportunity cost, supporters and members with interests grounded in actual events, then a later football and governance review. No forced opening manifesto, no mandatory proposal queue, no fake replacement or guaranteed improvement. A no-intervention path must play naturally.

The foundation deliberately does not implement that story yet. Before building it: compare the existing engines' relevant actors, knowledge boundaries, financial authority and political eligibility; define three plausible trajectories (retain / transfer with credible cover / adverse outcome or wait), not three scripted buttons; prove that the same ongoing process yields new context. Then build the narrow playable vertical slice and test on mobile. Choose visual navigation from the club experience, not from an inventory of systems.

## Unresolved
Full 1,352-club dataset not used for this initial smoke; no browser or human playtest, no real election mechanics, no recruitment outcome causality comparison, no save migration from old games. Need normalized event IDs and full provenance, not log-text identity; log overlap can be ambiguous with repeated identical reports. Existing test fixture is tiny and economically uncalibrated. No new public deployment.
