# Gameplay and simulation integration audit
21 December 2026 · [source snapshot](https://github.com/Blauwev0gel/front-office-fc/tree/8cd4ff1158b265fab0b6be6167033bfc95e6533a) · focused code review and isolated counter test

## Verdict
The chairman already has consequential powers. The weak point in the sampled paths is continuity of evidence. A season promise can lose credit for a departed player. A signing can sit unused for four weeks and generate advice without a new decision in that handler. The weekly summary can omit the reason club finances changed. Fix and test one complete chain before expanding the interface.

Line references below use engine/club.cjs at the linked commit unless otherwise stated.

## What the player can actually change

| Area | Control and autonomous work | Consequence and limit |
|---|---|---|
| Calendar and matches | club/app.js 753–766 and 84, lines 2198–2284. Football is an optional tab. Continue steps through days, stops for deadlines or required business and queues club fixtures. | Full time gates progress. An urgent expiring item can be acknowledged while a required desk item blocks. The earlier audit's mandatory opening meeting is obsolete. Test two deadlines on match eve. |
| Technical director | 1849–55, 2149–67, 2243–58. Set direction, request a line review or delegate contracts. Under a mandate the TD processes up to three pending contracts per pass. Summer talks are tracked by year, player and opening day. | Real renewals and declines. Match follow-up at 2230–39 finds a signed file by player ID and stage alone. Test a returning player against two spells. |
| Coach and signings | 2168–96, 2223–41 and club/app.js 788. Match marks feed minutes and goals into the file and story for up to four appearances. | The 28-day fallback records a note and story beat for players below four appearances. It skips departed players. No reassignment, mandate change or hearing in that block. Check elsewhere before adding another prompt. |
| Youth and promises | 1550–59, 1593–96. The target depends on young starters. Progress counts current players aged at most 19 with league appearances. | A departure can erase credit. The verdict moves beneficiary mood by +15 or −20 and others by +5 or −8. A bookkeeping error can thus reach the ballot. |
| Members and board politics | 1589–91, 1615–21, 1669–71, 506–21. Results move two groups differently. A promise starts a delayed hearing involving groups outside its beneficiaries, subject to case load. | Confidence, mood, group weights and alliance shifts shape the vote. At least 50% retains office. Turnout is calculated separately. A political layer already exists. |
| Ground and cash | 327–35. Projects draw cash daily after grants. Non-loan work can pause and resumes above seven daily payments. | Spending elsewhere can delay construction. This is a useful source of conflict without a scripted argument. |
| Women and volunteers | 1856–57. Mandates automate expansion or care subject to resources and conditions. | Test competition for cash near the reserve floor and show why an action was deferred. |
| News and memory | 2211–19, 519–28. Sunday stores scores, cash and vote changes plus up to four headlines. Season records retain results and election information. | The headline filter omits build news, including a contractor stoppage. A cash delta alone cannot explain it. Twelve editions are retained. |

## Reproduction and repair
Executed the source functions seasonOf and kidsDebuted (1367, 1552) in isolation with own returning a fixture club. One 19-year-old with one appearance in the club league returned 1. Removing him from the roster returned 0 with no change to the historical appearance. This tests the counter only. No end-to-end transfer or election was run.

Count distinct player IDs from qualifying minutes for this club in this league and season, recording eligibility on the match date. Preserve credit through sale, birthday and reload. Exclude prior-club appearances, unused substitutes and friendlies. Reconstruct older saves only from supported match evidence. Keep a separate measure for retention if desired.

## First playable comparison
Start two copies of one save with a youth pledge one player short. Let the same eligible youngster play league minutes. Retain him in A and sell him in B. The promise must remain fulfilled in both. Cash, depth and future selection can diverge. At the next match let the player inspect the coach's selection and the TD's response. At Sunday show the sale and its actual consequences with a link to the file. At the AGM show who counted and separate pledge effects from results and alliance effects. Never force different election outcomes.

Repeat with an injured signing and a healthy unused signing at day 28. Only escalate when a real constraint needs chairman authority. Verify reload, week without fixtures, two matches in one week, season reset and 390 px navigation. Ask a player to explain the vote change and what they would do differently.

## Boundaries
No full season, browser, mobile or bot playtest performed. This samples the chairman paths. Sponsor negotiations, detailed scouting quality, academy development, media leaks, match simulation internals and multi-season balance remain unverified. No gameplay changes.
