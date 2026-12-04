# Transfer summer — candidate implementation & validation (4 December 2026)

Baseline main commit ea91c4f00e519b1da0034008a91d5642eda7ab4b, gameplay blob b09e392e2b61c5e260efc370337cdedca63d92bb. Candidate gameplay blob 5202deb767316b7ceb27ddeba25623aa32a21202, code commits 7b486c4 and 5ee67e5. Test commit ca82355. Owner prompt: docs/NORTHMARCH_TRANSFER_SUMMER_PROMPT.md on claude/loving-goodall-uv00vn.

## Lifecycle and decisions
The existing desk window record stores the original squad, fees, needs and the opening-meeting flag; the existing cw().meet carries the agenda and decisions. Wizard completion and AGM completion open the meeting before advancing; advance also opens the window at its boundary. The existing desk opening notices and summer questions are suppressed when that meeting owns the window. Week 2 is not a second transfer discussion; ordinary non-transfer review can happen in week 6. An existing unrelated open meeting is never overwritten; the legacy desk can still handle that collision. Old mid-window saves are not forcibly converted. No change to market prices, wages, recruitment eligibility, external bids, world transfer scheduling or random coefficients.

The existing ro-* squad-depth visual and finance metrics are reused; the existing cw-* meeting rendering includes role/portrait/position, strategy and headline, relevant strategy target and previous window. Finance uses the existing recruitmentPolicy/financeRisk; the manager covers recruitment if DoF is absent. Priority and focus use EV.deskAsk.fx; budget and selling use its revalidated unblock executor; regional scout order uses canOrder/placeOrder; gap uses cwDecideItem, existing search/develop and cwCommit. No decision means routine mandate remains, with no automatic funding. Priority changes replan unresolved downstream items if none of those items has already been decided. Commitment evidence distinguishes a direction set or scout order commissioned from a signing delivered. Buying uses window-end deadline; the existing youth-development commitment retains its longer 14-week horizon because actual playing opportunities extend beyond the window. Progress is based on observed active searches, followed players, actual squad movement, existing commitments and remaining budget. External offers keep their executor and get a brief positional context in the reader. Winter opens only on genuine need when no other meeting is live.

## Actual tests
All 14 top-level .cjs files enumerated via GitHub contents endpoint and executed with V8 new Function plus mock Node fs/process and the repository's mocked DOM, not native Node CLI.
- Transfer summer 17/17 (opening, one invitation, Home, generated HTML, absent DoF, priority, replay, focus, locked-focus fixture, preserve limits, Finance, delegation, duplicate notices, week 2, JSON reload, legacy state, empty winter).
- Ambitions 41/41; build-brief 4/4; circle 15/15; gameplay-loop pass; narrative-scenarios 29/29; proposals 44/44; town-council pass; traditions 16/16; work 52/52; ux13-institution 23/23.
- headless seed 12345: 3 season rows, no reported errors. Narrative seeds 12531/20441/7919: each 138 weeks, no reported errors or thrown exceptions.
- UX12-gameplay: exit 1, solely "underperforming head surfaces restructure option", the documented baseline failure. No attempt to repair unrelated logic.

## Seeded careers
Constructed starting fixtures using real engine ticks, 92 advances each. First summer observed after first advance in this direct founding harness (the quick-start regression proves pre-tick Home opening). AGM suggested budgets; player policy shown below; normal expiry for passive inbox decisions. Values are squad additions/departures, not exclusively paid transfers, and net transfer ledger is signed. Not matched causal comparisons or balance validation.

| Seed / fixture | Opening cash / net / new wage room | 1992 summer (in/out, verdict) | 1992 winter | 1993 summer | 1993 winter | Final cash |
|---|---|---|---|---|---|---|
| 321 tight, bargain + priorities | £8,000 / +£1,036 / £0 | 0/0 missed | 0/0 no need | 5/0 met | 3/4 missed | £1,070 |
| 4242 room, potential + priorities + buy | £300,000 / +£1,069 / £938 | 1/0 met | 1/1 missed | 4/1 missed | 2/3 met | £289,800 |
| 999 initially no DoF, potential + priorities | £127,000 / +£1,090 / £120 | 0/0 missed | 0/0 missed | 2/0 missed | 1/0 missed | £117,602 |
| 12531 delegated, natural expiry | £145,000 / +£1,013 / £180 | 1/0 met | 0/0 missed | 3/0 missed | 0/0 missed | £123,791 |

All four reached 1994 week 1; zero caught exceptions and zero console errors. The tight fixture has no wage headroom but positive forecast; it is NOT a verified opening deficit scenario. Additional higher-wage seed 321 fixture began at +£171 projected weekly, £30k cash, £0 room; bargain/keep limits choices, three windows (0/0 missed, 0/0 missed, 2/1 missed), game over in 1993 week 23, cash -£38,237, no caught errors. An exact negative-weekly opening fixture, full attribution of world vs staff signings, precise scouting delivery versus commissioned order, real sell outcomes, separately tested budget approval and promotion paths, and paired deterministic leadership comparisons are still outstanding. No claim that the full assignment or T4/T5 is complete.

## Open issues / playtest gate
No genuine browser run or screenshots: GitHub source is accessible through connector, but runtime cannot fetch the branch into a Chromium environment (container DNS unavailable). Generated HTML checks are not visual checks. Do not merge or claim live acceptance. Verify real mobile width, readability, portrait cards, navigation and actual interactions. Recommendation depth/manager memory, context-specific commercial voice and strategy influence need further playtest; existing simultaneous unrelated meeting collision falls back rather than overwrites. The move to week 6 and the longer academy-development deadline are explicit design decisions. Direction commitments show an implemented mandate, not proof of hiring. Previous window verdict shown from season 2.

## Owner browser script (candidate branch; not live)
1. Serve candidate playtest/chatgpt.html locally or preview via the project's existing test environment, 390×844. For exact quick-start replay use the regression fixture (clock 321, random 0.1234), not a UI-selectable seed. In normal UI start a new club, choose Homegrown or another strategy and the season goal.
2. Week 1 Home → Needs you → Transfer summer. Check one invitation in inbox, selection depth/required quality, wage room, negative figures if applicable, faces and genuine positions. Without DoF the manager covers recruitment.
3. Choose a priority then inspect subsequent gap, focus and funding options; choose bargain or potential, leave the rest to staff. Note if choice buttons and bottom-of-screen action are readable without horizontal scrolling.
4. Advance through week 2 (no duplicate gap), then deadline week 5 and closure in week 6/7. Check actual arrivals/departures, what was agreed and delivered/missed, no phantom authority or signings. Inspect incoming bid or proposed signing if one occurs; compare positional context. Reload mid-window and after decisions.
5. Repeat with more wage headroom and with no urgent winter need. Play a second season, confirm last-window verdict and strategy remain legible. Capture screenshots of top, table, agenda, progress, closure. Judge whether the decision is understandable within ten seconds and whether the experience is worth returning to.

Status: DRAFT, browser, exact deficit and outstanding functional evidence required before release.
