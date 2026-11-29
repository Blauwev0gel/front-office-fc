# Office refinement — implementation and bounded validation

**Superseded for current structure:** see [the ownership correction](STRUCTURE_CORRECTION.md).
The original checks below established function, not the suitability of the
staff/inbox placement; the owner rejected that composition.

29 November 2026. Extends the existing Release 05 context-led Office. No new
gameplay or save schema. See [research and audit](RESEARCH.md) and the
[three mobile wireframes](wireframes.html).

## Implemented

- Removed all Office accordions, including distant fixture, ambition, staff,
  optional opportunities, decisions and personal history disclosure.
- Kept actual season/window/match/cash context and urgent-first decisions.
  All urgent requests remain directly visible even when there are more than
  four. Remaining requests open the existing modal presentation in one tap.
- Ambition description is immediately visible; nearest promise and latest
  active story are summarized, with the existing Chronicle retaining depth.
- Match preview, staff report and opportunity list reuse the current modal,
  badges, portraits, state and actions. Staff report exposes all retained log
  entries rather than only seven.
- Proper retro buttons replace tiny link-style controls. Message and
  opportunity rows and Gazette teaser are semantic buttons. Original newspaper
  serif type and paper palette are preserved.
- Directors' box uses existing choice cards instead of a select dropdown.
  Existing invitation and decision handlers save immediately after selection.
- Modal dialog semantics, keyboard focus containment, Escape for Office report
  panes and focus return to the triggering action. Office scroll position is
  retained when closing a report.
- Fixed navigation height now includes its border, leaving a full 44px touch
  area. Continue retains its existing weekly/match/AGM behavior and no gate.
- Synchronized shipped finance, staff, Academy and UI improvements back from
  index.html into src before changing UI. The build can now reproduce them.

## Actual comparison

Real game in headless Chromium with mobile touch, original fonts loaded,
same seed-42 saved state, 390 × 780 CSS pixels. This is the actual generated
game, not a manually reconstructed static mockup.

| Measure | Claude reference | Release 05 before | Revised |
|---|---:|---:|---:|
| Document height at 390px | 1311px | 926px | 967px |
| Office native disclosures in this snapshot | — | 3 | 0 |
| Undersized Office/Continue/navigation buttons | — | 9 | 0 |
| Gazette heading y position | — | 235px | 281px |

The revised page is 26% shorter than the latest Claude Office in this state,
but 41px taller than Release 05. This is an explicit tradeoff for usable buttons
and visible ambition information, not a claim of universal scrolling reduction.
The Gazette remains above the Continue dock. No text was shrunk to force fit.
Task identification time and preference were not measured with players.

Screenshots:

- [Claude reference, same state](claude-390.png)
- [Before at 390px](before-390.png) / [after at 390px](after-390.png)
- [360px before](before-360.png) / [360px after](after-360.png)
- [640px before](before-640.png) / [640px after](after-640.png)
- [Cash crisis](crisis-390.png), [actual staff report](staff-report-390.png),
  [390 × 600 short viewport](after-short-390.png)

Full-page screenshots include the fixed dock at its viewport position; content
below it remains reachable by normal scrolling, with reserved bottom padding.

## Lightweight checks performed

- Build and complete JavaScript syntax check passed.
- Exact simulation-module comparison against the shipped baseline passed:
  world, matches, finance, people, events, founding, depth and organisation logic
  are unchanged. Source recovery preserves previous edition improvements.
- Mobile overflow, Office native folds and 44px button dimensions passed at
  360, 390 and 640 CSS pixels. Short 600px-height viewport also captured.
- Actual clicks: match preview, close/Escape/focus return, Money, Gazette,
  agenda picker, Office navigation, all-decision report, directors' box choice,
  decision response, Continue and reload from the pre-existing save format.
- Six actual department requests generated via the existing `deptRequest`
  event remain available in the decisions report. Six controlled urgent
  requests all remain visible on home. Real `cashCrisis` event moves first.
- Staff report opened with real log outcomes after two weekly advances.
- Eleven isolated UI scenarios rendered without mutating the serialized game
  state: founding context, quiet preseason, busy summer, imminent fixture,
  cash crisis, multiple requests, academy report, late season, box unlock,
  dynasty context and pending AGM.
- No browser page errors. Raw measurements: [smoke-results.json](smoke-results.json).

Scenario flags are controlled render fixtures, not proof that a decades-long
career or promotion battle was simulated. The Academy report visibility fixture
uses a clearly labeled controlled log entry; actual autonomous staff reporting
was checked separately. Two short weekly advances and one clicked Continue
replace the previous expensive season simulations. No heavy test suite or new
CI test job was run. Browser checks were repeated only after a concrete failure
(old local browser-driver mismatch, undersized nav, or a changed render).

## Limits

No physical iPhone/Android playtest, user study, exhaustive late-career save
corpus or economic rebalance. No new light theme: the existing Claude navy
presentation is retained. Dropdowns in unrelated Club/setup/match-lineup
screens were outside this Office refinement. The latest Claude branch remains
unchanged. Publication copies only the verified game into the existing
`main:playtest/chatgpt.html` deployment input; no other edition is replaced.

## Publication verified

Implementation commit `ecab2d513d0f654d9e6988e3df0bc30d5684951c` pushed to
`northmarch-chatgpt`. Publication commit
`8ecdd6475d2e83ad92d12d3ec729d6eb9df28925` changes only
`playtest/chatgpt.html` on main. The existing [Pages deployment](https://github.com/Blauwev0gel/front-office-fc/actions/runs/46275947927)
succeeded in 19 seconds; this was the sole deployment run triggered for this
refinement. No workflow changes or manual CI triggers.

The [live ChatGPT Edition](https://blauwev0gel.github.io/front-office-fc/chatgpt/)
returned HTTP 200 and its complete HTML matched the locally verified game
(line endings normalized). SHA-256:
`9b5e4615bc2ec5c0335d61a9c11b95ed2582f128edaaae539d4827542393b33e`.
Source reconstruction and remote branch readback also matched. Claude's remote
head was rechecked and remains `48b2e7ab40d9334335cec50bea8a83ccfc83f186`.
