// Regression: the proposal model — departments advise (issue, evidence, options, recommendation), the chairman
// decides or leaves it to the staff; authority (Free hand / Ask me first) controls how much comes up.
// node tests/proposals.cjs [playtest/chatgpt.html]
const fs=require('node:fs');
const html=fs.readFileSync(process.argv[2]||'playtest/chatgpt.html','utf8');
const js=html.slice(html.indexOf('<script>')+8,html.lastIndexOf('</script>'));
const el=()=>({addEventListener(){},querySelector(){return null},querySelectorAll(){return[]},classList:{add(){},remove(){},toggle(){}},style:{}});
const doc={addEventListener(){},getElementById(){return null},querySelector(){return null},querySelectorAll(){return[]},createElement:el,body:el()};
const body=`
openModal=()=>{};closeModal=()=>{};render=()=>{};showPaper=()=>{};autosave=()=>{};toast=()=>{};
const out=[];const ok=(n,c,i)=>out.push({n,pass:!!c,info:c?undefined:i});
Date.now=()=>4242;Math.random=(()=>{let x=777;return()=>((x=(x*16807)%2147483647)/2147483647);})();
startWizard();wizardAct({x:'quick'});
let m=S.my, c=myClub();
const week=()=>{ m=S.my; if(m.pending.includes('agm')){const b=agmBudgetSuggestion();finishAGM({t:b.t,w:b.w,obj:'survive',div:0});} for(const x of m.inbox) if(x.kind==='dec'&&!x.done) resolveMsg(x.id,x.def); advance(); };
const T=(n,f)=>{ try{ f(); }catch(e){ ok(n+' (threw)',false,e.stack.split('\\n').slice(0,3).join(' | ')); } };
for(const k of ['finance','commercial','medical','community']) if(!staff(k)){ const cs=hireCandidates(k); if(cs&&cs[0]) appointStaff(k,cs[0]); }
const w=cw();
// 1. every request is a proposal
T('format',()=>{ w.req=[]; m.cash=Math.max(m.cash,50000); const s=cwNew('facility',{fac:'stadium'},'chairman'); s.st='ready'; s.out={cond:40,lvl:c.fac.stadium,fix:600,next:null,why:null,metric:null};
  const r=cwRequest('ops','fac',{s:s.id},'Stadium needs attention','Test',[['Repair','repair'],['Volunteer','volunteer'],['Leave it','delay']],'delay');
  ok('a proposal carries a recommendation, evidence and consequences',r.rec==='repair'&&r.ev.length>=2&&r.notes.repair,JSON.stringify([r.rec,r.ev,r.notes]));
  ok('the recommended option leads',r.opts[0][1]===r.rec);
  const h=cwReqHTML(r.id); ok('the proposal shows evidence, the recommendation and consequences',h.includes('cwp-ev')&&h.includes('★')&&h.includes('About +25% condition'));
  w.req=[]; w.streams=[]; });
// 2. leave it to the staff
T('delegate',()=>{ w.req=[]; const fd=staff('finance'); const r=cwRequest('finance','cash',{},'Cash test','Test',[['Freeze','freeze'],['Accept','accept']],'accept',true);
  ok('the cash proposal names a recommendation',!!r.rec);
  const before=(fd.mem||[]).find(x=>x.t==='Chairman trusted my judgement'); const msg=cwDelegate(r.id);
  ok('leaving it to the staff applies their recommendation once',!w.req.includes(r)&&(r.rec!=='freeze'||w.freeze===S.t+12),[r.rec,w.freeze]);
  ok('it is recorded as a staff decision',cwpDec()[0].by==='staff'&&cwpDec()[0].title==='Cash test');
  ok('the head remembers being trusted',(fd.mem||[]).some(x=>x.t==='Chairman trusted my judgement'));
  ok('a closed proposal cannot be delegated again',cwDelegate(r.id)===null); w.freeze=0; });
// 3. authority is the density control
T('authority',()=>{ w.req=[]; const p=squadPlayers(c).filter(p=>age(p)<=21)[0]||(()=>{ const y=genPlayer(20,'MF',{age:19}); addToClub(y,c); return y; })();
  const mk=()=>cwPropose('manager','minutes',{pid:p.id},'Game time for '+pname(p)+'?','Test',[['Commit','yes'],['Programme','later'],['Not now','no']],'no',{rec:'yes',ev:['x'],notes:{}});
  m.auto.manager='free'; w.commits=w.commits.filter(cm=>cm.pid!==p.id); const r1=mk();
  ok('under Free hand a routine proposal is decided by the department',!w.req.some(r=>r.k==='minutes')&&w.commits.some(cm=>cm.st==='open'&&cm.pid===p.id)&&cwpDec()[0].by==='authority');
  w.commits=w.commits.filter(cm=>cm.pid!==p.id); m.auto.manager='consult'; const r2=mk();
  ok('under Ask me first it comes to the chairman',w.req.some(r=>r.k==='minutes')&&officeItems().some(x=>x.id===r2.id));
  ok('the same proposal is not raised twice',mk()===null);
  cwResolve(r2.id,'yes'); ok('deciding it creates the commitment',w.commits.some(cm=>cm.st==='open'&&cm.pid===p.id));
  const xi=xiList(pickXI(c)).map(q=>q.real?q.real.id:q.id); ok('the manager plays a player he committed to (if fit)',p.inj>0||xi.includes(p.id)||squadPlayers(c).filter(q=>q.pos===p.pos&&q.inj<=0).length>6,xi.length);
  m.cash=Math.max(m.cash,financeRisk().reserve*5); m.auto.finance='free'; w.known={}; cwpTick();
  ok('money matters reach the chairman even under Free hand',!w.req.some(r=>r.k==='surplus')||w.req.find(r=>r.k==='surplus').dept==='finance');
  w.commits=[]; w.req=[]; });
// 4. commercial terms: real choice, no replay
T('terms',()=>{ w.req=[]; m.auto.commercial='consult'; const it={id:uid('sp'),n:'Test Timber',local:true,st:2,prog:60,val:200}; m.org.pipe=[it]; const d0=(m.deals||[]).length; cwpTick();
  const r=w.req.find(x=>x.k==='terms'); ok('a lead at the proposal stage becomes a terms proposal',!!r&&r.opts.length===4&&it.prog<0);
  commercialWeekly(); ok('the lead waits for the decision instead of signing itself',(m.deals||[]).length===d0&&m.org.pipe.includes(it));
  cwResolve(r.id,'two'); ok('deciding signs or loses the lead exactly once',!m.org.pipe.includes(it)&&((m.deals||[]).length===d0+1)===(r.out==='signed'),[r.out,(m.deals||[]).length-d0]);
  const n=(m.deals||[]).length; cwResolve(r.id,'two'); ok('no replay',(m.deals||[]).length===n);
  m.auto.commercial='free'; const it2={id:uid('sp'),n:'Free Hand Ltd',local:false,st:2,prog:70,val:300}; m.org.pipe=[it2]; cwpTick();
  ok('under Free hand Commercial agrees terms itself and reports it',!w.req.some(x=>x.k==='terms')&&!m.org.pipe.includes(it2)&&cwpDec()[0].k==='terms'); m.auto.commercial='consult'; });
// 5. money gates and medical specialist
T('specialist',()=>{ w.req=[]; m.auto.medical='consult'; w.known={}; w.medHist=[{n:1},{n:4}]; m.boosts=(m.boosts||[]).filter(b=>b.src!=='cwspec'); cwpTick();
  const r=w.req.find(x=>x.k==='specialist'); ok('a run of injuries brings a specialist proposal',!!r);
  const cash=m.cash; m.cash=financeRisk().reserve; const msg=cwResolve(r.id,'yes'); ok('it cannot breach the operating reserve',/reserve/.test(msg)&&!(m.boosts||[]).some(b=>b.src==='cwspec'));
  m.cash=cash+50000; w.known={}; w.medHist=[{n:1},{n:5}]; cwpTick(); const r2=w.req.find(x=>x.k==='specialist'); const c0=m.cash; cwResolve(r2.id,'yes');
  ok('with money it is paid once and takes effect',m.cash===c0-r2.ctx.cost&&(m.boosts||[]).some(b=>b.src==='cwspec'));
  cwResolve(r2.id,'yes'); ok('not paid twice',m.cash===c0-r2.ctx.cost); });
// 6. surplus is the chairman's call
T('surplus',()=>{ w.req=[]; w.known={}; m.cash=financeRisk().reserve*6+10000; const nf=financeRisk; financeRisk=()=>({...nf(),net:500}); const sw=S.week; S.week=4; m.auto.finance='free'; cwpTick(); S.week=sw; financeRisk=nf;
  const r=w.req.find(x=>x.k==='surplus'); ok('a surplus proposal reaches the chairman under Free hand',!!r);
  const b=m.budget.wage; cwResolve(r.id,'wages'); ok('raising the wage budget applies once',m.budget.wage===b+r.ctx.wk); cwResolve(r.id,'wages'); ok('no replay',m.budget.wage===b+r.ctx.wk); });
// 7. interface: pulse, asks, decision log, meetings, Home
T('ui',()=>{ w.req=[]; const s=cwNew('search',{pos:'DF',mode:'alt'},'dept'); const pl=cwPulse('dof'); ok('the pulse shows current work and the next expected proposal',/Find a/.test(pl.now)&&/signing recommendation/.test(pl.next||''),JSON.stringify(pl));
  const html=departmentPageHTML('dof'); ok('the department page shows the pulse, asks and the authority scope',html.includes('cwp-pulse')&&html.includes('Ask the department')&&departmentPageHTML('finance').includes('cwp-scope'));
  ok('the universal task picker is gone from Work',!vWork().includes('data-a="cwGive"'));
  ok('Home department rows carry the pulse',officeDepartmentsHTML().includes('Find a'));
  w.streams=[];
  const r=cwRequest('finance','cash',{},'Meeting cash','Test',[['Freeze','freeze'],['Accept','accept']],'accept',true); cwOpenMeeting('called');
  ok('a meeting shows the recommendation and a leave-it-to-the-staff route',w.meet.open&&cwMeetingHTML().includes('★')&&cwMeetingHTML().includes('cwMeetStaff'));
  ACT.cwMeetStaff(); ok('leaving the meeting to the staff decides every matter once',w.meet.agenda.every((it,i)=>w.meet.decided[i])&&!w.req.includes(r));
  w.meet.open=false; w.freeze=0; });
// 8. expiry, save/load
T('expiry',()=>{ w.req=[]; const r=cwRequest('finance','cash',{},'Expiry cash','Test',[['Freeze','freeze'],['Accept','accept']],'accept',true); r.exp=S.t; cwWeekly();
  ok('an unanswered proposal falls back to the default and is recorded as such',!w.req.includes(r)&&cwpDec().some(d=>d.title==='Expiry cash'&&d.by==='default'));
  const cs=JSON.stringify(S); S=JSON.parse(cs); m=S.my; c=myClub(); migrate(); ok('save/load keeps the decision record',cwpDec().some(d=>d.title==='Expiry cash')); });
// 9. a season with no input: departments speak up, nothing breaks
T('season',()=>{ m=S.my; for(const k of Object.keys(m.auto)) m.auto[k]='consult'; cw().req=[]; const d0=cwpDec().length; const kinds=new Set(), depts=new Set(); let errs=0;
  for(let i=0;i<40;i++){ try{ week(); }catch(e){ errs++; } for(const r of cw().req){ kinds.add(r.k); depts.add(r.dept); } }
  for(const d of cwpDec().slice(0,cwpDec().length-d0)){ kinds.add(d.k); depts.add(d.dept); }
  ok('forty weeks without input run cleanly',errs===0,errs);
  ok('proposals come from several departments',depts.size>=3,[...depts].join(','));
  ok('unanswered proposals do not pile up',cw().req.length<=8,cw().req.length); });
// 10. structure: a missing department is proposed when the club needs it
T('establish',()=>{ const k=CW_DEPTS.find(k=>k!=='manager'&&OD(k)&&OD(k).lvl===0); if(!k){ ok('no unestablished department left to test',true); return; } cw().req=[]; cw().known={}; S.week=Math.max(S.week,8);
  const need={dof:()=>{},youth:()=>{},medical:()=>{ cw().medHist.push({n:3}); },finance:()=>{ m.cash=0; },commercial:()=>{ m.deals=[]; },ops:()=>{ for(const f in m.org.cond) m.org.cond[f]=50; },community:()=>{ m.sh.fans=20; }}[k]; need&&need();
  for(const j of CW_DEPTS) if(j!==k&&j!=='manager') cwRemember('est:'+j,'skip'); cwpTick(); const r=cw().req.find(x=>x.k==='establish');
  ok('a department that does not exist is proposed with a reason',!!r&&r.ctx.dept===k&&r.ev.length>=2,k);
  if(r){ cwResolve(r.id,'yes'); ok('accepting establishes it with volunteers, once',OD(k).lvl===1); cwResolve(r.id,'yes'); ok('no replay',OD(k).lvl===1); } });
// 11. mandates and defaults
T('mandate',()=>{ if(staff('dof')) sackStaff('dof'); m.auto.manager='free'; ok('without a recruitment head the manager works under his own authority',cwCover('dof').kind!=='manager'||cwFree('dof'));
  m.auto.manager='consult'; ok('with the manager on Ask me first, recruitment asks too',cwCover('dof').kind!=='manager'||!cwFree('dof')); m.auto.manager='free';
  cw().req=[]; const p=genPlayer(20,'MF',{age:17,loc:true}); p.club=null; p._lo=50; p._hi=60; const r=cwRequest('youth','amateur',{pid:p.id},'Amateur test','Test',[['Bring him in','yes'],['Keep in touch','watch']],'watch');
  ok('an unanswered low-risk proposal follows the staff advice',r.lowRisk&&r.def===r.rec,[r.def,r.rec]);
  const c2=cwRequest('finance','cash',{},'Cash default','Test',[['Freeze','freeze'],['Accept','accept']],'accept',true); ok('money keeps its cautious default',c2.def==='accept'&&!c2.lowRisk); cw().req=[]; });
return out;`;
const res=new Function('document','window','localStorage',js+'\n'+body)(doc,{addEventListener(){},__NM_TEST:1},{setItem(){},getItem(){return null},removeItem(){}});
const fail=res.filter(x=>!x.pass); for(const x of res) console.log((x.pass?"PASS ":"FAIL ")+x.n+(x.pass?"":" :: "+JSON.stringify(x.info)));
console.log(res.length+' checks, '+(fail.length?fail.length+' failed':'all passed')); process.exit(fail.length?1:0);
