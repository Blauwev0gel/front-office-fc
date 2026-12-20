const C=require('../engine/club.cjs'),assert=require('node:assert/strict');
const ids=Array.from({length:12},(_,i)=>'club'+i);
const data={meta:{},leagues:[{id:'eng8',name:'England North',country:'ENG',tier:8,size:ids.length,clubs:ids}],clubs:ids.map(id=>({id,name:id,country:'ENG',league:'eng8',tier:8,rating:50,capacity:2000,coach:{name:'Coach'},players:Array.from({length:22},(_,i)=>({id:id+'p'+i,name:'Player '+i,age:18+i%14,pos:['GK','DF','MF','FW'][i%4],rating:50,wage:50,value:3000}))}))};
let g=C.newGame(data,ids[0]);
global.window=global;global.FrontOfficeClub=C;const layer={};global.document={getElementById:()=>layer,addEventListener:()=>{}};
const fs=require("fs"),vm=require("vm");
vm.runInThisContext(fs.readFileSync(__dirname+'/../club/people.js','utf8'));
global.setTimeout=f=>{f();return 1;};
vm.runInThisContext(fs.readFileSync(__dirname+'/../club/app.js','utf8').replace('\nboot();','\nwindow.test=g=>{game=g;v=C.view(game);v.clubId=game.world.owner.club;replay=null;render()};'));
let matches=0,previews=0;
const W=()=>C.weekState(g);
const advance=()=>C.chairStep(g,'continue',C.calendarStop(g)?.id);
advance();assert.equal(g.world.ops.day,1);assert.equal(W().number,2);
advance();assert.equal(g.world.ops.day,8);
for(let i=0;i<90&&g.world.ops.day<65;i++){
 const w=W(),stop=C.calendarStop(g);
 if(w.phase!=="match"){test(g);assert(!layer.innerHTML.includes("Hold the football meeting"));}
 if(w.phase==='match'){
  assert.throws(advance);g=JSON.parse(JSON.stringify(g));
  if(typeof test==="function"){test(g);assert(layer.innerHTML.includes("Post-match briefing"));}
  C.chairStep(g,'fulltime');matches++;
 }else if(stop?.required){
  const n=C.inbox(g).needs.find(x=>x.id===stop.id);C.respond(g,n.options.at(-1).run);
 }else{
  if(w.phase==='preview'&&!stop)previews++;
  advance();
 }
}
console.log(matches,previews,g.world.ops.day,W().number);
assert.equal(matches,5);assert.equal(previews,matches);assert.equal(matches,g.history.flatMap(h=>h.matches||[]).length);
