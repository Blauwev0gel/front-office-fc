"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),E=require("./engine.js");
const data=JSON.parse(fs.readFileSync(process.argv[2],"utf8"));
assert.equal(data.clubs.length,1280);
assert.equal(data.leagues.length,62);
assert.equal(data.clubs.filter(c=>c.tier===1).length,114);
assert.equal(data.clubs.filter(c=>c.tier===2).length,122);
assert.equal(data.clubs.reduce((n,c)=>n+c.players.length,0),data.meta.playerCount);
const ids=data.clubs.flatMap(c=>c.players.map(p=>p.id));assert.equal(new Set(ids).size,ids.length);
assert(data.clubs.every(c=>c.players.length>=11));
function validate(s){
 const q=E.integrity(s);assert(q.ok,q.issues.join("; "));
 for(const l of Object.values(s.leagues)){
  const rows=E.sortedTable(s,l.id);
  assert.equal(rows.length,l.size);
  assert.equal(s.schedules[l.id].length,(l.size-1+l.size%2)*2);
  const pairs=s.schedules[l.id].flat().map(x=>x.join("|"));
  assert.equal(pairs.length,l.size*(l.size-1));assert.equal(new Set(pairs).size,pairs.length);
  assert(rows.every(x=>x.p<=(l.size-1)*2));
 }
}
const amateur=E.create(data,23),smallClub=data.clubs.find(c=>c.tier===10&&!c.reserve);
assert(smallClub);E.takeClub(amateur,smallClub.id);
const small=amateur.clubs[smallClub.id];assert(small.finance.cash<100000);assert(amateur.owner.personal<100000);
const initial=E.growth(amateur);assert(initial.capacity<2000);assert(E.investmentCost(small,"training",0)<25000);
E.inject(amateur,Math.min(5000,amateur.owner.personal));E.invest(amateur,"training");assert.equal(small.facilities.training||0,0);assert.equal(small.projects[0].remaining,8);
assert.throws(()=>E.takeClub(amateur,smallClub.id));
const reserve=data.clubs.find(c=>c.reserve);assert(reserve);assert.throws(()=>E.takeClub(E.create(data,23),reserve.id));
// Controlled delegation regression: the same world must respect manual control,
 // recruit in summer and winter when delegated, and explain financial blockers.
