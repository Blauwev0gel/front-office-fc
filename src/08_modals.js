/* ================= MODALS & ACTIONS ================= */
function openModal(html,cls=''){
 const m=$('#modal'),active=document.activeElement;
 if(!m.classList.contains('open')&&active&&active.dataset.a)UI.modalOpener={...active.dataset};
 if(m.classList.contains('office-modal')&&!cls)cls='office-modal';
 m.className='open '+cls;
 m.innerHTML=`<div class="mbox" role="dialog" aria-modal="true" tabindex="-1">${html}</div>`;
 m.scrollTop=0; const b=m.querySelector('.mbox');
 if(b){b.scrollTop=0;const title=b.querySelector('.mt');if(title){title.id='modal-title';b.setAttribute('aria-labelledby',title.id);}b.focus({preventScroll:true});}
}
function closeModal(){
 const m=$('#modal'),opener=UI.modalOpener; m.className=''; m.innerHTML='';UI.modalOpener=null;
 if(UI.match&&UI.match.timer){ clearInterval(UI.match.timer); } UI.match=null;
 if(opener)requestAnimationFrame(()=>{if(m.classList.contains('open'))return;const el=Array.from(document.querySelectorAll('#app [data-a]')).find(e=>e.dataset.a===opener.a&&(e.dataset.x||'')===(opener.x||'')&&(e.dataset.y||'')===(opener.y||''));if(el)el.focus({preventScroll:true});});
}
function toast(t){ const el=$('#toast'); el.textContent=t; el.className='show'; clearTimeout(toast._t); toast._t=setTimeout(()=>el.className='',2200); }
function mhead(t,sub){ return `<div class="mhead"><div><div class="mt">${t}</div>${sub?`<div class="dim small">${sub}</div>`:''}</div><button class="x" data-a="close">✕</button></div>`; }
function confirmBox(title,body,act,x,y,label){ openModal(mhead(title)+`<div class="mbody">${body}</div><div class="mfoot"><button class="btn ghost" data-a="close">Cancel</button><button class="btn" data-a="${act}" data-x="${x||''}" data-y="${y||''}">${label||'Confirm'}</button></div>`); }

/* ---------- messages ---------- */
function showMsg(id){
 const m=S.my.inbox.find(x=>x.id===id);if(!m)return;
 if(UI.tab==='office'&&!UI.officeMessage)UI.deskScroll=window.scrollY;
 if(UI.tab!=='office'){UI.deskPage=0;UI.deskScroll=0;}
 if($('#modal').classList.contains('open'))closeModal();
 m.read=true;autosave();UI.tab='office';UI.officeMessage=id;render();window.scrollTo(0,0);
 $('#office-message-title').focus({preventScroll:true});
}
function showInbox(){
 if($('#modal').classList.contains('open'))closeModal();
 UI.tab='office';UI.officeMessage=null;UI.deskPage=0;render();window.scrollTo(0,0);
}

/* ---------- people ---------- */
function showPerson(id){
  const p=S.P[id]; if(!p) return; const my=S.my; const me=id===my.owner;
  const o=me?null:opinion(p);
  let h=mhead(esc(pname(p)),esc(p.title||p.role)+(p.alive?' · age '+age(p):' · died '+p.died));
  h+=`<div class="mbody"><div class="staff-h">${face(p,80)}<div class="grow">${p.traits.map(t=>`<div><span class="trait">${t}</span> <span class="dim small">${TRAITS[t]||''}</span></div>`).join('')}${p.amb?`<div>Ambition: <b>${AMBN[p.amb]}</b></div>`:''}${p.stance?`<div>Politics: <b>${p.stance}</b></div>`:''}${p.job&&p.role==='staff'?`<div>${ROLEN[p.job]} · skill <b>${p.skill}</b></div>`:''}${my.shares[id]?`<div>Shares: <b>${my.shares[id].toFixed(1)}%</b></div>`:''}${p.wealth?`<div class="dim small">Wealth ~${money(p.wealth)}</div>`:''}</div></div>`;
  if(p.sk) h+=skillBars(p.sk);
  if(!me){ h+=`<h4>Opinion of you: <span class="${opCls(o)}">${opWord(o)} (${sign(o)})</span></h4><div class="mems">${(p.base?`<div><span>Starting regard</span><b>${sign(p.base)}</b></div>`:'')}${p.mem.map(m=>`<div><span>${esc(m.t)} <i class="dim">${m.y}</i></span><b class="${m.v>0?'good':'bad'}">${sign(Math.round(m.v))}</b></div>`).join('')}</div>${my.hooks.includes(id)?'<div class="warn">You hold leverage over them.</div>':''}`; }
  h+=personDeep(p,me);
  if(p.alive&&!me){
    const cd=p.cd>S.t; const acts=[];
    acts.push(['dinner','Invite to dinner',money(800)+' personal']);
    acts.push(['gift','Send a lavish gift',money(5000)+' personal']);
    if(p.role==='staff'){ acts.push(['praise','Praise publicly','Morale & opinion']); acts.push(['criticise','Criticise publicly','Opinion −, a jolt']); acts.push(['renew','Extend contract','+2 years, +10% wage']); acts.push(['sack','Dismiss','Compensation applies']); }
    if(p.role==='owner'&&p.club&&!my.pacts.includes(id)) acts.push(['pact','Propose a pact','Allies vote together']);
    if(p.fam==='dyn'&&p.sk&&age(p)>=18&&myShare()>6) acts.push(['giftSh','Gift 5% of the club','A stake — and a vote']);
    if(my.shares[id]) acts.push(['buyShares','Offer to buy shares','Their price depends on how they feel']);
    if((p.role==='trust'||p.role==='investor')&&!my.board.includes(id)) acts.push(['seat','Offer a board seat','No shares, but a voice']);
    if(p.fam!=='dyn'&&!Object.values(my.staff).includes(id)||p.role==='mayor') acts.push(['wooA','Pursue: win them over','Agenda, '+AGENDA.woo.wk+' wks']);
    if(p.fam!=='dyn') acts.push(['dirtA','Pursue: dig up dirt','Agenda, '+AGENDA.dirt.wk+' wks, risky']);
    if(p.fam==='dyn'&&p.sk&&age(p)>=12&&currentHeir()&&currentHeir().id===id) acts.push(['mentorA','Pursue: mentor heir','Agenda, 8 wks']);
    h+=`<h4>Actions${cd?' <span class="dim small">(seen recently — personal touches wait a few weeks)</span>':''}</h4><div class="acts">${acts.map(([k,n,t])=>`<button class="choice" data-a="pact" data-x="${k}" data-y="${id}" ${cd&&['dinner','gift','praise','criticise'].includes(k)?'disabled':''}><b>${n}</b><span>${t}</span></button>`).join('')}</div>`;
  }
  h+='</div>'; openModal(h);
}
function personAct(k,id){
  const p=S.P[id], my=S.my, o=owner();
  const cdSet=()=>{ p.cd=S.t+6; };
  if(k==='pact'){ toast(proposePact(id)); showPerson(id); render(); return; }
  if(k==='giftSh'){ giftShares(id,5); toast('5% gifted.'); showPerson(id); render(); return; }
  if(k==='dinner'){ wealth(-800); addMem(p,Math.round(5+(o.sk.cha-10)*0.6+(p.traits.includes('Charming')?2:0)),'Dinner together'); cdSet(); toast('A pleasant evening.'); }
  if(k==='gift'){ wealth(-5000); addMem(p,p.traits.includes('Greedy')?14:p.traits.includes('Honest')?3:8,'Generous gift'); cdSet(); toast('Gift delivered.'); }
  if(k==='praise'){ addMem(p,p.traits.includes('Proud')?12:7,'Public praise'); cdSet(); toast('Praise noted.'); }
  if(k==='criticise'){ addMem(p,p.traits.includes('Proud')?-22:-12,'Public criticism'); p.skillBoost=S.t+8; cdSet(); if(p.job==='manager') for(const q of squadPlayers(myClub())) q.mor+=2; toast('Criticism delivered.'); }
  if(k==='renew'){ p.con+=2; p.wage=Math.round(p.wage*1.1/10)*10; addMem(p,6,'Contract extended'); toast('Extended until '+(S.year+p.con)+'.'); }
  if(k==='sack'){ confirmBox('Dismiss '+esc(pname(p))+'?','Compensation: '+money(p.wage*Math.max(1,p.con)*12)+'. Other staff will notice.','sackDo',p.job,'','Dismiss'); return; }
  if(k==='seat'){ my.board.push(id); addMem(p,15,'Given a board seat'); if(p.role==='trust'){ fans(8); idnAdd('community',6); } p.title+=' & Director'; addTimeline(pname(p)+' joined the board.'); toast('Welcome to the board.'); }
  if(k==='buyShares'){ sharesOffer(id); return; }
  if(k==='wooA'||k==='dirtA'||k==='mentorA'){ const key={wooA:'woo',dirtA:'dirt',mentorA:'mentor'}[k]; if(!startAgenda(key,id)) toast('Your agenda is full.'); else toast('Added to your agenda.'); closeModal(); render(); return; }
  showPerson(id); render();
}
function sharesOffer(id){
  const p=S.P[id], my=S.my; const op=opinion(p);
  const max=my.shares[id]; const pct=Math.min(max,Math.max(1,Math.round(max/2)));
  const willing=p.amb!=='control'&&(op>10||p.traits.includes('Greedy')||(my.hooks.includes(id)));
  const prem=clamp(1.6-op/100,1.05,2.2)*(p.traits.includes('Greedy')?1.2:1);
  const price=Math.round(clubValue()*pct/100*prem/1000)*1000;
  openModal(mhead('Buy shares from '+esc(pname(p)))+`<div class="mbody">${willing?`<p>"I'd let ${pct}% go for ${money(price)}."</p><p class="dim small">Your stake would rise to ${(myShare()+pct).toFixed(1)}%. Paid from personal wealth (${money(my.wealth)}).</p><button class="choice" data-a="buySh" data-x="${id}" data-y="${pct}|${price}"><b>Buy ${pct}% for ${money(price)}</b></button>${my.hooks.includes(id)?`<button class="choice" data-a="buySh" data-x="${id}" data-y="${pct}|${Math.round(price*0.6)}|hook"><b>Use leverage: ${money(Math.round(price*0.6))}</b><span>Burns your leverage; they will hate you</span></button>`:''}`:`<p>"${p.amb==='control'?'Sell? I intend to own more of this club, not less.':'I am not selling to you. Not now.'}"</p><p class="dim small">Improve their opinion first (currently ${sign(op)}).</p>`}</div>`);
}

