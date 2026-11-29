/* Northmarch V: the chairman's desk and its navigation. Simulation state is untouched. */
UI.officeView='desk';
UI.officeLetter=null;

function officeLink(label,action,x='',y=''){
  return `<button class="desk-link" data-a="${action}" data-x="${x}" data-y="${y}">${label}<span aria-hidden="true">›</span></button>`;
}
function officeFootball(){
  const c=myClub(), nm=nextMatch(), f=S.my.fallout;
  let h='<div class="desk-football">';
  if(nm){
    const home=nm.h===c.id, opp=S.C[home?nm.a:nm.h], stakes=stakesFor(nm);
    h+=`<div class="desk-kicker">${nm.comp==='C'?'CUP':'LEAGUE'} · ${nm.w===S.week?'THIS WEEK':'WEEK '+nm.w} · ${home?'HOME':'AWAY'}</div>
      <div class="desk-fixture">${badge(c,34)}<div><strong>${esc(c.short)} <span>v</span> ${esc(opp.short)}</strong><small>${esc(opp.name)} · ${DIVN[opp.div]}</small></div>${badge(opp,34)}</div>
      ${stakes.length?`<div class="desk-stakes">${stakes.slice(0,2).map(s=>`<div>${esc(s.t)}</div>`).join('')}</div>`:''}
      ${nm.w===S.week?(S.my.dressing?'<div class="desk-hint">You will address the players before kick-off.</div>':'<button class="btn sm" data-a="dressing">Give a pre-match speech</button>'):''}
      ${boxSelect(nm,home,opp)}`;
  }else h+='<div class="desk-kicker">NO FIXTURE THIS WEEK</div><div class="desk-hint">The club still moves while the league rests.</div>';
  if(f) h+=`<div class="desk-last"><span>LAST RESULT</span><b class="f${f.res}x">${esc(f.score)}</b>${f.lines[0]?`<small>${esc(f.lines[0])}</small>`:''}</div>`;
  return h+'</div>';
}
function officeAttention(){
  const pend=pendingDecisions(), unread=S.my.inbox.filter(m=>!m.read);
  const messages=[...pend,...unread.filter(m=>m.done)].slice(0,3);
  let h='<div class="desk-section"><div class="desk-heading"><h2>ON YOUR DESK</h2><span>'+pend.length+' to decide</span></div>';
  if(messages.length) h+=messages.map(msgRow).join('');
  else h+='<p class="desk-quiet">Nothing needs a decision. Your staff are carrying out their work.</p>';
  if(S.my.inbox.length) h+=officeLink('All correspondence','officeLetters');
  return h+'</div>';
}
function officeInitiative(){
  const my=S.my, slots=agendaSlots(), active=my.agenda;
  let h='<div class="desk-section"><div class="desk-heading"><h2>YOUR MOVE</h2><span>'+active.length+'/'+slots+' pursuits</span></div>';
  if(active.length) h+=active.map(a=>{const A=AGENDA[a.k],p=a.tgt&&S.P[a.tgt];return `<div class="desk-progress"><b>${esc(A.n)}${p?' · '+esc(pname(p)):''}</b><span>${a.left} weeks left</span>${bar(a.tot-a.left,a.tot)}<button class="btn xs ghost" data-a="dropAgenda" data-x="${a.id}">Stop</button></div>`;}).join('');
  if(active.length<slots) h+='<button class="btn" data-a="agendaPick">Start a pursuit</button>';
  if(my.opps.length) h+=`<div class="desk-subhead">OPPORTUNITIES</div>${my.opps.map(o=>officeLink(esc(o.title),'opp',o.id)).join('')}`;
  return h+'</div>';
}
function officeWorld(){
  const n=S.news[0], my=S.my, plan=my.plan, head=plan&&plan.items.find(i=>i.head&&i.st==='open');
  let h='<div class="desk-section"><div class="desk-heading"><h2>AROUND THE CLUB</h2></div>';
  if(n) h+=`<button class="desk-paper" data-a="paper" data-x="0"><span>THE GAZETTE · ${dateStr(n.y,n.w)}</span><b>${esc(n.head.h)}</b><small>${esc(n.head.b)}</small><em>Read the paper ›</em></button>`;
  if(head) h+=`<div class="desk-direction"><span>SEASON DIRECTION</span><b>${esc(PLAN_GOALS[head.k].n)}</b><small>${esc(planProgress(head).txt)}</small></div>`;
  else h+=`<div class="desk-direction"><span>SEASON DIRECTION</span><b>Still to be set</b></div>`;
  h+=officeLink('Club plan and departments','sub','club','staff');
  return h+'</div>';
}
function officeLetters(){
  const list=S.my.inbox, id=UI.officeLetter;
  if(id){
    const m=list.find(x=>x.id===id);
    if(!m){UI.officeLetter=null;return officeLetters();}
    m.read=true;
    const p=m.from&&S.P[m.from];
    return `<div class="desk-reader"><button class="desk-back" data-a="officeLetters">‹ Correspondence</button>
      <div class="desk-letter-head"><span>${p?esc(pname(p)): 'THE CLUB'} · WEEK ${m.w}, ${seasonLabel(m.y)}</span><h1>${esc(m.title)}</h1></div>
      <div class="desk-letter-body">${p?face(p,52):''}<p>${esc(m.body)}</p></div>
      ${!m.done?`<div class="desk-choices"><h2>YOUR DECISION</h2>${m.choices.map((c,i)=>`<button class="choice" data-a="choose" data-x="${m.id}" data-y="${i}"><b>${esc(c.t)}</b>${c.tip?`<span>${esc(c.tip)}</span>`:''}${i===m.def?'<em>default</em>':''}</button>`).join('')}<p class="dim small">Without a decision, the default applies in ${Math.max(0,m.exp-S.t)} week(s).</p></div>`:m.kind==='dec'?`<div class="result">${m.auto?'Decided by default':'You chose'}: <b>${esc(m.choices[m.chosen].t)}</b><br>${esc(m.result||'')}</div>`:''}</div>`;
  }
  return `<div class="desk-reader"><button class="desk-back" data-a="officeDesk">‹ The Office</button><div class="desk-letter-head"><span>THE CHAIRMAN'S CORRESPONDENCE</span><h1>Letters & decisions</h1></div>${list.length?list.map(msgRow).join(''):'<p class="desk-quiet">No letters yet.</p>'}</div>`;
}
vOffice=function(){
  if(UI.officeView==='letters')return officeLetters();
  const c=myClub(),pos=leaguePos(c.id),my=S.my;
  return `<div class="desk-intro"><span>THE CHAIRMAN'S OFFICE · ${dateStr(S.year,S.week)}</span><h1>${esc(c.name)}</h1><div>${DIVN[c.div]} · ${pos}${ord(pos)} · ${money(my.cash)} in the club</div></div>`+
    officeFootball()+officeAttention()+officeInitiative()+officeWorld();
};

