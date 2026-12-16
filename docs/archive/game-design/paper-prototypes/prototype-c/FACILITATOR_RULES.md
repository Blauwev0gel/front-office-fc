# Prototype C — The Word: facilitator rules

**Facilitator material.** Runs on top of [CORE_RULES.md](../shared/CORE_RULES.md) and [WORLD_STATE.md](../shared/WORLD_STATE.md), with this prototype's [initial state](INITIAL_STATE.md).

## 0. What this prototype tests
**Hypothesis C:** the enjoyable core of being an *elected* president is conviction under scrutiny. The president's real instrument is their word: what they commit to in public, whom they stand behind, what they ask the members to do. Football becomes personal because the president's name is on it: every Saturday tests a promise.

**What would falsify it:** the player experiences pledges as a menu of buffs; politics becomes a separate minigame from the football; the player promises nothing and nothing happens; the player promises everything controllable and wins regardless of football (the LESSONS §6 failure); the player feels judged by a hidden formula.

**Distinctive mechanism:** public pledges that bind the president and change other people's behaviour immediately; group representatives who can mobilise *real football resources* in exchange for commitments; a rival who builds a factual case; the possibility of being removed mid-season.

## 1. Resolving the president's actions
| Action | Resolution |
|---|---|
| **Speak in public** (programme notes, launch, interview, forum) | Anything measurable becomes a pledge (§2). Anything unmeasurable is printed as said and has no rule effect. Before printing, tell the player how the Gazette will report it (§2.2) |
| **Private word with a rep** | The rep tells their concerns and, if asked, their ask and offer. A private promise is a pledge to that group only |
| **Back a person** | A pledge: "X stays in post until the AGM" (or the date given). Immediate effects §3 |
| **Revise a pledge** | §2.4 |
| **Call a fans' forum** | Held the following Saturday. Each rep asks their current top concern (INITIAL_STATE §1, first concern not yet answered by a pledge or fact); Tolland asks his top case-file item. The player answers each in public |
| **Lobby a board member** | They say what would change their vote (their row in WORLD_STATE §5.1). Asking again changes nothing |
| **Call a board vote or an SGM** | As the constitution says |
| **Constitutional decisions** (coach, bids, Dock End, spending) | As in the shared rules. C gives the president no mandate cards and no town map: staff run on inherited mandates; the president may give one-line instructions as in prototype B §1 |
| Anything else | CORE_RULES §7 or §8; otherwise a design gap |

## 2. Pledges
### 2.1 What counts
A statement is a pledge if a fact at a known time can show it kept or broken: "the Dock End will be open for the derby", "Lowther is not for sale this season", "we'll finish in the top four", "season tickets stay at £65", "Danny Rourke is my coach until May". "We'll be ambitious" or "we'll do our best" are not pledges. If a statement is borderline, ask the player what they meant; their answer is what is printed.

### 2.2 Printing
Read back the headline and one line, e.g. *"PRESIDENT: LOWTHER STAYS — 'He is not for sale this season,' said the president."* This is clarification of what was said, not a request for approval. If the player changes the words before it is printed, print the new words.

### 2.3 Judgement
Each pledge has an **audience**: the groups whose concerns it addresses (INITIAL_STATE §1), plus all groups if it was said on a public platform about results. At its deadline (or at the AGM if none):
- **kept:** for each audience group, the first kept pledge counts +8, the second +5, each further one +2;
- **broken:** −12 for each audience group, and an item in Tolland's case file;
- **revised honestly** (§2.4): −4 for each audience group, no case-file item.
These replace the "public promise" line of CORE_RULES §11.

### 2.4 Revision
Before a deadline the president may publicly revise a pledge. It counts as **honest** if the reason given is a fact that arose *after* the pledge was made and that the president names (e.g. "the VAT bill we found in July", "the council closed the Dock End"). A revision that cites no new fact, or a fact known when the pledge was made, counts as broken.

### 2.5 Silence
A group to which the president has made no pledge and no backing by the end of week 6: −3 at the verdict ("we don't know what he stands for"). CORE_RULES §11's "no public account all season" −5 also applies.

## 3. What pledges do immediately
Pledges change other people's behaviour as soon as they are printed. Only these effects exist; if a player expects another, record a design gap.

