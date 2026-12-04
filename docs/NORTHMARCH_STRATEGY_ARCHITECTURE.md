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


## Implementation and actual evidence
Final gameplay blob b09e392e2b61c5e260efc370337cdedca63d92bb. All 13 top-level suites executed in V8 with mocked DOM and Node I/O, not actual Node CLI: ambitions 41/41, build-brief 4/4, circle 15/15, gameplay-loop pass, narrative-scenarios 29/29, proposals 44/44, town-council pass, traditions 16/16, ux13 pass, work 52/52, headless 12345 three seasons, narrative 12531/20441/7919 each 138 weeks, no runtime errors in the long runs. UX12 fails only the existing underperforming-head restructure check. Six new strategy checks and updated founding/Home assertions. Early vote rejection uses a constructed opponent stance; reload uses JSON state and migrate, not browser storage. Earlier intermediate blob f26a03cc also ran four three-year careers with explicit renewal; final presentation/staff-feedback patch reran all 13 suites, not the four custom careers. All four had zero caught runtime errors and no game over.

| Scenario (fixture, not browser) | Seed / action | Term-end actual vs target | Renewal |
|---|---|---|---|
| Tight cash | 12345, constructed starting cash £10k, sustainable, annual suggested budgets | profitable seasons 2/2; cash £28,546/£12k; finance dept 1/2 | 1995–97 |
| Active sporting | 321, promotion direction, 16 dossier orders, annual budgets | division improvement 1/1; places above bottom 13/3; training 0/1; promoted year 3 | 1995–97 |
| Delegated | 12531, academy direction, appointed existing staff, no proactive orders, annual budgets | youth dept 1/2; academy 0/1; graduates 0/2 | 1995–97 |
| Mid-term change | 20441, constructed cashCrisis proposal W11 (not naturally generated distress), actual shareholder vote carried, sustainable → community | fans 70/57; community dept 1/2; schools 100/18 | 1995–97, two archive entries |

Target catalogue: net transfer proceeds use existing signed Transfer fees ledger, not gross receipts; graduates use unique player IDs captured at each season close. Financial target increment 15% of opening cash (at least £1k); trading target 10% of cash (at least £1k). Provisional strategy keeps balanced operational effects until confirmation. A change of direction starts a fresh term, adjustment retains the current term. At expiry all choices renew term. Adjustment currently offers moderated targets, not per-metric input; some already-minimal targets cannot be reduced. Full natural activation of crisis, successful all-target career, complete target-link evidence, all three choices via real UI and actual browser reload not established. No T4/T5 acceptance.

## Owner mobile playtest script
Use normal founding (not Quick start), choose Homegrown, pathway or Steady progress, optional mayor legacy. Confirm that preview targets match opening state. The seed is generated by the existing founding wizard; use a saved starting game for exact replay; fixture seed 321 is not a selectable UI seed. Play without forced spending. Check Home: three horizons, strategy term remains during annual adjustments, annual objective is sole manager judgement. At AGM 1 and 2 inspect strategic progress and blockers, continue or change annual plan; reload midway. At AGM 3 inspect Strategic review, actors and real target results; choose Renew/Adjust/Replace, reload before confirming season plan, verify archive/new term. From CEO/Home propose a mid-term revision, inspect actual shareholders, withdraw or call vote, reload while pending. Check strategy has not changed on withdrawal/defeat, and a carried change creates the correct term. Verify in 390×844 actual browser; container git ls-remote failed DNS (Could not resolve host github.com), so this was not performed. No human feel claim.

## Acceptance against design §8
1. Partial: founding handlers and HTML tested, not human/mobile.
2. Functional evidence: annual plan revision/AGMs retain term in fixtures.
3. Partial: 4 natural season-transition careers through renewal; Adjust/Replace at expiry not separately browser verified.
4. Partial: genuine vote pass/reject, reload and replay checks; constructed crisis, no natural crisis trigger verified.
5. Partial: existing project scoring/allocation preserved, target linkage mapped by goal keys; no exhaustive natural proposal trace.
6. Functional evidence: relative state measurements, preserved annual verdict, no fake youth verdict.
7. Partial: migration and JSON reload in fixtures, real browser save/reload open.
8. Not verified: mandatory mobile browser playthrough.
9. Not verified: human comprehension/feel.
