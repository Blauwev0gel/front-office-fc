"""Native 16x16 hand-authored Far Horizons harbor marker from the user's illustration.
No pixels sampled from the reference game. Requires Pillow.
"""
from PIL import Image
from pathlib import Path
import base64,re
HERE=Path(__file__).resolve().parent
# Four separate material ramps, one transparent index. RGB555-expanded.
raw={
'.':None,'k':'39201c','r':'962b1a','t':'cf4726','h':'fa8844',
's':'a99277','p':'ddc496','w':'fff2cf','g':'655973','v':'b8b9d1',
'b':'154389','c':'326bc7','a':'76a8ef','y':'ffad42','o':'b86d29','d':'6c3028'
}
def snes(hexcolor):
    return tuple(round(round(int(hexcolor[i:i+2],16)*31/255)*255/31) for i in (0,2,4))+(255,)
palette={key:snes(col) if col else (0,0,0,0) for key,col in raw.items()}
# Left = customs house; right = lighthouse. Dark outlines, warm roof ridge,
# sail-blue windows/door and harbor water, masonry landing and paired bollards.
rows=[
'.....kk....'+'.....',
'....kwpk...'+'.....',
'...ktrtrk..'+'.....',
'..kthttrrk.'+'..k..',
'.ktrrtrrrdk'+'.kvk.',
'krttrwtrrdk'+'kvvgk',
'krrwpwprrdk'+'kback',
'.kwwbybwwwk'+'kwawk',
'.kwbwwwbwpk'+'hoook',
'.kwcwbwcwpk'+'hwyok',
'.kwwwbcwwpk'+'hyook',
'.kpskbcpssk'+'hoook',
'kwppwwwpppk'+'wppsk',
'ksppbcappsk'+'psssk',
'.kkkocayokk'+'kkkk.',
'....kokok..'+'.....',
]
assert len(rows)==16 and all(len(r)==16 for r in rows),[(i,r,len(r)) for i,r in enumerate(rows)]
im=Image.new('RGBA',(16,16));im.putdata([palette[c] for row in rows for c in row]);im.save(HERE/'harbor-marker.png')
assert len(set(im.getdata()))<=16 and all(a in (0,255) for _,_,_,a in im.getdata())
# Preview with the production world background, never smoothed.
preview=Image.new('RGBA',(16,16),'#37a84e');preview.alpha_composite(im)
preview.resize((384,384),Image.Resampling.NEAREST).save(HERE/'harbor-preview.png')
# Integration takes an existing standalone HTML build. No gameplay code changes.
if __name__=='__main__':
    import sys
    if len(sys.argv)==3:
        src,dst=map(Path,sys.argv[1:])
        html=src.read_text()
        encoded=base64.b64encode((HERE/'harbor-marker.png').read_bytes()).decode()
        assert html.count('const ART={\n')==1
        html=html.replace('const ART={\n','const ART={\n"harborMarker":"'+encoded+'",\n',1)
        old="regSprite('port',Math.round(X)-9,Math.round(Y)-10)"
        new="g.drawImage(art.harborMarker,Math.round(X)-8,Math.round(Y)-8)"
        assert html.count(old)==1
        html=html.replace(old,new,1)
        dst.write_text(html)
