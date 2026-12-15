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

{
 const {s,c,p}=setup();
 // Create a second, independent shortage. The TD must keep both open.
 c.players=c.players.filter(p=>p.pos!=="FW"||p.id==="a17");
 const f=s.clubs.c.players.find(p=>p.pos==="FW");s.clubs.c.players=s.clubs.c.players.filter(x=>x.id!==f.id);
 f.previousClub="c";f.stint="free_agent";f.freeSince=s.year;f.unattachedYears=0;s.freeAgents.push(f);
 E.updateRecruitment(s);
 const map=s.owner.recruitmentDesk.boardBriefs;
 assert(map.GK&&map.FW,"Missing concurrent goalkeeper and forward dossiers");
 assert(map.GK.targets.some(t=>t.id===p.id));assert(map.FW.targets.some(t=>t.id===f.id));
 const pending=Object.values(s.owner.scouting).filter(q=>q.due!=null);
 assert.equal(new Set(pending.map(q=>q.scoutId)).size,pending.length,"Scout double-booked");
 assert(pending.some(q=>q.name===p.name)&&pending.some(q=>q.name===f.name),"Parallel assignments not allocated");
 const restored=JSON.parse(JSON.stringify(s)),created=map.GK.created;
 E.updateRecruitment(restored);
 assert.equal(restored.owner.recruitmentDesk.boardBriefs.GK.created,created,"Save/load restarted an active dossier");
 assert(restored.owner.recruitmentDesk.boardBriefs.FW,"Save/load lost second dossier");
 assert.equal(E.boardStatus(restored).briefs.length,Object.keys(restored.owner.recruitmentDesk.boardBriefs).length);
}
console.log("PSV recruitment: concurrent position dossiers and assignment capacity passed");

{
 const s=E.create(fixture(),17);E.takeClub(s,"a");s.clubs.a.finance.cash=1000000;
 const d=E.boardStatus(s).draft;E.boardAgreement(s,{...d,fee:0,cap:0,wage:0,scouts:0,academy:false});
 const briefs=Object.values(s.owner.recruitmentDesk.boardBriefs);
 assert(briefs.length>=2&&briefs.some(b=>b.monitor),"No standing market watch");
 for(let i=0;i<8;i++)E.step(s);
 for(const b of Object.values(s.owner.recruitmentDesk.boardBriefs).filter(b=>b.monitor))assert.notEqual(b.status,"approved","Market watch authorised an unneeded signing");
}
console.log("Standing market watch: no unauthorised purchases");
