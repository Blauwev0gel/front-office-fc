"use strict";
// Headless Commissioner careers on the real world database, played week by week.
// Usage: node test.cjs <world.json> [country] [strategy] [seasons]
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const E=require(path.join(__dirname,"../football-simulator/engine.js")),C=require("./commissioner.js");
const D=JSON.parse(fs.readFileSync(process.argv[2],"utf8")),country=process.argv[3]||"ENG",strategy=process.argv[4]||"reformer",seasons=+(process.argv[5]||3);
// Up to three motions per summer: [law, level] pairs.
const plans={
 reformer:[[["solidarity",2],["licensing",2],["coaching",1]],[["extraplace"],["grassroots",2],["academy"]],[["parachute",1],["solidarity",3]]],
 national:[[["coaching",2],["priority",1],["foreignlimit",1]],[["academy"],["coaching",3]],[["homegrown"],["foreignlimit",2]]],
 closed:[[["closed"],["balance",2],["wagecap",2]],[["europe",2]],[]],
 passive:[[],[],[]],
 hardline:[[["balance",3],["wagecap",3],["spending",3]],[["homegrown"],["licensing",3]],[]],
 fans:[[["ticketcap",1],["fanseat"],["solidarity",1]],[["grassroots",1],["ticketcap",2]],[["extraplace"]]]
}[strategy];
const active=strategy!=="passive";
const S=E.create(D,2026),B=C.briefing(E,S,country),G=C.newGame(E,S,country,process.env.PLATFORM?process.env.PLATFORM.split(","):strategy==="national"?["national","talent"]:B.weakest);
console.log("briefing "+country+": weakest "+B.weakest.join("+")+" ranks "+JSON.stringify(B.ranks)+" platform "+G.platform.join("+"));
const log=[];let agendas=0,acts=0,weeks=0,stopsSeen=0,checkpoints=0;const evCount={};
function lobbyAndVote(lawId,level){
 const mode=G.laws[lawId]&&C.amendable(lawId)?"amend":"default";
 if(G.laws[lawId]&&mode==="default"){/* repeal not intended */return;}
 const opt=C.motionOptions(G).find(x=>x.law.id===lawId);if(opt?.blocked){log.push(`  ${lawId}: ${opt.blocked}`);return;}
 const terms=level?{...C.defaultTerms(lawId),level}:null;
 if(mode==="amend"&&C.levelOf(lawId,G.laws[lawId].terms)===level)return;
 C.propose(G,lawId,mode,terms);
 let f=C.forecast(E,S,G,G.season.congress.motion);
 const worst=C.BLOCS.slice().sort((a,b)=>f.blocs[a].avg-f.blocs[b].avg)[0];
 if(strategy!=="hardline"){try{C.meet(S,G,worst);}catch{}for(const b of C.BLOCS){f=C.forecast(E,S,G,G.season.congress.motion);if(f.support>=f.needed)break;if(f.blocs[b].oppose||f.blocs[b].redline)try{C.offerDeal(G,b);}catch{}}}
 f=C.forecast(E,S,G,G.season.congress.motion);
 const r=C.callVote(E,S,G);
 log.push(`${S.year} vote ${mode} ${lawId}${level?" L"+level:""}: forecast ${f.support}+${f.undecided}?/${f.total} need ${f.needed} -> ${r.yes} ${r.passed?"PASSED":"FAILED"} deals=${r.deals.join(",")||"-"}`);
}
for(let season=0;season<seasons&&!G.ended;season++){
 if(season)C.newSeason(E,S,G);
 const q=E.integrity(S);assert(q.ok,q.issues.join("; "));
 for(const m of C.blocMotionsDue(S,G)){const v=C.blocMotionView(E,S,G,m);let act="none";if(strategy==="hardline"||strategy==="reformer"){while(G.influence>2&&m.whip<2){C.whipBlocMotion(G,m.id,"against");act="whip x"+m.whip;}}log.push(`${S.year} bloc motion ${m.bloc} ${m.kind} ${m.law}: forecast ${v.support}/${v.total} need ${v.needed} -> ${act}`);}
 // National team: active presidents pick the best coach who will come, and fund the staff.
 if(active&&(strategy==="national"||season===0)){const best=C.coachMarket(E,S,G).filter(c=>!c.refuses).sort((a,b)=>b.quality-a.quality)[0];if(best&&best.quality>G.national.coach.quality+3){C.hireCoach(E,S,G,best.id);log.push(`  hired ${best.name} q${best.quality}`);}if(strategy==="national"&&G.national.staff<2)C.setStaff(S,G,2);}
 const due=(G.promises||[]).filter(p=>p.status==="pending"&&p.due<=S.year);
 if(C.congressOpen(S,G)){
  for(const p of due){if(C.motionsLeft(G)<=0||!C.congressOpen(S,G))break;const k=p.kind||"terms";try{C.propose(G,p.law,k==="terms"&&G.laws[p.law]?"amend":"default",k==="terms"?p.terms:null);const r=C.callVote(E,S,G);log.push(`  promise ${k} ${p.law}: ${r.passed?"PASSED":"FAILED"}`);}catch(e){log.push("  promise "+p.law+": "+e.message);}}
  for(const [lawId,level] of plans[season]||[]){if(!C.congressOpen(S,G)||C.motionsLeft(G)<=0)break;lobbyAndVote(lawId,level);}
  if(C.congressOpen(S,G))C.closeCongress(E,S,G);
 }
 const tvPick={reformer:"free",closed:"pay",hardline:"renew",national:"pay",fans:"free"}[strategy];
 const agendaPick={reformer:["extra","pledge"],hardline:["reject"],national:["pledge","grant"],fans:["pledge"],closed:["reject"]}[strategy];
 const next=plans[season+1]||[];
 for(let guard=0;guard<80&&!G.ended;guard++){
  while(G.crisis){const v=C.crisisView(E,S,G),o=v.options.find(x=>!x.disabled);log.push(`  w${S.week} crisis ${G.crisis.type} -> ${o.id}`);C.resolveCrisis(E,S,G,o.id);}
  if(G.agenda?.status==="open"&&agendaPick&&S.week<G.agenda.deadline){const opts=C.agendaOptions(E,S,G).filter(x=>!x.disabled),o=agendaPick.map(id=>opts.find(x=>x.id===id)).find(Boolean)||opts.find(x=>x.id==="reject");agendas++;log.push(`  w${S.week} agenda ${G.agenda.bloc} ${G.agenda.kind} ${G.agenda.law}: ${G.agenda.title} -> ${o.id}`);C.answerAgenda(E,S,G,o.id);
   if(C.congressOpen(S,G)&&G.season.extra==="open"){const m=G.season.congress.motion;if(m){const r=C.callVote(E,S,G);log.push(`  w${S.week} EXTRAORDINARY congress ${m.law}: ${r.yes}/${r.total} ${r.passed?"PASSED":"FAILED"}`);}else C.skipCongress(S,G,E);}}
  for(const c of (G.desk||[]).slice()){if(!tvPick)continue;C.resolveCase(E,S,G,c.id,tvPick);log.push(`  w${S.week} desk ${C.caseTitle(S,c)} -> ${tvPick}`);}
  if(G.rival&&active){const o=C.campaignOptions(E,S,G).filter(x=>!x.disabled);const pick=o.find(x=>x.id==="debate")||o[0];if(pick){C.campaign(E,S,G,pick.id);log.push(`  campaign vs ${G.rival.name} -> ${pick.id} appeal ${G.rival.appeal}`);}}
  // Two appointments a week.
  if(active&&S.phase!=="summer"){
   const acts0=C.weekActions(E,S,G).filter(x=>!x.disabled);
   const want=[acts0.find(x=>x.id==="camp"),acts0.find(x=>x.id==="lunch:"+C.BLOCS.slice().sort((a,b)=>G.blocs[a].mood-G.blocs[b].mood)[0]),acts0.find(x=>x.id==="press:"+G.platform[S.week%2])].filter(Boolean);
   for(const a of want.slice(0,2)){if(C.slotsLeft(S,G)<=0)break;C.weekAct(E,S,G,a.id);acts++;}
   for(const ds of C.openDossiers(G)){if(C.slotsLeft(S,G)<=0)break;const a=C.dossierActions(E,S,G,ds).find(x=>!x.disabled&&x.id.startsWith("prep:"));if(a){C.dossierAct(E,S,G,a.id);acts++;}}
   const d=next.map(([l])=>l).find(l=>C.draftOptions(S,G).find(x=>x.law===l&&!x.disabled));if(d&&C.slotsLeft(S,G)>0){C.draftBill(S,G,d);acts++;}
  }
  const r=C.advance(E,S,G,{audit:true});weeks++;
  for(const e of r.events)evCount[e.kind]=(evCount[e.kind]||0)+1;
  if(r.stop)stopsSeen++;
  if(r.audit){checkpoints++;const adm=G.news.slice(0,10).some(n=>/administration/.test(n.text));if(!adm)assert(Math.abs(r.audit.drift)<=4,"money not conserved: "+r.audit.drift);
   log.push(`  w${S.week} conf ${G.confidence.toFixed(0)} fans ${G.fans.toFixed(0)} infl ${G.influence} treas ${C.money(G.treasury)} moods ${C.BLOCS.map(b=>b[0]+G.blocs[b].mood.toFixed(0)).join(" ")} laws ${Object.keys(G.laws).map(k=>k+(C.leveled(k)?":"+C.levelOf(k,G.laws[k].terms):"")).join(",")||"-"}`);}
  if(r.seasonOver)break;
 }
 while(G.crisis){const v=C.crisisView(E,S,G),o=v.options.find(x=>!x.disabled);C.resolveCrisis(E,S,G,o.id);}
 for(const m of (G.blocMotions||[]).filter(m=>m.result&&!m.logged)){m.logged=true;log.push(`  bloc motion result ${m.law}: ${m.result.yes}/${m.result.total} ${m.result.passed?"PASSED":"FAILED"}`);}
 if(G.ended)break;
 const h=G.history[0],n=C.nationalSnapshot(E,S,country);
 log.push(`  ${h.year}: champion ${h.champion}; relegated ${h.relegated.join(", ")}; promo ${h.promo?h.promo.kind:"-"}; national XI ${n.top11.toFixed(1)} #${n.rank}/${n.of} domestic ${(n.domestic*100).toFixed(0)}% verdict ${h.national?h.national.text+" ("+h.national.score.toFixed(1)+")":"-"}; moved ${JSON.stringify(Object.fromEntries(Object.entries(h.moved).map(([k,v])=>[k,C.money(v)])))}`);
 if(season===seasons-1)break;
}
const top=Object.values(S.leagues).find(l=>l.country===country&&l.tier===1);assert.equal(top.clubs.length,top.size,"top flight size changed");
log.push(`weeks ${weeks} stops ${stopsSeen} checkpoints ${checkpoints} events ${JSON.stringify(evCount)} agendas ${agendas} actions ${acts}`);
log.push(`national results: ${G.national.results.slice(0,12).map(r=>r.gf+"-"+r.ga+" "+r.opp).join(", ")}; tournaments ${JSON.stringify(G.national.tournaments.map(t=>t.year+" "+t.text+" "+t.score.toFixed(1)))}`);
log.push(`dossiers ${JSON.stringify((G.dossiers||[]).map(d=>d.type+":"+d.status+":stage"+d.stage+":"+(d.by||[]).join("+")))}`);
log.push(`promises ${JSON.stringify((G.promises||[]).map(p=>p.kind+":"+p.law+":"+p.status))}`);
if(G.election)log.push("mandate review: "+JSON.stringify({status:G.election.review.status,score:+G.election.review.score.toFixed(2),reason:G.election.review.reason}));
log.push("pillars: "+JSON.stringify(Object.fromEntries(Object.entries(C.platformStatus(E,S,G)).map(([k,x])=>[k,(x.platform?"*":"")+C.pillarFormat(k,x.start)+"->"+C.pillarFormat(k,x.now)+" "+x.status]))));
log.push("ended: "+JSON.stringify(G.ended)+" election: "+JSON.stringify(G.election&&{yes:G.election.yes,total:G.election.total,won:G.election.won,rival:G.election.rival&&G.election.rival.name}));
log.push("news sample:\n   "+G.news.slice(0,18).map(n=>"w"+n.week+" "+n.text).join("\n   "));
console.log(log.join("\n"));
