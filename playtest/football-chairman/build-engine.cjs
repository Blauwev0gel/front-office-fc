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
 // V9: explicit owner risk decisions, no relaxed autonomous-market checks.
 replace('function affordable(c,fee,wage){','function affordable(c,fee,wage){\n if(c.chairmanManualRisk)return chairmanRiskFunding(c,fee,wage);');
 replace('function strategyReserve(s,c){','function strategyReserve(s,c){if(c.chairmanManualRisk)return -chairmanCredit(c);');
 replace('function strategyWageRoom(s,c){','function strategyWageRoom(s,c){if(c.chairmanManualRisk)return wageRoom(c);');
 replace('function strategyCanSign(s,c,fee,wage){','function strategyCanSign(s,c,fee,wage){if(c.chairmanManualRisk)return chairmanRiskFunding(c,fee,wage);');
 replace('function wageRoom(c){return Math.max(0,Math.floor(c.finance.revenue*.78/52-payroll(c)));}', 'function wageRoom(c){if(c.chairmanManualRisk)return Math.max(0,Math.floor((c.finance.cash+chairmanCredit(c))/4));return Math.max(0,Math.floor(c.finance.revenue*.78/52-payroll(c)));}');
 replace('function budget(s){const c=own(s);','function budget(s){const c=own(s);if(c.chairmanManualRisk)return Math.max(0,c.finance.cash+chairmanCredit(c));');
 replace('(s.owner?.club===c.id&&c.finance.cash<s.owner.reserve)','(s.owner?.club===c.id&&!c.chairmanManualRisk&&c.finance.cash<s.owner.reserve)');
 replace('const affordable=wage<=p.wage||payroll(c)*52+(wage-p.wage)*52<=c.finance.revenue*.78;', 'const affordable=c.chairmanManualRisk?chairmanRiskFunding(c,0,Math.max(0,wage-p.wage)):wage<=p.wage||payroll(c)*52+(wage-p.wage)*52<=c.finance.revenue*.78;');
 replace('const affordable=q.affordable&&(delta===0||(delta<=strategyWageRoom(s,c)&&delta*remaining<=budget.available));','const affordable=q.affordable&&(c.chairmanManualRisk||delta===0||(delta<=strategyWageRoom(s,c)&&delta*remaining<=budget.available));');
 replace('if(entry?.decision==="budget")throw Error','if(!c.chairmanManualRisk&&entry?.decision==="budget")throw Error');
 replace('function operatingInterest(c){return Math.max(0,-c.finance.cash)*.065/WEEKS;}', 'function operatingInterest(c){return Math.max(0,-c.finance.cash)*(c.chairmanFinanceEnabled?.095:.065)/WEEKS;}');
 replace('if(c.finance.cash<0)d-=1;', 'if(c.finance.cash<0)d-=1;\n if(c.chairmanFinanceEnabled){c.chairmanBreach=c.finance.cash < -chairmanCredit(c)?(c.chairmanBreach||0)+1:0;if(c.chairmanBreach>=4){endTenure(s,"Administration: overdraft limit exceeded for four consecutive weeks");return;}}');
 replace('function budget(s){','function chairmanCredit(c){return Math.max(0,Math.floor(c.finance.revenue*.15));}\n'+
 'function chairmanRiskFunding(c,fee,wage){return Number.isFinite(fee)&&Number.isFinite(wage)&&fee>=0&&wage>=0&&c.finance.cash-fee-wage*4>=-chairmanCredit(c);}\n'+
 'function chairmanWithRisk(s,fn){live(s);const c=own(s);if(s.phase==="complete")throw Error("Start the next season first");c.chairmanManualRisk=true;try{return fn(c);}finally{delete c.chairmanManualRisk;}}\n'+
 'function chairmanRiskQuote(s,fee,wage){const c=own(s),b=financeForecast(s),remaining=Math.max(0,WEEKS-s.week)*52/WEEKS;return {fee,wage,allowed:chairmanRiskFunding(c,fee,wage),cashAfter:c.finance.cash-fee,projectedEnd:b.endCash-fee-wage*remaining,ratio:Math.round((payroll(c)+wage)*52/Math.max(1,b.revenue)*100),credit:chairmanCredit(c),reserve:b.reserve};}\n'+
 'function chairmanRiskTargets(s,pos){return chairmanWithRisk(s,()=>marketTargets(s,{pos}).filter(x=>x.quote.available&&chairmanRiskFunding(own(s),x.quote.asking,x.quote.wage)).slice(0,12));}\n'+
 'function chairmanRiskBuy(s,id,fee){return chairmanWithRisk(s,c=>{const r=buyPlayer(s,id,fee);c.chairmanFinanceEnabled=true;return r;});}\n'+
 'function chairmanRiskRenew(s,id){return chairmanWithRisk(s,c=>{const r=renewContract(s,id,false);c.chairmanFinanceEnabled=true;return r;});}\n'+
 'function chairmanLoanQuote(s){const c=own(s),e=estateSummary(c),max=Math.max(0,Math.floor(Math.min(c.finance.revenue*.25,c.finance.revenue*.35-e.debt)/100)*100);return {max,rate:.085,years:3,debt:e.debt,credit:chairmanCredit(c)};}\n'+
 'function chairmanBorrow(s,amount){live(s);const c=own(s),q=chairmanLoanQuote(s);if(s.phase==="complete"||!Number.isFinite(amount)||amount<=0||amount>q.max||amount%100!==0)throw Error("Loan not available at these terms");ensureEstate(c).loans.push({balance:amount,principal:amount/(q.years*WEEKS),rate:q.rate,kind:"working-capital"});c.finance.cash+=amount;c.finance.borrowed=(c.finance.borrowed||0)+amount;c.chairmanFinanceEnabled=true;logOwner(s,"Working capital loan: "+euro(amount));return amount;}\nfunction budget(s){');
 replace('const api={chairmanManagerProfile,','const api={chairmanCredit,chairmanRiskQuote,chairmanRiskTargets,chairmanRiskBuy,chairmanRiskRenew,chairmanLoanQuote,chairmanBorrow,chairmanManagerProfile,');
 return source;
}
module.exports=build;
if(require.main===module){const fs=require("node:fs");fs.writeFileSync(process.argv[3],build(fs.readFileSync(process.argv[2],"utf8")));}
