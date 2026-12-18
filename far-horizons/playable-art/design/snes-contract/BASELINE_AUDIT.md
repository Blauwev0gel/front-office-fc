# Baseline audit

Measured existing local copies previously rendered for Far Horizons. Distinct RGBA values, not per-tile color counts; out-of-RGB555 counts include nonbinary opacity. This is not a fresh runtime test.

| existing artifact | dimensions | unique RGBA | visible values outside required RGB555/binary alpha |
|---|---|---:|---:|
| quality-sync/water-new.png | 32×32 | 929 | 929 |
| quality-sync/ship-art.png | 176×48 | 2379 | 2378 |
| nautical character atlas | 192×96 | 55 | 0 |
| quality-sync/Lisbon-live.png | 256×224 | 2202 | 2198 |
| quality-sync/town-live.png | 256×224 | 10805 | 10746 |
| rejected round 03 A-world.png | 256×224 | 35 | 0 |
| rejected round 03 A-town.png | 256×224 | 25 | 0 |

Current character atlas frame size is 16×24 (previously chosen), not the user-specified 16×16; it is not to be blindly cropped. Round 03 fails artistic review despite technically RGB555-native frames; it also lacks complete shared bank assignment, full metatile/OBJ provenance and parchment UI. No prior candidate is approved or promoted. Validator fixtures are synthetic and non-art, all five checks passed. No game code or assets were altered by this contract update.
