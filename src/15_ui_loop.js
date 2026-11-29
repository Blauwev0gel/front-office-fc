/* ================= UI: THE CHAIRMAN'S LOOP ================= */
const OPP_FIT={friendly:['books','crowds'],distressed:['promotion','title','survive','tophalf'],freeManager:['promotion','title','survive'],feederTalent:['pathway'],land:['pathway','promotion','title'],loan:['ground'],documentary:['partners','books'],gala:['town'],investor:['ground','promotion','title'],business:[],bailout:[]};
function oppFit(o){ const f=OPP_FIT[o.k]||[]; return f.some(k=>planHas(k))?' <span class="tag t-heir">FITS THE PLAN</span>':''; }
function loopTop(){
  const my=S.my; let h='';
  const nm=nextMatch(); const st=nm?stakesFor(nm):[];
  if(st.length) h+=sec('ON THE LINE',st.map(s=>`<div class="small stake s-${s.k}">▸ ${esc(s.t)}</div>`).join(''));
  const f=my.fallout; if(f) h+=sec('LAST MATCH',`<div class="big f${f.res}x">${esc(f.score)}</div>`+f.lines.map(l=>`<div class="small">• ${esc(l)}</div>`).join(''));
  h+=planCard(); h+=clubWeekCard();
  return h;
}
function planCard(){
  const my=S.my, P=my.plan;
  if(!P) return sec('SEASON PLAN','<button class="btn sm" data-a="planner">Set the season plan</button>');
  const its=P.items.filter(i=>i.st==='open');
  return sec('SEASON PLAN '+seasonLabel(P.y),its.map(i=>{ const G=PLAN_GOALS[i.k], o=ownerOf(i), pr=planProgress(i); return `<div class="plan-it">${o?face(o,28):'<span class="ph"></span>'}<div class="grow"><b>${i.head?'★ ':''}${esc(G.n)}</b><div>${bar(pr.pct*100,100,pr.pct>=0.66?'g':pr.pct<0.33?'r':'')} <span class="small">${esc(pr.txt)}</span></div><div class="small dim">${o?'Owner: '+esc(pname(o)):'No owner — appoint a '+DD(i.owner).head}${i.late?' · added mid-season':''}</div></div></div>`; }).join('')+`<div class="ctl"><button class="btn xs ghost" data-a="planner">Revise the plan</button></div>`);
}
function ordersHtml(){
  const my=S.my; const os=my.orders||[];
  return os.map(o=>`<div class="row"><div class="grow"><b>${esc(ORDERS[o.k].n)}</b>${o.tgt&&S.PL[o.tgt]?' <span class="dim small">'+esc(pname(S.PL[o.tgt]))+'</span>':''}<div class="dim small">${esc(DD(o.dept).n)} · ${o.left} wk</div></div></div>`).join('')+`<button class="btn sm" data-a="commission">Commission work from a department</button>`;
}
function showCommission(){
  const groups={}; for(const [k,O] of Object.entries(ORDERS)) if(!O.tgt) (groups[O.dept]=groups[O.dept]||[]).push(k);
  let h=mhead('COMMISSION WORK','Ask any department to do something now. Limited only by their capacity, people and your money.')+'<div class="mbody">';
  for(const d in groups){ h+=`<h4>${esc(DD(d).n)} <span class="dim small">${deptBusy(d)}/${deptCapacity(d)} busy</span></h4>`; for(const k of groups[d]){ const O=ORDERS[k]; const why=canOrder(d,k); if(O.opts) h+=`<div class="choice ${why?'off':''}"><b>${esc(O.n)}</b><span>${esc(O.d)}${O.cost()?' · '+money(O.cost()):''}</span>${why?`<span class="warn">${esc(why)}</span>`:`<div class="ctl">${O.opts.map(r=>`<button class="btn xs" data-a="order" data-x="${k}" data-y="${r}">${REGN[r]}</button>`).join('')}</div>`}</div>`; else h+=`<button class="choice" data-a="order" data-x="${k}" ${why?'disabled':''}><b>${esc(O.n)}</b><span>${esc(O.d)}${O.cost()?' · '+money(O.cost()):''} · ${O.wk} wk</span><span class="hi">${esc(orderValue(k).why||'')}</span>${why?`<span class="warn">${esc(why)}</span>`:''}</button>`; } }
  h+='<p class="dim small">For a specific player, open his profile: you can have him scouted, tell the Director to sign him, or push an academy player towards the first team.</p></div>';
  openModal(h);
}
function showPlanner(mode){
  const my=S.my; UI.pl=UI.pl||{}; const sug=headSuggestions();
  if(!UI.pl.head){ const cur=my.plan&&mode!=='agm'?my.plan.items.filter(i=>i.st==='open'):[]; const h0=cur.find(i=>i.head); UI.pl={mode,head:h0?h0.k:(sug.pathway&&hasDoc('academy')?'pathway':Object.keys(PLAN_GOALS).find(k=>PLAN_GOALS[k].head&&PLAN_GOALS[k].av()&&sug[k])||'tophalf'),extra:cur.filter(i=>!i.head).map(i=>i.k)}; }
  const P=UI.pl; const sel=k=>P.head===k||P.extra.includes(k);
  const row=(k,isHead)=>{ const G=PLAN_GOALS[k]; if(!G.av()) return ''; const s=sug[k]&&S.P[sug[k]]; const o=staff(G.owner); const on=isHead?P.head===k:P.extra.includes(k);
    return `<button class="choice ${on?'sel':''}" data-a="${isHead?'plHead':'plExtra'}" data-x="${k}"><b>${esc(G.n)}</b><span>${esc(G.d)}</span><span class="dim">Owner: ${o?esc(pname(o)):'nobody yet ('+DD(G.owner).head+')'}${s?' · <b class="good">'+esc(s.fn)+' wants this</b>':''}</span></button>`; };
  let h=mhead(mode==='agm'?'THE SEASON PLAN':'REVISE THE PLAN',mode==='agm'?'What is this season for?':'Changing course has a cost: dropped goals disappoint the people who own them.');
  h+='<div class="mbody"><h4>Headline ambition</h4>'+Object.keys(PLAN_GOALS).filter(k=>PLAN_GOALS[k].head).map(k=>row(k,true)).join('');
  h+='<h4>Supporting commitments (up to two)</h4>'+Object.keys(PLAN_GOALS).filter(k=>!PLAN_GOALS[k].head&&k!==P.head).map(k=>row(k,false)).join('');
  h+=`<p class="dim small">The plan gives direction, not orders: each owner turns it into their own work — the manager picks the side, recruitment shapes its shortlists, operations files the planning, finance reins in costs. Opportunities that fit the plan are marked.</p></div><div class="mfoot">${mode!=='agm'?'<button class="btn ghost" data-a="close">Cancel</button>':''}<button class="btn" data-a="plDone">${mode==='agm'?'Confirm the plan':'Revise'}</button></div>`;
  openModal(h);
}
function trackHtml(p){ if(!p||!p.rec||!p.rec.length) return ''; return `<h4>Track record</h4><div class="mems">${p.rec.slice(0,10).map(r=>`<div><span>${esc(r.t)}</span><b class="${r.v>0?'good':r.v<0?'bad':'dim'}">${r.y}</b></div>`).join('')}</div>`; }
function playerActions(p){
  const my=S.my; if(!p) return ''; const mine=p.club===my.club; const out=[];
  if(!mine&&!p.acad){ out.push(['watch','Have the scouts watch him']); out.push(['approach',inWindow(S.week)?'Tell the Director to sign him':'Make him the first call next window']); }
  if(p.acad&&age(p)>=16) out.push(['fasttrack','Push him towards the first team']);
  if(!out.length) return '';
  return `<h4>Your initiative</h4><div class="ctl">${out.map(([k,n])=>{ const why=canOrder(ORDERS[k].dept,k); return `<button class="btn sm" data-a="order" data-x="${k}" data-y="${p.id}" ${why?'disabled title="'+esc(why)+'"':''}>${esc(n)}</button>`; }).join('')}</div>${p.club&&!mine?`<div class="small dim">Asking price ~${money(askPrice(p,myClub()))}, wage ~${money(demandWage(p,myClub()))}/wk${willingToJoin(p,myClub())?'':' · not interested in us'}.</div>`:''}`;
}
(function(){
  const _sp=showPlayer; showPlayer=function(id){ _sp(id); const b=$('#modal .mbody'); const p=S.PL[id]; if(b&&p) b.insertAdjacentHTML('beforeend',playerActions(p)); };
  const _spe=showPerson; showPerson=function(id){ _spe(id); const b=$('#modal .mbody'); const p=S.P[id]; if(b&&p&&p.rec&&p.rec.length){ const acts=b.querySelector('.acts'); const html=trackHtml(p); if(acts) acts.previousElementSibling.insertAdjacentHTML('beforebegin',html); else b.insertAdjacentHTML('beforeend',html); } };
  const _sd=showDept; showDept=function(k){ _sd(k); const b=$('#modal .mbody'); if(!b) return; const s=staff(k); let h=''; const os=Object.entries(ORDERS).filter(([x,O])=>O.dept===k&&!O.tgt);
    if(os.length) h+=`<h4>Commission work <span class="dim small">${deptBusy(k)}/${deptCapacity(k)} busy</span></h4>`+os.map(([x,O])=>{ const why=canOrder(k,x); return O.opts?`<div class="small"><b>${esc(O.n)}</b> ${O.opts.map(r=>`<button class="btn xs" data-a="order" data-x="${x}" data-y="${r}" ${why?'disabled':''}>${REGN[r]}</button>`).join('')}</div>`:`<button class="choice" data-a="order" data-x="${x}" ${why?'disabled':''}><b>${esc(O.n)}</b><span>${esc(O.d)}${O.cost()?' · '+money(O.cost()):''}${why?' — '+esc(why):''}</span></button>`; }).join('');
    const its=planItems().filter(i=>i.st==='open'&&i.owner===k); if(its.length) h+=`<h4>Owns in the season plan</h4>`+its.map(i=>`<div class="small">★ ${esc(PLAN_GOALS[i.k].n)} — ${esc(planProgress(i).txt)}</div>`).join('');
    if(s) h+=trackHtml(s);
    const first=b.querySelector('h4:nth-of-type(2)'); b.insertAdjacentHTML('beforeend',h); };
  const _fm=finishMatch; finishMatch=function(){ _fm(); const e=$('#mend'); const f=S.my.fallout; if(e&&f) e.insertAdjacentHTML('afterbegin','<div class="fallout">'+f.lines.map(l=>`<div class="small">• ${esc(l)}</div>`).join('')+'</div>'); };
  const _ag=showAGM; showAGM=function(){ const A=S.my.agm; if(A&&A.step===2){ UI.pl=null; showPlanner('agm'); return; } _ag(); if(A&&A.step===0&&S.my.planResult&&S.my.planResult.y===A.season.y){ const b=$('#modal .mbody'); if(b) b.insertAdjacentHTML('beforeend','<h4>The season plan</h4>'+S.my.planResult.res.map(r=>`<div class="small">${r.kept==null?'<b class="warn">CONTINUES</b>':r.kept?'<b class="good">DELIVERED</b>':'<b class="bad">MISSED</b>'} ${esc(PLAN_GOALS[r.k].n)} <span class="dim">— ${esc(r.owner)}</span></div>`).join('')); } };
})();
Object.assign(ACT,{
 planner:()=>{ UI.pl=null; showPlanner('revise'); },
 plHead:d=>{ UI.pl.head=d.x; UI.pl.extra=UI.pl.extra.filter(k=>k!==d.x); showPlanner(UI.pl.mode); },
 plExtra:d=>{ const e=UI.pl.extra; if(e.includes(d.x)) UI.pl.extra=e.filter(k=>k!==d.x); else { e.push(d.x); if(e.length>2) e.shift(); } showPlanner(UI.pl.mode); },
 plDone:()=>{ const P=UI.pl; if(P.mode==='agm'){ UI.agmc=UI.agmc||{}; UI.agmc.plan={head:P.head,extra:P.extra.slice()}; UI.agmc.obj=PLAN_GOALS[P.head].obj||'tophalf'; S.my.agm.step=3; UI.pl=null; showAGM(); return; } revisePlan({head:P.head,extra:P.extra.slice()}); UI.pl=null; closeModal(); toast('Plan revised.'); render(); },
 commission:()=>showCommission(),
 order:d=>{ const O=ORDERS[d.x]; const r=placeOrder(d.x,d.y||null); toast(r); if(O.tgt==='player'||O.tgt==='acad'){ closeModal(); } else if(UI.dept&&$('#modal .mhead')&&$('#modal').className.includes('open')&&!$('#modal .mt').textContent.startsWith('COMMISSION')) showDept(UI.dept); else showCommission(); render(); }
});
