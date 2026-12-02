# UX 13 — The Living Institution

**Baseline:** `main` at eb5c3d1 (UX 12), source `playtest/chatgpt.html`.

**Approach:** the UX 12 gameplay block was rewritten in place as one consolidated UX 13 block, so this adds no extra wrapper layer. State stays in `S.my.ux12`, which keeps saves compatible. No new engine, page, actor type or dependency.

**Budget:** the user asked for light testing and low credit use. Breadth was therefore reduced per workstream, while every pillar gets at least one real connection. Incomplete work is listed in §8.

## 1. Phase A — UX 12 corrections

| Issue | Fix | Evidence (`tests/ux13-institution.cjs`) |
|---|---|---|
| A1: the conflict kept reappearing | A resolved conflict is stored as a **settlement** (`u.settled[kind]`): issues, each position, division, league position, actors, losers, linked commitment. It reopens only for a material cause: a new issue, a participant changing their position, a division change, people changing, the linked commitment broken, the league position falling 4+ places after 8 weeks, or a proud loser openly challenging it after 30 weeks. The UI only evaluates this; reopening is written during the weekly tick, so viewing never changes state. While a settlement holds, staff who are not proud accept it, and proud ones lobby only after 13 weeks. | Stays closed for 10 weeks (seeds 12531, 20441). Seed 7919 reopens correctly after a 6→11 drop in league position. Reopens when finances change the DoF's position, and when the settlement is broken. |
| A2: backing the DoF gave the wrong strategy | `backDof` now applies exactly what the DoF advocates, `proven` included. The manager only loses trust if their own advice differed. | Checked separately for the proven and potential cases. |
| A3: competence bought instantly | A **development programme**: paid up front, 12 weeks, a promise to leave the department's authority alone in the meantime, then a review. The odds depend on age, Diligent/Proud traits, satisfaction and CEO competence. Not guaranteed. | 12-week process confirmed. A good draw gives skill 6→7, a bad draw leaves it at 6. |
| A4: financial controls | Development and dismissal are only offered, and only executed, when cash minus the cost stays above `financeRisk().reserve`. The cost is shown on the choice. | With low cash, neither option is offered. |
| A5: weak tests | New fixtures measure intended consequences in otherwise equivalent situations. | Word +4 vs −4: diplomacy prospects differ by ≥12 points, and outcomes differ over 12 matched draws (seed 7919: 8 vs 6 successes). An inherited promise is broken by the successor and counts against the successor's own record. |

## 2. Phase B/C — Strategy and executive leadership

- The **owner direction** (`growthDirection`, from earlier UX 12 work) now also shapes positions:
  - trading: the DoF wants potential;
  - promotion: the manager wants proven players and finance warns earlier (12 weeks of wages instead of 8);
  - community: the community head pushes for affordable tickets.
  
  It also decides how a CEO resolves a conflict.
- **Consistency matters.** Three different directions in three seasons gives every director the memory "The chairman keeps changing direction". The same direction for three seasons gives the club an identity ("An academy club", "A selling club", "The town's club", "A club in a hurry"), shown in the Inside the club panel.
- **CEO coordination** (`ux13CeoTick`, every two weeks) uses the existing `MANDATES.ceo.style`, CEO competence and the CEO's relationship with the chairman. If a conflict stays open for 6+ weeks with no chairman initiative running:
  - **CEO skill ≥ 9:** the CEO settles it. A *controller* imposes the side that fits the strategy, a *delegator* lets the departments settle it, a *diplomat* tries a compromise.
  - **CEO skill 6–8, or proud and hostile:** the CEO escalates once to the chairman.
  - **CEO skill < 6:** the CEO makes a hasty call that harms relationships.
  
  A CEO cannot make promises on the chairman's behalf.

## 3. Phase D — A second conflict family

**Commercial vs community.** Who takes part:

