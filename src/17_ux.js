/* ================= NORTHMARCH V.1: UX & NAVIGATION ================= */
/* Intention-based navigation: HOME (what needs me) · FOOTBALL (the team) · CLUB (the institution) · POWER (influence) · DYNASTY (family & legacy) */
UI.sub.football=UI.sub.football||'squad'; UI.sub.club='staff';
function render(){
  if(!S||!S.my) return;
  BN=0; if(UI.tab==='league') UI.tab='football';
  renderTop(); renderNav(); renderCont();
  const fn={office:vHome,football:vFootball,club:vClub,power:vPower,dyn:vDyn}[UI.tab]||vHome;
  $('#main').innerHTML=fn();
}
function renderNav(){
  const pend=pendingDecisions().length;
  const asm=S.assembly&&!S.assembly.done&&S.assembly.myVote==null;
  const win=inWindow(S.week);
  const tabs=[['office','HOME',pend?`<i class="dot">${pend}</i>`:''],['football','FOOTBALL',win?'<i class="dot hot">T</i>':''],['club','CLUB',''],['power','POWER',asm?'<i class="dot">!</i>':''],['dyn','DYNASTY','']];
  $('#nav').innerHTML=tabs.map(([k,n,b])=>`<button class="${UI.tab===k?'on':''}" data-a="tab" data-x="${k}">${n}${b}</button>`).join('');
}
function vFootball(){
  const t=UI.sub.football;
  let h=subtabs('football',[['squad','Squad'],['acad','Academy'],['table','Table'],['fix','Fixtures'],['cup','Cup'],['stats','Stats']]);
  h+={squad:vSquad,acad:vAcademy,table:vTable,fix:vFix,cup:vCup,stats:vStats}[t]();
  return h;
}
function vClub(){
  const t=UI.sub.club==='squad'||UI.sub.club==='acad'?'staff':UI.sub.club;
  let h=subtabs('club',[['staff','Organisation'],['fac','Grounds'],['fin','Money'],['grow','Identity'],['hist','History']]);
  h+={staff:vOrgHome,fac:vFac,fin:vFin,grow:vGrowth,hist:vHist}[t]();
  return h;
}
function vOrgHome(){
  const my=S.my;
  const room=my.log.slice(0,8).map(l=>{ const s=my.staff[l.dept]&&S.P[my.staff[l.dept]]; return `<div class="log">${s?face(s,20):'<span class="ph sm"></span>'}<div><span class="tag t-${l.dept}">${esc(DEPTN[l.dept]||'')}</span> ${esc(l.txt)} <span class="dim small">wk ${l.w}</span></div></div>`; }).join('');
  return (room?`<details class="panel fold"><summary><h3>THE STAFF ROOM<span class="h3x">latest ${Math.min(8,my.log.length)}</span></h3></summary>${room}</details>`:'')+vStaff();
}

