/* The chairman's game interface. The simulation and saved state stay unchanged. */
UI.officeView='week'; UI.officeLetter=null; UI.deptPage=null;

function routeButton(title,detail,action,x='',y='',cls=''){
  return `<button class="route ${cls}" data-a="${action}" data-x="${x}" data-y="${y}"><span><b>${title}</b>${detail?`<small>${detail}</small>`:''}</span><i aria-hidden="true">→</i></button>`;
}
function pageHeader(back,title,sub){return `<div class="page-heading"><button class="back" data-a="${back}">← Back</button><h1>${title}</h1>${sub?`<p>${sub}</p>`:''}</div>`;}

renderTop=function(){
  const c=myClub();document.documentElement.style.setProperty('--c1',c.col[0]);document.documentElement.style.setProperty('--c2',c.col[1]);
  $('#top').innerHTML=`<div class="top-club" data-a="tab" data-x="office">${badge(c,27)}<div><b>${esc(c.name)}</b><small>${DIVN[c.div]} · Week ${S.week}, ${seasonLabel(S.year)}</small></div></div><button class="menu" data-a="menu" aria-label="Game menu">☰</button>`;
};
renderNav=function(){
  const waiting=pendingDecisions().length;
  const tabs=[['office','Office',waiting],['club','Club',0],['league','League',0],['power','Power',S.assembly&&!S.assembly.done&&S.assembly.myVote==null?1:0],['dyn','Dynasty',0]];
  $('#nav').innerHTML=tabs.map(([key,label,n])=>`<button class="${UI.tab===key?'on':''}" data-a="tab" data-x="${key}"><span>${label}</span>${n?`<i class="nav-alert">${n}</i>`:''}</button>`).join('');
};

