"use strict";
// Fixed inputs only. Does not play matches or advance the calendar.
const assert=require("node:assert/strict");
const E=require("../engine/engine.js"),C=require("../engine/club.cjs");
const school={id:9,key:"schools",invites:80,priceShare:.5,results:[],factor:1};
const sold=E.outreachGate(school,500,500,10);
assert.deepEqual(sold,{id:9,added:0,gate:0,turnedAway:80});
const partial=E.outreachGate(school,500,470,10);
assert.deepEqual(partial,{id:9,added:30,gate:150,turnedAway:50});
assert.equal(E.outreachGate({...school,results:[1,2,3]},500,300,10),null);
assert.equal(E.outreachGate(null,500,300,10),null);
const result=(plan,gate,service)=>C.audienceResult(plan,gate,500,service,70,2);
assert.equal(result(school,sold,1).joined,0);
assert.equal(result(school,partial,0).retained,0);
assert.ok(result(school,partial,1).retained>result(school,partial,.5).retained);
const desk={...school,key:"members",invites:0};
assert.ok(result(desk,sold,1).joined>result({...desk,factor:.5},sold,1).joined);
const coach={...school,key:"regional",priceShare:1};
assert.equal(E.outreachGate(coach,500,470,10).gate,300);
const market=(regional,reach,rep)=>E.audienceMarket({owner:{club:"c"},clubs:{c:{reputation:rep}},
 ops:{media:{reach},audienceGates:[{regional}]}}).premium;
assert.equal(market(99,10000,49),0);
assert.equal(market(100,1999,49),0);
assert.equal(market(100,2000,49),4);
assert.equal(market(300,10000,48),4);
assert.equal(market(300,10000,49),8);
console.log("Audience checks passed");
