# Front Office FC — Gameplay blueprint

**Foundation v1 · 26 December 2026 · Northwich chairman**

Grow a football club over several seasons, professionalise it at a sustainable pace and retain the confidence of the members who elected you. You choose whom to trust, what the club can afford and which ambitions must wait. People you appoint make decisions of their own. The club you leave behind should bear the marks of your choices.

This is the starting point for design decisions. The principles below define the intended experience. The examples, navigation and delivery order are proposals. A feature described here is only playable when the implementation and playtests demonstrate it.

## Design principles

1. **Give the chair a job worth doing.** Appoint and assess heads, set budgets, define recruitment and retention policy, decide on capital investment and resolve conflicts. The coach picks the team. The technical director and staff scout, negotiate and renew within their remit. Routine player approvals must never fill a quiet week.
2. **Make growth visible.** Let the player trace the journey from rented pitches and volunteers to a professional organisation. Preserve past squads, graduates, people, finances, facilities, honours and setbacks. Let two successful clubs look and operate differently.
3. **Make choices compete.** Money, time, staff and political support are scarce. Show the commitment, the opportunity forgone, recurring costs, uncertainty and when the player can reconsider. Promotion can expose a fragile wage structure.
4. **Give people agency.** A director's judgement, network, philosophy and ambitions should affect actual decisions. A disagreement needs a concrete stake. A replacement inherits earlier commitments.
5. **Reward curiosity.** Let the player discover a weakness, compare alternatives and act before an inbox message arrives. Rivals, sponsors, other employers and the local community pursue their own interests.
6. **Use matches as evidence.** Every scheduled fixture is part of the week. Show what the result, crowd, income and player development tell the chair about earlier bets. Distinguish observation from proof. One defeat cannot establish a failed transfer policy.
7. **Earn political support.** Members can value youth, access, solvency and results differently. Tie promises to observable outcomes and preserve their history. Test whether cheap repeated promises can buy reelection.
8. **Let events produce the story.** Use the shared engine, calendar and saved club state. Keep names, commitments, dates and consequences connected across departments. Avoid manufactured inbox traffic and a generic club-building button.

## The recurring experience

A player should be able to answer three questions at any point. What am I trying to achieve? What has changed since I acted? What can I investigate or change now?

```mermaid
flowchart TD
    A["Review ambitions and constraints"] --> B["Set budgets and mandates"]
    B --> C["Department heads act"]
    C --> D{"Material conflict?"}
    D -->|Yes| E["Chair resolves trade-off"]
    E --> C
    D -->|No| F["Next dated event"]
    F --> G{"Fixture due?"}
    G -->|Yes| H["Match and club impact"]
    G -->|No| I["Review progress"]
    H --> I
    I --> J{"Plan still viable?"}
    J -->|Yes| C
    J -->|No| A
    I --> K["Annual member vote"]
    K -->|Retained| A
    K -->|Defeated| L["Review legacy"]
```

The vote occurs at the AGM. Weeks may contain several fixtures or none. A quiet week should expose a live ambition, an approaching milestone and a route to investigate it. Never demand a decision just to advance time.

### One worked example

Assume €120,000 available for investment. A €105,000 stand competes with a €75,000 academy expansion and a €90,000 squad plan. These figures illustrate a choice only.

- **Before committing**, compare attendance and lost sales, the academy pipeline, depth by line, recurring costs and downside if promotion fails. Show who supports each option and why.
- **On commitment**, show how the project changes recruitment headroom, the delivery date and any promise made. The TD adjusts the search within the remaining means.
- **During delivery**, the chair can investigate a delay, protect funds or suspend work. Explain which promises and sporting objectives are now at risk.
- **After delivery**, compare actual demand, operating cost and receipts with the forecast. Report what happened to the squad and how members judged the commitment. Carry outstanding obligations into next season.

Apply that sequence to sponsors, academy cohorts and appointments. A new screen alone cannot complete the sequence.

## How club growth connects

| Decision | What changes | Evidence for the next decision |
|---|---|---|
| Select a director and set a wage ceiling | Recruitment, retention and cover by line | Availability, wages, minutes, results and remaining weaknesses |
| Fund youth coaching and facilities | Capacity, development and succession options | Cohort progress, first-team opportunities and departures |
| Expand the ground | Cash available for recruitment, capacity and staffing needs | Attendance, service, net receipts and member reaction |
| Develop commercial operations | Sponsor appeal, obligations and service costs | Offers, renewal terms and net contribution |
| Pursue promotion | Expectations, exposure and future operating costs | A budget for both promotion and staying down |
| Make a public commitment | A group has a concrete expectation | Delivery record, reasons for changing support and the AGM vote |

## Proposed season and mobile structure

- **June–August** — accounts, election, appointments, budgets, squad review, commercial agreements and opening fixtures.
- **September–November** — test early results, review departments, invest in facilities and assess financial exposure.
- **December–February** — reassess the squad, contracts, youth and staffing against the remaining season.
- **March–May** — negotiate sponsors, budget for alternative finishes and review promotion, relegation and promises.