function officeMatch(){
  const c=myClub(),nm=nextMatch(),f=S.my.fallout;
  let h='<section class="match-stage">';
  if(nm){
    const home=nm.h===c.id,opp=S.C[home?nm.a:nm.h],stakes=stakesFor(nm);
    h+=`<div class="match-stage-top"><span>${nm.comp==='C'?'CUP':'LEAGUE'} · ${nm.w===S.week?'THIS WEEK':'WEEK '+nm.w}</span><span>${home?'HOME':'AWAY'}</span></div>
    <div class="fixture-stage"><div>${badge(c,38)}<small>${esc(c.short)}</small></div><strong>v</strong><div>${badge(opp,38)}<small>${esc(opp.short)}</small></div></div>
    <div class="match-opponent">${esc(opp.name)} <span>· ${DIVN[opp.div]} · ${leaguePos(opp.id)}${ord(leaguePos(opp.id))}</span></div>
    ${stakes.length?`<div class="match-stake">${esc(stakes[0].t)}</div>`:''}
    ${nm.w===S.week?(S.my.dressing?'<div class="match-speech">Your speech is ready for kick-off.</div>':'<button class="match-speech" data-a="dressing">Address the players before kick-off →</button>'):''}
    ${boxSelect(nm,home,opp)}`;
  }else h+='<div class="match-rest"><span>NO FIXTURE THIS WEEK</span><strong>The club keeps moving.</strong><small>People, plans and the town have their own calendar.</small></div>';
  if(f)h+=`<div class="last-result"><span>LAST RESULT</span><b class="f${f.res}x">${esc(f.score)}</b>${f.lines[0]?`<small>${esc(f.lines[0])}</small>`:''}</div>`;
  return h+'</section>';
}
function officeDecision(){
  const pend=pendingDecisions(),unread=S.my.inbox.filter(m=>!m.read&&m.done).length;
  if(pend.length){const m=pend[0];return `<button class="decision-feature" data-a="msg" data-x="${m.id}"><span>ON YOUR DESK <em>${pend.length} decision${pend.length>1?'s':''}</em></span><b>${esc(m.title)}</b><small>${pend.length>1?`And ${pend.length-1} more awaiting you · `:''}Read and decide →</small></button>`;}
  return `<button class="decision-feature quiet" data-a="officeLetters"><span>CORRESPONDENCE</span><b>${unread?`${unread} unread letter${unread>1?'s':''}`:'Your desk is clear'}</b><small>${unread?'Read what has arrived →':'Your staff have the week in hand →'}</small></button>`;
}
function officeWeek(){
  const c=myClub(),pos=leaguePos(c.id),n=S.news[0],my=S.my;
  return `<div class="office-mast"><span>THE CHAIRMAN'S OFFICE · ${dateStr(S.year,S.week)}</span><h1>${esc(c.name)}</h1><p>${DIVN[c.div]} <b>${pos}${ord(pos)}</b> · ${money(my.cash)} club cash</p></div>`+
    officeMatch()+officeDecision()+
    `<div class="office-actions"><h2>MAKE YOUR MARK</h2><div class="action-grid">
      ${routeButton('Football','Squad & recruitment','clubGo','squad','','football')}
      ${routeButton('Build the club','People & departments','clubGo','staff','','institution')}
      ${routeButton('Pursue','Your own next move','officePursuits','','','pursue')}
      ${routeButton('Money','Budgets & investment','clubGo','fin','','money')}
    </div></div>`+
    `<div class="office-footer">${n?`<button class="gazette-take" data-a="paper" data-x="0"><span>THE GAZETTE · ${dateStr(n.y,n.w)}</span><b>${esc(n.head.h)}</b><small>Read the paper →</small></button>`:''}${routeButton('Letters & decisions',`${S.my.inbox.filter(m=>!m.read).length} unread`,'officeLetters')}</div>`;
}
function officePursuits(){
  const my=S.my,slots=agendaSlots();
  return pageHeader('officeWeek','YOUR PURSUITS','How you spend your own time as chairman.')+
    `<div class="page-content"><div class="section-label">IN PROGRESS · ${my.agenda.length}/${slots}</div>`+
    (my.agenda.length?my.agenda.map(a=>{const A=AGENDA[a.k],p=a.tgt&&S.P[a.tgt];return `<div class="work-line"><b>${esc(A.n)}${p?' · '+esc(pname(p)):''}</b><small>${a.left} weeks left · ${Math.round(agendaChance(a)*100)}% chance</small>${bar(a.tot-a.left,a.tot)}<button class="text-action" data-a="dropAgenda" data-x="${a.id}">Stop pursuit</button></div>`;}).join(''):'<p>Your time is yours this week. Choose what to pursue.</p>')+
    (my.agenda.length<slots?'<button class="primary-action" data-a="agendaPick">Start a pursuit →</button>':'')+
    `<div class="section-label">OPPORTUNITIES</div>${my.opps.length?my.opps.map(o=>routeButton(esc(o.title),`Expires in ${o.exp-S.t} weeks`,'opp',o.id)).join(''):'<p class="muted">No special offers right now. You can still act through your club and relationships.</p>'}</div>`;
}
function officeLetters(){
  const list=S.my.inbox,m=list.find(x=>x.id===UI.officeLetter);
  if(UI.officeLetter&&!m)UI.officeLetter=null;
  if(!m)return pageHeader('officeWeek','CORRESPONDENCE',`${list.filter(x=>!x.read).length} unread · ${list.filter(x=>!x.done).length} awaiting a decision`)+`<div class="letter-list">${list.length?list.map(msgRow).join(''):'<p>No letters yet.</p>'}</div>`;
  m.read=true;const p=m.from&&S.P[m.from];
  return `<div class="letter-page">${pageHeader('officeLetters','A LETTER',`${p?esc(pname(p)):'The club'} · Week ${m.w}, ${seasonLabel(m.y)}`)}<div class="letter-paper"><h2>${esc(m.title)}</h2>${p?`<div class="letter-from">${face(p,44)}<span>${esc(pname(p))}<small>${esc(p.title||'')}</small></span></div>`:''}<p>${esc(m.body)}</p></div>
    ${!m.done?`<div class="letter-decisions"><h3>YOUR DECISION</h3>${m.choices.map((c,i)=>`<button class="choice" data-a="choose" data-x="${m.id}" data-y="${i}"><b>${esc(c.t)}</b>${c.tip?`<span>${esc(c.tip)}</span>`:''}${i===m.def?'<em>Default</em>':''}</button>`).join('')}<p class="muted">Without a decision, the default applies in ${Math.max(0,m.exp-S.t)} week(s).</p></div>`:m.kind==='dec'?`<div class="result">${m.auto?'Decided by default':'You chose'}: <b>${esc(m.choices[m.chosen].t)}</b><br>${esc(m.result||'')}</div>`:''}</div>`;
}
vOffice=function(){return UI.officeView==='letters'?officeLetters():UI.officeView==='pursuits'?officePursuits():officeWeek();};

