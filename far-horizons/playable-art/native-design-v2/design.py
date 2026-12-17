from PIL import Image,ImageDraw,ImageFont
from pathlib import Path
import random,json
P=Path(__file__).parent
def sprite(): return Image.new('RGBA',(16,16))
def poly(im,c,p): ImageDraw.Draw(im).polygon(p,fill=c)
def rect(im,c,p): ImageDraw.Draw(im).rectangle(p,fill=c)
def line(im,c,p): ImageDraw.Draw(im).line(p,fill=c)
def pixels(im,c,pts):
    for x,y in pts: im.putpixel((x,y),(*bytes.fromhex(c[1:]),255))
def tree():
    im=sprite()
    # two mixed broadleaf trees, distinct asymmetric overlapping crowns
    ink='#192c20'; d='#21482d'; g='#317333'; m='#438e36'; l='#9bc84b'; h='#d6e68b'; bark='#744823'; gold='#b78a43'; shade='#463627'
    poly(im,ink,[(1,13),(2,10),(1,8),(1,5),(3,4),(3,2),(6,1),(8,3),(10,3),(11,4),(13,4),(15,6),(15,10),(13,12),(14,14),(11,15),(6,15),(5,14),(2,15),(0,14)])
    poly(im,d,[(2,5),(4,3),(6,2),(9,4),(9,9),(7,11),(4,12),(2,10)])
    poly(im,g,[(2,5),(4,4),(4,3),(6,2),(8,4),(8,6),(9,7),(7,9),(5,10),(3,8),(2,8)])
    poly(im,m,[(3,5),(4,5),(4,4),(6,3),(7,4),(6,6),(7,7),(5,8),(3,7)])
    pixels(im,l,[(4,4),(5,4),(5,5),(3,6),(6,3),(7,5),(3,8)])
    pixels(im,h,[(5,3)])
    poly(im,d,[(8,6),(10,5),(12,5),(14,6),(14,9),(12,11),(9,12),(7,10)])
    poly(im,g,[(8,7),(9,6),(11,5),(13,6),(13,8),(12,10),(10,11),(8,10)])
    poly(im,m,[(9,7),(11,6),(12,6),(13,7),(11,9),(10,9),(9,8)])
    pixels(im,l,[(10,6),(11,7),(9,8),(12,7),(10,9)]); pixels(im,h,[(10,6)])
    poly(im,shade,[(5,8),(7,8),(6,11),(6,13),(7,14),(3,14),(4,12)])
    line(im,bark,[(5,9),(5,13),(4,14)])
    pixels(im,gold,[(5,10),(5,11),(4,13)])
    poly(im,shade,[(10,9),(12,9),(12,12),(13,14),(9,14),(10,12)])
    line(im,bark,[(11,10),(11,13),(10,14)])
    pixels(im,gold,[(11,11),(11,12)])
    return im
def hill():
    im=sprite(); ink='#332d25'; deep='#5d472b'; brown='#896238'; tan='#b88a4c'; sand='#e2b977'; pale='#f2d99a'; moss='#3e6e36'; grass='#69a144'; lit='#a5c653'
    poly(im,ink,[(0,13),(2,10),(3,10),(3,7),(5,5),(7,1),(9,2),(10,4),(12,4),(13,7),(14,8),(15,11),(15,14),(12,15),(2,15)])
    poly(im,deep,[(1,13),(4,10),(4,7),(7,2),(9,3),(10,6),(12,5),(14,9),(14,13),(12,14),(3,14)])
    poly(im,tan,[(2,12),(4,10),(4,8),(6,5),(7,3),(8,4),(8,7),(6,9),(7,11),(5,13)])
    poly(im,sand,[(4,8),(6,5),(7,3),(7,5),(6,7),(6,9),(4,10)])
    pixels(im,pale,[(7,3),(6,5),(5,7),(4,9)])
    poly(im,brown,[(8,4),(10,6),(10,8),(9,9),(10,12),(8,13),(7,11),(8,8)])
    poly(im,tan,[(10,8),(11,6),(12,6),(12,9),(11,10),(12,12),(10,13),(9,11)])
    line(im,sand,[(11,7),(11,8),(10,9)])
    poly(im,moss,[(6,3),(7,2),(8,2),(9,4),(8,5),(8,7),(6,7),(6,9),(4,9),(4,7),(5,6)])
    poly(im,grass,[(6,4),(7,3),(8,3),(8,4),(7,5),(7,6),(6,6),(5,7)])
    pixels(im,lit,[(7,3),(6,5),(5,7)])
    poly(im,moss,[(11,5),(12,5),(13,7),(13,9),(12,9),(12,8),(10,8)])
    pixels(im,grass,[(11,6),(12,6),(12,7)])
    pixels(im,sand,[(3,12),(5,12),(8,12),(10,12)])
    return im
