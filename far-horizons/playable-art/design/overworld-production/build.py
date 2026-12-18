from pathlib import Path
from PIL import Image, ImageDraw
import numpy as np, json, hashlib
from scipy.ndimage import binary_opening,binary_closing,distance_transform_edt
R=Path(__file__).resolve().parent; P=R.parent
import sys
if len(sys.argv)>1:
 P=Path(sys.argv[1]).resolve()
N=Image.Resampling.NEAREST
def rgb(h):return tuple(round((int(h[i:i+2],16)>>3)*255/31) for i in (0,2,4))
def colors(s):return [rgb(x) for x in s.split()]
sea=colors('29498c 3159a5 396bbd 73c5ef')
grass=colors('245b20 398b29 49a832 72bd42')
edge=colors('283a22 947033')
sand=colors('79653a a38b44 cbad56 e4cb78')
terrain=sea+grass+edge+sand
forest=colors('16311b 21491e 326528 45852d 5aa736 82c54b 9cce58 4a321c 805523 b38739 d7ad58')
ridge=colors('2b261e 4a3421 694824 93652d c18c47 e0b16a f4d79a 4c792e 6da43c 8eBC53')
portpal=colors('202126 42342a 6c4c2a 9d6a31 ce943e f0c76a f5e7bf c9bdb0 8a8980 4b536e 3f6d9c 79b7de a64b27 d97d36 553d2d')
shipbank=json.load(open(P/'source-native/manifest.json'))['banks']['OBJ']['0']
shippal=[tuple(round(v*255/31) for v in c) for c in shipbank[1:] if c]
def img(a):return Image.fromarray(np.asarray(a,dtype=np.uint8))
def quant(a,pal):
 a=np.asarray(a.convert('RGBA')); v=a[:,:,:3].astype('int32'); p=np.array(pal,dtype='int32')
 idx=((v[:,:,None,:]-p[None,None,:,:])**2).sum(3).argmin(2)
 return img(np.concatenate([p[idx],np.where(a[:,:,3:]>127,255,0)],axis=2))
def indexed_patch(a,pal,thresholds):
 a=np.array(a.convert('RGB')).astype(float); l=a@np.array([.2126,.7152,.0722]);return np.asarray(pal)[np.digitize(l,np.quantile(l,thresholds))]
orig=Image.open(P/'source/sea.png')
# 16x16 continuous sample; motion is a cyclic pixel shift, not generated noise.
water=indexed_patch(orig.crop((32,80,48,96)),sea[:3],[.22,.81])
old=Image.open(P/'quality/regional-refined.png').convert('RGBA')
meadow=indexed_patch(old.crop((64,0,80,16)),grass,[.17,.57,.89])
poster=Image.open(P/'source/Far Horizons SNES Sprite Reference Sheet.png')
desert=indexed_patch(poster.crop((408,771,470,833)).resize((16,16),N),sand,[.18,.56,.91])
# One logical metatile is 4 hardware tiles. Each hardware cell takes the 3x3 neighbour mask.
# Round 2px corners without changing collision data; exact local support <=7px.
st=np.array([[0,1,0],[1,1,1],[0,1,0]],bool)
def surface(grid,phase,offset=(0,0)):
 mask=np.repeat(np.repeat(grid,8,0),8,1)
 land=binary_closing(binary_opening(mask,st),st)
 # avoid border effects by using padding outside sampled/cropped target
 h,w=land.shape; yy,xx=np.indices((h,w)); xx+=offset[0];yy+=offset[1]
 base=water[(yy)%16,(xx+phase)%16].copy()
 base[land]=meadow[yy[land]%16,xx[land]%16]
 dwater=distance_transform_edt(~land); dland=distance_transform_edt(land)
 if land.any():
  foam=(~land)&(dwater<=2.3)
  base[foam]=sea[2]
  crests=foam&(dwater<=1.42)&(water[yy%16,(xx+phase)%16,2]>sea[0][2])
  base[crests]=sea[3]
 if (~land).any():
  boundary=land&(dland<=1.42)
  base[boundary]=edge[0]
  rock=land&(dland>1.42)&(dland<=2.3)&((xx+2*yy)%8<2)
  base[rock]=edge[1]
 return np.uint8(base)
tiles=[]; lookup=[]; dedup={}
def register(a):
 key=a.tobytes()
 if key not in dedup:dedup[key]=len(tiles);tiles.append(a.copy())
 return dedup[key]
