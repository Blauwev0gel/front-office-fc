# Initial validation — 2026-12-13

Executed the pinned engine and the exact new test source in a JS sandbox with CommonJS shims, not Node CLI or a browser. Results:

```json
[
  {
    "seed": 17,
    "steps": 49,
    "matches": 6,
    "reports": 68,
    "phase": "complete",
    "ended": false,
    "vote": "backed",
    "rollover": true,
    "cash": 4426,
    "alternativePolicy": "youth"
  },
  {
    "seed": 111,
    "steps": 49,
    "matches": 6,
    "reports": 85,
    "phase": "complete",
    "ended": false,
    "vote": "backed",
    "rollover": true,
    "cash": 5812,
    "alternativePolicy": "youth"
  },
  {
    "seed": 2026,
    "steps": 49,
    "matches": 6,
    "reports": 76,
    "phase": "complete",
    "ended": false,
    "vote": "backed",
    "rollover": true,
    "cash": 4493,
    "alternativePolicy": "youth"
  }
]
```

Synthetic fixture; deterministic replay including reload, immutable previous save/view, cash delta arithmetic, actual match scores, delegated starting authorities and recruitment direction checked. Cash delta is not a full transaction-ledger reconciliation. No controlled comparison of policy outcomes, full world data, real mobile experience or human fun validated.
