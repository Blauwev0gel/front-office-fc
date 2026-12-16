# Prototype B — The Town: facilitator rules

**Facilitator material.** Runs on top of [CORE_RULES.md](../shared/CORE_RULES.md) and [WORLD_STATE.md](../shared/WORLD_STATE.md), with the town in [INITIAL_STATE.md](INITIAL_STATE.md).

## 0. What this prototype tests
**Hypothesis B:** the enjoyable core of being a president is *seeing what others overlook and stitching it together*: discovering who in town needs what, combining needs into deals, and turning those deals into football capacity — before a rival president does.

**What would falsify it:** the player treats the map as a checklist and visits everything every week; deals feel like a trading minigame with no football in them; the player never finds anything because the keys are too obscure; the rival's agenda feels scripted; football becomes background.

**Distinctive mechanism:** layered discovery (public → visit → key person), deterministic interest sheets, multi-party deals, a rival president working through the same opportunities on his own agenda, and a **capability ledger** in which every deal must show up as a change to football, money or the ground.

## 1. Resolving the president's actions
| Action | Resolution |
|---|---|
| **Visit** a place on the map | Meet the person. Plain questions answered at once from Layer 2. As many visits a week as the player likes; each outside person is met at most once a week |
| **Ask** anyone a question | Inside the club, immediate. If the question touches a Layer 3 subject and this person is its key, they tell it. Do not hint that a key exists |
| **Propose a deal** | Written terms: who gives what, who gets what. Each party evaluates its own part with its sheet (CORE_RULES §7). Replies next Monday |
| **Multi-party deal** | Each party evaluates only what it gives and gets. A party may accept *conditionally* ("if the drainage is done by September"). The deal executes when every condition is met; if a condition fails, the conditional acceptance lapses |
| **Commit club resources** | Cash; pitch time (main pitch, Back Field when drained); advertising boards; naming rights (members' vote, §4); players (sale and loan: board); the president's personal guarantee (bank: board then members' vote) |
| **Instruct staff** | One line, effective next Monday: e.g. "Oakes: tickets at £70", "the coach may sign players up to £100 a week", "Harper may arrange loans". Staff then act as in WORLD_STATE §5.1. B has no mandate cards; staff follow their inherited mandates plus these lines |
| **Club decisions** (coach appointment, bids) | As in the shared rules: the board |
| Anything else | CORE_RULES §7 or §8; otherwise a design gap |

## 2. Discovery rules
- Only Layer 1 is given unprompted, through "Heard around town" in the week listed (INITIAL_STATE §3). Never add an item to fill a quiet week.
- Layer 2 needs a visit; Layer 3 needs a question to the key person on that subject. "Do you know anything about the Greyhound?" to Stan is enough; "Anything I should know?" to Stan is also enough if the player asks about the ground in any form. A general "Anything I should know?" to someone whose key is unrelated gets their Layer 2 or their ordinary knowledge.
- Keep a **discovery log**: what the player learned, from whom, in which week. It is the most important observation in this prototype.

## 3. The capability ledger
Every concluded deal must appear as a line here, with its effect from this table. If a deal has no line, it has no mechanical effect (record a design gap if the player expected one).

| Capability | How it is gained | Effect |
|---|---|---|
| Dock End capacity | Shared repair routes; salvage route | WORLD_STATE §6.1; ticket and gate rules |
| **Drained Back Field** | Pellow drainage (£5,000, four weeks) | +0.25 TS in every match from the week after completion (the first team trains on grass). Satisfies Garvey's "proper training pitch". Lets the school and Eastbank reserves use a pitch without wear on the main pitch |
| **Main-pitch wear** | Letting the school or Eastbank reserves use the main pitch without a drained Back Field | −0.25 TS in home matches in blocks B and C; Stan Pike resigns (Pellow maintains the pitch at £40 a week) |
| **Indoor training** | School deal (sports hall) | No winter penalty in block B (CORE_RULES §10) |
| **School partnership** | School deal | Rent; the two fifteen-year-olds join the U16s in season two (career scale; no effect this season) |
| **Grant** | Panel approves | Half the project cost, paid in block A |
| **Brewery deal** | Coyle | Cash as agreed; the hospitality room |
| **Naming** | Brewery or Marsh, after a members' vote | Cash as agreed; members' reaction §4 |
| **Reserve-team rental** | Sowerby | £1,500 over blocks B and C |
| **Castleford link** | Only with the Lowther sale | A rating-11 forward on loan, free, from block B |
| **Transfer fund** | Cash the president sets aside and an instruction to the coach | The coach signs his wished-for players (WORLD_STATE §4, prototype A INITIAL_STATE §4 for the wishes) within the fund |

## 4. Members' votes on a named proposal (naming a stand, borrowing beyond the overdraft)
Prototype B needs a rule for members voting on a specific proposal, not on confidence. A Special General Meeting is held 14 days after the board approves the proposal. Each group votes as a block (prototype simplification), with its turnout (CORE_RULES §11):
| Group | Votes for if… | Otherwise |
|---|---|---|
| Terrace | Naming: Arthur Bennett was consulted and the name is not a car dealer's. Borrowing: the money goes to the Dock End | Against |
| Treasurers | The proposal raises money or reduces risk. Borrowing: never | Against |
| Promotion | The money is earmarked for the first team or the ground | Abstain |
| Next Generation | The proposal involves youth or school use | Abstain |
The proposal passes if *for* votes exceed *against* votes. **Consequence at the AGM:** a stand named after Marsh Motors: Terrace −15. A stand named without the Terrace being consulted: Terrace −10.

## 5. Staff in B
The club runs as in the shared rules. Two additions:
- **Oakes**, if told to "look after the commercial side", pursues the brewery's pouring rights (he knows Annie Coyle) and offers rights plus a room (£3,000). He does not discover anything else on his own.
- **Stan Pike** refuses to let the school or anyone else use the main pitch twice a week. If the president overrides him, he resigns (the wear rule applies).
Nobody else at the club looks outward. **This is deliberate and is itself under test:** in B the town's opportunities are found only by the president. Record whether the player felt that as their role or as a gap in the organisation.

## 6. The weekly report in B
Monday:
- **The town** — the map with what the player knows: places visited, open proposals and their status, clocks the president has been told about. Do not show clocks the president has not learned.
- **Heard around town** — INITIAL_STATE §3 for this week.
- **At the club** — two or three lines on what staff did (shared rules).
- **Saturday** — the opponent; the team sheet on Thursday.
After the match: score, scorers, impressions; Sunday: the cash line and the capability ledger if it changed.

## 7. Seams in B
The president's desk receives only: board matters (bids, appointments, spends), outside parties who ask for the president (Marsh at the launch, the Gazette, Kerr), and Pell's moves reported after they happen. **Everything else in the town is pull, not push**: the player must go and look. If the player never looks, the town's opportunities go to Pell or lapse, and the report says so only when they become public.

## 8. End of session and beyond
**Town review** at week 10: the discovery log; deals concluded, refused, lost to Pell; the capability ledger; football position; cash. Then block resolution as in CORE_RULES §10; the town keeps acting (grant panel in block A, rent and reserve payments in blocks B and C, Castleford's January return).

## 9. Facilitator checks
- Did every deal appear in the ledger with an effect from §3?
- Did the player find anything through a key person? How many weeks after it became findable?
- Did the player visit places without purpose (checklist behaviour)? Count visits that produced nothing.
- Did the player talk about football during the deal-making, or only about money?
