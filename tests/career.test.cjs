"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),E=require("../engine/engine.js");
const source=JSON.parse(fs.readFileSync(require("node:path").join(__dirname,"../play/england.json"),"utf8"));
const full=process.argv.includes("--full"),cases=full?[["ENG-CCL1",17]]:[["ENG-CCL1",17],["ENG-CCL1",111],["ENG-NL",17],["ENG-NL",111]];
const summaries=[];
for(const [league,seed] of cases){
 const leagues=full?source.leagues:source.leagues.filter(l=>l.id===league);
 const ids=new Set(leagues.flatMap(l=>l.clubs)),clubs=source.clubs.filter(c=>ids.has(c.id));
 const data={meta:{...source.meta,clubCount:clubs.length,playerCount:clubs.reduce((n,c)=>n+c.players.length,0)},leagues,clubs};
 const chosen=clubs.filter(c=>c.league===league&&!c.reserve).sort((a,b)=>a.rating-b.rating||a.id.localeCompare(b.id))[Math.floor(leagues.find(l=>l.id===league).size/2)];
 const s=E.create(data,seed);E.takeClub(s,chosen.id);
 for(const role of ["technical","finance","commercial","infrastructure"])E.setDepartmentAuthority(s,role,"delegate");
 for(let season=0;season<3;season++){
  const c=s.clubs[chosen.id],draft=E.boardStatus(s).draft,opening=c.finance.cash;
  // No artificial injections; cap the initial budget to available headroom.
  let decision={...draft,scouts:E.boardStatus(s).paidScouts,academy:E.boardStatus(s).specialist};
  try{E.boardAgreement(s,decision);}catch(err){decision={...decision,fee:E.boardStatus(s).spent,cap:0,wage:0,reserve:0};E.boardAgreement(s,decision);}
  let steps=0,min=c.finance.cash,maxBriefs=0,reportsSeen=0,assignmentsSeen=0,activeBriefs=0;
  while(s.phase!=="complete"&&steps++<E.WEEKS+8){
   E.step(s);min=Math.min(min,c.finance.cash);
   maxBriefs=Math.max(maxBriefs,Object.keys(s.owner.recruitmentDesk?.boardBriefs||{}).length);
   reportsSeen=Math.max(reportsSeen,E.boardStatus(s).reportCount);activeBriefs=Math.max(activeBriefs,Object.values(s.owner.recruitmentDesk?.boardBriefs||{}).filter(b=>!b.monitor).length);assignmentsSeen=Math.max(assignmentsSeen,Object.keys(s.owner.scouting||{}).length);
   const busy=Object.values(s.owner.scouting||{}).filter(q=>q.due!=null);
   assert.equal(new Set(busy.map(q=>q.scoutId)).size,busy.length,"Double-booked scout");
  }
  assert.equal(s.phase,"complete");const integrity=E.integrity(s);assert(integrity.ok,integrity.issues.slice(0,10).join("; "));
  const l=s.leagues[c.league],reports=E.monthlyStatus(s).reports.filter(r=>r.year===s.year);
  assert.equal(s.tables[c.league][c.id].p,2*(l.size-1));assert.equal(c.fans.homeGames,l.size-1);
  assert.equal(reports.length,12);assert.equal(reports[0].finance.closing,c.finance.cash);
  const transfers=s.transferLog.filter(t=>t.year===s.year&&t.to===c.id);
  assert(transfers.reduce((n,t)=>n+t.fee,0)<=decision.fee,"Exceeded season transfer envelope");
  const row={club:c.name,league:c.league,worldClubs:clubs.length,seed,year:s.year,opening:Math.round(opening),closing:Math.round(c.finance.cash),minimum:Math.round(min),rank:E.ownerRank(s),arrivals:transfers.length,free:transfers.filter(t=>t.free).length,fees:transfers.reduce((n,t)=>n+t.fee,0),maxBriefs,activeBriefs,assignmentsSeen,fixtureReports:reportsSeen,feeBudget:decision.fee,wageBudget:decision.wage,monthly:reports.length,tenure:s.owner.ended?.reason||"active"};
  summaries.push(row);console.log(JSON.stringify(row));
  if(s.owner.ended)break; if(season<2)E.nextSeason(s);
 }
}
assert(summaries.length>=cases.length);
assert(summaries.some(r=>r.fixtureReports>=4),"Standing scouting did not produce observations");
assert(summaries.every(r=>r.maxBriefs>=2),"Standing market watch not maintained");
console.log("Career diagnostic: "+summaries.length+" completed seasons; "+summaries.filter(r=>r.minimum<0).length+" with overdrafts; "+summaries.filter(r=>r.tenure!=="active").length+" ended tenures.");
