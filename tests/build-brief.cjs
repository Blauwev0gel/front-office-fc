'use strict';
// The chairman's own Build decision shows terms, running costs, Finance's reserve view, who makes it pay off
// and measured need BEFORE committing; unaffordable or planning-gated builds offer no Build button.
// node tests/build-brief.cjs [playtest/chatgpt.html]
const fs=require('node:fs');
const html=fs.readFileSync(process.argv[2]||'playtest/chatgpt.html','utf8');
const js=html.slice(html.indexOf('<script>')+8,html.lastIndexOf('</script>'));
const el=()=>({addEventListener(){},querySelector(){return null},querySelectorAll(){return[]},classList:{add(){},remove(){},toggle(){}},style:{},className:''});
const doc={addEventListener(){},getElementById(){return null},querySelector(){return null},querySelectorAll(){return[]},createElement:el,body:el()};
const math=Object.create(Math);math.random=()=>0;
class FixedDate extends Date{static now(){return 321;}}
const body=String.raw`
let MODAL='';openModal=h=>{MODAL=h;};closeModal=()=>{MODAL='';};render=()=>{};showPaper=()=>{};autosave=()=>{};let TOAST='';toast=t=>{TOAST=t;};
startWizard();wizardAct({x:'quick'});const base=JSON.stringify(S),out=[];
const check=(n,f)=>{S=JSON.parse(base);MODAL='';TOAST='';try{f();out.push({n,ok:true});}catch(e){out.push({n,ok:false,e:String(e.message||e)});}};
const assert=(v,m)=>{if(!v)throw Error(m);};
check('unaffordable build explains why and offers no Build button',()=>{S.my.cash=1000;const n0=S.my.projects.length;ACT.build({x:'academy'});
 assert(/breach the operating reserve/.test(MODAL),'reserve verdict missing');assert(!/data-a="buildDo"/.test(MODAL),'Build button offered');assert(/Upkeep rises by about £\d/.test(MODAL),'upkeep amount missing');assert(S.my.projects.length===n0,'project started');});
check('affordable build shows the evidence and builds exactly once on confirm',()=>{S.my.cash=200000;ACT.build({x:'training'});
 assert(/data-a="buildDo" data-x="training"/.test(MODAL),'no Build button');assert(/Who makes it pay off/.test(MODAL)&&/Evidence of need/.test(MODAL),'evidence missing');
 const n0=S.my.projects.length;ACT.buildDo({x:'training'});ACT.buildDo({x:'training'});assert(S.my.projects.filter(p=>p.fac==='training').length===1&&S.my.projects.length===n0+1,'not exactly one project');});
check('without a Finance department the sums are labelled as the chairman\'s own',()=>{S.my.staff.finance=null;S.my.cash=200000;ACT.build({x:'training'});assert(/your own sums/.test(MODAL),'label missing');});
check('a facility nobody runs says so',()=>{S.my.staff.commercial=null;S.my.cash=200000;ACT.build({x:'shop'});assert(/nobody yet/i.test(MODAL),'missing runner warning');});
return out;`;
const r=new Function('document','window','localStorage','Math','Date',js+'\n'+body)(doc,{addEventListener(){},__NM_TEST:1},{setItem(){},getItem(){return null},removeItem(){}},math,FixedDate);
for(const c of r)console.log((c.ok?'PASS ':'FAIL ')+c.n+(c.ok?'':' — '+c.e));
console.log(r.filter(c=>c.ok).length+'/'+r.length+' checks passed');if(r.some(c=>!c.ok))process.exitCode=1;
