"use strict";
// Full-world, ownerless longitudinal audit. Usage: node world-audit.cjs world.json 20 2026
const fs=require("node:fs"),assert=require("node:assert/strict"),E=require("./engine.js");
const [path,yearsArg="20",seedArg="2026"]=process.argv.slice(2);
const years=Number(yearsArg),seed=Number(seedArg);
assert(path&&Number.isInteger(years)&&years>=1&&years<=100&&Number.isInteger(seed),"Usage: node world-audit.cjs world.json [1-100 seasons] [seed]");
const data=JSON.parse(fs.readFileSync(path,"utf8")),s=E.create(data,seed);
const median=a=>{const x=a.slice().sort((a,b)=>a-b);return x.length?(x[Math.floor((x.length-1)/2)]+x[Math.ceil((x.length-1)/2)])/2:null;};
const round=x=>x===null?null:Math.round(x*100)/100;
const champions=new Map(),initialClubs=Object.keys(s.clubs).length,initialLeagues=Object.keys(s.leagues).length;
function check(){
 const q=E.integrity(s);assert(q.ok,q.issues.join("; "));
 assert.equal(q.clubs,initialClubs);assert.equal(Object.keys(s.leagues).length,initialLeagues);
 assert(!s.owner,"Audit must remain ownerless");
}
for(let i=0;i<years;i++){
 check();E.simulateSeason(s);check();
 const comps=Object.values(s.europe?.competitions||{}),participants=comps.flatMap(e=>e.ids);
 assert.equal(new Set(participants).size,participants.length,"Duplicate European qualification");
 for(const e of comps){assert.equal(e.played,e.rounds.length);assert(e.champion,"Missing European champion "+e.id);assert(E.sortedTable(s,e.id).every(r=>r.p===e.rounds.length));if(initialLeagues>=68){assert.equal(e.ids.length,36);assert.equal(e.rounds.length,e.id==="UECL"?6:8);for(const id of e.ids){const games=e.results.filter(r=>r.h===id||r.a===id);assert.equal(games.filter(r=>r.h===id).length,e.rounds.length/2);assert.equal(games.filter(r=>r.a===id).length,e.rounds.length/2);assert.equal(new Set(games.map(r=>r.h===id?r.a:r.h)).size,e.rounds.length);}}}
 if(s.international?.groups.length){assert(s.international.champion,"Missing international champion");assert(Object.values(s.international.table).every(r=>r.p===3),"Incomplete international groups");}
 if(s.qualifiers?.groups.length)assert(Object.values(s.qualifiers.table).every(r=>r.p===3),"Incomplete national qualifiers");
 for(const cup of Object.values(s.cups||{})){assert(cup.champion,"Incomplete national cup "+cup.country);assert.equal(cup.remaining.length,1);const losers=new Set();for(const m of cup.results){assert(!losers.has(m.h)&&!losers.has(m.a),"Eliminated team reappeared");assert(m.winner===m.h||m.winner===m.a);losers.add(m.winner===m.h?m.a:m.h);}assert(!losers.has(cup.champion));}
 const clubs=Object.values(s.clubs),players=E.allPlayers(s).map(x=>x.p),free=s.freeAgents||[];
 for(const l of Object.values(s.leagues)){
  const rows=E.sortedTable(s,l.id);
  assert.equal(rows.length,l.size);
  assert(rows.every(r=>r.p===2*(l.size-1)), "Incomplete schedule "+l.id);
  const winner=rows[0].id;if(!champions.has(l.id))champions.set(l.id,new Set());champions.get(l.id).add(winner);
 }
 for(const p of [...players,...free]){
  assert(Number.isFinite(p.rating)&&p.rating>=1&&p.rating<=99,"Invalid rating "+p.id);
  assert(Number.isFinite(p.potential)&&p.potential>=p.rating&&p.potential<=99,"Invalid potential "+p.id);
  assert(Number.isFinite(p.value)&&p.value>=0&&p.wage>=0,"Invalid valuation "+p.id);
 }
 const tiers={};
 for(const c of clubs){const key=c.country+":"+c.tier;(tiers[key]??=[]).push(c);}
 const byTier=Object.fromEntries(Object.entries(tiers).map(([key,cs])=>[key,{clubs:cs.length,medianStrength:round(median(cs.map(E.strength))),medianCash:round(median(cs.map(c=>c.finance.cash))),negativeCash:cs.filter(c=>c.finance.cash<0).length,medianMargin:round(median(cs.filter(c=>c.finance.revenue>0).map(c=>(c.finance.income-c.finance.expenses)/c.finance.revenue)))}]));
 const report={cups:Object.fromEntries(Object.values(s.cups||{}).map(c=>[c.country,{champion:c.champion,matches:c.results.length}])),economy:{totalCash:clubs.reduce((n,c)=>n+c.finance.cash,0),projects:clubs.reduce((n,c)=>n+(c.projects||[]).length+(c.completedProjects||[]).length,0)},development:{under21:players.filter(p=>p.age<21).length,over32:players.filter(p=>p.age>=32).length,under21Minutes:players.filter(p=>p.age<21).reduce((n,p)=>n+Object.values(p.season||{}).reduce((a,x)=>a+(x.minutes||0),0),0),profiles:Object.fromEntries(['early','standard','late'].map(k=>[k,players.filter(p=>p.development?.profile===k).length]))},europe:Object.fromEntries(comps.map(e=>[e.id,{clubs:e.ids.length,champion:e.champion}])),international:s.international?{type:s.international.type,teams:s.international.groups.flat().length,champion:s.international.champion}:null,year:s.year,seed,clubs:clubs.length,leagues:initialLeagues,players:players.length,freeAgents:free.length,transfers:s.seasonTransfers,generatedPlayers:players.filter(p=>p.id.startsWith("generated:")).length,eliteRating:players.filter(p=>p.rating>=90).length,elitePotential:players.filter(p=>p.potential>=95).length,medianAge:median(players.map(p=>p.age).filter(Number.isFinite)),medianSquad:median(clubs.map(c=>c.players.length)),negativeCash:clubs.filter(c=>c.finance.cash<0).length,distinctChampions:Object.fromEntries([...champions].map(([id,set])=>[id,set.size])),byTier};
 console.log(JSON.stringify(report));
 if(i<years-1)E.nextSeason(s);
}
console.error("PASS: "+years+" full-world seasons; structural checks only, realism requires review of JSONL metrics.");
