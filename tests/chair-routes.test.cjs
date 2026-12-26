const C=require('../engine/club.cjs'),assert=require('node:assert/strict');
global.scrollTo=()=>{};let click;
const ids=Array.from({length:12},(_,i)=>'club'+i);
const data={meta:{},leagues:[{id:'eng8',name:'England North',country:'ENG',tier:8,size:ids.length,clubs:ids}],clubs:ids.map(id=>({id,name:id,country:'ENG',league:'eng8',tier:8,rating:50,capacity:2000,coach:{name:'Coach'},players:Array.from({length:22},(_,i)=>({id:id+'p'+i,name:'Player '+i,age:18+i%14,pos:['GK','DF','MF','FW'][i%4],rating:50,wage:50,value:3000}))}))};
const g=C.newGame(data,ids[0]);
global.window=global;global.location={search:"?checkStart"};global.FrontOfficeClub=C;const nodes={};global.document={getElementById:k=>nodes[k]||=( {querySelector:()=>null}),addEventListener:(name,fn)=>{if(name==="click")click=fn}};
const fs=require("fs"),vm=require("vm");
vm.runInThisContext(fs.readFileSync(__dirname+'/../club/people.js','utf8'));
vm.runInThisContext(fs.readFileSync(__dirname+'/../club/app.js','utf8').replace('\nboot();',`
window.test=g=>{game=g;begin();let count=0;
for(tab of ['club','depts','team','football','league','match','inbox']){try{render()}catch(e){console.error(tab,e.message);process.exitCode=1}}
for(clubMode of ['rooms','board','growth'])clubArchive();
for(matchMode of ['next','report','paper'])matchTab();
reportMode=true;inbox();
for(const d of P().depts){
 for(const [t] of [...(d.key==='technical'?['hunt','contracts','squad','moves'].map(x=>[x]):ROOM_TABS[d.key]||[]),['office'],['work']]){
 sheet={kind:'dept',key:d.key,tab:t};try{renderSheet();count++}catch(e){console.error(d.key,t,e.message);process.exitCode=1}
 }}
 sheet=null;tab="club";reportMode=false;render();
window.sampleScoreboard=()=>{
 replay={m:{h:"home",a:"away"},friendly:true,home:true,hn:"Our club",an:"Visitors",minute:64,hg:1,ag:0,shown:[{type:"goal",minute:45,player:"Example",club:"home"}]};
 renderMatch();
 const playing=$("layer").innerHTML;
 replay.done=true;replay.minute=90;renderMatch();
 const result=$("layer").innerHTML;
 replay=null;render();
 return {playing,result};
};
window.compareOffers=comparison;
console.log(count,"department tabs");};
`));
test(g);
const sample=sampleScoreboard();
assert.match(sample.playing,/Live match/);
assert.match(sample.playing,/Example/);
assert.doesNotMatch(sample.playing,/data-endmatch/);
assert.match(sample.result,/data-endmatch/);
assert.match(sample.result,/celebrate/);
assert.match(compareOffers({pos:"DF",targets:[{name:"One",fee:0,wage:90,annual:4680,scout:{confidence:73}},{name:"Two",fee:0,wage:120,annual:6240}]}),/73%/);
assert.match(nodes.main.innerHTML,/panorama crowd/);
assert.equal(g.world.ops.day,0);
const go=dataset=>click({target:{closest:()=>({dataset})}});
assert.match(nodes.main.innerHTML,/class="agenda"/);
assert.match(nodes.main.innerHTML,/gameTicket/);
assert.match(nodes.main.innerHTML,/goalLine/);
go({tab:"finance"});assert.match(nodes.main.innerHTML,/Ticket office/);
go({price:"accessible"});assert.match(nodes.main.innerHTML,/Set admission/);
assert.equal(C.view(g).ticketing.current,"balanced");
go({tab:"match",view:"next"});assert.match(nodes.main.innerHTML,/matchLens/);assert.match(nodes.main.innerHTML,/tpitch/);
go({tab:"team"});assert.match(nodes.main.innerHTML,/graduates in squad/);
go({tab:"depts"});assert.match(nodes.main.innerHTML,/Stadium and facility plots/);
assert.equal((nodes.main.innerHTML.match(/<button [^>]*data-plot=/g)||[]).length,8);
go({tab:"plan",view:"invest",plot:"academy"});assert.match(nodes.main.innerHTML,/data-quote="academy"/);
assert.match(nodes.main.innerHTML,/data-fund="target"/);assert.match(nodes.main.innerHTML,/Weaver Mutual/);
go({tab:"club"});
const openRoom=x=>go({open:encodeURIComponent(JSON.stringify(x))});
assert.equal((nodes.main.innerHTML.match(/%22diary%22/g)||[]).length,7);
openRoom({kind:"diary",date:g.world.ops.date});assert.match(nodes.layer.innerHTML,/Return to week/);go({close:""});
openRoom({kind:"dept",key:"commercial",tab:"work"});assert.match(nodes.layer.innerHTML,/Matchday trade/);
openRoom({kind:"asset",key:"bar"});assert.match(nodes.layer.innerHTML,/Build without a public pledge/);
assert.match(nodes.layer.innerHTML,/Pledge · pay daily/);go({close:""});
assert.match(nodes.layer.innerHTML,/Matchday trade/);go({close:""});
assert.doesNotMatch(nodes.main.innerHTML,/Meet the TD|Leave pending|Weekly editions|Football meeting minutes|Departments ›/);
assert.equal((nodes.nav.innerHTML.match(/data-tab=/g)||[]).length,5);
assert.match(nodes.main.innerHTML,/Review budget/);
go({open:encodeURIComponent(JSON.stringify({kind:"budget"}))});
assert.match(nodes.layer.innerHTML,/View forecast/);
go({pstep:"scouting:123"});
go({open:encodeURIComponent(JSON.stringify({kind:"dept",key:"finance",tab:"forecast"}))});
assert.match(nodes.layer.innerHTML,/Return to budget/);
go({close:""});assert.match(nodes.layer.innerHTML,/€123/);go({close:""});
go({tab:"team"});assert.match(nodes.main.innerHTML,/Meet the director/);
go({tab:"football"});assert.match(nodes.main.innerHTML,/Hold payroll/);assert.doesNotMatch(nodes.main.innerHTML,/approve signings|Require my approval for deals/i);
go({tab:"football",view:"minutes"});assert.match(nodes.main.innerHTML,/Meeting minutes/);
go({tab:"inbox",view:"editions"});assert.match(nodes.main.innerHTML,/Weekly editions/);
go({tab:"depts"});assert.match(nodes.main.innerHTML,/All departments/);
assert.match(nodes.main.innerHTML,/estateMap/);
assert.match(nodes.main.innerHTML,/Academy ›/);
go({tab:"depts",view:"directors"});assert.match(nodes.main.innerHTML,/For review/);
go({open:encodeURIComponent(JSON.stringify({kind:"dept",key:"volunteers",tab:"work"}))});assert.match(nodes.layer.innerHTML,/Pause hiring/);go({close:""});
go({dept:"technical"});assert.match(nodes.layer.innerHTML,/Meet the technical director/);
go({rtab:"hunt"});assert.doesNotMatch(nodes.layer.innerHTML,/Approve talks/);
go({rtab:"contracts"});assert.doesNotMatch(nodes.layer.innerHTML,/Waiting for your answer|Let him go/);assert.match(nodes.layer.innerHTML,/class="on" data-rtab="contracts"/);
go({close:""});go({tab:"match",view:"report"});assert.match(nodes.main.innerHTML,/No result yet/);
go({tab:"inbox",view:"reports"});assert.match(nodes.main.innerHTML,/Reports/);
for(const [view,expected] of Object.entries({aim:"Homegrown Club",outlook:"What if sponsors",invest:"Youth academy",legacy:"First academy group",rivals:"Across the division"})){
 go({tab:"plan",view});assert(nodes.main.innerHTML.includes(expected),view);
}
go({tab:"club"});assert.equal(g.world.ops.day,0);
const o=g.world.ops,w=C.weekState(g);
o.pending.push({id:998,expires:o.day+1});
assert.throws(()=>C.chairStep(g,"defer","wrong"));
C.chairStep(g,"defer","ops:998");
assert.equal(o.day,0);assert.ok(w.seen.includes("ops:998"));o.pending.pop();
w.phase="reaction";w.editions=[{day:o.date}];
C.chairStep(g,"review");assert.equal(w.phase,"home");assert.equal(o.day,0);
w.phase="match";assert.throws(()=>C.chairStep(g,"review"));assert.throws(()=>C.chairStep(g,"defer","ops:998"));
console.log("Route and calendar guards passed");