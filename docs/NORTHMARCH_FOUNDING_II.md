# Northmarch — Founding II: starting conditions, not destinies

> The founding creates the starting conditions. The simulation writes the history.
> Words create expectations. Actions create identity.

Implementation: `playtest/chatgpt.html`, block `FOUNDING II` (end of the script) plus the `FOUNDING II` CSS block (end of the main `<style>`). Six one-line call-site patches are listed in §4.

## 1. Research (design lenses)

This round was run in a low-cost mode at the owner's request: **no new web research, no screenshots, no full manual playthroughs**. The lenses below come from existing knowledge of these games and earlier Northmarch research docs (`NORTHMARCH_NINE_GAME_DESIGN_RESEARCH.md`, `NORTHMARCH_COMPARATIVE_GOVERNANCE_RESEARCH.md`). They have not been checked against current builds (for example Football Manager 2027).

| Game | Mechanic taken | How it is used here |
|---|---|---|
| Football Chairman Pro 2 | Playing within seconds; money is the first real constraint | Quick Start (1 tap after *New game*); the founding agreement is a money screen |
| Football Manager | Quick Start vs Advanced Setup; defaults you can trust | Every chapter is pre-filled; "Further posts" is collapsed |
| Crusader Kings III | Starting circumstances (wealth, relatives, traits), not stat allocation | Background = fortune, business, skills, and *people who already know you*; age shapes the family tree |
| Hometown FC | The town as the club's context | The hometown card shows size, economy, sponsor market and competing clubs, all taken from the simulation |
| The Guild 3 / Software Inc. | Personal capital, partners with their own aims, a small start | Equity from founder and partners, an owner loan, two core posts, the other posts not yet established |
| Old World / Suzerain / No. 10 | Promises create obligations; actors remember | Founding pledge → checked against behaviour years later by the editor, the supporters' trust and like-minded directors |

## 2. Audit of the old founding (before)

| Element | Classification | Problem |
|---|---|---|
| `PRIORITIES` (Community / Academy / Commercial / Ambition) | Predetermined bonus | Gave free cash (+£80k), a stronger squad, an academy or shop, sponsor ×1.3, stakeholder mood, and 15 identity points for a *declaration* |
| Opening cash £120k/£200k | Unaccounted | Had no link to anyone's wealth; the owner's wealth was never reduced |
| Shares 70/15/15 | Predetermined | Fixed, whatever anyone paid |
| Backgrounds `fx` (+12 fans, +18 council, +15 press) | Partly genuine | Abstract boosts. Now shown as memories held by specific people (trust chair, mayor, editor, investors) plus smaller mood effects |
| Five department heads at founding | Too big | A brand-new club in the 8th tier had a full professional board |
| Welcome letter "we start in Division Four", `DIVN[3]` | Obsolete | The world has had 8 tiers since the pyramid expansion |
| Fixed ages (42 / 40 / 14 / 11, parents 69/67) | Cosmetic constraint | Age could not be customised |
| Weakest bottom-tier club silently deleted | Structural, unexplained | Kept (league size and fixtures depend on it), but now reported in the Gazette and the timeline |
| Town `pop` (1–10, static) | Static | Used for attendance and initial reputation only; it never changed |
| Wizard called `foundClub` at step 3, before staff selection | Live mutation | Going *back* after step 3 could create duplicate state |

Reusable systems found and reused: `newPerson`/`face` portraits, `badge`, `genStaff`, the vacancy and `hireCandidates` flow, `my.ownerLoan`, `issueShares`/`boardVote`/`agmConfidence`, `addMem`/`inform`/`wire`/Gazette, `EV` decision templates, the `idn` identity engine, the `migrate` chain, and the canonical finance functions (`projectedRevenueWeek`, `projectedWeekly`, `financeRisk`).

## 3. New founding design

