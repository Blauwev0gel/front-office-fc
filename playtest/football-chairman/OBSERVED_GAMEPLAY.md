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
