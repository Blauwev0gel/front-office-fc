# Transfer summer — gameplay flow architecture
Status: design/audit proposal, 15 December 2026. Runtime baseline `7e9132febec6a4e8730ef74e64a1f46d4cb59427`, branch `experiment/calendar-transfer-summer-20261215`. No runtime or deployment changes. This is a map, not proof of mobile playability. Other PSV preview branch is older; main is not the playing baseline.
Read alongside UNIT_FIRST_RECRUITMENT.md, CALENDAR_TRANSFER_SUMMER.md, GAMEPLAY_INTEGRATION_AND_INTERACTION_DESIGN.md, EXECUTIVE_BOARD_PSV.md, FOOTBALL_CONFERENCE_PSV.md. PSV-inspired, not exact documentary reconstruction.

## 1 — Master causal loop
```mermaid
flowchart TD
 A[World and calendar] --> B[Coach and squad analysis]
 B --> C[TD football conference]
 D[Academy and contracts] --> C
 E[Finance and cash forecast] --> C
 C --> F[President agrees football priorities and perimeter]
 F --> G[TD autonomous execution]
 G --> H[Internal pathway or retention]
 G --> I[Recruitment and standing watch]
 I --> J[Scouting evidence]
 J --> K{Genuine upgrade and within authority?}
 K -->|Yes| L[TD negotiates and registers]
 K -->|No| I
 K -->|Discretionary authority exception| M[Board decision on perimeter]
 M --> F
 H --> N[Real world outcomes]
 L --> N
 A --> N
 N --> O[Review against opening baseline]
 O --> C
```
President can advance independently of agreement; in the current daily path, no new board recruitment without a current mandate. No forced signings. Future design: surface causal changes rather than requiring department visits.

## 2 — Calendar / world engine
```mermaid
flowchart TD
 A[4 July opening world] --> B[Next day or next event]
 B --> C[Advance scouting and negotiations]
 C --> D{Scheduled work?}
 D -->|Staff| E[Contracts squad pathways departments]
 D -->|Weekly| F[Payroll recovery academy training and friendlies when scheduled]
 D -->|Fortnightly| G[Wider market pass]
 D -->|Quiet| H[No invented event]
 E --> I[Persist world and actual activity]
 F --> I
 G --> I
 H --> I
 I --> J{1 or 15 August?}
 J -->|Yes| K[Stored summer review]
 J -->|No| B
 K --> L{End of summer?}
 L -->|No| B
 L -->|Yes| M[League cadence]
```
Current: dailySummerStep, summerNegotiations, prepareSummer (engine.js L2362–2416), game/sim.js advance stops on notable events or seven days. 3 friendlies, 6 financial settlements, 3 broader market passes. Proposed interaction: next-event agenda, quiet days transparent, inbox only substantive developments with next steps. Calendar is fictional and league returns to weekly cadence.

## 3 — Coach and squad/skills engine
```mermaid
flowchart TD
 A[Roster estimated skills minutes injuries age contracts] --> B[Compare GK DF MF FW with league and ambition]
 B --> C{Need or uncertainty?}
 C -->|Depth or succession| D[Identify cover or renewal]
 C -->|Skill gap| E[Specify missing unit skill]
 C -->|Weak evidence| F[Observe further]
 C -->|Healthy| G[Maintain benchmark and succession watch]
 D --> H[TD conference]
 E --> H
 F --> H
 G --> H
 H --> I[Coach chooses line-up autonomously]
 I --> J[Actual match and friendly evidence]
 J --> A
```
Current: unitQuality, squadPlan, footballConference, publicRenewal (engine.js L1424–1659). Unit summary includes age, youth/older players, weekly wages, contract exposure; individual exception when concerned skill estimate at least eight points below other starters. No hidden true skill exposed as fact. Player input: inspect units/exception, agree priorities, not select XI. Proposed output: compact line profile with why and confidence, old vs new benchmark, emerging risks; friendly minutes separated from competitive.

