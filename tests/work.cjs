// Regression: The Club at Work II — autonomous departments, shared capacity, recruitment intelligence,
// escalations, meetings with commitments, investment reviews and action validation.
// node tests/work.cjs [playtest/chatgpt.html]
const fs=require('node:fs');
const html=fs.readFileSync(process.argv[2]||'playtest/chatgpt.html','utf8');
const js=html.slice(html.indexOf('<script>')+8,html.lastIndexOf('</script>'));
const el=()=>({addEventListener(){},querySelector(){return null},querySelectorAll(){return[]},classList:{add(){},remove(){},toggle(){}},style:{}});
const doc={addEventListener(){},getElementById(){return null},querySelector(){return null},querySelectorAll(){return[]},createElement:el,body:el()};
const body=`
openModal=()=>{};closeModal=()=>{};render=()=>{};showPaper=()=>{};autosave=()=>{};toast=()=>{};
const out=[];const ok=(n,c,i)=>out.push({n,pass:!!c,info:c?undefined:i});
Date.now=()=>4242; // fixed clock: the new-game seed mixes Date.now and Math.random, so an unfixed clock made this suite flaky
Math.random=(()=>{let x=4242;return()=>((x=(x*16807)%2147483647)/2147483647);})();
startWizard();wizardAct({x:'quick'});
let m=S.my, c=myClub();
const week=()=>{ m=S.my; if(m.pending.includes('agm')){const b=agmBudgetSuggestion();finishAGM({t:b.t,w:b.w,obj:'survive',div:0});} for(const x of m.inbox) if(x.kind==='dec'&&!x.done) resolveMsg(x.id,x.def); advance(); };
const T=(n,f)=>{ try{ f(); }catch(e){ ok(n+' (threw)',false,e.stack.split('\\n').slice(0,3).join(' | ')); } };
// 1. old saves
T('migration',()=>{ delete m.work; ok('old save initialises lazily',cw().streams.length===0&&cw().v2);
  m.work={streams:[{id:'w1',k:'partner',dept:'commercial',ctx:{biz:'Old & Co'},st:'active',log:[],prog:0,need:9,start:S.t},{id:'w2',k:'search',dept:'dof',ctx:{pos:'MF'},st:'ready',log:[],out:{short:[]},start:S.t,end:S.t}],hist:[],meet:{items:[],open:true},lastMeet:-99,follow:[],reports:[],abHist:{},devHist:[],injHist:[],injAcc:0,seq:2};
  cw(); ok('a round-one save migrates (old partner work becomes prospecting, stale results are filed)',m.work.streams[0].k==='prospect'&&m.work.streams[1].st==='closed'&&m.work.meet===null);
  m.work=null; delete m.work; cw(); });
// 2. who covers what at a grassroots club
T('coverage',()=>{ ok('without a director, the manager covers recruitment',cwCover('dof').kind==='manager');
  ok('without a finance director, the chairman keeps the books',cwCover('finance').kind==='chairman'); });
// 3. autonomy: twenty weeks without any chairman input
T('autonomy',()=>{ for(let i=0;i<20;i++) week(); const w=cw(); const all=w.streams.concat(w.hist); const depts=new Set(all.filter(s=>s.src==='dept').map(s=>s.dept));
  ok('departments start their own work',all.filter(s=>s.src==='dept').length>=5,all.length);
  ok('work starts across several departments',depts.size>=4,[...depts].join(','));
  ok('no work was started in the chairman\\'s name',!all.some(s=>s.src==='chairman'));
  ok('routine results do not flood the inbox',m.inbox.filter(x=>x.cwork).length<=12,m.inbox.filter(x=>x.cwork).length);
  ok('training reports come from develop()',w.reports.length>0&&w.devHist.length>0); });
// 4. capacity is shared, not multiplied
T('capacity',()=>{ cw().streams=[]; const a1=cwNew('search',{pos:'MF',mode:'alt'},'chairman'); const p1=cwAllocate()[a1.id].pow;
  const more=['DF','FW','GK'].map(pos=>cwNew('search',{pos,mode:'alt'},'chairman')); const al=cwAllocate(); const p4=sum([a1,...more],s=>al[s.id].pow);
  ok('four assignments share one person\\'s time',Math.abs(p1-p4)<0.01&&al[a1.id].pow<p1,p1+' vs '+p4);
  ok('a stretched department does not start more routine work',!cwCanStart('dof'));
  cw().streams=[]; const f=cwNew('forecast',{},'chairman'); cwAllocate(); const L1=officeLoad().load; cw().streams=[]; cwAllocate(); const L0=officeLoad().load;
  ok('the chairman\\'s own share of the work adds to the office workload',L1>L0,L0+' -> '+L1); cw().streams=[]; });
// 5. staff departure during an assignment
T('departure',()=>{ const cs=hireCandidates('dof'); appointStaff('dof',cs[0]); const s=cwNew('search',{pos:'DF',mode:'alt'},'chairman'); ok('a head takes the work',s.by===staff('dof').id);
  const d=staff('dof'); sackStaff('dof'); cwWeekly(); ok('when they leave, someone else takes it over',s.by!==d.id&&s.log.some(l=>/takes it over|falls to you/.test(l.txt)),s.log.map(l=>l.txt).join(' / '));
  cw().streams=[]; });
// 6. recruitment intelligence and stale candidates
T('recruitment',()=>{ const p=Object.values(S.PL).find(x=>x.club&&x.club!==c.id&&!S.C[x.club].mine&&age(x)<30); fileReport(p,{id:S.my.owner,skill:10,reg:'N'});
  const x=cwAssess(p.id,p.pos); ok('an assessment separates good, suitable, affordable and available',x&&'good' in x&&'suitable' in x&&'affordable' in x&&'available' in x&&x.why.length>0);
  const s=cwNew('search',{pos:p.pos,mode:'market'},'chairman'); s.st='ready'; s.out={short:[{...x,club:'elsewhere'}]};
  let called=0; const old=attemptSign; attemptSign=()=>{ called++; return true; }; const r=cwApproach(s,p.id); attemptSign=old;
  ok('a stale candidate (moved club) is not approached',!r.ok&&called===0,r.why);
  const r2=cwApproach(s,p.id); ok('a tried candidate cannot be approached again',!r2.ok);
  const am=genPlayer(20,'MF',{age:22,loc:true}); am.club=null; am.amateur=true; S.fa.push(am.id); fileReport(am,{id:S.my.owner,skill:10,reg:'N'}); const xa=cwAssess(am.id,'MF');
  ok('a local amateur costs nothing (no fee, no wage)',xa.fee===0&&xa.wage===0&&xa.affordable);
  cw().freeze=S.t+12; const fa=Object.values(S.PL).find(q=>!q.club&&!q.amateur&&!q.acad&&age(q)<30); if(fa){ fileReport(fa,{id:S.my.owner,skill:10,reg:'N'}); const xf=cwAssess(fa.id,fa.pos); ok('a wage freeze makes paid candidates unaffordable',!xf.affordable||xf.wage===0); } cw().freeze=0;
  cw().streams=[]; });
// 7. action validation: repeated and failed operations
T('validation',()=>{ const s=cwNew('facility',{fac:'stadium'},'chairman'); s.st='ready'; s.out={cond:50,lvl:c.fac.stadium,fix:500,next:null,metric:null}; m.cash+=20000;
  const c0=m.cash; cwFacAct(s,'repair'); const c1=m.cash; const again=cwFacAct(s,'repair');
  ok('a repair cannot be paid for twice',c0-c1===500&&m.cash===c1&&again==='Already decided.',[c0,c1,m.cash,again]);
  const reviews=cw().streams.filter(x=>x.k==='review'&&x.ctx.fac==='stadium').length; ok('a repair creates one evaluation',reviews===1,reviews);
  const sp=startProject; startProject=()=>{}; const tr=c.fac.training; const res=cwFacAct2('training'); startProject=sp;
  ok('a construction that does not start is not reported as started',!res.ok||canStartProject('training'),res.msg);
  const rq=cwRequest('finance','cash',{t:1},'Test','Body',[['A','freeze'],['B','accept']],'accept'); const id=rq.id; cwResolve(id,'freeze'); const f1=cw().freeze; cw().freeze=0; cwResolve(id,'freeze');
  ok('a resolved request cannot be resolved again',f1>S.t&&cw().freeze===0);
  ACT.cwReq({x:'nope',y:'yes'}); ok('unknown requests are ignored',true); cw().streams=[]; });
// 8. investment reviews are not duplicated
T('reviews',()=>{ const a=cwStartReview('medical',{why:'new',before:null}); const b=cwStartReview('medical',{why:'new',before:null});
  ok('one review per completed investment',!!a&&b===null); const s=a; s.ctx.before={n:3,d:3}; cw().medHist=[{n:1,d:2},{n:1,d:2},{n:1,d:2}]; cwReviewDone(s);
  ok('a review states its purpose and judges against the right measure',/Purpose: fewer and shorter injuries/.test(s.result)&&/injuries per month/.test(s.result),s.result);
  const s2=cwStartReview('stadium',{why:'new',before:null}); cwReviewDone(s2); ok('without a baseline the review says the evidence is insufficient',/Insufficient evidence/.test(s2.result)); cw().streams=[]; });
// 9. duplicate commercial agreements
T('commercial',()=>{ const t=S.towns[c.town].n; const names=['Orion Tyres','Comet Electrical','Atlas Bank','Ridley Beer','Halcyon Foods','Northern Rail','Pennine Water','Brightway Insurance',t+' Glass',t+' Timber',t+' Dairies','The Royal Oak','Kershaw Motors','Bell\\'s Bakery','Northgate Plumbing','Fenwick Electrical','The Market Café'];
  const keep=m.deals; m.deals=names.map(n=>({n,wk:50,until:S.t+40})); const surs=SUR.slice(); for(const x of surs) for(const y of ['Haulage','Solicitors','Printers']) m.deals.push({n:x+' '+y,wk:50,until:S.t+40});
  const s=cwNew('prospect',{},'chairman'); cwProspectDone(s); ok('no prospect duplicates an existing partner',s.st==='failed',s.result); m.deals=keep;
  const s2=cwNew('prospect',{},'chairman'); const n0=m.org.pipe.length; cwProspectDone(s2); if(s2.st==='done'){ const n=m.org.pipe[m.org.pipe.length-1].n; ok('a prospect enters the existing commercial pipeline',m.org.pipe.length===n0+1&&cw().biz[n].st==='talks'); } cw().streams=[]; });
// 10. authority: free hand vs ask first
T('authority',()=>{ setDeptLevel('ops',1); if(!staff('ops')){ const p=genStaff('ops',10); appointStaff('ops',p.id); }
  m.budget.projects=200000; m.cash+=50000; m.org.cond.training=40; m.auto.ops='free';
  const a=cwNew('facility',{fac:'training'},'dept'); cwFacilityDone(a); ok('with a free hand Operations repairs within its budget',a.st==='done'&&m.org.cond.training>40,a.st+' '+a.result);
  m.org.cond.training=40; m.auto.ops='consult'; const b=cwNew('facility',{fac:'training'},'dept'); cwFacilityDone(b); ok('asked to consult, Operations escalates instead',b.st==='ready'&&cw().req.some(r=>r.k==='fac'&&r.ctx.s===b.id));
  cw().req=[]; cw().streams=[]; });
// 11. financial distress: forecast warns and proposes responses
T('distress',()=>{ m.cash=-2000; const s=cwNew('forecast',{},'dept'); cwForecastDone(s); const r=cw().req.find(x=>x.k==='cash');
  ok('a forecast in distress escalates with responses',!!r&&r.opts.length>=3,s.result); if(r) cwResolve(r.id,'freeze'); ok('a wage freeze is applied',cw().freeze>S.t); m.cash=30000; cw().freeze=0; cw().warn=null; cw().streams=[]; });
// 12. academy without facilities: realistic pathway, no data-flag academy
T('academy',()=>{ c.fac.academy=0; if(OD('youth')) OD('youth').lvl=0; const yp=cwYoungster(10); const s=cwNew('local',{},'dept'); s.found={pid:yp.id,lo:20,hi:30,venue:'test'}; cwYouthFound(yp,'test',s);
  ok('without an academy a youngster is not put into one',!m.org.acad.includes(yp.id)&&!yp.acad);
  ok('…instead we keep in touch or bring them in as an amateur',cw().youthWatch.some(y=>y.pid===yp.id)||cw().req.some(r=>r.k==='amateur'&&r.ctx.pid===yp.id)); cw().req=[]; cw().streams=[]; });
// 13. meeting → commitments → follow-up
T('meeting',()=>{ const need=squadNeeds(c)[0]; if(!need){ ok('meeting test skipped (no squad need)',true); return; }
  const alt=genPlayer(divLevel(c.div),need.pos,{age:18,loc:true}); addToClub(alt,c); alt.ab=Math.max(alt.ab,need.weak); alt.pot=alt.ab+10; delete cw().known['gap:'+need.pos];
  cw().lastMeet=-99; cwOpenMeeting('called'); const mt=cw().meet; const i=mt.agenda.findIndex(a=>a.k==='gap');
  ok('a squad gap with an internal alternative reaches the meeting with competing views',i>=0&&mt.agenda[i].views.length>=2,JSON.stringify(mt.agenda.map(a=>a.title)));
  if(i>=0){ cwDecideItem(i,'both'); const cms=cw().commits.filter(x=>x.st==='open'); ok('the decision creates commitments with owners and deadlines',cms.length>=1&&cms.every(x=>x.due>S.t));
    ok('the decision starts the agreed work',cw().streams.some(s=>s.src==='meeting'));
    for(let k=0;k<18;k++) week(); ok('commitments are followed up (delivered or missed)',cw().commits.some(x=>x.st!=='open'),JSON.stringify(cw().commits.map(x=>x.st))); } });
// 14. promotion / relegation: work survives a change of division
T('division',()=>{ const td=c.div-1; const o=Object.values(S.C).find(x=>!x.mine&&x.div===td); const od=c.div; S.L[od].clubs=S.L[od].clubs.map(id=>id===c.id?o.id:id); S.L[td].clubs=S.L[td].clubs.map(id=>id===o.id?c.id:id); o.div=od; c.div=td; setupSeason();
  let e=null; try{ for(let k=0;k<4;k++) week(); }catch(x){ e=x.message; } ok('work continues after a change of division',!e,e); });
// 15. save / load with active work
T('save',()=>{ cwNew('search',{pos:'FW',mode:'alt'},'chairman'); const snap=JSON.stringify(S); S=JSON.parse(snap); m=S.my; c=myClub(); let e=null; try{ for(let k=0;k<3;k++) week(); }catch(x){ e=x.message; }
  ok('active work survives save and load',!e&&cw().streams.concat(cw().hist).some(s=>s.k==='search'),e); });
// 16. interface
T('ui',()=>{ let h=''; UI.sub.club='work'; h=vClub(); ok('Club → Work renders',/PLANNING TABLE/.test(h)&&/ORGANISATION AT WORK/.test(h));
  const bad=CW_DEPTS.filter(k=>{ try{ UI.departmentTab='overview'; return !/DEPARTMENT AT WORK/.test(departmentPageHTML(k)); }catch(e){ return true; } }); ok('every department page shows its work',!bad.length,bad.join(',')); });
// 17. Round II integrity regressions (isolated from previous state)
T('integrity',()=>{
  const snap=JSON.stringify(S);
  try {
    c.fac.academy=0; OD('youth').lvl=1; ok('a staffed youth department is not a physical academy',!cwAcademyOpen());
    const rival=Object.values(S.PL).find(p=>p.club&&p.club!==c.id&&age(p)>=16);
    ok('rival player exists for amateur safety test',!!rival);
    if(rival){const old=rival.club; ok('amateur route cannot poach a contracted player',!cwAmateurJoin(rival)&&rival.club===old);}
    cw().freeze=S.t+12;
    ok('central recruitment clearance rejects new paid wages during freeze',!recruitmentAllows(1,0,{room:100,feeRoom:100,reserve:-1e9}));
    cw().freeze=0;
    const p=squadPlayers(c)[0]; ok('a player exists for training and commitment tests',!!p);
    if(p){p.inj=4;const d=cwNew('develop',{pid:p.id},'chairman');const initial=d.prog;CW.develop.week(d,{pow:1,lead:null});
      ok('injured player programme does not progress',d.prog===initial&&d.lastPow===0);
      const cm=cwCommit({kind:'promote',pid:p.id,ab0:p.ab-3,apps0:p.sApps||0,due:S.t+10});cwCommitTick();
      ok('ability growth alone cannot fulfil a playing time commitment',cm.st==='open');}
    const w=cw();w.warn={by:m.owner,min:m.cash,res:m.cash-100,until:S.t,resp:'freeze'};
    const prev=(w.cred[m.owner]||{}).right||0;cwWarnTick();
    ok('unproven prevention is not a correct forecast',(w.cred[m.owner].right||0)===prev&&w.cred[m.owner].uncertain>0);
    w.streams=[]; const follow=cwNew('followup',{pid:rival?rival.id:p.id},'dept');const alloc=cwAllocate();
    ok('follow-up scouting participates in shared allocation',!!alloc[follow.id]&&!CW.followup.passive);
  } finally {S=JSON.parse(snap);m=S.my;c=myClub();}
});
console.log(JSON.stringify(out.filter(x=>!x.pass),null,1));const fl=out.filter(x=>!x.pass);console.log(out.length+' checks, '+(fl.length?fl.length+' failed':'all passed'));if(fl.length)process.exitCode=1;
`;
new Function('document','window','localStorage',js+'\n'+body)(doc,{addEventListener(){},__NM_TEST:1},{setItem(){},getItem(){return null},removeItem(){}});
