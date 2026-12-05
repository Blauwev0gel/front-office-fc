# NORTHMARCH — Creative opportunities (Track B)

Written alongside the V7 *Matchweek* overhaul, December 2026. Nothing in this document is implemented, and none of it may be built without owner approval.

This is not a backlog. It records what I found while rebuilding the presentation: places where the game *wants* to go and cannot, because the mechanic underneath does not exist yet. Each entry says what it is, why it would be fun, how it fits the existing game, what it fixes, and roughly what it costs.

**Legend.** Complexity: S (days), M (one or two PRs), L (a season of work). Impact: how much it changes how the game *feels*, not how much code it adds.

---

## First, three assumptions I would challenge

1. **"The inbox is the heart."** In V7 I kept correspondence central but demoted the list. The heart of a football game is **the next Saturday**. Mail is how people reach you about it. If the owner accepts that, then a week with nothing to read is not a failure. It is a quiet week before a big game, and the Matchweek screen already makes that feel deliberate.
2. **"31 weeks, played one by one."** On a phone, 31 Continue–Matchday–Sunday loops a season is a lot of tapping in weeks where nothing is at stake. Football Chairman Pro gets its pace from weeks that cost a few seconds. Consider letting the player **sim to the next moment that matters**: a decision, a derby, a cup tie, a signing, or the deadline. The calendar would stop when the world wants the chairman.
3. **"Departments are rooms you visit."** In V7 the departments come to *you*, through the club diary and voice cards in their own colours. That works better than nine rooms with four tabs each. The rooms should become reference pages, and the *people* should be the interface.

---

## Essential improvements
These address fundamental weaknesses that presentation alone cannot hide.

### 1. Individual match stories (ratings, substitutions, a man of the match)
- **Concept.** The match engine gives each player a performance from recorded events, makes substitutions, and names a man of the match.
- **Why it's fun.** Today the only individual story a match can tell is "who scored". With ratings and substitutions, the academy kid who came on at 70' and changed the game becomes a story, and so does the senior pro who had a stinker. This is the Sam Price problem from V5.9.1, fixed at the source.
- **Fit.** It feeds the existing dossier, the involvement complaints, the Gazette (a "Player ratings" column) and the AGM top-scorer line.
- **Weakness or opportunity.** It fixes a fundamental weakness: people cannot become memorable if the match never singles them out.
- **Complexity / impact.** M / very high.

### 2. The Promise Ledger (binding public commitments)
- **Concept.** At the AGM, in a crisis or to win a vote, the chairman makes a *public* promise, such as "no ticket rise", "promotion within two years" or "the academy kid starts". The promise is recorded and tracked, and later judged as honoured or broken. The board, the fans and the press remember.
- **Why it's fun.** It gives Suzerain‑style weight to words. Today promises are loose text. A ledger makes leadership risky, and it is the design map's own politics seed.
- **Fit.** It uses the existing commitments, the AGM, board confidence and supporter approval. The Gazette prints "broken promise" headlines.
- **Weakness or opportunity.** It fixes a weakness: politics currently has no teeth.
- **Complexity / impact.** M / high.

### 3. Sim to the next moment
- **Concept.** One button advances the weeks automatically and stops on any decision, derby, cup tie, transfer bid, major news item or the final day. Matches in skipped weeks still run and appear as a single combined paper.
- **Why it's fun.** It respects the player's time. The weeks that remain become the ones worth playing.
- **Fit.** It uses the existing week pipeline, mail and moments. It is a pacing mechanic, not a simulation change.
- **Weakness or opportunity.** It fixes the mobile session length problem.
- **Complexity / impact.** S–M / high.

---

## Exciting opportunities
New experiences built on what Northmarch already does well.

### 4. Deadline day as a live event
- **Concept.** The last day of the window plays out in real time, like the live match. A ticker of rumours and bids runs, rival chairmen call, and the agent's phone rings at 10:58pm. The chairman does what chairmen do: releases money, calls in favours, or refuses to sell. The director of football does the deals.
- **Why it's fun.** It is the most chairman‑ish moment in football and the purest anticipation. It sits in charter §4 already, and nothing in the game delivers it.
- **Fit.** It uses the living‑league chairmen, existing bids and the existing finances and authority rules. It needs no approval cards: the chairman sets the limits beforehand, and the DoF acts live.
- **Weakness or opportunity.** A new opportunity.
- **Complexity / impact.** M–L / very high.

