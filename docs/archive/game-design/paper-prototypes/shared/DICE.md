# Pre-rolled dice — seed 1996

**Facilitator material.** Every random outcome in all three prototypes is read from these tables, never rolled live. The same tables are used for every trajectory, so two presidents who make different decisions face the same luck and the difference between their clubs comes from their decisions.

Generated with Python `random.Random(1996)` (match and world streams) and `random.Random(1997)` (other league results). The rules were not tuned to this sequence after it was generated; where a rule was written after the sequence existed, that is noted in [CORE_RULES.md](CORE_RULES.md) §12.

If the group wants a second, independent world, replace this file with another seed and keep the first one for comparisons. Never re-roll a single result.

## 1. Match stream

One row per fixture. A fixture's row is used whoever plays and whatever the president did.

| Fixture | N (Northport 2d6) | O (opponent 2d6) | S1–S4 (scorer per Northport goal) | I1 / I2 / I3 (injury check / line / length) | Imp1–Imp3 (impression noise) |
|---|---|---|---|---|---|
| F1 | 5+5 | 4+4 | 5 6 3 2 | 1 / 6 / 3 | 6 3 4 |
| F2 | 6+1 | 1+5 | 3 5 1 4 | 3 / 3 / 3 | 5 4 1 |
| F3 | 5+3 | 5+1 | 4 3 2 3 | 3 / 3 / 5 | 5 5 4 |
| F4 | 1+5 | 4+6 | 6 3 2 3 | 4 / 2 / 2 | 6 6 6 |
| F5 | 2+2 | 5+5 | 4 1 3 2 | 2 / 2 / 3 | 6 6 4 |
| R1 | 6+3 | 4+2 | 5 3 1 6 | 2 / 3 / 3 | 4 5 5 |
| R2 | 1+3 | 5+4 | 2 6 4 3 | 4 / 3 / 2 | 6 6 3 |
| R3 | 5+1 | 6+3 | 3 4 6 2 | 2 / 1 / 5 | 4 1 4 |
| R4 | 2+6 | 3+3 | 5 1 1 1 | 2 / 3 / 5 | 5 2 3 |
| R5 | 4+1 | 6+6 | 5 4 4 3 | 4 / 2 / 5 | 3 4 2 |
| R6 | 6+3 | 6+1 | 3 5 2 5 | 1 / 6 / 3 | 5 2 2 |
| R7 | 1+6 | 2+6 | 1 2 2 1 | 3 / 4 / 3 | 1 2 6 |
| R8 | 3+6 | 5+3 | 4 3 3 4 | 3 / 4 / 6 | 3 6 4 |
| R9 | 4+3 | 6+2 | 4 1 3 2 | 2 / 2 / 6 | 6 4 2 |
| R10 | 3+1 | 6+2 | 4 4 3 6 | 1 / 3 / 5 | 5 3 1 |
| R11 | 5+3 | 4+2 | 2 1 2 6 | 5 / 2 / 6 | 4 4 4 |
| R12 | 4+5 | 4+6 | 1 2 2 3 | 1 / 2 / 2 | 2 6 6 |
| R13 | 6+2 | 5+2 | 3 5 5 1 | 4 / 1 / 2 | 4 6 6 |
| R14 | 4+6 | 4+5 | 3 5 6 3 | 5 / 6 / 6 | 3 4 5 |
| R15 | 6+6 | 4+5 | 4 4 1 1 | 1 / 5 / 4 | 2 6 3 |
| R16 | 1+2 | 5+4 | 4 3 6 1 | 2 / 5 / 3 | 2 1 5 |
| R17 | 3+3 | 1+4 | 6 4 6 2 | 5 / 2 / 1 | 2 3 6 |
| R18 | 6+3 | 2+1 | 6 6 1 3 | 2 / 5 / 4 | 1 6 2 |
| R19 | 3+3 | 5+6 | 4 4 2 3 | 3 / 2 / 6 | 4 6 6 |
| R20 | 2+2 | 1+5 | 5 2 5 4 | 6 / 5 / 5 | 1 3 5 |
| R21 | 3+4 | 5+5 | 2 6 6 4 | 4 / 1 / 1 | 1 5 3 |
| R22 | 4+6 | 1+3 | 1 4 1 4 | 6 / 3 / 1 | 6 6 3 |

