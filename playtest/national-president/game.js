(function(root,factory){if(typeof module==="object"&&module.exports)module.exports=factory;else root.President=factory(root.FootballSim);})(globalThis,function(E){
"use strict";
const MONTHS=["August","September","October","November","December","January","February","March","April","May","June","July"];
const SITES={NLD:["Zeist","Eindhoven"],ENG:["Burton upon Trent","Manchester"],ESP:["Madrid","Valencia"],DEU:["Frankfurt","Leipzig"],FRA:["Clairefontaine","Lyon"],ITA:["Florence","Rome"],PRT:["Lisbon","Porto"],BEL:["Tubize","Ghent"]};
const qsort=(a,b)=>b.pts-a.pts||(b.gf-b.ga)-(a.gf-a.ga)||b.gf-a.gf||a.id.localeCompare(b.id);
const M=1000000,round=Math.round,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),name=c=>E.nationLabel(c),copy=x=>JSON.parse(JSON.stringify(x));
const date=g=>MONTHS[g.month]+" "+(g.world.year+(g.month>=5?1:0));
const squad=g=>E.nationalSquads(g.world)[g.country]||[];
const strength=ps=>ps.length?ps.slice().sort((a,b)=>b.rating-a.rating).slice(0,11).reduce((a,p)=>a+p.rating,0)/Math.min(11,ps.length):0;
const rank=g=>{const a=Object.entries(E.nationalSquads(g.world)).sort((a,b)=>strength(b[1])-strength(a[1])||a[0].localeCompare(b[0]));return {position:a.findIndex(x=>x[0]===g.country)+1,total:a.length};};
const eligible=s=>Object.keys(E.nationalSquads(s)).filter(c=>s.qualifiers?.table?.[c]&&Object.values(s.leagues).some(l=>l.country===c&&l.tier===1)).sort((a,b)=>name(a).localeCompare(name(b)));
const log=(g,label,amount=0,detail="")=>{g.cash+=amount;g.ledger.unshift({id:++g.serial,date:date(g),label,amount,detail,cash:g.cash});};
const news=(g,title,body,kind="office")=>({id:++g.serial,date:date(g),title,body,kind});
const announce=(g,title,body,kind)=>{const n=news(g,title,body,kind);g.news.unshift(n);g.news=g.news.slice(0,240);return n;};
const coach=(country,quality,style,id)=>({id,name:E.personName("national-president:"+country+":"+id,country),quality,style,salary:round((.8+Math.pow(Math.max(0,quality-50)/23,2))*M/10000)*10000});
const costs={centre:{name:"National football centre",cost:12*M,upkeep:1.2*M,months:3},grass:{name:"Outdoor training pitch",cost:1.6*M,upkeep:.12*M,months:1,capacity:8},indoor:{name:"Indoor training hall",cost:3.5*M,upkeep:.3*M,months:2,capacity:12}};
const annual=g=>({revenue:g.revenue,operations:g.operations,coach:g.coach.salary,staff:g.staff===80?1.2*M:.4*M,facilities:Object.entries(g.assets).reduce((a,[k,v])=>a+(v.status==="open"?costs[k].upkeep:0),0)});
const net=g=>{let a=annual(g);return a.revenue-a.operations-a.coach-a.staff-a.facilities;};
const requireLive=g=>{if(g.ended||g.review)throw Error("Resolve your mandate first.");};
const spend=(g,n,label)=>{if(!Number.isFinite(n)||n<0||g.cash<n)throw Error("Insufficient available reserves.");log(g,label,-n);};
function mandate(g){
 const r=rank(g),n=r.position||r.total;
 return {start:g.world.year,end:g.world.year+4,targetRank:n<=8?n:Math.max(1,n-2),qualifications:n<=12?2:1,stage:n<=8?"Semi-final":n<=18?"Quarter-final":"Group stage",historyStart:g.campaigns.length};
}
function sync(g){g.world.commissionerNational={country:g.country,coach:g.coach.quality,staff:g.staff,style:g.coach.style};}
function start(world,country){
 if(!eligible(world).includes(country))throw Error("This federation has no eligible starting qualifying campaign.");
 const power=strength(E.nationalSquads(world)[country]),scale=clamp(power/75,.55,1.2);
 let g={version:1,world,country,month:0,serial:0,cash:round(28*M*scale),revenue:round(37*M*scale),operations:round(28*M*scale),coach:coach(country,round(clamp(power-3,58,79)),"balanced","incumbent"),staff:68,marketRound:0,assets:{},training:{},trainingReport:[],support:{board:64,clubs:60,supporters:65},ledger:[],news:[],editions:[],campaigns:[],terms:[],review:null,ended:false,dossier:null,disputeYear:null,lastMatch:null,lastMatches:[],watched:[],settled:0};
 g.mandate=mandate(g);sync(g);announce(g,"A new era for "+name(country),"Your four-season mandate begins. The board expects "+g.mandate.qualifications+" major tournament qualification(s) and progress on the pitch.");return g;
}
function market(g){const q=g.coach.quality,r=g.marketRound;return [coach(g.country,clamp(q+7,62,94),"balanced",r+":experienced"),coach(g.country,clamp(q+2,58,86),"youth",r+":youth"),coach(g.country,clamp(q-4,52,83),"results",r+":pragmatic")];}
function hire(g,id){requireLive(g);const c=market(g).find(x=>x.id===id);if(!c)throw Error("That offer has expired.");const comp=round(g.coach.salary/2);if(g.cash<comp+c.salary/12)throw Error("Cannot cover compensation and first month.");const prev=g.coach;spend(g,comp,"Dismissal: "+prev.name);g.coach=c;g.marketRound++;sync(g);announce(g,c.name+" takes charge","Compensation €"+(comp/M).toFixed(2)+"m. Annual coaching cost changed by €"+((c.salary-prev.salary)/M).toFixed(2)+"m. New coach quality "+c.quality+".");}
function setStaff(g,n){requireLive(g);if(![68,80].includes(n)||g.staff===n)throw Error("Choose a different staff package.");if(n===80&&g.cash<100000)throw Error("Cannot cover first month's specialist staff.");const before=annual(g).staff;g.staff=n;sync(g);announce(g,"Backroom staff agreement","Annual cost changes from €"+(before/M).toFixed(2)+"m to €"+(annual(g).staff/M).toFixed(2)+"m.");}
const sites=g=>SITES[g.country]||[name(g.country)+" central district"];
function build(g,key,site){requireLive(g);const c=costs[key];if(!c||g.assets[key])throw Error("Project already exists.");if(key==="centre"){if(!sites(g).includes(site))throw Error("Select an eligible site.");}else if(g.assets.centre?.status!=="open")throw Error("The national centre must be operational first.");spend(g,c.cost,"Construction: "+c.name);g.assets[key]={status:"building",remaining:c.months,site:key==="centre"?site:g.assets.centre.site};announce(g,c.name+" commissioned","Paid €"+(c.cost/M).toFixed(2)+"m. Opens in "+c.months+" month(s); no operational benefits yet.");}
function toggle(g,key){requireLive(g);const a=g.assets[key];if(key==="centre"||!a||a.status==="building")throw Error("Only completed training components can be closed or reopened.");if(a.status==="open"){a.status="closed";announce(g,costs[key].name+" closed","Training stops; annual upkeep falls by €"+(costs[key].upkeep/M).toFixed(2)+"m.");}else{spend(g,round(costs[key].cost*.15),"Reopening: "+costs[key].name);a.status="open";announce(g,costs[key].name+" reopens","Training and upkeep resume.");}}
const youth=g=>E.allPlayers(g.world).filter(({p})=>E.nationalPresidentNation(p)===g.country&&p.age!=null&&p.age<=21).sort((a,b)=>b.p.rating-a.p.rating||a.p.id.localeCompare(b.p.id));
function train(g){const capacity=["grass","indoor"].reduce((n,k)=>n+(g.assets[k]?.status==="open"?costs[k].capacity:0),0);let trained=0,improved=[];for(const {p,c} of youth(g).slice(0,capacity)){let count=(g.training[p.id]||0)+1;g.training[p.id]=count;trained++;if(count%4===0&&E.nationalPresidentTrain(p)){improved.push({id:p.id,name:p.name,club:c.name,rating:p.rating});}}
 if(trained){g.trainingReport.unshift({date:date(g),trained,improved});g.trainingReport=g.trainingReport.slice(0,48);}return {trained,improved};}
function account(g){const a=annual(g),month=g.month;for(const [key,amount] of Object.entries(a)){const paid=round(amount*(month+1)/12)-round(amount*month/12);log(g,key==="revenue"?"Federation grants & commercial income":key,-(key==="revenue"?-paid:paid));}}
function checkDispute(g){if(g.dossier||g.disputeYear===g.world.year||g.month<2)return;const distressed=Object.values(g.world.clubs).filter(c=>c.country===g.country&&c.tier<=2&&c.finance.cash<0).sort((a,b)=>a.finance.cash-b.finance.cash).slice(0,3);if(distressed.length){g.disputeYear=g.world.year;g.dossier={ids:distressed.map(c=>c.id),date:date(g)};}}
function resolve(g,choice){requireLive(g);if(!g.dossier||!["reserve","targeted","solidarity"].includes(choice))throw Error("No active decision.");const clubs=g.dossier.ids.map(id=>g.world.clubs[id]).filter(Boolean),amount=choice==="reserve"?0:choice==="targeted"?M:2*M,recipients=choice==="targeted"?clubs.slice(0,1):clubs;if(amount&&!recipients.length)throw Error("No eligible recipients.");if(amount)spend(g,amount,"Emergency club grant");let left=amount,rows=[];recipients.forEach((c,i)=>{const payment=i===recipients.length-1?left:Math.floor(amount/recipients.length);left-=payment;if(payment){c.finance.cash+=payment;c.finance.income+=payment;rows.push(c.name+" +€"+(payment/M).toFixed(2)+"m");}});g.support.clubs=clamp(g.support.clubs+(amount?choice==="solidarity"?5:2:-3),0,100);g.support.board=clamp(g.support.board+(amount?choice==="solidarity"?-3:-1:2),0,100);g.dossier=null;return announce(g,"Club funding decision",amount?rows.join(" · ")+". Federation cash −€"+(amount/M).toFixed(2)+"m.":"No transfer made. Reserves retained; club support −3.");}
function scheduled(g){
 const w=g.world,own=g.country,rows=[];
 for(const [t,weeks] of [[w.qualifiers,[7,19,30]],[w.international,[4,12,24]]]){
  if(!t||!t.table?.[own]||t.round>=3)continue;
  const group=t.groups.find(a=>a.includes(own));if(!group)continue;
  const pairs=[[[0,3],[1,2]],[[0,2],[3,1]],[[0,1],[2,3]]];
  for(let i=t.round;i<3;i++)for(const pair of pairs[i]){const ids=pair.map(x=>group[x]);if(ids.includes(own))rows.push({week:weeks[i],opponent:ids.find(x=>x!==own),type:t.type});}
 }
 const t=w.international;if(t?.remaining?.includes(own)&&!t.champion){const week=[28,32,36,41,45].find(x=>x>w.week);if(week)rows.push({week,opponent:t.remaining[t.remaining.length-1-t.remaining.indexOf(own)],type:t.type+" knockout"});}
 return rows.filter(x=>x.week>w.week).sort((a,b)=>a.week-b.week);
}
function recordMatches(g,t,oldR,oldK){if(!t)return [];return [...t.results.slice(oldR),...(t.knockout||[]).slice(oldK)].filter(r=>r.h===g.country||r.a===g.country).map(r=>({...copy(r),competition:t.type,year:g.world.year}));}
function review(g){const campaigns=g.campaigns.slice(g.mandate.historyStart),qualified=campaigns.filter(x=>x.type==="qualification"&&x.qualified).length,stage=campaigns.some(x=>x.type==="finals"&&(g.mandate.stage==="Group stage"?x.stage>=1:g.mandate.stage==="Quarter-final"?x.stage>=3:x.stage>=4)),r=rank(g).position,checks=[{label:"Major tournament progress",ok:stage,weight:2},{label:"Qualification campaigns",ok:qualified>=g.mandate.qualifications,weight:1},{label:"Squad strength rank",ok:r>0&&r<=g.mandate.targetRank,weight:1}];const score=checks.reduce((n,c)=>n+(c.ok?c.weight:0),0),renew=score>=3&&g.cash>=0&&g.support.board>=25;return {checks,score,renew,qualified,rank:r};}
function endSeason(g){
 const w=g.world,q=w.qualifiers,t=w.international;
 if(q){const allowed=Object.keys(E.nationalSquads(w));const qualified=E.nationalPresidentQualification(q,allowed,q.target==="World Cup"?48:24);g.campaigns.push({year:w.year,type:"qualification",name:q.target,qualified:qualified.includes(g.country)});}
 if(t&&t.type!=="Nations League"){const rounds=(t.knockout||[]).filter(r=>r.h===g.country||r.a===g.country),stage=t.table?.[g.country]?Math.max(1,...rounds.map(r=>r.stage==="Final"?5:r.stage==="Round of 4"?4:r.stage==="Round of 8"?3:2),t.champion===g.country?6:0):0;g.campaigns.push({year:w.year,type:"finals",name:t.type,stage,champion:t.champion===g.country});}
 if(w.year+1>=g.mandate.end){g.review=review(g);g.terms.push({start:g.mandate.start,end:g.mandate.end,...copy(g.review)});}
}
function advance(g){requireLive(g);const w=g.world,period=date(g),q=w.qualifiers,t=w.international,qR=q?.results.length||0,tR=t?.results.length||0,tK=t?.knockout?.length||0;
 const before=g.cash,target=Math.floor(E.WEEKS*(g.month+1)/12),year=w.year;let steps=0,transfers=0;
 while(w.phase!=="complete"&&(w.week<target||w.phase==="summer")){const x=E.step(w);if(x.type==="window")transfers+=x.count||0;if(++steps>12)throw Error("Calendar did not advance");}
 const matches=[...recordMatches(g,q,qR,0),...recordMatches(g,t,tR,tK)].sort((a,b)=>a.week-b.week);
 g.lastMatches=matches;if(matches.length)g.lastMatch=matches.at(-1);
 const entries=[];
 for(const m of matches){const win=m.winner?m.winner===g.country:(m.h===g.country?m.hg>m.ag:m.ag>m.hg),loss=m.winner?m.winner!==g.country:m.hg!==m.ag&&!win;g.support.supporters=clamp(g.support.supporters+(win?3:loss?-3:0),0,100);g.support.board=clamp(g.support.board+(win?2:loss?-2:0),0,100);entries.push(news(g,name(m.h)+" "+m.hg+"–"+m.ag+" "+name(m.a),m.competition+(m.penalties?" · decided on penalties":""),"match"));}
 account(g);const training=train(g);
 for(const [k,a] of Object.entries(g.assets))if(a.status==="building"&&--a.remaining===0){a.status="open";entries.push(news(g,costs[k].name+" opens",a.site+" · operational next month.","project"));}
 if(training.improved.length)entries.push(news(g,"Training report",training.improved.map(p=>p.name+" +1 ("+p.rating+")").join(" · "),"project"));
 const league=Object.values(w.leagues).find(l=>l.country===g.country&&l.tier===1),top=league&&E.sortedTable(w,league.id)[0];if(top&&top.p>0)entries.push(news(g,w.clubs[top.id].name+" lead "+league.name,top.pts+" points from "+top.p+" matches.","clubs"));
 const abroad=E.allPlayers(w).filter(({p,c})=>c.country!==g.country&&E.nationalPresidentNation(p)===g.country&&p.age<=23).sort((a,b)=>b.p.rating-a.p.rating)[0];if(abroad)entries.push(news(g,"Talent abroad: "+abroad.p.name,abroad.c.name+" · age "+abroad.p.age+" · rating "+abroad.p.rating,"players"));
 if(transfers)entries.push(news(g,"Transfer window",transfers+" deals completed across the football world.","clubs"));
 entries.push(news(g,"Federation accounts","Net movement €"+((g.cash-before)/M).toFixed(2)+"m; reserves €"+(g.cash/M).toFixed(2)+"m.","finance"));
 g.news.unshift(...entries);g.news=g.news.slice(0,240);g.editions.unshift({date:period,year,entries,cashBefore:before,cashAfter:g.cash});g.editions=g.editions.slice(0,96);g.settled++;
 checkDispute(g);
 if(g.cash<0)g.support.board=clamp(g.support.board-5,0,100);
 if(w.phase==="complete"){endSeason(g);if(!g.review){E.nextSeason(w);g.month=0;sync(g);}}else g.month++;
 return g.editions[0];
}
function renew(g){if(!g.review?.renew)throw Error("The board has not renewed your mandate.");E.nextSeason(g.world);g.month=0;g.review=null;g.mandate=mandate(g);sync(g);announce(g,"Mandate renewed","A further four seasons to build "+name(g.country)+".");}
function retire(g){if(!g.review)throw Error("No mandate review.");g.ended=true;}
return {MONTHS,costs,date,name,eligible,start,squad,strength,rank,annual,net,market,hire,setStaff,sites,build,toggle,youth,resolve,scheduled,advance,renew,retire,review,qsort};
});
