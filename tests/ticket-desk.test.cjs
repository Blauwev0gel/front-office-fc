const C=require('../engine/club.cjs'),assert=require('node:assert/strict');
const ids=Array.from({length:12},(_,i)=>'club'+i);
const data={meta:{},leagues:[{id:'eng8',name:'England North',country:'ENG',tier:8,size:ids.length,clubs:ids}],clubs:ids.map(id=>({id,name:id,country:'ENG',league:'eng8',tier:8,rating:50,capacity:2000,coach:{name:'Coach'},players:Array.from({length:22},(_,i)=>({id:id+'p'+i,name:'Player '+i,age:18+i%14,pos:['GK','DF','MF','FW'][i%4],rating:50,wage:50,value:3000}))}))};
let g=C.newGame(data,ids[0]);
function verify(g){
 const baseline=JSON.stringify(g);
 const d=C.ticketDesk(g);
 assert.equal(JSON.stringify(g),baseline);
 assert.equal(d.rows.length,3);
 assert.equal(d.rows.find(x=>x.key===d.current).delta,0);
 for(const r of d.rows){
  const t=structuredClone(g);
  if(r.key!==d.current)C.act(t,{type:"mandate",dept:"commercial",key:"tickets",value:r.key});
  assert.equal(C.view(t).ticketing.current,r.key);
  assert.equal(C.forecast(t).end,r.estimate);
  assert.equal(C.forecast(t).end-C.forecast(g).end,r.delta);
  assert.equal(C.ticketDesk(t).rows.find(x=>x.key===r.key).crowd,r.crowd);
  assert.equal(t.world.ops.day,g.world.ops.day);
 }
}
verify(g);
for(let i=0;i<100&&!g.world.clubs.club0.fans.homeGames;i++)C.tick(g);
assert.ok(g.world.clubs.club0.fans.homeGames);
verify(g);
console.log('Ticket preview and confirmation agree before and after a league home game');
