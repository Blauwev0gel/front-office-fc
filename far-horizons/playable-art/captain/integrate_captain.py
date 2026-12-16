# Rebuild the captain atlas from the approved animation spec and embed it in the playable game.
# Usage (from the repository root): python3 far-horizons/playable-art/captain/integrate_captain.py
import base64, io, json, re, subprocess, sys
from pathlib import Path
from PIL import Image
here = Path(__file__).parent
src = here.parents[1] / 'references/approved-mockups/extracted/03-animation-spec.png'
raw = here / 'captain-spec-order.png'
subprocess.run([sys.executable, str(here / 'cut_captain.py'), str(src), str(raw), '4', 'majority', '0.3'], check=True)
spec = Image.open(raw)                      # rows as in the spec: down, left (West), right (Oost), up (Noord)
W, H = spec.width // 4, spec.height // 4
game = Image.new('RGBA', spec.size)         # rows as the game reads them: down, up, right, left
for dst, srcrow in enumerate([0, 3, 2, 1]):
    game.paste(spec.crop((0, srcrow*H, 4*W, (srcrow+1)*H)), (0, dst*H))
out = here / 'captainWalk.png'; game.save(out)
b64 = base64.b64encode(out.read_bytes()).decode()
html_path = here.parent / 'index.html'; html = html_path.read_text()
html, n1 = re.subn(r'"heroWalk":\["[A-Za-z0-9+/=]+"\]', '"heroWalk":["' + b64 + '"]', html)
old = "function drawHero(x,y){let f=heroFrame();actorSprite(art.heroWalk,f.row,f.col,x,y)}"
new = ("function drawHero(x,y){let f=heroFrame();"
       f"g.drawImage(art.heroWalk,f.col*{W},f.row*{H},{W},{H},Math.round(x)-{W//2},Math.round(y)-{H-1},{W},{H})}}"
       f" // Captain: 03-animation-spec.png, {W}x{H} cells, foot anchor bottom centre")
n2 = html.count(old); html = html.replace(old, new)
if n1 != 1 or (n2 != 1 and new not in html):
    sys.exit(f'integration failed: heroWalk={n1} drawHero={n2}')
html_path.write_text(html)
print('embedded', out, game.size, 'cell', W, H)
