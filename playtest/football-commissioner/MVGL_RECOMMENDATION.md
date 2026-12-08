# MVGL recommendation — one generation, one real decision
8 December 2026. Proposal only. No approval to build or merge.

## Decision
Prioritize National Talent Chronicle with one meaningful Congress decision. The academy/homegrown financial incentives already connect club economics to lineup and recruitment, allowing short feedback without new football mechanics. Avoid implementing a separate talent factory screen or all three modes. Rival hypothesis: Football Economy may be better if the youth selection effect is too small/opaque. Congress-only is a fallback if playtest shows coalition puzzle stronger than football attachment, but risks contradicting owner fantasy.

Hypothesis: seeing a real existing player with a concrete opportunity, making one credible systemic choice, and seeing club response creates anticipation and voluntary further play. The real game loop:
Observe named football opportunity → choose policy or status quo → vote → anticipate next football milestone → see direct incentive/payment and real uncertain result → decide whether to revisit the question or follow the next milestone.
No forced second decision. "Maintain" is a valid strategy. Outcomes do not need to generate a fresh problem every time.

## Smallest viable test (one season first, then existing seasons)
- Netherlands, existing world and start state; no manual manipulation of initial ratings. Select 3–5 genuine existing U21s with measured season/previous minutes and squad context. If no data yet, say not measured.
- Two existing laws academy solidarity and homegrown fine, plus status quo. Use existing levels/terms only; allow repeal via existing Congress. No coaching programme until intake bug and rounding tested.
- Existing vote forecast and one substantive concession, if legal; no new political model. One summer Congress, checkpoint and existing election. Auto-close unchanged only after clear warning and option to stay at Congress.
- Reuse advance and UI play loop. Primary entry: one news story with entity link, context, direct forecast and next event. Other screens remain accessible but not competing for attention. First release is one season playable; 3-season mandate and fourth conditional season only once the first loop passes.
- One evidence trace: selection ranking with and without youth bonus at same instant (deterministic, no RNG consumed; no second full sim). Log changed XI IDs and score delta, actual recorded minutes separately, not all minutes causally attributed. Grant/fine from exact plan/settleLaw ledger. No policy attribution for goals/transfers/selection abroad without explicit path. News separates forecast, direct effect and observed outcomes.
- Persistent named follow (optional, no required choice), stable event keys, at most a few salient highlights; a debut requires reliable historical evidence or label first recorded appearance instead. Keep quarterly review, intake and national/league milestones. Never fabricate an event to fill a quota.
- No dashboards, new competitions, career objectives, hidden inactivity penalties, new laws, extra currencies, authored incidents, simulations for every possible rule, or new match engine.

## Decision gate sequence
0. Runtime baseline on branch in isolated local harness: confirm source audit, record seeds, youthResponse, cash drift and event flow. Inspect source gaps and compare unchanged baseline.
1. Paper/low fidelity comparison of three concepts, same data; no game code changes for this design task. Validate first-ten-minute comprehension.
2. Upon explicit approval, one vertical slice for A using existing engine and isolated save; don't merge to main. A/B comparison with baseline and alternative C presentation if necessary.
3. Test first season; only if clear agency and voluntary continuation, extend to three-year election and second generation.
4. Revisit longer-term goals only after players actually continue.

## Measurable runtime acceptance
- Each money plan sum of levies = sum of grants; validate cash, treasury and external additions at checkpoints. No double levy or duplicate event, no invalid cash.
- At least 5 fixed seeds per route (academy, homegrown, combined, none); compare actual grants, fines, U21 minutes, changed selections, squad quality, cash and club vote outcomes. Small sample is diagnostic, not statistically conclusive. Compare counterfactual lineup locally, avoid claiming full-world causality when random sequence diverges.
- Verify actual cash and youth incentive values correspond to card. Record player's age at counting, minutes denominator and club membership at event date. Check same save after reload.
- Test no-action path: Congress skip, pending agenda expiry, TV default, no-confidence and elections; if inactivity penalties arise without real commitment, flag before UI release. No forced clicks outside constitutional choices, with lawful default when appropriate.
- Next-event mode never skips a material event or election unnoticed; suppress repeated minor events in highlights but preserve press/history. Measure actual sim time; target p95 feedback <=2 seconds for next-event on target device OR progress and cancel with clearly explained slower behavior. Not a measured SLA.
- At 393px no horizontal scroll, controls touch sized, primary action visible, no stacked administrative panels.

## Human test: falsifiable, not a usability checklist
Recruit 6–8 independent target players, at least 3 with sport management experience and 2 who are not political sim fans. Counterbalance baseline and prototype order; no coaching except how to start. Timebox ten minutes, then explicitly give option to stop (no extra compensation for continuing). 
Record:
1. What football question are they trying to answer before first advance? Target 5/8 can articulate.
2. Can they name a player or club and why they care after first season or ten minutes? Target 5/8.
3. Can they explain an actual direct effect, without confusing correlation? Target 5/8.
4. Do they voluntarily inspect a relevant entity or compare terms rather than merely accept first option? Target 4/8.
5. Do they voluntarily continue and state why? Target 4/8, at least 3 mention a concrete pending football outcome or different strategy.
6. Compare choice with no-action route. If most cannot distinguish agency, stop; do not add notifications.
7. For those who continue, follow up after one day / optional 3-season test; observe actual return and second mandate interest rather than inferring 20-year retention. No pressure.
If fewer than eight testers, report raw denominators and use analogous proportions as exploratory thresholds. These thresholds are proposed design gates not evidence of product-market fit.

## Stop or pivot
- Interesting stories but no purposeful policy: try C's direct money allocation, not more story generation.
- Players like vote but don't care about football: try B in isolation and reconsider role.
- Policy effects frequently zero or invisible: test engine parameters and direct evidence before changing balance. Do not inflate to force success.
- Most prefer current baseline: investigate exact lost affordances, do not automatically ship redesign.
- Players want to play a club or coach: not evidence for Commissioner; revisit audience and core fantasy.
- Failure of all three: pause Commissioner development, preserve existing code. More engine depth is not the remedy by default.

## Outstanding work
Runtime and live browser playtests not run in this task; external games researched from public documentation/screens, no hands-on sessions. A source-inspected youth hook is not equivalent to validated causal impact. All illustrative stories, time budgets, numeric thresholds and design priorities are analyst choices for review. The original IDEATION remains unmodified in this round. No gameplay changes or main PR.
