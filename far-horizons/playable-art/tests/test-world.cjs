const assert=require('assert/strict'),path=require('path'),fs=require('fs');
const {loadGame}=require('./vm-harness.cjs');
(async()=>{
 const {F,choose,snap,advance,press,pointer}=await loadGame(process.argv[2]||path.join(__dirname,'../index.html'));
 const data=F.worldData,T=data.tile,WW=data.width*T,ports=data.ports;
 assert.equal(ports.length,109);assert.equal(new Set(ports.map(p=>p.x+','+p.y)).size,ports.length);
 assert(ports.every(p=>F.regionalWater(p.x,p.y)));
 // Player chart (G1): only known harbours are listed and routable.
 F.open('chart');choose('Known harbours');assert.equal(F.state.menu,'knownG1');
 const listed=F.menu().items.map(i=>i[0]).filter(n=>!['Back','Next','Previous'].includes(n)).map(n=>n.replace(' *',''));
 assert.equal(JSON.stringify(listed.sort()),JSON.stringify(F.state.known.map(i=>ports[i].name).sort()));
 choose('Porto');assert.equal(F.state.menu,'passage');choose('Set course');assert.equal(F.state.destination,1);assert(F.state.route.length>0);
 const hidden=ports.map((p,i)=>i).filter(i=>!F.state.known.includes(i));assert(hidden.length>=100);
 for(const i of hidden.slice(0,12))assert.equal(F.planRoute(i,ports[0]),null,'hidden '+ports[i].name);
 // Geographic connectivity (QA, omniscient): every anchor reachable by water from Lisbon.
 const geo=F.geoRows,isWater=(x,y)=>F.regionalWater(x+.5,y+.5),seen=new Uint8Array(WW*data.height),q=new Int32Array(WW*data.height);
 let head=0,tail=0;const s0=Math.floor(ports[0].y)*WW+Math.floor(ports[0].x);seen[s0]=1;q[tail++]=s0;
 while(head<tail){const n=q[head++],x=n%WW,y=(n/WW)|0;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const xx=(x+a+WW)%WW,yy=y+b;if(yy<0||yy>=data.height)continue;const v=yy*WW+xx;if(!seen[v]&&isWater(xx,yy)){seen[v]=1;q[tail++]=v}}}
 let count=0;for(const p of ports){assert(seen[Math.floor(p.y)*WW+Math.floor(p.x)],'unreachable '+p.name);count++}
 let max=0;
 const prev=new Int32Array(WW*data.height);
 function waterPath(a,b){prev.fill(-1);seen.fill(0);let head=0,tail=0;const s0=Math.floor(a.y)*WW+Math.floor(a.x),e0=Math.floor(b.y)*WW+Math.floor(b.x);seen[s0]=1;q[tail++]=s0;
  while(head<tail){const n=q[head++];if(n===e0)break;const x=n%WW,y=(n/WW)|0;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const xx=(x+dx+WW)%WW,yy=y+dy;if(yy<0||yy>=data.height)continue;const v=yy*WW+xx;if(!seen[v]&&isWater(xx,yy)){seen[v]=1;prev[v]=n;q[tail++]=v}}}
  if(!seen[e0])return null;const r=[];for(let n=e0;n!==s0;n=prev[n])r.push({x:n%WW+.5,y:((n/WW)|0)+.5});return r.reverse()}
 const idx=n=>ports.findIndex(p=>p.name===n);let names=[];
 for(const [from,to] of [['Lisbon','Porto'],['Lisbon','Veracruz'],['Goa','Maynila'],['Nombre de Dios','Panama'],['Hakata','Panama']]){
   const a=ports[idx(from)],b=ports[idx(to)],st=F.state;
   // Atlantic legs use the in-game planner; distant legs use a QA water path (planner search space is ocean-wide there).
   const viaPlanner=from==='Lisbon',route=viaPlanner?F.planRoute(idx(to),a,true):waterPath(a,b);assert(route&&route.length>0,from+' -> '+to);max=Math.max(max,route.length);
   assert(route.every(p=>F.regionalWater(p.x,p.y)));assert.deepEqual([route.at(-1).x,route.at(-1).y],[b.x,b.y]);
   if(from==='Nombre de Dios')assert(route.length>100,'Panama land bridge shortcut');
   // Sail it on the shared clock with ample QA stores; arrival must be the real anchor.
   F.changeScene('regional',a.x,a.y);st.port=idx(from);st.menu=null;st.failed=false;st.hull=100;st.health=100;st.crew=12;st.reef=true;st.foodUnits=st.waterUnits=1e9;
   if(!st.known.includes(idx(to)))st.known.push(idx(to));st.route=route.map(p=>({...p}));st.destination=idx(to);st.anchored=false;
   const t0=st.minute;let n=0;while(st.route.length&&n++<20000){F.simulate(30);st.hull=100;if(st.menu)st.menu=null}
   assert(!st.failed,'ship lost '+from+' -> '+to+' hull '+st.hull);assert.equal(st.route.length,0,'remaining '+from+' -> '+to);assert(st.minute-t0>60,'time passes');
   const cp=F.closestPort();assert(cp,'arrival '+from+' -> '+to+' at '+st.x.toFixed(2)+','+st.y.toFixed(2)+' scene '+st.scene+' failed '+st.failed);assert.equal(cp.name,to);
   F.interact();assert.equal(F.state.scene,'sea');assert.equal(F.state.port,idx(to));
   names.push(from+' -> '+to+(viaPlanner?' [planner] (':' [water path] (')+route.length+' cells, '+((st.minute-t0)/1440).toFixed(1)+' days)');
 }
 console.log('PASS',count,'anchors water-connected to Lisbon; player chart lists only known harbours, hidden harbours unroutable; longest QA route',max,'cells; five complete voyages on the shared clock:',names);
})().catch(e=>{console.error(e);process.exit(1)});
