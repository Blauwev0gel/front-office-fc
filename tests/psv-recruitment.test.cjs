"use strict";
const assert=require("node:assert/strict"), E=require("../engine/engine.js"), fixture=require("./fixture.cjs");
function setup(){
 const data=fixture();const s=E.create(data,17);E.takeClub(s,"a");const c=s.clubs.a;
 // Controlled finances, not a balance change: guarantee funds and force a GK vacancy.
 c.finance.cash=1000000; c.players=c.players.filter(p=>p.pos!=="GK"||p.id==="a0");
 const p=s.clubs.b.players[0];s.clubs.b.players=s.clubs.b.players.filter(x=>x.id!==p.id);
 p.previousClub="b";p.freeSince=s.year;p.stint="free_agent";p.unattachedYears=0;
 s.freeAgents=[p];
 const draft=E.boardStatus(s).draft;
 E.boardAgreement(s,{...draft,fee:0,cap:0,wage:Math.max(draft.wage,100),scouts:0,academy:false,protect:true});
 return {s,c,p};
}
{
 const {s,c,p}=setup();
 assert.throws(()=>E.signFreeAgent(s,p.id),/delegated/);
 assert.throws(()=>E.buyPlayer(s,s.clubs.c.players[0].id,1000),/delegated/);
 E.updateRecruitment(s);
 let desk=s.owner.recruitmentDesk;
 assert(desk.brief.targets.some(t=>t.free&&t.id===p.id),"Free agent missing from PSV shortlist");
 assert.equal(desk.brief.status,"scouting","Unassessed free agent auto-approved");
 E.step(s);
 assert(!s.transferLog.some(t=>t.to===c.id&&t.id===p.id),"Signed before evidence");
 // Retain a free agent for the controlled winter assessment, regardless of
 // AI market activity in the opening window.
 if(!s.freeAgents.some(x=>x.id===p.id)){
  const host=Object.values(s.clubs).find(x=>x.players.some(y=>y.id===p.id));
  assert(host);host.players=host.players.filter(x=>x.id!==p.id);p.stint="free_agent";s.freeAgents.push(p);
 }
 for(let i=0;i<30&&s.phase!=="winter";i++)E.step(s);
 assert.equal(s.phase,"winter");
 const q=s.owner.scouting[p.id],reports=(q?.reports||[]).filter(r=>r.kind==="free-review");
 assert(reports.length>=2,"Free agent never received two completed desk assessments");
 assert(reports.every(r=>!r.fixture&&r.minutes===0),"Invented free-agent match data");
 E.updateRecruitment(s);
 assert(s.owner.recruitmentDesk.brief.targets.some(t=>t.id===p.id&&t.free),"Lost free-agent target before registration");
 E.step(s);
 const signed=s.transferLog.find(t=>t.id===p.id&&t.to===c.id);
 assert(signed&&signed.free&&signed.fee===0,"TD did not register the assessed free agent");
 assert(c.players.some(x=>x.id===p.id)&&!s.freeAgents.some(x=>x.id===p.id));
 assert(E.integrity(s).ok);
}
console.log("PSV recruitment: free-agent discovery, real scout capacity, no invented fixtures, delegated registration");
