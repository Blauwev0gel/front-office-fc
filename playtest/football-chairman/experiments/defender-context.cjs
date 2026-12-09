/* Isolated research harness; never loaded by the playable game.
 * Run: node playtest/football-chairman/experiments/defender-context.cjs
 */
"use strict";
function experiment(source){
 const replace=(a,b)=>{if(source.split(a).length!==2)throw Error("Ambiguous anchor "+a);source=source.replace(a,b);};
 replace("function chance(t,other,minute,rate){","function chance(t,other,minute,rate,forced=null){");
 replace("const n=poisson(s,clamp(rate/.115/6,.08,5.5));","const n=forced===null?poisson(s,clamp(rate/.115/6,.08,5.5)):forced;");
 const model=String.raw`
 // A limited share of ordinary chances is replaced by explicitly resolved football actions.
 // First two DF in the active XI are a temporary centre-back pair proxy.
 const labActions=[];
 function labRole(t,other,minute,rate,kind){
  const defenders=t.xi.filter(p=>p.pos==="DF").slice(0,2);if(!defenders.length||!other.xi.length)return;
  const opponent=other.xi.filter(p=>p.pos==="FW"||p.pos==="MF");if(!opponent.length)return;
  const p=defenders[Math.floor(rand(s)*defenders.length)],partner=defenders.find(q=>q!==p);
  const skill=(p,k)=>p?.skills?.[k]??p?.rating??35;
  const pressure=other.lastPlan==="press"?1:other.lastPlan==="attack"?.65:.25,exposure=t.lastPlan==="press"?1:t.lastPlan==="attack"?.8:t.lastPlan==="compact"?.2:.45;
  const pace=mean(opponent.map(q=>skill(q,"pace"))),press=mean(opponent.map(q=>skill(q,"stamina")));
  // Frequency depends on actual plans and opposing players, not the candidate identity.
  const probability=kind==="build"?(.12+.76*pressure):(.08+.78*exposure*clamp(pace/65,.45,1.25));
  if(rand(s)>=probability)return;
  const ability=kind==="build"?.8*skill(p,"passing")+.2*skill(p,"defending"):.8*skill(p,"pace")+.2*skill(p,"defending");
  const support=partner?kind==="build"?skill(partner,"passing"):skill(partner,"pace"):35;
  const opposition=kind==="build"?press:pace;
  const success=rand(s)<clamp(.55+(ability-.65*opposition-.35*55)/115+(support-55)/240+(p.fitness-90)/300,.08,.94);
  let shooter=null;
  // A successful progression can generate a shot; a failed exit creates a counter.
  // Recovery failures permit a shot. Successful recoveries prevent that chance.
  if(kind==="build"){if(success&&rand(s)<.62)shooter=t;else if(!success&&rand(s)<.42)shooter=other;}
  else if(!success&&rand(s)<.78)shooter=other;
  const pre=shooter?.xg??0,shots=shooter?.shots??0;
  if(shooter)chance(shooter,shooter===t?other:t,minute,rate,1);
  labActions.push({kind,minute,club:t.c.id,player:p.id,partner:partner?.id||null,success,pressure,exposure,opposition,shotClub:shooter?.c.id||null,shots:(shooter?.shots??0)-shots,xg:(shooter?.xg??0)-pre});
 }
`;
 replace("function discipline(t,minute){",model+"\n function discipline(t,minute){");
 replace("chance(H,A,minute,rates.home);chance(A,H,minute,rates.away);",`chance(H,A,minute,rates.home*.82);chance(A,H,minute,rates.away*.82);
  for(const [t,o,r] of [[H,A,rates.home],[A,H,rates.away]]){labRole(t,o,minute,r,"build");labRole(t,o,minute,r,"recovery");}`);
 replace("const r={week:s.week,league,h:hid,a:aid,hg:home,ag:away,goals,injuries,events,matchStats,playoff,","const r={labActions,week:s.week,league,h:hid,a:aid,hg:home,ag:away,goals,injuries,events,matchStats,playoff,");
 replace("const api={","const api={labMatch:match,");
 const m={exports:{}};new Function("module","exports",source)(m,m.exports);return m.exports;
}
const clone=x=>JSON.parse(JSON.stringify(x));
const profiles={build:[30,80],recovery:[80,30],balanced:[55,55]};
const contexts={
 pressured:{own:"results",opponent:"youth",opponentPace:45,partner:"balanced"},
 exposed:{own:"youth",opponent:"results",opponentPace:80,partner:"balanced"},
 exposedCover:{own:"youth",opponent:"results",opponentPace:80,partner:"recovery"},
 heldOut:{own:"balanced",opponent:"balanced",opponentPace:65,partner:"build"}
};
function fixture(E,context,profile){
 const ids=["a","b","c","d"],l={id:"ENG-X",name:"Test",country:"ENG",tier:7,size:4,clubs:ids};
 const clubs=ids.map(id=>({id,name:"Club "+id,league:l.id,country:"ENG",tier:7,rating:50,capacity:1000,players:Array.from({length:22},(_,j)=>({id:id+j,name:id+j,age:25,pos:j<3?"GK":j<10?"DF":j<17?"MF":"FW",rating:id==="a"&&j===3?55:id==="a"&&j===4?54:50,value:5000,wage:30,contractEnd:2029,real:false}))}));
 const s=E.create({meta:{clubCount:4},clubs,leagues:[l]},2026);E.takeClub(s,"a");s.clubs.a.coach.style=context.own;s.clubs.b.coach.style=context.opponent;
 for(const p of s.clubs.b.players.filter(p=>p.pos==="FW"||p.pos==="MF"))p.skills.pace=context.opponentPace;
 for(const [id,key] of [["a3",profile],["a4",context.partner]]){const p=s.clubs.a.players.find(p=>p.id===id),[pace,passing]=profiles[key];Object.assign(p.skills,{pace,passing,defending:55,physical:55,stamina:55,finishing:35,dribbling:45,goalkeeping:20});}
 return s;
}
function summarize(actions,id){const out={build:{n:0,ok:0,for:0,against:0},recovery:{n:0,ok:0,for:0,against:0}};for(const a of actions.filter(a=>a.player===id)){const q=out[a.kind];q.n++;q.ok+=Number(a.success);if(a.shotClub===a.club)q.for+=a.xg;else if(a.shotClub)q.against+=a.xg;}return out;}
// Reports are based solely on logged opportunities, not private ratings; sparse contexts remain unknown.
function report(actions,id){const s=summarize(actions,id);return Object.fromEntries(Object.entries(s).map(([k,v])=>[k,{n:v.n,estimate:v.n>=4?(v.ok+2)/(v.n+4):null}]));}
function recommend(reports,need){return Object.entries(reports).map(([id,r])=>({id,score:r.build.estimate===null||r.recovery.estimate===null?null:need*r.build.estimate+(1-need)*r.recovery.estimate})).filter(x=>x.score!==null).sort((a,b)=>b.score-a.score);}
function run(E,n=720){
 const rows=[],samples={};
 for(const [context,ctx] of Object.entries(contexts))for(const profile of Object.keys(profiles)){
  const base=fixture(E,ctx,profile),actions=[];let gf=0,ga=0,xgf=0,xga=0,starts=0,shots=0,paired=[];
  for(let i=0;i<n;i++){const s=clone(base);s.rng=(123456+Math.imul(i+1,2654435761))>>>0;const m=E.labMatch(s,"a","b","ENG-X");
  for(const a of m.labActions){if(a.shots<0||a.shots>1||a.xg<0||(!a.shotClub&&(a.shots||a.xg))||(a.kind==="recovery"&&a.success&&a.shots)||(a.kind==="build"&&a.shotClub&&((a.shotClub===a.club)!==a.success)))throw Error("Invalid action consequence");}
  for(const [id,side] of [["a","home"],["b","away"]]){const as=m.labActions.filter(a=>a.shotClub===id);if(as.reduce((n,a)=>n+a.shots,0)>m.matchStats[side].shots||as.reduce((n,a)=>n+a.xg,0)>m.matchStats[side].xg+.006)throw Error("Actions not reconciled with match");}
  gf+=m.hg;ga+=m.ag;xgf+=m.matchStats.home.xg;xga+=m.matchStats.away.xg;starts+=Number(m.matchStats.home.lineup.some(x=>x.id==="a3"));actions.push(...m.labActions);shots+=m.labActions.reduce((a,x)=>a+x.shots,0);paired.push(m.matchStats.home.xg-m.matchStats.away.xg);}
  const a=summarize(actions,"a3");samples[context+":"+profile]={actions,paired};rows.push({context,profile,n,starts,xgf:xgf/n,xga:xga/n,gd:(gf-ga)/n,build:a.build,recovery:a.recovery,roleXgd:(a.build.for-a.build.against-a.recovery.against)/n,shots});
 }
 const compare=(context)=>{const a=samples[context+":build"].paired,b=samples[context+":recovery"].paired,d=a.map((v,i)=>v-b[i]),mean=d.reduce((a,b)=>a+b,0)/n,se=Math.sqrt(d.reduce((a,b)=>a+(b-mean)**2,0)/(n-1)/n);return {context,delta:mean,ci95:[mean-1.96*se,mean+1.96*se]};};
 const observed=Object.fromEntries(Object.keys(profiles).map(p=>[p,report(samples["heldOut:"+p].actions,"a3")]));
 const small=Object.fromEntries(Object.keys(profiles).map(p=>[p,report(samples["heldOut:"+p].actions.slice(0,18),"a3")]));
 const demand={};for(const context of Object.keys(contexts)){const a=summarize(samples[context+":balanced"].actions,"a3");demand[context]={buildShare:a.build.n/(a.build.n+a.recovery.n),recommendation:recommend(observed,a.build.n/(a.build.n+a.recovery.n)),limitedRecommendation:recommend(small,a.build.n/(a.build.n+a.recovery.n))};}
 const p=compare("pressured"),x=compare("exposed");return {n,rows,paired:Object.keys(contexts).map(compare),scout:{observed,small,demand},gate:{direction:p.delta>0&&x.delta<0,pairedIntervals:p.ci95[0]>0&&x.ci95[1]<0,observedRecommendation:demand.pressured.recommendation[0]?.id==="build"&&demand.exposed.recommendation[0]?.id==="recovery",limitedEvidenceWithheld:Object.values(demand).every(x=>x.limitedRecommendation.length===0)}};
}
module.exports={experiment,run,report,recommend,fixture};
if(require.main===module){const fs=require("node:fs"),path=require("node:path"),base=path.join(__dirname,".."),build=require(path.join(base,"build-engine.cjs")),source=build(fs.readFileSync(path.join(base,"../football-simulator/engine.js"),"utf8"));console.log(JSON.stringify(run(experiment(source)),null,2));}