def port():
    im=sprite()
    ink='#293133'; stone='#80765d'; wall='#d7c6a1'; white='#f7edd0'; dark='#514d43'; red='#a24734'; roof='#ce7140'; sunny='#f2a85c'; blue='#3c777c'; gold='#b98f53'; wood='#685039'
    poly(im,ink,[(0,7),(3,7),(3,5),(6,3),(9,3),(10,1),(12,1),(13,3),(14,3),(14,7),(15,7),(15,14),(13,14),(13,15),(1,15),(1,13),(0,13)])
    # base town and seawall
    rect(im,stone,(1,10,14,13)); rect(im,wall,(2,11,13,12)); line(im,dark,[(1,13),(14,13)])
    for x in [3,7,11]: pixels(im,dark,[(x,11),(x+1,12)])
    # warehouse roof
    poly(im,red,[(1,7),(6,4),(9,4),(10,7),(8,9),(1,9)])
    poly(im,roof,[(2,7),(6,5),(9,5),(9,6),(7,8),(2,8)])
    line(im,sunny,[(3,7),(6,5),(8,5)])
    pixels(im,sunny,[(5,7),(7,6)])
    rect(im,wall,(2,9,7,11)); rect(im,white,(2,9,3,10)); rect(im,dark,(4,9,5,11))
    # customs bell tower
    rect(im,stone,(9,4,13,11)); rect(im,wall,(9,4,12,10)); rect(im,white,(9,4,9,10))
    poly(im,blue,[(8,4),(10,2),(11,2),(14,4),(14,5),(8,5)])
    line(im,'#79b6b3',[(9,4),(11,2),(12,3)])
    rect(im,dark,(10,6,11,7)); pixels(im,white,[(10,8),(12,8)])
    rect(im,dark,(10,10,11,11))
    # wooden dock down into sea
    rect(im,wood,(5,12,8,15)); line(im,gold,[(6,13),(6,15)]); line(im,wall,[(7,13),(7,14)])
    pixels(im,dark,[(5,14),(8,14)])
    return im
def ship():
    im=sprite(); ink='#232937'; mast='#765035'; teak='#a46a3e'; gold='#e4ae5c'; light='#f9d28a'; shadow='#748c9d'; canvas='#d1d6bf'; white='#fff3d2'; navy='#354d72'; teal='#3b9d91'; bright='#83c6ae'
    # hull, stern slightly higher, pointed bow at lower right
    poly(im,ink,[(1,9),(3,9),(3,7),(5,7),(5,4),(7,4),(7,1),(11,1),(11,3),(12,3),(12,6),(14,8),(15,10),(15,12),(13,14),(8,15),(5,14),(3,13),(1,11)])
    # aft lateen-like sail
    poly(im,shadow,[(5,3),(6,3),(6,8),(2,9),(3,7)])
    poly(im,white,[(5,4),(5,7),(3,8),(4,6)])
    # main square sail: angled as billowed quadrilateral
    poly(im,shadow,[(8,3),(10,3),(12,5),(13,8),(11,9),(8,8)])
    poly(im,canvas,[(8,3),(10,4),(12,6),(12,8),(9,8),(8,7)])
    line(im,white,[(8,3),(9,4),(10,4),(11,5),(12,6)])
    line(im,white,[(9,5),(9,7),(10,8)])
    line(im,mast,[(7,2),(7,10)])
    line(im,gold,[(7,3),(7,7)])
    rect(im,teal,(8,1,10,2)); pixels(im,bright,[(8,1)])
    # deck opening and carved gunwale
    poly(im,mast,[(2,10),(4,10),(5,9),(8,10),(11,9),(14,10),(13,12),(8,14),(4,13)])
    poly(im,teak,[(2,10),(4,11),(7,12),(10,11),(14,10),(13,12),(9,14),(5,13)])
    line(im,gold,[(2,10),(4,11),(7,12),(10,11),(12,11),(14,10)])
    pixels(im,light,[(3,10),(6,11),(10,11),(13,10)])
    pixels(im,ink,[(5,12),(9,12),(11,12)])
    pixels(im,teak,[(8,13),(7,13)])
    return im

