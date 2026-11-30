/* ================= NORTHMARCH IV: COMMIT → EQUIP → PURSUE → WATCH → RECKON ================= */
/* ---------- the Season Plan: direction, owned by people ---------- */
const PLAN_GOALS={
 title:{n:'Win the league',head:true,owner:'manager',obj:'promotion',av:()=>true,d:'Nothing less than first place.'},
 promotion:{n:'Win promotion',head:true,owner:'manager',obj:'promotion',av:()=>myClub().div>0,d:'Finish in the top three.'},
 tophalf:{n:'Steady progress',head:true,owner:'manager',obj:'tophalf',av:()=>true,d:'A top-half finish and a stronger squad.'},
 survive:{n:'Stay up',head:true,owner:'manager',obj:'survive',av:()=>myClub().div<3,d:'Avoid relegation at all costs.'},
 pathway:{n:'Give the academy a pathway',head:true,owner:'youth',obj:'youth',av:()=>true,d:'Three academy graduates become regulars (5+ games). The manager picks youth; the academy promotes an extra player.'},
 cup:{n:'A cup run',owner:'manager',av:()=>true,d:'Reach the quarter-finals of the Northmarch Cup.'},
 crowds:{n:'Fill the ground',owner:'commercial',av:()=>true,d:'Average crowds of 90% of capacity. Commercial adjusts prices and pushes marketing.'},
 ground:{n:'Expand the ground',owner:'ops',av:()=>myClub().fac.stadium<8,d:'Complete the next stadium level within two seasons. Operations handles planning.'},
 books:{n:'Balance the books',owner:'finance',av:()=>true,d:'A season without a loss. Finance freezes hiring when cash flow turns negative; recruitment avoids big fees.'},
 partners:{n:'Grow commercial income',owner:'commercial',av:()=>true,d:'Sign three new partners. Commercial works twice as many leads.'},
 town:{n:'Win the town over',owner:'community',av:()=>true,d:'Supporters\' mood of 75 or more. Community work accelerates.'}
};
function planHas(k){ const p=S.my&&S.my.plan; return !!p&&p.items.some(i=>i.k===k&&i.st==='open'); }
function planItems(){ return S.my.plan?S.my.plan.items:[]; }
function ownerOf(it){ return staff(it.owner)||null; }
function planProgress(it){
  const my=S.my,c=myClub(); const L=S.L[c.div]; const pos=leaguePos(c.id);
  switch(it.k){
   case 'title': return {pct:clamp((17-pos)/16,0,1),txt:pos+ord(pos)+(pos===1?' — top of the table':', '+Math.max(0,L.tab[sortedTable(c.div)[0]].pts-L.tab[c.id].pts)+' pts off the top')};
   case 'promotion': { const third=L.tab[sortedTable(c.div)[2]].pts, me=L.tab[c.id].pts; return {pct:clamp((17-pos)/14,0,1),txt:pos+ord(pos)+(pos<=3?' — in the promotion places':', '+(third-me)+' pts off 3rd')}; }
   case 'tophalf': return {pct:clamp((17-pos)/9,0,1),txt:pos+ord(pos)};
   case 'survive': { const safe=L.tab[sortedTable(c.div)[12]].pts, me=L.tab[c.id].pts; return {pct:clamp((17-pos)/4,0,1),txt:pos+ord(pos)+(pos>13?', '+(safe-me)+' pts from safety':' — above the drop')}; }
   case 'pathway': { const n=squadPlayers(c).filter(p=>p.yth&&p.sApps>=5).length; return {pct:clamp(n/3,0,1),txt:n+'/3 graduates with 5+ games'}; }
   case 'cup': { const r=S.cup.alive.includes(c.id)?S.cup.round:cupReached(); return {pct:clamp(r/3,0,1),txt:S.cup.alive.includes(c.id)?'Still in — '+(CUP_ROUNDS[S.cup.round]||'final'):'Out in the '+(CUP_ROUNDS[cupReached()]||'first round')}; }
   case 'crowds': { const a=avg(my.attHist&&my.attHist.length?my.attHist:[0]); const r=a/facCap(c); return {pct:clamp(r/0.9,0,1),txt:Math.round(r*100)+'% full on average'}; }
   case 'ground': return {pct:my.projects.some(p=>p.fac==='stadium')?0.6:(my.approved||{}).stadium>c.fac.stadium?0.4:my.planning.some(a=>a.fac==='stadium')?0.2:c.fac.stadium>it.base?1:0,txt:c.fac.stadium>it.base?'Done':my.projects.some(p=>p.fac==='stadium')?'Under construction':my.planning.some(a=>a.fac==='stadium')?'Awaiting planning':'Not started'};
   case 'books': { const n=sum(Object.values(my.fin)); return {pct:n>=0?1:clamp(1+n/200000,0,1),txt:'Season so far '+money(n)}; }
   case 'partners': { const n=my.org?(my.org.kpi.deals||0):0; return {pct:clamp(n/3,0,1),txt:n+'/3 new partners'}; }
   case 'town': return {pct:clamp(my.sh.fans/75,0,1),txt:'Supporters at '+Math.round(my.sh.fans)};
  }
  return {pct:0,txt:''};
}
function cupReached(){ const id=S.my.club; let r=0; S.cup.log.forEach((lg,i)=>{ if(lg&&lg.some(m=>m.h===id||m.a===id)) r=i; }); return r; }
function planKept(it,season){
  const my=S.my,c=myClub(),lo=my.lastObj||{};
  switch(it.k){
   case 'title': return season.pos===1;
   case 'promotion': return !!lo.promoted||season.pos===1;
   case 'tophalf': return season.pos<=8||!!lo.promoted;
   case 'survive': return !lo.relegated;
   case 'pathway': return squadPlayers(c).filter(p=>p.yth&&p.sApps>=5).length>=3;
   case 'cup': return cupReached()>=3||S.cup.winner===c.id;
   case 'crowds': return avg(my.attHist&&my.attHist.length?my.attHist:[0])>=facCap(c)*0.9;
   case 'ground': return c.fac.stadium>it.base;
   case 'books': return season.profit>=0;
   case 'partners': return (my.org&&my.org.kpi.deals||0)>=3;
   case 'town': return my.sh.fans>=75;
  }
  return false;
}
function headSuggestions(){
  const out={}; const add=(k,role)=>{ const s=staff(role); if(s&&PLAN_GOALS[k].av()&&!out[k]) out[k]=s.id; };
  const m=staff('manager'); if(m) add(m.phil==='youth'?'pathway':m.phil==='promotion'?(myClub().div>0?'promotion':'title'):'tophalf','manager');
  const y=staff('youth'); if(y) add('pathway','youth');
  const f=staff('finance'); if(f&&(f.phil==='prudent'||S.my.cash<50000)) add('books','finance');
  const cm=staff('commercial'); if(cm) add(cm.phil==='community'||S.my.man.commercial.spon==='local'?'crowds':'partners','commercial');
  const o=staff('ops'); if(o&&avg(S.my.attHist&&S.my.attHist.length?S.my.attHist:(S.my.attHistPrev||[0]))>facCap(myClub())*0.85) add('ground','ops');
  const cy=staff('community'); if(cy) add('town','community');
  return out;
}
function setPlan(sel){
  const my=S.my, c=myClub(); if(!sel||!sel.head) return;
  const old=my.plan; const carry=old?old.items.filter(i=>i.st==='open'&&i.k==='ground'&&i.by>=S.year&&!sel.extra.includes('ground')):[];
  const items=[sel.head,...sel.extra.filter(k=>k!==sel.head)].slice(0,3).map((k,i)=>({id:uid('pi'),k,owner:PLAN_GOALS[k].owner,ownerId:(staff(PLAN_GOALS[k].owner)||{}).id||null,st:'open',head:i===0,base:c.fac.stadium,by:k==='ground'?S.year+1:S.year,made:S.year}));
  for(const it of carry) items.push(it);
  my.plan={y:S.year,items,rev:0};
  const sug=headSuggestions();
  for(const k in sug){ const p=S.P[sug[k]]; if(!p) continue; if(items.some(i=>i.k===k)) addMem(p,5,'The chairman backed my priority'); else if(p.traits.includes('Proud')||p.traits.includes('Stubborn')) addMem(p,-3,'My priority was ignored'); }
  for(const it of items){ const o=ownerOf(it); if(o) trec(o,'Took charge of the plan: '+PLAN_GOALS[it.k].n,0); }
  if(PLAN_GOALS[sel.head].obj) my.man.manager.obj=PLAN_GOALS[sel.head].obj;
  thread('plan'+S.year,'The '+seasonLabel(S.year)+' plan',items.map(i=>PLAN_GOALS[i.k].n).join(' · '));
}
function revisePlan(sel){
  const my=S.my; const old=my.plan; if(!old) return setPlan(sel);
  const keep=new Set([sel.head,...sel.extra]);
  for(const it of old.items.filter(i=>i.st==='open'&&!keep.has(i.k))){ it.st='dropped'; const o=ownerOf(it); if(o){ addMem(o,-4,'The chairman moved the goalposts'); trec(o,'Plan dropped mid-season: '+PLAN_GOALS[it.k].n,0); } }
  const items=old.items.filter(i=>i.st!=='dropped'||true);
  for(const k of [sel.head,...sel.extra]) if(!old.items.some(i=>i.k===k&&i.st==='open')) items.push({id:uid('pi'),k,owner:PLAN_GOALS[k].owner,ownerId:(staff(PLAN_GOALS[k].owner)||{}).id||null,st:'open',head:k===sel.head,base:myClub().fac.stadium,by:k==='ground'?S.year+1:S.year,made:S.year,late:true});
  for(const i of items) i.head=i.k===sel.head&&i.st==='open';
  old.items=items; old.rev++;
  if(PLAN_GOALS[sel.head].obj) my.man.manager.obj=PLAN_GOALS[sel.head].obj;
  if(old.rev>=2) for(const id of my.board) addMem(S.P[id],-2,'A chairman who keeps changing course',true);
  thread('plan'+old.y,null,'Plan revised: '+items.filter(i=>i.st==='open').map(i=>PLAN_GOALS[i.k].n).join(' · '));
}
function reckonPlan(season){
  const my=S.my; const P=my.plan; if(!P) return;
  const res=[];
  for(const it of P.items.filter(i=>i.st==='open')){
    if(it.k==='ground'&&it.by>season.y&&!planKept(it,season)) { res.push({it,kept:null}); continue; }
    const kept=planKept(it,season); it.st=kept?'kept':'missed';
    const o=S.P[it.ownerId]||ownerOf(it); const cur=ownerOf(it); const G=PLAN_GOALS[it.k];
    if(cur&&o&&cur!==o) trec(cur,'Inherited and '+(kept?'delivered':'missed')+': '+G.n+' ('+seasonLabel(season.y)+')',kept?1:0);
    if(o){ addMem(o,kept?10:(o.traits.includes('Proud')?-8:-5),kept?'Delivered the plan':'Fell short of the plan'); trec(o,(kept?'Delivered: ':'Missed: ')+G.n+' ('+seasonLabel(season.y)+')',kept?1:-1); }
    if(it.head){ for(const id of my.board) addMem(S.P[id],kept?6:-6,kept?'The season plan delivered':'The season plan failed'); fans(kept?5:-4); }
    if(kept) prestige(it.head?6:3);
    res.push({it,kept});
  }
  my.planResult={y:season.y,res:res.map(r=>{ const o=S.P[r.it.ownerId]||ownerOf(r.it); return {k:r.it.k,kept:r.kept,owner:o?pname(o):'nobody'}; })};
  closeThread('plan'+P.y,res.map(r=>PLAN_GOALS[r.it.k].n+': '+(r.kept==null?'continues':r.kept?'delivered':'missed')).join(' · '));
  addTimeline('Season plan: '+res.map(r=>PLAN_GOALS[r.it.k].n+(r.kept==null?' (continues)':r.kept?' ✔':' ✘')).join(', ')+'.');
}

