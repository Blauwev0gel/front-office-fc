# 12 — Financial and capital model
V0.3 | Proposed design. Values below are synthetic paper-test inputs in pounds, not real-world estimates, Northport defaults or financial advice. Refer to [economy](04_CLUB_ECONOMY.md), [asset catalog](11_ASSET_AND_CONSTRUCTION_CATALOG.md), [research](13_ESTATE_AND_ECONOMY_RESEARCH.md).

## 1. The club's financial state
Separate: unrestricted cash; restricted cash by purpose; designated internal reserves; signed obligations with due dates; receivables and uncertain forecast income; debt principal, interest and terms; owned assets and lease rights; operating revenue/cost; capital spending. These are views of one ledger and associated contracts, not independent balances. A transfer between cash buckets does not create revenue or expense. A signed contract reserves ability to spend; actual payment moves cash once. Forecasts never book cash. For an operational game, simple cash and commitment accounts suffice initially; do not promise full statutory accounting unless separately modelled.

Use dated time steps. Weekly cash close = opening cash + actual receipts - actual payments, with transfers between buckets netting to zero at club level. Available discretionary funding respects restrictions, existing commitments, reserve policy and worst near-term cash trough under plausible scenarios. Bank debt is a financing receipt, not sales income. Principal repayment is a cash payment, not an operating expense. Depreciation (if later modelled) is not a second cash payment.

## 2. Revenue mechanisms
| Stream | Calculation principle | Who delivers / constraint |
|---|---|---|
| Match tickets | Actual units sold x net realised price, by eligible inventory | Ticket office; demand, allocation, capacity, refunds |
| Season tickets | Actual passes sold x price, cash on agreed schedule | Ticket office; exclude seats covered by passes from duplicate match sales |
| Membership | Actual renewals/new memberships x fee | Secretary; independent eligibility and member rights |
| Commercial sponsorship | Contract instalments, conditional payments only when earned/paid | Commercial; real sponsor demand, fulfilment and limited rights |
| Hospitality and events | Fulfilled bookings x price less service cost | Commercial/events; room, staff, calendar and customer demand |
| Retail/food | Actual sold units x price, stock and staffing costs separately | Shop/catering; procurement, demand, waste |
| Football distribution/prizes | Actual competition eligibility and outcome, payment dates | League/bond; no guaranteed cup run |
| Player trading | Signed fees and realised contingent receipts according to terms | Football/finance; player and club consent, instalments and risk |
| Facility letting | Fulfilled booked hours under contract | Estate; maintenance and access restrictions |
| Grant/donation | Awarded and paid amount, restrictions and conditions | Real funder; not automatic after application |

Annual cash seasonality matters: summer sales can precede football income; away runs can suppress match receipts; payroll is recurring; a cup windfall or transfer may be late. Avoid forcing income into equal weekly increments if that removes the actual liquidity dilemma.

## 3. Expenditure and scale
Contracted players and staff (including employer costs where modelled), matchday operation, travel, registration, scouting, medical, utilities, rent, insurance/administration, stock, youth programmes, maintenance and project payments. A facility has fixed operating cost (even if unused), variable service cost, replacement provision and any financing service. Costs attach to actual capacity and utilisation. An employee in combined roles is paid once, not once per function. Use operating envelopes with authorisation, commitments and actuals; do not turn every minor invoice into a decision.

Scale examples (qualitative only):
- Local: volatile gate, small local sponsors, volunteer coordination, part-time wages, rented fields and third-party services.
- Growing: more contracts, administrative work, youth/medical costs, facilities rent or build, commercial coverage and higher matchday expenditure.
- Professional: substantial recurring payroll and asset commitments; contracted rights, competition income, transfer instalments, specialist departments and exposure to relegation.
- Established: multiple sites, larger commercial inventory, substantial maintenance/renewals and debt risk, player trading variability and complex governance.

Promotion can increase income and costs simultaneously; declining crowds or relegation do not instantly cancel existing contracts.

## 4. Worked cash scenario: apparent surplus, real shortage
Hypothetical Northport annual operating plan (all cash figures £k; before capital and debt):
| Item | Annual |
|---|---:|
| Match and season tickets | 120 |
| Membership | 18 |
| Sponsorship | 42 |
| Other net receipts (illustrative) | 20 |
| Total receipts | 200 |
| Player wages | 95 |
| Staff wages | 42 |
| Match operations and travel | 24 |
| Rent, facilities and maintenance | 21 |
| Admin and other | 8 |
| Total payments | 190 |
| Annual operating cash surplus | 10 |