## 4 — TD / conference / governance
```mermaid
flowchart TD
 A[Coach TD academy recruitment finance perspectives] --> B[TD recommendation per unit]
 B --> C{Supported routes}
 C --> D[External search]
 C --> E[Retain]
 C --> F[Internal first]
 C --> G[Monitor]
 D --> H[President agrees football plan and resources]
 E --> H
 F --> H
 G --> H
 H --> I[Persist plan with review date and baseline]
 I --> J[TD executes]
 J --> K{Actual progress or changed facts}
 K -->|Within mandate| J
 K -->|Review or exception| B
```
Current: footballConference produces five named factual voices; footballPlanValidate/Record/Tick; boardAgreement; game/app.js openBoard already has voice tabs, squad planner, plan and resources. Retain/internal hold acquisitions up to 28 days, reopen on shortage or review. Monitor can reopen after persistent gap. External currently marks completed on arrival in position; signing alone does not prove target skill improved. Proposed: discussion led by strongest issue, contrasting views only when facts warrant them, optional acceptance of all recommendations, prior agreement attached to follow-up; make goal achievement distinct from transaction completion.

## 5 — Finance engine / authority
```mermaid
flowchart TD
 A[Cash payroll commitments forecast] --> B[Available headroom after reserve]
 B --> C[TD asks for resources]
 C --> D[President sets season fee individual cap added weekly wages reserve staff and direction]
 D --> E{Affordable and valid?}
 E -->|No| C
 E -->|Yes| F[Record authority and fund real staff]
 F --> G[TD evaluates candidate total commitment]
 G --> H{Still within limits?}
 H -->|Yes| I[Autonomous execution]
 H -->|No| J[Block or board perimeter review]
 I --> K[Ledger and payroll change]
 K --> A
 J --> B
```
Current: boardAgreement, boardWithin, clubBudget (engine.js L1660 onward). Existing hired staff cannot be undone just by lowering slider. Distinguish hard unaffordability (reject) from discretionary cap or paused delegation (potential board decision). Proposed output: show incremental weekly and season commitment, reserve, alternative use and exact effect before choice. No fictitious funding. Board approves perimeter, not routine player signing.

## 6 — Recruitment planning / market engine
```mermaid
flowchart TD
 A[Agreed plan and live squad needs] --> B[Parallel GK DF MF FW dossiers]
 B --> C{Urgent vacancy or active need?}
 C -->|Yes| D[Prioritised shortlist]
 C -->|No| E[Standing watch or internal hold]
 D --> F[Accessible labour market]
 E --> F
 F --> G[Affordability eligibility and skill triage]
 G --> H[Scout allocation and evidence]
 H --> I{Real upgrade vs incumbent and internal route?}
 I -->|No or unavailable| J[Archive reason and refresh]
 J --> F
 I -->|Yes| K[TD recommendation]
 K --> L{Authorised?}
 L -->|Yes| M[Negotiation]
 L -->|Cap exception| N[Perimeter review]
```
Current: boardRecruitment, refreshBoardBrief (L1712–1797). Vacancies take priority; rotating queue distributes scarce scouts, watch can become proactive renewal if credible. Current low-tier initial summer prioritises free agents; opening fictional labour pool tiers 5–9, 2–4 per club, not calibrated. Later expiries/releases supply labour pool. Proposed: dossier follows agreed issue through evidence, archived rejections, next expected report; show reason for 0 reports or 0 viable names, not empty table. Player inputs: direction, resources and exceptions, not discovery, shortlist or scout assignment.

## 7 — Scouting / evidence engine
```mermaid
flowchart TD
 A[TD brief with needed skill] --> B[Available scout capacity and regional reach]
 B --> C{Attached player?}
 C -->|Yes| D[Observe actual fixture appearances]
 C -->|No| E[Desk assessment]
 D --> F{2 match observations and at least 90 minutes?}
 E --> G{2 separate desk assessments?}
 F -->|No| B
 G -->|No| B
 F -->|Yes| H[Evidence ready]
 G -->|Yes| H
 H --> I[Evaluate upgrade and uncertainty]
 I --> J[TD receives findings or rejects]
```
Current: boardAssign, advanceScouting, recruitmentEvidence, boardObserveStart/Finish (L159–190, L1692–1711). No fabricated minutes; free-agent review distinct from match observations. Inaccessible candidates recycle. Proposed: show assignment owner, next date or opportunity, confidence and recommendation; reports visible contextually from dossier. No manual scouting clicks required.