/* ---------- track records: decisions and what came of them ---------- */
function trec(p,t,v){ if(!p) return; p.rec=p.rec||[]; p.rec.unshift({y:S.year,t,v}); if(p.rec.length>20) p.rec.length=20; }
function recScore(p){ return sum(p.rec||[],r=>r.v||0); }
function trackSigning(p,backers,how){ S.my.evals=S.my.evals||[]; S.my.evals.push({pid:p.id,t:S.t,est:Math.round(scoutEst(p)),ab0:p.ab,ca0:p.ca,backers:backers.filter(Boolean),how,fee:p.fee||0}); }
function evalSignings(){
  const my=S.my; if(!my.evals) return;
  for(const e of my.evals.slice()){
    if(S.t-e.t<16) continue; my.evals=my.evals.filter(x=>x!==e);
    const p=S.PL[e.pid]; if(!p||p.club!==my.club) continue;
    const apps=p.ca-e.ca0; const hit=apps>=8&&p.ab>=e.est-3, flop=apps<4||p.ab<e.est-7;
    const verdict=hit?'a success':flop?'a flop':'a mixed signing';
    for(const b of e.backers){ const q=S.P[b]; if(q) trec(q,'Backed '+pname(p)+' — '+verdict+' ('+apps+' games)',hit?1:flop?-1:0); }
    phist(p,'Judged '+verdict+' by the club after '+apps+' games');
    if(e.fee>=50000||hit||flop) slog('dof',pname(p)+(hit?' has been a hit':flop?' has not worked out':' has been so-so')+' since signing.');
    if(flop&&e.how==='chairman') for(const id of my.board) addMem(S.P[id],-2,'The chairman\'s pet signing flopped',true);
    if(hit&&e.how==='chairman') prestige(2);
  }
}

