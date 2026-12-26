"use strict";
const assert=require("node:assert/strict"),W=require("../engine/world.cjs"),fixture=require("./fixture.cjs");
let g=W.start(fixture(),"a",17),c=g.world.clubs.a;
assert.equal(c.academyProgramme.players.length,18);
assert.equal(g.world.academyLeague.fixtures.length,18);
const id=c.academyProgramme.players[0].id;
assert.ok(!c.players.some(q=>q.id===id));
const baseline=JSON.stringify(g);
assert.equal(W.president(g).academy.players.length,18);assert.equal(JSON.stringify(g),baseline);
g=W.decide(g,{type:"follow-player",id});
assert.ok(W.president(W.load(JSON.stringify(g))).development.followed.includes(id));
const b=W.decide(g,{type:"academy-policy",focus:"technical"});
assert.equal(b.world.clubs.a.academyProgramme.focus,"technical");assert.equal(g.world.clubs.a.academyProgramme.focus,"balanced");
let x=g,y=b;
for(let n=0;n<14;n++){x=W.advance(x);y=W.advance(y);}
assert.ok(x.world.academyLeague.results.length>0);
assert.equal(x.world.clubs.a.academyProgramme.paid,x.world.week*75);
assert.equal(x.world.clubs.a.academyProgramme.sessions,x.world.week*2);
assert.ok(x.world.clubs.a.academyProgramme.players.some(p=>p.academyHistory.some(h=>h.type==="match")));
assert.notDeepEqual(x.world.clubs.a.academyProgramme.players.map(p=>p.skills),y.world.clubs.a.academyProgramme.players.map(p=>p.skills));
assert.ok(W.president(x).academy.results.length);
assert.ok(W.president(x).academy.stories.some(r=>r.key==="fixture"));
assert.ok(!JSON.stringify(W.president(x).academy.players).includes('"changes"'));
assert.equal(Object.values(x.world.academyLeague.table).reduce((n,r)=>n+r.gf-r.ga,0),0);
const pre=x.world.clubs.a.academyProgramme.players.filter(p=>p.age===17).map(p=>p.id);
while(x.world.phase!=="complete"&&!x.world.owner.ended)x=W.advance(x);
if(!x.world.owner.ended){x=W.newSeason(x);const c=x.world.clubs.a;assert.equal(c.academyProgramme.players.length,18);for(const id of pre)assert.ok(c.players.some(p=>p.id===id)||x.world.freeAgents.some(p=>p.id===id));W.validate(x);}
console.log("Academy: registration, shared matches, policy effects, expenses, persistence and rollover checks passed");