| Party | Position |
|---|---|
| Commercial director | Wants premium pricing and the highest-bidding sponsors when cash flow is negative or there are fewer than 2 partners |
| Community head (if that department exists) | Wants affordable tickets |
| Supporters' representative (`town.trust`) | Speaks as an external voice when supporter mood is below 50 or pricing is premium |

| Approach | Result |
|---|---|
| Back the commercial director | Premium pricing + highest bidders, fans −3 |
| Back the community | Affordable pricing + local partners, fans +3 |
| Compromise | Balanced pricing + local partners, a joint agreement on the existing localPartners link |
| Let the departments settle it | Settled by the departments, based on influence and relationship |

Public rulings appear in the Gazette with an interpretation from the relevant side; private ones do not. The same settlement and reopening rules apply. Both families share `ux13Apply` (chairman, CEO and departments).

Not built: ops vs finance, CEO vs heads, board vs chairman, and family vs board as full families (§8).

## 4. Phase E/G — Opportunities instead of problems

- **Schools partnership:** only offered when supporter mood is 55+ and the chairman's word is not doubted.
  - *Diplomacy:* schools link +12 and a 26-week promise to keep ticket prices as they are. This ties into the commercial conflict: switching to premium breaks it.
  - *Coalition* (council ≥ 50): schools +8, grassroots +6, council +3.
  
  An unpopular or untrustworthy owner never sees this option.
- **Family network:** a relative with a business, media or politics career at level 2+, who does not dislike the chairman, offers an introduction.
  - *Take the introduction:* a club deal, a personal commission for the relative (personal wealth, not club money), and directors who object to the undisclosed conflict of interest.
  - *Put it to the board first:* the board votes; a deal at 80% value, or a refusal.
  - *Bring them onto the board:* directors judge their competence. Below 12 they call it nepotism; at 12+ they accept it, and the seat earns respect each season.

## 5. Phase F/H — Football, story and generations

- **Stories:** every settlement or failed attempt writes to a canonical narrative case (`inst:direction` / `inst:commercial`), with visibility club or public and a source (chairman or CEO). The inbox only receives CEO escalations. Development reviews arrive as existing situation notes.
- **Season end:**
  - Relegation: directors remember it. Relegation during a sporting-acceleration strategy is recorded as a strategic failure in club history, and a family member with a stake or a claim to the chair openly questions the strategy.
  - Promotion: board and manager gain, and the departments' positions follow the new wages and expectations.
  - Graduates backed via "graduates" with 15+ appearances in a season are written into club history, and the head of academy earns credit.
- **Succession:**
  - What the successor inherits: half of the predecessor's word, every open promise (re-tagged and enforced), settlements, development programmes and the strategy.
  - How the people around them react: staff loyal to the previous chairman become uncertain, and family members who wanted the chair remember being passed over.
  - A generational record (`u.gens`) is kept, holding: predecessor, word, strategy, settled disputes, promises and rivals.

## 6. Tests (deliberately light)

| Test | Result |
|---|---|
| `tests/ux13-institution.cjs` | All checks pass on seeds 12531, 7919 and 20441 (A1–A5, D, C2, E, G, H, save/load, old save) |
| `tests/ux12-gameplay.cjs` (regression) | 15/15 |
| Chromium, 390 px | No page errors. Panel, both conflicts and a real click on an approach button work; no horizontal overflow. No screenshots taken, so visual quality was not inspected. |
| Matched seed UX 12 vs UX 13, 10 seasons, seed 12531 | See §7 |

RNG is forced only around the UX 13 resolution step in the fixtures. Forcing it during whole weeks of simulation can make engine loops hang.

## 7. Comparative simulation

Seed 12531, 10 seasons, `tests/headless.cjs`. The policies set budgets, plan and orders; they never start an initiative.

