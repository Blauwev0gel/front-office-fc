# Northwich mobile navigation audit

Baseline 021d535, club/index.html. Scope: the chairman client on play/northwich-politics.

| Route | Failure in the baseline | Acceptance condition |
| --- | --- | --- |
| Week → Sunday | A headline and date obscure the week's decisions. A Saturday start advances just one day. | Show the calendar interval, outstanding work and explicit Sunday review. |
| Week → deadline | Allow default guessed the last option and could immediately advance the calendar. | Acknowledge the deadline separately. No day passes. Keep it in Inbox until expiry. |
| Week → mandatory decision | The same obstruction appears in the TD room even for an AGM. | Keep non-football business on Week. The TD remains available inside Technical. |
| Preview → Match | Likely XI opens the newspaper first. Kick-off only exists back on Week. | Next fixture first, same mandatory gate from both tabs. |
| Full time → Match report | Last match buried below the next fixture and stories. Sunday reaction can skip the edition. | Report opens directly, Sunday review before moving on. |
| Inbox → Club | Advice points to Week. Leaving Week marks reports read. Monthly department reports filtered out. | Separate reports from decisions, retain monthly reports, link to Club. |
| Club → department | Long directory, most rooms start on At work. Horizontal tabs hide Office and Contracts. | Direct routes to operating screens, visible wrapping tabs, compact directory. |
| Room → detail → back | Child views lose parent or scroll. Clicking a player on Match can return to Technical. | Restore the actual parent and preserve position. |

```mermaid
flowchart TD
  W[Week agenda] --> D{Calendar stop?}
  D -->|Required| A[Decision]
  D -->|Deadline| B[Answer or leave pending]
  A --> W
  B --> W
  D -->|Clear| C[Advance to next event]
  C -->|Decision| W
  C -->|Fixture| P[Preview]
  P --> M[Mandatory match]
  M --> F[Full time]
  F --> R[Report]
  R --> W
  C -->|Sunday| S[Weekly review]
  F -->|Sunday| S
  S --> W
```

Opening a room, a report or the TD meeting consumes no time. The engine owns the calendar, deadlines and match queue. The match screen can initiate kick-off only when preview is already active and the calendar is clear.

## Verification

Build 47b9dcb8. In Chrome with saving disabled and the repository football data, opened week 1, Club, Transfers, TD meeting, Match, Inbox and Reports. Confirmed normal launch offers Start and Continue. No saved career was replaced.

Run node tests/chair-routes.test.cjs for the fixed day-zero fixture. Rendered 53 department views, navigated via the click handler and checked deadline deferral, Sunday review and match locks. No advancing simulation, full-season regression run or physical iPhone test. Still to verify in play: crowded deadline weeks, match-to-Sunday handoff and narrow-screen scrolling in long dossiers.

## Mobile navigation revision f97399f

Week shows the active decision, calendar and fixture. Deadlines offer an explicit delay only where permitted. Inbox owns decisions, reports and weekly editions. Club owns facilities, finance, commercial and member operations. Football owns the TD meeting, minutes, squad and recruitment. World owns the league, fixtures, match reports and news.

The chair-routes test passed on fixed day-zero inputs including 53 department views. Checked the no-save opening week with real game data via tests/chair-mobile.html in Chrome at 320×568, 390×780 and 430×850. At 320 the action originally ended at y545 under navigation starting at y508. After compacting it ended at y414. Opened the TD meeting, Inbox and budget planner. The regular link reached Ready. No physical iOS, full week or season run.
