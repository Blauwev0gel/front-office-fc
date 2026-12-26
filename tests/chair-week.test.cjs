const C=require('../engine/club.cjs'),assert=require('node:assert/strict');
const ids=Array.from({length:12},(_,i)=>'club'+i);
const data={meta:{},leagues:[{id:'eng8',name:'England North',country:'ENG',tier:8,size:ids.length,clubs:ids}],clubs:ids.map(id=>({id,name:id,country:'ENG',league:'eng8',tier:8,rating:50,capacity:2000,coach:{name:'Coach'},players:Array.from({length:22},(_,i)=>({id:id+'p'+i,name:'Player '+i,age:18+i%14,pos:['GK','DF','MF','FW'][i%4],rating:50,wage:50,value:3000}))}))};
let g=C.newGame(data,ids[0]);
let matches=0,previews=0;
const W=()=>C.weekState(g);
const advance=()=>C.chairStep(g,'continue',C.calendarStop(g)?.id);
advance();assert.equal(g.world.ops.day,1);assert.equal(W().number,2);
advance();assert.equal(g.world.ops.day,8);
for(let i=0;i<90&&g.world.ops.day<65;i++){
 const w=W(),stop=C.calendarStop(g);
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
// Two expiring items on the eve of a friendly. No action advances past kick-off.
g=C.newGame(data,ids[0]);advance();advance();advance();
assert.equal(W().phase,'preview');
const o=g.world.ops;
const pledge=o.gov.cases.find(x=>x.kind==='promise');
pledge.due=o.day+1;
o.gov.cases.push({id:'second',kind:'motion',dept:'commercial',created:o.day,due:o.day+1,data:{key:'prices',title:'cap ticket prices'}});
const before=o.day;
assert.throws(()=>C.chairStep(g,'continue'));
assert.equal(C.calendarStop(g).id,pledge.id);
advance();assert.equal(C.calendarStop(g).id,'second');
advance();assert.equal(o.day,before);assert.equal(W().phase,'preview');
advance();assert.equal(W().phase,'match');
assert.equal(o.gov.cases.some(x=>x.id==='second'||x.id===pledge.id),false);
console.log('Two deadlines before kickoff passed');
// A second confirmed fixture in the same batch must survive reload.
const second=structuredClone(W().queue[0]);
W().queue.push(second);C.chairStep(g,"fulltime");
g=JSON.parse(JSON.stringify(g));assert.equal(W().phase,"match");assert.throws(advance);
C.chairStep(g,"fulltime");assert.equal(W().phase,"reaction");assert.equal(W().scores.length,2);
