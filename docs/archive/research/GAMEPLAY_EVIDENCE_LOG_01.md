# Gameplay evidence log 01 — what players actually do
13 December 2026 | Research, not implementation | Follow-up to [loops and progression](GAMEPLAY_LOOPS_AND_PROGRESSION.md) and [development methods](GAME_DEVELOPMENT_METHODS.md). Owner asked to analyse actual sessions, not merely list features.

## Evidence status and access
No executable access in this session. YouTube watch page for the official President FC walkthrough failed to open; Steam announcement supplies chapter markers and a specific example. No video frames or transcript were inspected. Do not treat chapter timestamps as observed click timings. The video uses an earlier UI and switches saves. No equivalent first-season recording observed for FCP2; no measured forced-click count, voluntary stopping behaviour, actual session cadence or human playtest. Opened the current public screen-guide text and community discussions with specific self-reported careers. They are useful evidence of documented interaction and reported experience, not direct observation, representative samples or proof of mechanics. Mobile president titles remain untested. Do not mark Stage 0 complete. Evidence grades: D = developer documentation; R = player report; H = design hypothesis.

## 1. Football Chairman Pro 2: actual reported career decisions
Sources: [January 2025 discussion](https://www.reddit.com/r/FootballChairman/comments/1hxa06u/tips_for_fc_pro_2/), [September 2024 manager discussion](https://www.reddit.com/r/FootballChairman/comments/1fqqa9y/), [June 2025 progression discussion](https://www.reddit.com/r/FootballChairman/comments/1lgviy2/), [official Pro 2 changes](https://football-chairman.net/blog/posts/whats-new-in-football-chairman-pro-2). Quotes avoided; summaries distinguish separate players and sessions, not one fabricated career.

| Record | R: reported player situation/action | R: reported result or next problem | H: design implication to test |
|---|---|---|---|
| F1 | A player describes selling highly valued established players while developing young replacements and extending contracts. | Another reports 150+ seasons across five clubs, struggling with relegation/insolvency; later reports European participation with continued reliance on large sales. | The central economic-sporting question can persist across decades; balance must prevent both inevitable collapse and a mechanical sell-high solution. Do not treat ratings or prices quoted as verified formulas. |
| F2 | In manager thread, player reports reaching roughly season 20, maintaining investment in training/youth/ground, managing wages under recommendation, and nearing promotion. | Had let a good manager's contract expire expecting improvement, but successor quality disappointed; later manager requests duplicate positions. | Appointment, succession and opportunity cost are actual repeatable activities; candidate scarcity matters. Repetitive low-value requests undermine staff trust. |
| F3 | Another contributor describes accepting then removing targets from shortlist to avoid upsetting manager. | Reports happiness not dropping. Unverified exploit, not recommendation. | A relationship should respond to actual action, broken commitment and evidence, not button sequence. Repeated identical action must not farm support. |
| F4 | Contributor describes completing transfer-embargo challenges via youth, loans, frugality, seasonal wage and contract reviews. | Reports reaching top division without outside investment. | Constraints create self-authored goals and a distinct strategic route. Test actual staffing and academy decisions, not a challenge menu or type bonus. |

Official documentation corroborates availability of shortlist and repeat bids, manager contract terms, player histories and squad assessment; it does not corroborate claimed formulas, outcomes or exploits. Reconstructed activity cycles: succession -> autonomous team performance -> review; develop/retain/sell -> funds -> reinvest; capacity investment -> attendance or training output -> affordability reassessment. These are hypotheses derived from R+D, not observed session traces.

## 2. President FC: dated walkthrough index (D)
[Developer's September 20 announcement](https://store.steampowered.com/news/posts/?enddate=1789906088&feed=steam_community_announcements); [walkthrough](https://www.youtube.com/watch?v=ZCFXebgCX58) labeled previous UI; channel metadata gives 44:50 runtime.
| Timestamp supplied by developer | Documented topic | Test question, not observation |
|---|---|---|
| 01:32 | Finance, sponsors, facilities | How much setup before football? |
| 10:40 | Live football and substitutions | What is voluntarily controlled vs delegated? |
| 13:51 | Sponsor offer EUR100k with stated trust cost | Is choice about actual contract terms or a binary popularity cost? |
| 24:55 | Youth players' first professional contracts | Are careers attached to prior minutes and individual evidence? |
| 35:03 | Switch to prepared save for international camps and affiliates | Do not count subsequent examples as first-season achievements. |
No click-by-click reconstruction from this evidence. Video time is not typical real play time.

## 3. President FC: documented interaction trace, November 9 manual (D)
Actual available actions and transitions according to screen guides; sequence below reconstructed from documented actions, not a played session.
| Step | Available interaction | Feedback or rule | President design judgement (H) |
|---|---|---|---|
| Home | Open next opponent, results, letters, or advance | Time-to-expiry, actual results, news, table, projected balance | Useful orientation, but desktop density not suitable by default for mobile. |
| Inbox | Read sender, evidence and reply; star or negotiate | Expiring matter; opening talks is not signature; status remains live | Keep persistent subject/deadline and counterparty. Remove routine response obligation. |
| Delegation | Set policy for manager or media letters | Staff apply approve/decline default; handled/lapsed report | This is routing automation, not autonomous context-aware judgement. Our staff should independently evaluate actual options under mandate. |
| Incoming transfer | Player-owner must personally handle every incoming deal per November guide | Negotiation / expiry | Direct contradiction with approved vision for routine delegated deals; do not copy. Version may change. |
| Unanswered sponsorship | Guide says best package signs automatically on expiry | Automatic selection | Our model requires authorised actor and actual terms; no automatic unexplained contract. |
| Weekly review / match | Inspect activity and experience football via documented screens | Reports and match state | Keep real match and staff feedback; no asserted timing. |
Sources: [Home](https://komochigame.com/games/president-fc/manual/screens/portal/), [Inbox](https://komochigame.com/games/president-fc/manual/screens/inbox/), [Delegation](https://komochigame.com/games/president-fc/manual/screens/delegation/), [Week review](https://komochigame.com/games/president-fc/manual/screens/weekly/), [Match](https://komochigame.com/games/president-fc/manual/screens/livematch/). Manual explicitly warns details may change; distinguish from December release.

## 4. December release feedback: player reports and developer response
[Steam discussion, December 4–10](https://steamcommunity.com/app/5129200/discussions/0/568178748713865412/), [community hub](https://steamcommunity.com/app/5129200/).
- R: players request grouped scouting and shortlist notifications; one describes holding space to skip them, risking unintended day advance. D: developer acknowledges large shortlists can overwhelm start of season and plans daily digest. H: messages grouped by actual matter, no requirement to mark every message read to advance; relevant detail stays inspectable.
- R: a player reports regular severe injuries. D: developer acknowledges excessive frequency and describes balancing work. H: credible uncertainty and calibrated aggregate rates are distinct from extra crises; check distributions rather than adding drama.
- R: B-team user reports minutes not counted for development. H: one player history and actual match exposure essential; report consistency tests. Allegation, not independently verified bug.
- R: a reviewer with 43.4 hours on record enjoys financial management but requests transfer and injury improvements. Another player reports nearly six hours for demo season in [review](https://steamcommunity.com/id/gereklerun/recommended/). These are individual self-reports, not average time, verified retention or an ideal pace.
- R: a player wants manager feedback on which players are expendable, not just recruitment requests. H: staff advice should explain existing squad, alternatives and previous action, not merely ask for expenditure.

## 5. What this changes about our hypotheses
Previous H-A organisation, H-B development projects and H-C political leadership are not rival game modes. FCP2 reports suggest the strongest candidate common activity is **spot an opportunity or limitation in the football club, decide what the club should pursue, organise real action and judge the result**. Football supplies recurring stakes and immediate feedback; the organisation makes decisions consequential over time; politics conditions what may be done. This is a proposed synthesis, not a validated loop.
Important distinction: player steering versus routine approval. A president can proactively review squad dependency on a key player, appoint/mandate the relevant staff, commission alternatives, set a financial constraint or negotiate material terms; cannot simply take control of all transfers. Need test whether there is enough meaningful agency when the approval volume is removed. Do not assume.
| Keep for experiment | Reject as default | Still unresolved |
|---|---|---|
| Autonomous match, actual squad history, real candidate and contract alternatives | Routine transfer queue, blanket approve/decline policies | Does steering staff feel as consequential as personally signing players? |
| Readable finance with delayed commitments and opportunity cost | Universal best investment or hidden boost | What financial granularity does player actually use? |
| Persistent matters, time and compact summaries | Repeated report clearing; artificial expiry/automatic contracts | Is an open initiative discoverable in quiet weeks? |
| Long-term records and self-authored goals | Mandated strategy selection, repetitive points farming | Does player care about a specific person or club trajectory? |

## 6. Next evidence step: one bounded comparative paper exercise (prepared, not played)
Do not commission production code. Use approved pre-season context: interim coach with own ambition, actual vacancy, limited cash, next friendly. Hold same start and real authority in each alternative. Print or present a compact club state with the squad, two actual available coaching alternatives, existing contracts and pay envelope; a clock and upcoming match. Show a real decision to retain, negotiate or appoint, or the choice to do nothing. Define before play the candidates' responses, competing offers, interim's selection behaviour and fixed match fixture/rules. Keep football outcomes exogenous or clearly rule-derived; never improvise favourable results. Give opportunity to initiate a different credible project, not an assigned quest.
Test A: user sees staff activity and can adjust remit; test B: same club but direct recurring approvals only as a research counterfactual, not a production option. Compare meaningful self-initiated decisions, understanding of consequences, perceived control, time spent clearing tasks, interest in next fixture. If A feels like passive observation, examine what actual strategic action is missing. If B feels engaging only because of granular transfers, identify the reward (finding value, attachment, visible effect) and test a role-consistent way to deliver it. No invented human result.
Next deliverable should be the playable paper exercise and real participant response, or accessible observed competitor footage. The proposed comparative protocol in study 02 remains binding as research guidance, not automatic build approval. No new engine/game route, no runtime tests, no change to approved vision. Access blocker: this session cannot launch desktop/mobile games or play the video; written evidence is partial, not a substitute.
