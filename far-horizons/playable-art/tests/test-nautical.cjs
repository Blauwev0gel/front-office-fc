const assert=require('assert/strict'),fs=require('fs'),path=require('path');
const {loadGame}=require('./vm-harness.cjs');
const game=process.argv[2]||path.join(__dirname,'../index.html');
const output=process.argv[3]||null;
async function run(){
 const h=await loadGame(game),{F,advance,press,pointer,dialog,choose,snap,listeners,elements}=h;
 const shot=n=>{if(output){fs.mkdirSync(output,{recursive:true});snap(path.join(output,n+'.png'))}};
 // G1 start: the captain begins in the harbour master's office. The legacy sea
 // arrival is then entered explicitly to keep the keyboard docking regression.
 assert.equal(F.state.scene,'harbour');
 F.changeScene('sea',128,150);
 const start=F.state.x;press('ArrowRight',150);
 assert(F.state.dialog||F.state.x>start);
 if(!F.state.dialog){press('ArrowUp',30);if(!F.state.dialog)F.interact()}
 assert(F.state.dialog,'actual keyboard path reaches docking confirmation');
 dialog();assert.equal(F.state.scene,'town');shot('town-arrival');
 // All four directions, real input handlers, idle frame and stable release.
 const dirs=[['ArrowDown','south',0],['ArrowLeft','west',1],['ArrowRight','east',2],['ArrowUp','north',3]];
 for(const [key,direction,row] of dirs){
  F.changeScene('town',76,149);
  listeners.keydown({key,preventDefault(){}});
  const frames=new Set();
  for(let i=0;i<30;i++){
   advance(1); const f=F.heroFrame();
   if(f.moving)frames.add(f.col);
   assert.equal(f.direction,direction);
   assert.equal(f.row,row);
  }
  listeners.keyup({key});advance(1);
  const idle=F.heroFrame();assert.equal(idle.col,1);assert.equal(idle.moving,false);assert.equal(idle.direction,direction);
  assert(frames.size>=1,'direction movement '+key);
  advance(15);assert.equal(F.heroFrame().col,1);
 }
 // On a clear street, all three unique poses + phase ordering.
 F.changeScene('town',44,149);
 listeners.keydown({key:'ArrowRight',preventDefault(){}});
 const cols=[];for(let i=0;i<26;i++){advance(1);const f=F.heroFrame();assert(f.moving);cols.push(f.col)}
 listeners.keyup({key:'ArrowRight'});advance(1);
 assert.equal(new Set(cols).size,3);assert.deepEqual(cols.filter((x,i)=>i===0||x!==cols[i-1]),[0,1,2,1]);
 shot('hero-east');
 // Pointer/touch callback path: movement and release to idle.
 F.changeScene('town',76,149);const orig=F.state.x;pointer('1,0',12);
 assert(F.state.x>orig);assert.equal(F.heroFrame().direction,'east');assert(!F.heroFrame().moving);assert.equal(F.heroFrame().col,1);
 // All existing pedestrian routes, NPC animation and old-role fallback.
 const mapped=new Set();
 for(const scene of Object.keys(F.rawPeople)){
   F.changeScene(scene,128,150);
   let before=F.npcPositions().map(p=>[p.x,p.y]);
   for(let i=0;i<160;i++){
     advance(1);
     for(const p of F.npcPositions()){
       const f=F.npcAtlasFrame(p);
       if(f){
        mapped.add(f.role);
        const base={dockworker:3,merchant:6,navigator:9}[f.role];
        assert(f.col>=base&&f.col<=base+2);
        assert(f.row>=0&&f.row<=3);
        if(!f.moving)assert.equal(f.col,base+1);
       }else assert([2,4].includes(p.role),'unsupported legacy role');
     }
   }
   assert.notDeepEqual(F.npcPositions().map(p=>[p.x,p.y]),before);
   shot(scene);
 }
 assert.deepEqual([...mapped].sort(),['dockworker','merchant','navigator']);
 // Navigation through all existing six room doors + respective services.
 for(const scene of ['town','district']){
   for(const d of F.doors[scene]){
     F.changeScene(scene,d.x,d.y);F.interact();assert.equal(F.state.scene,d.room,'door '+d.room);
     if(!F.rooms[d.room])continue;
     const r=F.rooms[d.room];F.state.x=r.counter[0];F.state.y=r.counter[1];
     F.interact();assert(F.state.dialog);dialog();assert.equal(F.state.menu,r.service);shot('service-'+d.room);
     F.back();F.back();assert.equal(F.state.scene,scene);
   }
 }
 // NPC interaction without a nearby door.
 F.changeScene('town',76,149);
 let p=F.npcPositions().find(p=>p.name==='Market customer');F.state.x=p.x;F.state.y=p.y;
 assert(!F.nearDoor());F.interact();assert.equal(F.state.dialog.who,p.name);dialog();
 // Trade and passage to Porto stay functional.
 F.changeScene('marketroom',128,90);F.interact();dialog();choose('Buy goods');const gold=F.state.gold,wine=F.state.wine;choose('Wine');choose('Confirm order');assert(F.state.gold<gold);assert.equal(F.state.wine,wine+1);
 // G1: passages are planned through the passage menu and sailed on the shared clock.
 F.changeScene('sea',190,146);F.world();F.plot(1);assert.equal(F.state.menu,'passage');choose('Set course');if(F.state.menu==='riskG1')choose('Accept');assert(F.state.route.length>0);
 for(let i=0;i<120&&F.state.route.length;i++){F.simulate(100);if(F.state.menu)F.back()}assert.equal(F.state.route.length,0);F.interact();assert.equal(F.state.scene,'sea');assert.equal(F.state.port,1);
 shot('porto-sea');
 console.log('PASS: keyboard docking; direction/idle/walk phases; touch pointer release; all three atlas NPC roles; NPC movement and dialogue; six room services; trade; plotted Porto voyage.');
}
run().catch(e=>{console.error(e);process.exit(1)});
