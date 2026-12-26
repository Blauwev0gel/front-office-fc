# Binding and the match week

Proposal, 20 Dec 2026, for the owner's approval. Nothing here is built.

The owner: "Now we have to make the UI more compact, add more visuals and game elements, and a match cycle. No stories unfold around the club and its players; it is about identity. We must feel a BOND, it must feel real. Right now I do not even know what anyone is called. This must be 20 times better."

## 1. Diagnosis

- **People are text.** Players, staff and members are names in lists. There are no faces, no shirt numbers and no history you remember. You cannot bond with a row in a table.
- **The week has no shape.** Matches are one line among reports. There is no build-up, no matchday and no aftermath. Football is the heartbeat, and we do not feel it beat.
- **Events do not become stories.** The engine knows goals, debuts, injuries, droughts, runs, records and transfers. We show each one once, as a log line, and forget it.
- **Too much screen.** Twelve department tiles, long feeds and long rooms: the club is a dashboard again (the pattern in [3_WHAT_WE_LEARNED_ABOUT_PLAY.md](../3_WHAT_WE_LEARNED_ABOUT_PLAY.md), "good cores get buried").

## 2. What changes

### 2.1 Faces and names (who is who)
- **Every person gets a face.** Players, heads of department, board members and fan figures get a drawn portrait, generated from their id. The same person always looks the same: skin, hair, beard, age lines, in club kit for players and a jacket for staff.
- **Players get shirt numbers and a short role line.** The line comes from their state, for example "Top scorer · 7 goals", "Back from injury", "Academy, 18", "Out of contract in May". The role line is the player's hook.
- **The squad wall replaces the squad table.** It is a grid of faces with numbers and form arrows. Tap a face to open the player page: portrait, his season in numbers, his curve, his story so far, and his bond with you.
- **People in dossiers and the meeting appear as faces.** You learn names because you see the same faces every week.

### 2.2 The match week (the cycle)
Every week has the same rhythm. You can skip it at speed, and it is always there.

| Day | What you see |
|---|---|
| Monday | **The aftermath.** The last result as a front page, player ratings, man of the match, the table moving, what the crowd and the bar brought in |
| Midweek | **Build-up.** Squad news (injuries, who is in form), the opponent (position, form, their danger man), ticket sales filling up |
| Matchday | **The match.** Pre-match lineup as faces on a pitch, then the live match: minute ticker, goals with the scorer's face, crowd noise, your heads' reactions, half-time takings at the bar. Then the final whistle. |

Everything comes from the engine: fixtures, lineups, ratings, goals, attendance, takings. The existing replay becomes the core of matchday instead of a pop-up.

### 2.3 Stories (threads that continue)
- **A story is a thread the club layer opens when the engine's state crosses a line.** It keeps running for weeks and closes when the state resolves. Nothing is invented: every chapter points to a match, a number or a decision.
- First set of threads:

| Thread | Opens when | Closes when |
|---|---|---|
| The drought | A striker goes 4+ matches without a goal | He scores |
| The kid | An academy player debuts | Milestones: first start, first goal, first contract |
| The run | 3+ wins or 3+ defeats in a row | The run ends |
| The race | Top scorer in the league; a promotion or play-off race in the last ten rounds | The season ends |
| Coming back | A long injury | The player returns and plays |
| Club servant | 50, 100 or 150 appearances | The milestone is reached |
| The new man | A signing arrives | His first goal or start, or he flops |
| The record | Record crowd, record takings, biggest win | The record is set |
| Your decisions | Bar built, girls' team added, coach backed in a storm | The payoff, told in the story |

- **The Northwich Guardian.** A weekly front page carries the leading story, with a headline, a photo-style portrait and the thread so far. It is the first thing you see after a matchday.

### 2.4 Identity
- **The club's identity is drawn as a crest card that evolves.** It is built from the identity tags the club layer already keeps (football, community, commercial, prudence) and the season's stories.
  - Examples of the club's character: "A town club that plays its kids"; "Ambitious and in a hurry".
  - Fan banners and chants in the match screen follow from it.
- **Club records and an honours board** collect what happened: record crowd, top scorers, promotions, first girls' team.

### 2.5 Compact UI
Three tabs stay: **Club**, **Match**, **League**.
- **Club (home).**
  - Top: the next match card (opponent face and crest, countdown, tickets sold).
  - Then the front page story.
  - Then a row of decision chips: tap one to open its dossier.
  - Then the twelve departments as a compact icon grid with status dots. Tap one to open the room.
  - The long reports feed moves into one "this week" digest.
- **Match.** The match week: aftermath, build-up and matchday.
- **League.** The ladder, the table, top scorers.

## 3. Build order (each step playable)
1. **Faces and the squad wall.** Portraits, numbers, role lines, player pages; faces in dossiers and meetings.
2. **The match week.** Aftermath, build-up, live matchday built on the existing replay.
3. **Stories and the Guardian.** The threads above, a weekly front page, the honours board.
4. **The compact home.** Three tabs, icon grid, decision chips, weekly digest; the identity crest.

Each step: `node --check`, one browser run at 390 px, screenshots to the owner. The bot test as agreed in MAKING_IT_A_GAME.md when the owner asks for it.

## 4. Question for the owner
Agree with the order, or start with the match week (step 2) because it is the heartbeat?
