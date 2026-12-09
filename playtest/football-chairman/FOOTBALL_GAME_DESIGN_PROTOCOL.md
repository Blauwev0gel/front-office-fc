# Football Game Design Protocol

Status: owner-approved design protocol for Football Chairman, applicable to every task in this scope.
Purpose: design a fun football game rather than a collection of simulation features.

## Binding principle

Design from football and gameplay, not from existing code, available functionality or technical implementation possibilities.

A decision, event, screen, dashboard, statistic or collection of choices is not a gameplay loop. Existing GitHub code is a technical toolbox, not the starting point or a constraint on conceptual design. Do not let earlier failed designs become mandatory merely because they exist.

Keep the chairman role: the club and the football world act autonomously; the player sets direction, delegates and intervenes where meaningful. Underlying simulation depth must not require equivalent operating complexity. Protect the fast mobile flow. No balancing or unrelated expansion unless explicitly requested.

## Mandatory design process

For every proposed game concept:

1. Research the real football process, including people, responsibilities, interests and interdependencies.
2. Study relevant successful games and identify the concrete mechanics that contribute to their gameplay. Prefer proven concepts over invention for its own sake. Separate documented mechanics, inference and untested hypotheses; do not equate commercial success with proof of a mechanic.
3. Define each actor's autonomous behavior, including what happens when the player does nothing.
4. Describe how the process develops through time, which information changes, and how other processes respond.
5. Establish when, why and at what level the player can influence the process.
6. Demonstrate how decisions have immediate, delayed, indirect and unexpected consequences.
7. Demonstrate how those consequences produce new situations, constraints, opportunities and decisions.
8. Work through at least three different trajectories through the same gameplay loop, including failure and a trajectory with little player intervention.
9. Critically evaluate predictability, repetition, micromanagement, superficial choices and dominant strategies.
10. Only after conceptual validation inspect the implementation to determine what existing code can be reused.

Do not use a predetermined success story as evidence that a loop works. Specify the mechanisms capable of producing such stories independently. Do not claim a paper exercise or automated test proves that a game is fun.

Do not start implementing a new gameplay concept until there is a convincing design rationale for why someone would want to play the process repeatedly, and the owner has authorized implementation. An explicit implementation request authorizes the stated scope, not unrelated features.

## Practical design gate

Before implementing or recommending a substantive gameplay change, answer:

- What happens if the chairman does nothing?
- Which actors act independently, on what information, with which goals and authority?
- How do concurrent football processes interact? What happens when their priorities conflict?
- Can new information, other clubs or changing circumstances alter an ongoing process?
- How can the player prepare, anticipate, delegate, intervene or deliberately wait?
- Can the same action lead to different plausible outcomes?
- Which state changes now, which changes later, and how can the player see the causal connection?
- How do those state changes alter the next available choices and generate another cycle?
- What makes the twentieth repetition different from the first?
- Why would a player care about this specifically as a football experience?
- Which parts are supported by research or existing evidence, and which remain hypotheses?

A proposal that cannot answer these questions is not ready to implement. Revise it rather than building a shallow version. Do not use a scripted set of three options as a substitute for a running process. Do not rely on arbitrary event quotas or satisfaction-meter changes alone as evidence of impact.

## Validation and proportionality

For design work, show a football-first causal model, interacting actor lifecycles, and at least three worked trajectories: successful, failed and low-intervention. Explain where the loop can become boring or break.

For implementation, test the agreed loop from trigger through autonomous execution, player intervention (if any), outcome, feedback and subsequent trigger. Include a no-intervention scenario, adverse outcome and repeated cycles. Check that unrelated game modes are intact and the mobile flow has not regressed. Distinguish code tests, actual browser playtests and human playtesting. Report unresolved limitations. Existing analyses remain historical evidence, not binding architecture.

For small bug fixes, presentation changes, status queries or maintenance, apply the same principles proportionately: identify the relevant player impact and verify the requested change. Do not turn every small task into a lengthy research project or repeat all ten steps verbatim. Reopen the relevant design protocol before substantive work; do not simply assert compliance.

## Current research focus: Football Recruitment & Squad Building

One subject at a time. Study the real football process and proven gameplay mechanics before inspecting the implementation as a design source. Treat the following as a connected ecosystem, not separate menus or a feature backlog:

- Squad planning and succession planning.
- Recruitment strategy and scouting processes.
- Market dynamics, competition and availability.
- Relationships between manager, technical director, recruitment staff and chairman.
- Negotiation, mandates and decision-making.
- Integration of signings into the squad and their performance.
- Evaluation of recruitment outcomes and organizational learning.

Define parallel work, timing, information updates, ownership, exceptions, downstream consequences and repeated loops. Recruitment should continue while the player watches matches and runs the club. A transfer choice is just one moment in the process.

The illustrative September-to-summer recruitment sequence discussed with the owner is a design hypothesis, not an approved implementation or evidence that the loop works.

## Scope and precedence

This protocol governs Football Chairman work on this branch. It supplements the repository's general safety, isolation, engineering and validation requirements. When earlier Northmarch design documents conflict on conceptual direction, this newer owner-approved protocol takes precedence for Football Chairman only. Other games, branches and published versions are unaffected. Explicit newer owner instructions supersede this document.