function delegationFixture(){
 const l={id:"ENG-X",name:"Test regional division",country:"ENG",tier:10,size:4,clubs:["a","b","c","d"]};
 const clubs=l.clubs.map((id,i)=>({id,name:id,league:l.id,country:"ENG",tier:10,rating:i===0?30:37,capacity:800,players:Array.from({length:22},(_,j)=>({id:id+j,name:id+j,age:22,pos:j<3?"GK":j<10?"DF":j<17?"MF":"FW",rating:i===0?30:37+j%3,value:500,wage:10,contractEnd:2029,real:false}))}));
 return E.create({meta:{clubCount:4},clubs,leagues:[l]},17);
}
// Generated identities and attributes are deterministic, including migration of old saves.
const profiles=delegationFixture(),sameProfiles=delegationFixture();
assert.deepEqual(E.allPlayers(profiles).map(({p})=>[p.id,p.name,p.skills]),E.allPlayers(sameProfiles).map(({p})=>[p.id,p.name,p.skills]));
for(const {p} of E.allPlayers(profiles)){assert(!/^Generated |^Academy prospect /.test(p.name));assert(p.name.includes(" "));assert(p.nation);assert(p.potential>=p.rating);assert(E.skillNames.every(k=>p.skills[k]>=1&&p.skills[k]<=99));}
E.takeClub(profiles,"a");const legacy=profiles.clubs.a.players[0],savedId=legacy.id,savedRating=legacy.rating,savedRng=profiles.rng,savedCash=profiles.clubs.a.finance.cash;legacy.careerSim.apps=12;legacy.name="Academy prospect 2029-1943";delete legacy.identityVersion;delete legacy.skills;delete profiles.playerProfileVersion;
profiles.owner.log.unshift({text:"Signed Academy prospect 2029-1943",year:2026,week:0});E.migratePlayers(profiles);
assert.equal(legacy.id,savedId);assert.equal(legacy.rating,savedRating);assert.equal(legacy.careerSim.apps,12);assert.equal(profiles.rng,savedRng);assert.equal(profiles.clubs.a.finance.cash,savedCash);assert(!profiles.owner.log[0].text.includes("Academy prospect"));assert(legacy.skills);
const unchanged=JSON.stringify(legacy);E.migratePlayers(profiles);assert.equal(JSON.stringify(legacy),unchanged);
E.simulateSeason(profiles);E.nextSeason(profiles);assert(E.allPlayers(profiles).filter(({p})=>p.id.startsWith("generated:2027:")).every(({p})=>p.identityVersion===1&&p.skills&&p.nation));assert(E.integrity(profiles).ok);
console.log("PASS: named fictional players, skills, potential, save migration and future academy intake");
// Reputation is independent from money and stops established stars dropping to low-status clubs.
const elite={id:"elite",country:"FRA",tier:1,rating:90,capacity:50000,reputation:94};
const ado={id:"ado",country:"NLD",tier:1,rating:79,capacity:16500,reputation:57,finance:{cash:1e9}};
assert(!E.playerInterest({rating:88,peakReputation:93,potential:93,age:34,season:{},pos:"FW"},elite,ado).ok);
assert(!E.playerInterest({rating:88,potential:99,age:23,season:{},pos:"GK"},elite,ado).ok);
assert(E.playerInterest({rating:61,age:20,potential:78,season:{}},elite,{...ado,reputation:67}).ok);
const identity=delegationFixture(),clubBefore=identity.clubs.a,repBefore=E.reputation(clubBefore);
const identitiesBefore=E.staff(clubBefore).map(p=>[p.id,p.name,p.quality]);
assert(identitiesBefore.every(p=>p[1]&&!/simulated|generated|unverified/i.test(p[1])));
assert.equal(new Set(identitiesBefore.map(p=>p[0])).size,8);
clubBefore.finance.cash=1e9;clubBefore.rating=90;assert.equal(E.reputation(clubBefore),repBefore);
E.migratePlayers(identity);assert.deepEqual(E.staff(clubBefore).map(p=>[p.id,p.name,p.quality]),identitiesBefore);
E.takeClub(identity,"a");const blockedTarget=identity.clubs.b.players[15];blockedTarget.rating=88;blockedTarget.peakReputation=93;blockedTarget.age=34;
assert.equal(E.quote(identity,blockedTarget.id).interest,false);
assert.throws(()=>E.buyPlayer(identity,blockedTarget.id,1e8),/career level|reputation/);
const oldStaffSave=delegationFixture();delete oldStaffSave.clubIdentityVersion;const cOld=oldStaffSave.clubs.a;delete cOld.staffPeople;delete cOld.reputation;cOld.coach={id:"candidate:youth",name:"Academy specialist (generated)",quality:72,style:"youth",real:false};
E.migratePlayers(oldStaffSave);assert.equal(cOld.coach.quality,72);assert.equal(cOld.coach.style,"youth");assert(!/generated|specialist/i.test(cOld.coach.name));assert(Number.isFinite(cOld.reputation));
console.log("PASS: named staff migration, stable reputation and player consent in manual market");
// Club development: no early bonuses, exact duration, cash paid once, and actual home gates.
const development=delegationFixture();E.takeClub(development,"a");
const dc=development.clubs.a;dc.finance.cash=100000;const initialCash=dc.finance.cash,initialCapacity=dc.capacity;
const stadium=E.projectQuote(dc,"stadium"),training=E.projectQuote(dc,"training");
E.invest(development,"stadium");E.invest(development,"training");
assert.equal(dc.finance.cash,initialCash-stadium.cost-training.cost);
assert.equal(dc.capacity,initialCapacity);assert.equal(dc.facilities.training||0,0);
assert.throws(()=>E.invest(development,"stadium"),/already/);assert.throws(()=>E.invest(development,"medical"),/Two projects/);
E.step(development);assert.equal(dc.projects[0].remaining,stadium.weeks,"Window does not consume construction time");
for(let k=1;k<=stadium.weeks;k++){E.step(development);if(k<training.weeks)assert.equal(dc.facilities.training||0,0);if(k<stadium.weeks)assert.equal(dc.capacity,initialCapacity);}
assert.equal(dc.facilities.training,1);assert.equal(dc.capacity,initialCapacity+stadium.seats);assert.equal(dc.projects.length,0);assert.equal(dc.completedProjects.length,2);
assert.equal(dc.fans.gate,development.results.filter(m=>m.h==="a").reduce((n,m)=>n+m.gate,0));
assert(development.results.every(m=>m.attendance<=m.capacity&&m.gate>=0));assert(dc.fans.attendance<=dc.fans.seatsOffered);assert(dc.fans.homeGames>0);
assert(Math.abs(dc.finance.cash-(initialCash+dc.finance.income-dc.finance.expenses+dc.finance.feesIn-dc.finance.feesOut))<1e-6);
const old=JSON.parse(JSON.stringify(development));delete old.developmentVersion;for(const c of Object.values(old.clubs)){delete c.fans;delete c.projects;delete c.completedProjects;}const oldCash=old.clubs.a.finance.cash;E.migratePlayers(old);assert.equal(old.clubs.a.finance.cash,oldCash);assert.equal(old.clubs.a.fans.homeGames,0);assert.equal(old.clubs.a.facilities.training,1);
E.simulateSeason(development);const endFans=E.growth(development);assert.equal(endFans.homeGames,3);assert.equal(development.owner.seasons[0].gateIncome,endFans.gateIncome);
E.nextSeason(development);assert.equal(dc.fans.homeGames,0);assert.equal(dc.fans.gate,0);assert.equal(dc.facilities.training,1);
console.log("PASS: delayed construction, project limits, attendance cash ledger and save migration");
const manual=delegationFixture();E.takeClub(manual,"a");const initialIds=manual.clubs.a.players.map(p=>p.id).sort();E.step(manual);assert.deepEqual(manual.clubs.a.players.map(p=>p.id).sort(),initialIds);
const delegated=delegationFixture();E.takeClub(delegated,"a");delegated.owner.delegate=true;
const sumCash=x=>Object.values(x.clubs).reduce((n,c)=>n+c.finance.cash,0);
const beforeDelegate=sumCash(delegated);E.step(delegated);assert.equal(sumCash(delegated),beforeDelegate);assert(delegated.owner.recruitment.buys>0,"AI failed to recruit despite affordable upgrades");assert(delegated.owner.recruitment.transfers.some(t=>t.to==="a"));assert(delegated.clubs.a.finance.cash>=delegated.owner.reserve);
while(delegated.phase!=="winter")E.step(delegated);
// Controlled winter case: fund a winter mandate with room for salaries and an available upgrade.
delegated.clubs.a.finance.cash=30000;delegated.clubs.a.finance.revenue=60000;
for(const p of delegated.clubs.a.players.filter(p=>p.pos==="DF"))p.rating=28;
const beforeWinter=sumCash(delegated);E.step(delegated);assert(delegated.owner.recruitment.buys>0,"AI failed to recruit in funded January window");assert.equal(sumCash(delegated),beforeWinter);assert.equal(delegated.owner.recruitment.window,"winter");assert(delegated.owner.recruitment.reason);
assert(E.integrity(delegated).ok);
const blocked=delegationFixture();E.takeClub(blocked,"a");blocked.owner.delegate=true;blocked.clubs.a.finance.cash=blocked.owner.reserve;E.step(blocked);assert.equal(blocked.owner.recruitment.buys,0);assert(/cash|budget/i.test(blocked.owner.recruitment.reason));
const sale=delegationFixture();E.takeClub(sale,"a");sale.owner.delegate=true;
for(const p of sale.clubs.a.players.filter(p=>p.pos==="GK"))p.rating=40;
sale.clubs.a.players.push({...sale.clubs.a.players[0],id:"spareGK",name:"Spare GK",rating:37,value:1500,wage:10});
sale.clubs.b.players=sale.clubs.b.players.filter(p=>p.pos!=="GK"||p.id==="b0");sale.clubs.b.players.find(p=>p.id==="b0").rating=25;
sale.clubs.a.finance.cash=sale.owner.reserve;sale.clubs.b.finance.cash=30000;sale.clubs.b.finance.revenue=60000;
const saleCash=sumCash(sale);E.step(sale);assert.equal(sumCash(sale),saleCash);assert(sale.owner.recruitment.sales>0);assert(sale.owner.recruitment.transfers.some(t=>t.id==="spareGK"&&t.from==="a"));assert(sale.owner.recruitment.buys>0);assert(E.integrity(sale).ok);
console.log("PASS: delegated recruitment signs affordable players, respects manual mode and explains blocked windows");
amateur.owner.delegate=true;E.step(amateur);assert(amateur.owner.recruitment);assert.equal(amateur.owner.recruitment.window,"summer");assert(amateur.owner.recruitment.reason);assert(E.integrity(amateur).ok);console.log("Real database amateur recruitment: "+JSON.stringify({club:small.name,buys:amateur.owner.recruitment.buys,sales:amateur.owner.recruitment.sales,reason:amateur.owner.recruitment.reason}));
const s=E.create(data,17);validate(s);
const cashSum=w=>Object.values(w.clubs).reduce((a,c)=>a+c.finance.cash,0);
const before=cashSum(s),first=E.step(s);assert.equal(first.type,"window");assert.equal(cashSum(s),before,"Summer transfer fees must balance");
assert(first.count>0,"Summer transfer market should be active");
let guard=0,winter=0;
while(s.phase!=="complete"&&guard++<60){
 const cashBefore=cashSum(s),oldPhase=s.phase,oldTransfers=s.seasonTransfers,r=E.step(s);
 if(oldPhase==="winter"){winter=r.count;assert.equal(cashSum(s),cashBefore,"January transfer fees must balance");}
 else assert.equal(s.seasonTransfers,oldTransfers,"Transfers happened outside the window");
}
assert.equal(s.phase,"complete");assert(winter>0);
validate(s);
const totalMatches=data.leagues.reduce((a,l)=>a+l.size*(l.size-1),0);
assert.equal(s.results.length,totalMatches);
for(const l of Object.values(s.leagues))assert(E.sortedTable(s,l.id).every(r=>r.p===2*(l.size-1)));
for(const m of s.history[0].movements){assert.equal(m.promoted.length,m.relegated.length);assert(m.promoted.length>=2);if(m.moves){assert.equal(m.moves.length,m.promoted.length*2);assert(m.moves.every(x=>Math.abs(s.leagues[x.from].tier-s.leagues[x.to].tier)===1));assert(m.promoted.every(id=>!s.clubs[id].reserve));}}
const report={clubs:data.meta.clubCount,sourcePlayers:data.meta.realPlayerCount,generatedStartingPlayers:data.meta.generatedPlayerCount,coachRecords:data.meta.verifiedCoachRows,leagueMatches:s.results.length,summerTransfers:first.count,winterTransfers:winter,goalsPerMatch:s.results.reduce((n,r)=>n+r.hg+r.ag,0)/s.results.length,champions:s.history[0].leagues.map(l=>[l.name,l.table[0].id]),movement:s.history[0].movements};
const other=E.create(data,17);E.simulateSeason(other);assert.deepEqual(other.history[0],s.history[0],"Seed replay must be deterministic");
E.nextSeason(s);validate(s);assert.equal(s.year,2027);
for(const m of report.movement){for(const id of m.promoted)assert.equal(s.clubs[id].tier,m.tier||1);for(const id of m.relegated)assert.equal(s.clubs[id].tier,(m.tier||1)+1);}
assert.equal(report.movement.filter(m=>m.country==="ENG").length,9);assert.equal(report.movement.filter(m=>m.country==="NLD").length,1);
E.simulateSeason(s);validate(s);assert.equal(s.history.length,2);assert.equal(s.results.length,totalMatches);
report.secondSeason={matches:s.results.length,transfers:s.seasonTransfers,activePlayers:E.integrity(s).players,generated:E.allPlayers(s).filter(x=>!x.p.real).length};
console.log(JSON.stringify({...report,movement:report.movement.map(m=>({country:m.country,tier:m.tier||1,up:m.promoted.length,down:m.relegated.length}))},null,2));console.log("PASS: real data, schedules, transfers, accounting, deterministic replay, promotion and two seasons");
// Tenure: objective, confidence, real failure and a fresh start.
{
 const t=E.create(data,23),lg=Object.values(t.leagues).find(l=>l.country==="ENG"&&l.tier===2),id=lg.clubs[5];
 E.takeClub(t,id);const o=t.owner;
 assert.equal(o.confidence,60);assert(o.objective&&o.objective.target>=1&&o.objective.target<=lg.size-3,"Owner needs a reachable season objective");
 assert(t.clubs[id].finance.overheadLocked&&t.clubs[id].finance.overheadRate>=.23&&t.clubs[id].finance.overheadRate<=.72);
 E.simulateSeason(t);assert.equal(o.history.length,1);assert.equal(typeof o.history[0].met,"boolean");assert(o.verdicts.some(v=>/Objective (met|missed)/.test(v.reason)));
 if(!o.ended){E.nextSeason(t);assert.equal(o.objective.year,t.year);}
 // Force a collapse: an impossible target and no confidence left.
 if(!o.ended){o.confidence=.3;o.objective.target=1;let g=0;while(!o.ended&&g++<60)E.step(t);}
 assert(o.ended&&o.ended.reason,"Losing all confidence must end the tenure");
 assert.throws(()=>E.inject(t,1),/tenure has ended/);assert.throws(()=>E.invest(t,"training"),/tenure has ended/);
 E.newCareer(t);assert.equal(t.owner,null);assert.equal(t.pastOwners.length,1);assert(!t.clubs[id].finance.overheadLocked);
 validate(t);
 // Administration: deep debt at season end ends the tenure.
 const d=E.create(data,29),dl=Object.values(d.leagues).find(l=>l.country==="ENG"&&l.tier===2);E.takeClub(d,dl.clubs[3]);
 E.simulateSeason(d);if(!d.owner.ended){d.owner.confidence=100;d.clubs[dl.clubs[3]].finance.cash=-1e9;E.nextSeason(d);assert(/Administration/.test(d.owner.ended.reason));}
 console.log("PASS: season objectives, confidence verdicts, forced sale, administration and new career");
}
// Season ambition: chosen once before the first match, changes the target and the stakes.
{
 const t=E.create(data,31),lg=Object.values(t.leagues).find(l=>l.country==="ENG"&&l.tier===2),id=lg.clubs[7];
 E.takeClub(t,id);const o=t.owner,base=o.objective.target;
 assert(E.ambitionOpen(t));const opts=E.ambitionOptions(t);assert.deepEqual(opts.map(x=>x.key),["safe","board","bold"]);
 assert(opts[0].target>=base&&opts[2].target<=base&&opts.every(x=>x.target>=1&&x.target<=lg.size-3));
 E.setAmbition(t,"bold");assert.equal(o.objective.target,opts[2].target);assert.equal(o.confidence,65);assert.equal(o.objective.reward,1.75);
 assert(!E.ambitionOpen(t));assert.throws(()=>E.setAmbition(t,"safe"),/before the season starts/);
 // The verdict is scaled by the stakes: a bold target that is met pays more than the board's.
 const met=E.create(data,31);E.takeClub(met,id);E.setAmbition(met,"bold");met.owner.objective.target=lg.size-3;const c0=met.owner.confidence;
 E.simulateSeason(met);const v=met.owner.verdicts.find(x=>/Objective met/.test(x.reason));if(v)assert(v.delta>=Math.round(8*1.75)-1,"Bold ambition must pay more when met");
 // Not choosing keeps the board's target, and the choice closes once matches are played.
 const skip=E.create(data,31);E.takeClub(skip,id);while(skip.phase==="summer")E.step(skip);let g=0;while(skip.playedRounds[lg.id]===0&&g++<5)E.step(skip);
 assert(!E.ambitionOpen(skip));assert.equal(skip.owner.objective.target,base);
 console.log("PASS: season ambition sets target and stakes once, before the first match");
}
// Stakeholders: fans, staff and board react to owner decisions, raise in-season dilemmas and vote at season end.
{
 const t=E.create(data,37),lg=Object.values(t.leagues).find(l=>l.country==="ENG"&&l.tier===2),id=lg.clubs[9];
 E.takeClub(t,id);const o=t.owner,st0=E.stakeholders(t);
 assert.deepEqual(st0.demands.map(x=>x.who),["fans","staff","board"]);assert(st0.fans>0&&st0.staff===60&&st0.board===60);
 E.setDepartmentAuthority(t,"finance","delegate");assert.equal(E.stakeholders(t).staff,62);assert(o.moodLog[0].who==="staff"&&/freedom/.test(o.moodLog[0].reason));
 // Play into the season until a dilemma comes up, answer it, and check its real effect.
 let g=0;while(!E.stakeholders(t).event&&t.phase!=="complete"&&g++<60)E.step(t);
 const ev=E.stakeholders(t).event;assert(ev,"An in-season dilemma must come up");assert(ev.options.length>=2);
 const opt=ev.options.find(x=>!x.disabled),before=E.stakeholders(t);E.decideEvent(t,opt.key);const after=E.stakeholders(t);
 assert.equal(after.event,null);assert.equal(o.eventHistory[0].choice,opt.key);
 for(const [who,d] of Object.entries(opt.effects))if(!(ev.kind==="coach"&&opt.key==="sack"))assert(Math.sign(after[who]-before[who])===Math.sign(d)||after[who]===0||after[who]===100,who+" must move with the choice");
 assert.throws(()=>E.decideEvent(t,opt.key),/Nothing to decide/);
 // Unanswered dilemmas resolve themselves with a penalty.
 g=0;while(!E.stakeholders(t).event&&t.phase!=="complete"&&g++<60)E.step(t);
 if(E.stakeholders(t).event){g=0;while(E.stakeholders(t).event&&g++<10)E.step(t);assert(o.eventHistory[0].automatic,"Ignored dilemmas resolve automatically");}
 while(t.phase!=="complete"&&!o.ended)E.step(t);
 if(!o.ended){assert(o.lastVote&&o.lastVote.year===t.year);assert.equal(Object.keys(o.lastVote.votes).length,3);assert.equal(o.lastVote.demands.length,3);assert(["backed","warning","removed"].includes(o.lastVote.result));}
 // Two groups against after an earlier warning removes the owner.
 const r=E.create(data,37);E.takeClub(r,id);r.owner.agmWarned=r.year-1;while(r.phase!=="complete"&&!r.owner.ended){E.step(r);if(r.phase==="league"){r.owner.staffMood=10;r.clubs[id].supporterState.sentiment=10;}}
 assert(r.owner.ended&&/Voted out/.test(r.owner.ended.reason),"A second lost vote must cost the club");
 validate(t);
 console.log("PASS: stakeholder reactions, in-season dilemmas with real effects, demands and annual meeting vote");
}
// Economy: clubs plan for a thin margin instead of hoarding a third of revenue every season.
{
 // Operating margin excludes transfer fees, which clubs fund from the cash they hold.
 const w=E.create(data,31);E.simulateSeason(w);
 for(const tier of [1,2]){const r=Object.values(w.clubs).filter(c=>w.leagues[c.league].tier===tier&&!(w.leagues[c.league].country==="ENG"&&tier>=3)).map(c=>(c.finance.income-c.finance.expenses)/c.finance.revenue).sort((a,b)=>a-b);const med=r[Math.floor(r.length/2)];
  assert(med>0&&med<.12,"Tier "+tier+" median operating margin "+med.toFixed(3)+" outside the thin-margin band");console.log("Tier "+tier+" median operating margin: "+(100*med).toFixed(1)+"%");}
}
// Investments have concrete, visible effects.
{
 const v=E.create(data,37),lg=Object.values(v.leagues).find(l=>l.country==="ENG"&&l.tier===2),id=lg.clubs.slice().sort((a,b)=>v.clubs[b].supporters-v.clubs[a].supporters)[3],c=v.clubs[id];E.takeClub(v,id);
 const base=E.growth(v).revenue,fx=E.projectEffect(v,c,"commercial");assert(fx.income>0&&fx.payback>1&&fx.payback<8,"Commercial facilities should pay back in a few seasons");
 c.facilities.commercial=1;assert(Math.abs(E.growth(v).revenue-base-fx.income)<=fx.income*.02+1000,"Commercial income must match the promised effect");
 c.supporters*=2;assert(E.growth(v).revenue-base>fx.income*1.5,"Commercial income grows with the supporter base");c.supporters/=2;c.facilities.commercial=0;
 const st=E.projectEffect(v,c,"stadium");if(c.supporters<c.capacity*.85)assert.equal(st.income,0,"No stadium income promised while the ground is half empty");
 c.supporters=c.capacity*1.5;assert(E.projectEffect(v,c,"stadium").income>0,"Sold-out clubs gain gate income from new seats");
 c.facilities.training=2;assert(Math.abs(E.matchStrength(c)-E.strength(c)-2*E.TRAINING_BONUS)<1e-9);
 console.log("PASS: investment effects match their promises (commercial, stadium, training)");
}
// Transfer market: recommendations, negotiation memory, full squads and release.
{
 const m=E.create(data,41),lg=Object.values(m.leagues).find(l=>l.country==="ENG"&&l.tier===2),id=lg.clubs[12],c=m.clubs[id];E.takeClub(m,id);
 const list=E.marketTargets(m,{pos:"fit"}),per={};
 assert(list.length>0,"Best fits should offer options at the start of a career");
 for(const t of list){assert(t.quote.asking<=E.budget(m)&&t.quote.wage<=E.wageRoom(c));assert(["GK","DF","MF","FW"].includes(t.p.pos));per[t.from.id]=(per[t.from.id]||0)+1;assert(per[t.from.id]<=3);}
 for(let i=1;i<list.length;i++)assert(list[i-1].score>=list[i].score);
 assert(list.slice(0,5).every(t=>t.fit.starts),"Top recommendations should start for the club");
 // Free squad room first if the squad is full.
 while(c.players.length>=34){const p=c.players.slice().sort((a,b)=>a.rating-b.rating).find(p=>E.releaseQuote(m,p.id).allowed);const before=c.finance.cash,r=E.releasePlayer(m,p.id);assert(c.finance.cash===before-r.cost);assert(m.clubs[r.to].players.some(x=>x.id===p.id));assert(m.clubs[r.to].tier>c.tier);}
 const t=list.find(x=>x.quote.minimum<x.quote.asking*.95)||list[0],q=E.quote(m,t.p.id);
 assert.throws(()=>E.buyPlayer(m,t.p.id,Math.floor(q.minimum*.97)),/Bid rejected/);
 if(q.minimum<q.asking)assert.throws(()=>E.buyPlayer(m,t.p.id,q.minimum),/hardened/,"After a rejection the seller holds out for the asking price");
 E.buyPlayer(m,t.p.id,q.asking);assert(c.players.some(p=>p.id===t.p.id));
 // A full squad is refused before any price talk.
 while(c.players.length<34)c.players.push({...c.players[0],id:"filler"+c.players.length});
 const other=E.marketTargets(m,{pos:"fit"})[0];if(other)assert.throws(()=>E.buyPlayer(m,other.p.id,other.quote.asking),/squad is full/i);
 c.players=c.players.filter(p=>!String(p.id).startsWith("filler"));validate(m);
 console.log("PASS: market recommendations, hidden walk-away price, hardened talks, release and full-squad guard");
}


 // Player career and transfer economy: reproduce the ADO 84/99, €500/week case.
 {
  const x=delegationFixture(),ado=x.clubs.a,elite=x.clubs.b,p=elite.players.find(p=>p.pos==="DF");
  Object.assign(p,{rating:84,peakReputation:84,potential:99,age:24,wage:500,contractEnd:x.year+2,season:{}});
  ado.reputation=61;elite.reputation=90;ado.finance.cash=1e9;ado.finance.revenue=1e9;p.value=E.modelValue(p,elite);
  E.takeClub(x,ado.id);
  assert(!E.playerInterest(p,elite,ado).ok,"84/99 at 24 must reject reputation 61 despite unlimited cash");
  assert(E.marketWage(p,ado)>30000&&p.value>2e7,"A top player must have a credible market wage and valuation");
  assert(Math.abs(E.careerFloor({...p,rating:85,peakReputation:85})-E.careerFloor(p))<3,"No artificial 85 OVR cliff");
  assert.throws(()=>E.buyPlayer(x,p.id,1e8),/career level|reputation/);
  ado.reputation=86;const q=E.quote(x,p.id);assert(q.available&&q.wage>30000);
  const oldPayroll=E.payroll(ado);E.buyPlayer(x,p.id,q.asking);
  assert.equal(p.wage,q.wage,"Actual contract must use the quoted wage");assert.equal(E.payroll(ado),oldPayroll+q.wage);
  assert(E.integrity(x).ok);
  ado.reputation=61;assert(!E.contractQuote(x,ado,p).willing);
  assert.throws(()=>E.renewContract(x,p.id),/bigger club/);
 }
 {
  const x=delegationFixture(),a=x.clubs.a,p=a.players.find(p=>p.pos==="DF");
  E.simulateSeason(x);
  Object.assign(p,{rating:84,peakReputation:84,potential:99,age:24,wage:500,contractEnd:x.year+1});
  const oldCash=a.finance.cash;
  E.nextSeason(x);assert(!a.players.some(y=>y.id===p.id),"Unwilling player leaves on expiry");
  assert(x.freeAgents.some(y=>y.id===p.id),"Expired contract creates a persistent free agent");
  const b=x.clubs.b;b.reputation=90;b.finance.cash=1e8;b.finance.revenue=1e8;E.takeClub(x,b.id);
  assert(E.freeAgentOffers(x,b).some(y=>y.p.id===p.id));
  const cashBefore=b.finance.cash,fee=E.signFreeAgent(x,p.id);
  assert.equal(fee.fee,0);assert.equal(b.finance.cash,cashBefore);assert(!x.freeAgents.some(y=>y.id===p.id));
  assert(b.players.some(y=>y.id===p.id&&y.wage>30000));assert(E.integrity(x).ok);
  const regular=b.players.find(y=>y.rating<50);regular.contractEnd=x.year+1;
  const oldEnd=regular.contractEnd;E.renewContract(x,regular.id);assert(regular.contractEnd>oldEnd);
 }
 {
  const x=delegationFixture(),p=x.clubs.a.players[0];p.rating=84;p.potential=99;p.wage=500;p.contractEnd=x.year+4;
  const oldCash=x.clubs.a.finance.cash;delete x.careerEconomyVersion;delete x.freeAgents;
  E.migratePlayers(x);assert.equal(p.wage,500);assert.equal(p.contractEnd,x.year+4);assert.equal(x.clubs.a.finance.cash,oldCash);
  assert(p.value>2e7&&p.potential>=p.rating);assert(E.integrity(x).ok);
  const copy=JSON.stringify(x);E.migratePlayers(x);assert.equal(JSON.stringify(x),copy,"Career economy migration is idempotent");
 }
 console.log("PASS: ADO reputation gate, smooth career floor, market wages, contract refusal, expiry, free agents and save migration");
 // Reproducible ten-season synthetic soak: 60 professional clubs, three countries, two tiers.
 {
  const clubs=[],leagues=[];
  for(const country of ["ESP","FRA","NLD"])for(const tier of [1,2]){
   const l={id:country+"-"+tier,name:country+" "+tier,country,tier,size:10,clubs:[]};leagues.push(l);
   for(let i=0;i<10;i++){
    const id=l.id+"-"+i,r=tier===1?85-i*2:68-i;l.clubs.push(id);
    clubs.push({id,name:id,league:l.id,country,tier,rating:r,capacity:Math.round(10000+(r-55)*900),players:Array.from({length:24},(_,j)=>({id:id+"-"+j,name:id+" "+j,age:18+(j*7+i)%18,pos:j<3?"GK":j<10?"DF":j<17?"MF":"FW",rating:r-5+j%9,value:0,wage:Math.round(700*Math.exp((r-5+j%9-55)/8.3)),contractEnd:2027+j%4,real:false}))});
   }
  }
  const x=E.create({meta:{clubCount:clubs.length},clubs,leagues},2026);
  let startStrength=0;
  for(let i=0;i<10;i++){
   E.simulateSeason(x);const q=E.integrity(x);assert(q.ok,q.issues.join("; "));assert(x.seasonTransfers>0,"Transfer market stalled");
   const players=E.allPlayers(x).map(y=>y.p),top=Object.values(x.clubs).filter(c=>c.tier===1),strength=top.reduce((a,c)=>a+E.strength(c),0)/top.length;
   if(i===0)startStrength=strength;
   assert(Math.abs(strength-startStrength)<8,"Long-term rating drift is too high");
   assert(players.filter(p=>p.potential>=95).length/players.length<.01,"Elite potential became common");
   assert(players.every(p=>p.potential>=p.rating&&p.contractEnd>x.year),"Invalid potential or expired active contract");
   const margins=top.map(c=>(c.finance.income-c.finance.expenses)/c.finance.revenue).sort((a,b)=>a-b);
   console.log("Career soak "+JSON.stringify({year:x.year,transfers:x.seasonTransfers,freeAgents:x.freeAgents.length,potential95:players.filter(p=>p.potential>=95).length,topStrength:+strength.toFixed(2),medianTopMargin:+margins[Math.floor(margins.length/2)].toFixed(3)}));
   if(i<9)E.nextSeason(x);
  }
  console.log("PASS: 10-season synthetic career economy soak");
 }


 // Event-driven football: actual player events determine scores and match statistics.
 {
  const x=delegationFixture(),home=x.clubs.a,away=x.clubs.b;
  const full={c:home,xi:E.lineup(home),plan:"balanced",goals:0},opp={c:away,xi:E.lineup(away),plan:"balanced",goals:0};
  const base=E.phaseRates(full,opp,15),short={...full,xi:full.xi.filter((p,i)=>i!==4)};
  const reduced=E.phaseRates(short,opp,15);
  assert(reduced.home<base.home&&reduced.away>base.away,"Dismissals must affect subsequent scoring opportunities");
  const attacking=E.phaseRates({...full,plan:"attack"},opp,15);
  assert(attacking.home>base.home&&attacking.away>base.away,"Attacking tactics create opportunities and expose the defence");
  E.takeClub(x,"a");E.simulateSeason(x);
  const matches=x.results;
  for(const r of matches){
   assert.equal(r.goals.length,r.hg+r.ag);assert.equal(r.goals.filter(g=>g.club===r.h).length,r.hg);
   assert(r.goals.every(g=>g.minute>=1&&g.minute<=90));
   assert(r.events.every((e,i)=>e.minute>=1&&e.minute<=90&&(i===0||e.minute>=r.events[i-1].minute)));
   assert.equal(r.matchStats.home.possession+r.matchStats.away.possession,100);
   for(const [t,score] of [[r.matchStats.home,r.hg],[r.matchStats.away,r.ag]]){
    assert(t.shots>=t.onTarget&&t.onTarget>=score&&t.xg>=0&&t.xg<=t.shots);
    assert(t.subs<=5);
    if(t.players){assert(t.players.every(p=>p.minutes>=0&&p.minutes<=90));assert(t.players.reduce((a,p)=>a+p.minutes,0)<=990);}
   }
   if(r.h==="a"||r.a==="a"){
    assert(r.matchStats.home.lineup&&r.matchStats.away.lineup);
    const ids=new Set([...r.matchStats.home.players,...r.matchStats.away.players].map(p=>p.id));assert(r.goals.every(g=>ids.has(g.id)));
    for(const [club,t] of [[r.h,r.matchStats.home],[r.a,r.matchStats.away]]){
     const events=r.events.filter(e=>e.club===club);
     assert.equal(events.filter(e=>e.type==="sub").length,t.subs);
     for(const red of events.filter(e=>e.type==="red"))assert(!r.goals.some(g=>g.id===red.id&&g.minute>red.minute),"Dismissed player cannot score later");
    }
   }
  }
  assert(E.integrity(x).ok);
  console.log("PASS: event-driven scores, red-card impact, tactical trade-offs, chronological events, lineup minutes and substitutions");
 }


 // Specialist infrastructure: prerequisites, delayed benefits and recurring costs.
 {
  const x=delegationFixture(),c=x.clubs.a;E.takeClub(x,"a");c.finance.cash=1e6;
  assert.throws(()=>E.invest(x,"analysis"),/Requires Training/);
  assert.throws(()=>E.invest(x,"recovery"),/Requires Medical/);
  assert.throws(()=>E.invest(x,"hospitality"),/Requires Commercial/);
  c.facilities.training=1;c.facilities.medical=1;c.facilities.commercial=1;
  const before=E.infrastructureSummary(c),q=E.projectQuote(c,"analysis"),cash=c.finance.cash,base=E.matchStrength(c);
  E.invest(x,"analysis");assert.equal(c.finance.cash,cash-q.cost);
  assert.equal(E.analysisBonus(c),0);assert.equal(E.infrastructureSummary(c).annualUpkeep,before.annualUpkeep);
  E.invest(x,"recovery");assert.throws(()=>E.invest(x,"community"),/Two projects/);
  E.step(x);for(let i=0;i<q.weeks;i++)E.step(x);
  assert.equal(E.analysisBonus(c),.3);assert(E.infrastructureSummary(c).annualUpkeep>before.annualUpkeep);
  const recovery=E.projectQuote(c,"recovery");while(c.projects.length)E.step(x);
  assert.equal(E.recoveryBonus(c),1.8);
  const l=x.leagues[c.league],revenue=E.growth(x).revenue,fx=E.projectEffect(x,c,"hospitality");
  c.facilities.hospitality=1;assert(Math.abs(E.growth(x).revenue-revenue-fx.income)<=1000);
  assert.equal(E.communityGrowth(c),0);c.facilities.community=2;assert.equal(E.communityGrowth(c),.024);
  assert(E.integrity(x).ok);
 }
 {
  const x=delegationFixture();for(const c of Object.values(x.clubs))c.finance.cash=1e6;
  E.step(x);E.step(x);assert(Object.values(x.clubs).some(c=>c.projects.length),"AI clubs should build when well funded");
  assert(Object.values(x.clubs).every(c=>c.projects.length<=2));assert(E.integrity(x).ok);
 }
 console.log("PASS: specialist infrastructure prerequisites, construction timing, operating costs, hospitality revenue and autonomous construction");


 // Stadium estate: independent stands, restricted capacity, land and debt cash ledger.
 {
  const x=delegationFixture(),c=x.clubs.a;E.takeClub(x,"a");c.finance.cash=1e6;c.finance.revenue=1e6;
  const before=E.estateSummary(c),q=E.estateQuote(x,c,"expand",0);
  assert(q.available&&q.seats>0&&q.closure>0);
  const cash=c.finance.cash;E.buildEstate(x,"expand",0);assert.equal(c.finance.cash,cash-q.cost);
  assert.equal(c.capacity,before.capacity);assert.equal(E.usableCapacity(c),before.usable-q.closure);
  assert.throws(()=>E.buildEstate(x,"roof",0),/Conflicting/);
  E.step(x);for(let i=0;i<q.weeks;i++)E.step(x);
  assert.equal(c.capacity,before.capacity+q.seats);assert.equal(E.estateSummary(c).stands[0].seats,before.stands[0].seats);
  assert.equal(E.usableCapacity(c),c.capacity);assert(E.integrity(x).ok);
  c.estate.stands[1].condition=40;assert(E.usableCapacity(c)<c.capacity);
  const renovation=E.estateQuote(x,c,"renovate",1);E.buildEstate(x,"renovate",1);
  for(let i=0;i<renovation.weeks;i++)E.step(x);
  assert.equal(c.estate.stands[1].condition,100);assert.equal(E.usableCapacity(c),c.capacity);
  c.estate.land=E.estateSummary(c).used;c.estate.extraLand=0;
  assert(!E.estateQuote(x,c,"expand",2).available);
  const land=E.estateQuote(x,c,"land");E.buildEstate(x,"land");
  let guard=0;while(c.projects.length&&guard++<30)E.step(x);
  assert.equal(c.estate.extraLand,4);assert(E.estateQuote(x,c,"expand",2).available);
 }
 {
  const x=delegationFixture(),c=x.clubs.a;E.takeClub(x,"a");c.finance.cash=1e6;c.finance.revenue=1e6;
  const q=E.estateQuote(x,c,"expand",0);assert(q.loan>0);
  const cash=c.finance.cash;E.buildEstate(x,"expand",0,true);assert.equal(c.finance.cash,cash+q.loan-q.cost);
  assert.equal(E.estateSummary(c).debt,q.loan);
  E.step(x);E.step(x);assert(E.estateSummary(c).debt<q.loan);assert(c.finance.interestPaid>0&&c.finance.principalPaid>0);
  assert(Math.abs(c.finance.cash-(cash+c.finance.income-c.finance.expenses+c.finance.feesIn-c.finance.feesOut+c.finance.borrowed-c.finance.principalPaid))<.001);
  const old=JSON.parse(JSON.stringify(x));delete old.clubs.a.estate;const oldCash=old.clubs.a.finance.cash;E.migratePlayers(old);assert.equal(old.clubs.a.finance.cash,oldCash);assert(E.integrity(old).ok);
 }
 console.log("PASS: stadium stands, temporary capacity, renovations, land, construction loan and ledger");


 // Scouting and observed statistics must not disclose hidden development capacity.
 {
  const x=delegationFixture(),c=x.clubs.a;E.takeClub(x,"a");const p=x.clubs.b.players[0];
  const before=E.scoutStatus(x,p,x.clubs.b),hidden=p.potential;p.potential=99;
  assert.deepEqual(E.scoutStatus(x,p,x.clubs.b),before);p.potential=hidden;
  E.requestScout(x,p.id);assert.throws(()=>E.requestScout(x,p.id),/Already assigned/);
  E.step(x);assert.equal(x.owner.scouting[p.id].due,2);E.step(x);E.step(x);
  assert.equal(x.owner.scouting[p.id].observations,1);assert(E.scoutStatus(x,p,x.clubs.b).confidence>before.confidence);
  for(const {p:q} of E.allPlayers(x)){const d=E.performance(q);assert(d.completedPasses<=d.passes);assert(d.observedMinutes<=d.minutes);if(d.observedMinutes>=90)assert(Math.abs(d.goals90-d.goals*90/d.observedMinutes)<1e-9);}
  assert(E.integrity(x).ok);
 }
 console.log("PASS: hidden potential independence, scouting assignment timing and observed performance accounting");


