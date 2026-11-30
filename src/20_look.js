/* ================= NORTHMARCH V.4: A GAME, NOT A TEXT PAGE ================= */
/* ---------- pixel icons (8×8) ---------- */
const ICONS={
 trophy:['#.####.#','#.####.#','.######.','..####..','...##...','...##...','..####..','.######.'],
 coins:['..####..','.######.','..####..','.######.','..####..','.######.','..####..','........'],
 heart:['.##..##.','########','########','########','.######.','..####..','...##...','........'],
 ball:['..####..','.##..##.','#..##..#','#.####.#','#.####.#','#..##..#','.##..##.','..####..'],
 board:['..####..','..#..#..','########','#......#','########','#......#','########','........'],
 mail:['........','########','##....##','#.#..#.#','#..##..#','#......#','########','........'],
 star:['...##...','...##...','########','.######.','..####..','.##..##.','##....##','........'],
 alert:['...##...','..#..#..','..#..#..','.#.##.#.','.#.##.#.','#......#','#..##..#','########'],
 news:['########','#......#','#.##.###','#.##....','#....###','#.######','#......#','########'],
 book:['.##..##.','#..##..#','#..##..#','#..##..#','#..##..#','#..##..#','.##..##.','........'],
 person:['...##...','..####..','..####..','...##...','.######.','#.####.#','..#..#..','..#..#..'],
 clip:['..####..','#.#..#.#','#......#','#.####.#','#......#','#.####.#','#......#','########'],
 sprout:['#......#','.#....#.','..#..#..','...##...','...##...','...##...','..####..','.######.'],
 house:['...##...','..####..','.######.','########','.#....#.','.#.##.#.','.#.##.#.','.######.'],
 crown:['#..##..#','##.##.##','########','########','.######.','.######.','........','........'],
 safe:['..####..','.#....#.','.#....#.','########','###..###','###..###','########','........'],
 shirt:['##....##','###..###','########','.######.','.######.','.######.','.######.','........'],
 mic:['...##...','..####..','..####..','..####..','.#.##.#.','..####..','...##...','..####..'],
 seat:['..####..','..#..#..','..#..#..','########','#......#','########','#......#','#......#'],
 flag:['#.......','######..','#.#.#...','######..','#.......','#.......','#.......','#.......'],
 fire:['...#....','..##..#.','..###.#.','.#####..','.######.','########','########','.######.'],
 target:['..####..','.#....#.','#..##..#','#.#..#.#','#.#..#.#','#..##..#','.#....#.','..####..'],
 cal:['########','#.#..#.#','########','#......#','#.#.#.#.','#......#','#.#.#.#.','########'],
 hammer:['.####...','######..','.####...','...##...','...##...','...##...','...##...','...##...'],
 up:['...##...','..####..','.######.','########','...##...','...##...','...##...','........'],
 down:['...##...','...##...','...##...','########','.######.','..####..','...##...','........']
};
function icon(n,sz=16,col){ const m=ICONS[n]; if(!m) return ''; let r=''; for(let y=0;y<8;y++) for(let x=0;x<8;x++) if(m[y][x]==='#') r+=`<rect x="${x}" y="${y}" width="1" height="1"/>`; return `<svg class="ico" viewBox="0 0 8 8" width="${sz}" height="${sz}" shape-rendering="crispEdges" fill="${col||'currentColor'}">${r}</svg>`; }
const ID_ICON={youth:'sprout',community:'house',ambition:'crown',prudence:'safe',commerce:'shirt'};
const STAKE_ICON={table:'trophy',race:'flag',derby:'fire',plan:'target',people:'person',money:'coins',cup:'trophy'};
function shortDate(y,w){ const d=new Date(Date.UTC(y,6,4+(w-1)*7)); return ['SUN','MON','TUE','WED','THU','FRI','SAT'][d.getUTCDay()]+' '+d.getUTCDate()+' '+['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'][d.getUTCMonth()]+' '+d.getUTCFullYear(); }

