"""Far Horizons 1523: Natural Earth 1:10m land + RCE 1500 NL override.
Run with /usr/bin/python3 (GDAL, numpy, scipy, Pillow), sourced archives in data/.
"""
from pathlib import Path
import json, math, hashlib, collections
import numpy as np
from osgeo import gdal,ogr,osr
from scipy.ndimage import label
from PIL import Image
P=Path(__file__).resolve().parent
W,H,D,TOP=5760,2512,16,82
gdal.UseExceptions();ogr.UseExceptions()
srs=osr.SpatialReference();srs.ImportFromEPSG(4326);srs.SetAxisMappingStrategy(osr.OAMS_TRADITIONAL_GIS_ORDER)
def raster(layers,w=W,h=H,d=D):
 ds=gdal.GetDriverByName('MEM').Create('',w,h,1,gdal.GDT_Byte);ds.SetGeoTransform((-180,1/d,0,TOP,0,-1/d));ds.SetProjection(srs.ExportToWkt())
 for layer,value in layers:
  gdal.RasterizeLayer(ds,[1],layer,burn_values=[value])
 return ds.ReadAsArray()
def path(pattern):return next((P/'data').rglob(pattern))
land=ogr.Open(str(path('ne_10m_land.shp')));islands=ogr.Open(str(path('ne_10m_minor_islands.shp')))
grid=raster([(land.GetLayer(),1),(islands.GetLayer(),1)])
# Reproject the historical layer; no override outside its coverage or 'buitenland'.
db=ogr.Open(str(path('*1van3.gdb')));src=db.GetLayerByName('paleogeografie1500nc')
src.SetAttributeFilter("legenda <> 'buitenland'")
mem=gdal.VectorTranslate('',db,format='Memory',layers=['paleogeografie1500nc'],where="legenda <> 'buitenland'",dstSRS='EPSG:4326')
hist=mem.GetLayer()
hist.SetAttributeFilter("legenda NOT IN ('buitenwater','binnenwater','getijdenzone')")
historic_land=raster([(hist,1)])
hist.SetAttributeFilter("legenda IN ('buitenwater','binnenwater')")
historic_water=raster([(hist,1)])
hist.SetAttributeFilter("legenda = 'getijdenzone'")
tidal=raster([(hist,1)])
before=grid.copy()
grid[historic_land>0]=1;grid[historic_water>0]=0;grid[tidal>0]=0
print('RCE changed cells',np.count_nonzero(before!=grid),'tidal cells',tidal.sum(),flush=True)
def cell(lon,lat):return (int((lon+180)*D)%W,max(0,min(H-1,int((TOP-lat)*D))))
def sea_components():
 labels,n=label(grid==0);sx,sy=cell(-35,25);connected={int(labels[sy,sx])}
 pairs={(int(a),int(b)) for a,b in zip(labels[:,0],labels[:,-1]) if a and b}
 while True:
  nxt=connected|{a for a,b in pairs if b in connected}|{b for a,b in pairs if a in connected}
  if nxt==connected:break
  connected=nxt
 return np.isin(labels,list(connected))
def carve(coords):
 # Only locally narrow documented pre-industrial straits; do not apply to arbitrary coast.
 for (lon,lat),(lo,la) in zip(coords,coords[1:]):
  x,y=cell(lon,lat);X,Y=cell(lo,la);n=max(abs(X-x),abs(Y-y),1);prev=(x,y)
  for i in range(n+1):
   p=(round(x+(X-x)*i/n),round(y+(Y-y)*i/n))
   if p[0]!=prev[0] and p[1]!=prev[1]:grid[prev[1],p[0]]=0
   grid[p[1],p[0]]=0;prev=p
