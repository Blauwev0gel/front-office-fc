# Northmarch prototype — architecture and game flow
Baseline: V5.9.1, main commit 1dc101e. Home redesign target: V6.0. This is an implementation map, not a replacement for the owner-approved [Design Map](../../docs/NORTHMARCH_DESIGN_MAP.md) or [Constitution](../../docs/NORTHMARCH_GAME_CONSTITUTION.md).

## Identity
Chairman / football dynasty / institutional strategy. Football is the heartbeat; leadership changes the trajectory, staff do routine work, and rivals act independently. Four player verbs: Direct, Build, Influence, Decide. No compulsory approvals or individual team selection.

## Authoritative architecture
| Layer | State and entry point | Output / consumer |
|---|---|---|
| World | 10-world, 55-league: C, TAB, FIX, league57(), chairmen57Week() | Fixtures, competing clubs, league news, promotion/relegation |
| Clock / persistence | 20-state, 80-ui-shell, 98-wiring: st, clock(), calendar59(), ACT.continue59, saveGame/loadGame | Weekly simulation clock; day cursor for presentation; shared autosave |
| Institution | 30-club, 35-people: staffWeek(), mandates, people, capacity45, time45, initiatives44, staff careers | Autonomous work, commitments, projects, staff changes |
| Football | 40-football, 56-scouting: academyWeek, proactive41, squad, scouting reports, select54 | Youth development, scouting, team selection |
| Finance | 31-economy: spend41, reserve, forecast38, settle | Cash, commitments, match receipts, club ledger |
| Communication | 45-office, 98-wiring: post, issue51, events52, reports58a, matters54, progress54 | News, decisions, context snapshots, review and links |
| Matchday | 50-match, 55-league: matchday, kickoff, tick, fullTime, ACT.sunday | Same simulation for text and scores; live table is a copy; settle once |
| Season | 60-season: advanceSeason, AGM, ambition, promotion | Next season and institutional continuity |
| Presentation | 70–73 UI modules, 80 shell, 98 effective wiring | Week / Team / Club / Town / Family, office, match, Gazette |
| Build | src/modules.json + template + CSS + JS → tools/build.cjs → week.html | Pages verifies exact build equality before publishing |

## Actual weekly pipeline
```
New week / new save
  staffWeek() [weekly mutation, once per advancement]
    time / budgets / initiatives / departments
    expire old mail / autonomous work / commitments / stories
    academy / football / volunteers / careers / external world
    rival chairmen / institution / proactive scouting / meetings
    departmental work / competing priorities / projects
    records / news / owner matters / financial opening / follow-up
  calendar59() [presentation cursor, NOT daily simulation]
    MON -> CONTINUE -> next unread relevant item -> ... -> SAT
    read evidence / optional intervention / proactive leadership
  matchday() -> preview -> TEXT MATCH or LIVE SCORES
    kickoff -> tick -> optional contextual half-time encounter -> FT
    ACT.sunday -> settle() once -> appearances / league / cash / projects
  SUN Gazette -> nextweek
  Week 31 -> AGM -> advanceSeason -> new year
```
Day assignments currently distribute already-generated weekly outputs. Do not describe this as a daily work scheduler. No new clock or parallel executor in the home PR.

## Matter lifecycle
State-driven trigger -> actor -> evidence (including player identity and recorded performance where available) -> authority/decision -> existing executor -> persistent outcome -> later review. Routine work belongs in department rooms/Gazette. Material news can interrupt calendar processing under the later owner instruction. No quota for messages. Historical decisions must not be rewritten with invented facts. The current player-evidence view is explicitly current data, not a historical snapshot.

## Home design: one round, not a dashboard
First viewport answers: where am I in the week, what is the next fixture, what requires me now? Then show the chosen season ambition, opportunities and work already commissioned. Every item routes to its existing dossier. Routine logs, full staff roster, accounts, squad and detailed work history stay in their rooms. Keep existing five tabs and sticky action bar; avoid extra full-width CTAs competing with Continue. Gold = decision, green = football, neutral = information.

Research: Sports Interactive FM24 UI manual https://community.sports-interactive.com/sigames-manual/football-manager-2024/the-user-interface-r4951/ and Touch inbox manual https://community.sports-interactive.com/sigames-manual/football-manager-2024-touch-and-console/your-inbox-your-home-r4973/ support a calendar/Continue rhythm and context-sensitive interruption. FM21 introduction https://community.sports-interactive.com/sigames-manual/football-manager-2021/introduction-to-football-manager%E2%84%A2-2021-r4289/ describes incremental time and paused investigation. Adapt the pacing, not manager-level responsibilities. The club-building/fast progression principle comes from the approved Design Map's Football Chairman Pro reference.