{
 const s=delegationFixture(),a=s.clubs.a,b=s.clubs.b;E.takeClub(s,a.id);
 const p=b.players.find(x=>x.pos==="MF"),net=E.scoutNetwork(a);
 assert.equal(net.length,3);assert.equal(new Set(net.map(x=>x.id)).size,3);
 E.requestScout(s,p.id,net[0].id);
 assert.throws(()=>E.requestScout(s,b.players[0].id,net[0].id),/Scout unavailable/);
 E.step(s);E.step(s);E.step(s);
 const report=s.owner.scouting[p.id].reports[0];assert.equal(report.scout,net[0].name);
 E.requestScout(s,p.id,net[1].id);E.step(s);E.step(s);
 assert.equal(s.owner.scouting[p.id].reports.length,2);
 assert.equal(s.owner.scouting[p.id].reports[1].scout,net[1].name);
 const peers=E.allPlayers(s).filter(x=>x.p.pos==="MF");
 for(let i=0;i<peers.length;i++){const q=peers[i].p;q.season={[peers[i].c.league]:{minutes:900,observedMinutes:900,observed_assists:i,passes:100,completedPasses:50+i,tackles:i,interceptions:i}};}
 const ix=E.benchmarkIndex(s),profile=E.moneyballProfile(s,p,b,a,ix);
 assert(profile.cohort>=8);assert(Number.isFinite(profile.adjusted));assert(Number.isFinite(profile.valueScore));
 const hidden=p.potential;p.potential=99;assert.deepEqual(E.moneyballProfile(s,p,b,a,ix),profile);p.potential=hidden;
 E.simulateSeason(s);if(!s.owner.ended){E.nextSeason(s);assert(p.performanceHistory?.length===1);assert.equal(p.performanceHistory[0].year,s.year-1);}
 assert(E.integrity(s).ok);
}
console.log("PASS: individual scout availability, independent reports, position benchmarks and hidden potential independence");


