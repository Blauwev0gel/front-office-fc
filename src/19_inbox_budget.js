/* ================= NORTHMARCH V.3: INBOX AT THE CENTRE · PROJECTS BUDGET · TIME OVER MONEY ================= */
/* ---------- the projects budget: one clear pot for commissions, department projects and small works ---------- */
function projSuggestion(){ const my=S.my; const st=my.man.finance.stance; const base=Math.max(10000*planScale(),annualRevenue()*({prudent:0.04,balanced:0.06,bold:0.09}[st]||0.06)); return Math.round(Math.min(base,Math.max(5000,my.cash*0.5))/1000)*1000; }
function projLeft(){ const my=S.my; return Math.round((my.budget.projects||0)-(my.spentP||0)); }
function spendProj(v,cat){ if(!v) return; S.my.spentP=(S.my.spentP||0)+v; }
function projLine(){ const my=S.my; const l=projLeft(); return `Projects budget: <b class="${l<0?'bad':l<(my.budget.projects||0)*0.2?'warn':'good'}">${money(l)}</b> left of ${money(my.budget.projects||0)}`; }

/* most commissions cost time and people, not money */
for(const k of ['dossier','openday','medscreen','trials','review','region','pitch','watch','approach','fasttrack']) if(ORDERS[k]) ORDERS[k].cost=()=>0;
ORDERS.campaign.cost=()=>Math.round(5000*planScale()); ORDERS.campaign.d='Posters, radio, schools: crowds grow while there are empty seats. Costs money from the projects budget.';
ORDERS.refurb.cost=()=>Math.round(6000*planScale()); ORDERS.refurb.d='Materials and contractors for whatever is in the worst state. Costs money from the projects budget.';
ORDERS.openday.d='Players and staff give up a weekend. Free, but the community team is tied up for two weeks.';
ORDERS.medscreen.d='The medical team screens every player. Free; best done in pre-season.';
ORDERS.review.d='The finance team goes through every cost line. Free; once a season.';
ORDERS.trials.d='The academy staff run trials for local children. Free; they need room in the youngest group.';
ORDERS.dossier.d='The coaches study the next opponent in depth. Free; worth most before big matches.';
ORDERS.region.d='Every scout works one region for a month. Free, but normal scouting pauses.';

