# Northmarch — silent systems audit (passive chairman)

**Method.** Three careers (seeds 321, 4242, 999), three seasons each, quick start. The chairman does nothing: every decision runs out to its default, AGM uses the suggested budget. Every top-level function was instrumented to count calls. A system is called *silent* when it never runs in any of the three careers, although the club clearly needs it. Script: `tests/tools/passive-audit.cjs` (`SEED=321 SEAS=3 node tests/tools/passive-audit.cjs out.json`).

## What a passive club looks like after three seasons

| | Start | After 3 seasons (3 seeds) |
|---|---|---|
| Squad | 18 | 15 / 14 / **10** |
| Manager | appointed | **vacant** in 2 of 3 careers |
| Departments | only First Team | still only First Team |
| Facilities | stadium 1, rest 0 | unchanged |
| Academy | none | none, no youngsters |
| Signings by the club | – | **none** (`cwApproach` never ran) |
| Cash | £11.5k | £41k / £6k / £7k (one career hoards money it never uses) |
| Division | 7 | 7 |

The world does not collapse, but the club slowly withers: the squad shrinks to an unplayable size, a manager who leaves is not replaced, and money that piles up is never put to work.

## Never called in any of the three careers

| System | Functions | Why it stays silent |
|---|---|---|
| **Recruitment** | `cwApproach` | Without a recruitment head the manager covers it, so nothing is within authority; the signing proposal expires into its default *Keep following*. Nobody is ever signed. |
| **Organisation growth** | `setDeptLevel`, `hireEmp` | The establishment proposal defaults to *Not now*; nothing else ever proposes growth. |
| **Facilities** | `startProject`, `applyPlanning`, `restoreCondition`, `recurringProject` | Investment only appears at a meeting when cash ≥ 70% of the cost; no department proposes it; maintenance never triggers below the inspection threshold. |
| **Academy** | `recruitKid`, `promoteYouth`, `cwYouthFound` | No academy facility, and nobody proposes one. |
| **Strategy** | `startAgenda`, `initiativeStart`, `setPlan`, `revisePlan`, `commitmentCreate`, `growthProposal` | Only reachable through player menus. |
| **Finance instruments** | `takeLoan`, `issueShares`, `investorOffer`, `payDividend` | Only reachable through menus; no investor ever approaches. |
| **Governance** | `boardVote`, `initCouncil`, `proposePact` | Nothing reaches the threshold that would trigger a vote. |
| **Commercial** | `sponsorRenewalLater`, `chairmanSigning` | Renewals and chairman-led deals require the player. |
| **The world towards us** | `aiBidsForMine` | No other club ever bids for our players. |
| **Staff voice** | `departmentWish` | Staff wishes never arise without departments. |
| **Personal life** | `addBusiness` | Only by player action (acceptable). |

Called in at least one career, but rarely: `appointStaff`/`hireCandidates` (manager replacement happened once), `tradEstablish`, `cwFacilityDone`.

## Root cause

1. **Defaults are always the cautious option** (*keep following*, *not now*, *keep in reserve*). For a passive chairman this means "nothing ever happens". In FM an unanswered staff matter is handled by the staff on their advice.
2. **Missing roles have no voice.** When nobody covers a department, nobody notices its need. The manager is the only permanent person, and when the manager leaves, nobody fills the gap.
3. **Many systems can only be started from a menu** (projects, initiatives, finance instruments, plans), without anyone in the club ever proposing them.
4. **The outside world is passive towards the club** (no bids, no investors, no sponsor renewals by others).

## Recommended order (one route: the proposal model, §10 of the gameplay-loop document)

1. **Survival basics (urgent):**
   - When the squad falls below a playable size, the staff sign within the minimum (amateurs and free agents) without waiting.
   - A vacant manager post is filled by an interim and brings a proposal with candidates; no answer means the staff's choice.
2. **Default = the staff's advice for low-risk, routine matters** (volunteer departments, maintenance repairs, an affordable amateur). Money, structure beyond volunteers and anything irreversible stays with the chairman, with the cautious default.
3. **Every silent system gets an owner who proposes it:**
   - Operations → facility investment when there is a measurable case.
   - Academy / First Team → setting up an academy.
   - Finance → loans and surplus use.
   - Chairman's office → initiatives at the AGM.
   - Commercial → renewals.
4. **The world approaches the club:** bids for our players, investors, sponsors.
5. **Re-run this audit** after each block. Target: no function in the table above stays at zero in a passive three-season career unless it is a deliberate, personal player choice.
