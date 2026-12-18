# Original harbor marker — isolated design study

User feedback: harbor should read as a compact port complex, not disconnected houses.
The supplied reference is a visual benchmark for legibility, size and material contrast, not a source of pixels. The original Far Horizons sea concept supplies the white tower, terracotta roof and stone quay.

- Native 16×16 RGBA marker; one RGB555 BG palette, 15 visible entries plus transparent.
- White tower, orange roof, contrasting warehouse, stone quay, blue berth; deliberate 1px outlines, no filtering.
- Only landmark index 5 is replaced. Other landmark cells, the ship and world coordinates are unchanged.
- Lisbon/Gibraltar are compositing proofs, not runtime screenshots.
- Rebuild with `python build.py` next to sprite-refinement and overworld-production.
- Validate with `python ../snes-contract/validator.py manifest.json` using the repository's actual validator location (or point to the validator directly).
- Native validation passed locally. Visual approval is pending; no runtime integration.
