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
 assert(desk.boardBriefs.GK.targets.some(t=>t.free&&t.id===p.id),"Free agent missing from PSV shortlist");
 assert.equal(desk.boardBriefs.GK.status,"scouting","Unassessed free agent auto-approved");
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
 assert(s.owner.recruitmentDesk.boardBriefs.GK.targets.some(t=>t.id===p.id&&t.free),"Lost free-agent target before registration");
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

{
 const d=fixture(),template=d.clubs[0];
 d.clubs=Array.from({length:18},(_,i)=>({...template,id:"paid"+i,name:"Paid test "+i,players:template.players.map((p,j)=>({...p,id:"paid"+i+"p"+j,rating:j===0?39:35+j%3,value:500,wage:10}))}));
 d.leagues[0].size=18;d.leagues[0].clubs=d.clubs.map(c=>c.id);d.meta.clubCount=18;
 const s=E.create(d,17),id="paid0";E.takeClub(s,id);const c=s.clubs[id];c.finance.cash=1000000;
 c.players=c.players.filter(p=>p.pos!=="GK"||p.id==="paid0p0");
 const draft=E.boardStatus(s).draft;E.boardAgreement(s,{...draft,fee:10000,cap:10000,wage:100,scouts:0,academy:false,protect:true});
 let steps=0;while(s.phase!=="winter"&&steps++<30)E.step(s);
 assert.equal(s.phase,"winter");
 const b=s.owner.recruitmentDesk.boardBriefs.GK;
 assert(b&&!b.monitor&&b.status==="approved","Funded GK shortage was not approved: "+JSON.stringify(b));
 const candidate=b.targets.find(t=>t.id===b.approved);assert(candidate&&!candidate.free&&candidate.fee>0);
 const proof=(s.owner.scouting[candidate.id].reports||[]).filter(r=>r.fixture&&r.club===candidate.clubId);
 assert(proof.length>=2&&proof.reduce((n,r)=>n+r.minutes,0)>=90,"Paid target lacks observed match evidence");
 const blocked=JSON.parse(JSON.stringify(s)),perimeter=E.boardStatus(blocked).draft;
 E.boardAgreement(blocked,{...perimeter,fee:0,cap:0});
 E.step(blocked);assert(!blocked.transferLog.some(t=>t.to===id&&t.fee>0),"TD bypassed withdrawn fee mandate");
 E.step(s);
 const signed=s.transferLog.find(t=>t.to===id&&t.id===candidate.id&&t.fee>0);
 assert(signed,"Funded and observed target was not registered");
 assert(signed.fee<=10000&&c.players.some(p=>p.id===signed.id));
 assert(E.integrity(s).ok);
 console.log("Paid transfer passed: "+signed.player+" · fee "+signed.fee+" · actual match reports "+proof.length+" · identical restricted save refused");
}

{
 const d=fixture();for(const x of d.clubs)for(const p of x.players){p.rating=50;p.skills={goalkeeping:50,defending:50,physical:50,passing:50,dribbling:50,finishing:50,pace:50,stamina:50};if(x.id==="a"&&p.pos==="FW"){p.skills.finishing=15;p.skills.pace=15;}}
 const s=E.create(d,17);E.takeClub(s,"a");const c=s.clubs.a;c.finance.cash=1000000;
 const row=E.footballConference(s).rows.find(r=>r.pos==="FW");
 assert.equal(row.depth,5);assert(row.quality.concern,"Full but weak attack must be flagged");assert.equal(row.recommended,"external");assert(row.options.some(o=>o.key==="monitor"),"Chairman needs a wait option");assert(row.quality.roles.some(x=>x.role==="Goal threat"&&x.concern));assert(row.quality.roles.every(x=>!("ownScore" in x)&&!("reference" in x)),"Leaked hidden ratings");
 const draft=E.boardStatus(s).draft;E.boardAgreement(s,{...draft,fee:10000,cap:10000,wage:100,scouts:0,academy:false});
 const b=s.owner.recruitmentDesk.boardBriefs.FW;assert(b&&!b.monitor&&b.qualityOnly,"Quality diagnosis did not activate recruitment");assert(/quality improvement/i.test(b.reason));
 console.log("Full squad quality diagnosis: weak attack activated recruitment without a numerical shortage.");
}

{
 const d=fixture(),s=E.create(d,17);E.takeClub(s,"a");
 const r=E.footballConference(s).rows.find(x=>x.pos==="FW");
 assert(r.quality.observed.metrics.every(x=>x.own===null),"Preseason invented observed statistics");
 const league=s.clubs.a.league;
 for(const c of Object.values(s.clubs))for(const p of c.players.filter(p=>p.pos==="FW")){
  p.season[league]={observedMinutes:900,observed_goals:c.id==="a"?1:6,observed_xg:c.id==="a"?2:5,observed_assists:2};
 }
 const m=E.footballConference(s).rows.find(x=>x.pos==="FW").quality.observed.metrics.find(x=>x.label==="Goals");
 assert.equal(m.own,0.1);assert.equal(m.median,0.6);assert.equal(m.percentile,0);
 assert(E.footballConference(s).rows.find(x=>x.pos==="FW").quality.dataReview,"Poor measured output did not reach TD diagnosis");
 console.log("Observed league data: no fabricated preseason comparison; actual per-90 benchmark verified.");
}

