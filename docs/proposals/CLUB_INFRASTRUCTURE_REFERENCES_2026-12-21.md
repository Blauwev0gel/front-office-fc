# Building a club through investment decisions
21 December 2026 · Research and design proposal for play/northwich-politics. No gameplay changes.

## Reference evidence

| Game and source | Documented decision | Application to Northwich |
|---|---|---|
| [WE ARE FOOTBALL 2024 guide](https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/1951410/manuals/10cce42978dbac39ce022383768871c0266553c6/WAF2024_-_The_Ultimate_Guide_including_Update_3.pdf?t=1778675252#page=112), Apartment blocks and catering | Two developments trade earlier completion against eventual profit per unit of land. The estate is visible in 3D. | Apply the timing and land trade-off to football uses. A function room can earn earlier while space for training can become scarce. Show what would no longer fit. |
| [Hattrick community wiki, Arena](https://wiki.hattrick.org/wiki/Arena) | Different spectator categories have different prices, upkeep and demand. Bad weather changes demand for cover. | Track unmet demand by stand where supported. Distinguish demand for cover from a capacity shortage. Collect evidence before showing category forecasts. |
| [Football Chairman, wage guidance](https://football-chairman.net/blog/posts/how-is-the-recommended-max-wage-figure-calculated) and [facilities](https://football-chairman.net/blog/posts/making-improvements-to-your-youth-academy-and-training-facilities) | Facilities can reduce affordable payroll. Gradual deterioration requires reinvestment. | Display recurring cost separately from construction cash. Show the sustainable weekly wage change alongside current TD headroom. Never deduct the same payment twice. |
| [Football Manager 2024 manual, Club Details](https://community.sports-interactive.com/sigames-manual/football-manager-2024/club-details-and-board-performance-r4963/) | Training sites can be rented. Local affiliates can share facilities. | Give youth and the grounds team a lease option with weekly hours, access limits, fees and an expiry. A partnership should have a real counterparty. |

## First decision to implement
Use the existing stand detail in Ground. Trigger a recommendation only with evidence of lost usable seats or persistent pressure on capacity. Let the chairman inspect it voluntarily at any time. Do not create another construction hub.

1. Open on one stand. Show nominal and usable seats, condition, recent comparable home crowds, and which weeks are affected by a closure. Never infer rejected fans from a sellout alone.
2. Compare repairing that stand, adding seats and waiting. Show eligibility, start and finish dates, unavailable seats, land remaining, cash low point and recurring costs. Highlight the next affected home game and a competing project if one exists.
3. Finance owns funding. The technical director sees the same reserve and remaining recruitment capacity. Quote unavailable options with the actual reason. A weekly payroll recommendation is distinct from permission to spend.
4. Carry the work through the calendar. Update the existing ground view on start, delay and opening. Report only material exceptions to the inbox.
5. After reopening, compare the next three home league gates with the prior three. Report crowd, revenue, staffing, operating costs and remaining debt. Show opponents and prices. Label small samples and avoid attributing every difference to the project.
6. Keep completed work visible across seasons. Club records retain the opening date, actual spend and change in usable seats.

## Integration boundaries
[Engine](../../engine/engine.js) already exposes landUsed, landCommitted, usableCapacity, stadiumCondition, stadiumUpkeep, estateSummary and clubBudget. [Club layer](../../engine/club.cjs) holds local projects and matchday services. [Client](../../club/app.js) exposes stands, facilities and department rooms. Verify each funding path separately. In particular, local projects and engine stand works have different records. Check shared land accounting before proposing a real trade-off involving a local asset. Apply one charge per obligation.

## Acceptance cases
- A damaged stand can regain capacity through repair. Show recovered seats separately from newly built seats.
- A one-off cup crowd cannot justify a permanent league demand forecast.
- If a lease expires during construction, identify uncovered training hours.
- A project finishing before a key fixture differs from one finishing after it.
- A reserve can constrain an offer without deducting cash before payment.
- The existing department remains reachable at 390 px and opening a quote never advances time.

Source review and static code inspection only. No new simulation or browser test.
