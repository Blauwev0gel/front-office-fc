"use strict";
const assert=require("node:assert/strict"), E=require("../engine/engine.js"), fixture=require("./fixture.cjs");
function league(size){
 const d=fixture(),template=d.clubs[0];
 d.clubs=Array.from({length:size},(_,i)=>({...template,id:"club"+i,name:"Club "+i,players:template.players.map((p,j)=>({...p,id:"club"+i+"p"+j,name:"Player "+i+"-"+j}))}));
 d.leagues[0].size=size;d.leagues[0].clubs=d.clubs.map(c=>c.id);d.meta.clubCount=size;
 return d;
}
for(const size of [4,5,18,20,22,23,24,26])for(const seed of [17,111,2026]){
 const d=league(size),s=E.create(d,seed),id=d.leagues[0].id,rounds=s.schedules[id],half=rounds.length/2;
 assert.equal(rounds.length,2*(size-1+size%2));
 assert.deepEqual(rounds,E.create(d,seed).schedules[id],"Seed replay");
 const pairs=new Set();
 for(const round of rounds){
  const played=round.flat();
  assert.equal(played.length,2*Math.floor(size/2));
  assert.equal(new Set(played).size,played.length,"Club plays twice in one round");
  for(const [h,a] of round){const key=h+"|"+a;assert.ok(h!==a&&!pairs.has(key),"Duplicate directed fixture");pairs.add(key);}
 }
 assert.equal(pairs.size,size*(size-1));
 for(const c of d.clubs){
  const venues=rounds.flatMap(r=>r.filter(p=>p.includes(c.id)).map(p=>p[0]===c.id?"H":"A"));
  const home=rounds.slice(0,half).flat().filter(p=>p[0]===c.id).length;
  assert.equal(venues.filter(x=>x==="H").length,size-1);
  assert.equal(venues.filter(x=>x==="A").length,size-1);
  assert.ok(Math.abs(home-(size-1)/2)<=0.5,"Unbalanced first half: "+c.id);
  assert.ok(Math.max(...venues.join("").match(/H+|A+/g).map(x=>x.length))<=3,"Excessive venue streak: "+c.id);
  for(let i=1;i<=rounds.length;i++){
   const played=rounds.slice(0,i).flat().filter(p=>p.includes(c.id));
   const h=played.filter(p=>p[0]===c.id).length;
   assert.ok(Math.abs(2*h-played.length)<=2,"Cumulative home/away imbalance");
  }
 }
}
console.log("Calendar regression: 24 seeded league schedules passed");
