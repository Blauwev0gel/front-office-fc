"use strict";
// Club operations layer (engine/club.cjs) on the real English pyramid, 1874 Northwich.
const assert=require("node:assert/strict"),path=require("node:path");
const E=require("../engine/engine.js"),W=require("../engine/world.cjs"),C=require("../engine/club.cjs");
const data=require(path.join(__dirname,"..","play","england.json"));
const id=data.clubs.find(c=>c.name==="1874 Northwich").id;
const fresh=()=>C.newGame(data,id,17);
const club=g=>g.world.clubs[g.world.owner.club];

// Engine change: the chairman is not limited to two projects; AI clubs and staff quotes are.
{
  const g=fresh(),s=g.world,c=club(g);c.finance.cash=200000;
  E.invest(s,"training");E.invest(s,"medical");E.invest(s,"community");
  assert.equal(c.projects.length,3,"chairman starts a third facility project");
  assert.equal(E.projectQuote(c,"academy").available,false,"default quotes keep the cap of two");
  assert.equal(E.projectQuote(c,"academy",Infinity).available,true);
  assert.equal(E.estateQuote(s,c,"roof",0).available,true,"stand work for the chairman is not capped");
  const ai=Object.values(s.clubs).find(x=>x.id!==c.id&&x.league===c.league);ai.projects=[{type:"training"},{type:"medical"}];
  assert.equal(E.estateQuote(s,ai,"roof",0).available,false,"AI clubs keep two concurrent projects");
  assert.equal(typeof E.shiftConfidence,"function");assert.equal(typeof E.endTenure,"function");
  W.validate(g);
}
// Setup, one world, one clock: the daily summer steps the engine every day.
{
  const g=fresh(),s=g.world,o=s.ops;
  assert.equal(o.date,E.calendarNow(s));assert.equal(E.departmentStatus(s).infrastructure.authority,"ask");
  const seq=g.sequence;C.tick(g);assert.equal(g.sequence,seq+1,"one engine step on a summer day");assert.equal(o.date,E.calendarNow(s));
  W.validate(g);
}
// Determinism: same seed, same actions, same world.
{
  const run=()=>{const g=fresh();C.act(g,{type:"build",asset:"bar"});for(let i=0;i<70;i++)C.tick(g);return JSON.stringify(g.world.ops.ledger)+club(g).finance.cash;};
  assert.equal(run(),run());
}
// Building: paid as the work goes on, opens, raises the service; cash goes into the one ledger.
{
  const g=fresh(),s=g.world,c=club(g);c.finance.cash=100000;const start=c.finance.cash;
  const p=C.act(g,{type:"build",asset:"bar"});assert.equal(p.days,28);
  C.act(g,{type:"build",asset:"kiosk"});C.act(g,{type:"build",asset:"shop"});
  assert.equal(s.ops.projects.length,3,"no cap on club projects");
  assert.throws(()=>C.act(g,{type:"build",asset:"bar"}),/already/);
  const m=C.money(g);assert.equal(m.committed,9000+7000+2500);
  C.tick(g);assert(c.finance.cash<start,"first day's instalments paid from cash");
  for(let i=0;i<29;i++)C.tick(g);
  assert.equal(s.ops.assets.bar.level,1,"bar opened");assert.equal(s.ops.assets.shop.level,1);
  assert(s.ops.news.some(n=>n.title==="Opened: Clubhouse bar"));
  assert(s.ops.trustLog.some(t=>/Opened/.test(t.reason)),"opening moves members' trust");
  W.validate(g);
}
// Money runs out: work stops, it is not refused up front.
{
  const g=fresh(),c=club(g);C.act(g,{type:"build",asset:"floodlights"});c.finance.cash=100;C.tick(g);
  const p=g.world.ops.projects[0];assert.equal(p.status,"paused");assert(g.world.ops.news.some(n=>/Work stopped/.test(n.title)&&n.pause));
}
// The bank refuses what the club cannot service; a grant is contingent until decided.
{
  const g=fresh();assert.throws(()=>C.act(g,{type:"build",asset:"pitch",level:2,funding:"loan"}),/bank says no/);
  C.act(g,{type:"build",asset:"pitch",funding:"grant"});const m=C.money(g);assert.equal(m.contingent,390000);assert.equal(m.committed,0);
  for(let i=0;i<29;i++)C.tick(g);const gr=g.world.ops.grants[0];assert.notEqual(gr.status,"pending");
  if(gr.status==="approved")assert.equal(C.money(g).restricted>0,true);
}
// A home match: the gate comes from the engine; the ledger adds the rest and traces it.
{
  const g=fresh(),s=g.world,c=club(g);let guard=0;
  while(!s.ops.ledger.some(x=>!x.week)&&guard++<160)C.tick(g);
  const m=s.ops.ledger.find(x=>!x.week);assert(m,"a home league match was played");
  assert.equal(m.lines[0].value,c.fans.last.gate);assert.equal(m.attendance,c.fans.last.attendance);
  const need=C.needs(g,m.attendance);assert.equal(m.volunteers.need,need.total);
  assert(s.ops.news.some(n=>n.kind==="match"&&n.title.startsWith("Home:")));
  W.validate(g);
}
// Policies leave a trail in identity; answering a question resolves it.
{
  const g=fresh(),s=g.world;C.act(g,{type:"policy",key:"pitch",value:"rental"});C.act(g,{type:"policy",key:"bar",value:"high"});
  assert.equal(s.ops.identity.commercial,2);
  let guard=0;while(!s.ops.pending.length&&guard++<60)C.tick(g);
  const q=s.ops.pending[0];assert(q,"someone addresses the chairman");C.answer(g,q.id,q.choices[q.choices.length-1].key);
  assert(!s.ops.pending.includes(q));
}
// Previews: computed on a temporary change that is undone; advice points at real fixes.
{
  const g=fresh(),s=g.world,before=JSON.stringify(s.ops);
  const p=C.preview(g,{type:"build",asset:"bar",level:1});
  assert.equal(JSON.stringify(s.ops),before,"a preview leaves the world unchanged");
  assert(p.chips.some(c=>/per home match/.test(c.text)&&c.good),"the bar upgrade shows its matchday gain");
  assert.equal(p.cost,9000);assert(p.payback>0);
  for(const o of [{type:"policy",key:"pitch",value:"rental"},{type:"hire",role:"barManager"},{type:"thanks"},{type:"shares"},{type:"facility",key:"training"},{type:"stand",kind:"roof",index:0}])assert(C.preview(g,o)?.chips.length,"preview for "+o.type);
  assert.equal(JSON.stringify(s.ops),before);
  const adv=C.advice(g);assert(adv.some(a=>a.key==="bar"&&a.act?.asset==="bar"),"advice names the bar as the bottleneck");
  const n=C.view(g).next;assert(n&&n.opponent&&n.days>=0,"the next match is known");
}
// v3: twelve departments, staffing that reaches the engine, women and girls, the inbox.
{
  const g=fresh(),s=g.world,c=s.clubs[s.owner.club];
  const deps=C.departments(g);
  assert.equal(deps.length,12,"twelve departments");
  assert.deepEqual(deps.map(d=>d.key).sort(),Object.keys(C.DEPTS).sort());
  assert(deps.every(d=>d.head.name&&d.level===0),"every department has a head and starts with volunteers");
  assert.equal(s.owner.departments.technical.authority,"ask","the technical director asks before signings");
  // A preview of staffing changes nothing.
  const before=JSON.stringify(s.ops),med0=c.staff.medical;
  const pv=C.preview(g,{type:"staffing",dept:"medical",level:1});
  assert.equal(JSON.stringify(s.ops),before,"a staffing preview leaves the world unchanged");
  assert(pv.chips.some(x=>/Medical quality/.test(x.text)),"the preview shows the engine's medical quality");
  // Hiring: an advert now, the person starts ten days later and the engine's staff quality rises.
  s.clubs[s.owner.club].finance.cash=100000;
  C.act(g,{type:"staffing",dept:"medical",level:1});
  assert.equal(c.staff.medical,med0,"nothing changes before the start date");
  for(let i=0;i<10;i++)C.tick(g);
  assert.equal(s.ops.depts.medical.level,1);assert.equal(c.staff.medical,med0+5,"a part-time physio raises medical quality by 5");
  C.act(g,{type:"staffing",dept:"medical",level:0});assert.equal(c.staff.medical,med0,"cutting back removes exactly what was added");
  // Women and girls: a team needs pitch hours; what the pitch cannot give is hired.
  const w0=C.womenWeek(g);C.act(g,{type:"team",team:"girls"});const w1=C.womenWeek(g);
  assert.equal(w1.teams,w0.teams+1);assert.equal(w1.demand,w0.demand+2,"a girls' team needs two pitch hours");
  assert.throws(()=>{C.act(g,{type:"team",team:"girls"});},/teams/,"a volunteer organiser runs two teams; more staff first");
  // v2's bar manager is commercial staffing now.
  C.act(g,{type:"hire",role:"barManager"});for(let i=0;i<10;i++)C.tick(g);assert.equal(s.ops.depts.commercial.level,1);
  // The inbox carries the engine's own desk; an answer goes through world.apply.
  const g2=fresh(),ib=C.inbox(g2),amb=ib.needs.find(x=>x.id==="desk:ambition");
  assert(amb&&amb.options.length>=2,"the board's season target arrives in the inbox");
  const seq=g2.sequence;C.respond(g2,amb.options[0].run);assert(g2.sequence>seq,"the answer is recorded as an engine decision");
  assert(!C.inbox(g2).needs.some(x=>x.id==="desk:ambition"),"an answered matter leaves the inbox");
  const lp=C.growthLoop(g2);assert.equal(lp.nodes.length,6);assert(lp.tip);
  for(let i=0;i<30;i++)C.tick(g2);
  assert(C.inbox(g2).feed.some(f=>f.kind==="digest"),"heads of department send a monthly report");
  for(const k of ["technical","firstteam","youth","scouting","commercial","members","finance"])assert(C.deptDetail(g2,k),"detail for "+k);
  // The technical room reads the engine squad: an XI of eleven, four lines, contracts by year.
  const T=C.technicalRoom(g2);
  assert.equal(T.lines.reduce((n,l)=>n+l.starters.length,0),11,"the room shows the eleven the coach picks");
  assert.deepEqual(T.lines.map(l=>l.pos),["GK","DF","MF","FW"]);
  for(const l of T.lines)assert(l.rank>=1&&l.avg>0,"each line is ranked against the league");
  const squadIds=new Set(T.lines.flatMap(l=>l.starters.concat(l.bench).map(p=>p.id)));
  assert.equal(T.timeline.reduce((n,y)=>n+y.players.length,0),squadIds.size,"every player appears once on the contract timeline");
  assert(T.td.name&&T.policies.length>=5,"the director and the five club directions are shown");
}

