# NORTHMARCH — Game feel charter (the game-maker's brief)

Owner instruction, 4 December 2026. Binding alongside the [Game Constitution](NORTHMARCH_GAME_CONSTITUTION.md) (§0 there points here).
Reference prototype: [`playtest/prototype/week.html`](../playtest/prototype/week.html).

## Why this document exists
Northmarch has a strong engine and too little game. Players experienced a "boring clicker with screens that are hard to find".
Every agent working on this repository acts as **game designer first, engineer second**. That means: judge every change by
how it feels to play, say so when a correct system is not fun, and propose the better experience instead of only
executing the specification. Documents, matrices and audits serve the game; they are never the deliverable.

## 1. It is a football game
Football is the heartbeat, not a background report. The chairman does not pick the team, but lives every match:
in the directors' box, hearing the crowd, reading the paper on Sunday, feeling the table move.
Champions, relegation, the derby, a cup run and a kid from the academy scoring are the emotional peaks of the game.
They must be *experienced*, never only listed in a recap.

## 2. The week is the game round
Every week has the same readable rhythm, so the player always knows where they are:

| Beat | What the player experiences | Where the engines go |
|---|---|---|
| **Monday — the club** | "This week": the next match and what is at stake, what the club's people *did and decided themselves* (and how others feel about it), the chairman's own projects and moves in progress. | Staff autonomy, Work, departments, people, world events, plans |
| **Saturday — matchday** | Build-up (opponent, stakes, crowd, a chairman's choice), the live match with crowd and other scores, full time. | simMatch events, attendance, gate, fans, derby, cup |
| **Sunday — the paper** | Front page, table movement, reactions of fans, board and staff, and *"because of you"* lines tying results to earlier choices. | Gazette, recap, attribution (`sourceRef`), commitments |

A week without a match still has Monday and Sunday. "Next week" is a moment of anticipation, not a maintenance button.

## 3. The season has a shape
Pre-season planning → transfer window → derby → cup draw → deadline day → winter → run-in → final day → AGM.
The player always sees where the season is (a season strip) and what the next big moment is.

## 4. The chairman fantasy
Serve what makes a chairman's life exciting: landing the star on deadline day, sacking or backing the manager under pressure,
the bank manager and the money man, the new stand with your name on it, the crowd chanting for — or against — you,
the rival chairman across the boardroom, family ambitions, the club you hand on. Administrative work exists only
as the means to those moments.

## 5. Never: approval gameplay (owner instruction, binding)
The original vision forbids it, and the owner has repeated it. Do not build, reintroduce or prototype:
- approve/reject cards for staff proposals, bids, signings, selections or projects;
- "staff decide if you don't" timers that turn the week into a queue to clear;
- choices about individual players' selection, tactics or minutes (the chairman is not the manager);
- action points or weekly allowances (conversations left, budget-for-intervening counters).

What the chairman does instead is **proactive**: appoint and dismiss people, set what each department is for, allocate money, build, negotiate (bank, sponsors, council, investors, other chairmen), influence people through relationships, pursue opportunities, and decide genuinely owner-level matters (borrowing, shares, ground, top appointments) when *the chairman* starts them or the world approaches the chairman personally.

## 6. Screen principles
1. **Home answers three questions, in this order:** what is this week about, what needs me, how is my ambition doing. Nothing else above the fold.
2. **Staff decide; the chairman leads.** Staff make their own calls within their mandate and beliefs (the manager picks the team, the director of football sells or keeps, the head of academy promotes). The game *shows* those calls, who disagrees and what followed. It never asks the chairman to approve them. If the chairman dislikes the pattern, they change the structure: the person, the mandate, the budget, the facilities.
3. **The club is a place.** Departments are rooms in the club (training ground, academy, offices, main stand, boardroom). Every room uses the same template: head + belief, NOW/NEXT, one or two actions, budget, commitments, staff. A room with a problem lights up on the club map; the player never has to hunt for it.
4. **Five tabs, one purpose each:** Week (play) · Team (squad, table, fixtures, transfers) · Club (rooms/departments, grounds, money) · Town (board, council, supporters, rivals, league) · Family (dynasty, wealth, legacy).
5. **Outcomes are felt, then explained.** Show the result big (score, table move, crowd), then the causal lines.
6. **Noise recedes.** Anything that touches no ambition, no stake and no person the player cares about goes to background news, not to the desk.
7. **Juice is allowed:** retro pixel art, a ticking clock, crowd meters, a newspaper that looks like a newspaper, a table row that slides up.

## 7. The test for every change
After building, play it at phone size and answer honestly:
- Did I know what this week was about within five seconds?
- Did I care about Saturday?
- Did I understand what my choices did?
- Did I want to press "next week"?

If any answer is no, the change is not done, however correct the engine is. Record these answers (short, honest) in the PR. Also check: did anything ask me to approve what a staff member should simply do? If so, remove it.