/* ---------- players & clubs ---------- */
function showPlayer(id){
  const p=S.PL[id]; if(!p) return; const mine=p.club===S.my.club; const c=p.club?S.C[p.club]:null;
  const est=mine?Math.round(p.ab):scoutEst(p);
  let h=mhead(esc(pname(p)),POSN[p.pos]+' · '+age(p)+' · '+(c?esc(c.name):p.acad?'Academy '+groupOf(p).k:'Free agent'));
  h+=`<div class="mbody"><div class="kv"><span>Ability</span><b class="${abCls(est)}">${mine?est:'~'+est} ${c?stars(est,c.div):''}</b><span>Potential (scouts)</span><b>${mine?(staff('youth')||staff('manager')?'~'+Math.round(p.pot+(hrand(p.id+'pp')*2-1)*(22-skillOf('manager'))*0.4):'?'):'~'+scoutPot(p)}</b><span>Personality</span><b>${p.pers}</b><span>Morale</span><b>${moodIcon(p.mor)} ${Math.round(p.mor)}</b><span>Wage</span><b>${money(p.wage)}/wk</b><span>Contract</span><b>${p.con} yr</b><span>Value</span><b>${money(valueFor(p))}</b><span>This season</span><b>${p.sApps} apps, ${p.sGls} gls</b><span>Career</span><b>${p.apps} apps, ${p.gls} gls</b>${mine?`<span>For us</span><b>${p.ca} apps, ${p.cg} gls</b>`:''}</div>${p.loc?'<div>⌂ Local lad</div>':''}${p.acad?'<div>✦ Academy scholar</div>':p.yth?'<div>✦ Academy graduate</div>':''}${p.kin?'<div class="warn">Your own flesh and blood.</div>':''}${playerDeep(p)}`;
  if(mine){ h+=`<h4>Chairman's word to the DoF</h4><div class="ctl"><button class="btn sm ${p.flag==='keep'?'on':''}" data-a="pflag" data-x="${id}" data-y="keep">Untouchable</button><button class="btn sm ${!p.flag||p.flag==='unhappy'?'on':''}" data-a="pflag" data-x="${id}" data-y="">DoF decides</button><button class="btn sm ${p.flag==='list'?'on':''}" data-a="pflag" data-x="${id}" data-y="list">Sell him</button></div><div class="ctl"><button class="btn sm ghost" data-a="encourage" data-x="${id}" ${p.enc>S.t?'disabled':''}>Have a word (morale)</button></div>`; }
  h+='</div>'; openModal(h);
}
function showClub(id){
  const c=S.C[id]; if(!c) return; const o=S.P[c.own], m=S.P[c.mgr];
  const top=squadPlayers(c).sort((a,b)=>b.ab-a.ab).slice(0,6);
  let h=mhead(esc(c.name),DIVN[c.div]+' · founded '+c.founded);
  h+=`<div class="mbody"><div class="staff-h">${badge(c,64)}<div class="grow"><div class="kv"><span>Position</span><b>${leaguePos(id)}${ord(leaguePos(id))}</b><span>Reputation</span><b>${Math.round(c.rep)}</b><span>Ground</span><b>${facCap(c).toLocaleString()}</b><span>Town</span><b>${esc(S.towns[c.town].n)}</b><span>Rivals</span><b>${c.rival?esc(S.C[c.rival].name):'—'}</b></div></div></div>
  <div class="row">${o?face(o,36)+`<div class="grow click" data-a="person" data-x="${o.id}"><b>${esc(pname(o))}</b><div class="small dim">${c.mine?'You':'Chairman'+(o.amb?' · '+AMBN[o.amb]:'')}</div></div>`:''}</div>
  <div class="row">${m?face(m,36)+`<div class="grow"><b>${esc(pname(m))}</b><div class="small dim">Manager · skill ${c.mine?m.skill:'~'+Math.round(m.skill/3)*3} · ${m.form}</div></div>`:'<div class="dim">No manager</div>'}</div>
  <h4>Key players</h4>${top.map(p=>`<div class="row click" data-a="player" data-x="${p.id}"><span class="grow">${p.pos} ${esc(pname(p))} <span class="dim">${age(p)}</span></span><b class="${abCls(c.mine?p.ab:scoutEst(p))}">${c.mine?Math.round(p.ab):'~'+scoutEst(p)}</b></div>`).join('')}<div class="dim small">Form ${formStr(c.form)}</div></div>`;
  openModal(h);
}

