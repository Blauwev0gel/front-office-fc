# Chairman week · flow audit and proposed replacement

20 December 2026 · play/northwich-politics · baseline [36d1e6b](https://github.com/Blauwev0gel/front-office-fc/tree/36d1e6b636ac2bd4b33270c2d6314fa0e6459801). Design proposal only. The current build still requires a football meeting.

**Decision requested:** let departments run continuously. Give the chairman control of commitments, exceptions and voluntary investigation. A week is the reporting period. The calendar determines what happens next.

## 1. Evidence from the playable build

[chairStep and weekState](../../engine/club.cjs#L2129) require meet at opening. Even a settled policy must be reaffirmed. Office advances up to day three, then midweek up to day seven. A pause can lead back to midweek with the same button. [Home](../../club/app.js#L743) prioritises technical disputes and signings before short deadlines, then hides progression when showing those technical cases. Other work remains in Inbox. A week starts relative to the save cursor. Sunday has no special meaning. [The paper](../../engine/club.cjs#L1446) is produced from league match coverage. [Season end](../../engine/club.cjs#L519) and [emergency elections](../../engine/club.cjs#L1879) already exist.

Re-ran node tests/chair-week.test.cjs, node tests/chair-view.test.cjs and node tests/alliance.test.cjs. All passed. Logged w.number, w.phase and world.ops.day at the top of each iteration in the first test. Nine synthetic weeks, 63 days, five fixtures, five previews. Counts below are loop iterations including full-time acknowledgement and week rollover, not human click measurements. Rejected test commands and optional reading are excluded.

| Week | Match | Steps | Midweek visits |
|---|---|---:|---:|
|1|None|4|1|
|2|Friendly|7|1|
|3|None|5|2|
|4|Friendly|9|3|
|5|Friendly|8|2|
|6|None|4|1|
|7|League|7|1|
|8|None|4|1|
|9|League|7|1|

55 steps, including nine openings. Passing tests currently protect the forced meeting. Replace that assertion when implementing the new design. These tests do not prove multi-season balance, simultaneous deadline handling or real-device usability.

## 2. Previous diagrams retained for comparison

The five diagrams below preserve the previous proposal's logic with shortened English labels. Only the first is a sketch of the shipped version.

### A. Previous build sketch

```mermaid
flowchart TD
 A[Start week] --> B[Mandatory football meeting] --> C[Coach and TD] --> D{Recruitment}
 D --> E[Keep policy]
 D --> F[Change policy]
 D --> G[Review line]
 E & F & G --> H[Club business] --> I[Midweek briefing] --> J{Fixture?}
 J -->|Yes| K[Preview] --> L[Match] --> M[TD reaction] --> N[Review]
 J -->|No| N
 N --> A
```

**Problem:** football gets compulsory attention even when the most important issue is a cash shortage. The sketch misses repeated midweek stops and a match before the last day.

### B. Previous calendar proposal

```mermaid
flowchart TD
 A[Start] --> B[Home] --> C{What is happening?}
 C --> D[Inbox]
 C --> E[Decisions]
 C --> F[Explore]
 D & E & F --> G[Continue] --> H[Simulate] --> I{Important event?}
 I -->|Yes| J[Intervention] --> B
 I -->|No| K{Matchday?}
 K -->|Yes| L[Matchday] --> M[Match] --> N[Reactions] --> P[Sunday paper]
 K -->|No| O{Week over?}
 O -->|No| H
 O -->|Yes| P
 P --> A
```

**Problem:** a Tuesday match jumps to Sunday. A vaguely important event can starve a fixture. Reading and browsing appear to be prerequisites. The Sunday paper has no source in a quiet week.

### C. Previous department proposal

```mermaid
flowchart TD
 A[Calendar] --> B[Football]
 A --> C[Operations]
 A --> D[Politics]
 B --> E[TD, coach, scouts, academy]
 C --> F[Finance, commercial, ground, staff]
 D --> G[Board, supporters, factions, media]
 E & F & G --> H[Developments] --> I{Chair needed?}
 I --> J[Execute]
 I --> K[Inform]
 I --> L[Ask]
```

**Problem:** action, information and escalation can coexist. No owner, deadline, budget reservation or route back is defined. A transfer and a stadium project can compete for the same money.

### D. Previous PSV-inspired recruitment proposal

```mermaid
flowchart TD
 A[Line review] --> B[Coach and TD] --> C{Need?}
 C -->|No| D[Monitor] --> A
 C -->|Yes| E[Profile] --> F{Within mandate?}
 F -->|No| G[Chair sets limits] --> E
 F -->|Yes| H[Recruitment]
 H --> I[Scouts]
 H --> J[Free agents]
 H --> K[Loans]
 H --> L[Academy]
 I & J & K & L --> M[Shortlist] --> N[Staff meeting] --> O[Alternatives] --> P[Talks] --> Q{Within terms?}
 Q -->|Yes| R[Sign] --> S[Presentation] --> T[Evaluation] --> A
 Q -->|No| U[Chair]
 U -->|More room| P
 U -->|Alternative| M
 U -->|Stop| D
```

**Problem:** scouting is a method used across routes. Free agents still cost money. A youth pathway needs minutes, not a transfer. Permission cannot guarantee acceptance. Monitor requires a dated trigger. Multiple searches need a shared spending limit.

### E. Previous striker example

```mermaid
flowchart TD
 A[Eight games without scoring] --> B[Coach requests cover] --> C[Free striker] --> D[Above wage cap] --> E{Chair}
 A --> F[Fan anger]
 A --> G[Press criticism]
 E --> H[Break cap] --> I[Captain wants raise]
 H --> J[Higher expectations]
 E --> K[Hold cap] --> L[Coach frustrated]
 E --> M[Youth route] --> N[Academy gains standing]
 F & G & I & J & L & N --> O[Developments]
```

**Problem:** this prescribes reactions before checking minutes, service, results, promises, pay hierarchy or who knows the terms. It has no way to disprove a diagnosis.

## 3. Recommended calendar

```mermaid
flowchart TD
 H[Home] -->|Continue| Q[Find next calendar stop]
 Q --> D{What is due first?}
 D -->|Decision| A[Resolve or schedule response] --> Q
 D -->|Fixture| P[Preview] --> M[Mandatory match] --> R[Reaction] --> Q
 D -->|Week boundary| W[Publish weekly edition] --> H
 D -->|Election| V{Retained?}
 V -->|Yes| Q
 V -->|No| X[Career record]
 H -.-> B[Browse without advancing]
 B -.-> H
```

- Use one world clock. A partial first week ends on the first Sunday. Do not change the fixture list to fit the interface. At a season date jump, settle outstanding deadlines and avoid empty catch-up editions.
- Continue names the next known stop and date. The simulation checks for new interruptions every day. Stop on Home at the next week boundary. The paper is available there without a second acknowledgement.
- Resolve one item, then inspect remaining items at the same timestamp before advancing. Never automatically simulate past a new decision after a player action. Let the player inspect the next stop.
- Distinguish a real pre-match cutoff from an ordinary same-day deadline. With day-only data, explicitly assign pre-match, fixture, post-match and close-of-day phases. Sort within phases by deadline, then irreversible cost, then stable ID. Never prioritise by department.
- At season end settle the final match, expiring terms and promises before the ballot. A dismissal ends progression. A retained chairman sees the next mandate review at the next summer opening.

### What earns an interruption?

| Type | Example | Behaviour |
|---|---|---|
|Required|Fixture, election, reserved authority, binding financial exception|Named stop with owner, evidence and consequences|
|Timed|Sponsor offer with a safe fallback|Inbox and deadline indicator. Show fallback before crossing cutoff|
|Update|New observation, routine renewal within authority|Group under the existing file. No forced visit|
|Explore|View rival squad or scout notes|Return to previous tab, filters and scroll position. Clock stays still|

No response is a valid outcome only when the fallback is explicit and authorised. Never approve expenditure by silence. A deferred case needs a future return time before expiry, or a clear explanation that deferral is unavailable. An unchanged case cannot repeatedly trigger the same stop.

## 4. Department ownership and PSV-style football decisions

```mermaid
flowchart TD
 A[New evidence or review date] --> B[Coach states football problem]
 B --> C[TD checks line and succession]
 C --> D{Intervention justified?}
 D -->|No| E[Monitor until named trigger]
 D -->|Yes| F[Compare routes]
 F --> G[Internal minutes plan]
 F --> H[Loan, free agent or purchase]
 H --> I[Scout and rank alternatives]
 I --> J[Finance checks total exposure]
 J --> K{Delegated and affordable?}
 K -->|Yes| L[Negotiate within limits]
 K -->|No| M[Chair reviews exception]
 M -->|Conditional limit| J
 M -->|Alternative| F
 M -->|Decline| E
 L -->|Terms change| J
 L -->|Rejected| N{Time and backup?}
 N -->|Yes| I
 N -->|No| E
 L -->|Accepted| O[Register and release reservations]
 O --> P[Evaluate against original need]
 G --> P
 P -->|Unresolved| C
 P -->|Resolved| E
```

Mandate at appointment or material change. Let the chair call a review at any time. Coach owns selection. TD owns profiles, alternatives and negotiations. Scouts report evidence and uncertainty. Finance checks fees, wages, bonuses, signing costs, committed money and remaining runway. Use only cost fields actually supported by the engine. Mark unknowns explicitly. Recheck on signing and release holds on failure. Track concurrent needs separately. Avoid opening five cases about one player.

Escalate a disagreement only when staff cannot resolve it within authority. In approval mode the chair sees the recommendation before commitment. In delegated mode a normal deal proceeds and is reported. A changed mandate must identify affected searches before confirmation. The four-appearance check needs a calendar fallback for a player who never plays.

### A story that can go either way

```mermaid
flowchart TD
 A[Scoring drought] --> B[Check minutes, service and team goals]
 B --> C{What supports the diagnosis?}
 C -->|Limited minutes| D[Review role]
 C -->|Weak service| E[Review supply]
 C -->|Finishing concern| F[TD compares cover]
 C -->|Uncertain| G[Collect more evidence]
 D & E & F & G --> H[Record rationale and review date]
 H --> I[Match evidence and costs]
 I --> J{Original concern resolved?}
 J -->|Yes| K[Close with outcome]
 J -->|No| L[Reopen with changed evidence]
 L --> B
```

Illustrative case, not live club values: a free striker asks €650/week against a €500 ceiling. The exception costs €150/week above policy, €7,800 over 52 weeks before extras. A cap exception can be limited to one contract, funded by freeing wages, or refused. Recheck liquidity and player consent. A captain asks for parity only if his salary, role and knowledge justify it. A youth promise is judged on minutes actually played. A winning run may dampen public criticism. Report the facts even if the chair's preferred explanation was wrong.

Every thread stores the originating event, parties, private and public knowledge, initial evidence, decision, cost, review date and resolution. Link the same file from Inbox, player history, the TD room and public coverage where appropriate. Publish a new beat only when evidence changes. Never duplicate its political effect.

## 5. Mobile navigation and an example week

Keep five destinations: Week, Inbox, Club, Match, League. Use Week for the next date, one lead story and one main action. Club opens departments and the technical room. Match opens reports, the paper and lineups. League should link standings to club, squad, player and transfer history. This last navigation chain is proposed. Keep evidence one tap away and preserve return context. Show the alternative cost and deadline above confirmation.

| Day | Event | Player experience |
|---|---|---|
|Monday|Saturday defeat, staff check scoring drought|Optional story and line report|
|Tuesday|Scouts watch two games, evening cup tie if scheduled|Background observations, mandatory fixture if present|
|Wednesday|Sponsor extension|Inbox with explicit deadline|
|Thursday|TD requests wage exception|Decision with cheaper alternative and financial impact|
|Friday|Chester preview|Inspect opponent and absences|
|Saturday|Chester away|Mandatory match and reaction|
|Sunday|Edition and vote movement|Return to Home with unresolved threads|

## 6. Build order and release checks

1. **Calendar first.** Remove the compulsory meet gate and automatic policy reconfirmation. Keep voluntary reviews. A quiet week takes one Continue. Confirm two matches in one week, a bye, a midweek fixture, deadline plus match, winter window, final match and dismissal. Restore at every stop with no repeated match, fee, ballot or news.
2. **Department decisions.** Test delegated signing, approval required, refused exception, failed medical if supported, no available player, two concurrent bids sharing cash, changed terms, expiring window and no-minutes review. A rejected recommendation must change the search or close it.
3. **Continuity and exploration.** Test a weekly edition without league matches, one story across departments, a contradicted diagnosis, private information staying private and browsing back without advancing. Verify 320, 390 and 430 px layouts and one real device.
4. **Measure.** Record non-decision taps per quiet week, repeated unchanged prompts, missed deadlines, skipped fixtures and unresolved files past review date. Target zero for the last four. Compare against the baseline using the same fixture and decisions before claiming improvement.
