# Pre-season implementation — 12 December 2026

Implementation of PRESEASON_DESIGN.md (339fff7). New careers use the six-week summer; existing in-season careers are preserved. The old setup interaction is no longer reachable through the new-career flow.

- Friendly simulation reuses playFixture on a cloned world, committing player fitness, form, morale and injuries and recording separate reports and actual friendly gate income. League results, appearances and goals stay untouched.
- Autonomous coaching market, real rival appointments, transfer bids derived from squad depth/quality, actual transfers and contract promises, ground capacity and repairs, season ticket sales, sponsor terms, public expectations and opening derby.
- Run `node terrace-96-president/preseason.test.cjs` for repeatable engine/command/mock-DOM validation. Ten passive seeds and active sale, renewal, repair, tickets, statement and coach appointments, plus save/resume; tested before commit. No human phone playtest or real browser deployment verification.
- Remaining gaps: coaching career histories and agent negotiation are deliberately first-pass models; sponsor terms use a simplified retainer/league-win model; wider rival recruitment is not a fully autonomous summer transfer market. The on-season caretaker replacement bridge and sponsor/agent commands have not had dedicated browser click tests. The game-feel charter is not yet validated. Do not treat the implementation as proof of enjoyment.
