# Governance research phase 2 — evidence and engine mapping
12 December 2026. Companion to FOOTBALL_GOVERNANCE_RESEARCH_LIBRARY.md. No gameplay changes.
Engine inspected: blob 9203d495036dce46bf04ff71c218cf706ea53ee8.

## Additional evidence
- [Barcelona project financing](https://espaibarca.fcbarcelona.com/en/about-the-project): proposed repayment from incremental venue revenues; member-approved financing ceiling. Forecasts are not realised income.
- [Barcelona 2023/24 annual report, economic area](https://www.fcbarcelona.com/fcbarcelona/document/2024/11/25/8fa8d8b8-01f7-4695-81ce-7b2048326b8e/ANNUAL-REPORT-23-24-EN.pdf#page=243): restricted project assets and dated debt maturities. Only relevant excerpt inspected.
- [Barcelona 2024/25 annual report, audit discussion](https://www.fcbarcelona.com/fcbarcelona/document/2025/10/20/a50c257f-0ea4-4a92-b6b0-cacf189801fc/MEM_2024_25_ENG_web.pdf#page=241): changed consolidation treatment, debt and covenant assessment. Do not compare fund totals across years without reconciling accounting scope.
- [DFL 50+1 explanation](https://www.bundesliga.com/en/faq/what-are-the-rules-and-regulations-of-soccer/50-1-fifty-plus-one-german-football-soccer-rule-explained-ownership-22832): economic ownership and voting control can differ. Not a universal rule for English clubs.
- [AZ 2025/26 accounts announcement](https://www.az.nl/inside-az/nieuws/2026/oktober/az-presenteert-jaarrekening-2025-2026): net turnover €56.5m; expenses €88.9m; post-year-end transfers recognised next year; forecast liquidity and profit are distinct. Announcement, not full audited accounts.
- [EFL Reading November 2023](https://www.efl.com/news/2023/november/01/efl-statement-reading-fc/): tax arrears triggered registration embargo and separate fee restrictions.
- [EFL Reading April 2025](https://www.efl.com/news/2025/april/22/efl-statement--reading-fc/): divestment deadline extended while immediate cash needs monitored.
- [EFL Reading May 2025](https://www.efl.com/news/2025/may/14/reading-football-club-under-new-ownership/): subsequent ownership change. Do not imply the 2023 embargo remains current.

## Engine audit (static, selected functions inspected)
| Mechanism | Existing foundation | Gap / required verification |
|---|---|---|
| Cash and reserves | reserved(), canSpend(), finance(), finReserve() | reservations cover cases, recruitment talks and member project; dated receivables/payables and restricted cash not established |
| Forecast | forecast(), finTick() | remaining fixtures, sponsor, gate, weekly costs; no explicit multi-season scenario or off-season cash schedule in inspected forecast |
| Staff authority | coachContracts(), recTick(), finTick() | vacancy crash and inconsistent renewal cost remain; repair before adding mandates |
| Case lifecycle | caseNew(), caseNote(), note(), active() | one active case per type; need subject identity and linked follow-up without parallel inbox |
| Recruitment | recTick(), recTalks(), recScout(), squadPlan() | use actual budget, wage room and window; no claim that conditional sale/agent promises exist |
| Academy | yaTick(), yaLoanWeek(), loanOut(), loanBack() | existing loan apps, ratings and progress; senior role/pathway evidence and real partner negotiation need verification |
| Projects | project(), mmProjectGate() | fixed cost/duration, one project, member approval at £100k; no contractor bids, lease or accreditation inspection evidenced here |
| Commercial | com(), sponsorTender() | multi-season sponsor deal and performance terms; facility hire displacement and conditional funding not evidenced |
| Politics | mmPactSettle(), mmPactTick(), mmPrepareAGM() | fixed +9 trust on delivery; current-season settlement; prior exploit remains |
| Clock | advance(), seasonEnd() | 14 rounds; final review before season; persistent milestones must survive rollover |
 
## Prioritise two vertical slices, not 54 features
### A. Academy pathway and senior squad bottleneck
Use real academy player IDs, age, contract, position, roleSkill, senior depth, loan apps and ratings. Trigger only when a ready prospect has a blocked pathway and a real contract or selection decision approaches. TD and youth lead return a concise report comparing actual depth and expiry dates. President chooses a bounded pathway mandate: fund loan coordination, protect a future vacancy by instructing TD to assess renewal, or retain depth during promotion push. Coach retains XI authority. TD must execute through existing loan/contract actions; do not promise a partner club if no actual destination is available. If no TD, secretary reports limited capacity. Review after four weeks and at season end: minutes/apps, development, contract status and squad depth. A failed placement can return with new evidence. No automatic trust award for mandate selection.
Acceptance: two distinct player histories generate different feasible options; loan/renewal actually changes state; no fabricated minutes; injury recall works; save/reload and season rollover retain evidence; same dossier cannot be farmed.

### B. Promotion readiness and competing capital
Trigger from actual table, remaining fixtures, licence(c,target), forecast and cash/reserved. Ground lead identifies actual missing licence items; finance calculates available headroom after existing commitments; TD reports real squad needs. Present at most three feasible routes: fund eligible works now, reserve funds pending evidence, or prioritise squad within existing budget and accept licence risk. Use project() and mmProjectGate() rather than duplicate construction. Approval reserves money exactly once. Staff follow up on completion and actual licence eligibility; report failed promotion separately from failed construction. Do not invent artificial pitch income, groundshare, lease, contractor offers or sponsor guarantees until those systems exist. Later extension: utilisation contracts and dated capital financing.
Acceptance: low cash, existing project, denied vote, late completion and failed promotion all produce distinct outcomes; no bypass of reserve or approval; no false licence success; no automatic sporting bonus.

## Shared dossier contract
State-derived trigger -> evidence snapshot with actual entity IDs -> staff recommendation -> president mandate (scope, resource cap, deadline, decision rights) -> execution using existing domain commands -> observable events -> review / failure / renegotiation. Reuse cases and news; add only missing fields after schema audit. No render-side mutation or RNG. Quiet weeks remain two clicks. Each dossier must specify what happens if ignored and who owns execution. Political support for a proposal is distinct from earned trust.

## Gates
1. Fix coachContracts vacancy and exact affordability; reproduce earlier failures.
2. Remove repeatable trust farming; cross-season delivery evidence.
3. Build slice A with existing systems; browser test actual click flow and save compatibility.
4. Build slice B; compare matched seeds and resource commitments.
5. Only then consider external counterparties, debt, restricted funds and professional employment model. These are substantial systems, not cosmetic events.
6. Human mobile playtest before expanding catalogue.

## Limits
This is a static mapping, not a comprehensive call graph or executed test. No full statutes, Dutch academy operating budgets, leases or contract samples acquired. No game code changed. International sources inform design; their regulations and monetary scales are not imported literally into Northport's fictional league.
