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
 let h=ambitionsCard(); assert(/What should the club achieve this season\?/.test(h)&&/data-a="ambPick" data-x="pathway"/.test(h),'question not on Home');
 ACT.ambPick({x:'pathway'}); assert(UI.pl&&UI.pl.mode==='found'&&UI.pl.head==='pathway','planner not opened'); ACT.plExtra({x:'town'}); ACT.plDone({});
 assert(!S.my.plan.auto,'still provisional'); const hd=S.my.plan.items.find(i=>i.head); assert(hd.k==='pathway'&&S.my.plan.items.some(i=>i.k==='town'),'plan not set');
 assert(/The path/.test(MODAL)&&/Give the academy a pathway/.test(MODAL),'path not opened after choosing');
 h=ambitionsCard(); assert(/Season objectives/.test(h)&&/Next \(/.test(h)&&/data-a="ambView"/.test(h)&&!/ambPick/.test(h),'Home block wrong'); });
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
check('PR3: a department project proposal is shown against the ambition it serves',()=>{
 const it=item('pathway'); const m={id:'mT1',kind:'dec',tpl:'plan',ctx:{dept:'youth',k:'schools'},from:null,dept:'youth',title:'Proposal: Schools programme',body:'',choices:[{t:'Yes'},{t:'No'}],def:1,exp:S.t+3,t:S.t,y:S.year,w:S.week,read:false,done:false,pri:2};
 pushInbox(m); const tg=ambTags({kind:'msg',id:'mT1'}); assert(tg.length===1&&tg[0].it.id===it.id&&tg[0].rel==='helps','not tagged to the pathway');
 const h=officeDeskHTML(); assert(/NEEDS YOU/.test(h)&&/amb-chip helps">ACADEMY<\/span>Proposal: Schools programme/.test(h),'no chip on Home'); assert(/Helps: Give the academy a pathway — a department project/.test(h),'no relevance line');
 showAmbition(it.id); assert(/Needs you for this ambition/.test(MODAL)&&/Proposal: Schools programme/.test(MODAL)&&/data-a="ambDo"[^>]*msg/.test(MODAL),'not listed under the ambition'); });
check('PR3: routine untagged decisions collapse; cash trouble threatens the headline ambition',()=>{
 item('pathway'); S.my.inbox.forEach(m=>m.done=true); cw().req.length=0; if(cw().meet) cw().meet.open=false;
 pushInbox({id:'mT2',kind:'dec',tpl:'rivalTalk',ctx:{},from:null,dept:null,title:'A rival mocks the club',body:'',choices:[{t:'a'}],def:0,exp:S.t,t:S.t,y:S.year,w:S.week,read:false,done:false,pri:1});
 let h=officeDeskHTML(); assert(!/A rival mocks the club/.test(h)&&/\+ 1 other decision/.test(h),'routine item not collapsed');
 cw().req.push({id:'rqT',dept:'finance',k:'cash',ctx:{},title:'Cash will run short',body:'',opts:[['ok','ok']],def:'ok',exp:S.t+2,by:null});
 const tg=ambTags({kind:'cwOfficeRequest',id:'rqT'}); assert(tg.some(t=>t.it.k==='pathway'&&t.rel==='threatens'),'cash not a threat to the headline');
 h=officeDeskHTML(); assert(/amb-chip threatens">ACADEMY<\/span>Cash will run short/.test(h),'threat chip missing'); });
check('PR3: noise rule — no monthly academy report that can only say "nothing"',()=>{
 assert(typeof deskReport==='function','deskReport not reachable'); item('pathway'); myClub().fac.academy=0; S.my.org.acad=[]; for(const p of squadPlayers(myClub())) p.yth=false;
 if(!staff('youth')){ S.my.org.d.youth.lvl=1; const c=hireCandidates('youth')[0]; appointStaff('youth',c); }
 const n=S.my.inbox.length, top=S.my.inbox[0]; deskReport('youth'); assert(S.my.inbox.length===n&&S.my.inbox[0]===top,'empty academy report still sent');
 myClub().fac.academy=1; desk().material={}; deskReport('youth'); assert(S.my.inbox[0]!==top&&/Academy report/.test(S.my.inbox[0].title),'report suppressed even with a building'); });
check('PR3: the founding ends with the ambition question and the club starts with that ambition',()=>{
 startWizard(); assert(W&&W.step===1,'wizard not started'); wizardAct({x:'found'}); assert(W.step===4&&/Three-year strategic direction/.test(MODAL),'no ambition step');
 assert(!/data-y="survive"/.test(MODAL),'stay up offered to a bottom-tier club'); wizardAct({x:'found'}); assert(W&&W.step===4,'founded without an ambition');
 wizardAct({x:'amb',y:'pathway'}); wizardAct({x:'found'}); assert(W,'founded without a strategy'); wizardAct({x:'strategy',y:'academy'}); wizardAct({x:'strategyLegacy',y:'mayor'}); wizardAct({x:'found'}); assert(!W,'club not founded'); assert(S.my.strategy.k==='academy'&&S.my.amb.k==='mayor','founding horizons not independent');
 const hd=S.my.plan&&S.my.plan.items.find(i=>i.head); assert(hd&&hd.k==='pathway'&&!S.my.plan.auto,'plan not set from the founding'); assert(!/What do you want this club to become/.test(ambitionsCard()),'Home still asks'); });

check('PR4: an executed move records its own goal and cause; opening a hire screen does not',()=>{
 const it=item('pathway'); S.my.org.d.youth.lvl=0; S.my.staff.youth=null;
 ACT.ambDo({x:it.id,y:JSON.stringify(ambMv('Establish','deptLvl','youth',1))});
 assert(ambStoryRows(it.id).some(r=>r.by==='you'&&r.cause.startsWith('dept:youth:')),'missing actual decision');
 const n=ambStoryRows(it.id).length;ACT.ambDo({x:it.id,y:JSON.stringify(ambMv('Appoint','hire','youth'))});
 assert(ambStoryRows(it.id).length===n,'navigation recorded as execution');});
check('PR4: construction and completion are linked, with different actors',()=>{
 const it=item('pathway');myClub().fac.academy=0;S.my.projects=[];S.my.cash=500000;
 ACT.ambDo({x:it.id,y:JSON.stringify(ambMv('Build','build','academy'))});ACT.buildDo({x:'academy'});
 const p=S.my.projects.find(p=>p.fac==='academy');assert(p&&p.ambCause,'no project source');
 const src=ambStoryRows(it.id).find(r=>r.cause===p.ambCause);assert(src&&src.by==='you','no approval');
 p.left=1;projectsTick();assert(ambStoryRows(it.id).some(r=>r.cause==='complete:'+p.id&&r.by==='club'&&r.text.includes('your approval')),'completion not linked');});
check('PR4: Continue keeps the id and story; Change creates a new ambition',()=>{
 const it=item('pathway');ambRecord([it],'test:one','First step','you');it.st='missed';S.year++;
 setPlan({head:'pathway',extra:[],continueIds:[it.id]});assert(planItems()[0].id===it.id&&ambStoryRows(it.id).length===1,'history lost');
 setPlan({head:'tophalf',extra:[],continueIds:[]});assert(!planItems().some(i=>i.id===it.id),'not changed');});
check('PR4: AGM review names an unfinished step',()=>{
 const it=item('pathway');myClub().fac.academy=0;S.my.projects=[];ambTrackBlocks();
 const season={y:S.year,pos:10,profit:0};reckonPlan(season);
 assert(S.my.planResult.res[0].block&&ambReviewHtml({season}).includes('Unfinished:'),'no explanation');});
check('PR4: choices and draft are saved in the game state; migration accepts an old save',()=>{
 delete S.my.ambStory;migrate();assert(Array.isArray(S.my.ambStory),'missing migration');
 S.my.agm={step:2,season:{y:S.year-1},choices:{div:100},draft:{mode:'agm',head:'pathway',extra:[],continueIds:[]}};
 S=JSON.parse(JSON.stringify(S));UI.agmc=null;UI.pl=null;showAGM();
 assert(UI.agmc.div===100&&UI.pl.head==='pathway','AGM choices lost');});

check('PR4: council funding records world attribution only when construction actually starts',()=>{
 const it=item('pathway');myClub().fac.academy=0;S.my.projects=[];S.my.cash=500000;
 const gate=academyGiftAffordable;
 try{academyGiftAffordable=()=>false;EV.councilGift.fx(0,{});assert(!S.my.projects.length&&!ambStoryRows(it.id).length,'refusal logged as construction');
 academyGiftAffordable=()=>true;EV.councilGift.fx(0,{});}finally{academyGiftAffordable=gate;}
 const p=S.my.projects.find(p=>p.fac==='academy');
 assert(p&&ambStoryRows(it.id).some(r=>r.cause===p.ambCause&&r.by==='world'),'world attribution missing');
 p.left=1;projectsTick();assert(ambStoryRows(it.id).some(r=>r.cause==='complete:'+p.id&&r.text.includes('council funding')),'source missing in completion');});
check('PR4: actual club promotion and subsequent debut use the recorded cause',()=>{
 const it=item('pathway');myClub().fac.academy=1;academyIntake();const p=acadPlayers()[0];assert(p,'no academy player');
 promoteYouth(p);const src=ambStoryRows(it.id).find(r=>r.cause==='graduate:'+p.id);assert(src&&src.by==='club','autonomous action not recorded');
 assert(ambGraduateFeedback(p,'debut').includes('club decision'),'no source on feedback');});

check('PR5: headline is sole source, including migration and legacy mandate action',()=>{
 const it=item('pathway');assert(S.my.man.manager.obj==='youth','wrong derived policy');
 S.my.man.manager.obj='promotion';migrate();assert(S.my.man.manager.obj==='youth'&&planItems()[0].id===it.id,'migration overwrote plan');
 ACT.mandate({x:'manager',y:'obj'},{value:'promotion'});assert(S.my.man.manager.obj==='youth','old mandate changed policy');
 revisePlan({head:'tophalf',extra:[]});assert(S.my.man.manager.obj==='tophalf','revision not synced');});
check('PR5: manager request revises actual plan and costs apply',()=>{
 item('promotion');const old=ambHeadItem();const result=EV.deskAsk.fx(0,{kind:'objective'});
 assert(ambHeadItem().k==='tophalf'&&old.st==='dropped'&&S.my.man.manager.obj==='tophalf','request bypassed plan: '+result);});
check('PR5: academy pathway initiative revises headline, and lock blocks changes',()=>{
 item('tophalf');assert(ux12Mandate('manager','obj','youth','test')&&ambHeadItem().k==='pathway','initiative did not revise plan');
 S.my.plan.headLock={k:'pathway',until:S.t+8};assert(boardLocked('manager','obj'),'lock missing');
 revisePlan({head:'tophalf',extra:[]});assert(ambHeadItem().k==='pathway'&&S.my.man.manager.obj==='youth','lock bypassed');});
check('PR5: legacy matches headline and displays actual progress; completion opens next choice',()=>{
 const it=item('pathway');S.my.amb=null;S.my.ambDone=[];assert(ambitionOptions().some(k=>legacyFits(k,'pathway')),'no matching legacy');
 S.my.amb={k:'beloved',y:S.year,by:S.my.owner};S.my.sh.fans=90;assert(legacyProgress(S.my.amb)==='90 / 90 supporter mood','bad progress');
 checkAmbition();assert(!S.my.amb&&S.my.ambDone.some(x=>x.k==='beloved')&&/Choose your legacy/.test(legacyHomeHtml()),'next legacy absent');
 assert(ambStoryStore().some(r=>r.cause.startsWith('legacy:')),'story absent');});
check('PR5: delivered ambition opens next suggestion, and AGM uses plan verdict',()=>{
 const it=item('pathway');myClub().fac.academy=0;for(const p of squadPlayers(myClub()))p.yth=false;
 S.my.lastObj={obj:'youth',met:true};reckonPlan({y:S.year,pos:4,profit:0});assert(S.my.lastObj.met===false,'youth incorrectly met');
 S.my.planResult.res[0].kept=true;assert(/Built on:/.test(legacyBuiltOn())&&/Suggested next ambition/.test(legacyBuiltOn()),'no follow-up');});


check('PR5: manager board links to plan, reports name the headline instead of a separate objective',()=>{
 item('pathway');assert(!boardKeys('manager').includes('obj'),'board still allows objective');
 assert(/Follows the season plan: Give the academy a pathway/.test(boardMandate('manager')),'board does not show plan');
 const letter=deskLetter(staff('manager')||owner(),'manager',{pos:8,target:4,inj:0,low:0});
 assert(/academy pathway/.test(letter)&&!/meeting our league target/.test(letter),'letter has separate verdict');});
check('PR5: legacy choice via actual queue persists and cannot expire into a silent choice',()=>{
 item('pathway');S.my.amb=null;S.my.ambDone=[];const m=queueEvent('chooseAmbition',{fromHome:true,goal:'pathway',owner:S.my.owner});
 assert(m&&m.ctx.opts.includes('academy'),'missing fitting offer');assert(/LEGACY/.test(officeDeskHTML()),'missing Home label');
 m.exp=S.t;inboxExpire();assert(!m.done&&!S.my.amb,'legacy was auto-selected');
 resolveMsg(m.id,m.ctx.opts.indexOf('academy'));assert(S.my.amb?.k==='academy','legacy choice failed');});
check('PR5: real AGM fixture retains headline when older caller supplies obj without plan',()=>{
 const it=item('pathway');it.st='missed';S.my.agm={step:3,season:{y:S.year-1}};S.my.pending=['agm'];const b=agmBudgetSuggestion();
 finishAGM({t:b.t,w:b.w,p:0,div:0,obj:'promotion'});
 assert(!S.my.agm&&ambHeadItem().id===it.id&&S.my.man.manager.obj==='youth','AGM legacy argument overrode plan');});

check('PR5: visual report uses a recorded ambition, never a separate target metric',()=>{
 const html=ibBriefing({reportData:{type:'manager',pos:8,target:4,headline:'pathway',progress:'1/3 graduates',form:[],injured:0},body:'Report',lines:[]});
 assert(/Season plan: Give the academy a pathway/.test(html)&&/1\/3 graduates/.test(html)&&!/>Target</.test(html),'report shows independent target');});

check('Strategy: migration preserves annual plan and legacy; direction is relative',()=>{
 const it=item('pathway');S.my.growthDirection='academy';delete S.my.strategy;S.my.amb={k:'mayor',y:S.year,by:S.my.owner};migrate();const s=S.my.strategy;
 assert(s.k==='academy'&&!s.auto&&s.to===s.from+2&&s.targets.every(t=>t.goal>t.base),'bad term or targets');assert(ambHeadItem().id===it.id&&S.my.amb.k==='mayor','migration altered goals');assert(S.my.man.manager.obj==='youth','annual direction drift');});
check('Strategy: ordinary annual revision does not reset the strategy',()=>{
 item('pathway');S.my.strategy=strategyNew('academy');strategySync();const s=S.my.strategy;revisePlan({head:'tophalf',extra:[]});assert(S.my.strategy===s&&S.my.growthDirection==='academy'&&S.my.man.manager.obj==='tophalf','annual revision reset strategy');});
check('Strategy: early change needs actual vote, survives JSON reload and is applied once',()=>{
 item('pathway');S.my.strategy=strategyNew('academy');strategySync();strategyPropose('replace','sustainable');const v=S.my.strategy.pending;
 assert(S.my.growthDirection==='academy','proposal executed without vote');S=JSON.parse(JSON.stringify(S));migrate();assert(strategyMotionValid(v.ctx),'motion lost on reload');
 S.my.shares={[S.my.owner]:100};assert(execVote(v)&&S.my.strategy.k==='sustainable','vote failed');assert(!execVote(v)&&S.my.strategy.history.length===1,'replay applied twice');});
check('Strategy: third AGM review and explicit renewal archive the old term',()=>{
 item('pathway');S.my.strategy=strategyNew('academy');strategySync();const s=S.my.strategy;S.year=s.to+1;S.my.agm={step:2,season:{y:s.to},choices:{},draft:null};S.my.pending=['agm'];s.annual.push({y:s.to,values:strategyValues(s),blockers:[]});assert(strategyDue(),'missing review');
 ACT.strategyReviewChoose({x:'academy',y:'renew'});S=JSON.parse(JSON.stringify(S));migrate();assert(S.my.agm.strategyChoice.mode==='renew','review lost');
 const b=agmBudgetSuggestion();finishAGM({t:b.t,w:b.w,div:0,plan:{head:'pathway',extra:[]}});assert(S.my.strategy.from===S.year&&S.my.strategy.history.length===1&&!S.my.agm,'renewal failed');});

check('Strategy: rejected vote cannot change direction; adjustment retains term and history',()=>{
 item('pathway');S.my.strategy=strategyNew('academy');strategySync();const s=S.my.strategy;strategyPropose('replace','sustainable');const v=s.pending;
 const other=Object.values(S.P).find(p=>p.alive&&p.id!==S.my.owner);S.my.shares={[S.my.owner]:10,[other.id]:90};const st=voteStance;try{voteStance=()=>({yes:false,why:'Against',s:-30});assert(!execVote(v),'minority carried vote');}finally{voteStance=st;}
 assert(s.k==='academy'&&!s.pending,'failed vote changed strategy');S.my.shares={[S.my.owner]:100};strategyPropose('adjust','academy');const a=s.pending;assert(execVote(a)&&s.to===s.from+2&&s.rev===1&&s.changes.length===1,'adjustment changed term');});
check('Strategy: season reset retains genuine graduates recorded at previous AGM',()=>{
 item('pathway');const s=S.my.strategy=strategyNew('academy');const p=squadPlayers(myClub())[0];p.yth=true;p.sApps=5;strategyAnnual({y:S.year,pos:10});p.sApps=0;assert(strategyMeasure('graduates',s)>=1,'season reset lost graduate milestone');});
return out;`;
const r=new Function('document','window','localStorage','Math','Date',js+'\n'+body)(doc,{addEventListener(){},scrollTo(){},__NM_TEST:1},{setItem(){},getItem(){return null},removeItem(){}},math,FixedDate);
for(const c of r)console.log((c.ok?'PASS ':'FAIL ')+c.n+(c.ok?'':' — '+c.e));
console.log(r.filter(c=>c.ok).length+'/'+r.length+' checks passed');if(r.some(c=>!c.ok))process.exitCode=1;
