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
 hardline:["balance","wagecap","homegrown"]
}[strategy];
const S=E.create(D,2026),G=C.newGame(E,S,country,"pyramid");
const totalCash=()=>Object.values(S.clubs).reduce((n,c)=>n+c.finance.cash,0);
const log=[];
for(let season=0;season<seasons&&!G.ended;season++){
 if(season)C.beginSeason(E,S,G);
 const want=plans[season];
 if(want&&C.congressOpen(S,G)){
  C.propose(G,want);
  // Lobby: meet the most hostile bloc, then buy deals while influence lasts.
  let f=C.forecast(E,S,G,G.season.congress.motion);
  const worst=C.BLOCS.slice().sort((a,b)=>f.blocs[a].avg-f.blocs[b].avg)[0];
  if(strategy!=="hardline"){try{C.meet(S,G,worst);}catch{}for(const b of C.BLOCS){f=C.forecast(E,S,G,G.season.congress.motion);if(f.support>=f.needed)break;if(f.blocs[b].oppose||f.blocs[b].redline)try{C.offerDeal(G,b);}catch{}}}
  f=C.forecast(E,S,G,G.season.congress.motion);
  const r=C.callVote(E,S,G);
  log.push(`${S.year} vote ${want}: forecast ${f.support}+${f.undecided}?/${f.total} need ${f.needed} -> ${r.yes} ${r.passed?"PASSED":"FAILED"} deals=${r.deals.join(",")||"-"}`);
 }else if(C.congressOpen(S,G))C.skipCongress(S,G);
 for(let q=0;q<4&&!G.ended;q++){
  while(G.crisis){const v=C.crisisView(E,S,G),o=v.options.find(x=>!x.disabled);log.push(`  crisis ${G.crisis.type} -> ${o.id}`);C.resolveCrisis(E,S,G,o.id);}
  const target=C.nextCheckpoint(G),cash0=totalCash(),t0=G.treasury;
  while(S.phase!=="complete"&&S.week<target)E.step(S);
  const engineDelta=null;
  const cashBefore=totalCash()+G.treasury;C.checkpoint(E,S,G);const cashAfter=totalCash()+G.treasury;
  // Commissioner moves are conserving except administration write-offs.
  const adm=G.news.slice(0,8).some(n=>/administration/.test(n.text));
  if(!adm)assert(Math.abs(cashAfter-cashBefore)<=2,"money not conserved: "+(cashAfter-cashBefore));
  log.push(`  w${S.week} conf ${G.confidence.toFixed(0)} fans ${G.fans.toFixed(0)} infl ${G.influence} treas ${C.money(G.treasury)} moods ${C.BLOCS.map(b=>b[0]+G.blocs[b].mood.toFixed(0)).join(" ")} laws ${Object.keys(G.laws).join(",")||"-"}`);
 }
 while(G.crisis){const v=C.crisisView(E,S,G),o=v.options.find(x=>!x.disabled);log.push(`  crisis ${G.crisis.type} -> ${o.id}`);C.resolveCrisis(E,S,G,o.id);}
 if(G.ended)break;
 const h=G.history[0];log.push(`  ${h.year}: champion ${h.champion}; relegated ${h.relegated.join(", ")}; promo ${JSON.stringify(h.promo)}; moved ${JSON.stringify(Object.fromEntries(Object.entries(h.moved).map(([k,v])=>[k,C.money(v)])))}`);
 E.nextSeason(S);
 const q=E.integrity(S);assert(q.ok,q.issues.join("; "));
 const top=Object.values(S.leagues).find(l=>l.country===country&&l.tier===1);
 assert.equal(top.clubs.length,top.size,"top flight size changed");
}
log.push("ended: "+JSON.stringify(G.ended)+" election: "+JSON.stringify(G.election&&{yes:G.election.yes,total:G.election.total,won:G.election.won}));
log.push("news sample:\n   "+G.news.slice(0,14).map(n=>n.text).join("\n   "));
console.log(log.join("\n"));
