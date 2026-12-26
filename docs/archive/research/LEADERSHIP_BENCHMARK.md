# NORTHMARCH — Block 0b leadership benchmark evidence
Date: 4 December 2026. PR #63, contract PR #62. Tested benchmark commit b97fcf5fae07f29a118c725d0269df5ab6b4bf5c; game blob 5dc793f08f5c0b02aa0bc489aa7259e10c5a8e38 unchanged. See [audit](NORTHMARCH_FULL_GAME_INTEGRITY_AUDIT.md).
## Method
Actual game script loaded from GitHub and executed in isolated JS with mocked DOM/storage. Not a Node CLI, browser, live or human playtest. Fixed wizard clock/Math.random, one random call outside seeded simulation per run. Same serialized starting state across profiles per seed. Policies refined relative to 0a: explicit visible first-manager choice, bid/crisis/transfer request/DoF sign decisions, prudent staffing envelope versus riskier poor policy, role authority after appointment, active meeting choices and targeted work. Remaining legacy templates expire naturally. Profiles remain exploratory, not validated human proxies. All other engine behavior unchanged. Different policy actions consume different random streams; compare distributions, do not infer isolated causation. Recorded actual season-closing rank before rollover; book cash deltas, transfer settlement changes, proposal/authority/resolution events, work/commitment outcomes, weekly balances and reserves. Proposal closure does not prove successful implementation. Non-funding/non-capital net is a classification of booked cash movements, not audited operating profit.
## Executed scope
- Initial revision 360f147: syntax error in embedded regex; corrected with String.raw at b97fcf5 before all reported final runs. Four-week smoke, four profiles, 16 advances, passed (excluded below).
- Five seeds (321, 4242, 999, 12345, 2026), four profiles each, 138 advances each: 20 unique careers / 60 seasons / 2,760 advances.
- Exact replay at seed 321 for all four profiles: 4 replays / 12 seasons / 552 advances; same initial, final and full report traces. Not replay-certified for remaining four seeds.
- Ten-season sample, seed 321, four profiles, 460 advances each: 4 longer careers / 40 seasons / 1,840 advances. Same initial state. These extend the same policies/seed, not independent seeds.
- Total final runs 28 (24 distinct run configurations, 4 replays); 112 season-equivalents, 5,152 advances; no runtime errors/logged errors/game over; all advanced requested weeks. All recorded unexplained club cash deltas zero, and no per-book mismatches in three-season runs. Does not certify AI ledgers or accounting categories.
## Three-season run results
Cash and net GBP; div 1 highest. Net = non-funding/non-capital booked cash movement, excludes transfer categories and construction etc, not accounting profit. Final rank sequence = actual completed season ranks. Actions = logged policy actions, not incoming unique decisions. Transfers = club-involving transferPlayer calls with changed player club, including releases/free transfers (not all paid signings). Bids = regular aiBidsForMine calls, not offers. Projects = startProject calls, not every route.
| Seed | Policy | Final cash | Min cash | Div | Ranks | Net | Net transfer fees | Actions | Transfers | Regular bid calls | Legacy bid events | Projects | Final squad |
|---|---|---:|---:|---:|---|---:|---:|---:|---:|---:|---:|---:|---:|
|321|passive|5668|1618|8|8,15,10|-5382|0|2|14|0|19|0|15|
|321|delegated|35926|5782|8|14,14,12|17030|8546|58|23|19|17|0|17|
|321|active|22184|4984|8|14,11,12|2142|9442|79|26|19|16|0|17|
|321|poor|15033|2154|8|14,11,9|5601|10832|110|24|19|18|1|8|
|4242|passive|13179|1070|8|13,10,6|1629|1000|2|17|0|18|0|16|
|4242|delegated|32469|4360|8|16,12,11|7761|14258|56|42|19|16|0|18|
|4242|active|24513|1474|7|16,15,2|1396|14367|83|41|19|17|0|17|
|4242|poor|18404|6046|8|13,5,4|20454|0|109|21|16|13|1|16|
|999|passive|24398|3295|8|13,7,12|13348|0|2|15|0|17|0|21|
|999|delegated|13908|6896|8|15,9,4|-801|4259|53|27|19|16|0|21|
|999|active|6714|3466|8|14,6,7|-6609|3073|88|22|11|14|0|20|
|999|poor|15638|3580|8|12,5,5|-80|5318|99|26|16|9|0|11|
|12345|passive|28217|8650|8|9,11,10|17667|0|2|12|0|13|0|17|
|12345|delegated|54098|5243|7|3,11,7|45148|-800|49|24|19|10|0|21|
|12345|active|40253|9500|8|4,9,6|31057|-154|66|15|16|11|0|20|
|12345|poor|16017|-2401|8|10,6,10|9111|8506|109|22|16|9|1|12|
|2026|passive|27415|5011|8|6,6,7|16515|0|2|15|0|19|0|19|
|2026|delegated|34314|7265|8|16,14,7|13680|10684|57|31|19|16|0|19|
|2026|active|10716|6336|8|9,9,9|-2511|2627|76|24|16|15|0|17|
|2026|poor|16078|5492|8|14,13,5|6914|10814|115|31|16|12|1|11|

