# Office ownership correction

29 November 2026. Supersedes the previous Office layout decision and its
acceptance claims. The owner's criticism was correct: replacing disclosure
controls preserved a flawed composition. The earlier work treated each
existing home-screen module as something to retain, rather than first deciding
which environment should own it. A working button did not validate that choice.

## Information ownership

| Environment | Owns | Office may show |
|---|---|---|
| Office | Chairman's correspondence, decisions, current football week, active personal pursuits | A letter, a request, its response and result; relevant current-week context |
| Club | Departments, mandates, autonomous work, staff, Academy and finances | An actual escalation addressed to the chairman; no duplicate organisation screen or general staff-report shortcut |
| League | Competition/world detail | Current fixture and recent result as context |
| Power | Governance and political detail | Actual correspondence requiring the chairman's attention |
| Dynasty | Family and long-term story/commitment history | Active ambition and a promise due this season; no duplicate Chronicle navigation |

## Changed structure

Office now has one **Your Desk** correspondence list. Pending decisions are
prioritized in that list, followed by dated correspondence and actual resolved
outcomes. The old separate decisions/dispatches presentation is removed.
Routine staff logs, Staff report, Club organisation, Money and Chronicle
shortcut buttons are removed from Office. Football context, Gazette and the
chairman's own pursuits retain their different gameplay purposes.

Messages open as a reading view **inside the Office main screen**. A response
and its actual result stay in that view. Back restores list page, focus and
scroll position for normal reading. After a decision, back returns to the
updated first page so new pending matters are not hidden in an old list page.
Older correspondence uses inline list pagination, not a second inbox modal.
The full retained inbox remains accessible; its data is not deleted.

After Continue, the new week's Office is the landing environment. Urgent
correspondence is visible on the desk without automatically opening a message
overlay. Existing match presentation, AGM and game-over flows remain intact.

Routine staff activity is integrated into the **existing Club department
cards and department diaries**, combining the two existing log sources by
department, date and text, with duplicate entries removed. No separate report
system or new department menu. Chairman requests sent by a department remain
real correspondence in Office; execution history stays with the department.

Welcome/help text now describes those actual locations. Existing saved welcome
letters display the corrected route without rewriting historical save data.
The design prompt and AGENTS instructions now require ownership decisions
before control choices; modal pickers are not the default for core navigation.

## Bounded verification

One short local browser smoke check, repeated after correcting welcome text;
no heavy suite or long-career simulation. At 360, 390 and 640 CSS pixels:
no page overflow, no Office shortcuts to other environments, no open core
inbox modal and no undersized Office buttons. Screenshots use actual game
rendering and a seed-42 save advanced two weeks.

Checked the complete route: desk → message → back with focus/read persistence;
older message page → read → exact prior page and scroll; decision → result →
saved state; real staff activity → owning Club department diary; seven urgent
requests all visible; Continue from Club → next week's Office without a
forced correspondence popup; autosave reload. No browser page errors.
All eight simulation modules are identical to the previous shipped version.
New-game code changes only the welcome letter wording.

- [Before](structure-before-390.png) / [after](structure-after-390.png)
- [Native Office reading view](correspondence-390.png)
- [Actual work in the Club department diary](department-diary-390.png)
- [Raw light-check results](structure-smoke.json)

These checks establish routing, preservation and mobile fit. They are not a
player study or proof of ideal information hierarchy across every career.
Existing contextual department-detail modals are unchanged; the primary Office
correspondence environment no longer uses them.
