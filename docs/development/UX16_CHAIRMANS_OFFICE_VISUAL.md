# UX16 — The Chairman's Office: game UI and visual quality overhaul

Playtest build: `playtest/chatgpt.html` (`<meta name="northmarch-office-release" content="UX16-chairmans-office-visual-overhaul">`).
Base: `main` at `70255c3`. Presentation layer only — no simulation, generator, message, save or decision logic changed.

Screenshots referenced below live in [`docs/development/ux16/`](ux16/).

---

## 1. Visual research (images actually inspected)

Screenshots were downloaded and looked at directly rather than relying on feature write-ups. The third-party images are not committed to this repository (copyright); they can be viewed at:
[FM Scout — FM27 screenshots](https://www.fmscout.com/a-football-manager-2027-screenshots.html) ·
[Football Chairman Pro 2 — App Store](https://apps.apple.com/gb/app/football-chairman-pro-2/id6499549945) ·
[Hometown FC — Google Play](https://play.google.com/store/apps/details?id=app.hometownfc) ·
[No. 10: Full Confidence — Steam](https://store.steampowered.com/app/5020670/) ·
[Suzerain — Steam](https://store.steampowered.com/app/1207650/) ·
[Crusader Kings III — Steam](https://store.steampowered.com/app/1158310/) ·
[Old World — Steam](https://store.steampowered.com/app/597180/).
No gameplay footage was watched; FM27 material is from the September 2026 development-build gallery.

| Game | Material inspected | Principle taken |
|---|---|---|
| **Football Manager 2027** | FM Scout gallery (Sept 2026 deep-dive images): *Portal → Messages* with message actions, the 4K messages screen, the welcome message | ~30/70 list/reader split; slim date bands; each row = small sender line over a bold headline, with time/category at the right; significance shown by tinting a whole row rather than adding boxes; compact segmented filters (`All · New · Tasks(3) · Unread(14)`); embedded data panels with club badges in the reader; a pinned "Must respond" bar that includes *Delegate to …* |
| **Football Chairman Pro 2** | App Store screenshot set (6 screens) | One development per card; the portrait is the protagonist; one condensed headline band; **one oversized number** (score, rating, years) does the talking |
| **Hometown FC: Football Tycoon** | Google Play screenshot set (8 screens) | Uses Northmarch's own palette family (dark green / charcoal / gold). Decisions are framed as an adviser's stance — kicker *"The director advises against"*, a quoted line, a deadline tag (*"2 wks left"*). "Owner inbox · 1 waiting" as a single-line prompt |
| **No. 10: Full Confidence** | Steam screenshot set (8) | **Despatch box**: open matters live in one persistent, compact place rather than a separate list section. Priority is a tiny marker (`● HIGH`), not a coloured card. "Recent impact" is a ledger of arrows + dates |
| **Suzerain** | Steam screenshot set (6) | Several small stacked portraits for who is "around the table"; proposals presented as documents; the press as its own typographic identity |
| **Crusader Kings III / Old World** | Steam screenshot sets (8 each) | Character-driven events: portraits of *every* party to an event, a strong headline plate, choices as full-width bars; routine information stays tiny and iconographic so events stand out |

Concrete principles extracted for Northmarch:

1. **One grammar, many meanings.** Every row has the same three columns — *glyph · kicker/headline · figure* — so headlines align; meaning comes from what fills the glyph and figure slots (FM27).
2. **The figure carries the football.** A score with a W/D/L chip, a milestone number, a fee, a recorded cash balance, or a reply deadline sits in a right-hand VT323 column (FCP2's oversized number, at row scale).
3. **Restraint makes significance visible.** Routine mail is a small pixel icon and a 15 px headline; portraits appear only when a person *is* the story or is asking something of the chairman (CK3/Old World).
4. **Open matters in a despatch strip, not a section.** Pending replies stay in chronology *and* are summarised in a one-line strip that opens the Replies filter (No. 10).
5. **The press has its own voice.** Gazette items use a cream newsprint mark and a serif italic headline (Suzerain/No. 10; consistent with the Northmarch Gazette).
6. **Plain language for system terms**, with the original subject preserved (Hometown FC's adviser framing).

## 2. Three explored approaches

All three were built as real renderers injected into the running game and rendered against the same generated saves (real portraits, badges and messages). Prototype screenshots:

![Prototypes on desktop](ux16/proto-desktop.png)
![Prototypes on mobile](ux16/proto-mobile.png)

### A — The Correspondence Desk (selected)
*Principle:* a composed two-pane workspace (FM27 proportions) with a single row grammar and a right-hand figure column.
- **Football:** opponent badge + score + result chip; player face with ★ when a milestone is the headline.
- **Finance:** routine reports show recorded cash in the figure column; pressure/distress rows get a warm tint and a recorded *Cash · Weekly · Runway* strip.
- **Personal / institutional:** portraits for the person asking; two stacked portraits for boardroom matters with two parties.
- **Mobile:** single focused list → full-screen reader → back to the same scroll position.
- *Pros:* best alignment and scanning; scales to hundreds of messages; restrained; preserves chronology. *Cons:* less atmospheric than B on its own (addressed by adopting B's club-identity treatment for match rows).

### B — The Matchweek
*Principle:* each week is a spread headed by that week's scoreboard (both badges), compact one-line correspondence beneath, feature cards for milestones/warnings, and a No. 10-style despatch box docked at the bottom; the reader slides in as a drawer.
- *Pros:* strongest football identity; weekly rhythm matches how a season is played.
- *Cons:* card-heavy (a bordered box per week); on desktop a 720 px column leaves large empty margins and the drawer covers the list; the docked despatch box permanently takes ~17 % of a phone screen; weeks without a match look empty.

### C — The People's Ledger
*Principle:* character-first timeline with a vertical spine, a persistent "Awaiting you" petitioners column and a three-pane desktop.
- *Pros:* strong sense of who is involved; good for boardroom and dynasty stories.
- *Cons:* a portrait on every row reintroduces the original inbox's repetition; finance warnings lose their numbers; the petitioners column is effectively a permanent separate section; three panes are cramped at 1280 px.

### Selection
**A**, refined with B's best idea (club identity on match rows: badge + VT323 score + the same W/D/L chip used by the Home screen's form strip) and No. 10's despatch concept reduced to one line. A was the only approach that improved scanning, desktop proportions and mobile focus at the same time without adding cards or sections.

## 3. What was implemented

Canonical renderers replaced in place (no override layering): `ibHeadline`, `ibRow`, `ibListData`, `ibListHTML`, `ibHeader`, `ibView`, `ibReader` (header only — body, decisions, outcome, case file untouched), `showInbox`, `showMsg`, `deskInbox` and the inbox `ACT` handlers. New helpers: `ibModel`, `ibMatchInfo`, `ibFinanceInfo`, `ibMilestone`, `ibGlyph`, `ibFigure`, `ibFinanceStrip`, `ibTools`, `ibGlance`.

**Workspace.** Full-screen office. ≥900 px: centred 1360 px workspace, list `clamp(380px,33vw,470px)`, reader takes the rest (text measure capped at 760 px). 600–899 px: a centred 680 px column. <600 px: single pane.

**Rows.** `glyph(40px) · kicker + headline · figure`. Kicker = what kind of thing it is (*League, home · Reply needed · Finance warning · Academy debut · Signing …*) + who sent it. Unread = gold pixel square + bold headline. Selected = inset gold rule.

**Week bands.** Sticky VT323 bands: `WEEK 24 · 1993/94 — LAST WEEK`; end-of-season mail is labelled *Season end* (it shares a timestamp with week 1 and previously interleaved).

**Navigation.** One header: `‹ Club`, *Week · Season / Chairman's Office*, *Mark all read* (✓ icon under 400 px). One tool row: `All · Unread n · Replies n` underline tabs + a content-width topic select (max 136 px). Despatch strip: *"3 replies due — next due in 1 wk · oldest from week 12 ›"*.

**Reading.** Desktop opens messages *in place*: the list is not re-rendered, its scroll position is kept, only the affected rows (old/new selection, read state, decided state) and counts update; ▲/▼ keep the selected row in view. Mobile: list → reader (header hidden for space) → `‹ Inbox` restores the exact scroll position. With nothing selected on desktop the reader shows a desk briefing: open replies, the latest recorded result as a scoreboard, unread count, and *current* cash and league position explicitly labelled "now".

**Plain-language headlines** (list and reader; the reader also shows *Original subject: …*):

| Original | Shown as |
|---|---|
| Financial outlook: distress | Finances in distress — new spending restricted |
| Financial outlook: pressure | Finances under pressure — new spending restricted |
| Financial outlook: watch | Finances on watch |
| Sporting mandate exceeds current resources | Our league target is beyond the squad we can afford |
| Private demand: Community identity bloc | The community identity group makes a private demand |
| Confidential: Board independence bloc | Confidential: a board independence group is forming |
| X: Injured today; estimated absence 6 weeks | X injured — out for about 6 weeks |
| X: Returns to the starting eleven after the injury… | X back in the starting eleven |
| X: 25 appearances for the club | X reaches 25 club appearances |

Each mapping restates a fact already in the message (e.g. the restriction on recruitment/projects is stated in the outlook notice's own body and enforced by `findTargets`/`projectAvailable`).

**Recorded figures only.** Row figures come from `reportData`, the report's own `lines`, or the outlook notice's own text, and are labelled *Recorded wk n*. The reader now shows recorded metrics for finance-outlook notices too. The distress report's editorial line no longer says "balanced or in surplus" when cash is below zero.

**Removed:** the UX15.3 `.ibov-*` overview styles, the `.ib-flow-*` chronological styles, the UX14b `.ibr*`/`.ibg`/`.ibseg`/`.ibsel`/`.ibh*` row and header styles, and the unused `ibRight`, `ibMatches`, `ibWeekLabel`, `ibFacePerson` helpers.

## 4. Validation

Harness: Chromium (Playwright) loading the real build with saves generated by playing the game code (`newWorld → foundClub → advance()` with default decisions):

| Save | Content |
|---|---|
| normal | 118 messages, 3 pending, week 25 of season 1 |
| pending | same + 4 decisions produced by the real generators (`trustDemand`, `govDispute`, `boardChallenge`, `fanPromise`) = 7 pending; one opponent renamed *Holmfirth Vale Swifts & District Railway Athletic* for wrapping |
| distress | 186 messages, cash −£2.6k, distress warnings |
| history | 272 messages over three seasons (7 pages) |
| all read | normal with every message read |
| delegation | a real `party` decision with a delegate option |

**Screenshot matrix:** 5 states × 8 widths (320, 375, 390, 430, 768, 1280, 1440, 1920) × list + opened message = 80 screenshots for the new build and the same 80 for the previous build. New build: no page errors, no horizontal overflow at any width.

**Functional (33/33 pass):** opens from top bar; mobile reader replaces list and back restores exact scroll; read state set and reflected; ▲/▼ navigation; touch targets ≥36 px (rows ≥44 px); desktop open keeps list scroll (twice); single selected row; decision resolves through `resolveMsg` and row + counts update; case file opens and returns to the workspace; Unread / Replies / topic filters; despatch strip; mark all read; all 272 messages reachable exactly once across pages; no duplicate rows; an old message opened from elsewhere is located on its page and selected; delegation option renders and creates a staff order with `sourceMessage`; save/load round-trip preserves ids, read and done; the office opens even on a save where the Home screen throws (see §6).

**Simulation regressions:** `tests/headless.cjs` three seasons × six policies — identical end state to the previous build (cash, division, player count). `tests/narrative-scenarios.cjs` 29/30, `tests/ux12-gameplay.cjs` 15/15, `tests/ux13-institution.cjs` 26/26 — identical to the previous build, including the one pre-existing scenario failure ("recall is rendered in the message view": the recall has lived in the case file since UX14b).

## 5. Visual acceptance — critical answers

1. *Professional football management game?* Yes at desktop: FM27-class proportions, club badges and scores in the list, consistent alignment. Less ornate than FM by design.
2. *Northmarch's personality?* Same palette, VT323 numerals and kickers, pixel portraits/badges/icons, Gazette serif — no new visual identity.
3. *Enjoyable to look at?* A season's week reads as a sequence of results, milestones and requests; the old build read as a table of subjects.
4. *Immediately understandable?* Kicker says what kind of item it is; figure says the key fact; replies have a deadline tag.
5. *Screen space?* No more 1900 px rows; desktop is a composed workspace; tablets get a centred column.
6. *Recognise importance without reading?* Yes: gold deadline tags, warm-tinted finance warnings with red figures, ★ portraits for milestones, quiet icon rows for routine.
7. *Football vs administration?* Match rows carry badge + score + W/D/L chip; briefings are icon rows.
8. *Portraits meaningful?* Only for the person asking, the player in a milestone/transfer, or two parties in a boardroom matter.
9. *Hierarchy without decoration?* No cards, gradients or shadows; one tint (finance warning) and one rule (selection).
10. *Better than both previous versions?* On desktop and tablet, clearly (see the comparisons below). On mobile the previous chronological build was already reasonable; the gain there is alignment, club identity on results, recorded finance figures and a cleaner header rather than a new layout. The UX15.3 sectioned overview is not reintroduced.
11. *50+ messages?* Tested with 272; week bands + pagination remain calm.
12. *Mobile?* Single focused list, full-screen reader, exact return position.

Remaining weaknesses, stated honestly: routine department briefings still dominate quiet weeks by volume (message frequency was out of scope); the pixel `sprout` icon used for academy briefings reads as a "Y" at 16 px; the reader body for some legacy families (briefings, notes) is still mostly prose.

## 5a. Before / after (equivalent saves)

![Desktop list, 7 replies due](ux16/compare-desktop-1440-list.png)
![Desktop reading a decision](ux16/compare-desktop-1440-open.png)
![1920, all read](ux16/compare-desktop-1920.png)
![Tablet 768](ux16/compare-tablet-768.png)
![Mobile 390, normal and distress](ux16/compare-mobile-390.png)

Validation:

![Mobile lists 320–430](ux16/validation-mobile-lists.png)
![Mobile reader 320–430](ux16/validation-mobile-reader.png)
![Desktop 1280–1920](ux16/validation-desktop.png)

## 6. Separate issues found (not fixed here)

- **Save fails to load after an interim Director of Football is appointed.** `dofFocus()` can return an interim DoF's `phil` that is not a recruitment-focus key, so `developments()` throws on `MANDATES.dof.focus.opts[f].toLowerCase()`; `loadState` then rolls the load back. The office now opens even if the Home render throws, but the save-load failure itself is a gameplay bug to fix separately.
