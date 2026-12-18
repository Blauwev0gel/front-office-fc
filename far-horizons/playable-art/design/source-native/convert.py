"""Source-derived Far Horizons proof. Run with archive directory as argument.
The original scenes are composited references, NOT separation-ready game assets.
"""
from pathlib import Path
import sys,json,hashlib
import numpy as np
from PIL import Image,ImageDraw,ImageFont
from collections import Counter
src=Path(sys.argv[1] if len(sys.argv)>1 else '../../../references/archived-v3')
out=Path(__file__).resolve().parent
def im(name):return Image.open(src/name).convert('RGBA')
def rgb5(a):return np.round(np.array(a)*31/255).astype(int)
def rgb8(a):return np.round(np.array(a)*255/31).astype(np.uint8)
def q(hex):return rgb5(list(bytes.fromhex(hex))).tolist()
def pal(s):return [q(x) for x in s.split()]
# Deliberate material roles; sampled visually from original V3 (not benchmark).
water=pal('081c60 10368c 104aad 2165c5 288bd5')
grass=pal('164719 217c29 389c32 63b743 9bcc59')
ochre=pal('48320f 80601e b39237 d9ba58 f2d990')
stone=pal('292922 51483b 72634f 97846a b5a38a d2c0a4 ece1c8')
roof=pal('071b47 16358a 2546b4 3761d6 6389ef')
ink=pal('291808 E6D6AD F7EFE0')
# One shared BG bank 0 also reserves its first 4 indices for BG3.
BG={0:ink,
1:water,
2:grass+ochre+pal('0d2b17 234316 526b1f 78522a d0d77a'),
3:water+grass+ochre,
4:stone+roof+pal('9d711b edc749 33291c'),
5:stone+pal('2e391e 227331 70b64c 1a3b64 376ac7 a24825 d08d39 f1c84d'),
6:stone+pal('2d2519 5b3e20 8a6028 b98a3d e1bc70 4e6833 79a84a 243c26'),
7:water+stone+pal('36692d e7b642 a76529')}
# In the all-blue ocean, force the five-color quiet palette. Otherwise choose bank by per-tile weighted reconstruction loss.
def closest(px, colors):
    p=np.asarray(colors); a=rgb8(p).astype(float)
    dist=((px.astype(float)[...,None,:]-a)**2*np.array([1.05,1.35,.8])).sum(-1)
    idx=dist.argmin(-1)
    return idx+1,dist.min(-1)
