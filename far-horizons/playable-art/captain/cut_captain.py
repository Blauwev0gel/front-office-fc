# Cut the captain's 16 walking frames from 03-animation-spec.png and reduce them to native size.
# No drawing: every output pixel is a colour that exists in the source block it came from.
import sys, json
import numpy as np
from PIL import Image
SRC, OUT, F, MODE = sys.argv[1], sys.argv[2], float(sys.argv[3]), sys.argv[4]
OLF = float(sys.argv[5]) if len(sys.argv) > 5 else 0.3
im = np.asarray(Image.open(SRC).convert('RGB')).astype(int)
xs = [120, 228, 337, 445, 554]; ys = [180, 271, 362, 454, 552]   # measured table lines
BG = np.array([0, 10, 28]); TH = 60                               # measured cell background
# One fixed window per row, relative to the cell, so that bob and stride stay as drawn.
frames = {}
for r in range(4):
    boxes = []
    for c in range(4):
        cell = im[ys[r]+4:ys[r+1]-3, xs[c]+4:xs[c+1]-3]
        yy, xx = np.where(np.abs(cell - BG).sum(2) > TH)
        boxes.append((xx.min(), yy.min(), xx.max(), yy.max()))
    frames[r] = boxes
H = int(round(73 / F)); W = int(round(48 / F))
atlas = Image.new('RGBA', (W*4, H*4), (0, 0, 0, 0))
meta = {'src': SRC, 'factor': F, 'mode': MODE, 'cell': [W, H], 'rows': ['down', 'left', 'right', 'up'], 'frames': []}
for r in range(4):
    for c in range(4):
        x0, y0, x1, y1 = frames[r][c]
        cx = (x0 + x1) / 2; bottom = y1                      # foot anchor: bottom centre of the drawn figure
        ox = xs[c] + 4 + cx - W*F/2; oy = ys[r] + 4 + bottom + 1 - H*F
        out = np.zeros((H, W, 4), np.uint8)
        for j in range(H):
            for i in range(W):
                X0 = ox + i*F; Y0 = oy + j*F
                if MODE == 'nearest':
                    px = im[int(Y0 + F/2), int(X0 + F/2)]
                    blk = px[None]
                else:  # majority colour inside the block (after merging near-identical colours)
                    blk = im[int(round(Y0)):int(round(Y0+F)), int(round(X0)):int(round(X0+F))].reshape(-1, 3)
                isbg = (blk[:, 2] >= 20) & (blk[:, 0] <= 10) & (blk[:, 1] <= 14) & (blk[:, 2] <= 36)
                if isbg.mean() >= 0.5:
                    continue
                fg = blk[~isbg]
                ol = fg.sum(1) < 60                              # near-black outline in the source
                if MODE != 'nearest' and ol.mean() >= OLF:
                    out[j, i, :3] = fg[ol][fg[ol].sum(1).argmin()]; out[j, i, 3] = 255; continue
                if MODE != 'nearest' and (~ol).any():
                    fg = fg[~ol]
                if MODE == 'nearest':
                    px = fg[0]
                else:
                    q = (fg // 24)
                    keys, inv, cnt = np.unique(q, axis=0, return_inverse=True, return_counts=True)
                    k = cnt.argmax(); members = fg[inv.ravel() == k]
                    px = members[np.abs(members - members.mean(0)).sum(1).argmin()]   # a real source pixel
                out[j, i, :3] = px; out[j, i, 3] = 255
        atlas.paste(Image.fromarray(out, 'RGBA'), (c*W, r*H))
        meta['frames'].append({'row': r, 'col': c, 'src_box_in_cell': [int(v) for v in frames[r][c]], 'src_origin': [round(ox, 1), round(oy, 1)]})
atlas.save(OUT)
json.dump(meta, open(OUT.replace('.png', '.json'), 'w'), indent=1)
print(OUT, atlas.size, 'cell', W, H)
