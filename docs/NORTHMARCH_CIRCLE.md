# Northmarch — The Circle: people who want things

This round focuses on gameplay, not engines or balancing (the brief, narrowed by the project owner).
Code: the `THE CIRCLE` block at the end of `playtest/chatgpt.html`. Test: `tests/circle.cjs`.

## 1. Where the fun is (and was missing)

Questions from the brief, answered as a designer:

- **Why play for three hours / come back tomorrow?** Because someone is waiting for an answer, and you don't yet know what they want. Before this round, almost every decision arrived as a finished card in the inbox: read, click, forget. Nothing the player *started* carried forward.
- **Why care about a staff member who doesn't improve results?** Because you share a history: you backed them when it was hard, they turned you down, you owe them, they owe you. The game already stored memories (`p.mem`). It never asked the player to *create* them on purpose.
- **What makes a career worth retelling?** Specific people and specific choices: "I backed Kevin at 14th, he stayed eleven years, and the lad he built the side around was my own son." Systems don't make that; continuity does.
- **What makes a decision exciting before the outcome?** Not knowing what someone wants, a fuse that burns, competing claims on scarce time, and knowing others are watching (favouritism, conflict of interest).
- **What creates anticipation for next week?** A small number of conversations to spend, hints in the inbox ("Word about…"), and wishes whose patience runs down.

The diagnosis: Northmarch had rich *state* (characters, memories, family, town, offices) but very little *player-initiated, person-shaped* play. The chairman reacted.

## 2. Three directions considered

| | A. The Chairman's Week | B. The Circle (chosen core) | C. Living Memory |
|---|---|---|---|
| **Fantasy** | You are a busy person juggling evenings | You are the centre of a web of people who want things from you | You are writing a club's history |
| **Fun source** | Scheduling and trade-offs of time | Discovery, obligation, loyalty, betrayal, favours | Nostalgia, legacy, recognition |
| **Loop** | Allocate time → effects | Hint → conversation → wish → give/refuse/ignore → memory → favour later | Events → archive → anniversaries/retrospectives |
| **Engines used** | Agenda, stress, health | Characters/memory, staff, family/dynasty, town/council, finance, office workload, press, squad | Timeline, threads, people history |
| **Emergence** | Low (mostly optimisation) | High: who is in the circle depends on the career; wishes depend on circumstances; outcomes feed other systems | Medium: only reflects what happened |
| **Risk** | Spreadsheet of hours; already partly exists (Pursuits) | Becomes repetitive event cards if wishes don't connect or recur | Passive; no decisions |

**Choice: B as the core, with A's scarcity and C's memory folded in.** A alone mostly duplicates the existing Pursuits system. C alone has no decisions. B gives decisions *about people*, and using A's scarcity (a limited number of conversations a week, personal promises that take Pursuit slots) and C's memory (stories per person, founders, anniversaries, in memoriam) turns those decisions into a career.

Rejected along the way:
- *Relationship meters to keep green.* The brief warns against it. Wishes are deliberately mutually costly, so you can't satisfy everyone.
- *A new "personal life" stat block.* More numbers, no new decisions.
- *Scripted storylines (e.g. "the founding manager arc").* Instead, wishes come from circumstances (league position, contract length, a promising youngster, a child's age and ambitions, an election, an available council project), so the "founding manager" story *emerges* when the same manager keeps generating wishes over a decade.

## 3. What was implemented

### The Circle (home screen, "Your people")
The circle is whoever matters *in this career*: manager, appointed heads of department, adult family, mayor, supporters' trust, Gazette editor. It changes as people are hired, elected, born or die.

### Wishes
14 wish types plus 2 follow-ups. Each has a credible origin (a condition in the world), participants, a hidden phase, a hint, a fuse (weeks of patience), options with real costs, and an *ignore* outcome.
- **Manager:** public backing when low in the table; blessing for a specific youngster; money for a signing (finance resents it); a longer contract (ignored → may leave for another club).
- **Heads of department:** a seat at the board table (others call it favouritism); a paid course (+1 skill).
- **Partner:** "You're never home" → promise Sundays (costs a Pursuit slot for 12 weeks) or choose the club (stress, distance).
- **Children:** a job at the club (relieves your office workload; staff mutter about nepotism); backing for their own business (personal wealth; resolved two seasons later); a trial as a player (they join the squad at their real level; the manager resents a weak one).
- **Mayor:** a joint project before the election (guaranteed council funding); a public endorsement (editor and some supporters object).
- **Supporters' trust:** free tickets for kids (club money, *or* run the kids' gate yourself in the early era); a supporter on the board (later objects to premium prices).
- **Editor:** an honest interview (sometimes a line about your staff hurts).

### Discovery and inaction
Wishes start **hidden**. After a few weeks someone else may mention it ("Word about Mary Booth: 'The mayor has been talking about the club's place in this town at every meeting.'"). A conversation reveals it. If nobody finds out, the fuse still runs, and the consequence lands: "You never found out what was on Grace's mind. You meant to talk. You never did. The house is very quiet."

### Conversations (weekly initiative)
A limited number of conversations each week: ask what's on someone's mind, or spend an evening together (small bond; sometimes they bring something up). This is the main *player-initiated* loop: who you listen to is a strategic and emotional choice.

### Favours
Every kept wish leaves a favour owed to you. It is spent from that person's card, and what it does depends on their role:
manager holds the dressing room together; a head of department or family member takes work off the chairman's office for a season (connects to last round's workload system); mayor gets your next council project approved; trust rallies the supporters; editor gives you a kinder week.