Opening unrestricted cash £25k. Over a synthetic six-period season, actual planned receipts/payments:
| Period | Receipts | Payments | Closing cash |
|---|---:|---:|---:|
| Summer | 50 | 25 | 50 |
| Early season | 30 | 35 | 45 |
| Autumn | 25 | 35 | 35 |
| Winter | 20 | 35 | 20 |
| Spring | 35 | 30 | 25 |
| Run-in | 40 | 30 | 35 |
| Total | 200 | 190 | 35 |

A £30k capital repair paid in summer reduces the closes to 20, 15, 5, -10, -5, 5. Despite a positive annual operating cash surplus, the club cannot meet winter obligations without a change. A £10k required free reserve makes the funding gap £20k at the trough, not merely £10k. If £12k in projected sponsor cash slips from early season until run-in, unfinanced winter cash reaches -£22k. Do not execute an unfunded capital commitment by default. This case is arithmetic, not an engine test or calibrated economics.

## 5. Worked capital alternatives: same need, different institutions
Synthetic training need: 4 additional usable team-sessions/week, 40 weeks/year. Alternatives have different capacity and cash implications, all assume a willing provider and relevant staff.
| Route | Up-front cost | Annual running/service cost | Capacity | Principal risk |
|---|---:|---:|---|---|
| Rent partner slots | £2k setup | £8k | 4 sessions/week | Renewal/availability, travel |
| Improve leased ground | £18k | £4k | 4 sessions/week | Consent, lease term, maintenance |
| Develop own pitch | £55k | £6k | 8 sessions/week | Land/permission, demand, capital and replacement |

The 4 spare sessions on own pitch have no income until booked and fulfilled. For illustration assume 4 spare x 40 weeks x 50% utilisation x £60 net cash contribution = £4,800/year, before any additional fixed costs not already counted. Then owned pitch running cost net of this contribution is £1,200, versus £8,000 rent. Simple incremental capital payback over rent setup is £53,000 / £6,800 = about 7.8 years, ignoring financing, closure, inflation and renewal. At zero external utilisation, incremental annual saving is £2,000 and payback about 26.5 years. A ten-year lease or an unstable club might prefer rental even with lower ownership cost on paper. No route wins universally. Service capacity must actually be used by coaching staff.

## 6. Funding instruments and safeguards
Unrestricted club reserves; staged internal funding; restricted grants; conditional sponsor funding; bank loan; member bond/approved fundraising; lease or asset-financing agreement; partner contribution. Each has counterparty, term, restrictions, actual receipt dates, costs and consent requirements. Do not create outside funding by pressing a button. Member-owned constitution governs debt/asset disposition and approval; no private owner cheque as default. Grant conditions can include public access or matching funding, which constrains future use. A project requiring £40k and a signed £15k restricted capital grant still needs £25k eligible other funding plus cash timing; the grant cannot cover unrelated wages.

## 7. How this produces gameplay
Finance autonomously prepares the baseline and alternative scenarios, monitors obligations and negotiates authorised routine terms. Estate reports feasible projects; football identifies needs and alternative paths; commercial supplies evidence for income; members judge actual risk and delivery. Escalate material conflict only. President can proactively fund a feasibility review, alter budget priorities, propose a consent motion, seek a partner or retain cash. A signed decision changes future room to act, staff workload, contract risk and sport. Inaction can retain status quo or cause a deadline to lapse; no invisible punishment.

## 8. Validation and calibration
Paper examples above must reconcile exactly, then replace synthetic inputs with scale-appropriate tuning after collecting club accounts, wage/tenure examples, facility quotations and lease rates. Define cash policies, fictional insolvency and licence procedure, revenue distributions, employment and contract rules. Test low gate, late sponsor, transfer rejection, relegation, restricted grant, debt maturity, staged build and project cancellation. Compare multiple seeds with passive and competing development strategies. Do not make annual surplus, asset value or popularity sufficient measures of success. No code, engine simulation or human playtest in this version.
