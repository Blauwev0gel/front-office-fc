# TERRACE ’96 — Clubhouse design research and implementation record
Date: 2026-12-09. Baseline: terrace-96-saturday/index.html. New independent game: terrace-96-clubhouse/index.html (commit 4479eb2f161aa722665c7edb0aa5fd96ef063295). No edits to older games.

## Evidence and limits
This is a desk-based comparative teardown using primary product pages, developer changelogs, screenshots and community posts. It is not a hands-on playtest of the competitors. Popularity, AI authorship and actual design merit are separate evidence dimensions.

| Reference | Evidence | Transferable design principle | Limits |
|---|---|---|---|
| [Whistle1](https://whistle1.com/) | Official overview, reported 3,000+ Steam and 5,000+ Google Play downloads; 31/37 positive Steam reviews on site | Physical office as the recurring home; a club rather than a dashboard; quick seasons | Developer-reported metrics; not independently audited |
| [Whistle1 2.2.6](https://anpfiff1.itch.io/anpfiff1/devlog/1812647/whistle1-226-german-amateur-leagues-animation-mode-and-stadium-newspaper) | Guided preseason auto plan; newspaper before home games; lineup comparison, match speed and substitution screen | Optional guided setup, consistent spatial navigation, tangible world changes, readable decisions | Not a pixel-for-pixel template |
| [Whistle1 2.2.2](https://www.gamespress.com/en-US/RETRO-FOOTBALL-MANAGER-WHISTLE1-ADDS-BLOCK-BY-BLOCK-STADIUM-BUILDING-H) | 98 stadium blocks; temporary closure; weekly event with costs and diminishing returns; halftime talks calibrated over simulations | Investments incur opportunity costs; staff delegation; contextual actions | Publisher press release, not independent balance verification |
| [Whistle1 2.1.5](https://anpfiff1.itch.io/anpfiff1/devlog/1635351/whistle1-215) | Training continuity and clearer accounts | No hidden disconnected economy; improvements should persist across competitions |
| [BOSS93](https://boss93.com/site) | Retro computer identity, compact squad list and match commentary controls | Develop an authentic game interface; predictable navigation and quick pace | AI authorship and commercial popularity unverified |
| [Retro Manager](https://www.retromanager.net/how-to-play) | Guided classic manager, match momentum, tactics, staff, scouting | Clear path from team to match, information available by task | AI authorship and popularity unverified |
| [Gaffer's Desk](https://www.indiedb.com/games/gaffers-desk/news/introducing-gaffers-desk-a-free-retro-football-manager-in-your-browser) | Found a club, auctions, stadium expansion, newspaper and season yearbook | Club ownership and memories make progression tangible | Online/multiplayer, not the same cadence as single-player |
| [ManageFC](https://managefc.com/) | Daily club decisions, deep pyramid, stadium occupancy and ticket economics; developer blog includes save reset apology 8 Dec | Long-term ambition, transparent income and expenditure, save migration discipline | Self-reported metrics, AI authorship not established |
| [L-FUT 2026](https://tomazchaves.itch.io/lfut-2026-football-manager) | Explicit AI disclosure including code; retro national team management, opening season playable | Constrain scope around a coherent football fantasy | Popularity unverified, national teams rather than clubs |
| [Pixel Football Manager](https://bezverec.itch.io/pixel-football-manager) | AI-coded browser manager; seeded replay of shared fixtures | Deterministic replay as a verification tool | Popularity unverified |
| [Pitchholm](https://overstreetgames.itch.io/pitchholm) | AI art, writing and audio disclosed | Relevant indie comparator, not evidence of AI-coded success | Beta; code authorship not established |
| [Football Chairman Pro 2](https://football-chairman.net/blog/posts/whats-new-in-football-chairman-pro-2) | Depth, age balance, staff and transfer shortlist affect squad building | Buyers should address actual squad needs; choices compound across seasons | Chairman role differs from our manager role |

## Design decision
Whistle1 is primary reference. Football Chairman is the economy and pace reference. FM-style scouting and tactical depth remain secondary, not an excuse for more panels. Original art, fiction and code; no competitor assets copied.

### Target flow
1. Pre-season: choose commercial risk and ticket pricing, or take assistant recommendation. Immediately preview expected gate.
2. Office: one visible match action, one high-priority item, one optional weekly activity. Click physical objects to enter detailed screens.
3. Week: optional activity chosen or delegated; costs and effect applied once before match.
4. Match: fast result or existing 2D highlights, same career/financial accounting.
5. Result: league position, score, consequences; next week single click. Newspaper gives financial breakdown and rival transfer activity.
6. Season rollover: competition and finances persist, new commercial contract.
7. Club growth: stadium project with selected stand, upfront cost, lost seats while building, added capacity after completion.
Quiet weeks must remain playable in two clicks. Deep screens must have a reason to visit, not be mandatory.

## Implemented in Clubhouse
- New office scene, original vector pixel-style art and five clickable physical entry points.
- Optional preseason sponsor contracts: fixed 8k/w, 3k + 12k per win, 5k + 6k per win; ticket prices 10/13/16; demand elasticity; income reflected in match ledger. Figures are fictional balance assumptions, not real club finance estimates.
- Five weekly activities with cost, fitness/morale/fan impact, accumulated attribute practice, recent repetition penalty and delegation.
- Four named stadium stands, selection and explicit 120k confirmation, 3-week build, temporary reduced capacity, 1,000 seats on completion, attendance and expected revenue preview. Current closure is a simplified club-level rule.
- Rival recruitment now checks formation, available depth, weakest starter, affordability, rough reputation/ability constraints and selling club depth; transfers are logged.
- Analyst checks recent xG and box entries rather than always suggesting a creative midfielder; advice can initiate role-specific scouting.
- Newspaper reflects last score, xG, finances and latest rival moves.
- Separate save key; all previous HTML versions untouched.

## Actual tests
Chromium, viewport 393×650, HTML injected with set_content because file/network navigation was blocked by environment. Two season runs; final build 14 matches, 7 rival transfers in the sample, stadium 3,500 -> 2,660 usable during works -> 4,500 after completion, £2k community activity counted in match net, season rollover and watched match launch. No JavaScript page errors in final sample. Home main content clientHeight=466, scrollHeight=466. Not a human enjoyment test. Browser localStorage persistence and real iPhone not verified in this run. Match balance and economics have not been calibrated across seeds.

## Next work, ordered by dependency (not committed features)
A. Real competitor playthroughs: start save, preseason, first 10 consecutive weeks, transfer, end-season. Screen recordings and action counts. Compare by cause/decision/trade-off/payoff, not feature counts.
B. Club economy: wage forecast, sponsorship offers keyed to results and reputation, ticket demand calibrated across prices, construction costs tied to financing, match and monthly reconciliation.
C. Player life: youth/reserves competition, individualized training history, promises and roles, career milestones, injuries and selection tradeoffs. No scripted compulsory weekly narrative.
D. Authentic opponent AI: personnel tied to strategy and budgets; decision trace for every deal; test selling-team depth, market clearing, retention and wage inflation.
E. Match simulation: replace aggregate highlights with position-driven football if validated as meaningful; preserve common accounting and fast simulation. No claim that current animation is FM-equivalent.
F. Mobile polish: inspect every reachable route at 393×650 and 360×600, important controls visible, no repeated header data, confirm expensive actions, legible text and stable back routes. Audit retained legacy scout and team screens separately.
G. Human acceptance: ten uninterrupted weeks, measure time to match, unnecessary taps, whether the player voluntarily opens secondary screens, and what they remember about their team. Technical passing is not a substitute for fun.

## Release gate
No new system is accepted until it has a player goal, input and cost, counterforce, persistent effect, observable feedback, autonomous fallback, UI location and tests. No broad claim of complete or enjoyable game based on zero runtime errors. Avoid arbitrary feature inflation; use comparative observations to justify changes.
