from pathlib import Path
from PIL import Image
from scipy.ndimage import distance_transform_edt,label
import numpy as np
P=Path(__file__).resolve().parent
# Support the staged workspace and the checked-in project layout.
ROOT=P.parent.parent
SOURCE=P.parent/'source' if (P.parent/'source').exists() else ROOT/'references/archived-v3'
QUALITY=P.parent/'quality' if (P.parent/'quality').exists() else P.parent/'quality-sync'
POSTER=(P.parent/'source/Far Horizons SNES Sprite Reference Sheet.png' if (P.parent/'source').exists() else ROOT/'references/sprite-sheets/Far Horizons SNES Sprite Reference Sheet.png')
def rgb(h):return tuple(round((int(h[i:i+2],16)>>3)*255/31) for i in (0,2,4))
def pal(s):return [rgb(h) for h in s.split()]
sea=pal('29498c 3159a5 396bbd 73c5ef')
grass=pal('245b20 398b29 49a832 72bd42')
sand=pal('79653a a38b44 cbad56 e4cb78')
tundra=pal('525a50 68796b 899988 a6b5a5')
edge=pal('283a22 947033')
def indexed_patch(a,p,thresholds):
 a=np.array(a.convert('RGB')).astype(float);l=a@np.array([.2126,.7152,.0722]);return np.asarray(p)[np.digitize(l,np.quantile(l,thresholds))].astype(np.uint8)
# Reuse previously authored source art; reduce sea contrast, no new noisy algorithm.
water=indexed_patch(Image.open(SOURCE/'sea.png').crop((32,80,48,96)),sea[:3],[.22,.81])
meadow=indexed_patch(Image.open(QUALITY/'regional-refined.png').crop((64,0,80,16)),grass,[.17,.57,.89])
desert=indexed_patch(Image.open(POSTER).crop((408,771,470,833)).resize((16,16),Image.Resampling.NEAREST),sand,[.18,.56,.91])
cold=np.array(tundra)[np.argmin(((meadow[:,:,None,:].astype(int)-np.array(grass)[None,None,:,:])**2).sum(3),2)].astype('uint8')
atlas=Image.new('RGBA',(96,16))
for i,a in enumerate([water,np.roll(water,1,1),np.roll(water,2,1),meadow,desert,cold]):atlas.paste(Image.fromarray(a),(i*16,0))
atlas.save(P/'surface.png')
# 3x3 neighbour mask overlay: 4px geographical subcell, dark 1px land
# outline, 1-2 pixel shore water, sparse ochre rocks, no alpha blending.
shore=Image.new('RGBA',(128,64))
for mask in range(512):
 bits=np.array([(mask>>i)&1 for i in range(9)],bool).reshape(3,3)
 if mask in (0,511):continue
 g=np.repeat(np.repeat(bits,4,0),4,1)
 dl=distance_transform_edt(g);dw=distance_transform_edt(~g)
 a=np.zeros((12,12,4),np.uint8);yy,xx=np.indices((12,12))
 a[g&(dl<=1.42)]=(*edge[0],255)
 a[g&(dl>1.42)&(dl<=2.01)&((xx+2*yy)%7==1)]=(*edge[1],255)
 a[(~g)&(dw<=2.01)]=(*sea[2],255)
 a[(~g)&(dw<=1.42)&((xx+2*yy)%3!=0)]=(*sea[3],255)
 shore.paste(Image.fromarray(a[4:8,4:8]),((mask%32)*4,(mask//32)*4))
shore.save(P/'shore.png')
# Preserve original ship art, remove disconnected extraction artifacts and
# mirror each right-facing direction to its true corresponding left-facing view.
raw=Image.open(P/'boatDirections.png').convert('RGBA');dest=Image.new('RGBA',raw.size)
for row in range(2):
 frames=[]
 for col in range(8):
  a=np.array(raw.crop((22*col,24*row,22*col+22,24*row+24)))
  lab,n=label(a[:,:,3]>0,np.ones((3,3),int));counts=np.bincount(lab.ravel());counts[0]=0
  main=1+np.argmax(counts[1:]);keep=lab==main
  # Keep disconnected tiny pennant details near main hull, never artifacts at frame edge.
  d=distance_transform_edt(~keep)
  keep|=(a[:,:,3]>0)&(d<=2)&(np.indices(keep.shape)[1]>1)&(np.indices(keep.shape)[1]<20)
  a[~keep]=0;frames.append(a)
 for right,left in [(0,4),(1,3),(7,5)]:frames[left]=np.fliplr(frames[right]).copy()
 for col,a in enumerate(frames):dest.paste(Image.fromarray(a),(col*22,row*24))
dest.save(P/'ships.png')
