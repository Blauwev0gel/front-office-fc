# Football week — USM-inspired iteration

## Design
The existing competition, finance, match replay, club builder and board engine remain authoritative. The new Monday Office shows a compact inbox (three items and access to the full inbox), the upcoming opponent, the active ground project or ground entry, the previous Gazette and links to members/accounts. A quiet week requires two actions: Quick result and Next week. The instant path calls the real playWeek once and does not run a replay. The existing highlights path remains optional; both lead to the same full-time screen and edition. Required existing deadlines still gate kickoff.

Full time presents the actual score, supporter change, match net, all four divisional results and eight-club standings. Teletext shows results, table, upcoming fixtures, recent recorded world events and a drill-down into any club's current form, ground and forthcoming fixtures. Navigation: Office / Football / Club / Teletext / History. The football hub retains staff, squad, recruitment and youth screens; the board and finance screens remain reachable.

The Gazette snapshots the completed fixture: scorers, highest-rated starter, xG-based assessment, actual ledger receipts and running costs, league position, rival result and event-specific stories such as academy debuts, construction restrictions and opening day. Player-selectable clippings persist in the existing save and can be revisited via History, with pagination. Up to 42 recent editions retained; selected clippings are independent snapshots. No new competition, synthetic results or rewards.

## Verification
Executed the actual scripts and visible controls in mock DOM. football-week.test.cjs verifies direct result and replay paths; no duplicate edition when replay skipped; actual receipts minus expenses equals match net; all three divisions' results and standings captured; teletext news/table and club drill-down; archived edition and scrapbook save. Existing preseason, delegation and club-builder suites pass unchanged.

Four passive automated careers, 126 competitive weeks total, using actual click handlers (defaulting due decisions via existing deferDecision, no human judgement, no active investments):
- Seed 3: 42 matches; 8th/3rd/6th; season 4 planning reached.
- Seed 88: 28 matches; 8th/8th; lost AGM in season 2.
- Seed 111: 42 matches; 8th/2nd/2nd; season 4 planning reached.
- Seed 424242: 14 matches; 7th; lost AGM in season 1.
No automatic promotion or guarantee of success. These are test paths, not evidence of entertainment, balance or a human playthrough.

Active building path via real visible controls: seed 3, North Stand survey and £78k extension; two construction match editions; opening draw 1–1 vs Mill Rovers, 2,654 / 4,100 attendance, £28.2k walk-up receipts; opening edition saved to scrapbook. This connects proactive investment and actual football outcomes.

## Limitations
Mobile browser rendering and human gameplay not verified. Existing operational recruitment/contract screens and board logic still retain legacy controls; next stage should make the regular-season role boundaries consistent with preseason. Gazette prose is generated from facts using rules, not a narrative intelligence model; club development outside ground still uses older mechanics. Three-season automated paths show bottom-half risk and AGM failure, but cannot establish pacing or balance. No changes to main or other prototypes; no deployment.
