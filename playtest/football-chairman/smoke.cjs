/* Run: node playtest/football-chairman/smoke.cjs
   Headless UI/engine integration on the simulator's controlled four-club fixture.
   No browser or external world data required. */
"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),E=require("../football-simulator/engine.js");
const html=fs.readFileSync(__dirname+"/index.html","utf8");
const js=html.split("<script>").pop().split("</script>")[0].replace(/boot\(\);\s*$/,"");
const app={innerHTML:"",addEventListener(){}},window={FootballSim:E,scrollTo(){}},document={getElementById(){return app}};
const ui=new Function("window","document",js+"\nreturn {init(d){D=d;render()},action,render,view(t){tab=t;render();return app.innerHTML},state(){return S},step(){return advance()},desk(){return decisionCards()}};")(window,document);
const l={id:"ENG-X",name:"Test regional division",country:"ENG",tier:10,size:4,clubs:["a","b","c","d"]};
const clubs=l.clubs.map((id,i)=>({id,name:"Club "+id,league:l.id,country:"ENG",tier:10,rating:i===0?30:37,capacity:800,players:Array.from({length:22},(_,j)=>({id:id+j,name:id+j,age:22,pos:j<3?"GK":j<10?"DF":j<17?"MF":"FW",rating:i===0?30:37+j%3,value:500,wage:10,contractEnd:2029,real:false}))}));
(async()=>{ui.init({meta:{clubCount:4},clubs,leagues:[l]});ui.render();assert(app.innerHTML.includes("Found my club"));await ui.action("start","");const s=ui.state();assert(s?.owner);assert.equal(s.clubs[s.owner.club].name,"Northmarch FC");await ui.action("hire",E.coachMarket(s)[0].id);assert(s.clubs[s.owner.club].coach);for(const tab of ["home","table","football","managers","facilities","finance","history"]){assert(!ui.view(tab).includes("Screen error:"),tab);}
const b=E.recruitmentDesk(s).brief;assert.equal(b.status,"ready");await ui.action("recruit",b.recommendation);assert.equal(b.status,"approved");await ui.step();assert.equal(s.phase,"league");
for(let i=0;i<60&&s.phase!=="complete";i++){await ui.step();assert(!ui.view("home").includes("Screen error:"));}
assert.equal(s.phase,"complete");assert.equal(s.week,46);assert.equal(s.owner.seasons.length,1);assert(E.integrity(s).ok);assert(!s.owner.ended);await ui.step();assert.equal(s.year,2027);assert(E.agmStatus(s).pending);await ui.action("agm","balanced");assert(!E.agmStatus(s).pending);console.log("PASS: career setup, all views, shortlist approval, full season, integrity, next season, AGM");})().catch(e=>{console.error(e);process.exitCode=1;});