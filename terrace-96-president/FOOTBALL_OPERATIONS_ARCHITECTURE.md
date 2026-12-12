# Football Operations Architecture — design baseline
Supersedes the narrow implementation scope in GOVERNANCE_ENGINE_MAPPING.md. Read FOOTBALL_GOVERNANCE_RESEARCH_LIBRARY.md and GOVERNANCE_ENGINE_MAPPING.md for evidence and limitations. Existing academy-pathway and promotion-readiness implementations are prototypes, not accepted gameplay.

## Design principle
Model football organisations before generating dossiers. Simple mobile presentation must not imply simple decisions. Staff act autonomously within real authority, capacity, budget and contractual constraints. The president sets direction, appoints leadership, negotiates institutional commitments and resolves cross-department conflicts.

## Domain architecture
| Domain | Persistent entities | Autonomous work | Presidential intervention | Evidence basis (library IDs) |
|---|---|---|---|---|
| Football leadership | staff contracts, authority, philosophy, succession candidates | succession scouting, performance review, recruitment coordination | appointments, authority disputes, strategy | D |
| Recruitment | role needs, contract calendar, candidate evidence, agent offers, wage hierarchy | scouting, negotiation, renewals, sales | budget envelope, exceptions, competing priorities | B,D,Q |
| Academy | cohorts, individual plans, staff workload, senior role forecasts, partner agreements | intake, development, retention, placement, review | pathway model, investment, organisational alignment | S,T,A |
| Employment | contract length, availability, employment status, training schedule | negotiate phased transitions, identify retention risks | professionalisation mandate | B |
| Infrastructure | land rights, assets, utilisation bookings, works quotes, inspections | feasibility, procurement, construction, certification | capital programme, lease, relocation | H,R,F |
| Commercial | sponsors, tenants, hospitality inventory, conditional offers | prospecting, negotiation, renewal, utilisation | commercial strategy, major rights commitments | H,L,R |
| Finance | cash, restricted funds, dated obligations, receivables, debt, forecasts | cash planning, scenario comparison, covenant monitoring | capital allocation, financing, risk limits | C,W,X,Q |
| Governance | voting rights, reserved matters, representatives, commitments | consultation, scrutiny, coalition formation | negotiate consent, accountability, constitutional changes | E,P,G,W |
| External world | clubs, agents, lenders, municipality, league, contractors | independent offers, deadlines, refusal, competing demand | institutional agreements and escalation | R,F,W,X,T |

## Shared simulation contracts
Every commitment has owner, counterparty where relevant, scope, amount, dates, conditions, status and evidence of delivery. Distinguish forecast from realised result, consent from execution, cash from reserved/restricted funds, and staff advice from binding authority. Decisions must survive season rollover. External offers are generated on simulation ticks, never on render; counterparties evaluate their own needs and can refuse. Staff time is finite; research consumes capacity and time. No artificial trust rewards for opening or clicking dossiers.

## First full vertical domain: academy and senior football
1. Academy head maintains cohort and individual development plans based on observed ability, training progress, age, welfare and contract horizon. Uncertainty remains explicit; no visible omniscient potential.
2. TD maintains two-season role succession map: senior incumbents, age, contract expiry, tactical fit, youth alternatives and external targets. Coach supplies selection and performance needs; academy head supplies development evidence. Disagreement emerges from actual incentives and evidence, not scripted opposing dialogue.
3. Partner club market: real club IDs, level, tactical needs, available role, wage contribution, relationship and capacity. TD searches and negotiates; partner evaluates player and can reject, counter or withdraw. Playing-time expectations are not guarantees. Recall terms and contract expiry constrain placements.
4. President can commission a pathway review, authorise staff capacity, set wage/capital envelope, approve strategic partnership, or resolve conflict over succession and promotion risk. Cannot dictate weekly XI or negotiate every routine loan.
5. Execution: TD makes actual offers and renewals within authority; coach selects independently; partner club actually uses player in its own selection simulation or explicitly modelled competition. Record appearances and development from executed events. Review can trigger recall, new placement, contract negotiation or revised senior recruitment.
6. Annual cohort review: retained graduates, senior contribution, realised sale proceeds, actual wage and recruitment cost, blocked roles and missed opportunities. Multi-year evidence informs staffing, recruitment and member trust. No invented savings or guaranteed development.

### Acceptance scenarios
- Promotion-chasing coach needs experienced cover; two prospects compete for same future role. A partner rejects one due to depth; another offers a viable role with wage contribution. President authorises a bounded pathway plan, not a single loan.
- Youth-oriented coach and expiring senior incumbent: TD may recommend retention of prospect and non-renewal of incumbent; injury or poor performance changes the plan. No forced youth selection.
- Prospect contract expires before proposed loan ends: negotiation or retention must precede placement. Failed renewal can lead to actual departure.
- Staff vacancy, insufficient cash, full partner squad, rejected offer, recall, relegation and season rollover each have valid outcomes.
- Compare two matched-seed careers with different strategic interventions; actual squad, contract, financial and development outcomes must diverge for traceable reasons.

## Second full vertical domain: promotion and business transformation
Model actual division-specific requirements, current asset utilisation, dated quotes and inspections, employment transition, recurring costs and displaced income. Finance compares promotion and non-promotion scenarios, including existing obligations. Ground lead obtains feasible bids and external permissions; commercial lead seeks replacement revenue with conditional offers; TD prepares contract and recruitment scenarios. President negotiates a conditional capital programme and consent where required. Failure paths include contractor delay, denied permission, failed promotion, sponsor withdrawal and unaffordable professionalisation. Do not equate building completion with accreditation or promotion. Research inspiration: Bromley, Boreham Wood, FA, EFL, Lewes. Fictional league rules require calibration, not literal copying.

## Mandatory development gate
For each dossier family: cite research mechanism; map current code and missing state; implement required simulation before UI; demonstrate multiple genuinely feasible strategies and independent staff/counterparty actions; verify financial conservation, authority, deterministic rendering, save migration and rollover; play full browser chain including failure; document remaining gaps. A new button, static report or binary decision cannot satisfy this gate. No new dossier families until first domain passes. Quiet weeks retain two primary clicks; deep reports are optional drill-down, not mandatory scrolling.

## Status
Design baseline only. No game code changed. Source library is a first-pass evidence register, not comprehensive primary-document research. Exact implementation schemas, balancing and browser validation remain open. Existing P0 regression tests must be rerun before claiming stability.