{
 const s=delegationFixture(),c=s.clubs.a;E.takeClub(s,"a");c.finance.cash=1000000;c.finance.revenue=1000000;
 E.updateRecruitment(s);const b=E.recruitmentDesk(s).brief;assert(b.targets.length>0);assert.equal(b.status,"scouting");
 E.step(s);for(let i=0;i<6&&b.status==="scouting";i++)E.step(s);
 assert.equal(b.status,"ready");assert(b.targets.every(t=>t.scout));const t=b.targets[0];E.decideRecruitment(s,"approve",t.id);
 assert.equal(b.status,"approved");assert(!c.players.some(p=>p.id===t.id));
 while(s.phase!=="winter"&&s.phase!=="complete")E.step(s);
 if(s.phase==="winter"){E.step(s);assert(["signed","blocked"].includes(b.status));if(b.status==="signed")assert(c.players.some(p=>p.id===t.id));}
 assert(E.integrity(s).ok);
}
console.log("PASS: autonomous brief, scouting, approval and window execution");


{
 const s=delegationFixture();E.takeClub(s,"a");E.setRecruitmentAuthority(s,true);E.step(s);
 const b=E.recruitmentDesk(s).brief;assert.equal(b.status,"signed");assert.equal(b.authority,"delegated");assert(s.owner.recruitment.buys>=2);
 assert(s.owner.recruitment.transfers.some(t=>t.to==="a"&&t.id===b.approved));assert(b.targets.find(t=>t.id===b.approved).preliminary);
 const x=delegationFixture();E.takeClub(x,"a");E.updateRecruitment(x);E.step(x);for(let i=0;i<6&&E.recruitmentDesk(x).brief.status==="scouting";i++)E.step(x);
 const p=E.recruitmentDesk(x).brief;assert.equal(p.status,"ready");E.setRecruitmentAuthority(x,true);assert.equal(p.status,"approved");E.setRecruitmentAuthority(x,false);assert.equal(p.status,"ready");assert(!p.approved);
 E.decideRecruitment(x,"reject");assert.equal(p.status,"rejected");assert(!p.approved);
 assert(E.integrity(x).ok);
}
console.log("PASS: single recruitment route, multiple opening signings, authority revocation and rejection");


