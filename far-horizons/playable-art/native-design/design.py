"""Original Far Horizons native-pixel art proof, no donor imagery.
All motif pixels are authored as glyphs below. Geography comes from the
existing world-1523.json; this script does not alter the game."""
from PIL import Image, ImageDraw
from pathlib import Path
import json, math
from collections import Counter
P=Path(__file__).parent
# RGB555: expand 5-bit components to exact 8-bit values.
def rgb(r,g,b): return tuple((v<<3)|(v>>2) for v in (r,g,b))
water={'a':rgb(5,10,21),'b':rgb(7,13,24),'c':rgb(9,17,27),'d':rgb(12,20,28)}
grass={'a':rgb(8,19,6),'b':rgb(10,22,7),'c':rgb(6,16,5),'d':rgb(13,24,9)}
wood={'o':rgb(3,7,4),'d':rgb(5,12,5),'m':rgb(8,17,5),'l':rgb(12,22,7),'h':rgb(19,26,12),'t':rgb(10,7,3),'k':rgb(22,15,7),'s':rgb(5,13,4)}
hill={'o':rgb(7,11,5),'d':rgb(10,15,6),'m':rgb(15,20,8),'l':rgb(21,24,11),'h':rgb(25,27,15),'r':rgb(12,9,5),'b':rgb(18,14,7),'s':rgb(23,19,10)}
port={'o':rgb(5,8,9),'r':rgb(18,8,4),'R':rgb(27,13,5),'h':rgb(30,19,8),'w':rgb(26,25,20),'W':rgb(31,30,25),'s':rgb(17,18,15),'b':rgb(7,13,18),'d':rgb(11,20,24),'t':rgb(17,12,6),'T':rgb(25,19,10)}
boat={'o':rgb(4,6,9),'d':rgb(10,8,6),'b':rgb(17,11,5),'B':rgb(24,16,7),'g':rgb(30,22,10),'k':rgb(16,13,10),'s':rgb(18,21,22),'w':rgb(29,29,25),'h':rgb(31,31,29),'f':rgb(8,21,18),'F':rgb(14,27,22)}
def glyph(rows,pal):
    assert len(set(map(len,rows)))==1, rows
    im=Image.new('RGBA',(len(rows[0]),len(rows)))
    for y,row in enumerate(rows):
        for x,c in enumerate(row):
            if c!='.': im.putpixel((x,y),(*pal[c],255))
    return im
