# TERRACE '96 — Club President: game vision

**Status:** guiding vision, approved by the owner on 12 December 2026. This document sits above every other design document for Club President. When a design, audit or implementation conflicts with it, this vision wins, unless the owner gives a newer, explicit instruction.

**Scope:** concept and intent only. It describes what kind of game this is and how gameplay should come about. It does not prescribe formulas, screens or code. Those belong in the domain documents ([LOWER_LEAGUE_CLIMB_DESIGN.md](LOWER_LEAGUE_CLIMB_DESIGN.md), [FOOTBALL_OPERATIONS_ARCHITECTURE.md](FOOTBALL_OPERATIONS_ARCHITECTURE.md) and others), which must follow this vision.

---

## 1. The problem this vision solves

We built a football simulation with decisions attached. We should have built a strategy game in which you actually run a football club.

We confused interaction with gameplay:
- Proposals, policy choices and dossiers are served to the player. They do not arise from the football world, from what staff do on their own, or from conflicting interests inside the club.
- That takes away the context that makes a decision interesting. Why must the president step in? What has the staff already tried? Whose interests collide? What are the alternatives, and what do I give up?
- Many systems run side by side instead of affecting each other. A decision does not carry through into the club's sporting, financial, organisational and political development.

The result is a collection of isolated interactions without a convincing loop, strategic tension or emotional involvement.

More dossiers, longer texts or extra features will not fix this. The fix is a coherent football world:
- autonomous actors act;
- problems and opportunities arise naturally;
- the president has meaningful influence on the club's future from his role.

**The simulation must produce the gameplay. The gameplay must not consist of artificially generated decision moments.**

## 2. The fantasy

You are not the manager, and you are not a clerk working through a queue of paperwork.

**You decide what kind of club this becomes, and with which people.**

The fantasy is not "I make decisions". It is "I am building a club that will carry my mark in twenty years". Northport FC starts as a small club at the bottom of the third division. What it becomes is your story: a development club, a promotion machine, a people's club, or a club that overreached.

## 3. Reference games (for spirit, not mechanics)

| Game | What we take from it |
|---|---|
| Football Manager | A football world that keeps living, with its own clubs, players, agents and calendar |
| Crusader Kings | Characters with their own interests and memories; stories emerge from them |
| Frostpunk | Groups that want something different from you, while resources are scarce |
| RimWorld | The game does not invent events; the systems *cause* them |

We do not copy any of these. Each shows one quality our game must have.

## 4. Three layers

### 4.1 The world
The world acts from its own needs, whether or not the player is watching:
- Other clubs look for players because their left-back is injured, they sold their striker or they want promotion.
- Players want playing time, a higher level or a better wage.
- Agents, sponsors, the league, the municipality, lenders and contractors pursue their own goals. They can say no.

The world does not wait for us and is not built around us. We are one club among many.

### 4.2 The organisation
The organisation is the president's people: the coach, technical director, finance officer, head of youth, commercial manager, club secretary and others. They absorb almost everything themselves, within their mandate and in their own way.
- They have character. One coach prefers experience, one technical director likes to trade, one finance officer is cautious. Two good people can disagree for good reasons.
- They act on their own: they negotiate, sell, renew, select, build and report.
- The player sees what they did and why. Most of it is never put to the player for approval.

### 4.3 The president
The president does four things:
1. **Sets the direction**: what kind of club, which ambitions, which red lines.
2. **Chooses the people**: who leads which part of the club, and how much authority they get.
3. **Distributes scarcity**: money, time, attention and trust cannot go everywhere.
4. **Settles what the organisation cannot or may not settle itself** (see §5).

## 5. Where decisions come from: the seams

A matter reaches the president's desk only at a seam in the organisation. There are exactly four:

| Seam | Example |
|---|---|
| **Interests collide** | The player wants to leave, the coach wants to keep him, the finance officer needs the money |
| **A mandate ends** | The deal goes beyond what the president entrusted to the technical director |
| **Something is irreversible or large** | A new stand, a loan, selling the best player, dismissing the coach |
| **An outside party asks for the president** | An investor, a merger, a major sponsor, the municipality |

There is no fixed calendar of decisions and no dice roll. **If the world is quiet, the president's week is quiet.** Silence is not a defect. It means the organisation is working.

Seasonal fixed points (transfer windows, the annual meeting, licence deadlines) are part of the world's calendar. They create pressure and deadlines. They are not decision quotas.

### Design tests
Every feature must pass two questions:
1. **Would this also have happened if the player were not there?** If not, it is artificial.
2. **Who in the club wants something different here, and why?** If nobody, it is not a presidential decision; the organisation handles it and reports.

## 6. What makes a decision worth making