/* ---------- opportunities & agenda ---------- */
function showOpp(id){
  const o=S.my.opps.find(x=>x.id===id); if(!o) return;
  openModal(mhead(esc(o.title),'Expires in '+(o.exp-S.t)+' week(s)')+`<div class="mbody"><p>${esc(o.body)}</p></div><div class="mfoot"><button class="btn ghost" data-a="oppNo" data-x="${id}">Decline</button><button class="btn" data-a="oppYes" data-x="${id}">${esc(o.take)}</button></div>`);
}
function agendaPicker(){
  const my=S.my; const heir=currentHeir();
  const list=Object.entries(AGENDA).filter(([k,A])=>!(A.req&&!A.req())&&!(k==='rest'&&owner().hp>85)&&!(A.tgt==='person')&&!(k==='mentor'&&(!heir||age(heir)<12||heir.id===owner().spouse))&&!(k==='undermine'&&!myClub().rival));
  openModal(mhead('NEW PURSUIT','Your time is the limit: '+agendaSlots()+' pursuits at once')+`<div class="mbody">${list.map(([k,A])=>{ const ch=Math.round(agendaChance({k,tgt:k==='mentor'?heir.id:null})*100); return `<button class="choice" data-a="agendaGo" data-x="${k}"><b>${A.n}</b><span>${A.d}</span><span class="dim">${A.wk} weeks · ${A.sk?SKILLN[A.sk]+' · '+ch+'% success':'certain'}</span></button>`; }).join('')}<p class="dim small">To win over or dig dirt on a specific person, open their profile (Power › People).</p></div>`);
}

/* ---------- votes ---------- */
function openVote(v){
  UI.vote=v; v.forced=v.forced||[];
  v.favs=v.favs||[]; const r=boardVote({kind:v.kind,need:v.need,cost:v.cost,community:v.community,forced:v.forced,favs:v.favs});
  const my=S.my;
  let h=mhead('BOARD VOTE',esc(v.title));
  h+=`<div class="mbody"><div class="big ${r.pass?'good':'bad'}">${Math.round(r.yes)}% for · needs ${v.need===0.75?'75%':'over 50%'}</div><div class="shbar">${r.voters.map(x=>`<b style="width:${x.sh}%;background:${x.yes?'#4cd964':'#ff5a5a'}"></b>`).join('')}</div>${r.voters.map(x=>{ const p=S.P[x.id]; return `<div class="row">${face(p,30)}<div class="grow"><b>${esc(pname(p))}</b> <span class="dim small">${x.sh.toFixed(1)}%</span><div class="small">${x.yes?'<b class="good">FOR</b>':'<b class="bad">AGAINST</b>'} · ${esc(x.why)}</div></div>${!x.yes&&(my.fav[x.id]||0)>0?`<button class="btn xs" data-a="voteFav" data-x="${x.id}">Call in favour</button>`:''}${!x.yes&&my.hooks.includes(x.id)?`<button class="btn xs" data-a="voteHook" data-x="${x.id}">Use leverage</button>`:''}</div>`; }).join('')}<p class="dim small">Directors vote by their ambition and their opinion of you. Win them over beforehand, or use leverage.</p></div><div class="mfoot"><button class="btn ghost" data-a="close">Withdraw</button><button class="btn" data-a="voteCall">Call the vote</button></div>`;
  openModal(h);
}

/* ---------- hiring ---------- */
function showHire(role){
  const ids=hireCandidates(role);
  openModal(mhead('HIRE: '+ROLEN[role].toUpperCase(),'Better candidates want a bigger club')+`<div class="mbody">${ids.map(id=>{ const p=S.P[id]; const w=willingStaff(p); const ph=PHIL[role]; return `<div class="cand"><div class="staff-h">${face(p,48)}<div class="grow"><b>${esc(pname(p))}</b> <span class="dim">${age(p)}</span><div>Skill ${bar(p.skill,20)} ${p.skill}</div><div class="small">${p.traits.map(t=>`<span class="trait">${t}</span>`).join(' ')}</div><div class="small dim">Believes in: ${MANDATES[role][ph.key].opts[p.phil]}${role==='manager'?' · '+p.form+' · '+p.style:''}</div><div class="small">Wage ${money(p.wage)}/wk</div></div></div>${w?`<button class="btn sm" data-a="hireDo" data-x="${id}" data-y="${role}">Appoint</button>`:'<span class="warn small">Not interested in a club of our stature.</span>'}</div>`; }).join('')}</div>`);
}

/* ---------- newspaper ---------- */
function showPaper(i){
  const n=S.news[i]; if(!n) return; const t=S.towns[myClub().town].n;
  const c=myClub(); const tbl=sortedTable(c.div).slice(0,6);
  let h=`<div class="paper"><div class="mast"><button class="x" data-a="close">✕</button><div class="mast-t">THE ${esc(t.toUpperCase())} GAZETTE</div><div class="mast-s">${dateStr(n.y,n.w).toUpperCase()} · No. ${1000+n.t} · ${n.y<1997?'25p':'35p'}</div></div>
  <h1>${esc(n.head.h)}</h1><p class="lede">${esc(n.head.b)}</p>
  <div class="cols">${n.stories.map(s=>`<div class="story"><h2>${esc(s.h)}</h2><p>${esc(s.b)}</p></div>`).join('')}
  ${n.ed?`<div class="story ed"><h2>OUR VIEW</h2><p>${esc(n.ed)}</p></div>`:''}
  <div class="story"><h2>${DIVN[c.div].toUpperCase()}</h2><table>${tbl.map((id,j)=>`<tr${id===c.id?' class="me"':''}><td>${j+1}</td><td>${esc(S.C[id].name)}</td><td>${S.L[c.div].tab[id].pts}</td></tr>`).join('')}</table></div>
  ${n.arch?`<div class="story ed"><h2>FROM THE ARCHIVE · ${n.arch.ago} YEARS AGO</h2><p>${esc(n.arch.txt)}</p></div>`:''}
  ${n.gossip.length?`<div class="story"><h2>TERRACE TALK</h2>${n.gossip.map(g=>`<p><i>${esc(g)}</i></p>`).join('')}</div>`:''}</div>
  <div class="pnav">${i<S.news.length-1?`<button class="btn sm" data-a="paper" data-x="${i+1}">‹ Older</button>`:'<span></span>'}${i>0?`<button class="btn sm" data-a="paper" data-x="${i-1}">Newer ›</button>`:''}</div></div>`;
  openModal(h,'paperm');
}

