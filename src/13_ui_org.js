/* ================= UI: THE LIVING ORGANISATION ================= */
const DEPT_EXTRA={ceo:{n:'Executive',head:'Chief Executive',resp:'Coordinates the departments, settles disputes and handles routine decisions so the chairman does not have to.',order:[]}};
function DD(k){ return DEPTS[k]||DEPT_EXTRA[k]; }
function orgKeys(){ const ks=Object.keys(DEPTS); if(S.my.unl&&S.my.unl.ceo) ks.unshift('ceo'); return ks; }
function deptCost(k){ return (staff(k)?staff(k).wage:0)+sum(emps(k),p=>p.wage); }
function departmentDiary(k){
 const d=OD(k),seen=new Set();
 return [...S.my.log.filter(l=>l.dept===k).map(l=>({y:l.y,w:l.w,t:l.txt})),...(d?d.log:[])].sort((a,b)=>b.y-a.y||b.w-a.w).filter(l=>{const key=l.y+'|'+l.w+'|'+l.t;if(seen.has(key))return false;seen.add(key);return true;});
}
function deptPerf(k){
  const my=S.my,org=my.org,c=myClub(),K=org.kpi;
  return {manager:()=>'League position '+leaguePos(c.id)+ord(leaguePos(c.id))+' · form '+(c.form.slice(-5).join('')||'—'),
   dof:()=>Object.keys(org.rep).length+' players on file · '+(K.sign||0)+' signings this season · scouts right '+sum(emps('dof','Scout'),s=>s.hits||0)+'/'+sum(emps('dof','Scout'),s=>(s.hits||0)+(s.miss||0)),
   youth:()=>acadPlayers().length+' in the academy · '+(K.grad||0)+' graduates this season · '+squadPlayers(c).filter(p=>p.yth).length+' graduates in the squad',
   medical:()=>(K.injWk||0)+' player-weeks lost to injury · injury risk ×'+medPrev().toFixed(2),
   commercial:()=>(my.deals||[]).length+' partners ('+money(sum(my.deals||[],d=>d.wk))+'/wk) · merchandise '+money(merchIncome(c))+'/wk',
   finance:()=>org.fc?(org.fc.weeks!=null?'Runway '+org.fc.weeks+' weeks':'Cash flow positive')+' · forecast '+money(org.fc.proj)+'/wk':'First forecast pending',
   ops:()=>'Facilities '+Math.round(avg(Object.keys(FAC).filter(f=>c.fac[f]>0),f=>org.cond[f]))+'% · pitch '+sign(+pitchBonus().toFixed(1)),
   community:()=>'Schools '+Math.round(org.links.schools)+' · grassroots '+Math.round(org.links.grass)+' · supporters '+Math.round(org.links.sup),
   ceo:()=>'Manager–DoF relations '+((my.friction||0)<-15?'strained':'working')}[k]();
}
function deptActivities(k){
  const my=S.my,org=my.org,c=myClub(),out=[];
  if(k==='manager'){ const m=staff('manager'); if(m) out.push('Playing '+m.form+', '+m.style+'.'); out.push(emps('manager','Coach').length+' coach(es) on the training ground'+(emps('manager','Fitness Coach').length?', fitness work under '+pname(emps('manager','Fitness Coach')[0]):'')+'.'); const cap=S.PL[org.captain]; if(cap&&cap.club===my.club) out.push('Captain: '+pname(cap)+'.'); }
  if(k==='dof'){ for(const s of emps('dof','Scout')) out.push(pname(s)+' scouting '+REGN[s.reg||'N']+(s.asg?(s.asg.t==='need'?' for a '+POSN[s.asg.pos].toLowerCase():s.asg.t==='youth'?' for young talent':' generally'):'')+'.'); const recs=Object.entries(org.rep).filter(([id,r])=>r.rec==='Sign'&&S.PL[id]).sort((a,b)=>b[1].est-a[1].est).slice(0,4); for(const [id,r] of recs){ const p=S.PL[id]; out.push('Recommends '+pname(p)+' ('+p.pos+', '+age(p)+', '+(p.club?S.C[p.club].short:'free')+') ~'+Math.round(r.est)+', '+Math.round(r.conf)+'% sure.'); } out.push('Recruitment: '+MANDATES.dof.focus.opts[my.man.dof.focus]+' · affordable fee room '+money(Math.max(0,Math.min(my.budget.transfer-my.spentT,discretionaryCash())))+' · wages left '+money(Math.max(0,my.budget.wage-playerWages(c)))+'/wk.'); }
  if(k==='youth'){ for(const g of groupsOn()){ const co=S.P[org.coach[g.k]]; out.push(g.k+': '+groupPlayers(g.k).length+' players'+(co?', coached by '+pname(co):', no coach')+'.'); } if(!groupsOn().length) out.push('No age groups operating.'); if(org.ycup) out.push('Youth Cup: '+(org.ycup.won?'winners!':org.ycup.alive?'still in ('+CUP_ROUNDS[org.ycup.round]+')':'out')+'.'); const loans=squadPlayers(c).filter(p=>p.loan); if(loans.length) out.push('On loan: '+loans.map(pname).join(', ')+'.'); }
  if(k==='medical'){ const inj=squadPlayers(c).filter(p=>p.inj>0); out.push(inj.length?'Treating '+inj.map(p=>p.ln+' ('+p.inj+'w)').join(', ')+'.':'No injuries in the first-team squad.'); }
  if(k==='commercial'){ for(const it of org.pipe) out.push(it.n+': '+PIPEST[it.st]+(it.renew?' (renewal)':'')+' — '+Math.round(it.prog)+'% · '+money(it.val)+'/wk'); if(!org.pipe.length) out.push('No prospects in the pipeline.'); }
  if(k==='finance'){ if(org.fc) out.push('Forecast: '+money(org.fc.proj)+'/wk'+(org.fc.weeks!=null?', cash runs out in ~'+org.fc.weeks+' weeks':'')+'.'); out.push('Unpaid construction '+money(committedCash())+'; operating reserve '+money(financeReserve())+'; discretionary cash above reserve '+money(autonomousCash())+'.'); if(my.loans.length) out.push('Servicing '+my.loans.length+' bank loan(s).'); }
  if(k==='ops'){ for(const f of Object.keys(FAC).filter(f=>c.fac[f]>0)) out.push(FAC[f].n+': '+Math.round(org.cond[f])+'% condition.'); for(const p of my.projects) out.push('Building '+FAC[p.fac].n+' Lv '+p.lvl+': '+p.left+' weeks left.'); }
  if(k==='community'){ out.push('Working with '+Math.round(org.links.schools/4)+' schools and '+Math.round(org.links.grass/5)+' grassroots clubs.'); if(emps('community','Supporter Liaison').length) out.push('Supporter liaison meets the Trust every month.'); }
  for(const p of my.plans.filter(x=>x.dept===k&&x.st==='active')) out.push('Project: '+p.n+' ('+p.left+' wks left).');
  return out;
}
function deptIssues(k){
  const out=[]; const my=S.my, s=staff(k);
  if(!s&&(!OD(k)||OD(k).lvl>=1)) out.push('No head of department.');
  if(s){ const o=opinion(s); if(o<-20) out.push(pname(s)+' is unhappy ('+o+').'); const ph=PHIL[k]; if(ph&&my.man[k]&&my.man[k][ph.key]!==s.phil) out.push(pname(s)+' disagrees with the mandate.'); }
  if(OD(k)){ const want=wantedSpecs(k).length, have=emps(k).length; if(have<want) out.push('Short-staffed: '+have+'/'+want+'.'); const p=deptProblem(k); if(p) out.push(p); if(autonomousCash()<=0&&have<want) out.push('Hiring frozen: no cash above commitments and reserve.'); }
  if(k==='manager'&&(my.friction||0)<-15) out.push('Feuding with the Director of Football.');
  return out;
}
function vStaff(){
  const my=S.my; let h='';
  const tot=sum(roles(),r=>staff(r)?staff(r).wage:0)+orgWages();
  h+=sec('THE ORGANISATION',`<div class="kv"><span>People employed</span><b>${roles().filter(r=>staff(r)).length+sum(Object.keys(DEPTS),k=>emps(k).length)}</b><span>Wage bill (non-playing)</span><b>${money(tot)}/wk</b><span>Stature</span><b>${TIERS[my.tier].n}</b></div><div class="small dim">The chairman builds the institution; the institution produces the football. Department heads hire their own people, set their work and only bring you the big decisions. You decide how far each department is developed, who leads it and what it is for.</div>`);
  for(const k of orgKeys()){
    const D=DD(k), d=OD(k), s=staff(k), iss=deptIssues(k); const lvl=d?d.lvl:1;
    const last=departmentDiary(k)[0];
    h+=`<section class="panel dept"><h3>${D.n.toUpperCase()}<span class="h3x">${d?ORGLV[lvl]:''}</span></h3>${lvl===0?`<div class="dim small">${esc(D.resp)}</div><button class="btn sm" data-a="deptLvl" data-x="${k}" data-y="1">Establish with volunteers</button>`:`<div class="staff-h click" data-a="dept" data-x="${k}">${s?face(s,40):'<span class="ph"></span>'}<div class="grow"><b>${s?esc(pname(s)):'<span class="bad">No '+D.head+'</span>'}</b>${s?` <span class="dim small">skill ${s.skill}</span>`:''}<div class="small">${d?emps(k).length+'/'+wantedSpecs(k).length+' staff · ':''}${money(deptCost(k))}/wk</div><div class="small dim">${esc(deptPerf(k))}</div>${last?`<div class="small">▸ ${esc(last.t)}</div>`:''}${iss.length?`<div class="small warn">⚠ ${esc(iss[0])}${iss.length>1?' (+'+(iss.length-1)+')':''}</div>`:''}</div><span class="chev">›</span></div>`}</section>`;
  }
  return h;
}
function showDept(k){
  UI.dept=k; const my=S.my, D=DD(k), d=OD(k), s=staff(k); const lvl=d?d.lvl:1;
  let h=mhead(D.n.toUpperCase(),(d?ORGLV[lvl]+' · ':'')+money(deptCost(k))+'/wk');
  h+=`<div class="mbody"><p class="small">${esc(D.resp)}</p>`;
  h+=`<h4>Leadership</h4>`;
  if(s){ const o=opinion(s); const ph=PHIL[k]; h+=`<div class="staff-h click" data-a="person" data-x="${s.id}">${face(s,48)}<div class="grow"><b>${esc(pname(s))}</b> <span class="dim">${D.head}, ${age(s)}</span><div class="small">Skill ${s.skill} · ${s.traits.join(', ')} · <span class="${opCls(o)}">${opWord(o)}</span></div>${ph?`<div class="small dim">Believes in: ${MANDATES[k][ph.key].opts[s.phil]||'—'}</div>`:''}</div></div>`; }
  else h+=`<div class="bad">No ${D.head}.</div>`;
  if(MANDATES[k]&&my.man[k]) for(const key in MANDATES[k]){ const M=MANDATES[k][key]; const locked=k==='commercial'&&key==='tix'&&my.tixLock>S.t; h+=`<label class="sel"><span>${M.label}</span><select data-a="mandate" data-x="${k}" data-y="${key}" ${locked?'disabled':''}>${Object.entries(M.opts).map(([v,n])=>`<option value="${v}" ${my.man[k][key]===v?'selected':''}>${n}</option>`).join('')}</select></label>`; }
  if(my.auto[k]) h+=`<div class="ctl"><button class="btn sm ${my.auto[k]==='free'?'on':''}" data-a="auto" data-x="${k}" data-y="free">Free hand</button><button class="btn sm ${my.auto[k]==='consult'?'on':''}" data-a="auto" data-x="${k}" data-y="consult">Consult me</button></div>`;
  h+=`<div class="ctl"><button class="btn sm" data-a="hire" data-x="${k}">${s?'Replace':'Appoint'} ${D.head}</button>${s?`<button class="btn sm ghost" data-a="pact" data-x="sack" data-y="${s.id}">Dismiss</button>`:''}</div>`;
  if(d){
    const es=emps(k);
    h+=`<h4>The team (${es.length}/${wantedSpecs(k).length})</h4>`+(es.map(p=>{ const o=opinion(p); let x=''; if(p.spec==='Scout') x=' · '+REGN[p.reg||'N']+((p.hits||p.miss)?' · '+(p.hits||0)+' right, '+(p.miss||0)+' wrong':''); if(p.spec==='Youth Coach'){ const g=Object.keys(my.org.coach).find(g=>my.org.coach[g]===p.id); if(g) x=' · '+g; } return `<div class="row click" data-a="person" data-x="${p.id}">${face(p,26)}<div class="grow"><b>${esc(pname(p))}</b> <span class="dim small">${p.spec}, ${age(p)}</span><div class="small">Skill ${p.skill} · ${money(p.wage)}/wk · <span class="${opCls(o)}">${opWord(o)}</span>${x}</div></div></div>`; }).join('')||'<div class="dim small">Nobody yet.</div>')+`<div class="small dim">${s?pname(s)+' recruits':'The head recruits'} within the department's structure. Staff skill is capped at ${ORGCAP[lvl]} at this level.</div>`;
  }
  const act=deptActivities(k); if(act.length) h+=`<h4>What they are doing</h4>`+act.map(a=>`<div class="small">• ${esc(a)}</div>`).join('');
  const iss=deptIssues(k); if(iss.length) h+=`<h4>Problems & opportunities</h4>`+iss.map(a=>`<div class="small warn">⚠ ${esc(a)}</div>`).join('');
  h+=`<h4>Performance</h4><div class="small">${esc(deptPerf(k))}</div>`;
  if(d&&d.hist.length) h+=d.hist.slice(0,6).map(x=>`<div class="small dim">${seasonLabel(x.y)} · ${ORGLV[x.lvl]} · ${esc(x.head)} · ${esc(x.t)}</div>`).join('');
  if(d){ h+=`<h4>Structure</h4><div class="ladder">${ORGLV.map((n,i)=>`<div class="${i<=lvl?'on':''}"><b>${n}</b> <span class="small">${i?'up to '+ORGMAX[i]+' staff, skill ≤'+ORGCAP[i]+(ORGSETUP[i]?', setup '+money(ORGSETUP[i]):'')+(ORGTIER[i]?', needs '+TIERS[ORGTIER[i]].n:''):''}</span></div>`).join('')}</div><div class="ctl">${lvl<4?`<button class="btn sm" data-a="deptLvl" data-x="${k}" data-y="${lvl+1}">Develop to ${ORGLV[lvl+1]}</button>`:''}${lvl>(k==='manager'?1:0)?`<button class="btn sm ghost" data-a="deptLvl" data-x="${k}" data-y="${lvl-1}">Scale back</button>`:''}</div>`; }
  const diary=departmentDiary(k);
  if(diary.length)h+='<h4>Department diary</h4>'+diary.map(l=>'<div class="small dept-diary"><span class="dim">Wk '+l.w+' · '+l.y+'</span> '+esc(l.t)+'</div>').join('');
  h+='</div>'; openModal(h);
}
function vAcademy(){
  const my=S.my,org=my.org,c=myClub(),y=staff('youth'); let h='';
  const gs=groupsOn();
  h+=sec('THE ACADEMY',`<div class="kv"><span>Head of Academy</span><b>${y?esc(pname(y)):'—'}</b><span>Structure</span><b>${ORGLV[orgLvl('youth')]}</b><span>Age groups</span><b>${gs.map(g=>g.k).join(', ')||'none'}</b><span>Players</span><b>${acadPlayers().length}</b><span>Graduates in the squad</span><b>${squadPlayers(c).filter(p=>p.yth).length}</b><span>Graduates with 10+ apps this season</span><b>${squadPlayers(c).filter(p=>p.yth&&p.sApps>=10).length}</b><span>Youth coaches</span><b>${emps('youth','Youth Coach').length} · ${Math.round(acadPlayers().length/Math.max(1,emps('youth','Youth Coach').length))} players per coach</b><span>Local pipeline</span><b>schools ${Math.round(org.links.schools)} · grassroots ${Math.round(org.links.grass)}</b></div><div class="small dim">Children join at ${gs.length?gs[0].min:'—'}, win scholarships at 16 and professional contracts when they are good enough. ${c.fac.academy<3?'A level-3 academy runs a U14 side; ':''}${c.fac.academy<4?'a level-4 academy improves in-house development for fringe players.':'Fringe players receive an in-house development bonus; reserve fixtures are abstracted.'} The academy staff make every call — you shape them through facilities, people and the mandate.</div><button class="btn sm" data-a="dept" data-x="youth">Open the Academy department</button>`);
  for(const g of gs){ const ps=groupPlayers(g.k).sort((a,b)=>scoutPot(b)-scoutPot(a)); const co=S.P[org.coach[g.k]]; const R=org.yres[g.k];
    h+=sec(g.k+'s',`<div class="small dim">Coach: ${co?esc(pname(co))+' (skill '+co.skill+')':'none'}${R?' · W'+R.w+' D'+R.d+' L'+R.l+' ('+R.gf+'–'+R.ga+')':''}</div><table class="tbl"><tr><th>Name</th><th>Age</th><th>Pos</th><th>Now</th><th>Pot</th><th>Apps</th></tr>${ps.map(p=>`<tr class="click" data-a="player" data-x="${p.id}"><td>${esc(p.fn[0]+'. '+p.ln)}${p.loc?' <i class="ic">⌂</i>':''}${p.inj>0?' <i class="bad">+'+p.inj+'</i>':''}${p.mentor?' <i class="dim">m</i>':''}</td><td>${age(p)}</td><td>${p.pos}</td><td>~${scoutEst(p)}</td><td class="${abCls(scoutPot(p))}">~${scoutPot(p)}</td><td>${p.yApps||0}/${p.yGls||0}</td></tr>`).join('')}</table>`,ps.length+''); }
  const al=org.alumni.slice(0,14);
  if(al.length) h+=sec('WHERE ARE THEY NOW?',al.map(a=>{ const p=S.PL[a.pid]; const st=!p?'retired or out of the game':p.club?(S.C[p.club].mine?'in our first team ('+p.ca+' apps)':'at '+S.C[p.club].name):p.acad?'':'without a club'; return `<div class="small ${p?'click':''}" ${p?`data-a="player" data-x="${p.id}"`:''}>${a.how==='graduated'?'✦':'·'} ${esc(a.n)} <span class="dim">${a.how} ${a.y}</span> — ${st}</div>`; }).join(''));
  if(org.yhist.length) h+=sec('ACADEMY HISTORY',org.yhist.slice(0,10).map(x=>`<div class="small"><b>${seasonLabel(x.y)}</b> ${esc(x.res||'')} · Youth Cup: ${esc(x.cup)}${x.grad.length?' · Graduates: '+esc(x.grad.join(', ')):''}</div>`).join(''));
  return h;
}
function playerDeep(p){
  let h='';
  if(p.acad){ const g=groupOf(p); const co=academyCoachInfo(p).coach,m=academyMentor(p);h+=`<div class="small">${g.k} · coach ${co?esc(pname(co)):'—'}${m?' · mentor '+esc(pname(m)):''} · youth this season ${p.yApps||0} apps, ${p.yGls||0} goals · recorded youth career ${(p.yTotal||0)+(p.yApps||0)} apps</div>`;if(p.yStartEst!=null)h+=`<div class="small dim">Estimated development this season: ${sign(scoutEst(p)-p.yStartEst)} ability points. Assessments may change with staff and observation.</div>`; }
  if(p.loan&&S.C[p.loan])h+=`<div class="small">Development loan at ${esc(S.C[p.loan].name)} · estimated playing opportunity ${Math.round(loanFit(p,S.C[p.loan])*100)}%. Loan matches are abstracted, not recorded as senior appearances.</div>`;
  const r=reportOf(p); if(r&&!(p.club&&S.C[p.club]&&S.C[p.club].mine)){ const sc=S.P[r.by]; h+=`<div class="small">Scout report: ~${Math.round(r.est)} now, ~${Math.round(Math.max(r.est,r.pot))} potential · ${Math.round(r.conf)}% confidence · <b>${r.rec}</b>${sc?' — '+esc(pname(sc)):''}</div>`; }
  if(p.hist&&p.hist.length) h+=`<h4>Career</h4><div class="mems">${p.hist.slice().reverse().slice(0,12).map(x=>`<div><span>${esc(x.t)}</span><b class="dim">${x.y}</b></div>`).join('')}</div>`;
  return h;
}
(function(){
  const _m=ACT.mandate, _a=ACT.auto;
  ACT.mandate=(d,el)=>{ _m(d,el); if(UI.dept&&$('#modal').className.includes('open')) showDept(UI.dept); };
  ACT.auto=(d,el)=>{ _a(d,el); if(UI.dept&&$('#modal').className.includes('open')) showDept(UI.dept); };
})();
Object.assign(ACT,{
 dept:d=>showDept(d.x),
 deptLvl:d=>{ const r=setDeptLevel(d.x,+d.y); toast(r); if($('#modal').className.includes('open')) showDept(d.x); render(); }
});
