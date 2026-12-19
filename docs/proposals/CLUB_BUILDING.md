# Pillar 1 — Building the club (tycoon layer)

*19 Dec 2026. Proposal, not a rule. Expands pillar 1 of the game concept ([spelconcept.html](spelconcept.html)). Visual version: [club-bouwen.html](club-bouwen.html). Real-world facts come from [document 2](../2_MONEY_GROUND_AND_POWER.md) unless stated otherwise. The ground plan, the sample matchday, the week planner and the volunteers in the visual are illustrative, not data.*

## Principle

**A facility supplies a service, not a level** (document 2, §2). The engine today models facilities as levels 1–5 with abstract effects (for example "+0.30 matchday strength"). The tycoon layer turns the ground into a machine. In it:
- every object delivers a service (seats, pitch hours, serving hatches, changing rooms);
- every object costs money and people, and decays;
- the player sees it run every matchday and every week.

The start club is 1874 Northwich (step 8). That is where the ground is small enough to understand object by object.

## Game functions

### 1. The ground as a plan
The player's main view of the ground is a top-down plan. It contains:
- stands (seated or terraced, covered or open);
- the clubhouse and bar, the kiosk and the turnstiles;
- the floodlights, the pitch and the changing rooms;
- the car park and free land.

Each object has a condition, a service, its running costs, the staffing it needs and the actions available on it, such as repair, extend, cover, convert or sell the naming rights.

**Decay is continuous.** For example:
- a stand under 45% condition loses seats (this rule already exists in the engine);
- failing drains cancel home games (Hereford lost three);
- old floodlights cost more power.

**Tenure is a property of the land.** It can be owned or leased from the council (Frome, Clacton). Building on leased land needs the council's consent.

### 2. The matchday ledger
Every home game produces a visible statement.

| Money in | Money out |
|---|---|
| Gate | Away club and officials |
| Bar | Bar and kiosk stock |
| Kiosk | Stewards and first aid |
| Programme and lottery | Power |
| Parking | Cleaning |

What the player can change:
- **price:** the demand curve already exists in the engine;
- **capacity:** empty or full stands;
- **queues:** serving points per spectator;
- **in-house or outsourced:** Chester's in-house bars raised commercial income from £258k to £586k, while payroll rose £135k;
- **staffing:** without turnstile volunteers a section of the ground stays closed.

Results drive the ledger: after a win, people stay in the bar.

### 3. The week planner
Pitch hours are scarce, and these users compete for them:
- the club's own teams (first team, women, youth);
- paid hire (Maidstone's first 3G year brought £110k);
- community use, which builds members, volunteers and identity.

Natural grass gives few hours a week. A 3G pitch gives many, but the Football League bans it: Sutton spent about £550k converting after promotion and lost space for its community teams.

### 4. Volunteers as a resource
Key roles at this level are volunteers: secretary, groundsman, bar, turnstiles, programme and stewards. Each volunteer has:
- weekly hours;
- commitment, which drains with overload;
- a chance to quit.

New volunteers come from members and community activity. Paying staff reduces fragility but costs wages, and members may object.

### 5. Six kinds of money
The engine keeps these apart (document 2, §1):

| Kind | What it is |
|---|---|
| Cash | What is in the account now |
| Committed | Signed contracts and wages |
| Contingent | A hoped-for sale, a pledge |
| Restricted | A grant for a specific pitch |
| Debt | Loans, bonds, the trust |
| Profit | What the accounts say, which is not the same as cash |

Sources of money:
- **Fan fundraising:** Darlington's "Boost the Budget" raised £188k from 730+ pledges.
- **Community shares.**
- **Grants:** these are restricted, and a 3G pitch requires a sinking fund of £21–25k a year.
- **Loans.**
- **Sponsors**, as objects: shirt, stand name, boards.
- **Friendlies against big neighbours.**

### 6. The growth ladder and grading
Each step has ground-grading requirements with a **31 March deadline**. A club that misses the grade cannot be promoted and may be demoted. Each step also unlocks new staff and new actors:
- steps 9–8: manager plus volunteers;
- steps 7–6: a paid commercial role and a first scout;
- the Football League: departments and a TD.

The real grading criteria per step still need to be researched and stored as data.

## Links to the other pillars
- **Politics.** Large projects go to the members. Exeter's members approved £2.2m with up to £600k of borrowing, and the cost reached £3.5m. Overruns land on the chairman. The council holds the land, and the neighbours complain about parking.
- **Identity.** What gets built becomes who the club is: 3G pitches full of youth and disability teams, or hospitality boxes.
- **Football.** Results fill or empty the ledger. Facilities affect football through services (training hours, recovery), not through abstract bonuses.
- **The absent-chairman problem.** Decay, volunteer burnout and missed grading punish inaction by construction.

## Engine status

| Element | Status |
|---|---|
| Stands, seats, condition, roof, upkeep (`ensureEstate`, `stadiumUpkeep`) | Exists |
| Land, extra land, loans (`estateSummary`) | Exists. Tenure and the council are missing |
| Ticket price, season tickets, demand (`ticketingOptions`) | Exists. Spend per head is missing |
| Sponsorship (`ensureSponsorship`, `rollSponsorship`) | Exists |
| Projects: training, academy, medical, commercial, community, hospitality and others (`PROJECTS`, `projectQuote`) | Exists as levels 1–5. Needs converting from levels to services |
| Supporters with recorded causes (`supporterState`) | Exists. Needs linking to members and volunteers |
| Matchday ledger (bar, kiosk, queues, per-game costs) | Missing |
| Pitch type and condition, week planner, hire | Missing |
| Volunteers | Missing |
| Grading and the 31 March deadline | Missing |
| Restricted, committed and contingent money; fundraising; grants | Partly. Cash, loans and the forecast exist |

## Not tested
This is design only. No code was changed and no balance was checked. The amounts in the visual are illustrative. The real grading requirements per step and real 1874 Northwich finances have not been researched yet.