/* ---------- match viewer ---------- */
function openMatch(m){
  const H=S.C[m.h],A=S.C[m.a];
  UI.match={m,min:-1,shown:0,timer:null};
  const lu=side=>m.lineups[side].map(id=>S.PL[id]).filter(Boolean).map(p=>`<div>${p.pos} ${esc(p.ln)}</div>`).join('');
  const h=`<div class="match"><div class="mcomp">${esc(m.comp)}${m.derby?' · DERBY':''}</div>
  <div class="board"><div class="bt">${badge(H,44)}<div>${esc(H.name)}</div></div><div class="score"><span id="msc">0 – 0</span><div id="mclk">KO</div></div><div class="bt">${badge(A,44)}<div>${esc(A.name)}</div></div></div>
  <div class="feed" id="mfeed"></div>
  <div class="mctl"><button class="btn sm" data-a="mspeed" data-x="1">▶</button><button class="btn sm" data-a="mspeed" data-x="3">▶▶</button><button class="btn sm" data-a="mspeed" data-x="8">▶▶▶</button><button class="btn sm ghost" data-a="mskip">Skip</button></div>
  <details class="lus"><summary>Line-ups</summary><div class="lu"><div>${lu('h')}</div><div>${lu('a')}</div></div></details>
  <div id="mend"></div></div>`;
  openModal(h,'matchm');
  setMatchSpeed(S.opt.speed||3);
}
function setMatchSpeed(sp){ const st=UI.match; if(!st) return; S.opt.speed=sp; if(st.timer) clearInterval(st.timer); st.timer=setInterval(matchTick,Math.round(420/sp)); }
function matchTick(){
  const st=UI.match; if(!st) return; const m=st.m; st.min++;
  const feed=$('#mfeed'); if(!feed){ clearInterval(st.timer); return; }
  while(st.shown<m.ev.length&&m.ev[st.shown].m<=st.min){ const e=m.ev[st.shown++]; const side=e.side?(e.side==='h'?'L':'R'):'C'; const div=document.createElement('div'); div.className='ev ev-'+e.t+' s'+side+(e.side&&e.side===m.mineSide?' mine':''); div.innerHTML=`<b>${e.t==='pens'?'PEN':e.m+"'"}</b> ${esc(e.txt)}`; feed.prepend(div); if(e.t==='goal'){ $('#msc').textContent=e.score[0]+' – '+e.score[1]; $('#msc').classList.add('flash'); setTimeout(()=>{ const x=$('#msc'); if(x) x.classList.remove('flash'); },700); } }
  $('#mclk').textContent=st.min<=0?'KO':st.min>=90?'FT':st.min+"'";
  if(st.min>=91&&st.shown>=m.ev.length) finishMatch();
}
function finishMatch(){
  const st=UI.match; if(!st) return; clearInterval(st.timer); st.timer=null; const m=st.m;
  while(st.shown<m.ev.length){ st.min=200; matchTick(); }
  $('#msc').textContent=m.hg+' – '+m.ag; $('#mclk').textContent=m.pens?'PENS '+m.pens.join('–'):'FT';
  const mine=m.mineSide; const gf=mine==='h'?m.hg:m.ag, ga=mine==='h'?m.ag:m.hg;
  let w=gf>ga?'VICTORY':gf<ga?'DEFEAT':'DRAW'; if(m.pens) w=((m.pens[0]>m.pens[1])===(mine==='h'))?'THROUGH ON PENALTIES':'OUT ON PENALTIES';
  $('#mend').innerHTML=`<div class="mres ${gf>ga?'good':gf<ga?'bad':''}">${w}</div><div class="kv"><span>Attendance</span><b>${(m.att||0).toLocaleString()}</b>${m.gate?`<span>Gate receipts</span><b>${money(m.gate)}</b>`:''}<span>Chances (xG)</span><b>${m.xg[0].toFixed(1)} – ${m.xg[1].toFixed(1)}</b></div><button class="btn" data-a="matchDone">Back to the office</button>`;
}

