"""Far Horizons original native-pixel artwork (2026).
Builds the transparent actor/ship sheets and the playable maps from explicit pixel primitives.
Requires Pillow only. All dimensions in native game pixels. No external images.
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import random, math, sys, json
OUT = Path(sys.argv[1]) if len(sys.argv)>1 else Path(__file__).parent/'generated'
OUT.mkdir(parents=True,exist_ok=True)
P={
 'ink':'#252638','deep':'#343543','wall0':'#a79170','wall1':'#d6bc8f','wall2':'#f3dbac','wall3':'#fff0c8',
 'terr0':'#713d3b','terr1':'#a74d3e','terr2':'#d2794e','terr3':'#efad6e',
 'blue0':'#253d5f','blue1':'#3c648a','blue2':'#6d9fac','blue3':'#b0cfc7',
 'wood0':'#593b36','wood1':'#88573d','wood2':'#b67e50','wood3':'#e2af6f',
 'sand0':'#a58c64','sand1':'#d5bb81','sand2':'#e4cc94','sand3':'#f2dfaa',
 'grass0':'#354c3c','grass1':'#577548','grass2':'#7e9954','grass3':'#adc56a',
 'sea0':'#183950','sea1':'#225b7c','sea2':'#347da0','sea3':'#69b0bb','foam':'#c3ddd0',
 'gold':'#edd17d','gold0':'#bd8547','red':'#b63c40','cream':'#ffedcb',
 'tile0':'#8d877d','tile1':'#bdb4a0','tile2':'#d8ceb2','tile3':'#ebdfc6'
}
def c(k): return P.get(k,k)
def rect(d,x,y,w,h,k):
 if w>0 and h>0:d.rectangle((x,y,x+w-1,y+h-1),fill=c(k))
def line(d,xy,k,w=1):d.line(xy,fill=c(k),width=w)
def poly(d,xy,k):d.polygon(xy,fill=c(k))
def point(d,x,y,k):d.point((x,y),fill=c(k))
def save(im,k): im.save(OUT/(k+'.png'),optimize=True)
def patch(im,box,kind,seed=0):
 # Discrete repeating tiles, 2-3 tone variations, deliberately small texture.
 x,y,w,h=box; d=ImageDraw.Draw(im);rng=random.Random(seed)
 if kind=='plaza':
  # Fine masonry, clustered highlights rather than random noise.
  rect(d,x,y,w,h,'#bea47e')
  for yy in range(y,y+h,5):
   for xx in range(x-((yy-y)//5%2)*4,x+w,8):
    xx0=max(xx,x); xe=min(x+w,xx+7); ye=min(y+h,yy+4)
    if xe<=xx0:continue
    stone=rng.choice(['#cdb48c','#d2ba92','#cab08a','#c8ae87','#d8be96'])
    rect(d,xx0,yy,xe-xx0,ye-yy,stone)
    if xe-xx0>3:
     rect(d,xx0+1,yy,xe-xx0-2,1,'#e1cba5')
     rect(d,xx0+1,ye-1,xe-xx0-2,1,'#b49a76')
 elif kind=='grass':
  rect(d,x,y,w,h,'grass2')
  for yy in range(y+2,y+h-1,5):
   for xx in range(x+2,x+w-1,6):
    if rng.random()<.78:
     point(d,xx,yy,'grass1');point(d,xx+1,yy-1,'grass3')
     if rng.random()<.45:point(d,xx+2,yy,'#658347')
 elif kind=='stone':
  rect(d,x,y,w,h,'tile1')
  for yy in range(y,y+h,8):
   rect(d,x,yy,w,1,'tile0')
   for xx in range(x+((yy-y)//8%2)*4,x+w,8):rect(d,xx,yy,min(1,x+w-xx),min(8,y+h-yy),'tile0')
   for xx in range(x+1+((yy-y)//8%2)*4,x+w,8):rect(d,xx,yy+1,min(6,x+w-xx),1,'tile2')
 elif kind=='wood':
  rect(d,x,y,w,h,'wood2')
  for yy in range(y,y+h,8):
   rect(d,x,yy,w,1,'wood0')
   if yy+1<y+h:rect(d,x,yy+1,w,1,'wood3')
   for xx in range(x+((yy-y)//8%2)*12,x+w,24):rect(d,xx,yy,1,min(8,y+h-yy),'wood1')
def shadow(d,x,y,w,h=3):rect(d,x+2,y,w,h,'wall0')
def window(d,x,y,w=8,h=12):
 rect(d,x,y,w,h,'wall0');rect(d,x+1,y+1,w-2,h-2,'ink');rect(d,x+2,y+2,w-4,h-4,'blue1');rect(d,x+w//2,y+1,1,h-2,'wall2');rect(d,x+1,y+h//2,w-2,1,'wall2');rect(d,x-1,y+h,w+2,2,'wall0');rect(d,x-1,y+h,w+2,1,'wall3')
def door(d,x,y,w=12,h=17,arched=True):
 if arched:
  poly(d,[(x,y+5),(x+3,y+1),(x+w-4,y+1),(x+w-1,y+5),(x+w-1,y+h-1),(x,y+h-1)],'wall0')
  poly(d,[(x+2,y+5),(x+4,y+3),(x+w-5,y+3),(x+w-3,y+5),(x+w-3,y+h-1),(x+2,y+h-1)],'ink')
 else:rect(d,x,y,w,h,'wall0');rect(d,x+2,y+2,w-4,h-2,'ink')
 rect(d,x+3,y+6,w-6,h-6,'wood1');rect(d,x+4,y+7,2,h-8,'wood2');rect(d,x+w//2,y+6,1,h-6,'wood0');point(d,x+w-5,y+h-5,'gold')
def sign(d,x,y,icon,base='blue1'):
 rect(d,x-1,y-1,15,15,'ink');rect(d,x,y,13,13,'gold0');rect(d,x+1,y+1,11,11,base)
 X,Y=x+1,y+1
 def l(a,b,col='gold'):line(d,[(X+a[0],Y+a[1]),(X+b[0],Y+b[1])],col)
 def r(a,b,w,h,col='gold'):rect(d,X+a,Y+b,w,h,col)
 if icon=='anchor':
  r(4,1,3,3);r(5,2,1,8);r(2,4,7,1);l((1,6),(3,9));l((9,6),(7,9));l((3,9),(7,9))
 elif icon=='market':
  r(2,4,7,6);r(1,2,9,2,'cream');r(4,5,1,4,'gold0');r(7,5,1,4,'gold0')
 elif icon=='crown':
  poly(d,[(X+1,Y+3),(X+4,Y+6),(X+5,Y+1),(X+7,Y+6),(X+9,Y+3),(X+8,Y+9),(X+2,Y+9)],'gold')
 elif icon=='cup':
  r(2,2,6,7);r(3,3,4,2,'cream');r(8,3,2,4);point(d,X+8,Y+4,base);r(2,9,6,1)
 elif icon=='scales':
  r(5,1,1,9);r(2,3,7,1);l((2,4),(1,7));l((2,4),(4,7));l((8,4),(6,7));l((8,4),(9,7));r(1,7,4,1);r(6,7,4,1);r(3,9,5,1)
 elif icon=='ship':
  r(5,1,1,7);poly(d,[(X+4,Y+2),(X+4,Y+6),(X+1,Y+6)],'cream');poly(d,[(X+6,Y+1),(X+9,Y+6),(X+6,Y+6)],'cream');poly(d,[(X+1,Y+7),(X+10,Y+7),(X+8,Y+9),(X+3,Y+9)],'gold')
 return None
def roof(d,x,y,w,h,palette='terr'):
 # visible eave, paired highlights and deliberate roof tile rhythm.
 roofpoly=[(x,y+h),(x+5,y+3),(x+9,y),(x+w-9,y),(x+w-5,y+3),(x+w,y+h)]
 poly(d,roofpoly,'ink');poly(d,[(x+2,y+h-2),(x+7,y+4),(x+10,y+2),(x+w-10,y+2),(x+w-7,y+4),(x+w-2,y+h-2)],palette+'1')
 for yy in range(y+5,y+h-1,5):
  edge=max(2,8-(yy-y)//2)
  rect(d,x+edge,yy,w-2*edge,1,palette+'0')
  rect(d,x+edge,yy+1,w-2*edge,1,palette+'2')
  for xx in range(x+edge+((yy-y)//5%2)*4,x+w-edge,8):rect(d,xx,yy+2,1,min(3,y+h-yy-2),palette+'0')
 for yy in range(y+7,y+h-3,5):
  edge=max(3,8-(yy-y)//2)
  for xx in range(x+edge+2,x+w-edge-4,8):
   rect(d,xx,yy,4,1,palette+'2')
   point(d,xx+4,yy+1,palette+'0')
 rect(d,x+8,y+1,w-16,2,palette+'3');rect(d,x+1,y+h-2,w-1,1,palette+'0');rect(d,x+1,y+h,w-1,2,'ink')
def house(im,x,y,w,h,icon,palette='terr',style='plain'):
 d=ImageDraw.Draw(im);rh=18 if style!='guild' else 24;fy=y+rh;bottom=y+h;mid=x+w//2
 rect(d,x+2,bottom,w,4,'sand0');rect(d,x+6,bottom+3,w-4,1,'wall1')
 rect(d,x+3,fy,w-5,h-rh,'ink');rect(d,x+4,fy,w-7,h-rh-1,'wall1')
 rect(d,x+5,fy+2,w-10,h-rh-6,'wall2');rect(d,x+5,fy+2,2,h-rh-3,'wall3');rect(d,x+w-7,fy+1,3,h-rh-2,'wall0')
 # Recessed stone blocks and subtle sunlit stucco; facade details stay
 # below the contrast of character outlines.
 for yy in range(fy+4,bottom-9,6):
  for xx in range(x+8+((yy-fy)//6%2)*4,x+w-9,9):
   point(d,xx,yy,'#d9bd92')
   rect(d,xx+1,yy,min(4,x+w-9-xx),1,'#f8e2b9')
 for yy in range(fy+3,bottom-7,7):
  rect(d,x+4,yy,4,1,'wall0');rect(d,x+w-9,yy,4,1,'wall1')
 rect(d,x+5,fy+2,w-10,2,'wall0')
 rect(d,x+5,fy+4,w-10,1,'wall1')
 if style=='palace':
  # limestone pillars and central pediment.
  rect(d,x+5,fy+4,4,h-rh-8,'wall3');rect(d,x+w-9,fy+4,4,h-rh-8,'wall3')
  rect(d,x+4,bottom-5,5,4,'wall0');rect(d,x+w-9,bottom-5,5,4,'wall0')
  for xx in (x+12,x+w-20):
   window(d,xx,fy+7,8,11)
   rect(d,xx-2,fy+5,12,2,'wall3')
   rect(d,xx-1,fy+20,10,2,'wall0')
  # masonry on palace base and pilasters beside the door
  for xx in (mid-10,mid+7):
   rect(d,xx,bottom-24,3,22,'wall0');rect(d,xx,bottom-24,1,22,'wall3')
   rect(d,xx-1,bottom-24,5,2,'wall3')
  for xx in (x+8,x+w-12):
   rect(d,xx,fy+22,4,7,'terr0');rect(d,xx+1,fy+23,2,5,'red')
 elif style=='market':
  window(d,x+9,fy+7,9,10);window(d,x+w-18,fy+7,9,10)
  # small canvas awning, striped, above the right-hand window
  rect(d,x+w-23,fy+4,20,5,'ink')
  for xx in range(x+w-22,x+w-4,4):rect(d,xx,fy+4,2,4,'cream');rect(d,xx+2,fy+4,2,4,'terr2')
 else:
  window(d,x+9,fy+8,8,10);window(d,x+w-17,fy+8,8,10)
  for xx in (x+6,x+18,x+w-20,x+w-8):
   rect(d,xx,fy+9,2,8,'blue0');rect(d,xx,fy+10,1,6,'blue2')
 # blue azulejo baseboard across facade, then door.
 for xx in range(x+5,x+w-5,8):
  rect(d,xx,bottom-4,7,3,'wall0');rect(d,xx,bottom-4,6,1,'wall1')
 rect(d,x+5,bottom-7,w-10,3,'blue1')
 for xx in range(x+7,x+w-7,4):point(d,xx,bottom-6,'blue3')
 door(d,mid-6,bottom-17,12,16,style in ('palace','guild'))
 roof(d,x,y,w,rh,palette)
 if style=='palace':
  poly(d,[(mid-15,fy+1),(mid,fy-12),(mid+15,fy+1)],'ink');poly(d,[(mid-12,fy),(mid,fy-9),(mid+12,fy)],'wall2')
  rect(d,mid-9,fy,w//3,2,'wall0')
 sign(d,mid-6,y+5 if style!='palace' else fy-7,icon)
 rect(d,mid-8,bottom,16,2,'wall1');rect(d,mid-8,bottom,16,1,'wall3')
def tree(d,x,y):
 # trunk anchored at y + 20
 rect(d,x+7,y+14,4,7,'wood0');rect(d,x+8,y+14,2,6,'wood2');rect(d,x+4,y+20,10,2,'grass1')
 poly(d,[(x+3,y+4),(x+7,y),(x+12,y+1),(x+16,y+5),(x+18,y+11),(x+15,y+16),(x+6,y+17),(x+1,y+13),(x,y+8)],'grass0')
 poly(d,[(x+3,y+5),(x+7,y+2),(x+12,y+2),(x+15,y+6),(x+14,y+11),(x+11,y+14),(x+4,y+13),(x+2,y+9)],'grass1')
 poly(d,[(x+4,y+5),(x+8,y+3),(x+11,y+4),(x+12,y+7),(x+9,y+10),(x+5,y+9)],'grass2')
 rect(d,x+6,y+4,4,2,'grass3')
 for a,b in [(4,8),(10,6),(13,9),(8,12),(5,12),(12,13)]:
  point(d,x+a,y+b,'grass2');point(d,x+a+1,y+b-1,'grass3' if b<10 else 'grass1')
def barrel(d,x,y):
 rect(d,x+1,y,8,11,'ink');rect(d,x,y+2,10,7,'ink');rect(d,x+2,y+1,6,9,'wood2');rect(d,x+1,y+3,8,5,'wood1');rect(d,x+3,y+1,2,8,'wood3');rect(d,x+1,y+3,8,1,'ink');rect(d,x+1,y+7,8,1,'ink');rect(d,x+3,y+1,4,1,'wood0')
def crate(d,x,y,w=11,h=10):
 rect(d,x,y,w,h,'ink');rect(d,x+1,y+1,w-2,h-2,'wood2');rect(d,x+2,y+2,w-4,h-4,'wood1');line(d,[(x+1,y+1),(x+w-2,y+h-2)],'wood3');line(d,[(x+1,y+h-2),(x+w-2,y+1)],'wood3')
def planter(d,x,y,w=18):
 rect(d,x,y+6,w,7,'ink');rect(d,x+1,y+7,w-2,5,'wood2');rect(d,x+1,y+7,w-2,1,'wood3')
 for xx in range(x+2,x+w-1,4):
  rect(d,xx,y+4,3,4,'grass0');point(d,xx+1,y+2,'red');point(d,xx,y+3,'terr3');point(d,xx+2,y+3,'gold');point(d,xx+1,y+5,'grass3')
  rect(d,xx,y+9,1,3,'wood1')
def bench(d,x,y,w=19):
 rect(d,x,y,w,2,'wood0');rect(d,x,y-1,w,2,'wood3');rect(d,x,y+3,w,4,'wood1');rect(d,x,y+3,w,1,'wood3');rect(d,x+2,y+7,2,4,'wood0');rect(d,x+w-4,y+7,2,4,'wood0')
def stone_border(d,x,y,w,h):
 rect(d,x,y,w,h,'wall0');rect(d,x+1,y+1,w-2,h-2,'wall1');rect(d,x+2,y+2,w-4,h-4,'grass2')
def fountain(d,x,y):
 # 24x24 octagonal public cistern.
 pts=[(x+6,y),(x+17,y),(x+23,y+6),(x+23,y+17),(x+17,y+23),(x+6,y+23),(x,y+17),(x,y+6)]
 poly(d,pts,'ink');poly(d,[(x+6,y+2),(x+17,y+2),(x+21,y+6),(x+21,y+17),(x+17,y+21),(x+6,y+21),(x+2,y+17),(x+2,y+6)],'wall1')
 poly(d,[(x+7,y+4),(x+16,y+4),(x+19,y+7),(x+19,y+16),(x+16,y+19),(x+7,y+19),(x+4,y+16),(x+4,y+7)],'sea2')
 rect(d,x+10,y+9,5,8,'wall0');rect(d,x+11,y+8,3,8,'wall2');rect(d,x+8,y+7,9,3,'wall1');rect(d,x+10,y+5,5,2,'wall3')
 for a,b in [(6,8),(17,11),(8,15),(16,17)]:rect(d,x+a,y+b,2,1,'sea3')

# Scene definitions own all walkable geometry, entrance points and collision rectangles.
# blocks expressed as inclusive [left, top, right, bottom]; renderer uses map art generated here.
scenes={}
def make_town():
 im=Image.new('RGB',(256,224),c('sand2')); d=ImageDraw.Draw(im)
 patch(im,(0,0,256,186),'plaza',11)
 patch(im,(0,0,256,25),'grass',12)
 rect(d,12,0,28,30,'sand2');patch(im,(12,0,28,30),'plaza')
 for x in (47,68,185,208,235):tree(d,x,1 if x!=235 else 4)
 for x in (91,106,121,136,153,167):
  poly(d,[(x,21),(x+2,16),(x+5,13),(x+9,16),(x+13,21),(x+11,24),(x+2,24)],'grass0')
  poly(d,[(x+1,19),(x+4,15),(x+7,15),(x+10,20),(x+6,21)],'grass1')
  point(d,x+5,16,'grass3');point(d,x+4,20,'grass2')
 for x,y in [(47,21),(76,17),(185,20),(214,19),(241,24)]:
  for i in range(4):
   point(d,x+i,y-(i%2),'grass0');point(d,x+i,y-(i%2)-1,'gold' if i%2 else 'red')
 # small walled garden and path heading north to second district
 for x,y,w,h in [(0,33,12,85),(244,30,12,85)]:
  stone_border(d,x,y,w,h);patch(im,(x+3,y+3,w-6,h-6),'grass',x)
 # Terraced garden alleys and retaining walls behind the waterfront.
 for x,w in [(42,42),(177,67)]:
  stone_border(d,x,26,w,23);patch(im,(x+2,28,w-4,19),'grass',x)
  for tx in range(x+4,x+w-15,21):tree(d,tx,26)
 house(im,24,52,60,58,'anchor','blue')
 house(im,96,26,64,62,'crown','terr','palace')
 house(im,174,52,60,58,'market','terr','market')
 # coloured merchandise behind the shopfront awning
 for xx,co in [(216,'red'),(220,'gold'),(224,'grass1')]:
  rect(d,xx,96,3,3,co);point(d,xx,96,'cream')
 rect(d,214,99,15,2,'wood0');rect(d,215,101,13,4,'wood2')

 barrel(d,18,102);crate(d,88,102);barrel(d,167,102);crate(d,233,103)
 # A trading stall outside the market, aligned with the actual collision map.
 rect(d,218,115,24,15,'wood0');rect(d,220,116,20,12,'wood2')
 for xx,k in [(221,'red'),(226,'grass1'),(231,'gold'),(236,'red')]:
  rect(d,xx,121,4,4,k);point(d,xx+1,121,'cream')
 rect(d,218,114,1,16,'wood0');rect(d,241,114,1,16,'wood0')
 poly(d,[(216,111),(240,111),(244,117),(217,117)],'ink')
 for xx in range(218,241,6):
  poly(d,[(xx,112),(xx+3,112),(xx+5,116),(xx+2,116)],'cream')
  poly(d,[(xx+3,112),(xx+6,112),(xx+8,116),(xx+5,116)],'terr2')
 rect(d,218,127,24,2,'wood1')
 planter(d,104,89,18);planter(d,136,89,18)
 # Plaza branches around central cistern, streets remain unobstructed.
 fountain(d,116,117);bench(d,32,144);bench(d,205,144)
 # quay edge, stone and bollards; water area rendered dynamically by game
 rect(d,0,171,256,13,'wall0');rect(d,0,171,256,2,'wall3')
 for yy in (174,179):
  for x in range(-((yy-174)//5)*7,256,14):
   rect(d,x+1,yy,13,4,'#95806a');rect(d,x+1,yy,12,1,'#c7af91')
   rect(d,x+2,yy+1,11,2,'wall1');point(d,x+2,yy+2,'wall2')
 rect(d,0,183,256,1,'wood0')
 rect(d,0,184,256,40,'sea1')
 for x in (16,63,193,240):
  rect(d,x-1,168,7,3,'sand0');rect(d,x,163,5,8,'ink');rect(d,x+1,164,3,6,'wood2');rect(d,x,163,5,2,'wood3')
 for x0,x1 in [(19,65),(196,242)]:
  line(d,[(x0,165),((x0+x1)//2,169),(x1,165)],'wood0')
  line(d,[(x0,164),((x0+x1)//2,168),(x1,164)],'wood3')
 # stone ramp to boat, framed from water
 rect(d,115,174,26,20,'wall0')
 for y in range(176,193,4):rect(d,117,y,22,2,'wall2');rect(d,117,y+2,22,2,'wall1')
 rect(d,115,174,2,20,'wall3');rect(d,139,174,2,20,'wall3')
 save(im,'town')
 scenes['town']={'bounds':[5,8,251,169],
 'blocks':[[24,52,84,110],[96,26,160,103],[174,52,234,110],[0,33,12,118],[244,30,255,118],[17,101,28,113],[87,101,99,113],[166,101,178,113],[232,102,244,114],[216,111,244,130],[116,117,139,140],[31,143,50,154],[204,143,223,154],[15,164,20,169],[62,164,67,169],[192,164,197,169],[239,164,244,169],[45,0,181,24],[183,0,253,26],[42,26,84,49],[177,26,244,49]],
 'doors':[{'room':'harbour','x':54,'y':114,'label':'Harbour'},{'room':'palace','x':128,'y':105,'label':'Palace'},{'room':'marketroom','x':204,'y':114,'label':'Market'},{'room':'district','x':26,'y':13,'label':'Town centre'}]}
def make_district():
 im=Image.new('RGB',(256,224),c('sand2'));d=ImageDraw.Draw(im);patch(im,(0,0,256,224),'plaza',21)
 # continuous residential street backed by garden boundary
 patch(im,(0,0,256,27),'grass',22)
 for x in (6,35,78,156,217,238):tree(d,x,1)
 house(im,17,42,62,60,'cup','terr')
 house(im,97,30,62,72,'scales','blue','guild')
 house(im,177,42,62,60,'ship','terr')
 barrel(d,12,95);crate(d,82,94);barrel(d,165,94);crate(d,242,94)
 # distinct facilities in public courtyard
 stone_border(d,12,155,42,34);tree(d,15,156);tree(d,34,156)
 stone_border(d,202,155,42,34);tree(d,205,156);tree(d,224,156)
 planter(d,22,132,22);planter(d,211,132,22)
 bench(d,61,163,26);bench(d,169,163,26)
 # exit arch framing a clear path south
 rect(d,0,211,112,13,'wall0');rect(d,144,211,112,13,'wall0')
 for x in range(0,256,16):
  if x<112 or x>=144:rect(d,x,211,15,3,'wall2')
 rect(d,108,205,4,19,'wall1');rect(d,144,205,4,19,'wall1')
 save(im,'district')
 scenes['district']={'bounds':[5,8,251,219],
 'blocks':[[0,0,255,28],[17,42,79,102],[97,30,159,102],[177,42,239,102],[11,94,23,106],[81,94,94,106],[164,94,176,106],[241,94,253,106],[12,155,54,190],[202,155,244,190],[22,132,44,145],[211,132,233,145],[60,162,88,174],[168,162,196,174],[0,211,111,223],[108,205,111,223],[144,205,147,223],[144,211,255,223]],
 'doors':[{'room':'tavern','x':48,'y':106,'label':'Tavern'},{'room':'guildroom','x':128,'y':106,'label':'Guild'},{'room':'yard','x':208,'y':106,'label':'Shipyard'},{'room':'town','x':128,'y':216,'label':'Waterfront'}]}

# Character sprite palette intentionally small and shared across the full cast.
ROLES=[
 # name, headgear, hat dark/light, hair, coat dark/base/light, skin
 ('captain','bandana','#8d3439','#d75b45','#764339','#243d62','#41688f','#83abc0','#f4bd87'),
 ('merchant','bald','#704b3b','#c38e5e','#77513e','#545b38','#89914c','#d2b56c','#eeb77f'),
 ('sailor','cap','#4e6981','#d9e7da','#5e4138','#254968','#3d7fa2','#b4d7d4','#e7ad7b'),
 ('officer','cap','#29354e','#526e92','#463a35','#3c3659','#645e91','#b5adc9','#dba16b'),
 ('citizen','bonnet','#925f4e','#f2d5a5','#795142','#753c4f','#b65d62','#e4a381','#f2bc86'),
 ('innkeeper','hair','#60433c','#a66a50','#60433c','#4f5c48','#81916a','#d7cd95','#daac7c'),
 ('master','beard','#60534a','#bcb7a5','#71645a','#3e5257','#668085','#aec4b7','#dfaf7d'),
 ('governor','cap','#583e52','#966b7d','#6d503e','#55405b','#856586','#d2b8a0','#f2c18b'),
 ('worker','bandana','#66513a','#c39552','#594337','#5d4b37','#9d784f','#e3b57d','#dba474')
]
def actor(role,row,col):
 name,kind,hd,hl,hair,cd,cb,cl,skin=ROLES[role]
 # art is a 16x16 transparent cell. Foot point (8,15) is invariant.
 im=Image.new('RGBA',(16,16));d=ImageDraw.Draw(im)
 O='#242434';S='#a86750';F=skin;L='#ffe0b0';B='#473438'
 swing=(0,-1,0,1)[col]
 if row==3:
  return actor(role,2,col).transpose(Image.Transpose.FLIP_LEFT_RIGHT)
 # feet on a shared baseline; step changes stride and arm swing, not whole head scale.
 if row in (0,1):
  rect(d,5,12,3,3,O);rect(d,9,12,3,3,O)
  rect(d,6,12,2,2,cd);rect(d,9,12,2,2,cb)
  if swing==-1:rect(d,5,14,4,2,O);rect(d,5,14,3,1,B);rect(d,9,13,3,2,O);point(d,10,13,'wood2')
  elif swing==1:rect(d,5,13,3,2,O);point(d,6,13,'wood2');rect(d,8,14,4,2,O);rect(d,9,14,3,1,B)
  else:rect(d,5,14,3,2,O);rect(d,9,14,3,2,O);point(d,6,14,'wood2');point(d,10,14,'wood2')
  # coat body and moving arms.
  poly(d,[(5,8),(10,8),(12,10),(12,12),(10,13),(5,13),(3,12),(3,10)],O)
  rect(d,5,9,6,4,cd);rect(d,6,9,4,3,cb);rect(d,5,10,1,2,cl)
  # citizen apron / merchant belt / captain waistcoat
  if role==4:rect(d,6,10,4,3,cl);rect(d,5,12,6,1,cb)
  elif row==0:rect(d,7,9,2,3,'cream');rect(d,6,12,4,1,'gold0')
  else:rect(d,6,9,4,1,cl);rect(d,5,12,6,1,cd)
  for xx,oy in ((3,swing),(11,-swing)):
   rect(d,xx,10+oy,2,3,O);rect(d,xx,10+oy,1,2,cb);point(d,xx,12+oy,F)
  # 9x8 head outline
  poly(d,[(5,0),(10,0),(12,2),(12,6),(10,8),(5,8),(3,6),(3,2)],O)
  if row==0:
   rect(d,4,3,8,3,F);rect(d,5,6,6,1,F);rect(d,6,7,4,1,S)
   rect(d,5,4,2,2,L);rect(d,9,4,2,2,L)
   point(d,6,5,O);point(d,10,5,O);point(d,8,6,S)
   if kind=='beard':rect(d,5,6,6,1,hair);rect(d,6,7,4,1,hl)
   rect(d,4,2,1,3,hair);rect(d,11,2,1,3,hair)
  else:
   rect(d,4,2,8,4,hair);rect(d,5,6,6,1,hair);rect(d,6,7,4,1,hd)
   rect(d,6,3,3,2,hl if kind=='hair' else hair)
  if kind=='cap':
   rect(d,4,1,8,2,hd);rect(d,5,0,6,1,hl);rect(d,3,2,10,1,hd);rect(d,4,2,8,1,hl)
   if row==0:rect(d,3,3,10,1,hd);rect(d,6,2,3,1,'gold' if role in (3,7) else 'cream')
  elif kind=='bonnet':
   rect(d,5,1,6,2,hl);rect(d,4,2,1,4,hl);rect(d,11,2,1,4,hl);rect(d,6,0,4,1,hd)
  elif kind=='bandana':
   rect(d,5,1,6,1,hl);rect(d,4,2,8,2,hl);rect(d,4,3,8,1,hd)
   if row==1:rect(d,9,5,2,3,hd);point(d,9,5,hl)
   else:point(d,5,2,'terr3');rect(d,3,3,2,1,hd)
  elif kind=='bald':
   rect(d,5,1,6,3,F);rect(d,4,2,1,3,hair);rect(d,11,2,1,3,hair)
  else:
   rect(d,5,1,6,2,hair);rect(d,4,2,8,1,hair);rect(d,5,1,3,1,hl)
 else:
  # right profile with nose, separate front/rear legs and asymmetric arm swing
  left=5 if swing!=1 else 4;right=9 if swing!=-1 else 10
  rect(d,left,12,3,3,O);rect(d,right,12,3,3,O)
  rect(d,left+1,12,2,2,cd);rect(d,right+1,12,2,2,cb)
  rect(d,left,14,4,2,O);rect(d,right,14,4,2,O)
  rect(d,left+1,14,2,1,B);rect(d,right+1,14,2,1,'wood2')
  poly(d,[(5,8),(9,8),(11,10),(11,12),(9,13),(5,13),(4,11)],O)
  rect(d,5,9,5,4,cd);rect(d,6,9,4,3,cb);rect(d,9,9,1,3,'cream')
  ax=6+swing
  rect(d,ax,9,3,4,O);rect(d,ax+1,9,1,3,cl);rect(d,ax+1,12,2,1,F)
  poly(d,[(5,0),(10,0),(12,2),(12,4),(13,5),(12,6),(11,8),(5,8),(3,6),(3,2)],O)
  rect(d,4,2,6,5,hair);rect(d,8,3,4,4,F);rect(d,9,6,2,1,F);point(d,12,5,F);point(d,10,4,O);point(d,9,3,L);point(d,7,5,S);point(d,11,6,S)
  if kind=='beard':rect(d,8,6,4,1,hair);rect(d,8,7,2,1,hair)
  if kind=='cap':
   rect(d,4,1,8,2,hd);rect(d,5,0,6,1,hl);rect(d,4,2,9,1,hl);rect(d,9,3,5,1,hd)
  elif kind=='bandana':
   rect(d,4,1,7,2,hl);rect(d,3,3,9,1,hd);rect(d,3,4,2,2,hl);point(d,6,1,'terr3')
  elif kind=='bonnet':
   rect(d,4,1,7,2,hl);rect(d,4,3,2,4,hl);rect(d,10,2,2,1,hl)
  elif kind=='bald':
   rect(d,7,1,4,2,F);rect(d,4,2,3,4,hair)
  else:
   rect(d,5,1,6,2,hair);rect(d,5,1,3,1,hl)
 return im
def make_actors():
 hero=Image.new('RGBA',(64,64));npc=Image.new('RGBA',(64*(len(ROLES)-1),64))
 for row in range(4):
  for col in range(4):
   hero.alpha_composite(actor(0,row,col),(col*16,row*16))
   for role in range(1,len(ROLES)):npc.alpha_composite(actor(role,row,col),((role-1)*64+col*16,row*16))
 save(hero,'heroWalk');save(npc,'npcWalk')
 # Native sprites plus enlarged diagnostic contact sheet.
 sheet=Image.new('RGB',(16*12,16*4+32),c('sand2'))
 for role in range(len(ROLES)):sheet.paste(actor(role,0,0),(role*16,0),actor(role,0,0))
 sheet.paste(hero,(0,24),hero);sheet.paste(npc.crop((64,0,128,64)),(72,24),npc.crop((64,0,128,64)))
 save(sheet,'actors-preview')

# Interior art. The real counterperson is placed by the runtime between rear walls and
# counter overlay. The player and visitors use exactly the same standing footprint.
def table(d,x,y,w=30,h=17):
 rect(d,x+2,y+h,w-4,4,'wood0');rect(d,x,y,w,h,'ink');rect(d,x+1,y+1,w-2,h-2,'wood2');rect(d,x+2,y+2,w-4,1,'wood3');rect(d,x+2,y+h-5,w-4,3,'wood1')
def counter(d,x,y,w=100):
 rect(d,x,y+11,w,4,'sand0');rect(d,x,y,w,13,'ink');rect(d,x+1,y+1,w-2,5,'wood3');rect(d,x+1,y+6,w-2,6,'wood1')
 for xx in range(x+4,x+w-5,16):rect(d,xx,y+7,10,4,'wood2');rect(d,xx,y+7,10,1,'wood3')
def chest(d,x,y):
 rect(d,x,y,20,13,'ink');rect(d,x+1,y+1,18,5,'wood3');rect(d,x+1,y+6,18,6,'wood2')
 rect(d,x+3,y+1,2,11,'gold0');rect(d,x+15,y+1,2,11,'gold0');rect(d,x+8,y+5,4,4,'gold')
def shelf(d,x,y,w=42,h=31,style='books'):
 rect(d,x,y,w,h,'ink');rect(d,x+1,y+1,w-2,h-2,'wood1');rect(d,x+3,y+3,w-6,h-6,'wood0')
 for yy in (y+12,y+23):
  if yy>=y+h-2:continue
  for i,xx in enumerate(range(x+4,x+w-5,6)):
   k=['terr2','blue2','cream','grass2','gold0'][i%5]
   if style=='bottles':
    rect(d,xx+1,yy-7,1,2,k);rect(d,xx,yy-5,3,5,'grass0' if i%2 else 'blue1');point(d,xx+1,yy-4,'cream')
   else:rect(d,xx,yy-7,4,7,k);rect(d,xx,yy-1,4,1,'gold0')
  rect(d,x+2,yy,w-4,2,'wood3')
 rect(d,x+1,y+h-2,w-2,2,'wood2')
def rug(d,x,y,w=50,h=42,col='red'):
 rect(d,x,y,w,h,'ink');rect(d,x+1,y+1,w-2,h-2,col);rect(d,x+3,y+3,w-6,1,'gold');rect(d,x+3,y+h-4,w-6,1,'gold');rect(d,x+3,y+4,1,h-8,'gold');rect(d,x+w-4,y+4,1,h-8,'gold')
 for xx in range(x+7,x+w-6,10):
  for yy in range(y+8,y+h-6,10):
   poly(d,[(xx,yy-2),(xx+2,yy),(xx,yy+2),(xx-2,yy)],'gold0')
def wall_map(d,x,y):
 rect(d,x,y,46,29,'wood0');rect(d,x+2,y+2,42,25,'cream')
 poly(d,[(x+6,y+6),(x+18,y+4),(x+23,y+9),(x+19,y+13),(x+16,y+19),(x+10,y+18),(x+7,y+11)],'grass2')
 poly(d,[(x+30,y+7),(x+40,y+6),(x+42,y+13),(x+32,y+18),(x+28,y+14)],'grass2')
 line(d,[(x+3,y+21),(x+19,y+20),(x+26,y+12),(x+38,y+19)],'blue1')
def wall_banner(d,x,y,icon,palette='blue1'):
 rect(d,x,y,13,17,'ink');rect(d,x+1,y+1,11,15,palette);poly(d,[(x+1,y+15),(x+6,y+20),(x+11,y+15)],palette)
 sign(d,x,y+1,icon,palette)
def make_room(key,kind,keeper_role):
 im=Image.new('RGB',(256,224),c('ink'));d=ImageDraw.Draw(im)
 floor='wood' if key in ['tavern','harbour','guildroom'] else 'stone'
 patch(im,(9,48,238,166),floor,33)
 # plaster rear wall and baseboard, heavy dark outline (clear boundary)
 rect(d,9,9,238,40,'ink');rect(d,11,11,234,36,'wall2');rect(d,12,11,232,3,'wall3')
 rect(d,11,35,234,12,'wall1');rect(d,11,45,234,2,'wood0')
 for x in [45,200]:window(d,x,18,20,16)
 rect(d,9,47,3,167,'wall0');rect(d,244,47,3,167,'wall0')
 rect(d,9,214,106,7,'wall0');rect(d,141,214,106,7,'wall0')
 rect(d,115,214,26,10,'wood1');rect(d,116,214,24,2,'wood3')
 # sign indicates room function. Shared style and readable contrast.
 sign(d,122,16,kind,'blue1' if key in ['harbour','guildroom','yard'] else 'terr0')
 blocks=[];actors=[];visitor=None
 if key=='harbour':
  shelf(d,15,32,35,42);wall_map(d,70,15);chest(d,205,56);barrel(d,222,72);barrel(d,18,79)
  rug(d,99,94,58,43,'blue1');counter(d,78,79,100);actors=[(keeper_role,128,76)]
  blocks.extend([[14,32,52,75],[18,79,28,90],[205,56,238,85],[78,79,177,92]])
  visitor=[(36,131),(70,131),(70,167),(36,167),(36,131)]
 elif key=='marketroom':
  shelf(d,14,29,44,40,'bottles');shelf(d,198,29,44,40,'bottles')
  crate(d,18,73);crate(d,32,73);barrel(d,216,75);barrel(d,230,75)
  counter(d,66,79,124);actors=[(keeper_role,128,76)]
  blocks.extend([[14,29,58,84],[198,29,243,87],[66,79,189,92]])
  visitor=[(208,122),(208,164),(172,164),(172,122),(208,122)]
 elif key=='tavern':
  shelf(d,70,18,116,33,'bottles');rect(d,14,22,32,27,'wood0');rect(d,18,27,24,18,'ink')
  poly(d,[(22,44),(23,33),(28,39),(32,30),(38,42),(38,45)],'terr2');rect(d,26,38,7,6,'gold')
  counter(d,60,74,136);actors=[(keeper_role,128,71)]
  for x,y in [(25,116),(201,116),(25,166),(201,166)]:
   table(d,x,y,30,17);bench(d,x+3,y+21,24);rect(d,x+12,y+3,5,5,'cream');point(d,x+14,y+3,'terr2')
   blocks.append([x,y-1,x+31,y+31])
  blocks.append([60,74,195,87]);visitor=[(74,118),(100,118),(100,161),(74,161),(74,118)]
 elif key=='guildroom':
  shelf(d,15,28,42,41);shelf(d,199,28,42,41);wall_map(d,70,14)
  rug(d,98,93,60,65,'red');counter(d,68,79,120);actors=[(keeper_role,128,76)]
  blocks.extend([[15,28,57,70],[199,28,241,70],[68,79,187,92]])
  visitor=[(37,114),(78,114),(78,163),(37,163),(37,114)]
 elif key=='yard':
  # a hull under construction, rig, timber, workbench.
  poly(d,[(20,66),(104,66),(94,83),(34,83)],'ink');poly(d,[(23,67),(101,67),(92,80),(36,80)],'wood2')
  for yy in (69,73,77):rect(d,31,yy,63,1,'wood0')
  rect(d,62,28,3,40,'wood0');rect(d,35,39,55,2,'wood1');line(d,[(63,30),(36,65)],'cream');line(d,[(63,30),(100,65)],'cream')
  chest(d,205,58);barrel(d,224,78);table(d,169,83,60,17)
  actors=[(keeper_role,139,92)]
  for y in (108,115,122):rect(d,16,y,40,4,'wood1');rect(d,16,y,40,1,'wood3')
  blocks.extend([[20,28,104,84],[169,83,229,103],[205,58,236,84],[16,108,56,126]])
  visitor=[(199,133),(199,177),(169,177),(169,133),(199,133)]
 elif key=='palace':
  # throne dais, red runner and ceremonial blue-gold standards.
  rect(d,76,45,104,42,'wall0');rect(d,76,45,104,3,'wall3');rect(d,80,49,96,34,'wall1');rect(d,82,82,92,3,'wall3')
  rug(d,108,87,40,84,'red')
  rect(d,114,42,28,27,'ink');rect(d,116,44,24,23,'gold0');rect(d,119,46,18,18,'red');rect(d,116,65,24,5,'gold')
  wall_banner(d,65,15,'crown','red');wall_banner(d,180,15,'crown','red')
  planter(d,24,80,22);planter(d,210,80,22);actors=[(keeper_role,128,71)]
  blocks.extend([[76,45,180,86],[23,79,46,93],[209,79,232,93]])
  visitor=[(51,120),(51,159),(82,159),(82,120),(51,120)]
 save(im,key)
 scenes[key]={'bounds':[12,49,243,219],'blocks':blocks,'stationary':actors,'visitor':visitor,'counter':[139,106] if key=='yard' else [128,99] if key!='palace' else [128,94]}
 # Need doorway spawn always on walkable floor.
def make_rooms():
 for args in [('harbour','anchor',2),('marketroom','market',1),('tavern','cup',5),('guildroom','scales',6),('yard','ship',8),('palace','crown',7)]:make_room(*args)

def make_water():
 im=Image.new('RGB',(32,32),c('sea1'));d=ImageDraw.Draw(im)
 # A few broken horizontal highlights. Clear water is a quiet playing surface.
 for x,y,n in [(3,3,7),(20,6,5),(12,14,7),(28,20,4),(1,24,5),(18,28,8)]:
  rect(d,x,y,min(n,32-x),1,'sea2')
  if x+n+1<32:point(d,x+n+1,y,'sea2')
 for x,y,n in [(7,8,3),(18,18,4),(2,29,3),(26,2,3)]:rect(d,x,y,n,1,'sea0')
 for x,y,n in [(1,13,4),(23,11,6),(7,22,4),(23,25,5),(12,1,4)]:
  rect(d,x,y,n,1,'#2b6b91');point(d,x+1,y+1,'sea2')
 save(im,'oceanTile')
 grass=Image.new('RGB',(8,8),c('grass2'));d=ImageDraw.Draw(grass);point(d,1,2,'grass3');point(d,5,5,'grass1');point(d,6,4,'grass3');save(grass,'grass')
 # regional icons: same palette as local landscape.
 t=Image.new('RGBA',(12,16));d=ImageDraw.Draw(t);rect(d,5,12,2,3,'wood0')
 poly(d,[(6,0),(11,6),(9,6),(11,10),(8,10),(10,13),(2,13),(4,10),(1,10),(4,6),(2,6)],'grass0')
 poly(d,[(6,2),(9,6),(7,6),(9,10),(3,10),(5,6),(4,6)],'grass1');poly(d,[(6,2),(6,9),(3,9)],'grass3')
 save(t,'tree')
 m=Image.new('RGBA',(16,15));d=ImageDraw.Draw(m);poly(d,[(0,13),(6,1),(10,5),(13,3),(15,12),(15,14),(0,14)],'sand0')
 poly(d,[(1,12),(6,2),(6,6),(9,12)],'sand3');poly(d,[(8,12),(13,4),(12,8),(14,12)],'wall1');rect(d,0,13,16,2,'grass1');save(m,'mountain')
 port=Image.new('RGBA',(19,19));draw_mini_port(port,1,1);save(port,'port')
def mini_building(d,x,y,w=13,h=15,palette='terr'):
 rect(d,x+1,y+6,w-2,h-6,'ink');rect(d,x+2,y+7,w-4,h-8,'wall2')
 rect(d,x+3,y+8,w-6,1,'wall3');rect(d,x+w//2-1,y+h-5,3,4,'wood0')
 poly(d,[(x,y+6),(x+3,y+1),(x+w-4,y+1),(x+w-1,y+6)],'ink')
 poly(d,[(x+2,y+5),(x+4,y+2),(x+w-5,y+2),(x+w-3,y+5)],palette+'1');rect(d,x+4,y+2,w-8,1,palette+'3')
def draw_mini_port(im,x,y):
 d=ImageDraw.Draw(im);rect(d,x+1,y+15,17,3,'sand0');mini_building(d,x+1,y+3,8,13,'terr');mini_building(d,x+8,y,9,16,'blue')
def make_coast():
 # Exact water collision derived from a deliberately stepped top-down coastline.
 W,H=256,224
 m=Image.new('L',(W,H),0);d=ImageDraw.Draw(m)
 # a promontory with original topography, generous open water and a projecting quay.
 poly(d,[(0,0),(256,0),(256,32),(240,32),(240,48),(224,48),(224,64),(216,64),(216,88),(208,88),(208,112),(180,112),(180,120),(152,120),(152,112),(128,112),(128,120),(112,120),(112,136),(88,136),(88,152),(72,152),(72,168),(56,168),(56,184),(32,184),(32,200),(0,200)],255)
 poly(d,[(0,206),(16,206),(16,218),(24,218),(24,224),(0,224)],255)
 poly(d,[(240,184),(256,184),(256,224),(224,224),(224,208),(232,208),(232,196),(240,196)],255)
 coast=Image.new('RGB',(W,H),c('grass2'));patch(coast,(0,0,W,H),'grass',88);dr=ImageDraw.Draw(coast)
 # shoreline outline computed from exact mask: 1-pixel edge sand and 2-pixel cliff on southern faces.
 px=m.load()
 for y in range(H):
  for x in range(W):
   if not px[x,y]:continue
   if x>0 and not px[x-1,y] or x<W-1 and not px[x+1,y] or y>0 and not px[x,y-1]:
    point(dr,x,y,'sand1')
   if y<H-1 and not px[x,y+1]:point(dr,x,y,'sand0')
   elif y<H-3 and not px[x,y+3]:point(dr,x,y,'sand3')
 # winding cream road leading to town; only visible on land mask
 line(dr,[(24,0),(24,24),(48,24),(48,47),(75,47),(75,65),(108,65),(108,85),(142,85),(142,104),(169,104)],'sand1',9)
 line(dr,[(24,0),(24,24),(48,24),(48,47),(75,47),(75,65),(108,65),(108,85),(142,85),(142,104),(169,104)],'sand3',5)
 # forest clusters with open green meadows
 rng=random.Random(22)
 for y in range(4,152,16):
  for x in range(4,244,16):
   if not (x+10<W and y+14<H and all(px[a,b] for a,b in [(x,y),(x+10,y),(x,y+14),(x+10,y+14)])):continue
   if x>=124 and y>=72:continue
   if rng.random()<.54 and coast.getpixel((x+5,y+7)) not in [tuple(int(c('sand1')[i:i+2],16) for i in (1,3,5)),tuple(int(c('sand3')[i:i+2],16) for i in (1,3,5))]:
    poly(dr,[(x+6,y),(x+11,y+7),(x+9,y+7),(x+12,y+11),(x+1,y+11),(x+4,y+7),(x+2,y+7)],'grass0');poly(dr,[(x+6,y+2),(x+8,y+7),(x+4,y+7),(x+3,y+10),(x+6,y+10)],'grass3');rect(dr,x+5,y+11,2,3,'wood1')
 # hills
 for x,y in [(86,8),(102,19),(118,8),(158,10),(175,20),(191,7)]:
  poly(dr,[(x,y+13),(x+7,y),(x+17,y+13)],'sand0');poly(dr,[(x+1,y+12),(x+7,y+1),(x+7,y+6),(x+12,y+12)],'sand3')
 coast=coast.convert('RGBA');coast.putalpha(m)
 dr=ImageDraw.Draw(coast);md=ImageDraw.Draw(m)
 # stylized walled port on headland; stone quay extends into sea, collision matches.
 rect(dr,151,87,56,33,'sand1');rect(md,151,87,56,33,255)
 mini_building(dr,155,83,16,24,'blue');mini_building(dr,174,88,14,19,'terr');mini_building(dr,189,82,16,25,'terr')
 rect(dr,151,109,56,10,'wall0');rect(dr,151,108,56,3,'wall2')
 for x in range(152,206,8):rect(dr,x,112,1,7,'wood0')
 rect(dr,177,119,24,19,'wall0');rect(dr,179,119,20,17,'wall1')
 for y in range(121,137,5):rect(dr,180,y,18,1,'wall2')
 rect(dr,177,119,2,19,'wall2');rect(dr,199,119,2,19,'wall0');rect(md,177,119,24,19,255)
 for x in (179,197):rect(dr,x,135,2,5,'wood0');rect(md,x,135,2,5,255)
 save(coast,'coast')
 coll=m.point(lambda v:0 if v else 255);save(coll,'collision')
def ship(head,frame):
 # Native 22x24 cell, actual silhouette roughly 17x18. Eight directional drawings,
 # one pixel of sail/flag animation; hull and mast never bob or resize.
 im=Image.new('RGBA',(22,24));d=ImageDraw.Draw(im)
 O='ink';D='wood0';M='wood2';G='gold';A='cream';B='blue3';S='tile1'
 # choose conventional orientations E SE S SW W NW N NE.
 if head in (4,3,5):return ship({4:0,3:1,5:7}[head],frame).transpose(Image.Transpose.FLIP_LEFT_RIGHT)
 if head==0:
  poly(d,[(2,16),(19,16),(17,20),(14,21),(5,21),(3,19)],O)
  poly(d,[(3,17),(17,17),(15,19),(6,20),(4,19)],M);rect(d,5,17,11,1,G)
  rect(d,9,4,2,13,D);rect(d,10,5,1,10,G);rect(d,8,4,4,1,O)
  poly(d,[(8,6),(8,14),(3,14),(4,10)],O);poly(d,[(7,7),(7,13),(4,13)],B)
  poly(d,[(12,5),(18,10+frame),(19,15),(12,15)],O);poly(d,[(13,7),(17,11+frame),(18,14),(13,14)],A);rect(d,13,12,3,1,B)
  rect(d,9,3,6+frame,2,'red');point(d,10,3,'terr3')
 elif head in (1,7):
  # diagonal view: oblong angled hull, portside deck and single mainsail.
  poly(d,[(3,13),(8,14),(18,16),(19,18),(15,22),(8,20),(3,17)],O)
  poly(d,[(4,14),(8,15),(17,17),(17,19),(14,21),(8,19),(4,17)],M);line(d,[(5,15),(9,16),(16,18)],G)
  rect(d,10,4,2,14,D);rect(d,11,5,1,11,G);rect(d,10,3,5+frame,2,'red')
  poly(d,[(9,6),(9,14),(4,13),(5,9)],O);poly(d,[(8,8),(8,13),(5,12)],B)
  poly(d,[(13,6),(18,12+frame),(17,17),(13,15)],O);poly(d,[(14,8),(17,12+frame),(16,15),(14,14)],A)
  if head==7:
   # bow recedes up right; aft rudder and long hull point.
   im=im.transpose(Image.Transpose.FLIP_TOP_BOTTOM) if False else im
   # draw unique NE hull/sail orientation, replacing previous diagonal.
   im=Image.new('RGBA',(22,24));d=ImageDraw.Draw(im)
   poly(d,[(3,17),(5,13),(14,12),(20,10),(19,15),(13,20),(7,22),(3,21)],O)
   poly(d,[(5,17),(6,14),(17,12),(18,13),(12,18),(7,20),(5,20)],M);line(d,[(5,17),(12,14),(17,12)],G)
   rect(d,10,4,2,14,D);rect(d,11,5,1,11,G);rect(d,10,3,5+frame,2,'red')
   poly(d,[(9,5),(9,14),(4,16),(5,9)],O);poly(d,[(8,7),(8,13),(5,14)],B)
   poly(d,[(13,5),(18,10+frame),(17,13),(13,15)],O);poly(d,[(14,7),(17,10+frame),(16,12),(14,13)],A)
 else:
  # Narrow stem-on and stern-on views.
  if head==2:
   poly(d,[(5,13),(16,13),(17,17),(11,22),(5,18)],O);poly(d,[(6,14),(15,14),(16,17),(11,20),(6,17)],M);rect(d,8,16,6,1,G)
  else:
   poly(d,[(10,11),(16,14),(18,19),(15,21),(7,21),(4,19),(6,14)],O);poly(d,[(10,13),(15,15),(16,18),(14,19),(8,19),(6,18),(7,15)],M);rect(d,7,18,9,1,G)
  rect(d,10,4,2,13,D);rect(d,10,3,4+frame,2,'red')
  poly(d,[(9,6),(9,15),(4,14),(5,9)],O);poly(d,[(8,7),(8,14),(5,13),(6,9)],A)
  poly(d,[(12,6),(16,10+frame),(18,14),(12,15)],O);poly(d,[(13,7),(15,10+frame),(16,13),(13,14)],B)
 return im
def make_boats():
 atlas=Image.new('RGBA',(176,48))
 for heading in range(8):
  for frame in range(2):atlas.alpha_composite(ship(heading,frame),(heading*22,frame*24))
 save(atlas,'boatDirections')
 save(ship(0,0),'boat')
# A clear paper color, no noisy fake parchment texture.
def make_paper():save(Image.new('RGB',(8,8),c('cream')),'paper')

if __name__=='__main__':
 make_actors();make_town();make_district();make_rooms();make_water();make_coast();make_boats();make_paper()
 (OUT/'maps.json').write_text(json.dumps(scenes,separators=(',',':')))
