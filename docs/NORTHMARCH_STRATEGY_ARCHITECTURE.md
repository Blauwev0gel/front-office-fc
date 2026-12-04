# Strategy architecture — pre-code audit
Baseline main gameplay blob fe188edddf62fa63aced51f71bd94ea6eef39810; PR1–5 retained.

## Effective routes
- GROWTH_DIRECTIONS, growthDirection and growthProjectScore (~8230) feed project selection and development panels; UX15_ALLOC/strategyAlign (~8976) already propose allocations through initiativeResolve, with eligibility checked by initiativeLive. CEO dpContent wraps growthDirectionPanel; the later panel wrapper adds Discuss allocation. The only direct live writer found is ACT.growthDirection. Initial absence is treated as balanced. ux12Positions/ux13CommercialPositions, succession and seasonEnd wrappers consume the direction. Retain their existing effects and resource gates.
- PLAN_GOALS (~4390), setPlan/revisePlan/reckonPlan, headSuggestions, PR4 ambStory/ambSteps/ambContinueHtml and PR5 syncPlanObjective remain annual authority. No new annual judgement. Link annual items to targets by their goal keys; only actual outcomes count.
- PR3 wizardAct/showWizard final wrappers (~11149) own step IV; extend there. Home ambitionsCard (~10996), vHome wrapper and PR5 legacyHomeHtml are existing routes. Keep AMBS/amb/ambDone independent; do not merge LEGACY/name reputation, pursuits, doctrines or identity.
- AGM step 0 review, 1 dividend, 2 existing planner, 3 budgets, finishAGM wrappers; PR4 S.my.agm.choices/draft persistent. Add strategic review within the existing flow before planner on expiry. Capture year-end measurements before player season counters reset, in reckonPlan wrapper before or after its verdict. No separate annual strategic judgement.
- boardVote/openVote/execVote and ACT.voteCall (~2036/2382/2906/3066) already implement actual shareholder majorities, favours, leverage and result. Add a strategy motion to execVote; persist pending motion in strategy state, revalidate term/revision and owner before vote execution. No fictitious veto. Existing commitments remain, recheck via commitmentCheck. No automatic allocations, loans or spending.

## Data model and targets
One extension S.my.strategy={k,from,to,targets:[{m,base,goal}],rev,history,annual,auto,pending}. growthDirection is synchronized compatibility value. from/to are inclusive season years (from+2). history records snapshots of ended terms; retain ambStory references and blockers, bounded like other history. Annual snapshots are evidence, not a second staff assessment. Preserve existing goals and legacy at migration. balanced or missing → provisional inferred direction, explicit confirmation required. Nonbalanced → current-season term.
Map academy Homegrown, promotion Powerhouse, community People's club, trading Talent factory; add sustainable and institution using existing Finance/Ops project types and existing allocation proposal model. No effect on direct simulation coefficients.
Proposed relative targets (cap by existing maximum; omit already maxed levels if alternative available):
academy youth dept +1, academy facility +1, regular graduates +2 relative to start (season appearances snapshot).
promotion division improve by one where possible, season league finish improve from starting/last known rank, training facility +1.
community supporters +10 capped at 100, existing community dept +1, schools link +10 capped.
trading scouting/DoF dept +1, regular academy graduates +2, cumulative positive transfer receipts from actual season finance entries if reliable; otherwise training level +1 (verify ledger key).
sustainable profitable seasons +2 within term, cash improvement relative to opening cash, finance dept +1.
institution ops dept +1, training facility +1, stadium facility +1.
No fixed professional targets; targets are illustrative, not promises. Never infer causes from correlation.

## Authority and timing
At expiry Renew/Adjust/Replace available via AGM; renewal or replacement starts next three-season term; Adjust at expiry also renews term (otherwise an expired term would remain expired). Mid-term change of direction starts a fresh term in current season; target-only adjustment keeps end year, preserves original baseline and changes remaining target; record before/after. Existing majority >50% via real vote for early motion; no invented board constraint. Justified if relegated recently (last season), live finance crisis/distress or open boardChallenge. Otherwise board memory cost -6 vs -2 justified, applied only once on passing; no financial penalty. Actual existing plan commitments are checked, not cancelled. Design choice to confirm with owner: exact target increments and conservative majority/cost. No required new top menu, parallel engine or balance rewrite identified; proceed with smallest extension.

## Validation
Fixture test natural AGM boundary, relative metrics, vote pass/fail/stale, reload, manager sync, old saves; all existing suites and seeded careers; real browser gate remains distinct. No claim of completion from audit.
