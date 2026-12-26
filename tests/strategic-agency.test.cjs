"use strict";
const assert=require("node:assert/strict"),E=require("../engine/engine.js"),W=require("../engine/world.cjs"),data=require("../play/england.json");
const club=data.clubs.find(c=>c.name==="1874 Northwich");
function play(priority,hold,mandate=true){
 const g=W.start(data,club.id,17,{calendar:true,daily:true}),s=g.world,c=s.clubs[club.id],opening=E.boardStatus(s),rows=E.footballConference(s).rows;
 const football=Object.fromEntries(rows.map(r=>[r.pos,r.recommended]));if(hold&&rows.find(r=>r.pos===hold).options.some(o=>o.key==="monitor"))football[hold]="monitor";
 if(mandate){assert.throws(()=>E.boardAgreement(s,{...opening.draft,priority:"INVALID",football}));E.boardAgreement(s,{...opening.draft,priority,football});assert.equal(E.boardStatus(s).mandate.priority,priority);assert.equal(E.boardStatus(s).draft.priority,priority);assert.equal(E.boardStatus(JSON.parse(JSON.stringify(s))).mandate.priority,priority);}
 const first=E.boardStatus(s).assignments.map(x=>x.name);for(let i=0;i<42;i++)E.step(s);
 const end=E.boardStatus(s);assert(E.integrity(s).ok);assert.equal(s.phase,"league");assert.equal(s.summerReviews.length,2);assert.equal(s.summerReviews.at(-1).priority,mandate?priority:null);
 return {priority,hold,first,cash:c.finance.cash,arrivals:end.arrivals,desk:end.deskReportCount,match:end.matchReportCount,reviews:s.summerReviews.map(x=>({day:x.day,priority:x.priority,positions:x.positions.map(n=>({pos:n.pos,depth:n.depth,benchmarks:n.benchmarks.map(q=>[q.role,q.percentile])}))}))};
}
const baseline=play(null,null),df=play("DF","MF"),mf=play("MF","DF"),none=play(null,null,false);assert.equal(none.arrivals.length,0,"No delegated board recruitment without mandate");assert.equal(baseline.priority,null);console.log("Same real opening world; policy counterfactuals (outcomes not guaranteed):",JSON.stringify({baseline,df,mf,none}));
