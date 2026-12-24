# Chairman client audit
Baseline [f97399f](https://github.com/Blauwev0gel/front-office-fc/commit/f97399fe73547fffe6e56cddaf14723cf5a24d89), [navigation record](../club/WEEK_UX_AUDIT.md). Supplied older captures show emoji navigation, duplicated Inbox shortcuts and meeting minutes under Week. The newer source already relocates these. Do not implement a second navigation fix based only on the old capture. The older automatic clock description in club/README.md also understates chairStep stops.

|Surface or source|Problem or risk|Change and acceptance test|
|---|---|---|
|Boot / Continue|“Building the world” cannot distinguish slow load from failure|Expose loading stage, recoverable failure and retry. Never clear a save to recover.|
|Week / home|Plan and Sunday compete. Opening Saturday makes Sunday look like a full week.|One filled action for the actual stop. Show abbreviated opening interval, date of next game, and a quiet schedule link.|
|agenda|Single conditional label hides simultaneous deadlines on match day|List both on tap, show count on date.|
|Inbox / weekDecision|Several destinations behind similar rows|Show who owns it, mandatory vs optional, expiry effect. Open same ID from home.|
|Budget / plannerSheet|Plan can be mistaken for available cash|Keep current, proposed and weekly delta together. Preserve a draft across finance lookup.|
|directory / Club|Names without workload leave urgency invisible|Display real next delivery or vacancy with named lead.|
|capitalControls|Reserve conflict behind a disclosure and conditional on projects|At point of commitment show protected cash and remaining deal room.|
|Football / techRoom|TD repeated as owner of multiple links|Lead with coverage gap, open mandate with one tap. Keep minutes local.|
|marketUI / playerCard|Empty list can look like no functionality|State search status, who is looking and next known report. Distinguish no order from no fit.|
|youthPath / juniorSheet|Potential without action can become trivia|Show development evidence and next review beside pathway.|
|partnerUI / supportersUI|Contract and member consequences separated|Cross-link affected group and outstanding sponsor obligations.|
|Match / reaction|Risk of losing position or missing second fixture|Return to exact phase and retain all queued results.|
|World / archive|Report history can compete with current standings|Direct tabs Table, Fixtures, Reports. Return to selected date and competition.|
|Governance / AGM|Re-election number lacks explanation alone|Show electorate, dated changes and actual vote rule. No fabricated attribution.|
|Sheet backtracking|Silent loss of search or draft|Back restores focus, filter, scroll, draft and prior entity.|

P0 = loading recovery, current action, calendar locks and return state. P1 = operational department rows and explicit financial effects. P2 = contextual art. Findings combine source review and supplied captures. Unverified risks are test cases.
