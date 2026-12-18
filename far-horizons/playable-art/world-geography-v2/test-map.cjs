const assert=require('assert/strict'),fs=require('fs');
const {loadGame}=require(fs.existsSync(require('path').join(__dirname,'../quality/vm-harness.cjs'))?'../quality/vm-harness.cjs':'../quality-sync/vm-harness.cjs');
(async()=>{
 const h=await loadGame(process.argv[2]),F=h.F,D=F.worldData;
 const get=(lon,lat)=>[(lon+180)/D.cellDegrees,(D.topLatitude-lat)/D.cellDegrees];
 const water=(lon,lat)=>F.regionalWater(...get(lon,lat));
 assert.equal(D.width,5760);assert.equal(D.height,2512);assert.equal(D.cellDegrees,.0625);
 // Historical NL: Zuiderzee, later Flevoland polder, North Sea, mainland.
 for(const [lon,lat] of [[5.35,52.50],[5.48,52.63],[5.2,52.75],[4,53.6]])assert(water(lon,lat),'historic water '+[lon,lat]);
 for(const [lon,lat] of [[5.1,52.1],[5.9,52.1],[6.1,53.1]])assert(!water(lon,lat),'historic land '+[lon,lat]);
 // No future canals, real choke points are traversable.
 assert(!water(-79.70,9.05),'Panama land bridge');assert(!water(32.3,30.6),'Suez land bridge');
 assert.equal(F.regionalPorts().length,109);assert(F.regionalPorts().every(a=>a.land));
 const previews=require('path').join(__dirname,'previews');fs.mkdirSync(previews,{recursive:true});
 const shot=(name,lon,lat)=>{F.changeScene('regional',...get(lon,lat));h.snap(previews+'/'+name+'.png')};
 shot('netherlands',4.6,52.55);shot('north-sea',3.7,52.75);shot('gibraltar',-5.65,35.96);shot('lisbon',-9.5,38.72);shot('japan',130.1,33.8);shot('caribbean',-76.6,19);shot('malacca',101.2,2.7);
 F.changeScene('regional',...get(-35,25));
 const dirs=[['ArrowRight'],['ArrowRight','ArrowDown'],['ArrowDown'],['ArrowDown','ArrowLeft'],['ArrowLeft'],['ArrowLeft','ArrowUp'],['ArrowUp'],['ArrowUp','ArrowRight']];
 for(let i=0;i<8;i++){
  F.changeScene('regional',...get(-35,25));const pos=[F.state.x,F.state.y];
  for(const key of dirs[i])h.listeners.keydown({key,preventDefault(){}});
  h.advance(7);assert.equal(F.shipFrame().dir,i);assert(F.regionalWater(F.state.x,F.state.y));assert(Math.hypot(F.state.x-pos[0],F.state.y-pos[1])>3);
  h.snap(previews+'/heading-'+i+'.png');
  for(const key of dirs[i])h.listeners.keyup({key});h.advance(1);assert.equal(F.shipFrame().frame,0);
 }
 // Real pointer path, not a direct facing setter; dateline seam and land collision.
 F.changeScene('regional',...get(-35,25));let old=F.state.x;h.pointer('1,0',10);assert(F.state.x>old);assert.equal(F.shipFrame().dir,0);assert(!F.state.move);
 let yy=0;for(let y=2;y<D.height-4;y++)if(F.regionalWater(D.width-1,y)&&F.regionalWater(1,y)){yy=y;break}
 assert(yy);F.changeScene('regional',D.width-1,yy);h.press('ArrowRight',8);assert(F.state.x<10);assert(F.regionalWater(F.state.x,F.state.y));
 F.open('chart');h.snap(previews+'/chart.png');
 const am=F.ports.find(p=>p.name==='Amsterdam');F.changeScene('regional',am.x,am.y);h.snap(previews+'/amsterdam.png');F.interact();assert.equal(F.state.scene,'sea');assert.equal(F.ports[F.state.port].name,'Amsterdam');
 console.log('PASS: Netherlands historical water/land, Panama/Suez blocked, eight directions incl. idle, touch and dateline wrap, 109 coastal anchors, Amsterdam docking, rendered chart and seven regions.');
})().catch(e=>{console.error(e);process.exit(1)});
