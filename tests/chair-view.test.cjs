const C=require('../engine/club.cjs'),assert=require('node:assert/strict');
const ids=Array.from({length:12},(_,i)=>'club'+i);
const data={meta:{},leagues:[{id:'eng8',name:'England North',country:'ENG',tier:8,size:ids.length,clubs:ids}],clubs:ids.map(id=>({id,name:id,country:'ENG',league:'eng8',tier:8,rating:50,capacity:2000,coach:{name:'Coach'},players:Array.from({length:22},(_,i)=>({id:id+'p'+i,name:'Player '+i,age:18+i%14,pos:['GK','DF','MF','FW'][i%4],rating:50,wage:50,value:3000}))}))};
let g=C.newGame(data,ids[0]);
global.window=global;global.FrontOfficeClub=C;const layer={};global.document={getElementById:()=>layer,addEventListener:()=>{}};
const fs=require("fs"),vm=require("vm");
vm.runInThisContext(fs.readFileSync(__dirname+'/../club/people.js','utf8'));
global.setTimeout=f=>{f();return 1;};
vm.runInThisContext(fs.readFileSync(__dirname+'/../club/app.js','utf8').replace('\nboot();','\nwindow.test=g=>{game=g;v=C.view(game);v.clubId=game.world.owner.club;replay=null;render()};'));
let matches=0,opens=0,previews=0;
for(let i=0;i<100&&C.weekState(g).number<=9;i++){
 const w=C.weekState(g);
 if(w.phase==='opening'){
  assert.throws(()=>C.chairStep(g,'continue'));
  const r=C.weekReport(g);
  if(r.m?.status==='pending'){C.respond(g,{engine:{type:'meeting',choice:'internal'}});continue;}
  C.chairStep(g,'meet',opens++?'youth':'promotion');
 }else if(w.phase==='match'){
  test(g);assert(layer.innerHTML.includes("Post-match briefing"));
  assert.throws(()=>C.chairStep(g,'continue'));
  g=JSON.parse(JSON.stringify(g));
  C.chairStep(g,'fulltime');matches++;
 }else if(w.phase==='closing'){
  assert.equal(g.world.ops.day-w.start,7);C.chairStep(g,'next');
 }else{
  if(w.phase==='preview')previews++;
  if(g.world.owner.sportingMeeting?.current?.status==='pending')C.respond(g,{engine:{type:'meeting',choice:'internal'}});
  C.chairStep(g,'continue');
 }
}
console.log(matches,opens,previews,g.world.ops.day);
assert.equal(matches,5);assert.equal(matches,g.history.flatMap(h=>h.matches||[]).length);assert.equal(previews,matches);assert.equal(opens,9);
assert.equal(g.world.owner.recruitmentPolicy,'youth');