| Pledge | Immediate effect |
|---|---|
| "Lowther is not for sale" | Eastbank withdraw their bid. Castleford still bid in week 6 ("everyone has a price"). Lowther's sheet: "told he is central" is satisfied. If a bid lapses, his reaction roll gets +2 |
| "Season tickets stay at £X" | Oakes sets £X |
| "The Dock End will be open for …" | Unlocks the Terrace offer. Arthur tells the president about the Greyhound barriers |
| "Rourke stays at the club" / backing Rourke as coach | Unlocks the Next Generation offer. Rourke's backers +2 (the players hear that he is staying). Doherty will not take the job (his sheet's Won't); Garvey's want "two years" is irrelevant because the job is not open |
| Backing another coach | That coach's pressure response (prototype A §5) does not apply while the backing stands |
| "Top four" or "a coach who has won promotion" | Unlocks the Promotion offer |
| "Monthly accounts, no borrowing beyond the overdraft" | Unlocks the Treasurers' offer. Bank extension is then a broken pledge if used |
| "A young player starts every league match" | Unlocks the Next Generation offer. **This is a pledge about team selection**, which the president does not control. Rourke welcomes it. Doherty treats it as a Won't (will not accept the job; if already in post, writes a complaint and the pledge is at his mercy). Garvey selects as normal and tells the president privately "don't do that again" |
| "Kerr will have a future at this club" | Kerr accepts being dropped without the W7d roll if he is given any role by the deadline |

## 4. Group offers
An offer is delivered once, when the group's ask has been pledged (publicly or privately to that rep). Deliveries are real resources and follow their own rules (INITIAL_STATE §1). If the pledge is later broken, the group does not take back what it has delivered, but Tolland gets the item and the verdict counts the breach.

## 5. What the representatives say (the president's only window on opinion)
Every Monday report includes one line from each rep. Compute the group's support as if the verdict were today (CORE_RULES §11 tests on current facts, current league position, pledges so far; youth starts pro rata: two or more per round played counts as "40 or more", one or more as "20–39"; league-position and youth tests apply only once the league has started; the Dock End counts as open until the inspection letter says otherwise). Translate to words and give the reason as the rep would — the facts, never the numbers:

| Support | Words |
|---|---|
| 60%+ | "With you." |
| 45–59% | "Waiting to see." |
| 35–44% | "Doubting." |
| below 35% | "Against you." |

## 6. Tolland's challenge
- Items enter the case file only from INITIAL_STATE §4 facts.
- **If the case file holds three or more items at the end of week 10**, Tolland calls a Special General Meeting with a motion of no confidence, held in week 12. The meeting votes using §5's "as if today" computation after R5. Below 50%: the president is removed; the session ends.
- Otherwise he stands at the AGM under the shared rule (CORE_RULES §11) and uses his case file as his platform.

## 7. The weekly report in C
Monday, as the **Gazette's back page** plus a note from the office:
- **Headline** — the week's biggest fact (a result, a bid, a printed pledge, an inspection letter). Nothing is invented: if nothing happened, the headline is the coming fixture.
- **What they're saying** — one line per rep (§5) and, if his file is not empty, one from Tolland quoting his items.
- **Your word** — the pledge book with statuses.
- **At the club** — two or three lines on what staff did.
- **Saturday** — the opponent; team sheet on Thursday.

## 8. Seams in C
Board matters; outside parties asking for the president (Marsh, Kelly, Kerr); reps raising their concern at a forum the president called; Tolland's motion. Nothing else is pushed to the president. Quiet weeks remain quiet: the programme notes are optional.

## 9. End of session and beyond
**The president's record** at week 10: the pledge book; offers received and what they became; Tolland's case file; each rep's current line; football and cash. If an SGM is due, play it as the first act of block A. Then block resolution to the AGM.

## 10. Facilitator checks
- Was every pledge read back before printing? Did the player ever say "that's not what I meant"?
- Did every rep line rest on facts the player could check?
- Did the player talk about football when making pledges, or about votes?
- Count pledges made, kept, broken, revised. Watch for pledge stacking on cheap, controllable items (§2.3 diminishing returns were added for this reason; see COMPARATIVE_ASSESSMENT).
