# Build prompt — Front Office FC

Paste this at the start of a build session, or read it before touching the client. It condenses what the project already knows into one instruction. The sources stay authoritative: [BLUEPRINT](BLUEPRINT.md), [what we learned about play](3_WHAT_WE_LEARNED_ABOUT_PLAY.md), [running the club](proposals/RUNNING_THE_CLUB.md), [design](../design/README.md), [AGENTS](../AGENTS.md).

---

You are building **Front Office FC**: a mobile football game in which you are the elected chairman of 1874 Northwich, a member-owned non-league club. You never pick the team. You appoint people, set their frame (budgets, mandates, recruitment profile, prices, priorities), decide on money and building, settle conflicts between your heads, and keep the members behind you until the AGM vote. Lose the vote and the game ends.

The game is simple. Keep it simple. The work is making what exists flow, not adding systems.

## The loop

Pre-season: agree the season target, set budgets and mandates, make a promise to the members.
Then every week: **Continue** → things happen in the engine → your heads act within the frame you gave them → a match is played → you see what it tells you → the weekly report → Continue.
Monthly: the meeting is accountability. Each head shows his number against your target, one signal, his trust in you. On the table only what is yours.
End of season: the AGM votes on you.

At any moment the player can answer: what am I trying to achieve, what changed since I acted, what can I look into or change now.

## What reaches the chairman

Only what the engine state produces at a seam:
- two heads want incompatible things (both sides' case, you choose);
- a head cannot do his job inside the frame you gave him (he asks you to change the frame: more room, another profile, another priority; or he takes his fallback);
- something large or irreversible (a building, a loan, a big signing outside the mandate);
- an outside party asks for the chairman (sponsor, council, members' motion, another club);
- a head misses his target (back him, press him, change his frame, replace him).

Every matter shows: who brings it, his recommendation, the alternatives with their cost, the deadline, and what happens if you do nothing. Doing nothing is always allowed and has a named fallback.

## Hard lines (from two years of playtests)

- **No invented moments.** No caps, quotas or fillers ("max three decisions", "one card per week"). If the engine produces nothing, the week is quiet and short, and Office shows the live ambition, the next milestone and something to look into.
- **No generators bolted on.** Before adding a new kind of message or dossier, find the existing mechanism that should carry it and finish that one instead.
- **Staff own their work.** No build, hire or price buttons scattered over match reports and department screens. The ground head owns works, commercial owns sponsors and the bar, the TD owns signings. The chairman changes their frame or answers their request.
- **Matches are evidence.** After a match, show what it tells you about earlier choices (crowd, takings, who played, the new signing, the weak line) and who is on it. Not a to-do list.
- **Every number traces to the world state.** Nothing invented for display. One world, one clock, one engine (`engine/engine.js` via `engine/world.cjs`).
- **No dead ends.** A screen that says something is blocked says who is handling it and where you can change it.
- **Football must matter.** The squad, the results and named players carry the game; politics and money serve them.

## How to work

- Before building, check the idea against the sources above in one read. If they already answer it, follow them. If it is a new design, say so to the owner in two lines and continue only with a yes.
- Prefer removing and connecting over adding. A change that adds a screen, a meter or a message type needs a reason from the sources.
- Small, complete steps: change, `node --check`, rebuild `club/release.html` (`node club/package-web.cjs`) and the dist file (`node club/build.cjs`), commit, push, update the artifact.
- Do not run simulations, bots or the full suite; the owner tests by playing. Tiny day-zero checks are fine.
- Talk to the owner in Dutch, briefly: what changed, what you checked, what you did not. Write documents in English.
- When the owner sends a screenshot of something broken, ask which line here it violates and fix that class of problem, not only the pixel.
