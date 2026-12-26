const C=require('../engine/club.cjs'),assert=require('node:assert/strict');
const ids=Array.from({length:12},(_,i)=>'club'+i);
const data={meta:{},leagues:[{id:'eng8',name:'England North',country:'ENG',tier:8,size:ids.length,clubs:ids}],clubs:ids.map(id=>({id,name:id,country:'ENG',league:'eng8',tier:8,rating:50,capacity:2000,coach:{name:'Coach'},players:Array.from({length:22},(_,i)=>({id:id+'p'+i,name:'Player '+i,age:18+i%14,pos:['GK','DF','MF','FW'][i%4],rating:50,wage:50,value:3000}))}))};
data.clubs[0].players.forEach(p=>{p.rating=82;p.age=23});
let g=C.newGame(data,ids[0]);
const quote=(game,key,id)=>{
 const q=C.developmentPlan(game).offers.find(x=>x.key===key);
 const b=q.bids.find(x=>x.id===id);
 return {type:"investment",key,limit:q.cost,level:q.level,bid:id,advance:b.advance,bonus:b.bonus,year:b.year};
};
g.world.clubs.club0.finance.cash+=50000;
const cash=g.world.clubs.club0.finance.cash;
const bank=structuredClone(g),fixed=structuredClone(g);
const offer=quote(g,"community","target");
assert.throws(()=>C.act(g,{...offer,advance:99999}));
assert.equal(g.world.clubs.club0.finance.cash,cash);
C.act(fixed,quote(fixed,"community","fixed"));
assert.throws(()=>C.act(fixed,quote(fixed,"academy","target")));
bank.world.ops.gov.mandates.finance.debt="none";
const loan=quote(bank,"academy","bank");
assert.throws(()=>C.act(bank,loan));
bank.world.ops.gov.mandates.finance.debt="modest";
const tdStart=C.capital(bank).available;
C.act(bank,loan);
assert.ok(C.capital(bank).available<tdStart-loan.limit+loan.advance);
const counter=quote(g,"community","counter");
assert.ok(counter.advance>offer.advance&&counter.bonus<offer.bonus);
assert.equal(bank.world.clubs.club0.finance.cash,cash-loan.limit+loan.advance);
assert.equal(bank.world.ops.loans[0].balance,loan.advance);
assert.ok(C.developmentPlan(bank).debt[2]>C.developmentPlan(bank).debt[1]);
for(let i=0;i<7;i++)C.tick(bank);
assert.ok(bank.world.ops.loans[0].balance<loan.advance);
C.act(g,offer);
assert.equal(g.world.clubs.club0.finance.cash,cash-offer.limit+offer.advance);
assert.ok(C.preview(g,{type:"stand",kind:"expand",index:0}).season<0);
C.act(g,{type:"stand",kind:"expand",index:0});
const start=g.world.year;
let games=0,steps=0;
while(!g.world.owner.ended&&g.world.year<start+3&&steps++<1200){
 const w=C.weekState(g),stop=C.calendarStop(g);
 if(w.phase==="match"){C.chairStep(g,"fulltime");games++;}
 else if(stop?.required){
  const n=C.inbox(g).needs.find(x=>x.id===stop.id);
  C.respond(g,n.options.at(-1).run);
 }else C.chairStep(g,"continue",stop?.id);
 if(steps%25===0)g=JSON.parse(JSON.stringify(g));
}
const x=g.world.ops.development.orders[0];
console.log({games,years:g.world.year-start,day:g.world.ops.day,ended:g.world.owner.ended,verdict:x.verdict,paid:x.finance.received});
assert.ok(x.review&&steps<1200&&games>0);
assert.equal(x.finance.received,offer.advance+(x.verdict.met?offer.bonus:0));
assert.ok(g.world.year>start);
const ext=C.view(g).stands[0].extensions[0];
assert.equal(ext.games.length,3);
assert.ok(ext.games.every(m=>m.extra===0&&m.gate>0));