/* ---------- HOME: football first, then what needs you, then the season, then your moves ---------- */
function vHome(){
  return heroCard()+needsCard()+seasonCard()+movesCard()+footerCard();
}
function heroCard(){
  const my=S.my,c=myClub(); const nm=nextMatch(); let h='';
  if(nm){ const home=nm.h===c.id, opp=S.C[home?nm.a:nm.h]; const oPos=leaguePos(opp.id);
    const r1=teamRating(c).overall, r2=teamRating(opp).overall; const edge=r1-r2+(home?2.6:-2.6);
    const verdict=edge>6?'Clear favourites':edge>2?'Slight favourites':edge>-2?'Evenly matched':edge>-6?'Underdogs':'Long shots';
    const derby=c.rival===opp.id||opp.rival===c.id; const now=nm.w===S.week;
    const st=stakesFor(nm).filter(s=>!(s.k==='people'&&/watches from your box/.test(s.t)));
    h+=`<section class="panel hero"><div class="hero-top"><span class="hero-k">${now?'THIS WEEK':'WEEK '+nm.w} · ${nm.comp==='C'?esc(CUP_ROUNDS[SCHED[nm.w].r]):esc(DIVN[c.div])}${derby?' · <b class="bad">DERBY</b>':''}</span><span class="hero-v">${verdict}</span></div>
    <div class="hero-m"><div class="hero-t">${badge(c,34)}<b>${esc(c.short)}</b></div><div class="hero-c"><div class="hero-ha">${home?'HOME':'AWAY'}</div><div class="small">${formStr(c.form)}</div><div class="small">${formStr(opp.form)}</div></div><div class="hero-t click" data-a="club" data-x="${opp.id}">${badge(opp,34)}<b>${esc(opp.short)}</b></div></div>
    <div class="hero-o">${esc(opp.name)} <span class="dim">· ${nm.comp==='C'?DIVN[opp.div]:oPos+ord(oPos)}</span></div>
    ${st.length?`<div class="hero-s">${st.slice(0,3).map(s=>`<div class="small stake s-${s.k}">▸ ${esc(s.t)}</div>`).join('')}${st.length>3?`<details class="more"><summary>${st.length-3} more</summary>${st.slice(3).map(s=>`<div class="small stake s-${s.k}">▸ ${esc(s.t)}</div>`).join('')}</details>`:''}</div>`:''}
    ${now||home?`<div class="hero-a">${boxSelect(nm,home,opp)}${now?(my.dressing?'<div class="note small">You will speak to the players before kick-off.</div>':`<button class="btn xs" data-a="dressing">Pre-match speech</button> <span class="dim small">Charisma ${Math.round(owner().sk.cha)}</span>`):''}</div>`:''}`;
  } else h+='<section class="panel hero"><div class="hero-o">No fixtures left this season.</div>';
  const f=my.fallout;
  if(f) h+=`<details class="last"><summary><span class="dim">Last result</span> <b class="f${f.res}x">${esc(f.score)}</b> <span class="small">${esc(f.lines[0]||'')}</span></summary>${f.lines.slice(1).map(l=>`<div class="small">• ${esc(l)}</div>`).join('')}</details>`;
  return h+'</section>';
}
function needsCard(){
  const pend=pendingDecisions().slice().sort((a,b)=>(b.pri||0)-(a.pri||0)||a.exp-b.exp);
  if(!pend.length) return '';
  return sec('NEEDS YOU',pend.map(m=>msgRow(m)).join(''),pend.length+'');
}
function seasonCard(){
  const my=S.my, P=my.plan; let h='';
  const its=P?P.items.filter(i=>i.st==='open'):[];
  h+=its.map(i=>{ const G=PLAN_GOALS[i.k], o=ownerOf(i), pr=planProgress(i); return `<div class="pl1">${o?face(o,22):'<span class="ph sm"></span>'}<div class="grow"><div class="pl1-h"><b>${i.head?'★ ':''}${esc(G.n)}</b><span class="small dim">${esc(pr.txt)}</span></div>${bar(pr.pct*100,100,pr.pct>=0.66?'g':pr.pct<0.33?'r':'')}</div></div>`; }).join('')||'<button class="btn sm" data-a="planner">Set the season plan</button>';
  const a=my.amb&&AMBS[my.amb.k]; const pendA=my.inbox.find(m=>!m.done&&m.tpl==='chooseAmbition');
  h+=`<div class="small sline">${a?'Life\'s ambition: <b>'+esc(a.n)+'</b>':pendA?`<span class="lnk" data-a="msg" data-x="${pendA.id}">Choose a life's ambition ›</span>`:''}</div>`;
  const ex=my.expectNow||expectations();
  h+=`<div class="small sline">Known as <b>${esc(identityLabel())}</b></div>`;
  if(ex.length) h+=`<div class="chips2">${ex.map(e=>`<span class="chip ${e.met?'ok':'no'}">${e.met?'✔':'✘'} ${esc(e.t)}</span>`).join('')}</div>`;
  const dev=developments();
  if(dev.warn.length||dev.info.length) h+=`<div class="devs">${dev.warn.map(d=>`<div class="small warn">▸ ${esc(d)}</div>`).join('')}${dev.info.length?`<details class="more"><summary>${dev.info.length} other development${dev.info.length>1?'s':''}</summary>${dev.info.map(d=>`<div class="small">▸ ${esc(d)}</div>`).join('')}</details>`:''}</div>`;
  return sec(P?'SEASON '+seasonLabel(P.y):'THE SEASON',h,P?'<span class="lnk" data-a="planner">Revise ›</span>':'');
}
function developments(){
  const my=S.my, warn=[], info=[];
  const d=staff('dof'); if(d&&my.org){ const f=dofFocus(); if(f!==my.man.dof.focus) warn.push(pname(d)+' is leaning towards '+MANDATES.dof.focus.opts[f].toLowerCase()+', not your mandate.'); }
  const T=my.tens||{}; if((T.mgrYouth||0)<-10) warn.push('Manager and Academy are pulling in different directions.'); if((T.fin||0)<-10) warn.push('The Finance Director is losing patience with spending.'); if((my.friction||0)<-15) warn.push('Manager and Director of Football are at odds.');
  if(my.raider&&S.P[my.raider.pid]) warn.push(pname(S.P[my.raider.pid])+' is building a stake in the club.');
  if(my.cash<0) warn.push('The club is overdrawn ('+money(my.cash)+').'); else if(my.org&&my.org.fc&&my.org.fc.weeks!=null&&my.org.fc.weeks<12) warn.push('Cash runs out in ~'+my.org.fc.weeks+' weeks at this rate.');
  for(const r of roles()) if(!staff(r)) warn.push('No '+ROLEN[r]+' — the post is empty.');
  if(my.org) for(const k of Object.keys(DEPTS)) if(deptBusy(k)) info.push(DD(k).n+' is working on your commission'+(busyFactor(k)<1?' (routine work −'+Math.round((1-busyFactor(k))*100)+'%)':'')+'.');
  const bn={att:'Crowds',inj:'Injury risk',merch:'Merchandise',upkeep:'Running costs'}; for(const b of (my.boosts||[]).filter(b=>b.until>S.t)) info.push((bn[b.k]||b.k)+' '+(b.v>1?'+':'−')+Math.round(Math.abs(b.v-1)*100)+'% for '+(b.until-S.t)+' wk ('+b.src+').');
  const pr=my.promises.filter(p=>!p.done); if(pr.length) info.push(pr.length+' promise'+(pr.length>1?'s':'')+' to keep: '+pr.map(p=>p.txt).join('; ')+'.');
  return {warn:warn.slice(0,4),info};
}
function movesCard(){
  const my=S.my; const slots=agendaSlots();
  const act=my.agenda.map(a=>{ const A=AGENDA[a.k]; const t=a.tgt&&S.P[a.tgt]; return `<span class="chip act">${esc(A.n)}${t?': '+esc(t.fn):''} · ${a.left}w <i data-a="dropAgenda" data-x="${a.id}">✕</i></span>`; })
   .concat((my.orders||[]).map(o=>`<span class="chip ord">${esc(ORDERS[o.k].n)}${o.tgt&&S.PL[o.tgt]?': '+esc(S.PL[o.tgt].ln):''} · ${o.left}w</span>`));
  let h=act.length?`<div class="chips2">${act.join('')}</div>`:'';
  h+=`<div class="ctl">${my.agenda.length<slots?`<button class="btn sm" data-a="agendaPick">+ Personal pursuit <span class="dim">(${slots-my.agenda.length})</span></button>`:''}<button class="btn sm" data-a="commission">+ Commission a department</button></div>`;
  if(my.opps.length) h+=my.opps.map(o=>`<div class="row click" data-a="opp" data-x="${o.id}"><div class="grow"><b>${esc(o.title)}</b>${oppFit(o)}<div class="dim small">Opportunity · ${o.exp-S.t} wk left</div></div><span class="chev">›</span></div>`).join('');
  return sec('YOUR MOVES',h);
}
function footerCard(){
  const my=S.my; const n=S.news[0]; const unread=my.inbox.filter(m=>!m.read&&m.done).length; const th=my.threads.filter(t=>t.open).length;
  return `<div class="foot3"><button class="fbtn paperb" data-a="paper" data-x="0"><span class="fk">THE GAZETTE</span><span class="fh">${n?esc(n.head.h):'—'}</span></button><button class="fbtn" data-a="inbox"><span class="fk">INBOX</span><span class="fh">${unread?'<b class="hi">'+unread+' new</b>':'All read'}</span></button><button class="fbtn" data-a="sub" data-x="dyn" data-y="chron"><span class="fk">STORIES</span><span class="fh">${th} ongoing</span></button></div>`;
}

