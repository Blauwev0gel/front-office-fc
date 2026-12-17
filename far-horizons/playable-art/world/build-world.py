import json,math,collections
from pathlib import Path
from PIL import Image,ImageDraw
import numpy as np
P=Path(__file__).parent
W,H,T=720,314,4
TOP=82
# High-resolution rasterization followed by centre-sampling to preserve a
# consistent half-degree navigation cell (not political borders).
S=4; im=Image.new('1',(W*S,H*S),0);d=ImageDraw.Draw(im)
def xy(lon,lat):return ((lon+180)*2*S,(TOP-lat)*2*S)
a=json.loads((P/'land.geojson').read_text())
for f in a['features']:
 rings=f['geometry']['coordinates'];d.polygon([xy(*p) for p in rings[0]],fill=1)
 for ring in rings[1:]:d.polygon([xy(*p) for p in ring],fill=0)
grid=np.array(im,dtype=np.uint8)[S//2::S,S//2::S]
def cell(lon,lat):return (int((lon+180)*2)%W,max(0,min(H-1,int((TOP-lat)*2))))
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
def reach(start):
 seen={start};q=collections.deque([start])
 while q:
  x,y=q.popleft()
  for nx,ny in ((x-1,y),(x+1,y),(x,y-1),(x,y+1)):
   nx%=W
   if 0<=ny<H and grid[ny,nx]==0 and (nx,ny) not in seen:seen.add((nx,ny));q.append((nx,ny))
 return seen
sea=reach(cell(-35,25));print('ocean connected cells',len(sea))
# only ocean-connected cells; inland waterways/lakes are non-navigable.
for y in range(H):
 for x in range(W):
  if grid[y,x]==0 and (x,y) not in sea:grid[y,x]=1
ports=[];used=set()
for line in (P/'ports.tsv').read_text().splitlines():
 name,lon,lat,realm,region,price=line.split('|');lon=float(lon);lat=float(lat)
 x,y=cell(lon,lat)
 # Unique roadsteads snapped to closest connected sea cell within a modest
 # search window, with recorded geographical error. Some river ports use
 # their coastal approach rather than silently cutting a river into a tile.
 c=[]
 for dy in range(-12,13):
  for dx in range(-12,13):
   nx=(x+dx)%W;ny=y+dy
   if (nx,ny) in sea and (nx,ny) not in used:
    dl=((nx+.5)/2-180-lon+180)%360-180;da=TOP-(ny+.5)/2-lat
    c.append((math.hypot(dl*math.cos(math.radians(lat)),da),nx,ny))
 if not c:raise ValueError(name)
 err,x2,y2=min(c);used.add((x2,y2))
 if err>1.75:print('approach offset',name,round(err,2))
 ports.append(dict(name=name,lon=lon,lat=lat,realm=realm,region=region,price=int(price),x=x2*T+T//2,y=y2*T+T//2,offsetDegrees=round(err,3)))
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
data={'year':1523,'width':W,'height':H,'tile':T,'topLatitude':TOP,'cellDegrees':0.5,'landRle':r,'ports':ports}
(P/'world-1523.json').write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
# visual overview of actual navigable mask and ports (no modern borders)
prev=Image.fromarray(np.where(grid[:,:,None]==1,np.array([94,143,86]),np.array([34,75,138])).astype('uint8'),'RGB');dr=ImageDraw.Draw(prev)
for p in ports: x=p['x']//T;y=p['y']//T;dr.point((x,y),fill=(255,210,95))
prev.resize((1080,471),Image.Resampling.NEAREST).save(P/'world-overview.png')
print('PASS',len(ports),'unique reachable ports',len({p['realm'] for p in ports}),'realm labels',len({p['region'] for p in ports}),'regions',W,H,len(r))
