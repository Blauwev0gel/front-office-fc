"""Inject V0.9 original art and collision/animation geometry into the V0.7 playable file."""
from pathlib import Path
import base64,re,json,sys
root=Path(__file__).parent
src=Path(sys.argv[1]) if len(sys.argv)>1 else root.parent/'index.html'
out=Path(sys.argv[2]) if len(sys.argv)>2 else root/'index.html'
s=src.read_text()
g=root/'art'/'generated'
maps=json.loads((g/'maps.json').read_text())
for k in ['town','district','harbour','marketroom','tavern','guildroom','yard','palace','heroWalk','npcWalk','boatDirections','boat','coast','collision','oceanTile','grass','mountain','tree','port','paper']:
 p=g/(k+'.png')
 b64=base64.b64encode(p.read_bytes()).decode()
 # Keep single-file / offline image loader.
 r='"'+k+'":['+','.join("'"+b64[i:i+4096]+"'" for i in range(0,len(b64),4096))+'].join(\'\')'
 s,n=re.subn(r'"'+k+r'":\[[\s\S]*?\]\.join\(\x27\x27\)',lambda m:r,s,count=1)
 if n!=1: raise RuntimeError('missing asset '+k)
def sub(a,b):
 global s
 if a not in s:raise RuntimeError('missing '+a[:120])
 s=s.replace(a,b,1)
