# UX 12 — From simulation to gameplay

Baseline: `main` at 79cf548 (UX 11 Living Inbox, live at /chatgpt/). Source: `playtest/chatgpt.html`, one appended block marked `UX 12`. Scope deliberately limited (low test/credit budget requested): one integrated block, no new engine, no new pages, no new actor types.

**Relation to earlier UX12 work on this branch** (`UX12_CLUB_OWNERSHIP_GROWTH.md`, c5efb05…d81b754: CEO strategy direction, mandate-aware department portfolios, owner-led growth proposals, reserve-aware investment). That work covers *project and investment* ownership (workstream A: infrastructure, commercial growth, financial risk). This block is complementary and does not touch those functions: it covers *people and policy* (workstreams B, C, D, F, G): department positions, conflicting advice, approach-specific initiatives, promises, restructuring and succession. Both blocks are merged. Without player action, the merged build matches the earlier UX12 build exactly (seed 12531, 3 seasons).

## 1. Gameplay diagnosis (audit summary)

Simulation map is documented in `UX11_ENGINE_ARCHITECTURE_AUDIT.md` and still holds. This audit looks at what the player can *do* with those systems.

| System | Source of truth | Player interaction at UX 11 | Class |
|---|---|---|---|
| Season plan / ambitions | `PLAN_GOALS`, `setPlan`, `planProgress` | Pick 1–3 goals at season start; departments act on them | Playable |
| Mandates & authority | `S.my.man`, `S.my.auto`, `PHIL` | Dropdowns in department workspaces; staff remember mandates that clash with their philosophy | Playable, but advice from departments was invisible |
| Department relations | `GOV_LINKS`, `govRelations`, `governanceRelationsTick` | Observed; disputes arrive as inbox decisions | Mostly observational |
| Chairman initiatives (Pursue) | `initiativeOptions`, `INIT_APPROACH`, `initiativeResolve` | Choose one of three approaches for problems | **Poorly differentiated**: approaches differed only in weeks, skill and % chance; outcomes were identical |
| Commitments | `commitmentCreate/Check/Finish` | Promises get kept/broken, change trust of the people involved | Playable, but no reputation beyond those individuals |
| Staff competence | `p.skill`, `characterProfile` | Hire/sack only | Poorly integrated: no way to address a weak head short of firing |
| Succession | `succession()` | Heir takes over, flat −8/−5 memory hit | Observational: successor inherits money/shares but no reputation; open initiatives wiped |
| Legacy pursuits | `AGENDA`, `legacyPursuitEligible` | Proactive (sponsor, council, investor, mentor…) | Playable |

Highest-impact gaps chosen for UX 12 (all reuse existing state):
1. Departments have philosophies and real data, but never *state a position* the chairman can weigh.
2. Pursue approaches are percentage variants, not different strategies (workstream G).
3. Broken promises affect only the individuals involved, not negotiations generally (workstream C/D).
4. A poor appointment can only be fired (workstream B, "poor appointment" scenario).
5. A successor inherits nothing intangible (workstream F).

## 2. What was implemented

### Department positions (`ux12Positions`)
Derived each call from actual state; nothing stored:
- **Manager**: wants proven players when the plan/objective is promotion, the club is top-5, or the squad is young (avg age < 24.5); wants potential if their philosophy is youth.
- **Director of Football**: wants bargains when weekly cash flow is negative, otherwise follows their philosophy (potential / proven / local).
- **Finance**: warns the wage trajectory is unsustainable when net weekly < 0 or cash < 8 weeks of wages; a bold director sees room to invest.
- **Head of Academy**: names specific players who pass the existing `acReadiness` check.

Shown in the existing *Chairman's initiatives* modal as a compact "Inside the club" panel, plus the chairman's word and last decision. No new screen.

Ignored advice has a cost: every four weeks, a proud, stubborn or ambitious head whose position differs from current policy gains one memory per season ("My recommendation was not followed"). It does not stack, and uses no RNG.

### Football direction initiative
When the positions actually conflict (manager vs DoF on recruitment, finance vs a proven-player policy, or ready graduates vs a non-youth objective), the existing initiative list offers **Set the football direction**. The approaches are substantively different:

| Approach | State change | Who gains / loses |
|---|---|---|
| Back the manager | `dof.focus = proven` | Manager +trust; DoF −trust (proud: more); finance loses trust and the investment relationship drops by 6 if it warned about wages |
| Back the sporting director | `dof.focus = potential/bargain/local` (whatever the DoF advocated) | DoF +, manager −, finance + if it wanted discipline |
| Give the graduates a chance | `manager.obj = youth` + an 8-week owner commitment (existing pathway rule) | Academy +, manager − unless their philosophy is youth. Reversing early → **broken promise** |
| Private diplomacy (compromise) | Negotiated (uses a roll). Success: `dof.focus = bargain/potential` plus a 12-week joint recruitment agreement (existing link commitment). Failure: nothing changes, both appreciate being heard, shorter cooldown | Both moderately + |
| Let the departments settle it | No chairman ruling. Winner is decided by influence, competence, regard and pride. A healthy relationship means both gain trust; a bitter one (≤ −5) means the loser resents the chairman for hiding | Delegation emerges from the relationship state |

Rulings skip the existing negotiation checkpoint (no extra approval message) and resolve in 2–4 weeks. The consequences then play out through the existing recruitment, selection, finance and governance engines.

### Approach-specific outcomes for existing initiatives
`initiativeResolve` is wrapped, not replaced:
- **Authority success**: proud/stubborn participants still remember being pressured. A victory can store up resentment.
- **Coalition success**: board members remember being included, link relationship +3. Failure: the least supportive director remembers a public split.
- **Diplomacy success on retention**: creates a 16-week *promise of professional autonomy* (owner policy commitment on `auto[dept]`). Curbing that department later breaks it.
- **Diplomacy failure**: participants appreciate being heard, and the cooldown shortens to 6 weeks. A defeat leaves an opening.

