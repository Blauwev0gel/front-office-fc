"""Far Horizons town mock, 16-bit RPG conventions, original content.

Conventions used (generic to SNES-era RPGs): 3/4 top-down view with roofs in
perspective, two-tone dithered grass, large cast shadows on the ground, chunky
outlined characters with big heads, rounded quay stones, outlined HUD text.
Layout, buildings, signs and characters are our own.
"""
from pathlib import Path
from PIL import Image, ImageDraw
OUT = Path(__file__).parent
W, H = 256, 224
C = dict(
    K=(16, 16, 24),
    g1=(104, 192, 64), g2=(64, 152, 40), gs1=(48, 120, 40), gs2=(32, 96, 32),
    p1=(208, 192, 128), p2=(176, 160, 96), p3=(112, 96, 56), ps1=(136, 128, 80), ps2=(112, 104, 64),
    w1=(248, 248, 240), w2=(208, 208, 200), w3=(152, 152, 160), w4=(96, 96, 112),
    b1=(136, 152, 248), b2=(96, 112, 224), b3=(64, 72, 176), b4=(40, 40, 120),
    t1=(248, 168, 96), t2=(224, 120, 64), t3=(176, 80, 40), t4=(112, 48, 32),
    d1=(176, 120, 64), d2=(128, 80, 40), d3=(80, 48, 24),
    y1=(248, 224, 80), y2=(208, 160, 32), sb=(40, 64, 176),
    q1=(224, 208, 144), q2=(184, 160, 96), q3=(136, 112, 64), q4=(72, 56, 32),
    a1=(120, 176, 248), a2=(64, 120, 232), a3=(40, 80, 200), a4=(24, 48, 144),
    s1=(248, 208, 160), s2=(224, 152, 104),
    h1=(248, 112, 56), h2=(208, 64, 32), h3=(136, 32, 16),
    c1=(72, 96, 216), c2=(40, 56, 152), wh=(248, 248, 248),
    gr1=(96, 176, 72), gr2=(56, 120, 40), br1=(160, 112, 64), br2=(112, 72, 40),
    yl1=(248, 216, 96), yl2=(200, 152, 48), rd1=(232, 72, 72), rd2=(160, 40, 48),
)
im = Image.new('RGB', (W, H), C['K'])
px = im.load()
def put(x, y, c):
    if 0 <= x < W and 0 <= y < H: px[x, y] = C[c] if isinstance(c, str) else c
def rect(x0, y0, x1, y1, c):
    for y in range(y0, y1):
        for x in range(x0, x1): put(x, y, c)