const oldSquadView=vSquad;
vSquad=function(){
  return `<div class="club-context">${officeLink('Football operations and recruitment','dept','dof')}${officeLink('First team and manager','dept','manager')}</div>`+oldSquadView();
};

vPeople=function(){
  const my=S.my,ids=new Set([...my.board,...Object.keys(my.shares),my.town.mayor,my.town.trust,my.town.editor,...my.town.investors,...my.pacts]);
  const rival=S.C[myClub().rival];if(rival)ids.add(rival.own);
  ids.delete(my.owner);
  const ps=[...ids].map(id=>S.P[id]).filter(p=>p&&p.alive).sort((a,b)=>opinion(b)-opinion(a));
  return sec('PEOPLE OF INFLUENCE',`<div class="dim small">The relationships that shape votes, permissions and alliances.</div>`+
    ps.map(p=>{const o=opinion(p);return `<div class="row click" data-a="person" data-x="${p.id}">${face(p,34)}<div class="grow"><b>${esc(pname(p))}</b><div class="small dim">${esc(p.title||p.role)}${p.club&&S.C[p.club]?' · '+esc(S.C[p.club].name):''}</div><div class="small ${opCls(o)}">${opWord(o)} (${sign(o)})</div></div><span class="chev">›</span></div>`;}).join(''));
};

const oldLegacyView=vLegacy;
vLegacy=function(){
  const my=S.my,a=my.amb&&AMBS[my.amb.k],pending=my.inbox.find(m=>!m.done&&m.tpl==='chooseAmbition');
  const ambition=sec("LIFE'S AMBITION",a?`<div class="big">${esc(a.n)}</div><div class="small dim">${esc(a.d)} · prestige +${a.pr} · since ${my.amb.y}</div>`:pending?`<button class="btn" data-a="msg" data-x="${pending.id}">Choose an ambition</button>`:'<div class="dim">No ambition chosen.</div>');
  return ambition+oldLegacyView();
};

const oldClubView=vClub;
vClub=function(){
  const h=oldClubView();
  if(UI.sub.club!=='staff')return h;
  const start=h.indexOf('</div>')+6;
  return h.slice(0,start)+`<div class="club-direction">${planCard()}${clubWeekCard()}${S.my.orders&&S.my.orders.length?sec('WORK IN PROGRESS',S.my.orders.map(o=>`<div class="row"><div class="grow"><b>${esc(ORDERS[o.k].n)}</b><div class="dim small">${esc(DD(o.dept).n)} · ${o.left} wk</div></div></div>`).join('')):''}</div>`+h.slice(start);
};

showMsg=function(id){
  if(!S.my.inbox.some(m=>m.id===id))return;
  closeModal();UI.tab='office';UI.officeView='letters';UI.officeLetter=id;
  render();window.scrollTo(0,0);
};
showInbox=function(){
  closeModal();UI.tab='office';UI.officeView='letters';UI.officeLetter=null;
  render();window.scrollTo(0,0);
};
postAdvance=function(){
  if(S.my.gameOver){showGameOver();return;}
  if(S.my.pending.includes('agm'))showAGM();
};
const oldTabAction=ACT.tab;
const oldSubAction=ACT.sub;
Object.assign(ACT,{
  tab:d=>{UI.officeView='desk';UI.officeLetter=null;oldTabAction(d);},
  sub:d=>{UI.officeView='desk';UI.officeLetter=null;oldSubAction(d);},
  advance:()=>{UI.tab='office';UI.officeView='desk';UI.officeLetter=null;doAdvance();},
  officeLetters:()=>showInbox(),
  officeDesk:()=>{UI.officeView='desk';UI.officeLetter=null;render();window.scrollTo(0,0);},
  choose:d=>{resolveMsg(d.x,+d.y);autosave();showMsg(d.x);}
});
