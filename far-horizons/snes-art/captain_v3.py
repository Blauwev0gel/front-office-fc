"""Captain v3: front idle, built with researched 16-bit techniques.
- 4-5 shade ramps per material with hue shift (lighter = warmer), light from upper left
- selective outline: each material outlined in its own darkest shade, not black
- hair in clumps, each with highlight and shadow side
Design: our own AI sheet (Retro RPG Sprite Reference Sheet.png, 'Hero walk')."""
from pathlib import Path
from PIL import Image
OUT = Path(__file__).parent
P = {
 # hair: highlight -> outline (hue shifts toward yellow when light, toward magenta when dark)
 'A': (255, 168, 112), 'B': (240, 96, 56), 'C': (208, 48, 40), 'D': (160, 32, 40), 'E': (88, 16, 40),
 # skin
 's': (255, 224, 184), 't': (232, 168, 120), 'u': (184, 112, 88), 'U': (112, 48, 48),
 'e': (48, 24, 56), 'w': (255, 255, 255),
 # coat blue
 'L': (128, 176, 255), 'M': (72, 112, 232), 'N': (48, 56, 168), 'O': (32, 24, 96),
 # gold
 'G': (255, 240, 144), 'H': (232, 176, 56), 'I': (160, 96, 32),
 # sash red, shirt
 'R': (232, 72, 64), 'S': (152, 24, 48), 'W': (248, 248, 240), 'X': (184, 184, 208),
 # boots
 'P': (232, 160, 80), 'Q': (168, 96, 40), 'Z': (88, 40, 32),
}
FRONT = [
 "......E.EE......",
 ".....EBEBBE.E...",
 "....EBABBCCEDE..",
 "...EBAABBCCCDE..",
 "..EBABBBCBCCDDE.",
 "..EBBCBBCCCDCDE.",
 "..EBCCsCCsCDDDE.",
 "..ECsssssstDE...",
 "..EDsesssetDE...",
 "..EDsesssetDE...",
 "...EUtsssuUE....",
 "...OGHUuUHIO....",
 "..OGHMLWXNHIO...",
 "..UsOLMWXNOuU...",
 "..UtOLMWXNOuU...",
 "..UuOSRRRSOuU...",
 "...UONMMNNOU....",
 "....ONMNNNO.....",
 "....ONMONNO.....",
 "....ONO.ONO.....",
 "...ZPPZ.ZPQZ....",
 "...ZPQZ.ZQQZ....",
 "....ZZ...ZZZ....",
 "................"]
FRONT = ['.' + r[:-1] for r in FRONT]
assert all(len(r) == 16 for r in FRONT) and len(FRONT) == 24, [len(r) for r in FRONT]
im = Image.new('RGBA', (16, 24), (0, 0, 0, 0))
for y, r in enumerate(FRONT):
    for x, ch in enumerate(r):
        if ch in P: im.putpixel((x, y), P[ch] + (255,))
im.save(OUT / 'captain_v3_front.png')
OUTNAME = 'captain_v3b_vs_ai.png'
ai = Image.open('/tmp/claude-0/s/111081052532/scratchpad/ai-captain-4dir.png').crop((0, 0, 256, 384))
k = 16
c = Image.new('RGB', (256 + 20 + 16 * k + 20 + 16 * 4 + 40, 384), (25, 24, 32))
c.paste(ai, (0, 0))
big = im.resize((16 * k, 24 * k), Image.NEAREST); c.paste(big, (276, 0), big)
grass = Image.new('RGB', (16 * 4 + 32, 24 * 4 + 32), (104, 176, 64)); sm = im.resize((64, 96), Image.NEAREST); grass.paste(sm, (16, 16), sm)
c.paste(grass, (276 + 16 * k + 20, 0))
c.save(OUT / OUTNAME); print('ok')
