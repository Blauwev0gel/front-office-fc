const assert=require('node:assert/strict'),{loadGame}=require('./vm-harness.cjs');
(async()=>{
 const h=await loadGame(process.argv[2]),F=h.F,data=F.worldData,T=data.tile,WW=data.width*T;
 // Rendering projection is 4× per geographic cell; finer raster is now authoritative.
 const p=F.ports[0];F.world();let initial=F.regionalView();
 F.state.x+=2;F.state.y+=1;let after=F.regionalView();assert.equal(after.ox-initial.ox,8);assert.equal(after.oy-initial.oy,4);
 assert.equal(after.x,128);assert.equal(after.y,112);
 const anchors=F.regionalPorts();assert.equal(anchors.length,109);assert.equal(data.width,5760);assert.equal(T,1);assert(anchors.every(a=>a.land));
 for(const a of anchors){if(a.land)assert(!F.regionalWater(a.x/4,a.y/4),F.ports[a.i].name);else assert(F.regionalWater(F.ports[a.i].x,F.ports[a.i].y))}
 // All eight directions through real keyboard callbacks on an open sea cell.
 const x=2300,y=820;const pairs=[['ArrowRight'],['ArrowRight','ArrowDown'],['ArrowDown'],['ArrowDown','ArrowLeft'],['ArrowLeft'],['ArrowLeft','ArrowUp'],['ArrowUp'],['ArrowUp','ArrowRight']];
 for(let i=0;i<8;i++){
  F.changeScene('regional',x,y);
  for(const key of pairs[i])h.listeners.keydown({key,preventDefault(){}});
  h.advance(5);
  assert.equal(F.shipFrame().dir,i);
  assert(F.regionalWater(F.state.x,F.state.y));assert(Math.hypot(F.state.x-x,F.state.y-y)>2);
  for(const key of pairs[i])h.listeners.keyup({key});
  h.advance(1);assert.equal(F.state.move,false);
 }
 F.changeScene('regional',x,y);h.pointer('1,0',10);assert(F.state.x>x);assert(!F.state.move);
 // Seam wrap and collision: find a water scanline at both world edges.
 let yy=0;for(let y=T*2;y<data.height*T-4;y+=T)if(F.regionalWater(WW-1,y)&&F.regionalWater(1,y)){yy=y;break}
 assert(yy);F.changeScene('regional',WW-1,yy);h.press('ArrowRight',8);assert(F.state.x<10);assert(F.regionalWater(F.state.x,F.state.y));
 // Attempt to sail straight into land from Lisbon. Collision continues to stop vessel.
 F.changeScene('regional',p.x,p.y);h.press('ArrowRight',35);assert(F.regionalWater(F.state.x,F.state.y));assert(F.state.x<p.x+T*2);
 F.changeScene('regional',p.x,p.y);F.interact();assert.equal(F.state.scene,'sea');assert.equal(F.state.port,0);
 console.log('PASS: 4× viewport, 109 port anchors, verified collision, real eight-heading keyboard + touch, longitude wrap and harbour entry. All 109 port icons now anchor to represented land.');
})().catch(e=>{console.error(e);process.exit(1)})
