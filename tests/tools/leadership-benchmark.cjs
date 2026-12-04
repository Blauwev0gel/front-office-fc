'use strict';
// PR62 block 0a: headless leadership comparison scaffold. No production code edits.
// Run from repository root: node tests/tools/leadership-benchmark.cjs --seed=321 --weeks=46 --profile=all --replay
// Quick-start, mocked DOM; not a browser test or a complete leadership-policy acceptance suite.
const PROFILES=['passive','delegated','active','poor'];
function run(html,{seed=321,weeks=46,profile='passive'}={}){
 if(!PROFILES.includes(profile)||!Number.isInteger(seed)||seed<1||seed>2147483647||!Number.isInteger(weeks)||weeks<1)throw Error('Invalid benchmark configuration');
 const js=html.slice(html.indexOf('<script>')+8,html.lastIndexOf('</script>'));
 const el=()=>({addEventListener(){},querySelector(){return null},querySelectorAll(){return[]},classList:{add(){},remove(){},toggle(){}},style:{},className:''});
 const doc={addEventListener(){},getElementById(){return null},querySelector(){return null},querySelectorAll(){return[]},createElement:el,body:el()};
 const math=Object.create(Math);let randomCalls=0; math.random=()=>{randomCalls++;return 0;};
 class FixedDate extends Date{constructor(...a){super(...(a.length?a:[seed]));}static now(){return seed;}}
 const errors=[];const logger={...console,error(...a){errors.push(a.map(String).join(' '));}};
 const body=`
 openModal=()=>{};closeModal=()=>{};render=()=>{};showPaper=()=>{};autosave=()=>{};toast=()=>{};
 const profile=CFG.profile, decisions=[], snapshots=[], results=[], seen=new Set();
 let ticks=0, failure=null, startSeed=null, startState=null, lastPlanYear=null;
 const expiredLegacy=new Set();
 const record=(kind,data)=>decisions.push({t:S.t,y:S.year,w:S.week,kind,...data});
 const count={}; const bump=k=>count[k]=(count[k]||0)+1;
 // Observers only: never create offers or change outcomes.
 const watch=(name)=>{const f=eval(name);eval(name+'=function(){bump("'+name+'");return f.apply(this,arguments);}');};
 for(const n of ['aiTransfers','aiBidsForMine','cwApproach','cwYouthFound','startProject','recruitKid','promoteYouth','takeLoan','boardVote','initiativeStart','cwOpenMeeting','cwRequest','cwResolve']) watch(n);
 startWizard();startSeed=S.rs;wizardAct({x:'quick'});
 if(!S.my)throw Error('Quick-start did not found club');
 startState=JSON.stringify(S);
 function snap(){const m=S.my,c=myClub(),risk=financeRisk();return {t:S.t,y:S.year,w:S.week,division:c.div+1,rank:leaguePos(c.id),cash:m.cash,wealth:m.wealth,wageBudget:m.budget.wage,playerWages:playerWages(c),staffWages:staffWages(),orgWages:orgWages(),projectedNet:risk.net,reserve:risk.reserve,financeRisk:risk.level,fac:{...c.fac},squad:squadPlayers(c).length,academy:acadPlayers().length,deptLevels:Object.fromEntries(Object.keys(DEPTS).map(k=>[k,OD(k).lvl])),staff:{...m.staff},projects:m.projects.length,loans:m.loans.length,shares:{...m.shares},pendingInbox:m.inbox.filter(x=>x.kind==='dec'&&!x.done).length,pendingCW:cw().req.length,plan:m.plan?{y:m.plan.y,items:m.plan.items.map(i=>({k:i.k,st:i.st}))}:null,gameOver:m.gameOver||null};}
 function mandate(dept,key,value){if(S.my.man[dept]?.[key]===value||!MANDATES[dept]?.[key]?.opts?.[value])return;ACT.mandate({x:dept,y:key},{value});record('mandate',{dept,key,value});}
 function authority(dept,value){if(!staff(dept)||S.my.auto[dept]===value)return;ACT.auto({x:dept,y:value});record('authority',{dept,value});}
 function setup(){if(profile==='passive')return;
  const poor=profile==='poor', active=profile==='active';
  mandate('finance','stance',poor?'bold':'prudent');
  mandate('manager','obj',poor?'promotion':'tophalf');
  mandate('dof','focus',poor?'proven':active?'potential':'bargain');
  mandate('dof','sell',poor?'sell':'balance');
  mandate('commercial','tix',poor?'premium':'affordable');
  mandate('commercial','spon',poor?'bidder':'local');
  for(const k of ['manager','dof','youth','commercial','finance','ops','medical','community'])authority(k,poor?'consult':'free');
 }
 function annual(){const b=agmBudgetSuggestion();const obj=profile==='passive'?(S.my.man.manager.obj||'survive'):profile==='poor'?'promotion':'tophalf';
  if(profile!=='passive'){setup();const head=profile==='poor'&&myClub().div>0?'promotion':'tophalf';const extra=profile==='poor'?['cup','crowds']:profile==='active'?['books','partners']:['books'];if(lastPlanYear!==S.year){setPlan({head,extra});lastPlanYear=S.year;record('plan',{head,extra});}}
  const budget=profile==='passive'?b:agmBudgetSuggestion();
  finishAGM({t:budget.t,w:budget.w,obj,div:0});record('agm',{...budget,obj});
 }
 function hireVacant(){if(profile==='passive'||S.week%8!==1)return;
  const m=S.my,risk=financeRisk();if(!['healthy','watch'].includes(risk.level)||m.cash<risk.reserve*2)return;
  const rolesToTry=profile==='active'?['manager','dof','youth','commercial']:['manager','dof','commercial'];
  for(const role of rolesToTry){if(staff(role)||OD(role).lvl<1)continue;
   const candidates=hireCandidates(role).map(id=>S.P[id]).filter(p=>willingStaff(p)&&p.wage<=Math.max(0,risk.net)*.5);
   candidates.sort((a,b)=>profile==='poor'?b.wage-a.wage:b.skill-a.skill||a.wage-b.wage);
   if(candidates.length){const p=candidates[0];ACT.hireDo({x:p.id,y:role});record('hire',{role,id:p.id,wage:p.wage,skill:p.skill,appointed:staff(role)?.id===p.id});break;}
  }
 }
 function choice(r){const has=x=>r.opts.some(o=>o[1]===x), rec=has(r.rec)?r.rec:r.def;
  if(profile==='poor'){const impulsive={cash:'accept',surplus:'wages',sign:'yes',fac:'delay',hire:'yes',terms:'push'}[r.k];if(impulsive&&has(impulsive))return impulsive;}
  return rec;
 }
 function proposals(){if(profile==='passive')return;
  for(const r of cw().req.slice()){if(!cw().req.some(x=>x.id===r.id))continue;
   const code=choice(r);if(!r.opts.some(o=>o[1]===code))continue;
   // Reserved proposals are explicit decisions, never delegated en masse.
   if(profile==='delegated'&&['amateur','acad','minutes'].includes(r.k)&&r.def===code)continue;
   const result=cwResolve(r.id,code);record('proposal',{id:r.id,k:r.k,code,rec:r.rec,result:result??null,closed:!cw().req.some(x=>x.id===r.id)});
  }
  const m=cw().meet;if(!m?.open)return;
  for(const [i,it] of m.agenda.entries()){if(m.decided[i]||it.k==='req')continue;
   const has=x=>it.opts.some(o=>o[1]===x);let code=it.rec;
   if(profile==='delegated')code=it.k==='invest'?'staff':it.k==='gap'?'none':code;
   if(profile==='poor')code=it.k==='invest'?'build':it.k==='gap'?'buy':code;
   if(!has(code))continue;cwDecideItem(i,code);record('meeting',{id:m.t,index:i,k:it.k,code,executed:m.decided[i]===code});
  }
 }
 function proactive(){
  if(profile!=='active')return;
  if(S.week===18&&financeRisk().net<0&&S.my.plan&&!S.my.plan.items.some(i=>i.k==='books'&&i.st==='open')){
   revisePlan({head:'tophalf',extra:['books','partners']});record('revisePlan',{reason:'Negative published forecast'});
  }
  if(S.week%8!==2)return;
  const dept=financeRisk().net<0?'finance':S.week%16===2?'commercial':'dof';
  if(!cwCanStart(dept))return;
  const options=cwAsks(dept),o=options[0];if(!o)return;
  const before=new Set(cw().streams.map(s=>s.id));
  ACT.cwStart({x:o[0],y:JSON.stringify(o[1])});
  const created=cw().streams.find(s=>!before.has(s.id));
  record('targetedOrder',{dept,order:o[0],label:o[2],created:created?.id??null});
 }
 function legacy(){if(profile==='passive')return;
  // Incomplete legacy policy: explicit decisions only for known, visible crisis/bid choices;
  // all other legacy events expire by the existing engine. Never invent a choice index.
  for(const x of S.my.inbox.slice()){if(x.done||x.kind!=='dec'||!['cashCrisis','bid'].includes(x.tpl))continue;
   const code=x.tpl==='cashCrisis'?(profile==='poor'?3:2):1;
   if(!x.choices?.[code])continue;
   resolveMsg(x.id,code);record('legacy',{id:x.id,tpl:x.tpl,code,closed:!!x.done});
  }
 }
 snapshots.push(snap());
 if(profile!=='passive'){setup();if(!S.my.pending.includes('agm')){const head=profile==='poor'?'promotion':'tophalf',extra=profile==='active'?['books','partners']:['books'];setPlan({head,extra});lastPlanYear=S.year;record('plan',{head,extra});}}
 for(let i=0;i<CFG.weeks&&!S.my.gameOver;i++){try{
   if(S.my.pending.includes('agm'))annual();
   hireVacant();proposals();legacy();proactive();
   for(const x of S.my.inbox)if(x.kind==='dec'&&!seen.has(x.id)){seen.add(x.id);bump('legacyDecision:'+x.tpl);}
   const before=S.t;advance();if(S.t!==before+1)throw Error('Advance did not move exactly one week');ticks++;
   const m=S.my,c=myClub();for(const x of m.inbox){if(x.kind==='dec'&&x.done&&x.auto&&!expiredLegacy.has(x.id)){expiredLegacy.add(x.id);bump('naturalLegacyExpiry:'+x.tpl);}}if(!Number.isFinite(m.cash)||!Number.isFinite(m.wealth))throw Error('Non-finite finance');
   results.push({t:S.t,cash:m.cash,division:c.div+1,rank:leaguePos(c.id),risk:financeRisk().level,squad:squadPlayers(c).length,fac:{...c.fac},activeProjects:m.projects.length});
   if(S.week===1)snapshots.push(snap());
  }catch(e){failure={t:S.t,message:String(e.stack||e)};break;}}
 snapshots.push(snap());
 return {seed:CFG.seed,startSeed,profile,requestedWeeks:CFG.weeks,ticks,failure,gameOver:S.my.gameOver||null,snapshots,results,decisions,count,startState,endState:JSON.stringify(S)};
 `;
 const out=new Function('document','window','localStorage','Math','Date','console','CFG',js+'\n'+body)(doc,{addEventListener(){},__NM_TEST:1},{setItem(){},getItem(){return null},removeItem(){}},math,FixedDate,logger,{seed,weeks,profile});
 out.randomCalls=randomCalls;out.loggedErrors=errors;return out;
}
function report(r){const {startState,endState,...rest}=r;return rest;}
function compare(a,b){return {sameStart:a.startState===b.startState,sameEnd:a.endState===b.endState,sameTrace:JSON.stringify(report(a))===JSON.stringify(report(b)),complete:!a.failure&&!b.failure&&(a.ticks===a.requestedWeeks||!!a.gameOver)&&(b.ticks===b.requestedWeeks||!!b.gameOver)};}
module.exports={run,report,compare,PROFILES};
if(require.main===module){
 const fs=require('node:fs'),crypto=require('node:crypto'),cp=require('node:child_process');
 const args=Object.fromEntries(process.argv.slice(2).map(a=>{const [k,v]=a.replace(/^--/,'').split('=');return [k,v??true];}));
 const html=fs.readFileSync('playtest/chatgpt.html','utf8'),weeks=Number(args.weeks||46),seeds=String(args.seed||321).split(',').map(Number),profiles=args.profile==='all'?PROFILES:[args.profile||'passive'];
 const output={source:{sha256:crypto.createHash('sha256').update(html).digest('hex'),commit:cp.execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim()},runs:[]};let bad=false;
 for(const seed of seeds){let initial=null;for(const profile of profiles){try{const r=run(html,{seed,weeks,profile}),sameInitial=initial===null||initial===r.startState;initial??=r.startState;const replay=args.replay?compare(r,run(html,{seed,weeks,profile})):null;
 output.runs.push({...report(r),sameInitial,replay});if(r.failure||r.loggedErrors.length||!sameInitial||r.randomCalls!==1||replay&&(!replay.sameStart||!replay.sameEnd||!replay.sameTrace||!replay.complete))bad=true;
 }catch(e){bad=true;output.runs.push({seed,profile,failure:String(e.stack||e)});}}}
 const json=JSON.stringify(output,null,2);if(args.out)fs.writeFileSync(args.out,json+'\n');else console.log(json);if(bad)process.exitCode=1;
}