sea=sea_components()
# Check enclosed sea basins; fix narrow physical straits ONLY if needed.
for name,point,route in [
 ('Mediterranean',(15,36),[(-6.1,35.95),(-5.65,35.96),(-5.25,36.0)]),
 ('Black Sea',(34,43),[(26.18,40.04),(26.36,40.17),(26.68,40.55),(28.87,40.83),(29.03,41.03),(29.10,41.18),(29.17,41.25),(29.3,41.4)]),
 ('Baltic',(19,57),[(11.10,56.1),(11.0,55.7),(11.0,55.35),(11.15,55.20),(11.35,55.04)]),
 ('Red Sea',(39,20),[(43.1,12.6),(43.3,12.75),(43.4,13.0),(42.7,14.7)]),
 ('Persian Gulf',(53,26),[(55.7,25.3),(56.4,26.4),(57.4,25.8)]),
 ('Zuiderzee',(5.2,52.75),[(4.98,53.18),(5.07,53.04),(5.15,52.9),(5.2,52.75)])]:
 x,y=cell(*point)
 if not sea[y,x]:
  print('Narrow strait correction:',name,flush=True);carve(route);sea=sea_components()
 assert sea[y,x],name
# Keep inland water out of the ocean routes. Do not add Suez/Panama canals.
grid[~sea]=1
def rle(row):
 idx=np.flatnonzero(np.diff(row))+1;groups=np.diff(np.r_[0,idx,len(row)])
 if row[0]:groups=np.r_[0,groups]
 def b36(n):
  s='';digits='0123456789abcdefghijklmnopqrstuvwxyz'
  while n:s=digits[n%36]+s;n//=36
  return s or '0'
 return '.'.join(map(b36,groups))
ports=[];used=set()
for line in (P/'ports.tsv').read_text().splitlines():
 name,lon,lat,realm,region,price=line.split('|');lon=float(lon);lat=float(lat)
 x,y=cell(lon,lat)
 # Thames roadstead is separate from London's city coordinate; London marker
 # remains at the coast approach, as for all upstream river ports.
 # Search nearest connected sea (maximum 3 degrees).
 coords=[]
 for dy in range(-48,49):
  ny=y+dy
  if not 0<=ny<H:continue
  for dx in range(-48,49):
   nx=(x+dx)%W
   if sea[ny,nx] and (nx,ny) not in used:
    dl=((nx+.5)/D-180-lon+180)%360-180;da=TOP-(ny+.5)/D-lat
    coords.append((math.hypot(dl*math.cos(math.radians(lat)),da),nx,ny))
 if not coords:raise ValueError(name)
 err,x2,y2=min(coords);used.add((x2,y2))
 ports.append(dict(name=name,lon=lon,lat=lat,realm=realm,region=region,price=int(price),x=x2+.5,y=y2+.5,offsetDegrees=round(err,3)))
# 0.25-degree physiography, real Natural Earth ranges / deserts / tundra.
regions=ogr.Open(str(path('ne_10m_geography_regions_polys.shp')));lay=regions.GetLayer()
biome=np.zeros((628,1440),np.uint8)
for kind,v in [('Tundra',3),('Desert',2),('Range/mtn',1)]:
 lay.SetAttributeFilter("featurecla = '%s'"%kind);a=raster([(lay,v)],1440,628,4);biome[a>0]=v
data=dict(year=1523,width=W,height=H,tile=1,topLatitude=TOP,cellDegrees=1/D,
 landRle='/'.join(rle(row) for row in grid),
 # biome data encoded per row in base36 hex digits (one character per cell), run-length compressed.
 biomeRle='/'.join(','.join(f'{row[i]}:{j-i}' for i,j in zip(np.r_[0,np.flatnonzero(np.diff(row))+1],np.r_[np.flatnonzero(np.diff(row))+1,len(row)])) for row in biome),
 ports=ports)
# A sparse set of RCE tidal/shallow cells for shore-water tint.
data['shoals']=[int(y*W+x) for y,x in zip(*np.where((tidal>0)&sea))]
(P/'world-1523.json').write_text(json.dumps(data,separators=(',',':'),ensure_ascii=False))
np.save(P/'mask.npy',grid)
print('Ocean connected:',int(sea.sum()),'ports:',len(ports),'unique:',len(used),'max offset:',max(p['offsetDegrees'] for p in ports),flush=True)
for p in ports:
 if p['name'] in ('Amsterdam','Antwerp','London','Lisbon','Danzig'):print(p,flush=True)
print('World file:',(P/'world-1523.json').stat().st_size,flush=True)
