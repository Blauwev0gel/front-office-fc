const C=require('../engine/club.cjs'),assert=require('node:assert/strict');
global.scrollTo=()=>{};let click;
const ids=Array.from({length:12},(_,i)=>'club'+i);
const data={meta:{},leagues:[{id:'eng8',name:'England North',country:'ENG',tier:8,size:ids.length,clubs:ids}],clubs:ids.map(id=>({id,name:id,country:'ENG',league:'eng8',tier:8,rating:50,capacity:2000,coach:{name:'Coach'},players:Array.from({length:22},(_,i)=>({id:id+'p'+i,name:'Player '+i,age:18+i%14,pos:['GK','DF','MF','FW'][i%4],rating:50,wage:50,value:3000}))}))};
const g=C.newGame(data,ids[0]);
const copy=()=>JSON.parse(JSON.stringify(g));
const plan=a=>C.executivePlans(a).find(x=>x.key==="commercial");
const b=copy();b.world.ops.volunteers.count=60;
const before=C.commercialDesk(b);
b.world.ops.depts.commercial.level=1;
const after=C.commercialDesk(b);
assert.equal(before.cover,after.cover);
assert.equal(before.att,after.att);
assert.ok(after.sales>before.sales);
assert.equal(plan(b).now,before.cover+"%");
for(const type of ["build","ground-plan"]){
 const a=copy(),q=C.groundPlan(a).choices.find(x=>x.asset==="bar");
 C.act(a,{type,asset:q.asset,cost:q.cost,level:q.level});
 const o=a.world.ops;
 assert.equal(o.projects.length,1);
 assert.equal(!!o.groundPlan,type==="ground-plan");
 assert.equal(o.retailReviews[0].wait,o.projects[0].id);
 assert.throws(()=>C.act(a,{type,asset:q.asset,cost:q.cost,level:q.level}));
}
const poor=copy(),original=C.money(poor).cash;
poor.world.owner.reserve=original;
C.act(poor,{type:"budget",dept:"commercial",amount:55});
for(const x of [{type:"staffing",level:1},{type:"hire",role:"barManager"},{type:"fund-assistant",id:C.officeDevelopment(poor,"commercial").id},{type:"head-order",order:"approve",stamp:plan(poor).stamp}]){
 assert.throws(()=>C.act(poor,{dept:"commercial",...x}));
 assert.equal(C.money(poor).cash,original);
 assert.equal(poor.world.ops.hiring.length,0);
}
const d=copy();C.act(d,{type:"retail-watch"});
assert.equal(plan(d).state,"monitor");
assert.throws(()=>C.act(d,{type:"retail-watch"}));
const saved=JSON.parse(JSON.stringify(d));
C.act(saved,{type:"retail-resume"});
assert.equal(plan(saved).state,"request");
// Use isolated home receipts with the real settlement routine, without running a season.
const fs=require("node:fs"),{createRequire}=require("node:module");
const path=require.resolve("../engine/club.cjs"),mod={exports:{}};
new Function("module","require",fs.readFileSync(path,"utf8").replace("return {pledgeQuote,commercialDesk,","return {matchday,pledgeQuote,commercialDesk,"))(mod,createRequire(path));
for(const [i,attendance] of [120,180,900].entries()){
 d.world.ops.day+=7;
 mod.exports.matchday(d.world,{}, {a:ids[1],attendance,gate:1000,capacity:2000,hg:0,ag:0});
}
const review=C.commercialDesk(d).reviews[0];
assert.equal(review.results.length,3);assert.equal(review.hits,2);assert.ok(review.done);
assert.equal(plan(d).state,"request");
console.log("Service, revenue, funding, hiring and three home receipts passed");
const larger=copy(),club=larger.world.clubs[ids[0]];
club.fans={...club.fans,homeGames:1,attendance:526};larger.world.ops.volunteers.count=60;
const small=C.pledgeQuote(larger,"bar",1),big=C.pledgeQuote(larger,"bar",2);
assert.equal(small.required,474);assert.equal(small.served,350);assert.equal(big.served,526);
C.act(larger,{type:"ground-plan",asset:"bar",level:2,cost:big.cost});
assert.equal(larger.world.ops.projects[0].level,2);
assert.equal(C.pledgeQuote(larger,"kiosk",1),null);