assets=[]; maps={}; meta={}; proofs={}
scenes=[('world','sea.png'),('town','town.png')]
for scene,filename in scenes:
    a=np.asarray(im(filename))[:,:,:3]; assert a.shape==(224,256,3)
    result=np.zeros_like(a); ids=[]; banks=[]; dictionary={}; tiles=[]
    for y in range(0,224,8):
        row=[]; bankrow=[]
        for x in range(0,256,8):
            tile=a[y:y+8,x:x+8]
            p=tile.astype(int)
            iswater=((p[:,:,2]>p[:,:,0]+20)&(p[:,:,2]>p[:,:,1]+10)).mean()>.97 and (scene=='world' or y>=200)
            choices=[1] if iswater else range(1,8)
            evaluated=[(closest(tile,BG[b]),b) for b in choices]
            (idx,d),b=min(evaluated,key=lambda v:v[0][1].mean())
            result[y:y+8,x:x+8]=rgb8(BG[b])[idx-1]
            layer="BG2" if scene=="town" and y<100 and ((p[:,:,2]>p[:,:,0]+20)&(p[:,:,2]>p[:,:,1]+10)).mean()>.65 else "BG1"
            key=(b,layer,idx.astype(np.uint8).tobytes())
            if key not in dictionary:
                dictionary[key]=len(tiles);tiles.append((b,idx,layer))
            row.append(dictionary[key]);bankrow.append(b)
        ids.append(row);banks.append(bankrow)
    # Store native tile sheet and indexed tile data + 16x16 metatile arrangement.
    atlas=Image.new('RGBA',(256,8*((len(tiles)+31)//32)))
    for i,(b,idx,layer) in enumerate(tiles):
        x,y=(i%32)*8,(i//32)*8
        atlas.paste(Image.fromarray(rgb8(BG[b])[idx-1]).convert('RGBA'),(x,y))
        assets.append(dict(name=f'{scene}-{i}',file=f'{scene}-tiles.png',layer=layer,kind='tile',bank=str(b),rect=[x,y,8,8]))
    atlas.save(out/f'{scene}-tiles.png')
    Image.fromarray(result).save(out/f'{scene}.png')
    maps[scene]={'source':filename,'tile_ids':ids,'bank_ids':banks,'tiles':[{'bank':b,'indices_hex':''.join(format(v,'x') for v in idx.flatten()),'layer':layer} for b,idx,layer in tiles],'metatiles':[[[ids[y][x],ids[y][x+1],ids[y+1][x],ids[y+1][x+1]] for x in range(0,32,2)] for y in range(0,28,2)]}
    # Verify actual atlas assembly is pixel-identical, not just geometry.
    r=Image.new('RGB',(256,224))
    for yy,row in enumerate(ids):
        for xx,i in enumerate(row):r.paste(atlas.crop((i%32*8,i//32*8,i%32*8+8,i//32*8+8)),(xx*8,yy*8))
    assert np.array_equal(np.array(r),result)
    meta[scene]={'original_colors':len(np.unique(a.reshape(-1,3),axis=0)),'candidate_colors':len(np.unique(result.reshape(-1,3),axis=0)),'tiles':len(tiles),'bank_counts':dict(Counter(np.array(banks).flatten().astype(str)))}
# Sprite palettes share a bank per whole sheet (not one per frame); fit silhouettes uniformly by alpha bounding box, stable bottom-center.
OBJ={0:pal('16151d 3e2922 694027 a36329 da9339 f5c967 f9edce cdbfa2 8a9db5 45679e 24416e 902c23 e45d34 202f43 857449'),
1:pal('181520 39251b 714022 b66c39 e09a58 f5c887 f1e0bd 512322 97312a e3563d 263454 446c9d 789ac3 3a5542 8c9c83')}
sprites={}
for name,filename,cw,ch,nx,ny,tw,th,b in [('ships','boatDirections.png',22,24,8,2,16,24,0),('captain','heroWalk.png',16,22,4,4,16,16,1),('npc','npcWalk.png',16,22,10,1,16,16,1)]:
    s=im(filename); assert s.size==(cw*nx,ch*ny)
    sheet=Image.new('RGBA',(tw*nx,th*ny));frames=[]
    for j in range(ny):
        for i in range(nx):
            frame=s.crop((i*cw,j*ch,(i+1)*cw,(j+1)*ch))
            alpha=frame.getchannel('A').point(lambda x:255 if x>=128 else 0)
            frame.putalpha(alpha); bbox=alpha.getbbox()
            if not bbox:continue
            crop=frame.crop(bbox)
            # Use common scale per class, no independent axis scaling or clipped silhouettes.
            scale=min(tw/cw,th/ch)
            w,h=max(1,round(crop.width*scale)),max(1,round(crop.height*scale))
            crop=crop.resize((w,h),Image.Resampling.NEAREST);a=np.array(crop); m=a[:,:,3]>0
            idx,_=closest(a[:,:,:3],OBJ[b]);a[:,:,:3]=rgb8(OBJ[b])[idx-1];a[~m]=0
            x,y=i*tw+(tw-w)//2,j*th+th-h
            sheet.paste(Image.fromarray(a),(x,y))
            rect=[i*tw,j*th,tw,th]; anchor=[tw//2,th-1]
            assets.append(dict(name=f'{name}-{j}-{i}',file=f'{name}.png',layer='OBJ',kind='ship' if name=='ships' else 'character',bank=str(b),rect=rect,anchor=anchor))
            frames.append({'source_rect':[i*cw,j*ch,cw,ch],'source_alpha_bounds':bbox,'rect':rect,'anchor':anchor,'original_order':[j,i]})
    sheet.save(out/f'{name}.png');sprites[name]={'source':filename,'scale':scale,'frames':frames,'note':'Source order preserved; direction/animation semantics not reverified.'}
# Compose selected roof-dominant full hardware cells on BG2, leaving transparent BG1 holes.
# This is provisional tile routing, not an isolated roof overlay or walk-behind mask.
for scene in ('world','town'):
    atlas=Image.open(out/f'{scene}-tiles.png').convert('RGBA')
    planes={k:Image.new('RGBA',(256,224)) for k in ('BG1','BG2')}
    for yy,row in enumerate(maps[scene]['tile_ids']):
        for xx,i in enumerate(row):
            layer=maps[scene]['tiles'][i]['layer']
            planes[layer].paste(atlas.crop((i%32*8,i//32*8,i%32*8+8,i//32*8+8)),(xx*8,yy*8))
    assert np.array_equal(np.array(Image.alpha_composite(planes['BG1'],planes['BG2']).convert('RGB')),np.array(Image.open(out/f'{scene}.png')))
    if scene=='town':
        for k,v in planes.items():v.save(out/f'town-{k.lower()}.png')
# Separate OBJ shown in a source-derived coastal view.
p=Image.open(out/'world.png').convert('RGBA')
ship=Image.open(out/'ships.png').convert('RGBA').crop((32,0,48,24))
p.alpha_composite(ship,(120,104));p.save(out/'world-with-ship.png')
# UI proof uses explicit separate 9-slice original frame. No portrait or dialogue art claimed.
colors=[(0,0,0,0)]+[tuple(rgb8(c))+(255,) for c in ink]
def pane(w,h):
    p=Image.new('RGBA',(w,h));d=ImageDraw.Draw(p)
    # Transparent notch and lower/right shadow inside boundary.
    d.rectangle((2,2,w-1,h-1),fill=colors[1])
    d.rectangle((0,0,w-3,h-3),fill=colors[1])
    d.rectangle((2,2,w-5,h-5),fill=colors[2])
    d.rectangle((3,3,w-6,h-6),outline=colors[1])
    d.rectangle((4,4,w-7,h-7),outline=colors[3])
    for x,y in [(0,0),(w-1,0),(0,h-1),(w-1,h-1)]:p.putpixel((x,y),colors[0])
    return p
# 24x24 canonical frame; stretch only through tile repetition.
ui=pane(24,24); ui.save(out/'ui-9slice.png')
for y in range(3):
    for x in range(3):assets.append(dict(name=f'ui-{x}-{y}',file='ui-9slice.png',layer='BG3',kind='ui-tile',bank='0',rect=[x*8,y*8,8,8]))
def nine(w,h):
    p=Image.new('RGBA',(w,h))
    for y in range(0,h,8):
        for x in range(0,w,8):
            tx=0 if x==0 else 2 if x==w-8 else 1
            ty=0 if y==0 else 2 if y==h-8 else 1
            p.paste(ui.crop((tx*8,ty*8,tx*8+8,ty*8+8)),(x,y))
    return p
# 5x7 bitmap placed in fixed-width 8x8 cell; no fractional pixels.
font=ImageFont.load_default()
def glyphtext(p,x,y,s):
    # PIL built-in bitmap font file if available; explicit monochrome 5x7 font patterns instead.
    for i,c in enumerate(s):
        rows=FONT.get(c,FONT[' ']).split('/')
        for yy,r in enumerate(rows):
            for xx,v in enumerate(r):
                if v=='1':p.putpixel((x+8*i+xx,y+yy),colors[1])
FONT={
' ':'00000/00000/00000/00000/00000/00000/00000','A':'01110/10001/10001/11111/10001/10001/10001','B':'11110/10001/10001/11110/10001/10001/11110','C':'01111/10000/10000/10000/10000/10000/01111','D':'11110/10001/10001/10001/10001/10001/11110','E':'11111/10000/10000/11110/10000/10000/11111','F':'11111/10000/10000/11110/10000/10000/10000','G':'01111/10000/10000/10111/10001/10001/01111','H':'10001/10001/10001/11111/10001/10001/10001','I':'11111/00100/00100/00100/00100/00100/11111','J':'00111/00010/00010/00010/10010/10010/01100','K':'10001/10010/10100/11000/10100/10010/10001','L':'10000/10000/10000/10000/10000/10000/11111','M':'10001/11011/10101/10101/10001/10001/10001','N':'10001/11001/10101/10011/10001/10001/10001','O':'01110/10001/10001/10001/10001/10001/01110','P':'11110/10001/10001/11110/10000/10000/10000','Q':'01110/10001/10001/10001/10101/10010/01101','R':'11110/10001/10001/11110/10100/10010/10001','S':'01111/10000/10000/01110/00001/00001/11110','T':'11111/00100/00100/00100/00100/00100/00100','U':'10001/10001/10001/10001/10001/10001/01110','V':'10001/10001/10001/10001/10001/01010/00100','W':'10001/10001/10001/10101/10101/11011/10001','X':'10001/10001/01010/00100/01010/10001/10001','Y':'10001/10001/01010/00100/00100/00100/00100','Z':'11111/00001/00010/00100/01000/10000/11111','0':'01110/10001/10011/10101/11001/10001/01110','1':'00100/01100/00100/00100/00100/00100/01110','2':'01110/10001/00001/00010/00100/01000/11111','3':'11110/00001/00001/01110/00001/00001/11110','4':'00010/00110/01010/10010/11111/00010/00010','5':'11111/10000/10000/11110/00001/00001/11110','6':'01110/10000/10000/11110/10001/10001/01110','7':'11111/00001/00010/00100/01000/01000/01000','8':'01110/10001/10001/01110/10001/10001/01110','9':'01110/10001/10001/01111/00001/00001/01110'}
p=Image.open(out/'town.png').convert('RGBA')
for rect,lines in [((8,8,240,24),['LISBON  19 SEP 1523  840G']),((8,40,136,176),['MARKET','SALT       12','WOOL       48','WINE       36','TIMBER     26']),((152,40,96,176),['SALT','STOCK  24','PRICE  12','CARGO  08','BUY','SELL'])]:
    x,y,w,h=rect; block=nine(w,h);p.alpha_composite(block,(x,y))
    for j,line in enumerate(lines):
        assert len(line)*8<=w-16
        glyphtext(p,x+8,y+8+j*16,line)
p.save(out/'market.png')
def padded(p,n):return [None]+p+[None]*(n-1-len(p))
manifest={'viewport':[256,224],'hardware_tile':[8,8],'metatile':[16,16],'banks':{'BG':{str(k):padded(v,16) for k,v in BG.items()},'OBJ':{str(k):padded(v,16) for k,v in OBJ.items()},'BG3':{'0':padded(ink,4)}},'assets':assets,'proof':{'world':'world.png','town':'town.png'},'ui':{'glyph':[8,8],'margin':8,'padding':8,'line_height':16,'nine_slice':[8,8],'dialogue':[8,152,240,64],'portrait':[8,136,64,80],'header':[8,8,240,24],'ledger_panels':[[8,8,240,24],[8,40,136,176],[152,40,96,176]]},'limitations':['Composite contains baked art; BG2 routes roof-dominant whole cells only, no actual semantic overlay, no runtime layering, no portrait, no verified animation heading labels.']}
(out/'manifest.json').write_text(json.dumps(manifest,separators=(',',':')))
(out/'tilemaps.json').write_text(json.dumps(maps,separators=(',',':')))
(out/'sprite-frames.json').write_text(json.dumps(sprites,indent=2))
(out/'measurements.json').write_text(json.dumps(meta,indent=2))
print(json.dumps(meta,indent=2))