# ------------------------------------------------------------------ ground
shadow = [[False] * W for _ in range(H)]
def grass(x0, y0, x1, y1):
    for y in range(y0, y1):
        for x in range(x0, x1):
            k = (x // 2 * 5 + y // 2 * 3) % 7
            put(x, y, 'g2' if (x + y) % 2 == 0 and k < 4 else 'g1')
def path(x0, y0, x1, y1):
    # chunky cobble: 8x6 stones in staggered rows, light top-left, dark bottom-right
    for y in range(y0, y1):
        for x in range(x0, x1):
            row = (y - y0) // 6; off = 4 if row % 2 else 0
            lx = (x - x0 + off) % 8; ly = (y - y0) % 6
            c = 'p3' if lx == 7 or ly == 5 else 'p1' if (ly == 0 or lx == 0) else 'p2' if (lx == 6 or ly == 4) else 'p1' if (lx + ly) % 5 else 'p2'
            put(x, y, c)
grass(0, 0, W, 168)
path(0, 120, W, 160)          # waterfront promenade
path(112, 64, 136, 120)       # lane up the middle
path(30, 112, 54, 120); path(176, 104, 200, 120)

# ------------------------------------------------------------------ quay and water
def quay(y0):
    rect(0, y0, W, y0 + 2, 'q4')
    for y in range(y0 + 2, y0 + 24):
        r = (y - y0 - 2) // 8; off = 8 if r % 2 else 0
        for x in range(W):
            lx = (x + off) % 16; ly = (y - y0 - 2) % 8
            edge = lx in (0, 15) or ly in (0, 7)
            corner = (lx in (0, 1, 14, 15)) and (ly in (0, 1, 6, 7)) and not (lx in (1, 14) and ly in (1, 6))
            if corner or lx == 15 or ly == 7: c = 'q4'
            elif ly == 0 or lx == 0: c = 'q4'
            elif ly == 1 or lx == 1: c = 'q1'
            elif ly == 6 or lx == 14: c = 'q3'
            else: c = 'q2' if (lx * 3 + ly * 5) % 11 == 0 else 'q1' if ly < 3 else 'q2'
            put(x, y, c)
    rect(0, y0 + 24, W, y0 + 25, 'K')
    for x in range(W):
        for y in range(y0 + 25, y0 + 32):
            lx = x % 8
            put(x, y, 'K' if lx == 0 else 'd1' if lx < 3 else 'd2' if lx < 6 else 'd3')
    rect(0, y0 + 32, W, y0 + 33, 'K')
def water(y0):
    for y in range(y0, H):
        for x in range(W):
            c = 'a3'
            if y < y0 + 3: c = 'a4'
            elif (y - y0) % 6 == 2 and (x + (y // 6) * 11) % 16 < 5: c = 'a1'
            elif (y - y0) % 6 == 3 and (x + (y // 6) * 11 + 1) % 16 < 3: c = 'a2'
            put(x, y, c)
quay(160 - 0); water(193)

# ------------------------------------------------------------------ buildings
def cast_shadow(x0, y0, x1, y1, depth):
    # long shadow to the right of a building, slanted like low morning sun
    for y in range(y0 + 6, y1 + 1):
        for x in range(x1, x1 + depth):
            if x - x1 < (y - y0) * 1.2 and x < W and y < H:
                c = px[x, y]
                if c in (C['g1'], C['g2']): put(x, y, 'gs1' if c == C['g1'] else 'gs2')
                elif c in (C['p1'], C['p2'], C['p3']): put(x, y, 'ps1' if c != C['p3'] else 'ps2')

def wall(x0, y0, x1, y1, side=0):
    for y in range(y0, y1):
        for x in range(x0, x1):
            r = (y - y0) // 4; off = 5 if r % 2 else 0
            lx = (x - x0 + off) % 10; ly = (y - y0) % 4
            c = 'w3' if ly == 3 or lx == 9 else 'w1' if ly == 0 else 'w2' if lx > 6 else 'w1'
            if side and x >= x1 - side: c = 'w3' if c == 'w1' else 'w4'
            put(x, y, c)
    for x in range(x0 - 1, x1 + 1): put(x, y1, 'K')
    for y in range(y0, y1 + 1): put(x0 - 1, y, 'K'); put(x1, y, 'K')

def hip_roof(x0, x1, ytop, yeave, cols, inset):
    l, m, d, dd = cols
    for y in range(ytop, yeave):
        t = (y - ytop) / max(1, yeave - ytop)
        a = int(x0 + inset * (1 - t)); b = int(x1 - inset * (1 - t))
        band = (y - ytop) % 3
        for x in range(a, b):
            c = l if band == 0 else m if band == 1 else d
            # hip planes at the ends are darker
            if x < x0 + inset and x - a < inset * t + 1 and x < a + int(inset * t) + 1: c = d if band != 0 else m
            if x > x1 - inset - 1 and b - x <= int(inset * t) + 1: c = dd if band != 0 else d
            put(x, y, c)
        put(a - 1, y, 'K'); put(b, y, 'K')
    for x in range(int(x0 + inset) - 1, int(x1 - inset) + 1): put(x, ytop - 1, 'K')
    for x in range(x0 - 1, x1 + 1): put(x, yeave, 'K'); put(x, yeave + 1, dd)

def gable(cx, ytop, half, ybase, sign):
    # front-facing gable: plaster triangle with bargeboards
    for y in range(ytop, ybase):
        w = int((y - ytop) * half / (ybase - ytop))
        for x in range(cx - w, cx + w + 1):
            put(x, y, 'w1' if (x + y) % 9 else 'w2')
        put(cx - w - 1, y, 'K'); put(cx + w + 1, y, 'K')
        put(cx - w - 2, y, 'b3'); put(cx + w + 2, y, 'b4'); put(cx - w - 3, y, 'K'); put(cx + w + 3, y, 'K')
    sign(cx, ybase - 11)

def door(cx, ybot, h=16):
    rect(cx - 6, ybot - h - 2, cx + 6, ybot, 'w4')
    rect(cx - 5, ybot - h, cx + 5, ybot, 'K')
    rect(cx - 4, ybot - h + 1, cx + 4, ybot, 'd2')
    for y in range(ybot - h + 1, ybot):
        put(cx, y, 'd3')
        if (y - ybot) % 4 == 0:
            for x in range(cx - 4, cx + 4): put(x, y, 'd3')
    put(cx + 2, ybot - h // 2, 'y1')
    rect(cx - 7, ybot, cx + 7, ybot + 2, 'q2'); rect(cx - 7, ybot + 2, cx + 7, ybot + 3, 'K')

def window(x, y):
    rect(x, y, x + 10, y + 10, 'K'); rect(x + 1, y + 1, x + 9, y + 9, 'w2')
    rect(x + 2, y + 2, x + 8, y + 8, 'a4'); rect(x + 2, y + 2, x + 4, y + 4, 'a1')
    rect(x + 5, y + 1, x + 5, y + 9, 'w2'); rect(x + 1, y + 5, x + 9, y + 5, 'w2')
    for xx in range(x + 1, x + 9): put(xx, y + 5, 'w2')
    for yy in range(y + 1, y + 9): put(x + 5, yy, 'w2')
    rect(x - 1, y + 10, x + 11, y + 12, 'd2')                 # sill / flower box
    for xx in range(x, x + 10, 2): put(xx, y + 9, 'rd1'); put(xx + 1, y + 9, 'gr1')

def sign_anchor(cx, y):
    rect(cx - 7, y, cx + 7, y + 13, 'K'); rect(cx - 6, y + 1, cx + 6, y + 12, 'y2'); rect(cx - 5, y + 2, cx + 5, y + 11, 'sb')
    pat = ["....##....", "...#..#...", "....##....", "..######..", "....##....", "....##....", "#...##...#", ".##.##.##.", "..######.."]
    for j, r in enumerate(pat):
        for i, ch in enumerate(r):
            if ch == '#': put(cx - 5 + i, y + 2 + j, 'y1')
def sign_mug(cx, y):
    rect(cx - 7, y, cx + 7, y + 13, 'K'); rect(cx - 6, y + 1, cx + 6, y + 12, 'y2'); rect(cx - 5, y + 2, cx + 5, y + 11, 'sb')
    pat = ["..wwwww...", ".wwwwwww..", ".yyyyyy...", ".yYyyyy###", ".yYyyyy#.#", ".yYyyyy#.#", ".yYyyyy###", ".yYyyyy...", ".yyyyyy..."]
    for j, r in enumerate(pat):
        for i, ch in enumerate(r):
            c = {'w': 'wh', 'y': 'y1', 'Y': 'y2', '#': 'y2'}.get(ch)
            if c: put(cx - 5 + i, y + 2 + j, c)
def sign_compass(cx, y):
    rect(cx - 7, y, cx + 7, y + 13, 'K'); rect(cx - 6, y + 1, cx + 6, y + 12, 'y2'); rect(cx - 5, y + 2, cx + 5, y + 11, 'rd2')
    pat = ["....#.....", "....#.....", "...###....", "..#.#.#...", "#########.", "..#.#.#...", "...###....", "....#.....", "....#....."]
    for j, r in enumerate(pat):
        for i, ch in enumerate(r):
            if ch == '#': put(cx - 5 + i, y + 2 + j, 'y1')

# Harbour office: wide hip roof (blue) with a central plaster gable and anchor sign
def harbour_office(x0, y0):
    x1 = x0 + 92
    cast_shadow(x0, y0, x1, y0 + 74, 22)
    hip_roof(x0, x1, y0, y0 + 34, ('b1', 'b2', 'b3', 'b4'), 14)
    wall(x0 + 3, y0 + 36, x1 - 3, y0 + 74, side=6)
    gable(x0 + 46, y0 + 12, 16, y0 + 38, sign_anchor)
    window(x0 + 12, y0 + 46); window(x0 + 70, y0 + 46)
    door(x0 + 46, y0 + 74)
# Tavern: tall tile roof (terracotta) with chimney and mug sign
def tavern(x0, y0):
    x1 = x0 + 64
    cast_shadow(x0, y0, x1, y0 + 66, 18)
    rect(x1 - 18, y0 - 8, x1 - 10, y0 + 6, 'K'); rect(x1 - 17, y0 - 7, x1 - 11, y0 + 6, 'w3'); rect(x1 - 17, y0 - 7, x1 - 11, y0 - 5, 'w4')
    hip_roof(x0, x1, y0, y0 + 30, ('t1', 't2', 't3', 't4'), 10)
    wall(x0 + 3, y0 + 32, x1 - 3, y0 + 66, side=5)
    sign_mug(x0 + 32, y0 + 18)
    window(x0 + 8, y0 + 38); window(x1 - 18, y0 + 38)
    door(x0 + 32, y0 + 66)
# Navigators' guild: smaller blue roof with red compass sign
def guild(x0, y0):
    x1 = x0 + 56
    cast_shadow(x0, y0, x1, y0 + 58, 16)
    hip_roof(x0, x1, y0, y0 + 26, ('b1', 'b2', 'b3', 'b4'), 10)
    wall(x0 + 3, y0 + 28, x1 - 3, y0 + 58, side=5)
    sign_compass(x0 + 28, y0 + 14)
    window(x0 + 6, y0 + 34)
    door(x0 + 34, y0 + 58)

def tree(x, y):
    for j in range(4):
        n = [5, 8, 8, 5][j]
        for i in range(-n, n + 1):
            X, Y = x + 9 + int(i), y + 15 + j
            if 0 <= X < W and 0 <= Y < H:
                c = px[X, Y]
                if c in (C['g1'], C['g2']): put(X, Y, 'gs1' if c == C['g1'] else 'gs2')
    pat = [
        "......KKKKKK......",
        "....KKgggggGKK....",
        "...KgggGGggggGK...",
        "..KgGGGgggggggGK..",
        ".KggGgggggGGgggGK.",
        ".KgggggggGGgggggK.",
        "KgggGGggggggggsgsK",
        "KggGGgggggggggssgK",
        "KgggggggGGgggsgssK",
        ".KsgggggGgggsgssK.",
        ".KssgsggggsgsssK..",
        "..KKsssgsgsssKK...",
        "....KKKssssKK.....",
        ".......KbBK.......",
        ".......KbBK.......",
        "......KKbBKK......",
        ".....KKKKKKKK....."]
    for j, r in enumerate(pat):
        for i, ch in enumerate(r):
            c = {'K': 'K', 'g': 'gr1', 'G': 'g1', 's': 'gr2', 'b': 'br1', 'B': 'br2'}.get(ch)
            if c: put(x + i, y + j, c)

for t in [(4, 4), (22, 12), (120, 2), (100, 14)]: tree(*t)
harbour_office(4, 38)
guild(148, 14)
tavern(192, 46)

# market stall and barrels on the promenade
def barrel(x, y):
    pat = ["..KKKKKK..", ".KddddddK.", "KdDddddDdK", "KyyyyyyyyK", "KdDddddDdK", "KdDddddDdK", "KyyyyyyyyK", "KdDddddDdK", ".KDDDDDDK.", "..KKKKKK.."]
    for j, r in enumerate(pat):
        for i, ch in enumerate(r):
            c = {'K': 'K', 'd': 'd1', 'D': 'd2', 'y': 'y2'}.get(ch)
            if c: put(x + i, y + j, c)
for b in [(100, 116), (110, 120), (140, 118)]: barrel(*b)
def stall(x, y):
    for i in range(36):
        for j in range(8):
            put(x + i, y + j, 'K' if j in (0, 7) or i in (0, 35) else ('wh' if (i // 4) % 2 else 'rd1') if j < 5 else ('w2' if (i // 4) % 2 else 'rd2'))
    for j in range(8, 18): put(x + 2, y + j, 'd2'); put(x + 33, y + j, 'd2')
    rect(x + 1, y + 14, x + 35, y + 21, 'K'); rect(x + 2, y + 15, x + 34, y + 20, 'd1')
    for i in range(3, 33, 3):
        put(x + i, y + 13, ['rd1', 'gr1', 'yl1'][i % 3]); put(x + i + 1, y + 13, ['rd1', 'gr1', 'yl1'][i % 3]); put(x + i, y + 12, ['rd2', 'gr2', 'yl2'][i % 3])
stall(4, 124)
# mooring bollards on the quay
for x in (40, 104, 168, 232):
    rect(x, 158, x + 8, 166, 'K'); rect(x + 1, 159, x + 7, 165, 'w4'); rect(x + 1, 159, x + 7, 160, 'w3')

# ------------------------------------------------------------------ characters (16x24, chunky, outlined)
def person(x, y, hair, coat, skin=('s1', 's2'), hat=None):
    H1, H2, H3 = hair; C1, C2 = coat; S1, S2 = skin
    pat = [
        ".....KKKKKK.....",
        "...KK111122KK...",
        "..K1111111222K..",
        ".K11121111122 3K"[:0] + ".K111211111223K.",
        ".K112111111223K.",
        ".K12211211112 3K"[:0] + ".K122112111123K.",
        ".K22ss22ss2s23K.",
        ".K2sssssssss23K.",
        ".K2sKsssssKs3K..",
        "..KsKsssssKsK...",
        "..KtssssssstK...",
        "...KttssttsK....",
        "...KKKKKKKKK....",
        "..KccWyWWyWccK..",
        ".KcccWWyyWWcccK.",
        ".KccKccyyccKccK.",
        ".KccKccccccKccK.",
        ".KssKyyyyyyKssK.",
        "..KKKccddccKKK..",
        "....KddKKddK....",
        "....KddKKddK....",
        "...KeeDKKDeeK...",
        "...KKKK..KKKK...",
        "................"]
    m = {'K': 'K', '1': H1, '2': H2, '3': H3, 's': S1, 't': S2, 'c': C1, 'd': C2, 'W': 'wh', 'y': 'y1', 'e': 'd2', 'D': 'd3'}
    rect(x + 3, y + 22, x + 13, y + 24, 'gs2' if False else (32, 32, 40))  # contact shadow
    for j, r in enumerate(pat):
        for i, ch in enumerate(r):
            c = m.get(ch)
            if c: put(x + i, y + j, c)
person(120, 128, ('h1', 'h2', 'h3'), ('c1', 'c2'))                      # captain
person(66, 132, ((232, 232, 232), (184, 184, 200), (120, 120, 140)), ((248, 248, 248), (64, 88, 200)))  # sailor
person(176, 120, ('yl1', 'yl2', 'br2'), ('gr1', 'gr2'))                 # merchant
person(124, 86, ('br1', 'br2', 'd3'), ('rd1', 'rd2'))                   # townswoman

# ------------------------------------------------------------------ HUD text (own 5x7 font, outlined)
FONT = {
 '0': ["###", "#.#", "#.#", "#.#", "###"], '1': [".#.", "##.", ".#.", ".#.", "###"], '2': ["###", "..#", "###", "#..", "###"],
 '3': ["###", "..#", "###", "..#", "###"], '5': ["###", "#..", "###", "..#", "###"], '9': ["###", "#.#", "###", "..#", "###"],
 '4': ["#.#", "#.#", "###", "..#", "..#"], 'A': ["###", "#.#", "###", "#.#", "#.#"], 'M': ["#.#", "###", "###", "#.#", "#.#"],
 'S': ["###", "#..", "###", "..#", "###"], 'E': ["###", "#..", "##.", "#..", "###"], 'P': ["###", "#.#", "###", "#..", "#.."],
 ':': [".", "#", ".", "#", "."], '.': [".", ".", ".", ".", "#"], ' ': ["..", "..", "..", "..", ".."],
}
def text(s, x, y, scale=2):
    cx = x
    for ch in s:
        g = FONT[ch]; w = len(g[0])
        for j, r in enumerate(g):
            for i, v in enumerate(r):
                if v == '#':
                    for dy in range(-1, scale + 1):
                        for dx in range(-1, scale + 1):
                            X, Y = cx + i * scale + dx, y + j * scale + dy
                            if 0 <= X < W and 0 <= Y < H and px[X, Y] != C['wh']: put(X, Y, 'K')
        for j, r in enumerate(g):
            for i, v in enumerate(r):
                if v == '#':
                    rect(cx + i * scale, y + j * scale, cx + i * scale + scale, y + j * scale + scale, 'wh')
        cx += (w + 1) * scale
text('1523', 206, 6); text('SEP.19', 186, 20); text('9:30AM', 182, 206)

im.save(OUT / 'mock-town.png')
im.resize((W * 4, H * 4), Image.NEAREST).save(OUT / 'mock-town-x4.png')
print('ok')
