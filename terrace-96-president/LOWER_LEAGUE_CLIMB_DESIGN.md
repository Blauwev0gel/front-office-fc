# TERRACE '96 — Club President: making the climb from the bottom fun

**Date:** 11 December 2026
**Game baseline:** `terrace-96-president/index.html`, game commit `2d4edd0` (blob `81139d1…`), unchanged on main
**Status:** implemented in `index.html` on owner instruction ("build a fully working game from our analysis"), all of §3.2–§3.7 and §5 except full eras with locked verbs (§3.1, only the era label). See §9 for what was built and tested.
**Builds on:** [Gameplay assessment & fresh-eyes review](GAMEPLAY_ASSESSMENT_FRESH_EYES.md), [Visual flow and club evolution](VISUAL_FLOW_AND_CLUB_EVOLUTION.md), [Weekly flow benchmark](WEEKLY_FLOW_BENCHMARK.md)

> **Design question (owner):** how do you make building a club from the lowest league of the pyramid fun, as a game?
>
> **Answer in one line:** the fun is the *transformation* — the player must see, feel and be able to retell that this little club became something else because of their choices. That needs scarcity that forces choices, milestones you earn, a ground that shows your history, and people who grow with the club — or don't.

---

## 1. What the bottom of the pyramid feels like today

Evidence: source reading of the baseline, plus one passive play-through at 390×844 (3½ seasons, unseeded `newGame()`, only a coach hired, default option at every blocking decision, nothing built). Technical run, not a human playtest.

| Observation | Code cause | Effect on fun |
|---|---|---|
| Bank grows £238k → ~£480k in 3½ seasons with zero action | `playFixture()`: home gate + sponsor exceeds `weeklyWage()+3` on average; Div 3 sponsor is 10/week | No scarcity → no dilemmas. Money is a score, not a resource |
| Finishing last in Division Three has no consequence | `seasonEnd()` only relegates `rows[t][7]` for `t<2`; bottom tier has no floor | "Real failure is possible" is false at the start of a career |
| Building the stadium is pointless early | Attendance ~2,300–2,800 vs capacity 3,500 (`usableSeats()`); `project('stadium')` = £100k for +1,000 seats nobody fills | The most visual system has no reason to exist in season 1–3 |
| Promotion is purely sporting | `seasonEnd()`: champion moves up, nothing else is checked | Building and football never meet; two parallel games |
| Every tier plays the same | Tier only scales numbers in `newGame()` (`cash`, `wageCap`, `capacity`, `sponsor`) | Promotion = bigger numbers, not a new chapter |
| ~¾ of blocking decisions are contract renewals with identical text | `dueCase()` gates `playWeek()` on renewals; coach/scout authority `delegate` exists only for scouting | Approval chores (against charter §5), not chairman judgement |
| Players are attribute bundles | `makePlayer()`: tech/def/pace/fin, age, wage, ambition — no origin, job, loyalty | No local hero, no one to feel for when they hit their ceiling |
| Milestones partly exist | `note()` + Northport Post; `seniorPath.debut`; `S.history` yearbook; `clubSnapshot()` | Good bones — but no curated "firsts", no then-and-now |

Conclusion: the engine already has the parts (pyramid, four stands, campus art, projects, cash buffer, staff authority, newspaper, yearbook). What is missing is **the rules that connect them at the bottom**.

## 2. How existing football games handle the climb

Evidence levels: **[store]** official store listing, **[guide]** community guide/wiki, **[forum]** player anecdote, **[desk]** earlier desk research in this repo, not re-verified, **[real]** real-world rules. None is a controlled playtest.

| Mechanism | Football Chairman Pro / Pro 2 | Football Manager | Pocket League Story | Club Soccer Director | Real non-league (England) | Club President today |
|---|---|---|---|---|---|---|
| Start at the bottom | Yes — create a tiny non-league club, climb seven divisions [store] | Possible (manage a non-league side); critics say amateur management is "too easy" [guide] | Start as an unknown team, rise in rank [guide] | Lower leagues optional; facilities built over time [store] | Pyramid of Steps 1–7 and below [real] | Yes — Division Three of three |
| Role of the player | Chairman: hire/fire managers, transfers, contracts, sponsors, stadium [store] | Manager; asks the board for facilities, status and budgets [guide] | Owner/manager hybrid; training and fan activities | Director: facilities, staff, transfers | — | Chairman with autonomous coach |
| Progress unlocks new verbs | Partly — division changes finances and scale [desk] | Board may grant professional status or facility upgrades; often refuses [forum/guide] | **Strong:** each rank unlocks facility types and training methods [guide] | Facilities level up; coins (some bought with real money) [store/review] | Each Step brings new obligations | No — tier only scales numbers |
| Stadium tied to league eligibility | Stadium development is core [store]; exact eligibility rules unverified | Non-compliant grounds: club plays elsewhere and pays rent until upgraded [forum] | Stadium upgrade needs sponsors to be convinced [guide] | Stadium is one of 5–6 upgradable facilities [store] | **Ground grading:** promotion depends on meeting the next grade (capacity, floodlights, segregation, security of tenure) [real] | No link |
| Scarcity at the bottom | Tight early budget is the core of the early game [desk] | Part-time wages, small budgets [guide] | Money and research points both scarce [guide] | Money and coins | Volunteers, part-time players, tiny gates [real] | Absent — cash piles up |
| People and stories | Manager personalities, hall of fame [desk] | Deep player histories, personalities, dynamics | Named players level up visibly | Thin | The plumber who scored in the cup | Names, faces and form; little biography |
| Visual progress | Some [desk] | Mostly numbers; stadium screen is static [guide] | **Strong:** visible pitch, buildings, crowds | Club area menu with buildings [store] | — | Campus SVG with stands, training, academy — promising |
| Failure at the bottom | Sacking risk, bankruptcy [desk] | Sacking | Mild | Mild | Relegation down the Steps, folding clubs | Only `cash<0` → failed |

### What to adopt, and what not to

| Adopt | From | Why it suits a chairman game |
|---|---|---|
| **Promotion conditional on the ground** | Real ground grading; FM's stadium enforcement | Forces building and football to meet; produces the best story ("champions, refused promotion") |
| **Each tier unlocks new verbs** | Pocket League Story ranks | Promotion becomes a new chapter, not bigger numbers |
| **Start tiny and poor** | Football Chairman Pro | The underdog fantasy only works if money is scarce |
| **Visible use of what you built** | Pocket League Story | The ground is the scoreboard of your career |
| **Board/owner says no** — but here *you* are the board | FM board requests, inverted | Staff ask, chairman decides within real limits; no fake bureaucracy |

| Do not adopt | Why |
|---|---|
| Premium currency / coins (Club Soccer Director) | Kills scarcity as a design tool |
| FM's depth of tactics and training schedules | Player is a chairman, not a coach (assessment §1) |
| PLS-style grind of repeated fan activities | Click quota, not judgement |
| A full real-world grading checklist (turnstiles, toilets…) | Realistic but tedious; keep 3–4 readable requirements per tier |

## 3. Translation into Club President

Seven mechanisms, each mapped to existing state, functions and screens. "New" means new data or rules on the existing engine, not a new parallel system.

