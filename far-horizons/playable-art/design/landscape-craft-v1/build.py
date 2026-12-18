from pathlib import Path
from PIL import Image, ImageDraw
import re, json, base64
import numpy as np
from scipy.ndimage import distance_transform_edt
P=Path(__file__).parent
BASE=P.parent/'world-upgrade'
def rgb(h): return tuple(round(round(int(h[i:i+2],16)*31/255)*255/31) for i in (0,2,4))+(255,)
def pal(s): return {str(i):rgb(c) for i,c in enumerate(s.split())}|{'.':(0,0,0,0)}
def tile(pattern,p):
 rows=pattern.strip().split();w=len(rows[0]);assert all(len(r)==w for r in rows),[len(r) for r in rows];im=Image.new('RGBA',(w,len(rows)));im.putdata([p[c] for r in rows for c in r]);return im
# Deliberate linked clusters; 0=trough, 1=water surface, 2=crest, 3=spark.
sea=pal('29458c 3155a5 416bbd 6395d6')
water=tile('''
1110001111221111
1122111111000111
1111221111111111
0111111001112211
0011111221111110
1111111100111111
1112211111110001
1111122111111111
2211111111221111
1110001111112211
1111111221111100
1122111111111111
1111221111000111
0111111111112211
0011112221111110
1111111111111111
''',sea)
water2=tile('''
1111111221110011
2211111112211111
1122111111111221
1111000111111112
1111111122111111
1221111111221111
1112200111111111
1111111111112211
1001111221111122
1111111112211111
1122111000111111
1111221111111111
1111111111221111
2211111111112211
1122111110011111
1111111111111111
''',sea)
# Selective highlights, not white speckle carpet, on wave crests.
for im,points in [(water,[(10,0),(8,4),(4,7),(8,10),(7,14)]),(water2,[(9,1),(3,2),(10,5),(12,7),(5,11),(13,13)])]:
 for xy in points:
  if im.getpixel(xy)==sea['2']:im.putpixel(xy,sea['3'])
# 4-color green grass. Readable irregular tufts, no continuous noise filter.
grass=pal('246c26 328d30 49a839 69c34c')
meadow=tile('''
1112111112211111
1123211112112111
1112110111112211
2111110011111211
2211211112111111
1112321112211111
1111211111110111
1011112111110011
0011123211211111
1111112112321111
1112111111211112
1122110111111122
1111110012111111
1211111123211111
2321121112110111
1211221111110011
''',grass)
meadow2=tile('''
1111121112111111
1211232112211111
2321121111110111
1211111011110011
1112110012111111
1122111123211112
1111111112111122
1111211111111111
0112321111211111
0011211112321111
1111110111211011
1211110011110011
2321111112111111
1211121112211111
1111221111111211
1111111211112211
''',grass)
# Trees: transparent outlines + coherent light from upper left. One large tree per tile.
treepal=pal('15391d 1e5524 2d7626 42a333 75c347 a6d66b 513520 99612a d9a24d 236729')
fir=tile('''
.......0........
......030.......
......3400......
.....03420......
....0344320.....
.....344210.....
....03443200....
...034543220....
..03444332210...
...344332210....
..034543322200..
.0344433322210..
.04433222111100.
..00111678000...
......06789.....
.....09666099...
''',treepal)
oak=tile('''
.....00000......
...003344300....
..03454443200...
.0344554433220..
.0345444333220..
034444433322210.
034454433222210.
033444332232110.
.03343322221110.
..003222211100..
...000111100....
.....06780......
.....06780......
....0677800.....
...996660099....
.....99999......
''',treepal)
pine=tile('''
......00........
.....0340.......
.....03420......
....0344320.....
...034443210....
....0333220.....
...034543220....
..03444332210...
...034332210....
..034543322200..
.0344433322210..
..03433222100...
...00116800.....
......6780......
......6780......
....99666099....
''',treepal)
# Distinct rocky silhouette, shaded planes and small foothills.
rockpal=pal('3e3527 695137 997140 c49a53 e4c67a f5e5ad 476b2f 658c3b')
ridge=tile('''
.......0........
......040.......
.....04520......
.....454210.....
....04543210....
...045443210....
...0444322210...
..04544323210...
..044322332210..
.0444324332210..
.04332333322210.
044323332222110.
043333322221110.
.0233222211000..
..00666660077...
....7777777.....
''',rockpal)
small=tile('''
................
................
..........0.....
.........040....
........04520...
.......0454210..
...0...0443210..
..040.045432210.
..4520044432210.
.04421044332210.
.44321044323210.
044321044322210.
043221043222110.
.0211003221100..
..06666766677...
...777777777....
''',rockpal)
# 2 variants x 3 water phases. Background tiles remain 16 x 16.
original=Image.open(BASE/'surface.png').convert('RGBA');surface=Image.new('RGBA',(160,16))
for i in range(3):
 for v,im in enumerate([water,water2]):
  a=np.array(im);a=np.roll(a,i,axis=1);surface.paste(Image.fromarray(a),(16*(i+3*v),0))
