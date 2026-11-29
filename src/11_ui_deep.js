/* ================= UI FOR NORTHMARCH II ================= */
function officeDeep(){
 const my=S.my,a=my.amb&&AMBS[my.amb.k],prom=my.promises.filter(p=>!p.done).sort((a,b)=>a.by-b.by),th=my.threads.filter(t=>t.open).sort((x,y)=>(y.upd||0)-(x.upd||0)).slice(0,4);
 let h='';
 if(a)h+='<div class="office-ambition small"><span class="dim">Life ambition</span> · <b>'+esc(a.n)+'</b><div>'+esc(a.d)+'</div><div class="dim">Prestige +'+a.pr+' · since '+my.amb.y+'</div></div>';
 if(prom.length){const p=prom[0];h+='<div class="office-ambition small"><b>Next promise</b><div>'+esc(p.txt)+'</div><div class="dim">'+(p.to==='fans'?'Supporters':S.P[p.to]?esc(pname(S.P[p.to])):'Club')+' · by '+seasonLabel(p.by)+'</div></div>';}
 if(th.length){const t=th[0];h+='<div class="office-ambition small"><b>'+esc(t.title)+'</b><div class="dim">'+esc((t.notes[t.notes.length-1]||{}).t||'')+'</div></div>';}
 if(prom.length||th.length)h+=officeButton('sub','Chronicle · '+prom.length+' promises, '+my.threads.filter(t=>t.open).length+' stories','dyn','chron');
 return h;
}
function boxSelect(nm,home,opp){
  if(!S.my.unl.box||!home) return '';
  const opts=boxOptions(opp); const g=S.my.boxGuest||'';
  const selected=opts.find(o=>o.id===g);
  return '<div class="office-guest small"><span class="dim">Directors\' box</span> · '+esc(selected?selected.l:'No guest invited')+officeButton('boxGuestPick','Invite guest')+'</div>';
}
function vGrowth(){
  const my=S.my, c=myClub(); const sc=statureScore(), t=tierOf(sc); const nx=TIERS[t+1];
  let h=sec('STATURE',`<div class="big">${TIERS[t].n}</div><div>${bar(nx?sc-TIERS[t].min:1,nx?nx.min-TIERS[t].min:1,'g')} <span class="small">${sc}${nx?' / '+nx.min+' for '+nx.n:''}</span></div><div class="small dim">Stature grows with division, reputation, stadium, trophies, history and members. Each step brings new responsibilities.</div>
  <div class="ladder">${TIERS.map((T,i)=>`<div class="${i<=my.tier?'on':''}"><b>${T.n}</b>${T.unl.length?'<span class="small"> · '+T.unl.map(k=>UNLOCKS[k].n).join(', ')+'</span>':''}</div>`).join('')}</div>`);
  // doctrines
  h+=sec('CLUB DOCTRINES',`<div class="small dim">What the club stands for. Doctrines grow out of what you actually do (identity ≥35) and you can hold two. They bring real strengths — and real obligations.</div>`+Object.entries(DOCTRINES).map(([k,D])=>{ const v=Math.round(my.idn[D.idn]||0); const on=hasDoc(k); return `<div class="doc ${on?'on':''}"><b>${D.n}</b> ${on?'<span class="tag t-heir">ADOPTED</span>':''}<div>${bar(v,100,v>=35?'g':'')} <span class="small">${v}/35</span></div><div class="small good">+ ${esc(D.pro)}</div><div class="small bad">− ${esc(D.con)}</div>${on?`<button class="btn xs ghost" data-a="abandonDoc" data-x="${k}">Abandon</button>`:canAdopt(k)?`<button class="btn xs" data-a="adoptDoc" data-x="${k}">Adopt</button>`:''}</div>`; }).join(''));
  if(my.unl.members) h+=sec('MEMBERSHIP',`<div class="kv"><span>Members</span><b>${(my.members||0).toLocaleString()}</b><span>Income</span><b>${money((my.members||0)*[60,45,30,20][c.div]/46)}/wk</b></div><div class="small dim">Members follow attendance and mood. Before big stadium decisions or naming deals you may consult them.</div>`);
  if(my.unl.feeder){ const fc=my.feeder&&S.C[my.feeder.club]; const opts=Object.values(S.C).filter(x=>!x.mine&&x.div>=Math.max(c.div,2)&&x.id!==c.rival).sort((a,b)=>a.name.localeCompare(b.name));
    h+=sec('FEEDER CLUB',`${fc?`<div>Partner: ${cl(fc.id,16)} <span class="dim small">since ${my.feeder.since}</span></div>`:'<div class="dim">No partner yet.</div>'}<label class="sel"><span>${fc?'Change partner':'Choose partner'}</span><select data-a="feederSet"><option value="">—</option>${opts.map(o=>`<option value="${o.id}">${esc(o.name)} (${DIVN[o.div].replace('Division ','D')})</option>`).join('')}</select></label><div class="small dim">${money(20000*planScale())}/season. Young squad players develop as if playing; first refusal on their best prospect each summer; their chairman owes us.</div>`); }
  if(my.unl.foundation) h+=sec('CLUB FOUNDATION',`<div>${my.foundation?'<b class="good">Active</b>':'<span class="dim">Inactive</span>'} · ${money(1500*planScale())}/wk</div><div class="small dim">Schools, hospitals, food banks. Council and fans warm slowly; old scandals fade.</div><button class="btn sm" data-a="foundation">${my.foundation?'Wind it down':'Launch the Foundation'}</button>`);
  h+=sec('THE GROUND',`<div class="big">${esc(my.stadName)}</div><div class="small">${facCap(c).toLocaleString()} capacity${my.naming?` · naming deal ${money(my.naming.wk)}/wk until ${seasonLabel(S.year+Math.ceil((my.naming.until-S.t)/46)-1)}`:''}${my.stadOrig&&my.stadOrig!==my.stadName?' · once '+esc(my.stadOrig):''}</div>`);
  if(my.unl.hof){ const el=Object.entries(my.legends).filter(([id,L])=>(L.apps>=150||L.gls>=60)&&!my.hof.some(h=>h.id===id)).sort((a,b)=>b[1].apps-a[1].apps).slice(0,6);
    h+=sec('HALL OF FAME',(my.hof.map(x=>`<div>★ ${esc(x.n)} <span class="dim small">${x.apps} apps, ${x.gls} gls · inducted ${x.y}</span></div>`).join('')||'<div class="dim">Empty so far.</div>')+(el.length?`<h4 class="h4">Eligible</h4>`+el.map(([id,L])=>`<div class="row"><span class="grow">${esc(L.n)} <span class="dim small">${L.apps} apps · ${L.gls} gls</span></span><button class="btn xs" data-a="hof" data-x="${id}">Induct (${money(10000*planScale())})</button></div>`).join(''):'')); }
  if(my.breakaway) h+=sec('THE SUPER LEAGUE','<div class="warn">We are part of the breakaway. TV money ×2.5 — for as long as it lasts.</div>');
  return h;
}
function vPolitics2(){
  const my=S.my, C=S.council; let h='';
  if(C){ const me=C.seats.includes(my.club);
    h+=sec('LEAGUE COUNCIL',`<div class="small dim">Five councillors set the Assembly agenda; the President shares out TV money. Next election: ${seasonLabel(C.next)}, week 8.${my.unl.council?'':' You must lead an Established Club to stand.'}</div>${C.seats.map(id=>`<div class="row">${badge(S.C[id],16)} <span class="grow">${esc(S.C[id].name)}${id===C.president?' <span class="tag t-heir">PRESIDENT</span>':''}${S.C[id].mine?' <b class="hi">(us)</b>':''}</span></div>`).join('')}${C.run?'<div class="good small">You are standing at the next election. Campaign through your Agenda.</div>':''}${me?'<div class="good small">You sit on the council.</div>':''}<div class="small">TV deal: <b>${({top:'Top-heavy',balanced:'Balanced',solidarity:'Solidarity'})[S.rules.tvDist||'balanced']}</b></div>`); }
  h+=sec('ALLIANCES',(my.pacts.map(id=>{ const p=S.P[id]; if(!p) return ''; return `<div class="row click" data-a="person" data-x="${id}">${face(p,26)}<span class="grow">${esc(pname(p))} <span class="dim small">${p.club&&S.C[p.club]?esc(S.C[p.club].name):''}</span></span><span class="small ${opCls(opinion(p))}">${opWord(opinion(p))}</span></div>`; }).join('')||'<div class="dim">No pacts. Propose one from a chairman\'s profile (needs a warm relationship or a favour owed).</div>'));
  const fv=Object.entries(my.fav).filter(([id])=>S.P[id]), ow=Object.entries(my.owe).filter(([id])=>S.P[id]);
  h+=sec('FAVOURS',`<h4 class="h4">Owed to you</h4>${fv.map(([id,n])=>`<div class="small click" data-a="person" data-x="${id}">${esc(pname(S.P[id]))} <b class="good">×${n}</b> <span class="dim">${esc(S.P[id].title||'')}</span></div>`).join('')||'<div class="small dim">Nobody. Help people and they will owe you.</div>'}<h4 class="h4">You owe</h4>${ow.map(([id,n])=>`<div class="small click" data-a="person" data-x="${id}">${esc(pname(S.P[id]))} <b class="bad">×${n}</b> <span class="dim">${esc((my.oweWhy||{})[id]||'')}</span></div>`).join('')||'<div class="small dim">Nobody. Debts get called in, sooner or later.</div>'}<div class="small dim">Favours can swing board votes, planning committees, Assembly and council elections.</div>`);
  if(my.raider){ const R=S.P[my.raider.pid]; h+=sec('TAKEOVER THREAT',`<div class="bad">${esc(pname(R))} holds ${(my.shares[R.id]||0).toFixed(1)}% and is buying. You hold ${myShare().toFixed(1)}%.</div><div class="small dim">Directors who like you, or owe you a favour, will not sell to them.</div>`); }
  return h;
}
function personDeep(p,me){
  const my=S.my; let h='';
  const f=my.fav[p.id]||0, o=my.owe[p.id]||0;
  if(!me&&(f||o||my.pacts.includes(p.id))) h+=`<div class="small">${f?`<b class="good">Owes you ${f} favour${f>1?'s':''}</b> `:''}${o?`<b class="bad">You owe them ${o}</b> `:''}${my.pacts.includes(p.id)?'<span class="tag t-heir">ALLY</span>':''}</div>`;
  if(p.goal||p.office||p.career) h+=`<div class="small">${p.goal?GOALN[p.goal]:''}${p.career?' · '+CAREERN[p.career]+' career (level '+(p.cl||0)+')':''}${p.office?' · '+esc(p.office):''}</div>`;
  if(p.hist&&p.hist.length) h+=`<h4>Life story</h4><div class="mems">${p.hist.slice().reverse().slice(0,10).map(x=>`<div><span>${esc(x.t)}</span><b class="dim">${x.y}</b></div>`).join('')}</div>`;
  return h;
}
function famLine(p){ const my=S.my; const bits=[]; if(p.goal) bits.push(GOALN[p.goal]); if(p.career) bits.push(CAREERN[p.career]+(p.office?': '+p.office:'')); if(my.shares[p.id]) bits.push('holds '+my.shares[p.id].toFixed(1)+'%'); if(p.defected) bits.push('<span class="bad">estranged</span>'); return bits.length?`<div class="small dim">${bits.map(b=>b.startsWith('<')?b:esc(b)).join(' · ')}</div>`:''; }
function familySuccessionPanel(){
  const my=S.my; const lg=my.legit==null?70:my.legit;
  return sec('SUCCESSION',`<label class="sel"><span>Inheritance law</span><select data-a="law">${Object.entries(LAWN).map(([k,n])=>`<option value="${k}" ${my.law===k?'selected':''}>${n.split(' — ')[0]}</option>`).join('')}</select></label><div class="small dim">${LAWN[my.law]}</div><div>Legitimacy ${bar(lg,100,lg<45?'r':lg>70?'g':'')} ${lg}</div><div class="small dim">How firmly the boardroom accepts the current chairman. Low legitimacy invites challenges; it grows each season you survive.</div>`);
}
function bizMgrSel(b){ const fam=familyIds().map(id=>S.P[id]).filter(p=>p.sk&&age(p)>=18); if(!fam.length) return ''; return `<label class="sel"><span>Run by</span><select data-a="bizMgr" data-x="${b.id}"><option value="">A hired manager</option>${fam.map(p=>`<option value="${p.id}" ${b.mgr===p.id?'selected':''}>${esc(pname(p))} (Bus ${Math.floor(p.sk.biz)})</option>`).join('')}</select></label>`; }
function vChronicle(){
  const my=S.my; let h='';
  const open=my.threads.filter(t=>t.open), shut=my.threads.filter(t=>!t.open);
  const th=t=>`<div class="thr"><b>${esc(t.title)}</b> <span class="dim small">${t.y}${t.open?'–':'–'+t.end}</span>${t.notes.slice(-5).map(n=>`<div class="small">· <span class="dim">${n.y}</span> ${esc(n.t)}</div>`).join('')}</div>`;
  h+=sec('ONGOING STORIES',open.map(th).join('')||'<div class="dim">Nothing unresolved — for now.</div>');
  const pr=my.promises;
  if(pr.length) h+=sec('PROMISES',pr.slice().reverse().map(p=>`<div class="small">${p.done?(p.kept?'<b class="good">KEPT</b>':'<b class="bad">BROKEN</b>'):'<b class="warn">OPEN</b>'} ${esc(p.txt)} <span class="dim">— ${p.to==='fans'?'supporters':esc(pname(S.P[p.to]))}, ${p.made}</span></div>`).join(''));
  if(my.ambDone.length) h+=sec('AMBITIONS FULFILLED',my.ambDone.map(a=>`<div>★ ${esc(AMBS[a.k]?AMBS[a.k].n:a.k)} <span class="dim small">${esc(a.who)}, ${a.y}</span></div>`).join(''));
  if(shut.length) h+=sec('CLOSED CHAPTERS',shut.slice(0,25).map(th).join(''));
  return h;
}
function referendumModal(k){
  openModal(mhead('ASK THE MEMBERS?',(S.my.members||0).toLocaleString()+' members')+`<div class="mbody"><p>A stadium expansion changes the club for generations. You can put it to the members first. If they vote yes, the fans are with you. If they vote no, overruling them will cost you dearly.</p><button class="choice" data-a="refConsult" data-x="${k}"><b>Hold a members' referendum</b><span>Likely yes if the mood is good (${Math.round(clamp(0.4+S.my.sh.fans/150+(hasDoc('community')?0.15:0),0.1,0.95)*100)}%)</span></button><button class="choice" data-a="refSkip" data-x="${k}"><b>Proceed without asking</b><span>Fans grumble${hasDoc('community')?' — and a community club should know better':''}</span></button></div>`);
}
Object.assign(ACT,{
 boxGuest:(d,el)=>{ S.my.boxGuest=el.value||null; autosave(); toast(el.value?'Invitation sent.':'No guest.'); },
 boxGuestPick:()=>{
  const nm=nextMatch();if(!nm||nm.h!==S.my.club)return;
  const opts=[{id:'',l:'No guest'},...boxOptions(S.C[nm.a])];
  openModal(mhead('DIRECTORS\' BOX','Choose your guest for '+esc(S.C[nm.a].name))+ '<div class="mbody">'+opts.map(o=>'<button class="choice '+((S.my.boxGuest||'')===o.id?'sel':'')+'" data-a="boxGuestChoose" data-x="'+esc(o.id)+'" aria-pressed="'+((S.my.boxGuest||'')===o.id)+'"><b>'+esc(o.l)+'</b></button>').join('')+'</div>','office-modal');
 },
 boxGuestChoose:d=>{
  const nm=nextMatch();if(!nm||nm.h!==S.my.club||!S.my.unl.box)return;
  if(d.x&&!boxOptions(S.C[nm.a]).some(o=>o.id===d.x))return;
  ACT.boxGuest(d,{value:d.x});
  if(nm.w===S.week){closeModal();render();}else{render();officeReport('match');}
 },
 feederSet:(d,el)=>{ if(!el.value) return; setFeeder(el.value); toast('Partnership agreed.'); render(); },
 foundation:()=>{ const my=S.my; my.foundation=!my.foundation; if(my.foundation){ addTimeline('Launched the '+myClub().name+' Foundation.'); thread('foundation','The Foundation','Launched.'); } else { fans(-3); council(-4); closeThread('foundation','Wound down.'); } render(); },
 adoptDoc:d=>{ adoptDoc(d.x); render(); }, abandonDoc:d=>{ confirmBox('Abandon '+DOCTRINES[d.x].n+'?','The supporters will feel betrayed (fans −6) and the identity it grew from will weaken.','abandonDo',d.x,'','Abandon'); },
 abandonDo:d=>{ abandonDoc(d.x); closeModal(); render(); },
 hof:d=>{ inductHof(d.x); render(); },
 giftSh:d=>{ const id=d.x||d.y; giftShares(id,5); toast('5% gifted.'); if($('#modal').className.includes('open')) showPerson(id); render(); },
 law:(d,el)=>{ const my=S.my, v=el.value, o=owner(); if(v===my.law) return; my.law=v; const kids=(o.kids||[]).map(id=>S.P[id]).filter(p=>p&&p.alive&&age(p)>=14).sort((a,b)=>a.born-b.born); const h=currentHeir();
   kids.forEach((k,i)=>{ if(v==='partition') addMem(k,k===h?-4:8,'The new inheritance law'); else if(v==='primogeniture') addMem(k,i===0?12:-6,'The new inheritance law'); });
   addTimeline('Changed the family inheritance law: '+LAWN[v].split(' — ')[0]+'.'); render(); },
 bizMgr:(d,el)=>{ const b=S.my.biz.find(x=>x.id===d.x); if(!b) return; b.mgr=el.value||null; if(el.value) addMem(S.P[el.value],6,'Trusted with the family business'); render(); },
 planFav:d=>{ const a=S.my.planning.find(x=>x.fac===d.x); if(a&&useFav(S.my.town.mayor)){ a.fav=true; toast('The mayor will lean on the committee.'); } render(); },
 voteFav:d=>{ UI.vote.favs=UI.vote.favs||[]; if(!UI.vote.favs.includes(d.x)) UI.vote.favs.push(d.x); openVote(UI.vote); },
 refConsult:d=>{ const my=S.my; const ok=rnd()<clamp(0.4+my.sh.fans/150+(hasDoc('community')?0.15:0),0.1,0.95); if(ok){ fans(5); addTimeline('Members backed the stadium expansion in a referendum.'); closeModal(); toast('The members voted YES.'); ACT.build({x:d.x,y:'1'}); } else openModal(mhead('THE MEMBERS SAID NO')+`<div class="mbody"><p>The members rejected the expansion.</p><button class="choice" data-a="refOverride" data-x="${d.x}"><b>Build it anyway</b><span>Fans −12; the Trust will never forget</span></button><button class="choice" data-a="close"><b>Respect the vote</b><span>Fans +4</span></button></div>`); if(!ok) fans(4); },
 refSkip:d=>{ fans(hasDoc('community')?-5:-2); closeModal(); ACT.build({x:d.x,y:'1'}); },
 refOverride:d=>{ fans(-16); addPerm(trustP(),-20,'Overruled the members'); thread('members','Overruling the members','The chairman ignored a members\' referendum on the stadium.'); closeModal(); ACT.build({x:d.x,y:'1'}); }
});
