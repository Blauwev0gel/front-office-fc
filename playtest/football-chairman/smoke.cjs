/* Run: node playtest/football-chairman/smoke.cjs
   Headless UI/engine integration on the simulator's controlled four-club fixture.
   No browser or external world data required. */
"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),E=require("../football-simulator/engine.js");
const html=fs.readFileSync(__dirname+"/index.html","utf8");
const js=html.split("<script>").pop().split("</script>")[0].replace(/boot\(\);\s*$/,"");
const app={innerHTML:"",addEventListener(){}},window={FootballSim:E,scrollTo(){}},document={getElementById(){return app}};
const makeUI=()=>new Function("window","document",js+"\nreturn {init(d){D=d;render()},action,render,view(t){tab=t;render();return app.innerHTML},state(){return S},step(){return advance()},desk(){return decisionCards()},recap(){return recap},tab(){return tab},b(){return deskB()},budgetLeft,pendingSale};")(window,document);
const l={id:"ENG-X",name:"Test regional division",country:"ENG",tier:10,size:4,clubs:["a","b","c","d"]};
const clubs=l.clubs.map((id,i)=>({id,name:"Club "+id,league:l.id,country:"ENG",tier:10,rating:i===0?30:37,capacity:800,players:Array.from({length:22},(_,j)=>({id:id+j,name:id+j,age:22,pos:j<3?"GK":j<10?"DF":j<17?"MF":"FW",rating:i===0?30:37+j%3,value:500,wage:10,contractEnd:2029,real:false}))}));
(async()=>{const ui=makeUI();ui.init({meta:{clubCount:4},clubs,leagues:[l]});ui.render();assert(app.innerHTML.includes("Found my club"));await ui.action("start","");const s=ui.state();assert(s?.owner);assert.equal(s.clubs[s.owner.club].name,"Northmarch FC");await ui.action("hire",E.coachMarket(s)[0].id);assert(s.clubs[s.owner.club].coach);
for(const tab of ["home","table","football","manager","managers","facilities","finance","history","fixtures","training","academy","stadium","stand-0","fans","shortlist","manager-budget","manager-focus","manager-style","manager-contract","manager-sack","manager-history"]){assert(!ui.view(tab).includes("Screen error:"),tab);}
assert(ui.view("home").includes("club-grid"));
const b=E.recruitmentDesk(s).brief;assert.equal(b.status,"ready");await ui.action("recruit",b.recommendation);assert.equal(b.status,"approved");
let count=0;for(let i=0;i<250&&(s.phase!=="complete"||ui.recap());i++){
 if(ui.recap()){assert(ui.view("home").includes("Skip to end"));const week=s.week,results=s.results.length,cash=s.clubs[s.owner.club].finance.cash;await ui.action("skip","");assert(app.innerHTML.includes("Full time"));for(const st of ["ratings","results","standings","nextmatch"]){await ui.action("cycle",st);assert(!app.innerHTML.includes("Screen error:"),st);assert.equal(s.week,week);assert.equal(s.results.length,results);assert.equal(s.clubs[s.owner.club].finance.cash,cash);}if(ui.recap().stage==="news")await ui.action("clear-recap","");count++;continue;}
 const card=ui.desk()[0];if(card){ui.view("decision");if(card.kind==="sale"||card.kind==="recruit"||card.kind==="renew"){await ui.action(card.kind==="sale"?"sale-no":card.kind==="recruit"?"recruit-no":"renew-no",card.target||"");assert(ui.desk()[0]?.key!==card.key,"stalled decision "+card.key);continue;}const choices=[...card.html.matchAll(/data-act="([^"]+)" data-val="([^"]*)" ([^>]*)>/g)].filter(a=>!a[3].includes("disabled"));const pick=choices.find(a=>a[1]==="recruit-no"||a[2]==="reject"||a[2]==="decline")||choices[0];assert(pick);await ui.action(pick[1],pick[2]);assert(ui.desk()[0]?.key!==card.key,"stalled decision "+card.key);continue;}
 await ui.action("advance","");
}
assert.equal(s.phase,"complete");assert.equal(s.week,46);assert.equal(count,6);assert.equal(s.owner.seasons.length,1);assert(E.integrity(s).ok);assert(!s.owner.ended);await ui.action("advance","");assert.equal(s.year,2027);assert(E.agmStatus(s).pending);await ui.action("agm","balanced");assert(!E.agmStatus(s).pending);console.log("PASS: hub, match cycles, no duplicate simulation, season transition and integrity");await decisionsTest();})().catch(e=>{console.error(e);process.exitCode=1;});
async function decisionsTest(){
 const ui=makeUI();ui.init({meta:{clubCount:4},clubs,leagues:[l]});await ui.action("start","");const s=ui.state(),c=s.clubs[s.owner.club],candidate=E.coachMarket(s)[0];
 await ui.action("candidate",candidate.id);await ui.action("wage-change","-1");await ui.action("candidate-offer","");assert.equal(ui.tab(),"candidate");assert(app.innerHTML.includes("declined"));await ui.action("term-set","fixed");await ui.action("candidate-offer","");assert.equal(c.coach.id,candidate.id);assert.equal(ui.b().managerContracts[candidate.id].end,2028);assert(c.coach.wage<candidate.wage);
 await ui.action("budget-set","0");assert.equal(ui.budgetLeft(),0);await ui.action("budget-set","none");await ui.action("style-set","youth");assert.equal(c.coach.style,"youth");await ui.action("focus-set","DF");assert.equal(ui.b().focus,"DF");assert(E.recruitmentDesk(s).excludePositions.includes("FW"));await ui.action("focus-set","auto");
 // Seed a genuine market with adequate liquidity in the isolated test fixture.
 for(const x of Object.values(s.clubs)){x.finance.cash+=100000;x.finance.revenue+=100000;}
 for(const p of c.players){p.rating=39;p.value=1200;if(E.saleOffers(s,p.id).length)break;}
 ui.b().saleWindow="";const o=ui.pendingSale();assert(o,"sale opportunity");ui.view("decision");const key=ui.desk()[0].key,week=s.week;await ui.action("tab","football");await ui.action("back","");assert.equal(ui.tab(),"decision");assert.equal(ui.desk()[0].key,key);assert.equal(s.week,week);
 const cash=c.finance.cash,len=c.players.length;await ui.action("sale-yes","");assert.equal(c.finance.cash,cash+o.fee);assert.equal(c.players.length,len-1);assert.equal(ui.b().sale.status,"sold");await ui.action("sale-yes","");assert.equal(c.finance.cash,cash+o.fee);
 await ui.action("tab","manager-contract");const wage=c.coach.wage;await ui.action("manager-renew","");assert(c.coach.wage>wage);assert(E.integrity(s).ok);
 // Verify actual fee negotiation and transfer with a fresh test career.
 const buyer=makeUI();buyer.init({meta:{clubCount:4},clubs,leagues:[l]});await buyer.action("start","");const sb=buyer.state(),cb=sb.clubs[sb.owner.club];await buyer.action("hire",E.coachMarket(sb)[0].id);
 const brief=E.recruitmentDesk(sb).brief,t=brief.targets.find(t=>!t.free);assert(t,"buy target");const quote=E.quote(sb,t.id);cb.finance.cash+=100000;cb.finance.revenue+=100000;
 await buyer.action("budget-set","0");const n=cb.players.length,feeBefore=cb.finance.feesOut;await buyer.action("bid",JSON.stringify([t.id,quote.asking]));assert.equal(cb.players.length,n);assert.equal(cb.finance.feesOut,feeBefore);
 await buyer.action("budget-set","none");await buyer.action("discuss",t.id);assert.equal(buyer.tab(),"negotiation");await buyer.action("bid",JSON.stringify([t.id,1]));assert(app.innerHTML.includes("Bid rejected"));await buyer.action("bid",JSON.stringify([t.id,quote.asking]));assert.equal(cb.players.length,n+1);assert.equal(cb.finance.feesOut,feeBefore+quote.asking);assert.equal(brief.status,"signed");assert(E.integrity(sb).ok);
 console.log("PASS: manager interview counteroffer, fixed contract, fee cap, focus, sale, navigation preservation, duplicate sale protection, manager renewal, purchase and rejected counterbid");
}
