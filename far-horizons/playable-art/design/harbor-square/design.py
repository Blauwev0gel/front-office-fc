from PIL import Image
from pathlib import Path
import json
D=Path(__file__).resolve().parent
P=D.parent/'harbor-craft'
O=D.parent/'overworld-production'
R=D.parent/'sprite-refinement'
# New original square harbor: contrasting slate-roof customs post and a
# terracotta-roof warehouse on a shared stone platform with a left-hand dock.
# Based on our own source materials; no benchmark pixels used.
pal={'k':'212131','d':'51453e','s':'8c8980','p':'bdb9a8','f':'dedaca','w':'fff7dc','v':'9999bc','r':'90391b','o':'d45c21','t':'f58c31','h':'ffcd62','b':'244e91','c':'328edb','a':'75ddff','y':'976f37'}
def rgb(h):return tuple(round((int(h[i:i+2],16)>>3)*255/31) for i in (0,2,4))+(255,)
pal={k:rgb(v) for k,v in pal.items()}
rows=[
'ppppppppppppppps',
'pppkpppppprkppps',
'ppkfvkppprttkpps',
'pkfvvvkprthtokps',
'kffvvvvkrthttoks',
'kvvvvvvkrtottoks',
'pbcbcbkrtoooorks',
'pwwfvvkkrorrrrks',
'pwkkwvkpwwfwvvks',
'pwwfvvkpwkwkvvks',
'pskkksspwwkwvvks',
'psbbbbpskwwfkkss',
'psccacpssspssyys',
'pscaacpsppspsdys',
'psacccpsspsppsds',
'ssbbbbssssssssss',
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