/* ---------- proposals that arise from real circumstances ---------- */
function windowShortlist(){
  const my=S.my,c=myClub(),dof=staff('dof'); if(!dof||!my.org) return;
  if(my.inbox.some(m=>!m.done&&m.tpl==='shortlist')) return;
  const needs=squadNeeds(c); const n=needs[0]; if(!n||n.gap<3) return;
  const ts=findTargets(c,n); if(ts.length<2) return;
  const byEst=ts.slice().sort((a,b)=>b.est-a.est)[0];
  const byVal=ts.slice().sort((a,b)=>(a.fee+a.wage*40)/Math.max(1,a.est)-(b.fee+b.wage*40)/Math.max(1,b.est))[0];
  const byAge=ts.slice().sort((a,b)=>age(S.PL[a.pid])-age(S.PL[b.pid]))[0];
  const opts=[byEst,byVal,byAge].filter((v,i,a)=>a.findIndex(x=>x.pid===v.pid)===i);
  if(opts.length<2) opts.push(ts.find(t=>!opts.some(o=>o.pid===t.pid)));
  queueEvent('shortlist',{pos:n.pos,opts:opts.filter(Boolean).slice(0,3).map(t=>({pid:t.pid,fee:t.fee,wage:t.wage,est:t.est}))});
}
function dofPick(c){ const dof=staff('dof'); const o=c.opts; if(!dof) return 0; const R=S.my.org.rep;
  if(dof.traits.includes('Ambitious')||dof.traits.includes('Visionary')||dof.traits.includes('Reckless')) return o.reduce((bi,x,i)=>x.est>o[bi].est?i:bi,0);
  if(dof.traits.includes('Diligent')||dof.traits.includes('Calm')||dof.traits.includes('Honest')) return o.reduce((bi,x,i)=>((R[x.pid]||{}).conf||0)>((R[o[bi].pid]||{}).conf||0)?i:bi,0);
  if(dof.traits.includes('Greedy')||dof.traits.includes('Schemer')||S.my.man.dof.focus==='bargain') return o.reduce((bi,x,i)=>x.fee<o[bi].fee?i:bi,0);
  if(S.my.man.dof.focus==='potential') return o.reduce((bi,x,i)=>age(S.PL[x.pid])<age(S.PL[o[bi].pid])?i:bi,0);
  return 0; }
function mgrPick(c){ const m=staff('manager'); const o=c.opts; if(!m) return 0; if(m.phil==='youth'||planHas('pathway')) return o.reduce((bi,x,i)=>age(S.PL[x.pid])<age(S.PL[o[bi].pid])?i:bi,0); return o.reduce((bi,x,i)=>x.est>o[bi].est?i:bi,0); }
function pathwayCheck(){
  const my=S.my,c=myClub(); if(!my.org||evOnCd('pathway')) return;
  const keen=planHas('pathway')||hasDoc('academy')||my.man.youth.focus==='fast';
  if(!keen&&!chance(0.3)) return;
  const kid=acadPlayers().filter(p=>age(p)>=16&&p.inj<=0&&scoutEst(p)>=fringeLevel(p.pos)-4).sort((a,b)=>scoutEst(b)-scoutEst(a))[0];
  if(!kid||!staff('youth')) return;
  setCd('pathway',14); queueEvent('pathway',{pid:kid.id});
}
function capacityCheck(){
  const my=S.my,c=myClub(); const h=(my.attHist||[]).slice(-3); if(h.length<3||evOnCd('capacity')) return;
  if(h.every(a=>a>=facCap(c)*0.97)){ setCd('capacity',30); queueEvent('capacity',{}); }
}