/* ---------- AGM ---------- */
function showAGM(){
  const my=S.my, A=my.agm; if(!A) return;
  const s=A.season; UI.agmc=UI.agmc||{};
  let h=mhead('ANNUAL GENERAL MEETING',seasonLabel(s.y)+' review');
  h+='<div class="mbody">';
  if(A.step===0){
    const conf=myShare()<=50?agmConfidence():null;
    h+=`<div class="agm-res big ${s.res==='Relegated'?'bad':s.res?'good':''}">${s.pos}${ord(s.pos)} in ${DIVN[s.div]}${s.res?' — '+s.res.toUpperCase():''}</div>
    <div class="kv"><span>Record</span><b>W${s.w} D${s.d} L${s.l} · ${s.gf}–${s.ga}</b><span>Points</span><b>${s.pts}</b><span>${CUPNAME}</span><b>${s.cup}</b><span>Top scorer</span><b>${esc(s.top)}</b><span>Average gate</span><b>${s.att.toLocaleString()}</b><span>Season result</span><b class="${s.profit<0?'bad':'good'}">${money(s.profit)}</b><span>Objective</span><b class="${A.met?'good':'bad'}">${MANDATES.manager.obj.opts[my.lastObj.obj]} — ${A.met?'met':'missed'}</b></div>
    <p>Board mood: <b>${boardScore()}</b>/100. Supporters: <b>${Math.round(my.sh.fans)}</b>/100.</p>`;
    if(conf){ h+=`<h4>Vote of confidence in the chairman</h4><p>Holding ${myShare().toFixed(1)}%, you need the support of other shareholders.</p>${conf.rows.map(r=>`<div>${esc(pname(S.P[r.id]))} (${r.sh.toFixed(1)}%): ${r.yes?'<b class="good">supports you</b>':'<b class="bad">against</b>'}</div>`).join('')}<div class="big ${conf.pass?'good':'bad'}">${conf.yes.toFixed(1)}% — ${conf.pass?'CONFIDENCE CONFIRMED':'NO CONFIDENCE'}</div>`; if(!conf.pass){ my.gameOver={why:'The shareholders voted you out as chairman at the AGM. The '+my.dynName+' era at '+myClub().name+' is over.'}; h+=`</div><div class="mfoot"><button class="btn" data-a="gameOver">Leave the boardroom</button></div>`; openModal(h); return; } }
    h+=`</div><div class="mfoot"><button class="btn" data-a="agmStep" data-x="1">Next: dividends</button></div>`;
  }
  else if(A.step===1){
    const profit=Math.max(0,s.profit); const modest=Math.round(Math.max(profit*0.25,0)/1000)*1000; const gen=Math.round(Math.max(profit*0.6,my.cash*0.1)/1000)*1000;
    const prof=my.board.map(id=>S.P[id]).filter(p=>p&&p.amb==='profit').map(p=>pname(p));
    h+=`<p>Should the club pay a dividend to shareholders? You hold ${myShare().toFixed(1)}%. ${prof.length?esc(prof.join(', '))+' want(s) a return.':''} Money paid out cannot be spent on the club. Club cash: ${money(my.cash)}.</p>
    <button class="choice" data-a="agmDiv" data-x="0"><b>No dividend — reinvest everything</b><span>Glory-minded directors approve</span></button>
    ${modest>0&&my.cash>modest?`<button class="choice" data-a="agmDiv" data-x="${modest}"><b>Modest: ${money(modest)}</b><span>You receive ${money(modest*myShare()/100)}</span></button>`:''}
    ${gen>0&&my.cash>gen*1.5?`<button class="choice" data-a="agmDiv" data-x="${gen}"><b>Generous: ${money(gen)}</b><span>You receive ${money(gen*myShare()/100)}; fans may grumble</span></button>`:''}</div>`;
  }
  else if(A.step===2){
    const r=teamRating(myClub()); const rank=S.L[myClub().div].clubs.map(id=>teamRating(S.C[id]).overall).sort((a,b)=>b-a).indexOf(r.overall)+1;
    const m=staff('manager');
    h+=`<p>Set the manager's objective for ${seasonLabel(S.year)} in ${DIVN[myClub().div]}. The squad currently ranks <b>${rank}${ord(rank)}</b> of 16 on paper.${m?' '+esc(pname(m))+' believes in: '+MANDATES.manager.obj.opts[m.phil]+'.':''}</p>
    ${Object.entries(MANDATES.manager.obj.opts).map(([k,n])=>`<button class="choice" data-a="agmObj" data-x="${k}"><b>${n}</b><span>${k==='promotion'?'Board and fans expect a top-three finish':k==='tophalf'?'Steady progress':k==='survive'?'Low expectations, less pressure':'Youngsters get minutes; results may suffer'}</span></button>`).join('')}</div>`;
  }
  else if(A.step===3){
    const sug=agmBudgetSuggestion(UI.agmc.obj||my.man.manager.obj,UI.agmc.div||0); UI.agmc.t=UI.agmc.t??sug.t; UI.agmc.w=UI.agmc.w??sug.w;
    const fd=staff('finance');
    h+=`<p>${fd?esc(pname(fd))+' ('+MANDATES.finance.stance.opts[my.man.finance.stance]+')':'The accountants'} recommend: transfers ${money(sug.t)}, wages ${money(sug.w)}/wk. Current wage bill ${money(playerWages(myClub()))}/wk. Cash ${money(my.cash)}.</p>${sug.academyCount?`<p class="small dim">Academy: ${sug.academyCount} assessed professional candidates, ${money(sug.academyWage)}/wk combined. The recommendation allows up to ${money(Math.round(sug.reserve))}/wk for them where sustainable. Contracts are decided after you approve the wage budget.</p>`:''}
    <div class="budget"><div>Transfer budget <b>${money(UI.agmc.t)}</b></div><div class="ctl"><button class="btn xs" data-a="agmB" data-x="t" data-y="-1">−</button><button class="btn xs" data-a="agmB" data-x="t" data-y="1">+</button></div>
    <div>Wage budget <b>${money(UI.agmc.w)}/wk</b></div><div class="ctl"><button class="btn xs" data-a="agmB" data-x="w" data-y="-1">−</button><button class="btn xs" data-a="agmB" data-x="w" data-y="1">+</button></div></div>
    <p class="dim small">Budgets are not cash: overspending them drains the bank. The DoF works within them; you can still invest personal money any time.</p></div><div class="mfoot"><button class="btn" data-a="agmFinish">Close the meeting & start the season</button></div>`;
  }
  openModal(h);
}

/* ---------- menus, saving, wizard ---------- */
function showMenu(){
  const slots=[1,2,3].map(i=>{ let info='empty'; try{ const r=localStorage.getItem('nm_save_'+i); if(r){ const j=JSON.parse(r); info=j.label||'saved'; } }catch(e){} return {i,info}; });
  openModal(mhead('MENU')+`<div class="mbody"><h4>Save</h4>${slots.map(s=>`<button class="choice" data-a="saveSlot" data-x="${s.i}"><b>Slot ${s.i}</b><span>${esc(s.info)}</span></button>`).join('')}
  <h4>Load</h4>${slots.map(s=>`<button class="choice" data-a="loadSlot" data-x="${s.i}" ${s.info==='empty'?'disabled':''}><b>Slot ${s.i}</b><span>${esc(s.info)}</span></button>`).join('')}<button class="choice" data-a="loadSlot" data-x="auto"><b>Autosave</b><span>Saved every week</span></button>
  <h4>File</h4><div class="ctl"><button class="btn sm" data-a="exportSave">Export save file</button><label class="btn sm">Import<input type="file" id="impf" accept=".json" hidden></label></div>
  <h4>Settings</h4><div class="ctl"><button class="btn sm ${S.opt.quick?'':'on'}" data-a="optQuick" data-x="0">Watch matches</button><button class="btn sm ${S.opt.quick?'on':''}" data-a="optQuick" data-x="1">Results only</button></div>
  <h4>Game</h4><div class="ctl"><button class="btn sm" data-a="help">How to play</button><button class="btn sm ghost" data-a="newGame">New game</button></div></div>`);
  const f=$('#impf'); if(f) f.onchange=e=>{ const file=e.target.files[0]; if(!file) return; const rd=new FileReader(); rd.onload=()=>{ try{ loadState(JSON.parse(rd.result)); closeModal(); toast('Save imported.'); }catch(err){ toast('Could not read that file.'); } }; rd.readAsText(file); };
}
function saveLabel(){ return myClub().name+' · '+seasonLabel(S.year)+' wk '+S.week+' · '+DIVN[myClub().div]; }
function saveTo(key){ try{ const data=JSON.stringify({...S,label:saveLabel()}); localStorage.setItem(key,data); return true; }catch(e){ toast('Save failed (storage full?)'); return false; } }
function autosave(){ if(S&&S.my&&!S.my.gameOver) saveTo('nm_auto'); }
function loadState(obj){ S=obj; delete S.label; if(S.my){S.my.agenda=(S.my.agenda||[]).filter(a=>a.k!=='deptVisit');for(const m of S.my.inbox||[])if(m.tpl==='deptVisitResult'&&!m.done){m.done=true;m.chosen=m.def??1;m.result='Review withdrawn in this edition; no expenditure authorised.';}} UI.tab='office'; UI.officeMessage=null;UI.deskPage=0;UI.deskScroll=0; UI.div=null; S.opt=S.opt||{speed:3,quick:false}; migrate(); render(); }
function loadFrom(key){ try{ const r=localStorage.getItem(key); if(!r){ toast('Nothing saved there.'); return false; } loadState(JSON.parse(r)); return true; }catch(e){ toast('Load failed.'); return false; } }
function showHelp(){
  openModal(mhead('HOW TO PLAY')+`<div class="mbody help">
  <p><b>You are the chairman, not the manager.</b> You never pick the team or sign players yourself. You hire the people who do, tell them what you want, give them money, and live with the results.</p>
  <p><b>CONTINUE</b> advances one week. Matches play, staff act, the town gossips. Decisions on your Office desk have a <b>default</b> — if you ignore them, your people do the sensible thing.</p>
  <p><b>Club › Staff:</b> set each department's mandate and how much freedom they have. Heads propose projects; the manager and Director of Football can clash.</p>
  <p><b>Your Agenda:</b> your own time — court sponsors, lobby the council, woo a director, dig up dirt, mentor your heir. Success depends on your skills.</p>
  <p><b>Club › Grounds:</b> build facilities. Big stadiums need planning permission (council) and board votes (shareholders).</p>
  <p><b>Power:</b> supporters, board, council, press and sponsors all have a view of you. Keep over 50% of the shares or the AGM can remove you. Selling shares to investors brings money but costs control.</p>
  <p><b>Dynasty:</b> you age. Raise and educate heirs, arrange marriages, run family businesses, and one day hand over the club. When you die, your heir inherits.</p>
  <p><b>Money doesn't guarantee success.</b> Scouts misjudge players, good players won't join small clubs, facilities need good staff, and new signings disrupt the team.</p>
  <p><b>Growth:</b> as the club rises from Village Club to Giant, new responsibilities unlock — members, a directors' box, a Chief Executive, a feeder club, a Foundation, League politics, a Hall of Fame. Doctrines (Club › Growth) turn what you do into what the club <i>is</i>.</p>
  <p><b>People remember.</b> Sacked managers resurface at rival clubs, legends come back as coaches or mayoral candidates, and grudges outlive the chairman who caused them. Favours are owed and called in. Promises are kept — or broken.</p>
  <p><b>Power:</b> form pacts with fellow chairmen, stand for the League Council or the town hall, fend off takeover raiders.</p>
  <p><b>Dynasty:</b> each chairman pursues a life's ambition. Children have their own goals and careers; choose an inheritance law; heirs may fight over the succession. The Chronicle records the stories that unfold.</p>
  <p>Each summer's <b>AGM</b> sets budgets, dividends and the season objective. Progress autosaves every week; use the menu (☰) to save slots or export a file.</p></div>`);
}

