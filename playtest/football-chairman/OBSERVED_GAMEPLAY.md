# FC Pro 2 — observed gameplay, 8 December 2026
Source: ten screenshots supplied by Philip in chat, AFC Chetwynd, League D2, season 2056/57, January 2057. Supplements FC_PRO_2_REFERENCE.md; direct observation takes precedence over inferred navigation. Original images remain in chat; no extracted artwork copied.

| Capture | Direct observation |
|---|---|
| IMG_8917 | Home: club ribbon, division, season/month; four-column grid: weekend, league, double-width money; squad, manager, training, youth; trophies, achieved, records, history; double-width fans happy (separate manager and chairman approvals), stadium, chairman. Ten form dots. One bottom CTA naming next fixture (Barnet away). This is a dashboard, but a game navigation screen, not an admin workspace. |
| IMG_8918 | Match preview: score 0-0 at zero minutes, possession strip, illustrated manager-selected 3-4-3 with seven substitutes, surnames and positional colors. Kick Off / Skip to end. |
| IMG_8919 | Full-time commentary: 1-1, 37/63% possession, reverse chronological FT, goal, HT, goal, kickoff, fan atmosphere and weather. Player Ratings button. |
| IMG_8920 | Pitch-based player ratings, goals, substitution arrows and faded unused bench. All results button. |
| IMG_8921 | All 11 results of round, own game first and highlighted, winner green, loser red. League Table button. |
| IMG_8922 | Compact league table: #, team, P W D L F A GD PTS; own club gold, promotion/playoff/relegation zones visually distinct. Continue button. |
| IMG_8923 | Illustrated news headline about next home cup tie vs Preston, relative strength, extra time/penalties, recovered player and fan excitement. Continue, no decision. |
| IMG_8924 | Squad: manager's four evaluations Rating/Age/Depth/Style. First team and substitutes, portrait/name, position/rating, form/fitness/happiness modifiers, age/contract expiry, loan marker. Back / Squad Stats / Matches. |
| IMG_8925 | Manager: portrait, age 65, ratings 67/65/66, happiness 86% (distinct from fan approval), personality Determined, formation 3-4-3, Passing, Balanced, £1,400 pw, 12 month rolling contract. Info/Interact/Staff; Back/History. Mean of ratings matches home value 66 but formula and rating definitions unverified. |
| IMG_8926 | Training: illustrated complex, rating 75, -5/-1/+1/+5 controls, upgrade cost, current/new weekly cost £4,242 at unchanged rating, bank £4,145,629, division comparison. Back/Upgrade (disabled when unchanged). |

## Confirmed sequence and implementation implications
HOME -> MATCH_PREVIEW -> MATCH_COMMENTARY -> PLAYER_RATINGS -> ALL_RESULTS -> LEAGUE_TABLE -> NEWS. Return to home is inferred, not captured. Optional club screens separate from this flow. No permanent tab bar visible; consistent screen title and 1–3 contextual bottom buttons. Home is compact and all metrics are navigation targets. No mandatory department dashboard or generic weekly recap.

Implement explicit presentation states and checkpoint saves. Queue all owner fixtures including cup ties; simulation advances once per internal step, never once per presentation screen. Match data must be from engine, including actual lineup and events; do not invent ratings, possession trajectory, injuries or financial impacts. Derive match ratings only from observed performance and disclose method. Preserve actual engine division rules rather than copying reference colors blindly. News is context, not necessarily a choice. Use independently authored illustrations and UI assets. Show current and new recurring costs before investments, with genuine comparison against league peers. Distinguish manager happiness, fan approval of manager and fan approval of chairman. Audit fields not supported by engine instead of inventing numbers.

## Still needed
Onboarding, manager appointment/contract negotiation, Interact/Staff, transfers in/out, renewals, money/budget, stadium, youth intake, chairman, end-of-season, trophy/achievement/history. Actual timing and frequency of events, full-season economic balance and exact three manager skill labels not established. No full gameplay parity claim. No changes to game code or shared engine in this research commit.


## Second direct capture — finances, infrastructure and fixtures
Eight further user screenshots, same career and date. Training, manager, squad and cup news repeat the first capture; four new screen types (youth academy, stadium, finances, fixtures/results). Do not treat duplicates as independent observations.

### IMG_8927 — youth academy
Rating 75, separate from training rating 75. Identical increment controls -5/-1/+1/+5 and staged confirmation. Upgrade cost £0 at unchanged rating, current and new weekly cost £8,821, bank £4,145,629, excellent relative to League D2. Back / Upgrade (disabled at unchanged rating) / Squad. Training at same rating costs £4,242/week (IMG_8926 duplicate). Combined weekly cost £13,063, youth is 2.08x training at this one observation. Cannot infer full cost curves, marginal upgrade price, or whether changes apply instantly. Implement separate operating expense lines and separate quality/development effects; academy squad accessible independently.

### IMG_8930 — stadium
Isometric illustration, club ground name Speelheuvelplein. Individually selectable North Stand (94%, 3,000), East Stand (94%, 3,000), South Stand (94%, 3,500), West Stand (88%, 2,000), Corners (0), Pitch (67/99). Total 11,500. Back / Facilities / Super Stadium. Condition separate from capacity and pitch quality. Actual recent home league crowds approximately 3,280–4,003 in fixtures screenshot: substantial unused capacity; cup vs Derby 5,369. Stadium size must not be automatically optimized for one cup attendance spike. Engine estateSummary/estateQuote/buildEstate/usableCapacity are directly relevant; verify current pitch and corner support, don't invent unsupported actions. Render original dynamic geometry from actual stand state. Individual stand action screen and Super Stadium mechanics not observed.

