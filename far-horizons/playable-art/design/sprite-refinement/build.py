from PIL import Image, ImageDraw
from pathlib import Path
import json, sys
R=Path(__file__).resolve().parent
P=Path(sys.argv[1]) if len(sys.argv)>1 else R.parent/'overworld-production'
# Original Far Horizons silhouettes, redrawn pixel-by-pixel rather than reduced.
# Each palette channel is RGB555; no blending or stochastic pixels.
def pal(s):
 return {k:tuple(round((int(c[i:i+2],16)>>3)*255/31) for i in (0,2,4))+(255,) for k,c in (v.split(':') for v in s.split())}
tree=pal('o:182b19 d:284b1b m:357623 g:4ba82e l:77c744 h:a7dc67 b:54341d t:946029 c:c7944c')
rock=pal('o:392b1c d:61431f m:8f652e g:b38b43 l:d8b65e h:f4d68d v:3e6927 s:68a238')
port=pal('o:23242a d:51483d s:807b6b w:c9c5ab h:f4edd2 r:9c4020 t:dd772c l:f5af57 b:345c8b a:79b9e0 k:79502c y:cf9d50')
ship=pal('o:121e2d d:55341e b:8b4924 t:c17838 g:edb45d h:fff0cc w:d8d3be s:9aacc0 n:47618b r:b52f28 f:f05b31')
def sprite(rows,p):
 assert len(rows)==16 and all(len(s)==16 for s in rows),[(i,len(s),s) for i,s in enumerate(rows) if len(s)!=16]
 im=Image.new('RGBA',(16,16))
 for y,row in enumerate(rows):
  for x,k in enumerate(row):
   if k!='.':im.putpixel((x,y),p[k])
 return im
