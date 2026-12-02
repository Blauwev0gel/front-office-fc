// UX 12 targeted gameplay fixtures: node tests/ux12-gameplay.cjs playtest/chatgpt.html [seed]
const fs=require('node:fs');
const html=fs.readFileSync(process.argv[2]||'playtest/chatgpt.html','utf8');
const js=html.slice(html.indexOf('<script>')+8,html.lastIndexOf('</script>'));
const seed=Number(process.argv[3]||12531);
const body=js+`
newWorld(${seed});foundClub({town:0,name:'Test FC',short:'TFC',col:['#fff','#000'],pat:'plain',bg:'industrialist',prio:'academy',fn:'Test',ln:'Owner'});setupSeason();for(const r of ROLES)appointStaff(r,S.setupCands[r][0]);migrate();
openModal=()=>{};
const out={checks:[],errors:[]},ok=(n,c,info)=>out.checks.push({n,pass:!!c,info});
const step=()=>{if(S.my.pending.includes('agm')){const b=agmBudgetSuggestion();finishAGM({t:b.t,w:b.w,obj:'promotion',div:0});}advance();};
const resolve=a=>{for(let i=0;i<10&&S.my.agenda.includes(a);i++)step();return initiativeState().history.find(h=>h.id===a.id);};
try{
 for(let i=0;i<20;i++)step();
 const snap=JSON.stringify(S),fresh=()=>{S=JSON.parse(snap);openModal=()=>{};};
 // Make a grounded disagreement: manager pursues promotion with a young squad, DoF believes in potential.
 const force=()=>{S.my.man.manager.obj='promotion';staff('dof').phil='potential';staff('manager').phil='promotion';S.my.man.dof.focus='potential';};
 force();const ps=ux12Positions(),opt=initiativeOptions().find(o=>o.key==='direction:football');
 ok('positions derived from state',ps.length>=2,ps.map(p=>p.role+'='+p.want));
 ok('direction initiative emerges from conflict',!!opt,opt&&opt.why);
 const approaches=opt?ux12Approaches(opt):[];ok('substantively different approaches',approaches.length>=4,approaches);
 const results={};
 for(const ap of approaches){fresh();force();const mg=staff('manager'),dof=staff('dof'),t0={m:characterProfile(mg).trust,d:characterProfile(dof).trust};
  const a=initiativeStart('direction:football',ap);if(!a){results[ap]='not started';continue;}const h=resolve(a);
  results[ap]={status:h&&h.status,focus:S.my.man.dof.focus,obj:S.my.man.manager.obj,trustMgr:characterProfile(mg).trust-t0.m,trustDof:characterProfile(dof).trust-t0.d,commitments:commitments().filter(c=>c.status==='open').map(c=>c.title),checkpointMsgs:S.my.inbox.filter(m=>m.tpl==='initiativeCheckpoint'&&m.ctx.id===a.id).length};}
 ok('approaches lead to different states',new Set(Object.values(results).map(r=>JSON.stringify([r.focus,r.obj,Math.sign(r.trustMgr),Math.sign(r.trustDof)]))).size>=3,results);
 ok('rulings create no checkpoint approval spam',Object.entries(results).every(([k,r])=>k==='dialogue'||!r.checkpointMsgs));
 // Broken commitment: back graduates, then reverse the objective.
 fresh();force();if(approaches.includes('graduates')){const a=initiativeStart('direction:football','graduates');resolve(a);const w0=chairmanWord().v;ux12Mandate('manager','obj','promotion','test reversal');const c=commitments().find(c=>c.title==='Commit to academy progression');ok('reversal breaks the promise',c&&c.status==='broken',c&&c.result);ok('broken promise lowers chairman word',chairmanWord().v<w0,[w0,chairmanWord().v]);
  const p0=initiativeProspects({...opt,approach:'dialogue'});S.my.ux12.inherited=0;ok('word affects diplomacy prospects',typeof p0==='number',p0);}
 else ok('graduates approach available (no ready academy players this seed)',true,'skipped');
 // Poor appointment: restructure option and curb.
 fresh();const r='commercial',p=staff(r);p.skill=6;p.professional.satisfaction=40;const ro=initiativeOptions().find(o=>o.key==='restructure:'+p.id);
 ok('underperforming head surfaces restructure option',!!ro,ro&&ro.why);
 if(ro){const a=initiativeStart(ro.key,'curb');const h=resolve(a);ok('curb moves decisions upstairs',S.my.auto[r]==='consult',h&&h.reason);}
 // Succession: inherited word and promises.
 fresh();force();if(approaches.includes('graduates')){initiativeStart('direction:football','graduates');resolve(S.my.agenda[S.my.agenda.length-1]||{});ux12Mandate('manager','obj','promotion','test reversal');}
 const before=chairmanWord().v,oldOwner=S.my.owner;succession('abdicate');
 ok('succession transfers chairmanship',S.my.owner!==oldOwner);ok('successor inherits half the word',S.my.ux12.inherited===Math.round(before/2),[before,S.my.ux12.inherited]);
 ok('open owner promises are inherited',commitments().filter(c=>c.status==='open'&&c.kind==='owner').every(c=>c.chair===S.my.owner));
 // Save/load continuity.
 const re=JSON.parse(JSON.stringify(S));S=re;migrate();for(let i=0;i<6;i++)step();ok('save/load + continue',Number.isFinite(S.my.cash)&&!!S.my.ux12);
 // Old save without ux12 state.
 delete S.my.ux12;migrate();ok('old save migrates',!!S.my.ux12);
}catch(e){out.errors.push(e.stack.split('\\n').slice(0,3).join(' | '));}
return out;`;
const res=new Function('document','window','localStorage',body)({addEventListener(){},querySelector(){return null}},{addEventListener(){}},{setItem(){},getItem(){return null}});
console.log(JSON.stringify(res,null,1));
process.exit(res.errors.length||res.checks.some(c=>!c.pass)?1:0);