{
 const s=delegationFixture(),c=s.clubs.a;E.takeClub(s,"a");E.setRecruitmentAuthority(s,true);
 for(const club of Object.values(s.clubs).filter(x=>x!==c))for(const p of club.players){p.age=p.id.endsWith("2")?22:32;}
 const old={...s.clubs.b.players[0],age:36,id:"old-free",previousClub:"b",pos:"GK",rating:45};s.freeAgents=[old];
 E.step(s);
 const b=E.recruitmentDesk(s).brief;
 assert.equal(b.status,"signed");assert.equal(s.owner.recruitment.transfers.find(t=>t.to==="a").age,22);
 assert(!b.targets.some(t=>t.id==="old-free"));
 assert(!E.recruitmentAgePolicy(c,{age:30,pos:"FW"},{gain:1}).allowed);
 assert(E.recruitmentAgePolicy(c,{age:30,pos:"FW"},{gain:6}).allowed);
 assert(E.recruitmentAgePolicy(c,{age:22,pos:"FW"},{gain:1}).score>E.recruitmentAgePolicy(c,{age:30,pos:"FW"},{gain:6}).score);
 assert(E.integrity(s).ok);
}
console.log("PASS: youth preference, veteran exceptions and delegated signing age");


{
 const run=key=>{const s=delegationFixture(),c=s.clubs.a;E.takeClub(s,"a");for(const club of Object.values(s.clubs).filter(x=>x!==c))for(const p of club.players){p.age=p.id.endsWith("2")?22:28;p.rating=p.id.endsWith("2")?37:39;}E.setRecruitmentAuthority(s,true);E.setRecruitmentPolicy(s,key);E.step(s);const b=E.recruitmentDesk(s).brief;assert.equal(b.status,"signed");return s.owner.recruitment.transfers.find(t=>t.to==="a").age;};
 assert.equal(run("youth"),22);assert.equal(run("trading"),22);assert.equal(run("experience"),28);assert.equal(run("promotion"),28);
 const s=delegationFixture();E.takeClub(s,"a");E.setRecruitmentAuthority(s,true);E.setRecruitmentPolicy(s,"experience");const old=E.recruitmentDesk(s).brief;E.setRecruitmentPolicy(s,"youth");assert.equal(old.status,"expired");assert.equal(E.recruitmentDesk(s).brief.policy,"youth");assert(E.recruitmentDesk(s).brief.targets.every(t=>t.age<=23));assert(E.integrity(s).ok);
}
console.log("PASS: distinct recruitment strategies execute different age profiles; policy changes revoke stale automatic approvals");


