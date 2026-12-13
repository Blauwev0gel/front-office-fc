# UX11 — Existing engine architecture and integration gate

Source: playtest/chatgpt.html on claude/loving-goodall-uv00vn, checkpoint 5ef31d7. Static audit, not a browser or balance certification. Preserve current retro UI, save schema and chairman role.

## Existing ownership map
| Domain | Existing source of truth | Integration decision |
|---|---|---|
| Football | S.C, S.PL, postMatch, weeklyPlayers, transfers, league tables | Consume actual outcomes; no narrative-generated results |
| People | S.P, newPerson, traits, ambitions, mem, phist, opinion | Reuse identity and history; no second character store |
| Professional interests | characterProfile, characterTick, characterTrust, governanceRelationsTick | Use actual satisfaction, trust and mandate conflicts |
| Social graph | lwE, lwAdj, lwRel, lwAffinity, lwRelationsOf | Reuse edges for staff, players and external actors |
| Agency | LW_ACTS, lwProcesses, lwTick (2 actions/week), worldWeekly, familyWeekly, politicsWeekly | Extend existing action candidates, never add parallel weekly agency |
| Family | dynastyMembers, familyCareerSeason, familyFactionSeason, familyStakeSeason, succession | Reuse existing careers, kinship, shares and succession |
| External owners | S.C.own, S.P owner role, death/succession, lwCompetitors, raid, taunt | Extend persistent lineage only where existing identity is insufficient |
| Press | editor, pressScore, wire, makeNewspaper, narrLeakTick, LW_ACTS.campaign | Preserve local editor and actual press consequences; add perspectives only on grounded facts |
| Agents | LW_ACTS.agent, lw.interest, lwProcesses, transfers | Keep existing bid process; representation metadata only |
| Situations | situationSignals, situationTick, situationState | Existing observed/reported/decision/review/resolved lifecycle |
| Narrative | narrCaseKey, narrCase, narrHistory, narrRecallLine, narrTick | Canonical case history; link social facts, do not create another case engine |
| Information | lwFact visibility private/rumour/club/public, lwSource, narrNote, wire | Canonical visibility and source attribution; no omniscient inbox |
| Decisions | EV, queueEvent, resolveMsg, inboxExpire, commitments | All choices use existing validation and consequences |
| Pursue | agendaTick, initiatives, ordersTick, commitments | Contextual entry points into existing actions |
| Delivery | pushInbox, narrFlushBulletin, desk reports, Gazette, msgRow/showMsg | One fact may have multiple views, not duplicate messages |

## Actual weekly order
advance: match/postMatch -> weeklyFinance -> develop -> weeklyPlayers -> transfers -> staffWeekly -> worldWeekly -> agendaTick -> projects/opportunities -> familyWeekly -> politicsWeekly -> deepWeekly -> orgWeekly -> loopWeekly -> eventsTick wrappers (desk, Living World, narrative, situations and legacy events) -> inboxExpire -> stakeholderDrift -> financeHealth -> newspaper -> time increment/seasonEnd. Preserve transactional advance and save wrappers. Exact wrapper order should be regression-tested before changing it.

## Target data flow
Domain state -> existing autonomous action or observed signal -> lwFact with stable actors, source, visibility and optional canonical case key -> narrCase/narrHistory -> existing situation/decision if warranted -> existing inbox or Gazette. Decision effects return to domain state. No independent story generator. Private facts cannot appear in inbox until disclosed. Distinguish fact, opinion and rumour. Link follow-ups to case and prior evidence, not just titles.

## Audit findings and priorities
P0: current UX11B socialWorld adds a registry of actor IDs and player representation, but media identities are inert; club-keyed houses are not genealogies; agent wrapper emits an extra note after existing public fact. It also creates people using the shared RNG, so balance/determinism versus prior build is not established. Keep existing save compatibility; do not expand this registry until tests and integration contract are in place.
P0: lwFact currently logs bounded facts but does not generally connect them to narrCase; narrCaseKey filters lwBeat actors to S.P only, excluding players. This is a concrete integration gap.
P1: footballOffice watch is a narrow observation cache; use canonical case history for durable narrative rather than expanding a parallel story store.
P1: press campaign and leaks already exist; audit their triggers and actual effects before adding creator actions. Agent interest and transfer execution already exist; avoid duplicate negotiations. Family careers and factions already exist; connect them to social graph and external facts rather than rebuilding genealogy.
P2: rival lineage, media source credibility, family networks and contextual Pursue only after P0/P1.
P3: UI changes only after evidence of better gameplay.

## Implementation gates
1. Baseline headless metrics, deterministic replay, old-save reload, targeted fixtures for visibility, player actors, agent interest, family and succession.
2. Integrate fact-to-case linkage using existing lwFact and narrCase; preserve private visibility and decision budgets; test duplicate prevention.
3. Extend existing action library one domain at a time (press first), using real evidence and measurable consequences.
4. Browser/mobile playtest and qualitative season review; no release until verified.

