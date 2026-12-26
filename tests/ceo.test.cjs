const C=require('../engine/club.cjs'),assert=require('node:assert/strict');
global.scrollTo=()=>{};let click;
const ids=Array.from({length:12},(_,i)=>'club'+i);
const data={meta:{},leagues:[{id:'eng8',name:'England North',country:'ENG',tier:8,size:ids.length,clubs:ids}],clubs:ids.map(id=>({id,name:id,country:'ENG',league:'eng8',tier:8,rating:50,capacity:2000,coach:{name:'Coach'},players:Array.from({length:22},(_,i)=>({id:id+'p'+i,name:'Player '+i,age:18+i%14,pos:['GK','DF','MF','FW'][i%4],rating:50,wage:50,value:3000}))}))};
const g=C.newGame(data,ids[0]);
const plan=(game,k="volunteers")=>C.executivePlans(game).find(p=>p.key===k);
const order=(game,id)=>({type:"head-order",order:id,dept:"volunteers",stamp:plan(game).stamp});
const copy=()=>JSON.parse(JSON.stringify(g));
assert.equal(C.executivePlans(g).length,12);
const first=plan(g),a=copy(),approve=order(a,"approve");
assert.equal(first.state,"request");
const cash=C.money(a).cash;
C.act(a,approve);
assert.equal(C.money(a).cash,cash-first.fee);
assert.throws(()=>C.act(a,approve));
assert.equal(plan(a).state,"hiring");
assert.equal(plan(a).starts,10);
const poor=copy();poor.world.owner.reserve=cash;
assert.equal(plan(poor).state,"reserve");
assert.throws(()=>C.act(poor,order(poor,"approve")));
for(const mode of ["hold","ask","delegate"]){
 const b=copy();
 C.act(b,{type:"budget",dept:"volunteers",amount:first.wage});
 C.act(b,order(b,mode));
 const saved=JSON.parse(JSON.stringify(b));
 for(let i=0;i<3;i++)C.tick(saved);
 assert.equal(plan(saved).state,{hold:"hold",ask:"request",delegate:"hiring"}[mode]);
 assert.equal(Object.keys(saved.world.ops.gov.headReview).length,12);
 if(mode==="hold"){
   assert.equal(plan(saved).days,25);
   C.act(saved,order(saved,"resume"));assert.equal(plan(saved).state,"ready");
 }
}
console.log("Department staffing and weekly review passed");