const originalSquad=vSquad;
vSquad=function(){return `<div class="context-links">${routeButton('Football operations','Director of Football · scouting · recruitment','dept','dof')}${routeButton('First team','Manager · shape · mandate','dept','manager')}</div>`+originalSquad();};

function clubHome(){
  const c=myClub(),my=S.my,academy=acadPlayers().length;
  const entries=[
    ['Football',`${squadPlayers(c).length} players · squad & recruitment`,'squad'],
    ['Organisation',`${orgKeys().length} departments · staff & mandates`,'staff'],
    ['Academy',`${academy} young players · development`,'acad'],
    ['Money',`${money(my.cash)} cash · budgets & investment`,'fin'],
    ['Grounds',`${facCap(c).toLocaleString()} places · facilities & projects`,'fac'],
    ['Season plan','Direction & club culture','plan'],
    ['Club history','Records & honours','hist']
  ];
  return `<div class="club-home-head"><span>BUILD AN INSTITUTION</span><h1>${esc(c.name)}</h1><p>Make the decisions that outlast a single match.</p></div><div class="club-routes">${entries.map(([t,d,k])=>routeButton(t,d,'clubGo',k)).join('')}</div>`;
}
function organisation(){
  const total=sum(roles(),r=>staff(r)?staff(r).wage:0)+orgWages();
  return `<div class="org-lede"><b>${orgKeys().length} departments</b><span>${money(total)}/week in non-playing wages</span><p>Each head runs a part of the club. Open a department to guide its people, mandate and work.</p></div>`+
    orgKeys().map(k=>{const D=DD(k),d=OD(k),s=staff(k),issues=deptIssues(k),busy=deptBusy(k);return `<button class="department-route" data-a="dept" data-x="${k}">${s?face(s,42):'<span class="ph"></span>'}<span><strong>${esc(D.n)}</strong><b>${s?esc(pname(s)):'No '+esc(D.head)}</b><small>${esc(deptPerf(k))}</small>${issues.length?`<em>${esc(issues[0])}</em>`:busy?`<em>${busy} commission${busy>1?'s':''} under way</em>`:''}</span><i aria-hidden="true">→</i></button>`;}).join('');
}
vStaff=organisation;

const departmentModal=showDept;
function departmentBody(k){
  departmentModal(k);
  const body=$('#modal .mbody');if(!body)return '';
  const copy=body.cloneNode(true);
  copy.querySelectorAll('select[data-a="mandate"]').forEach(sel=>{
    const group=document.createElement('div');group.className='mandate-options';
    [...sel.options].forEach(opt=>{const b=document.createElement('button');b.className='mandate-option'+(opt.selected?' selected':'');b.textContent=opt.textContent;b.dataset.a='mandatePick';b.dataset.x=sel.dataset.x;b.dataset.y=sel.dataset.y;b.dataset.value=opt.value;if(sel.disabled)b.disabled=true;group.appendChild(b);});
    sel.replaceWith(group);
  });
  const commission=[...copy.querySelectorAll('h4')].find(h=>h.textContent.startsWith('Commission work'));
  if(commission){
    commission.id='department-commission';
    const nodes=[commission];let next=commission.nextElementSibling;
    while(next&&next.tagName!=='H4'){nodes.push(next);next=next.nextElementSibling;}
    const firstMandate=copy.querySelector('.sel');
    if(firstMandate)nodes.forEach(node=>firstMandate.before(node));
  }
  const structure=[...copy.querySelectorAll('h4')].find(h=>h.textContent==='Structure');
  if(structure)structure.id='department-structure';
  const html=copy.innerHTML;closeModal();return html;
}
vClub=function(){
  const key=UI.sub.club||'home';
  if(key==='home')return clubHome();
  const map={squad:['FOOTBALL',vSquad],staff:['THE ORGANISATION',vStaff],acad:['THE ACADEMY',vAcademy],grow:['CLUB GROWTH',vGrowth],fac:['GROUNDS & FACILITIES',vFac],fin:['CLUB MONEY',vFin],hist:['CLUB HISTORY',vHist],plan:['THE SEASON PLAN',()=>planCard()+clubWeekCard()]};
  if(key==='department'){
    const k=UI.deptPage||'manager',D=DD(k);
    return pageHeader('clubOrganisation',esc(D.n.toUpperCase()))+`<div class="department-shortcuts">${Object.values(ORDERS).some(o=>o.dept===k&&!o.tgt)?'<button data-a="deptJump" data-x="department-commission">Commission work ↓</button>':''}${OD(k)?'<button data-a="deptJump" data-x="department-structure">Develop department ↓</button>':''}</div><div class="department-page">${departmentBody(k)}</div>`;
  }
  const entry=map[key]||map.squad;
  return pageHeader('clubHome',entry[0])+`<div class="club-content club-${key}">${entry[1]()}</div>`;
};

