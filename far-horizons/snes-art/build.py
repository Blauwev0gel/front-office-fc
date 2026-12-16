"""Far Horizons original SNES-style art, authored pixel by pixel.

Rules: 16x16 tile grid, flat colours, 2-4 shades per material, dark outlines on
objects and characters, low-noise ground. Every tile and sprite below is written
by hand as a character map; nothing is traced or scaled from any other image.
Run: python3 far-horizons/snes-art/build.py  -> writes PNGs next to this file.
"""
from pathlib import Path
from PIL import Image

OUT = Path(__file__).parent
P = {  # shared palette, SNES-like (all channels multiples of 8)
    '.': None,
    'K': (24, 16, 32),                                                    # outline
    'g': (88, 168, 56), 'G': (120, 200, 80), 'q': (56, 120, 40),          # grass
    'c': (208, 184, 128), 'C': (232, 216, 168), 'x': (168, 144, 96),      # cobble
    'w': (240, 240, 232), 'v': (200, 200, 192), 'V': (144, 144, 152), 'u': (88, 88, 104),  # white stone
    'r': (72, 96, 216), 'R': (120, 144, 248), 'n': (40, 56, 144), 'N': (24, 24, 88),       # blue roof
    'o': (216, 96, 48), 'O': (248, 144, 72), 'p': (152, 56, 32), 'P': (96, 32, 24),         # orange roof
    'd': (160, 104, 48), 'D': (112, 72, 24), 'e': (64, 40, 16),           # wood
    'a': (136, 192, 248), 'A': (72, 120, 224), 'z': (40, 72, 176), 'Z': (24, 40, 120),      # water / glass
    'y': (248, 216, 72), 'Y': (200, 152, 32), 'b': (40, 56, 160),         # gold, sign blue
    'm': (216, 200, 152), 'M': (176, 160, 112), 'k': (120, 104, 72),      # quay stone
    'f': (232, 64, 56), 'F': (160, 32, 32), 't': (48, 136, 48),          # flowers, leaf
    's': (248, 200, 152), 'S': (216, 144, 96),                            # skin
    'h': (248, 104, 48), 'H': (200, 56, 24), 'j': (128, 24, 16),          # red hair
    'B': (64, 88, 200), 'L': (40, 48, 136), 'W': (248, 248, 248),         # coat, shirt
    'T': (104, 64, 32), 't2': None,
}

def img(rows):
    h, w = len(rows), max(len(r) for r in rows)
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    for y, row in enumerate(rows):
        for x, ch in enumerate(row):
            if P.get(ch):
                im.putpixel((x, y), P[ch] + (255,))
    return im

def check(name, rows, w, h):
    assert len(rows) == h and all(len(r) == w for r in rows), (name, [len(r) for r in rows])
    return img(rows)

# ---------------------------------------------------------------- ground tiles
GRASS = check('grass', [
    "gggggggggggggggg",
    "gggGgggggggggggg",
    "ggGqgggggggggGgg",
    "gggggggggggggqGg",
    "gggggggggggggggg",
    "gggggggGgggggggg",
    "ggggggGqgggggggg",
    "gggggggggggggggg",
    "gggggggggggggggg",
    "gGggggggggggGggg",
    "Gqgggggggggqgggg",
    "gggggggggggggggg",
    "ggggggggGggggggg",
    "gggggggGqggggggg",
    "gggggggggggggggg",
    "gggggggggggggggg"], 16, 16)

COBBLE = check('cobble', [
    "CCCcxCCCCcxCCCcx",
    "CcccxCcccccxcccx",
    "cccxxcccccxxcccx",
    "xxxxxxxxxxxxxxxx",
    "cxCCCCcxCCCcxCCC",
    "cxCccccxCcccxCcc",
    "xxcccccxccccxxcc",
    "xxxxxxxxxxxxxxxx",
    "CCCcxCCCCcxCCCcx",
    "CcccxCcccccxcccx",
    "cccxxcccccxxcccx",
    "xxxxxxxxxxxxxxxx",
    "cxCCCCcxCCCcxCCC",
    "cxCccccxCcccxCcc",
    "xxcccccxccccxxcc",
    "xxxxxxxxxxxxxxxx"], 16, 16)

