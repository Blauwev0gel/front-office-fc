# Asset manifest

Run `python validator.py manifest.json` (Pillow). Manifest paths are relative to the manifest. The validator is a gate for new candidates, never a visual approval.

- viewport [256,224], hardware_tile [8,8], metatile [16,16].
- banks: BG, OBJ and BG3 objects keyed by bank IDs "0".."7". BG/OBJ bank arrays: 16 entries, BG3: 4 entries. Entry zero null; subsequent entries are [R5,G5,B5] values 0–31 or null (unused). BG3 shares the first 32 CGRAM indices of BG; conflicting explicit assignments fail. Actual art palette zero must be transparent. 
- assets: list of objects with name, file, layer (BG1/BG2/BG3/OBJ), bank, kind (tile, metatile, character, ship, portrait, ui-tile), rect [x,y,w,h] (8px aligned); anchor [x,y] within OBJ frame. A metatile or portrait with different bank IDs in constituent hardware tiles must be declared as constituent 8x8 tiles; separate composition metadata describes that assembly. 
- proof: world and town, paths to native 256x224 opaque PNGs. 
- ui: glyph [8,8], margin 8, padding 8, line_height 16, nine_slice [8,8], dialogue [8,152,240,64], portrait [8,136,64,80], header [8,8,240,24], ledger_panels list of 2–3 safe 8-pixel aligned rectangles including header. Example original ledger panel geometry [8,8,240,24], [8,40,136,176], [152,40,96,176].

Scope: basic structural/pixel validator; it does not yet verify every tile in composed proof against a complete tilemap, actual BG3 priority or 9-slice artwork, CGRAM runtime updates, text overflow, every animation or collision. These require actual renderer tests and visual review.