**Chapter I — The Founder:** name, Mr/Mrs, portrait (*New face*), age 28–58, personality (reroll), background (fortune · skills · business · existing relationship).
**Chapter II — The Club:** a large badge and name header, name with ↻, short name, two colours, pattern, and five hometowns (class, residents, economy, sponsor market, competing clubs).
**Chapter III — The Founding Agreement:** ownership bar, your stake (40k/80k/140k/250k, capped at 50% of your fortune), partners (alone / one / two), owner loan (none / 25k / 50k), a reconciled ledger, the first appointments (Manager + Director of Football, two candidates each), optional *Further posts*, and the first-season outlook. Then **Sign the founding agreement**.

Interactions: Quick Start = *New game* + 1 tap. Standard = *New game* + 3 taps (Next, Next, Sign). Every choice can be revisited from the chapter tabs; the draft is kept.

### Capital and ownership (`fdCapital`)
- Opening cash = founder equity + partner equity + owner loan − £6,000 set-up costs (registration, kit, pitch lease).
- Founder wealth = background fortune − equity − loan. Each partner's wealth is reduced by their contribution.
- Shares = equity contributed / total equity. Rounded to 0.1, always summing to 100.
- The founder always keeps at least 51%: partners scale their offers down to fit. **Minority and equal starts are not offered**, because `agmConfidence` (more than 50% to pass) and `boardVote` would make them unplayable. Sole ownership is supported (`boardScore` handles an empty board; tested).
- Partners are real `newPerson`s with wealth, ambitions (profit / glory / community / control) and traits. Initial memories: a profit-minded partner dislikes an owner loan ranking ahead of shareholders; a glory-minded partner likes a large founder stake. The spouse remembers whether the family savings were staked (more than 35% of the fortune) or kept safe (less than 12%).

### Identity is earned
`PRIORITIES` no longer has any effect. New clubs start with `idn` all 0, neutral mandates, reputation 15, supporter mood 50 (+ background), no free facilities and no squad bonus. Identity grows only through the existing `idnAdd` paths: what the club actually does.

**Founding pledge** (`EV.foundingPledge`, an optional Gazette question; the default is "One season at a time"): it stores `my.pledge` with a baseline of `idn`. In seasons 2 and 5 after the pledge, `pledgeCheck` compares growth in the pledged identity (for *ambition*, also tiers climbed; for *prudence*, also debt). If the promise was kept, the editor, the supporters' trust and like-minded directors remember it positively. If it was neglected, they remember it negatively, the Gazette asks about it, and supporter mood drops by 3 (community/youth pledges). The pledge itself never adds capital, players or identity.

### Start small (`my.dormant`)
Manager and Director of Football are required, because squad continuity (`continuityTick`) needs a DoF. Head of Youth, Commercial Director and Finance Director start **not yet established** unless the player appoints them under *Further posts*.
- The board's 3-week interim auto-fill skips these posts; the "post is empty" warning skips them; the Staff Room shows *NOT YET ESTABLISHED* with **Establish the post** (the existing hire flow).
- Until then, existing vacancy behaviour applies: `skillOf` = 3 (a basic level of competence), and no youth intake without a Head of Youth.
- `professionaliseCheck` (each season end): when the club reaches tier 6 or higher, builds a level-2 academy, passes turnover thresholds, takes on debt or goes into negative cash, the manager raises the question (at most once every 3 years per post). **Nothing is created automatically.**
- Appointing to a not-yet-established post removes it from `dormant` and records "first X appointed" on the timeline.

### Living settlements (`settlementYear`, once per season)
Per town: `pop` (now a float, uncapped; residents ≈ 2,500·pop²), `econ` (0–100), `infra` (0–100), `hist`. Per region: an economic cycle (`S.regEco`).
- `econ` drifts towards 50 + regional cycle + ¼ of infrastructure + a small club effect (crowds, foundation, owner businesses, stadium; capped at +3), with noise and 5% shocks (a new employer or job losses).
- `infra` follows the municipal economy; a developer mayor adds a little. The chairman does not control it.
- Growth `g` depends on economy and infrastructure, with noise, plus congestion above pop 9. **The national mean is subtracted**, so towns compete (zero-sum, +0.2%/yr nationally). Per-year change is limited to ±6%; pop is kept between 0.6 and 30.
- Classes (Village < 30k, Town < 80k, Large town < 180k, City < 400k, Metropolis) describe the present. Class changes are reported in the Gazette, and an inbox message is sent if it is your town.