/* ---------- action dispatch ---------- */
const ACT={
 tab:d=>{ UI.tab=d.x; UI.officeMessage=null; window.scrollTo(0,0); render(); },
 sub:d=>{ UI.tab=d.x; UI.sub[d.x]=d.y; window.scrollTo(0,0); closeModal(); render(); },
 div:d=>{ UI.div=+d.x; render(); },
 close:()=>{ closeModal(); if(!S||!S.my){ titleScreen(); return; } render(); },
 advance:()=>doAdvance(),
 dressing:()=>{ const my=S.my, o=owner(), m=staff('manager'); my.dressing=true; my.dressingDone=true; my.dressingFx=(o.sk.cha-9)*0.3+gauss()*0.8-(m&&m.traits.includes('Proud')?0.6:0); toast('You will speak to the players before kick-off.'); render(); },
 agendaPick:()=>agendaPicker(),
 agendaGo:d=>{ const k=d.x; const tgt=k==='mentor'?currentHeir().id:null; if(!startAgenda(k,tgt)) toast('Your agenda is full.'); closeModal(); render(); },
 dropAgenda:d=>{ S.my.agenda=S.my.agenda.filter(a=>a.id!==d.x); render(); },
 opp:d=>showOpp(d.x), oppYes:d=>{ UI.vote=null; takeOpp(d.x); if(!UI.vote) closeModal(); render(); }, oppNo:d=>{ S.my.opps=S.my.opps.filter(o=>o.id!==d.x); closeModal(); render(); },
 paper:d=>showPaper(+d.x), msg:d=>showMsg(d.x), inbox:()=>showInbox(),
 choose:d=>{ resolveMsg(d.x,+d.y); UI.deskPage=0;UI.deskScroll=0;showMsg(d.x); },
 deskBack:()=>{const id=UI.officeMessage;UI.officeMessage=null;render();window.scrollTo(0,UI.deskScroll);const row=Array.from(document.querySelectorAll('#main [data-a="msg"]')).find(e=>e.dataset.x===id);if(row)row.focus({preventScroll:true});},
 deskPage:d=>{UI.deskPage=Math.max(0,+d.x||0);render();const desk=Array.from(document.querySelectorAll('#main h3')).find(e=>e.textContent==='YOUR DESK');if(desk)desk.scrollIntoView({block:'start'});},
 person:d=>showPerson(d.x), pact:d=>personAct(d.x,d.y),
 sackDo:d=>{ sackStaff(d.x); closeModal(); UI.tab='club'; UI.sub.club='staff'; render(); },
 buySh:d=>{ const [pct,price,hook]=d.y.split('|'); const id=d.x; const my=S.my; if(my.wealth<+price){ toast('Not enough personal wealth.'); return; } wealth(-price); my.shares[id]-=+pct; my.shares[my.owner]+=+pct; if(my.shares[id]<=0.01){ delete my.shares[id]; } if(hook){ my.hooks=my.hooks.filter(x=>x!==id); addMem(S.P[id],-35,'Forced to sell to the chairman'); my.secrets++; } else addMem(S.P[id],3,'Fair deal on shares'); addTimeline('Bought '+pct+'% of the club from '+pname(S.P[id])+'.'); closeModal(); toast('You now hold '+myShare().toFixed(1)+'%.'); render(); },
 player:d=>showPlayer(d.x), club:d=>showClub(d.x),
 pflag:d=>{ const p=S.PL[d.x]; p.flag=d.y||null; const dof=staff('dof'); if(d.y==='list'&&dof&&p.ab>avg(squadPlayers(myClub()),q=>q.ab)+5) addMem(dof,-2,'Told to sell a key player'); showPlayer(d.x); render(); },
 encourage:d=>{ const p=S.PL[d.x]; p.enc=S.t+8; const ok=chaCheck(0.6); p.mor=clamp(p.mor+(ok?12:-3),0,100); if(p.flag==='unhappy'&&ok){ p.flag=null; } const m=staff('manager'); if(m&&m.traits.includes('Proud')) addMem(m,-2,'Chairman talking to my players',true); toast(ok?'He appreciated that.':'It came across as awkward.'); showPlayer(d.x); render(); },
 mandate:(d,el)=>{ S.my.man[d.x][d.y]=el.value; const s=staff(d.x); if(s){ const ph=PHIL[d.x]; if(ph.key===d.y) addMem(s,el.value===s.phil?4:-4,el.value===s.phil?'Mandate matches my beliefs':'Mandate goes against my beliefs'); } slog(d.x,'New mandate: '+MANDATES[d.x][d.y].label+' → '+MANDATES[d.x][d.y].opts[el.value]+'.'); render(); },
 auto:d=>{ S.my.auto[d.x]=d.y; const s=staff(d.x); if(s&&d.y==='consult'&&(s.traits.includes('Proud')||s.skill>=15)) addMem(s,-3,'Chairman wants to approve everything',true); if(s&&d.y==='free') addMem(s,2,'Trusted with a free hand',true); render(); },
 hc:d=>{ const r=d.x; S.my.hc[r]=clamp(S.my.hc[r]+(+d.y),1,3); const s=staff(r); if(s) addMem(s,+d.y>0?5:-6,+d.y>0?'Department expanded':'Department cut'); slog(r,+d.y>0?'Department expanded.':'Department downsized.'); render(); },
 hire:d=>showHire(d.x),
 hireDo:d=>{ const p=S.P[d.x]; if(staff(d.y)) sackStaff(d.y); appointStaff(d.y,d.x); slog(d.y,pname(p)+' appointed as '+ROLEN[d.y]+'.'); if(d.y==='manager'){ wire(3,myClub().name+' appoint '+pname(p),'New manager.'); addTimeline('Appointed '+pname(p)+' as manager.'); } S.my.cands=null; closeModal(); render(); },
 build:d=>{ if(d.x==='stadium'&&S.my.unl.members&&!d.y&&myClub().fac.stadium>=3){ referendumModal(d.x); return; } const k=d.x, c=myClub(), lvl=c.fac[k]+1, cost=projectCost(k,lvl); if(needsBoard(cost)) openVote({kind:'spend',need:0.5,cost,title:'Build '+FAC[k].n+' level '+lvl+' ('+money(cost)+')',act:'project',ctx:{fac:k},community:k==='academy'}); else confirmBox('Build '+FAC[k].n+' level '+lvl+'?','Cost '+money(cost)+' paid in weekly instalments over '+FAC[k].wk[lvl]+' weeks ('+money(cost/FAC[k].wk[lvl])+'/wk). Upkeep rises afterwards.','buildDo',k,'','Build'); },
 buildDo:d=>{ startProject(d.x); closeModal(); render(); },
 planning:d=>{ applyPlanning(d.x); toast('Application submitted. Decision in 6 weeks.'); render(); },
 voteCall:()=>{ const v=UI.vote; UI.vote=null; if(!v) return; const ok=execVote(v); closeModal(); toast(ok?'Motion carried.':'Motion defeated.'); render(); },
 voteHook:d=>{ UI.vote.forced.push(d.x); openVote(UI.vote); },
 inject:()=>{ const w=S.my.wealth; const amts=[25000,100000,250000,1000000,5000000].filter(a=>a<=w); openModal(mhead('INVEST IN THE CLUB','Personal wealth: '+money(w))+`<div class="mbody"><p>Money moves from your fortune to the club's bank as an owner loan. It can be repaid later if the club can afford it.</p>${amts.map(a=>`<button class="choice" data-a="injectDo" data-x="${a}"><b>${money(a)}</b></button>`).join('')||'<p class="dim">You have nothing to spare.</p>'}</div>`); },
 injectDo:d=>{ const a=+d.x; wealth(-a); book('Owner investment',a); S.my.ownerLoan=(S.my.ownerLoan||0)+a; for(const id of S.my.board){ const p=S.P[id]; if(p&&p.amb==='glory') addMem(p,3,'Chairman puts money in',true); } idnAdd('ambition',Math.min(5,a/100000)); closeModal(); toast(money(a)+' invested.'); render(); },
 withdraw:()=>{ const max=Math.min(S.my.ownerLoan||0,Math.max(0,S.my.cash)); const amts=[25000,100000,250000,1000000].filter(a=>a<=max); openModal(mhead('REPAY OWNER LOAN','Outstanding: '+money(S.my.ownerLoan||0))+`<div class="mbody">${amts.map(a=>`<button class="choice" data-a="withdrawDo" data-x="${a}"><b>${money(a)}</b><span>Club cash → your wealth</span></button>`).join('')||'<p class="dim">The club cannot afford repayments.</p>'}</div>`); },
 withdrawDo:d=>{ const a=+d.x; book('Owner loan repaid',-a); wealth(a); S.my.ownerLoan-=a; fans(-1); closeModal(); render(); },
 budgetEdit:()=>{ UI.bud={t:S.my.budget.transfer,w:S.my.budget.wage}; budgetModal(); },
 budB:d=>{ const st=d.x==='t'?Math.max(5000,Math.round(UI.bud.t*0.15/5000)*5000||5000):Math.max(100,Math.round(UI.bud.w*0.08/100)*100); UI.bud[d.x]=Math.max(0,UI.bud[d.x]+st*(+d.y)); budgetModal(); },
 budSave:()=>{ const my=S.my; my.budget.transfer=Math.max(UI.bud.t,my.spentT); my.budget.wage=UI.bud.w; const fd=staff('finance'); if(fd&&my.man.finance.stance==='prudent'&&UI.bud.t>my.cash*0.5) addMem(fd,-3,'Reckless budgeting',true); closeModal(); render(); },
 askLoan:()=>{ const debt=sum(S.my.loans,l=>l.bal); if(debt>annualRevenue()*0.8){ toast('The bank will not lend more.'); return; } addOpp('loan',{}); showOpp(S.my.opps[0].id); },
 avote:d=>{ S.assembly.myVote=d.x===''?null:d.x==='1'; render(); },
 edu:(d,el)=>{ S.P[d.x].edu=el.value||null; render(); },
 setHeir:d=>{ S.my.heir=d.x; const p=S.P[d.x]; addMem(p,15,'Named as heir'); for(const id of familyIds()) if(id!==d.x&&S.P[id].sk&&age(S.P[id])>=14) addMem(S.P[id],-8,'Passed over as heir'); toast(p.fn+' is now your heir.'); render(); },
 nepo:d=>{ const p=S.P[d.x]; openModal(mhead('A JOB FOR '+esc(p.fn.toUpperCase()),'Nepotism has a price')+`<div class="mbody"><p>Appointing family puts loyalty above merit. Directors and staff will notice; ${esc(p.fn)} will love it.</p>${roles().filter(r=>r!=='manager').map(r=>`<button class="choice" data-a="nepoDo" data-x="${d.x}" data-y="${r}"><b>${ROLEN[r]}</b><span>Would have skill ~${nepoSkill(p,r)} (current: ${staff(r)?staff(r).skill:'vacant'})</span></button>`).join('')}</div>`); },
 nepoDo:d=>{ const p=S.P[d.x], r=d.y; if(staff(r)) sackStaff(r); p.skill=nepoSkill(p,r); p.phil=pick(PHIL[r].opts); p.wage=staffWage(p.skill,r); const keepFam=p.fam; appointStaff(r,p.id); p.fam=keepFam; p.title=ROLEN[r]; addMem(p,15,'Given a job at the club'); for(const id of S.my.board) addMem(S.P[id],-5,'Nepotism'); addTimeline(pname(p)+' appointed '+ROLEN[r]+'.'); closeModal(); render(); },
 abdicate:()=>{ const h=currentHeir(); confirmBox('Hand over to '+esc(pname(h))+'?',esc(pname(h))+' becomes chairman and inherits your shares. You retire as Chairman Emeritus. This cannot be undone.','abdicateDo','','','Abdicate'); },
 abdicateDo:()=>{ succession('abdicate'); closeModal(); render(); },
 life:(d,el)=>{ S.my.lifestyle=el.value; render(); },
 bizUp:d=>{ const b=S.my.biz.find(x=>x.id===d.x); const c=bizUpgradeCost(b); if(S.my.wealth<c){ toast('Not enough wealth.'); return; } wealth(-c); b.lvl++; toast(b.name+' expanded.'); render(); },
 bizSell:d=>{ const b=S.my.biz.find(x=>x.id===d.x); confirmBox('Sell '+esc(b.name)+'?','You will receive '+money(bizValue(b))+'.','bizSellDo',d.x,'','Sell'); },
 bizSellDo:d=>{ const b=S.my.biz.find(x=>x.id===d.x); wealth(bizValue(b)); S.my.biz=S.my.biz.filter(x=>x!==b); closeModal(); render(); },
 menu:()=>showMenu(), help:()=>showHelp(),
 saveSlot:d=>{ if(saveTo('nm_save_'+d.x)) toast('Saved to slot '+d.x+'.'); showMenu(); },
 loadSlot:d=>{ if(loadFrom(d.x==='auto'?'nm_auto':'nm_save_'+d.x)){ closeModal(); toast('Loaded.'); } },
 exportSave:()=>{ const blob=new Blob([JSON.stringify(S)],{type:'application/json'}); const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='northmarch-'+myClub().short+'-'+S.year+'.json'; a.click(); },
 optQuick:d=>{ S.opt.quick=d.x==='1'; showMenu(); },
 newGame:()=>{ closeModal(); startWizard(); },
 mspeed:d=>setMatchSpeed(+d.x), mskip:()=>finishMatch(),
 matchDone:()=>{ closeModal(); render(); postAdvance(); },
 agmStep:d=>{ S.my.agm.step=+d.x; showAGM(); },
 agmDiv:d=>{ UI.agmc={div:+d.x}; S.my.agm.step=2; showAGM(); },
 agmObj:d=>{ UI.agmc.obj=d.x; S.my.agm.step=3; showAGM(); },
 agmB:d=>{ const k=d.x; const st=k==='t'?Math.max(5000,Math.round((UI.agmc.t||20000)*0.15/5000)*5000):Math.max(100,Math.round(UI.agmc.w*0.08/100)*100); UI.agmc[k]=Math.max(0,UI.agmc[k]+st*(+d.y)); showAGM(); },
 agmFinish:()=>{ finishAGM(UI.agmc); UI.agmc=null; closeModal(); render(); postAdvance(); },
 gameOver:()=>showGameOver(),
 wz:d=>wizardAct(d)
};
function nepoSkill(p,r){ const s=p.sk; const v={ceo:s.biz*0.5+s.cun*0.25+s.cha*0.25,dof:s.foot*0.6+s.cun*0.4,youth:s.foot*0.6+s.cha*0.4,commercial:s.biz*0.5+s.cha*0.5,finance:s.biz*0.7+s.cun*0.3,manager:s.foot}[r]; return clamp(Math.round(v),1,20); }
function budgetModal(){ openModal(mhead('ADJUST BUDGETS')+`<div class="mbody"><div class="budget"><div>Transfer budget <b>${money(UI.bud.t)}</b> <span class="dim small">(spent ${money(S.my.spentT)})</span></div><div class="ctl"><button class="btn xs" data-a="budB" data-x="t" data-y="-1">−</button><button class="btn xs" data-a="budB" data-x="t" data-y="1">+</button></div><div>Wage budget <b>${money(UI.bud.w)}/wk</b> <span class="dim small">(now ${money(playerWages(myClub()))})</span></div><div class="ctl"><button class="btn xs" data-a="budB" data-x="w" data-y="-1">−</button><button class="btn xs" data-a="budB" data-x="w" data-y="1">+</button></div></div><p class="dim small">Cash: ${money(S.my.cash)}. Typical week: ${money(projectedWeekly())}.</p></div><div class="mfoot"><button class="btn ghost" data-a="close">Cancel</button><button class="btn" data-a="budSave">Save</button></div>`); }

