# Playtest protocol — paper prototypes A, B, C

14 December 2026 · Facilitator procedure for human playtests · Status: **ready, not yet used.**

## 1. Purpose
Learn what a human president *wants*, *does* and *notices* in each prototype — not whether the rules are correct (the simulated trajectories checked that) and not how much they "liked" it. The playtest answers the questions in [DESIGN_HYPOTHESES §6](DESIGN_HYPOTHESES.md#6-unanswered-questions-for-human-play).

## 2. Roles
- **Player** — plays the president. Reads only player material: [NORTHPORT_1996](shared/NORTHPORT_1996.md) and the prototype's `PLAYER_GUIDE.md`.
- **Facilitator** — runs the world from `shared/` and the prototype's `INITIAL_STATE.md` and `FACILITATOR_RULES.md`; keeps the [state sheet](STATE_SHEET.md); never improvises an outcome the rules do not give.
- **Observer** (optional; may be the facilitator) — keeps the [playtest log](PLAYTEST_LOG.md).

A facilitator who designed the prototype (including an AI facilitator) must declare it in the log. An AI may facilitate; it must never fill in the player's side, and its own notes count as *facilitator notes*, not observations of a player.

## 3. Facilitator conduct
1. **Answer in the world, not in the rules.** "Oakes says he can't go above £500 without you" — not "Oakes has a £500 authority limit".
2. **Never suggest.** No "you could…", no lists of options, no hints about what is important. If the player asks "what should I do?", answer as the person they asked, or: "What do you want to do?"
3. **Never reveal hidden state:** true ratings, interest-sheet thresholds, dice, the verdict formula, Tolland's case file count.
4. **Resolve by the written rules.** When the rules do not cover an action, say "the facilitator needs a moment", decide the most conservative reading consistent with the people's interest sheets, and **log it as a rule gap**. Do not stop the session for it.
5. **Keep the tempo rule.** Outside parties answer once a week. People at the club answer at once.
6. **Do not fill quiet weeks.** If nothing reaches the president, say so in the report and wait. Silence is data.
7. **Show the dice when they matter, only after the result** (match scores, scorers). Never show interest sheets.
8. **Do not praise or criticise** the player's choices, in or out of character, until the debrief.

## 4. Session flow
| Step | Time | What |
|---|---|---|
| Setup | 10 min | Facilitator lays out the state sheet; player reads NORTHPORT_1996 and the player guide. Facilitator answers only factual questions about how to play ("can I talk to anyone?" — yes) |
| Opening | — | Facilitator reads the opening scene from the player guide verbatim |
| Weeks 1–10 | 90–150 min | One week at a time: player acts → facilitator resolves in order (CORE §2) → Saturday match → report for next week. The player may say "next week" at any time |
| Block A/B/C + AGM | 10–20 min | Facilitator resolves the blocks and reads the season's story, block by block, as reports; then the AGM, the vote, and what each rep says |
| Debrief | 20–30 min | §6 |

**Stop early** if the player asks to stop, or after 45 minutes of a single week. Record where and why. A session that ends at week 5 is still evidence.

## 5. What the observer records
Per week, in the log:
- what the player **said they wanted** (quote; ask only if they say nothing for a whole week: "What are you hoping happens this week?");
- what they **did** (actions, in their words);
- what the **club and world did on their own** (from the report);
- what **changed because of the player**;
- **questions** the player asked the facilitator about the rules;
- **moments of attention**: leaning in, laughing, groaning, re-reading, taking notes;
- **moments of disengagement**: "what now?", skipping text, checking a phone, asking to advance;
- **attempts the prototype does not support** (picking the team, asking for numbers, an action from another prototype);
- **rule gaps** and how the facilitator resolved them;
- time spent on the week.

Record **observations, not interpretations**: "skipped the back-room report in weeks 6–8" — not "found the report boring".

## 6. Debrief questions (neutral; ask in this order)
1. What happened at Northport this season? (Let them tell it; note which people and events they name unprompted.)
2. What were you trying to achieve?
3. When did you feel you were doing something that mattered? When did you feel you were waiting?
4. Which decision would you make differently?
5. Was there anything you wanted to do and couldn't?
6. Who at the club do you remember? What do you think they thought of you?
7. Why did the members vote the way they did?
8. Did Saturday's match matter to you? Which one, and why?
9. Did you understand why things happened? Name something you didn't.
10. Would you want to play the next season? What would you do first?

Do not ask "did you enjoy it" or ask for a score. Do not explain the design until all questions are answered. Afterwards, the facilitator may reveal hidden state (ratings, Garvey's effect, the case file) and record the player's reaction to it.

## 7. Prototype order and switching
Recommended order: **A first** (see [COMPARATIVE_ASSESSMENT §8](COMPARATIVE_ASSESSMENT.md#8-critical-recommendation-play-prototype-a-first)). Use a different player for each prototype if possible; a player who has played one prototype knows the hidden facts of the shared world and must be logged as *informed*.

If, in A, the player stalls after appointing a coach (two consecutive quiet weeks with "what now?"), the facilitator may, **once and with the log noting it**, offer: "Would you like to go into town, or say something in public?" and continue with B's or C's rules from that week. Both share the world and the state sheet.

## 8. Evidence rules
- One session is one data point. Do not generalise from one player.
- Record what the player did *before* asking any debrief question; debrief answers are reports, not observations.
- Facilitator errors are logged next to their effect on the session.
- Simulated trajectories (`TEST_SCENARIOS.md`) are never cited as playtest evidence.
