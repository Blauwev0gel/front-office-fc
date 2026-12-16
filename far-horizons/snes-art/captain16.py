"""Captain, hand-drawn at SNES size (16x24), design taken from our own AI sheet
(references/sprite-sheets/Retro RPG Sprite Reference Sheet.png, block 'Hero walk').
Rules: 16x24 cell, ~16 colours, near-black outline, head ~half the height,
4 directions x (idle, step A, idle, step B), left = mirrored right."""
from pathlib import Path
from PIL import Image
OUT = Path(__file__).parent
PAL = {
 'K': (32, 16, 24),
 '1': (248, 120, 80), '2': (224, 56, 32), '3': (144, 24, 24),          # hair light / mid / dark (AI sheet reds)
 's': (248, 208, 160), 't': (208, 144, 96),                             # skin
 'B': (64, 96, 224), 'b': (32, 48, 152),                                # coat / trousers blue
 'Y': (248, 200, 72), 'y': (192, 128, 32),                              # gold shoulders
 'W': (240, 240, 232), 'R': (200, 40, 40),                              # shirt, sash
 'o': (232, 152, 56), 'O': (152, 80, 24),                               # boots
}
FRONT_HEAD = [
 "....K.KKKK.K....",
 "...K1K1112K2K...",
 "..K11112222222K.",
 ".K1112222222223K",
 ".K1222222222233K",
 "K12232222232233K",
 "K2233s3ss33s233K",
 "K23sKsssssKss32K",
 "K23sKsssssKss32K",
 ".K3sKsssssKs3K..",
 "..K3ttsssstt3K..",
 "...KKttttttKK..."]
FRONT_BODY = [
 "..KYYBBWWBBYYK..",
 ".KsYBBBWWBBBYsK.",
 ".KsKBBBWWBBBKsK.",
 ".KssKRRRRRRKssK.",
 "..KKBBBBBBBBKK..",
 "...KBBBbbBBBK..."]
FRONT_LEGS = {
 'idle': ["...KbbbKKbbbK...", "...KbbbKKbbbK...", "...KoooKKoooK...", "...KOOOKKOOOK...", "....KKK..KKK....", "................"],
 'a':    ["...KbbbKKbbbK...", "...KbbbK.KbbK...", "...KoooK.KooK...", "...KOOOK.KKKK...", "....KKK.........", "................"],
 'b':    ["...KbbbKKbbbK...", "...KbbK.KbbbK...", "...KooK.KoooK...", "...KKKK.KOOOK...", ".........KKK....", "................"],
}
BACK_HEAD = [
 "....K.KKKK.K....",
 "...K1K1112K2K...",
 "..K11112222222K.",
 ".K1112222222223K",
 ".K1222222222233K",
 "K12232222232233K",
 "K22332223222333K",
 ".K2333233323333K",
 ".K3333333333333K",
 ".K3332333233333K",
 "..K33333333333K.",
 "...KKttttttKK..."]
BACK_BODY = [
 "..KYYBBBBBBYYK..",
 ".KsYBBBBBBBBYsK.",
 ".KsKBBBbbBBBKsK.",
 ".KssKRRRRRRKssK.",
 "..KKBBBBBBBBKK..",
 "...KBBBbbBBBK..."]
SIDE_HEAD = [
 ".....K.KKKK.....",
 "....K1K11122K...",
 "...K1111222222K.",
 "..K11222222222K.",
 ".K122222222222K.",
 ".K2222122222ssK.",
 ".K222232223sssK.",
 ".K22223222sKssK.",
 ".K32232223sKsssK",
 "..K3223ssssKsssK",
 "..K333tssssstK..",
 "...KK3tttttKK..."]
SIDE_BODY = [
 "....KYBBBBYK....",
 "...KBBBBBWBK....",
 "...KBBsKBBBK....",
 "...KRRssKRRK....",
 "....KBBBBBBK....",
 "....KBBBbbBK...."]
SIDE_LEGS = {
 'idle': ["....KbbbbbbK....", "....KbbKbbbK....", "....KooKoooK....", "....KOOKOOOOK...", ".....KK.KKKK....", "................"],
 'a':    ["...KbbbKbbbbK...", "..KbbbK..KbbbK..", "..KoooK..KoooK..", "..KOOOOK.KOOOOK.", "...KKKK...KKKK..", "................"],
 'b':    ["....KbbbbbbK....", "....KbbbbbK.....", "....KoooooK.....", "....KOOOOOOK....", ".....KKKKKK.....", "................"],
}
def frame(head, body, legs, bob=0):
    rows = head + body + legs
    assert len(rows) == 24 and all(len(r) == 16 for r in rows), [len(r) for r in rows]
    im = Image.new('RGBA', (16, 24), (0, 0, 0, 0))
    for y, r in enumerate(rows):
        for x, ch in enumerate(r):
            if ch in PAL and y + bob < 24: im.putpixel((x, y + bob - (1 if bob else 0) + (1 if bob else 0)), PAL[ch] + (255,))
    if bob:  # body lifts 1px on passing frames
        lifted = Image.new('RGBA', (16, 24), (0, 0, 0, 0)); lifted.alpha_composite(im.crop((0, 1, 16, 24)), (0, 0)); return lifted
    return im
def atlas():
    a = Image.new('RGBA', (64, 96), (0, 0, 0, 0))
    sets = [(FRONT_HEAD, FRONT_BODY, FRONT_LEGS), (BACK_HEAD, BACK_BODY, FRONT_LEGS), (SIDE_HEAD, SIDE_BODY, SIDE_LEGS)]
    for r, (hd, bd, lg) in enumerate(sets):       # rows: down, up, right
        for c, (k, bob) in enumerate([('idle', 0), ('a', 0), ('idle', 0), ('b', 0)]):
            a.alpha_composite(frame(hd, bd, lg[k], bob), (c * 16, r * 24))
    for c in range(4):                             # left = mirrored right
        a.alpha_composite(a.crop((c * 16, 48, c * 16 + 16, 72)).transpose(Image.FLIP_LEFT_RIGHT), (c * 16, 72))
    return a
if __name__ == '__main__':
    a = atlas(); a.save(OUT / 'captain16x24.png')
    a.resize((64 * 8, 96 * 8), Image.NEAREST).save(OUT / 'captain16x24-x8.png')
    print('ok')