// Three chairmen over two seasons: the absent one is voted out, the steward is clearly ahead.
function play(bot){
  const g=fresh(),s=g.world;const tryA=a=>{try{a.type==="facility"?C.startFacility(g,a.key):C.act(g,a);}catch(e){}};
  let guard=0;
  while(!s.owner.ended&&(s.ops.seasons||[]).length<2&&guard++<900){
    C.tick(g);const o=s.ops;
    for(const p of o.pending.slice()){if(bot==="absent")continue;const pick=bot==="steward"?{volunteers:"evening","grant-offer":"apply",benefactor:"decline",proposal:"decline"}[p.kind]:{volunteers:"carry","grant-offer":"later",benefactor:"put",proposal:"approve"}[p.kind];try{C.answer(g,p.id,pick||p.choices[0].key);}catch(e){}}
    const m=C.money(g),room=n=>m.free-m.reserve>n;
    if(bot==="steward"){
      if(o.day===1){tryA({type:"build",asset:"bar"});tryA({type:"shares"});}
      if(o.day%120===60)tryA({type:"shares"});
      if(o.day%7===0){for(const a of ["kiosk","turnstiles","bar","hall","shop","solar"]){const q=C.quote(g,a);if(q&&!q.max&&!q.active&&room(q.cost)){tryA({type:"build",asset:a});break;}}
        if(room(6000))tryA({type:"facility",key:"training"});if(room(3000))tryA({type:"facility",key:"community"});
        for(const x of C.view(g).assets)if(x.condition<50&&!x.project&&room(x.refurb.cost))tryA({type:"build",asset:x.key,refurb:true});}
    }
    if(bot==="dictator"){
      if(o.day===1){tryA({type:"policy",key:"pitch",value:"rental"});tryA({type:"policy",key:"bar",value:"high"});tryA({type:"ticketing",key:"premium"});tryA({type:"policy",key:"upkeep",value:"patch"});}
      if(o.day%10===0)for(const a of ["bar","hall","floodlights","shop"])tryA({type:"build",asset:a,funding:"loan"});
    }
  }
  W.validate(g);
  return {ended:s.owner.ended,trust:s.owner.confidence,seasons:s.ops.seasons||[],members:s.ops.members.count};
}
const absent=play("absent"),steward=play("steward"),dictator=play("dictator");
console.log("absent",absent.ended?.reason,"| steward trust",steward.trust,"| dictator trust",Math.round(dictator.trust),"members",dictator.members);
assert(absent.ended&&/AGM|meeting|confidence/.test(absent.ended.reason),"the absent chairman is voted out within two seasons");
assert(!steward.ended,"the steward survives two seasons");
assert(steward.seasons.every(x=>x.election?.elected),"the steward is re-elected each summer");
assert(steward.trust>dictator.trust+15,"the steward clearly beats the dictator on trust");
assert(dictator.members<steward.members,"the dictator loses members");
console.log("club.test: ok");