function doAdvance(){
  if(S.my.gameOver){ showGameOver(); return; }
  if(S.my.pending.includes('agm')){ showAGM(); return; }
  UI.tab='office';UI.officeMessage=null;UI.deskPage=0;UI.deskScroll=0;
  try{ advance(); }catch(e){ console.error(e); toast('Error: '+e.message); }
  autosave();
  render(); window.scrollTo(0,0);
  if(S.lastMatch&&S.lastMatch.ev&&!S.opt.quick){ openMatch(S.lastMatch); return; }
  if(S.lastMatch&&S.lastMatch.ev&&S.opt.quick){ const m=S.lastMatch; toast(S.C[m.h].short+' '+m.hg+'–'+m.ag+' '+S.C[m.a].short); }
  postAdvance();
}
function postAdvance(){
  if(S.my.gameOver){ showGameOver(); return; }
  if(S.my.pending.includes('agm')){ showAGM(); return; }
  // New correspondence stays on the Office desk; reading it is the player's choice.
}
function showGameOver(){
  const my=S.my;
  openModal(`<div class="go-screen"><div class="mt">THE END</div><p>${esc(my.gameOver.why)}</p><div class="kv"><span>Seasons</span><b>${my.hist.seasons.length}</b><span>Trophies</span><b>${my.hist.trophies.length}</b><span>Generations</span><b>${my.gen}</b><span>Prestige</span><b>${my.prestige}</b></div><button class="btn" data-a="newGame">Begin a new story</button> <button class="btn ghost" data-a="loadSlot" data-x="auto">Load autosave</button></div>`);
}

