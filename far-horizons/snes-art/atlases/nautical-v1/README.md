# Far Horizons — Nautical character atlas v1

Standalone, original character graphics for the Far Horizons game. This atlas is
derived from the newly created "16-Bit Nautical Character Sprite Atlas.png"
(Library file libfile_bda56b848af8819189c34cb91076163c), not from existing
commercial game sprites. The older Far Horizons canonical reference poster
and archived V3 town and hero/NPC atlases were opened for scale comparison.

## Runtime format

- PNG: 192 × 96 pixels, unpremultiplied RGBA, binary alpha (0 or 255).
- 48 frames: 4 characters × 4 directions × 3 distinct poses.
- Fixed frame: 16 × 24 px; foot anchor at (8, 22) in frame-local coordinates.
- Four directions (top to bottom): south, west, east, north.
- Character blocks (left to right): captain, dockworker, merchant, navigator.
- Within a block: step A, idle, step B (three columns).
- Walk sequence: step A → idle → step B → idle, 120 ms per step.
- Per-character palette: at most 15 opaque RGB555-derived colors + transparency.
- Render with nearest-neighbor integer scaling, no texture smoothing.
- At rest, display idle for the last direction. The animation clock advances only
  when moving. Set world position to foot anchor, not the frame's top-left corner.
- Frame metadata includes opaque bounding box in [left, top, exclusive-right,
  exclusive-bottom] order; source rectangles are [x, y, width, height].
- The alpha mask is a visual silhouette, not a collision mask. Keep the game's
  existing collision and interaction geometry.

## Canvas 2D example

```js
const { frame, anchor } = metadata.frames[frameKey];
context.imageSmoothingEnabled = false;
context.drawImage(atlasImage,
  frame.x, frame.y, frame.w, frame.h,
  Math.round(worldX) - anchor.x, Math.round(worldY) - anchor.y,
  frame.w, frame.h);
```

```js
const actor = metadata.characters.captain;
const clip = actor.walk.south;
const frameKey = moving
  ? clip[Math.floor(elapsedMs / 120) % clip.length]
  : actor.idle.south;
```

## Source and validation

The sheet's 48 isolated alpha components measure approximately 82–110 source
pixels wide and 127–142 high. A single 7:1 isotropic nearest-neighbor sampling
factor was used throughout, preserving natural relative proportions instead of
stretching each pose. A stable bottom anchor, a clean binary alpha mask and
source-derived 15-color RGB555 palettes were then applied. Source file digest
and individual crop rectangles are in the JSON manifest.

Checked: every frame fits its assigned 16×24 cell; all 48 have non-empty
silhouettes and distinct direction-specific poses; all have exclusive bottom
bound 22; all alpha is binary; palettes stay within the stated limit. The
contact sheet was reviewed at 6× nearest-neighbor and the atlas was placed on
the archived V3 town art at native scale and 3× enlargement. The GIF uses actual
atlas crops and the stated four-frame walk sequence.

The source is a generative design sheet, so some individual pixels (particularly
facial highlights) vary between poses. This atlas meets technical runtime
requirements but has not received final art-direction approval or been
integrated into the live game's controller, collision, or NPC logic. It is a
separate alternative to existing captain revisions; no existing game sprite or
code is replaced. The PNG is a conventional RGBA web-game atlas with a
SNES-style color budget, not a ROM-ready SNES tile binary.
