# 08 — Decisions, evidence and design validation
Status: design proposal; no runtime test or external source re-verification in this change.

## Decision register
| ID | Status | Decision / unresolved issue |
|---|---|---|
| D01 | Owner direction | Document the foundations before building. One repository, one game, one engine. |
| D02 | Approved existing vision | Member-club president; Northport FC; autonomy, presidential seams, football-first. |
| D03 | Approved existing onboarding + latest clarification | Start late June 1996, six weeks, interim candidate; onboarding may be guided. |
| D04 | Proposed | Full function map; flexible combined jobs, outsourcing and capacity-dependent specialisation. |
| D05 | Proposed | Staff assignments, mandate envelopes, fallback ownership and cross-domain work. |
| D06 | Proposed | Physical asset catalog with site rights, scheduling, utilisation and capital lifecycle. |
| D07 | Proposed | Shared obligations and cash, operating costs and resource reservation. |
| D08 | Proposed | Actor-specific information and persistent matters; proactive initiative plus genuine seams. |
| D09 | Open — owner | Starting constitution: president versus board powers; member eligibility, election and removal process. |
| D10 | Open — research/design | Starting staff, pay, contracts, club cash, facilities, land tenure, league pyramid and fictional licence requirements. |
| D11 | Open — research/design | Fictional competition, transfer, employment and licensing rules; technology is not historically gated. |
| D12 | Open — architecture | Reconcile current engine's generated heads, legacy approval/mood/AGM, facility levels and existing data years with approved start. |
| D13 | Open — design | Choose initial integration slice after full foundations review; decide depth/abstraction per function and UI experience. |
| D15 | Owner clarification, 13 Dec | 1996 is fictional; modern organisational structures and technology are permitted. No historical authenticity gate. |
| D14 | Out of current scope | Personal wealth, family dynasty, commissioner mode, separate game variants; retain historic research, not commitment. |

## Source-to-design register
| Existing evidence | Design use | Limitation |
|---|---|---|
| Real-world operating model (research) | Functions, board vs staff, cross-department budgeting | Mostly professional cases; adapt to club scale |
| Football operations architecture | Shared commitments, academy pathway and promotion readiness | Proposed; historical implementation references |
| Recruitment design study | Evidence, scarcity, market, successor planning | Desk research, not controlled enjoyment evidence |
| Governance research / mandate design | Formal votes, member interests, funding and accountability | Different legal regimes; exact fictional constitution unset |
| Lower league climb / lessons learned | Real scarcity, licence, visible progress, failure, avoiding politics-only strategy | Prior prototypes; not current runtime proof |
| Nine-game research | Delegation, people, visible growth, institutional power | Research synthesis, not comparative hands-on testing |
| Current engine source | Existing staff, market, facilities, finances and football | Static sample only; no claim all features autonomous or appropriate for Northport |

## Design gate before code
Review these docs together with approved vision and onboarding. Resolve ownership of each state, who acts, fallback, authority, resources, visible outcome and failure. Research scale-appropriate baselines; define fictional rules rather than importing real regulation wholesale. Avoid implementing catalog breadth. Select one integrated slice only when the owner approves the design; establish source baseline, measurable outcomes and what is deliberately out of scope. Do not introduce a second engine, world, clock or financial ledger.

## Paper validation (proposed scenarios, not results)
| Scenario | Expected trace |
|---|---|
| No TD, secretary busy, rival approaches | Real approach survives vacancy; fallback or delay, no unapproved sale |
| Two departments competing for one wage envelope | Reservations prevent double spend, coordination/exception is traceable |
| Academy oversubscribed, local rental rejected | Capacity and staffing constrain options; no automatic development bonus |
| Stand closed before big match | Certified usable seats, actual inventory, lower possible gate, revised forecast |
| Contractor delayed, promotion uncertain | Real committed costs and changed dates; eligibility not guaranteed by payment |
| Interim versus outside coach | Match evidence, career choices, signed terms and relationships persist |
| Good coach gets outside offer | Real candidate/club preferences and budget, staff continuity consequences |
| Member faction unhappy but president credible | Evidence-based support differs from immediate satisfaction; only members vote |
| Relegation and shrinking payroll | Existing contracts persist, negotiated downsizing, organisational consequences |
| Passive versus delegated leadership | No mandatory approvals; no random inactivity penalty; distinguish good setup from neglect |

## Technical and gameplay acceptance
- Determinism given same seed and actions; different leadership under matched seeds must diverge causally, not via arbitrary buffs.
- One authoritative money, transfer, employment, asset, vote and match record. No duplicate payments, players, votes or capacity bookings. No render-side changes.
- Save/load and year rollover preserve contracts, work, knowledge, evidence, relationships and construction. Test failed execution, vacancies, stale quotes and rejected consent.
- Headless long-run report across multiple seeds: trace opportunity/decision origins, ignored matters, unresolved dependencies, sporting/financial outcomes and failure. Inspect representative histories, not just event counts. Compare passive, well-delegated and competing strategic paths; no single guaranteed winner.
- Mobile human play: can player explain the club, initiate a meaningful action, see staff work without approvals, recognise a genuine trade-off, trace later consequences, want to continue? Use same start with different intentions; record actual observations, not imagined enjoyment.
- A decision count, a long text, zero errors or an attractive screen alone is not success.