QUAY_TOP = check('quay_top', [
    "mmmmmmmmmmmmmmmm",
    "mmmmmmmmmmmmmmmm",
    "MMMMMMMMMMMMMMMM",
    "kkkkkkkkkkkkkkkk",
    "MmmmmmmkMmmmmmmk",
    "MmmmmmmkMmmmmmmk",
    "MmmmmmmkMmmmmmmk",
    "MMMMMMMkMMMMMMMk",
    "kkkkkkkkkkkkkkkk",
    "mmmkMmmmmmmkMmmm",
    "mmmkMmmmmmmkMmmm",
    "mmmkMmmmmmmkMmmm",
    "MMMkMMMMMMMkMMMM",
    "kkkkkkkkkkkkkkkk",
    "KKKKKKKKKKKKKKKK",
    "zzzzzzzzzzzzzzzz"], 16, 16)

def water(phase):
    base = ["AAAAAAAAAAAAAAAA"] * 16
    rows = [list(r) for r in base]
    for y in range(16):
        for x in range(16):
            if (y // 4) % 2 == 0 and ((x + y // 4 * 6 + phase * 2) % 16) in (0, 1, 2, 3) and y % 4 == 1:
                rows[y][x] = 'a'
            if y % 4 == 2 and ((x + y // 4 * 6 + phase * 2) % 16) in (1, 2):
                rows[y][x] = 'z'
            if (y // 4) % 2 == 1 and ((x + 8 + phase * 2) % 16) in (0, 1, 2) and y % 4 == 1:
                rows[y][x] = 'a'
    return img([''.join(r) for r in rows])

# ---------------------------------------------------------------- buildings
def roof(w, h, light, mid, dark, deep):
    rows = []
    for y in range(h):
        if y == 0: rows.append('K' * w); continue
        if y == h - 1: rows.append('K' * w); continue
        if y == h - 2: rows.append('K' + deep * (w - 2) + 'K'); continue
        band = (y - 1) % 4
        ch = {0: light, 1: mid, 2: mid, 3: dark}[band]
        row = ''.join(dark if band == 3 and (x + (y // 4) * 4) % 8 == 0 else ch for x in range(w - 2))
        rows.append('K' + row + 'K')
    return rows

def wall(w, h):
    rows = []
    for y in range(h):
        if y % 4 == 3: rows.append('K' + 'V' * (w - 2) + 'K'); continue
        off = 0 if (y // 4) % 2 == 0 else 4
        row = ''
        for x in range(w - 2):
            if (x + off) % 8 == 7: row += 'V'
            elif y % 4 == 0 and (x + off) % 8 < 6: row += 'w'
            else: row += 'v' if (x + off) % 8 == 6 else 'w' if y % 4 == 1 else 'v' if (x + off) % 8 > 4 else 'w'
        rows.append('K' + row + 'K')
    rows[-1] = 'K' * w
    return rows

DOOR = [
    "KKKKKKKKKKKK",
    "KeDDDDDDDDeK",
    "KDddddDdddDK",
    "KDddddDdddDK",
    "KDddddDdddDK",
    "KDddddDdddDK",
    "KDDDDDDDDDDK",
    "KDddddDdddDK",
    "KDddddDdddDK",
    "KDddddDdyyDK",
    "KDddddDdddDK",
    "KDddddDdddDK",
    "KDDDDDDDDDDK",
    "KDddddDdddDK",
    "KDddddDdddDK",
    "KDddddDdddDK",
    "KDddddDdddDK",
    "KDDDDDDDDDDK",
    "KKKKKKKKKKKK"]

WINDOW = [
    "KKKKKKKKKK",
    "KwwwwwwwwK",
    "KwZZwwZZwK",
    "KwZaKKaZwK"[:0] + "KwzaKwzaKK"[:0] + "KwzaVwzawK",
    "KwzzVwzzwK",
    "KwwwwwwwwK",
    "KwzzVwzzwK",
    "KwzzVwzzwK",
    "KwwwwwwwwK",
    "KKKKKKKKKK"]

SIGN_ANCHOR = [
    "KKKKKKKKKKKKKK",
    "KyyyyyyyyyyyyK",
    "KybbbbyybbbbyK",
    "KybbbybbybbbyK",
    "KybbbbyybbbbyK",
    "KybbyyyyyybbyK",
    "KybbbbyybbbbyK",
    "KybbbbyybbbbyK",
    "KybbbbyybbbbyK",
    "KyyybbyybbyyyK",
    "KybyybyybyybyK",
    "KybbyyyyyybbyK",
    "KyyyyyyyyyyyyK",
    "KKKKKKKKKKKKKK"]

SIGN_MUG = [
    "KKKKKKKKKKKKKK",
    "KyyyyyyyyyyyyK",
    "KyYYYYYYYYYYyK",
    "KyYbbwwwwbbYyK",
    "KyYbwwwwwwbYyK",
    "KyYbyyyyyyKKyK"[:0] + "KyYbyyyyyybYyK",
    "KyYbyYyyyyyyYK"[:0] + "KyYbyyyyyyyyyK",
    "KyYbyyyyyybyyK",
    "KyYbyyyyyyyyyK",
    "KyYbyyyyyybYyK",
    "KyYbYYYYYYbYyK",
    "KyYbbbbbbbbYyK",
    "KyYYYYYYYYYYyK",
    "KKKKKKKKKKKKKK"]

def building(tiles_w, roof_rows, sign, roof_cols):
    W = tiles_w * 16; H = 80
    im = Image.new('RGBA', (W + 6, H + 4), (0, 0, 0, 0))
    # cast shadow on the ground (right and below), drawn first
    sh = Image.new('RGBA', (W + 6, H + 4), (0, 0, 0, 0))
    for y in range(8, H + 4):
        for x in range(W - 2, W + 6):
            sh.putpixel((x, y), (0, 0, 0, 72))
    im.alpha_composite(sh)
    wy = roof_rows - 2
    body = img(wall(W - 4, H - wy))
    im.alpha_composite(body, (2, wy))
    # quoins: alternating darker corner stones
    for y in range(wy + 1, H - 1):
        band = (y - wy) // 4 % 2
        for x in ([3, 4, 5, 6] if band else [3, 4, 5]) + ([W - 4, W - 5, W - 6, W - 7] if band else [W - 4, W - 5, W - 6]):
            if (y - wy) % 4 != 3:
                im.putpixel((x, y), P['v'] + (255,))
    # foundation course
    for x in range(3, W - 3):
        im.putpixel((x, H - 4), P['K'] + (255,))
        for y in (H - 3, H - 2):
            im.putpixel((x, y), P['V' if x % 6 else 'u'] + (255,))
    # roof with overhang and dark underside
    im.alpha_composite(img(roof(W, roof_rows, *roof_cols)), (0, 0))
    for x in range(3, W - 3):
        im.putpixel((x, roof_rows), P['u'] + (255,))
        im.putpixel((x, roof_rows + 1), P['V'] + (255,))
    # ridge highlight
    for x in range(1, W - 1):
        im.putpixel((x, 1), P[roof_cols[0]] + (255,))
    # door in a stone frame with a step
    dx = W // 2 - 6
    for y in range(H - len(DOOR) - 2, H - 3):
        for x in range(dx - 2, dx + 14):
            im.putpixel((x, y), P['V'] + (255,))
    im.alpha_composite(img(DOOR), (dx, H - 3 - len(DOOR)))
    for x in range(dx - 3, dx + 15):
        im.putpixel((x, H - 3), P['M'] + (255,)); im.putpixel((x, H - 2), P['k'] + (255,)); im.putpixel((x, H - 1), P['K'] + (255,))
    im.alpha_composite(img(WINDOW), (10, roof_rows + 10))
    im.alpha_composite(img(WINDOW), (W - 20, roof_rows + 10))
    im.alpha_composite(img(sign), (W // 2 - 7, roof_rows - 12))
    return im

# ---------------------------------------------------------------- props
BARREL = [
    "...KKKKKKKK.....",
    "..KdddDDdddK....",
    ".KDdddddddDDK...",
    ".KYYYYYYYYYYK...",
    ".KdddddddddDK...",
    ".KdddddddddDK...",
    ".KdddddddddDK...",
    ".KYYYYYYYYYYK...",
    ".KDdddddddDDK...",
    "..KDDDDDDDDK....",
    "...KKKKKKKK....."]
CRATE = [
    "KKKKKKKKKKKK",
    "KdddddddddDK",
    "KdDDDDDDDDdK",
    "KdDdddddDDdK",
    "KdDdDddDdDdK",
    "KdDddDDddDdK",
    "KdDddDDddDdK",
    "KdDdDddDdDdK",
    "KdDdddddDDdK",
    "KdDDDDDDDDdK",
    "KDDDDDDDDDDK",
    "KKKKKKKKKKKK"]
BOLLARD = [
    ".KKKKKK.",
    "KuVVVVuK",
    "KuuuuuuK",
    ".KuVuuK.",
    ".KuVuuK.",
    ".KuVuuK.",
    "KKKKKKKK"]
FLOWERS = [
    ".f..F..f..f.F..",
    "fFftfFtfFftfFf.",
    "tftFtftfttFtft.",
    "KKKKKKKKKKKKKKK",
    "KdddddddddddddK",
    "KDDDDDDDDDDDDDK",
    "KKKKKKKKKKKKKKK"]
TREE = [
    "......KKKKK.....",
    "....KKtttttKK...",
    "...KtGGtttttqK..",
    "..KtGGttttttqqK.",
    ".KtGGttttttttqK.",
    ".KtGtttttttttqqK",
    "KttttttGGttttqqK",
    "KtttttGGttttqqqK",
    "KqttttttttttqqqK",
    ".KqqttttttqqqqK.",
    ".KqqqqttqqqqqqK.",
    "..KKqqqqqqqqKK..",
    "....KKKDDKKK....",
    "......KDdK......",
    "......KDdK......",
    ".....KKDdKK.....",
    "....qqKKKKqq...."]
STALL = [
    "KKKKKKKKKKKKKKKKKKKKKKKK",
    "KwwwfffwwwfffwwwfffwwwfK",
    "KwwwfffwwwfffwwwfffwwwfK",
    "KvvvFFFvvvFFFvvvFFFvvvFK",
    ".KwK.KfK.KwK.KfK.KwK.KK.",
    "..K...K...K...K...K...K.",
    ".KD..................DK.",
    ".KD..................DK.",
    ".KD..................DK.",
    "KKKKKKKKKKKKKKKKKKKKKKKK",
    "KtGtKfFfKyYyKtGtKfFfKyYK",
    "KGttKFffKYyyKGttKFffKYyK",
    "KKKKKKKKKKKKKKKKKKKKKKKK",
    "KdddddddddddddddddddddDK",
    "KDDDDDDDDDDDDDDDDDDDDDDK",
    "KKKKKKKKKKKKKKKKKKKKKKKK"]

# ---------------------------------------------------------------- captain (16x24)
HEAD_FRONT = [
    ".....KKKKKK.....",
    "...KKhhhhHHKK...",
    "..KhhhhhhHHHHK..",
    ".KhhhHhhhhHHHjK.",
    ".KhhHhhhhhhHHjK.",
    ".KhHHhhHhhhhHjK.",
    ".KHHssHHssHsHjK.",
    ".KHsssssssssHjK.",
    ".KHsKsssssKsjK..",
    "..KsKsssssKsK...",
    "..KSsssssssSK...",
    "...KSssSSsSK....",
    "....KKKKKKK....."]
BODY_FRONT = [
    "...KBWyWWyWBK...",
    "..KBBBWyyWBBBK..",
    ".KBBKBByyBBKBBK.",
    ".KBBKBBBBBBKBBK.",
    ".KssKyyyyyyKssK.",
    "..KKKBBLLBBKKK..",
    "....KBBKKBBK...."]
LEGS_FRONT = {
    0: ["....KLLKKLLK....",
        "....KLLKKLLK....",
        "...KeeDKKDeeK...",
        "...KKKK..KKKK..."],
    1: ["....KLLKKLLK....",
        "....KLLK.KLLK...",
        "...KeeDK.KKKK...",
        "...KKKK........."],
    2: ["....KLLKKLLK....",
        "...KLLK.KLLK....",
        "...KKKK.KDeeK...",
        ".........KKKK..."],
}
HEAD_BACK = [
    ".....KKKKKK.....",
    "...KKhhhhHHKK...",
    "..KhhhhhhHHHHK..",
    ".KhhhHhhhhHHHjK.",
    ".KhhHhhhhhhHHjK.",
    ".KhHHhhHhhhhHjK.",
    ".KHHhhHHhhHHHjK.",
    ".KHHHhHHHhHHjjK.",
    ".KjHHHHHHHHjjjK.",
    "..KjjHHHHHjjjK..",
    "..KSjjjjjjjjSK..",
    "...KSSSSSSSSK...",
    "....KKKKKKKK...."]
BODY_BACK = [
    "...KBBBBBBBBK...",
    "..KBBBBLLBBBBK..",
    ".KBBKBBLLBBKBBK.",
    ".KBBKBBLLBBKBBK.",
    ".KssKyyyyyyKssK.",
    "..KKKBBLLBBKKK..",
    "....KBBKKBBK...."]
HEAD_SIDE = [
    ".....KKKKKK.....",
    "...KKhhhhHHKK...",
    "..KhhhhhhhHHHK..",
    ".KhhhhHhhhhHHjK.",
    ".KhhhHhhhhHHHjK.",
    "..KhhhssHhHHHjK.",
    "..KhssssshHHjjK.",
    "..KssssssHHHjK..",
    "..KsssKssHHjjK..",
    "..KSssKsssHjK...",
    "...KsssssSjK....",
    "...KKSssSSK.....",
    ".....KKKKK......"]
BODY_SIDE = [
    "....KBWyBBBK....",
    "...KBBWyBBBBK...",
    "...KBBKBBBBBK...",
    "...KBBKBBBBBK...",
    "...KyKssKyyyK...",
    "....KBKKBBLK....",
    "....KBBBBBBK...."]
LEGS_SIDE = {
    0: [".....KLLLLK.....",
        ".....KLLLLK.....",
        ".....KeeeDDK....",
        ".....KKKKKK....."],
    1: ["....KLLK.KLLK...",
        "...KLLK...KLLK..",
        "..KeeDK...KeeDK.",
        "..KKKK....KKKKK."],
    2: ["......KLLK......",
        ".....KLLLK......",
        ".....KeeDDK.....",
        ".....KKKKKK....."],
}

def captain_frame(head, body, legs, bob):
    rows = head + body + legs
    rows = ["." * 16] * (1 - bob) + rows + ["." * 16] * bob
    return check('captain', rows[:24], 16, 24)

def captain_atlas():
    # rows: down, up, right, left ; cols: idle, step A, idle, step B (walk cycle 0-1-0-2)
    atlas = Image.new('RGBA', (64, 96), (0, 0, 0, 0))
    sets = [(HEAD_FRONT, BODY_FRONT, LEGS_FRONT), (HEAD_BACK, BODY_BACK, LEGS_FRONT), (HEAD_SIDE, BODY_SIDE, LEGS_SIDE)]
    for r, (h, b, l) in enumerate(sets):
        for c, (leg, bob) in enumerate([(0, 0), (1, 1), (0, 0), (2, 1)]):
            atlas.alpha_composite(captain_frame(h, b, l[leg], bob), (c * 16, r * 24))
    right = atlas.crop((0, 48, 64, 72))
    for c in range(4):
        atlas.alpha_composite(right.crop((c*16, 0, c*16+16, 24)).transpose(Image.FLIP_LEFT_RIGHT), (c * 16, 72))
    return atlas

# ---------------------------------------------------------------- town proof scene
def town():
    T = 16; W, H = 16, 14
    im = Image.new('RGBA', (W*T, H*T))
    grid = [
        "GGGGGGGGGGGGGGGG",
        "GGGGGGGGGGGGGGGG",
        "GGGGGGGGGGGGGGGG",
        "GGGGGGGGGGGGGGGG",
        "GGGGGGGGGGGGGGGG",
        "GGGGGGGGGGGGGGGG",
        "GGcGGGGGGGGGGcGG",
        "cccccccccccccccc",
        "cccccccccccccccc",
        "cccccccccccccccc",
        "QQQQQQQQQQQQQQQQ",
        "~~~~~~~~~~~~~~~~",
        "~~~~~~~~~~~~~~~~",
        "~~~~~~~~~~~~~~~~"]
    for y, row in enumerate(grid):
        for x, ch in enumerate(row):
            tile = {'G': GRASS, 'c': COBBLE, 'Q': QUAY_TOP, '~': water(0)}[ch]
            im.alpha_composite(tile, (x*T, y*T))
    # paths from plaza to the doors
    for (x, y) in [(4, 6), (11, 6)]:
        im.alpha_composite(COBBLE, (x*T, y*T))
    blue = building(5, 30, SIGN_ANCHOR, ('R', 'r', 'n', 'N'))
    orange = building(5, 30, SIGN_MUG, ('O', 'o', 'p', 'P'))
    im.alpha_composite(blue, (14, 32))
    im.alpha_composite(orange, (142, 32))
    def tree(x, y):
        sh = Image.new('RGBA', (14, 4), (0, 0, 0, 72)); im.alpha_composite(sh, (x + 3, y + 14))
        im.alpha_composite(img(TREE), (x, y))
    for x, y in [(106, 30), (122, 48), (2, 6), (234, 8), (40, 2), (196, 4)]:
        tree(x, y)
    for x in (24, 68, 152, 196):
        im.alpha_composite(img(FLOWERS), (x, 105))
    im.alpha_composite(img(BARREL), (110, 98))
    im.alpha_composite(img(BARREL), (122, 102))
    im.alpha_composite(img(CRATE), (98, 104))
    im.alpha_composite(img(STALL), (220 - 4, 104))
    for x in (20, 84, 148, 212):
        im.alpha_composite(img(BOLLARD), (x, 158))
    return im

if __name__ == '__main__':
    t = town(); a = captain_atlas()
    t.save(OUT / 'town-proof-bg.png'); a.save(OUT / 'captain-atlas.png')
    scene = t.copy()
    scene.alpha_composite(a.crop((0, 0, 16, 24)), (120, 120))
    scene.save(OUT / 'town-proof.png')
    scene.resize((256*4, 224*4), Image.NEAREST).save(OUT / 'town-proof-x4.png')
    a.resize((64*6, 96*6), Image.NEAREST).save(OUT / 'captain-atlas-x6.png')
    print('ok')