{
 const s=delegationFixture(),c=s.clubs.a;E.takeClub(s,"a");c.finance.cash=1000000;
 E.setClubStrategy(s,"homegrown");assert.equal(s.owner.recruitmentPolicy,"youth");assert.equal(E.strategyStatus(s).projects[0].type,"academy");
 const a=E.clubBudget(s);assert.equal(a.years.length,3);assert(a.available<=c.finance.cash-a.reserve);assert(Number.isFinite(a.endCash));
 E.setClubStrategy(s,"sustainable");assert.equal(s.owner.recruitmentPolicy,"trading");const b=E.clubBudget(s);assert(b.wageRoom<=a.wageRoom);assert(b.reserve>=a.reserve);
 E.setClubStrategy(s,"powerhouse");assert.equal(s.owner.recruitmentPolicy,"promotion");assert(E.clubBudget(s).wageRoom>=b.wageRoom);
 E.setClubStrategy(s,"talent");assert.equal(s.owner.recruitmentPolicy,"trading");assert(s.owner.strategyArchive.length>=3);
 const x=JSON.parse(JSON.stringify(s));assert.equal(E.strategyStatus(x).key,"talent");assert.equal(E.strategyStatus(x).targets[0].actual,0);
 E.simulateSeason(s);assert.equal(s.owner.strategy.history.length,1);assert.equal(s.owner.strategy.history[0].year,s.year);
 assert(E.integrity(s).ok);
}
console.log("PASS: strategy changes recruitment, financial ceilings and investment priorities; persisted baseline and annual review");


{
 const s=delegationFixture(),c=s.clubs.a;E.takeClub(s,"a");c.finance.cash=1000000;
 const before=E.departmentStatus(s);assert(before.technical.person.name!==before.infrastructure.person.name);
 E.updateDepartments(s);const d=E.departmentStatus(s);assert(d.technical.last);assert(d.infrastructure.proposal);assert.equal(d.infrastructure.proposal.status,"ready");
 assert.equal(c.projects.length,0);E.decideInfrastructure(s,"approve");assert.equal(c.projects.length,1);assert.equal(E.departmentStatus(s).infrastructure.proposal.status,"started");
 E.setDepartmentAuthority(s,"technical","delegate");assert(s.owner.delegate);E.setDepartmentAuthority(s,"technical","ask");assert(!s.owner.delegate);
 const x=delegationFixture();E.takeClub(x,"a");x.clubs.a.finance.cash=1000000;E.setDepartmentAuthority(x,"infrastructure","delegate");E.updateDepartments(x);assert.equal(x.clubs.a.projects.length,1);assert(!x.owner.delegate);assert(E.integrity(x).ok);
}
console.log("PASS: named department heads, independent authority and infrastructure proposal execution");


{
 const s=delegationFixture(),c=s.clubs.a;E.takeClub(s,"a");c.finance.cash=1000000;
 const market=E.departmentMarket(s,"technical");assert(market.some(p=>p.employment==="Volunteer"));const p=market.find(x=>x.wage>0&&x.willing);
 const q=E.departmentContractQuote(s,"technical",p.id),before=c.finance.cash,forecast=E.clubBudget(s).annualOperating;
 E.appointDepartmentLeader(s,"technical",p.id);assert.equal(c.finance.cash,before-q.fee);assert.equal(E.departmentStatus(s).technical.person.id,p.id);assert.equal(E.departmentPayroll(c),p.wage);assert.equal(E.clubBudget(s).annualOperating,forecast-p.wage*52);
 const save=JSON.parse(JSON.stringify(s));assert.equal(E.departmentStatus(save).technical.person.id,p.id);
 const dismiss=E.departmentContractQuote(s,"technical",null);assert(dismiss.compensation>0);E.appointDepartmentLeader(s,"technical",null);assert.equal(E.departmentPayroll(c),0);assert.equal(E.departmentStatus(s).technical.person.employment,"Interim volunteer");
 const x=E.departmentMarket(s,"infrastructure").find(p=>p.willing);E.appointDepartmentLeader(s,"infrastructure",x.id);assert.equal(E.departmentStatus(s).infrastructure.person.id,x.id);assert(E.integrity(s).ok);
}
console.log("PASS: staff candidate hiring, volunteer availability, salaries, forecast, compensation and persistent identity");


{
 const s=delegationFixture(),c=s.clubs.a;E.takeClub(s,"a");c.finance.cash=1000000;c.estate.land=E.estateSummary(c).used;c.estate.extraLand=0;
 E.setDepartmentAuthority(s,"infrastructure","delegate");E.updateDepartments(s);assert(c.projects.some(p=>p.estateKind==="land"));
 E.step(s);for(let i=0;i<15;i++)E.step(s);
 assert(c.estate.extraLand>=4);assert(c.projects.some(p=>p.type!=="estate")||c.completedProjects.some(p=>p.type!=="estate"));
 const x=delegationFixture();E.takeClub(x,"a");E.setRecruitmentAuthority(x,true);E.step(x);assert(x.owner.recruitment.buys>=2);assert(new Set(x.owner.recruitment.priorities).size>=2);
 assert(E.integrity(s).ok);assert(E.integrity(x).ok);
}
console.log("PASS: land acquisition unlocks construction, multiple positional signings in a single window");


{
 const s=delegationFixture(),c=s.clubs.a;E.takeClub(s,"a");c.finance.cash=1000000;
 E.setDepartmentAuthority(s,"infrastructure","delegate");E.setRecruitmentAuthority(s,true);
 E.step(s);for(let i=0;i<12;i++)E.step(s);
 const current=E.annualDepartmentReport(s);
 assert(current.technical.plan.needs.length===4);assert(current.technical.incoming.length>=2);assert(current.events.some(e=>e.kind==="started"));
 assert(current.infrastructure.started.length>0);assert(current.counts["technical:review"]>0);
 E.simulateSeason(s);const final=s.owner.departmentReports[0];assert(final.final);assert.equal(final.year,s.year);assert.equal(final.finance.forecast,final.current.cash);assert(final.infrastructure.completed.length>0);
 const saved=JSON.stringify(final);if(!s.owner.ended){E.nextSeason(s);assert.equal(JSON.stringify(s.owner.departmentReports[0]),saved);assert.equal(E.annualDepartmentReport(s).year,s.year);}
 assert(E.integrity(s).ok);
}
console.log("PASS: annual department plans, actual transfers and projects, final report and historical preservation");