/* ---------- top bar: identity and time, nothing else ---------- */
function renderTop(){
  const c=myClub(); const my=S.my;
  document.documentElement.style.setProperty('--c1',c.col[0]); document.documentElement.style.setProperty('--c2',c.col[1]);
  const pend=pendingDecisions().length, unread=my.inbox.filter(m=>m.done&&!m.read).length;
  $('#top').innerHTML=`<div class="tb-l" data-a="club" data-x="${c.id}">${badge(c,26)}<div class="tb-txt"><div class="tb-n2">${esc(c.name)}</div><div class="tb-d2">${shortDate(S.year,S.week)} <span>· WK ${Math.min(S.week,46)}</span></div></div></div>
  <button class="tb-ib" data-a="inbox">${icon('mail',18)}${pend+unread?`<i>${pend||unread}</i>`:''}</button><button class="menu" data-a="menu">☰</button>`;
}

/* ---------- health dashboard ---------- */
function healthBar(){
  const my=S.my,c=myClub(); const pos=leaguePos(c.id); const L=my.lastWeek||{};
  const mv=L.move?(/^Up/.test(L.move)?'up':'down'):null; const net=projectedWeekly();
  const fans=Math.round(my.sh.fans); const form=c.form.slice(-5);
  const tile=(a,x,y,ic,main,sub,cls='')=>`<button class="hb ${cls}" data-a="${a}" data-x="${x}" data-y="${y}">${icon(ic,14)}<b>${main}</b><span>${sub}</span></button>`;
  return `<div class="health">${tile('sub','football','table','trophy',pos+'<sup>'+ord(pos)+'</sup>'+(mv?icon(mv,9):''),'Div '+(c.div+1))}${tile('sub','club','fin','coins',money(my.cash).replace('£','£'),(net>=0?'+':'')+money(net)+'/wk',my.cash<0?'bad':'')}${tile('sub','power','stake','heart',fans,'<i class="mbar"><i style="width:'+fans+'%"></i></i>',fans<35?'bad':fans>=70?'good':'')}${tile('sub','football','fix','ball',form.length?form.map(f=>`<i class="fd f${f}"></i>`).join(''):'—','Form')}</div>`;
}

/* ---------- teletext ticker: last week on a loop ---------- */
function tickerItems(){
  const my=S.my,c=myClub(),L=my.lastWeek; const out=[];
  if(L&&L.match) out.push('<b class="t-'+L.match.res+'">'+esc(L.match.score)+'</b>');
  if(my.fallout) for(const l of my.fallout.lines.slice(1,3)) out.push(esc(l));
  if(L&&L.fans) out.push('SUPPORTERS '+(L.fans>0?'+':'')+L.fans);
  if(L&&L.net) out.push('WEEK '+(L.net>=0?'+':'')+money(L.net));
  const Lg=S.L[c.div]; const last=Lg.res.length?Lg.res[Lg.res.length-1]:[]; for(const r of last.filter(r=>r.h!==c.id&&r.a!==c.id&&(r.h===c.rival||r.a===c.rival||Math.abs(r.hg-r.ag)>=3)).slice(0,3)) out.push(esc(S.C[r.h].short+' '+r.hg+'–'+r.ag+' '+S.C[r.a].short));
  const n=S.news[0]; if(n) out.push('GAZETTE: '+esc(n.head.h));
  for(const s of (n?n.stories:[]).slice(0,2)) out.push(esc(s.h));
  if(L&&L.dec) out.push('<b class="t-hi">'+L.dec+' NEW DECISION'+(L.dec>1?'S':'')+'</b>');
  return out;
}
function tickerBar(){ const it=tickerItems(); if(!it.length) return ''; const row=it.map(x=>`<span>${x}</span>`).join('<em>◆</em>'); const dur=Math.max(18,it.join('').replace(/<[^>]+>/g,'').length*0.22); return `<div class="ticker" data-a="paper" data-x="0"><div class="tk-k">P302</div><div class="tk-w"><div class="tk-r" style="animation-duration:${dur}s">${row}<em>◆</em>${row}<em>◆</em></div></div></div>`; }

