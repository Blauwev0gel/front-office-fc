# Primary source register — Far Horizons

**Required reading before gameplay changes.** User supplied `UWNH_manual (1).pdf` on 2026-12-18 (US Eastern). Original: Koei, Uncharted Waters: New Horizons, English SNES manual. 34 PDF sheets, printed book pages in two-page scans, cover and warranty. SHA-256: `e966023d66f3ad4a57538304d6558a8a99d5271df56bc897c221bbc1782005dc`; 11,325,453 bytes. The user retains the actual uploaded scan in their ChatGPT Library. Public reference already registered by the project: https://www.videogamemanual.com/snes/New%20Horizons%20%28USA%29.pdf . The copyrighted scan itself is not republished in this public repository; no artwork or verbatim manual content is embedded. Verify the checksum against the supplied scan, not a different digitization.

## Reading and coverage
Reviewed all 34 scanned sheets via page extraction/OCR and cross-checked the existing complete [research index](MANUAL_RESEARCH_INDEX.md), [systems spec](GAMEPLAY_SYSTEMS_SPEC.md), and [integration roadmap](GAMEPLAY_INTEGRATION_ROADMAP.md). OCR is imperfect on captions and ornamental backgrounds. Use the original scan when checking ambiguous numbers. Page references here identify the **PDF sheet**, not printed page.

| PDF sheets | Design evidence (paraphrase) | Far Horizons work |
|---|---|---|
| 2–6 | Campaign objectives, identity, controls, save/load | Original captain/campaign; save exists, multiple careers pending |
| 7–11 | World clock, national relations, officer and crew roles, skills, earnings/fame, ship stats | G1 shared clock, hull, crew, stores, load effects; officer careers and diplomacy pending |
| 12–15 | Fleet, officer and cargo administration, assignment, rations, discoveries, chart | G1 status/chart/journal; G2 dated commercial knowledge; multi-ship/crew duties pending |
| 16–17 | Port economy, market pricing, harbor loading and taxes | G1 supply UI with shared capacity; G2 market scarcity, spread, stock and tax |
| 18–20 | Social information, hiring, guild deadline/fame, port intelligence, shipbuilding | G2 trade leads and timed commissioned cargo; broader people and job types pending |
| 21–24 | Ship maintenance and configuration, equipment, banking, lodge, cartography, collectors, national patronage | G1 repairs and survey charter; G2 expedition ledger; G3–G5 finance, fleet, progression pending |
| 25–27 | Wind/current, stores, auto sailing, shore replenishment/repair, exploration, village encounters | G1 nautical simulation, knowledge and shore actions; village encounters pending |
| 28–31 | Tactical fleet encounter, positioning, orders, damage, ammunition, withdrawal, duels | Future original tactical systems; not implemented |
| 32–34 | Career-specific advancement, preparation, expanding trade reach and survival | Validate repeatable voyages with costs and earned progress, not a feature checklist |

## Implementation mandate
Treat manual as a design reference for constraints and relationships, not an asset source or a blueprint to duplicate its exact content. Each change must link its source evidence, explain the original Far Horizons design decision, test a playable scenario from start to consequence, preserve prior working systems and report what remains. For G2 the minimum loop is information -> preparation -> finite market transaction -> physical passage -> delivery/sale -> ledger and reinvestment. The player must not know unvisited markets by magic. Keep one game clock, shared hold, local knowledge and existing art. No separate demo; integrate into the latest playable branch. Numerical tuning is original unless explicitly called out.
