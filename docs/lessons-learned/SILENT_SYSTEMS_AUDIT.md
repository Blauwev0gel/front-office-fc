# Northmarch — silent systems audit (passive chairman)

> **Current governing contract:** read [Game Constitution](NORTHMARCH_GAME_CONSTITUTION.md), [System Matrix](NORTHMARCH_SYSTEM_MATRIX.md) and [Validation Contract](NORTHMARCH_VALIDATION.md) before implementation. This document preserves historical design/measurement evidence; the latest owner-approved constitution governs conflicts.

**Method.** Three careers (seeds 321, 4242, 999), three seasons each, quick start. The chairman does nothing: every decision runs out to its default, AGM uses the suggested budget. Every top-level function was instrumented to count calls. A system is called *silent* when it never runs in any of the three careers, although the club clearly needs it. Script: `tests/tools/passive-audit.cjs` (`SEED=321 SEAS=3 node tests/tools/passive-audit.cjs out.json`).

## What a passive club looks like after three seasons

| | Start | After 3 seasons (3 seeds) |
|---|---|---|
| Squad (during the season) | 18 | average 17.5–18.2, minimum 15 (the amateur floor keeps 13 fit; the end-of-season figure of 10–15 was measured right after contracts expired) |
| Manager | appointed | vacant 0–3 weeks at most; the board appoints an interim after three weeks |
| Departments | only First Team | still only First Team |
| Facilities | stadium 1, rest 0 | unchanged |
| Academy | none | none, no youngsters |
| Signings by the club | – | **none** (`cwApproach` never ran) |
| Cash | £11.5k | £41k / £6k / £7k (one career hoards money it never uses) |
| Division | 7 | 7 |

Correction after re-measurement: the squad floor and the board's interim appointments keep the club playable. The real problem is stagnation: no organisation, no signings, no facilities, no academy, and money that piles up is never put to work.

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
5. **Re-run this audit** after each block. Historical target superseded by the validation contract: count eligible triggers, actual proposals, decisions and outcomes, not compulsory execution of every function. Legitimate inactivity, reserved strategic consent and stage-dependent prerequisites are valid; unrelated gating and missed eligible activity are defects. Compare neglected, well-led delegated, active and poor leadership careers. Do not force a passive club to borrow, build or sell shares just to achieve coverage.

## Round 1 fixes (implemented)

- **Recruitment mandate without a director.** Without a recruitment head the manager covers recruitment, the academy and medical under his own authority (Free hand by default). The director's mandate was never removed: with a director on Free hand he signs within half the transfer budget and the wage room Finance clears (at grassroots that room is close to zero, so mostly amateurs and free agents).
- **Default = staff advice for low-risk matters.** These go the way the staff advised when unanswered:
  - academy and amateur places;
  - volunteer departments, when Finance can carry the expenses;
  - game-time commitments;
  - partnership terms, except "push";
  - repairs, specialist help or a community day, only within department funds;
  - signings within the mandate.

  Cash, hiring beyond volunteers, releases and surpluses keep the cautious default.
- **Establishment proposals weigh the expenses** against the weekly result and the reserve.
- **Commercial terms use the engine's own final-stage odds.**
- **Automatic resolutions no longer show pop-ups.**

**Re-measured (5 seeds, passive, 3 seasons):**
- 5–8 departments established;
- signings happen;
- squad average 19–21;
- cash after three seasons −£7.5k to £33k.

Over ten seeds the passive end cash rose on average (before: −£8k to £54k; after: −£0.2k to £78k). Sponsorship income rose by about a quarter on average, mainly because a Commercial department now exists.

**Still silent:** facilities (`startProject`, `applyPlanning`), the academy (`recruitKid`, `promoteYouth`), initiatives and plans, finance instruments, board votes, the outside world bidding for our players. These are the next blocks (3–4).