### 5. Naming the ground
- **Concept.** What you build gets a name. The chairman names the new stand (after a benefactor, a legend or themselves) and sells or keeps the naming rights. Names appear in the Mill Lane scene, the programme and the Gazette.
- **Why it's fun.** Attachment comes from naming. "The Ron Bennett Stand" is a memory, while "Main stand extension" is a line item.
- **Fit.** It uses existing facilities, sponsors and supporter approval. The V7 scene already draws what is built.
- **Weakness or opportunity.** It makes visible progression personal.
- **Complexity / impact.** S / medium‑high.

### 6. The sticker album (club history as a collection)
- **Concept.** Every player who appears for the club earns a pixel‑portrait sticker, with seasons, appearances and goals from existing records. Firsts (first academy debut, first promotion, record win) get gold stickers. The album is the club's history book and lives in the Family/legacy tab.
- **Why it's fun.** Collection is a strong long‑term motivator, and it turns years of records into something you leaf through. The pieces already exist in `face()`, `playerHistory` and season history.
- **Fit.** It adds no simulation, only new *meaning* for existing data. It is nearly presentation, but it is a new feature, so it sits here.
- **Weakness or opportunity.** It addresses dynasty and attachment.
- **Complexity / impact.** S–M / high.

### 7. Directors' box diplomacy
- **Concept.** Every match day, someone sits beside you: the rival chairman, an investor, the council leader, a sponsor or your son. The existing half‑time occasion becomes a small, recurring stage for relationships, with memory of past conversations.
- **Why it's fun.** It turns the match into the social heart of the week, which is how chairmen actually do business. This is the No. 10 and Crusader Kings feeling.
- **Fit.** It uses `chooseMatchEvent`, relationships and the living‑league chairmen. It must not become a weekly opinion farm, so the seat goes to whoever the *world* sends.
- **Weakness or opportunity.** It fixes the weakness that people and politics are not memorable.
- **Complexity / impact.** M / high.

### 8. Follow a kid
- **Concept.** Each youth intake has one or two boys with a name, a hometown street and a scout's sentence. Following one puts him on the Matchweek screen ("Tommy Reid, 15, scored twice for the U15s"), and a first‑team debut becomes a full‑screen moment.
- **Why it's fun.** It is charter §1's emotional peak ("a kid from the academy scoring"), made into a long arc you choose to care about.
- **Fit.** It uses existing youth rosters, potential, youth fixtures and first‑team pathways.
- **Weakness or opportunity.** It fixes the weakness that the academy creates no attachment.
- **Complexity / impact.** S–M / high.

---

## Experimental ideas
Risky, strange, possibly wonderful.

### 9. Terrace songs
- **Concept.** Supporters invent chants from real events: a hat‑trick hero, a hated sale, a chairman who built the stand, or one who sold the striker. Songs appear in the live match and the Gazette, and they change with your reputation.
- **Why.** It is the crowd's voice, made literal and funny. It is also feedback on your leadership that you *hear*, not read.
- **Complexity / impact.** S–M (text templates on existing events) / medium, with a high charm ceiling.

### 10. The handover (play the next generation)
- **Concept.** Succession becomes a real transition. Frank (or another heir) takes over with their own temperament. Relationships, debts and promises transfer, and so do grudges.
- **Why.** It is the Crusader Kings promise of the original brief. The club outlives you.
- **Complexity / impact.** L / very high, but only after the dynasty loop exists.

### 11. Radio Northmarch
- **Concept.** An optional audio layer for the live match, using browser speech synthesis to read the commentary feed, with crowd noise that swells with the crowd meter.
- **Why.** Phone in pocket, listening to your club like a 1992 Saturday afternoon on the wireless.
- **Complexity / impact.** S / niche but memorable. Accessibility benefit.

### 12. The chairman's diary
- **Concept.** Once a week, optionally, the player writes one line ("Sacked Joe. Felt sick."). Lines are woven into the season yearbook and the AGM.
- **Why.** Player‑authored memory is the strongest attachment there is.
- **Complexity / impact.** S / unpredictable, possibly high for invested players.

### 13. Weather and the pitch
- **Concept.** The weather appears in the Mill Lane scene and matters for winter fixtures, postponements and pitch wear. It ties the groundsman's work to Saturday.
- **Why.** It makes Grounds & Ops visible on the pitch: the design map's football test.
- **Complexity / impact.** M / medium.

---

## What I would build first, if asked
1. **Individual match stories** (#1), because every other attachment idea depends on players being memorable.
2. **Sim to the next moment** (#3), because it makes a season fit a phone.
3. **Follow a kid** (#8) and **Naming the ground** (#5), which are cheap, emotional, and sit on existing data.
4. **Deadline day** (#4), the set piece the game is missing.
