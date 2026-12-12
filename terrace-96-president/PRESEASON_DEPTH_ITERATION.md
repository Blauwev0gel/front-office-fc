# Pre-season depth iteration — 12 December 2026

Based on the gameplay audit of 9721d53. This changes only the Terrace '96 pre-season implementation on the work branch. No new dossier families.

## Changes
- Coaching applicants now propose a squad-specific football plan, references take a week, terms can be countered, and the appointment can trigger a real scouting task. Reference narratives are generated from fictional coach profiles, not independently simulated historical matches.
- Transfer interest starts a scout search before the decision. The scout observes named real engine players and narrows estimates. The president can set a spending ceiling or condition the sale on a replacement. Negotiations advance with time and revalidate price, availability, selling-club depth, wages, reserve and deadline. Both transfers execute only when terms are feasible; otherwise the original player remains. Searches can carry into the initial league window. Signed players enter the normal squad and have debut follow-up.
- Friendly evidence accumulates by coach, senior opposition and individual performances; repeated weakness changes tactics and can open a search. Playing-time promises affect selection and get an in-season review. Staff memories store appointments and transfers.
- Season-ticket sales respond to price and form. Forecasts compare total income and capacity against normal and derby demand; sponsor alternatives show a break-even threshold. A safe capacity restriction may rationally be preferable where demand is low. Reopening the closed terrace later still needs a dedicated implementation.
- Inbox lists matters rather than displaying every action; detail pages for candidates, decisions, messages and individual friendlies. Existing save state is retained.

## Evidence
Both existing regression suite and new depth suite executed against the actual scripts with mock DOM. Ten passive seeds, active paths and save resume pass. Seed 88 price variants: £11 = 338 holders / £26k; £12 = 274 / £23k; £13 = 227 / £20.7k. Sixteen eligible conditional-transfer scenarios examined until two successes and at least two lapses: 2 completed, 14 lapsed; not a population rate. Seed 11 A. Mills sold for £94k, G. Sutton signed for £59k; seed 18 T. Reid sold for £77k, B. Mills signed for £50k. In seed 88, scout produced three keeper observations; conditional spending ceiling can be too low for a credible replacement. This is a balance issue to review, not a reason to force deals.

Four same-seed strategy runs using rendered controls plus four league rounds each:

```json
[
  {
    "mode": "passive",
    "taps": 12,
    "maxInboxControls": 12,
    "cash": 141.9,
    "squad": 18,
    "coach": "George Clarke",
    "capacity": 3200,
    "tickets": 274,
    "searches": [
      [
        "GK",
        "ready"
      ],
      [
        "FWD",
        "ready"
      ],
      [
        "DEF",
        "observing"
      ]
    ],
    "changes": 2,
    "phase": "week",
    "errors": [],
    "leagueRank": 4,
    "leagueCash": 142.5
  },
  {
    "mode": "continuity",
    "taps": 58,
    "maxInboxControls": 10,
    "cash": 105.7,
    "squad": 18,
    "coach": "George Clarke",
    "capacity": 3500,
    "tickets": 338,
    "searches": [
      [
        "GK",
        "ready"
      ],
      [
        "FWD",
        "ready"
      ],
      [
        "MID",
        "ready"
      ],
      [
        "DEF",
        "observing"
      ]
    ],
    "changes": 2,
    "phase": "week",
    "errors": [
      "ps-bid: His agent will not accept a new deal while a higher-division offer is open.",
      "ps-bid: His agent will not accept a new deal while a higher-division offer is open."
    ],
    "leagueRank": 6,
    "leagueCash": 97.6
  },
  {
    "mode": "ambition",
    "taps": 54,
    "maxInboxControls": 8,
    "cash": 68.7,
    "squad": 20,
    "coach": "Will Walsh",
    "capacity": 3200,
    "tickets": 300,
    "searches": [
      [
        "FWD",
        "signed"
      ],
      [
        "DEF",
        "observing"
      ]
    ],
    "changes": 2,
    "phase": "week",
    "errors": [],
    "leagueRank": 6,
    "leagueCash": 35.2
  },
  {
    "mode": "finance",
    "taps": 39,
    "maxInboxControls": 10,
    "cash": 295.2,
    "squad": 16,
    "coach": "George Clarke",
    "capacity": 3200,
    "tickets": 238,
    "searches": [
      [
        "GK",
        "ready"
      ],
      [
        "DEF",
        "ready"
      ],
      [
        "FWD",
        "ready"
      ]
    ],
    "changes": 2,
    "phase": "week",
    "errors": [],
    "leagueRank": 8,
    "leagueCash": 303.9
  }
]
```

Remaining: generated biographies and political dialogue still shallow; no fully autonomous world transfer economy; no mobile browser or human game-feel verification. The new nested detail screens reduce density but cost more taps. Shared recruitment budget reservations are checked on settlement rather than fully earmarked across all workstreams; season-ticket elasticity is a model assumption, not historical calibration. This is a tested depth increment, not a claim that gameplay has passed acceptance.
