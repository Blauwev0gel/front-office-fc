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
 // V8: owner-club-only manager dimensions, staff effects and payroll.
 replace('function coachQuality(c){return c.coach?c.coach.quality:Math.max(25,(c.rating||55)-5);}', 
 'function coachQuality(c){return c.coach?c.coach.quality:Math.max(25,(c.rating||55)-5);}\n'+
 'function chairmanManagerProfile(p){if(!p)return null;const q=p.quality||40,id=String(p.id||p.name),offset=k=>Math.round((hash01(id+":"+k)-.5)*12);return p.chairmanProfile||(p.chairmanProfile={M:clamp(q+offset("M"),20,99),C:clamp(q+offset("C"),20,99),T:clamp(q+offset("T"),20,99),personality:["Determined","Patient","Ambitious","Pragmatic"][Math.floor(hash01(id+":personality")*4)],ambition:Math.round(35+hash01(id+":ambition")*60),happy:75,history:[],played:0,wins:0,draws:0,losses:0,goalsFor:0,goalsAgainst:0,changes:[]});}\n'+
 'function chairmanStaff(c){return c.chairmanStaff||(c.chairmanStaff={M:[],C:[],T:[],serial:0});}\n'+
 'function chairmanAbility(c,k){const p=c.coach?.chairmanProfile;if(!p)return coachQuality(c);const list=c.chairmanStaff?.[k]||[],bonus=list.reduce((n,x)=>n+Math.max(.5,(x.quality-20)/24),0);return clamp(p[k]+Math.min(12,bonus),20,99);}\n'+
 'function chairmanStaffMarket(s,k){if(!["M","C","T"].includes(k))return [];const c=own(s),d=chairmanStaff(c),base=c.coach?.chairmanProfile?.[k]||coachQuality(c),serial=d.serial||0;return [-5,1,7].map((diff,i)=>{const id="chairman-staff:"+c.id+":"+k+":"+s.year+":"+serial+":"+i,quality=clamp(base+diff,20,95),wage=Math.max(lowTier(c)?10:100,Math.round(c.finance.revenue*.0025/52*[.7,1,1.6][i]));return staffIdentity({id,quality,wage,real:false},c,k);});}\n'+
 'function chairmanHireStaff(s,k,id){live(s);const c=own(s),d=chairmanStaff(c),p=chairmanStaffMarket(s,k).find(x=>x.id===id);if(!p||d[k].length>=6||s.phase==="complete")throw Error("Staff appointment unavailable");const fee=p.wage*4;if(c.finance.cash-fee<s.owner.reserve||financeForecast(s).endCash-fee-p.wage*52*Math.max(0,WEEKS-s.week)/WEEKS<s.owner.reserve)throw Error("The club cannot afford this appointment");c.finance.cash-=fee;c.finance.expenses+=fee;d[k].push({...p,appointed:s.year});d.serial++;return p;}\n'+
 'function chairmanSackStaff(s,k,id){live(s);const c=own(s),d=chairmanStaff(c),p=d[k]?.find(x=>x.id===id);if(!p||s.phase==="complete")throw Error("Staff member unavailable");const fee=p.wage*4;if(c.finance.cash-fee<s.owner.reserve)throw Error("Cannot afford compensation");c.finance.cash-=fee;c.finance.expenses+=fee;d[k]=d[k].filter(x=>x.id!==id);return p;}');
 replace('(coachQuality(c)-65)*.19','(chairmanAbility(c,"M")-65)*.19');
 replace('(coachQuality(c)+ensureDepartmentLeaders(c).technical.skills.development)/200','(chairmanAbility(c,"C")+ensureDepartmentLeaders(c).technical.skills.development)/200');
 replace('(coachQuality(c)-55)/40','(chairmanAbility(c,"C")-55)/40');
 replace('return c.scoutNetwork;','return c.coach?.chairmanProfile?c.scoutNetwork.map(x=>({...x,quality:clamp(x.quality+(chairmanAbility(c,"T")-coachQuality(c))*.6,25,99)})):c.scoutNetwork;');
 replace('function departmentPayroll(c){return Object.values(c.departmentLeaders||{}).reduce((n,p)=>n+(p.wage||0),0);}', 'function departmentPayroll(c){return Object.values(c.departmentLeaders||{}).reduce((n,p)=>n+(p.wage||0),0)+["M","C","T"].reduce((n,k)=>n+(c.chairmanStaff?.[k]||[]).reduce((a,p)=>a+(p.wage||0),0),0);}');
 replace('const api={operatingInterest,','const api={chairmanManagerProfile,chairmanStaff,chairmanAbility,chairmanStaffMarket,chairmanHireStaff,chairmanSackStaff,operatingInterest,');
 return source;
}
module.exports=build;
if(require.main===module){const fs=require("node:fs");fs.writeFileSync(process.argv[3],build(fs.readFileSync(process.argv[2],"utf8")));}
