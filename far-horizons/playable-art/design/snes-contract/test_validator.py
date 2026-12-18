from validator import validate
from PIL import Image
from pathlib import Path
import tempfile, copy
with tempfile.TemporaryDirectory() as d:
    p=Path(d)
    Image.new("RGBA",(64,80),(255,255,255,255)).save(p/"fixture.png")
    Image.new("RGBA",(256,224),(255,255,255,255)).save(p/"proof.png")
    pal16=[None,[31,31,31]]+[None]*14; pal4=[None,[31,31,31],None,None]
    m=dict(viewport=[256,224],hardware_tile=[8,8],metatile=[16,16],banks={"BG":{"0":pal16},"OBJ":{"0":pal16},"BG3":{"0":pal4}},assets=[dict(name=l,layer=l,bank=0,kind=k,rect=r,file="fixture.png",anchor=[8,15]) for l,k,r in [("BG1","tile",[0,0,8,8]),("BG2","tile",[0,0,8,8]),("BG3","ui-tile",[0,0,8,8]),("OBJ","character",[0,0,16,16])]],proof={"world":"proof.png","town":"proof.png"},ui=dict(glyph=[8,8],margin=8,padding=8,line_height=16,nine_slice=[8,8],dialogue=[8,152,240,64],portrait=[8,136,64,80],header=[8,8,240,24],ledger_panels=[[8,8,240,24],[8,40,136,176],[152,40,96,176]]))
    assert validate(m,p)==[],validate(m,p)
    n=copy.deepcopy(m); n["banks"]["BG3"]["0"][1]=[31,0,0]
    assert any("CGRAM conflict" in s for s in validate(n,p))
    n=copy.deepcopy(m); n["assets"][3]["rect"]=[0,0,16,24]
    assert any("wrong character" in s for s in validate(n,p))
    n=copy.deepcopy(m); n["ui"]["ledger_panels"][2]=[136,40,112,176]
    assert any("overlap" in s for s in validate(n,p))
    Image.new("RGBA",(64,80),(255,0,0,128)).save(p/"fixture.png")
    assert any("fractional-alpha" in s for s in validate(m,p))
print("5 checks passed: valid fixture, shared bank conflict, sprite size, overlapping panes, invalid alpha/color")