def frame(s,p): return sprite(s.strip().splitlines(),p)
# Two crowns, separated light and shade faces, exposed trunk pixels.
trees=frame("""
................
...ooo....ooo...
..olhgo..olhgo..
.olgghdo.ogglgo.
.oghggdo.ogggdo.
.oggmddo.oghmdo.
..ogddo..ogmdo..
..olhgo..olhgo..
.olgghdo.ogglgo.
.oggmddo.oggmdo.
..ogddo..ogmdo..
...bto....bto...
...bco....bco...
...bto....bto...
..ooboo..ooboo..
................
""",tree)
broad=frame("""
................
...ooo..........
..olhgo...ooo...
.olhhgdo.olhgo..
olgglggdoglhgdo.
oggggmdooghggdo.
ogggmddoogggmdo.
.ogddoo.oggmddo.
..obto...ogddo..
..obco....bto...
..obto....bco...
..obto....bto...
.oooboo...bto...
.........ooboo..
................
................
""",tree)
pine=frame("""
................
...o.......o....
..olo.....olo...
..ogo.....ogo...
.olhgdo..olhgdo.
.ogdddo..ogdddo.
..ogo.....ogo...
olhggmdoohhggmdo
ogggmddooggmdddo
.ogodo...ogodo..
olhggmdoohgggmdo
ogggmddooggmdddo
.oooboo..oooboo.
...bto.....bto..
..obcoo...obcoo.
................
""",tree)
# Hand-shaped low hill silhouettes, coherent illuminated left slope and dark right face.
hill=frame("""
................
................
......oo........
.....ohlmo......
....ohlmgdo.....
....ohlgmdo.....
...olhggmddo....
...olhmgmddo....
..ohlgmdmddo....
..ollgmdodmdo...
.ohlgmddohlgmdo.
.ollgmdohlgdddo.
.ogmmddooggdmdo.
..ooddooodddo...
....oo...ooo....
................
""",rock)
ridge=frame("""
................
................
....oo....oo....
...ohlo..ohlo...
..ohlmdoohhmoo..
..olmgdoohlmddo.
.ohlgmdoohlgmdo.
.ollgmddolmgmdo.
ohhggmmddohgmddo
ollmgmddoolmgddo
olgmmddooolgmddo
.ogmddoo.ogmddo.
..oddor...oddoo.
...ooo.....ooo..
................
................
""".replace('r','o'),rock)
# Own original town design: terracotta warehouse and white watchtower, blue quay.
harbor=frame("""
................
....o...........
...oto..........
...olo....oo....
..ottto..otto...
..otllo.otllto..
.oolloootttttto.
.ovwwoowooooooo.
.oswhoowwshwwo..
.oswwoowwsowwo..
.osowoowwsowwo..
.osowoowwsoowo..
.ooooooyyyyyyo..
..kykkkyakkako..
..oookkabaakoo..
......ooooo.....
""".replace('v','h'),port)
# A compact ship, drawn for the reference scale rather than cropped down.
vessel=frame("""
................
.......orr......
.......of.......
......ooo..o....
.....ohsno.oo...
....ohhwsnoohso.
....ohhwsnohwso.
...ohhhwsnohwso.
...ooowwnoonooo.
..o..ooboo.o....
.oooooooboooooo.
.otggttggttggto.
..obtttttttbbo..
...odbbbbbbdo...
....oooodooo....
................
""",ship)
objects=[trees,broad,pine,hill,ridge,harbor]
old=Image.open(P/'landmarks.png').convert('RGBA')
atlas=Image.new('RGBA',(128,16))
for i,s in enumerate(objects):atlas.paste(s,(i*16,0))
atlas.paste(old.crop((96,0,128,16)),(96,0))
atlas.save(R/'landmarks.png')
vessel.save(R/'ship-east-study.png')
# Proof uses the exact previous map and background tiles, not a fabricated level.
a=json.loads((P/'atlas.json').read_text()); co=Image.open(P/'coast-tiles.png').convert('RGBA')
def proof(name):
 info=a['proofs'][name]; scene=Image.new('RGBA',(256,224))
 for y,row in enumerate(info['metatiles'][0]):
  for x,t in enumerate(row):
   for j,i in enumerate(t):
    u=i%32*8; v=i//32*8;scene.paste(co.crop((u,v,u+8,v+8)),(x*16+j%2*8,y*16+j//2*8))
 for k,x,y in info['bg2']:
  s=atlas.crop((k*16,0,k*16+16,16));scene.paste(s,(x,y),s)
 _,x,y=info['ship'];scene.paste(vessel,(x,y),vessel)
 scene.convert('RGB').save(R/(name+'.png'))
proof('lisbon');proof('gibraltar')
for i,p in enumerate([tree,tree,tree,rock,rock,port,ship]):
 s=(objects+[vessel])[i]; q=set(s.getdata())-{(0,0,0,0)}
 assert q<=set(p.values()) and len(q)<=15
print('PASS: 7 native 16x16 handmade samples, binary alpha, RGB555 palettes.')
# Validate with the existing project manifest: inherited coast/UI/town, new landmark
# banks and a single study frame; unchanged original ships remain out of this study.
m=json.loads((P/'manifest.json').read_text())
def asbank(p):
 c=[[round(v*31/255) for v in rgba[:3]] for rgba in p.values()]
 return [None]+c+[None]*(15-len(c))
m['banks']['BG'].update({'3':asbank(tree),'4':asbank(rock),'5':asbank(port)})
m['banks']['OBJ']['1']=asbank(ship)
m['assets']=[e for e in m['assets'] if e['layer']!='OBJ']
for e in m['assets']:
 if e['file']=='coast-tiles.png': e['file']='../overworld-production/coast-tiles.png'
m['assets'].append({'name':'ship-study','file':'ship-east-study.png','layer':'OBJ','kind':'ship','bank':'1','rect':[0,0,16,16],'anchor':[8,15]})
m['proof']['world']='lisbon.png'
m['limitations']=['One ship direction only; previous town and UI are unchanged. No runtime change.']
(R/'manifest.json').write_text(json.dumps(m,separators=(',',':')))
