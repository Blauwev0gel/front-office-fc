# UX 14b — The Chairman's Office

Baseline: `main` at 5a28352 (including PR #41, the consolidated correspondence reader).

One consolidated renderer replaces the earlier inbox and reader functions (`ibRow`, `ibView`, `ibFacts`, `ibActions`, `ibNav`, plus `showInbox`/`showMsg` from PR #41). It is not another wrapper layer. The old inbox CSS (38 rules) has been replaced. Transfer news, `ibSource` and `ibCat` are unchanged.

## 1. Visual research record — limitations first
At the user's request this was done **without** web research, gameplay footage or screenshots, to keep credit use low.

- No current FM27 screenshots or footage were inspected.
- The references below are design principles drawn from prior knowledge of these games, not a verified inspection of their current interfaces.
- No feature has been attributed to a specific version.

| Reference | Principle applied in Northmarch |
|---|---|
| Football Manager | Dense one-row list with sender, subject and date. The message stays in its context, with player information inside the message. Previous/next without returning to the list. List and reader side by side on wide screens. |
| Football Chairman Pro 2 | Proposals as compact spec blocks (cost, available, duration), and a decision you take in one tap. |
| No. 10: Full Confidence / Suzerain | Different document formats inside one identity: letters, official briefings, press clippings, and confidential notes styled differently. |
| Crusader Kings III / Old World | A dilemma shows who is "at the table" (portrait, role, relationship, known position). Choices are keyed A/B/C. Conditions and consequences sit under the choice. Personal events get more visual weight. |
| Hometown FC | Personal, local tone for family correspondence: serif "handwriting" and the relationship to the chairman. |

## 2. Workspace
- **Full screen** (`#modal.ib-office`) instead of a sheet modal, with no nested modals.
  - On mobile, the list and the reader are two states of the same container.
  - From 900 px, the list and reader sit side by side and the active message is highlighted.
- **Compact header (84 px):** ‹ Club · Chairman's Office · unread count · ✓ all.
  - The filters are three segments (All / Reply n / Unread n) plus a topic select (Projects, Transfers, Matches, Finance, Departments, Boardroom, Family, Press, Other), with no horizontal scrolling.
- **Rows of 51 px:** portrait 28, subject on one line, and one meta line (sender · type ‹ › date / score / "Reply · n wk").
  - Status is signalled once: a coloured left edge per type, a red edge for "reply today", and a gold dot plus bold for unread. The previews, tag chips and duplicated labels are gone.
  - Measured: 11 rows fully visible at 375/390/430 px, and 7 at 320×568.
- **Groups:** "Awaiting your reply" first, then This week / Last week / This month / Earlier this season / earlier seasons. Paging stays at 40 per page.
- **Reader bar:** ‹ Inbox · position "8 / 41" · ▲ ▼. It is sticky at the top, so nothing at the bottom covers the decision. Returning restores the filter, topic and scroll position.

## 3. Message families (chosen from the existing message schema)
| Family | Recognised by | Presentation |
|---|---|---|
| Project proposal | `tpl:'plan'` | Name, the proposer's quote, a spec table (investment, funding available now, shortfall, duration, department, history), and the "On completion" effects read from the engine's effect function (e.g. *Academy intake quality +2*). Nothing is invented. |
| Transfer | `transfer`, `bid`, `dofSign`, `shortlist`, `transferRequest`, … | Deal line (offer / fee / signed / departed), a player card (portrait, position, age, club, ability or scout estimate, potential for your own players, wage, contract, rivals in that position), the recorded figures marked "as recorded, wk N", and the director of football's recommendation (`ctx.rec`). |
| Accounts | `dept:'finance'`, `overBudget`, `financeRecovery`, … | The report's own figures, "as reported" (historical), as a ledger. Below that, "Club accounts now" (cash, typical week, wages, reserve, season income/costs, budgets, position), with deviations in red or green. |
| Department briefing | `dept` | Head of department (portrait, competence), briefing text, and the department now: mandates, authority, workload. |
| Personal | family templates, `channel:'family'`, family sender | Letter: large portrait, relationship (Warm/Cordial/Cool/Hostile from `opinion`), traits, ambition, serif text. A *family record* (`subjectId`, no sender) is shown more soberly. |
| Boardroom | `situationDecision`, `govDispute`, `initiativeCheckpoint`, `intrigueDemand`, CEO escalation, … | "The matter", then "Around the table": the participants from the situation, link, initiative or story, with their relationship and their *known* position (from the UX 13 positions). There is no hidden information. |
| Press | editor/journalist, `rivalTalk`, `Press` | Gazette clipping on newsprint. *Intelligence* / `narrLeak` appears as "Confidential · unconfirmed" with a dashed border. |
| Match | `football` | Score line, text, the people as player chips. |
| Other / legacy | everything else | Paragraphs plus lines. Older messages without fields remain readable. |

## 4. Decisions
- Keyed A/B/C. Each option shows its title, tooltip text and indicators derived from the tooltip wording: amount in £, Supporters, Board, Relationships, Reputation, Football, and a dashed **Uncertain** for "may/might/risk". They categorise the existing text; they do not add values.
- **Default and deadline appear once:** a small "default" label on the option and one line ("No reply within 2 wk: “Not now” applies").
- **Unavailable options** are disabled with no action attached and a reason ("Unavailable — Insufficient uncommitted project budget or cash"). This restores the disabling of unaffordable proposals that was lost in PR #41. `resolveMsg` still blocks it in the engine as well.
- **Weight:** boardroom and personal decisions get a framed block; routine decisions do not.
- **After a decision:** "You decided / Default applied", the choice and the result.
- **Kept, folded away:** related initiatives (existing `initiativeSelect`) and background (existing narrative cases).
- **Links:** player, sender profile, department.

## 5. Tests (light, no screenshots, at the user's request)
- **Chromium at 320, 375, 390, 430 and 1280 px, via real clicks and DOM geometry:**
  - No horizontal overflow (after fixing a 320 px overflow in accounts).
  - All families open.
  - The unaffordable proposal cannot be executed; "Not now" can, and it is recorded.
  - Topic filter, ▲▼ position, scroll restore on return, and the split layout at 1280.
  - The last option is reachable after scrolling.
  - A govDispute decision by click shows its outcome.
  - No page errors.
- **Simulation:** same seed, 3 seasons — identical to main (12531 aggressive).
- **Test suites:** `tests/ux13-institution.cjs` (seed 20441) and `tests/ux12-gameplay.cjs` 15/15.

**Not done:**
- No before/after screenshots and no visual inspection. Visual quality is therefore **not** accepted; only geometry and function were measured.
- No research on live reference material.
- No long-running regression.
- Real saves from the field were not tested (the structure is compatible; no fields were changed).

## 6. Limitations
- The decision indicators are keyword-based on the existing tooltip texts. Where a tooltip says little, there are few indicators.
- Effects of projects with non-standard effect code (other than mods/identity/relations/flags) show no "On completion" line.
- The Chairman's Desk on the home screen has not been restyled; it opens the same reader.
- Long letters from older templates still have their original mixed wording. Messages were not rewritten, so their meaning stays unchanged.
