from PIL import Image, ImageDraw
import numpy as np
from scipy.ndimage import label
from pathlib import Path
import json
P=Path(__file__).parent
sheet=Image.open(P.parent/'source/Far Horizons SNES Sprite Reference Sheet.png').convert('RGBA')
ship=Image.open(P/'shipref.png').convert('RGBA')
meta={}
def cut(name,src,b,z=2,transparent=False):
 p=src.crop(b);p=p.resize((p.width//z,p.height//z),Image.Resampling.NEAREST)
 if transparent:
  a=np.array(p);r,g,v=a[:,:,:3].astype(int).transpose(2,0,1);mask=(r<22)&(g<35)&(v<65)&(v>g+6)&(v>r+9)
  # Only remove poster background connected to the crop border; blue roof pixels remain.
  lab,n=label(mask);edge=set(lab[0])|set(lab[-1])|set(lab[:,0])|set(lab[:,-1]);edge.discard(0)
  a[np.isin(lab,list(edge)),3]=0;p=Image.fromarray(a)
 meta[name]={'source':'03-animation-spec.png' if src is ship else 'Far Horizons SNES Sprite Reference Sheet.png','box':b,'nearestScale':z,'size':p.size}
 return p
# Shared pixel-textures sampled at their own native apparent scale.
grass=cut('grass',sheet,(37,843,101,907),4)
stone=cut('stone',sheet,(553,767,617,831),2)
quay=cut('quay',sheet,(760,395,824,433),2)
# Opaque panelling crop; no new geometric buildings.
house=cut('house',sheet,(1204,561,1303,679),2,True)
palace=cut('palace',sheet,(1315,548,1414,679),2,True)
market=cut('market',sheet,(1430,560,1523,679),2,True)
tree=cut('town trees',sheet,(678,100,746,160),2)
# Copy original own scales sign onto original orange roof in market scene.
sign=cut('scales sign',sheet,(978,929,1023,976),3)
# source sign is bottom atlas, choose existing motif and replace only sign on roof
tavern=market.copy();market.paste(sign,(16,20))
# Original full 8-heading / 2-phase ship sources, ordered exactly to engine heading.
atlas=Image.new('RGBA',(176,48));order=[6,7,0,1,2,3,4,5]
for row in range(2):
 for heading,col in enumerate(order):
  l=686+col*102.6;r=686+(col+1)*102.6
  t=185+row*91;b=t+86
  box=(int(l)+4,int(t)+4,int(r)-4,int(b)-2)
  # Native artwork roughly 68–76 image px tall, sampled 4:1 like world tiles.
  p=cut(f'ship-{heading}-{row}',ship,box,4,True)
  a=np.array(p);r0,g0,b0=a[:,:,:3].astype(int).transpose(2,0,1)
  # Keep only contiguous ship/wake silhouette (remove remnants of grid and background).
  a[(r0<25)&(g0<35)&(b0<55),3]=0
  p=Image.fromarray(a);bounds=p.getbbox()
  if bounds:p=p.crop(bounds)
  assert p.width<=22 and p.height<=24,(heading,row,p.size)
  x=heading*22+(22-p.width)//2;y=row*24+23-p.height
  atlas.paste(p,(x,y),p)
  meta[f'ship-{heading}-{row}']['alphaBounds']=bounds
  meta[f'ship-{heading}-{row}']['atlasOffset']=[x,y]
atlas.save(P/'ship-art.png')
def tile(im,rect,tex):
 x0,y0,x1,y1=rect
 for y in range(y0,y1,tex.height):
  for x in range(x0,x1,tex.width):
   p=tex.crop((0,0,min(tex.width,x1-x),min(tex.height,y1-y)));im.paste(p,(x,y),p)
def place(im,sp,cx,bottom):
 x=cx-sp.width//2;y=bottom-sp.height;im.paste(sp,(x,y),sp)
def town():
 im=Image.new('RGBA',(256,224))
 tile(im,(0,0,256,203),grass)
 # simple cobbled paths from door to plaza; no new copied game layouts.
 tile(im,(0,120,256,160),stone)
 for box in [(12,0,36,120),(66,66,96,120),(160,48,190,120),(216,62,250,120),(0,160,256,184)]:
  tile(im,box,stone)
 # Original trees cropped as a single source landscape patch; keep out of walking routes.
 for x,y in [(0,0),(40,0),(98,0),(98,38),(215,0),(0,72)]:
  im.paste(tree,(x,y),tree)
 place(im,house,81,120);place(im,palace,175,93);place(im,market,233,120)
 tile(im,(0,184,256,205),quay)
 # water is drawn by existing runtime; this area is an opaque placeholder.
 tile(im,(0,205,256,224),quay)
 return im
def district():
 im=Image.new('RGBA',(256,224))
 tile(im,(0,0,256,224),grass)
 tile(im,(0,100,256,205),stone)
 tile(im,(115,205,142,224),stone)
 for x in (47,129,211):
  tile(im,(x-16,60,x+16,100),stone)
 place(im,tavern,47,98);place(im,palace,129,98);place(im,house,211,98)
 for x,y in [(0,0),(78,0),(160,0),(224,0)]:
  im.paste(tree,(x,y),tree)
 return im
town().save(P/'town-new.png');district().save(P/'district-new.png')
# low contrast fine-grained open water sample from own illustration, not commercial reference
sea=cut('ocean',sheet,(360,325,488,453),4)
sea.save(P/'water-new.png')
(P/'art-meta.json').write_text(json.dumps(meta,indent=2)+'\n')
