# Native harbor marker — Far Horizons

Original player-supplied customs-house illustration translated manually to a 16×16 transparent sprite. No art sourced from benchmark game. Each character of the rows in build_harbor.py is a deliberate native pixel. 15 visible RGB555 colors plus transparency. Runtime ART.harborMarker is the exact PNG; rendered centered on existing world port anchors at native scale. 109 locations share the marker. Local approach and interactive city art unchanged.

- harbor-marker.png: runtime asset, 16×16
- build_harbor.py: reproducible native sprite and standalone HTML integration
- lisbon.png and lisbon-before.png: actual 256×224 runtime renders at identical position
- docking.png: actual runtime near Lisbon harbor

All three existing regression test suites passed (overworld, world, nautical). Visual approval pending; integration explicitly requested by user.
