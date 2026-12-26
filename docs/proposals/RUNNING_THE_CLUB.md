# Running the club: mandates, not approvals

*20-12-2026. Proposal, not a rule. Built on [PSV_NAAR_SPEL.md](PSV_NAAR_SPEL.md) (part 1–2), [DE_LEVENDE_CLUB.md](DE_LEVENDE_CLUB.md), doc 1 §2 (allocation of authority) and doc 3 (the 12 Dec inbox vision).*

## Why

The owner, looking at the v3 monthly meeting (three staffing requests, every month): "The departments decide autonomously, don't they? How do we run a club? That is the crux: how do we fill that in meaningfully."

The meeting turned the chairman back into an approver: exactly what doc 3 records as the old failure ("playing is approving"). The research says what the chair owns instead:

| Party | Owns (doc 1 §2) |
|---|---|
| Coach | Selection and tactics |
| TD | Squad strategy and delegated transactions |
| Scouts | Evidence |
| Medical staff | Clinical judgements, which nobody overrides |
| **Board / chair** | **Appointments, budgets, mandates, reserved matters and exceptions** |

PSV: the top of the club does not do a manager's job, and is still indispensable. Brands chooses who leads, sets money and direction, and the system decides; Stewart "translates the thoughts of the organisation". Ajax 2022–26 shows the other side: no frame, ignored advice, broken lines between people, a vacuum that others fill.

## The design in one line

> You set who leads, with how much money, within which frame. They run their department themselves. You hear from them when a seam opens, and once a month they account to you.

## 1. Budgets: each head runs his own department

- Every department gets a **budget envelope** a season (wages and running costs). You set it at the start of the season, and can change it any time.
- The head **staffs and spends within it himself**. Hiring a part-time physio is the medical head's call, not yours. You see it on the work board and in the logbook.
- Too small a budget shows up as **results and signals** (injuries take longer, counters stay empty), not as a request every month. A head may ask for more once, with his argument and the figure he will move.
- Effect: the staffing requests disappear from the meeting.

## 2. Mandates: one to three frame choices per head

The frame is where the chairman's influence sits. A tight frame protects the club but costs the head's trust; a loose frame leaves room for his own agenda (Ajax: Mislintat).

| Head | Frame choices (examples) | Source |
|---|---|---|
| Technical director | Profile per line (the "constitution"); contract line hard / soft; sell rule (sell the best player when an offer exceeds X, or keep the side together while in the race) | Stewart's grondwet; Brands' contract line; Lang/Boscagli |
| Head coach | Style he is hired for; youth minutes promise | Ajax: TD first, then the coach |
| Commercial | Prices accessible / market; sponsors we refuse (betting, a rival's owner) | Identity grows from what you do |
| Ground | Standard: patch, keep, improve; what comes first for the grading | Grading checklist |
| Media | Open or closed: does the club speak after a bad result? | Ajax crisis communication |
| Members | Consult the members on big choices, or lead and explain afterwards | FC United, Portsmouth |
| Women and girls | Growth ambition vs pitch time for the men's side | Pitch hours are shared |
| Finance | Reserve floor; debt ceiling; deal cap above which it comes to you | Board deal caps (engine) |

The engine already has several of these (recruitment policies, authorities, deal caps, ticketing, upkeep policy); the rest are new frame fields.

## 3. Reserved matters: what reaches you

Only at a seam (doc 3, 12 Dec):
- a head wants to go outside his mandate or budget;
- two heads' interests collide (the coach wants a striker, finance wants the ground, the women's side wants the pitch hours);
- something irreversible or large (selling the best player, a loan, a takeover offer);
- an outside party asks for the chairman (council, county FA, a buyer, the press).

Everything else is done and logged. A quiet week costs about two taps.

## 4. Heads are people

Each head carries: an agenda (what he wants), a style, **trust in you**, patience and a memory of what you did (backed him, overruled him, broke a promise). Your verbs, always available and never limited:

| Verb | Examples | What it costs |
|---|---|---|
| Appoint / dismiss | New TD before a new coach | Money, and a new person with his own style |
| Set the frame | Budget, mandate choices above | A tight frame costs trust |
| Back or warn | Public or private support; a warning after a bad month | Remembered either way |
| Mediate | Between two heads who collide | One side may feel overruled |
| Intervene | Push a signing through, block a sale (the Everton button) | It works, and everyone remembers |

Ignored advice and broken promises break lines (Blind, De Lang). A head with no trust left resigns, leaks or works to his own agenda.

## 5. The monthly meeting is accountability, not approval

