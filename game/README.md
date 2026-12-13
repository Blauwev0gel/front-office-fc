# game/

The new Front Office FC game. Empty on purpose: nothing is built until its design is approved.

## First slice: the pre-season

Designed in [PRESEASON_DESIGN.md](../docs/game-design/PRESEASON_DESIGN.md), approved by the owner:

- Six weeks before the first league match, driven entirely by the world, so every start is different.
- The interim coach is a real candidate with his own ambition: he may accept the job, stay on resentfully or leave.
- Bids, agents, friendlies, the terrace inspection, season-ticket pricing and the fixture list arrive because someone in the world wants something, not because the game needs a decision.

## Rules for code here
- Football comes from `engine/` through `engine/world.cjs`. No second simulation.
- Mobile-first. One playable page.
- Every system has an actor, a trigger, an authority, a real consequence and visible feedback. See [AGENTS.md](../AGENTS.md).
