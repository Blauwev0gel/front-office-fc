"use strict";
const assert=require("node:assert/strict"),W=require("../engine/world.cjs"),E=require("../engine/engine.js"),fixture=require("./fixture.cjs"),fs=require("node:fs"),vm=require("node:vm");
for(const path of ["engine/engine.js","engine/world.cjs","game/app.js","play/engine.js","play/world.js","play/app.js"])new vm.Script(fs.readFileSync(path,"utf8"),{filename:path});
for(const [a,b] of [["engine/engine.js","play/engine.js"],["engine/world.cjs","play/world.js"],["game/app.js","play/app.js"],["game/index.html","play/index.html"]])assert.equal(fs.readFileSync(a,"utf8"),fs.readFileSync(b,"utf8"));
let g=W.start(fixture(),"a",17);
let s=g.world,c=s.clubs.a;
E.updatePathways(s,true);
let v=W.president(g);
assert.ok(v.development.players.length>0);
assert.ok(v.development.nextFixture);
const id=v.development.players[0].id;
g=W.decide(g,{type:"follow-player",id});
assert.ok(W.president(W.load(JSON.stringify(g))).development.followed.includes(id));
const original=JSON.stringify(g);W.president(g);assert.equal(JSON.stringify(g),original);
g=W.decide(g,{type:"follow-player",id});assert.ok(!W.president(g).development.followed.includes(id));
// Controlled review case: synthetic staff plan, a fit comparable player with
// no observed minutes, and a played-games count sufficient to be behind target.
// This isolates review mechanics; it is not a natural career trajectory.
s=g.world;c=s.clubs.a;E.updatePathways(s,true);
const p=c.players.find(p=>s.owner.pathways.plans[p.id]);
assert.ok(p);const plan=s.owner.pathways.plans[p.id];const peers=c.players.filter(q=>q.pos===p.pos);
p.rating=Math.max(...peers.map(q=>q.rating));p.fitness=100;p.injury=0;p.ban=0;
plan.startGames=-4;plan.games=4;plan.target=360;plan.startMinutes=0;
s.owner.sportingMeeting={current:null,history:[],next:0};
assert.equal(E.pathwayStatus(s).plans.find(q=>q.id===p.id).status,"Behind target");
const cash=c.finance.cash,week=s.week;
const declined=W.decide(g,{type:"development-review",id:p.id});
assert.equal(declined.world.owner.developmentReviews[p.id].status,"active");
assert.equal(declined.world.clubs.a.finance.cash,cash);assert.equal(declined.world.week,week);
assert.equal(declined.world.clubs.a.developmentTrial.id,p.id);
assert.throws(()=>W.decide(declined,{type:"development-review",id:p.id}));
let saved=W.load(JSON.stringify(declined));assert.equal(W.president(saved).development.reviews[0].status,"active");
saved.world.week=week+4;E.updateDevelopmentReviews(saved.world);
assert.equal(saved.world.owner.developmentReviews[p.id].status,"completed");assert.ok(!saved.world.clubs.a.developmentTrial);
assert.match(saved.world.owner.developmentReviews[p.id].outcome,/additional observed senior minutes/);
console.log("Development Centre syntax, build parity, follow persistence and controlled review checks passed");