SEA=glyph([
'aaabbbaa','baaaabaa','aabaaaab','aaaabbba',
'bbbaaaaa','aabaaaba','aaabbaca','baaaaaab'],water)
SEA2=glyph([
'baaaaaab','aabbbaaa','aaacbaaa','baaaaaba',
'aabaaaaa','aaaabbba','cbaaaaaa','aaaabaaa'],water)
GRASS=glyph([
'abaaabaa','aabcaaba','baaaabaa','aabaaaac',
'aaabaaaa','bacaabaa','aaabaaab','abaaabaa'],grass)
GRASS2=glyph([
'aabaaaab','baacaaba','aaabaaba','baaaabaa',
'aaabaaac','aabaaaba','baaabbaa','aaabaaaa'],grass)
TREE=glyph([
'.....oo.........',
'...oollo....oo..',
'..olhmmmo..ollo.',
'.olhlmmdo.olhmmo',
'.olmmdmdo.olmddo',
'olhmmddmoolhmddo',
'olmddmddoolmmddo',
'.olmdddooolmdddo',
'.odmmdo...oddodo',
'..odd o..odddo...'.replace(' ',''),
'...oto....oto...',
'...oko....oko...',
'...oko....oko...',
'..sssss..sssss..',
'................',
'................'],wood)
# taller cypress mixed woodland variant, distinctly narrow crowns
PINE=glyph([
'......o.........',
'.....olo........',
'.....olo....o...',
'....olmo...olo..',
'....olmo...omo..',
'...olhmo..olmo..',
'...olmdo..oldo..',
'...olmdo.olldo..',
'...oldoo.olddo..',
'....odo..odddo..',
'....oto...oto...',
'....oko...oko...',
'...sots..sots...',
'...ssss..ssss...',
'................',
'................'],wood)
MOUNT=glyph([
'................',
'.......oo.......',
'......olmo......',
'.....olhmm o.....'.replace(' ',''),
'....olhmmddo....',
'...olhlmmdddo...',
'...olllmmmddo...',
'..olhmmmdsdddo..',
'..ollmdbbsrddo..',
'.olmbssbbsrrddo.',
'.omsbbssbbrrrdo.',
'..obbsbbrrrrdo..',
'...oooooooooo...',
'....sssss.......',
'................',
'................'],hill)
# A smaller saddle ridge, designed as its own shape rather than mirrored.
RIDGE=glyph([
'................',
'................',
'.....oo.........',
'....olmo...oo...',
'...olmmdo.olmo..',
'..olhmmddolmmdo.',
'..olmmddsollmdo.',
'.olmsbbdoolmbbdo',
'.omsbbrdollbsrdo',
'..obbrdbbsbrrdo.',
'...obbbrrrrrdo..',
'....ooooooooo...',
'.....sssss......',
'................',
'................',
'................'],hill)
# Tiny original red-roofed customs pier: asymmetrical warehouse and tower.
PORT=glyph([
'................',
'..........o.....',
'.........oRo....',
'........oRhro...',
'.......oRhhrr o..'.replace(' ',''),
'..ooooooowWso...',
'.oRRRRRRowWso...',
'oRhhRRrrowWso...',
'owWwWwWwowWso...',
'owsbWbwsowsso...',
'owwwWwWsowWso...',
'owbwwbwsowbso...',
'ossssssssossso..',
'otTTTTTTTTTTTo..',
'..dtddtddtddt...',
'...d..d..d......'],port)
# Broad one-cell lateen caravel. Each direction is authored rather than rotated at runtime.
EAST=glyph([
'.......FF.......',
'.......Ff.......',
'......ok........',
'.....ohk........',
'....ohwkos......',
'...ohwwkos......',
'..ohwwwkosh.....',
'.ohwwwwkosh.....',
'.owwwswkosw.....',
'..owwsskoswo....',
'...oooooook..o..',
'.oogBBBBBBBBggo.',
'..obgggggggBbo..',
'...odbbbbbbdo...',
'....oooooooo....',
'................'],boat)
SOUTH=glyph([
'.......FF.......',
'.......Ff.......',
'.......ok.......',
'......ohko......',
'.....ohwkwo.....',
'....ohwwkww o....'.replace(' ',''),
'...ohwwwkwwso...',
'...owwwwkwwso...',
'..oswwwwkwssso..',
'...oooooo oooo...'.replace(' ',''),
'....ogBBBBgo....',
'....obbggbbo....',
'.....obgBbo.....',
'......ogbo......',
'.......oo.......',
'................'],boat)
NORTH=glyph([
'.......FF.......',
'.......Ff.......',
'.......ok.......',
'......ohko......',
'.....ohwkso.....',
'....ohwwksso....',
'...ohwwwkssso...',
'...owwwwkssso...',
'..oswwwwkssss o..'.replace(' ',''),
'...oooooooooo...',
'....ogBBBBgo....',
'....obggggbo....',
'....obbbbbbo....',
'....oddddddo....',
'.....oooooo.....',
'................'],boat)
SE=glyph([
'......FF........',
'......Ff........',
'......ok........',
'.....ohko.......',
'....ohwkso......',
'...ohwwkss o.....'.replace(' ',''),
'..ohwwwksswo....',
'..owwwwkswwso...',
'...owwwkswsoo...',
'....oooooook....',
'..ogBBBBBBgo....',
'...obgggBBbo....',
'....odbbbBbo....',
'.....oodbbo.....',
'.......ooo......',
'................'],boat)
NE=glyph([
'......FF........',
'......Ff........',
'......ok........',
'.....ohko.......',
'....ohwkso......',
'...ohwwksso.....',
'..ohwwwksswo....',
'..owwwwkswwso...',
'...owwwkswsso...',
'....oooooookoo..',
'..ogBBBBBBBgo...',
'...obgggBBbo....',
'....odbbbbo.....',
'.....ooooo......',
'................',
'................'],boat)
# Distinct coastline components: straight edge with transparent background;
# corner pieces use combinations of the same 8px edge assets.
shore={'f':rgb(12,23,24),'F':rgb(20,27,25),'d':rgb(8,18,21),'s':rgb(12,13,6),'b':rgb(18,15,7),'h':rgb(23,20,10)}
COAST=glyph(['........','........','........','........','........','...s....','..hbb...','ffFffFff'],shore)
COAST_FLAT=glyph(['........','........','........','........','........','........','...d....','ffFffFff'],shore)
COAST_CORNER=glyph(['.......f','.......F','.......f','.......f','.......f','......df','....sbfF','ffFffFff'],shore)
COAST_INNER=glyph(['........','........','........','........','........','......ff','......f.','......F.'],shore)
# A small alternate port icon at genuinely dense locations, with no false relocation.
PORT_MINI=glyph(['..r..','.Rhr.','oW swo'.replace(' ',''),'owbwo','oTTTo'],port)
# A small original palm group for the Caribbean. No icon is derived from benchmark art.
PALMS=glyph([
'..o....o........',
'..oloolo........',
'ohhmmmmlloo.....',
'omoolmlooo......',
'..oomdko...o...o',
'...omoko...ololo',
'.....kt..ohmmlmo',
'....kto..omomooo',
'....ko.....omko.',
'....kt.......kt.',
'...kto......kto.',
'...ko.......ko..',
'..sks......sks..',
'..sss......sss..',
'................',
'................'],wood)
sprites={}
def register(name,im,group,anchor=None): sprites[name]=(im,group,anchor)
for n,i in [('sea-a',SEA),('sea-b',SEA2),('grass-a',GRASS),('grass-b',GRASS2)]: register(n,i,'water' if n.startswith('sea') else 'grass')
for n,i in [('oak-grove',TREE),('cypress-grove',PINE),('palms',PALMS)]: register(n,i,'wood',(8,13))
register('ridge',MOUNT,'hill',(8,13))
register('ridge-saddle',RIDGE,'hill',(8,12))
register('harbour',PORT,'port',(8,14))
register('harbour-compact',PORT_MINI,'port',(2,4))
for key,sp in [('east',EAST),('south-east',SE),('south',SOUTH),('south-west',SE.transpose(Image.Transpose.FLIP_LEFT_RIGHT)),('west',EAST.transpose(Image.Transpose.FLIP_LEFT_RIGHT)),('north-west',NE.transpose(Image.Transpose.FLIP_LEFT_RIGHT)),('north',NORTH),('north-east',NE)]:
    register('ship-'+key,sp,'boat',(8,13))