| Policy | Build | Division per season (cash) | Final save |
|---|---|---|---|
| passive | UX 12 | 7 7 7 7 7 6 7 7 6 6 (→348k) | 2571 KB |
| passive | UX 13 | identical up to season 9; cash 300k in season 10 | 2580 KB |
| aggressive | UX 12 | 7 6 5 6 5 5 5 5 5 5 (→840k) | 2607 KB |
| aggressive | UX 13 | 7 6 5 5 5 5 5 5 4 4 (→1301k) | 2620 KB |
| poor | UX 12 | 7 7 6 7 6 6 6 5 5 5 (→472k) | 2595 KB |
| poor | UX 13 | 7 7 6 7 6 6 6 6 5 5 (→560k) | 2602 KB |
| youth | UX 12 | 7 6 6 6 6 6 6 6 6 6 (→581k) | 2588 KB |
| youth | UX 13 | identical | 2589 KB |

Zero errors in all eight runs. Save size grows by under 0.5% and runtime is unchanged.

The divergences come from autonomous behaviour without any player input: lobbying memories from ignored advice, and season-end reactions from the board, family and directors. These change staff behaviour and so the RNG sequence. Youth produces no divergence.

One seed proves nothing about balance. The aggressive policy ending higher is not evidence of better gameplay. Not run: multiple clubs, 20 seasons, or the community, commercial and family strategies as separate headless policies.

## 8. Assessment

### Nine reference games (UX 12 → UX 13)

| Reference | UX 12 | UX 13 improvement | Still weak |
|---|---|---|---|
| Football Manager | Autonomous world; football positions from squad data | Results reopen settlements; promotion/relegation reach the institution; backed graduates enter history | Agent/transfer interest for graduates not connected |
| Football Chairman Pro 2 | Projects, reserve gates | Reserve also applies to staff decisions; costs shown on the choice | No new tangible facilities |
| Hometown FC | Supporters as a number | Supporter voice in the pricing conflict, schools partnership, promise on ticket prices | Local businesses / media not yet active |
| Crusader Kings III | Memories, trust, succession | Rivals at succession, inherited promises, family conflict of interest | Intrigue not connected to these conflicts |
| No. 10 | Approach-specific choices | Settlements, reopening, escalation by the CEO | Board-vs-chairman family not built |
| John Company | Board, shares | Disclosure vote, nepotism, board seat for family | No investor/director negotiations |
| The Guild 3 | Family careers, wealth | Career creates a club deal; personal commission kept separate from club money | Family businesses not directly linked |
| Software Inc. | Portfolios, positions | CEO style + competence decides delegation; development programmes | Departments' own project plans still fall under earlier UX 12 work |
| Old World | Succession, word | Generational record, inherited strategy, settlements and promises | No personal ambitions specific to the successor |

### Five pillars

| Pillar | Implementation | Player interaction | Autonomy | Integration | Remaining weakness |
|---|---|---|---|---|---|
| Football | Unchanged engine | Indirect | High | Results → settlement/board/family | Football stories still mostly template-based |
| Ownership | Strategy + reserve | Direction, opportunities | Medium | Strategy → positions/CEO/identity | Strategic failure only detected at relegation |
| Organisation | CEO, programmes | Rulings, delegation, restructuring | **Improved** (CEO) | Strong | Two conflict families only |
| People/politics | Settlements, word | Diplomacy/coalition/disclosure | Medium | Word → odds; promises → reopening | Board conflict not a family of its own |
| Family/dynasty | Opportunity, inheritance | Introduction, board seat | Careers autonomous | Career → club deal → board politics | Successor's personality has little effect on governance |

The scores have been left out on purpose. These are judgements without a human playtest. Headless runs and the absence of errors say nothing about fun or emotional engagement.

### Not done / known limitations

- No human playtest of a full season, and no visual inspection.
- Comparison: one seed and four policies, not multiple clubs or 20 seasons.
- The community/commercial/family/CEO paths are tested with fixtures, not seen in long runs (the headless policy never starts initiatives and has no CEO).
- Conflict families still to build: ops vs finance, CEO vs heads, board vs chairman, family vs board.
- Legends: only the "established" moment is recorded; no follow-up on transfer or retirement.
- Strategic failure is only detected at relegation; financial collapse during an aggressive strategy is not recorded as a strategy outcome.