## Validation / known gaps
- Calendar day is currently presentation scheduling, not daily autonomous execution.
- Player minutes are 90 per selected starter; no substitution engine or complete performance ratings. Detailed records are prospective.
- Legacy wrappers in 98-wiring remain technical debt; inspect effective functions before editing.
- Home redesign must preserve routes to active work, opportunities, staff, inbox, ambitions and the match; no new gameplay engine.
- Check fresh and migrated saves, zero/one/many matters, calendar advance, text/live match, cup, Sunday, AGM and phone widths 320/390/440. Verify source/bundle equality, browser replay and deployment before a release claim.
- Browser replay not yet executed for this PR. No claim of balanced or fully validated simulation.

## V7 Matchweek (presentation overhaul)
`src/js/90-v7-matchweek.js` is listed in `modules.json` **after** `98-wiring.js`, so its assignments are the effective ones. It owns `vWeek`/`officeHTML` (`home7`: hub · reader · correspondence archive · Gazette), wraps `preMatch`, `drawLive`, `ACT.skip`, `ACT.continue59`, `ACT.list62`, `ACT.inbox`, `vClub` and the shell renderers. The styles are in the `V7 MATCHWEEK` block at the end of `game.css`.

Contract: presentation only. It reads existing state and calls existing actions. It adds no executor, no random draw and no simulation rule. Evidence: seeded ACT‑driven runs of V6.2.2 and V7 produce identical saved state (seeds 7, 3 and 11, 30 weeks each).

Home hierarchy (charter §6.1):
1. What this week is about: the Mill Lane scene with day and position, the fixture countdown, the day rail and the stakes with form.
2. What needs me: open decisions as gold voice cards.
3. What the club did: correspondence as colour‑coded voice cards, plus the staff diary from `dept50().history`.
4. How the ambition is doing, the season strip, and links to the full correspondence archive.

Colour means who is speaking. Gold only ever means "needs you".

## V8 Horizons (presentation)
`src/js/91-v8-horizons.js` loads after `90-v7-matchweek.js`. It is presentation only: no executor, no random draw.
- **Arrival (first 30 minutes).** `arrival7On()` is true for a fresh 1992 week‑6 Monday until `st.arrived7` is set. Effective `vWeek` returns `arrival7()` (four steps), and `renderBar` toggles `body.arr7-on` to hide the chrome. The ambition choice calls the existing `ACT.planv2`; Skip keeps the board's plan.
- **Ambition as a plan (week/season).** `plan7()` (in 90) parses the effective `ambitionCard()` and lifts its first unmet step and that step's existing button (`goto56`/`room`) into the home card, which sits under NEEDS YOU.
- **Reign (dynasty).** The `vFam` wrapper replaces the plain Legacy history with `reign7()`. The division for each season is reconstructed backwards from `st.tier` and the recorded results. Legends come from `st.playerHistory` (`seniorApps`, `seniorGoals`, `origin`). The `agmView56` wrapper adds a reign line.

## V9 Pitches, the bet and season integrity
`src/js/92-v9-pitches.js` loads after `91-v8-horizons.js`. Unlike V7 and V8, **it changes gameplay** (owner‑approved December 2026).
- **Pitches.** `staffWeek` is wrapped to run `week9()`, which detects problems from state (the first type is `kidProblem9`: youth vs experience, via `select54`). State lives in `st.pitch9` = {open, bets, done, next, record, seq}. `ACT.back9` executes through `ACT.mand`, adjusts relationships and opens a bet.
- **The bet.** The `ACT.sunday` wrapper calls `betTick9()`. After six matches `settle9()` gives a verdict letter (`followNews`), updates relationships and the record, and adds because lines and a memory. While a bet runs, the `stakes7` wrapper shows it.
- **Arrival defers the first staff week.** `99-boot` sets `st.arrPending7` for a fresh save, and `arrival7Done()` runs `pitchesInit9()` and then `staffWeek()`, so the opening follows the chosen ambition. Bots must click `arrskip7` first (as `tools/replay.cjs` now does).
- **AGM integrity and archive.** The `ACT.agmstart56` wrapper writes the verdict's `met` (judged against the *old* plan) and plan, tier, champion, W‑D‑L, goals, points, top scorer, manager, the season's memories and the pitch calls into `st.history[0]`. The `verdict56` wrapper adds the expectations ratchet: in the same division, finishing 3+ places worse than last year costs board −4 and fans −3; 3+ places better gains +3 and +2.
- Other fixes: ambition steps are data (`ambitionPath7`, `ambitionStepsOther`) instead of parsed HTML; a facility only counts once it is open; memories are capped at 240; Town uses the real `attendance()`; the Club dot means "wants a word".
- **Debt:** this adds five wrappers (`staffWeek`, `ACT.sunday`, `stakes7`, `verdict56`, `ACT.agmstart56`). Consolidating V7–V9 into effective functions is a separate PR with its own replay comparison.
