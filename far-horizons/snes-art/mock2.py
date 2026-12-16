"""Far Horizons town mock v2: SNES design rules (see SNES_DESIGN_RULES.md), own content."""
from pathlib import Path
from PIL import Image
OUT = Path(__file__).parent
W, H, T = 256, 224, 16
C = {
 'K': (24, 24, 16),
 'G1': (120, 200, 56), 'G2': (88, 168, 40), 'D1': (64, 128, 32), 'D2': (48, 104, 24),           # grass / shade
 'a': (216, 184, 96), 'b': (176, 144, 64), 'm': (112, 96, 40),                                   # flagstones
 'r1': (232, 128, 72), 'r2': (200, 88, 48), 'r3': (144, 56, 32), 'r4': (88, 32, 24),             # terracotta roof
 'p1': (248, 240, 224), 'p2': (224, 216, 200), 'p3': (184, 176, 160), 'o1': (216, 160, 64), 'o2': (168, 112, 40),  # plaster, ochre band
 'w1': (160, 104, 56), 'w2': (112, 72, 40), 'w3': (72, 48, 24),                                   # wood
 'y1': (248, 216, 64), 'y2': (192, 144, 32), 'n1': (32, 64, 184), 'n2': (168, 32, 40), 'n3': (40, 120, 72),  # sign colours
 'q1': (200, 184, 120), 'q2': (160, 144, 88), 'q3': (112, 96, 56), 'q4': (64, 56, 32),           # quay stone
 'A1': (72, 104, 216), 'A2': (48, 72, 176), 'A3': (32, 48, 128), 'A0': (128, 168, 240),          # water
 'wh': (248, 248, 248),
}
im = Image.new('RGB', (W, H)); px = im.load()
def put(x, y, c):
    if 0 <= x < W and 0 <= y < H: px[x, y] = C[c] if isinstance(c, str) else c
def h(x, y, s=0):
    v = (x * 374761393 + y * 668265263 + s * 2147483647) & 0xffffffff
    v = (v ^ (v >> 13)) * 1274126177 & 0xffffffff
    return (v ^ (v >> 16)) & 0xff

