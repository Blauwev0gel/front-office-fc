# Development protocol
Working branch northmarch-chatgpt; reference claude/loving-goodall-uv00vn; entrypoint root index.html. Never overwrite original or shared live site.
## One end-to-end cycle
1 Synchronise: fetch heads and exact blobs; check docs/release log; compare reference changes since last review. Protect working branch and record baseline.
2 Design: select coherent player-facing improvement plus necessary foundations. Define tradeoffs, consequences, integration and acceptance criteria. No separate approval cycle unless essential.
3 Build: implement complete feature and relevant UI/state; preserve existing mechanisms and visual identity. Make targeted fixes rather than broad rewrites.
4 Integrate: validate all affected layers and actual rule effects; handle old saves and failure states.
5 Test: bounded local deterministic scenarios and browser smoke where available. Start with small runs, expand only as justified. No CI manually triggered unless explicitly requested. Report exact runs, seeds, failures and untested aspects; human enjoyment cannot be proven by simulation.
6 Release: commit only to own branch, verify readback and SHA, update release log, deliver playable artifact or verified link if available. No automatic merges or live publication without permission.
## Two workstreams
Foundation: correctness, economy, saves, reliability. Gameplay: club development, agency, people, politics and dynasty. Substantial releases progress both; focused correctness hotfixes allowed.
## Gate
No known new critical regression, actual meaningful gameplay, complete UI/actions and state effects, compatibility or explicit migration, verified commit. If blocked, deliver verified partial results and state what remains; never claim unexecuted work.
Use the full audit for defect backlog and test proposals, not as a rigid sequence that postpones gameplay.
