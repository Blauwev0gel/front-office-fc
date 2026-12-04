# NORTHMARCH — Block 1: independent regular market bids
Date: 4 December 2026 | PR #63, contract PR #62
Production commit 98c3db8ad38688a1962c599963962ddf677ed9df; game blob 4ffed6f15ea17b8a86724934547e18d1c214d944.
Benchmark instrumentation commit 66db433d1ab077a4f956d17a3c7eb8816a5ad82d; focused suite commit bbe75e4f3c05c61664901c7fbe55df96365e2eb2.

## Root cause and narrow implementation
Old advance -> aiTransfers -> dofWork -> staff('dof') early return -> aiBidsForMine. Old market sampled one buyer before checking target/affordability. New advance -> aiTransfers -> aiBidsForMine -> dofWork, exactly one regular market tick inside a window irrespective of staff. Removed pass-through wrapper. No new engine or design.
- Candidate pairs drawn from actual domestic clubs with higher reputation or division, positional depth or ability upgrade, target ability range, willingness and affordability through existing affordableAIBuyer. Avoid loaned/academy players and already pending bid/wonderkid offers; at most one open regular bid. Chance .30 per eligible week; no forced offer; skip final week of a window so owner has a playable decision week.
- Use existing EV.bid and queueEvent/resolveMsg, with ctx.market='regular'. No DoF -> manager/owner route, no fictitious head. Consult -> explicit decision. Free authority -> only safe noncritical surplus may be decided autonomously; protected players (starter, keep flag, club legend >=100 apps, insufficient positional cover or squad <=18) require explicit owner decision. Protected recommendation defaults to keep. No response = reject; rejection may affect ambitious player's morale.
- Accept rechecks ownership, window/deadline, buyer affordability, positive finite amount and loan status. Delegated sale rechecks authority/protection. Use existing transferPlayer and its AI ledger, history, tradition, actual transfer inbox hooks. One existing resolver, no extra booking. Starter sale influences supporters/manager/friction. If cover inadequate send manager selection-review report; existing squad planning remains responsible for recruitment. This is not a new guaranteed replacement commitment.
- Separate narrative/legacy bids and wonderkid paths preserved; they have separate existing consent/default rules, not certified by this patch. No negotiation counteroffer feature or broad AI-transfer redesign.

## Focused contract tests
tests/tools/market-bids-contract.cjs, baseline corrected fixture commit 0d47fa3: 3 passed/9 failed (no regular market tick without DoF; no regular offer). Initial test revision had a fixture error assigning const chance; corrected via seeded RNG override before reporting baseline.
Post-patch initial 12/12; expanded 17/17 on the exact production blob. Covers once-per-window tick with/without DoF, eligible buyer/no DoF, explicit accept/reject, balanced cash and membership, actual transfer inbox, exactly once, expiry, stale buyer/player, no eligible buyer, duplicate prevention, closed window, consult, free delegated surplus, no-DoF surplus, protected player and late/closed-window acceptance. Fixtures deliberately constrain player/buyer state and RNG, not normal-play evidence.

## Natural activation and three-season regression
Same five seeds and four preliminary policies from block 0b; 138 advances each. 20 unique runs + 4 exact replays at seed 321 = 3,312 advances / 72 season-equivalents. All runs completed, no runtime/logged errors or game over, equal initial state per seed across profiles, identical state and trace on each replay at 321, zero unexplained club cash delta. Instrumentation observes queue creation and resolution separately from legacy bids and counts positive cash delta on accept as settled. No inconsistent measured buyer/seller debits; no sale by delegation without a DoF. One earlier four-profile 138-week smoke before telemetry also completed (552 advances, excluded from main sample).
| Seed | Profile | Regular offers | Without DoF | Settled sales | Expired | Final cash GBP | End div |
|---|---|---:|---:|---:|---:|---:|---:|
|321|passive|3|3|0|3|10783|8|
|321|delegated|1|0|0|0|30707|8|
|321|active|2|0|0|0|80382|8|
|321|poor|2|0|2|0|30623|8|
|4242|passive|2|2|0|2|20889|8|
|4242|delegated|5|2|0|0|36285|8|
|4242|active|2|0|0|0|10820|8|
|4242|poor|1|0|1|0|14411|8|
|999|passive|1|1|0|1|16071|8|
|999|delegated|6|2|0|0|4359|8|
|999|active|2|1|0|0|11800|7|
|999|poor|1|0|1|0|34379|7|
|12345|passive|3|3|0|3|1626|8|
|12345|delegated|1|0|0|0|33895|8|
|12345|active|0|0|0|0|80509|7|
|12345|poor|3|0|3|0|31232|8|
|2026|passive|2|2|0|2|23932|8|
|2026|delegated|3|0|0|0|17464|7|
|2026|active|2|0|0|0|26928|7|
|2026|poor|0|0|0|0|50348|8|
Totals: 42 regular offers, 16 without DoF, 11 naturally expired passive offers (none sold), 7 settled sales, all 42 resolved. No autonomous delegated sale observed naturally; covered by focused scenario only. Two runs with zero offers, acceptable without proof of eligible opportunities; no minimum quota. All seven accepted sales under exploratory poor policy; the other policies rejected according to conservative advice. Review protected-player recommendation and viable opportunities with actual human play; don't infer good leadership from refusal count. RNG stream changed when market now runs independently, so comparisons with 0b are not controlled causal estimates of sporting/financial effect.
## Reproduction and open gates
Run from checkout: node tests/tools/market-bids-contract.cjs; node tests/tools/leadership-benchmark.cjs --seed=321,4242,999,12345,2026 --weeks=138 --profile=all --out=market-after.json; repeat seed 321 with --replay.
Actual execution here used fetched repository source in isolated JS mocked DOM, not local Node CLI/browser/live/human. No exhaustive historical suite rerun; no saved-game migration fixture or full natural delegated sale coverage; AI general transfer economics and legacy bid authorization remain separate open items. Verify UI reader/notifications on mobile, actual downstream replacement result and mature/long-run balance. P0 normal trigger and settlement scenarios pass T1/T2 and partial T3, not full T4/T5. Keep draft, not deployed. Next block: academy founding and level-0 facility activation, subject to relevant gates; retain council gift route. Squad viability remains P0.
