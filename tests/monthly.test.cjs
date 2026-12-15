"use strict";
const assert=require("node:assert/strict"),E=require("../engine/engine.js"),fixture=require("./fixture.cjs");
for(const seed of [17,111,2026]){
 let s=E.create(fixture(),seed);E.takeClub(s,"a");s.clubs.a.finance.cash=1000000;
 const d=E.boardStatus(s).draft;E.boardAgreement(s,{...d,fee:0,cap:0,wage:0,scouts:0,academy:false});
 assert.equal(E.monthlyStatus(s).latest,null);
 let n=0;
 while(s.phase!=="complete"&&n++<E.WEEKS+8){
  E.step(s);
  if(s.week===8&&s.phase==="league"){const before=JSON.stringify(E.monthlyStatus(s));s=JSON.parse(JSON.stringify(s));assert.equal(JSON.stringify(E.monthlyStatus(s)),before);}
 }
 assert.equal(s.phase,"complete");
 const status=E.monthlyStatus(s),reports=status.reports.slice().reverse();
 assert.deepEqual(reports.map(r=>r.throughWeek),[4,8,12,16,20,24,28,32,36,40,44,46]);
 assert.equal(status.conferences.length,12);
 const ids=new Set();
 for(const r of reports){
  assert(!ids.has(r.id));ids.add(r.id);
  const f=r.finance;assert.ok(Math.abs(f.opening+f.income-f.expenses+f.feesIn-f.feesOut+f.borrowed-f.principal+f.other-f.closing)<1e-6);
  assert.equal(r.firstTeam.games,r.firstTeam.wins+r.firstTeam.draws+r.firstTeam.losses);
  assert.equal(r.firstTeam.points,3*r.firstTeam.wins+r.firstTeam.draws);
  assert.equal(r.scouting.reports.filter(x=>x.kind==="free-review"&&x.minutes!==0).length,0);
 }
 for(let i=1;i<reports.length;i++)assert.equal(reports[i].finance.opening,reports[i-1].finance.closing);
 assert.equal(reports.reduce((n,r)=>n+r.firstTeam.games,0),s.tables[s.clubs.a.league].a.p);
 assert.equal(reports.reduce((n,r)=>n+r.commercial.gate,0),s.clubs.a.fans.gate);
 assert.equal(reports.at(-1).finance.closing,s.clubs.a.finance.cash);
 assert.equal(reports.at(-1).final,true);
 const previous=JSON.stringify(E.monthlyStatus(s));E.step(s);assert.equal(JSON.stringify(E.monthlyStatus(s)),previous,"Duplicate final report");
 if(!s.owner.ended){E.nextSeason(s);E.step(s);assert.equal(E.monthlyStatus(s).reports.length,12);}
}
console.log("Monthly operations: three complete seasons, no duplicate reports, cash and match reconciliation, save continuity");
