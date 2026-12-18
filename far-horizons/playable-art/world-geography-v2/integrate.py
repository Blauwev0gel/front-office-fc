from pathlib import Path
import base64,re,json,sys
P=Path(__file__).resolve().parent
base=Path(sys.argv[1]) if len(sys.argv)>1 else P.parent/'harbor-live/index.html'
out=Path(sys.argv[2]) if len(sys.argv)>2 else P/'index.html'
s=base.read_text()
def asset(name,file):
 global s
 data=base64.b64encode((P/file).read_bytes()).decode()
 pattern=r'("'+name+r'"\s*:\s*")[^"]+(")'
 if re.search(pattern,s):s=re.sub(pattern,lambda m:m[1]+data+m[2],s,count=1)
 else:
  # ART object is JSON, preserve original data.
  s=s.replace('const ART={','const ART={"'+name+'":"'+data+'",',1)
asset('boatDirections','ships.png');asset('worldSurface','surface.png');asset('worldShore','shore.png')
assert '"worldSurface":' in s and '"worldShore":' in s
s=re.sub(r'const WORLD=\{[^\n]*\};',lambda m:'const WORLD='+ (P/'world-1523.json').read_text()+';',s,count=1)
start=s.index('// Real 0.125-degree land/water grid.');end=s.index('let chartArt=null;',start)
old=s[start:end];frames=re.search(r'REG_FRAMES=(\{[^;]+?\}), ART_TILE',old)[1]
# previous harbor sprite is a dedicated art override; leave it intact.
new=(P/'renderer.js').read_text().replace('__ATLAS_FRAMES__',frames)
s=s[:start]+new+'\n'+s[end:]
# Compact predecessors: store single back-direction byte, not a full 32-bit index.
s=s.replace('prev=new Int32Array(W*H).fill(-1)','prev=new Uint8Array(W*H)').replace('prev[start]=start','prev[start]=5')
s=s.replace('prev[v]===-1&&!land(X,y)){prev[v]=n;','prev[v]===0&&!land(X,y)){prev[v]=2;',1)
s=s.replace('prev[v]===-1&&!land(X,y)){prev[v]=n;','prev[v]===0&&!land(X,y)){prev[v]=1;',1)
s=s.replace('prev[v]===-1&&!land(x,y+1)){prev[v]=n;','prev[v]===0&&!land(x,y+1)){prev[v]=4;',1)
s=s.replace('prev[v]===-1&&!land(x,y-1)){prev[v]=n;','prev[v]===0&&!land(x,y-1)){prev[v]=3;',1)
s=s.replace('if(prev[end]===-1)','if(prev[end]===0)')
s=s.replace('for(let n=end;n!==start;n=prev[n])','for(let n=end;n!==start;n=prev[n]===1?(n%W===W-1?n-W+1:n+1):prev[n]===2?(n%W===0?n+W-1:n-1):prev[n]===3?n+W:n-W)')
# Preserve calendar travel scale, keep incremental collision and visible wake.
s=s.replace('s.steps+=travel;if(s.steps>140)','s.steps+=travel*(s.scene===\'regional\'?.5:1);if(s.steps>140)',1)
s=s.replace('if(d<.8){s.x=t.x;s.y=t.y;s.route.shift();','if(d<.8){if(d>.001)s.heading=(Math.round(Math.atan2(t.y-s.y,dx)/(Math.PI/4))+8)%8;s.x=t.x;s.y=t.y;s.route.shift();',1)
# Chart downsample directly; avoids allocating full-world RGBA buffer and millions of draw calls.
s=s.replace("chartArt.width=W;chartArt.height=H;let q=chartArt.getContext('2d');q.fillStyle='#3756ab';q.fillRect(0,0,W,H);q.fillStyle='#4a9c51';for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(land(x,y))q.fillRect(x,y,1,1);","chartArt.width=720;chartArt.height=314;let q=chartArt.getContext('2d'),im=q.createImageData(720,314);for(let y=0;y<314;y++)for(let x=0;x<720;x++){let k=(y*720+x)*4,c=land(Math.floor((x+.5)*W/720),Math.floor((y+.5)*H/314))?[74,156,81]:[49,89,165];im.data.set([...c,255],k)}q.putImageData(im,0,0);")
s=s.replace('(Math.floor(tick/14)%2)*24','(s.move?Math.floor(tick/14)%2:0)*24').replace('frame:Math.floor(tick/14)%2','frame:s.move?Math.floor(tick/14)%2:0')
# Use dedicated harbor marker from prior build when present, not legacy atlas marker.
# Inspect actual override below; if none, previous branch used image in atlas directly.
out.write_text(s)
print('HTML bytes',len(s.encode()))
