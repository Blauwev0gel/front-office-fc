// Regression: council projects respect the operating reserve and refusals cannot be resubmitted the same week.
// node tests/town-council.cjs [playtest/chatgpt.html]
const fs=require('node:fs');
const html=fs.readFileSync(process.argv[2]||'playtest/chatgpt.html','utf8');
const js=html.slice(html.indexOf('<script>')+8,html.lastIndexOf('</script>'));
const el=()=>({addEventListener(){},querySelector(){return null},querySelectorAll(){return[]},classList:{add(){},remove(){},toggle(){}},style:{}});
const doc={addEventListener(){},getElementById(){return null},querySelector(){return null},querySelectorAll(){return[]},createElement:el,body:el()};
const body=`
openModal=()=>{};closeModal=()=>{};render=()=>{};showPaper=()=>{};autosave=()=>{};toast=()=>{};
const out=[];const ok=(n,c,i)=>out.push({n,pass:!!c,info:c?undefined:i});
Math.random=(()=>{let x=777;return()=>((x=(x*16807)%2147483647)/2147483647);})();
startWizard();wizardAct({x:'quick'});
const P=twnProjects()[0];
// 1. refusal blocks resubmission for 26 weeks
const realRnd=rnd;rnd=()=>0.999;S.my.cash=1e6;
ACT.twnPropose({x:P.k});
ok('refusal recorded',twnState().refused&&twnState().refused[P.k]>S.t);
ok('cannot resubmit in the same week',!twnAvailable(P));
const n0=S.my.inbox.filter(m=>m.tpl==='twnAlone').length;ACT.twnPropose({x:P.k});
ok('second proposal ignored',S.my.inbox.filter(m=>m.tpl==='twnAlone').length===n0);
rnd=realRnd;
// 2. going alone respects the operating reserve
const msg=S.my.inbox.find(m=>m.tpl==='twnAlone'&&!m.done);
S.my.cash=Math.round(P.cost+financeRisk().reserve/2);const c0=S.my.cash;
resolveMsg(msg.id,0);
ok('reserve blocks club-funded project',S.my.cash===c0&&!twnState().active&&/reserve/.test(msg.result),msg.result);
// 3. with enough cash it proceeds and charges the full cost
S.my.cash=P.cost+financeRisk().reserve+50000;const c1=S.my.cash;
const r=EV.twnAlone.fx(0,{k:P.k});
ok('club-funded project starts',twnState().active&&S.my.cash===c1-P.cost,r);
// 4. completion changes real state
const t=S.towns[myClub().town],i0=t.infra;if(twnState().active){S.t=twnState().active.until;twnTick();}
ok('completion raises infrastructure',t.infra>i0&&twnState().done[P.k]);
ok('clubhouse produces bar income',P.k!=='clubhouse'||clubhouseIncome()>0);
console.log(JSON.stringify(out,null,1));const f=out.filter(x=>!x.pass);console.log(f.length?f.length+' failed':'all passed');if(f.length)process.exitCode=1;
`;
new Function('document','window','localStorage',js+'\n'+body)(doc,{addEventListener(){},__NM_TEST:1},{setItem(){},getItem(){return null},removeItem(){}});
