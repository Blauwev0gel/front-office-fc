"use strict";
const W=require("../engine/world.cjs"),fixture=require("./fixture.cjs");
const eq=(a,b,msg)=>{if(JSON.stringify(a)!==JSON.stringify(b))throw Error(msg);};
const ok=(a,msg)=>{if(!a)throw Error(msg);};
const results=[];
for(const seed of [17,111,2026]){
 let g=W.start(fixture(),"a",seed), replay=W.start(fixture(),"a",seed);
 const before=JSON.stringify(g), report=W.view(g);
 eq(JSON.stringify(g),before,"Read view mutated state");
 ok(report.staff.every(x=>x.authority==="delegate"),"Staff not delegated");
 let matches=0, reports=0, steps=0, firstVote=null;
 while(g.world.phase!=="complete"&&!g.world.owner.ended&&steps<60){
   const prior=JSON.stringify(g);
   const next=W.advance(g);
   eq(JSON.stringify(g),prior,"Advance mutated prior state");
   g=next; replay=W.advance(replay);steps++;
   if(steps===10) replay=W.load(JSON.stringify(replay));
   eq(g,replay,"Deterministic replay mismatch");
   const x=g.history.at(-1);
   eq(x.cash.delta,x.cash.after-x.cash.before,"Cash reconciliation");
   for(const m of x.matches){ok(m.h==="a"||m.a==="a","Wrong club match");ok(Number.isInteger(m.hg)&&Number.isInteger(m.ag),"Missing actual score");matches++;}
   reports+=x.clubReports.length;
   if(x.vote) firstVote=x.vote;
   ok(g.sequence===g.history.length,"Sequence mismatch");
 }
 ok(matches>0&&reports>0,"No football or staff reports");
 let rollover=false;
 if(g.world.phase==="complete"&&!g.world.owner.ended){
   const n=W.newSeason(g);eq(n.world.year,g.world.year+1,"Year rollover");W.validate(n);rollover=true;
 }
 const initial=W.start(fixture(),"a",seed), changed=W.setRecruitmentDirection(initial,"youth");
 eq(W.view(initial).policy,"balanced","Policy mutated original");
 eq(W.view(changed).policy,"youth","Mandate not applied");
 eq(changed.world.week,initial.world.week,"Mandate advanced time");
 eq(changed.world.clubs.a.finance.cash,initial.world.clubs.a.finance.cash,"Mandate invented cash cost");
 let alternative=changed;for(let i=0;i<8&&!alternative.world.owner.ended&&alternative.world.phase!=="complete";i++)alternative=W.advance(alternative);
 W.validate(alternative);
 results.push({seed,steps,matches,reports,phase:g.world.phase,ended:!!g.world.owner.ended,vote:firstVote?.result||null,rollover,cash:g.world.clubs.a.finance.cash,alternativePolicy:W.view(alternative).policy});
}
ok(results.some(r=>r.rollover),"No season rollover observed");
console.log(JSON.stringify(results,null,2));
module.exports=results;

require("./development.test.cjs");

require("./academy.test.cjs");