### Chairman's word (`chairmanWord`)
Derived from the canonical commitment history over the last 104 weeks, counting only commitments made by the current chairman (commitments now record `chair`). Kept/improved +1, broken −2, plus half of the predecessor's record. Effects: diplomacy prospects ±2% per point, coalition ±1% per point plus board approval. Authority depends on formal power (majority shareholding ±4%).

### Restructure an underperforming department
A department head with competence ≤ 8 who is also unfulfilled or dissatisfied surfaces **Restructure the X department**:
- **Improvement plan** (diplomacy): affordability-checked cost (6k + 700 × skill), +1 competence on success, no spend on failure.
- **Take decisions upstairs**: `auto[dept] = consult`. This brings more approval requests through existing mechanisms and a resentful head.
- **Replace the head**: existing `sackStaff` (compensation, colleagues' memory, vacancy).

### Succession
The successor inherits half the predecessor's word and every open owner commitment, re-tagged and marked `inherited`. Staff loyal to the old chairman (opinion ≥ 20) become uncertain. The generational record goes into a short UX 12 log shown in the picker.

## 3. Acceptance scenarios

| Scenario | Systems | Status in this build |
|---|---|---|
| Academy-first ownership | plan pathway, academy readiness, graduates ruling + commitment, manager objective | Playable. Graduates named from real readiness; promise binds the chairman |
| Aggressive investment | finance position, back-manager ruling, investment relation | Exposure is now voiced and has relational cost; financial engine unchanged |
| Conservative ownership | back-DoF (bargain), finance trust | Playable; opportunity cost through existing recruitment quality |
| Departmental disagreement | positions + direction initiative | **Core of UX 12**, five distinct resolutions verified |
| Broken commitment | commitments → chairman word → prospects | Verified: reversal → broken → word −2 → lower diplomacy prospects, inherited by heir |
| Successful delegation | delegate approach, govRelations | Verified: healthy relation means both gain trust without a ruling |
| Poor appointment | restructure (plan / curb / replace) | Verified for curb; curb raises approval load |
| Unexpected promotion | positions react to division/position/cash | Indirect only; no dedicated adaptation added |
| Mismanagement | existing finance/relegation engines | Unchanged by UX 12 |
| Family succession | inherited word, promises, loyalty | Verified headless |
| Emerging club legend | UX 11 player cases; backed graduates flagged `ux12Backed` | Not extended beyond a flag; open |
| Political opposition | board coalition memories, authority vs shareholding | Partial |

## 4. Tests run (deliberately light)

- `tests/ux12-gameplay.cjs` (new, targeted): 15/15 pass on seeds 12531 and 7919. The checks: positions derived from state, conflict produces the initiative, five approaches lead to ≥3 distinct end states (mandate, objective, trust signs, commitments), no checkpoint spam for rulings, promise reversal breaks the commitment, word drops 0 → −2, restructure surfaces and curb applies, succession inherits word (−2 → −1) and promises, JSON save/load and continuing, and an old save without `ux12` migrates.
- Matched-seed baseline vs modified, `tests/headless.cjs`, youth policy, 3 seasons, seeds 12531/7919: **identical** division and cash (no player action means no RNG change).
- 10-season aggressive run, seed 20441: zero errors. Baseline divisions 7→7, modified 7→4 from season 6 onward. Divergence is expected because ignored-advice memories now shift staff opinions. **One seed is not a balance assessment.**
- Chromium load (mobile viewport, no screenshots): no page errors. The initiatives modal shows the "Inside the club" panel and the three new direction approaches.

Not performed: multi-strategy 10–20 season comparison, financial integrity suite, narrative repetition analysis, real browser clicking through a full season, mobile layout inspection, genuine historical save file. None of this establishes fun or emotional engagement.

## 5. Before/after vs the original vision (UX 11 → UX 12)

| Dimension | UX 11 | UX 12 | Evidence / remaining weakness |
|---|---|---|---|
| Technical implementation | 7 | 7 | One wrapped block, no RNG impact without player action; more wrapper layering |
| Gameplay depth | 5 | 6 | Department conflicts are now a decision space; still one conflict family (football direction) |
| Player agency | 5 | 6 | Rulings, delegation and restructuring are proactive, available from the picker without waiting for inbox |
| Strategic diversity | 5 | 6 | Five resolutions with different mandate/trust/commitment end states (fixture) |
| System integration | 6 | 6.5 | Positions read squad, cash, academy, plan; outcomes write mandates, commitments, relations |
| Character believability | 5 | 5.5 | Heads argue from real data and remember being ignored; prose is template |
| Emotional attachment | 4 | 4 | Not addressed; legend stories still thin |
| Long-term consequences | 5 | 6 | Chairman's word persists 2 years and across generations |
| Mobile usability | 6 | 6 | Same modal; panel adds text. Not inspected visually |
| Replayability | 5 | 5.5 | Different heads produce different positions; unverified across strategies |

Scores are judgement, not measurement.

## 6. Known limitations / next steps
- Only the football-direction conflict is modelled. Commercial vs community and ops vs finance positions are natural next additions using the same function.
- Delegation and positions do not yet feed the newspaper or the UX 11 case dossiers.
- The legend pathway (backed graduate → milestones → case) is only flagged.
- Promotion/relegation adaptation is not specifically handled.
- Balance across policies over 10–20 seasons is uncertified.
- Deployment: this build is on `claude/loving-goodall-uv00vn`. Pages publishes `playtest/chatgpt.html` from `main`, so the live /chatgpt/ link updates only after merge to `main`.