All 20: stadium level 1; academy level 0 and zero academy players; medical/shop/hospitality 0. Training level 1 for poor seeds 321,4242,12345,2026; otherwise 0. No funding movements. No relegation in these three-season runs. Promotions: delegated 12345, active 4242.
### Institutional outcomes
Created/authority/resolved are observed proposal events; expiry/chairman are resolver actors; work and commitments have observed terminal states, not necessarily independently verified benefit.
|Seed|Policy|Created|Authority|Resolved|Expiry|Chairman|Work done|Failed|Closed|Commit delivered|Missed|Targeted orders|
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
|321|passive|32|12|29|29|0|110|19|1|4|3|0|
|321|delegated|18|31|18|4|14|128|19|0|4|0|0|
|321|active|24|38|24|0|24|143|20|0|15|1|14|
|321|poor|56|1|56|0|56|129|22|0|8|5|0|
|4242|passive|31|8|29|29|0|60|20|0|5|0|0|
|4242|delegated|19|29|19|3|16|122|19|0|5|1|0|
|4242|active|24|29|24|0|24|109|23|1|7|4|14|
|4242|poor|64|1|62|0|62|122|20|0|8|3|0|
|999|passive|35|10|30|30|0|58|17|0|4|3|0|
|999|delegated|19|32|19|7|12|85|18|0|2|7|0|
|999|active|38|17|38|0|38|95|18|0|9|5|14|
|999|poor|54|2|52|0|52|88|23|0|7|4|0|
|12345|passive|31|4|29|29|0|62|19|0|1|1|0|
|12345|delegated|22|27|22|6|16|120|18|0|2|2|0|
|12345|active|24|29|23|0|23|132|22|0|4|5|12|
|12345|poor|55|1|55|0|55|93|27|0|7|7|0|
|2026|passive|33|11|30|30|0|71|18|0|2|4|0|
|2026|delegated|26|29|26|11|15|98|17|0|4|2|0|
|2026|active|24|36|24|0|24|110|18|0|10|6|13|
|2026|poor|63|1|62|0|62|111|19|0|9|6|0|

Average final cash (rounded): passive 19775, delegated 34143, active 20876, poor 16234. Mean logged policy actions 2,54.6,78.4,108.4. Active starts 67 contextual orders. This is not a validated ranking of strategy quality. Passive capital net remains near zero; poor invests more (not necessarily good or bad), and three poor squads finish below 13. Poor seed 12345 falls to negative cash then recovers. No claim of optimal policy or artificially enforced ranking.

