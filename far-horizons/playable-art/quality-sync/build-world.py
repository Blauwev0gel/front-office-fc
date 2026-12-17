import json,math,collections
from pathlib import Path
from PIL import Image,ImageDraw
import numpy as np
P=Path(__file__).parent
W,H,T=2880,1256,1
D=8
TOP=82
# High-resolution rasterization followed by centre-sampling to preserve a
# consistent half-degree navigation cell (not political borders).
S=2; im=Image.new('1',(W*S,H*S),0);d=ImageDraw.Draw(im)
def xy(lon,lat):return ((lon+180)*D*S,(TOP-lat)*D*S)
a=json.loads((P/'land.geojson').read_text())
for f in a['features']:
 geom=f['geometry']; polys=geom['coordinates'] if geom['type']=='MultiPolygon' else [geom['coordinates']]
 for rings in polys:
  d.polygon([xy(*p[:2]) for p in rings[0]],fill=1)
  for ring in rings[1:]:d.polygon([xy(*p[:2]) for p in ring],fill=0)
grid=np.array(im,dtype=np.uint8)[S//2::S,S//2::S]
def cell(lon,lat):return (int((lon+180)*D)%W,max(0,min(H-1,int((TOP-lat)*D))))
def carve(coords,land=0):
 for (lon,lat),(lo,la) in zip(coords,coords[1:]):
  x,y=cell(lon,lat);X,Y=cell(lo,la);n=max(abs(X-x),abs(Y-y),1)
  # Four-connected raster line; intentional passable maritime chokepoints.
  prev=(x,y)
  for i in range(n+1):
   p=(round(x+(X-x)*i/n),round(y+(Y-y)*i/n))
   if p[0]!=prev[0] and p[1]!=prev[1]:grid[prev[1],p[0]]=land
   grid[p[1],p[0]]=land;prev=p
# Only true historical sea passage connections; no Suez/Panama canals.
carve([(-6.5,35.8),(-5.6,35.9),(-4.7,36.0)])
carve([(26.2,40.0),(27.0,40.6),(28.8,40.9),(29.1,41.1),(29.5,41.7),(30.0,42.0)])
carve([(11.3,55.4),(12.5,55.8),(12.6,56.5)])
carve([(43.1,12.6),(43.5,13.0),(42.7,14.7)])
carve([(55.7,25.3),(56.4,26.4),(57.4,25.8)])
carve([(98.0,5.0),(100.0,3.0),(101.2,2.2),(103.5,1.0),(104.5,1.8)])
# Verify natural land bridges and keep inland lakes out of navigation.
from scipy.ndimage import label
labels,n=label(grid==0)
sx,sy=cell(-35,25); connected={int(labels[sy,sx])}
# Merge water components across the international date line.
pairs={(int(a),int(b)) for a,b in zip(labels[:,0],labels[:,-1]) if a and b}
while True:
 nxt=connected|{a for a,b in pairs if b in connected}|{b for a,b in pairs if a in connected}
 if nxt==connected:break
 connected=nxt
sea=np.isin(labels,list(connected))
grid[~sea]=1
print('ocean connected cells',int(sea.sum()))
ports=[];used=set()
for line in (P/'ports.tsv').read_text().splitlines():
 name,lon,lat,realm,region,price=line.split('|');lon=float(lon);lat=float(lat)
 x,y=cell(lon,lat)
 # Unique roadsteads snapped to closest connected sea cell within a modest
 # search window, with recorded geographical error. Some river ports use
 # their coastal approach rather than silently cutting a river into a tile.
 c=[]
 for dy in range(-48,49):
  for dx in range(-48,49):
   nx=(x+dx)%W;ny=y+dy
   if 0<=ny<H and sea[ny,nx] and (nx,ny) not in used:
    dl=((nx+.5)/D-180-lon+180)%360-180;da=TOP-(ny+.5)/D-lat
    c.append((math.hypot(dl*math.cos(math.radians(lat)),da),nx,ny))
 if not c:raise ValueError(name)
 err,x2,y2=min(c);used.add((x2,y2))
 if err>1.75:print('approach offset',name,round(err,2))
 ports.append(dict(name=name,lon=lon,lat=lat,realm=realm,region=region,price=int(price),x=x2*T+T/2,y=y2*T+T/2,offsetDegrees=round(err,3)))
def rle(row):
 groups=[];v=0;c=0
 for p in row:
  if p==v:c+=1
  else:
   groups.append(c);c=1;v=int(p)
 groups.append(c)
 def b36(n):
  s='';digits='0123456789abcdefghijklmnopqrstuvwxyz'
  while n:s=digits[n%36]+s;n//=36
  return s or '0'
 return '.'.join(map(b36,groups))
r='/'.join(rle(row) for row in grid)
data={'year':1523,'width':W,'height':H,'tile':T,'topLatitude':TOP,'cellDegrees':0.125,'landRle':r,'ports':ports}
(P/'world-1523.json').write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
# visual overview of actual navigable mask and ports (no modern borders)
prev=Image.fromarray(np.where(grid[:,:,None]==1,np.array([94,143,86]),np.array([34,75,138])).astype('uint8'),'RGB');dr=ImageDraw.Draw(prev)
for p in ports: x=int(p['x']//T);y=int(p['y']//T);dr.point((x,y),fill=(255,210,95))
prev.resize((1440,628),Image.Resampling.NEAREST).save(P/'world-overview.png')
print('PASS',len(ports),'unique reachable ports',len({p['realm'] for p in ports}),'realm labels',len({p['region'] for p in ports}),'regions',W,H,len(r))