{
 const s=delegationFixture(),c=s.clubs.a;E.takeClub(s,"a");const initial=c.supporters;
 E.step(s);for(let i=0;i<8;i++)E.step(s);
 assert.equal(c.supporters,initial);const f=E.supporterOverview(c,s.year);assert(f.season.wins+f.season.draws+f.season.losses>0);
 assert(f.sentiment>=0&&f.sentiment<=100);assert(f.demand>0);
 E.simulateSeason(s);const r=s.owner.departmentReports[0],d=r.supporters.settlement;
 assert(d);assert.equal(d.end,d.beforeSettlement+d.components.reduce((n,x)=>n+x.change,0));assert.equal(r.current.supporters,d.end);assert.equal(r.baseline.supporters,d.start);
 const end=c.supporters;const saved=JSON.stringify(r);if(!s.owner.ended){E.nextSeason(s);assert.equal(c.supporters,end);assert.equal(E.annualDepartmentReport(s).baseline.supporters,end);assert.equal(JSON.stringify(s.owner.departmentReports[0]),saved);}
 assert(E.integrity(s).ok);
}
console.log("PASS: supporter sentiment separated from fanbase; annual reconciliation and no hidden offseason growth");


{
 const s=delegationFixture();E.takeClub(s,"a");s.clubs.a.finance.cash=1000000;
 E.simulateSeason(s);const prior=JSON.stringify(s.owner.departmentReports[0]),year=s.year;
 E.nextSeason(s);assert.equal(s.year,year+1);assert(E.agmStatus(s).pending);
 const t=E.agmStatus(s).meeting.transition;assert.equal(t.before.supporters,t.after.supporters);assert.equal(t.after.cash,s.clubs.a.finance.cash);assert.equal(JSON.stringify(s.owner.departmentReports[0]),prior);
 const reserve=E.reserveFor(s.clubs.a);
 E.approveAGM(s,{mode:"infrastructure",reserve,technical:true,infrastructure:true,strategy:"homegrown"});
 assert(!E.agmStatus(s).pending);assert.equal(s.owner.recruitmentPolicy,"youth");assert(s.owner.delegate);
 assert(E.capitalAllowance(s,s.clubs.a,"technical")<E.capitalAllowance(s,s.clubs.a,"infrastructure"));
 assert.equal(s.owner.agmArchive[0].year,s.year);E.step(s);assert(E.integrity(s).ok);
}
console.log("PASS: AGM transition reconciliation, binding capital priority and delegated mandates");


{
 const s=delegationFixture(),c=s.clubs.a;E.takeClub(s,"a");c.finance.cash=100000;c.finance.overheadRate=.65;
 const before=E.financeForecast(s),personal=s.owner.personal;
 E.setDepartmentAuthority(s,"finance","delegate");E.updateFinance(s);
 assert(c.finance.efficiency>0);assert(E.financeForecast(s).annualOperating>before.annualOperating);assert.equal(s.owner.personal,personal);
 assert(E.annualDepartmentReport(s).finance.actions.some(x=>x.kind==="saving"));
 const x=delegationFixture();E.takeClub(x,"a");x.clubs.a.finance.cash=0;x.clubs.a.finance.overheadRate=.23;
 E.setDepartmentAuthority(x,"finance","delegate");E.updateFinance(x);
 const p=E.departmentStatus(x).finance.proposal;assert(p);assert.equal(x.owner.personal,personal);
 if(p.kind==="capital"){assert.equal(p.status,"ready");E.decideFinance(x,"approve");assert(x.owner.personal<personal);}
 assert(E.integrity(s).ok);
}
console.log("PASS: finance director implements savings, updates forecast and preserves owner consent for capital");


{
 const s=delegationFixture(),c=s.clubs.a;E.takeClub(s,"a");c.finance.cash=1000000;
 const core=c.players[0],surplus=c.players[2];core.rating=35;core.contractEnd=s.year+1;surplus.age=30;surplus.rating=30;surplus.contractEnd=s.year+1;
 E.setRecruitmentAuthority(s,true);const before=core.contractEnd;
 E.updateContracts(s,true);assert(core.contractEnd>before);assert.equal(E.contractPlan(s).records.find(x=>x.id===core.id).status,"renewed");
 assert.equal(E.contractPlan(s).records.find(x=>x.id===surplus.id).status,"release");assert.equal(surplus.contractEnd,before);
 const count=s.owner.departmentSeason.counts["technical:contract-renewed"];E.updateContracts(s,true);assert.equal(s.owner.departmentSeason.counts["technical:contract-renewed"],count);
 E.simulateSeason(s);assert(s.owner.departmentReports[0].technical.contracts.records.some(x=>x.id===core.id&&x.status==="renewed"));
 assert(E.integrity(s).ok);
}
console.log("PASS: proactive delegated retention, planned non-renewal and no duplicate renewal events");


{
 const s=delegationFixture(),c=s.clubs.a;E.takeClub(s,"a");c.finance.cash=1000000;
 const before=E.squadPlan(s);
 for(const p of c.players.filter(p=>p.pos==="FW")){p.age=36;p.contractEnd=s.year+1;}
 const after=E.squadPlan(s),fw=after.positions.find(x=>x.pos==="FW");
 assert.equal(fw.projected,0);assert(fw.succession>0);assert.equal(after.priority,"FW");
 E.updateSquadPlan(s,true);const events=s.owner.departmentSeason.counts["technical:squad-plan"];E.updateSquadPlan(s,true);assert.equal(s.owner.departmentSeason.counts["technical:squad-plan"],events);
 E.updateRecruitment(s,true);assert.equal(E.recruitmentDesk(s).brief.pos,"FW");
 assert.equal(E.annualDepartmentReport(s).technical.squadPlan.priority,"FW");
 assert(E.integrity(s).ok);
}
console.log("PASS: succession risk changes recruitment priority and report; unchanged plan does not spam updates");


{
 const s=delegationFixture(),c=s.clubs.a;E.takeClub(s,"a");c.finance.cash=1000000;
 E.updatePathways(s,true);const initial=E.pathwayStatus(s);assert(initial.plans.length>0);assert(initial.plans.every(p=>p.target>0&&!Object.hasOwn(p,"potential")));
 const p=c.players.find(p=>p.id===initial.plans[0].id),x=s.owner.pathways.plans[p.id];p.injury=2;const weeks=x.trainingWeeks;E.trainPathways(s);assert.equal(x.trainingWeeks,weeks);p.injury=0;
 E.step(s);for(let i=0;i<8;i++)E.step(s);
 const active=E.pathwayStatus(s);assert(active.plans.some(p=>p.minutes>0));assert(active.plans.some(p=>p.trainingWeeks>0));
 assert(E.lineup(c).every(p=>p.injury<=0&&p.ban<=0));
 E.simulateSeason(s);assert(s.owner.departmentReports[0].technical.pathways.plans.length>0);
 if(!s.owner.ended){E.nextSeason(s);assert.equal(E.pathwayStatus(s).plans.length,0);assert(!c.pathwaySelection);}
 assert(E.integrity(s).ok);
}
console.log("PASS: individual pathway targets, real match minutes, injury-aware training, annual report and seasonal reset");


{
 const s=delegationFixture(),c=s.clubs.a;E.takeClub(s,"a");c.finance.cash=1000000;
 for(const p of c.players){p.rating=48;p.peakReputation=48;p.age=27;}
 const p=c.players.find(p=>p.pos==="FW");p.age=20;p.rating=40;p.peakReputation=40;p.academyClub=c.id;p.contractEnd=s.year+4;
 c.players.push({...c.players.find(x=>x.pos==="GK"),id:"extra-loan-fixture",name:"Extra goalkeeper",age:28});
 for(const h of Object.values(s.clubs).filter(h=>h!==c)){h.finance.cash=100000;h.finance.revenue=100000;h.reputation=45;}
 E.updatePathways(s,true);E.updateLoans(s,true);
 const proposal=E.loanStatus(s).proposals.find(x=>x.id===p.id);assert.equal(proposal.status,"ready");
 const original=p.wage,contract=p.contractEnd;E.decideLoan(s,p.id,"approve");E.step(s);
 const loan=E.loanStatus(s).active.find(x=>x.id===p.id);assert(loan);assert.equal(loan.parentWage+loan.hostWage,original);assert.equal(c.loanWages[p.id],loan.parentWage);
 assert(!c.players.some(x=>x.id===p.id));assert.equal(s.clubs[loan.host].players.filter(x=>x.id===p.id).length,1);
 assert.equal(E.quote(s,p.id).available,false);assert.equal(p.contractEnd,contract);
 E.simulateSeason(s);const active=E.loanStatus(s).active.find(x=>x.id===p.id);assert(active.minutes>0);
 assert(s.owner.departmentReports[0].technical.loans.active.some(x=>x.id===p.id&&x.minutes>0));
 E.nextSeason(s);assert(c.players.includes(p));assert.equal(p.wage,original);assert.equal(p.contractEnd,contract);assert(!p.loan);assert(!c.loanWages[p.id]);assert.equal(E.loanStatus(s).history[0].minutes,active.minutes);assert(E.integrity(s).ok);
 console.log("PASS: loan consent, actual host minutes, split wages, retained contract and unique identity on return ("+active.minutes+" minutes)");
}


