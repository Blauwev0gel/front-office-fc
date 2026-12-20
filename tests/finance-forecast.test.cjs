"use strict";
// clubBudget exposes its week-by-week cash path: the same projection that yields
// minimumCash and endCash, now as a series the club layer can draw and extend.
const assert=require("node:assert/strict"),path=require("node:path");
const E=require("../engine/engine.js"),C=require("../engine/club.cjs");
const data=require(path.join(__dirname,"..","play","england.json"));
const g=C.newGame(data,data.clubs.find(c=>c.name==="1874 Northwich").id,17),s=g.world;
const b=E.clubBudget(s);
assert.ok(Array.isArray(b.series)&&b.series.length>0,"series present");
assert.equal(Math.min(s.clubs[s.owner.club].finance.cash,...b.series.map(x=>x.cash)),b.minimumCash,"lowest point of the series is minimumCash");
assert.ok(b.series.some(x=>x.home>0),"home games are placed in weeks");
assert.equal(b.series.reduce((n,x)=>n+x.home,0)*b.perGate>0,true);
console.log("finance-forecast ok");