### Eras (ownership changes qualitatively)
`kitchen` → `committee` → `boardroom` → `institution`, derived from division and the number of paid posts (also back down when the club declines).
- Conversations per week: 3 / 2 / 2 / 1 (+1 for a charismatic chairman).
- **Personal options disappear:** in the kitchen-table and committee years you can answer with your own time (run the kids' gate, make an unpaid family helper part of the office). In the boardroom you can only offer money, positions and statements.
- **Different people want different things:** seats at the table and supporter representation grow more frequent; blessing a youngster is a grassroots wish.
- An era change is announced as a chapter ("A new era: The boardroom years … What changes: …") and recorded in History.

### Echoes (consequences that come back)
- Sacking a manager within 40 weeks of publicly backing them: supporters and the trust remember ("You said you were behind him").
- The youngster you blessed: their 25/50/100 appearances, or their departure, are written into the manager's story and change the manager's opinion.
- A family member who signed as a player: their appearances become part of their story.
- The supporters' director objects in the boardroom to premium prices.
- Family business → success pays back, gives the town economy a small boost and leads to a **family shirt-sponsorship offer** (income versus a conflict-of-interest story). Failure leads to a **"I lost your money"** conversation where your reaction matters more than the money.

### Memory
- Every person you deal with gets a **story** in Dynasty → Chronicle (`cir:<id>` threads) and in their own history.
- **Those who were there:** the founding people (founder, first manager, partner, trust, mayor, editor) are recorded. Club → History shows what became of them.
- **Anniversaries:** after 10, 20 and 25 years the Gazette asks "where are they now?" with live fates (still here, now at another club, died, still in town and how they feel about the club).
- **In memoriam:** when someone with a story dies, the inbox recalls what you shared and the flag flies at half-mast.

## 4. Brief requirements → where they are met
- *A loop connecting ≥3 domains:* family venture → town economy → club sponsorship → press/editor; also the trust's kids' gate (chairman's time/agenda → supporters → identity).
- *Ownership changes qualitatively:* eras (conversation scarcity, personal options disappear, different wishes).
- *Stories over long periods:* per-person threads, protégé/family-player careers, ventures resolving after two seasons, anniversaries, in memoriam.
- *Initiative beyond the inbox:* weekly conversations, favours to spend when *you* choose.
- *Emotional attachment:* named people, hidden wants, quotes in their own voice, shared histories, founders and memorials.

## 5. Real examples from play (scripted headless careers, seeds 7–9)
- Seed 8: the son Shaun asked for a trial (1996) and was signed though not good enough ("The manager says nothing — loudly"). Three weeks later the manager, Jamie Quinn, asked to build the side around *Shaun*. In 1999 the next manager, Linda Robinson, asked the same. Shaun later asked for an office job and, in 2003, money for his own business.
- Seed 7: the mayor changed after an election between two joint-project wishes, so the second handshake was with a different mayor.
- Seed 9 (chairman ignores everyone): the partner's "You're never home" wish expired unseen; the trust's petition went unanswered; the manager's interest in a youngster died; the son "signed for a club in the next village". After five seasons supporter mood stood at 42% without a single bad decision being clicked.

## 6. UX
- Desktop and mobile (390px) checked with screenshots: the "Your people" card (portraits, status badges: `?` hinted, `6w` patience, flashing when ≤3 weeks, `★1` favour) and the conversation sheet (portrait, traits, relationship word, memory chips, the quote on a paper card in serif, options with costs, patience line "Doing nothing is also an answer").
- Finding: on mobile the card sits low on the home screen (below departments and season). The inbox hints point there, but a more prominent placement would help.

## 8. Simulation and regression results
- `tests/circle.cjs` (new, 15 checks): circle and founders initialise; asking reveals a wish and costs a conversation; a personal option takes a Pursuit slot; a kept wish leaves a favour and a story; spending a favour changes real state; an expired wish resolves as ignored and lowers opinion; the era moves to the boardroom with an announcement and fewer conversations; a family-business success pays back and leads to a sponsorship that books income; office cover lowers the workload; JSON round trip; rendering; old saves initialise lazily. **All passed.**
- 25-season scripted careers: always-yes (45 resolved wishes, 14 stories, a family business that failed and one that succeeded and sponsored the club, anniversaries at 10/20/25 years), always-no (49 resolved), ignore-everyone (24 expired wishes). **No errors.**
- 20-season strategy runs (ambitious, community, poor): no errors. `headless.cjs` (4 policies), `town-council`, `ux12`, `narrative`: pass. `ux13-institution` has 5 failing checks and `narrative-scenarios` 1; both already failed on main (6 and 1).
- Found and fixed during testing: founders who left the world showed as "?" in the anniversary (names are now stored); place names were lowercased in History; gendered text assumed male managers and players.

## 7. Limitations and critique (honest)
- **Repetition over long careers:** 16 wish types with a three-season cooldown per type still repeat over 20+ seasons. More types and more voice variants are the obvious next step.
- **Manager-heavy early on:** the kitchen-table circle is small, so the manager is the most frequent voice even after lowering his wish rate.
- **Scripted bots, not human play:** the examples come from scripted careers that always say yes, always say no or ignore everyone, plus manual screenshot checks. There was no long human playthrough; whether the rhythm feels good over hours is unproven.
- **No research beyond design knowledge:** the reference games (CK3 hooks/memories, Suzerain advisors, Old World character events, John Company's self-interested members) informed the design from knowledge, not fresh study.
- **Not addressed this round** (by instruction to focus on gameplay): AI clubs' economic rules, clubhouse income sources, amateur-recruitment level and wage-budget discrepancies.
- A professional designer would probably criticise: wishes are still binary-ish (give/refuse), people don't yet act *against* you on their own initiative (only through expiries and echoes), and the circle has no rival factions acting on one another.