F1–F5 are the pre-season friendlies (weeks 2–6). R1–R22 are league rounds.

## 2. World stream

Six labelled rolls per week, a–f. Each rule in the rules says which label it reads (for example *W3b*: week 3, roll b). A label is read only when its rule fires; unused labels are simply not used.

| Week | a | b | c | d | e | f |
|---|---|---|---|---|---|---|
| 1 | 5 | 4 | 3 | 3 | 5 | 2 |
| 2 | 3 | 2 | 3 | 2 | 4 | 3 |
| 3 | 2 | 2 | 2 | 1 | 3 | 2 |
| 4 | 5 | 6 | 3 | 4 | 5 | 6 |
| 5 | 2 | 3 | 2 | 4 | 1 | 3 |
| 6 | 6 | 4 | 5 | 6 | 2 | 6 |
| 7 | 1 | 1 | 6 | 2 | 3 | 1 |
| 8 | 4 | 1 | 5 | 3 | 1 | 1 |
| 9 | 4 | 2 | 4 | 2 | 6 | 3 |
| 10 | 3 | 4 | 1 | 1 | 5 | 2 |
| 11 | 4 | 6 | 6 | 1 | 2 | 1 |
| 12 | 1 | 4 | 2 | 5 | 2 | 1 |
| 13 | 6 | 6 | 6 | 3 | 3 | 3 |
| 14 | 2 | 3 | 5 | 1 | 6 | 5 |
| 15 | 5 | 4 | 4 | 5 | 6 | 4 |
| 16 | 2 | 6 | 4 | 5 | 5 | 2 |
| 17 | 1 | 3 | 3 | 2 | 2 | 2 |
| 18 | 2 | 1 | 3 | 1 | 3 | 2 |
| 19 | 1 | 4 | 6 | 5 | 2 | 3 |
| 20 | 1 | 5 | 2 | 2 | 3 | 2 |
| 21 | 1 | 4 | 5 | 2 | 4 | 2 |
| 22 | 3 | 3 | 4 | 5 | 6 | 1 |

Weeks 11–22 are used by block resolution and season-two rules (see CORE_RULES §10).

## 3. Other league results (pre-resolved)

The other ten clubs' matches are resolved in advance from their base strength with the same match rule. They do not change when a club signs a player or a coach during the session; only that club's matches **against Northport** use its adjusted strength. This is a declared simplification (CORE_RULES §12).