function canOrder(k,key){
  const O=ORDERS[key], my=S.my;
  if(!staff(O.dept)&&!(O.dept==='dof'&&emps('dof','Scout').length)) return 'Nobody to do it — appoint a '+DD(O.dept).head+'.';
  if(deptBusy(O.dept)>=deptCapacity(O.dept)) return DD(O.dept).n+' is at full capacity ('+deptCapacity(O.dept)+' at a time).';
  const cost=O.cost();
  if(cost&&cost>projLeft()) return 'Only '+money(projLeft())+' left in the projects budget.';
  if(cost&&my.cash<cost) return 'Not enough cash in the bank.';
  if(key==='review'&&my.flags.review===S.year) return 'Already done this season.';
  return null;
}
(function(){
  const _po=placeOrder; placeOrder=function(key,tgt){ const why=canOrder(ORDERS[key].dept,key); const cost=ORDERS[key].cost(); const r=_po(key,tgt); if(!why) spendProj(cost); return r; };
  const _sp=startPlan; startPlan=function(r,k){const P=PLANS[r]?.find(x=>x.k===k);if(!P||!staff(r)||(P.req&&!P.req())||S.my.plans.some(x=>x.k===k&&x.st==='active')||(S.my.done[k]&&!P.rep)||planCost(P)>Math.max(0,Math.min(projLeft(),S.my.cash)))return false;_sp(r,k);spendProj(planCost(P));return true;};
  const _ap=applyPlanning; applyPlanning=function(f){ _ap(f); spendProj(Math.round(5000*planScale())); };
  const _fa=finishAGM; finishAGM=function(ch){ _fa(ch); S.my.budget.projects=ch?.p!=null?ch.p:projSuggestion(); S.my.spentP=0; };
  const _mig=migrate; migrate=function(){ _mig(); const my=S.my; if(my&&my.budget.projects==null){ my.budget.projects=projSuggestion(); my.spentP=0; } };
  // AGM: the projects budget is negotiated with the others
  const _ag=showAGM; showAGM=function(){ _ag(); const A=S.my.agm; if(!A||A.step!==3) return; UI.agmc=UI.agmc||{}; if(UI.agmc.p==null) UI.agmc.p=projSuggestion(); const b=$('#modal .budget'); if(b) b.insertAdjacentHTML('beforeend',`<div>Projects budget <b>${money(UI.agmc.p)}</b><div class="small dim">Commissions, department projects, planning fees. Suggested ${money(projSuggestion())}.</div></div><div class="ctl"><button class="btn xs" data-a="agmPB" data-y="-1">−</button><button class="btn xs" data-a="agmPB" data-y="1">+</button></div>`); };
  const _bm=budgetModal; budgetModal=function(){ if(UI.bud.p==null) UI.bud.p=S.my.budget.projects||0; _bm(); const b=$('#modal .budget'); if(b) b.insertAdjacentHTML('beforeend',`<div>Projects budget <b>${money(UI.bud.p)}</b> <span class="dim small">(used ${money(S.my.spentP||0)})</span></div><div class="ctl"><button class="btn xs" data-a="budPB" data-y="-1">−</button><button class="btn xs" data-a="budPB" data-y="1">+</button></div>`); };
  const _bs=ACT.budSave; ACT.budSave=()=>{ if(UI.bud&&UI.bud.p!=null) S.my.budget.projects=Math.max(UI.bud.p,0); _bs(); };
})();
Object.assign(ACT,{
 agmPB:d=>{ const st=Math.max(1000,Math.round((UI.agmc.p||10000)*0.15/1000)*1000); UI.agmc.p=Math.max(0,UI.agmc.p+st*(+d.y)); showAGM(); },
 budPB:d=>{ const st=Math.max(1000,Math.round((UI.bud.p||10000)*0.15/1000)*1000); UI.bud.p=Math.max(0,UI.bud.p+st*(+d.y)); budgetModal(); }
});
// commission screen: show where you stand before choosing
function showCommission(){
  const my=S.my; const groups={}; for(const [k,O] of Object.entries(ORDERS)) if(!O.tgt) (groups[O.dept]=groups[O.dept]||[]).push(k);
  let h=mhead('COMMISSION WORK','Most work costs time and people, not money')+`<div class="mbody"><div class="budgetbox"><div>${projLine()}</div><div class="small dim">Cash ${money(my.cash)} · typical week ${money(projectedWeekly())} · adjust under Club › Money</div></div>`;
  for(const d in groups){ const cap=deptCapacity(d), busy=deptBusy(d); h+=`<h4>${esc(DD(d).n)} <span class="dim small">${busy}/${cap} busy</span></h4>`;
    for(const k of groups[d]){ const O=ORDERS[k]; const why=canOrder(d,k); const cost=O.cost(); const tag=`<span class="ctag ${cost?'money':'free'}">${cost?money(cost):'FREE'}</span><span class="ctag">${O.wk} wk</span>`; const val=orderValue(k).why;
      if(O.opts) h+=`<div class="choice ${why?'off':''}"><b>${esc(O.n)}</b> ${tag}<span>${esc(O.d)}</span>${why?`<span class="warn">${esc(why)}</span>`:`<div class="ctl">${O.opts.map(r=>`<button class="btn xs" data-a="order" data-x="${k}" data-y="${r}">${REGN[r]}</button>`).join('')}</div>`}</div>`;
      else h+=`<button class="choice" data-a="order" data-x="${k}" ${why?'disabled':''}><b>${esc(O.n)}</b> ${tag}<span>${esc(O.d)}</span>${val?`<span class="hi">${esc(val)}</span>`:''}${why?`<span class="warn">${esc(why)}</span>`:''}</button>`; } }
  h+='<p class="dim small">While a department works on your commission, its routine work slows down. For a specific player, open his profile.</p></div>';
  openModal(h);
}