### IMG_8929 — finances
Bank £4,145,629; overdraft £750,000. Current wages £29,393/week; with 10% win bonus £32,332 (rounded); recommended maximum £10,500. Actual wages 2.799x recommendation. Season operating loss £11,629, investment £0, infrastructure spending £0, transfer profit £93,350, overall profit £81,721 = -11,629 + 93,350. Accountant happy with club's finances despite wage warning/operating loss. Back / Invest / History and investment callout. Important distinction: recommendation clearly not an absolute cap in this save; does not prove every new contract above recommendation is allowed, nor how recommendation is calculated. Separate affordability/credit limit from sustainable spending recommendation. Review engine strategyReserve, strategyWageRoom, affordable, hireCoach, contractQuote, buyPlayer and executeRecruitment checks before changing them. Do not create parallel wallet; preserve actual debits and credits. Show operating result separately from trading, infrastructure and owner contributions (cash movement vs accounting profit distinguished). Need ledger audit for accurate classifications. Overdraft and bonus are observed features, exact terms/calculation beyond displayed example unknown. Accountant verdict must use real financial situation and not simply wage ratio. Do not change engine until design/test plan approved.

### IMG_8928 — fixtures/results
Chronological rows Wk, Opponent (H/A), F, A, Crowd, Pos. Week 0 friendly (Oxford Utd); week 3 league AND cup (Derby, CC1); week 9 league AND cup (Aldershot, LDT1); week 13 league AND cup (Port Vale, LDT2). Cup rows blue, friendly grey, league standard; result tiles W green/D amber/L red. Only home crowd shown; league position captured at time of match, cup code in same column for non-league fixtures. Back / Chart. Confirms calendar week is not fixture count, and multiple separate match presentations per week are required. Persist historical league position at completion, not retroactively substitute current rank. Chart view not captured; proposed rank-over-time chart is inference. Existing engine S.results / cup result stores / S.lastRound need audit for unified fixture ledger; preserve chronological order and all cup/friendly games when available.

### Additional consequences
Club overview remains a navigation hub, not a decision queue. Finances, training, youth, stadium and fixture history are optional visits; the primary progression remains the match/news sequence. Different cost structures, liquidity vs operating performance, real risk-taking and capacity/utilization create the strategic tradeoffs. User has not yet supplied actual manager negotiation, incoming or outgoing transfers, contract renewal, manager Interact/Staff, chairman, youth squad, or season transition. No full-season or cost-curve inference from this single snapshot. This is a research-only update.


## Third direct capture — manager interaction and backroom staff
IMG_8932.png (Staff), IMG_8931.png (Interact), same manager K Harding, age 65, 86% happy.

### Staff
The three colored manager indicators switch from numeric 67/65/66 to M/C/T. The screen explicitly describes the three areas of the manager's job as matches, coaching and transfers. Groups are titled MATCHDAY/TACTICAL STAFF, COACHING STAFF, TRANSFER/SCOUTING STAFF. Each shows six occupied portrait tiles and one gray silhouette (seven visible positions per group, not proof of seven-person hiring cap or that gray tile is available). Instructions: hire by clicking a blank green box; sack by clicking an occupied portrait. No appointment cost, wage, skill, unlock conditions or exact effectiveness formula captured. Manager remains central; supporting staff augment the corresponding job area rather than become independent chairman-facing departments. Infer that weaknesses might be compensated by staff, but exact effect is unverified. Retain distinct manager ability/happiness/fan opinion; do not reuse one score three times. Engine currently exposes coach.quality, staff.assistant/recruitment/medical and more elaborate department leaders; audit actual consumers and create isolated compatible M/C/T model if needed, not superficial labels. No new department dashboard.

### Interact
Seven large buttons in this order:
1. View transfer shortlist
2. Discuss transfer budget
3. Discuss transfer focus
4. Discuss formation and playing style
5. Negotiate contract
6. Look for available managers
7. Sack manager
Persistent manager header, Info / Interact / Staff tabs, Back / History footer. This is optional player-initiated intervention, distinct from automatic proposals during progression. Discuss formation/style is not direct lineup management. No evidence of tactical instructions during a match. Actual subflows, choices, reactions, cost and acceptance mechanics remain unobserved.
Engine mapping hypotheses: shortlist -> recruitmentDesk; budget -> clubBudget/financeForecast plus distinct transfer mandate; focus -> squadNeeds/recruitmentPolicy or isolated position focus; formation/style -> audit fixed FORMATION and tacticalPlan before implementing; contract -> missing manager terms negotiation; available managers -> coachMarket; sack -> isolated valid dismissal/compensation/interim process (hireCoach replacement is not equivalent); history -> staffLog plus career records. Never expose a button unless its action is actually implemented or explicitly unavailable. 
Highest-value next captures: the seven interaction subflows, especially budget, focus and contract; unsolicited purchase/sale/renewal offers, and staff hiring/dismissal detail. No changes to game code in this evidence-only update.
