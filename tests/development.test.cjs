const C=require('../engine/club.cjs'),assert=require('node:assert/strict');
const ids=Array.from({length:12},(_,i)=>'club'+i);
const data={meta:{},leagues:[{id:'eng8',name:'England North',country:'ENG',tier:8,size:ids.length,clubs:ids}],clubs:ids.map(id=>({id,name:id,country:'ENG',league:'eng8',tier:8,rating:50,capacity:2000,coach:{name:'Coach'},players:Array.from({length:22},(_,i)=>({id:id+'p'+i,name:'Player '+i,age:18+i%14,pos:['GK','DF','MF','FW'][i%4],rating:50,wage:50,value:3000}))}))};
data.clubs[0].players.forEach(p=>{p.rating=82;p.age=23});
let g=C.newGame(data,ids[0]);
const order=(g,key)=>{
 const q=C.developmentPlan(g).offers.find(x=>x.key===key);
 return {type:"investment",key,limit:q.cost,level:q.level};
};
for(const x of C.strategyDesk(g).choices){
 const clone=structuredClone(g);
 C.act(clone,{type:"strategy",key:x.key});
 assert.equal(C.strategyDesk(clone).current.key,x.key);
 assert.equal(clone.world.owner.recruitmentPolicy||"balanced",x.recruitment);
 assert.equal(C.capital(clone).reserve,x.reserve);
 assert.throws(()=>C.act(clone,{type:"strategy",key:x.key}));
}
const tight=structuredClone(g);
tight.world.owner.reserve=C.forecast(tight).low.cash+42;
const tightPlan=C.developmentPlan(tight),quote=tightPlan.offers.find(q=>q.key==="academy");
assert.equal(tightPlan.room,0);
assert.equal(quote.gap,quote.cost+42);
delete g.world.ops.development;
const open=C.developmentPlan(g,true);
assert.equal(open.d.start.cash,g.world.clubs.club0.finance.cash);
const a=order(g,"academy");
assert.throws(()=>C.act(g,{...a,limit:1}));
C.act(g,a);
assert.ok(C.developmentPlan(g).d.order);
assert.equal(C.capital(g).available,Math.max(0,open.available-a.limit));
assert.throws(()=>C.act(g,a));
g=JSON.parse(JSON.stringify(g));
C.act(g,{type:"investment",cancel:true,id:g.world.ops.development.order.id});
assert.equal(C.capital(g).available,open.available);
assert.equal(g.world.ops.development.orders[0].cancelled,g.world.ops.date);
C.act(g,a);
g=JSON.parse(JSON.stringify(g));
g.world.clubs.club0.finance.cash+=50000;
C.tick(g);
assert.equal(C.developmentPlan(g).d.order,null);
assert.equal(g.world.clubs.club0.projects.filter(p=>p.type==="academy").length,1);
assert.equal(g.world.ops.development.orders[0].paid,a.limit);
C.act(g,{type:"strategy",key:"homegrown"});
C.act(g,{type:"mandate",dept:"technical",key:"payroll",value:"flat"});
C.act(g,{type:"wage-horizon",years:3});
let checked=false;
const year=g.world.year;
let matches=0,loops=0;
while(!g.world.owner.ended&&g.world.year<year+3&&loops++<1100){
 const w=C.weekState(g),stop=C.calendarStop(g);
 if(w.phase==="match"){C.chairStep(g,"fulltime");matches++;}
 else if(stop?.required){
  const n=C.inbox(g).needs.find(x=>x.id===stop.id);
  C.respond(g,n.options.at(-1).run);
 }else C.chairStep(g,"continue",stop?.id);
 const x=g.world.ops.development.orders[0];
 if(!checked&&x.verdict&&g.world.ops.day-x.review.day>=7){
   const fam=C.politics(g).factions.find(f=>f.key==="families");
   assert.equal(x.verdict.group,"families");
   assert.ok(fam.why.some(y=>y.text.includes(x.verdict.evidence)&&y.n===x.verdict.reaction));
   checked=true;
 }
 if(loops%50===0)g=JSON.parse(JSON.stringify(g));
}
const x=g.world.ops.development.orders.at(0);
console.log(g.world.year,g.world.ops.day,matches,x.opened?.date,x.review?.date,x.games,g.world.owner.ended);
assert.ok(checked);
assert.ok(x.review&&x.review.day===x.opened.day+56);
assert.equal(g.history.filter(h=>h.action?.type==="facility"&&h.action.key==="academy").length,1);
assert.ok(g.world.ops.development.seasons.length);
assert.ok(matches>0&&loops<1100);
if(g.world.year<year+3)assert.equal(C.directorReport(g).mode,"flat");
