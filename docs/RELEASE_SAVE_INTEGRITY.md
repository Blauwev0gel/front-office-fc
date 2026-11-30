# Save integrity validation

Transactional load and deferred autosave implemented in src/29_save_integrity.js. Current save, malformed structure rejection and injected weeklyFinance failure rollback passed. Five-season current-build tests:
```json
[
  {
    "seed": 12345,
    "years": 5,
    "errors": [],
    "loadError": null,
    "ms": 6880,
    "bytes": 2014484
  },
  {
    "seed": 67890,
    "years": 5,
    "errors": [],
    "loadError": null,
    "ms": 6407,
    "bytes": 2018169
  },
  {
    "seed": 42,
    "years": 5,
    "errors": [],
    "loadError": null,
    "ms": 5871,
    "bytes": 2011054
  }
]
```
Historical migrations, browser tests and full source parity not yet verified. No publication.