### 3.1 Eras: each division is a chapter with its own verbs

| | Division Three — *Amateurs with ambition* | Division Two — *Semi-professional* | Division One — *Professional* |
|---|---|---|---|
| Players | Part-time: most have a day job (`job` field) → lower training benefit, occasional unavailability | Mix; chairman decides who goes full-time | Full-time |
| Staff slots | Coach + one volunteer role (existing scout Len Harper) | + analyst, + youth coach | All roles; specialist hires |
| Revenue | Gate, local sponsor (named: the butcher, the brewery) | + regional sponsor, evening matches (if floodlit) | + radio/TV money, merchandise |
| Locked, but visible | Academy, analyst, regional scouting — shown greyed with "needs Division Two" | Elite academy, performance centre | — |

Engine hooks: tier already exists on every club (`c.tier`); `newGame()` and `seasonEnd()` already compute tier-scaled values. Add a per-tier rule table (`ERA[tier]`) used by `hire()`, `project()`, `weeklyWage()` and the sponsor line in `seasonEnd()`. The Staff and Club screens show locked items with the tier that unlocks them.

### 3.2 Licence: promotion needs a ground that qualifies

The central link. Each tier has 3–4 readable requirements:

| To enter | Requirements (illustrative) |
|---|---|
| Division Two | 4,000 capacity · floodlights · full-time head coach |
| Division One | 7,500 capacity · at least one seated stand · training ground level 2 · youth academy |

- **Player sees it:** a "Licence" card on the Club screen (✔/✘ per requirement), and in the Monday desk from the midseason review onwards when you are in the top three.
- **Decision:** build now (cash, wage room, a stand closed during works — `usableSeats()` already models that) or gamble on the squad.
- **Execution:** in `seasonEnd()`, before tier changes, check `licence(c, c.tier-1)`. If the champion fails, the best licensed club goes up instead. This applies to **AI clubs too** — they get a simple building rule in `prepare()` alongside their existing transfer logic, so rivals can also be refused.
- **Consequence:** "Champions — but the league says no." A front page, a furious coach (`trust` drop), fans split. The feedback is direct and earned.
- **New project types:** `floodlights` (cheap, short, unlocks evening matches = small revenue bonus) and `seating` (convert a terrace stand). Both extend the existing `project()` cost/duration table; `art()` draws them.

This also fixes "the stadium is pointless early": in Division Three you build for the *licence*, not for demand. Later, demand catches up.

### 3.3 Scarcity: in Division Three every pound is a dilemma

- Re-tune Division Three so a passive club roughly **breaks even** (not +£60k/season). Away weeks already cost `weeklyWage()+3`; lower the starting Div 3 sponsor or add ground upkeep per stand.
- Make the *trade-off* visible before committing: the existing `canSpend()` buffer becomes a Monday line — "After this: £X buffer, Y weeks of wages."
- One big decision per season-phase is plenty: a striker *or* floodlights *or* the academy.
- Constitution check: no automatic borrowing. A loan from the local bank can be a *proposal* the chairman consents to, with repayments in the ledger (`finance()`).

### 3.4 The ground is the scoreboard

- `art()` already draws four stands, training pitches and the academy. Add: floodlights, a clubhouse, a seated stand roof, and **crowd fill on match day** (attendance ÷ capacity per stand).
- Season end: **"Then and now"** — `clubSnapshot()` already stores the season start; the yearbook (`S.history`) gets the first-season picture next to the current one.
- First-use moments: first evening match under the lights, first sell-out (attendance = `usableSeats()`), first match in the new stand. Each produces one Northport Post front page — once.

### 3.5 People who grow with the club — or can't

The emotional core. Three small additions to existing objects:

| Field | On | Used for |
|---|---|---|
| `origin: 'local'` | `makePlayer()` (some of the starting squad and all academy graduates) | Fans react more to local players; selling one costs supporters |
| `job` | `makePlayer()` in Division Three | Part-time availability; "turn him full-time?" decision on promotion |
| `seasons` (loyalty) | players and staff | Story trigger; club legend status in the yearbook |

**Story trigger (the ceiling):** after promotion, `seasonEnd()` compares each long-serving player's `roleSkill()` and the coach's `ability` with the new tier average. If clearly below, the chairman gets **one** decision — not a chore:

- *Player:* keep him in the squad, let him go with a farewell match, or offer him a staff role (`makeStaff()` exists; he becomes youth coach or scout with his network).
- *Coach:* keep the man who built the club, bring in an assistant above him, or part ways.

This is chairman judgement that no assistant can take: loyalty vs ambition. Use the existing scout **Len Harper** (named in `newGame()`) as the first long-serving character.

### 3.6 Real stakes, even at the bottom

Give Division Three a floor. Period-appropriate for 1996 and fits the licence theme:

- **Re-election vote:** finishing last in Division Three triggers a vote by the other clubs. Their vote depends on ground (licence status), finances and supporters — so building helps you survive, not only climb. Losing the vote = game over for that career (with a yearbook ending), or a reset one level lower if a deeper tier is added later.
- **Supporter patience:** existing `c.fans` and `c.trust` drive this. Low trust makes the local sponsor walk (`sponsor` drops) — real money, real consequence.
- **"Pressure on the coach" must resolve:** today it can sit open for weeks. After N weeks the coach either recovers (results) or the chairman must act, or the coach resigns.

### 3.7 Milestones and a rival

- **Milestone register** (new list in state, filled from existing events): first win, first clean sheet, first sell-out, first floodlit match, first academy debut (already detected via `seniorPath.debut`), first player sold at a profit, first promotion, first season in the black. Each: one front page, one yearbook line. Never repeated.
- **Rival:** pick the nearest club by name/region at `newGame()`; head-to-head record from `S.archive`; derby week gets a preview line and a bigger gate. The rival is an AI club that *also* builds and buys, so it can overtake you — or be refused its licence.

## 4. What a week and a season feel like

**A Monday in season 2, Division Three:**

> The new east stand is 60% done; the away end is closed and Saturday's gate will be down.
> Len Harper has seen a 19-year-old electrician at a county side — an unpaid trial would cost nothing.
> Licence check: capacity ✔ after the stand · floodlights ✘ · full-time coach ✘. We are 2nd.
> The butcher will renew his sponsorship only if ticket prices stay at £12.
> Saturday: home to Harbour Town, our rivals. 2,100 expected.

Every line is something already running or a real choice; nothing is a mandatory click. *Next week* is pressed because the player wants to see the stand open, the trial, the derby.

**Season arc (illustrative, not scripted):**

| Phase | Division Three focus |
|---|---|
| Preseason | Ambition + licence plan: go for promotion this year, or build first |
| Opening rounds | Assess the squad; trials of locals |
| Midseason | Licence check if in the race; build-or-buy decision with a deadline |
| Run-in | Promotion race; works must finish before the last round |
| Season end | Promotion (or refusal), ceiling decisions for loyal players, then-and-now |

This gives the season phases in `seasonStage()` real content, which the assessment (§4 D) marks as the weakest loop.

## 5. Delegate the chores first

