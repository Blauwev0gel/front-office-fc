'use strict';
// Focused block 1 contract. Fixture edits are test-only; actual engine entry points and ledger used.
// node tests/tools/market-bids-contract.cjs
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
 const eligible=()=>{const c=myClub(),p=squadPlayers(c).find(p=>p.pos==='MF');const b=Object.values(S.C).find(b=>!b.mine&&b.div===c.div);
  // One genuinely eligible buyer, one target; remaining clubs cannot afford anything.
  for(const x of Object.values(S.C))if(!x.mine){x.eco=x.eco||{income:0,cost:0,fees:0,project:null,history:[],strategy:'balanced'};x.eco.cash=0;}
  b.rep=c.rep+10;b.eco.cash=10000000;b.eco.strategy='balanced';b.sq=b.sq.slice(0,12);for(const x of squadPlayers(b).filter(x=>x.pos==='MF'))x.ab=5;
  for(const x of squadPlayers(c)){x.ab=5;x.flag='keep';}
  p.ab=Math.round(clubTarget(b));p.pot=p.ab+5;p.wage=10;p.flag=null;p.inj=0;p.loan=null;
  S.week=2;return {c,p,b};
 };
 const regular=()=>S.my.inbox.find(x=>!x.done&&x.tpl==='bid'&&x.ctx.market==='regular');
 const force=fn=>{const old=chance;chance=()=>true;try{return fn();}finally{chance=old;}};
 check('weekly market called once without DoF',()=>{assert(!staff('dof'),'fixture has DoF');let calls=0;const old=aiBidsForMine;aiBidsForMine=()=>{calls++;};try{advance();}finally{aiBidsForMine=old;}assert(calls===1,'expected one world bid tick, got '+calls);});
 check('weekly market called once with DoF',()=>{const p=hireCandidates('dof')[0];appointStaff('dof',p);let calls=0;const old=aiBidsForMine;aiBidsForMine=()=>{calls++;};try{advance();}finally{aiBidsForMine=old;}assert(calls===1,'expected one world bid tick, got '+calls);});
 check('no DoF: genuine buyer creates chairman decision, no automatic sale',()=>{const {p}=eligible(),cash=S.my.cash;force(()=>aiBidsForMine());const m=regular();assert(m,'no regular offer');assert(m.ctx.pid===p.id,'wrong target');assert(m.def===1,'unsafe default');assert(S.my.cash===cash&&p.club===S.my.club,'sold without consent');assert(!m.from||m.from===staff('manager')?.id,'invented DoF');});
 check('accept: balanced debit and credit, actual move, once only',()=>{const {p,b}=eligible();force(()=>aiBidsForMine());const m=regular();assert(m,'no offer');const cash=S.my.cash,bc=b.eco.cash,fee=m.ctx.offer;resolveMsg(m.id,0);assert(p.club===b.id&&b.sq.filter(id=>id===p.id).length===1&&!myClub().sq.includes(p.id),'membership incorrect');assert(S.my.cash===cash+fee&&b.eco.cash===bc-fee,'unbalanced settlement');resolveMsg(m.id,0);assert(S.my.cash===cash+fee&&b.eco.cash===bc-fee,'double settlement');assert(S.my.inbox.some(x=>x.transfer?.pid===p.id&&x.transfer?.how==='out'),'no actual transfer feedback');});
 check('reject: no money or squad movement',()=>{const {p,b}=eligible();force(()=>aiBidsForMine());const m=regular();assert(m,'no offer');const cash=S.my.cash,bc=b.eco.cash;resolveMsg(m.id,1);assert(p.club===S.my.club&&S.my.cash===cash&&b.eco.cash===bc,'rejection moved money or player');});
 check('expiry: no sale without consent',()=>{const {p}=eligible();force(()=>aiBidsForMine());const m=regular();assert(m,'no offer');const cash=S.my.cash;S.t=m.exp;inboxExpire();assert(m.done&&m.auto&&p.club===S.my.club&&S.my.cash===cash,'expiry sold player');});
 check('stale buyer finance: no sale',()=>{const {p,b}=eligible();force(()=>aiBidsForMine());const m=regular();assert(m,'no offer');const cash=S.my.cash;b.eco.cash=0;resolveMsg(m.id,0);assert(p.club===S.my.club&&S.my.cash===cash&&b.eco.cash===0,'unaffordable deal settled');});
 check('stale player: no duplicate settlement',()=>{const {p,b}=eligible();force(()=>aiBidsForMine());const m=regular();assert(m,'no offer');transferPlayer(p,myClub(),b,m.ctx.offer);const cash=S.my.cash,bc=b.eco.cash;resolveMsg(m.id,0);assert(S.my.cash===cash&&b.eco.cash===bc,'stale offer settled');});
 check('no eligible buyer: no offer',()=>{eligible();for(const x of Object.values(S.C))if(!x.mine)x.eco.cash=0;force(()=>aiBidsForMine());assert(!regular(),'unfunded bid');});
 check('no duplicate pending regular bid',()=>{eligible();force(()=>aiBidsForMine());force(()=>aiBidsForMine());assert(S.my.inbox.filter(x=>!x.done&&x.ctx?.market==='regular').length===1,'duplicate or missing offer');});
 check('window closed: no offer',()=>{eligible();S.week=10;force(()=>aiBidsForMine());assert(!regular(),'out-of-window regular offer');});
 check('consult DoF: explicit decision',()=>{const {p}=eligible();appointStaff('dof',hireCandidates('dof')[0]);S.my.auto.dof='consult';force(()=>aiBidsForMine());assert(regular()&&p.club===S.my.club,'consult bypassed');});
 return results;
 `;
 return new Function('document','window','localStorage','Math','Date','console',js+'\n'+body)(doc,{addEventListener(){},__NM_TEST:1,NM_STRICT:1},{setItem(){},getItem(){return null},removeItem(){}},math,FixedDate,console);
}
module.exports={run};
if(require.main===module){const results=run(require('node:fs').readFileSync('playtest/chatgpt.html','utf8'));console.log(JSON.stringify(results,null,2));if(results.some(r=>!r.ok))process.exitCode=1;}
