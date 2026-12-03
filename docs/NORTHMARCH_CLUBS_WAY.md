# Northmarch — The Club's Way: an ownership philosophy that grows from what you do

Round: "Creative Gameplay Exploration II: Beyond The Circle".
Code: block `THE CLUB'S WAY` at the end of `playtest/chatgpt.html`. Test: `tests/traditions.cjs`.

## 1. Research and what it means for Northmarch

Sources consulted this round (plus the existing `NORTHMARCH_NINE_GAME_DESIGN_RESEARCH.md`):
- Soren Johnson, *Old World Designer Notes #9: Events* (designer-notes.com) and #7 *Characters*; PC Gamer preview.
- Paradox, *CK3 Dev Diary #0: The Vision*; reviews in PC Gamer, VICE, AV Club; ICIDS 2015 paper on CK2's emergent narrative.
- Suzerain coverage (Xbox Wire design tips, VICE and RedBrick reviews, the Articy developer interview).
- Software Inc. store pages and player accounts; John Company background (Cole Wehrle). There is little published design writing on John Company, so its principles come from the published rules and knowledge of the game.
- Football club games with a hometown focus (Football Life, Copa City, Let's Make a Soccer Team). I could not find a review of a game called "Hometown FC"; the nearest games were used instead.

Principles that carry over:

| Principle | Seen in | Meaning for Northmarch |
|---|---|---|
| **Decisions leave labels that open or close later options** ("the Bold", traits that unlock event choices; loose coupling between events) | Old World | What the club keeps doing should become a *named thing* that later changes which opportunities appear, not just a hidden number. |
| **Players set their own goals across generations; vulnerability makes them matter** | CK3 (dev diary, VICE, AV Club) | Give the player something to *pursue* that the game doesn't assign, and something to *lose* that they built themselves. |
| **The press and advisers show how a choice is perceived; consequences are subtle and lasting** | Suzerain | Commitments must be public, visible at the moment of decision, and remembered in the paper. |
| **Visible growth of something you built** (garage → HQ) | Software Inc. | Progress has to be *legible*: you should be able to point at what the club has become. |
| **Members with their own interests make the institution's choices political** | John Company | Supporters, staff and town hold the club to what it stands for, independently of what the chairman would like this week. |
| **Treating fans as a resource feels hollow** (criticism of Copa City) | Copa City reviews | Supporters should react to *what the club is*, not only to price and results. |

The pattern across these: the most memorable management stories are about **identity under pressure**: what you stood for, and the day you were tested.

## 2. What the current build does, and where the player still only reacts

- There is a lot of state: football, finances, departments, politics, family, town, the Circle.
- **Identity** exists only as five numeric scores (academy, community, ambition, prudence, commerce: "emerging / known for / defining"). They grow quietly and the player never *feels* them: nothing is at stake, and nothing is remembered as a moment.
- The **Circle** made the chairman active towards *people*. But a club is more than its people. There is still no way for the player to shape *what the club stands for* and see the world respond to it.
- Many owner actions already exist (sell or refuse a bid, sack or keep a manager, set ticket prices, borrow, give youngsters a chance) but they are one-off choices with no shared meaning across seasons.

## 3. Directions explored

1. **The Club's Way (traditions).** Repeated real behaviour hardens into named, dated traditions. They change the world and the world holds you to them.
2. **Owner's Ventures.** Multi-season projects the chairman starts (women's team, summer tournament, supporters' share scheme, feeder partnership), with phases and uncertain outcomes.
3. **The Bootroom (institutional capability).** Departments build up know-how and methods that outlast the people who created them; hiring for fit versus talent.
4. **Rival Chairmen.** Autonomous rival owners with agendas: derby politics, poaching, mergers, league votes.
5. **The Ground as a place.** The stadium as a physical history: named stands, monuments, a terrace that becomes sacred, demolition decisions.
6. **Chapters.** Each season becomes a chapter with a title chosen from what happened; the career reads as a book.

| | Fun | Fantasy | Player does | Keeps going because | Strategies | Over time | Engines | With the Circle | Different careers | Risks |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 Club's Way | Building something with your name in it, then being tested on it | "I made this club what it is" | Keeps or breaks patterns; proclaims or retires; decides bids, sackings, prices *knowing what is at stake* | Watching a tradition take shape; the pull of opportunities; fear of breaking an old one | Local club, academy club, patient club, debt-free club, open-doors club, or none, deliberately | Traditions age and grow stronger; bigger clubs test them harder; successors inherit them | transfers, bids, staff hiring, tickets, loans, attendance, youth intake, council, press, history | Witnesses (trust, long-serving staff) remember breaks; proclaiming pleases the trust | Combinations and break histories differ per career | Forming automatically (seen in the first test; fixed); too many at once |
| 2 Ventures | Planning, investment, payoff | "My idea" | Starts projects, staffs them, rides out setbacks | Long-term payoff | Many | Bigger ventures at bigger clubs | finance, town, staff | People run ventures | Medium | Becomes a project checklist; overlaps the existing Initiatives |
| 3 Bootroom | Competence | "A well-oiled club" | Hires for culture, protects methods | Visible efficiency gains | Medium | Grows | departments, staff | Staff wishes | Low–medium | Abstract numbers; hard to show |
| 4 Rival Chairmen | Rivalry | "Us against them" | Counter-moves | Personal rivalry | Medium | Rivals change | AI clubs, politics | Rival as a person | Medium | Needs a deep AI rewrite; risk of a parallel system |
| 5 The Ground | Nostalgia, place | "Our home" | Names, builds, preserves | Physical legacy | Low | Accumulates | facilities, history | Naming stands after people | Medium | Mostly cosmetic |
| 6 Chapters | Retelling | "Our story" | Reads | Curiosity | None | Accumulates | history | — | Medium | Passive, no decisions |

**Rejected:**
- *Chapters*: no decisions.
- *The Ground*: mostly cosmetic on its own.
- *Rival Chairmen*: valuable, but needs an AI rewrite and risks a parallel world model.
- *Bootroom*: hard to make tangible without more numbers.
- *Ventures*: strong, but overlaps the existing Initiatives and Pursuits and risks becoming a to-do list.

**Chosen: The Club's Way.** It is the only direction that:
- gives the player a self-chosen, long-term goal without a checklist;
- turns existing one-off owner choices into a coherent philosophy;
- makes the autonomous world *respond* to who you are, with opportunities, not only requests;
- stays relevant as the club grows, because tests get harder;
- carries across generations.

It also *uses* the Circle without being the Circle: people hold you to your traditions.

## 4. What was implemented

**Seven traditions**, each grounded in real game behaviour:

| Tradition | Forms when (tested seasons in a row) | Brings | Ends |
|---|---|---|---|
| Our own | Local players form the core of the side (8 at the bottom, 6 mid, 4 high), in seasons when the club also recruited | local players more willing to sign; local talent at other clubs may ask to **come home**; fuller ground | fades when the side stops being local |
| Home-grown | 2+ academy graduates play regularly | families bring their best youngster to your academy; stronger academy intakes | fades |
| Patience | the manager keeps the job through a bottom-half season (3×) | an **extra, stronger manager applies** when the job opens | **broken** by a sacking |
| Never to the rival | bids from the rival turned down (2 seasons) | derby crowds | **broken** by selling to the rival |
| Open doors | affordable tickets all season (3×) | a crowd that stays loyal when results don't | **broken** by premium prices |
| Living within our means | no loans and no season ending in debt (5×) | council projects get support more easily | **broken** by a loan or a debt season |
| Keeping our heroes | bids for long-serving players turned down (2 seasons) | players stay longer, renewals easier | **broken** by selling a 100+ appearance player |

**Only tested seasons count.** A good season doesn't build Patience, and a season without rival bids doesn't build Never to the rival. The first version formed four traditions for every passive chairman; that was not a philosophy, so it was changed.

**Each tradition gets an origin from the career itself**: "Since the club turned down Langstone Swifts for Milan Dunn", "Since Hamish Parker was given time to build", "Since Declan Martin led a side of local players".

**The chairman's hand:**
- *Proclaim* a tradition: the supporters are pleased, its effects are stronger and breaking it costs twice as much.
- *Retire* a tradition: you explain yourself to the trust, at a small cost.
- *Pursue* a tradition that is still forming ("Taking shape" with progress pips).

**Stakes visible at the moment of decision:**
- Transfer bids now say: "Tradition: This ends the tradition 'Never to the rival' (since 1995)" or "Refusing would count towards 'Keeping our heroes'".
- The dismissal confirmation warns about Patience.
- Setting premium prices warns about Open doors.

**Breaking versus fading:**
- *Breaking* is a decisive act. It brings a headline in the paper, supporters' anger scaled by the tradition's age, stress, and witnesses (the trust leader, long-serving or seated staff) who remember who ended it. It is recorded in the timeline and in a story.
- *Fading* happens when nobody decided it; it is quieter. A tradition can come back ("It is back: the club broke with it in 2003").

**Generations:** a new chairman is told what they inherit ("They were not your choices. Keeping them is — and so is ending them.").

**Where it lives:** Club → Identity, on newspaper-style cards. Nothing was added to the home screen.

## 5. How it connects to existing systems
- transfers (`transferPlayer`, the `bid` event), staff (`sackStaff`, `hireCandidates`), mandates (ticket prices), loans, `attendance`, `willingToJoin`, `contractRetention`, `youthIntake`, town council (`twnSupport`);
- the press (`wire`), timeline, stories (`thread`), identity scores (community), supporter mood;
- the Circle (memories of witnesses, the trust's opinion).

## 6. Concrete examples from the build (scripted careers)
See section 8 for the runs. Examples:
- *Seed 21, chairman who sacks a manager every three years:* never gets Patience, but forms Keeping our heroes (1995), Living within our means (1996), Open doors and Our own. In 1998 a debt season breaks Living within our means: "The season ended in debt … Wendy Stainthorpe will remember who ended it."
- *Seed 21, premium prices from 1996:* no Open doors; supporter mood 37% against 59–64% in the affordable careers with the same seed.
- *Seed 21, proclaiming everything:* Home-grown forms in 2004 ("Since Joe Kershaw came through the academy"); in 2005 a family brings their son to the academy "where academy players actually get a first-team chance".
- *Seed 21 (first version of the rules):* Kieran Doyle, the longest-serving player, was named in the origin of Keeping our heroes (in that version the origin named the player with the most appearances, not someone who was actually refused; that has been fixed). He later left the club, and in 2002, playing for Newmarch Town, he "wants to come home" because the club still builds on local players.

## 7. Limitations and weaknesses (honest)
- **Scripted bots, not human play.** The bots accept the default on bids (usually to reject) and don't manage line-ups. So Keeping our heroes forms in almost every bot career; a human who sells would have a different career. Whether proclaiming feels meaningful to a human is unproven.
- **Several traditions at once** (often 4–5 after 10 seasons in bot careers) can dilute their weight; a limit or a "core tradition" might help.
- Effects are moderate on purpose. The more interesting part is the opportunities, of which there are only two (homecoming, academy family).
- The identity scores (five numbers) and traditions now sit side by side; they could be merged in a future round.
- No changes to the AI clubs: they don't have traditions of their own yet.

## 8. Simulation and regression results
- `tests/traditions.cjs` (new, 16 checks): a good season doesn't build Patience; three bad seasons without a sacking do; Patience brings an extra applicant; a sacking breaks it and costs supporters; Open doors forms and breaks hard after being proclaimed; refused rival bids build Never to the rival and a sale to the rival breaks it; Our own fades quietly; a successor is told what they inherit; local players are more willing to sign; retiring is recorded; JSON round trip; the Identity screen renders. **All passed.**
- 30-season scripted careers (affordable / sacking chairman / proclaims everything, seed 44) and 14-season careers (seed 21: affordable, premium, sacking, proclaiming; seed 33): no errors. The careers end with different sets of traditions and different break histories. In the proclaiming career, *Living within our means* broke after 20 years in 2012, and *Keeping our heroes* was broken too.
- 20-season strategy runs (ambitious, poor) and a 20-season Circle career: no errors. `headless.cjs` (4 policies), `town-council`, `circle`, `ux12` and `narrative` pass; `ux13-institution` (5) and `narrative-scenarios` (1) already failed on main.
- Fixed during testing:
  - The first version formed four traditions for every passive chairman, so only *tested* seasons count now.
  - A player you turned down asked to come home every year (six times); now each player asks only once.
  - The "proclaimed" label used the club colour and was invisible for clubs with white colours.
  - The loyalty origin named the player with the most appearances instead of the player you actually refused to sell.
- Seed 44, affordable career, final version: *Home-grown* formed in 2003, "Since Dragan Kershaw came through the academy". In 2004 Dragan Kershaw, who by then was playing for Tynemarch Athletic, "wants to come home".
- Visual: the Identity screen at 390px (taking shape, cards, proclaimed, past traditions); no page errors.

## 9. Concepts kept for later
- **Rival Chairmen:** autonomous rival owners with agendas (derby politics, poaching your staff, league votes, mergers in decline). Natural partner: rivals with *their own* traditions, which the Gazette compares to yours.
- **The Ground as a place:** named stands (after a founder or a legend from the Circle), a sacred terrace, the demolition dilemma when moving grounds. Combine with traditions ("We never leave the Moor").
- **Owner's Ventures:** a women's team, a summer tournament, a supporters' share scheme, feeder partnerships, run by people from the Circle and with uncertain phases. Fold into the existing Initiatives instead of building a new system.
- **The Bootroom:** department methods that outlast staff ("the Sutcliffe way of scouting"), hiring for fit versus talent.
- **Chapters:** season titles generated from what happened, a readable club book at the end of a dynasty.
- **Traditions for AI clubs**, and **contested traditions**: a faction in the club (trust versus investors) that wants to retire one you want to keep.
