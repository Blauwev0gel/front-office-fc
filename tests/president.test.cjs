"use strict";
// The president's view and decisions: every desk item must be answerable through the
// engine, every answer must be recorded, and a career must survive a season rollover.
const W=require("../engine/world.cjs"),fixture=require("./fixture.cjs");
const ok=(a,msg)=>{if(!a)throw Error(msg);};
const results=[];
for(const seed of [17,111,2026]){
  let g=W.start(fixture(),"a",seed);
  const first=W.president(g);
  ok(first.departments.length===8,"Eight departments expected");
  ok(first.departments.every(d=>d.lead&&d.authority&&d.doing),"Every department has a lead, an authority and an activity");
  ok(!JSON.stringify(first).match(/\d+\/100/),"No confidence counters in the president's view");
  const before=JSON.stringify(g);W.president(g);ok(JSON.stringify(g)===before,"Reading mutated the game");
  let answered=0,failed=[],weeks=0,seen=new Set();
  const answer=()=>{for(const item of W.president(g).desk){
    const choice=item.candidates?.[0]?.action||item.options.find(o=>o.action)?.action;if(!choice)continue;
    const key=item.id+":"+g.world.year+":"+g.world.week;if(seen.has(key))continue;seen.add(key);
    try{const next=W.decide(g,choice);ok(next.history.at(-1).type==="decision","Decision not recorded");g=next;answered++;}catch(e){failed.push(item.id+": "+e.message);}
  }};
  for(let season=0;season<2&&!g.world.owner.ended;season++){
    while(g.world.phase!=="complete"&&!g.world.owner.ended&&weeks<200){answer();g=W.advance(g);weeks++;}
    if(g.world.owner.ended)break;
    const v=W.president(g);ok(v.numbers&&v.numbers.base.length&&v.numbers.club.length,"Season numbers missing");
    if(season===0){g=W.newSeason(g);const summer=W.president(g);ok(summer.desk.some(x=>x.id==="agm"),"Annual meeting not on the desk in summer");answer();}
  }
  const authority=W.decide(W.start(fixture(),"a",seed),{type:"authority",role:"commercial",authority:"ask"});
  ok(W.president(authority).authorities.commercial==="ask","Authority change not applied");
  const market=W.market(g,"finance");ok(Array.isArray(market),"No market");
  let bad=false;try{W.decide(g,{type:"nonsense"});}catch(e){bad=true;}ok(bad,"Unknown decisions must be refused");
  ok(failed.length===0,"Desk items that could not be answered: "+failed.join("; "));
  results.push({seed,weeks,answered,year:g.world.year,ended:!!g.world.owner.ended});
}
ok(results.some(r=>r.answered>0),"No desk item was ever answered");
console.log(JSON.stringify(results,null,2));
