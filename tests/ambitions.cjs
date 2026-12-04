'use strict';
// Ambitions (the season plan as the game's spine): every plan goal has a path read live from club state,
// each actionable step offers moves that are existing actions, those actions really change the state the
// path reads, a change made by the world (not the chairman) moves the path too, and a new club is asked
// what it wants to become instead of silently keeping the default plan.
// node tests/ambitions.cjs [playtest/chatgpt.html]
const fs=require('node:fs');
const html=fs.readFileSync(process.argv[2]||'playtest/chatgpt.html','utf8');
const js=html.slice(html.indexOf('<script>')+8,html.lastIndexOf('</script>'));
const el=()=>({addEventListener(){},querySelector(){return null},querySelectorAll(){return[]},classList:{add(){},remove(){},toggle(){}},style:{},className:'',textContent:''});
const modalEl=el();
const doc={addEventListener(){},getElementById(){return null},querySelector(s){return s==='#modal'?modalEl:null},querySelectorAll(){return[]},createElement:el,body:el()};
const math=Object.create(Math);math.random=()=>0;
class FixedDate extends Date{static now(){return 321;}}
const body=String.raw`
let MODAL='';const MEL=document.querySelector('#modal');openModal=h=>{MODAL=h;MEL.className='open';};closeModal=()=>{MODAL='';MEL.className='';};render=()=>{};showPaper=()=>{};autosave=()=>{};let TOAST='';toast=t=>{TOAST=t;};
startWizard();wizardAct({x:'quick'});const base=JSON.stringify(S),out=[];
const check=(n,f)=>{S=JSON.parse(base);MODAL='';TOAST='';UI._ambRank=null;try{f();out.push({n,ok:true});}catch(e){out.push({n,ok:false,e:String(e.stack||e).split('\n').slice(0,2).join(' ')});}};
const assert=(v,m)=>{if(!v)throw Error(m);};
const item=k=>{ setPlan({head:PLAN_GOALS[k].head?k:'tophalf',extra:PLAN_GOALS[k].head?[]:[k]}); return S.my.plan.items.find(i=>i.k===k); };
const step=(it,re)=>ambSteps(it).find(x=>re.test(x.t));
const ST=new Set(['done','work','now','block','wait','goal']);
check('every plan goal has a path of valid steps ending in its goal, and every move is an existing action',()=>{
 for(const k of Object.keys(PLAN_GOALS)){ if(!PLAN_GOALS[k].av()) continue; const it=item(k), st=ambSteps(it);
  assert(st.length>=2,k+': no path'); assert(st[st.length-1].goal,k+': does not end in the goal');
  for(const x of st){ assert(x.t&&x.why&&ST.has(x.st),k+': malformed step '+JSON.stringify(x)); for(const m of x.mv||[]) assert(typeof ACT[m.a]==='function',k+': move '+m.a+' is not an action'); if(x.st==='now') assert((x.mv||[]).length,k+': actionable step "'+x.t+'" has no move'); } } });
check('pathway on a new club: establish → appoint, each through the existing executor',()=>{
 const it=item('pathway'); S.my.org.d.youth.lvl=0; S.my.staff.youth=null;
 let d=step(it,/^Academy department/); assert(d.st==='now'&&d.mv[0].a==='deptLvl','establish not offered');
 assert(step(it,/^Head of Academy/).st==='wait','head should wait for the department');
 ACT[d.mv[0].a]({x:d.mv[0].x,y:d.mv[0].y}); assert(OD('youth').lvl===1,'department not established');
 assert(step(it,/^Academy department/).st==='done','path did not follow');
 const h=step(it,/^Head of Academy/); assert(h.st==='now'&&h.mv[0].a==='hire'&&h.mv[0].x==='youth','appoint not offered');
 ACT.hire({x:'youth'}); assert(/HIRE: HEAD OF ACADEMY/.test(MODAL),'hire screen not opened'); });
check('academy building: unaffordable shows funding moves, affordable builds, construction and opening move the step',()=>{
 const it=item('pathway'), c=myClub(); c.fac.academy=0; S.my.projects=[];
 S.my.cash=0; let b=step(it,/^Academy$/); assert(b.st==='block'&&/Not affordable/.test(b.why),'not blocked by money: '+b.why);
 assert(b.mv.some(m=>m.a==='askLoan')&&b.mv.some(m=>m.a==='build'),'funding / sums moves missing');
 S.my.cash=500000; b=step(it,/^Academy$/); assert(b.st==='now'&&b.mv[0].a==='build','build not offered');
 ACT.build({x:'academy'}); assert(/data-a="buildDo"/.test(MODAL),'build brief not shown'); ACT.buildDo({x:'academy'});
 b=step(it,/^Academy$/); assert(b.st==='work'&&/Under construction/.test(b.why),'construction not shown');
 S.my.projects=[]; c.fac.academy=1; assert(step(it,/^Academy$/).st==='done','opening not shown'); });
check('the world can complete a step: a gifted academy ticks without any chairman move',()=>{
 const it=item('pathway'); myClub().fac.academy=0; S.my.projects=[]; assert(step(it,/^Academy$/).st!=='done','precondition');
 myClub().fac.academy=1; assert(step(it,/^Academy$/).st==='done','world change not reflected'); });
check('ground: planning permission is a step of its own, applied for through the existing action',()=>{
 const c=myClub(); c.fac.stadium=FAC.stadium.plan-1; S.my.planning=[]; S.my.approved={}; S.my.projects=[]; S.my.cash=5e6;
 const it=item('ground'); let p=step(it,/^Planning permission/); assert(p&&p.st==='now'&&p.mv[0].a==='planning','planning not offered');
 assert(step(it,/^Stadium/).st==='wait','build should wait for permission');
 ACT.planning({x:'stadium'}); assert(S.my.planning.some(a=>a.fac==='stadium'),'no application');
 assert(step(it,/^Planning permission/).st==='work','application not shown');
 S.my.planning=[]; S.my.approved={stadium:FAC.stadium.plan}; assert(step(it,/^Planning permission/).st==='done','grant not shown');
 assert(step(it,/^Stadium/).st==='now','build not offered after permission'); });
check('asking a department is the existing work stream',()=>{
 const it=item('pathway'); myClub().fac.academy=1; S.my.org.acad=[]; const y=step(it,/^Youngsters/); const m=y.mv.find(m=>m.a==='cwStart');
 assert(y.st==='now'&&m&&m.x==='local','local scouting not offered');
 const n=cw().streams.length; ACT.cwStart({x:m.x,y:m.y}); assert(cw().streams.length===n+1&&cw().streams.some(s=>s.k==='local'&&s.src==='chairman'),'stream not started');
 assert(step(it,/^Youngsters/).st==='work','path did not follow'); });
check('books: a losing club is told so with Finance moves',()=>{
 const it=item('books'); const r=financeRisk(); const w=step(it,/^Weekly cash flow/); assert(w.st===(r.net>=0?'done':'now'),'cash flow step wrong');
 if(w.st==='now') assert(w.mv.some(m=>m.a==='cwStart'&&m.x==='wages'),'no wage review'); });
check('a new club is asked what it wants to become; choosing replaces the provisional plan and opens the path',()=>{
 assert(S.my.plan&&S.my.plan.auto,'default plan not marked provisional');
 let h=ambitionsCard(); assert(/What do you want this club to become\?/.test(h)&&/data-a="ambPick" data-x="pathway"/.test(h),'question not on Home');
 ACT.ambPick({x:'pathway'}); assert(UI.pl&&UI.pl.mode==='found'&&UI.pl.head==='pathway','planner not opened'); ACT.plExtra({x:'town'}); ACT.plDone({});
 assert(!S.my.plan.auto,'still provisional'); const hd=S.my.plan.items.find(i=>i.head); assert(hd.k==='pathway'&&S.my.plan.items.some(i=>i.k==='town'),'plan not set');
 assert(/The path/.test(MODAL)&&/Give the academy a pathway/.test(MODAL),'path not opened after choosing');
 h=ambitionsCard(); assert(/What you're building/.test(h)&&/Next \(/.test(h)&&/data-a="ambView"/.test(h)&&!/ambPick/.test(h),'Home block wrong'); });
check('the AGM plan is not provisional',()=>{ setPlan({head:'tophalf',extra:[]}); assert(!S.my.plan.auto,'AGM/setPlan plan marked provisional'); });
check('naming: the facility is the Academy; without one the youth report says what is missing',()=>{
 assert(FAC.academy.n==='Academy','facility name'); myClub().fac.academy=0; const t=deskLetter(staff('manager')||owner(),'youth',{count:0,played:0});
 assert(/academy building/.test(t),'youth letter still says only "no academy players": '+t); });
check('PR2: a direct move from the path comes back to the path with the changed step marked',()=>{
 const it=item('pathway'); S.my.org.d.youth.lvl=0; S.my.staff.youth=null; showAmbition(it.id);
 ACT.ambDo({x:it.id,y:JSON.stringify(ambMv('Establish','deptLvl','youth',1))});
 assert(OD('youth').lvl===1,'not executed'); assert(/The path/.test(MODAL)&&/class="amb-chg/.test(MODAL)&&/Academy department<\/b>: Volunteers/.test(MODAL),'no return/highlight'); });
check('PR2: a move that opens its own screen returns to the path when that screen closes',()=>{
 const it=item('pathway'); S.my.org.d.youth.lvl=1; S.my.staff.youth=null;
 ACT.ambDo({x:it.id,y:JSON.stringify(ambMv('Appoint','hire','youth'))}); assert(/HIRE: HEAD OF ACADEMY/.test(MODAL)&&UI.ambRet&&UI.ambRet.id===it.id,'hire screen / return not armed');
 assert(!ambReturn(),'returned while the hire screen is open');
 const cand=hireCandidates('youth').find(id=>willingStaff(S.P[id])); assert(cand,'no willing candidate'); ACT.hireDo({x:cand,y:'youth'}); if(MODAL&&!/The path/.test(MODAL)) closeModal();
 assert(ambReturn()||/The path/.test(MODAL),'did not return'); assert(staff('youth'),'not appointed'); assert(/Head of Academy<\/b>: /.test(MODAL),'change not marked'); });
check('PR2: navigation moves do not drag the chairman back',()=>{ const it=item('pathway'); ACT.ambDo({x:it.id,y:JSON.stringify(ambMv('Squad','sub','football','squad'))}); assert(!UI.ambRet&&UI.tab==='football','navigation armed a return'); });
check('PR2: more moves per ambition are existing actions; dead ends offer the fix',()=>{
 for(const k of Object.keys(PLAN_GOALS)){ if(!PLAN_GOALS[k].av()) continue; const it=item(k); for(const sc of ambMoreMoves(it)) for(const r of sc.rows){ assert(r.t&&Array.isArray(r.mv),k+': malformed row '+JSON.stringify(r)); for(const m of r.mv) assert(typeof ACT[m.a]==='function',k+': '+m.a+' is not an action'); } }
 const pw=ambMoreMoves(item('pathway')).flatMap(x=>x.rows); assert(pw.some(r=>r.t===ORDERS.trials.n),'trials not offered for the pathway');
 S.my.org.d.community.lvl=0; const tw=ambMoreMoves(item('town')).flatMap(x=>x.rows).find(r=>r.t===ORDERS.openday.n); assert(tw&&tw.mv.some(m=>m.a==='deptLvl'&&m.x==='community'),'open day dead end has no fix'); });
check('PR2: Intervene marks what serves an ambition and fixes "nobody to do it"',()=>{
 item('town'); S.my.staff.commercial=null; showCommission(); assert(/FOR: WIN THE TOWN OVER/.test(MODAL),'no ambition tag'); assert(/data-a="(hire|deptLvl)" data-x="commercial"/.test(MODAL),'no fix for missing Commercial head'); });
return out;`;
const r=new Function('document','window','localStorage','Math','Date',js+'\n'+body)(doc,{addEventListener(){},scrollTo(){},__NM_TEST:1},{setItem(){},getItem(){return null},removeItem(){}},math,FixedDate);
for(const c of r)console.log((c.ok?'PASS ':'FAIL ')+c.n+(c.ok?'':' — '+c.e));
console.log(r.filter(c=>c.ok).length+'/'+r.length+' checks passed');if(r.some(c=>!c.ok))process.exitCode=1;