# ---------------------------------------------------------------- ground: grass dither, flagstone paths
def grass_px(x, y, shade=False):
    # 2-tone dither in 2x1 clumps: reads as texture, never as noise
    v = (h(x // 2, y // 2, 1) + h(x, y, 2)) // 2
    if shade: return 'D2' if v < 105 else 'D1'
    return 'G2' if v < 105 else 'G1'
for y in range(H):
    for x in range(W): put(x, y, grass_px(x, y))

FLAG = [  # one 16x16 flagstone tile, hand-laid
 "aaaabmaaabmaaaab",
 "abbbbmabbbmabbbb",
 "abbbbmmmmmmabbbb",
 "mmmmmmaaaaammmmm",
 "aabmmmabbbbmaaab",
 "abbbmaabbbbmabbb",
 "abbbmabbbbbmabbb",
 "mmmmmmmmmmmmmmmm",
 "aaaaabmaaabmaaab",
 "abbbbbmabbbmabbb",
 "abbbbbmabbbmmmmm",
 "mmmmmmmmmmmmaaab",
 "aaabmaaaaabmabbb",
 "abbbmabbbbbmabbb",
 "abbbmabbbbbmabbb",
 "mmmmmmmmmmmmmmmm"]
def path(tx, ty, tw=1, th=1):
    for y in range(ty * T, (ty + th) * T):
        for x in range(tx * T, (tx + tw) * T):
            put(x, y, FLAG[y % 16][x % 16])
# own layout: high street, lanes to each door, lane down to the jetty
path(0, 9, 16, 1); path(2, 8); path(7, 7, 1, 2); path(13, 8); path(10, 1, 1, 8); path(10, 1, 6, 1); path(5, 10)

# ---------------------------------------------------------------- quay, pilings, water
for y in range(160, 176):
    for x in range(W):
        r = (y - 160) // 8; off = 8 if r % 2 else 0; lx = (x + off) % 16; ly = (y - 160) % 8
        if (lx in (0, 15) and ly in (0, 7)) or lx == 15 or ly == 7: c = 'q4'
        elif ly == 0 or lx == 0: c = 'q1'
        elif ly >= 5 or lx >= 13: c = 'q3'
        else: c = 'q2' if (lx + ly) % 7 == 0 else 'q1' if ly < 3 else 'q2'
        put(x, y, c)
for x in range(W): put(x, 159, 'q4'); put(x, 158, 'q3')
for y in range(176, 190):
    for x in range(W):
        lx = x % 8
        c = 'K' if y in (176, 189) else ('w3' if lx in (0, 7) else 'w1' if lx in (1, 2) else 'w2') if y < 186 else 'K' if lx in (0, 7) else 'A3'
        if y == 177: c = 'w1' if lx not in (0, 7) else 'w3'
        put(x, y, c)
for y in range(190, H):
    for x in range(W):
        c = 'A3' if y < 193 else 'A2'
        if y >= 194 and (y - 194) % 5 == 1 and (x + (y // 5) * 9) % 14 < 4: c = 'A0'
        elif y >= 194 and (y - 194) % 5 == 2 and (x + (y // 5) * 9 + 1) % 14 < 2: c = 'A1'
        put(x, y, c)
# own touch: timber jetty going out over the water (planks run across)
for y in range(158, H):
    for x in range(80, 96):
        lx = x - 80
        c = 'K' if lx in (0, 15) else ('w1' if (y % 4) else 'w3') if lx not in (1, 14) else 'w2'
        put(x, y, c)

# ---------------------------------------------------------------- buildings: 3 tiles wide, roof 2 tiles, wall 2 tiles
SIGNS = {
 'anchor': ("n1", ["................", ".KKKKKKKKKKKKKK.", ".KyyyyyyyyyyyyK.", ".KyNNNNyyNNNNyK.", ".KyNNNyNNyNNNyK.", ".KyNNNNyyNNNNyK.",
              ".KyNNyyyyyyNNyK.", ".KyNNNNyyNNNNyK.", ".KyNNNNyyNNNNyK.", ".KyyNNNyyNNNyyK.", ".KyNyyNyyNyyNyK.", ".KyNNyyyyyyNNyK.",
              ".KyyyyyyyyyyyyK.", ".KKKKKKKKKKKKKK.", "................", "................"]),
 'mug':    ("n2", ["................", ".KKKKKKKKKKKKKK.", ".KyyyyyyyyyyyyK.", ".KyNNwwwwwNNNyK.", ".KyNwwwwwwwNNyK.", ".KyNyyyyyyyNNyK.",
              ".KyNyYyyyyyyyyK", ".KyNyYyyyyyNyyK.", ".KyNyYyyyyyNyyK.", ".KyNyYyyyyyyyyK.", ".KyNyyyyyyyNNyK.", ".KyNNNNNNNNNNyK.",
              ".KyyyyyyyyyyyyK.", ".KKKKKKKKKKKKKK.", "................", "................"]),
 'compass':("n3", ["................", ".KKKKKKKKKKKKKK.", ".KyyyyyyyyyyyyK.", ".KyNNNNyNNNNNyK.", ".KyNNNNyNNNNNyK.", ".KyNNNyyyNNNNyK.",
              ".KyNNyNyNyNNNyK.", ".KyyyyyyyyyyNyK.", ".KyNNyNyNyNNNyK.", ".KyNNNyyyNNNNyK.", ".KyNNNNyNNNNNyK.", ".KyNNNNyNNNNNyK.",
              ".KyyyyyyyyyyyyK.", ".KKKKKKKKKKKKKK.", "................", "................"]),
}
def building(tx, ty, sign):
    x0, y0 = tx * T, ty * T; w = 48
    # cast shadow to the right: one tile wide, sloped at the top (light from upper left)
    for y in range(y0 + 8, y0 + 66):
        for x in range(x0 + w, x0 + w + 14):
            if x - (x0 + w) <= (y - y0 - 8) and px[x, y] in (C['G1'], C['G2']): put(x, y, grass_px(x, y, True))
    # roof: terracotta courses of 4px with staggered tile seams
    for y in range(y0, y0 + 32):
        for x in range(x0, x0 + w):
            ly = (y - y0) % 4; course = (y - y0) // 4; lx = (x - x0 + (3 if course % 2 else 0)) % 6
            c = 'r1' if ly == 0 else 'r3' if ly == 3 else 'r2'
            if lx == 5 and ly in (1, 2): c = 'r3'
            put(x, y, c)
        put(x0, y, 'K'); put(x0 + w - 1, y, 'K')
    for x in range(x0, x0 + w): put(x, y0, 'K'); put(x, y0 + 30, 'r4'); put(x, y0 + 31, 'K')
    # walls: whitewash in large blocks, stone corner posts, ochre base band
    for y in range(y0 + 32, y0 + 64):
        for x in range(x0 + 2, x0 + w - 2):
            ly = (y - y0 - 32) % 6; row = (y - y0 - 32) // 6; lx = (x - x0 + (6 if row % 2 else 0)) % 12
            c = 'p3' if ly == 5 or lx == 11 else 'p1' if ly < 2 else 'p2' if lx >= 9 else 'p1'
            if y >= y0 + 59: c = 'o2' if y in (y0 + 59, y0 + 63) else 'o1'
            put(x, y, c)
        for x in (x0, x0 + 1, x0 + w - 2, x0 + w - 1): put(x, y, 'K' if x in (x0, x0 + w - 1) else 'w2')
    for x in range(x0 + 2, x0 + w - 2): put(x, y0 + 32, 'p3')
    # door: one tile, timber frame
    dx = x0 + 16
    for y in range(y0 + 46, y0 + 64):
        for x in range(dx, dx + 16):
            lx = x - dx; ly = y - y0 - 46
            c = 'K' if lx in (0, 15) or ly == 0 else 'w3' if lx in (1, 14) or ly == 1 else 'w1' if lx in (3, 4, 8, 9) else 'w2'
            if ly == 3 and 2 < lx < 13: c = 'K'
            if lx == 11 and ly == 10: c = 'y1'
            put(x, y, c)
    # sign: one tile on the roof front
    base, rows = SIGNS[sign]
    for j, r in enumerate(rows):
        for i, ch in enumerate(r):
            c = {'K': 'K', 'y': 'y1', 'Y': 'y2', 'N': base, 'w': 'wh'}.get(ch)
            if c: put(x0 + 16 + i, y0 + 15 + j, c)
building(1, 4, 'anchor')     # harbour office
building(6, 3, 'mug')        # tavern
building(12, 4, 'compass')   # navigators' guild

# ---------------------------------------------------------------- characters: 16x16 cell, chibi, outlined
CAPTAIN = [
 ".....KKKKKK.....",
 "...KKhhhhhhKK...",
 "..KhhhHhhhHhhK..",
 ".KhhHhhhhhhHhhK.",
 ".KhHHhhhhhhhHHK.",
 ".KHhssssssssHHK.",
 ".KHsKssssssKsHK.",
 "..KsKssssssKsK..",
 "...KSssssssSK...",
 "..KBBKyWWyKBBK..",
 ".KBBBByWWyBBBBK.",
 ".KsKBBByyBBBKsK.",
 "..KKyyyyyyyyKK..",
 "...KLLLKKLLLK...",
 "...KeeeKKeeeK...",
 "....KKK..KKK...."]
def person(x, y, pal):
    base = {'K': 'K', 's': (248, 200, 152), 'S': (208, 144, 96), 'W': 'wh', 'y': 'y1', 'e': 'w3'}
    base.update(pal)
    for j, r in enumerate(CAPTAIN):
        for i, ch in enumerate(r):
            c = base.get(ch)
            if c: put(x + i, y + j, c)
cap = Image.open(OUT / 'captain16x24.png').crop((0, 0, 16, 24)).convert('RGBA')   # captain: own AI design at SNES size
for j in range(24):
    for i in range(16):
        r, g_, b, a = cap.getpixel((i, j))
        if a: put(117 + i, 120 + j, (r, g_, b))
person(40, 140, {'h': (248, 248, 248), 'H': (176, 184, 200), 'B': (248, 248, 248), 'L': (48, 72, 168), 'y': (48, 72, 168)})  # sailor
person(200, 132, {'h': (240, 200, 72), 'H': (176, 128, 40), 'B': (72, 152, 64), 'L': (96, 64, 32)})            # merchant
person(150, 116, {'h': (152, 88, 40), 'H': (104, 56, 24), 'B': (200, 56, 72), 'L': (200, 56, 72), 'y': 'wh'})   # townswoman

# ---------------------------------------------------------------- HUD (own font)
FONT = {'0': ["###", "#.#", "#.#", "#.#", "###"], '1': [".#.", "##.", ".#.", ".#.", "###"], '2': ["###", "..#", "###", "#..", "###"],
 '3': ["###", "..#", "###", "..#", "###"], '4': ["#.#", "#.#", "###", "..#", "..#"], '5': ["###", "#..", "###", "..#", "###"],
 '6': ["###", "#..", "###", "#.#", "###"], '9': ["###", "#.#", "###", "..#", "###"], 'A': ["###", "#.#", "###", "#.#", "#.#"],
 'M': ["#.#", "###", "###", "#.#", "#.#"], 'P': ["###", "#.#", "###", "#..", "#.."], 'J': ["..#", "..#", "..#", "#.#", "###"],
 'U': ["#.#", "#.#", "#.#", "#.#", "###"], 'N': ["##.", "#.#", "#.#", "#.#", "#.#"], ':': [".", "#", ".", "#", "."], '.': [".", ".", ".", ".", "#"]}
def text(s, x, y, k=2):
    for pass_ in (0, 1):
        cx = x
        for ch in s:
            g = FONT[ch]
            for j, r in enumerate(g):
                for i, v in enumerate(r):
                    if v != '#': continue
                    for dy in range(-1 if pass_ == 0 else 0, k + (1 if pass_ == 0 else 0)):
                        for dx in range(-1 if pass_ == 0 else 0, k + (1 if pass_ == 0 else 0)):
                            put(cx + i * k + dx, y + j * k + dy, 'K' if pass_ == 0 else 'wh')
            cx += (len(g[0]) + 1) * k
text('1509', 210, 8); text('JUN.16', 186, 22); text('6:00AM', 182, 206)

im.save(OUT / 'mock2-town.png'); im.resize((W * 4, H * 4), Image.NEAREST).save(OUT / 'mock2-town-x4.png'); print('ok')
