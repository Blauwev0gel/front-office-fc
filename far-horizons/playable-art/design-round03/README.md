# Round 03 — Three side-by-side original art directions

User requested three options for ship, sea, landscape and town on the same screen. These are static design candidates; the game itself is unchanged.

- A: Atlantic blue water / rich green / paired broadleaf trees / mossy crag / square-rigged vessel / slate gabled masonry.
- B: Mediterranean blue water / olive fields / broad-crowned tree / exposed ochre rock / lateen-rigged vessel / terracotta roof and plaster.
- C: tropical cyan water / emerald vegetation / palm-like paired trees / mossy outcrop / two-masted ship / teal roof and timber façade.

Each option has a full 256×224 native ocean/land scene and town scene, with camera and layout held constant to enable comparison. comparison.png enlarges each view exactly 2×; preview.html allows enlarged individual review. All pixels original, neither traced nor taken from benchmark screenshots. Hand-authored indexed matrices, explicit repeated material tiles and RGB555-quantized palette roles; scene compositor assembles them without interpolation. Observed validation: all six native frames are 256×224, opaque and RGB555-representable; isolated atlas elements <=15 visible colors. Atlases are RGBA proofs, not SNES VRAM binaries; no complete hardware palette assignment, navigation collision, coastline autotile bank, regional map data, ship animation, NPC movement or final city gameplay. Visual review: world still uses deliberately regular terrain group placement; town silhouettes are not final, and more architectural differentiation and coherent town-scale props are needed before production.

Source: design.py. Native atlas cell positions are sequential 16×16 slots in generator insertion order; validation.json provides dimensions and unique opaque color counts. No external source pixels used. 