Round the table, each head shows:
- **his number against the target you set** (traffic light): league position, injuries, matchday takings, reach, members, cash against the reserve, rota cover;
- **one signal**: an early warning read from the state ("three contracts end in summer", "volunteer morale falling for six weeks"), as Brands put it: "we saw certain signals internally";
- **his trust in you**.

On the table only what is yours:
- collisions between heads, with both sides' case;
- a head who misses his number: back him, warn him, change his frame or replace him;
- mandate or budget changes a head asks for, with his argument.

A good month: nothing on the table, the meeting closes in one tap.

## 6. Above you: the board and the members

At 1874 Northwich the members elect the board at the AGM and the board elects its chair. Board members are volunteers with portfolios and agendas. Later layer: you need a majority on the board and the trust of the members; a head can also be a board member.

## How we know it works

The bot test (DE_LEVENDE_CLUB part 5), same seed, two seasons:
- **absent**: does nothing → heads work to their own agendas, the budget runs out of balance, trust in the chair falls;
- **dictator**: overrides and pushes everything through → heads lose trust and leave;
- **steward**: sets budgets and frames, backs and warns, rarely intervenes → clearly best.

## Build order (for approval)

1. **Budgets and self-staffing**: envelopes per department; heads hire within them; staffing requests removed from the meeting.
2. **Mandates** for the technical director, commercial, ground and finance first (the engine has most of their levers), then the rest.
3. **The meeting reworked**: targets with traffic lights, one signal per head, collisions and performance on the table.
4. **Trust and memory per head**, with resignations and leaks.
5. Then the board and members as a second layer of politics.

## Not known

- How real non-league boards split budgets between departments; amounts will be first-pass.
- Which frame choices feel meaningful in play: only a person playing will tell.

## Built (20 Dec, steps 1–5)

All in the club layer (`engine/club.cjs`, state in `world.ops.gov`); engine levers are reached through `world.apply` and the engine's own functions. `engine/engine.js` is unchanged.

1. **Budgets.** A season budget plan arrives in the inbox (lean, balanced, ambitious). Every department has a weekly budget; once a week each head takes on one step of staff within it when his department struggles, he was warned, or his agenda asks for it, and cuts staff when the budget drops below what he spends. No hiring below the cash floor. The Office tab sets the budget; the hire buttons are gone.
2. **Mandates.** Technical: who we sign (recruitment policy), signings ask/delegate, contract line ask/hard/soft (the TD renews or lets go himself). Youth: curriculum. Women: grow/steady (the organiser registers teams himself). Commercial: ticket prices, bar prices, sponsor deals ask/delegate. Media: open/closed (reach growth ±25%, bad news softened ∓10%). Ground: maintenance, pitch use, projects ask/delegate. Members: consult (projects +14 days, a trust bonus, softer bad news) or lead. Volunteers: care (evening when morale < 45) or ask. Finance: cash floor (sets the engine reserve), borrowing ceiling (the bank refuses above it), savings ask/delegate. Each head has a preferred option per mandate.
3. **The meeting.** Each head reports his number against a target with a traffic light, one early-warning signal and his trust. On the table: collisions (pitch time women vs ground; finance vs the biggest spender when cash is below the floor), heads who missed their target two months running (back, warn, replace), at most two budget requests (once per 12 weeks, never below the cash floor), and reserved matters from the inbox. The staffing asks are gone.
4. **Trust and memory per head.** Budget raised +4, cut −2 or −6 (below spend), mandate with or against his preference ±3, backed +6 (+1 within three weeks), warned −4, collision won +4 / lost −5, request refused −3, signing against the TD's advice −5, a board member given his portfolio −4, on target with the budget he needs +1 a month. Below 22 he may leak to the paper (members' trust −1); at 8 or less he resigns (successor appointed, board support −4, members' trust −1.5).
5. **The board.** Five volunteers (your running mate, plus ambitious / prudent / community / traditional stances) each with a portfolio, judging you monthly by their stance. Talk (+5, +1 within four weeks) or give a portfolio (+8, the head −4). Without a majority for two months the board calls an extraordinary members' meeting in 14 days; below 50% of the vote you are out.

Not tested: the test suite, and the three-bot test above that decides whether this works (owner's instruction: no own test runs). Checked once in the browser at 390 px after 75 days: plan chosen, boardroom, every room and office tab, a mandate or budget click, the meeting; no page errors.


## Built (20 Dec, dossiers)
People and politics matters with a context screen for every decision, and fair accountability. See `club/README.md`, "Dossiers and people matters".
