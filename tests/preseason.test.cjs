"use strict";
const assert=require("node:assert/strict"),W=require("../engine/world.cjs"),E=require("../engine/engine.js"),fixture=require("./fixture.cjs");
for(const seed of [17,111,2026]){
 let g=W.start(fixture(),"a",seed,{calendar:true}),v=W.president(g),replay;
 assert.equal(v.calendar.today,"2026-07-04");assert.equal(v.calendar.events.filter(x=>x.kind==="summer").length,6);
 W.apply(g,{type:"board-agreement",plan:{...v.board.draft,football:Object.fromEntries(v.football.rows.map(x=>[x.pos,x.recommended]))}});
 replay=W.load(JSON.stringify(g));let date=v.calendar.today,friendlies=0;
 for(let i=1;i<=6;i++){
  W.step(g);W.step(replay);assert.deepEqual(g,replay,"Calendar replay");
  v=W.president(g);assert(v.calendar.today>date,"Date must advance");date=v.calendar.today;
  assert.equal(g.world.week,0,"Summer must not advance league rounds");assert(v.table.every(t=>t.p===0),"Friendlies cannot affect standings");
  assert.equal(v.calendar.summer.completed,i);assert.equal(g.history.at(-1).result.registration,i%2===0);
  for(const m of g.history.at(-1).matches){assert(m.friendly&&m.date===date);friendlies++;}
  if(i===3)g=W.load(JSON.stringify(g));
 }
 assert.equal(friendlies,3);assert.equal(g.world.phase,"league");assert.equal(v.calendar.today,"2026-08-15");
 assert(v.calendar.summer.reviewDue);assert.equal(v.calendar.nextDate,"2026-08-22");assert.equal(v.calendar.summer.cash,g.history.filter(x=>x.type==="preseason").reduce((n,x)=>n+x.cash.delta,0));
 const scoutReports=Object.values(g.world.owner.scouting||{}).flatMap(x=>x.reports||[]).filter(x=>x.kind==="friendly");
 assert(scoutReports.every(r=>r.fixture.kind==="friendly"&&r.minutes>0&&r.fixture.date),"Friendly evidence must derive from matches");
 W.step(g);assert.equal(g.world.week,1);W.validate(g);
}
let passive=W.start(fixture(),"a",17,{calendar:true});
for(let i=0;i<6;i++)W.step(passive);
assert.equal(passive.world.phase,"league");assert(!passive.world.transferLog.some(t=>t.to==="a"),"No owner signing without agreed board mandate");
W.validate(passive);
console.log("Dated pre-season: three deterministic summers, save/reload, actual friendlies, registration cadence, review, passive career and league transition passed.");
