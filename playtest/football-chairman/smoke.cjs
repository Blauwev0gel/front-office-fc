/* Run: node playtest/football-chairman/smoke.cjs
   Headless UI/engine integration on the simulator's controlled four-club fixture.
   No browser or external world data required. */
"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),E=require("../football-simulator/engine.js");
const html=fs.readFileSync(__dirname+"/index.html","utf8");
const js=html.split("<script>").pop().split("</script>")[0].replace(/boot\(\);\s*$/,"");
const app={innerHTML:"",addEventListener(){}},window={FootballSim:E,scrollTo(){}},document={getElementById(){return app}};
const ui=new Function("window","document",js+"\nreturn {init(d){D=d;render()},action,render,view(t){tab=t;render();return app.innerHTML},state(){return S},step(){return advance()},desk(){return decisionCards()},recap(){return recap}};")(window,document);
const l={id:"ENG-X",name:"Test regional division",country:"ENG",tier:10,size:4,clubs:["a","b","c","d"]};
const clubs=l.clubs.map((id,i)=>({id,name:"Club "+id,league:l.id,country:"ENG",tier:10,rating:i===0?30:37,capacity:800,players:Array.from({length:22},(_,j)=>({id:id+j,name:id+j,age:22,pos:j<3?"GK":j<10?"DF":j<17?"MF":"FW",rating:i===0?30:37+j%3,value:500,wage:10,contractEnd:2029,real:false}))}));
(async()=>{ui.init({meta:{clubCount:4},clubs,leagues:[l]});ui.render();assert(app.innerHTML.includes("Found my club"));await ui.action("start","");const s=ui.state();assert(s?.owner);assert.equal(s.clubs[s.owner.club].name,"Northmarch FC");await ui.action("hire",E.coachMarket(s)[0].id);assert(s.clubs[s.owner.club].coach);
for(const tab of ["home","table","football","manager","managers","facilities","finance","history","fixtures","training","academy","stadium","stand-0","fans","shortlist"]){assert(!ui.view(tab).includes("Screen error:"),tab);}
assert(ui.view("home").includes("club-grid"));
const b=E.recruitmentDesk(s).brief;assert.equal(b.status,"ready");await ui.action("recruit",b.recommendation);assert.equal(b.status,"approved");
let count=0;for(let i=0;i<250&&(s.phase!=="complete"||ui.recap());i++){
 if(ui.recap()){assert(ui.view("home").includes("Skip to end"));const week=s.week,results=s.results.length,cash=s.clubs[s.owner.club].finance.cash;await ui.action("skip","");assert(app.innerHTML.includes("Full time"));for(const st of ["ratings","results","standings","nextmatch"]){await ui.action("cycle",st);assert(!app.innerHTML.includes("Screen error:"),st);assert.equal(s.week,week);assert.equal(s.results.length,results);assert.equal(s.clubs[s.owner.club].finance.cash,cash);}if(ui.recap().stage==="news")await ui.action("clear-recap","");count++;continue;}
 const card=ui.desk()[0];if(card){const choices=[...card.html.matchAll(/data-act="([^"]+)" data-val="([^"]*)" ([^>]*)>/g)].filter(a=>!a[3].includes("disabled"));const pick=choices.find(a=>a[1]==="recruit-no"||a[2]==="reject"||a[2]==="decline")||choices[0];assert(pick);await ui.action(pick[1],pick[2]);assert(ui.desk()[0]?.key!==card.key,"stalled decision "+card.key);continue;}
 await ui.action("advance","");
}
assert.equal(s.phase,"complete");assert.equal(s.week,46);assert.equal(count,6);assert.equal(s.owner.seasons.length,1);assert(E.integrity(s).ok);assert(!s.owner.ended);await ui.action("advance","");assert.equal(s.year,2027);assert(E.agmStatus(s).pending);await ui.action("agm","balanced");assert(!E.agmStatus(s).pending);console.log("PASS: hub, 15 views, 6 match cycles, no duplicate simulation, season transition and integrity");})().catch(e=>{console.error(e);process.exitCode=1;});