# AI investment policy smoke test

Five seasons with real AGM budget decisions. Strategy-specific capital allocation and youth recruitment preferences. Results:
```json
{
  "seed": 12345,
  "policy": "passive",
  "rows": [
    {
      "year": 1992,
      "div": 6,
      "cash": -62247,
      "players": 3137,
      "bytes": 1798098,
      "wealth": 1037984,
      "europe": 0
    },
    {
      "year": 1993,
      "div": 5,
      "cash": -157429,
      "players": 3152,
      "bytes": 1887935,
      "wealth": 978207,
      "europe": 3
    },
    {
      "year": 1994,
      "div": 4,
      "cash": -78481,
      "players": 3124,
      "bytes": 1926913,
      "wealth": 899143,
      "europe": 6
    },
    {
      "year": 1995,
      "div": 3,
      "cash": -21806,
      "players": 3098,
      "bytes": 1965425,
      "wealth": 815235,
      "europe": 9
    },
    {
      "year": 1996,
      "div": 2,
      "cash": -5534,
      "players": 3111,
      "bytes": 2009494,
      "wealth": 732429,
      "europe": 12
    }
  ],
  "errors": [],
  "ms": 5627,
  "groups": [
    {
      "strategy": "academy",
      "n": 41,
      "invested": 576585,
      "academy": 3.4390243902439024,
      "training": 1.5853658536585367,
      "shop": 0
    },
    {
      "strategy": "prudent",
      "n": 48,
      "invested": 246667,
      "academy": 1.4375,
      "training": 1.4375,
      "shop": 1.7708333333333333
    },
    {
      "strategy": "ambitious",
      "n": 38,
      "invested": 620000,
      "academy": 1.8157894736842106,
      "training": 3.236842105263158,
      "shop": 0
    }
  ]
}
```
Not a full balance or source-build parity test.