/* ---------- the inbox is the heart of Home ---------- */
function inboxCard(){
  const my=S.my; const pend=pendingDecisions().slice().sort((a,b)=>(b.pri||0)-(a.pri||0)||a.exp-b.exp);
  const msgs=my.inbox.filter(m=>m.done).slice(0,12); const unread=msgs.filter(m=>!m.read);
  const recent=unread.concat(msgs.filter(m=>m.read)).slice(0,Math.max(3,5-pend.length));
  const row=(m,dec)=>{ const p=m.from&&S.P[m.from]; return `<div class="ib ${dec?'dec':''} ${m.read?'':'unread'} click" data-a="msg" data-x="${m.id}">${p?face(p,28):'<span class="ph sm"></span>'}<div class="grow"><div class="ib-t">${dec?'<span class="ib-k">DECIDE</span>':''}<b>${esc(m.title)}</b></div><div class="small dim">${p?esc(pname(p))+' · ':''}${dec?`<span class="warn">${m.exp-S.t<=0?'default applies now':m.exp-S.t+' wk to decide'}</span>`:'wk '+m.w+(m.y!==S.year?' '+m.y:'')}</div></div><span class="chev">›</span></div>`; };
  const body=(pend.length?pend.map(m=>row(m,true)).join(''):'<div class="small dim ib-none">Nothing waiting for your decision.</div>')+(recent.length?`<div class="ib-sep">LATEST</div>`+recent.map(m=>row(m,false)).join(''):'');
  return sec('INBOX',body,`${pend.length?'<b class="warn">'+pend.length+' to decide</b> · ':''}<span class="lnk" data-a="inbox">All ${unread.length?'('+unread.length+' new)':''} ›</span>`);
}
function footerCard(){
  const my=S.my; const n=S.news[0]; const th=my.threads.filter(t=>t.open).length;
  return `<div class="foot3 two"><button class="fbtn paperb" data-a="paper" data-x="0"><span class="fk">THE GAZETTE</span><span class="fh">${n?esc(n.head.h):'—'}</span></button><button class="fbtn" data-a="sub" data-x="dyn" data-y="chron"><span class="fk">STORIES</span><span class="fh">${th} ongoing</span></button></div>`;
}
(function(){ const _mc=movesCard; movesCard=function(){ return _mc().replace('<div class="ctl">','<div class="small sline">'+projLine()+'</div><div class="ctl">'); }; })();
function vHome(){ return sinceCard()+heroCard()+inboxCard()+seasonCard()+movesCard()+footerCard(); }
function renderNav(){
  const pend=pendingDecisions().length, unread=S.my.inbox.filter(m=>m.done&&!m.read).length;
  const asm=S.assembly&&!S.assembly.done&&S.assembly.myVote==null; const win=inWindow(S.week);
  const tabs=[['office','HOME',pend?`<i class="dot">${pend}</i>`:unread?`<i class="dot hot">${unread}</i>`:''],['football','FOOTBALL',win?'<i class="dot hot">T</i>':''],['club','CLUB',''],['power','POWER',asm?'<i class="dot">!</i>':''],['dyn','DYNASTY','']];
  $('#nav').innerHTML=tabs.map(([k,n,b])=>`<button class="${UI.tab===k?'on':''}" data-a="tab" data-x="${k}">${n}${b}</button>`).join('');
}

/* Investment effects depend on staffing, workload and condition. */
function facilityGain(level){return Math.sqrt(1+Math.max(0,level))-1;}
function facilityCondition(c,k){return clamp((c.mine?S.my.org?.cond?.[k]:c.eco?.condition?.[k])??85,0,100)/100;}
function projectUtilisation(r){
 const c=myClub(),head=staff(r);
 const people=head?clamp(.25+head.skill*.045,.25,1.15):.2;
 const key={manager:'training',youth:'academy',ops:'stadium',medical:'medical',commercial:'shop'}[r];
 const readiness=key?(.3+.7*facilityCondition(c,key)):1;
 const facility=r==='medical'? .7+.3*Math.min(1,c.fac.medical/2):1;
 return clamp(people*readiness*facility*(.75+.25*busyFactor(r)),.1,1.15);
}
function effectiveProject(r,k){return (S.my.mods[k]||0)*projectUtilisation(r);}
