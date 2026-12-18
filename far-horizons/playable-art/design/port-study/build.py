from PIL import Image
from pathlib import Path
import json, sys
R=Path(__file__).resolve().parent
P=Path(sys.argv[1]) if len(sys.argv)>1 else R.parent/'sprite-refinement'
O=P.parent/'overworld-production'
# Original Far Horizons tower, terracotta warehouse, quay and anchor banner.
# Explicit native 16x16 pixels. No benchmark pixels sampled.
palette={
 'o':'25303a','d':'514536','s':'9c9278','p':'c5bca4','w':'f8edcf','m':'bcb6b0','g':'77737b',
 'r':'9f381d','t':'db6321','l':'ffb24a','b':'23548e','a':'51b7e8','h':'b5e5f7','k':'b7833b','y':'f7cf65'}
def rgb(h):return tuple(round((int(h[i:i+2],16)>>3)*255/31) for i in (0,2,4))+(255,)
palette={k:rgb(v) for k,v in palette.items()}
# Left foreground: white lighthouse with copper cap, right: broad gabled customs house.
# Light from upper-left, darker right planes, stone apron and a recessed blue berth.
rows=[
'.....oo.........',
'....olto........',
'...olttro.......',
'..oottrroo......',
'...wbmgo...oo...',
'...wwmgo..olto..',
'...womgo.olttro.',
'..owwmgo oltttro'.replace(' ','o'),
'.sowwmgoottrrroo',
'.powomgohwwmmgop',
'.powwmgoowwmogop',
'.powmmgoowwmwgop',
'.pssoooookooooop',
'.psspsskkbaaahsp',
'.pssspskkbahabsp',
'..sssssskbbaab..'
]
assert len(rows)==16 and all(len(s)==16 for s in rows),[(i,len(s),s) for i,s in enumerate(rows) if len(s)!=16]
im=Image.new('RGBA',(16,16))
for y,row in enumerate(rows):
 for x,k in enumerate(row):
  if k!='.':im.putpixel((x,y),palette[k])
im.save(R/'port.png')
old=Image.open(P/'landmarks.png').convert('RGBA').crop((80,0,96,16))
old.save(R/'previous-port.png')
atlas=Image.open(P/'landmarks.png').convert('RGBA');atlas.paste(im,(80,0));atlas.save(R/'landmarks.png')
# Redraw the existing map's layered composition, with ONLY the port tile changed.
info=json.loads((O/'atlas.json').read_text())
co=Image.open(O/'coast-tiles.png').convert('RGBA')
ship=Image.open(P/'ship-east-study.png').convert('RGBA')
for name in ['lisbon','gibraltar']:
 f=info['proofs'][name];scene=Image.new('RGBA',(256,224))
 for y,row in enumerate(f['metatiles'][0]):
  for x,t in enumerate(row):
   for j,i in enumerate(t):
    u=i%32*8;v=i//32*8;scene.paste(co.crop((u,v,u+8,v+8)),(x*16+j%2*8,y*16+j//2*8))
 for k,x,y in f['bg2']:
  s=atlas.crop((k*16,0,k*16+16,16));scene.paste(s,(x,y),s)
 _,x,y=f['ship'];scene.paste(ship,(x,y),ship)
 scene.convert('RGB').save(R/(name+'.png'))
m=json.loads((P/'manifest.json').read_text())
m['banks']['BG']['5']=[None]+[[round(v*31/255) for v in c[:3]] for c in palette.values()]
for e in m['assets']:
 if e['file']=='ship-east-study.png':e['file']='../sprite-refinement/ship-east-study.png'
m['proof']['world']='lisbon.png'
m['limitations']=['Only port marker is new; other sprites and prior town/UI remain unapproved. No runtime change.']
(R/'manifest.json').write_text(json.dumps(m,separators=(',',':')))
assert len(set(im.getdata())-{(0,0,0,0)})<=15