{
 const s=delegationFixture(),c=s.clubs.a;E.takeClub(s,"a");c.finance.cash=1000000;s.owner.sporting.roles.coach.rankTarget=1;
 const row=s.tables[c.league][c.id];row.p=4;row.pts=0;for(const other of Object.values(s.tables[c.league]))if(other!==row){other.p=4;other.pts=9;}
 s.week=8;E.updateSportingReviews(s);
 const first=E.sportingStatus(s).reviews.find(x=>x.role==="coach");assert.equal(first.score,0);assert.equal(first.poor,1);
 s.week=16;E.updateSportingReviews(s);assert.equal(E.sportingStatus(s).reviews.find(x=>x.role==="coach").poor,1);
 row.p=5;s.week=24;E.updateSportingReviews(s);
 const second=E.sportingStatus(s).reviews.find(x=>x.role==="coach");assert.equal(second.recommendation,"Owner review required");
 E.decideSportingReview(s,"coach","retain");assert.equal(E.sportingStatus(s).reviews.find(x=>x.role==="coach").recommendation,"Improvement period");
 const candidate=E.coachMarket(s)[0];E.hireCoach(s,candidate.id);
 const fresh=E.sportingStatus(s).reviews.find(x=>x.role==="coach");assert.equal(fresh.games,0);assert.equal(fresh.score,null);assert.equal(fresh.id,candidate.id);
}
console.log("PASS: repeated poor performance, no duplicate evidence, owner mandate and new staff baseline");


{
 const s=delegationFixture(),c=s.clubs.a;E.takeClub(s,"a");c.finance.cash=1000000;E.setRecruitmentAuthority(s,true);E.setRecruitmentPolicy(s,"youth");
 for(const p of c.players.filter(p=>p.pos==="DF")){p.age=35;p.contractEnd=s.year+1;}
 for(const p of c.players.filter(p=>p.pos==="FW"))p.injury=5;
 s.week=8;E.updateSportingMeeting(s,true);const m=E.sportingMeetingStatus(s).current;
 assert.equal(m.status,"pending");assert.equal(m.coachAsk.pos,"FW");assert.equal(m.tdAsk.pos,"DF");
 const d=E.recruitmentDesk(s);d.brief=null;d.next=0;E.updateRecruitment(s,true);assert(!["DF","FW"].includes(d.brief.pos));
 E.decideSportingMeeting(s,"coach");assert.equal(m.status,"agreed");assert.equal(m.pos,"FW");d.brief=null;d.next=0;E.updateRecruitment(s,true);assert.equal(d.brief.pos,"FW");
 assert.equal(E.annualDepartmentReport(s).technical.meetings.current.choice,"coach");
}
console.log("PASS: conflicting sporting priorities block automatic scouting and owner decision changes recruitment");


{
 const s=delegationFixture(),c=s.clubs.a;E.takeClub(s,"a");c.finance.cash=1000000;
 const director=E.departmentStatus(s).commercial.person;
 Object.assign(director,{quality:90,philosophy:"Partnerships",skills:{sales:95,negotiation:95,relationships:95}});
 const revenue=E.clubBudget(s).revenue,cash=c.finance.cash;
 E.updateCommercial(s);assert.equal(E.clubBudget(s).revenue,revenue);assert.equal(c.finance.cash,cash);
 E.setDepartmentAuthority(s,"commercial","delegate");s.week=2;E.updateCommercial(s);
 assert.equal(E.commercialStatus(s).proposal.status,"signed");assert.equal(E.clubBudget(s).revenue,revenue);assert.equal(c.finance.cash,cash);
 s.week=0;E.simulateSeason(s);const report=s.owner.departmentReports[0].commercial;assert(report.received>0);assert.equal(report.history.length,2);
 const expected=report.contracts.reduce((n,x)=>n+x.renewal.annual,0);
 E.nextSeason(s);assert.equal(E.commercialStatus(s).annual,expected);assert.equal(E.commercialStatus(s).received,0);assert(E.integrity(s).ok);
 E.approveAGM(s,{commercial:false});assert.equal(E.departmentStatus(s).commercial.authority,"ask");
 const x=delegationFixture();E.takeClub(x,"a");const p=E.departmentStatus(x).commercial.person;Object.assign(p,{quality:90,philosophy:"Growth",skills:{sales:95,negotiation:95,relationships:95}});E.setDepartmentAuthority(x,"commercial","delegate");E.updateCommercial(x);x.week=2;E.updateCommercial(x);assert.equal(E.commercialStatus(x).proposal.status,"ready");assert(E.commercialStatus(x).proposal.exclusive);
}
console.log("PASS: sponsor baseline replacement, delegated renewals, no early cash, rollover and exclusive owner consent");


{
 const s=delegationFixture(),c=s.clubs.a;E.takeClub(s,"a");c.finance.cash=1000000;c.supporters=600;
 const opts=E.ticketingOptions(s),a=opts[0],b=opts[1],p=opts[2];assert(a.crowd>b.crowd&&b.crowd>p.crowd);assert(a.tickets>p.tickets);
 E.decideTicketing(s,"accessible");assert.equal(E.ticketingStatus(s).price,4.25);
 E.step(s);for(let i=0;i<8;i++)E.step(s);assert(c.fans.homeGames>0);
 const old=E.ticketingStatus(s);E.decideTicketing(s,"premium");const next=E.ticketingStatus(s);
 assert.equal(next.price,5.75);assert.equal(next.seasonPrice,old.seasonPrice);assert.equal(next.tickets,old.tickets);assert.equal(next.gate,old.gate);
 E.simulateSeason(s);assert.equal(s.owner.departmentReports[0].commercial.ticketing.gate,c.fans.gate);assert(E.integrity(s).ok);
 const x=delegationFixture();E.takeClub(x,"a");x.clubs.a.supporters=600;E.departmentStatus(x).commercial.person.philosophy="Community";E.setDepartmentAuthority(x,"commercial","delegate");E.updateTicketing(x,true);assert.equal(E.ticketingStatus(x).policy,"accessible");
}
console.log("PASS: ticket elasticity, delegated access policy, season ticket protection and gate ledger");
{
 // Het Bestuur: the majority decides, decisions execute in the engine, promises have memory, the season ends in an election.
 const B=require("./board.js"),s=E.create(data,2026),id=data.clubs.find(c=>c.country==="NLD"&&c.tier===1&&!c.reserve).id;
 const b=B.newGame(s,id,11);assert.equal(b.members.length,4);assert.equal(b.phase,"lobby");assert(b.agenda.length>=2&&b.agenda.length<=4);
 assert.equal(new Set(b.members.map(m=>m.name)).size,4);assert(b.agenda.every(it=>it.title&&it.id&&it.proposer));
 assert.throws(()=>B.hold(s),/Kies eerst/);
 B.talk(s,b.members[0].id);assert.equal(b.actions,B.ACTIONS_PER_MEETING-1);assert(Object.keys(b.intel[b.members[0].id]).length===b.agenda.length);
 let broke=false,executedCash=false;
 while(b.phase!=="end"){
  if(b.phase==="alv"){B.election(s);break;}
  // Break a promise once and check that the member remembers it.
  for(const it of b.agenda)B.setVote(s,it.id,"yes");
  const p=!broke&&b.promises.find(p=>!p.done&&p.itemId&&b.agenda.some(it=>it.id===p.itemId));
  if(p){B.setVote(s,p.itemId,p.side==="yes"?"no":"yes");}
  const trustBefore=p?b.members.find(m=>m.id===p.mid).trust:0,cashBefore=s.clubs[id].finance.cash;
  const r=B.hold(s);
  for(const x of r){assert.equal(x.passed,x.yes>=3);if(!x.passed)assert(!x.executed);}
  if(r.some(x=>x.executed&&["sell","buy","dividend","sponsor","takeover","project","coach"].includes(x.kind))){assert.notEqual(s.clubs[id].finance.cash,cashBefore);executedCash=true;}
  for(const x of b.pending.filter(x=>x.kind==="sell"))assert(!s.clubs[id].players.some(pl=>pl.id===x.data.id)&&s.clubs[x.data.to].players.some(pl=>pl.id===x.data.id));
  for(const x of b.pending.filter(x=>x.kind==="buy"))assert(s.clubs[id].players.some(pl=>pl.id===x.data.id));
  if(p){broke=true;assert(b.members.find(m=>m.id===p.mid).trust<=trustBefore-20);}
  if(b.phase==="end")break;
  const before=s.week;B.play(s);assert(s.week>before||s.phase==="complete"||b.phase==="end");
 }
 assert.equal(b.phase,"end");assert(b.ended.reason);assert(executedCash);
 if(b.ended.reason==="elected"||b.ended.reason==="lost"){assert(s.phase==="complete");assert.equal(b.election.goals.length,4);assert(b.election.total>=0&&b.election.total<=100);}
 assert(E.integrity(s).ok);
}
console.log("PASS: Het Bestuur board votes execute in the engine, broken promises cost trust and the season ends in a chairman election");
