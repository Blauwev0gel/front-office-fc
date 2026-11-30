# AGM policy smoke tests

Uses finishAGM instead of clearing pending. Policies are preliminary budget/objective variants, not full strategic agents. No visual changes. Seed 12345, three seasons each.
```json
[
  {
    "seed": 12345,
    "policy": "passive",
    "rows": [
      {
        "year": 1992,
        "div": 6,
        "cash": -48248,
        "players": 3128,
        "bytes": 1779323,
        "wealth": 1062134,
        "europe": 0
      },
      {
        "year": 1993,
        "div": 5,
        "cash": -104758,
        "players": 3173,
        "bytes": 1856333,
        "wealth": 1010443,
        "europe": 3
      },
      {
        "year": 1994,
        "div": 4,
        "cash": -14773,
        "players": 3170,
        "bytes": 1891804,
        "wealth": 956694,
        "europe": 6
      }
    ],
    "errors": [],
    "ms": 3236
  },
  {
    "seed": 12345,
    "policy": "youth",
    "rows": [
      {
        "year": 1992,
        "div": 6,
        "cash": -48248,
        "players": 3128,
        "bytes": 1779323,
        "wealth": 1062134,
        "europe": 0
      },
      {
        "year": 1993,
        "div": 5,
        "cash": -99611,
        "players": 3157,
        "bytes": 1851710,
        "wealth": 1007245,
        "europe": 3
      },
      {
        "year": 1994,
        "div": 4,
        "cash": -3482,
        "players": 3121,
        "bytes": 1876952,
        "wealth": 957586,
        "europe": 6
      }
    ],
    "errors": [],
    "ms": 3057
  },
  {
    "seed": 12345,
    "policy": "aggressive",
    "rows": [
      {
        "year": 1992,
        "div": 6,
        "cash": -48248,
        "players": 3128,
        "bytes": 1779323,
        "wealth": 1062134,
        "europe": 0
      },
      {
        "year": 1993,
        "div": 5,
        "cash": -104758,
        "players": 3173,
        "bytes": 1856337,
        "wealth": 1010443,
        "europe": 3
      },
      {
        "year": 1994,
        "div": 4,
        "cash": 196940,
        "players": 3160,
        "bytes": 1894424,
        "wealth": 969495,
        "europe": 6
      }
    ],
    "errors": [],
    "ms": 3110
  },
  {
    "seed": 12345,
    "policy": "commercial",
    "rows": [
      {
        "year": 1992,
        "div": 6,
        "cash": -48248,
        "players": 3128,
        "bytes": 1779323,
        "wealth": 1062134,
        "europe": 0
      },
      {
        "year": 1993,
        "div": 5,
        "cash": -104758,
        "players": 3173,
        "bytes": 1856333,
        "wealth": 1010443,
        "europe": 3
      },
      {
        "year": 1994,
        "div": 4,
        "cash": -11784,
        "players": 3153,
        "bytes": 1886524,
        "wealth": 964268,
        "europe": 6
      }
    ],
    "errors": [],
    "ms": 3185
  },
  {
    "seed": 12345,
    "policy": "conservative",
    "rows": [
      {
        "year": 1992,
        "div": 6,
        "cash": -48248,
        "players": 3128,
        "bytes": 1779323,
        "wealth": 1062134,
        "europe": 0
      },
      {
        "year": 1993,
        "div": 5,
        "cash": -104758,
        "players": 3173,
        "bytes": 1856333,
        "wealth": 1010443,
        "europe": 3
      },
      {
        "year": 1994,
        "div": 5,
        "cash": 23445,
        "players": 3159,
        "bytes": 1888745,
        "wealth": 964690,
        "europe": 6
      }
    ],
    "errors": [],
    "ms": 3261
  },
  {
    "seed": 12345,
    "policy": "poor",
    "rows": [
      {
        "year": 1992,
        "div": 6,
        "cash": -48248,
        "players": 3128,
        "bytes": 1779323,
        "wealth": 1062134,
        "europe": 0
      },
      {
        "year": 1993,
        "div": 5,
        "cash": -104758,
        "players": 3173,
        "bytes": 1856337,
        "wealth": 1010443,
        "europe": 3
      },
      {
        "year": 1994,
        "div": 4,
        "cash": 196940,
        "players": 3160,
        "bytes": 1894426,
        "wealth": 969495,
        "europe": 6
      }
    ],
    "errors": [],
    "ms": 3157
  }
]
```