Before adding anything, remove the routine. Extend the existing `authority: 'delegate'` (today only used by the scout) to the coach for **contract renewals within the wage budget**. They are then reported ("Coach renewed J. Fletcher, +£0.3k/w") instead of blocking Saturday. Only renewals outside the mandate, star players and staff contracts escalate to the chairman. This is a precondition: new decisions only feel meaningful if the old chores are gone.

## 6. Minimum viable version and build order

| Step | Change | Reason |
|---|---|---|
| 1 | Delegate routine contract renewals (§5) | Clears room for real decisions; small change |
| 2 | Division Three economics to ~break-even + visible buffer line (§3.3) | Without scarcity nothing else matters |
| 3 | Licence for Division Two with floodlights as new project (§3.2) | The core mechanism: links football and building |
| 4 | Milestone register + then-and-now (§3.4, §3.7) | Cheap; makes progress felt and shareable |
| 5 | Local origin + ceiling decision at promotion (§3.5) | Emotional core; needs a promotion to exist first |
| 6 | Re-election floor + rival (§3.6, §3.7) | Stakes for clubs that do not climb |
| Later | Full eras with locked verbs (§3.1) | Biggest change; do after 1–5 prove fun |

### Acceptance tests (to run when implemented)

- **Passive vs active:** on equal seeds, a passive club in Division Three ends roughly level on cash and does **not** get promoted within three seasons without building; a club that builds for the licence and recruits can.
- **Licence refusal happens and is understood:** force a seed where we win the league without floodlights; the refusal, the promoted substitute and the reason are visible on one screen.
- **AI clubs obey the same licence;** at least one AI refusal appears over 10 simulated seasons.
- **No chore regression:** count blocking decisions per season before/after step 1; target: fewer, and each one a real trade-off.
- **Milestones fire once** and survive save/load (`VERSION` bump with migration).
- **Phone-size play session** answering the four charter §6 questions; log boredom and confusion, not only errors.

## 7. Risks

- **Management overhead:** licence + eras + loyalty can become a checklist. Keep 3–4 requirements per tier and one ceiling decision per promotion.
- **Too punishing:** a licence refusal after a great season can feel unfair. Mitigate with early, repeated visibility (midseason card) and a clear path (one season to fix it).
- **Balance drift:** tightening Division Three money may make `cash<0` failure common. Tune with seeded batch runs before human play.
- **Save compatibility:** new fields need a migration under `VERSION`.

## 8. Sources

Competitor and real-world evidence (desk research, not playtested):