/* ---------- the match: badges, not paragraphs ---------- */
function heroCard(){
  const my=S.my,c=myClub(); const nm=nextMatch();
  if(!nm) return `<section class="panel mcard"><div class="mc-none">${icon('cal',20)} Season over</div></section>`;
  const home=nm.h===c.id, opp=S.C[home?nm.a:nm.h]; const now=nm.w===S.week;
  const r1=teamRating(c).overall, r2=teamRating(opp).overall; const edge=r1-r2+(home?2.6:-2.6);
  const odds=edge>6?3:edge>2?2:edge>-2?1:edge>-6?0:-1; const derby=c.rival===opp.id||opp.rival===c.id;
  const st=stakesFor(nm).filter(s=>!/watches from your box|expected, gate/.test(s.t)).slice(0,2);
  const g=my.boxGuest&&my.boxGuest!=='spon'&&S.P[my.boxGuest];
  return `<section class="panel mcard ${derby?'derby':''}"><div class="mc-k">${icon(nm.comp==='C'?'trophy':'ball',11)} ${nm.comp==='C'?esc(CUP_ROUNDS[SCHED[nm.w].r]):'LEAGUE'} · ${now?'THIS WEEK':'WK '+nm.w}${derby?' · '+icon('fire',10)+' DERBY':''}</div>
   <div class="mc-m"><div class="mc-t">${badge(home?c:opp,44)}<b>${esc((home?c:opp).short)}</b></div><div class="mc-vs"><span>VS</span><i class="odds o${odds}" title="Our chances">${'●'.repeat(Math.max(1,odds+2))}${'○'.repeat(Math.max(0,4-Math.max(1,odds+2)))}</i></div><div class="mc-t">${badge(home?opp:c,44)}<b>${esc((home?opp:c).short)}</b></div></div>
   <div class="mc-o click" data-a="club" data-x="${opp.id}">${esc(opp.name)} · ${nm.comp==='C'?DIVN[opp.div]:leaguePos(opp.id)+ord(leaguePos(opp.id))}</div>
   ${st.length?`<div class="mc-s">${st.map(s=>`<div>${icon(STAKE_ICON[s.k]||'flag',11)}<span>${esc(s.t)}</span></div>`).join('')}</div>`:''}
   ${now||home?`<div class="mc-a">${home&&my.unl.box?`<button class="ib2 ${g?'on':''}" data-a="boxPick">${icon('seat',12)} ${g?esc(g.fn+' '+g.ln):'Box guest'}</button>`:''}${now?`<button class="ib2 ${my.dressing?'on':''}" data-a="dressing" ${my.dressing?'disabled':''}>${icon('mic',12)} ${my.dressing?'Speech ready':'Team talk'}</button>`:''}</div>`:''}</section>`;
}
function showBoxPick(){ const nm=nextMatch(); const c=myClub(); const opp=nm&&S.C[nm.h===c.id?nm.a:nm.h]; const opts=boxOptions(opp); openModal(mhead('DIRECTORS\' BOX','Who watches from your box?')+`<div class="mbody">${opts.map(o=>`<button class="choice ${S.my.boxGuest===o.id?'sel':''}" data-a="boxSet" data-x="${o.id}"><b>${esc(o.l)}</b></button>`).join('')}<button class="choice" data-a="boxSet" data-x=""><b>Nobody</b></button></div>`); }

/* ---------- inbox: people, not lists of text ---------- */
function inboxCard(){
  const my=S.my; const pend=pendingDecisions().slice().sort((a,b)=>(b.pri||0)-(a.pri||0)||a.exp-b.exp);
  const latest=my.inbox.filter(m=>m.done).slice(0,pend.length?2:3);
  const row=(m,dec)=>{ const p=m.from&&S.P[m.from]; return `<div class="ib3 ${dec?'dec':''} ${m.read?'':'new'} click" data-a="msg" data-x="${m.id}">${p?face(p,30):`<span class="ib3-i">${icon(dec?'alert':'mail',16)}</span>`}<div class="grow"><b>${esc(m.title)}</b>${dec?`<span class="ib3-w">${m.exp-S.t<=0?'today':m.exp-S.t+' wk'}</span>`:''}</div></div>`; };
  const unread=my.inbox.filter(m=>m.done&&!m.read).length;
  return `<section class="panel ibox"><h3>${icon('mail',11)} INBOX<span class="h3x"><span class="lnk" data-a="inbox">${unread?unread+' new · ':''}all ›</span></span></h3>${pend.map(m=>row(m,true)).join('')}${latest.map(m=>row(m,false)).join('')||'<div class="dim small">Quiet.</div>'}</section>`;
}