for n,i in [('shore-rock',COAST),('shore-flat',COAST_FLAT),('shore-convex',COAST_CORNER),('shore-concave',COAST_INNER)]: register(n,i,'shore')
atlas=Image.new('RGBA',(128,64));meta={}
for j,(name,(im,group,anchor)) in enumerate(sprites.items()):
    x=j%8*16;y=j//8*16;atlas.alpha_composite(im,(x,y));meta[name]={'frame':[x,y,*im.size],'palette':group,'anchor':anchor}
atlas.save(P/'atlas.png')
palettes={n:p for n,p in [('water',water),('grass',grass),('wood',wood),('hill',hill),('boat',boat),('port',port),('shore',shore)]}
(P/'atlas.json').write_text(json.dumps({'nativeTile':8,'metaTile':16,'frames':meta,'palettes':palettes},indent=2))
# Actual geographic mask. Each cell remains 4 screen pixels; decoration grid is independent.
world_path=P.parent/'quality-sync/world-1523.json'
if not world_path.exists():world_path=P.parent/'quality/world-1523.json'
data=json.load(open(world_path))
W,H=data['width'],data['height']; rows=[]
for line in data['landRle'].split('/'):
    row=[];v=0
    for n in line.split('.'):
        row.extend([v]*int(n,36));v=1-v
    assert len(row)==W
    rows.append(bytes(row))
assert len(rows)==H
def land(x,y): return 0<=y<H and rows[y][x%W]
def hashxy(x,y):
    z=(x*374761393+y*668265263)&0xffffffff;z=((z^(z>>13))*1274126177)&0xffffffff
    return (z^(z>>16))/4294967296
def anchors(p):
    bx,by=math.floor(p['x']),math.floor(p['y']);c=[]
    for y in range(by-18,by+19):
        for x in range(bx-18,bx+19):
            if land(x,y): c.append((math.hypot(x-bx,y-by),x,y))
    return min(c)[1:] if c else (bx,by)