/* ---------- the chairman's own initiatives (Pursue) ---------- */
const ORDERS={
 watch:{dept:'dof',n:'Have the scouts watch a player',wk:2,cost:()=>0,tgt:'player',d:'A scout studies one player closely and files a full report.'},
 approach:{dept:'dof',n:'Tell the Director to sign him',wk:1,cost:()=>0,tgt:'player',d:'The Director of Football tries to sign this player now, if the window is open (or at the next window).'},
 region:{dept:'dof',n:'Scour a region',wk:4,cost:()=>Math.round(3000*planScale()),opts:['N','E','S','W'],d:'Every scout works one region for a month.'},
 trials:{dept:'youth',n:'Hold open trials',wk:3,cost:()=>Math.round(3000*planScale()),d:'Local children try out. Community links decide how many turn up.'},
 fasttrack:{dept:'youth',n:'Push him towards the first team',wk:1,cost:()=>0,tgt:'acad',d:'The academy promotes this player now. The manager will have an opinion.'},
 dossier:{dept:'manager',n:'Prepare a dossier on the next opponent',wk:1,cost:()=>Math.round(1500*planScale()),d:'The coaching staff study the next opponent in depth: a small edge in the next match.'},
 campaign:{dept:'commercial',n:'Run a marketing campaign',wk:4,cost:()=>Math.round(6000*planScale()),d:'Posters, radio, schools: crowds and membership grow.'},
 pitch:{dept:'commercial',n:'Chase the best sponsor lead',wk:2,cost:()=>0,d:'The sales team throws everything at the most promising prospect.'},
 openday:{dept:'community',n:'Hold a community open day',wk:2,cost:()=>Math.round(2500*planScale()),d:'Families on the pitch, players signing autographs.'},
 review:{dept:'finance',n:'Commission a cost review',wk:4,cost:()=>0,d:'The finance team looks for waste. Once a season.'},
 refurb:{dept:'ops',n:'Refurbish the worst facility',wk:3,cost:()=>Math.round(8000*planScale()),d:'A proper overhaul of whatever is in the worst state.'},
 medscreen:{dept:'medical',n:'Fitness screening for the squad',wk:2,cost:()=>Math.round(2000*planScale()),d:'Catch problems before they become injuries.'}
};
function deptBusy(k){ return (S.my.orders||[]).filter(o=>o.dept===k).length; }
function canOrder(k,key){ const O=ORDERS[key]; if(!staff(O.dept)&&!(O.dept==='dof'&&emps('dof','Scout').length)) return 'Nobody to do it — appoint a '+DD(O.dept).head+'.'; if(deptBusy(O.dept)>=deptCapacity(O.dept)) return DD(O.dept).n+' is at full capacity.'; if(S.my.cash<O.cost()) return 'Not enough cash.'; if(key==='review'&&S.my.flags.review===S.year) return 'Already done this season.'; return null; }
function placeOrder(key,tgt){
  const O=ORDERS[key]; const why=canOrder(O.dept,key); if(why) return why;
  const head=staff(O.dept); let wk=O.wk; if(head&&head.traits.includes('Diligent')) wk=Math.max(1,wk-1); if(head&&head.traits.includes('Reckless')) wk=Math.max(1,wk-1);
  S.my.orders=S.my.orders||[]; S.my.orders.push({id:uid('or'),k:key,dept:O.dept,tgt:tgt||null,left:wk,by:head?head.id:null,t:S.t});
  const c=O.cost(); if(c) book('Commissions',-c);
  if(key==='review') S.my.flags.review=S.year;
  dlog(O.dept,'The chairman asked for: '+O.n.toLowerCase()+(tgt&&S.PL[tgt]?' ('+pname(S.PL[tgt])+')':'')+'.');
  return (head?pname(head):'The department')+' is on it ('+wk+' wk).';
}
function ordersTick(){
  const my=S.my; if(!my.orders) return;
  for(const o of my.orders.slice()){ o.left--; if(o.left>0) continue; my.orders=my.orders.filter(x=>x!==o); let txt=''; try{ txt=runOrder(o); }catch(e){ txt='The work could not be completed.'; }
    const head=S.P[o.by]; if(txt) pushInbox({id:uid('m'),kind:'info',from:o.by||null,dept:o.dept,title:'Done: '+ORDERS[o.k].n,body:txt,t:S.t,y:S.year,w:S.week,read:false,done:true,pri:2}); dlog(o.dept,'Completed for the chairman: '+ORDERS[o.k].n.toLowerCase()+'.'); }
}
function runOrder(o){
  const my=S.my,c=myClub(),head=S.P[o.by]; const hs=head?head.skill:6;
  switch(o.k){
   case 'watch': { const p=S.PL[o.tgt]; if(!p) return 'He is no longer around.'; const sc=emps('dof','Scout').sort((a,b)=>b.skill-a.skill)[0]||{id:head&&head.id,skill:Math.max(3,hs-2),reg:'N'}; for(let i=0;i<3;i++) fileReport(p,sc); const r=reportOf(p); const s=S.P[sc.id]; return (s?pname(s):'Our scout')+' watched '+pname(p)+' three times: ability ~'+Math.round(r.est)+', potential ~'+Math.round(Math.max(r.est,r.pot))+' ('+Math.round(r.conf)+'% sure). Verdict: '+r.rec+'.'+(willingToJoin(p,c)?'':' He would not want to join a club of our stature.'); }
   case 'approach': { const p=S.PL[o.tgt]; if(!p||p.club===my.club) return 'Moot.'; if(!inWindow(S.week)){ my.wish=p.id; return 'The window is shut. '+(head?pname(head):'The Director')+' will make '+pname(p)+' the first call when it opens.'; } return chairmanSigning(p); }
   case 'region': { const reg=o.tgt||'N'; const scs=emps('dof','Scout'); let n=0; for(const s of scs){ const old=s.reg; s.reg=reg; const pool=scoutPool({...s,reg,asg:{t:'region'}}); for(let i=0;i<4&&pool.length;i++){ fileReport(pool.splice(ri(0,pool.length-1),1)[0],s); n++; } s.reg=old; } return 'The scouts filed '+n+' reports on players in '+REGN[reg]+'.'; }
   case 'trials': { const g=groupsOn()[0]; if(!g) return 'We have no age groups to put them in.'; const L=my.org.links; const n=1+Math.floor((L.schools+L.grass)/60)+(chance(0.4)?1:0); const got=[]; for(let i=0;i<n;i++){ const p=recruitKid(ri(g.min,g.max)); p.loc=true; if(chance(0.12+hs*0.01)){ p.pot=clamp(softCap(p.pot+ri(5,10)),p.ab,97); phist(p,'Spotted at open trials — the coaches could not believe their eyes'); } else phist(p,'Spotted at open trials'); got.push(p); } return got.length+' children earned a place: '+got.map(pname).join(', ')+'.'; }
   case 'fasttrack': { const p=S.PL[o.tgt]; if(!p||!p.acad) return 'Moot.'; promoteYouth(p); const m=staff('manager'); if(m) addMem(m,m.phil==='youth'?4:-4,m.phil==='youth'?'Gave me a young player':'Had a kid forced on me'); trec(staff('youth'),'Fast-tracked '+pname(p)+' on the chairman\'s word',0); return pname(p)+' has signed professional forms and joins the first-team squad.'; }
   case 'dossier': { my.dossier=0.6+hs*0.05; return 'The dossier is ready. The players know exactly what is coming.'; }
   case 'campaign': { my.mods.att*=1.02; fans(2); if(my.unl.members) my.members=Math.round((my.members||0)*1.08); return 'The campaign ran across town. Crowds should rise.'; }
   case 'pitch': { const it=my.org.pipe.slice().sort((a,b)=>b.st-a.st||b.prog-a.prog)[0]; if(!it) return 'There were no leads worth chasing.'; it.prog+=50+hs*3; return 'The team went after '+it.n+' ('+PIPEST[it.st]+', '+Math.min(100,Math.round(it.prog))+'%).'; }
   case 'openday': { const L=my.org.links; L.schools=clamp(L.schools+5,0,100); L.grass=clamp(L.grass+4,0,100); L.sup=clamp(L.sup+6,0,100); fans(3); return 'Thousands came. The town feels closer to its club.'; }
   case 'review': { const f=1-Math.min(0.06,0.02+hs*0.002+pw('finance','Accountant')*0.01); my.mods.upkeep*=f; const w=[['player wages',playerWages(c)],['staff',staffWages()+orgWages()],['upkeep',facUpkeep(c)]].sort((a,b)=>b[1]-a[1])[0]; return 'Savings found: running costs down '+Math.round((1-f)*100)+'%. Biggest single cost: '+w[0]+' ('+money(w[1])+'/wk).'; }
   case 'refurb': { const k=Object.keys(FAC).filter(f=>c.fac[f]>0).sort((a,b)=>my.org.cond[a]-my.org.cond[b])[0]; if(!k) return ''; my.org.cond[k]=clamp(my.org.cond[k]+25+hs,0,100); return FAC[k].n+' refurbished: now '+Math.round(my.org.cond[k])+'%.'; }
   case 'medscreen': { my.mods.inj*=0.97; for(const p of squadPlayers(c)) if(p.inj>1&&chance(0.3)) p.inj--; return 'Screening done. A few niggles caught early.'; }
  }
  return '';
}
function chairmanSigning(p){
  const my=S.my,c=myClub(); const dof=staff('dof');
  if(!willingToJoin(p,c)){ if(dof) trec(dof,'Failed to land '+pname(p)+' (the chairman\'s target)',0); return pname(p)+' is not interested in joining us.'; }
  const t={pid:p.id,fee:askPrice(p,c),wage:demandWage(p,c),est:scoutEst(p)};
  const over=t.fee>my.budget.transfer-my.spentT; if(over) my.budget.transfer=my.spentT+t.fee;
  const r=reportOf(p); const rated=r&&r.rec==='Sign';
  const ok=attemptSign(t);
  if(dof) addMem(dof,rated?2:-3,rated?'The chairman backed my department\'s report':'The chairman went around my department');
  if(ok){ trackSigning(p,[dof&&rated?dof.id:null,r&&r.by],'chairman'); return 'Done: '+pname(p)+' joins for '+money(t.fee)+(over?' — beyond the agreed budget, which has been raised to cover it.':'.')+(rated?'':' The Director of Football makes it clear this was your signing, not his.'); }
  return 'The deal for '+pname(p)+' fell through.';
}

