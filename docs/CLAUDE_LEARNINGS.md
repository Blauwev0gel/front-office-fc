# Claude reference learnings
Reference branch: claude/loving-goodall-uv00vn
Reviewed baseline commit: 75e058c56a49421eca6a76f7b365025099257bd8
Reviewed index.html blob: 1c31d5fedaeee2c819ecd941e9f3dda547185cbc
Source: https://github.com/Blauwev0gel/front-office-fc/blob/75e058c56a49421eca6a76f7b365025099257bd8/index.html
User play impression: much stronger than earlier ChatGPT prototypes. The following are source-derived design observations and hypotheses, not a measured comparison of model ability.
- Founding wizard (389–455, 2340–2390): choose identity, background, hometown, club name/crest, founding philosophy and staff. Choices affect actual starting resources and skills. Ownership begins before the first match.
- Office (1753–1785): fixture first, decisions, agenda, opportunities, Gazette, staff, inbox, cash. Communication supports rather than replaces gameplay.
- Agenda (1209–1241): multiweek pursuits, skills, risk and competing capacity (2–4 slots). Scarcity can make decisions interesting; rejecting all limits was a mistake.
- Matchday (2136–2164): animated precomputed match with commentary and pace controls. Anticipation matters even without tactics.
- Politics (1433–1483): league votes and mayoral election connect power to football rules and planning. Audit shows some advertised policies lack runtime effects; repair rather than copy blindly.
- Dynasty (1353–1425, 1532–1554): marriage alliances, academy careers, health, personal wealth and succession intersect with football. Preserve these cross-system effects.
- Staff (1058–1137): independent plans and conflict with DoF, not merely automatic bonuses. Current selection is partly random; improve without turning into admin.
- Art/UI (1667 onward): pixel portraits, badges, club colors, newspaper, readable hierarchy. Retro game rather than themed dashboard.
- Execution: a substantive integrated playable build is more valuable than multiple incomplete prototypes. Do not confuse code size or passing simulations with quality.
Future comparison log: each release records reference head, changed mechanisms inspected, adopted/rejected lessons and reason. No automatic merges. This baseline is the last reviewed reference; fetch current head before next build.

## 2026-11-28 — Claude II reference check
Head 033a7460a306acc401e8e497c750091526ef0107, index.html blob bb2aa761bb351d73993563b1ca8ab1f3726221c4 (335482 characters). Selective inspection of new functions: stature tiers/unlocks, doctrines, persistent manager pool, council, promises, deepWeekly and migration. Adopted lessons: growth should unlock alternatives rather than only stats; staff should outlive appointments; keep new systems inside existing interface. Our release implements local partnerships, context-ranked staff plans and a limited persistent manager pool, not Claude's full stature/CEO, doctrine, promise or council systems. Deferred those for separate design/testing; no automatic merge. Next review should compare against this reference head.

## 2026-11-29 — Claude academy/organisation reference
Head 48b2e7ab40d9334335cec50bea8a83ccfc83f186; blob 94defc7a6725d5eb4149388f0248c90a2ff13cc2 (392642 characters). Inspected vAcademy, vGrowth, vStaff, vClub, officeDeep. Adopted native department entry points, visible leadership and resources, concise summary followed by deeper views, and narrative reports through existing Office. Claude academy still displays all age group tables together; deliberately rejected this pattern for our edition, using one selected team at a time. No automatic merge. Next review should compare against this head.
