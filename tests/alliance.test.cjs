const C=require('../engine/club.cjs'),assert=require('node:assert/strict');
const ids=Array.from({length:12},(_,i)=>'club'+i);
const data={meta:{},leagues:[{id:'eng8',name:'England North',country:'ENG',tier:8,size:ids.length,clubs:ids}],clubs:ids.map(id=>({id,name:id,country:'ENG',league:'eng8',tier:8,rating:50,capacity:2000,coach:{name:'Coach'},players:Array.from({length:22},(_,i)=>({id:id+'p'+i,name:'Player '+i,age:18+i%14,pos:['GK','DF','MF','FW'][i%4],rating:50,wage:50,value:3000}))}))};
let g=C.newGame(data,ids[0]);
const cases=()=>C.cases(g),pick=(kind,i)=>C.act(g,{type:'case',id:cases().find(c=>c.kind===kind).id,choice:i});
function days(n){while(n--)C.tick(g);}
days(4);
const initial=JSON.stringify(g);
for(let i=0;i<6;i++){
  g=JSON.parse(initial);pick('promise',i);days(11);
  const a=C.politics(g).alliance;
  assert.equal(a.pair.length,2);
  assert(a.pair.every(k=>!g.world.ops.promise.to.includes(k)));
  assert.equal(cases().filter(c=>c.kind==='alliance').length,1);
}
g=JSON.parse(initial);pick('promise',1);days(11);
const letter=JSON.stringify(g),deal=()=>C.politics(g).alliance;
C.act(g,{type:"ticketing",key:"premium"});days(1);assert(C.stories(g).some(t=>t.title.includes("Supporter price abandoned")));g=JSON.parse(letter);
days(11);assert.equal(deal().stage,'opposed');
g=JSON.parse(letter);pick('alliance',deal().pair.indexOf('young'));days(5);
const change=()=>C.act(g,{type:'policy',key:'pitch',value:'community'});
change();assert.equal(deal().stage,'breach');
g=JSON.parse(JSON.stringify(g));pick('alliance',deal().pair.indexOf('business'));
assert.equal(g.world.ops.policies.pitch,'rental');
const repair=JSON.stringify(g);
days(42);assert.deepEqual(deal().delta,{young:-16,business:5});
g=JSON.parse(repair);change();assert.equal(deal().stage,'opposed');
g=JSON.parse(letter);pick('alliance',deal().pair.indexOf('young'));days(41);
assert.equal(deal().stage,'trial');days(1);assert.equal(deal().stage,'kept');
assert.equal(C.view(g).agmYes,C.politics(g).vote.yes);
days(40);
assert(g.world.ops.paper.some(p=>p.others.some(o=>o.title.includes("back the chair"))));
// Isolate annual ballot from an unrelated early dismissal in the small fixture.
for(let i=0;i<400&&!g.world.ops.elections?.length;i++){
  g.world.owner.confidence=80;
  for(const b of g.world.ops.gov.board)b.support=80;
  days(1);
}
const result=g.world.ops.elections[0];
assert.equal(result.factions.find(f=>f.key==='young').swing,12);
assert.equal(result.factions.find(f=>f.key==='business').swing,-6);
assert.equal(deal(),null);
assert(C.stories(g).some(t=>t.kind==='politics'&&!t.open&&t.beats.length>=4));
console.log('Alliance scenarios passed',result.yes);