for i,im in enumerate([meadow,meadow2,original.crop((64,0,80,16)),original.crop((80,0,96,16))]):surface.paste(im,((6+i)*16,0))
surface.save(P/'surface.png')
# Reuse untouched rest of atlas; new terrain art does not have opaque grass boxes.
reg=Image.open(BASE/'regionalAtlas.png').convert('RGBA')
for x,y,w,h,im in [(0,16,16,16,fir),(16,16,16,16,oak),(32,16,16,16,pine),(48,16,22,16,ridge),(80,16,24,17,small)]:
 reg.paste((0,0,0,0),(x,y,x+w,y+h));reg.paste(im,(x,y))
old=Image.open(BASE/'regionalAtlas.png').convert('RGBA')
rockcolors=list(pal('2c241a 49311c 624329 815b32 a07538 bd9050 d7ae68 eaca8c f7e2a8 486b2b 689c37').values())[:-1]
rc=np.array(rockcolors,dtype=int)
for x,y,w,h in [(48,16,22,16),(80,16,24,17)]:
 a=np.array(old.crop((x,y,x+w,y+h)));b=a.astype(int);green=(b[:,:,1]>b[:,:,0]*1.12)&(b[:,:,1]>b[:,:,2]*1.2)
 a[green]=0;rgbdata=a[:,:,:3].astype(int);idx=np.argmin(((rgbdata[:,:,None,:]-rc[None,None,:,:3])**2).sum(3),2);a[a[:,:,3]>0]=rc[idx[a[:,:,3]>0]];reg.paste((0,0,0,0),(x,y,x+w,y+h));reg.paste(Image.fromarray(a),(x,y))
reg.save(P/'regionalAtlas.png')
# Keep map and collision cells identical; coastline only receives thin color bands.
shore=Image.new('RGBA',(128,64));shorepal=pal('23472a 84683b 4275bd 539cce 83d6ef')
for mask in range(512):
 if mask in (0,511):continue
 bits=np.array([(mask>>i)&1 for i in range(9)],bool).reshape(3,3);land=np.repeat(np.repeat(bits,4,0),4,1);dl=distance_transform_edt(land);dw=distance_transform_edt(~land);a=np.zeros((12,12,4),np.uint8);yy,xx=np.indices((12,12))
 a[land&(dl<=1.42)]=shorepal['0'];a[land&(dl<=1)&((xx+2*yy)%5==0)]=shorepal['1'];a[(~land)&(dw<=2.01)]=shorepal['2'];a[(~land)&(dw<=1.42)&((xx+yy)%4!=0)]=shorepal['3'];a[(~land)&(dw<=1)&((xx+2*yy)%4==0)]=shorepal['4'];shore.paste(Image.fromarray(a[4:8,4:8]),((mask%32)*4,(mask//32)*4))
shore.save(P/'shore.png')
# Candidate renderer only: world layout, coordinates, ship and ports preserved.
html=(BASE/'index.html').read_text()
for key,name in [('worldSurface','surface.png'),('worldShore','shore.png'),('regionalAtlas','regionalAtlas.png')]:
 data=base64.b64encode((P/name).read_bytes()).decode();html,n=re.subn(r'"'+key+r'":"[A-Za-z0-9+/=]+"',lambda m:'"'+key+'":"'+data+'"',html,count=1);assert n==1,key
html=html.replace("const kind=regBiome(Math.floor(x/4),Math.floor(y/4)),a=kind==='desert'?64:kind==='cold'?80:48;", "const ax=Math.floor(x/4),ay=Math.floor(y/4),kind=regBiome(ax,ay),a=groundOffset(kind,ax,ay);")
html=html.replace('function regGround(', "function groundOffset(kind,x,y){return kind==='desert'?128:kind==='cold'?144:96+(regHash(x,y)>.5?16:0)}\nfunction regGround(")
html=html.replace("phase*16,0,16,16,x*16-v.ox", "(phase+(regHash(x,y)>.5?3:0))*16,0,16,16,x*16-v.ox")
html=html.replace("const kind=regBiome(ax,ay),a=kind==='desert'?64:kind==='cold'?80:48;", "const kind=regBiome(ax,ay),a=groundOffset(kind,ax,ay);")
html=html.replace('isInterior(x,y)&&h>.16','isInterior(x,y)&&h>.20').replace('isInterior(x,y,2,1)&&((x+y)%2===0)&&h>.16','isInterior(x,y,2,1)&&((x+y)%2===0)&&h>.10')

(P/'index.html').write_text(html)
# Native art audit.
for name,im in [('ocean A',water),('ocean B',water2),('grass A',meadow),('grass B',meadow2),('fir',fir),('oak',oak),('pine',pine),('ridge',ridge),('small',small)]:
 colors=set(im.getdata());assert len(colors)<=16;assert all(c[3] in [0,255] for c in colors);assert im.size==(16,16);print(name,len(colors),im.size)