/* ---------- event wiring ---------- */
document.addEventListener('click',e=>{ const el=e.target.closest('[data-a]'); if(!el||el.tagName==='SELECT') return; if(el.disabled) return; const f=ACT[el.dataset.a]; if(f){ e.preventDefault(); f(el.dataset,el); } });
document.addEventListener('change',e=>{ const el=e.target; if(el.tagName==='SELECT'&&el.dataset.a&&ACT[el.dataset.a]) ACT[el.dataset.a](el.dataset,el); });
document.addEventListener('keydown',e=>{
 const m=$('#modal');if(!m.classList.contains('open'))return;
 if(e.key==='Escape'&&m.classList.contains('office-modal')){e.preventDefault();ACT.close();return;}
 if(e.key!=='Tab')return;
 const items=Array.from(m.querySelectorAll('button:not([disabled]),input:not([disabled]),select:not([disabled]),a[href],[tabindex="0"]')).filter(el=>el.getClientRects().length);
 const first=items[0],last=items[items.length-1];
 if(!first){e.preventDefault();return;}
 if(e.shiftKey&&(document.activeElement===first||document.activeElement===m.querySelector('.mbox'))){e.preventDefault();last.focus();}
 else if(!e.shiftKey&&(document.activeElement===last||document.activeElement===m.querySelector('.mbox'))){e.preventDefault();first.focus();}
});
ACT.officeReport=d=>officeReport(d.x);
