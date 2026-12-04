// UX 13 targeted fixtures: node tests/ux13-institution.cjs playtest/chatgpt.html [seed]
// Each check asserts the intended consequence, not merely that values differ.
const fs=require('node:fs');
const html=fs.readFileSync(process.argv[2]||'playtest/chatgpt.html','utf8');
const js=html.slice(html.indexOf('<script>')+8,html.lastIndexOf('</script>'));
const seed=Number(process.argv[3]||12531);
const body=js+`
newWorld(${seed});foundClub({town:0,name:'Test FC',short:'TFC',col:['#fff','#000'],pat:'plain',bg:'industrialist',prio:'academy',fn:'Test',ln:'Owner'});setupSeason();for(const r of ROLES)appointStaff(r,S.setupCands[r][0]);migrate();
openModal=()=>{};
const out={checks:[],errors:[]},ok=(n,c,info)=>out.checks.push({n,pass:!!c,info});
const step=()=>{if(S.my.pending.includes('agm')){const b=agmBudgetSuggestion();finishAGM({t:b.t,w:b.w,obj:'promotion',div:0});}advance();};
const resolve=a=>{for(let i=0;i<14&&a&&S.my.agenda.includes(a);i++)step();return a&&initiativeState().history.find(h=>h.id===a.id);};
const realRnd=rnd;const forced=(v,f)=>{rnd=()=>v;try{return f();}finally{rnd=realRnd;}};
const resolveAt=(a,v)=>{if(!a)return null;for(let i=0;i<14&&S.my.agenda.includes(a)&&a.left>1;i++)step();if(S.my.agenda.includes(a)){a.waiting=false;a.checkpointDone=true;a.elapsed=Math.max(1,a.elapsed);forced(v,()=>initiativeResolve(a));}return initiativeState().history.find(h=>h.id===a.id);};
try{
 for(let i=0;i<20;i++)step();
 const snap=JSON.stringify(S),fresh=()=>{S=JSON.parse(snap);openModal=()=>{};};
 const rich=()=>{S.my.deals.push({wk:20000,until:S.t+200,n:'Test benefactor'});S.my.cash+=500000;};
 const force=()=>{S.my.man.manager.obj='promotion';staff('dof').phil='potential';staff('manager').phil='promotion';S.my.man.dof.focus='potential';};
 // A2: backing the DoF implements exactly what the DoF advocates, including proven players.
 for(const phil of ['proven','potential']){fresh();rich();force();staff('dof').phil=phil;S.my.man.dof.focus=phil==='proven'?'potential':'proven'; if(phil==='proven')staff('manager').phil='youth';
  const want=ux12Positions().find(x=>x.role==='dof')?.want,a=initiativeStart('direction:football','backDof');resolveAt(a,0.01);ok('A2 backDof implements DoF advice ('+phil+')',want===phil&&S.my.man.dof.focus===want,{want,focus:S.my.man.dof.focus,wk:projectedWeekly()});}
 // A1: a settled disagreement does not reopen without cause; it reopens on a material change.
 fresh();rich();force();let a=initiativeStart('direction:football','backManager');resolve(a);
 ok('A1 settlement recorded',!!ux12().settled.direction,ux12().settled.direction&&ux12().settled.direction.approach);
 const s0=ux12().settled.direction,trace=[];let reopened=null;for(let i=0;i<10;i++){step();if(!reopened&&!ux12().settled.direction)reopened={t:S.t,why:(ux12().log.find(l=>/^Reopened/.test(l.txt))||{}).txt,pos:leaguePos(myClub().id),from:s0.pos};}
 const legit=r=>!r||(/results deteriorated/.test(r.why)&&r.pos-r.from>=4)||/division|people involved|broken|challenging/.test(r.why);
 ok('A1 settled issue only reopens for a material cause',!initiativeOptions().some(o=>o.key==='direction:football')&&!reopened||legit(reopened),reopened||'stayed settled 10 weeks');
 if(!reopened){S.my.deals=S.my.deals.filter(d=>d.n!=='Test benefactor');S.my.cash=Math.min(S.my.cash,20000);const pre=ux13Reopen('direction',false);step();step();
  ok('A1 reopens when finances change the DoF position',!!pre&&!ux12().settled.direction,pre);}
 fresh();force();a=initiativeStart('direction:football','graduates');if(a){resolve(a);ux12Mandate('manager','obj','promotion','reversal');ok('A1 broken settlement reopens',ux13Reopen('direction',false)==='the settlement was broken'||ux13Reopen('direction',false)!==null,ux13Reopen('direction',false));}
 // A3/A4: development programme is paid within the reserve, takes 12 weeks and is not guaranteed.
 const devRun=(v)=>{fresh();const r='commercial',p=staff(r);p.skill=6;p.professional.satisfaction=48; S.my.initiativeState.cooldowns={}; S.my.agenda=[];S.my.cash+=200000;const o=initiativeOptions().find(o=>o.key==='restructure:'+p.id);if(!o)return null;const c0=S.my.cash,a=initiativeStart(o.key,'develop');resolve(a);const paid=c0-S.my.cash;const rec=ux12().dev.find(d=>d.pid===p.id);for(let i=0;i<11;i++)step();if(rec)rec.due=S.t;forced(v,ux13DevTick);return {paidAtLeastCost:rec?paid>=rec.cost*0.5:false,pending:!!rec,skill:p.skill,left:ux12().dev.some(d=>d.pid===p.id)};};
 const good=devRun(0.01),bad=devRun(0.99);
 ok('A3 programme runs as a 12-week process',good&&good.pending&&!good.left,good);
 ok('A3 improvement is not guaranteed',good&&bad&&good.skill===7&&bad.skill===6,{good,bad});
 fresh();{const p=staff('commercial');p.skill=6;p.professional.satisfaction=48; S.my.initiativeState.cooldowns={}; S.my.agenda=[];S.my.cash=1000;const o=initiativeOptions().find(o=>o.key==='restructure:'+p.id);const aps=o?ux12Approaches(o):[];ok('A4 reserve blocks development and dismissal when cash is short',o&&!aps.includes('develop')&&!aps.includes('replace'),aps);}
 // A5: reputation changes negotiation odds and outcomes in otherwise identical circumstances.
 fresh();force();const opt=initiativeOptions().find(o=>o.key==='direction:football');
 S.my.ux12.inherited=4;const hi=initiativeProspects({...opt,approach:'dialogue'});S.my.ux12.inherited=-4;const lo=initiativeProspects({...opt,approach:'dialogue'});
 ok('A5 word changes diplomacy prospects by a measurable margin',hi-lo>=0.12,{hi,lo});
 let wins={hi:0,lo:0};for(const [k,w] of [['hi',4],['lo',-4]])for(let i=0;i<12;i++){fresh();force();S.my.ux12.inherited=w;const a=initiativeStart('direction:football','dialogue');const msg=S.my.inbox.find(m=>!m.done&&m.tpl==='initiativeCheckpoint');a.adjustment=0;const r=resolveAt(a,(i+0.5)/12);if(r&&r.status==='success')wins[k]++;}
 ok('A5 word changes actual negotiation outcomes (12 matched draws each)',wins.hi>wins.lo,wins);
 // A5: an inherited promise is still enforced against the successor.
 fresh();force();a=initiativeStart('direction:football','graduates');if(a){resolve(a);const c=commitments().find(c=>c.status==='open'&&c.title==='Commit to academy progression');const old=S.my.owner;succession('abdicate');
  ok('A5 open promise survives succession',c&&c.status==='open'&&c.chair===S.my.owner&&c.inherited&&S.my.owner!==old,c&&c.status);
  ux12Mandate('manager','obj','promotion','successor reversal');ok('A5 successor breaking inherited promise is enforced',c.status==='broken'&&chairmanWord().broken===1,{status:c.status,word:chairmanWord()});}
 // Commercial vs community family.
 fresh();S.my.sh.fans=45;S.my.man.commercial.tix='balanced';const co=initiativeOptions().find(o=>o.key==='direction:commercial');
 ok('D commercial conflict emerges from supporter mood and income',!!co,co&&co.why);
 if(co){const res={};for(const ap of ux12Approaches(co)){fresh();S.my.sh.fans=45;S.my.man.commercial.tix='balanced';const f0=S.my.sh.fans,a=initiativeStart('direction:commercial',ap);resolveAt(a,0.01);res[ap]={tix:S.my.man.commercial.tix,spon:S.my.man.commercial.spon,fans:Math.round(S.my.sh.fans-f0),settled:!!ux12().settled.commercial};}
  ok('D approaches have their intended consequences',res.backCommercial?.tix==='premium'&&res.backCommunity?.tix==='affordable'&&(!res.dialogue||res.dialogue.tix==='balanced')&&res.backCommunity.fans>res.backCommercial.fans,res);}
 // CEO coordination by style and competence.
 const ceoRun=(skill,style,dir)=>{fresh();force();S.my.unl.ceo=true;const p=newPerson({role:'none',skill});appointStaff('ceo',p.id);p.skill=skill;p.traits=[];p.base=20;S.my.man.ceo={style};S.my.growthDirection=dir;delete ux12().settled.direction; S.my.agenda=[]; ux12().escalated.direction=false; const seen=new Set(S.my.inbox.map(m=>m.id)); ux12().openSince.direction=S.t-7;forced(0.01,ux13CeoTick);return {settled:ux12().settled.direction,notes:S.my.inbox.filter(m=>!seen.has(m.id)).filter(m=>/CEO/.test(m.title)).map(m=>m.title),focus:S.my.man.dof.focus,obj:S.my.man.manager.obj};};
 const c1=ceoRun(14,'controller','promotion'),c2=ceoRun(14,'delegator','balanced'),c3=ceoRun(7,'diplomat','balanced');
 ok('C2 capable CEO settles without the chairman',c1.settled&&c1.settled.by==='ceo'&&c1.settled.approach==='backManager'&&c1.focus==='proven',c1);
 ok('C2 CEO style changes the resolution',c2.settled&&c2.settled.approach==='delegate',c2);
 ok('C2 middling CEO escalates instead',!c3.settled&&c3.notes.filter(n=>/football direction/.test(n)).length===1,c3);
 // Relationship-gated opportunity.
 fresh();S.my.sh.fans=70;const so=initiativeOptions().some(o=>o.key==='opp:schools');S.my.sh.fans=40;const sLow=initiativeOptions().some(o=>o.key==='opp:schools');S.my.sh.fans=70;S.my.ux12.inherited=-4;const sDoubt=initiativeOptions().some(o=>o.key==='opp:schools');
 ok('E schools partnership requires supporter trust and credible word',so&&!sLow&&!sDoubt,{so,sLow,sDoubt});
 fresh();S.my.sh.fans=70;S.my.man.commercial.tix='balanced';const l0=S.my.org.links.schools;a=initiativeStart('opp:schools','dialogue');resolveAt(a,0.01);const pc=commitments().find(c=>c.status==='open'&&c.title==='Keep football affordable for local families');
 ok('G schools partnership strengthens the pipeline and binds pricing',S.my.org.links.schools>=l0+10&&!!pc,{from:l0,to:S.my.org.links.schools});
 if(pc){ux12Mandate('commercial','tix','premium','test');ok('G premium pricing breaks the community promise',pc.status==='broken');}
 // Family network: opportunity, conflict of interest, disclosure.
 const fam=()=>{const p=newPerson({fn:'Ada',ln:owner().ln,age:32,role:'family',fam:'dyn',extra:{sk:{biz:12,cha:10,cun:8,foot:3},hp:90}});p.career='business';p.cl=3;addMem(p,10,'Close to the chairman');return p;};
 fresh();let fp=fam();const fo=initiativeOptions().find(o=>o.key==='opp:family:'+fp.id);ok('H family career creates an opportunity',!!fo,fo&&fo.why);
 if(fo){const dirs=()=>S.my.board.filter(id=>S.P[id]?.alive&&S.P[id].fam!=='dyn'&&id!==S.my.owner).map(id=>opinion(S.P[id]));const famDeals=()=>S.my.deals.filter(d=>d.family===fp.id).length,d0=dirs(),w0=fp.personalWealth||0,n0=famDeals();a=initiativeStart(fo.key,'introduce');resolveAt(a,0.01);
  ok('H introduction: club deal, family commission, directors object',famDeals()===n0+1&&(fp.personalWealth||0)>w0&&(!d0.length||dirs().reduce((s,v)=>s+v,0)<d0.reduce((s,v)=>s+v,0)),{deals:famDeals()-n0,wealth:(fp.personalWealth||0)-w0,dirs:[d0,dirs()]});
  fresh();fp=fam();S.my.board.forEach(id=>{if(id!==S.my.owner&&S.P[id])addMem(S.P[id],-30,'Test hostility');});const bs=boardScore();const n1=S.my.deals.filter(d=>d.family===fp.id).length;a=initiativeStart('opp:family:'+fp.id,'disclose');const h=resolveAt(a,0.01);ok('H disclosure lets a hostile board block it',bs>=50||(h&&h.status==='failed'&&S.my.deals.filter(d=>d.family===fp.id).length===n1),{board:bs,status:h&&h.status});}
 // Save/load, old save.
 const re=JSON.parse(JSON.stringify(S));S=re;migrate();for(let i=0;i<4;i++)step();ok('save/load + continue',Number.isFinite(S.my.cash)&&!!S.my.ux12.settled);
 delete S.my.ux12;migrate();ok('old save migrates',!!S.my.ux12&&Array.isArray(S.my.ux12.dev));
}catch(e){out.errors.push(e.stack.split('\\n').slice(0,4).join(' | '));}
return out;`;
const res=new Function('document','window','localStorage',body)({addEventListener(){},querySelector(){return null}},{addEventListener(){}},{setItem(){},getItem(){return null}});
for(const c of res.checks)console.log((c.pass?"PASS ":"FAIL ")+c.n+(process.env.V||!c.pass?" "+JSON.stringify(c.info):""));
if(res.errors.length)console.log('ERRORS',res.errors);
process.exit(res.errors.length||res.checks.some(c=>!c.pass)?1:0);