**Football links (all bounded):**
- Attendance uses `townCatchment` = pop × (1 − 0.12 per other club in the town, max 3), still capped by stadium capacity.
- New sponsor deals are scaled by `townCommercial` (0.70–1.35), applied through `mods.sponMult` so the inbox text matches.
- New founding investors' wealth scales with the town.
- Supporter mood at AI clubs drifts slightly with local prosperity.

## 3b. No free advantages (revision)
Rule: the founding gives nothing for free. Every advantage has a cost or a drawback.
- **Backgrounds:** the direct mood boosts are gone (supporters +6, council +10, press +15). What remains is one personal relationship (mayor, editor, trust chair or local investors). The background's business is **part of the fortune**: the amount you can invest is fortune − business value (industrialist £700k, ex-player £230k, politician £440k, media £470k).
- **Hometown trade-offs** (new clubs only, `flags.fdv>=2`):
  - Supporters: your share of the town = rep / (rep + ½ × the rep of the other clubs in town), minimum 25%. As a newcomer you start with a small share, which grows as you earn reputation.
  - Running costs ×(0.8 + 0.045·pop): a village is about 0.94, a city about 1.2. Set-up costs £3,000 + £800·pop.
  - Sponsor market = prosperity × (1 − 10% per other club in town).
  - Council interest: small towns +3 to +6, big towns −3 to −6. Supporter mood starts at 55 with no rival club in town, −3 per rival otherwise.
- **Display:** no more "+17%". The town card shows the trade-off: fans already follow other clubs, sponsors plentiful/average/scarce, running costs high/low, how closely the council watches you, set-up costs.
- **Outlook label:** a small weekly deficit with two years or more of buffer is a "Steady start".
- **Check (2 worlds × 5 towns, same choices, 4 seasons):** a large town ends a few percent to roughly 20% ahead in club cash, sometimes about level, and gets slightly higher gates. A mild edge, no runaway.

## 4. Architecture
- **Draft** `W` (fdCfg) → **generated candidates** (staff and partners, created once at `startWizard` and kept across back-navigation) → **preview** `fdPreview` → **validation** `fdCapital` → **transaction** `fdCommit` → **opening** `beginGame`.
- The preview runs the *real* `fdCommit` on the live state, reads canonical finance functions, then restores `S` from a JSON snapshot. Because the RNG lives in `S`, the actual founding replays identically: **preview = opening state** (asserted with a console warning if not).
- `foundClub(cfg)` stays backwards-compatible with the test harnesses (no `cof`/`picks` → partners are generated, all candidates are kept, nothing is dormant).
- Call-site patches: attendance `town.pop` → `townCatchment(c)`; town-hall population row → class/residents/economy; vacancy auto-fill and empty-post warning skip dormant posts; Staff Room and inbox labels for dormant posts.
- Wrappers: `seasonEnd` (settlements, pledge, professionalisation), `migrate` (initialises towns), `sponsorRenewal` (town factor), `appointStaff` (ends dormancy), `dynastyFoundingFamily` (ages relative to the founder).

## 5. Validation (headless Node and Playwright, no screenshots)

