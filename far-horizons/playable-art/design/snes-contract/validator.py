"""Far Horizons native art gate. Usage: python validator.py manifest.json
Requires Pillow. A PASS is a technical check only, not art approval.
Manifest schema documented in MANIFEST_FORMAT.md.
"""
import json, sys
from pathlib import Path
from PIL import Image

def validate(m, root):
    errors=[]
    def ck(cond,msg):
        if not cond: errors.append(msg)
        return cond
    ck(m.get("viewport")==[256,224],"viewport must be 256x224")
    ck(m.get("hardware_tile")==[8,8],"hardware tile must be 8x8")
    ck(m.get("metatile")==[16,16],"metatile must be 16x16")
    banks=m.get("banks",{})
    used={}
    for layer,limit,size in (("BG",8,16),("OBJ",8,16),("BG3",8,4)):
        groups=banks.get(layer,{})
        ck(0<len(groups)<=limit,f"{layer}: requires 1..{limit} declared banks")
        for key,colors in groups.items():
            if not ck(str(key).isdigit() and 0<=int(key)<limit,f"{layer}/{key}: invalid bank ID"): continue
            if not ck(len(colors)==size and colors[0] is None,f"{layer}/{key}: {size} indices, zero transparent"):continue
            for j,c in enumerate(colors[1:],1):
                if c is None: continue
                if ck(isinstance(c,list) and len(c)==3 and all(type(v)==int and 0<=v<=31 for v in c),f"{layer}/{key}/{j}: not RGB555"):
                    if layer in ("BG","BG3"):
                        slot=int(key)*size+j
                        prev=used.get(slot)
                        ck(prev is None or prev==c,f"BG3/BG CGRAM conflict at shared index {slot}")
                        used[slot]=c
    required={"BG1","BG2","BG3","OBJ"}
    actual=set()
    for i,e in enumerate(m.get("assets",[])):
        lab=e.get("name",str(i)); layer=e.get("layer"); actual.add(layer)
        if not ck(layer in required,f"{lab}: unknown layer"):continue
        group="BG" if layer in ("BG1","BG2") else layer
        colors=banks.get(group,{}).get(str(e.get("bank")))
        if not ck(colors is not None,f"{lab}: missing shared bank"):continue
        allowed={(0,0,0,0)}
        for c in colors[1:]:
            if isinstance(c,list) and len(c)==3 and all(type(v)==int and 0<=v<=31 for v in c):
                allowed.add(tuple(round(255*v/31) for v in c)+(255,))
        try: im=Image.open(root/e["file"]).convert("RGBA")
        except Exception as exc: errors.append(f"{lab}: asset unreadable: {exc}");continue
        x,y,w,h=e["rect"]; kind=e.get("kind")
        sizes={"tile":{(8,8)},"metatile":{(16,16)},"character":{(16,16)},"ship":{(16,16),(16,24)},"portrait":{(64,80)},"ui-tile":{(8,8)}}
        if not ck(kind in sizes and (w,h) in sizes.get(kind,set()),f"{lab}: wrong {kind} dimensions"):continue
        if not ck(x>=0 and y>=0 and x+w<=im.width and y+h<=im.height and x%8==y%8==0,f"{lab}: rect off grid/bounds"):continue
        ck((layer=="OBJ")== (kind in ("ship","character")),f"{lab}: wrong layer for sprite/terrain")
        ck((layer=="BG3")== (kind=="ui-tile"),f"{lab}: wrong UI layer")
        if layer=="OBJ": ck(e.get("anchor") is not None and len(e["anchor"])==2 and 0<=e["anchor"][0]<w and 0<=e["anchor"][1]<h,f"{lab}: missing or out-of-bounds anchor")
        # Normalize alpha-zero pixels, reject fractional alpha and out-of-bank colors.
        bad={px for px in im.crop((x,y,x+w,y+h)).getdata() if px[3]!=0 and px not in allowed}
        ck(not bad,f"{lab}: {len(bad)} out-of-bank or fractional-alpha colors")
    ck(required<=actual,"manifest must cover BG1, BG2, BG3 and OBJ")
    for key in ("world","town"):
        try: im=Image.open(root/m["proof"][key]).convert("RGBA")
        except Exception as exc: errors.append(f"{key} proof missing: {exc}");continue
        ck(im.size==(256,224),f"{key}: proof is not native 256x224")
        levels={round(255*v/31) for v in range(32)}
        ck(all(a==255 and r in levels and g in levels and b in levels for r,g,b,a in im.getdata()),f"{key}: proof not opaque RGB555")
    ui=m.get("ui",{})
    ck(ui.get("glyph")==[8,8] and ui.get("margin")==8 and ui.get("padding")==8 and ui.get("line_height")==16,"UI typography/padding contract violated")
    ck(ui.get("nine_slice")==[8,8],"UI requires 8x8 nine-slice")
    for key,target in (("dialogue",[240,64]),("portrait",[64,80]),("header",[240,24])):
        rect=ui.get(key,[])
        ck(len(rect)==4 and rect[2:]==target and all(v%8==0 for v in rect),f"UI {key}: wrong native size/grid")
        if len(rect)==4:
            x,y,w,h=rect
            ck(x>=8 and y>=8 and x+w<=248 and y+h<=216,f"UI {key}: outside safe margins")
    panels=ui.get("ledger_panels",[])
    ck(len(panels) in (2,3),"ledger screen needs 2 or 3 panels including header")
    for i,p in enumerate(panels):
        x,y,w,h=p
        ck(x>=8 and y>=8 and w>16 and h>16 and x+w<=248 and y+h<=216 and all(v%8==0 for v in p),f"ledger panel {i}: invalid grid/size")
        for q in panels[:i]:
            X,Y,W,H=q
            ck(x+w<=X or X+W<=x or y+h<=Y or Y+H<=y,f"ledger panels overlap: {p} vs {q}")
    ck(bool(panels) and ui.get("header") in panels,"ledger header must be one of the panels")
    return errors

def main():
    p=Path(sys.argv[1]).resolve()
    try: errors=validate(json.loads(p.read_text()),p.parent)
    except Exception as exc: errors=[f"invalid manifest: {exc}"]
    print("\n".join(errors) if errors else "PASS: native dimensions, palette assignment, pixel data, proof frames, UI geometry. Visual approval still required.")
    return bool(errors)
if __name__=="__main__":sys.exit(main())
