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

function dailyCareer(seed=17,paid=false){
 const d=fixture(),template=d.clubs[0];if(paid){d.clubs=Array.from({length:18},(_,i)=>({...template,id:"paid"+i,name:"Paid test "+i,players:template.players.map((p,j)=>({...p,id:"paid"+i+"p"+j,rating:j===0?39:35+j%3,value:500,wage:10}))}));d.leagues[0].size=18;d.leagues[0].clubs=d.clubs.map(c=>c.id);d.meta.clubCount=18;}
 const id=paid?"paid0":"a",g=W.start(d,id,seed,{daily:true}),s=g.world,c=s.clubs[id];c.finance.cash=1000000;c.players=c.players.filter(p=>p.pos!=="GK"||p.id===id+(paid?"p0":"0"));
 let target=null;if(paid){for(const x of Object.values(s.clubs))if(x!==c)x.finance.cash=0;}else{target=s.clubs.b.players[0];s.clubs.b.players=s.clubs.b.players.filter(p=>p.id!==target.id);Object.assign(target,{previousClub:"b",freeSince:s.year,stint:"free_agent",unattachedYears:0});s.freeAgents=[target];}
 const v=W.president(g);W.apply(g,{type:"board-agreement",plan:{...v.board.draft,fee:paid?10000:0,cap:paid?10000:0,wage:100,scouts:0,academy:false,protect:true,football:Object.fromEntries(v.football.rows.map(r=>[r.pos,r.pos==="GK"?"external":r.recommended]))}});return {g,id,target};
}
for(const paid of [false,true]){
 let {g,id,target}=dailyCareer(17,paid),date=E.calendarNow(g.world),friendlies=0,settlements=0,seen=new Set(),withdrawn=null;
 for(let i=1;i<=42;i++){
  const previous=g.world.clubs[id].finance.cash;W.step(g);let s=g.world,x=g.history.at(-1);
  assert.equal(E.calendarNow(s),E.summerDate(s.year,i));assert(E.calendarNow(s)>date);date=E.calendarNow(s);assert.equal(s.week,0);assert.equal(x.cash.delta,s.clubs[id].finance.cash-previous);
  assert(Object.values(s.tables[s.clubs[id].league]).every(r=>r.p===0),"No friendly league points");
  if(x.matches.length)friendlies++;if(x.result.activity.includes("payroll"))settlements++;
  for(const n of Object.values(s.summerTalks||{}))seen.add(n.stage);
  if(i===7&&!paid){withdrawn=W.load(JSON.stringify(g));E.setRecruitmentAuthority(withdrawn.world,false);}
  if(i===13||i===34){const json=JSON.stringify(g);g=W.load(json);assert.deepEqual(g,JSON.parse(json));}
 }
 const s=g.world,v=W.president(g),signed=s.transferLog.find(t=>t.to===id&&s.clubs[id].players.find(p=>p.id===t.id)?.pos==="GK");
 assert(signed&&signed.date<"2026-08-16","Funded GK not signed in summer");assert.equal(!!signed.free,!paid);assert(paid?signed.fee>0:signed.fee===0);
 const proof=s.owner.scouting[signed.id].reports;assert(proof.length>=2);assert(paid?proof.every(r=>r.fixture.kind==="friendly"&&r.minutes>0):proof.every(r=>!r.fixture&&r.minutes===0));
 assert(seen.has("contact")&&seen.has("club terms")&&seen.has("personal terms")&&seen.has("signed"));if(paid)assert(seen.has("counter"));
 assert.equal(friendlies,3);assert.equal(settlements,6);assert.equal(s.phase,"league");assert.equal(v.calendar.summer.day,42);assert.equal(v.calendar.summer.completed,6);assert.equal(v.calendar.summer.reviews.length,2);assert(v.calendar.summer.activity.length>0);
 assert.equal(v.calendar.nextDate,"2026-08-22");assert(v.calendar.events.some(e=>e.kind==="activity"));
 W.step(g);assert.equal(g.world.week,1);W.validate(g);
 if(withdrawn){for(let i=7;i<42;i++)W.step(withdrawn);assert(!withdrawn.world.transferLog.some(t=>t.to===id&&t.id===target.id),"Revoked authority bypassed");}
 console.log("Daily summer "+(paid?"paid":"free")+" signing: "+signed.player+" · "+signed.date+" · "+signed.fee+" · "+proof.length+" observations");
}
let inactive=W.start(fixture(),"a",111,{daily:true});for(let i=0;i<42;i++)W.step(inactive);assert.equal(inactive.world.phase,"league");assert(!inactive.world.transferLog.some(t=>t.to==="a"));W.validate(inactive);
console.log("Daily pre-season: no skipped dates, cash ledger, saved talks, actual observations, two review snapshots, revocation and passive career passed.");