## Known limitations and next review
This library defines scope and relationships, not executable schemas, exact formulas, complete role staffing for every division or balanced economics. Scale and economic calibration, constitution and initial club configuration still need explicit review. No game implementation is authorised by this document. No external archival or deployment changes are included.

## V0.3 — additional design decisions and gates
| ID | Status | Decision |
|---|---|---|
| D16 | Proposed | Estate services are measured as usable, scheduled capacity; owned, rented and partner capacity share allocation rules. |
| D17 | Proposed | Projects and financing use one dated commitment and cash model, including operating costs and displaced service. |
| D18 | Open | Agree starting site layout, tenure, asset inventory, usable capacity, staffing and demand baseline. |
| D19 | Open | Approve fictional promotion/licence requirements, payment conventions, emergency funding and default procedures. |
| D20 | Open | Calibrate prices, wages, capital costs, utilisation and financing across several club scales; worked examples are not defaults. |
| D21 | Proposed | No facility level directly guarantees a win, player development or commercial profit. Show actual consumed services and outcomes. |

Paper scenarios: repair versus lease versus build; a scheduled event competes with academy pitch use; restricted funds cannot cover wages; a profitable year contains a cash crisis; expansion opens but demand is weak; project completion precedes inspection; a relegated club must meet existing loan obligations. Compare matched starts and realistic alternatives; do not select the route with the highest nominal asset value as the automatic winner. No runtime or human test performed.

## V0.4 — reject generic archetypes
| ID | Status | Decision |
|---|---|---|
| D22 | Owner correction | The earlier efficient/talent/community/commercial club archetypes were insufficiently researched; remove them as a design model. |
| D23 | Proposed | Derive distinct operating trajectories from documented mechanisms, overlapping operating dimensions, concrete policies and persistent commitments; no type classification or archetype-based bonuses. |
| D24 | Open | Broaden comparison with independently reviewed accounts and comparable lower-league clubs; validate numeric calibration separately. |

Acceptance scenarios in [14 comparative club models](14_COMPARATIVE_CLUB_MODELS.md) must be used as comparative paper tests before architecture is approved. No gameplay implementation authorised.

## V0.5 evidence and gate
D24 remains open for independently reconciled full accounts and broader sample; the new [lower-league evidence](15_LOWER_LEAGUE_LONGITUDINAL_EVIDENCE.md) supplies preliminary longitudinal observations. Proposed D25: test service in-sourcing vs outsourcing, restricted fan funding vs ordinary receipts, condition-related fixture relocation and football leadership restructuring as interacting operational mechanisms, not club types or scripted events. No numeric values approved. Paper tests and source inconsistencies are recorded in 15.

## V0.6 proposed decisions
D26: model employment and schedule compatibility at individual level; D27: separate sporting promotion from institutional readiness; D28: distinguish survival financing from operating sustainability. All proposed, not approved or tested. See [16](16_ORGANISATIONAL_TRANSITIONS.md) for evidence and comparative tests.

## V0.7 proposed decisions
D29: a player can initiate career actions independently and evaluate staying or leaving football as alternatives to an offer. D30: separate feasibility, preferences, beliefs, actual terms and sporting evaluation; no single universal attraction score or public hidden-potential number. D31: follow individual player career histories through loans, release, inactivity and retirement, with bounded simulation cost; no compulsory simulated family or unrelated life events. D32: reconcile [17](17_PLAYER_CAREER_AND_LABOUR_MARKET.md) with existing player identity and recruitment studies before implementation. All proposed, no model or human test executed.

## V0.8 proposed decisions
D33: external institutions own bounded resources, active commitments, independent alternatives and differentiated authority. D34: represent multilateral agreements as dependent commitments with separate consent and execution, not instant effects. D35: simulate relevant networks at appropriate resolution with one world clock and actor knowledge, without exhaustively simulating every local business. D36: separate public information, attributable reports and confidential facts; the Gazette reflects actual developments. See [18](18_EXTERNAL_FOOTBALL_ECOSYSTEM.md) for comparative cases and acceptance tests. Fictional constitution, competition/licensing, grants and dispute procedures remain open. No implementation or test execution.

## V0.9 proposed decisions and evidence
D37: preserve annual meaningful member verdict per existing Presidential Mandate direction; exact office/election procedure still open. D38: coalition support and formal decision authority are separate; votes resolve actual proposals and candidate alternatives. D39: political power evolves from real commitments, coalition capacity and offices, not a scalar action currency. D40: benchmark the short match-week loop against Football Chairman Pro 2, owner games including President FC, and the two distinct Football Club President mobile titles before further UI work. [19](19_PRESIDENTIAL_POLITICS_AND_GAME_BENCHMARKS.md) contains proposed paper tests; hands-on comparative testing, constitution and starting member population remain open. No implementation authorised or executed.
