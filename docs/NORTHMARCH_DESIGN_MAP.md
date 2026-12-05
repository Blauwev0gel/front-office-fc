# NORTHMARCH — Design map (north star)

Owner instruction, 5 December 2026. This document is the north star for developing the prototype ([`playtest/prototype/`](../playtest/prototype/README.md)) into the game.

It sits alongside the [Game feel charter](NORTHMARCH_GAME_FEEL.md) and the [Game Constitution](NORTHMARCH_GAME_CONSTITUTION.md). It is a direction, not a build list.

Part 1 holds the owner’s schemas as provided (layout condensed). Part 2 holds the design rules agreed with the owner for applying them.

## Part 1 — The owner's schemas

```
NORTHMARCH
          Football Dynasty / CEO / Grand Strategy
                              |
    +-------------------------+-------------------------+
    |                         |                         |
 FOOTBALL                 INSTITUTION                 WORLD
 Chairman Pro             F1 Manager                  EU4
 Football Manager         American Football GM        Victoria 3
                          John Company                Crusader Kings
    |                         |                         |
 Competition              Development                 Diplomacy
 Talent discovery         Organisation                Politics
 Squad building           Resource allocation         Power
 Sporting cycles          People management           Rivalries
    |                         |                         |
    +-------------------------+-------------------------+
                              |
                     THE LIVING WORLD
                              |
                      PLAYER AS CHAIRMAN
```

### The core loop
```
+------------------------------------------------------+
|                     PLAYER                           |
|  Vision | Ambition | Strategy | Personal Interests   |
+---------------------------+--------------------------+
                            v
                APPOINT & EMPOWER PEOPLE
                            v
               SET MANDATES AND RESOURCES
                            v
+------------------------------------------------------+
|              AUTONOMOUS ORGANISATION                 |
|  Staff execute work, pursue goals, discover          |
|  opportunities, negotiate and solve problems.        |
+---------------------------+--------------------------+
                            v
+------------------------------------------------------+
|                   LIVING WORLD                       |
|  Rivals compete. People pursue ambitions.            |
|  Markets evolve. Politics create opportunities.      |
+---------------------------+--------------------------+
                            v
                  INFORMATION REACHES YOU
         +------------------+------------------+
      UPDATES            BLOCKERS        OPPORTUNITIES
      Observe            Resolve              Pursue
         +------------------+------------------+
                            v
                   STRATEGIC DECISIONS
                            v
                   EXECUTION & MATCHDAY
                            v
+------------------------------------------------------+
|                  VISIBLE OUTCOMES                    |
|  Results | Money | Growth | Influence | Relationships|
+---------------------------+--------------------------+
                            v
              NEW POSSIBILITIES AND PROBLEMS
                            v
                     NEXT WEEK / SEASON  -----> REPEAT
```

### The organisation
```
                    OWNER / PRESIDENT
                            |
                   Vision & Governance
                            |
                           CEO
                            |
      +----------+----------+----------+----------+
   FOOTBALL    FINANCE   OPERATIONS COMMERCIAL  COMMUNITY
      |          |          |          |          +-- Fans, Schools, Volunteers
      |          |          |          +-- Sponsors, Marketing, Partnerships
      |          |          +-- Stadium, Facilities, Infrastructure, Projects
      |          +-- Budgets, Forecasting, Investment, Risk management
      +-- Technical Director
              +-- First Team   (Coaching, Training, Performance)
              +-- Recruitment  (Scouting, Negotiation, Squad planning)
              +-- Academy      (Talent identification, Development, First team pathway)
```

### The department engine
```
                   DEPARTMENT ENGINE
      +--------------------+--------------------+
    PEOPLE              MANDATE             RESOURCES
 Skills               Objectives            Budget
 Personality          Authority             Capacity
 Ambition             Priorities            Facilities
 Network              Restrictions          Knowledge
      +--------------------+--------------------+
                           v
                    DEPARTMENT PLAN
                           v
                       WORK QUEUE
                           v
                  AUTONOMOUS EXECUTION
             +-------------+-------------+
          SUCCESS        BLOCKER        FAILURE
          Deliver       Solve within   Reassess
          outcome       mandate        approach
                           |
                     Outside mandate? YES
                           |
                    ESCALATE TO PLAYER
             +-------------+-------------+
                           v
                  UPDATE SHARED WORLD
                           v
                     NEW WORK QUEUE
```

### How the systems connect
```
                     PEOPLE ENGINE
                  /        |        \
          ORGANISATION  POLITICS  DYNASTY
               |           |         |
          DEVELOPMENT  DIPLOMACY  SUCCESSION
               |           |         |
            ECONOMY <--> WORLD       |
               |           |         |
          RECRUITMENT <--> MARKET    |
               |                     |
             SQUAD                   |
               |                     |
           MATCH ENGINE              |
               |                     |
          SPORTING RESULTS           |
               +---------+-----------+
                         v
               REPUTATION & INFLUENCE
                         v
                NEW OPPORTUNITIES
                         v
              ALL SYSTEMS REASSESS
```

### Politics and diplomacy
```
                      PLAYER / OWNER
              +-------------+-------------+
        INTERNAL POLITICS          EXTERNAL DIPLOMACY
        Board members               Other clubs
        Employees                   Football association
        Investors                   Local government
        Family                      Schools
        Supporters                  Agents
        Executives                  Businesses
              +-------------+-------------+
                            v
                   INDIVIDUAL INTERESTS
                Ambitions / Needs / Goals
                            v
                  CONFLICT OR ALIGNMENT
              +-------------+-------------+
         NEGOTIATE       COALITION     CONFRONT
              +-------------+-------------+
                            v
                     AGREEMENT / DEAL
                            v
                    BINDING COMMITMENTS
                            v
                   AUTONOMOUS EXECUTION
                   +--------+--------+
                 HONOURED          BROKEN
                Credibility       Distrust
                Influence         Opposition
                Access            Retaliation
                   +--------+--------+
                            v
                  NEW BALANCE OF POWER
```

