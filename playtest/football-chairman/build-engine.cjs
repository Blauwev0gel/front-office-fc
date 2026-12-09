/* Chairman-only instrumentation. Builds from the same engine used by the simulator.
   No RNG calls, match outcome changes, or changes to shared source. */
"use strict";
function build(source){
 const replace=(a,b)=>{if(source.split(a).length!==2)throw Error("Chairman engine patch anchor missing/ambiguous: "+a.slice(0,100));source=source.replace(a,b);};
 replace('const h=club(s,hid),a=club(s,aid),goals=[],injuries=[],events=[];',
 'const h=club(s,hid),a=club(s,aid),goals=[],injuries=[],events=[],chairmanDetailed=s.owner?.club===hid||s.owner?.club===aid,phasePossession=[],beforeStats=chairmanDetailed?new Map([...h.players,...a.players].map(p=>[p.id,performance(p)])):null;');
 replace('lastPlan:null};','lastPlan:null,chairmanBench:chairmanDetailed?eligible.filter(p=>!ids.has(p.id)).sort((x,y)=>y.rating-x.rating||x.id.localeCompare(y.id)).map(p=>({id:p.id,name:p.name,pos:p.pos,rating:p.rating})):null};');
 replace('const rates=phaseRates(H,A,minute,neutral);','const rates=phaseRates(H,A,minute,neutral);if(chairmanDetailed)phasePossession.push({minute:minute+15,home:Math.round(rates.possession)});');
 replace('players:[...t.minutes].map(([p,min])=>({id:p.id,name:p.name,pos:p.pos,minutes:min}))',
 'bench:t.chairmanBench,players:[...t.minutes].map(([p,min])=>chairmanPlayerRating(p,min,t,t===H?A:H,beforeStats,events))');
 replace('const r={week:s.week,league,h:hid,a:aid,hg:home,ag:away,goals,injuries,events,matchStats,playoff,...(gate||{})};',
 'const r={week:s.week,league,h:hid,a:aid,hg:home,ag:away,goals,injuries,events,matchStats,playoff,...(chairmanDetailed?{phasePossession}:{}),...(gate||{})};');
 replace('cup.results.push({week:s.week,h,a,hg:r.hg,ag:r.ag,winner,round:ids.length,penalties:r.hg===r.ag});',
 'cup.results.push({...(s.owner?.club===h||s.owner?.club===a?r:{}),week:s.week,h,a,hg:r.hg,ag:r.ag,winner,round:ids.length,penalties:r.hg===r.ag});');
 replace('function match(s,hid,aid,league,playoff=false,continental=false,neutral=false){',
 'function chairmanPlayerRating(p,min,t,other,before,events){const prev=before?.get(p.id)||{},now=performance(p),delta=k=>Math.max(0,(now[k]||0)-(prev[k]||0)),goals=delta("goals"),assists=delta("assists"),shots=delta("shots"),xg=delta("xg"),saves=delta("saves"),against=delta("goalsAgainst"),passes=delta("passes"),completed=delta("completedPasses"),tackles=delta("tackles"),interceptions=delta("interceptions"),cards=events.filter(e=>e.id===p.id),yellow=cards.filter(e=>e.type==="yellow").length,red=cards.filter(e=>e.type==="red").length;let r=6.2+goals*1.05+assists*.65+(goals-xg)*.15+(passes?(completed/passes-.72)*1.5:0)+Math.min(.65,(tackles+interceptions)*.12)-yellow*.25-red*1.5+(t.goals>other.goals?.25:t.goals<other.goals?-.25:0)*min/90;if(p.pos==="GK")r+=Math.min(1.2,saves*.20)-against*.32;if(p.pos==="DF"&&other.goals===0&&min>=60)r+=.45;return {id:p.id,name:p.name,pos:p.pos,minutes:min,matchRating:min>=15?Math.round(clamp(r,1,10)*10)/10:null,goals,assists,shots,xg,saves,against,passes,completed,tackles,interceptions,yellow,red};}\nfunction match(s,hid,aid,league,playoff=false,continental=false,neutral=false){');
 return source;
}
module.exports=build;
if(require.main===module){const fs=require("node:fs");fs.writeFileSync(process.argv[3],build(fs.readFileSync(process.argv[2],"utf8")));}