/* ---------- the season: progress and identity at a glance ---------- */
function seasonCard(){
  const my=S.my,P=my.plan; const its=P?P.items.filter(i=>i.st==='open'):[];
  const plan=its.map(i=>{ const G=PLAN_GOALS[i.k], pr=planProgress(i); const o=ownerOf(i); return `<div class="pg ${i.head?'head':''}" title="${esc(pr.txt)}">${icon(i.head?'star':'target',11)}<span class="pg-n">${esc(G.n)}</span><i class="mbar"><i style="width:${Math.round(pr.pct*100)}%" class="${pr.pct>=0.66?'g':pr.pct<0.33?'r':''}"></i></i>${o?face(o,16):''}</div>`; }).join('')||`<button class="btn sm" data-a="planner">Set the season plan</button>`;
  const ids=topIdentity().slice(0,3).map(k=>{ const v=idv(k); const pips=v>=80?3:v>=45?2:1; return `<span class="idb" title="${esc(IDN[k].n)}">${icon(ID_ICON[k],12)}${'■'.repeat(pips)}<i>${'■'.repeat(3-pips)}</i></span>`; }).join('');
  const ex=(my.expectNow||expectations()).map(e=>`<span class="exb ${e.met?'ok':'no'}" title="${esc(e.t)}">${icon(ID_ICON[e.k.replace(/2$/,'')]||'heart',11)}${e.met?'✔':'✘'}</span>`).join('');
  const dev=developments(); const a=my.amb&&AMBS[my.amb.k];
  return `<section class="panel scard"><h3>${icon('target',11)} ${P?'SEASON '+seasonLabel(P.y):'SEASON'}<span class="h3x"><span class="lnk" data-a="planner">plan ›</span></span></h3>${plan}
   <div class="sc-f">${ids?`<span class="sc-ids" data-a="sub" data-x="club" data-y="grow">${ids}</span>`:''}${ex?`<span class="sc-ex">${ex}</span>`:''}${a?`<span class="sc-a" title="${esc(a.d)}">${icon('star',11)} ${esc(a.n)}</span>`:''}</div>
   ${dev.warn.length?`<details class="warnbox"><summary>${icon('alert',11)} ${dev.warn.length} thing${dev.warn.length>1?'s':''} to watch</summary>${dev.warn.concat(dev.info).map(d=>`<div class="small">▸ ${esc(d)}</div>`).join('')}</details>`:''}</section>`;
}

/* ---------- your moves: two big buttons, progress as bars ---------- */
function movesCard(){
  const my=S.my; const slots=agendaSlots(); const free=slots-my.agenda.length;
  const act=my.agenda.map(a=>{ const A=AGENDA[a.k]; return `<div class="mv">${icon('person',11)}<span>${esc(A.n)}</span><i class="mbar"><i style="width:${Math.round((a.tot-a.left)/a.tot*100)}%"></i></i><em data-a="dropAgenda" data-x="${a.id}">✕</em></div>`; })
   .concat((my.orders||[]).map(o=>{ const tot=Math.max(o.left,1)+0; return `<div class="mv">${icon('clip',11)}<span>${esc(ORDERS[o.k].n)}</span><em class="wk">${o.left}w</em></div>`; }));
  const opps=my.opps.map(o=>`<div class="mv opp click" data-a="opp" data-x="${o.id}">${icon('star',11,'var(--hi)')}<span>${esc(o.title)}</span>${oppFit(o)?'<b class="fit">PLAN</b>':''}<em class="wk">${o.exp-S.t}w</em></div>`);
  return `<section class="panel mcard2"><div class="mv-btns"><button class="bigb" data-a="agendaPick" ${free?'':'disabled'}>${icon('person',20)}<b>Pursue</b><span>${free} of ${slots} free</span></button><button class="bigb" data-a="commission">${icon('clip',20)}<b>Commission</b><span class="${projLeft()<0?'neg':''}">${money(Math.max(0,projLeft()))} budget left</span></button></div>${act.join('')}${opps.join('')}</section>`;
}
function footerCard(){
  const n=S.news[0]; const th=S.my.threads.filter(t=>t.open).length;
  return `<div class="foot3 two"><button class="fbtn paperb" data-a="paper" data-x="0"><span class="fk">${icon('news',9)} THE GAZETTE</span><span class="fh">${n?esc(n.head.h):'—'}</span></button><button class="fbtn" data-a="sub" data-x="dyn" data-y="chron"><span class="fk">${icon('book',9)} STORIES</span><span class="fh">${th} ongoing</span></button></div>`;
}
function vHome(){ return healthBar()+tickerBar()+heroCard()+inboxCard()+seasonCard()+movesCard()+footerCard(); }
Object.assign(ACT,{ boxPick:()=>showBoxPick(), boxSet:d=>{ S.my.boxGuest=d.x||null; closeModal(); render(); } });
