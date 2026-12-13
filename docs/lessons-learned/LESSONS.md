# Lessons learned (2024–2026)

Before the reset this repository held nine Terrace '96 manager prototypes, a Terrace president game with members and departments, Northmarch (a layered single-file game with a system matrix and constitution), chairman, commissioner and simulator experiments, and about 150 branches. A lot of it worked, but none of it was a game the owner wanted to keep playing. This file says why, so the next build does not repeat it.

The evidence is in the other documents in this folder and in the repository history.

## 1. We built a simulation with decisions, not a strategy game

The [decision system audit](DECISION_SYSTEM_AUDIT.md) counted about 25 separate generators that created "cases" for the player: a bid, a complaint, a sponsor, a board question. Each was reasonable on its own. Together they made the game a queue of pop-ups to clear. The simulation ran underneath, but the player never felt it, because what reached the screen was invented to give the player something to do.

**Rule now:** decisions come only from the seams in the [vision](../game-design/GAME_VISION.md). If the world is quiet, the game is quiet. Quiet weeks are allowed.

## 2. Silent systems moved the club without anyone deciding

The [silent systems audit](SILENT_SYSTEMS_AUDIT.md) and later checks found systems that changed the club with no actor, authority or feedback. The worst case: AI clubs moved surplus players out of *our* squad every four weeks, with no consent, no transfer window and no message.

**Rule now:** every change to the club has an actor who wanted it, an authority that allowed it, and a trace the player can find.

## 3. Mechanics without football

Trust meters, mood bars, promise counters and "free evenings" kept returning in new forms. The rejected [first summer](FIRST_SUMMER_REJECTED.md) is the clearest example. It met its specification and passed every test, but it was meetings and counters with nothing around them about football. The owner's verdict: functionality built for its own sake, the minimum, with no depth.

**Rule now:** a relationship changes because something happened in football, such as a player sold, a coach chosen or a terrace closed, not because the player pressed "talk".

## 4. We knew the rule and broke it anyway

The vision already forbade artificial decision moments when the first summer was built. It was built anyway, for three reasons:

- the request was translated literally into features;
- the path of least resistance in existing code was followed;
- success was measured by zero errors.

**Rule now:** design first, apply the two vision tests in writing, show the owner, then build. "Tested" does not mean done.

## 5. Too many games, not one deep one

Each prototype restarted presentation, rules and economy: Terrace v1 to v9, president, president-ux, president-v2, Northmarch, chairman and commissioner. Process grew to match. A system matrix, constitution, validation contract and audit chain all came before anyone played. Systems were wide and shallow, and none was carried to the point where it was fun.

**Rule now:** one engine, one game, one slice at a time, played on a phone before the next slice starts.

## 6. Winning the vote became a route around football

The [long-term gameplay audit](LONG_TERM_GAMEPLAY_AUDIT.md) ran 48 bot careers over five and ten seasons. It found it was relatively easy to become a successful politician without building a successful football club. Cheap, predictable agreements with member blocs earned votes without improving the club. A youth-first or financially careful club could survive comfortably and never be promoted.

**Rule now:** politics enables club development; it does not replace it. Members judge the club, not the paperwork. Benchmark good leadership against the passive path and against "politics only": good leadership must win clearly, and bad leadership must be able to fail.

## 7. What did work, and is kept

- **The engine.** FootballSim (`engine/engine.js`) simulates a real pyramid with real clubs and players, deterministically. Kept unchanged.
- **The world boundary** from the foundation branch (`engine/world.cjs`): start, advance, mandates, save/load, rollover, with deterministic tests.
- **Members and blocs** from the Terrace president game: real factions with interests, representatives and votes. Re-implement the idea; do not copy the code.
- **Research** on real club governance, operations and recruitment (`docs/research/`).
- **The pre-season design**, approved by the owner as the first slice (`docs/game-design/PRESEASON_DESIGN.md`).
