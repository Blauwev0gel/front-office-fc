// Regression: The Club at Work — meetings from real state, workstreams through real systems, outputs, reviews.
// node tests/work.cjs [playtest/chatgpt.html]
const fs=require('node:fs');
const html=fs.readFileSync(process.argv[2]||'playtest/chatgpt.html','utf8');
const js=html.slice(html.indexOf('<script>')+8,html.lastIndexOf('</script>'));
const el=()=>({addEventListener(){},querySelector(){return null},querySelectorAll(){return[]},classList:{add(){},remove(){},toggle(){}},style:{}});
const doc={addEventListener(){},getElementById(){return null},querySelector(){return null},querySelectorAll(){return[]},createElement:el,body:el()};
const body=`
openModal=()=>{};closeModal=()=>{};render=()=>{};showPaper=()=>{};autosave=()=>{};toast=()=>{};
const out=[];const ok=(n,c,i)=>out.push({n,pass:!!c,info:c?undefined:i});
Math.random=(()=>{let x=4242;return()=>((x=(x*16807)%2147483647)/2147483647);})();
startWizard();wizardAct({x:'quick'});
const m=S.my, c=myClub();
const week=()=>{ if(m.pending.includes('agm')){const b=agmBudgetSuggestion();finishAGM({t:b.t,w:b.w,obj:'survive',div:0});} for(const x of m.inbox) if(x.kind==='dec'&&!x.done) resolveMsg(x.id,x.def); advance(); };
// 1. old saves: no work state until first use
delete m.work; ok('old save initialises lazily',cw().streams.length===0&&!!m.work);
// 2. who does the work: grassroots falls back to the manager / chairman
const wk=cwWorker('dof'); ok('without a director, recruitment falls to someone else',!staff('dof')&&wk.fallback&&/manager|You/i.test(wk.who),wk.who);
ok('a grassroots club can carry only a couple of workstreams',cwSlots()<=3,cwSlots());
// 3. the agenda comes from real state
const ag=cwAgenda(); const need=squadNeeds(c)[0];
ok('agenda has items',ag.length>0);
ok('a search item targets a real squad need',!need||ag.some(i=>i.k==='search'&&squadNeeds(c).some(n=>n.pos===i.ctx.pos)),JSON.stringify(ag.map(i=>[i.k,i.ctx])));
// 4. meeting opens on schedule and creates work when agreed
while(!(cw().meet&&cw().meet.open)) week();
ok('a club meeting opens and informs the chairman',m.inbox.some(x=>/meeting|planning/i.test(x.title)));
const mt=cw().meet; const si=mt.items.findIndex(i=>i.k==='search');
ACT.cwDecide({x:si>=0?si:0}); ok('agreeing starts a workstream',cwActive().length===1&&cwActive()[0].src==='meeting');
// 5. scouting runs through fileReport and ends in a shortlist with confidence ranges
const s=cwActive()[0]; const r0=Object.keys(m.org.rep).length;
let n=0; while(s.st==='active'&&n++<20) week();
ok('the search files real scouting reports',Object.keys(m.org.rep).length>r0||s.st==='failed');
ok('the search ends in a shortlist or an honest failure',(s.st==='ready'&&s.out.short.length&&s.out.short.every(x=>x.lo<=x.est&&x.hi>=x.est))||s.st==='failed',s.st);
// 6. approach goes through attemptSign; follow keeps a player under review
if(s.st==='ready'){ const x=s.out.short[0]; ACT.cwFollow({x:x.pid}); ok('following adds to the follow list',cw().follow.includes(x.pid));
  const old=attemptSign; let called=0; attemptSign=t=>{ called++; return false; }; ACT.cwApproach({x:s.id,y:x.pid}); attemptSign=old;
  ok('an approach uses the transfer system',called===1);
  ok('a failed approach cannot be repeated',x.tried===true); }
// 7. unanswered meetings lapse and cost goodwill
const mt2=cwOpenMeeting&&(cwOpenMeeting(),cw().meet); for(let i=0;i<5;i++) week();
ok('an ignored meeting closes after four weeks',!mt2.open);
// 8. development focus measured from develop()
const yp=squadPlayers(c).filter(p=>age(p)<=23).sort((a,b)=>(b.pot-b.ab)-(a.pot-a.ab))[0];
if(yp){ cw().streams=cw().streams.filter(x=>x.st!=='active'); const d=cwNew('develop',{pid:yp.id}); n=0; while(d.st==='active'&&n++<16) week();
  ok('development focus reports a delta against peers',d.st==='done'&&typeof d.out.d==='number'&&typeof d.out.pd==='number',d.st+' '+(d.log[0]&&d.log[0].txt)); }
ok('monthly training reports come from develop()',cw().reports.length>0&&cw().devHist.length>0);
// 9. facility review → repair → automatic evaluation
m.org.cond.training=40; cw().streams=cw().streams.filter(x=>x.st!=='active'); const f=cwNew('facility',{fac:'training'}); n=0; while(f.st==='active'&&n++<8) week();
ok('a facility review ends in options',f.st==='ready'&&f.out.fix>0,f.st);
m.cash+=50000; ACT.cwFix({x:f.id,y:'repair'});
ok('repairing spends money and raises condition',m.org.cond.training>=55);
ok('a repair schedules its own evaluation',cw().streams.some(x=>x.k==='review'&&x.ctx.why==='repair'));
// 10. an opened facility upgrade is reviewed automatically
cw().facSeen={...cw().facSeen,medical:(c.fac.medical||0)}; c.fac.medical=(c.fac.medical||0)+1; cwWeekly();
ok('a completed upgrade triggers a post-investment review',cw().streams.some(x=>x.k==='review'&&x.ctx.fac==='medical'));
// 11. local scouting can bring a youngster into the academy
const lo=cwNew('local',{}); lo.found=null; let tries=0; while(lo.st==='active'&&tries++<12) week();
if(lo.st==='ready'){ ACT.cwAcademy({x:lo.id}); ok('a found youngster can join the academy',m.org.acad.includes(lo.out.pid)); } else ok('local scouting may honestly fail',lo.st==='failed');
// 12. capacity limit, save and render
while(cwActive().length<cwSlots()) cwNew('partner',{biz:'Test & Co'});
const before=cwActive().length; ACT.cwStart({x:'local',y:'{}'}); ok('cannot exceed workstream capacity',cwActive().length===before);
const snap=JSON.parse(JSON.stringify(S)); ok('work survives JSON round trip',snap.my.work&&snap.my.work.streams.length===cw().streams.length);
let h=''; try{ UI.sub.club='work'; h=vClub(); }catch(e){ h='ERR '+e.message; } ok('Club → Work renders',/PLANNING TABLE/.test(h)&&/WORK IN PROGRESS/.test(h),h.slice(0,80));
let hd=''; try{ UI.departmentTab='overview'; hd=departmentPageHTML('manager'); }catch(e){ hd='ERR '+e.message; } ok('First Team page shows the training report',/TRAINING GROUND/.test(hd),hd.slice(0,80));
console.log(JSON.stringify(out.filter(x=>!x.pass),null,1));const fl=out.filter(x=>!x.pass);console.log(out.length+' checks, '+(fl.length?fl.length+' failed':'all passed'));if(fl.length)process.exitCode=1;
`;
new Function('document','window','localStorage',js+'\n'+body)(doc,{addEventListener(){},__NM_TEST:1},{setItem(){},getItem(){return null},removeItem(){}});
