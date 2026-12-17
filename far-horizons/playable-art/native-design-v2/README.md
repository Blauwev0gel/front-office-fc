# Native design round 02 — individual sprite studies

Status: unapproved art proof; no game code changed.

The supplied benchmark screenshot is studied only for general 16-bit art principles: small high-contrast silhouettes, clustered surface patterns, short palettes, a narrow coast edge and an overhead view displaying façades. No pixels, sprite silhouettes, layouts or game assets are extracted from the benchmark. The four new designs are intentionally distinct: asymmetric broadleaf pair, mossy rock crag, teal-roofed customs tower with red warehouse, teal-pennant caravel.

- [Studies](studies.png): individual 16×16 sprites with 6× nearest-neighbor enlargement.
- [Coast composition](coast-6x.png): original illustrative coastline, not an actual geographic map or game screenshot.
- [Atlas](atlas.png): 64×16 transparent PNG, four 16×16 cells.
- [Metadata](atlas.json): cell coordinates and opaque color counts (8–12); not yet a hardware-constrained SNES palette bank.
- [Source](design.py): deterministic pixel drawing and texture construction; no rescaled illustrations.
- land.png and sea.png: 32×32 opaque sample textures.

Open [preview.html](preview.html) for enlarged previews. These are static prototypes, not yet eight-way ship movement, town interiors, character sprites, coast autotiles, geographically accurate proof, or a production atlas. The proof still requires artistic review before any gameplay integration. Native design round 01 was rejected.
