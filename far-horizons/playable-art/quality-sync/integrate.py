from pathlib import Path
from PIL import Image
import base64,json,re,io
P=Path(__file__).parent
s=(P.parent/'overworld/index.html').read_text()
data=json.loads((P/'world-1523.json').read_text())
s=re.sub(r'const WORLD=.*?;\n','const WORLD='+json.dumps(data,ensure_ascii=False,separators=(',',':'))+';\n',s,count=1)
atlas=Image.open(P/'regionalAtlas.png').convert('RGBA');atlas.paste(Image.open(P/'water-new.png'),(80,48))
coast=Image.open(P.parent/'overworld/coast.png').convert('RGB')
atlas.paste(coast.crop((85,121,89,122)).convert('RGBA'),(0,85))
atlas.paste(coast.crop((77,115,81,117)).convert('RGBA'),(8,85))
atlas.save(P/'regional-refined.png')
meta=json.loads((P.parent/'overworld/overworld-atlas.json').read_text());frames={k:v['frame'] for k,v in meta['frames'].items()}
frames.update({'foam':[0,85,4,1],'rock':[8,85,4,2]})
meta['frames']['sea']={'source':'Far Horizons SNES Sprite Reference Sheet.png','sourceCrop':[360,325,488,453],'nearestScale':4,'frame':[80,48,32,32]}
meta['frames']['foam']={'source':'ART.coast','sourceCrop':[85,121,89,122],'frame':[0,85,4,1]};meta['frames']['rock']={'source':'ART.coast','sourceCrop':[77,115,81,117],'frame':[8,85,4,2]}
(P/'regional-meta.json').write_text(json.dumps(meta,indent=2)+'\n')
def replace_asset(key,path):
 global s
 pat = r"""["]"""+key+r"""["]\s*:\s*(\[[^\]]+\](?:\.join\(''\))?|["][^"]+["])"""
 v=base64.b64encode(path.read_bytes()).decode()
 s,n=re.subn(pat,lambda m:'"'+key+'":"'+v+'"',s,count=1);assert n==1,key
for k,f in [('regionalAtlas','regional-refined.png'),('town','town-new.png'),('district','district-new.png'),('boatDirections','ship-art.png'),('oceanTile','water-new.png')]:replace_asset(k,P/f)
a=s.index('// Far Horizons native regional sailing viewport');b=s.index('let chartArt=null;',a)
s=s[:a]+(P/'renderer.js').read_text().replace('__ATLAS_FRAMES__',json.dumps(frames,separators=(',',':')))+'\n'+s[b:]
# Keep docks actionable at the new higher geography resolution.
s=s.replace('a.d<=T*1.65?a:null','a.d<=4.5?a:null').replace('if(d<T)return {...p','if(d<4.5)return {...p')
# Prevent long harbour names overflowing their box. Width measured at runtime from actual bitmap font.
s=s.replace("windowBox(4,193,Math.min(140,near.length*5+16),17);text(near,10,198)","let label=near.length>36?near.slice(0,33)+'...':near;windowBox(4,193,Math.min(248,label.length*6+16),17);text(label,10,198)")
# Actual collision geometry for the new town backgrounds; doors and actors remain at original coordinates.
s=re.sub(r'function townWalk\(x,y\)\{.*?\}',"function townWalk(x,y){if(x<6||x>249||y<10||y>158)return false;return ![[57,61,105,119],[151,28,199,92],[210,61,255,119],[0,0,34,30],[40,0,74,30],[98,0,132,30],[98,38,132,68],[215,0,249,30],[0,72,34,102]].some(r=>inside(x,y,r))}",s,count=1)
s=s.replace('[[14,24,79,98],[96,24,161,98],[178,24,243,98]]','[[24,39,70,97],[105,33,153,97],[187,39,235,97],[0,0,34,30],[78,0,112,30],[160,0,194,30],[224,0,250,30]]')
# Reuse a full four-connected ocean search for repeated courses from the same origin.
a=s.index('function plot(i)'); b=s.index('function ',a+15)
s=s[:a]+"""let routeCache=null;
function plot(i){
 if(!ports[i])return;
 if(s.scene!=='regional')world();
 const startX=Math.floor(wrapX(s.x)/T),startY=Math.floor(s.y/T),p=ports[i],endX=Math.floor(p.x/T),endY=Math.floor(p.y/T);
 const start=startY*W+startX,end=endY*W+endX;
 if(!routeCache||routeCache.start!==start){
  const queue=new Int32Array(W*H),prev=new Int32Array(W*H).fill(-1);let tail=1;queue[0]=start;prev[start]=start;
  for(let k=0;k<tail;k++){
   const n=queue[k],x=n%W,y=(n/W)|0;
   let X=x===W-1?0:x+1,v=y*W+X;if(prev[v]===-1&&!land(X,y)){prev[v]=n;queue[tail++]=v}
   X=x===0?W-1:x-1;v=y*W+X;if(prev[v]===-1&&!land(X,y)){prev[v]=n;queue[tail++]=v}
   v=n+W;if(y+1<H&&prev[v]===-1&&!land(x,y+1)){prev[v]=n;queue[tail++]=v}
   v=n-W;if(y>0&&prev[v]===-1&&!land(x,y-1)){prev[v]=n;queue[tail++]=v}
  }
  routeCache={start,prev};
 }
 const prev=routeCache.prev;
 if(prev[end]===-1){s.notice='No safe route found.';close();return}
 let route=[];for(let n=end;n!==start;n=prev[n])route.push({x:(n%W)*T+T/2,y:Math.floor(n/W)*T+T/2});
 s.route=route.reverse();s.destination=i;close();s.notice=s.route.length?'Course plotted to '+p.name:'Arrived at '+p.name+'. Press A to enter.';
}
"""+s[b:]
# Fine raster world route remains same exact four-connected algorithm and mask.
(P/'index.html').write_text(s)