def texture(kind):
    out=Image.new('RGBA',(32,32)); d=ImageDraw.Draw(out)
    if kind=='sea':
        base='#2c54a5'; lo='#233d86'; hi='#416dc4'; gl='#4b91cf'
        d.rectangle((0,0,31,31),fill=base)
        rng=random.Random(923)
        for y in range(0,32,2):
            for x in range(0,32,3):
                a=(x+(y%4)*1+rng.randrange(2))%32
                c=rng.choice([lo,lo,hi,hi,hi,base])
                d.point((a,y),fill=c); d.point(((a+1)%32,y),fill=c)
                if rng.random()<.38: d.point(((a+2)%32,(y+1)%32),fill=gl)
                else: d.point(((a+1)%32,(y+1)%32),fill=lo)
    else:
        base='#328a3f'; lo='#28763a'; hi='#49a34c'; gl='#63b957'
        d.rectangle((0,0,31,31),fill=base); rng=random.Random(714)
        for y in range(0,32,2):
            for x in range(0,32,3):
                a=(x+(y%3)+rng.randrange(2))%32
                c=rng.choice([lo,lo,hi,hi,base])
                d.point((a,y),fill=c); d.point(((a+1)%32,y+1),fill=c)
                if rng.random()<.2: d.point(((a+1)%32,y),fill=gl)
    return out
def fill(im,tex,bounds):
    x0,y0,x1,y1=bounds
    for y in range(y0,y1):
        for x in range(x0,x1): im.putpixel((x,y),tex.getpixel((x%32,y%32)))

sprites={'tree':tree(),'hill':hill(),'port':port(),'ship':ship()}
atlas=Image.new('RGBA',(64,16))
for i,(name,im) in enumerate(sprites.items()): atlas.alpha_composite(im,(16*i,0)); im.save(P/(name+'.png'))
atlas.save(P/'atlas.png')
metadata={name:{'x':i*16,'y':0,'w':16,'h':16,'opaque_colors':len(set(im.getdata())-{(0,0,0,0)})} for i,(name,im) in enumerate(sprites.items())}
assert all(e['opaque_colors']<=15 for e in metadata.values())
(P/'atlas.json').write_text(json.dumps(metadata,indent=2))
land=texture('land');sea=texture('sea');land.save(P/'land.png');sea.save(P/'sea.png')
# small assembled illustration of original coastal tiles; not game screenshot
scene=Image.new('RGBA',(112,80)); fill(scene,sea,(0,0,112,80))
for y in range(80):
    coast=42+int(y*.37)+[0,0,1,1,2,2,1,0][y%8]+[0,-2,0,4,5,3,2,1,4,2][y//8]
    for x in range(coast,112):
        c=land.getpixel((x%32,y%32))
        if x==coast: c=(62,147,193,255) if y%4!=0 else (111,199,205,255)
        elif x==coast+1: c=(35,80,53,255)
        elif x==coast+2 and y%10 in (3,4,5,6): c=(166,132,62,255)
        elif x==coast+3 and y%10 in (4,5): c=(212,177,93,255)
        scene.putpixel((x,y),c)
for name,x,y in [('tree',73,0),('hill',90,8),('tree',91,27),('tree',75,29),('hill',95,49),('port',60,43),('ship',40,49),('tree',91,64)]:
    scene.alpha_composite(sprites[name],(x,y))
scene.save(P/'coast.png')
scene.resize((672,480),Image.Resampling.NEAREST).save(P/'coast-6x.png')
# isolated artwork with context background on contact sheet
W,H=640,304
board=Image.new('RGB',(W,H),'#151d24');d=ImageDraw.Draw(board)
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',17)
small=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',13)
d.text((16,13),'FAR HORIZONS  /  Native pixel studies',font=f,fill='#e8dfc9')
for i,(name,im) in enumerate(sprites.items()):
    x=16+156*i; y=56
    tile=Image.new('RGBA',(24,24))
    fill(tile,sea if name=='ship' else land,(0,0,24,24))
    if name=='port': fill(tile,sea,(0,19,24,24))
    tile.alpha_composite(im,(4,4)); board.paste(tile.resize((144,144),Image.Resampling.NEAREST),(x,y))
    d.text((x,y+151),{'tree':'Boomgroep','hill':'Rotsheuvel','port':'Haven','ship':'Karveel'}[name],font=f,fill='#f5e6c8')
    board.paste(im,(x,y+178),im)
    d.text((x+23,y+178),'16 × 16 px',font=small,fill='#adbcc1')
d.text((16,277),'6× vergroting · originele vormen · vaste paletten · geen interpolatie',font=small,fill='#adbcc1')
board.save(P/'studies.png')