ports=[(p,*anchors(p)) for p in data['ports']]
def scene(name,offset):
    p=next(p for p in data['ports'] if name in p['name'])
    cx=int(p['x']+offset[0])*4;cy=int(p['y']+offset[1])*4;ox,oy=cx-128,cy-112
    im=Image.new('RGBA',(256,224))
    # Build tiles on world coords to eliminate phase jumps when camera pans.
    for y in range(oy//8*8,oy+224,8):
        for x in range(ox//8*8,ox+256,8):
            t=SEA if hashxy(x//8,y//8)<.51 else SEA2
            im.paste(t,(x-ox,y-oy))
    mask=Image.new('1',(256,224));md=ImageDraw.Draw(mask)
    landtex=Image.new('RGBA',im.size)
    for y in range(oy//8*8,oy+224,8):
        for x in range(ox//8*8,ox+256,8):
            landtex.paste(GRASS if hashxy(x//8+77,y//8)<.5 else GRASS2,(x-ox,y-oy))
    for y in range(oy//4,(oy+224)//4+1):
        for x in range(ox//4,(ox+256)//4+1):
            if land(x,y):md.rectangle((x*4-ox,y*4-oy,x*4-ox+3,y*4-oy+3),fill=1)
    im.paste(landtex,(0,0),mask)
    # Draw narrow shore band on water and small dark/ochre land lip only along south-facing sections.
    d=ImageDraw.Draw(im)
    for y in range(oy//4-1,(oy+224)//4+1):
        for x in range(ox//4-1,(ox+256)//4+1):
            if not land(x,y):continue
            X,Y=x*4-ox,y*4-oy
            for dx,dy in [(0,1),(1,0),(0,-1),(-1,0)]:
                if land(x+dx,y+dy):continue
                if dy:
                    edge=Y+4 if dy>0 else Y-1
                    d.line((X,edge,X+3,edge),fill=shore['f'],width=1)
                    if hashxy(x,y)>.6:d.point((X+1,edge),fill=shore['F'])
                    if dy>0 and hashxy(x//2,y)>.42:
                        d.line((X,Y+3,X+3,Y+3),fill=shore['s'])
                        d.line((X,Y+2,X+2,Y+2),fill=shore['b'])
                        d.point((X,Y+2),fill=shore['h'])
                else:
                    edge=X+4 if dx>0 else X-1
                    d.line((edge,Y,edge,Y+3),fill=shore['f'],width=1)
                    if hashxy(x,y)>.65:d.point((edge,Y+2),fill=shore['F'])
                    if hashxy(x,y//2)>.79:
                        inner=X+3 if dx>0 else X
                        d.line((inner,Y+1,inner,Y+3),fill=shore['s'])
                        d.point((inner,Y+1),fill=shore['h'])
    visible=[(z,x*4+2-ox,y*4+2-oy) for z,x,y in ports if -12<=x*4+2-ox<268 and -12<=y*4+2-oy<236]
    # biome clusters generated from slow varying field, not independent random decoration.
    for ay in range(oy//16*16,oy+224,16):
        for ax in range(ox//16*16,ox+256,16):
            if not all(land(x,y) for x in range(ax//4,ax//4+4) for y in range(ay//4,ay//4+4)):continue
            X,Y=ax-ox,ay-oy
            if any(abs(px-X-8)<15 and abs(py-Y-8)<15 for _,px,py in visible):continue
            lat=data['topLatitude']-ay/4*data['cellDegrees']
            a=math.sin(ax/130+ay/250)+math.cos(ay/95-ax/160)+.45*math.sin(ax/44-ay/66)
            h=hashxy(ax//16,ay//16)
            b=math.sin(ax/92+ay/152)+math.cos(ay/103-ax/208)
            if b>.93 and h>.23:sp=MOUNT if h>.55 else RIDGE
            elif a>-.65 and h>.19:sp=PALMS if abs(lat)<24 else (TREE if h>.38 else PINE)
            else:continue
            im.alpha_composite(sp,(X,Y))
    # Selected port full, other ports full where safe; use compact glyph for close cluster.
    occupied=[]; placements=[]
    def overlaps(box):
        return any(box[0]<r[2] and box[2]>r[0] and box[1]<r[3] and box[3]>r[1] for r in occupied)
    for z,X,Y in sorted(visible,key=lambda t: t[0]['name']!=p['name']):
        selected=z['name']==p['name']
        sp=PORT; a,b=X-8,Y-8
        opts=[(a,b)]
        box=(a,b,a+16,b+16)
        if overlaps(box):
            sp=PORT_MINI
            a,b=X-sp.width//2,Y-sp.height//2
            opts=[(a+dx,b+dy) for dx,dy in [(0,0),(-3,0),(3,0),(0,-3),(0,3),(-5,0),(5,0),(0,-5),(0,5),(-8,0),(8,0),(0,-8),(0,8)]]
        for a,b in opts:
            box=(a,b,a+sp.width,b+sp.height)
            if overlaps(box):continue
            if sp==PORT_MINI and (a!=X-sp.width//2 or b!=Y-sp.height//2):
                d.line((X,Y,a+sp.width//2,b+sp.height//2),fill=port['s'])
            im.alpha_composite(sp,(a,b));occupied.append(box)
            placements.append({'name':z['name'],'actualCoast':[X,Y],'box':list(box),'compact':sp==PORT_MINI});break
        else:
            raise ValueError('unresolved visual overlap '+z['name'])
    (P/(name.split()[0]+'-markers.json')).write_text(json.dumps(placements,indent=2))
    # Choose central ship only if the specified center is water.
    assert not land(cx//4,cy//4),(name,offset)
    im.alpha_composite(EAST,(120,104))
    return im
if __name__=='__main__':
    for name,offset,out in [('Lisbon',(-8,2),'lisbon'),('Cadiz',(-8,9),'gibraltar'),('Jamaica',(0,-6),'jamaica')]:
        s=scene(name,offset)
        s.save(P/(out+'.png'));s.resize((1024,896),Image.Resampling.NEAREST).save(P/(out+'-4x.png'))
    atlas.resize((768,384),Image.Resampling.NEAREST).save(P/'atlas-6x.png')
