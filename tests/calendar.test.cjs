"use strict";
const assert=require("node:assert/strict"), E=require("../engine/engine.js"), fixture=require("./fixture.cjs");
function league(size){
 const d=fixture(),template=d.clubs[0];
 d.clubs=Array.from({length:size},(_,i)=>({...template,id:"club"+i,name:"Club "+i,players:template.players.map((p,j)=>({...p,id:"club"+i+"p"+j,name:"Player "+i+"-"+j}))}));
 d.leagues[0].size=size;d.leagues[0].clubs=d.clubs.map(c=>c.id);d.meta.clubCount=size;
 return d;
}
for(const size of [4,5,18,20,22,23,24,26])for(const seed of [17,111,2026]){
 const d=league(size),s=E.create(d,seed),id=d.leagues[0].id,rounds=s.schedules[id],half=rounds.length/2;
 assert.equal(rounds.length,2*(size-1+size%2));
 assert.deepEqual(rounds,E.create(d,seed).schedules[id],"Seed replay");
 const pairs=new Set();
 for(const round of rounds){
  const played=round.flat();
  assert.equal(played.length,2*Math.floor(size/2));
  assert.equal(new Set(played).size,played.length,"Club plays twice in one round");
  for(const [h,a] of round){const key=h+"|"+a;assert.ok(h!==a&&!pairs.has(key),"Duplicate directed fixture");pairs.add(key);}
 }
 assert.equal(pairs.size,size*(size-1));
 for(const c of d.clubs){
  const venues=rounds.flatMap(r=>r.filter(p=>p.includes(c.id)).map(p=>p[0]===c.id?"H":"A"));
  const home=rounds.slice(0,half).flat().filter(p=>p[0]===c.id).length;
  assert.equal(venues.filter(x=>x==="H").length,size-1);
  assert.equal(venues.filter(x=>x==="A").length,size-1);
  assert.ok(Math.abs(home-(size-1)/2)<=0.5,"Unbalanced first half: "+c.id);
  assert.ok(Math.max(...venues.join("").match(/H+|A+/g).map(x=>x.length))<=3,"Excessive venue streak: "+c.id);
  for(let i=1;i<=rounds.length;i++){
   const played=rounds.slice(0,i).flat().filter(p=>p.includes(c.id));
   const h=played.filter(p=>p[0]===c.id).length;
   assert.ok(Math.abs(2*h-played.length)<=2,"Cumulative home/away imbalance");
  }
 }
}
console.log("Calendar regression: 24 seeded league schedules passed");

 // Exercise actual league settlement, not just generated fixtures.
for(const seed of [17,111,2026]){
 const d=league(24),s=E.create(d,seed),id=d.leagues[0].id;
 let checkedWinter=false,steps=0;
 while(s.phase!=="complete"&&steps++<E.WEEKS+8){
  E.step(s);
  const completed=s.schedules[id].slice(0,s.playedRounds[id]).flat();
  for(const c of Object.values(s.clubs)){
   const h=completed.filter(p=>p[0]===c.id).length;
   const a=completed.filter(p=>p[1]===c.id).length;
   assert.equal(c.fans.homeGames,h,"Matchday receipts not aligned with completed home games");
   assert.ok(Number.isFinite(c.finance.cash),"Non-finite club cash");
   assert.ok(Math.abs(h-a)<=2,"Cash exposure from uneven home/away schedule");
  }
  if(s.week===23&&s.playedRounds[id]===23){
   for(const c of Object.values(s.clubs))assert.ok([11,12].includes(c.fans.homeGames),"Uneven winter home gate exposure");
   checkedWinter=true;
  }
 }
 assert.equal(s.phase,"complete","Season did not finish");
 assert.ok(checkedWinter,"Winter checkpoint not reached");
 for(const c of Object.values(s.clubs))assert.equal(c.fans.homeGames,23,"Incorrect full-season home receipts count");
}
 // The owner's forecast must read the remaining fixture list, not an attendance
 // counter. Remove one outstanding home game in an isolated forecast-only copy.
{
 const d=league(24),s=E.create(d,111),id=d.leagues[0].id,c=s.clubs.club0;
 E.takeClub(s,c.id);
 const before=E.clubBudget(s),copy=JSON.parse(JSON.stringify(s));
 const round=copy.schedules[id].find(r=>r.some(p=>p[0]===c.id));
 round.splice(round.findIndex(p=>p[0]===c.id),1);
 const after=E.clubBudget(copy);
 // Initial finance.gateEstimate predates the fully initialised supporter
 // state. Derive the current gate forecast independently from the difference
 // between the full schedule and a schedule with no remaining home games.
 const noHome=JSON.parse(JSON.stringify(s));
 noHome.schedules[id]=noHome.schedules[id].map(r=>r.filter(p=>p[0]!==c.id));
 const noGate=E.clubBudget(noHome),expected=(before.remainingIncome-noGate.remainingIncome)/23;
 assert.ok(expected>0,"Expected positive home receipts");
 assert.ok(Math.abs((before.remainingIncome-after.remainingIncome)-expected)<=2,"Forecast failed to remove one home gate");
 assert.ok(after.endCash<before.endCash,"Missing home gate did not lower cash forecast");
}
console.log("Calendar settlement: three complete 24-club seasons and gate forecast regression passed");