| Test | Result |
|---|---|
| Preview cash vs actual opening cash: default, sole ex-player, one partner + loan + young founder, 250k + all posts | identical (149k / 34k / 154k / 302k) |
| Back-navigation (III → I → III) | no new persons, preview unchanged |
| Shares total | 100.0 in all arrangements |
| League sizes | 16 × 8 after founding |
| Weekly net from preview vs `projectedWeekly()` after founding | identical |
| Sole ownership 3 seasons | no errors (cash 34k → 13k: a real high-risk start) |
| `tests/headless.cjs`, 10 seasons: passive / aggressive / youth / poor | no errors |
| `tests/narrative.cjs`, `tests/ux12-gameplay.cjs` | pass |
| `tests/ux13-institution.cjs` | seed 12531: 1 fail (C2), seeds 101 and 303: 0 fails. The **unchanged** build fails C2 at seed 101 and fails 3–4 checks at 202/303, so these fixtures are seed-sensitive; the founding changed the RNG sequence. |
| `tests/narrative-scenarios.cjs` | "recall is rendered" fails on the unchanged build too; "test bloc opened" now fails because a different scheme already holds both directors (fixture) |
| Core posts vacant over 6 seasons | manager 6 weeks, DoF 4 weeks in total (interim fill works); dormant posts stay dormant |
| Old save (unchanged build, 2 seasons) → new build | cash, identity (incl. old priority points), shares, staff, family, inbox and timeline unchanged; towns initialised; plays on |
| Settlements, 5 seeds × 100 years | after 100 yrs: 1–5 metropolises, 1–17 villages; growth ratio min 0.32–0.51, max 2.4–3.4; best starting village reached pop 5–9.7 (≈60k–235k residents); 3–8 towns shrank by a third or more; national total +34% |
| 25 seasons, passive / active | no errors; tier 8 → 6 (passive), 8 → 5 (active); hometown reclassified Town → Large town in one run |
| Playwright 320/375/390/430/768/1280/1440 through all chapters | no horizontal overflow, no buttons under 36 px, no console errors, ends in the founding Gazette |

## 6. Limitations (honest)
- **No visual review**: at the owner's request no screenshots were taken or judged. Layout was checked automatically only. A human look on a phone is still needed.
- No new web research; the comparisons are lenses, not studies of current builds.
- Minority and equal-partnership starts are not offered (governance would break). Founder always holds 51% or more.
- Combined roles and part-time contracts were not added; dormant posts use the existing vacancy behaviour (competence 3).
- Settlement effects on local player recruitment and academy catchment are not yet wired (attendance, sponsors, investors and AI supporter mood are).
- The folded-club mechanism is kept (needed for 16-club leagues); it is now narrated instead of silent.
- Existing (pre-founding) economic balance was not retuned: passive 25-season runs still build large club cash and, in some seeds, large personal wealth. That is outside this round.
- Old saves keep their priority-era identity points and staff; new founding mechanics apply to new clubs only. Settlement development applies to all saves.

## 7. Town & club: the chairman can help a town grow, never control it
Code: block `TOWN & CLUB` at the end of the script; `settlementYear` now uses `townClubImpact()` and writes `townReport()`.
- **Employment and trade** (`townClubImpact`): club wage bill plus matchday spending (£3 per home supporter, half the weeks) per year, against a notional local economy (residents × £350, minimum £200k). Contribution to the economic target is at most +10. Family businesses add up to +3, the foundation +1, for a total of at most +14. Because the town's economy grows with its population, the club's share **shrinks automatically** as the town grows, so there is no runaway effect.
- **Pull on residents:** the same club impact adds up to +1.7%/yr directly to population growth. In a village the club matters; in a city it hardly does.
- **Joint projects with the council** (Town screen): clubhouse & community pitch (+4 infrastructure), youth sports hub with schools (+5), and ground access/parking/bus stop (+7). Costs scale with the town; build time is 16–30 weeks; one project at a time; each project at most once per 10 years. The council decides (mayor's opinion, council approval, mayor's stance). If it agrees, the club pays half. If it refuses, the player can go ahead alone at full cost for 60% of the effect, or withdraw. The operating reserve is respected.
- **Town report** each season: change in residents plus the causes (club as employer, family businesses, foundation, completed projects, regional economy, investment cycle, shocks). The report appears in the inbox and on the Town screen.
- **Test** (2 worlds, 20 seasons, passive vs. a chairman who proposes every project): one world 2,500 vs **4,500** residents (active), the other 2,500 for both (weak region). Town status (5,000+) within 20 years needs effort *and* favourable conditions. No errors; headless passive/aggressive/youth, ux12 and narrative pass. The Town screen HTML was generated headlessly; it has not been checked visually.

## 8. From simulation to management game: economy, workload and robustness

