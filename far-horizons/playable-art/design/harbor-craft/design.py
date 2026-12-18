from PIL import Image
from pathlib import Path
import json
D=Path(__file__).resolve().parent
P=D.parent/'port-study'
O=D.parent/'overworld-production'
R=D.parent/'sprite-refinement'
# original source sea.png (160,54)-(193,86): central harbor tower,
# linked waterfront wings and prominent blue/gold customs banner.
# Native pixel clusters composed at 16x16, not a scaled image.
pal={'k':'201c28','d':'413a37','s':'88847b','p':'b9b5a0','f':'e2ddc7','w':'fff7de','v':'85859b','r':'743518','o':'bb5420','t':'ec8827','h':'ffd05a','b':'26368b','c':'337fbd','a':'64cbe3','y':'ffde63'}
def rgb(h):return tuple(round((int(h[i:i+2],16)>>3)*255/31) for i in (0,2,4))+(255,)
pal={k:rgb(v) for k,v in pal.items()}
rows=[
'..pppkhhkppp....',
'.ppsshtorkpspp..',
'.psskttorkpsspp.',
'.pkkkrrrkkkhksp.',
'pkhtokfwvkhhtokp',
'khtoorkwvktthork',
'kttorkfkvktttork',
'krookkwfvkroorrk',
'kwwfvkffvkwwfwvk',
'kwkkvkwkvkwfkvvk',
'kfwfvkkkvkwwfwvk',
'pskkkssspskbybkp',
'fpfsppfpsskyybkp',
'spspsspsscbbybsp',
'pdddddddcaaacpsp',
'.ssssssscacccss.',
]
assert len(rows)==16 and all(len(s)==16 for s in rows),[(i,len(s)) for i,s in enumerate(rows) if len(s)!=16]
im=Image.new('RGBA',(16,16))
for y,row in enumerate(rows):
 for x,k in enumerate(row):
  if k!='.':im.putpixel((x,y),pal[k])
im.save(D/'harbor.png')
atlas=Image.open(P/'landmarks.png').convert('RGBA');atlas.paste(im,(80,0));atlas.save(D/'landmarks.png')
co=Image.open(O/'coast-tiles.png').convert('RGBA')
ship=Image.open(R/'ship-east-study.png').convert('RGBA')
info=json.loads((O/'atlas.json').read_text())
for name in ['lisbon','gibraltar']:
 f=info['proofs'][name];scene=Image.new('RGBA',(256,224))
 for y,row in enumerate(f['metatiles'][0]):
  for x,t in enumerate(row):
   for j,i in enumerate(t):
    u=i%32*8;v=i//32*8;scene.paste(co.crop((u,v,u+8,v+8)),(x*16+j%2*8,y*16+j//2*8))
 for k,x,y in f['bg2']:
  s=atlas.crop((k*16,0,k*16+16,16));scene.paste(s,(x,y),s)
 _,x,y=f['ship'];scene.paste(ship,(x,y),ship)
 scene.convert('RGB').save(D/(name+'.png'))
manifest=json.loads((P/'manifest.json').read_text())
manifest['banks']['BG']['5']=[None]+[[round(c*31/255) for c in rgba[:3]] for rgba in pal.values()]
manifest['limitations']=['Only port marker redesigned; remaining terrain, town, UI and ship not newly approved. No runtime change.']
(D/'manifest.json').write_text(json.dumps(manifest,separators=(',',':')))