/* ---------- stakes & fallout: football at the heart ---------- */
function stakesFor(nm){
  const my=S.my,c=myClub(); if(!nm) return [];
  const home=nm.h===c.id; const opp=S.C[home?nm.a:nm.h]; const out=[];
  const L=S.L[c.div]; const tab=sortedTable(c.div); const pos=tab.indexOf(c.id)+1; const me=L.tab[c.id];
  if(nm.comp==='L'){
    const left=30-me.p;
    const upPts=me.pts+3; const newPos=tab.filter(id=>id!==c.id&&L.tab[id].pts>upPts).length+1;
    if(newPos<pos) out.push({t:'A win lifts us to '+newPos+ord(newPos)+'.',k:'table'});
    if(c.div>0){ const third=L.tab[tab[2]].pts; if(pos>3&&third-me.pts<=6&&left<=12) out.push({t:'Promotion race: '+(third-me.pts)+' pts off 3rd with '+left+' to play.',k:'race'}); if(pos<=3&&left<=12) out.push({t:'In the promotion places with '+left+' games left.',k:'race'}); }
    if(c.div<3){ const safe=L.tab[tab[12]].pts; if(pos>=11&&left<=14) out.push({t:pos>13?'Relegation zone: '+(safe-me.pts)+' pts from safety, '+left+' to play.':'Only '+(me.pts-L.tab[tab[13]].pts)+' pts above the drop.',k:'race'}); }
    const op=tab.indexOf(opp.id)+1; if(Math.abs(op-pos)<=2) out.push({t:'A six-pointer: they are '+op+ord(op)+'.',k:'table'});
  } else { const r=SCHED[nm.w].r; out.push({t:CUP_ROUNDS[r]+' — '+money(CUP_PRIZE[r])+' for the winners.'+(opp.div<c.div?' A giant-killing chance.':''),k:'cup'}); }
  if(c.rival===opp.id||opp.rival===c.id){ const th=my.threads.find(t=>t.k==='feud_'+opp.id&&t.open); out.push({t:'The derby'+(th?' — and the feud with the '+plural(S.P[opp.own]?S.P[opp.own].ln:'')+' still burns':'')+'.',k:'derby'}); }
  for(const it of planItems().filter(i=>i.st==='open')){ const pr=planProgress(it); if(['title','promotion','survive','tophalf','pathway','cup'].includes(it.k)&&(nm.comp==='C')===(it.k==='cup')) out.push({t:'Plan — '+PLAN_GOALS[it.k].n+': '+pr.txt+'.',k:'plan'}); }
  const om=S.P[opp.mgr]; if(om&&om.mem&&om.mem.some(m=>m.v<=-10)) out.push({t:pname(om)+' manages them — and has not forgotten.',k:'people'});
  if(om&&om.fam==='dyn') out.push({t:pname(om)+', your own family, is in the opposing dugout.',k:'people'});
  const exs=squadPlayers(opp).filter(p=>p.ex&&p.ex.includes(c.id)).slice(0,2); for(const p of exs) out.push({t:'Former player '+pname(p)+' lines up against us.',k:'people'});
  const xi=xiList(pickXI(c));
  for(const p of xi){ if(p.ca===0&&p.yth) out.push({t:'Academy graduate '+pname(p)+' could make his debut.',k:'people'}); if([49,99,149,199,249,299].includes(p.ca)) out.push({t:pname(p)+' is set for his '+(p.ca+1)+'th game for the club.',k:'people'}); }
  const ev=(my.evals||[]).filter(e=>S.t-e.t<8&&xi.some(p=>p.id===e.pid)); for(const e of ev.slice(0,1)){ const p=S.PL[e.pid]; const b=S.P[e.backers[e.backers.length-1]]; out.push({t:pname(p)+' starts — '+(e.how==='chairman'?'your signing':b?pname(b)+'\'s recommendation':'a new signing')+'.',k:'people'}); }
  if(home&&my.boxGuest&&my.boxGuest!=='spon'&&S.P[my.boxGuest]) out.push({t:pname(S.P[my.boxGuest])+' watches from your box.',k:'people'});
  if(home){ const exp=attendanceEstimate(c,opp,nm.comp==='C'); out.push({t:(exp>=facCap(c)*0.97?'Sold out — ':'')+'~'+exp.toLocaleString()+' expected, gate ~'+money(exp*ticketPrice(c))+'.',k:'money'}); }
  if(my.dossier) out.push({t:'The coaching staff have a dossier on them.',k:'plan'});
  return out;
}
function attendanceEstimate(c,opp,cup){ const save=S.rs; const v=attendance(c,opp,cup); S.rs=save; return Math.round(v/50)*50; }
function buildFallout(m){
  const my=S.my,c=myClub(); const home=m.h===c.id; const opp=S.C[home?m.a:m.h];
  const gf=home?m.hg:m.ag, ga=home?m.ag:m.hg; const out=[];
  if(!m.cup){ const pos=leaguePos(c.id); const b=my.posBefore||pos; out.push(pos<b?'Up to '+pos+ord(pos)+' (from '+b+ord(b)+').':pos>b?'Down to '+pos+ord(pos)+' (from '+b+ord(b)+').':'Still '+pos+ord(pos)+'.'); }
  else out.push(S.cup.alive.includes(c.id)?'Through to the '+(CUP_ROUNDS[S.cup.round]||'final')+'.':'Out of the cup.');
  const fd=Math.round(my.sh.fans-(my.fansBefore||my.sh.fans)); if(fd) out.push('Supporters '+(fd>0?'+':'')+fd+(m.derby?' — it was the derby':'')+'.');
  if(home&&m.gate){ const a=avg(my.attHist||[m.att]); out.push('Gate '+money(m.gate)+' from '+m.att.toLocaleString()+(m.att>=facCap(c)*0.97?' (sell-out)':m.att<a*0.9?' (down on average)':'')+'.'); }
  for(const e of m.ev.filter(e=>e.t==='goal'&&e.side===(home?'h':'a'))){ const p=S.PL[e.pid]; if(!p) continue; if(p.cg===1) { if(p.yth) tension('mgrYouth',3); out.push(pname(p)+' scored his first goal for the club.'); phist(p,'First goal for '+c.name+', against '+opp.name); } else if(p.cg%25===0) { out.push(pname(p)+' reached '+p.cg+' goals for the club.'); phist(p,p.cg+' goals for '+c.name); } }
  for(const it of planItems().filter(i=>i.st==='open'&&['title','promotion','survive','tophalf','pathway','cup'].includes(i.k))){ out.push('Plan — '+PLAN_GOALS[it.k].n+': '+planProgress(it).txt+'.'); break; }
  const m2=staff('manager'); const streak=c.form.slice(-4); if(m2&&streak.length===4&&streak.every(x=>x==='L')) out.push('Four defeats in a row. The board is asking about '+pname(m2)+'.');
  if(m2&&streak.length===4&&streak.every(x=>x==='W')) out.push('Four wins on the bounce. '+pname(m2)+' is the toast of the town.');
  const inj=(my.injNews||[]).map(id=>S.PL[id]).filter(Boolean); if(inj.length) out.push('Injured: '+inj.map(p=>p.ln+' ('+p.inj+'w)').join(', ')+'.');
  my.fallout={y:S.year,w:S.week,score:(home?c.short:opp.short)+' '+m.hg+'–'+m.ag+' '+(home?opp.short:c.short),res:gf>ga?'W':gf<ga?'L':'D',lines:out};
}

