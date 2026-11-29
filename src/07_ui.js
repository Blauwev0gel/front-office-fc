/* ================= UI: art ================= */
let BN=0;
function badge(c,sz=28){
  if(!c) return '';
  const [a,b]=c.col; const id='bd'+(BN++);
  const sh='M1 1H19V11C19 18 10 23 10 23C10 23 1 18 1 11Z';
  let pat='';
  if(c.pat==='plain') pat=`<rect width="20" height="24" fill="${a}"/><rect y="15" width="20" height="9" fill="${b}" opacity=".0"/>`;
  else if(c.pat==='stripes') pat=`<rect width="20" height="24" fill="${a}"/>`+[3,8,13].map(x=>`<rect x="${x}" width="3" height="24" fill="${b}"/>`).join('');
  else if(c.pat==='hoops') pat=`<rect width="20" height="24" fill="${a}"/>`+[4,10,16].map(y=>`<rect y="${y}" width="20" height="3" fill="${b}"/>`).join('');
  else if(c.pat==='halves') pat=`<rect width="10" height="24" fill="${a}"/><rect x="10" width="10" height="24" fill="${b}"/>`;
  else pat=`<rect width="20" height="24" fill="${a}"/><polygon points="0,4 4,0 20,18 20,24 16,24 0,8" fill="${b}"/>`;
  const txt=contrast(a);
  return `<svg class="badge" viewBox="0 0 20 24" width="${sz}" height="${sz*1.2}"><defs><clipPath id="${id}"><path d="${sh}"/></clipPath></defs><g clip-path="url(#${id})">${pat}<rect y="8" width="20" height="6" fill="#000" opacity=".35"/></g><path d="${sh}" fill="none" stroke="#000" stroke-width="1.2"/><text x="10" y="12.6" text-anchor="middle" font-size="5" font-family="monospace" font-weight="bold" fill="#fff">${esc(c.short)}</text></svg>`;
}
function contrast(hex){ const n=parseInt(hex.slice(1),16); const r=n>>16,g=(n>>8)&255,b=n&255; return (r*0.3+g*0.59+b*0.11)>150?'#111':'#fff'; }
function face(p,sz=44){
  if(!p) return '';
  const s=p.face||hash(p.id); const r=k=>hrand(s+k);
  const skins=['#f1c27d','#e0ac69','#c68642','#8d5524','#ffdbac','#f5cfa0','#d4a373'];
  const skin=skins[Math.floor(r('s')*skins.length)];
  const a=p.born?S.year-p.born:30;
  const hcs=['#2b1b0e','#5a3825','#a0522d','#d6b370','#111111','#7b3f00','#c0392b'];
  let hair=hcs[Math.floor(r('h')*hcs.length)]; if(a>60) hair='#d8d8d8'; else if(a>48&&r('g')<0.6) hair='#8a8a8a';
  const club=p.club&&S.C[p.club];
  const shirt=club?club.col[0]:p.fam==='dyn'?'#2c3e66':['#4a4a5a','#5a4a3a','#3a5a4a','#6a3a3a'][Math.floor(r('c')*4)];
  const R=[]; const q=(x,y,w,h,c)=>R.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`);
  q(0,0,12,14,p.alive===false?'#333':'#16244a');
  q(1,11,10,3,shirt); if(club) q(5,11,2,3,club.col[1]); q(5,10,2,1,skin);
  const kid=a<14;
  q(3,kid?4:3,6,kid?6:7,skin); q(2,6,1,2,skin); q(9,6,1,2,skin);
  const fem=p.sex==='f';
  if(fem){ q(2,2,8,2,hair); q(2,4,1,r('l')<0.5?7:4,hair); q(9,4,1,r('l')<0.5?7:4,hair); q(3,4,2,1,hair); }
  else if(a>45&&r('b')<0.45){ q(2,4,1,3,hair); q(9,4,1,3,hair); }
  else { q(3,2,6,2,hair); q(2,3,1,3,hair); q(9,3,1,3,hair); if(r('f')<0.5) q(3,4,2,1,hair); }
  if(r('gl')<0.22&&!kid){ q(3,6,2,1,'#9ab'); q(7,6,2,1,'#9ab'); q(5,6,2,1,'#556'); }
  q(4,6,1,1,'#111'); q(7,6,1,1,'#111'); q(4,5,1,1,fem?skin:hair); q(7,5,1,1,fem?skin:hair);
  q(6,7,1,1,'rgba(0,0,0,.18)');
  q(5,9,2,1,'#8a3b2e');
  if(!fem&&!kid&&a>18){ if(r('m')<0.3) q(4,8,4,1,hair); else if(r('m')<0.42){ q(3,8,6,1,hair); q(3,9,2,1,hair); q(7,9,2,1,hair); q(4,10,4,1,hair); } }
  return `<svg class="face" viewBox="0 0 12 14" width="${sz}" height="${Math.round(sz*14/12)}" shape-rendering="crispEdges">${R.join('')}</svg>`;
}
function abCls(ab){ return ab>=75?'gold':ab>=62?'grn':ab>=48?'wht':'dim'; }
function stars(ab,div){ const n=clamp(Math.round(3+(ab-divLevel(div))/6),1,5); return '<span class="stars">'+'★'.repeat(n)+'<i>'+'★'.repeat(5-n)+'</i></span>'; }
function bar(v,max=100,cls=''){ return `<span class="bar ${cls}"><b style="width:${clamp(v/max*100,0,100)}%"></b></span>`; }
function opCls(o){ return o>=20?'good':o<=-20?'bad':''; }
function dateStr(y,w){ const d=new Date(Date.UTC(y,6,4+(w-1)*7)); return d.getUTCDate()+' '+['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][d.getUTCMonth()]+' '+d.getUTCFullYear(); }
function seasonLabel(y){ return y+'/'+String(y+1).slice(2); }
function cl(id,sz=18){ const c=S.C[id]; if(!c) return '?'; return `<span class="clk" data-a="club" data-x="${id}">${badge(c,sz)} ${esc(c.name)}</span>`; }
function pl(p){ return `<span class="lnk" data-a="person" data-x="${p.id}">${esc(pname(p))}</span>`; }

/* ================= UI state & router ================= */
const UI={tab:'office',sub:{club:'squad',league:'table',power:'stake',dyn:'family'},div:null,modal:[],officeMessage:null,deskPage:0,deskScroll:0};
function render(){
  if(!S||!S.my) return;
  BN=0;
  renderTop(); renderNav(); renderCont();
  const m=$('#main'); const fn={office:vOffice,club:vClub,league:vLeague,power:vPower,dyn:vDyn}[UI.tab];
  m.innerHTML=fn();
}
function renderTop(){
  const c=myClub(), pos=leaguePos(c.id), played=S.L[c.div].tab[c.id].p;
  document.documentElement.style.setProperty('--c1',c.col[0]); document.documentElement.style.setProperty('--c2',c.col[1]);
  $('#top').innerHTML=`<div class="tb-l" data-a="club" data-x="${c.id}">${badge(c,30)}<div><div class="tb-n">${esc(c.name)}</div><div class="tb-s">${DIVN[c.div]}${played?' · '+pos+ord(pos):''} · ${dateStr(S.year,S.week)}</div></div></div>
  <div class="tb-r"><div><small>CLUB</small> <b class="${S.my.cash<0?'bad':''}">${money(S.my.cash)}</b></div><div><small>YOU</small> <b>${money(S.my.wealth)}</b></div></div><button class="menu" data-a="menu">☰</button>`;
}
function ord(n){ const s=['th','st','nd','rd'],v=n%100; return s[(v-20)%10]||s[v]||s[0]; }
function renderNav(){
  const pend=pendingDecisions().length;
  const unread=S.my.inbox.filter(m=>!m.read).length;
  const tabs=[['office','OFFICE',pend||unread?`<i class="dot">${pend||''}</i>`:''],['club','CLUB',''],['league','LEAGUE',''],['power','POWER',S.assembly&&!S.assembly.done&&S.assembly.myVote==null?'<i class="dot">!</i>':''],['dyn','DYNASTY','']];
  $('#nav').innerHTML=tabs.map(([k,n,b])=>`<button class="${UI.tab===k?'on':''}" data-a="tab" data-x="${k}">${n}${b}</button>`).join('');
}
function renderCont(){
 const s=SCHED[S.week],nm=nextMatch();let sub='',label='CONTINUE ▶';
 if(S.my.gameOver){sub='The story has ended';label='STORY ENDED';}
 else if(S.my.pending.includes('agm')){sub='Review season & approve budget';label='OPEN AGM ▶';}
 else if(nm&&nm.w===S.week){const opp=S.C[nm.h===S.my.club?nm.a:nm.h];sub=(nm.comp==='C'?'Cup: ':'')+'vs '+opp.name+(nm.h===S.my.club?' (H)':' (A)');}
 else if(S.week===SEASON_WEEKS)sub='Season finale & AGM';else if(inWindow(S.week))sub='Transfer window · advance one week';else if(s.t==='cup')sub='Cup week — we are out';else sub='Advance one week';
 const due=pendingDecisions().filter(m=>m.exp<=S.t).length;
 $('#cont').innerHTML='<button class="go" data-a="advance"><span>'+label+'</span><small>'+esc(sub)+(due&&!S.my.pending.includes('agm')?' · '+due+' due now':'')+'</small></button>';
}
function sec(title,body,extra=''){ return `<section class="panel"><h3>${title}${extra?`<span class="h3x">${extra}</span>`:''}</h3>${body}</section>`; }
function subtabs(group,opts){ return `<div class="subtabs">${opts.map(([k,n])=>`<button class="${UI.sub[group]===k?'on':''}" data-a="sub" data-x="${group}" data-y="${k}">${n}</button>`).join('')}</div>`; }

/* ================= OFFICE ================= */
function officeButton(a,label,x='',y=''){return '<button class="btn sm ghost" data-a="'+a+'"'+(x?' data-x="'+esc(x)+'"':'')+(y?' data-y="'+esc(y)+'"':'')+'>'+esc(label)+'</button>';}
function officeUrgent(m){return m.exp<=S.t||m.pri>=5||m.tpl==='cashCrisis';}
function officeDecisions(){return pendingDecisions().slice().sort((a,b)=>Number(officeUrgent(b))-Number(officeUrgent(a))||a.exp-b.exp||b.pri-a.pri||b.t-a.t);}
function officeOppRow(o){return '<button class="row office-row" data-a="opp" data-x="'+esc(o.id)+'"><span class="grow"><b>'+esc(o.title)+'</b><span class="dim small office-line">Optional · '+(o.exp<=S.t?'last chance this week':'expires in '+(o.exp-S.t)+' wk')+'</span></span><span class="chev" aria-hidden="true">›</span></button>';}
function officeReport(kind){
 let title='',body='';
 if(kind==='opportunities'){title='OPPORTUNITIES';body=S.my.opps.slice().sort((a,b)=>a.exp-b.exp).map(officeOppRow).join('')||'<p class="dim">No current opportunities.</p>';}
 if(kind==='match'){const nm=nextMatch();title='MATCH PREVIEW';body=officeMatch(nm,true);}
 if(!title)return;
 openModal(mhead(title)+'<div class="mbody office-report">'+body+'</div>','office-modal');
}
function officeDesk(){
 const pending=officeDecisions(),reports=S.my.inbox.filter(m=>m.done).slice().sort((a,b)=>b.t-a.t);
 const messages=[...pending,...reports],size=Math.max(5,pending.filter(officeUrgent).length),pages=Math.max(1,Math.ceil(messages.length/size));
 const page=Math.max(0,Math.min(UI.deskPage,pages-1)),start=page*size,unread=messages.filter(m=>!m.read).length,due=pending.filter(m=>m.exp<=S.t).length;
 let body='<div class="desk-status small">'+(pending.length?pending.length+' decision'+(pending.length===1?'':'s')+' waiting':'No decisions waiting')+' · '+unread+' unread</div>';
 if(due)body+='<div class="note warn">'+due+' due now. Continue applies the default if unanswered.</div>';
 body+=messages.slice(start,start+size).map(m=>msgRow(m)+(m.done&&m.kind==='dec'&&m.result?'<div class="small dim desk-outcome">'+esc(m.result)+'</div>':'')).join('')||'<div class="dim small">Your desk is clear. The club keeps working.</div>';
 if(pages>1)body+='<div class="desk-pages"><button class="btn sm ghost" data-a="deskPage" data-x="'+(page-1)+'" '+(page===0?'disabled':'')+'>Previous</button><span class="small dim">'+(start+1)+'–'+Math.min(start+size,messages.length)+' of '+messages.length+'</span><button class="btn sm ghost" data-a="deskPage" data-x="'+(page+1)+'" '+(page===pages-1?'disabled':'')+'>Next</button></div>';
 return sec('YOUR DESK',body);
}
function officeMessage(){
 const m=S.my.inbox.find(m=>m.id===UI.officeMessage);if(!m)return '<div class="office-home">'+officeButton('deskBack','Back to your desk')+'<p>This message is no longer in the retained correspondence.</p></div>';
 const p=m.from&&S.P[m.from];
 let body=officeButton('deskBack','‹ Back to your desk')+'<h2 id="office-message-title" tabindex="-1">'+esc(m.title)+'</h2>';
 body+='<div class="message-from">'+(p?face(p,44):'')+'<div>'+(p?'<b>'+esc(pname(p))+'</b><div class="small dim">'+esc(p.title||'')+'</div>':'<b>Club correspondence</b>')+'<div class="small dim">Week '+m.w+' · '+seasonLabel(m.y)+'</div></div></div>';
 const text=m.title==='Welcome, Chairman'?String(m.body||'').replace('Check your Agenda, keep an eye on the Staff Room, and press CONTINUE','Read correspondence on your desk, review departmental work under Club, and press CONTINUE'):String(m.body||'');
 body+='<div class="message-text">'+text.split(/\n\s*\n/).map(t=>'<p>'+esc(t)+'</p>').join('')+'</div>';
 if(!m.done){body+='<div class="message-choices">'+m.choices.map((c,i)=>'<button class="choice" data-a="choose" data-x="'+esc(m.id)+'" data-y="'+i+'"><b>'+esc(c.t)+'</b>'+(c.tip?'<span>'+esc(c.tip)+'</span>':'')+(i===m.def?'<em>default</em>':'')+'</button>').join('')+'</div><p class="small dim">'+(m.exp<=S.t?'Unanswered: the default applies on Continue.':'Unanswered: the default applies in '+(m.exp-S.t)+' week(s).')+'</p>';}
 else if(m.kind==='dec'){const choice=m.choices[m.chosen];body+='<div class="result" role="status">You chose: <b>'+esc(choice?choice.t:'Default')+'</b>'+(m.auto?' (by default)':'')+'<p>'+esc(m.result||'')+'</p></div>';}
 return '<div class="office-home office-reader">'+sec('CORRESPONDENCE',body)+'</div>';
}
function officeMatch(nm,full=false){
 if(!nm)return '<div class="small dim">No remaining confirmed fixture.</div>';
 const c=myClub(),my=S.my,home=nm.h===c.id,opp=S.C[home?nm.a:nm.h],delta=nm.w-S.week,now=delta===0,derby=c.rival===opp.id||opp.rival===c.id;
 const comp=nm.comp==='C'?CUPNAME+' · '+CUP_ROUNDS[SCHED[nm.w].r]:DIVN[opp.div];
 const edge=teamRating(c).overall-teamRating(opp).overall+(home?2.6:-2.6),verdict=edge>6?'Clear favourites':edge>2?'Slight favourites':edge>-2?'Evenly matched':edge>-6?'Underdogs':'Long shots';
 const form=x=>x.form.length?formStr(x.form):'<span class="dim">Not played</span>';
 const detail='<div class="small">Us: '+form(c)+' · Them: '+form(opp)+'</div><div class="small dim">'+verdict+(nm.comp==='L'&&S.L[opp.div].tab[opp.id].p?' · Opponent '+leaguePos(opp.id)+ord(leaguePos(opp.id)):'')+'</div>'+boxSelect(nm,home,opp);
 const fixture='<span class="office-crests">'+badge(c,now?38:26)+badge(opp,now?38:26)+'</span><span class="grow"><span class="office-line '+(now?'big':'office-fixture')+'">'+esc(opp.name)+'</span><span class="office-line small '+(now?'hi':'dim')+'">'+(now?'MATCH THIS WEEK · '+(home?'HOME':'AWAY')+' · '+esc(comp):(home?'Home':'Away')+' · in '+delta+' wk'+(nm.comp==='C'?' · '+esc(comp):''))+(derby?' · <b class="warn">DERBY</b>':'')+'</span></span>';
 if(!now&&!full)return '<button class="btn ghost office-matchline office-preview" data-a="officeReport" data-x="match" aria-label="Match preview: '+esc(opp.name)+'">'+fixture+'<span class="chev" aria-hidden="true">›</span></button>';
 return '<div class="office-matchline">'+fixture+'</div><div class="small dim">'+esc(comp)+' · '+dateStr(S.year,nm.w)+'</div>'+detail+(now?(my.dressing?'<div class="note">You will address the players before kick-off.</div>':'<button class="btn sm" data-a="dressing">Give a pre-match speech</button><div class="small dim">Charisma '+Math.round(owner().sk.cha)+' · proud managers dislike it</div>'):'');
}
function vOffice(){
 if(UI.officeMessage)return officeMessage();
 const my=S.my,c=myClub(),pend=officeDecisions(),nm=nextMatch(),proj=projectedWeekly(),agm=my.pending.includes('agm'),win=inWindow(S.week),t=S.L[c.div].tab[c.id];
 const phase=agm?'Annual General Meeting':S.week<=5?'Pre-season':S.week===SEASON_WEEKS?'Season review':SCHED[S.week].t==='cup'?'Cup week':'League season';
 const risk=my.admin?'IN ADMINISTRATION':my.cash<0?'OVERDRAWN':proj<0?'FORECAST DEFICIT':'';
 const last=myFixtures().filter(f=>f.res&&f.w<S.week).pop();
 let w='<div class="office-phase"><b>'+phase+'</b><span class="small '+(win?'hi':'dim')+'">'+(win?(S.week<=5?'Summer':'Winter')+' window · '+(S.week<=5?6-S.week:29-S.week)+' wk left':'Week '+S.week+' / '+SEASON_WEEKS)+'</span></div>';
 if(agm)w+='<div class="office-risk warn">Review last season and approve the new budget. Continue opens the AGM.</div>';
 if(risk)w+='<div class="office-risk '+(my.cash<0||my.admin?'bad':'warn')+'"><b>'+risk+'</b> · '+money(proj)+'/wk forecast</div>';
 w+=officeMatch(nm);
 if(last){const r=last.res,home=r.h===c.id,opp=S.C[home?r.a:r.h],gf=home?r.hg:r.ag,ga=home?r.ag:r.hg;w+='<div class="office-result small">Last: <b class="'+(gf>ga?'good':gf<ga?'bad':'dim')+'">'+gf+'–'+ga+'</b> '+esc(opp.name)+' · '+t.pts+' pts / '+t.p+' played</div>';}
 w+='<div class="office-money small">'+(S.t>0&&Object.keys(my.weekFin).length?'<span>Last week <b class="'+(weeklyNet()<0?'bad':'good')+'">'+money(weeklyNet())+'</b></span> · ':'')+'<span>Forecast <b class="'+(proj<0?'bad':'good')+'">'+money(proj)+'/wk</b></span>'+(win?'<span>Transfers left <b>'+money(Math.max(0,my.budget.transfer-my.spentT))+'</b></span>':'')+'</div>';
 const week=sec('THIS WEEK',w,'W'+S.week);
 const desk=officeDesk();
 let h=pend.some(officeUrgent)?desk+week:week+desk;
 const news=S.news[0];if(news)h+=sec('THE GAZETTE','<button class="paper-teaser office-paper" data-a="paper" data-x="0"><span class="pt-h office-line">'+esc(news.head.h)+'</span><span class="pt-b office-line">'+esc(news.head.b)+'</span><span class="dim small office-line">Read edition · '+dateStr(news.y,news.w)+'</span></button>');
 const slots=agendaSlots(),items=my.agenda.map(a=>{const A=AGENDA[a.k],p=a.tgt&&S.P[a.tgt];return A?'<div class="row"><div class="grow"><b>'+esc(A.n)+(p?': '+esc(pname(p)):'')+'</b><div class="dim small">'+a.left+' wk left · '+Math.round(agendaChance(a)*100)+'% success</div>'+bar(a.tot-a.left,a.tot)+'</div><button class="btn xs ghost" data-a="dropAgenda" data-x="'+a.id+'" aria-label="Cancel pursuit">✕</button></div>':'';}).join('');
 const opps=my.opps.slice().sort((a,b)=>a.exp-b.exp);
 h+=sec('YOUR AGENDA',items+(my.agenda.length<slots?'<button class="btn sm office-pursuit" data-a="agendaPick">+ New pursuit ('+(slots-my.agenda.length)+' free)</button>':'')+(opps.length?'<h4 class="office-subheading">OPPORTUNITIES · '+opps.length+'</h4>'+opps.slice(0,2).map(officeOppRow).join('')+(opps.length>2?officeButton('officeReport','All opportunities ('+opps.length+')','opportunities'):''):'')+officeDeep(),my.agenda.length+'/'+slots);
 return '<div class="office-home">'+h+'</div>';
}
function formStr(f){ return '<span class="form">'+(f||[]).slice(-5).map(x=>`<i class="f${x}">${x}</i>`).join('')+'</span>'; }
function msgRow(m){
  const p=m.from&&S.P[m.from];
  return `<button class="row office-row ${m.read?'':'unread'}" data-a="msg" data-x="${esc(m.id)}">${p?face(p,30):'<span class="ph"></span>'}<span class="grow"><b>${esc(m.title)}</b><span class="dim small office-line">${p?esc(pname(p))+' · ':''}${!m.done?`<span class="warn">${m.exp<=S.t?'Due now · default on Continue':'Decide within '+(m.exp-S.t)+' wk'}</span>`:(m.read?'':'Unread · ')+'Wk '+m.w+', '+seasonLabel(m.y)}</span></span><span class="chev" aria-hidden="true">›</span></button>`;
}
function spark(arr){ if(!arr||arr.length<2) return ''; const mn=Math.min(0,...arr), mx=Math.max(...arr,1); const W=300,H=50; const pts=arr.map((v,i)=>`${(i/(arr.length-1)*W).toFixed(1)},${(H-(v-mn)/(mx-mn)*H).toFixed(1)}`).join(' '); const zy=(H-(0-mn)/(mx-mn)*H).toFixed(1); return `<svg class="spark" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><line x1="0" x2="${W}" y1="${zy}" y2="${zy}" stroke="#ff5a5a" stroke-dasharray="3 3" stroke-width="1"/><polyline points="${pts}" fill="none" stroke="#ffd23f" stroke-width="2"/></svg>`; }

/* ================= CLUB ================= */
function vClub(){
  const t=UI.sub.club;
  let h=subtabs('club',[['squad','Squad'],['staff','Club org'],['acad','Academy'],['grow','Growth'],['fac','Grounds'],['fin','Money'],['hist','History']]);
  h+={squad:vSquad,staff:vStaff,acad:vAcademy,grow:vGrowth,fac:vFac,fin:vFin,hist:vHist}[t]();
  return h;
}
function vSquad(){
  const c=myClub(); const r=teamRating(c); const xi=new Set(xiList(r.xi).map(p=>p.id));
  const m=staff('manager');
  const rk=S.L[c.div].clubs.map(id=>teamRating(S.C[id]).overall).sort((a,b)=>b-a).indexOf(r.overall)+1;
  let h=sec('THE SQUAD',`<div class="kv"><span>Manager's shape</span><b>${m?m.form+' · '+m.style:'—'}</b><span>Team strength</span><b>${r.overall.toFixed(1)} <span class="dim">(${rk}${ord(rk)} of 16)</span></b><span>Cohesion</span><b>${Math.round(c.coh)}</b><span>Wage bill</span><b>${money(playerWages(c))}/wk <span class="dim">of ${money(S.my.budget.wage)}</span></b></div><div class="dim small">The manager picks the team and the Director of Football runs recruitment. You set policy: mark players as untouchable or available.</div>`);
  for(const pos of POS){
    const ps=squadPlayers(c).filter(p=>p.pos===pos).sort((a,b)=>b.ab-a.ab);
    h+=sec(POSN[pos].toUpperCase()+'S',`<table class="tbl sq"><tr><th></th><th>Name</th><th>Age</th><th>Abil</th><th>Mor</th><th>£/w</th><th>Yr</th></tr>${ps.map(p=>`<tr class="click" data-a="player" data-x="${p.id}"><td>${xi.has(p.id)?'<i class="xi">XI</i>':''}</td><td>${S.my.org&&S.my.org.captain===p.id?'<i class="xi">C</i> ':''}${esc(p.fn[0]+'. '+p.ln)}${p.loan?' <i class="dim">loan</i>':''}${p.loc?' <i class="ic" title="Local">⌂</i>':''}${p.yth?' <i class="ic" title="Academy">✦</i>':''}${p.inj>0?` <i class="bad">+${p.inj}</i>`:''}${p.flag==='keep'?' <i class="ic">🔒</i>':p.flag==='list'||p.flag==='unhappy'?' <i class="bad">⇄</i>':''}</td><td>${age(p)}</td><td class="${abCls(p.ab)}">${Math.round(p.ab)}</td><td>${moodIcon(p.mor)}</td><td>${money(p.wage).replace('£','')}</td><td>${p.con}</td></tr>`).join('')}</table>`,ps.length+'');
  }
  return h;
}
function moodIcon(m){ return m>=75?'<i class="good">▲</i>':m>=50?'<i>●</i>':m>=30?'<i class="warn">▼</i>':'<i class="bad">▼▼</i>'; }
function vStaff(){
  const my=S.my; let h='';
  const fr=my.friction||0;
  h+=sec('HOW THE CLUB IS RUN',`<div class="dim small">Each department head works on their own initiative within the mandate you set. "Free hand" lets them act and report; "Consult me" brings their bigger moves to your desk. Bigger teams cost more but do more.</div>${staff('manager')&&staff('dof')?`<div class="kv"><span>Manager ↔ DoF</span><b class="${fr<-15?'bad':fr>10?'good':''}">${fr<-25?'At war':fr<-10?'Strained':fr>10?'Close':'Working'}</b></div>`:''}`);
  for(const r of roles()){
    const s=staff(r);
    let body='';
    if(!s){ body=`<div class="vac">VACANT</div><button class="btn" data-a="hire" data-x="${r}">Hire a ${ROLEN[r]}</button>`; }
    else{
      const o=opinion(s); const ph=PHIL[r]; const mis=my.man[r][ph.key]!==s.phil;
      body=`<div class="staff-h click" data-a="person" data-x="${s.id}">${face(s,52)}<div class="grow"><b>${esc(pname(s))}</b> <span class="dim">${age(s)}</span><div>Skill ${bar(s.skill,20)} ${s.skill}</div><div class="small">${s.traits.map(t=>`<span class="trait">${t}</span>`).join(' ')} <span class="${opCls(o)}">${opWord(o)} (${sign(o)})</span></div>${r==='manager'?`<div class="small dim">${s.form} · ${s.style}</div>`:''}<div class="small ${mis?'warn':'dim'}">Believes in: ${MANDATES[r][ph.key].opts[s.phil]}${mis?' — at odds with your mandate':''}</div></div></div>`;
      for(const k in MANDATES[r]){ const M=MANDATES[r][k]; const locked=r==='commercial'&&k==='tix'&&my.tixLock>S.t; body+=`<label class="sel"><span>${M.label}</span><select data-a="mandate" data-x="${r}" data-y="${k}" ${locked?'disabled':''}>${Object.entries(M.opts).map(([v,n])=>`<option value="${v}" ${my.man[r][k]===v?'selected':''}>${n}</option>`).join('')}</select></label>`; }
      body+=`<div class="ctl"><button class="btn sm ${my.auto[r]==='free'?'on':''}" data-a="auto" data-x="${r}" data-y="free">Free hand</button><button class="btn sm ${my.auto[r]==='consult'?'on':''}" data-a="auto" data-x="${r}" data-y="consult">Consult me</button></div>`;
      body+=`<div class="ctl"><span>Team size: <b>${['','Lean','Standard','Large'][my.hc[r]]}</b> <span class="dim small">(+${money(hcCost(r))}/wk)</span></span>${my.hc[r]<3?`<button class="btn xs" data-a="hc" data-x="${r}" data-y="1">Expand (+${money([0,0,600,1800][my.hc[r]+1]*(1+(3-myClub().div)*0.4)-hcCost(r))}/wk)</button>`:''}${my.hc[r]>1?`<button class="btn xs ghost" data-a="hc" data-x="${r}" data-y="-1">Shrink</button>`:''}</div>`;
      const pls=my.plans.filter(p=>p.dept===r);
      if(pls.length) body+=pls.map(p=>`<div class="small">${p.st==='done'?'✔':'⚙'} ${esc(p.n)} ${p.st==='active'?bar(p.tot-p.left,p.tot)+` ${p.left}wk`:''}</div>`).join('');
      body+=`<div class="small dim">Wage ${money(s.wage)}/wk · contract ${s.con} yr · capacity ${deptCapacity(r)} project${deptCapacity(r)>1?'s':''}</div>`;
    }
    h+=sec(DEPTN[r].toUpperCase()+' · '+ROLEN[r],body);
  }
  return h;
}
function vFac(){
  const my=S.my,c=myClub(); let h='';
  if(my.projects.length) h+=sec('UNDER CONSTRUCTION',my.projects.map(p=>`<div><b>${FAC[p.fac].n} → Lv ${p.lvl}</b> ${bar(p.tot-p.left,p.tot)} ${p.left} wk · ${money(p.cost/p.tot)}/wk</div>`).join(''));
  if(my.planning.length) h+=sec('PLANNING APPLICATIONS',my.planning.map(a=>`<div>${FAC[a.fac].n} Lv ${a.lvl}: council decides in ${a.left} wk ${a.fav?'<span class="good small">(mayor leaning on it)</span>':(my.fav[my.town.mayor]||0)>0?`<button class="btn xs" data-a="planFav" data-x="${a.fac}">Call in the mayor's favour</button>`:''}</div>`).join(''));
  for(const k in FAC){
    const F=FAC[k], lvl=c.fac[k];
    const nxt=lvl+1; const why=canStartProject(k);
    let act='';
    if(nxt<=F.max){
      const cost=projectCost(k,nxt);
      if(why==='planning') act=my.planning.some(a=>a.fac===k)?'<span class="dim">Awaiting council decision</span>':`<button class="btn sm" data-a="planning" data-x="${k}">Apply for planning permission (${money(5000*planScale())})</button>`;
      else if(why) act=`<span class="dim">${why}</span>`;
      else act=`<button class="btn sm" data-a="build" data-x="${k}">Build Lv ${nxt}: ${money(cost)}, ${F.wk[nxt]} wk${needsBoard(cost)?' · board vote':''}</button>`;
    } else act='<span class="dim">Maximum level</span>';
    const eff=k==='stadium'?`Capacity ${facCap(c).toLocaleString()}${nxt<=F.max?' → '+F.cap[nxt].toLocaleString():''}${S.rules.allSeater&&c.div<=1?' (−15% all-seater)':''}`:k==='training'?`Development boost, run by ${staff('manager')?pname(staff('manager')):'nobody'}`:k==='academy'?`Youth quality, run by ${staff('youth')?pname(staff('youth')):'nobody'}`:k==='shop'?`Merch ${money(merchIncome(c))}/wk`:k==='hospitality'?`${money(c.fac.hospitality*c.rep*28*my.mods.hosp)}/home game`:`Injury rate −${lvl*12}%`;
    h+=sec(F.n.toUpperCase(),`<div class="pips">${Array.from({length:F.max},(_,i)=>`<i class="${i<lvl?'on':''}"></i>`).join('')}</div><div class="small">${eff}</div><div class="dim small">${F.desc}</div>${act}`);
  }
  h+=sec('RUNNING COSTS',`<div class="kv"><span>Facility upkeep</span><b>${money(facUpkeep(c))}/wk</b></div>`);
  return h;
}
function vFin(){
  const my=S.my,c=myClub(); let h=''; const forecast=cashForecast();
  const wk=my.weekFin, cats=Object.keys(wk).sort((a,b)=>wk[b]-wk[a]);
  h+=sec('CASH',`<div class="kv"><span>Club cash</span><b class="${my.cash<0?'bad':''}">${money(my.cash)}</b><span>Forecast income</span><b>${money(forecast.inc)}/wk</b><span>Forecast outgoings</span><b>${money(forecast.expenses)}/wk</b><span>Typical week (net)</span><b class="${forecast.net<0?'bad':'good'}">${money(forecast.net)}</b><span>Construction included</span><b>${money(forecast.out.Construction)}/wk</b><span>Owner loans in</span><b>${money(my.ownerLoan||0)}</b><span>Club value (est.)</span><b>${money(clubValue())}</b></div>${spark(my.cashHist)}
  <div class="small dim">Season-average league gates; current wages, debt and construction. Excludes transfers, cup windfalls and new commitments.</div><div class="ctl"><button class="btn sm" data-a="inject">Invest personal funds</button>${(my.ownerLoan||0)>0?`<button class="btn sm ghost" data-a="withdraw">Repay owner loan</button>`:''}</div>${my.admin?'<div class="bad">IN ADMINISTRATION</div>':''}`);
  h+=sec('LAST WEEK',`<table class="tbl">${cats.map(k=>`<tr><td>${k}</td><td class="r ${wk[k]<0?'bad':'good'}">${money(wk[k])}</td></tr>`).join('')}<tr><td><b>Net</b></td><td class="r"><b>${money(weeklyNet())}</b></td></tr></table>`);
  const f=my.fin, fc=Object.keys(f).sort((a,b)=>f[b]-f[a]);
  h+=sec('THIS SEASON',`<table class="tbl">${fc.map(k=>`<tr><td>${k}</td><td class="r ${f[k]<0?'bad':'good'}">${money(f[k])}</td></tr>`).join('')}<tr><td><b>Net</b></td><td class="r"><b>${money(sum(Object.values(f)))}</b></td></tr></table>`);
  h+=sec('BUDGETS',`<div class="kv"><span>Transfers</span><b>${money(my.spentT)} of ${money(my.budget.transfer)}</b><span>Player wages</span><b>${money(playerWages(c))} of ${money(my.budget.wage)}/wk</b><span>Ticket price</span><b>£${ticketPrice(c).toFixed(2)} (${MANDATES.commercial.tix.opts[my.man.commercial.tix]})</b><span>Shirt sponsor</span><b>${my.sponsor?esc(my.sponsor.name)+' '+money(my.sponsor.wk)+'/wk':'None'}</b><span>Other sponsors</span><b>${money(my.mods.sponX+sum(my.deals||[],d=>d.wk))}/wk</b></div><div class="ctl"><button class="btn sm" data-a="budgetEdit">Adjust budgets</button></div>`);
  h+=sec('LOANS',(my.loans.map(l=>`<div>${money(l.bal)} outstanding · ${Math.round((l.rate+my.mods.interest)*100)}% · ${money(l.pay)}/wk</div>`).join('')||'<div class="dim">No bank debt. The bank occasionally offers credit — see Opportunities.</div>')+`<button class="btn sm" data-a="askLoan">Ask the bank for a loan</button>`);
  return h;
}
function vHist(){
  const H=S.my.hist; let h='';
  h+=sec('HONOURS',H.trophies.length?H.trophies.map(t=>`<div>🏆 ${t.n} <span class="dim">${seasonLabel(t.y-(t.n.includes('Champions')?0:0))}</span></div>`).join(''):'<div class="dim">The trophy cabinet awaits.</div>');
  h+=sec('SEASON BY SEASON',H.seasons.length?`<table class="tbl"><tr><th>Season</th><th>Div</th><th>Pos</th><th>Pts</th><th>Cup</th><th></th></tr>${H.seasons.slice().reverse().map(s=>`<tr><td>${seasonLabel(s.y)}</td><td>${s.div+1}</td><td>${s.pos}</td><td>${s.pts}</td><td class="small">${s.cup}</td><td class="small ${s.res==='Relegated'?'bad':'good'}">${s.res}</td></tr>`).join('')}</table>`:'<div class="dim">First season under way.</div>');
  const L=Object.values(S.my.legends).sort((a,b)=>b.apps-a.apps).slice(0,10);
  h+=sec('CLUB LEGENDS',L.length?`<table class="tbl"><tr><th>Player</th><th>Apps</th><th>Gls</th><th>Years</th></tr>${L.map(l=>`<tr><td>${esc(l.n)}${l.yth?' ✦':''}</td><td>${l.apps}</td><td>${l.gls}</td><td class="small">${l.from}–${l.left?l.to:'now'}</td></tr>`).join('')}</table>`:'<div class="dim">Legends are made, not bought.</div>');
  const R=H.records;
  h+=sec('RECORDS',`<div class="kv"><span>Record attendance</span><b>${R.att?R.att.v.toLocaleString()+' '+esc(R.att.txt):'—'}</b><span>Biggest win</span><b>${R.win?esc(R.win.txt):'—'}</b><span>Heaviest defeat</span><b>${R.loss?esc(R.loss.txt):'—'}</b><span>Record signing</span><b>${R.buy?esc(R.buy.n)+' '+money(R.buy.v):'—'}</b><span>Record sale</span><b>${R.sale?esc(R.sale.n)+' '+money(R.sale.v):'—'}</b></div>`);
  h+=sec('CHAIRMEN',H.chairmen.map(c=>`<div>${esc(c.name)} <span class="dim">${c.from}–${c.to||'present'}</span></div>`).join(''));
  h+=sec('TIMELINE',H.timeline.slice(0,40).map(t=>`<div class="tl"><b>${t.y}</b> ${esc(t.txt)}</div>`).join(''));
  return h;
}

/* ================= LEAGUE ================= */
function vLeague(){
  let h=subtabs('league',[['table','Tables'],['fix','Fixtures'],['cup','Cup'],['stats','Stats'],['wire','Wire']]);
  h+={table:vTable,fix:vFix,cup:vCup,stats:vStats,wire:vWire}[UI.sub.league]();
  return h;
}
function vTable(){
  const d=UI.div==null?myClub().div:UI.div; const L=S.L[d]; const t=sortedTable(d);
  let h=`<div class="chips">${[0,1,2,3].map(i=>`<button class="${i===d?'on':''}" data-a="div" data-x="${i}">${DIVN[i].replace('Division ','Div ')}</button>`).join('')}</div>`;
  h+=sec(DIVN[d].toUpperCase()+' '+seasonLabel(S.year),`<table class="tbl lg"><tr><th>#</th><th>Club</th><th>P</th><th>W</th><th>D</th><th>L</th><th>GD</th><th>Pts</th></tr>${t.map((id,i)=>{ const r=L.tab[id], c=S.C[id]; const z=(d>0&&i<3)?'up':(d<3&&i>12)?'dn':''; return `<tr class="${z} ${c.mine?'me':''} click" data-a="club" data-x="${id}"><td>${i+1}</td><td class="cn">${badge(c,14)} ${esc(c.name)}</td><td>${r.p}</td><td>${r.w}</td><td>${r.d}</td><td>${r.l}</td><td>${sign(r.gf-r.ga)}</td><td><b>${r.pts}</b></td></tr>`; }).join('')}</table><div class="small dim">Top three promoted, bottom three relegated.</div>`);
  return h;
}
function vFix(){
  const c=myClub(); const f=myFixtures();
  let h=sec('OUR FIXTURES '+seasonLabel(S.year),`<table class="tbl">${f.map(x=>{ const home=x.h===c.id; const opp=S.C[home?x.a:x.h]; const res=x.res?(resLetter(x.res,c.id)):''; const sc=x.res?`${x.res.hg}–${x.res.ag}${x.res.pens?'p':''}`:''; return `<tr class="${x.w===S.week?'me':''}"><td>${x.w}</td><td>${x.comp==='C'?'🏆':''}</td><td>${home?'H':'A'}</td><td class="cn">${opp?badge(opp,14)+' '+esc(opp.name):'?'}</td><td>${sc}</td><td>${res?`<i class="f${res}">${res}</i>`:''}</td></tr>`; }).join('')}</table>`);
  const L=S.L[c.div]; const last=L.res.length-1;
  if(last>=0) h+=sec('LATEST ROUND · '+DIVN[c.div].toUpperCase(),L.res[last].map(r=>`<div class="res">${esc(S.C[r.h].name)} <b>${r.hg}–${r.ag}</b> ${esc(S.C[r.a].name)}</div>`).join(''));
  return h;
}
function vCup(){
  const C=S.cup; const me=S.my.club; let h='';
  h+=sec(CUPNAME.toUpperCase(),C.winner?`<div class="big">Winners: ${cl(C.winner,22)}</div>`:`<div>${C.alive.includes(me)?'<b class="good">We are still in the cup!</b>':'<span class="dim">We are out.</span>'} Next: ${CUP_ROUNDS[C.round]||'—'} (week ${CUP_WEEKS[C.round]||'—'})</div>`);
  if(!C.winner&&C.ties.length&&C.ties.length<=16) h+=sec('NEXT ROUND DRAW',C.ties.map(t=>`<div class="res ${t.includes(me)?'me':''}">${esc(S.C[t[0]].name)} v ${esc(S.C[t[1]].name)}</div>`).join(''));
  C.log.slice().reverse().forEach((lg,ri)=>{ const r=C.log.length-1-ri; const mine=lg.filter(m=>m.h===me||m.a===me); const shown=lg.length<=8?lg:mine.concat(lg.filter(m=>S.C[m.h].div<=0||S.C[m.a].div<=0).slice(0,6)); h+=sec(CUP_ROUNDS[r].toUpperCase(),shown.map(m=>`<div class="res ${m.h===me||m.a===me?'me':''}">${esc(S.C[m.h].name)} <b>${m.hg}–${m.ag}${m.pens?' ('+m.pens.join('–')+'p)':''}</b> ${esc(S.C[m.a].name)}</div>`).join('')); });
  return h;
}
function vStats(){
  let h='';
  const d=UI.div==null?myClub().div:UI.div;
  h+=`<div class="chips">${[0,1,2,3].map(i=>`<button class="${i===d?'on':''}" data-a="div" data-x="${i}">${DIVN[i].replace('Division ','Div ')}</button>`).join('')}</div>`;
  const ps=S.L[d].clubs.flatMap(id=>squadPlayers(S.C[id])).sort((a,b)=>b.sGls-a.sGls).slice(0,12);
  h+=sec('TOP SCORERS',`<table class="tbl">${ps.map((p,i)=>`<tr class="${S.C[p.club].mine?'me':''}"><td>${i+1}</td><td>${esc(pname(p))}</td><td class="cn">${badge(S.C[p.club],14)} ${esc(S.C[p.club].short)}</td><td><b>${p.sGls}</b></td></tr>`).join('')}</table>`);
  const reps=Object.values(S.C).sort((a,b)=>b.rep-a.rep).slice(0,10);
  h+=sec('BIGGEST CLUBS (REPUTATION)',reps.map((c,i)=>`<div class="click" data-a="club" data-x="${c.id}">${i+1}. ${badge(c,14)} ${esc(c.name)} <span class="dim">${Math.round(c.rep)}</span></div>`).join(''));
  return h;
}
function vWire(){
  return sec('NEWS WIRE',S.news.slice(0,12).map(n=>`<div class="wire"><div class="dim small">${dateStr(n.y,n.w)}</div><b>${esc(n.head.h)}</b>${n.stories.slice(0,4).map(s=>`<div class="small">· ${esc(s.h)}</div>`).join('')}</div>`).join('')||'<div class="dim">Nothing yet.</div>');
}

/* ================= POWER ================= */
function vPower(){
  let h=subtabs('power',[['stake','Standing'],['board','Board'],['town','Town'],['assembly','League'],['people','People']]);
  h+={stake:vStake,board:vBoard,town:vTown,assembly:vAssembly,people:vPeople}[UI.sub.power]();
  return h;
}
function gauge(n,v,d){ return `<div class="gauge"><div class="g-h"><b>${n}</b><span class="${v>=60?'good':v<35?'bad':''}">${v}</span></div>${bar(v,100,v>=60?'g':v<35?'r':'')}<div class="dim small">${d}</div></div>`; }
function vStake(){
  const s=stakeholders(); const my=S.my;
  let h=sec('WHERE YOU STAND',gauge('Supporters',s.fans,'Results, ticket prices, local identity, how the press portrays you. Low: protests and empty seats.')+gauge('Board',s.board,'Directors\' opinions weighted by shareholding. Matters for votes and the AGM.')+gauge('Council',s.council,'Planning permission, land deals and civic goodwill. Follows the mayor.')+gauge('Press',s.press,'The Gazette\'s editor. Shapes how the town sees you.')+gauge('Sponsors',s.sponsors,'Reputation and form. Drives commercial deals.'));
  const idn=identity();
  h+=sec('CLUB CULTURE',(idn.length?idn.map(t=>`<div><b>${t.n}</b> ${bar(t.v,200)}</div>`).join(''):'<div class="dim">The club has no clear identity yet. It grows from what you actually do: playing youth, cheap tickets, big signings, balanced books.</div>')+`<div class="kv"><span>Reputation</span><b>${Math.round(myClub().rep)}/100</b><span>Dynasty prestige</span><b>${my.prestige}</b><span>Secrets</span><b class="${my.secrets>0?'warn':''}">${my.secrets>0?Math.ceil(my.secrets)+' skeleton'+(my.secrets>1?'s':'')+' in the closet':'None'}</b></div>`);
  return h;
}
function vBoard(){
  const my=S.my; const ids=Object.keys(my.shares).sort((a,b)=>my.shares[b]-my.shares[a]);
  const cols=['#ffd23f','#4cd964','#6cace4','#ff8c42','#c77dff','#ff5a5a','#aaa'];
  let h=sec('SHAREHOLDING',`<div class="shbar">${ids.map((id,i)=>`<b style="width:${my.shares[id]}%;background:${id===my.owner?'var(--c1)':cols[i%cols.length]}" title="${esc(pname(S.P[id]))}"></b>`).join('')}</div>${ids.map((id,i)=>{ const p=S.P[id]; const o=id===my.owner?null:opinion(p); return `<div class="row click" data-a="person" data-x="${id}">${face(p,34)}<div class="grow"><b>${esc(pname(p))}</b> <span class="dim">${id===my.owner?'You':esc(p.title)}</span><div class="small">${my.shares[id].toFixed(1)}%${p.amb&&id!==my.owner?' · '+AMBN[p.amb]:''}${o!=null?` · <span class="${opCls(o)}">${opWord(o)} (${sign(o)})</span>`:''}${my.hooks.includes(id)?' · <span class="warn">leverage</span>':''}</div></div></div>`; }).join('')}<div class="small dim">Simple majority (>50%) carries most votes. Issuing new shares needs 75%. Below 50% yourself, the AGM can vote you out.</div>`);
  const nonSh=my.board.filter(id=>!my.shares[id]&&S.P[id]);
  if(nonSh.length) h+=sec('OTHER DIRECTORS',nonSh.map(id=>{ const p=S.P[id]; return `<div class="row click" data-a="person" data-x="${id}">${face(p,30)}<div class="grow"><b>${esc(pname(p))}</b><div class="small dim">${esc(p.title)} · no shares</div></div></div>`; }).join(''));
  h+=sec('CONFIDENCE',`<div class="kv"><span>Your stake</span><b>${myShare().toFixed(1)}%</b><span>Board mood</span><b>${boardScore()}</b><span>Club valuation</span><b>${money(clubValue())}</b></div>`);
  return h;
}
function vTown(){
  const my=S.my; const t=S.towns[myClub().town]; let h='';
  const ppl=[[my.town.mayor,'The mayor decides planning and land. Stance: '],[my.town.trust,'Speaks for the terraces.'],[my.town.editor,'Runs the Gazette.']].concat(my.town.investors.map(id=>[id,'Has money looking for a home.']));
  h+=sec(t.n.toUpperCase(),`<div class="kv"><span>Population</span><b>${'▮'.repeat(t.pop)}${'▯'.repeat(10-t.pop)}</b><span>Council approval</span><b>${Math.round(my.sh.council)}</b><span>Other clubs in town</span><b>${townClubs(myClub().town).filter(c=>!c.mine).map(c=>esc(c.name)).join(', ')||'None'}</b><span>Local rivals</span><b>${myClub().rival?cl(myClub().rival,14):'—'}</b></div>`);
  h+=sec('LOCAL FIGURES',ppl.map(([id,d])=>{ const p=S.P[id]; if(!p) return ''; const o=opinion(p); return `<div class="row click" data-a="person" data-x="${id}">${face(p,38)}<div class="grow"><b>${esc(pname(p))}</b> <span class="dim small">${esc(p.title)}</span><div class="small">${d}${p.stance?'<b>'+p.stance+'</b>':''} · <span class="${opCls(o)}">${opWord(o)}</span></div></div></div>`; }).join(''));
  const E=my.election;
  if(E&&!E.done) h+=sec('MAYORAL ELECTION · WEEK '+E.week,`<div>${pl(S.P[E.inc])} (${S.P[E.inc].stance}) vs ${pl(S.P[E.ch])} (${S.P[E.ch].stance})</div><div class="dim small">${E.endorse?'You endorsed '+esc(pname(S.P[E.endorse])):'You have not endorsed anyone.'}</div>`);
  else if(E&&E.done) h+=sec('LAST ELECTION',`<div>${esc(pname(S.P[E.winner]))} won.</div>`);
  return h;
}
function vAssembly(){
  const A=S.assembly; let h='';
  if(A){ const P=ASSEMBLY[A.k];
    h+=sec('LEAGUE ASSEMBLY · '+(A.done?'RESULT':'VOTE IN WEEK '+A.week),`<div class="big">${A.repeal?'Repeal: ':''}${P.n}</div><div class="small">${P.d}</div>${A.done?`<div class="${A.res?'good':'bad'}">${A.res?'PASSED':'REJECTED'} ${A.yes}–${64-A.yes}</div>`:`<div class="ctl"><button class="btn sm ${A.myVote===true?'on':''}" data-a="avote" data-x="1">Vote for</button><button class="btn sm ${A.myVote===false?'on':''}" data-a="avote" data-x="0">Vote against</button><button class="btn sm ${A.myVote==null?'on':''}" data-a="avote" data-x="">Abstain</button></div><div class="small dim">Other chairmen vote in their own interest, nudged by how much they like you. Lobbying (Agenda) swings votes your way. Swing votes: ${A.lobby}.</div><div class="small">Expected effect on us: ${assemblyHint(A.k)}</div>`}`);
  }
  h+=sec('RULES IN FORCE',Object.keys(ASSEMBLY).map(k=>`<div>${S.rules[k]?'<b class="good">✔</b>':'<span class="dim">✘</span>'} ${ASSEMBLY[k].n}</div>`).join(''));
  h+=vPolitics2();
  const owners=Object.values(S.C).filter(c=>!c.mine&&c.div===myClub().div).map(c=>S.P[c.own]).filter(Boolean);
  h+=sec('FELLOW CHAIRMEN ('+DIVN[myClub().div]+')',owners.map(p=>{ const o=opinion(p); return `<div class="row click" data-a="person" data-x="${p.id}">${face(p,28)}<div class="grow">${esc(pname(p))} <span class="dim small">${esc(S.C[p.club].name)}</span> <span class="small ${opCls(o)}">${opWord(o)}</span></div></div>`; }).join(''));
  return h;
}
function assemblyHint(k){ const c=myClub(); const v=ASSEMBLY[k].interest(c); return v>5?'<b class="good">good for us</b>':v<-5?'<b class="bad">bad for us</b>':'roughly neutral'; }
function vPeople(){
  const my=S.my; const ids=new Set([...Object.values(my.staff).filter(Boolean),...my.board,...Object.keys(my.shares),my.town.mayor,my.town.trust,my.town.editor,...my.town.investors,...familyIds()]);
  const rv=S.C[myClub().rival]; if(rv) ids.add(rv.own);
  ids.delete(my.owner);
  const ps=[...ids].map(id=>S.P[id]).filter(p=>p&&p.alive).sort((a,b)=>opinion(b)-opinion(a));
  return sec('PEOPLE WHO MATTER',ps.map(p=>{ const o=opinion(p); return `<div class="row click" data-a="person" data-x="${p.id}">${face(p,34)}<div class="grow"><b>${esc(pname(p))}</b> <span class="dim small">${esc(p.title||p.role)}</span><div class="small"><span class="${opCls(o)}">${opWord(o)} (${sign(o)})</span> · ${p.traits.join(', ')}</div></div></div>`; }).join(''));
}

/* ================= DYNASTY ================= */
function vDyn(){
  let h=subtabs('dyn',[['family','Family'],['wealth','Wealth'],['chron','Chronicle'],['legacy','Legacy']]);
  h+={family:vFamily,wealth:vWealth,chron:vChronicle,legacy:vLegacy}[UI.sub.dyn]();
  return h;
}
function skillBars(sk){ return Object.keys(SKILLN).map(k=>`<div class="sk"><span>${SKILLN[k]}</span>${bar(sk[k],20)}<b>${Math.floor(sk[k])}</b></div>`).join(''); }
function vFamily(){
  const my=S.my,o=owner(); let h='';
  const heir=currentHeir();
  h+=sec('THE CHAIRMAN',`<div class="staff-h">${face(o,64)}<div class="grow"><div class="big">${esc(pname(o))}</div><div>Age ${age(o)} · Generation ${my.gen} · ${o.traits.map(t=>`<span class="trait" title="${esc(TRAITS[t])}">${t}</span>`).join(' ')}</div><div>Health ${bar(o.hp,100,o.hp<40?'r':o.hp>70?'g':'')} ${Math.round(o.hp)}</div></div></div>${skillBars(o.sk)}<div class="small dim">Skills grow through successful pursuits. Charisma 16+ unlocks an extra agenda slot.</div>
  <div class="ctl">${heir&&age(heir)>=18&&heir.id!==o.spouse?`<button class="btn sm ghost" data-a="abdicate">Hand over to ${esc(heir.fn)}</button>`:''}</div>`);
  h+=familySuccessionPanel();
  const mem=familyIds().map(id=>S.P[id]);
  h+=sec('THE FAMILY',mem.map(p=>{ const a=age(p); const isH=heir&&heir.id===p.id; const op=opinion(p); return `<div class="fam ${isH?'heir':''}"><div class="row click" data-a="person" data-x="${p.id}">${face(p,44)}<div class="grow"><b>${esc(pname(p))}</b> ${isH?'<span class="tag t-heir">HEIR</span>':''}<div class="small">${a} · ${p.id===o.spouse?'Spouse':p.parents.includes(o.id)?'Child':'Family'} · <span class="${opCls(op)}">${opWord(op)}</span>${p.player?' · in the academy':''}${p.spouse&&p.id!==o.spouse?' · married to '+esc(S.P[p.spouse].fn):''}</div>${famLine(p)}</div></div>
    ${p.sk&&p.id!==o.spouse?`<div class="mini">${Object.keys(SKILLN).map(k=>`${SKILLN[k].slice(0,3)} <b>${Math.floor(p.sk[k])}</b>`).join(' · ')}</div>`:''}
    ${p.sk&&a>=6&&a<=17?`<label class="sel"><span>Education</span><select data-a="edu" data-x="${p.id}"><option value="">Rounded</option>${Object.keys(SKILLN).map(k=>`<option value="${k}" ${p.edu===k?'selected':''}>${SKILLN[k]}</option>`).join('')}</select></label>`:''}
    <div class="ctl">${a>=18&&p.sk&&myShare()>6?`<button class="btn xs ghost" data-a="giftSh" data-x="${p.id}">Gift 5%</button>`:''}${!isH&&p.id!==o.spouse?`<button class="btn xs" data-a="setHeir" data-x="${p.id}">Make heir</button>`:''}${a>=20&&p.sk&&p.id!==o.spouse&&!Object.values(my.staff).includes(p.id)?`<button class="btn xs ghost" data-a="nepo" data-x="${p.id}">Give a club job</button>`:''}</div></div>`; }).join('')||'<div class="dim">You are alone. Without an heir, a distant cousin will inherit.</div>');
  return h;
}
function vWealth(){
  const my=S.my; let h='';
  h+=sec('PERSONAL FORTUNE',`<div class="kv"><span>Wealth</span><b class="${my.wealth<0?'bad':''}">${money(my.wealth)}</b><span>Business income</span><b class="good">${money(my.wInc||0)}/wk</b><span>Household</span><b class="bad">${money(my.wOut||0)}/wk</b></div><label class="sel"><span>Lifestyle</span><select data-a="life"><option value="modest" ${my.lifestyle==='modest'?'selected':''}>Modest (£1.2k/wk)</option><option value="comfortable" ${my.lifestyle==='comfortable'?'selected':''}>Comfortable (£3k/wk)</option><option value="lavish" ${my.lifestyle==='lavish'?'selected':''}>Lavish (£8k/wk) — family & prestige</option></select></label><div class="ctl"><button class="btn sm" data-a="inject">Invest in the club</button></div>`);
  h+=sec('BUSINESSES',my.biz.map(b=>`<div class="biz"><b>${esc(b.name)}</b> <span class="dim small">${BIZ[b.type].n} · Lv ${b.lvl}</span><div class="small">${money(bizIncome(b))}/wk · ${BIZ[b.type].syn}</div>${bizMgrSel(b)}<div class="ctl">${b.lvl<3?`<button class="btn xs" data-a="bizUp" data-x="${b.id}">Expand (${money(bizUpgradeCost(b))})</button>`:''}<button class="btn xs ghost" data-a="bizSell" data-x="${b.id}">Sell (${money(bizValue(b))})</button></div></div>`).join('')||'<div class="dim">No businesses. Watch Opportunities for sales.</div>');
  h+=sec('LOCAL ECONOMY',`<div>${(S.econ||1)>1.05?'<b class="good">Booming</b>':(S.econ||1)<0.95?'<b class="bad">Recession</b>':'Steady'} <span class="dim small">(${Math.round((S.econ||1)*100)})</span></div>`);
  return h;
}
const PRESTIGE_RANK=[[0,'Local upstarts'],[40,'Respected locals'],[100,'Pillars of the town'],[180,'Regional grandees'],[300,'Football aristocracy'],[500,'A football dynasty']];
function vLegacy(){
  const my=S.my; const rank=PRESTIGE_RANK.filter(r=>my.prestige>=r[0]).pop();
  let h=sec('THE '+esc(my.dynName.toUpperCase())+' DYNASTY',`<div class="big">${rank?rank[1]:'Disgraced'}</div><div class="kv"><span>Prestige</span><b>${my.prestige}</b><span>Generation</span><b>${my.gen}</b><span>Seasons at the helm</span><b>${my.hist.seasons.length}</b><span>Trophies</span><b>${my.hist.trophies.length}</b></div>`);
  h+=sec('LINE OF CHAIRMEN',my.hist.chairmen.map(c=>{ const p=S.P[c.id]; return `<div class="row">${face(p,36)}<div class="grow"><b>${esc(c.name)}</b><div class="small dim">${c.from}–${c.to||'present'}${p&&!p.alive?' · died '+p.died:''}</div></div></div>`; }).join(''));
  const dead=Object.values(S.P).filter(p=>p.fam==='dyn'&&!p.alive);
  if(dead.length) h+=sec('IN MEMORIAM',dead.map(p=>`<div>${esc(pname(p))} <span class="dim">${p.born}–${p.died}</span></div>`).join(''));
  return h;
}