No new actor types, pages, independent tick or narrative engine approved by this document. Current UX11 changes remain on development branch, not deployed.

## P0 checkpoint — 5e22fca
Baseline at bf8ec3e versus patched, seeds 12531/20441/7919, 46 weeks each, JSON reload week 21. Messages unchanged 106/101/122; cash unchanged 112003/111904/112548; autonomous acts unchanged 85/76/89; facts unchanged 27/32/29; canonical cases increased 30/28/30 to 40/39/39. Seed 12531 replay matched both before and after. No logged errors. Targeted fixtures passed for private fact exclusion, public fact linkage, player actor retention, duplicate fact prevention and save/load persistence. Only known facts at creation are linked; delayed disclosure, multi-player case identity, historical backfill and long-term case retention remain unverified. No new actors, UI, decisions or RNG calls. Not deployed.

## P1 football integration — 87ab59c
Material reported highlights (rank >=6) now write evidence to canonical pl:<id> cases, link match report IDs, and preserve existing case participants by union. Observation cache remains for streaks and injury/debut triggers; it is not yet fully consolidated. Three 46-week runs with reload at week 21: 15/25/21 report-case links, 10/11/10 distinct player cases, zero missing links at delivery, zero logged errors. Messages, cash, autonomous acts and facts unchanged from P0 baseline. Historical backfill, bounded six-entry case history, delayed disclosure, browser presentation and long-term retention remain open. No deployment.

## Retention checkpoint — a1ea5f4
Canonical case history increased from 6 to 48 entries, preferentially retaining decisions and recent evidence. Active football watches migrated on next match into case flags; operational results/start streak cache retained. Active watch and pending case decisions protected from case eviction. Three 460-week headless runs (30 seasons total), JSON reload every season: 55/61/63 football follow-ups, zero logged errors. Synthetic 101-entry history and 200-case pressure fixtures passed in each run. No browser runtime exposed by connected tools; mobile UI, old-save migration fixture, delayed disclosure and multi-player identity remain unverified. Larger history may alter decision cooldown behavior; comparative long-term balance not established. No release.

## Multi-block checkpoint — 16e6c6a / 68777b4
Stable sorted multi-player case key, reconciliation of already-known non-private facts lacking case keys, Gazette campaign fact linked to existing press decision case. Added mediaReaction to LW_ACTS (shared two-action budget): regional journalist and creator react to recent known public facts, creator concern affects fans and relationship; per-actor and global cooldown. No separate engine. Comparative 460-week runs, seeds 12531/20441/7919: baseline 87ab59c cash 1200330/741930/350577, divisions 4/4/5, messages 1277/1233/1277, decisions 370/375/380; retention a1ea5f4 cash 1200330/663502/350577, divisions 4/5/5, messages 1277/1222/1277, decisions 370/369/380; latest cash 267223/472380/391741, divisions 6/5/5, messages 1269/1235/1266, decisions 375/366/358, media actions 40/42/47, zero logged errors. Balance not certified: changed action competition/RNG sequence and retention effects need broader comparison. Media prose is still template-based, no credibility model or direct inbox decisions. Delayed disclosure reconciliation only handles facts marked known and non-private by existing mechanisms; targeted fixtures and old-save/browser verification still pending. No deployment.

## Network continuity checkpoint — 52939d3
Existing bid case includes player and representative; interest-generated bid text names representative. Existing careerNews writes family career evidence to canonical family case. Existing socialHouse succession writes canonical house case. Media reaction recalls prior same-source coverage. Three 460-week runs: 22/28/21 representative-attributed bids, media 40/42/47, zero logged errors, cash/divisions identical to previous media checkpoint. Fixtures passed for reversed multi-player identity, agent actor, family career case, private fact exclusion, synthetic save lacking socialWorld. This is not a genuine historical save fixture; succession and repeated media coverage not independently exercised. No new agency or UI. Full family networks, credibility, political consequences and browser tests remain open. No deployment.

## Living Inbox checkpoint — b213dba / 6c44b13
Existing message modal now displays linked canonical case participants, known evidence, source labels, prior choices and currently eligible initiatives through existing initiativeSelect action. Fact-generated narrative notes receive case keys. Existing row gains story marker. Current dossier explicitly labelled when reopening older messages. Three 92-week headless runs with captured modal HTML: messages 244/231/236, linked stories 112/111/105, eligible initiative messages 48/28/30, football-linked 25/22/22, zero logged errors. Tests verified panel presence, not actual browser layout or clicking/finishing initiatives. Final current-dossier label change syntax checked only. Shared actor matching can produce loosely related initiatives; no new agent-specific action or independent political perspective generator. No deployment.