## 8 — Academy / retention / exits
```mermaid
flowchart TD
 A[TD identifies unit need or contract exposure] --> B{Viable internal or retention route?}
 B -->|Internal| C[Coach pathway and academy evidence]
 B -->|Retention| D[TD checks renewal willingness and wages]
 B -->|Neither| E[External recruitment]
 C --> F{Review or immediate shortage}
 D --> F
 F -->|Solved| G[Update squad and payroll]
 F -->|Unresolved| E
 E --> H[Register upgrade]
 H --> I{Genuine buyer and safe depth?}
 I -->|Yes| J[Eligible exit]
 I -->|No| G
 J --> G
 G --> A
```
Current: footballPlanTick, updatePathways, renewalExits, contractQuote. Internal minutes tracked; no promise of selection. Retention real contract extension where valid. Exit only with genuine buyer and cover. Existing youth/loan pathways are not complete recruitment loan/trialist workflows. Proposed: surface pathway and risk at conference, review evidence before reopening market; no fictitious loan or trial options.

## 9 — Transfer negotiation / registration
```mermaid
flowchart TD
 A[Evidence-backed approved target] --> B[TD opens contact]
 B --> C{Fee required?}
 C -->|No| E[Personal terms]
 C -->|Yes| D[Seller acceptance or counteroffer]
 D --> E
 E --> F{Still available eligible affordable authorised and improves?}
 F -->|Yes| G[Register and update payroll ledger roster]
 F -->|No| H[Close with reason]
 H --> I[TD revisits dossier]
 G --> I
```
Current: summerNegotiations, executeRecruitment (L2362–2391, L1882 onward). Actual stage names contact, counter, club terms, personal terms, signed/closed; free agents also go through no-fee club terms stage. Talks open no later than day 37; outstanding talks close day 42. Changed terms/revoked mandate can close. Proposed: milestone news with context, no routine approvals; changed terms are not automatically accepted. No comprehensive agent bargaining or real rules.

## 10 — Feedback / reviews / handover
```mermaid
flowchart TD
 A[Opening unit and financial baseline] --> B[Stored decisions]
 B --> C[Actual world events and staff work]
 C --> D[1 August progress and 15 August review]
 D --> E[Compare unit skills depth contracts payroll cash and decisions]
 E --> F{Goal achieved?}
 F -->|Yes| G[Maintain watch]
 F -->|No| H[Explain blocker or new evidence]
 H --> I[Revisit approach if meaningful]
 G --> J[League opening]
 I --> B
```
Current: recordSummerReview, world.cjs president calendar, game/app.js summerReview, monthly reports. Northwich documented seed 17: opening €20,695, 22 players, €0 fee / €36 additional weekly wage, 24 desk assessments, free signing Josh Smith €35/week, DF distribution percentile 24→52, MF ball recovery 33→29, closing cash €15,070. Final squad count not asserted. A falling percentile alone cannot establish player regression or causal effect of signing. CI Tests #117 and Full game preview #27 passed for baseline; no human mobile playtest. Proposed: explicitly distinguish transaction, targeted skill outcome, changed priorities and remaining needs. Compare with same seed no intervention.

## Integration contract and next design gate
All systems use one world and clock. game/app.js -> game/sim.js -> world.cjs apply/step/president -> engine.js -> persistent world + read model -> calendar/inbox/squad/review. No new engine. Current UI already provides squad/voice tabs/plan/mandate/market/review and summer home. Its separation risks burying the causal links. Next design task: storyboard a single Northwich journey (opening conference, agreed plan, actual scout milestone, real negotiation, monthly review, league handover), with optional details, compact mobile screens, quiet/failure states, and no new features before owner evaluation. Do not hardcode Northwich story or invent decisions. Test no-mandate, restricted finances, strong squad, injury, unavailable targets, failed and successful signings, save/load and same-seed alternatives. A flow diagram is not a playable game.