| Round | Results |
|---|---|
| R1 | **Northport v Westfield Town**; Dunmere 0–1 Saltmarsh Town; Kelby Athletic 3–1 Ashby Colliery; Granby 3–1 Holmbridge United; Port Ellery 2–2 Carrow Vale; Sefton Bridge 0–2 Riverside |
| R2 | **Saltmarsh Town v Northport**; Kelby Athletic 1–2 Westfield Town; Dunmere 1–3 Holmbridge United; Port Ellery 2–0 Ashby Colliery; Granby 2–2 Riverside; Sefton Bridge 2–1 Carrow Vale |
| R3 | **Northport v Kelby Athletic**; Saltmarsh Town 0–3 Holmbridge United; Port Ellery 0–3 Westfield Town; Dunmere 3–2 Riverside; Sefton Bridge 0–0 Ashby Colliery; Granby 1–0 Carrow Vale |
| R4 | **Holmbridge United v Northport**; Port Ellery 1–2 Kelby Athletic; Saltmarsh Town 3–2 Riverside; Sefton Bridge 0–1 Westfield Town; Dunmere 0–2 Carrow Vale; Granby 2–1 Ashby Colliery |
| R5 | **Northport v Port Ellery**; Holmbridge United 2–1 Riverside; Sefton Bridge 1–1 Kelby Athletic; Saltmarsh Town 4–0 Carrow Vale; Granby 0–4 Westfield Town; Dunmere 0–1 Ashby Colliery |
| R6 | **Riverside v Northport**; Sefton Bridge 2–3 Port Ellery; Holmbridge United 2–3 Carrow Vale; Granby 0–1 Kelby Athletic; Saltmarsh Town 4–0 Ashby Colliery; Dunmere 2–3 Westfield Town |
| R7 | **Northport v Sefton Bridge**; Riverside 2–0 Carrow Vale; Granby 2–0 Port Ellery; Holmbridge United 4–0 Ashby Colliery; Dunmere 0–4 Kelby Athletic; Saltmarsh Town 1–3 Westfield Town |
| R8 | **Carrow Vale v Northport**; Granby 0–0 Sefton Bridge; Riverside 2–1 Ashby Colliery; Dunmere 1–1 Port Ellery; Holmbridge United 2–0 Westfield Town; Saltmarsh Town 2–2 Kelby Athletic |
| R9 | **Northport v Granby**; Carrow Vale 1–0 Ashby Colliery; Dunmere 0–2 Sefton Bridge; Riverside 1–3 Westfield Town; Saltmarsh Town 2–2 Port Ellery; Holmbridge United 4–1 Kelby Athletic |
| R10 | **Ashby Colliery v Northport**; Dunmere 3–3 Granby; Carrow Vale 1–3 Westfield Town; Saltmarsh Town 1–0 Sefton Bridge; Riverside 3–1 Kelby Athletic; Holmbridge United 0–1 Port Ellery |
| R11 | **Northport v Dunmere**; Ashby Colliery 2–2 Westfield Town; Saltmarsh Town 2–0 Granby; Carrow Vale 3–3 Kelby Athletic; Holmbridge United 1–0 Sefton Bridge; Riverside 2–1 Port Ellery |
| R12 | **Westfield Town v Northport**; Saltmarsh Town 3–0 Dunmere; Ashby Colliery 3–3 Kelby Athletic; Holmbridge United 3–0 Granby; Carrow Vale 0–3 Port Ellery; Riverside 0–4 Sefton Bridge |
| R13 | **Northport v Saltmarsh Town**; Westfield Town 2–0 Kelby Athletic; Holmbridge United 2–0 Dunmere; Ashby Colliery 3–4 Port Ellery; Riverside 1–1 Granby; Carrow Vale 1–0 Sefton Bridge |
| R14 | **Kelby Athletic v Northport**; Holmbridge United 4–2 Saltmarsh Town; Westfield Town 1–0 Port Ellery; Riverside 2–3 Dunmere; Ashby Colliery 1–0 Sefton Bridge; Carrow Vale 2–2 Granby |
| R15 | **Northport v Holmbridge United**; Kelby Athletic 1–1 Port Ellery; Riverside 1–0 Saltmarsh Town; Westfield Town 2–2 Sefton Bridge; Carrow Vale 3–0 Dunmere; Ashby Colliery 0–2 Granby |
| R16 | **Port Ellery v Northport**; Riverside 0–1 Holmbridge United; Kelby Athletic 0–0 Sefton Bridge; Carrow Vale 0–0 Saltmarsh Town; Westfield Town 1–0 Granby; Ashby Colliery 3–2 Dunmere |
| R17 | **Northport v Riverside**; Port Ellery 3–3 Sefton Bridge; Carrow Vale 1–3 Holmbridge United; Kelby Athletic 4–1 Granby; Ashby Colliery 1–3 Saltmarsh Town; Westfield Town 3–1 Dunmere |
| R18 | **Sefton Bridge v Northport**; Carrow Vale 1–0 Riverside; Port Ellery 0–2 Granby; Ashby Colliery 0–3 Holmbridge United; Kelby Athletic 3–2 Dunmere; Westfield Town 0–1 Saltmarsh Town |
| R19 | **Northport v Carrow Vale**; Sefton Bridge 2–1 Granby; Ashby Colliery 1–1 Riverside; Port Ellery 3–0 Dunmere; Westfield Town 1–0 Holmbridge United; Kelby Athletic 2–2 Saltmarsh Town |
| R20 | **Granby v Northport**; Ashby Colliery 3–0 Carrow Vale; Sefton Bridge 1–1 Dunmere; Westfield Town 2–0 Riverside; Port Ellery 2–3 Saltmarsh Town; Kelby Athletic 1–3 Holmbridge United |
| R21 | **Northport v Ashby Colliery**; Granby 3–0 Dunmere; Westfield Town 4–0 Carrow Vale; Sefton Bridge 1–0 Saltmarsh Town; Kelby Athletic 3–3 Riverside; Port Ellery 2–3 Holmbridge United |
| R22 | **Dunmere v Northport**; Westfield Town 3–2 Ashby Colliery; Granby 2–1 Saltmarsh Town; Kelby Athletic 2–1 Carrow Vale; Sefton Bridge 1–3 Holmbridge United; Port Ellery 2–1 Riverside |

