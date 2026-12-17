const assert=require('assert/strict'),path=require('path'),fs=require('fs');
const {loadGame}=require('./vm-harness.cjs');
(async()=>{
 const {F,choose,snap,advance,press,pointer}=await loadGame(process.argv[2]||path.join(__dirname,'../index.html'));
 const data=F.worldData,T=data.tile,WW=data.width*T,ports=data.ports;
 assert.equal(ports.length,109);assert.equal(new Set(ports.map(p=>p.x+','+p.y)).size,ports.length);
 assert(ports.every(p=>F.regionalWater(p.x,p.y)));
 F.world();F.open('chart');
 choose('Plot course');assert.equal(F.state.menu,'destination');choose('East & Southeast Asia');assert.equal(F.state.menu,'destlist');choose('Next page');assert.equal(F.state.destPage,1);
 choose('Regions');choose('Atlantic Europe');choose('Porto');assert.equal(F.state.destination,1);assert(F.state.route.length>0);
 F.changeScene('regional',ports[0].x,ports[0].y);
 let count=0,max=0;let names=[];
 for(let i=0;i<ports.length;i++){
   F.changeScene('regional',ports[0].x,ports[0].y);
   F.plot(i);assert.equal(F.state.destination,i,'destination '+ports[i].name);
   let route=F.state.route;max=Math.max(max,route.length);
   if(i!==0){assert(route.length>0,'route '+ports[i].name);assert.deepEqual([route.at(-1).x,route.at(-1).y],[ports[i].x,ports[i].y]);}
   assert(route.every(p=>F.regionalWater(p.x,p.y)),ports[i].name);
   count++;
 }
 const idx=n=>ports.findIndex(p=>p.name===n);
 for(const [from,to] of [['Lisbon','Porto'],['Lisbon','Veracruz'],['Goa','Maynila'],['Nombre de Dios','Panama'],['Hakata','Panama']]){
   const a=ports[idx(from)],b=ports[idx(to)];
   F.changeScene('regional',a.x,a.y);F.state.port=idx(from);F.plot(idx(to));
   let initial=F.state.route.length;assert(initial>0);
   if(from==='Nombre de Dios')assert(initial>100,'Panama land bridge shortcut');
   F.simulate(initial*10+100);assert.equal(F.state.route.length,0,'remaining '+from+' -> '+to);
   assert.equal(F.closestPort().name,to);
   F.interact();assert.equal(F.state.scene,'sea');assert.equal(F.state.port,idx(to));
   names.push(from+' -> '+to+' ('+initial+' cells)');
 }
 console.log('PASS',count,'actual plotted routes from Lisbon; longest',max,'cells; five complete voyages:',names);
})().catch(e=>{console.error(e);process.exit(1)});