/* ---------- weekly integration ---------- */
function loopWeekly(){
  const my=S.my, c=myClub(); if(!my.plan) return;
  ordersTick(); evalSignings();
  if(SCHED[S.week]&&(S.week===2||S.week===26)) windowShortlist();
  if(my.wish&&inWindow(S.week)){ const p=S.PL[my.wish]; my.wish=null; if(p&&p.club!==my.club) pushInbox({id:uid('m'),kind:'info',from:my.staff.dof,dept:'dof',title:'Your target: '+pname(p),body:chairmanSigning(p).txt,t:S.t,y:S.year,w:S.week,read:false,done:true,pri:3}); }
  if(!inWindow(S.week)&&S.week>6&&S.week<44&&chance(0.08)) pathwayCheck();
  if(S.week%2===0) capacityCheck();
  if(planHas('crowds')&&S.week%6===3&&my.man.commercial.tix==='premium'&&!(my.tixLock>S.t)){ my.man.commercial.tix='balanced'; dlog('commercial','Cut prices from premium to balanced to fill the ground (season plan).'); }
  if(planHas('ground')&&S.week===4&&canStartProject('stadium')==='planning'&&!my.planning.some(a=>a.fac==='stadium')&&staff('ops')){ applyPlanning('stadium'); dlog('ops',pname(staff('ops'))+' submitted a planning application for the stadium (season plan).'); }
  if(S.week===23){ const lines=planItems().filter(i=>i.st==='open').map(i=>{ const o=ownerOf(i); const pr=planProgress(i); return '• '+PLAN_GOALS[i.k].n+' — '+pr.txt+(o?' ('+pname(o)+(pr.pct>=0.66?': "We are on course."':pr.pct>=0.33?': "It can still be done."':': "I need more from the club."')+')':' (no owner)'); }); if(lines.length) pushInbox({id:uid('m'),kind:'info',from:my.staff.ceo||my.board[0]||null,title:'Mid-season review',body:'Where the plan stands at the halfway mark:\n'+lines.join('\n')+'\nYou can revise the plan from the Office at any time.',t:S.t,y:S.year,w:S.week,read:false,done:true,pri:3}); }
}