{
 // A strong, numerically complete unit. The market contains one clearly
 // better player; he must be observed and registered before any linked exit.
 const d=fixture(),template=d.clubs[0],skills=n=>({goalkeeping:n,defending:n,physical:n,passing:n,dribbling:n,finishing:n,pace:n,stamina:n});
 d.clubs=Array.from({length:18},(_,i)=>({...template,id:"renew"+i,name:"Renewal test "+i,players:template.players.map((p,j)=>({...p,id:"renew"+i+"p"+j,age:27,rating:40,value:500,wage:10,skills:skills(i===0?58:45)}))}));
 d.leagues[0].size=18;d.leagues[0].clubs=d.clubs.map(c=>c.id);d.meta.clubCount=18;
 const s=E.create(d,17),id="renew0";E.takeClub(s,id);const c=s.clubs[id];c.finance.cash=1000000;
 const draft=E.boardStatus(s).draft;E.boardAgreement(s,{...draft,fee:10000,cap:10000,wage:100,scouts:0,academy:false,protect:true});
 E.step(s);
 // Control the market after the opening AI window so the opportunity
 // remains at a known seller; observation and transfer still use real engine steps.
 for(const x of Object.values(s.clubs))for(const p of x.players.filter(y=>y.pos==="FW")){
  p.skills=skills(x.id===id?58:45);p.age=27;p.rating=40;
 }
 const source=Object.values(s.clubs).find(x=>x.id!==id&&x.players.filter(p=>p.pos==="FW").length>=5);
 const candidate=source.players.filter(p=>p.pos==="FW")[0];candidate.skills=skills(76);candidate.rating=43;candidate.age=31;candidate.peakReputation=40;candidate.potential=43;candidate.value=500;candidate.wage=10;
 const plan=E.footballConference(s).rows.find(r=>r.pos==="FW");
 assert(plan.depth>=plan.target,"Controlled test must have full depth");
 assert(!plan.quality.concern,"Controlled test must begin above league quality benchmark");
 assert(plan.renewal.profiles.length===plan.depth&&plan.renewal.starter,"Missing individual squad hierarchy");
 assert(plan.renewal.profiles.every(p=>p.skills.length>0&&p.skills.every(x=>typeof x.assessment==="string"&&!("rating" in x))),"Missing qualitative skill profile");
 const brief=s.owner.recruitmentDesk.boardBriefs.FW;
 brief.targets=[{id:candidate.id,name:candidate.name,club:source.name,clubId:source.id,pos:"FW",age:31,fee:1000,wage:10,publicMinutes:0,affordable:true}];
 for(const q of Object.values(s.owner.scouting||{}))delete q.due;
 assert(E.quote(s,candidate.id).available,"Controlled target must be willing to join");
 E.updateRecruitment(s);
 assert(!s.transferLog.some(t=>t.to===id&&t.id===candidate.id),"Signed before observations");
 let steps=0;while(s.phase!=="winter"&&steps++<30)E.step(s);
 assert.equal(s.phase,"winter");
 const b=s.owner.recruitmentDesk.boardBriefs.FW;
 const proof=(s.owner.scouting[candidate.id]?.reports||[]).filter(r=>r.fixture&&r.club===source.id);
 assert(proof.length>=2&&proof.reduce((n,r)=>n+r.minutes,0)>=90,"Upgrade not observed in real matches: "+JSON.stringify({candidate:candidate.id,brief:b,scout:s.owner.scouting[candidate.id],source:source.id}));
 assert.equal(b.approved,candidate.id,"No approved clear upgrade: "+JSON.stringify(b));
 assert(b.opportunity||b.qualityOnly,"Upgrade lost its quality mandate");
 // Controlled buyer with a genuine need, cash and wage capacity.
 const buyer=Object.values(s.clubs).find(x=>x.id!==id&&x.id!==source.id&&x.players.filter(p=>p.pos==="FW").length>=5);
 const kept=buyer.players.filter(p=>p.pos==="FW").slice(0,2);buyer.players=buyer.players.filter(p=>p.pos!=="FW"||kept.includes(p));buyer.finance.cash=1000000;buyer.finance.revenue=1000000;
 const restricted=JSON.parse(JSON.stringify(s)),limited=E.boardStatus(restricted).draft;E.boardAgreement(restricted,{...limited,fee:0,cap:0});
 E.step(restricted);assert(!restricted.transferLog.some(t=>t.to===id&&t.id===candidate.id),"Renewal ignored funding");assert(!E.boardStatus(restricted).renewals.some(x=>x.incoming===candidate.id),"Recorded a replacement that did not sign");
 E.step(s);
 const record=E.boardStatus(s).renewals.find(x=>x.incoming===candidate.id);
 assert(record&&s.transferLog.some(t=>t.to===id&&t.id===candidate.id),"Observed renewal not registered");
 assert.equal(record.status,"exit completed","Replacement was registered but genuine exit was not completed");if(record.status==="exit completed")assert(s.transferLog.some(t=>t.from===id&&t.player===record.outgoing&&t.fee===record.received),"Phantom exit");
 assert(E.integrity(s).ok);
 console.log("Continuous squad renewal: full unit, observed upgrade, budget guard, "+record.status);
}

{
 const s=E.create(fixture(),17);E.takeClub(s,"a");const c=s.clubs.a,forwards=c.players.filter(p=>p.pos==="FW");
 const skills=n=>({goalkeeping:n,defending:n,physical:n,passing:n,dribbling:n,finishing:n,pace:n,stamina:n});
 for(const p of forwards){p.rating=40;p.age=27;p.fitness=100;p.skills=skills(35);}
 const chosen=forwards.at(-1);chosen.skills=skills(70);
 const row=E.footballConference(s).rows.find(r=>r.pos==="FW");
 assert(row.players.find(p=>p.id===chosen.id).starter,"Coach ignored stronger position skills at identical general rating");
 assert.equal(row.renewal.profiles[0].id,chosen.id);
 console.log("Coach selection: stronger positional skills enter the XI at equal general ability.");
}
