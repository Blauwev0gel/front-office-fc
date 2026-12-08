"use strict";
// Headless Commissioner careers on the real world database.
// Usage: node test.cjs <world.json> [country] [strategy] [seasons]
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const E=require(path.join(__dirname,"../football-simulator/engine.js")),C=require("./commissioner.js");
const D=JSON.parse(fs.readFileSync(process.argv[2],"utf8")),country=process.argv[3]||"ENG",strategy=process.argv[4]||"reformer",seasons=+(process.argv[5]||3);
const plans={
 reformer:["solidarity","academy","extraplace"],
 closed:["closed","balance","wagecap"],
 passive:[],
 hardline:["balance","wagecap","homegrown"],
 youth:["homegrown","academy","solidarity"],
 academy:["academy","academy","academy"]
}[strategy];
const goal=strategy==="youth"||strategy==="academy"?"youth":strategy==="hardline"?"balance":"pyramid";
const S=E.create(D,2026),B=C.briefing(E,S,country),G=C.newGame(E,S,country,process.env.PLATFORM?process.env.PLATFORM.split(","):goal==="youth"?["talent","finance"]:B.weakest);
console.log("briefing "+country+": weakest "+B.weakest.join("+")+" ranks "+JSON.stringify(B.ranks)+" platform "+G.platform.join("+"));
let stories=0,agendas=0,acts=0;const caseCount={},seasonCases=new Set();
const totalCash=()=>Object.values(S.clubs).reduce((n,c)=>n+c.finance.cash,0);
const log=[];
for(let season=0;season<seasons&&!G.ended;season++){
 if(season)C.beginSeason(E,S,G);
 for(const m of C.blocMotionsDue(S,G)){const v=C.blocMotionView(E,S,G,m);let act="none";if(strategy==="hardline"||strategy==="reformer"&&C.LAW_EFFECTS[m.law]&&Object.entries(C.LAW_EFFECTS[m.law]).some(([k,x])=>x<0&&G.platform.includes(k))){while(G.influence>2&&m.whip<2){C.whipBlocMotion(G,m.id,"against");act="whip x"+m.whip;}}else if((strategy==="closed"||strategy==="academy")&&G.influence>0){C.whipBlocMotion(G,m.id,"back");act="back";}log.push(`${S.year} bloc motion ${m.bloc} ${m.kind} ${m.law}: forecast ${v.support}/${v.total} need ${v.needed} -> ${act}`);}
 const due=(G.promises||[]).find(p=>p.status==="pending"&&p.due<=S.year);
 const want=due?due.law:plans[season];
 if(want&&C.congressOpen(S,G)){
  if(due){const k=due.kind||"terms";C.propose(G,due.law,k==="terms"&&G.laws[due.law]?"amend":"default",k==="terms"?due.terms:null);log.push(`  tabling promise ${k} ${due.law}`);}
  else if(G.laws[want]&&C.YOUTH_LAWS.has(want)){const t={...C.defaultTerms(want),...(want==="academy"?{rate:.12}:{target:.12})};if(JSON.stringify({...C.defaultTerms(want),...G.laws[want].terms})===JSON.stringify(t)){C.skipCongress(S,G,E);log.push(`${S.year} no motion (terms already set)`);}else C.propose(G,want,"amend",t);}
  else C.propose(G,want);
  if(!G.season.congress?.motion){}else{
  // Lobby: meet the most hostile bloc, then buy deals while influence lasts.
  let f=C.forecast(E,S,G,G.season.congress.motion);
  const worst=C.BLOCS.slice().sort((a,b)=>f.blocs[a].avg-f.blocs[b].avg)[0];
  if(strategy!=="hardline"){try{C.meet(S,G,worst);}catch{}for(const b of C.BLOCS){f=C.forecast(E,S,G,G.season.congress.motion);if(f.support>=f.needed)break;if(f.blocs[b].oppose||f.blocs[b].redline)try{C.offerDeal(G,b);}catch{}}}
  f=C.forecast(E,S,G,G.season.congress.motion);
  const r=C.callVote(E,S,G);
  log.push(`${S.year} vote ${want}: forecast ${f.support}+${f.undecided}?/${f.total} need ${f.needed} -> ${r.yes} ${r.passed?"PASSED":"FAILED"} deals=${r.deals.join(",")||"-"}`);}
 }else if(C.congressOpen(S,G))C.skipCongress(S,G,E);
 const tvPick={reformer:"free",closed:"pay",hardline:"renew",youth:"free",academy:"pay"}[strategy];
 const agendaPick={reformer:["extra","pledge"],hardline:["reject"],youth:["pledge"],academy:["grant","pledge"],closed:["reject"]}[strategy];
 const actPick={reformer:"fund",hardline:"address",youth:"address",academy:"fund",closed:"address"}[strategy];
 while(G.season.q<4&&!G.ended){
  while(G.crisis){const v=C.crisisView(E,S,G),o=v.options.find(x=>!x.disabled);log.push(`  crisis ${G.crisis.type} -> ${o.id}`);C.resolveCrisis(E,S,G,o.id);}
  if(G.agenda?.status==="open"&&agendaPick){const opts=C.agendaOptions(E,S,G).filter(x=>!x.disabled),o=agendaPick.map(id=>opts.find(x=>x.id===id)).find(Boolean)||opts.find(x=>x.id==="reject");agendas++;log.push(`  w${S.week} agenda ${G.agenda.bloc}: ${G.agenda.title} -> ${o.id}`);C.answerAgenda(E,S,G,o.id);
   if(C.congressOpen(S,G)&&G.season.extra==="open"){const m=G.season.congress.motion;if(m){const r=C.callVote(E,S,G);log.push(`  w${S.week} EXTRAORDINARY congress ${m.law}: ${r.yes}/${r.total} ${r.passed?"PASSED":"FAILED"}`);}else C.skipCongress(S,G,E);}}
  for(const c of (G.desk||[]).slice()){caseCount[c.type]=(caseCount[c.type]||0)+1;if(!tvPick)continue;C.resolveCase(E,S,G,c.id,tvPick);log.push(`  w${S.week} desk ${C.caseTitle(S,c)} -> ${tvPick}`);}
  if(actPick&&!C.congressOpen(S,G)){const a=C.deskActions(E,S,G).find(x=>x.id===actPick&&!x.disabled);if(a){const t0=totalCash()+G.treasury;C.deskAct(E,S,G,a.id);assert(Math.abs(totalCash()+G.treasury-t0)<=2,"action money");acts++;}}
  if(G.rival&&strategy!=="passive"){const o=C.campaignOptions(E,S,G).filter(x=>!x.disabled);const pick=o.find(x=>x.id==="debate")||o[0];if(pick){C.campaign(E,S,G,pick.id);log.push(`  campaign vs ${G.rival.name} -> ${pick.id} appeal ${G.rival.appeal}`);}}
  const cp=C.nextCheckpoint(G),target=Math.min(C.nextStop(S),cp);
  while(S.phase!=="complete"&&S.week<target)E.step(S);
  if(S.week>=cp||S.phase==="complete"){
   const tv0=G.season.tvPaid||0,cashBefore=totalCash()+G.treasury;C.checkpoint(E,S,G);const cashAfter=totalCash()+G.treasury-((G.season.tvPaid||0)-tv0);
   for(const x of G.youthReview?.week===S.week?G.youthReview.stories||[]:[]){stories++;log.push("  story: "+x.text);}
   const adm=G.news.slice(0,8).some(n=>/administration/.test(n.text));
   if(!adm)assert(Math.abs(cashAfter-cashBefore)<=2,"money not conserved: "+(cashAfter-cashBefore));
   log.push(`  w${S.week} conf ${G.confidence.toFixed(0)} fans ${G.fans.toFixed(0)} infl ${G.influence} treas ${C.money(G.treasury)} moods ${C.BLOCS.map(b=>b[0]+G.blocs[b].mood.toFixed(0)).join(" ")} laws ${Object.keys(G.laws).join(",")||"-"}`);
  }else C.deskStop(E,S,G);
 }
 for(const m of (G.blocMotions||[]).filter(m=>m.result&&!m.logged)){m.logged=true;log.push(`  bloc motion result ${m.law}: ${m.result.yes}/${m.result.total} ${m.result.passed?"PASSED":"FAILED"}`);}
 log.push(`  season cases: ${[...seasonCases].join(",")||"none"}`);seasonCases.clear();
 while(G.crisis){const v=C.crisisView(E,S,G),o=v.options.find(x=>!x.disabled);log.push(`  crisis ${G.crisis.type} -> ${o.id}`);C.resolveCrisis(E,S,G,o.id);}
 if(G.ended)break;
 const h=G.history[0];log.push(`  ${h.year}: youth top ${(100*(h.after.youthShare||0)).toFixed(1)}% div2-4 ${(100*(h.after.youthPyramid||0)).toFixed(1)}%; champion ${h.champion}; relegated ${h.relegated.join(", ")}; promo ${JSON.stringify(h.promo)}; moved ${JSON.stringify(Object.fromEntries(Object.entries(h.moved).map(([k,v])=>[k,C.money(v)])))}`);
 E.nextSeason(S);
 const q=E.integrity(S);assert(q.ok,q.issues.join("; "));
 const top=Object.values(S.leagues).find(l=>l.country===country&&l.tier===1);
 assert.equal(top.clubs.length,top.size,"top flight size changed");
}
log.push(`cases ${JSON.stringify(caseCount)} actions ${acts}`);
log.push(`stories ${stories} agendas ${agendas} promises ${JSON.stringify((G.promises||[]).map(p=>p.kind+":"+p.law+":"+p.status))}`);
if(G.election)log.push("mandate review: "+JSON.stringify({status:G.election.review.status,score:+G.election.review.score.toFixed(2),reason:G.election.review.reason}));
if(goal==="youth"&&Object.keys(G.laws).some(id=>C.YOUTH_LAWS.has(id)))assert(stories>0,"youth law in force but no club stories");
log.push("pillars: "+JSON.stringify(Object.fromEntries(Object.entries(C.platformStatus(E,S,G)).map(([k,x])=>[k,(x.platform?"*":"")+C.pillarFormat(k,x.start)+"->"+C.pillarFormat(k,x.now)+" "+x.status]))));
log.push("ended: "+JSON.stringify(G.ended)+" election: "+JSON.stringify(G.election&&{yes:G.election.yes,total:G.election.total,won:G.election.won,rival:G.election.rival&&G.election.rival.name}));
log.push("news sample:\n   "+G.news.slice(0,14).map(n=>n.text).join("\n   "));
console.log(log.join("\n"));