/* ---------- new proposals ---------- */
Object.assign(EV,{
 shortlist:{make:c=>{ const dof=staff('dof'); if(!dof) return null; const R=S.my.org.rep; const di=dofPick(c), mi=mgrPick(c); const m=staff('manager');
   const lines=c.opts.map((o,i)=>{ const p=S.PL[o.pid]; if(!p) return ''; const r=R[p.id]||{}; const sc=S.P[r.by]; const tags=[]; if(i===di) tags.push(dof.fn+'\'s choice'); if(m&&i===mi) tags.push(m.fn+'\'s choice'); if(sc&&r.rec==='Sign') tags.push('scout '+sc.fn+' recommends him'); return String.fromCharCode(65+i)+'. '+pname(p)+' ('+age(p)+', '+(p.club?S.C[p.club].name:'free agent')+') ~'+o.est+', '+Math.round(r.conf||0)+'% sure · '+money(o.fee)+' + '+money(o.wage)+'/wk'+(tags.length?' — '+tags.join('; '):''); });
   c.di=di; c.mi=mi; const fit=planHas('pathway')?' Remember the academy pathway: a signing here could block a graduate.':planHas('books')?' Remember the plan to balance the books.':'';
   return {from:dof.id,dept:'dof',title:'Shortlist: a new '+POSN[c.pos].toLowerCase(),body:'"'+(c.pos==='GK'?'Our goalkeeping':'We are short at '+POSN[c.pos].toLowerCase())+'. These are the options my department knows well enough to recommend:"\n'+lines.join('\n')+fit,choices:[...c.opts.map((o,i)=>({t:'Sign '+String.fromCharCode(65+i)+': '+pname(S.PL[o.pid]),tip:money(o.fee)})),{t:'Let '+dof.fn+' decide',tip:'Their choice: '+String.fromCharCode(65+di)},{t:'Keep the money',tip:'No signing at this position for now'}],def:c.opts.length,exp:2}; },
  fx:(i,c)=>{ const dof=staff('dof'), m=staff('manager'); const n=c.opts.length; if(i===n+1){ if(dof) trec(dof,'Shortlist for a '+POSN[c.pos].toLowerCase()+' shelved by the chairman',0); S.my.flags['skip'+c.pos]=S.t+4; return 'No signing.'; }
   const pick=i===n?c.di:i; const o=c.opts[pick]; const p=S.PL[o.pid]; if(!p) return 'He is gone.'; const r=S.my.org.rep[p.id]||{};
   if(i<n&&dof) addMem(dof,pick===c.di?3:-3,pick===c.di?'The chairman took my advice':'The chairman overruled my recommendation');
   if(m) addMem(m,pick===c.mi?3:-2,pick===c.mi?'Got the player I wanted':'Did not get my preferred signing');
   const ok=attemptSign({pid:o.pid,fee:o.fee,wage:o.wage,est:o.est});
   if(ok){ const backers=[r.by]; if(pick===c.di&&dof) backers.push(dof.id); if(pick===c.mi&&m) backers.push(m.id); trackSigning(p,backers,i===n?'dof':'chairman'); return pname(p)+' signs.'; }
   return 'The deal for '+pname(p)+' collapsed.'; }},
 pathway:{make:c=>{ const p=S.PL[c.pid], y=staff('youth'), m=staff('manager'); if(!p||!p.acad||!y) return null; const wants=m&&(m.phil==='youth'||planHas('pathway'));
   return {from:y.id,dept:'youth',title:pname(p)+' is ready',body:pname(y)+': "'+pname(p)+' ('+age(p)+', '+p.pos+') is ready for first-team football. Rated ~'+scoutEst(p)+' now, ~'+scoutPot(p)+' potential." '+(m?pname(m)+(wants?' is keen to give him a chance.':' would rather rely on experienced players.'):''),choices:[{t:'Give him a professional contract now',tip:'Promoted to the squad'},{t:'Leave it to the manager',tip:wants?'He will take him':'He will wait'},{t:'Keep him in the academy',tip:'More development first'}],def:1,exp:3}; },
  fx:(i,c)=>{ const p=S.PL[c.pid], y=staff('youth'), m=staff('manager'); if(!p||!p.acad) return 'Moot.'; const wants=m&&(m.phil==='youth'||planHas('pathway')); const go=i===0||(i===1&&wants);
   if(go){ promoteYouth(p); if(y) trec(y,'Brought '+pname(p)+' through to the first team',1); if(i===0&&m&&!wants) addMem(m,-4,'A kid was forced on me'); if(y) addMem(y,4,'My players get a chance'); return pname(p)+' joins the first-team squad.'; }
   if(y) addMem(y,-3,'My best prospect held back'); return pname(p)+' stays in the academy for now.'; }},
 capacity:{make:()=>{ const c=myClub(); const o=staff('ops')||staff('commercial')||staff('finance'); const cost=Math.round(facCap(c)*12+20000); const nx=canStartProject('stadium');
   return {from:o?o.id:null,dept:o?(staff('ops')?'ops':'commercial'):null,title:'We are turning people away',body:'Three sell-outs in a row: '+facCap(c).toLocaleString()+' is not enough. '+(o?pname(o)+' sets out the options.':''),choices:[{t:'Temporary stand (+15% for two seasons)',tip:money(cost)},{t:'Raise ticket prices',tip:'More per head; fans grumble'},{t:nx==='planning'?'Apply for planning: a permanent expansion':nx?'Plan a permanent expansion later':'Start the next stadium level',tip:nx===null?money(projectCost('stadium',c.fac.stadium+1)):'A long-term answer'},{t:'Leave it',tip:'Scarcity has its charms'}],def:3}; },
  fx:(i)=>{ const my=S.my,c=myClub(); if(i===0){ const cost=Math.round(facCap(c)*12+20000); book('Construction',-cost); my.tempCap={y:S.year+1}; addTimeline('A temporary stand went up at '+my.stadName+'.'); return 'Scaffolding and plastic seats — but '+facCap(c).toLocaleString()+' can now get in.'; }
   if(i===1){ if(my.tixLock>S.t) return 'Prices are locked by a promise.'; my.man.commercial.tix=my.man.commercial.tix==='affordable'?'balanced':'premium'; fans(-3); return 'Prices are up.'; }
   if(i===2){ const nx=canStartProject('stadium'); if(nx==='planning'){ if(!my.planning.some(a=>a.fac==='stadium')) applyPlanning('stadium'); return 'Planning application submitted.'; } if(nx) return nx; const cost=projectCost('stadium',c.fac.stadium+1); if(my.cash<cost*0.3) return 'Finance says we cannot start yet: we need at least '+money(cost*0.3)+' in the bank.'; if(needsBoard(cost)){ queueEvent('buildVote',{}); return 'The board will have to approve it — see your inbox.'; } startProject('stadium'); return 'Work begins.'; }
   return 'Full houses it is.'; }},
 buildVote:{make:()=>({from:S.my.board[0]||null,title:'Board vote: stadium expansion',body:'The expansion needs board approval. Open Club › Grounds to call the vote when you are ready.',choices:[{t:'Understood',tip:''}],def:0,exp:2}),fx:()=>'Noted.'}
});