Use the actual competition rules, dates and transfer eligibility. These are shifting priorities, never a fixed monthly script.

| Proposed mobile destination | What the player can investigate |
|---|---|
| Office | Agenda, decisions, commitments and progress |
| Football | Coach, TD, squad, scouting, recruitment and academy |
| Club | People, facilities, commercial, finance, supporters and governance |
| World | Competitions, rivals, transfers, appointments and opportunities |
| Matchday | Preview, mandatory fixture, report and consequences |

Keep history reachable in context and as a club record. Preserve the [approved visual directions](../design/README.md). Navigation labels remain open to testing.

## Priorities and proof

Start with connected club development and economics, then multi-season budgeting, accountable directors, seasonal rhythm, investigation, external competition, legacy and political depth. Integrate mobile access and visible feedback in each step. Before proposing another engine, trace what already exists from player action through world state to later evidence.

Use these questions in playtests. Record the build, career, choices, observed consequences and gaps. An unanswered question stays open.

- Can I pursue one strategy for five seasons and produce three recognisably different clubs from the same start?
- Can a poor investment hurt for years? Can a strong director measurably improve the club?
- Can I find and address a problem before anyone alerts me?
- Can I follow a named academy graduate through to club legend?
- Can financial success coexist with sporting failure? Can promotion put the club at risk?
- Can I spend twenty rewarding minutes investigating and planning without advancing time?
- After full time, can I name something I want to see happen next week?

## Evidence and scope

The [reviewed build](https://github.com/Blauwev0gel/front-office-fc/commit/5fcc428b7d36e9478a97eb85c9fddab6fa6e8eae) already has delegated player business, wage limits, project funding choices, commercial reviews, match gates and member voting. The weekly screen can still fall back to “No decisions due”. Connecting those mechanisms to the player's own longer-term goals is the design gap. See [CEO operations](../design/CEO_OPERATIONS.md) for tested scope.

[Earlier playtests](3_WHAT_WE_LEARNED_ABOUT_PLAY.md) exposed silent departments, excessive requests and exploitable political promises in previous prototypes. Those findings are regression risks, not measurements of this build.

[Football Chairman Pro 2](https://apps.apple.com/us/app/football-chairman-pro-2/id6499549945) informs the pace and visibility of long-term growth. [Football Manager 27](https://www.footballmanager.com/fm27/features) informs discovery and the connection between planning and match evidence. Front Office FC puts those lessons in the hands of an elected chair.

## Mobile reference 3 · The Club Owner

Use [The Club Owner](https://tomhutchinson02.github.io/theclubowner/) and its [App Store version history](https://apps.apple.com/gb/app/the-club-owner-football-sim/id6832031037) alongside the two references above. The useful lessons are a compact decision hierarchy, a ground that reflects ownership, and a clear difference between appointing a coach and selecting the team. The evidence is published material, not a hands-on review.

- Office should make the next fixture, local table position, club health and the next meaningful action obvious. Preserve deadlines and mandatory matches.
- Club should let the chair inspect a physical stand, see current works and compare upgrades without hunting through a directory.
- Football should put the coach, technical director, academy and wage room in context before individual players.
- Finance should show a reversible price comparison before commitment, including attendance, service demand and the change to the season cash forecast.
- Matchday should distinguish predicted selections from recorded appearances and show the use of new arrivals and academy graduates. Never treat a predicted XI as a team sheet.

Retain Northwich's member ownership and delegated recruitment. Management contracts, planning permission for relocation and new commercial rights remain separate design questions.

## Phase 1 implementation · Project finance and stand demand

Open a facility on the Club map. Compare club cash, a fixed partner, performance terms, a higher advance in return for a smaller bonus, and bank finance. Club cash can wait for the existing reserve test. Other terms require immediate approval and a fresh quote. All routes use the same building engine.

- One project can sell its rights per season. The fictional partners are distinct from recurring shirt deals. Commercial staffing, facilities, revenue and audience constrain bids. An eight-week target must be met to receive the bonus. A missing observation earns zero. One-off receipts cannot inflate annual sponsorship.
- Bank finance covers half the quote over eight years at 7.5% subject to the finance mandate, bank tests and cash headroom. This season's scheduled payments reduce the TD's spending room. Weekly settlement and subsequent forecasts use declining balances.
- Stand extensions show incremental maintenance, estimated gate and the extra admissions needed for ten-year recovery before interest. The stand retains three home league gates with usable space above the former capacity. These observations cannot isolate the effect of concurrent work.
- Verification on a synthetic 12-club league, seed 17, with extra starting capital and a strong squad. All ten local suites passed. The project finance career played 44 fixtures across two seasons, passed one summer and ended on day 644 through loss of confidence. Community membership rose from 950 to 952 and the partner paid €539 including its bonus. The extension had no admissions above the old capacity in its three observations. Tests include JSON recovery, stale quotes, exclusive rights, borrowing restrictions and TD protection.
- Still open: five-season balance on real data, handset usability, a deeper partner market, and a full staffing and professionalisation path. Figures in this test are fixture outcomes, not predictions for Northwich.
