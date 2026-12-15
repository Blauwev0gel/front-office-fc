# Front Office FC — instructions for every contributor and agent

One repository. One active engine. One game in development. Do not create a second.

## Read first
0. [Gameplay integration and interaction design](docs/game-design/GAMEPLAY_INTEGRATION_AND_INTERACTION_DESIGN.md): binding owner-approved standard, 15 December 2026. Read before every player-facing task. Gameplay integration and interaction design are the current priority; use the latest December tree and existing research/engine. The standard supersedes historical baseline references, not owner approval gates.
1. [Game vision](docs/game-design/GAME_VISION.md): what the game is and is not. Binding.
2. [Lessons learned](docs/lessons-learned/LESSONS.md): the mistakes we already made. Do not repeat them.
3. [Foundations](docs/architecture/FOUNDATIONS.md) and [Validation](docs/architecture/VALIDATION.md) before touching `engine/` or `tests/`.
4. The [integrated club foundation](docs/game-design/foundation/README.md): research and design hypotheses, not an implementation backlog or a validated game. Read only the relevant sections for the current design question. Resolve decisions needed for that slice with the owner; do not wait for every hypothetical subsystem to be specified.
   - The [game development methods study](docs/research/GAME_DEVELOPMENT_METHODS.md) investigates how to turn research into playable experiments. Its proposed workflow and experiments require review before implementation.
5. [Gameplay development framework](docs/game-design/GAMEPLAY_DEVELOPMENT_FRAMEWORK.md): binding experimental workflow; research does not validate enjoyment.
6. The design document for the slice you are building, in `docs/game-design/`.

## The game in one sentence
The simulation produces the gameplay; the gameplay never consists of artificially generated decision moments.

- **The world acts.** Other clubs, agents, players, members, councils and the press pursue their own interests whether or not the president is watching.
- **The organisation absorbs.** Staff decide within their mandate. The game shows what they did; it does not ask permission.
- **The president leads at the seams:** where interests collide, where a mandate ends, where something is large or irreversible, or where an outside party asks for the president personally.

Two tests for every feature, applied **before** building:
1. *Would this happen without the player?* If not, it does not belong in the world.
2. *Who wants something different here, and why?* If nobody, it is not a decision.

## Never build
- Approval gameplay, trust or mood buttons, counters that exist to be clicked, "free evenings" or action points.
- Decision generators that invent a moment because the game feels quiet.
- Functionality for its own sake: every screen must be about football, people and the club.
- A new engine, a copied engine, a second clock, a second published game or a parallel route.

## How we work
0. **Experience before functionality.** Follow the interaction-design standard: one coherent player journey, mobile storyboard, causal effects and playtest criteria before adding screens or subsystems. For TD/recruitment start with the squad and ongoing renewal, not discovery. Do not call a feature list, a working button or green CI a playable experience.
1. **Design first.** Write the design in `docs/game-design/`, check it against the vision tests and show it to the owner. Build only after the owner agrees.
2. **Build the smallest coherent slice** on `engine/`. No string-patching of the engine; changes to `engine.js` need a deliberate review and a new baseline.
3. **Facts trace to state.** No fabricated scores, transfers or mood changes. Players do not see true attributes.
4. **Tests are necessary, not sufficient.** Zero errors does not mean done. Every player-facing change is played on a phone-size screen, and the PR records what it felt like: what did I want, what did I do, what did the club do on its own, what changed because of me.
5. **Record what was borrowed, rejected and not tested.** Unresolved blockers go in the PR, not under the rug.

## Repository rules
- Develop on a branch; the owner merges to `main`.
- Old prototypes, routes and branches live in history and the backup bundle. Do not restore them into the active tree without owner approval.
- Documents are written in English. Talk to the owner in Dutch.

## Research-first development (owner instruction, 14 December 2026)
Before building any gameplay area, research real football operations and relevant game interactions, distinguish evidence from hypotheses, audit existing engine, define causal scenarios and authority, then design interface and implementation for owner review. Use the FM-inspired inbox/calendar and contextual navigation direction; do not turn scenarios into random approval queues. Start with academy research: [comparative club models](docs/research/academy/COMPARATIVE_CLUB_MODELS.md). Research is not approval to implement.
