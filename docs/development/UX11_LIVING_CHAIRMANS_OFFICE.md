# UX 11 — The Living Chairman's Office

Goal: chairman attachment, meaningful correspondence and agency; retain retro UI and existing engines. Inspirations: FM football context, CK3 character agency, No. 10 political information and Football Chairman accessibility.

## 11A checkpoint
Commits dd65b08 and 0d5d46f. Existing postMatch feeds one evidence-led manager dispatch per domestic tracked match, with actual goals, academy debuts, club appearances, tracked consecutive starts, injuries, league context, squad needs and clickable player profiles. Bounded match history (8) and player tracking (92 weeks). Lazy initialization for existing saves. No RNG calls or new decisions. Initial routine debut noise reduced after sample inspection.
Headless three seeds 12531/20441/7919, 46 weeks each, JSON reload at week 21: 31 matches and 31 dispatches each, 15/16/17 distinct referenced players, no logged errors. Syntax checked. Browser/mobile, European fixtures, message retention and actual emotional engagement not verified. Weekly dispatch may add inbox volume; measure against existing reports and consolidate rather than simply adding more. No deployment yet.

## Remaining work
- 11A: improve continuity and contextual prose, check European match hook and inbox prioritization, consolidate redundant football reports, browser playtest.
- 11B: audit existing character interests, relationships and professional agendas; connect to correspondence.
- 11C: reuse existing situation/narrative case memory for evolving football and political stories.
- 11D: source-aware information and conflicting advice grounded in actual interests.
- 11E: contextual Pursue with existing initiative/authority mechanisms.
- 11F: inbox presentation and navigation within existing design.

Acceptance: players recognizable over time, meaningful follow-ups, decisions have visible consequences, conflicting perspectives grounded in state, no routine decision spam. Headless correctness is not proof of fun.

## 11A continuity checkpoint — 1342af5
Added persistent injury-return and academy five-appearance follow-ups, previous-result context, and suppression of redundant match-week monthly manager reports while retaining objective decisions. Headless seeds 12531/20441/7919, 92 weeks each: 62 dispatches for 62 matches per seed, 10 follow-up lines per seed, zero duplicate monthly football reports on match weeks, zero logged errors; two JSON reloads per seed. Browser and European fixtures remain unverified. Follow-ups remain narrow and factual; character motivations and political narratives are next. Not deployed.

## Revised roadmap (supersedes remaining work above)
11B Character & Social Architecture; 11C Press, Media & Public Opinion; 11D Agents, Players & Personal Networks; 11E Families & Rival Dynasties; 11F Autonomous Agency & Political Intrigue; 11G Persistent Narrative & Information; 11H Contextual Pursue; 11I Living Inbox; 11J Long-term balancing.

## 11B foundation — ac3dd1c
Reuse S.P, S.PL, lwAdj, lwFact, LW_ACTS and existing owner succession. Existing editor plus persistent regional journalist, local creator and four shared agent identities; players mapped to representatives, nearby competing clubs tracked as ownership houses with succession history. Existing agent action now names representative and connects buyer house. No extra autonomous action budget. Initial cast assignment is synthetic, not negotiated; media actors have no independent actions yet; houses are club-keyed, not full genealogies; family networks not yet integrated. Three 46-week headless runs with JSON reload at week 21: seven actors each, 22/24/24 represented players, 14/17/15 houses, zero dangling agent references or logged errors. Browser and specific agent event paths not independently verified. Not deployed.