/* ---------- hooks into the existing game ---------- */
(function(){
  const _adv=advance;
  advance=function(){ if(S.my&&!S.my.gameOver&&!S.my.pending.includes('agm')){ S.my.posBefore=leaguePos(S.my.club); S.my.fansBefore=S.my.sh.fans; S.my.fallout=null; } _adv(); if(S.lastMatch&&S.lastMatch.ev){ try{ buildFallout(S.lastMatch); }catch(e){ console.error(e); } } };
  const _pm=postMatch;
  postMatch=function(m,cup){ _pm(m,cup); S.my.dossier=0; };
  const _ds=deepSeasonEnd;
  deepSeasonEnd=function(s){ reckonPlan(s); _ds(s); };
  const _fa=finishAGM;
  finishAGM=function(ch){ _fa(ch); if(ch&&ch.plan) setPlan(ch.plan); };
  const _mig=migrate;
  migrate=function(){ _mig(); const my=S.my; if(my&&!my.plan){ const head=myClub().div<3?'tophalf':'tophalf'; const extra=hasDoc('academy')||my.idn.youth>=15?['pathway']:my.idn.community>=15?['town']:my.idn.ambition>=15?['partners']:['books']; setPlan({head:extra[0]==='pathway'?'pathway':head,extra:extra[0]==='pathway'?['books']:extra}); } if(my){ my.orders=my.orders||[]; my.evals=my.evals||[]; } S.ver=4; };
  const _succ=succession;
  succession=function(how){ const my=S.my; const open=planItems().filter(i=>i.st==='open').map(i=>PLAN_GOALS[i.k].n); const prom=my.promises.filter(p=>!p.done).map(p=>p.txt); const th=my.threads.filter(t=>t.open&&!/^gen/.test(t.k)).slice(0,4).map(t=>t.title);
    _succ(how);
    pushInbox({id:uid('m'),kind:'info',from:my.board[0]||null,title:'Unfinished business',body:'What '+pname(owner())+' inherits:'+(open.length?'\n• The season plan: '+open.join(', '):'')+(prom.length?'\n• Promises still to keep: '+prom.join('; '):'')+(th.length?'\n• Ongoing stories: '+th.join('; '):'')+'\nThe people who made these commitments will judge the new chairman by them.',t:S.t,y:S.year,w:S.week,read:false,done:true,pri:4}); };
})();