for phase in range(3):
 phases=[]
 for q in range(4):
  ids=[]
  for mask in range(512):
   g=np.array([(mask>>i)&1 for i in range(9)],bool).reshape(3,3)
   # edge padding extends outer neighbour value; central tile is the only exported region.
   a=surface(np.pad(g,2,mode='edge'),phase,((q%2)*8+8,(q//2)*8+8))[24:32,24:32]
   ids.append(register(a))
  phases.append(ids)
 lookup.append(phases)
# 8x8 aligned indexed sheet RGB555; all tiles share one 15-slot palette.
cols=32
atlas=Image.new('RGBA',(cols*8,((len(tiles)+cols-1)//cols)*8))
for i,a in enumerate(tiles):atlas.paste(img(a),(i%cols*8,i//cols*8))
atlas.save(R/'coast-tiles.png')
def mask_at(g,x,y):return sum(int(g[y+dy,x+dx])<<((dy+1)*3+dx+1) for dy in (-1,0,1) for dx in (-1,0,1))
def compose(g,phase,x0,y0,w,h):
 a=np.zeros((h*8,w*8,3),np.uint8); ids=[]
 for y in range(h):
  row=[]
  for x in range(w):
   q=((y+y0)%2)*2+(x+x0)%2; idx=lookup[phase][q][mask_at(g,x+x0,y+y0)]
   a[y*8:y*8+8,x*8:x*8+8]=tiles[idx];row.append(idx)
  ids.append(row)
 return a,ids
# A full rendering against the same source mask must match every atlas tile pixel.
rng=np.random.default_rng(31)
for phase in range(3):
 g=rng.random((20,22))>.5
 a,_=compose(g,phase,4,4,14,12)
 b=surface(g,phase)[32:128,32:144]
 # comparison across all tile seams; corner rounding support may exceed a neighbor at most in outer pad,
 # exact support validation catches any mismatch.
 assert np.array_equal(a,b),f'seam mismatch {np.sum(a!=b)}'
# Isolate asset frames from the original poster / regional atlas.
def terrain_obj(box,palette,greenkey=False):
 a=old.crop(box)
 # Original ground patterns are not used for the isolated conifers below.
 if a.size!=(16,16):a=a.resize((16,16),N)
 return quant(a,palette)
objects=[]
# The poster's original conifers: three 8px-wide trees. Cut away only the
# original dark ground around the canopy/trunks; source RGB is retained then quantized.
trees=poster.crop((301,846,396,915)).resize((24,17),N).convert('RGBA')
for pair in [(0,1),(1,2),(0,2)]:
 frame=Image.new('RGBA',(16,16))
 for j,i in enumerate(pair):
  tree=trees.crop((i*8,1,i*8+8,17))
  mask=Image.new('L',(8,16)); d=ImageDraw.Draw(mask)
  d.polygon([(3,0),(5,0),(6,2),(6,4),(7,5),(6,7),(7,8),(7,10),(6,11),(5,11),(5,15),(2,15),(2,11),(0,11),(0,8),(1,6),(0,5),(2,3),(2,1)],fill=255)
  tree.putalpha(mask)
  frame.paste(tree,(j*8,0))
 objects.append(quant(frame,forest+grass))
for x,w,h in [(48,22,16),(80,24,17)]:
 objects.append(terrain_obj((x,16,x+w,16+h),ridge+grass))
objects.append(quant(old.crop((0,64,19,83)).resize((16,16),N),portpal))
objects.append(img(desert).convert('RGBA'))
fog=Image.new('RGBA',(16,16),rgb('d6c294')+(255,));objects.append(fog)
oa=Image.new('RGBA',(128,16))
for i,o in enumerate(objects):oa.paste(o,(i*16,0))
oa.save(R/'landmarks.png')
# Standard ship uses source silhouette uniform scale. Tall variant stays exactly source-native 16x24.
ss=quant(Image.open(P/'source-native/ships.png'),shippal)
ships=Image.new('RGBA',(128,32))
for r in range(2):
 for i in range(8):
  o=ss.crop((i*16,r*24,i*16+16,r*24+24)); o=o.crop(o.getbbox());o.thumbnail((14,15),N)
  frame=Image.new('RGBA',(16,16));frame.paste(o,((16-o.width)//2,15-o.height))
  ships.paste(frame,(i*16,r*16))
ships.save(R/'ships-16.png');ss.save(R/'ships-24.png')
# Source map geometry remains unchanged. Each art hardware cell represents 2x2 source navigation cells.
world=json.load(open(P/'quality/world-1523.json'))
nav=np.array([np.repeat(np.arange(len(row.split('.')))%2,[int(v,36) for v in row.split('.')]) for row in world['landRle'].split('/')],bool)
art=nav.reshape(nav.shape[0]//2,2,nav.shape[1]//2,2).sum((1,3))>=2
# Place landmark icons on nearest art land, while leaving docking coordinates unchanged.
def makeproof(name,cx,cy,heading):
 x0=int(cx//2)-16;y0=int(cy//2)-14
 x0-=x0%2;y0-=y0%2
 local=art[y0-2:y0+30,x0-2:x0+34]
 assert local.shape==(32,36)
 ports=[]
 for p in world['ports']:
  px=int((p['lon']+180)/.25)-x0;py=int((world['topLatitude']-p['lat'])/.25)-y0
  if not (0<=px<32 and 0<=py<28):continue
  cand=[((x-px)**2+(y-py)**2,x,y) for y in range(max(0,py-3),min(28,py+4)) for x in range(max(0,px-3),min(32,px+4)) if local[y+2,x+2]]
  if cand:
   _,x,y=min(cand);ports.append((p['name'],x*8+4,y*8+4))
 layers=[]
 for y in range(0,28,2):
  for x in range(0,32,2):
   if not local[y+2:y+4,x+2:x+4].all():continue
   px=x*8;py=y*8
   if any(abs(a-(px+8))<17 and abs(b-(py+8))<17 for _,a,b in ports):continue
   xx=(x+x0)/2;yy=(y+y0)/2
   n=np.sin(xx*.52+yy*.24)+np.cos(yy*.61-xx*.11)
   m=np.sin(xx*.23-yy*.53)+np.cos(xx*.31+yy*.42)
   if m>0.65:idx=3+(int(xx+yy)%2)
   elif n>-.45 and ((int(xx)*13+int(yy)*7)%11)>2:idx=int(xx+2*yy)%3
   else:continue
   layers.append([idx,px,py])
 for _,px,py in ports:layers.append([5,px-8,py-8])
 # choose nearby visible sea point; no claim about actual runtime state
 candidates=[((x-16)**2+(y-14)**2,x,y) for y in range(4,24) for x in range(4,28) if not local[y+1:y+4,x+1:x+4].any()]
 _,sx,sy=min(candidates)
 result={'metatiles':[],'bg2':layers,'ports':ports,'ship':[heading,sx*8-4,sy*8-8]}
 for phase in range(3):
  aa,ids=compose(local,phase,2,2,32,28); b=img(aa).convert('RGBA')
  for k,px,py in layers:
   o=objects[k];b.paste(o,(px,py),o)
  obj=ships.crop((heading*16,(phase%2)*16,heading*16+16,(phase%2)*16+16))
  b.paste(obj,(sx*8-4,sy*8-8),obj)
  b.convert('RGB').save(R/f'{name}-{phase}.png')
  result['metatiles'].append([[ [ids[y][x],ids[y][x+1],ids[y+1][x],ids[y+1][x+1]] for x in range(0,32,2)] for y in range(0,28,2)])
 return result
proofs={'lisbon':makeproof('lisbon',1365,347,0),'gibraltar':makeproof('gibraltar',1392,366,1)}
def bank(p):return [None]+[[round(c*31/255) for c in rgb] for rgb in p]+[None]*(15-len(p))
banks=[terrain,forest+grass,ridge+grass,portpal,[rgb('d6c294')]]
for p in banks:assert len(set(p))<=15
assets={'hardware_tile':[8,8],'metatile':[16,16],'viewport':[256,224],'tile_count':len(tiles),'columns':cols,'coast_lookup':lookup,'banks':[bank(p) for p in banks],'landmark_banks':[1,1,1,2,2,3,0,4],'ship_bank':shipbank,'proofs':proofs,'navigation_changed':False}
(R/'atlas.json').write_text(json.dumps(assets,separators=(',',':')))
# All source tiles and sprites verified against assigned banks at actual pixel level.
def check(im,p):
 a=np.array(im.convert('RGBA')); visible=a[:,:,3]>0
 assert set(map(tuple,a[:,:,:3][visible])).issubset(set(p))
 assert set(a[:,:,3].flat)<={0,255}
check(atlas,terrain)
for i,o in enumerate(objects):check(o,banks[assets['landmark_banks'][i]])
check(ships,shippal);check(ss,shippal)
print('PASS',len(tiles),'unique hardware tiles; 6144 mask/phase/quadrant mappings; exact seam reconstruction; RGB555 palettes verified')