### Audit: why a passive chairman got rich
Headless runs of a club where the chairman does nothing (4 seeds, 10 seasons) showed cash rising every
season, from about £11.5k to £104k–£287k. There were two causes:
1. **Central money with no strings attached** made up more than half of a village club's income (`TV[div]`), whatever the club did.
2. **Dormant posts cost nothing.** A club with no finance, commercial or football director had no wages and suffered nothing for the gap.

### Changes (new clubs only, `flags.fdv>=2`; old saves keep the old economy)
- **Grassroots league grant** (`grantMul`): tiers 4–7 get 90/80/70/60% of the central distribution, not full broadcast money. Applied both where the money is booked (`weeklyFinance`) and where it is forecast (`projectedRevenueWeek`), so the forecasts stay honest.
- **Clubhouse bar** (`clubhouseIncome`): the council project "Clubhouse & community pitch" now earns money on matchdays, tied to crowds and town size. It is something the player earns through effort, not a gift.
- **The chairman's office** (`officeLoad`, `officeWeekly`): work for posts that don't exist yet falls on the chairman. As the club's revenue and division grow, the load passes what the chairman can carry (business and cunning skill raise the limit). An overloaded office causes stress, missed commercial income (if commercial is dormant) and a chance of late-filing penalties (if finance is dormant). A warning arrives at most every 26 weeks. The Staff room shows the workload as a percentage. Professionalisation happens because the club needs it, not because the game demands it.
- **Squad floor** (`squadFloor`, all clubs): when contracts lapse and finance blocks local cover, a club could end up with a single player and an empty team sheet (crash in a 15-season run). Now unpaid local amateurs fill the squad up to 13 fit players. They are weak, supporters lose some goodwill (−2), and the club gets one message per 10 weeks. It is a consequence, not a rescue.

### Bug fixes
- A council project the club funded alone ignored the **operating reserve** → now refused if it would breach the reserve.
- A **refused application** could be resubmitted the same week → 26-week cooldown, and the button reads "Refused".
- Going ahead alone was blocked by that same cooldown (found by the new test) → that check now only looks at whether another project is already running.
- **Order of events at season end**: the town now develops *before* the new season's commercial deals (`settlementYear` before `seasonEnd`), and the `try/catch` that swallowed errors has been removed.
- `footballDispatch` crashed when there was no unused starter left to mention (`p.ca` on `undefined`). This bug already existed.

### Identity
Community identity grows for every strategy because it comes from real behaviour: local players in the starting XI, local signings, affordable tickets, a local sponsor. This is deliberate and stays.

### Validation (headless; seeds 41–52)
| Strategy | 10 seasons | 25/50 seasons |
|---|---|---|
| Passive (old) | cash £104k–£287k, always rising | — |
| Passive (new) | −£14k to £85k | 50 seasons with no errors |
| Community | £76k / £170k, low stress | seed 52: town grew to 11,000 residents; seed 51: 50 seasons with no errors, permanently slightly negative |
| Conservative | saves money, no sporting progress | 50 seasons with no errors, £368k, 3 trophies, 2nd generation |
| Ambitious / poor | seed 41/52: debt, stress 99–100 | poor seed 51, 15 seasons: no errors after both fixes |

Regression tests: `tests/town-council.cjs` (new: cooldown, reserve, project cost, completion, bar income), `headless.cjs` (passive/aggressive/youth/commercial, 5 seasons, no errors), `ux13-institution` (old save migrates), `ux12`, `narrative`.

### Limitations (honest)
- **Sporting progression:** in 25–50 seasons no test bot gets past tier 6. The old build does the same (base ambitious/conservative, seed 52: best tier 6). The cause is the test bot, which never signs players, sets tactics or uses the transfer market. That says something about the bot, not necessarily about the game. A balance pass on promotion for active players still needs to happen with real play.
- `narrative-scenarios`: the case "recall is rendered in the message view" fails, on the old build too (it depends on the stub DOM).
- Visual check limited to the Staff room and Town screens at 390px. There has been no full manual playthrough.
- The numbers (grant percentages, office capacity, amateur level) are first settings and need tuning from player feedback.
