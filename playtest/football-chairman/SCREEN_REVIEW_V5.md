# V5 screen and flow review
Reference: OBSERVED_GAMEPLAY.md, FC_PRO_2_REFERENCE.md and Philip's screenshots. Shared engine unchanged. Review based on source and headless action tests, not physical mobile browser screenshots.

| Screen | V5 change | Remaining gap |
|---|---|---|
| Found club | Existing squad/league slot disclosed; identity setup retained | True new club, full kit editor |
| First manager / candidate market | Portraits, comparison of age/ability/approach/wages, interview | More candidates and M/C/T |
| Club hub | Compact original football background, ordinal league position, distinct records/titles/history, actual stadium seats, fans and board separately labelled, form includes cups | Original has separate fan opinions of manager/chairman; engine lacks these |
| Match preview | Context for competition/home-away, manager-selected XI | Bench estimated from available players; engine precomputes step |
| Match commentary | Time progress, event icons, actual half-time score when goals retained, full-time possession | No live possession trajectory |
| Player report | Minutes, goals, substitutions, shots/xG, injury events | No genuine individual match ratings; some cup data missing |
| All results / standings | Separate labelled views, own team highlighted | True competition-specific promotion/playoff zone colors; multiple-round table snapshot |
| Match news | Actual score, attendance, home gate, injury status, next league opponent comparison, bank movement | News remains league-focused; exact cup preview schedule not available |
| Fixtures | Color-coded W/D/L, cup markers, attendance | Historical rank snapshots; chart |
| Squad | Compact clickable player list, rating/age/depth/injury context, recruitment priority | Player form/happiness modifiers not modeled |
| Player profile / squad stats | Real ability, role, age, contract, salary, value, fitness, skill bars and recorded performance | Player career history beyond current stats |
| Manager info / interact / staff | Existing profile and interaction tabs; distinct contextual navigation | M/C/T and staff hiring |
| Manager interview / contract / dismissal | Existing negotiated terms, bank and compensation information; preserved back navigation | Approximate negotiation model, not reference parity |
| Transfer budget / focus / style | Existing working controls; preserve manager screen on back | Hard engine affordability and fixed formation |
| Shortlist / purchase / sale / renewal | Existing player and manager cards; contextual links; return to same decision; signing returns to progression | Full player wage/term negotiation and event cadence |
| Other news / budget / ticket / sponsor / construction | Concrete relevant financial and sporting context, not generic 'choose a response' | More varied narrative and precise economics |
| Money | Dedicated bank summary, weekly wages and limits, reserve, net transfers and actual bank movement; financial history | Expenses include capital spend; no separate full operating ledger |
| Invest | Preview club/personal cash before confirmation | No external funding beyond engine |
| Stadium / stands | State-dependent stand drawing, per-stand rows, demand, capacity, debt, costs, closure, build time | Corners, pitch quality, super stadium |
| Training / youth | State-dependent original diagrams, level, costs before/after, league median, engine effect, footer upgrade | Engine 0–5 levels, no downgrade / 1–99; academy squad uses first team view |
| Facilities | Existing project and land menu | More granular asset effects |
| Fans / chairman | Dedicated supporter and owner views, ticket links, export/reset | Separate manager/chairman fan sentiment |
| History / league titles / records | Distinct views, actual season history and current-year match records | Long-term cup honors, achievements, player legends |
| Season end | Existing outcome summary | More detailed annual report and complete offseason rhythm |

Navigation: saved view, back stack, current decision and match recap; player details return to squad. Match screens do not advance engine again. Actual replay is still presentation of an already calculated step. Not all actions/paths were browser-click tested. Regression suite covers 6 match cycles, one complete synthetic season, screen rendering, player drilldown/back and existing B transactions. No actual browser viewport or device testing yet. No claim of full parity or complete dynasty functionality.
