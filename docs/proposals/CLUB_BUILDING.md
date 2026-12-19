# Pillar 1 — Building the club (tycoon layer)

*19 Dec 2026, version 2. Proposal, not a rule. Expands pillar 1 of the game concept ([spelconcept.html](spelconcept.html)). Visual version: [club-bouwen.html](club-bouwen.html). The ground plan, the sample matchday, the pitch policies and the volunteers in the visual are illustrative, not data.*

Version 2 follows the owner's instruction of 19 Dec: **no scarcity rules and no action limits.** Most of the design already existed in the archive and is reused here (see "Sources reused").

## Principles

1. **No limits, only consequences.** The game never caps what the chairman can do:
   - no action points or weekly allowances;
   - no maximum number of parallel projects (the engine's current cap of two in `projectQuote` goes);
   - no limit on conversations;
   - no approval cards for routine work.

   What constrains the chairman is the world:
   - real money in one ledger, and spending what you do not have means borrowing;
   - real time, because building takes weeks and a stand under construction is closed;
   - real people, who get overloaded;
   - real other parties: council, members, neighbours and the league.

   This extends GAME_FEEL_CHARTER §5 to building.
2. **A facility supplies a service, not a level** (foundation/03). Every object on the ground has:
   - a service;
   - nominal, usable and certified capacity;
   - an operator;
   - condition and running costs.
3. **The chairman sets direction; staff run the club** (foundation/03, 04 and 12). Routine maintenance, scheduling, staffing the turnstiles and running the bar are done by the club's people within the chairman's policy and budget. The chairman starts projects, sets policies and negotiates with outside parties.
4. **The ground is the scoreboard** (LOWER_LEAGUE_CLIMB_DESIGN §3.4 and §3.7). Physical growth is visible on the plan. Every first time gets one front page and one yearbook line:
   - the first floodlit match and the first sell-out;
   - the first game in a new stand and the first passed inspection;
   - the first academy debut and the first season in the black.

   At season end the plan shows the ground then and now.

## Game functions

### 1. The ground plan
The main view is a top-down plan of the ground. It shows:
- stands, the clubhouse and bar, the kiosk and the turnstiles;
- the floodlights, the pitch and the changing rooms;
- the car park and free land.

Selecting an object shows its service, capacity, condition, who keeps it running, and initiatives the chairman can start. Land has tenure: owned, or leased from the council. Building on leased land needs consent.

### 2. Project lifecycle
Each step has an owner:

| Step | Owner |
|---|---|
| Idea | Chairman |
| Feasibility study | Staff |
| Alternatives: repair, rent, share, build or do nothing | Staff |
| Direction, scope and funding; major projects need the members | Chairman |
| Permissions: council, funders, lender | World |
| Construction: closures, delays, overruns | Staff; the chairman can steer or stop |
| Inspection and certification | League |
| In service, decay, maintenance | Staff |

Any number of projects can run in parallel. Failure modes are real: refused permission, cost increase, contractor delay, failed inspection, low demand.

### 3. Matchday ledger
Every home game produces a visible statement of money in (gate, bar, kiosk, programme, parking) and money out (away club and officials, stock, stewards, power, cleaning).

The chairman sets policy:
- ticket pricing, accessible or yield;
- the bar, outsourced or in-house (Chester's in-house move raised commercial income from £258k to £586k, with payroll up £135k);
- the service level.

Staff execute. Queues and walk-aways show in the ledger. Results drive spend.

### 4. Pitch policy
The chairman does not schedule hours. He says what the pitch is for: club of the town, hire first, or first team first. The groundsman fills the week. Each policy has visible effects on hire income, member growth, volunteer recruitment and pitch wear.

Overuse is allowed but wears the pitch. Natural grass takes about 6 hours a week without damage. A 3G pitch solves that, but is banned in the Football League (Sutton: about £550k for hybrid grass after promotion).

### 5. Volunteers
Key roles are volunteers: secretary, groundsman, bar, turnstiles, programme and stewards. The chairman does not manage them individually. He sees their load and morale, and steers through:
- member growth and community use, which bring recruits;
- the pace of growth, since overload leads to burnout;
- hiring paid staff whenever he chooses, at a cost in wages and possibly member objection.

### 6. Money in one ledger
Cash, committed, contingent, restricted, debt and profit are kept apart (foundation/04 and 12; document 2, §1). The chairman may start any project before the money exists and may borrow, raise funds or ask the members. The consequences are recorded honestly.

Funding routes:
- fan pledges (Darlington's Boost the Budget, £188k);
- community shares;
- grants, which are restricted (3G pitches need a sinking fund of £21–25k a year);
- loans;
- sponsors, with rights as objects;
- staying small on purpose (Cambridge chose not to build).

### 7. Growth ladder and grading
Each step has ground-grading requirements with a 31 March deadline. AI rivals build too and can also be refused promotion. Each step brings new paid roles and new actors. The real criteria per step still need research.

## Links to the other pillars
- **Politics.** Big projects need members. The council holds the land, and the neighbours complain via the council.
- **Identity.** What gets built becomes who the club is.
- **Football.** Results drive the ledger. Facilities affect football through services, not bonuses.
- **The absent chairman.** Decay, overloaded volunteers and missed grading follow from neglect, without any artificial limit.

## Sources reused from the archive

| Document (docs/archive/) | Used for |
|---|---|
| game-design/GAME_FEEL_CHARTER.md §5 | No action points, allowances or approval cards. Extended to building |
| game-design/foundation/03_PHYSICAL_CLUB.md | Services not levels, the project lifecycle, chairman direction and staff execution |
| game-design/foundation/11_ASSET_AND_CONSTRUCTION_CATALOG.md | The asset catalogue; nominal, usable and certified capacity; pitch bookings |
| game-design/foundation/04_CLUB_ECONOMY.md, 12_FINANCIAL_AND_CAPITAL_MODEL.md | One ledger, money kinds, staff budgeting without approval queues |
| game-design/LOWER_LEAGUE_CLIMB_DESIGN.md §3.2, §3.4, §3.7 | Licence and grading, the ground as scoreboard, first-time moments, a rival that builds |
| game-design/LOWER_LEAGUE_CLIMB_DESIGN.md §3.3 | **Superseded.** "Scarcity: every pound is a dilemma" and "one big decision per phase" conflict with the owner's 19 Dec instruction |

## Engine status

| Element | Status |
|---|---|
| Stands, seats, condition, roof, upkeep, closures (`ensureEstate`, `usableCapacity`) | Exists. Certified capacity is missing |
| Land, extra land, loans | Exists. Tenure and the council are missing |
| Ticketing, season tickets, demand | Exists. Spend per head is missing |
| Sponsorship | Exists |
| Nine project types | Exist as levels 1–5 with a cap of 2 in parallel. Convert to services and remove the cap |
| Autonomous building by staff | An experiment exists on branch `club-infrastructure-v2`. Review before reuse |
| Supporters with causes | Exists |
| Matchday ledger, pitch type and wear, pitch policy, volunteers, grading, first-time moments | Missing |

## Not tested
Design only. No code changed and no balance checked. Real grading criteria per step and real 1874 Northwich finances are not yet researched.