vPeople=function(){
  const my=S.my,ids=new Set([...my.board,...Object.keys(my.shares),my.town.mayor,my.town.trust,my.town.editor,...my.town.investors,...my.pacts]);const rival=S.C[myClub().rival];if(rival)ids.add(rival.own);ids.delete(my.owner);
  const ps=[...ids].map(id=>S.P[id]).filter(p=>p&&p.alive).sort((a,b)=>opinion(b)-opinion(a));
  return sec('PEOPLE OF INFLUENCE',`<p class="muted">The relationships that shape votes, permissions and alliances.</p>`+ps.map(p=>{const o=opinion(p);return `<div class="row click" data-a="person" data-x="${p.id}">${face(p,34)}<div class="grow"><b>${esc(pname(p))}</b><div class="small dim">${esc(p.title||p.role)}</div><div class="small ${opCls(o)}">${opWord(o)} (${sign(o)})</div></div><span class="chev">›</span></div>`;}).join(''));
};
const originalLegacy=vLegacy;
vLegacy=function(){const my=S.my,a=my.amb&&AMBS[my.amb.k],pending=my.inbox.find(m=>!m.done&&m.tpl==='chooseAmbition');return sec("LIFE'S AMBITION",a?`<div class="big">${esc(a.n)}</div><div class="small dim">${esc(a.d)} · prestige +${a.pr} · since ${my.amb.y}</div>`:pending?`<button class="btn" data-a="msg" data-x="${pending.id}">Choose an ambition</button>`:'<div class="dim">No ambition chosen.</div>')+originalLegacy();};

showMsg=function(id){if(!S.my.inbox.some(m=>m.id===id))return;closeModal();UI.tab='office';UI.officeView='letters';UI.officeLetter=id;render();window.scrollTo(0,0);};
showInbox=function(){closeModal();UI.tab='office';UI.officeView='letters';UI.officeLetter=null;render();window.scrollTo(0,0);};
postAdvance=function(){if(S.my.gameOver){showGameOver();return;}if(S.my.pending.includes('agm'))showAGM();};
const originalTab=ACT.tab,originalSub=ACT.sub,originalOrder=ACT.order;
Object.assign(ACT,{
  tab:d=>{UI.officeView='week';UI.officeLetter=null;UI.sub.club='home';originalTab(d);},
  sub:d=>{UI.officeView='week';UI.officeLetter=null;originalSub(d);},
  advance:()=>{UI.tab='office';UI.officeView='week';UI.officeLetter=null;doAdvance();},
  officeWeek:()=>{UI.officeView='week';UI.officeLetter=null;render();window.scrollTo(0,0);},
  officeLetters:()=>showInbox(),
  officePursuits:()=>{UI.tab='office';UI.officeView='pursuits';render();window.scrollTo(0,0);},
  clubGo:d=>{closeModal();UI.tab='club';UI.sub.club=d.x;render();window.scrollTo(0,0);},
  clubHome:()=>{UI.sub.club='home';render();window.scrollTo(0,0);},
  clubOrganisation:()=>{UI.sub.club='staff';render();window.scrollTo(0,0);},
  dept:d=>{UI.tab='club';UI.sub.club='department';UI.deptPage=d.x;render();window.scrollTo(0,0);},
  deptJump:d=>{const target=document.getElementById(d.x);if(target)target.scrollIntoView({behavior:'smooth',block:'start'});},
  mandatePick:d=>ACT.mandate(d,{value:d.value}),
  choose:d=>{resolveMsg(d.x,+d.y);autosave();showMsg(d.x);},
  order:d=>{if(UI.tab==='club'&&UI.sub.club==='department'){toast(placeOrder(d.x,d.y||null));render();}else originalOrder(d);}
});
