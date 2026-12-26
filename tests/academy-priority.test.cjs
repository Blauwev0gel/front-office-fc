"use strict";
const assert=require("node:assert/strict");
const E=require("../engine/engine.js");
const players="GK GK DF DF DF DF DF DF MF MF MF MF MF MF FW FW FW FW".split(" ").map(pos=>({pos}));
for(const pos of ["GK","DF","MF","FW"]){
 const a={players,priority:{pos,left:8}};
 const weights=players.map(p=>E.youthLoad(a,p.pos));
 assert.ok(Math.abs(weights.reduce((x,y)=>x+y,0)-players.length)<1e-9);
 assert.ok(weights.every((x,i)=>players[i].pos===pos?x>1&&x<=1.5:x<1&&x>=.75));
 a.priority.left=0;
 assert.equal(E.youthLoad(a,pos),1);
}
assert.equal(E.youthLoad({players},"DF"),1);
assert.equal(E.youthLoad({players:[{pos:"GK"}],priority:{pos:"GK",left:3}},"GK"),1);
console.log("Academy priority · balanced workload, expired blocks and legacy saves OK");
