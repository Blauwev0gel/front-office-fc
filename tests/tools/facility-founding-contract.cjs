'use strict';
// Focused block 2 contract. Fixture edits are test-only; actual engine entry points and ledger used.
// node tests/tools/facility-founding-contract.cjs
function run(html){
 const js=html.slice(html.indexOf('<script>')+8,html.lastIndexOf('</script>'));
 const el=()=>({addEventListener(){},querySelector(){return null},querySelectorAll(){return[]},classList:{add(){},remove(){},toggle(){}},style:{},className:''});
 const doc={addEventListener(){},getElementById(){return null},querySelector(){return null},querySelectorAll(){return[]},createElement:el,body:el()};
 const math=Object.create(Math);math.random=()=>0;
 class FixedDate extends Date{static now(){return 321;}}
 const body=String.raw`
 openModal=()=>{};closeModal=()=>{};render=()=>{};showPaper=()=>{};autosave=()=>{};toast=()=>{};
 startWizard();wizardAct({x:'quick'});const baseline=JSON.stringify(S), results=[];
 const check=(name,fn)=>{S=JSON.parse(baseline);try{fn();results.push({name,ok:true});}catch(e){results.push({name,ok:false,error:String(e.message||e)});}};
 const assert=(v,msg)=>{if(!v)throw Error(msg);};

 const rich=()=>{S.my.cash=2000000;S.my.budget.projects=1500000;(S.my.deals||(S.my.deals=[])).push({n:'Test operating partner',wk:15000,until:S.t+100,local:true});};
 const talent=()=>{for(let i=0;i<3;i++){const p=cwYoungster(10);p.born=S.year-15;cwYouthFound(p,'local junior club',null);}};
 const req=k=>cw().req.find(r=>r.k==='facilityInvest'&&r.ctx.fac===k);
 const proposal=()=>{rich();talent();cwPlan();const r=req('academy');assert(r,'no academy founding proposal');return r;};
 check('academy case without academy or Head of Youth',()=>{assert(!staff('youth')&&!myClub().fac.academy,'not grassroots');talent();assert(cwUpgradeCase('academy'),'no founding case');});
 check('no talent means no academy founding case',()=>{assert(!cwUpgradeCase('academy'),'unsupported case');});
 check('founding proposal enters existing Work, no construction before consent',()=>{const r=proposal();assert(r.def==='defer'&&S.my.projects.length===0,'unsafe default or premature build');assert(cwReqHTML(r.id).includes(r.title),'not in work renderer');});
 check('expired reserved proposal does not build',()=>{const r=proposal();S.t=r.exp;cwResolve(r.id,r.def,true);assert(!S.my.projects.some(p=>p.fac==='academy'),'silence built academy');});
 check('accepted academy delivered with exact charge and recruitment',()=>{const r=proposal(),cash=S.my.cash,cost=projectCost('academy',1);cwResolve(r.id,'build');const p=S.my.projects.find(p=>p.fac==='academy');assert(p&&p.cause?.id===r.id,'no linked project');const id=p.id;cwResolve(r.id,'build');assert(S.my.projects.filter(p=>p.fac==='academy').length===1,'duplicate project');for(let i=0;i<p.tot;i++)projectsTick();assert(myClub().fac.academy===1&&!S.my.projects.some(p=>p.id===id),'not delivered');assert(S.my.cash===cash-cost,'incorrect charge');assert(acadPlayers().length>0,'no actual youth intake');assert(cw().streams.some(s=>s.k==='review'&&s.ctx.fac==='academy'),'no review');});
 check('stale finance blocks accepted investment',()=>{const r=proposal();S.my.cash=0;cwResolve(r.id,'build');assert(!S.my.projects.some(p=>p.fac==='academy'),'unaffordable project started');});
 check('stale level blocks accepted investment',()=>{const r=proposal();myClub().fac.academy=1;cwResolve(r.id,'build');assert(!S.my.projects.some(p=>p.fac==='academy'),'stale proposal upgraded another level');});
 check('manual executor rejects duplicate and cash deficit',()=>{rich();assert(startProject('training'),'first start failed');assert(!startProject('training'),'duplicate allowed');S.my.cash=0;assert(!startProject('academy'),'unaffordable manual construction');});
 check('level-one training has actual incremental upkeep',()=>{const c=myClub(),before=facUpkeep(c);c.fac.training=1;assert(facUpkeep(c)>before,'no incremental upkeep');});
 check('training founding case without training facility',()=>{const c=myClub();for(const p of squadPlayers(c).slice(0,5)){p.born=S.year-20;p.pot=p.ab+10;}assert(cwUpgradeCase('training'),'no development case');});
 return results;
 `;
 return new Function('document','window','localStorage','Math','Date','console',js+'\n'+body)(doc,{addEventListener(){},__NM_TEST:1,NM_STRICT:1},{setItem(){},getItem(){return null},removeItem(){}},math,FixedDate,console);
}
module.exports={run};
if(require.main===module){const results=run(require('node:fs').readFileSync('playtest/chatgpt.html','utf8'));console.log(JSON.stringify(results,null,2));if(results.some(r=>!r.ok))process.exitCode=1;}