### Points of the other clubs after each round (Northport excluded)

| Round | Westfield | Saltmarsh | Kelby | Holmbridge | Port | Riverside | Sefton | Carrow | Granby | Ashby | Dunmere |
|---|---|---|---|---|---|---|---|---|---|---|---|
| R1 | 0 | 3 | 3 | 0 | 1 | 3 | 0 | 1 | 3 | 0 | 0 |
| R2 | 3 | 3 | 3 | 3 | 4 | 4 | 3 | 1 | 4 | 0 | 0 |
| R3 | 6 | 3 | 3 | 6 | 4 | 4 | 4 | 1 | 7 | 1 | 3 |
| R4 | 9 | 6 | 6 | 6 | 4 | 4 | 4 | 4 | 10 | 1 | 3 |
| R5 | 12 | 9 | 7 | 9 | 4 | 4 | 5 | 4 | 10 | 4 | 3 |
| R6 | 15 | 12 | 10 | 9 | 7 | 4 | 5 | 7 | 10 | 4 | 3 |
| R7 | 18 | 12 | 13 | 12 | 7 | 7 | 5 | 7 | 13 | 4 | 3 |
| R8 | 18 | 13 | 14 | 15 | 8 | 10 | 6 | 7 | 14 | 4 | 4 |
| R9 | 21 | 14 | 14 | 18 | 9 | 10 | 9 | 10 | 14 | 4 | 4 |
| R10 | 24 | 17 | 14 | 18 | 12 | 13 | 9 | 10 | 15 | 4 | 5 |
| R11 | 25 | 20 | 15 | 21 | 12 | 16 | 9 | 11 | 15 | 5 | 5 |
| R12 | 25 | 23 | 16 | 24 | 15 | 16 | 12 | 11 | 15 | 6 | 5 |
| R13 | 28 | 23 | 16 | 27 | 18 | 17 | 12 | 14 | 16 | 6 | 5 |
| R14 | 31 | 23 | 16 | 30 | 18 | 17 | 12 | 15 | 17 | 9 | 8 |
| R15 | 32 | 23 | 17 | 30 | 19 | 20 | 13 | 18 | 20 | 9 | 8 |
| R16 | 35 | 24 | 18 | 33 | 19 | 20 | 14 | 19 | 20 | 12 | 8 |
| R17 | 38 | 27 | 21 | 36 | 20 | 20 | 15 | 19 | 20 | 12 | 8 |
| R18 | 38 | 30 | 24 | 39 | 20 | 20 | 15 | 22 | 23 | 12 | 8 |
| R19 | 41 | 31 | 25 | 39 | 23 | 21 | 18 | 22 | 23 | 13 | 8 |
| R20 | 44 | 34 | 25 | 42 | 23 | 21 | 19 | 22 | 23 | 16 | 9 |
| R21 | 47 | 34 | 26 | 45 | 23 | 22 | 22 | 22 | 26 | 16 | 9 |
| R22 | 50 | 34 | 29 | 48 | 26 | 22 | 22 | 22 | 29 | 16 | 9 |
