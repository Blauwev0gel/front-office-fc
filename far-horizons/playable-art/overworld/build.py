from PIL import Image,ImageDraw
import json,base64,io,re,hashlib,sys
from pathlib import Path
ROOT=Path(__file__).parent
src=Path(sys.argv[1]) if len(sys.argv)>1 else ROOT.parent/'world/index.html'
sheetpath=Path(sys.argv[2]) if len(sys.argv)>2 else ROOT.parent/'source/Far Horizons SNES Sprite Reference Sheet.png'
s=src.read_text()
assert hashlib.sha1(('blob '+str(len(src.read_bytes()))+'\0').encode()+src.read_bytes()).hexdigest()=='fa324c2c5fbddacaa4bb42de0b618c1d8c838e16', 'Build against the pinned pre-renderer HTML blob.'
def extract(key):
 m=re.search(r'"'+key+r'":\[([^\]]+)\]',s)
 return Image.open(io.BytesIO(base64.b64decode(''.join(re.findall(r'"([^"]+)"',m.group(1)))))).convert('RGBA')
coast=extract('coast')
# These are native 1:1 crops from the existing original in-game coastal artwork.
# Source sheet is an original design composite. Its artwork cells measure ~64px
# across a 16-pixel foreground unit. Extract consistently with integer 4:1 nearest.
sheet=Image.open(sheetpath).convert('RGBA')
patches={
 'meadow':(37,843,101,907),
 'forestA':(37,926,101,990),'forestB':(114,926,178,990),'forestC':(195,847,259,911),
 'ridgeA':(407,851,495,915),'ridgeB':(195,925,291,993),
}
atlas=Image.new('RGBA',(128,96));meta={}
positions={'seaA':(0,0),'seaB':(16,0),'seaC':(32,0),'seaD':(48,0),'meadow':(64,0),'forestA':(0,16),'forestB':(16,16),'forestC':(32,16),'ridgeA':(48,16),'ridgeB':(80,16)}
for k,b in patches.items():
 im=sheet.crop(b);im=im.resize((im.width//4,im.height//4),Image.Resampling.NEAREST)
 # Isolate golden mountain composition from its green background; preserve existing RGB.
 if k.startswith('ridge'):
  pix=im.load()
  for yy in range(im.height):
   for xx in range(im.width):
    r,g,b0,a=pix[xx,yy]
    if g>r*1.10 or b0>r*1.15:pix[xx,yy]=(r,g,b0,0)
 x,y=positions[k];atlas.paste(im,(x,y));meta[k]={'source':'Far Horizons SNES Sprite Reference Sheet.png','sourceCrop':list(b),'integerScale':4,'frame':[x,y,im.width,im.height]}
# Native 32px low-contrast original coast RGB patch, chosen for the closest opposing edges.
# The original composite makes its sea alpha-zero; restore only those original RGB pixels.
waterBox=(214,136,246,168)
water=coast.crop(waterBox).convert('RGB').convert('RGBA')
atlas.paste(water,(80,48));meta['sea']={'source':'ART.coast underlying ocean RGB','sourceCrop':list(waterBox),'frame':[80,48,32,32]}
port=extract('port');atlas.paste(port,(0,64));meta['port']={'source':'ART.port','frame':[0,64,19,19],'anchor':[9,10]}
cliffBox=(76,113,91,119)
cliff=coast.crop(cliffBox);strip=Image.new('RGBA',(16,6));strip.paste(cliff,(0,0));strip.paste(cliff.crop((14,0,15,6)),(15,0))
for i,k in enumerate(['shoreS','shoreW','shoreN','shoreE']):
 im=strip.rotate(-90*i,expand=True);x,y=[(0,40),(20,40),(32,40),(52,40)][i];atlas.paste(im,(x,y));meta[k]={'source':'ART.coast','sourceCrop':list(cliffBox),'rotationCW':90*i,'frame':[x,y,im.width,im.height]}
atlas.save(ROOT/'overworld-atlas.png')
meta={'sourceHtmlGitBlob':'fa324c2c5fbddacaa4bb42de0b618c1d8c838e16','source':'Original Far Horizons sprite sheet and existing ART.coast / ART.port','frames':meta}
(ROOT/'overworld-atlas.json').write_text(json.dumps(meta,indent=2)+'\n')
# Embed exact atlas bytes, no secondary asset network requests.
encoded=base64.b64encode((ROOT/'overworld-atlas.png').read_bytes()).decode()
s=s.replace('const ART={','const ART={\n"regionalAtlas":"'+encoded+'",',1)
a=s.index('let regionalArt=null;');b=s.index('let chartArt=null;',a)
renderer=(ROOT/'renderer.js').read_text().replace('__ATLAS_FRAMES__',json.dumps({k:v['frame'] for k,v in meta['frames'].items()},separators=(',',':')))
s=s[:a]+renderer+'\n'+s[b:]
a=s.index("if(s.scene==='regional'){if(!regionalArt)");b=s.index("else{if(s.scene==='sea')",a)
s=s[:a]+"if(s.scene==='regional'){drawRegional()}"+s[b:]
# Expose read-only project/port rendering helpers for visual regression.
s=s.replace('window.FH={worldData:WORLD,','window.FH={regionalView:()=>regionalView(),regionalPorts:()=>regionalPortAnchors(),worldData:WORLD,',1)
(Path(sys.argv[3]) if len(sys.argv)>3 else ROOT/'index.html').write_text(s)