### The nested loops
```
+------------------------------------------------------+
|  DYNASTY LOOP                                        |
|  Generations, ownership, succession, family, legacy  |
|  +------------------------------------------------+  |
|  |  SEASON LOOP                                   |  |
|  |  Strategy, AGM, budgets, transfers, personnel, |  |
|  |  promotion, relegation, institutional growth   |  |
|  |  +------------------------------------------+  |  |
|  |  |  WEEKLY LOOP                             |  |  |
|  |  |  Autonomous work · Discover opportunities |  |  |
|  |  |  Player initiatives · Decisions and      |  |  |
|  |  |  negotiations · Matchday · Consequences  |  |  |
|  |  +------------------------------------------+  |  |
|  +------------------------------------------------+  |
+------------------------------------------------------+
```

### The emotional loop
```
DISCOVER    Talent, people, opportunities
   v
DESIRE      "I want to achieve this"
   v
PLAN        Combine people, resources, influence
   v
COMMIT      Invest, delegate, negotiate, risk
   v
ANTICIPATE  Autonomous work and uncertainty
   v
REVEAL      Match results, deals, breakthroughs
   v
CONSEQUENCE Reward -> new possibility | Setback -> new challenge
   v
DISCOVER AGAIN
```

### What we take from each reference
| Reference | What we take |
|---|---|
| Football Chairman Pro | Fast progression, one-more-week gameplay, sporting tension |
| Football Manager | Living football ecosystem, talent discovery, believable careers |
| American Football GM | Roster construction, contract management, generational squad building |
| F1 Manager | Competitive development race, staff and infrastructure, resource allocation |
| Crusader Kings | Autonomous characters, ambitions and relationships, dynasties and succession |
| Europa Universalis | Diplomacy, alliances, strategic leverage |
| Victoria 3 | Interest groups, institutional development, economic dependencies |
| Suzerain | Political trade-offs, binding commitments, consequences of leadership |
| John Company | Delegation, institutional politics, conflicting personal interests |
| Inside No. 10: Full Confidence | Advisors and information, leadership dilemmas, political pressure |
| Civilization | Long-term planning, visible progression, competitive world development |

### Who does what
| Player | Organisation |
|---|---|
| Choose direction | Develop operational plans |
| Appoint leaders | Recruit subordinate staff |
| Allocate resources | Execute daily work |
| Define authority | Make routine decisions |
| Initiate strategic projects | Manage projects |
| Build political coalitions | Negotiate operational deals |
| Resolve strategic conflicts | Resolve routine conflicts |
| Evaluate performance | Report relevant outcomes |
| Manage ownership | Develop institutional value |
| Plan succession | Develop future leaders |

### The arc
Start with nothing → build relationships → appoint talented people → build an organisation → create competitive advantages → acquire wealth and influence → shape the football world → build a lasting dynasty.

## Part 2 — Design rules for applying the map

1. **The football test.**
   - Football is the heartbeat, even though it is the smallest box above.
   - Every system must, within a few weeks, change something on Saturday: the match, the table, the squad, the crowd or the paper.
   - If it does not, it is a spreadsheet, not the game.
2. **Who-does-what is the button test.**
   - A new player action must belong in the left column of *Who does what*.
   - Anything in the right column is done by staff, and the game shows the result.
   - This is the structural cure for approval gameplay ([charter §5](NORTHMARCH_GAME_FEEL.md)).
3. **Escalation only outside the mandate.**
   - Departments solve blockers within their mandate.
   - The chairman hears about a blocker only when it falls outside that mandate.
4. **Three kinds of information have three homes.**
   - **Updates** go in the Sunday paper and the department rooms. They are passive: no inbox.
   - **Blockers** go to the chairman, and only when outside the mandate.
   - **Opportunities** go on the Monday desk, where the chairman chooses what to pursue.
5. **The org chart is the progression, not the starting screen.**
   - Little Harrow starts with volunteers.
   - The CEO, the Technical Director and the sub-departments are built over seasons.
   - The growing organisation *is* the arc from "start with nothing".
6. **The living world comes first.** Without rivals that act on their own, there are no real opportunities, diplomacy or tension.
7. **Politics and dynasty start small.**
   - Politics begins with one binding promise at the AGM, which can be honoured or broken.
   - Plant dynasty seeds early (family, Frank growing up), but build the dynasty loop last.

## Build order (agreed 5 December 2026)
1. **Living league.**
   - Clubs per division with their own chairman, ambition, style and money.
   - A real fixture list.
   - Promotion and relegation for every club.
   - Rival clubs make their own moves.
2. **Visible department engine.**
   - Each department shows a work queue.
   - Escalation replaces the current owner matters.
3. **Binding commitments and politics**, with the board, the supporters and the council.
4. **The org chart as progression**, then dynasty and succession.

## Status in the prototype
| Schema | Prototype |
|---|---|
| Weekly loop | Monday, Saturday, Sunday: present |
| Season loop | AGM, verdict, new ambition: basic |
| Department engine | Mandates exist. The work queue is invisible and escalation runs via matters |
| Living world | Living league: AI chairmen, real fixtures, promotion/relegation for all clubs (`55-league.js`) |
| Politics | Board and supporter voices, loose promises |
| Dynasty | Almost absent |
