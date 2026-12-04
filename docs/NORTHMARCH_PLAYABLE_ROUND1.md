# NORTHMARCH — Playable game, round 1

Date: 4 December 2026. Superseded as direction by the revised [Playable Game Brief](NORTHMARCH_PLAYABLE_GAME_BRIEF.md) (loop and architecture, not balance); kept as evidence. The leadership-balance observation below is parked and not part of the current brief. Baseline: main `f0a7bd3` (PR #63 merged). Game file: `playtest/chatgpt.html`.

## What was played and run
| Evidence | Scope | Result |
|---|---|---|
| Browser, 390×844, real UI | Full founding wizard (Dynasty → Hometown → Club), then 140 weeks of auto-play through Home, inbox, weekly recap and two AGMs (dividend + season plan steps). Decisions left to their defaults (passive chairman). | 0 page errors, no dead ends. Season 1 brought 1–2 new decisions most weeks (bids, department set-up, election, tax demand, community day, sponsor scandal, family). Club stayed in division 8 with no facilities and 3 staff after three seasons. |
| Browser, manual | Club → Organisation, Club → Grounds, Build dialog (unaffordable and affordable cases) | Player can establish departments and start construction themselves; see finding 1. |
| Node CLI, real checkout (first time; earlier runs used a connector runtime) | `leadership-benchmark.cjs` 5 seeds × 4 profiles × 138 weeks, plus `--replay` at seed 321 | 20 careers, 0 logged errors, 0 failures, 0 game overs; exact replay (same start, end and trace) for all four profiles. |
| Probe | `pickXI` instrumented over 10 seasons, seed 321, poor and passive | 8,601 line-ups for our club, every one with 11 players. |
| Regression | All `tests/*.cjs` plus market and facility contracts | All green except the known pre-existing `ux12` check "underperforming head surfaces restructure option". |

Not done this round: no human playtest, no live-site verification, no long (10–20 season) multi-seed runs, journey phases 4–6 (established club, crisis, succession) only via headless data.

## Findings, by journey phase
1. **Phase 2–3, own initiative (quality bar 1–2). Fixed.** The chairman could press *Build* on the Grounds page and see only cost and "Upkeep rises afterwards". Affordability was checked only after confirming, as a toast. A department proposal for the same building showed reserve, upkeep and need. Initiative was therefore worse informed than waiting. The Build dialog now uses the existing `facilityInvestmentCheck`, `cwCover` and `cwUpgradeCase`: terms, upkeep per week, Finance's reserve verdict (or "your own sums" without a Finance department), who makes it pay off (or "nobody yet"), measured need (or "the case rests on your own ambition"), and the twelve-week review. Unaffordable or planning-gated builds offer no Build button. `startProject` still revalidates at execution.
2. **Phase 1, honesty of Home (quality bar 2, constitution: no phantom departments). Fixed.** Home showed Recruitment, Academy and Medical as "Routine monitoring" with a face while the Club page said "Not established". It now says "Not established · the manager covers" (or "you cover" / "No head").
3. **Squad viability P0 from block 0b. Not reproduced; closed as a measurement artifact.** `squadFloor` registers unpaid amateurs before every match and costs supporter approval. The earlier squad-of-7 reading was a snapshot between contract expiry and the refill.
4. **Leadership balance (quality bar 8). Open P0.** On the current build the `poor` profile ends in division 7 in 5/5 seeds and has the highest mean cash (≈£20.9k vs passive ≈£15.3k, delegated ≈£17.2k, active ≈£17.7k); passive never promotes. Either the poor policy is not actually poor (it sells 8 players and runs premium pricing) or bold play is under-punished. Next round: inspect the policy's decisions against player-visible information before touching balance.
5. **Test reliability. Fixed / documented.** `ux13-institution` had three failures since PR #63 because it counted new messages by inbox length; the inbox now reaches its 70-message cap. Assertions now use message ids and the family's own deal. `work.cjs` was flaky on main because the new-game seed mixes `Date.now`; the clock is now fixed. With other clock values 5 of 12 seeds fail one of two seed-sensitive checks ("routine results do not flood the inbox": 13 vs ≤12; "squad gap with an internal alternative reaches the meeting"). These are recorded as open, not hidden.

## Quality bar status after round 1 (journey phases 1–3 only)
| Point | Status |
|---|---|
| 1 Own initiative | Departments and construction can be started by the player; strategic agenda/Intervene exist. Not yet checked: player-initiated recruitment, commercial and community ambitions. |
| 2 Information | Improved for construction. Other direct actions not yet audited. |
| 3–7 | Not assessed this round beyond observation. |
| 8 Leadership matters | Fails: poor profile outperforms (finding 4). |
| 9 Plays well | No errors or dead ends in 140 weeks; AGM is two light steps. |

**Not publishable yet** by the brief's criteria (finding 4, no human playtest, phases 4–6 unplayed in the browser).

## Next round
1. Diagnose finding 4 (poor profile) and fix the cause.
2. Browser-play phases 3–4 with an active policy: build, staff, sign, take a loan offer, face a board vote.
3. Audit the remaining direct actions (sign, establish, initiatives) against quality bar 2.
