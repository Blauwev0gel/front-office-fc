# Scouting intelligence experiment
2026-12-09. Isolated research, not production. Follow FOOTBALL_GAME_DESIGN_PROTOCOL.md and RECRUITMENT_CALENDAR_RESULTS.md. Script scouting-intelligence.cjs commit ff590227788cc24defb5c6f7be074f31d0c4b551. Run node playtest/football-chairman/experiments/scouting-intelligence.cjs.
128 synthetic 12-club leagues, 22 rounds, 16896 matches, 32 fresh seeds per manager style and market. Both methods observe identical matches; first 11 rounds two candidate visits per round, 11 fixed candidates. Equal prioritizes least visited; targeted prioritizes publicly known coach style and opponent style plus missing observations. Comparable actions: build pressure>=.65 or recovery exposure>=.8. Minimum four actions; smoothed success (ok+2)/(n+4); highest score selected. Last 11 rounds independent temporal evaluation of selected player's relevant actions at original club, minimum four. No transfer, no true ability used in selection. 
|Style|Market|Method|Mean observations|Mean eligible|Recommendations/32|Verified|Mean held-out success|
|---|---|---|---:|---:|---:|---:|---:|
|results|mixed|equal|16.53|1.125|23|23|.57814|
|results|mixed|targeted|43.09|6.656|32|32|.64690|
|youth|mixed|equal|19.72|2.625|32|32|.51724|
|youth|mixed|targeted|39.97|5|32|32|.62156|
|results|sparse|equal|1.34|0|0|0|NA|
|results|sparse|targeted|1.47|0|0|0|NA|
|youth|sparse|equal|1.53|0|0|0|NA|
|youth|sparse|targeted|1.38|0|0|0|NA|
Sparse market all external coaches compact: neither method can conjure relevant evidence. Mixed market deliberately includes varied styles. Fixed candidate pool, no actual discovery, scouting visits counted per candidate not distinct match, no travel or costs. Selection only primary action, not whole player fit, no baseline comparison, no healthy squad control, no actual transfer or second recruitment cycle, no formal false positive/negative evaluation, no confidence intervals. Compact comparison conditional on differing recommendation coverage; no causal claim about signing outcomes. No human test. 
Chairman application: staff hiring and network investment can alter information coverage; staff decide schedules autonomously. Sparse market should trigger a wider search or explicit uncertainty, not a mandatory purchase. Next gate: integrate need detection with healthy controls, contextual observations, market availability and actual post-transfer review; complete repeated cycle. Do not deploy yet. No changes to existing game files or shared engine.