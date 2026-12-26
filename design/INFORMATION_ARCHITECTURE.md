# Routes and state
Current code anchors: club/app.js home, agenda, weekDecision, footballHub, renderSheet. Engine anchors: engine/club.cjs chairStep, calendarStop, weekReport. The following is a proposed UX contract, including draft restoration. Follow the existing queue order. Never fabricate a weekly fixture.

```mermaid
flowchart TD
  A["Start or resume"] --> B["Restore date and phase"]
  B --> C{"Live fixture?"}
  C -->|Yes| L["Follow match"]
  C -->|No| W["Week"]
  W --> R{"Calendar stop?"}
  R -->|Required| D["Decide"]
  R -->|Deferrable| F["Decide or acknowledge expiry"]
  D --> B
  F --> B
  R -->|None| X["Show next dated event"]
  X -->|New stop| B
  X -->|Fixture| P["Match preview"]
  P --> L
  L --> Q{"Queued match?"}
  Q -->|Yes| L
  Q -->|No| H["Full time and effects"]
  H -->|Midweek| B
  H -->|Edition ready| S["Sunday review"]
  X -->|No match before review| S
  S -->|Outstanding stop| R
  S -->|Finished| N["Next week"]
  N --> B
  D -->|Lost vote| T["Tenure ends"]
```

X requires an explicit dated command. If the weekly edition has already been published, open it once. The July 4 start has a July 5 review and July 18 friendly. A forward jump to July 18 would lose a week.

```mermaid
flowchart TD
  A["Any unlocked screen"] --> B["Week"]
  A --> C["Inbox"]
  A --> D["Club"]
  A --> E["Football"]
  A --> F["World"]
  B --> G["Current case"]
  C --> G
  C --> H["Reports and editions"]
  D --> I["Ground, commercial, finance"]
  D --> J["Members, media, volunteers"]
  E --> K["TD, squad, scouting, contracts"]
  E --> M["Academy, staff, medical, teams"]
  F --> O["League, fixtures, results, news"]
  G --> I
  G --> K
  I --> Z["Return to exact caller"]
  K --> Z
  M --> Z
  J --> Z
  H --> Z
  O --> Z
  Z --> A
```

```mermaid
flowchart TD
  T["TD reviews line depth"] --> U{"Coach agrees?"}
  U -->|No| V["Settle priority"]
  U -->|Yes| W["Set profile and limits"]
  V --> W
  W --> S["Scouts search including free agents"]
  S -->|No fit| Q["Review brief or keep searching"]
  Q --> W
  S -->|Reports| C["Compare shortlist"]
  C --> P["Check profile and wages"]
  P --> C
  P -->|Within mandate| D["TD negotiates"]
  P -->|Outside mandate| E["Chair reviews exception"]
  E -->|Decline| C
  E -->|Approve| D
  D -->|Fails| S
  D -->|Signs| R["Minutes, cost and line review"]
  R --> T
```
The recruitment diagram sets direction. Audit support for autonomous talks before enabling any such action. No mandatory TD visit every Monday.