A good presidential decision has:
- **History**: what has already happened and what the staff already tried.
- **People with names and positions**: who wants what, for which reason, and under what condition they would accept another outcome.
- **Scarcity**: the president cannot satisfy everyone.
- **No correct answer**: several defensible choices, each with a real cost.
- **Consequences that come back**: in results, in the accounts and above all in people. A coach the president overruled twice will not trust him a third time.

A decision is never a button that adds trust or points. A choice is rewarded only through what actually happens afterwards.

## 7. One economy, not separate systems

Systems influence each other through shared, scarce resources, not through their own dossiers:

| Resource | Examples |
|---|---|
| **Money** | cash, reserves, wages, commitments, debts |
| **Time** | transfer windows, the season, contract expiry, construction time |
| **People and their trust** | staff, players, members' groups, partners, and how they relate to the president |
| **The squad** | who plays, who develops, who leaves |

Every choice shifts something between the **sporting, financial, organisational and political** sides of the club. Selling the striker means:
- money for the stand;
- an angry coach;
- a satisfied finance officer;
- a gloomy Terrace;
- a hole up front that the technical director must fill.

One event, felt everywhere.

## 8. Rhythm on three time scales

| Scale | What happens | What it feels like |
|---|---|---|
| **Week** | The match, the staff's report, occasionally a seam | The match is the moment of truth: every Saturday confirms or contradicts the president's choices |
| **Season** | Plan, transfer windows, licence, annual meeting | A campaign with a beginning, a crisis and a reckoning |
| **Era** | The club's identity takes shape over several seasons | "What kind of club have we become?" |

The loop at every scale: **ambition → plan → the club works → outcome → new ambition**.

A quiet week costs about two taps. Depth is always available as optional drill-down, never as required scrolling.

## 9. Identity changes the game

The club's identity is not a menu choice. It emerges from what actually happened: graduates who broke through, records, sales, results, how supporters were treated.

That identity changes what everyone expects:
- A development club attracts young talent and partner clubs, and its members expect its own players in the side.
- A promotion club attracts ambitious players and sponsors, and its members expect promotion.
- A people's club has loyal supporters and stable crowds, and its members expect affordable tickets and local players.

Success raises expectations. Failure changes them. The demands put to the president grow with the club he builds.

## 10. The strategic tensions

The game holds four permanent tensions. None has a solution; each is a trade-off the president must manage:
1. **Identity against ambition**: who we are against what we want to become.
2. **Now against later**: results this season against the foundations for the next five.
3. **Support against being right**: what the members want against what the president thinks is necessary.
4. **Delegating against intervening**: intervening has a price, because it undermines the authority of the president's people. Being a good chairman, including good delegation, is the gameplay.

## 11. Where the emotion comes from

From people and memory:
- the youth player the president watched break through, and later sold with regret;
- the coach he stood by through a bad winter;
- the supporters' chairman he once promised to keep prices low;
- the rival club that took the president's best player.

The game remembers, and so do its characters. Their memories shape their future behaviour towards the president.

## 12. What failure means

Real failure is possible: bankruptcy, losing the annual meeting, removal by the members, falling out of the league. Failure must always be explainable afterwards, from the president's own choices and from what the world did. It must never come from an unseen dice roll or a hidden formula.

Doing nothing is a choice too. The club functions without constant intervention, but without leadership it stands still. Members, staff and the world notice that.

## 13. What we do not build

- No new dossier types to increase content.
- No decision moments on a fixed week or a random chance.
- No buttons that buy trust, mood or points.
- No longer texts to make a thin decision look deep.
- No new parallel systems that do not touch the shared resources of §7.
- No approval gameplay: staff act within their mandate; the president leads.

## 14. What this means for the current game

The existing engine, state, retro mobile-first presentation and playable route are kept. The direction changes, not the foundation:
1. **Stop adding.** No new dossier families until the principle works in one complete domain.
2. **Replace triggers with causes.** The roughly twenty-five places that create decisions on their own terms are converted, one domain at a time, into world and staff behaviour. Decisions then emerge only at the seams of §5.
3. **Let the world act through the organisation.** Nothing from the outside world reaches the club, or leaves it, without passing through the people responsible for it.
4. **Make the inbox a report of a living club,** not a task list.
5. **Prove it in one domain first.** Prove the principle end to end in one domain: world cause → staff action → seam → presidential choice → execution → consequences in all four areas → memory. Then move to the next domain. The player market is the obvious first candidate: it is the most "football", and the external world matters most there.

## 15. How to judge progress

A change counts as progress when a play session shows that:
- the week felt like running a football club, not processing paperwork;
- every decision on the desk had a reason that came from the world or the organisation;
- the player could name who wanted what, and what they gave up;
- a choice made weeks ago came back in a way that made sense;
- two different presidents, starting from the same position, end up with recognisably different clubs.

Function calls, unit tests and simulations support this judgement. They do not replace a human play session on a phone.
