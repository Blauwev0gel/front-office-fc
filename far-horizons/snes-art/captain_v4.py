"""Captain v4 (front idle). Template: our AI sheet sampled on its own pixel grid
(Retro RPG Sprite Reference Sheet.png, 'Hero walk' down/idle, pitch 3.25 px), then
redrawn pixel by pixel to SNES rules: <=15 colours + transparent... (per material ramps,
hue-shifted), selective outline, light from upper left, readable face (eyes, nose, mouth)."""
from pathlib import Path
from PIL import Image
OUT = Path(__file__).parent
P = {
 'A': (255, 168, 112), 'B': (240, 96, 56), 'C': (208, 48, 40), 'D': (144, 24, 40), 'E': (72, 16, 32),
 's': (255, 224, 184), 't': (240, 176, 128), 'u': (192, 112, 80), 'U': (104, 48, 40),
 'k': (32, 16, 40), 'w': (255, 255, 255),
 'L': (112, 152, 255), 'M': (64, 96, 224), 'N': (40, 48, 160), 'O': (24, 24, 88),
 'G': (255, 232, 128), 'H': (232, 168, 56), 'I': (152, 88, 32),
 'R': (224, 56, 56), 'S': (136, 24, 40), 'W': (240, 240, 248), 'X': (168, 168, 200),
 'P': (216, 144, 72), 'Q': (152, 88, 40), 'Z': (72, 36, 24),
}
FRONT = [
 "................",
 "......E.EE.E....",
 "....EEBEBBEBE...",
 "...EBABBBBCBCE..",
 "..EBAABBBBCCCDE.",
 ".EBAABBBBBBCCDE.",
 ".EBABBBCBBCCDCDE",
 "EBBBBCCBBCCDDCDE",
 "EBBCCsCCCsCCDDDE",
 ".ECDsCsCCsCstCDE",
 ".EDCswssCswstDE.",
 ".EDCsksssskstDE.",
 ".EDtskssssksuDE.",
 ".EDtssssutssuDE.",
 "..EUtssUUsstuE..",
 "...EUttttttuUE..",
 "..IGHOUuuUOHGI..",
 ".IGHHLMWWMNNHHI.",
 ".UsIOLMWXMNNOIu.",
 ".UstOLMHXMNNOuU.",
 ".UtuOLMWXMNNOuU.",
 ".UUUOSRRRRRSOUU.",
 "....ONMMMNNNO...",
 "....OMLNONNO....",
 "....OMMOONNO....",
 "...ZPPQZZPQQZ...",
 "...ZPQQZZQQQZ...",
 "....ZZZ..ZZZ...."]
assert len(FRONT) == 28 and all(len(r) == 16 for r in FRONT), [len(r) for r in FRONT]
used = {ch for r in FRONT for ch in r if ch != '.'}
im = Image.new('RGBA', (16, 28), (0, 0, 0, 0))
for y, r in enumerate(FRONT):
    for x, ch in enumerate(r):
        if ch in P: im.putpixel((x, y), P[ch] + (255,))
im.save(OUT / 'captain_v4_front.png')
src = Image.open(OUT.parent / 'references/sprite-sheets/Retro RPG Sprite Reference Sheet.png').convert('RGB').crop((150, 112, 234, 216))
k = 12
c = Image.new('RGB', (84 * 4 + 20 + 16 * k + 20 + 96, 28 * k), (25, 24, 32))
c.paste(src.resize((84 * 4, 104 * 4), Image.NEAREST).crop((0, 0, 336, 28 * k)), (0, 0))
big = im.resize((16 * k, 28 * k), Image.NEAREST); c.paste(big, (356, 0), big)
g = Image.new('RGB', (96, 28 * 3 + 24), (104, 176, 64)); sm = im.resize((48, 84), Image.NEAREST); g.paste(sm, (24, 12), sm)
c.paste(g, (356 + 16 * k + 20, 0))
c.save(OUT / 'captain_v4_vs_ai.png'); print('ok, colours used:', len(used))
