# Economy calibration

10-season seed 12345: negative domestic AI cash positions 48 before, 8 after. Both completed without thrown errors. Calibration increases division-linked income, prudent reserves and reduces expiring wages for distressed clubs. Cash accumulation remains a concern. 

20-season attempted tests:
```json
[
  {
    "seed": 12345,
    "years": 20,
    "last": {
      "year": 2011,
      "div": 0,
      "cash": 58609792,
      "players": 3219,
      "bytes": 2329647,
      "wealth": 60571,
      "europe": 57
    },
    "errors": [],
    "ms": 19037,
    "negative": 13,
    "unfinished": 3
  },
  {
    "seed": 67890,
    "years": 20,
    "last": {
      "year": 2011,
      "div": 0,
      "cash": 20653303,
      "players": 3242,
      "bytes": 2330847,
      "wealth": 33919,
      "europe": 57
    },
    "errors": [],
    "ms": 18999,
    "negative": 13,
    "unfinished": 3
  },
  {
    "seed": 42,
    "years": 20,
    "last": {
      "year": 2011,
      "div": 0,
      "cash": 33728085,
      "players": 3220,
      "bytes": 2339811,
      "wealth": -24497,
      "europe": 57
    },
    "errors": [],
    "ms": 18398,
    "negative": 18,
    "unfinished": 3
  }
]
```

Harness bypasses AGM, not full interactive validation. No live publication. Results do not establish economic realism.
