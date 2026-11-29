/* ================= NEW GAME WIZARD & BOOT ================= */
let W=null;
function startWizard(){
  const seed=(Date.now()^Math.floor(Math.random()*1e9))|0;
  newWorld(seed);
  const towns=S.towns.map((t,i)=>i);
  // offer five hometowns of varied size
  const bySize=towns.slice().sort((a,b)=>S.towns[b].pop-S.towns[a].pop);
  const offer=[bySize[ri(0,4)],bySize[ri(8,20)],bySize[ri(22,38)],bySize[ri(40,55)],bySize[ri(56,65)]].filter((v,i,a)=>a.indexOf(v)===i);
  W={step:0,fn:pick(MFN),ln:pick(SUR),sex:'m',bg:'industrialist',offer,town:offer[1],name:'',short:'',col:['#c8102e','#ffffff'],pat:'stripes',prio:'community',picks:{}};
  W.name=S.towns[W.town].n+' '+pick(['United','Town','Athletic','Rovers','FC']); W.short=S.towns[W.town].n.slice(0,3).toUpperCase();
  showWizard();
}
function wzField(id,v){ return `<input id="${id}" value="${esc(v)}" maxlength="28">`; }
function readWz(){ for(const k of ['fn','ln','name','short']){ const el=document.getElementById('wz_'+k); if(el) W[k]=el.value.trim()||W[k]; } W.short=W.short.toUpperCase().slice(0,3); }
function showWizard(){
  const st=W.step; let h=`<div class="wz"><div class="wz-logo">NORTHMARCH</div><div class="wz-sub">A FOOTBALL DYNASTY · 1992</div><div class="wz-steps">${['Chairman','Hometown','Founding','Staff'].map((n,i)=>`<i class="${i<=st?'on':''}">${n}</i>`).join('')}</div>`;
  if(st===0){
    h+=`<h3>WHO ARE YOU?</h3><div class="wz-row"><label>First name ${wzField('wz_fn',W.fn)}</label><label>Surname ${wzField('wz_ln',W.ln)}</label></div>
    <div class="ctl"><button class="btn sm ${W.sex==='m'?'on':''}" data-a="wz" data-x="sex" data-y="m">Mr</button><button class="btn sm ${W.sex==='f'?'on':''}" data-a="wz" data-x="sex" data-y="f">Mrs</button></div>
    <h3>YOUR BACKGROUND</h3>${Object.entries(BACKGROUNDS).map(([k,b])=>`<button class="choice ${W.bg===k?'sel':''}" data-a="wz" data-x="bg" data-y="${k}"><b>${b.n}</b><span>${b.d}</span><span class="dim">Wealth ${money(b.w)} · ${Object.entries(b.sk).map(([s,v])=>SKILLN[s].slice(0,3)+' '+v).join(' · ')} · owns a ${BIZ[b.biz[0]].n.toLowerCase()}</span></button>`).join('')}`;
  }
  if(st===1){
    h+=`<h3>WHERE WILL YOU FOUND YOUR CLUB?</h3>${W.offer.map(i=>{ const t=S.towns[i]; const cs=townClubs(i); return `<button class="choice ${W.town===i?'sel':''}" data-a="wz" data-x="town" data-y="${i}"><b>${t.n}</b><span>Population ${'▮'.repeat(t.pop)}${'▯'.repeat(10-t.pop)}</span><span class="dim">${cs.length?'Existing club: '+cs.map(c=>c.name+' ('+DIVN[c.div]+')').join(', ')+' — instant rivals.':'No senior club: the town is yours.'}</span></button>`; }).join('')}
    <h3>THE CLUB</h3><div class="wz-row"><label>Club name ${wzField('wz_name',W.name)}</label><label>Short ${`<input id="wz_short" value="${esc(W.short)}" maxlength="3">`}</label></div>
    <div class="wz-badge">${badge({col:W.col,pat:W.pat,short:W.short},72)}<div><div class="small">Home colour</div><div class="pal">${PALETTE.map(c=>`<i style="background:${c}" class="${W.col[0]===c?'on':''}" data-a="wz" data-x="c0" data-y="${c}"></i>`).join('')}</div><div class="small">Second colour</div><div class="pal">${PALETTE.map(c=>`<i style="background:${c}" class="${W.col[1]===c?'on':''}" data-a="wz" data-x="c1" data-y="${c}"></i>`).join('')}</div><div class="ctl">${PATTERNS.map(p=>`<button class="btn xs ${W.pat===p?'on':''}" data-a="wz" data-x="pat" data-y="${p}">${p}</button>`).join('')}</div></div></div>`;
  }
  if(st===2){
    h+=`<h3>WHAT WILL THE CLUB STAND FOR?</h3><p class="dim small">Your first and most lasting decision. It shapes the starting squad, facilities and how the town sees you.</p>${Object.entries(PRIORITIES).map(([k,p])=>`<button class="choice ${W.prio===k?'sel':''}" data-a="wz" data-x="prio" data-y="${k}"><b>${p.n}</b><span>${p.d}</span></button>`).join('')}`;
  }
  if(st===3){
    h+=`<h3>APPOINT YOUR FIRST STAFF</h3><p class="dim small">Two candidates for each post. You can replace them later — at a price.</p>`;
    for(const r of ROLES){ h+=`<div class="wz-role"><b>${ROLEN[r]}</b>${S.setupCands[r].map(id=>{ const p=S.P[id]; const ph=PHIL[r]; return `<button class="choice cand2 ${W.picks[r]===id?'sel':''}" data-a="wz" data-x="pick" data-y="${r}|${id}"><div class="staff-h">${face(p,40)}<div class="grow"><b>${esc(pname(p))}</b> <span class="dim">${age(p)}</span><div class="small">Skill ${p.skill} · ${money(p.wage)}/wk</div><div class="small">${p.traits.join(', ')}</div><div class="small dim">${MANDATES[r][ph.key].opts[p.phil]}${r==='manager'?' · '+p.form+' · '+p.style:''}</div></div></div></button>`; }).join('')}</div>`; }
  }
  h+=`<div class="wz-nav">${st>0&&st<3?`<button class="btn ghost" data-a="wz" data-x="back">‹ Back</button>`:'<span></span>'}<button class="btn" data-a="wz" data-x="next">${st===3?'FOUND THE CLUB ▶':'Next ›'}</button></div></div>`;
  openModal(h,'wzm');
}
function wizardAct(d){
  readWz();
  const k=d.x;
  if(k==='sex') W.sex=d.y; if(k==='bg') W.bg=d.y; if(k==='prio') W.prio=d.y; if(k==='pat') W.pat=d.y;
  if(k==='c0'){ W.col[0]=d.y; if(W.col[1]===d.y) W.col[1]=d.y==='#ffffff'?'#111111':'#ffffff'; }
  if(k==='c1'&&d.y!==W.col[0]) W.col[1]=d.y;
  if(k==='town'){ W.town=+d.y; W.name=S.towns[W.town].n+' '+W.name.split(' ').slice(-1)[0]; W.short=S.towns[W.town].n.slice(0,3).toUpperCase(); }
  if(k==='pick'){ const [r,id]=d.y.split('|'); W.picks[r]=id; }
  if(k==='back') W.step--;
  if(k==='next'){
    if(W.step===2){ foundClub({fn:W.fn,ln:W.ln,sex:W.sex,bg:W.bg,town:W.town,name:W.name,short:W.short,col:W.col.slice(),pat:W.pat,prio:W.prio}); for(const r of ROLES) W.picks[r]=S.setupCands[r][0]; }
    if(W.step===3){ beginGame(); return; }
    W.step++;
  }
  showWizard();
}
function beginGame(){
  UI.officeView='week'; UI.officeLetter=null; UI.sub.club='home';
  for(const r of ROLES) appointStaff(r,W.picks[r]);
  for(const r of ROLES) for(const id of S.setupCands[r]) if(id!==W.picks[r]) delete S.P[id];
  delete S.setupCands;
  setupSeason(); sponsorRenewal(); politicsSeason(); migrate();
  const c=myClub(), o=owner(), cf=S.P[S.my.board[0]];
  S.my.budget.wage=Math.round(Math.max(playerWages(c)*1.08,S.my.budget.wage)/100)*100;
  pushInbox({id:uid('m'),kind:'info',from:cf.id,title:'Welcome, Chairman',body:'Well, '+o.fn+', we have done it: '+c.name+' exist, and we start in '+DIVN[3]+'. You hold 70% of the shares; '+pname(cf)+' and '+pname(S.P[S.my.board[1]])+' hold 15% each. The manager picks the team, the Director of Football signs players, and each department works within the mandate you give it. Your job is the big picture: money, people, the town, the future. Start a pursuit from your Office, visit Club Organisation to guide the departments, and press CONTINUE when you are ready. The summer transfer window runs until week 5.',t:S.t,y:S.year,w:S.week,read:false,done:true,pri:3});
  wire(5,'NEW CLUB FOR '+S.towns[c.town].n.toUpperCase(),pname(o)+' launches '+c.name+'. "This is for the town," says the new chairman.');
  const rv=S.C[c.rival]; if(rv) wire(2,rv.name+' unimpressed',pname(S.P[rv.own])+' shrugs off the newcomers.');
  makeNewspaper();
  closeModal(); UI.tab='office'; render(); autosave();
  showPaper(0);
}
function titleScreen(){
  let has=false; try{ has=!!localStorage.getItem('nm_auto'); }catch(e){}
  openModal(`<div class="wz title"><div class="wz-logo big">NORTHMARCH</div><div class="wz-sub">A FOOTBALL DYNASTY</div><div class="title-art">${titleArt()}</div><p class="dim">Found a club. Build an institution. Leave a legacy.</p>${has?`<button class="btn" data-a="loadSlot" data-x="auto">Continue</button>`:''}<button class="btn" data-a="newGame">New game</button>${has?'':''}<button class="btn ghost" data-a="titleLoad">Load</button><p class="dim small">Chairman, not manager. Simple to play, deep to master.</p></div>`,'wzm');
}
function titleArt(){ const r=[]; for(let y=0;y<10;y++) for(let x=0;x<32;x++){ const crowd=y<4; const c=crowd?['#2b3a6b','#c8102e','#ffd23f','#ffffff','#1b2a55'][(x*7+y*3)%5]:(y===9||x===0||x===31?'#fff':(x+y)%2?'#1f7a3a':'#238a42'); r.push(`<rect x="${x}" y="${y}" width="1" height="1" fill="${c}"/>`);} return `<svg viewBox="0 0 32 10" width="100%" shape-rendering="crispEdges">${r.join('')}<rect x="15.5" y="4" width="1" height="6" fill="#fff" opacity=".7"/></svg>`; }
ACT.titleLoad=()=>{ const tmp=S; S=S||{my:null}; showMenuLite(); };
function showMenuLite(){ const slots=[1,2,3].map(i=>{ let info='empty'; try{ const r=localStorage.getItem('nm_save_'+i); if(r) info=JSON.parse(r).label||'saved'; }catch(e){} return {i,info}; }); openModal(`<div class="wz">${mhead('LOAD')}${slots.map(s=>`<button class="choice" data-a="loadSlot" data-x="${s.i}" ${s.info==='empty'?'disabled':''}><b>Slot ${s.i}</b><span>${esc(s.info)}</span></button>`).join('')}<label class="btn sm">Import file<input type="file" id="impf2" accept=".json" hidden></label></div>`,'wzm'); const f=$('#impf2'); if(f) f.onchange=e=>{ const file=e.target.files[0]; if(!file) return; const rd=new FileReader(); rd.onload=()=>{ try{ loadState(JSON.parse(rd.result)); closeModal(); }catch(err){ toast('Could not read that file.'); } }; rd.readAsText(file); }; }
window.addEventListener('load',()=>{ if(window.__NM_TEST) return; titleScreen(); });
