// The TD's spending room: the summer cash trough must stay above the base safety reserve,
// and the strategy's extra cushion is a season-end floor. Before this change a strategy whose
// cushion exceeded the summer trough froze all signings and building for a season that ended in profit.
const C=require('../engine/club.cjs'),E=require('../engine/engine.js'),W=require('../engine/world.cjs'),assert=require('node:assert/strict'),fixture=require('./fixture.cjs');
const data=fixture(),g=C.newGame(data,data.clubs[0].id);C.govView(g);const s=g.world,c=s.clubs[data.clubs[0].id];
W.apply(g,{type:"strategy",key:"talent"});
const b=E.clubBudget(s),base=Math.max(s.owner.reserve||0,E.reserveFor?E.reserveFor(c):0);
assert.ok(b.reserve>=base,"strategy reserve is at least the base reserve");
assert.equal(b.available,Math.max(0,Math.min(b.troughRoom,b.endRoom)),"available is the tighter of trough and season-end room");
assert.ok(b.troughWeeks>=1);
console.log("budget trough: 3 checks passed");
