# Review: the Presidential Mandate concept

**Date:** 12 December 2026
**Reviews:** [PRESIDENTIAL_MANDATE_TRUST_DESIGN.md](PRESIDENTIAL_MANDATE_TRUST_DESIGN.md) (commit `e857bab`)
**Game state reviewed:** `main` after #168 (`99eadf1`), file `terrace-96-president/index.html`
**Status:** design review, not an implementation. No game code changed.

**Evidence labels:**
- **[S]** published source (link given).
- **[C]** checked in our code or by a probe I ran.
- **[I]** my inference.

I have not played the reference games myself for this review. Statements about them come from developer material, guides and reviews.

---

## 1. Verdict in one paragraph

**Keep the core idea.** A president who must earn and keep a mandate from the members is the right central fantasy for this game, and it is more authentic than the dossier dares to claim. Real member-owned clubs work exactly like this, including English lower-league clubs:
- [S] Exeter City is majority-owned by its Supporters' Trust. Members elect trustees, and in 2022 the members approved a £600k loan for the training ground ([Wikipedia](https://en.wikipedia.org/wiki/Exeter_City_Supporters%27_Trust), [Trust board](https://www.weownexetercityfc.co.uk/trust-board/the-board)).
- [S] At Barcelona, a members' petition with 15% of members' signatures forced a censure vote that needed two thirds, and the president resigned before it happened ([ESPN](https://global.espn.com/football/story/_/id/37588098/barcelona-president-bartomeu-faces-vote-no-confidence-petition-verified), [Catalan News](https://www.catalannews.com/highlights/item/barcelona-president-resigns-ahead-of-censure-motion?category_id=32)).
- [S] At Bayern Munich, members revolted at the AGM over a sponsor ([RTÉ](https://www.rte.ie/sport/soccer/2021/1126/1263321-chaos-at-bayern-agm-as-members-rebel-over-qatari-deal), [SI](https://www.si.com/soccer/2021/11/26/bayern-munich-agm-qatar-sponsorshi)).

**Change the emphasis.** The dossier leans on Frostpunk 2 and Suzerain, which are heavy, text-led council games. For a mobile game played in three-minute sessions the better models are:
- Football Manager's *supporter profile* (a football game that already splits fans into groups);
- Victoria 3's *clout vs approval* (exactly the influence-versus-satisfaction split the dossier wants);
- real club governance: censure petitions, member motions, and member approval of capital spending.

**Reject** five separate meters (satisfaction, trust, alignment, influence, commitment) and a separate politics dashboard. The minimum model in §5 needs four bloc moods, one credibility value and at most two promises.

**Most important:** the politics must give meaning to the levers we already have. It must not add more levers. My own recent work (sections 13–17 of the design doc) added about ten policy switches. Without a political layer, those switches risk turning the game into the "policy-management observer simulator" the dossier warns about. That makes this concept not optional; it is the fix.

---

## 2. Answers to the review brief (§13 of the dossier)

### 2.1 Is trust and the vote the best central fantasy?

Yes, with one reframing: **"Build Northport — with the members' permission."**
- [I] Football and club-building remain the goal.
- The mandate is the *permission and the pace*: how far and how fast you can go before the members stop you.

Alternatives I considered:

| Alternative | Why not as the core |
|---|---|
| Owner/investor fantasy (Football Chairman style) | Money becomes the only limit. Weaker conflicts, and less authentic for a 1996 member club |
| Legacy score only (no vote) | No real failure and no tension during the season |
| Pure board-confidence meter (FM / OOTP style) | One meter, one audience: no trade-offs between groups |

The vote wins because it is the only option that makes *unpopular but correct* decisions a real choice.

### 2.2 Reference games: what each one actually teaches

| Game | Verified mechanism | Lesson for us | Use? |
|---|---|---|---|
| **Football Manager (FM23+)**, *missing from the dossier* | [S] Fan base split into Hardcore, Core, Family, Fair-weather, Corporate and Casual. Hardcore fans stay, fair-weather fans leave when results drop. Lower-league English clubs have relatively many hardcore fans ([official](https://www.footballmanager.com/features/supporter-confidence), [GiveMeSport, Miles Jacobson interview](https://www.givemesport.com/88072173-football-manager-2023-exclusive-miles-jacobson-explains-supporter-profile-feature)) | Groups differ in *loyalty* and in what they value. This is football-native and the player recognises it immediately | **Yes, primary model** |
| **Victoria 3**, *missing* | [S] Interest groups have *clout* (political weight) and *approval* (satisfaction) as separate axes. Legitimacy depends on who governs with you ([dev diary 6](https://forum.paradoxplaza.com/forum/developer-diary/victoria-3-dev-diary-6-interest-groups.1481423/latest)) | Share of members (clout) and mood (approval) must be separate. A small, angry bloc is less dangerous than a large, lukewarm one | **Yes, model structure** |
| **This Is the Police**, *missing* | [S] Police chief with delegated staff, under pressure from the mayor and the mafia. Losing favour costs budget and staff, and reviewers note that "failure feeds failure" with no counterweight ([PC Gamer](https://www.pcgamer.com/this-is-the-police-review), [Destructoid](https://www.destructoid.com/reviews/review-this-is-the-police/)) | Closest to our structure: delegation plus political accountability. It is also the warning example for the death spiral | **Yes, as a warning** |
| Frostpunk 2 | [S] Factions sit on a council by size. Trust helps laws pass, broken promises cost trust, and a vote of no confidence can end the game ([PC Gamer](https://www.pcgamer.com/games/city-builder/frostpunk-2-factions), [Twinfinite](https://twinfinite.net/guides/frostpunk-2-council-voting-explained-how-to-pass-every-vote-negotiate-more/)) | Promises as a currency; removal as real failure | Partly: promises yes, council procedure no |
| Democracy 3/4 | [S] Every voter belongs to several groups. Activists raise turnout but do not change minds. Developers and players debate satisfaction versus support ([Positech blog](https://www.positech.co.uk/cliffsblog/?p=2340), [forum](https://forums.positech.co.uk/t/delta-satisfaction/14957)) | Turnout matters: angry or enthusiastic members show up. Do not model overlapping membership in version 1 | Partly |
| Suzerain | [S] Narrative presidency in which earlier promises and alliances decide the endings; constitutional reform needs coalitions ([bpb](https://www.bpb.de/lernen/games/546056/suzerain), [Wikipedia](https://en.wikipedia.org/wiki/Suzerain_(video_game))) | Characters who remember. Little else carries over, because Suzerain is authored text and our game is systemic | **Demote** |
| Tropico 6 | Elections and factions (not re-verified) | Promises create expectations | Minor |
| Crusader Kings III | Opinion and factions that can challenge you (not re-verified) | A credible challenger | Minor: see the opposition candidate in §4 |
| Reigns, Yes Your Grace | Short dilemmas; recurring petitioners (not re-verified) | Interaction form for phones | Form only |

**Other comparators the dossier misses:** real member-club governance, which is the strongest authenticity source we have. Barcelona provides the censure petition and threshold, Bayern the member motion against a sponsor, and Exeter City member approval of a capital loan. I recommend replacing the sentence "not a claim about real English clubs" with a short "inspired by" note that cites these clubs.

### 2.3 Current branch: what already produces politics, and what has to go

[C] Checked in `index.html` on `main`:

| Existing system | Political potential | Problem |
|---|---|---|
| `c.trust` (shown as "supporters %") | Base for bloc mood | Only ±3 per result plus the community day, so it really measures results and nothing more |
| `agm()` (season end, added in §16) | The vote | Uses `c.trust`, profit, target and a random term. Replace it rather than add a second vote |
| League re-election (bottom of Division Three) | Separate sporting vote | Keep it, but name it clearly as "the League", not the members |
| `mandate` (steady / push / youth), chosen once at the start | Seed for the manifesto | Never revisited, and only drives `objective()` |
| Coach-review "board" dossier, sender "The terraces" | Accountability | Overlaps the AGM. Fold it into "the members' committee" |
| Ticket price, sponsor policy, season-ticket discount, academy pathway, selling a key player, licence projects | Exactly the dilemmas in §5 of the dossier | No group reacts to them today |
| Finance officer switches policy "Spend" to "Balanced" on his own | — | **Change this:** staff are overriding the president's policy. Under a mandate model he should *propose* it and act only when the president has granted an emergency mandate. This is my own design flaw from §16 |
| About ten policy toggles from §11–17 | Each one is a political signal | Too many separate switches. The manifesto should set defaults for several of them at once |

**Technical prerequisites, checked:**
- **Render-triggered RNG: not reproduced.** [C] I probed 14 screens, the talk screen of every role, every player profile, every open case and 10 scout reports. The `S.seed` value stayed the same (probe script `rngprobe.js`). The claim in §10 of the dossier does not hold for these screens. Navigation through `handle()` was not exhaustively tested.
- **Inconsistent reserves: confirmed.** [C]
  - `reserved(c)` only counts old case reserves. The technical director's open bids live in `rec(c).talks` and are invisible to `canSpend`.
  - Department plans (`initState`) only check cash, not the reserve policy.
  - `recAdvice` uses `cash − 150` instead of `finReserve`.
  - A promise such as "a striker this window" needs one shared commitment ledger. **Fix this first.**

### 2.4 Electorate and model: changes

- **Four blocs: agree.** I would tie their names to football language the player knows from FM, while keeping the dossier's meaning:

  | Bloc | Cares about | Loyalty |
  |---|---|---|
  | The Terrace (traditionalists, hardcore) | Ticket price, local players, identity | High: they stay, but they vote |
  | Promotion Party (ambitious) | Table position, signings, licence | Low: fair-weather |
  | The Treasurers (custodians) | Forecast, reserve, no debt | Medium |
  | The Next Generation | Academy, facilities, graduates' minutes | Medium |

- **Who votes:** [I] the members are season-ticket holders plus paying members. We already have season tickets (§17), so the electorate grows and shifts through an existing system.
  - A 30% discount brings in more Terrace members.
  - Promotion brings in more Promotion Party members.
  - This is the "evolving electorate" from §9 of the dossier without hard-coding.
  - Exploit control: members join with a delay of one season, so you cannot buy the electorate just before the vote.
- **Influence without a vote** (coach, players, sponsor, newspaper): do not model it as separate meters. It enters through their *actions*, which already exist or are small to add:
  - the coach leaves or asks for a deal;
  - the sponsor sets conditions;
  - the *Northport Post* frames the story, which nudges the mood of the matching bloc.
- **Trust versus satisfaction: keep the distinction, but in only two quantities:**
  - *Mood per bloc*: satisfaction, fast to react.
  - *Credibility*: one global value for the president. Slow; changed only by promises kept or broken and by consistency. It **damps** mood swings: a credible president survives a bad run.

  "Alignment" is implicit in what each bloc cares about. "Influence" is the bloc's share of members and its turnout. "Commitment" is a list of promises, not a meter.

### 2.5 Paper simulation: one season, two strategies

**Shared start:**
- Season 2, Division Three.
- £220k cash, reserve £50k.
- Credibility 55.
- Members 1,000: Terrace 45%, Promotion 20%, Treasurers 25%, Next Generation 10%.
- Starting mood 55 for every bloc.

Weekly mood update [I]:

    mood += (target − mood) × 0.15 × (1.3 − credibility/100)

Turnout [I]:

    turnout = 0.5 + |mood − 50| / 100

**Strategy A, "Go for it":**
- Manifesto promise 1: "a new striker before the winter window closes".
- Manifesto promise 2: "promotion licence: floodlights this season".
- Tickets £12 → £15.

| Week(s) | What happens |
|---|---|
| 1–3 | 2 wins and 1 draw. Promotion mood 66. Terrace 47 because of the ticket price. Treasurers 52 |
| 4 | Quiet week: Play → Result → Next week |
| 6 | The technical director bids £45k. The finance officer: the forecast drops below the reserve. **Dilemma:** striker or floodlights, exactly the worked example in §6 of the dossier. The president chooses the striker, so promise 1 is kept and promise 2 is now at risk |
| 7–8 | Signing scores. **Members' forum in week 8**: the Treasurers ask about the floodlights. The president revises promise 2 openly to "next summer". Credibility −3 for a communicated revision (a break would be −10) |
| 9–12 | Results mixed. Cash £60k, the officer warns. A Treasurers' petition starts: 6% signatures, threshold 15%. *Recovery:* a race night and the sale of a squad player raise the forecast, and the petition stops at 9% |
| 13 | Quiet week |
| 14 | 3rd place, champions not reached. The licence would not have been met anyway |

**AGM for strategy A:**

| Bloc | Share | Mood | Turnout | Votes for |
|---|---|---|---|---|
| Terrace | 45% | 44 | .56 | 45×.56×.44 = 11.1 |
| Promotion | 20% | 70 | .70 | 9.8 |
| Treasurers | 25% | 41 | .59 | 6.0 |
| Next Generation | 10% | 52 | .52 | 2.7 |

Total for 29.6 of 59.2 votes cast → **50.1% — re-elected by a hair.**

The newspaper's verdict, generated from the drivers: "Promotion fans kept him in. The Terrace has not forgiven the £15 tickets."

**Strategy B, "Sound money":**
- Promise 1: "no price rise".
- Promise 2: "two academy graduates in the first team".
- Prudent reserve. No signing in week 6; the coach grumbles and loses trust.

| Week(s) | What happens |
|---|---|
| 1–7 | Mid-table. Promotion mood 40. Terrace 60. Treasurers 63 |
| 8 | Forum: calm |
| 10 | The coach is approached by another club (an existing mechanic); the president refuses |
| 12 | The second graduate debuts, so promise 2 is kept. Credibility +8 |
| 14 | 5th place |

**AGM for strategy B:**
- Terrace 61 / .61, Promotion 38 / .62, Treasurers 64 / .64, Next Generation 70 / .70.
- Total for 36.6 of 62.9 votes cast → **58% — comfortably re-elected,** but the Promotion Party grows its petition next season if 5th place repeats.

**Strategy C, "Popular but reckless":**
- All of strategy A, plus a second signing paid out of the reserve.
- Cash runs out in week 12; the Treasurers' petition reaches 15% in week 11.
- An extraordinary meeting in week 13 needs two thirds. The Terrace, upset over ticket prices, votes with them.
- Result: **64% vote to remove the president, short of the two-thirds threshold, so he survives**, now with credibility 35 and an opposition candidate for the AGM.

This shows recovery, but also the warning sign.

**What the simulation shows:**
1. The vote follows from the season. Nothing is decided at the last moment.
2. Prudent can win but builds future pressure from the Promotion Party.
3. A communicated course change is clearly better than a broken promise.
4. Quiet weeks stay quiet.

The numbers are illustrative. Real balance needs seeded simulations.

### 2.6 Mobile click paths (retro UI, no dashboard)

| Moment | Clicks | Screen |
|---|---|---|
| Manifesto (pre-season) | 1 card, choose 2 of 4–6 feasible promises (they are only offered when the forecast and licence make them feasible), then confirm. **3 taps** | Northport Post front page, "The president promises…" |
| Normal week | Play → Result → Next week. **0 extra** | A small strip on the week screen: four bloc faces, each with an arrow |
| Escalation (as in the §6 example) | Inbox item "A club divided", then 2–3 options, each showing its *expected* bloc reactions as faces, then confirm. **3 taps** | Existing dossier screen |
| Members' forum (only when there is an issue) | Defend / revise a promise / announce a measure. **2 taps** | Clubhouse illustration with three speakers |
| Follow-up | An inbox item after 4–6 weeks: what happened and how each bloc reacted. **1 tap** | |
| Censure petition | Signature counter on the week screen; inbox item with options. **0–2 taps** | |
| AGM | Report (promises ✓/✗), then the vote count bloc by bloc, then the result and expectations for the next term. **3 taps** | Animated tally |

Never show numbers or coefficients:
- mood as a face in five steps;
- credibility in words ("people believe you", "doubts are growing");
- poll ranges only after the forum and in week 13.

### 2.7 Exploits and how to stop them

| Exploit | Countermeasure |
|---|---|
| Repeated gifts (cheap tickets, free days) | Diminishing returns per type per season; a gift costs real money through the forecast |
| Promises that cost nothing | Only feasible, measurable promises, at most 2. Not choosing any costs credibility with the Promotion Party at the start of the season |
| Sacking staff to escape a promise | A promise belongs to the president, not to a staff member. Sacking costs compensation, and the promise stays open |
| Reshuffling voters (ticket discount just before the AGM) | New members vote from the next season |
| Switching mandate just before the vote | A manifesto change only at the forum; a change in the last 4 weeks costs credibility |
| Rerolling through navigation | The vote is deterministic. Uncertainty only in the displayed poll, derived from the save without consuming RNG (the probe showed render is clean) |
| A passive optimum | Doing nothing means no promises kept, mood drifts towards results, and the Promotion Party grows when the club stagnates |
| A trust death spiral (This Is the Police) | A minimum turnout for the vote; recovery tools (forum, a fundraiser, a cup run); and a new term softens the drop in credibility halfway |

### 2.8 Acceptance tests and the minimum first slice

**Before politics:**
1. One commitment ledger: the technical director's bids, plans, promotions and projects all go through `canSpend` with reservations.
2. The finance officer *proposes* a policy change instead of making it.

**Minimum first slice:**
1. Four blocs with share, mood and turnout, plus credibility.
2. A manifesto with at most 2 promises from 6 types, all checked against the real state.
3. Mood is computed from existing signals: results vs expectation, ticket price, graduate minutes, forecast vs reserve, licence progress.
4. A new `agm()` built on blocs. Delete the old formula; the league vote stays separate.
5. Mood faces on the week screen; promise status in the existing dossier.
6. One escalation type: the cross-department conflict (signing versus licence versus reserve).

**Later:**
- Censure petition.
- Member motion on a sponsor or ticket price.
- Member approval for borrowing and large construction (this also fits the Northmarch rule "no irreversible investment without consent").
- An opposition candidate.

**Tests:**
1. Deterministic: the same seed and the same choices give the same vote, and navigating screens does not change `S.seed`.
2. Two contrasting strategies over 4 seasons and 6 seeds both have a fair chance; the passive strategy is not the optimum.
3. Every AGM loss is explained by at least 2 named drivers in the report.
4. Save/load keeps promises and credibility.
5. No more than 1 political inbox item per week in which nothing happened.
6. A human playtest on a phone, with the charter's §6 answers.

---

## 3. Proposed changes to the dossier

1. **§2:** add FM supporter profiles, Victoria 3 and This Is the Police. Demote Suzerain to "remembered promises". Add the real clubs as authenticity sources.
2. **§3:** voters are season-ticket holders plus members, joining with a delay. Use football-native bloc names.
3. **§4:** reduce to mood per bloc plus one credibility value plus a promise list. Influence is share × turnout.
4. **§7:** add the censure petition (Barcelona model) as in-season danger. The members' forum happens only when there is an issue.
5. **§8:** a deterministic vote with turnout. Replace the random term with a displayed poll range.
6. **§10:**
   - Correct the RNG claim: it was not reproduced.
   - Mark the reserve inconsistency as confirmed and as prerequisite number 1.
   - Add "the finance officer proposes, he does not decide".
7. **New section, "Levers become promises":** the manifesto sets the defaults of the existing policy switches. That keeps this layer from becoming a new dashboard.
