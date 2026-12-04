# Northmarch Classic 01

Source: main `ea91c4f00e519b1da0034008a91d5642eda7ab4b`, playtest/chatgpt.html (UX16). Claude branch comparison contained documentation-only changes. Experiment branch: `experiment/northmarch-classic`. Existing Pages workflow deploys only on pushes to main for playtest paths; D01 validation matches playtest/chatgpt.html, not this experiment. No existing workflow edited or dispatched.

## Implementation
- Standalone HTML copy with original simulation code and Classic presentation overrides.
- Separate localStorage keys `nmc_v1_auto`, `nmc_v1_save_`.
- One-page founding with defaults (sustainable strategy, top-half objective); advanced founding remains available.
- Home: standings, cash, forecast, form, fixture, prioritized decisions, last result and facilities.
- Five primary navigation destinations: Home, Football, Club, Finance, Legacy. Existing detailed pages remain reachable.
- Fast week action calls the existing advance function exactly once, builds a result summary, saves and returns Home. Watch uses existing matchday flow.
- Original detailed decision executors, AGM, transfer systems, projects, family and world simulation retained. No new simulation engine.

## Tests performed
- JS compilation passed.
- Eight-week simulation smoke test with rendering of Classic Home passed.
- Stub-DOM actual founding action, new save key, navigation, and 46 calls to the fast-week action passed; reached AGM in 1993, cash £6,319 in that random run, no game over. Football table, facilities, finance and family-tree screen generation passed.
- Watch flag correction syntax checked in af36a81784a8890c5b83fe17b0e23350092cb6c4.

## Open issues and limits
Not a complete implementation of the design prompt: detailed department/transfer screens and AGM retain much of their original UI. Decisions are prioritized, not yet semantically deduplicated. No new economy calibration; opening forecast may be negative. No real browser/mobile interaction or visual test, no ten-season multi-policy validation, no verified hosted preview. No claim that original engine defects have been fixed. External fonts optional. The file can be downloaded from GitHub and opened locally in a browser. Existing production Pages configuration does not publish the experiment; do not merge this branch to main or trigger production workflow to preview it.
