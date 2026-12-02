# UX15 World & Consequences — preliminary validation
Implementation commit ef40e2ca35fef79bbbea22c3bccc9dcd29a387f7.
Existing domestic AI economy retained. New clubs derive strategy from owner ambition; annual reviews switch to prudent under financial pressure and can restore owner preference after recovery. Prudent paid transfers require extra reserve. Facility completion news identifies actual facility.
## Matched-seed runs
All runs use industrialist, academy founding priority, town 0, same initial staff selection, suggested AGM budgets and no dividends. Passive uses promotion mandate and no active initiatives. Academy uses youth mandate, alignment, youth preparation and approval of eligible owner-requested plans. Community uses promotion mandate, alignment, schools and commercial preparation and eligible owner-requested approvals. Different actions consume RNG, so these are matched initial seeds, not isolated causal experiments.
Seed 12531, 230 weeks each:
| policy | cash | division | initiatives | distinct completed plan keys | negative AI cash clubs |
|---|---:|---:|---:|---:|---:|
| passive |394738|6|0|27|14|
| academy |191462|7|35|23|12|
| community |242580|7|30|26|12|
Seed 87201, 460 weeks each:
| policy | cash | division | initiatives | academy level | academy allocation | schools | fans | squad average age | retained graduate records |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| passive |399228|6|0|2|20|36.4|99.58|22.52|32|
| academy |1219585|5|39|3|35|46.4|63.41|21.67|29|
| community |713869|5|50|2|20|86.66|71.33|24.74|24|
All six survived, 2070 simulated weeks, no recorded narrative errors, finite domestic AI cash, JSON roundtrip plus migration in ten-season runs.
## Interpretation and outstanding work
Active policies do not dominate consistently; results suggest differentiated resources and local ties but do not establish causal superiority or adequate difficulty. Graduate record counts are retained records, not validated lifetime totals. AI strategies ended heavily concentrated in prudent (102 of 127 across the five-season runs); investigate chronic financial pressure and recovery thresholds before calibration. Negative cash is not itself insolvency. Existing saves preserve existing AI strategies until annual review. No visual browser test, no live publication, no seven-policy or twenty-season comparison, no active succession stress test. Need reproducible committed test runner, more seeds, competitive/poor/political/dynasty policies, transfer and voting regression fixtures, UI and save compatibility before release.
