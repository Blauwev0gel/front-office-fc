# Northmarch — Department Architecture Audit
Reconstructed from the original audit and user-supplied screenshots, 30 November 2026. Not a verbatim transcript. Baseline: UX02, main e001190c09319fae3914dfad51d7add77d6755a8. Static inspection, not reproduced bugs or validated simulations.

## 1. Architecture
The owner sets strategy, capital, appointments and mandates; Board and unlockable CEO coordinate governance and delegation. Eight operational departments: First Team, Football Operations, Academy, Medical, Commercial, Finance, Operations, Community. Sporting/business/institution are conceptual groupings, not separate implemented layers. Weekly simulation handles matches, finance, staff, projects and development. Existing retro tiles, navigation, matchday, inbox and newspaper remain the UX baseline; no redesign or rebuild.

## 2. Existing department engine
Leadership (skill, traits, philosophy, contract); organisation (capacity, specialists); mandates; free hand/consult me; execution (weekly work, projects, orders); performance (KPIs, diary, history). Staff autonomously scout, recruit, treat injuries and pursue sponsors. Current structure levels:
| Level | Setup | Staff capacity excluding head | Skill cap |
|---|---:|---:|---:|
| Not established | — | 0 | 0 |
| Volunteers | £0 | 2 | 8 |
| Part-time | £15k | 3 | 12 |
| Professional | £60k | 5 | 16 |
| Elite | £250k | 8 | 20 |
Higher levels have additional club requirements. Specialisation is currently largely prescribed by level.

## 3. Department audit
The following levers are proposals, not claims of implemented functionality.
### First Team
Existing: tactics, formations, selection, coaching, development, captaincy, cohesion and preparation. Owner currently sets season objective, autonomy, manager and structure. Proposed: results vs development, coaching priority, patience, staffing investment. Information: performance vs expectation, development, dressing room, tactical identity and DoF relationship. Judge managers beyond last five results.
### Football Operations
Existing: scouting network, regional assignments, uncertain reports, negotiations, squad needs and purchase evaluation. Proposed: age profile, recruitment strategy (academy/free agents/purchases), transfer risk, selling policy, scouting reach and financial authority. Information: squad needs, expiring contracts, negotiations, coverage, transfer outcomes and returns. Individual transfer approvals should be exceptions.
### Academy
Existing: age groups, coaches, recruitment, development, youth matches, scholarships, professional contracts and loans. Proposed: investment, catchment, pathway (promotion/loan/sale), development philosophy, retention. Information: cohorts, projected graduates, first-team minutes, alumni proceeds and costs. Long-term stories of youth players becoming club icons.
### Medical & Sports Science
Existing: prevention, recovery, specialist staff and injury-related tensions. Proposed: prevention vs recovery, return-to-play policy, specialist capacity and medical investment. Information: availability, injury weeks, recurrence, recovery and costs. Strategic risk policy rather than individual treatment decisions.
### Commercial
Existing: sponsor pipeline, local/national sponsors, ticket pricing, merchandise and campaigns. Proposed: commercial focus, ticket pricing, sponsor philosophy, partnership strategy and growth investment. Information: contracts, renewals, pipeline, revenue by source and occupancy. Sold-out stadium should trigger coordination with Operations, not repetitive marketing proposals.
### Finance
Existing: budgets, forecasts, appraisals, savings, loans and warnings. Proposed: minimum reserve, wage/revenue target, departmental budgets, debt policy, reinvestment and spending authority. Finance should prevent unaffordable commitments, not merely report overspending.
### Operations
Existing: maintenance, condition, construction, capacity and acceleration. Proposed: maintenance standard, capital priority, phased vs large construction, matchday standard. Information: backlog, occupancy, costs, outstanding commitments and expected returns. Projects accessible in responsible existing department tile.
### Community
Existing: school, grassroots, supporter and municipal relationships and projects. Proposed: investment, outreach priority, supporter engagement and local identity. Information: fanbase growth, trust, local talent and stakeholder relationships. Long-term advantage for smaller clubs.
### Executive
Unlockable coordination and delegation function; develop accountability and conflict resolution without forcing early-game bureaucracy.

## 4. Architecture findings
- Shared project budget, limited individual budget accountability.
- Fragmented financial controls across upgrades, construction, projects and events; recent budget reservations improve some paths, not proof of complete coverage.
- Capacity across projects and orders not consistently unified; existing integrity wrapper partly addresses this.
- Free hand/consult semantics differ across actions.
- Some project initiatives are chance-driven rather than needs-driven.
- Staff specialisation follows prescribed lists.
- KPIs weakly connected to agreed targets and resources.
- Cross-department planning limited despite existing conflicts.
- Verify whether finance appraisal randomness consumes simulation RNG; opening a screen must not alter future results.
Relevant modules: src/01_core.js, 04_sim.js, 05_people.js, 10_deep.js, 12_org.js, 13_ui_org.js, 14_loop.js, 17_ux.js, 19_inbox_budget.js, 28_engine_integrity.js, 30_budget_integrity.js.

## 5. Governance loop
Mandate → Resources → Authority → Execution → Performance → Review → repeat throughout season. Owner sets objectives, resources and limits; heads plan and execute; engine records outcomes and costs; owner evaluates and intervenes. People, not upgrade buttons.

## 6. UX integration
Existing showDept sections: Leadership, mandates, autonomy, team, activities, problems/opportunities, performance, structure, diary. Original concept grouped information as Overview, Mandate, Resources and Activity; this is exploratory, not approved navigation or redesign. Prioritise recommendations and performance; keep all relevant controls within existing department tiles. Example DoF report: need central defender, scouts find affordable targets, manager prefers experience while mandate favours youth; owner sees scouting, negotiations, alignment and an expansion proposal. Example data is fictional. Avoid long scrolling modals where possible without changing visual identity.

## 7. Gameplay through dependencies
Community relationships feed Academy recruitment; graduates need First Team minutes; DoF realises transfer value; Finance allocates reinvestment; Commercial benefits from identity; Medical and Operations support the cycle. A results-oriented manager can obstruct a youth strategy. Poor decisions can cause regression and successive relegations. Investment is not guaranteed success; avoid flat stacking bonuses.

## 8. Original roadmap
| Phase | Scope |
|---|---|
| D01 | Uniform department model and financial authority |
| D02 | Department budgets and unified capacity planning |
| D03 | Meaningful mandates |
| D04 | Autonomous needs-based plans |
| D05 | Performance and periodic reviews |
| D06 | Cooperation and conflict |
| D07 | Department UX integration in test version |
| D08 | Long-term simulations and balancing |
These are original conceptual labels, not release identifiers; reconcile with existing D05 releases before implementation. Validate each phase, not only D08. Preserve existing design and use UX lab https://blauwev0gel.github.io/front-office-fc/chatgpt/; regular playtest https://blauwev0gel.github.io/front-office-fc/playtest/ remains separate.

**Design rule:** The owner decides what the club should achieve and what resources are available. Staff decide how to achieve it. The owner bears the consequences.

External game and real-world research is a separate follow-up; no code changes or deployment in this documentation commit.
