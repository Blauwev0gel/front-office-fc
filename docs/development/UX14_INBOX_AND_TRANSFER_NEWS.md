# UX 14 — Inbox and transfer news

**Baseline:** `main` at 96aa5f0 (UX 13).

The change is one block at the end of `playtest/chatgpt.html` plus inbox CSS. It replaces the UX 06.6 list (`deskInbox`/`showInbox`) instead of stacking another wrapper on it.

## Transfer news
The existing `transferPlayer` and `promoteYouth` now raise news items. Every completed move involving your club arrives as a news item in the inbox, tagged TRANSFER:

| Move | Title | Detail lines |
|---|---|---|
| Signing | "Signed: X from Y — fee" | contract and wage, ability/potential, competition in that position, transfer budget left, club record |
| Sale | "Sold: X to Y — fee" | position and age, purchase price and profit/loss (or academy product / joined on a free), appearances and goals, record sale, academy graduate |
| Release | Several players in one week are bundled into a single "Released: N players" message | — |
| Internal: academy graduate | "Academy graduate: X signs professional terms" | contract, competition in the squad, ability |
| Elsewhere in the division | A single weekly "Transfer round-up" | only paid transfers in your division, plus any move by a former player of yours |

Free agents and releases at other clubs are left out to avoid noise.

## Inbox, FM-inspired, in the existing retro style
- **Filter chips** at the top: All · To decide · Unread · Transfers · Matches · Club & staff · Stories · Family · News, with counts. Empty categories are hidden.
- **Layout:** decisions are pinned at the top ("Needs your decision"), with the deadline shown as "Due now" or "N wk left". Correspondence is grouped by This week / Last week / Earlier this season / Older.
- **Rows:** unread dot, face, sender and date or score, bold title when unread, a two-line preview of the body, and a category tag plus story/fee tags.
- **Mark all read** button.
- **Reading view:** ‹ Inbox (back to the same filter) and ▲ Prev / Next ▼ through the current list. It shows a category tag and contextual action buttons: view player, sender's profile, open department. The UX 11 dossier, choices and recall are unchanged.

## Integrity
- **No simulation effect:** message IDs use their own counter (`S.my.ibN`), not the shared `S.nid`. No RNG is used. With the same seed (12531 aggressive and 7919 youth, 3 seasons each) the results are identical to UX 13 on main.
- **Tests:** `tests/ux13-institution.cjs` all pass; `tests/ux12-gameplay.cjs` 15/15.
- **Browser (Chromium, 390 px, no screenshots):** filters, rows, groups, reading, prev/next, back-to-filter and actions work through real clicks. There is no horizontal overflow and no page errors.
- **Fixed during testing:** the container class collided with an existing `.ib` style.

## Limitations
- The inbox cap of 70 messages is unchanged. On busy transfer weeks, older read correspondence is pushed out sooner.
- Incoming signings were tested with a direct `transferPlayer` call. The headless policies do not buy players.
- The layout has not been visually inspected.