/* ---------- departments hold their own world ---------- */
(function(){
  const _sd=showDept;
  showDept=function(k){ _sd(k); const b=$('#modal .mbody'); if(!b) return;
    let x='';
    if(k==='youth') x=`<button class="btn sm" data-a="sub" data-x="football" data-y="acad">Open the academy squads ›</button>`;
    if(k==='ops') x=`<button class="btn sm" data-a="sub" data-x="club" data-y="fac">Build & upgrade facilities ›</button>`;
    if(k==='finance') x=`<button class="btn sm" data-a="sub" data-x="club" data-y="fin">Open the accounts ›</button>`;
    if(k==='manager') x=`<button class="btn sm" data-a="sub" data-x="football" data-y="squad">See the squad ›</button>`;
    if(x){ const h=b.querySelector('p.small'); (h||b.firstChild).insertAdjacentHTML('afterend','<div class="ctl">'+x+'</div>'); } };
  // inbox is the archive; decisions live on Home
  showInbox=function(){ const my=S.my; const ms=my.inbox.filter(m=>m.done); openModal(mhead('INBOX',ms.length+' messages · decisions are on Home')+`<div class="mbody">${ms.map(m=>msgRow(m)).join('')||'<div class="dim">Empty.</div>'}</div>`); for(const m of ms) m.read=true; };
})();
ACT.tab=d=>{ UI.tab=d.x; if(d.x==='football'&&!UI.sub.football) UI.sub.football='squad'; window.scrollTo(0,0); render(); };