## Ten-season sample (seed 321)
| Policy | Final cash | Min cash | Div | Division after each season | Rank per completed season | Final squad | Min squad | Academy level / players | Training | Regular bid calls | Legacy bids | Transfers | Actions | startProject calls |
|---|---:|---:|---:|---|---|---:|---:|---|---:|---:|---:|---:|---:|---:|
|passive|125028|1618|7|8,8,8,8,8,8,8,7,7,7|8,15,10,7,7,7,5,1,9,6|20|15|0 / 0|0|0|45|53|9|0|
|delegated|118483|5782|7|8,8,8,8,8,8,7,7,7,7|14,14,12,5,7,6,3,13,13,4|24|17|2 / 29|0|72|54|72|148|0|
|active|429848|4984|3|8,8,8,8,7,7,6,5,4,3|14,11,12,9,1,9,3,3,2,2|20|15|2 / 16|0|72|37|94|210|0|
|poor|37024|2154|7|8,8,8,8,8,7,8,7,7,7|14,11,9,10,5,3,16,3,11,11|17|7|0 / 0|2|75|42|132|326|2|
Non-funding/non-capital net: 114128 / 108536 / 450911 / 101010. Capital net: -600 / -1553 / -32563 / -75486. Funding and unexplained cash delta 0 for each. Active 43 targeted orders. Poor one relegation, two promotions. All ended stadium 1, medical/shop/hospitality 0. Single seed only, no claim of T5.

## Critical findings and next P0 tests
1. **Regular market trigger still gated:** all five passive careers zero regular bid calls but 86 legacy bid inbox events collectively. Other profiles receive regular calls after recruitment appointments. Keep narrative route separate; trace genuine eligible buyer/offer and actual settlement. No conclusion that no outside interest exists. Source already proves coupling.
2. **Academy founding pathway, not universal deadlock:** 20/20 three-season careers end at zero academy; long runs with delegated/active policy reach level 2 despite zero startProject calls. Source has councilGift path (around 4829–4830) directly pushing a zero-cost academy project into my.projects, guarded by community identity and ongoing affordability. This is a plausible alternate explanation, not yet traced to these particular outcomes. Inspect all project creation/delivery routes before patching; retain grants while separating ordinary founding from expansion. Count actual project records/facility changes, not startProject alone.
3. **Squad viability:** poor seed 321 ends at 8 players; 10-season sample minimum 7. Other poor seeds 999 and 2026 end 11, 12345 ends 12. This may be legitimate failure, but verify effective match selection, amateur fallback/contract retention, player-visible warning and recovery; do not silently force universal squad size or hide consequences. New P0 scenario test.
4. **Leadership and activity:** passive club can promote and accumulate cash without projects; active can reach division 3; poor is not universally last. This is desirable uncertainty, but no established balance. Active weaker than delegated on five-seed mean cash; financial result includes transactions, not proof of causal policy benefit.
5. **Financial accounting:** all tracked club cash movements reconcile across these samples, not proof every charge/transfer is appropriate. AI-side and opening-budget/reserved authority tests still open.
6. **Method limitation:** weekly legacy-new metric currently samples still-open messages before advance after policy actions, so misses same-week decisions already resolved. Do not use it as full gameplay density. Authority entries are records of autonomous proposals resolved through cwPropose, not necessarily successful executions. No browser verification of visible reports, no full eligibility funnel, no complete reserve/authority/legacy/save scenarios, no 20-year/mature/succession test. Full raw traces can be regenerated with Node command below; this report stores observed summaries, not raw serialized world saves.

## Reproduction commands (not executed in local Node checkout)
```sh
node tests/tools/leadership-benchmark.cjs --seed=321,4242,999,12345,2026 --weeks=138 --profile=all --out=leadership-3yr.json
node tests/tools/leadership-benchmark.cjs --seed=321 --weeks=138 --profile=all --replay --out=leadership-replay.json
node tests/tools/leadership-benchmark.cjs --seed=321 --weeks=460 --profile=all --out=leadership-10yr.json
```
Use benchmark commit b97fcf5 for exact results. Do not merge as a gameplay release. Finish focused 0b gaps and use this measured baseline for PR #62 P0 fixes.

## Follow-up academy diagnostic
Two additional ten-season diagnostic runs at seed 321 (delegated and active; excluded from main totals): both repeated without logged errors, both recorded two councilGift inbox events, one observed natural expiry each (retention/window caveat), zero startProject calls. Academy levels changed at advances 228 and 332 (delegated), 226 and 333 (active); recruitKid calls 37 and 30. This strongly supports the council-grant route; exact project ID/creation/resolution trace still needed for causal certification. Do not remove or duplicate this path. Diagnostic adds 920 advances / 20 season-equivalents; aggregate including this diagnostic 6,072 advances, 132 season-equivalents; main sample remains 28 runs.