- [Football Chairman Pro — App Store](https://apps.apple.com/us/app/football-chairman-pro/id992140496) · [Football Chairman Pro 2 — Google Play](https://play.google.com/store/apps/details?id=com.undergroundcreative.footballchairmanpro2) · [football-chairman.com](https://www.football-chairman.com/)
- [Pocket League Story — Kairosoft wiki](https://kairosoft.wiki.gg/wiki/Pocket_League_Story) · [Beginner's guide — Pocket Gamer](https://www.pocketgamer.com/pocket-league-story/a-beginners-guide-to-kairosofts-football-manage-em-up-pocket-league-story)
- [Club Soccer Director 2022 — App Store](https://apps.apple.com/app/id1541595611) · [Club Soccer Director PRO 2020 review — Goomba Stomp](https://goombastomp.com/club-soccer-director-pro-2020-review/)
- Football Manager: [How SI should make amateur management harder](https://fmprojects.substack.com/p/how-sports-interactive-should-make) · [Minimum stadium requirement — SI forum](https://community.sports-interactive.com/forums/topic/552821-minimum-stadium-requirement/) · [Stadium rules change — SI forum](https://community.sports-interactive.com/forums/topic/576456-stadium-rules-change/) · [Board requests — FM Scout](https://www.fmscout.com/q-3465-How-helpful-are-your-Board.html) · [FM26 board request guide — sortitoutsi](https://sortitoutsi.net/content/76366/fm26-guide-how-to-make-a-board-request)
- Real ground grading: [FA Stadium accreditation criteria 2025/26](https://www.thefa.com/-/media/thefacom-new/files/get-involved/2025/oct2025/stadium-accreditation-criteria-2025-26.ashx) · [Step 7 promotion criteria explained — NWCFL](https://www.nwcfl.com/news-articles.php?id=7851) · [Are ground grading rules too tough?](https://footballwritingblog.substack.com/p/freebie-friday-are-ground-grading) · [SGSA — Football League capacity requirements](https://sgsa.org.uk/football-league-capacity-requirements/)
- Whistle1 and President FC: see the reference loops in the [fresh-eyes assessment §2](GAMEPLAY_ASSESSMENT_FRESH_EYES.md); not re-verified here.

## 9. Implementation record (11 December 2026)

Owner instruction: build the whole proposal as one playable game rather than step by step. Built on the existing engine, state and screens; no new parallel systems; save `VERSION` unchanged (new fields default safely on old saves).

### What was built

| Proposal | In the game |
|---|---|
| §5 Delegate chores | Coach renews or releases expiring player contracts himself, with a reason in the post. Only "wants to keep him, wage budget full" reaches the chairman. Toggle on the coach's page; overrule from the player profile costs coach trust. Staff contracts stay with the chairman. |
| §3.3 Scarcity | Ground upkeep (capacity ÷ 2,000 per week) for every club; Monday desk shows weeks of costs covered and warns below 8 weeks. |
| §3.2 Licence | Division Two: 4,000 capacity, floodlights, head coach. Division One: 7,000, a seated stand, training level 2, academy. Licence card on the Club screen; Monday "title race but no licence" warning. At season end the best licensed club in the top three goes up; refused champions get a front page, coach trust −10, supporters −120. AI clubs build towards the licence and can be refused too. |
| New projects | Floodlights (£40k, 2 weeks, +£2k per home match) and seating (£60k, 3 weeks, −300 capacity per stand). Drawn on the campus: pylons, red seated stands. |
| §3.4 Ground as scoreboard | "Since 1996 · then → now" on the season end, club history and game-over screens. |
| §3.5 Loyalty and ceiling | Local origin for part of the first squad and every academy graduate; seasons served. After promotion: one decision on the most loyal player below the new level (keep / farewell match / staff role) and, if needed, on the coach (back him / review employment). Selling a local player costs supporters. |
| §3.6 Stakes | Re-election vote when bottom of Division Three; first vote is lenient, patience runs out with repeats and recovers after a mid-table season. Losing the vote ends the career. "Pressure on the coach" now resolves after 4 weeks (recovers or resigns). Sponsor cuts the deal when supporter trust is low. |
| §3.7 Milestones and rival | Once-only ★ front pages (first win, clean sheet, full house, under the lights, derby win, academy debut, licence, promotion, champions refused, in the black, farewell). Rival club with DERBY label and 30% bigger gate; new rival after changing division. |
| Bug fixed on the way | A squad could fall below 11 players when contracts ran out without a coach; departures now stop at 13. |

### Tests actually run

**Seeded simulations** (direct engine calls, 6 seeds × 8 seasons per strategy, best affordable coach, sells players when cash < £150k):

| Strategy | Outcome |
|---|---|
| Passive (never builds or buys) | Wins Division Three repeatedly but stays there in all 6 seeds — "Champions, refused" every time. Cash piles up (£420–900k). |
| Builder (builds every missing licence item at once) | Promoted in 5/6, then 3/6 bankrupt after spending on Division One requirements too early. |
| Recruiting chairman (scouts and buys to the buffer) | Promoted in 6/6; 4/6 bankrupt — overreach. |
| Prudent (buys/builds only above £120–180k cash) | Promoted in 6/6; one seed reached Division One; 1/6 bankrupt. |

Before the tuning, an unfair sim (cheapest coach, never re-hiring) showed the first re-election vote was too harsh and AI clubs built too slowly; both were tuned.

**Targeted checks:** coach release + profile overrule (trust 70→66); escalation when the wage budget is full; champion without licence stays down; promotion with ceiling dossier and its three options; staff-role refusal when no post is free; lost vote → game-over screen. No page errors.

**Phone-size play (390×844):** bot playthrough of 2+ seasons with no errors; blocking decisions on the same seed fell from 20 (before) to 4 in the first 2 seasons. Screenshots checked for the Monday desk with licence warning, Club screen with licence card, floodlights project with now/proposed art, season end with then-and-now and milestones, and the post.

### Inbox model (added on owner request)

The game had a "Club post" news list and separate dossiers, with no sender, no read state that mattered and no difference between "for your information" and "you must act". Now one inbox, as in FM Mobile and President FC:

- every message has a sender (head coach, chief scout, data analyst, youth coach, club secretary, Northport Post, The League, the terraces), shown with the staff portrait and name;
- tags: REPLY BY SAT (blocks Saturday, as before), NEEDS YOU (open decision), DOSSIER (work in progress), MILESTONE;
- filters All / Needs you / Unread, unread dots and Mark all read;
- opening a message goes to the right place: the deadline screen, the dossier, or the letter with a Respond / Open dossier button;
- the Monday desk link reads "Inbox · N need you" or "Inbox · N new";
- match reports are marked read automatically (already seen on the result screen), so the inbox highlights what matters.

No new mandatory clicks: only due decisions block Saturday, as before. Tested: inbox counts, Needs-you → dossier, deadline → deadline screen, FYI → letter, mark all read; 2-season phone-size bot run with no page errors.

### Not done / open

- Full eras with locked verbs (§3.1): only the era label on the Club screen.
- No human playtest: appeal, pacing and whether the licence feels fair are untested with people.
- Passive Division Three title wins with a strong coach suggest Division Three may be too easy once you have the best coach; not tuned here.
- Crowd fill on match day art and part-time player jobs not built.

## 10. Club departments (build the club, not just the ground)

**Problem:** club development was three loose projects (training, academy, stadium) with no head, no visible effect and no reason to build in a particular order.

**Benchmark (what existing games do):**

| Game | Departments / facilities | What we take |
|---|---|---|
| Football Manager | Training, youth and data-analysis facilities, junior coaching, youth recruitment, all upgraded through the board | A department has a level *and* a person who runs it; the board/owner grants it, staff use it |
| Top Eleven | Stadium, training, medical (Treatment Wing), youth academy, parking, utilities, with a level and visible effect per facility | Every level shows a concrete number (injury risk, recovery) before you pay |
| Club Soccer Director | Stadium, fitness, medical, training, youth, shops | Commercial building as a separate source of income |
| Football Chairman Pro | Facility upgrades as the chairman's main lever | The owner builds; he does not coach |

**What is in the game now:**
- **Five departments,** each with a head and levels:

  | Department | Head | Effect |
  |---|---|---|
  | Training ground | coach | fitness and development |
  | Medical room | physio | injury risk, early return, recovery |
  | Youth academy | head of youth | — |
  | Scouting network | scout | more candidates, sharper estimates |
  | Clubhouse & shop | commercial manager | income per home match, sponsor bonus |

- **Division gating:** each division you climb unlocks one more level, so the climb opens up the club. Per level the game shows cost, build time, running cost and "cash after".
- **Heads matter:** a department without its head works at half strength. Physio and commercial manager are new staff roles with their own talk screen.
- **Heads raise proposals:** the head raises a proposal on their own, from a real trigger, at most once per season per department:
  - physio: injuries piling up
  - commercial manager: crowds of 2,000 or more
  - coach: fitness below 84%
  - head of youth: a top prospect
  - scout: a dry search

  The president decides; a proposal expires after six weeks. This is not an approval queue.
- **One works site at a time** (the existing `project()`), with running costs counted in the weekly costs.
- The campus art shows what has been built.

**Simulation (4 seasons, seeds 11/22/33/44, passive vs building departments):**

| Strategy | Injuries | Cash after 4 seasons |
|---|---|---|
| Passive | 14–23 | £380k–£607k |
| Departments | 10–13 | £237k–£509k |

Points per season are mixed: one seed better, one worse. Departments are therefore an investment with a clear effect on availability, but no guaranteed points machine. That is intended: real choice, not a mandatory upgrade path. **Open:** the payoff from the training ground on results is weakly measurable over 4 seasons. If play-testers do not feel it, strengthen the effect.

**Regression:**
- UI bot (seed 424242, 60 steps): 0 errors.
- Unit checks (release, overrule, escalation, licence, vote): passed.
- Inbox test: passed.
- Department screenshots at 390×844: no page errors.

## 11. Doing things per department: policy and plans

**Problem:** after section 10 a department was only a building with levels. There was nothing to *do* apart from building and hiring.

**Benchmark:**
- In FM you set the training focus and the medical team's risk.
- In Top Eleven you choose training intensity and run events.
- Football Chairman Pro and Club Soccer Director run commercial actions.

**Model (no approval gameplay):**
- **Policy:** the president sets a standing policy per department and the head works that way every week.
- **Plans:** the president launches one-off initiatives. The head carries each one out, and the result depends on the head's ability. The result arrives in the inbox from the head.

**Policies:**

| Department | Choice | Trade-off |
|---|---|---|
| Training | Fitness / Balanced / Development | Fitness gives +4 fitness a week but slower youth progress. Development gives 50% faster youth progress, −3 fitness and +10% injuries. |
| Medical | Cautious / Standard / Rush back | Cautious gives 20% fewer injuries but absences last a week longer. Rush back gives a 30% chance a week of an early return but 15% more injuries. |
| Academy | Local / County | Local brings in supporters with each intake. County gives prospects about 4 points better at £0.8k a week. |
| Scouting | Bargains / Best fit / Young / Proven | Changes which players come out of a search. |
| Clubhouse | Family / Standard / Premium | Family gives 30% less bar income but more supporters each home game. Premium gives 30% more income but some supporters stay away. |

**Plans** (one plan per department at a time, each with a cooldown):

| Plan | Department | Cost and duration | Requirements | Result |
|---|---|---|---|---|
| Friendly against a bigger club | Training | — | — | Gate money, development for young players, fitness −6, 20% chance of a knock |
| Fitness screening | Medical | £4k | physio | Injury risk 10–35% lower for 8 weeks, depending on the physio |
| Open trial day | Academy | £2k, 2 weeks | — | New prospect with a chance of a gem; the weakest prospect leaves if the academy is full |
| Scouting trip | Scouting | £4k, 3 weeks | — | A free agent for our weakest line, quality depending on the scout; sign within 3 weeks or he leaves |
| Community day | Clubhouse | free | — | Supporters |
| Race night | Clubhouse | £2k | clubhouse | Income depending on supporters, level and manager |
| Sponsors' evening | Clubhouse | £3k | — | Chance of +£1k a week for the rest of the season |

**Feedback:**
- Every department screen shows a "This season" panel: skill points, injuries and early returns, bar income, event income, supporters won.
- The club list shows a running plan with a ▸ marker.

**Simulation (4 seasons, seeds 11/22/33/44):**

| Strategy | Points per season | Injuries | Cash | Supporters |
|---|---|---|---|---|
| Passive | 14–40 | 12–15 | £364k–£604k | 3,467–4,677 |
| Building departments | 19–39 | 9–13 | £270k–£485k | 3,829–4,567 |
| Departments + plans (29–41 plans) | 24–36 | 7–17 | £320k–£629k | 5,225–6,177 |

Plans give about 25–35% more supporters and more stable results, with no runaway advantage.

**Regression:**
- UI bot (seed 424242): 0 errors.
- Unit checks, inbox test and the 8-season simulation: 0 page errors.
- Functional test: all seven plans start and return their result from the right sender; policies change through the real UI buttons; signing a free agent works.

## 12. Recruitment: technical director, scouting and transfer windows

**Problem (play-test feedback):** "Give the scout a brief: MID search, up to £35k / £60k / £90k". The president did a chief scout's job: a budget per search, comparing reports, bidding and handling counter-offers by hand. No club works like that, and it was approval gameplay.

**Benchmark:**
- **Football Manager 26/27:**
  - The Recruitment Hub (powered by TransferRoom): the director of football filters and recommends; scouts deliver reports continuously.
  - Recruitment focuses by position, role, age and price.
  - Scout reports show tactical fit and sell-on fees.
  - FM27 patch 27.2: the scouting range is capped by budget.
  - Guides: reports lose accuracy, so refresh them every window.
- **Real club (technical director / sporting director model):**
  - The head coach runs the squad; the technical director runs recruitment and transfers; the chief scout leads the scouting team.
  - The process: squad-depth analysis and a succession plan per position → data screening (long list) → live/video scouting (shortlist) → recommendation → negotiation by the technical director within the financial envelope the board sets.
  - Recruitment is window-bound.
  - Lower-league reality: most signings are free transfers, and the wage budget is the real limit.

**What is in the game now:**

| Layer | Who | What happens |
|---|---|---|
| Squad plan | Technical director/coach | Per position line: number of players vs places, starters vs division average, expiring contracts, players aged 32+ → Covered / Thin / Weak / Urgent. The coach's performance review flags a line. The president can mark a line *priority* or *no signing*. |
| Data screening | Data analyst | Adds names to the list each week (2–4), with low knowledge and a wide range. |
| Live scouting | Chief scout | 1–3 viewings a week (network plus scouting-network level); knowledge +16–34% per viewing; the estimate narrows towards the truth. Recommendation from 55% knowledge. Grades: A (would start) / B (competes / grows into a starter) / C (squad depth) / D (not for us). Below 55% shows "?" and an early impression. Knowledge decays 20% every season. Scouts work within the financial parameters: they look mainly for names that fit the budget and wage room, and in summer first for players without a club. |
| Scouting range (scouting department policy) | President | Local (own division, sharper viewings) / Regional / National (all divisions, the scout hunts for free agents, +£1k a week). |
| Policy | President | Transfer budget per window (with the technical director's advice), wage room for new players (with wages vs average income), profile (Ready now / Young / Bargains / Local), who makes the bids (technical director or the president). |
| Negotiation | Technical director | During the window the technical director bids on the best candidate per open priority line, within budget, profile and wage room. He accepts counter-offers up to his limit and walks away above it. For a grade-A target above budget he asks once for more budget. That is the only decision that comes to the president. |
| Selling club and player | The world | Asking price is market value × 1.4 if the player is a starter for them, × 1.1 if they play in a higher division. A starter is not for sale below 90% of the asking price. A player from a higher division with ambition > 75 refuses unless the wage is 40% higher. A target sold elsewhere during talks means the deal is off. |
| Transfer windows | — | Summer: pre-season to round 4. Winter: rounds 7–9. Bids are only possible during the window; free agents can be signed any time. On the last day talks are completed (deadline day). |
| Free-agent market | The world | Every summer each club releases 1–2 players (a weak one, sometimes a veteran). Free agents disappear 5–10% a week. Scouting trips and the national range find extra ones. |
| President levers | President | "Make him our top target" (the technical director prioritises him, limit up to 130% of value), "Call their chairman" (−10% on the asking price), "Watch him again", drop from the list. Without a technical director (or with "I decide") the president bids himself (Low / Fair / Strong) and decides on counter-offers. |
| Characters | — | Each technical director has a philosophy (ready now / young / bargains) that becomes the default profile when he is hired. The coach reacts to signings: a new starter gives trust +3, a young project gives −1. |

**Removed:** the "Give the scout a brief" screen, budget per search, "Search by position", scout autonomy toggle. The coach's performance review now offers "Make defenders the recruitment priority" instead of a scout brief.

**Simulation (5 seasons, seeds 11–66, sensible president: budget per the technical director's advice, extra wage room only when income allows):**
- Passive play (no technical director): 0 signings, about 31 points per season, £420k–£565k cash.
- With a technical director: 1–3 signings (mostly free agents and one paid transfer), about 31 points per season, £256k–£499k cash.

Recruitment alone does not make a club better without income. The wage budget is the limiting factor, which is the deliberate lower-league reality. Earlier debugging showed that a president who raises the wage budget above income bleeds about £20k a week; the screen now shows that in red.

**Regression:**
- Functional tests:
  - Technical director cycle (bid → counter → signing, budget request, talks collapse, beaten to the deal, window shut, deadline-day deal).
  - President cycle (own bid → counter-offer as a needs-you dossier → pay → signing).
  - Coach review → priority.
- UI bot: 0 errors.
- 8-season sim: 0 page errors.

The reckless "chairman" sim strategy goes bankrupt often; with recruitment switched off it is equally variable (1–2 of 6 survive), so this is variance, not a recruitment cost.

## 13. Outgoing transfers and contracts

**Problem:** every bid for our player was a case the president had to answer before Saturday. Every staff contract came to the president.

**Benchmark:**
- FM: the director of football handles transfers in and out and contract talks; key attributes are judging ability and negotiating.
- Real clubs: the sporting director manages outgoing deals and renewals within the board's financial parameters. Clubs work with a squad model and a wage cap, and plan two to three seasons ahead (Halifax, Sunderland, Blackpool, Walsall in the press).

**Model:**
- **Player status**, set every week by the technical director (or by the coach when there is no technical director):
  - *Key player*: a starter at or above division level.
  - *Squad*.
  - *For sale*: two or more players deeper than needed, or a non-starter aged 32+.

  The president can pin a status on the player profile ("Let the staff decide" undoes it).
- **Sell policy (president):** Keep the core / Fair price / Everyone has a price. Multipliers on market value per status:

  | Policy | Key player | Squad | For sale |
  |---|---|---|---|
  | Keep the core | ∞ | 1.2 | 0.8 |
  | Fair price | 1.5 | 1.0 | 0.7 |
  | Everyone has a price | 1.2 | 0.85 | 0.6 |

  A further choice: sale money to the bank, or half to the transfer budget.
- **Incoming bids:**
  - The technical director accepts at or above the price.
  - He asks for more when the bid is within 80% of the price; 55% chance they pay.
  - He rejects below that.
  - Under "Keep the core", an offer of at least 2× value for a key player is the only bid that comes to the president.
  - Squad of 16 or fewer: nothing is sold.
  - Without a technical director, or with "I decide": the old case flow, where the president decides.
- **The world acts:**
  - During the window, clubs from a higher division try to poach our best players (12% chance a week, 130–180% of value).
  - The technical director actively shops listed players (20% chance a week per player).
  - Selling a starter costs coach trust (−3, or −6 for a key player).
- **Player contracts:** with a technical director he decides renewals instead of the coach. Status-based: listed players are not renewed; key players get +£0.6k a week, others +£0.3k. Only when the wage budget is full does a key renewal come to the president.
- **Staff contracts:** the secretary renews everyone automatically, with an inbox note, except the head coach and the technical director (the board's own appointments).

**Tests:**
- `saletest`:
  - Key-player bid under "keep" → turned down.
  - 2.2× value → president decides.
  - "Fair" key-player bid at 1.2× → turned down.
  - Squad player at 1.05× → sold.
  - The technical director renews a key player.
  - The secretary renews the scout; the coach's contract still comes to the president.
  - The status card on the profile works.
  - Over 8 weeks: a poach attempt turned down, a listed player sold, 0 page errors.
- UI bot, unit checks and inbox test: 0 errors.

## 14. Head coach: autonomy, evaluation and the board

**Problem:**
- The president could tell the coach to "trial a new approach", choosing tactics for him.
- Every coach analysis was a dossier that needed a decision.
- The pressure dossier only offered "Back the coach".

**Benchmark:**
- FM: the board sets expectations and judges the manager on them.
- Real clubs (Spencer Stuart, Hudl/Association of Sporting Directors, ESPN):
  - The CEO, the sporting director and the head coach form the key triangle.
  - The board intervenes only when someone steps out of line and otherwise trusts the experts.
  - Coaches are judged on results relative to resources, on the football they play and on in-game decisions, against defined KPIs.
  - Succession planning matters.

**Model:**
- **The coach decides on tactics himself.** His analysis arrives in the inbox as an FYI. If the problem is defence or chance creation, he switches shape and style himself (35% chance plus ability). He flags the weak line to recruitment.
- **Evaluation (KPIs)** on the coach's talk screen and in every coach dossier:
  - season target;
  - points per game over the last 5;
  - xG difference over the last 5;
  - young players improved;
  - supporters;
  - U22 starts under the youth mandate.
- **Pressure** (three defeats in the last four): the board meets. The dossier names the KPIs that fall short. Three real choices:
  - **Full backing.**
  - **Set a target:** 6 points from 4 matches (8 under "Push for promotion"). The coach loses 5 trust. If he misses it, he leaves by mutual consent, costing 4 weeks' wages, and a caretaker takes over.
  - **Part ways.**
- **The coach has his own interests:**
  - If things go well (trust ≥ 75, target met, contract ≤ 16 weeks left), he asks for a new deal. Saying no costs trust.
  - With a top-two place from round 6, a club from a higher division can approach him. The choices: a raise (60% plus trust chance he stays), let him go for compensation of 10 weeks' wages, or refuse to talk (−10 trust). No answer within 2 weeks also costs trust.

**Tests:**
- `coachtest`:
  - Pressure dossier with KPI evaluation and three choices.
  - Target missed → coach leaves with compensation.
  - Contract request → extended to 84 weeks.
  - Approach from a higher division → raise → he stays.
  - The coach's analysis is no longer a dossier but an FYI.
  - 0 page errors.
- UI bot, unit checks, sales test and inbox test: 0 errors.

## 15. Youth academy: pathway, retained list and loans

**Problem:**
- The academy was a list of kids.
- After five youth matches a dossier asked the president to "review the pathway".
- Every senior contract was a manual click.
- There was no potential, no intake day, no loans, and the kids just disappeared at 20.

**Benchmark:**
- FM26:
  - Youth facilities, junior coaching and youth recruitment shape the intake.
  - The head of youth development produces it and judges potential.
  - There is an intake preview before intake day.
- Real academies (English EFL/Premier League):
  - The staff decide jointly on retain/release.
  - The club publishes a retained list every summer: professional contract, another year, or released.
  - Loans are used to give young professionals games.
  - Few scholars make it, which the PFA brochure and Frontiers research document.

**Model:**
- **Potential:** every prospect has a hidden ceiling.
  - Development slows as a player nears his ceiling, for youth and for young first-team players alike.
  - The head of youth estimates potential (★1–5) relative to our starters *at the same position*. The estimate is less accurate if his ability is low.
- **Pathway, your policy:**

  | Policy | Senior contract from | Level needed (vs our starters at his position) | Selection bonus |
  |---|---|---|---|
  | Patient | 18 | −2 | none |
  | Balanced | 17 | −5 | small |
  | Fast track | 16 | −9, or ★4+ potential | larger |

  - Under fast track, graduates also grow 30% faster in the first team.
  - The coach reacts: if he has a low development score he loses trust and grumbles; if his score is high he welcomes it.
- **The head of youth acts on his own:**
  - He promotes when a prospect meets the pathway's bar, at most once every 3 weeks.
  - He does not promote when the squad is full (22) or when there is no cash buffer (canSpend plus 6 weeks of costs). In that case he tells you why.
- **Loans (policy on/off):**
  - In the windows, players aged ≤ 21 who are not playing go out on loan, at most 2 at a time. They go to a non-league side, or to the division below.
  - The borrowing club pays the wages. The player plays, develops and reports every 4 weeks.
  - In an injury crisis (fewer than 13 fit players) he is recalled automatically. The president can recall him at any time.
- **Calendar:**
  - Week 10: intake preview (thin/ordinary/promising/golden). This sets the strength of next summer's intake.
  - Week 12: draft retained list.
  - End of season: retained list published (contract / another year / released).
  - Intake day: the new class, with the best prospect named.
- **President, proactively:**
  - Sign a player to a senior contract yourself.
  - "Keep him another year".
  - Release.
  - Send a young player on loan, or recall him.
- **AI clubs** promote prospects who are better than their weakest player at that position. The rest are released.

**Tests:**
- `yatest`: covered intake, the academy screen, the assessment card, promotion by the head of youth, a loan cycle and recall, the coach's reaction to fast track, the intake preview and release. 0 page errors.
- `yasim` (5 seasons, 4 seeds, passive president with a head of youth):

  | Policy | Graduates | Their rating |
  |---|---|---|
  | Patient | 1–4 | 58–70 |
  | Balanced | 2–7 | 57–67 |
  | Fast track | 5–8 (plus 8–10 loans) | 50–66 |

  - Fast track gives more graduates, but weaker, and more of them on the payroll.
  - In seed 44 the passive president went bankrupt under fast track: wages of £33k a week against £17k of income, with no technical director to sell players.
  - This is a real consequence of the choice, not a bug. The cash buffer for the head of youth limits it.

## 16. Finance & governance: budget, policy, finance officer, annual meeting

**Problem:**
- The accounts screen was a weekly ledger with a "+£3k headroom" button.
- Nobody warned you ahead of time, nobody cut costs, and there was no budget.
- The members had no say.

**Benchmark:**
- FM26/27: wage and transfer budgets, a board that looks at finances and results, and board confidence.
- EFL: the Salary Cost Management Protocol caps player wages at a percentage of turnover (League Two 50%). UEFA advises a 70% wage ratio.
- Real lower-league clubs work from a season budget with a cash-flow forecast.

**Model:**
- **Season forecast** (accounts screen):
  - expected income (home gates × home matches left, sponsor, win bonuses) against costs;
  - end-of-season balance compared with your reserve;
  - result of a normal week and how many weeks the cash lasts;
  - player wages as a share of turnover, with a red warning above 70%.
- **Financial policy, your call:**
  - Spend to grow keeps 2 weeks of costs in reserve, Balanced 6 weeks, Prudent 12 weeks.
  - This reserve feeds `canSpend`, so every member of staff respects it automatically: the technical director, head of youth, plans and hiring.
- **Finance officer** (new staff role) acts when the forecast falls below the reserve or the cash lasts under 8 weeks. He acts at most once every 4 weeks, and every measure is explained:
  - freezes the wage budget;
  - sets the transfer budget to zero;
  - asks the technical director to sell the highest-paid non-key player;
  - moves us from "Spend" to "Balanced".
  - Ticket prices, sponsors and fundraisers stay with the president.
  - Without a finance officer the secretary only warns.
  - If we are ahead of budget, he reports in week 6 how much room there is to invest.
- **Season budget** at the start of each season, as an inbox item.
- **Annual meeting (AGM)** at season end:
  - The members vote on the president, based on supporters' trust, the season result (profit or loss) and the target.
  - Below 50% means game over ("The members voted you out").
  - From week 8, a trust level below 45% triggers a warning from the terraces.

**Tests:**
- `fintest`:
  - Forecast and season budget.
  - The prudent policy blocks spending.
  - Without a finance officer: only a warning.
  - With a finance officer: 4 measures (wage freeze, transfer budget to zero, sale request, policy to balanced).
  - Accounts screen and talk screen.
  - The AGM passes at 97% and fails at 48%, ending on the game-over screen.
  - 0 page errors.

## 17. Commercial, ticketing and analysis

**Problem:**
- The sponsor was an automatic formula.
- Ticketing was a single price.
- The analyst did nothing every week unless the president commissioned an investigation.

**Benchmark:**
- Lower-league clubs sign shirt sponsors for one to three seasons, sometimes with performance bonuses.
- Season tickets are sold in the summer and are the main early cash flow.
- Match analysts (FM: the opposition report) prepare every opponent. The coach decides whether to follow the advice.
- The analysis department chooses a focus: first team, recruitment data or performance/load.

**Model:**
- **Sponsor tender** (each summer when the deal ends):
  - The commercial manager collects three offers:
    - long and fixed (3 seasons);
    - best value (1 season);
    - lower base with £2k per win and £40k for promotion (2 seasons).
  - He chooses according to your **sponsor policy** (Security / Best value / Upside).
  - Without a commercial manager the secretary renews a single offer.
  - A long deal fixes the amount, even if the club grows.
- **Season tickets:**
  - Sold every summer at your discount (full price / 15% / 30%).
  - More discount means more holders: cash in the bank now and a guaranteed crowd, but they do not pay at the gate.
  - Trust and promotion also increase sales.
- **Analyst focus, your call:**
  - **Opponents:** a weekly opponent report (weakest unit, the player to watch, a plan). The coach follows it with a 50% chance plus ability/200. That gives a matchday boost and a shape or style for that match.
  - **Recruitment:** full data screening for the scouts. This was the previous behaviour; under the other focuses it is 1 name a week.
  - **Player load:** 20% lower injury risk.
- **Not built:** matchday operations (stewarding, safety). The existing attendance, gate and bar income already cover this; a separate system adds no decision.

**Tests:**
- `comtest`:
  - Opponent report on the preview screen.
  - Focus switch to player load (injury risk 0.022 → 0.0176).
  - Sponsor tender with three offers, chosen according to the policy.
  - 487 season tickets at 15% off (£34.8k up front).
  - The holders are not counted again at the gate.
  - Commercial card on the department screen.
  - 0 page errors.

### Regression after sections 15–17

- **UI bot** (seeds 424242 and 777, 60 steps): 0 page errors.
- **Engine tests:** unit2, inboxtest, saletest, coachtest, acttest, rectest2, yatest, fintest and comtest all ran with 0 errors.
- **Strategy simulation** (`sim.js`, 6 seeds × 8 seasons):

  | Strategy | Survived | Previous run |
  |---|---|---|
  | Passive | 6/6 (more cash than before, £374k–£815k) | 6/6 |
  | Builder | 1/6 | 1/6 |
  | Chairman | 1/6 | 2/6 |

  - The failures are almost all cash failures by bots that build blindly and let wages exceed income. They do not use the forecast, the finance officer or the policy.
  - In an earlier run one builder seed was voted out at the AGM with £315k in the bank, because of low trust, a loss-making season and a missed target.
  - The spread between runs is large (builder 0–3/6).
- **Not done:** the phone-size play-test by a human. The four play-test answers of the charter (§6) are still open.

## 18. The members: blocs, credibility, promises and votes

Built from [PRESIDENTIAL_MANDATE_TRUST_DESIGN.md](PRESIDENTIAL_MANDATE_TRUST_DESIGN.md) and the recommendations in [PRESIDENTIAL_MANDATE_REVIEW.md](PRESIDENTIAL_MANDATE_REVIEW.md). It replaces the old annual meeting, which was one formula with a random term.

### 18.1 Problem

The old annual meeting turned `trust`, profit and the season target into one percentage, with ±4% noise. The player could not see who was unhappy or why. Nothing during the season let them change the vote, and a president who never made a choice was judged the same way as one who made choices and lost.

### 18.2 Model

**Prerequisite: one commitment ledger.** `reserved(c)` now counts:
- open transfer talks (the larger of the bid and the limit);
- a project waiting for a members' vote.

The technical director's spare cash, the payment check, staff initiatives and the budget advice (`recAdvice`) all use `finReserve` plus `reserved`. Two departments can no longer spend the same money.

**Finance officer proposes.** When the forecast goes negative under *Spend to grow*, the finance officer opens a `fin-policy` case: *Move to Balanced* or *Keep spending*. He no longer switches the policy himself. If you do not answer within 3 weeks, the policy stays as it is.

**Four blocs.** Each bloc has a share of the vote and a mood from 0 to 100. Every week the mood moves towards a target built from signals in the game, and each bloc shows its two biggest reasons.

| Bloc | Start share | What moves the target | Speed k |
|---|---|---|---|
| The Terrace | 45% | ticket price, local and academy players in the XI, form, favourites sold | .10 (loyal, slow) |
| Promotion Party | 20% | table position against the plan, form, signings, licence while in the top 3, division | .22 (fickle) |
| The Treasurers | 25% | forecast against the reserve, wages as a share of turnover, finance policy | .15 |
| Next Generation | 10% | academy level, graduates' games, training ground, pathway | .15 |

`mood += (target − mood) × k × (1.3 − credibility/100)`.

Shocks use the same damping:
- a signing: Promotion +3;
- a favourite sold (local, academy, or ≥ 3 seasons): Terrace −6;
- a youth promotion: Next Gen +3;
- facility work: Next Gen or Promotion up;
- a ticket change: Terrace ∓2 per £, Treasurers ±0.8 per £, with diminishing returns after repeated changes.

**Credibility** is one value (start 55). High credibility damps bad weeks and makes a speech at the forum work. It goes:
- up when a promise is kept (+8) or after a clear annual-meeting win;
- down when a promise is broken (−10), revised (−3), when you skip the forum (−2), when you are overruled by a motion (−4), or when a project is rejected (−3).

**Manifesto.** After the season plan, and after the very first appointment, you get the screen *Your manifesto*:
- You pick at most 2 promises. Only promises the club can deliver are offered:

  | Promise | Offered when |
  |---|---|
  | No ticket price rise | always |
  | A signing before the winter window | a director or scout is in post and there is spare money |
  | Two academy graduates play | there are enough prospects |
  | End with more money than we start | the forecast allows it |
  | Top three / top half | always |
  | Licence work this season | there is spare money for the missing item |

- Promises set policy defaults. *Black* moves the finance officer from Spend to Balanced. *Grads* moves the youth pathway from Patient to Balanced.
- If you make no promises, Promotion drops 4.

Promises are checked live (a price rise breaks the promise at once; a signing is checked until round 10) and settled at the annual meeting.

**Season events** (cases from the Members' committee):
- **Members' forum** (round 8, only if a bloc is below 45 or a promise is at risk):
  - *Defend the direction*: the weakest bloc rises by +6 if credibility is ≥ 50, otherwise by only +2.
  - *Revise a promise*: honest, and cheaper than breaking it.
  - *Cut tickets by £3*.

  Not attending costs credibility. After the forum, a poll range is visible on the members screen.
- **Motion: back to £12 tickets** (alongside the forum, when tickets are above £12 and the Terrace is unhappy). You can accept it, or let the members vote. If the motion passes, you are overruled.
- **Member vote on big projects** (≥ £100k): `project()` puts the project to the members. The cost is reserved, and the members vote the next week by bloc support. If it is rejected, it is blocked for that season.
- **Censure petition**: starts when a bloc is below 30 and credibility is below 45. Signatures grow every week. At 15%, an extraordinary meeting follows in 2 weeks, and **two thirds** are needed to remove you (`failReason 'censure'`). If you survive, an opposition candidate appears.
- **Opposition candidate**: appears in round 10 if the average mood is below 50 or a bloc is below 35. At the annual meeting, his bloc votes 8 points harsher and turns out 10% more.
- **A club divided** (rounds 4–9): you are in the top 3, the licence is missing an item, and the spare money is just short of the cost. The options are:
  - *Back the coach* (extra transfer money);
  - *Build for promotion* (only when it is affordable);
  - *Compromise*.

  Each option shows its reaction in advance, and six weeks later a follow-up note reports how the groups moved.

**Annual meeting** (`mmAGM`, replacing `agm`). The vote is deterministic:
- turnout = .5 + |mood − 50|/100;
- yes = Σ share × turnout × mood/100 ÷ Σ share × turnout;
- below 50% you are removed.

The inbox report explains who carried you and who voted against, and why, with the promises kept and broken. The planning screen shows the result per bloc as members' votes.

After the vote the electorate shifts for the next season:
- Terrace grows with season-ticket discounts and £12 tickets;
- Promotion grows with promotion and top-3 finishes;
- Treasurers grow with a profit;
- Next Gen grows with the academy and its graduates.

**UI**
- The week screen has a strip with the four blocs and their arrows, the weeks until the annual meeting, and the petition when there is one. It links to **The members** (shares, mood words, reasons, promises, petition, opposition, poll).
- The Members' committee is the sender of all member cases.
- The failure screen has its own text for removal by censure.

### 18.3 Tests

All tests run on the final build (`index.html` in this commit), in headless Chromium.

**Scenario test `mmtest`:** 0 page errors. Checked, in order:

| Check | Result |
|---|---|
| Screen after the first appointment | the manifesto |
| Promises offered (seed 61) | price, signing, top, licence |
| A third promise | refused |
| Ticket rise to £15 with the price promise open | promise broken; credibility 55 → 45; Terrace drops to 44.6 |
| Forum and motion at round 8 | both open; *Defend* closes the forum |
| Motion put to the vote | passes with 56%; tickets go back to £12 |
| Stadium (£100k) | goes to the members; £100k counted in `reserved`; approved next week with 60%; work starts |
| Petition | reaches 17.6%; an extraordinary meeting is scheduled; an opposition candidate appears |
| Forced extraordinary vote | removal (`censure`) with 76%; the failure screen is correct |
| Tally | deterministic: two calls give the same result |
| Finance officer | opens *Proposal: move to Balanced*; the policy stays Spend until *Move to Balanced* |
| Rendering the members, manifesto, week and planning screens | does not change `S.seed` |

**Screenshots** (390×844):
- manifesto, week strip, members screen, *A club divided* and the annual-meeting card on the planning screen;
- *A club divided* → *Back the coach*: the six-week follow-up note arrives.

**Regression:** unit2, inbox, sale, coach, action, recruitment, youth, finance and commercial tests — 0 errors. The finance test's old `agmFail` case now passes, because the vote is no longer based on `trust`.

**UI bot** (seeds 424242 and 777, 150 steps): 0 page errors. Both runs pass the manifesto screen and reach rounds 4–5.

**Strategy simulation** (6 seeds × 8 seasons, `simm.js`). *Leader* = the builder plus a manifesto (black/price/licence), and it answers forums, motions and cases.

| Strategy | Survive | Failures |
|---|---|---|
| Passive | 1/6 | 5 voted out at the annual meeting (seasons 4–8) |
| Blind builder | 2/6 | 3 annual meeting, 1 bankruptcy |
| Chairman bot | 2/6 | 4 annual meeting |
| Leader | 4/6 | 1 annual meeting, 1 bankruptcy |

**Tuning after the first run.** In the first run the passive bot survived 6/6 with 55–63%, and every non-passive failure came in the season after a promotion. So:
- **Expectations:** the first season after promotion expects *stay up*.
- **Promotion Party:** penalises money sitting idle (> £300k above commitments with nothing being built) and three or more seasons in the same division.
- **Credibility:** a kept promise gives +5 (was +8), and credibility above 70 drifts back at the annual meeting. Without this the leader reached 100.

Passive failures now build up over several seasons and are visible on the strip and the members screen, with the reason "Promotion Party voted against: licence not in order" or "… in the bank, nothing being built". Those removals come from losing ground slowly, not from a sudden drop.

**Open**
- Not yet tested by a person on a phone; the game-feel play-test answers are still open.
- The Promotion Party share grows with every promotion. As a result, a relegation-level finish in a higher division often ends in removal ("8th in the table"). That is intended as "success raises expectations", but it should be checked in a real play session.