a=s.index('// Frames extracted from Retro RPG Sprite Reference Sheet.png')
b=s.index('function drawShip(',a)
people={
'town':[(2,'Sailor',[[64,158],[100,158],[100,138],[64,138],[64,158]],'The tide is turning. A good time to sail.'),(4,'Market customer',[[197,125],[188,145],[152,145],[152,125],[197,125]],'Wine from Lisbon sells well in Porto.'),(1,'Merchant',[[150,158],[184,158],[184,164],[150,164],[150,158]],'Visit the merchants guild for commissions.')],
'district':[(3,'Harbour officer',[[57,120],[91,120],[91,152],[57,152],[57,120]],'The harbour master can provision your ship.'),(1,'Trader',[[116,121],[147,121],[147,159],[116,159],[116,121]],'Prices vary from port to port.'),(5,'Innkeeper',[[174,117],[201,117],[201,149],[174,149],[174,117]],'The tavern is the place to hear rumours.')],
}
more={'harbour':(2,'Deckhand','We are taking on supplies.'),'marketroom':(1,'Trader','Check the local price before buying.'),'tavern':(4,'Traveller','The people of Porto welcome trading ships.'),'guildroom':(1,'Guild member','A successful contract earns fame.'),'yard':(8,'Shipyard hand','Keep the hull in sound condition.'),'palace':(3,'Guard','The governor receives visitors at the dais.')}
for k,(role,name,line) in more.items():people[k]=[(role,name,maps[k]['visitor'],line)]
people={k:[dict(role=r,name=n,route=route,lines=[l]) for r,n,route,l in v] for k,v in people.items()}
js='''
// Original native 16x16 Far Horizons actors. The foot anchor is always (8,15).
function actorSprite(sheet,row,col,x,y,offset=0){g.drawImage(sheet,offset+col*16,row*16,16,16,Math.round(x)-8,Math.round(y)-15,16,16)}
function drawHero(x,y){let f=heroFrame();actorSprite(art.heroWalk,f.row,f.col,x,y)}
const SCENE_MAPS=MAP_JSON;
const peopleByScene=PEOPLE_JSON;
function terrainWalk(scene,x,y){const m=SCENE_MAPS[scene];return !!m&&inside(x,y,m.bounds)&&!m.blocks.some(r=>inside(x,y,r));}
let npcClock=0,npcScene=null,npcActors=[];
function npcAt(p,t){const segments=p.route.slice(1).map((v,j)=>({from:p.route[j],to:v,len:Math.hypot(v[0]-p.route[j][0],v[1]-p.route[j][1])}));
 const length=segments.reduce((n,v)=>n+v.len/.38+44,0);t%=length;
 for(const seg of segments){let duration=seg.len/.38;if(t<duration+44){let travel=Math.min(t,duration),f=travel/duration,dx=seg.to[0]-seg.from[0],dy=seg.to[1]-seg.from[1],row=Math.abs(dx)>Math.abs(dy)?dx>0?2:3:dy>0?0:1;return {...p,x:seg.from[0]+dx*f,y:seg.from[1]+dy*f,row:t<duration?row:0,col:t<duration?Math.floor(travel/7)%4:0};}t-=duration+44}
 return {...p,x:p.route[0][0],y:p.route[0][1],row:0,col:0}
}
function ensureNPCs(){if(npcScene!==s.scene){npcScene=s.scene;npcActors=(peopleByScene[s.scene]||[]).map((p,i)=>({p,t:i*63,pos:npcAt(p,i*63)}));}}
function npcPositions(){ensureNPCs();return npcActors.map(a=>a.pos)}
function staticPeople(){return (SCENE_MAPS[s.scene]?.stationary||[]).map(([role,x,y])=>({role,x,y,row:0,col:0}));}
function clearsActor(nx,ny,x,y,p,r=8){const d=dist(nx,ny,p.x,p.y),prev=dist(x,y,p.x,p.y);return d>=r||d>prev+.001;}
function updateNPCs(){ensureNPCs();for(const a of npcActors){let v=npcAt(a.p,a.t+1),prev=a.pos;
 if(terrainWalk(s.scene,v.x,v.y)&&clearsActor(v.x,v.y,prev.x,prev.y,s)&&npcActors.every(b=>a===b||clearsActor(v.x,v.y,prev.x,prev.y,b.pos))&&staticPeople().every(p=>clearsActor(v.x,v.y,prev.x,prev.y,p))){a.t++;a.pos=v;}
 else a.pos={...prev,col:0};}}
function actorWalk(scene,x,y){return terrainWalk(scene,x,y)&&[...npcPositions(),...staticPeople()].every(p=>clearsActor(x,y,s.x,s.y,p));}
function drawGroundActors(){let list=[...npcPositions(),...staticPeople()].map(p=>({...p,hero:false}));list.push({x:s.x,y:s.y,hero:true});list.sort((a,b)=>a.y-b.y);for(let p of list){if(p.hero)drawHero(p.x,p.y);else actorSprite(art.npcWalk,p.row,p.col,p.x,p.y,(p.role-1)*64)}}
function nearestPerson(){return npcPositions().map(p=>({...p,d:dist(s.x,s.y,p.x,p.y)})).sort((a,b)=>a.d-b.d).find(p=>p.d<14)}
'''.replace('MAP_JSON',json.dumps(maps,separators=(',',':'))).replace('PEOPLE_JSON',json.dumps(people,separators=(',',':')))
s=s[:a]+js+s[b:]
a=s.index('const DOORS='); b=s.index('const oldInitial=',a)
s=s[:a]+"for(const [key,r] of Object.entries(ROOMS)){r.counter=SCENE_MAPS[key].counter;r.door=[128,214];}\nconst DOORS={town:SCENE_MAPS.town.doors,district:SCENE_MAPS.district.doors};\n"+s[b:]
a=s.index('const oldTownWalk=');b=s.index('const oldMove=',a)
s=s[:a]+'''townWalk=function(x,y){return actorWalk('town',x,y)};
function districtWalk(x,y){return actorWalk('district',x,y)}
function roomWalk(x,y){return actorWalk(s.scene,x,y)}
'''+s[b:]
sub("function leaveRoom(){let r=s.returnSpot||{scene:'town',x:81,y:141}","function leaveRoom(){let r=s.returnSpot||{scene:'town',x:76,y:150}")
sub("changeScene('district',128,192)","changeScene('district',128,198)")
sub("changeScene('town',40,60)","changeScene('town',26,30)")
sub("changeScene(d.room,128,190)","changeScene(d.room,128,210)")
sub("if(!s.menu)npcClock++;oldUpdate()","if(!s.menu){npcClock++;updateNPCs()}oldUpdate()")
sub("g.rect(0,203,256,21);","g.rect(0,184,115,40);g.rect(141,184,115,40);g.rect(115,194,26,30);")
sub("const quayAnchors=[[126,112],[143,112],[160,111],[171,119],[190,139],[204,123]];","const quayAnchors=[[153,125],[166,125],[174,138],[189,141],[203,132],[210,116]];")
sub("dist(s.x,s.y,x,y)<20","dist(s.x,s.y,x,y)<15")
sub("s=initial();npcClock=0;arrivalArmed=true;","s=initial();npcClock=0;npcScene=null;npcActors=[];arrivalArmed=true;")
sub("function localWater(x,y){if(x<6||x>249||y<6||y>217)return false;return collision[Math.floor(y)*256+Math.floor(x)]>120}","function localWater(x,y){if(x<6||x>249||y<6||y>217)return false;return collision[Math.floor(y)*256+Math.floor(x)]>120}")
sub("window.FH={npcPositions,","window.FH={terrainWalk,sceneMaps:SCENE_MAPS,peopleByScene,npcPositions,")
s=s.replace('#439ecb','#69b0bb').replace('#9d8033','#a58c64').replace('#d2bb63','#e4cc94').replace('#887230','#a79170').replace('#a88d36','#d5bb81').replace('#80cde5','#c3ddd0')
s=s.replace('V0.7','V0.9').replace('Living Ports','Native Pixel Edition')
sub("if(s.scene==='district'){for(let d of DOORS.district.slice(0,3)){fill(d.x-25,101,50,11,'#19233b');text(d.label==='Shipyard'?'Yard':d.label,d.x,102,'center')}}","")
# Fix label widths for six-pixel bitmap text.
s=s.replace('label.length*5+16','label.length*6+16')
# Browser canvas only; keyboard and touch play preserved.
out.write_text(s)
(root/'check.js').write_text(re.search(r'<script>([\s\S]*?)</script>',s).group(1))
print(out,out.stat().st_size)
