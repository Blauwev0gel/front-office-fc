/* ================= NORTHMARCH II: DEPTH SYSTEMS ================= */
/* ---------- dynamic organisation: the Chief Executive ---------- */
const BASE_ROLES=ROLES.slice();
function roles(){ return S&&S.my&&S.my.unl&&S.my.unl.ceo?BASE_ROLES.concat(['ceo']):BASE_ROLES; }
ROLEN.ceo='Chief Executive'; DEPTN.ceo='Executive';
MANDATES.ceo={style:{label:'Management style',opts:{delegator:'Let departments run',controller:'Tight central control',diplomat:'Keep everyone happy'}}};
PHIL.ceo={key:'style',opts:['delegator','controller','diplomat']};
PLANS.ceo=[
 {k:'restructure',n:'Restructure the back office',cost:20000,wk:8,d:'Clear lines of responsibility: every department can run one more project.',fx:()=>{S.my.mods.cap=(S.my.mods.cap||0)+1;}},
 {k:'culture',n:'Staff culture programme',cost:12000,wk:6,rep:true,d:'Away-days and shared goals: less infighting.',fx:()=>{S.my.friction=Math.max(S.my.friction||0,10); for(const r of roles()) if(staff(r)) addMem(staff(r),5,'A better workplace',true);}},
 {k:'computers',n:'Computerised club systems',cost:30000,wk:10,d:'Ticketing, payroll and scouting databases.',fx:()=>{S.my.mods.upkeep*=0.93; S.my.mods.scout+=1; S.my.mods.att*=1.02;}}
];
PLANS.commercial.push({k:'globaltour',n:'Far East tour',cost:60000,wk:4,rep:true,req:()=>S.my.unl.tour&&S.week<=4,d:'A summer tour to build a global brand.',fx:()=>{ const c=myClub(); book('Tour income',Math.round(400000*rf(0.7,1.3))); c.rep=clamp(c.rep+2,1,99); S.my.mods.merch*=1.05; idnAdd('commerce',4); }});
const CEO_TPL=['plan','dofSign','staffContract','raise','homesick','kitVote','party','bid','transferRequest','groundsman'];
function ceoStyle(s){ return !!staff('ceo')&&S.my.man.ceo&&S.my.man.ceo.style===s; }

/* ---------- small helpers ---------- */
function addPerm(p,v,t){ if(!p||!p.mem) return; addMem(p,v,t); if(p.mem[0]&&p.mem[0].t===t) p.mem[0].perm=1; }
function phist(p,t){ if(!p) return; p.hist=p.hist||[]; p.hist.push({y:S.year,t}); if(p.hist.length>24) p.hist.shift(); }
function thread(k,title,note,pids){ const my=S.my; let t=my.threads.find(x=>x.k===k&&x.open); if(!t){ t={k,title:title||k,y:S.year,notes:[],open:true,pids:pids||[]}; my.threads.unshift(t); if(my.threads.length>60) my.threads.pop(); } if(title) t.title=title; if(note){ t.notes.push({y:S.year,w:S.week,t:note}); if(t.notes.length>14) t.notes.shift(); } t.upd=S.t; return t; }
function closeThread(k,note){ const t=S.my.threads.find(x=>x.k===k&&x.open); if(!t) return; if(note) t.notes.push({y:S.year,w:S.week,t:note}); t.open=false; t.end=S.year; t.upd=S.t; }
function giveFav(pid,n,why){ if(!pid||!S.P[pid]) return; S.my.fav[pid]=Math.min(3,(S.my.fav[pid]||0)+n); if(why) addMem(S.P[pid],2,why,true); }
function oweFav(pid,n,why){ if(!pid||!S.P[pid]) return; S.my.owe[pid]=(S.my.owe[pid]||0)+n; S.my.oweWhy=S.my.oweWhy||{}; S.my.oweWhy[pid]=why; }
function useFav(pid){ if((S.my.fav[pid]||0)<1) return false; S.my.fav[pid]--; if(!S.my.fav[pid]) delete S.my.fav[pid]; return true; }
function grandkids(){ const kids=new Set(owner().kids||[]); return Object.values(S.P).filter(p=>p.fam==='dyn'&&p.parents&&p.parents.some(x=>kids.has(x))).length; }
function mayorOp(){ const m=S.P[S.my.town.mayor]; if(!m) return 0; if(m.fam==='dyn') return 60; return opinion(m); }
function defaultStadName(){ return pick(['Mill Lane','Station Road','The Meadow','Victoria Park','Brook Lane','Foundry Road','Chapel Street','The Old Rec']); }

/* ================= CLUB STATURE: growth unlocks new gameplay ================= */
const TIERS=[{n:'Village Club',min:0,unl:[]},{n:'Town Club',min:22,unl:['members','box']},{n:'Professional Club',min:40,unl:['ceo','feeder']},{n:'Established Club',min:60,unl:['foundation','council','naming']},{n:'Institution',min:82,unl:['hof','tour']},{n:'Giant',min:105,unl:['breakaway']}];
const UNLOCKS={
 members:{n:'Membership scheme',d:'Supporters can join as members: steady income, and a referendum on the biggest decisions if you choose to ask them.'},
 box:{n:'Directors\' box',d:'Invite a guest to every home match. Football is the finest place to do politics.'},
 ceo:{n:'Chief Executive',d:'Hire a CEO to coordinate departments, settle feuds and handle routine decisions for you.'},
 feeder:{n:'Feeder club',d:'Partner with a smaller club: our youngsters get games, their best prospects come to us first.'},
 foundation:{n:'Club Foundation',d:'A charitable arm in schools and hospitals: civic trust grows, old sins slowly fade.'},
 council:{n:'League politics',d:'Eligible to stand for the League Council, which sets the agenda for all 64 clubs.'},
 naming:{n:'Naming rights',d:'Corporations will pay handsomely to put their name on our ground.'},
 hof:{n:'Hall of Fame',d:'Honour the greatest players in club history. Legends become ambassadors.'},
 tour:{n:'Global brand',d:'Overseas tours become possible through the commercial department.'},
 breakaway:{n:'The breakaway question',d:'The biggest clubs whisper about a league of their own.'}
};
function statureScore(){ const c=myClub(),my=S.my; return Math.round((3-c.div)*14+c.rep*0.35+c.fac.stadium*3+Math.min(30,my.hist.trophies.length*3)+Math.min(10,my.hist.seasons.length*0.4)+Math.min(8,(my.members||0)/1500)); }
function tierOf(sc){ let t=0; TIERS.forEach((x,i)=>{ if(sc>=x.min) t=i; }); return t; }
function checkStature(quiet){ const my=S.my; const t=tierOf(statureScore()); my.tierNow=t; if(t>my.tier){ for(let i=my.tier+1;i<=t;i++) unlockTier(i,quiet); my.tier=t; } }
function plural(n){ return /(s|x|ch|sh)$/.test(n)?n+'es':n+'s'; }
function an(n){ return (/^[AEIOU]/.test(n)?'an ':'a ')+n; }
function unlockTier(i,quiet){
  const my=S.my, T=TIERS[i];
  for(const k of T.unl){ my.unl[k]=true; if(k==='ceo'){ my.man.ceo={style:'delegator'}; my.auto.ceo='free'; my.hc.ceo=1; my.staff.ceo=my.staff.ceo||null; } }
  if(quiet) return;
  addTimeline('The club became '+an(T.n)+'.'); prestige(8);
  wire(3,myClub().name+': now '+an(T.n.toLowerCase()),'The club has outgrown its old ways.');
  pushInbox({id:uid('m'),kind:'info',from:S.my.board[0]||null,title:cap(an(T.n))+' now',body:'The club has grown. With it come new responsibilities: '+T.unl.map(k=>UNLOCKS[k].n+' — '+UNLOCKS[k].d).join(' ')+' (See Club › Growth.)',t:S.t,y:S.year,w:S.week,read:false,done:true,pri:4});
  thread('growth','The rise of '+myClub().name,'Became '+an(T.n)+'.');
}

/* ---------- doctrines: identity becomes strategy ---------- */
const DOCTRINES={
 academy:{idn:'youth',n:'The Academy Way',pro:'Youth intake +3 quality; fans forgive defeats when three or more academy graduates play.',con:'Expensive signings anger the faithful.'},
 community:{idn:'community',n:'A Club for the Town',pro:'Affordable tickets please fans twice as much; membership grows faster; the council warms over time.',con:'Premium prices and corporate sponsors are seen as betrayal.'},
 ambition:{idn:'ambition',n:'Whatever It Takes',pro:'Players are far more willing to join; sponsors pay 10% more.',con:'Missing the season objective enrages fans and board.'},
 prudence:{idn:'prudence',n:'Living Within Our Means',pro:'Banks lend 3% cheaper; directors trust you more.',con:'Every week in the red costs board confidence.'},
 commerce:{idn:'commerce',n:'Brand First',pro:'Merchandise +25%, sponsorship +15%.',con:'Traditional fans slowly drift away; traditionalists despise you.'}
};
function hasDoc(k){ return !!(S&&S.my&&S.my.docs&&S.my.docs.includes(k)); }
function canAdopt(k){ const my=S.my; return !hasDoc(k)&&my.docs.length<2&&(my.idn[DOCTRINES[k].idn]||0)>=35; }
function adoptDoc(k){ const my=S.my; if(!canAdopt(k)) return; my.docs.push(k); fans(3); addTimeline('Adopted the doctrine "'+DOCTRINES[k].n+'".'); thread('doc_'+k,'Doctrine: '+DOCTRINES[k].n,'Adopted as a guiding principle of the club.'); wire(2,myClub().name+' declare: "'+DOCTRINES[k].n+'"',''); }
function abandonDoc(k){ const my=S.my; my.docs=my.docs.filter(x=>x!==k); fans(-6); my.idn[DOCTRINES[k].idn]=Math.max(0,(my.idn[DOCTRINES[k].idn]||0)-20); closeThread('doc_'+k,'Abandoned. Many felt betrayed.'); for(const id of my.board) addMem(S.P[id],-3,'Inconsistent leadership',true); }

/* ---------- directors' box ---------- */
function boxOptions(opp){ const my=S.my; const out=[], seen=new Set(); const add=(id,l)=>{ if(id&&!seen.has(id)&&S.P[id]&&S.P[id].alive&&id!==my.owner){ seen.add(id); out.push({id,l:l+': '+pname(S.P[id])}); } };
  if(opp) add(opp.own,'Visiting chairman'); add(my.town.mayor,'Mayor'); add(my.town.editor,'Editor'); add(my.town.trust,'Trust chair'); my.town.investors.forEach(i=>add(i,'Investor')); my.board.forEach(i=>add(i,'Director')); (my.pacts||[]).forEach(i=>add(i,'Ally')); if(S.council) S.council.seats.forEach(cid=>{ const c=S.C[cid]; if(c&&!c.mine) add(c.own,'League councillor'); }); familyIds().slice(0,4).forEach(i=>add(i,'Family'));
  out.push({id:'spon',l:'Sponsors\' executives'}); return out; }
function boxEffect(m,home,won,lost,opp){
  const my=S.my, g=my.boxGuest; if(!g||!home) return; my.boxGuest=null;
  const rep=g===my.lastGuest?0.5:1; my.lastGuest=g;
  if(g==='spon'){ spons(3*rep*(won?1.5:1)); slog('commercial','Sponsors\' executives enjoyed the hospitality.'); return; }
  const p=S.P[g]; if(!p) return;
  let v=(4+(won?3:lost?-1:1))*rep; if(m.derby&&won) v+=3;
  if(opp&&p.id===opp.own&&won&&(opp.rival===myClub().id||myClub().rival===opp.id)) v=-5;
  addMem(p,v,'Guest in the directors\' box',true);
  if(p.role==='mayor') council(1.5*rep); if(p.role==='editor') addMem(p,1,'Good copy',true);
  if(won&&(m.derby||m.cup!=null)&&chance(0.35)) giveFav(p.id,1,'An unforgettable day in your box');
  slog('commercial',pname(p)+' watched from the directors\' box'+(won?' and loved it.':lost?' — an awkward afternoon.':'.'));
}

/* ---------- feeder club & foundation & hall of fame ---------- */
function setFeeder(cid){ const my=S.my; if(my.feeder&&my.feeder.club===cid) return; if(my.feeder){ const old=S.C[my.feeder.club]; if(old) addMem(S.P[old.own],-10,'Ended our partnership'); } my.feeder={club:cid,since:S.year}; const c=S.C[cid]; addPerm(S.P[c.own],10,'Partnership with our club'); addTimeline('Feeder partnership with '+c.name+'.'); thread('feeder','Partnership with '+c.name,'Agreement signed.'); }
function inductHof(lid){ const my=S.my; const L=my.legends[lid]; if(!L||my.hof.some(h=>h.id===lid)) return; my.hof.push({id:lid,n:L.n,y:S.year,apps:L.apps,gls:L.gls}); book('Hall of Fame',-Math.round(10000*planScale())); fans(3); prestige(3); addTimeline(L.n+' inducted into the Hall of Fame.'); wire(2,L.n+' enters the '+myClub().short+' Hall of Fame',L.apps+' appearances, '+L.gls+' goals.'); const p=Object.values(S.P).find(x=>x.legendPid===lid); if(p) addPerm(p,25,'Inducted into the Hall of Fame'); }

/* ================= CAREERS: people outlive their jobs ================= */
function legendPerson(pl,L){
  const sk=clamp(Math.round(5+(pl.ab-35)/7+(pl.pers==='Leader'?3:0)+(pl.pers==='Professional'?2:0)+rf(-2,2)),3,18);
  const p=newPerson({fn:pl.fn,ln:pl.ln,sex:'m',born:pl.born,role:'none',skill:sk,traits:[pl.pers==='Leader'?'Charming':pl.pers==='Temperamental'?'Temperamental':pl.pers==='Loyal'?'Loyal':'Diligent',pick(Object.keys(TRAITS))],extra:{job:pl.pers==='Leader'||pl.pers==='Professional'?'manager':'youth',legendPid:pl.id,phil:null}});
  p.phil=pick(PHIL[p.job].opts); if(p.job==='manager'){ p.form=pick(Object.keys(FORMS)); p.style=pick(['attacking','balanced','defensive']); }
  p.title=L.apps>=100?'Club legend':'Former academy graduate'; if(pl.hist) p.hist=pl.hist.slice(-12); p.base=15; addPerm(p,15,L.apps+' games for the club');
  phist(p,'Retired after '+L.apps+' appearances and '+L.gls+' goals for '+myClub().name);
  return p;
}
function hireFromPool(job,lvl,cl){
  const pool=Object.values(S.P).filter(p=>p.alive&&p.role==='none'&&p.job===job&&age(p)<66&&p.skill>=lvl-3&&p.fam!=='dyn');
  if(pool.length&&chance(0.7)){ const p=pool.sort((a,b)=>b.skill-a.skill)[0]; p.free=null; phist(p,'Appointed manager of '+cl.name);
    const o=opinion(p);
    if(p.mem&&p.mem.some(m=>Math.abs(m.v)>=5)){ const t=thread('ex_'+p.id,pname(p)+' at '+cl.name,pname(p)+(o<-15?', who has not forgotten how you treated them,':o>15?', who remembers you fondly,':'')+' is the new manager of '+cl.name+'.',[p.id]); wire(2,'Familiar face: '+pname(p)+' takes over at '+cl.name,o<-15?'"I have a score to settle," he tells reporters.'.replace('he',p.sex==='f'?'she':'he'):'A return to management.'); }
    return p; }
  const m=genStaff(job,lvl); phist(m,'Appointed manager of '+cl.name); return m;
}
function pickChallenger(inc){
  const legends=Object.values(S.P).filter(p=>p.alive&&p.role==='none'&&p.legendPid&&age(p)>=35&&age(p)<70);
  if(legends.length&&chance(0.35)){ const p=pick(legends); p.role='candidate'; p.stance=inc.stance==='developer'?'community':'developer'; p.title='Mayoral candidate (club legend)'; phist(p,'Stood for mayor'); return p; }
  const ch=newPerson({role:'candidate',age:ri(35,60),extra:{stance:inc.stance==='developer'?'community':'developer'}}); ch.title='Mayoral candidate'; return ch;
}

/* ================= POLITICS: favours, pacts, council, raiders ================= */
function proposePact(pid){ const my=S.my; const p=S.P[pid]; if(my.pacts.includes(pid)) return 'Already allies.'; const o=opinion(p); if(o<25&&!useFav(pid)) return pname(p)+' is not ready to commit to you (needs a warm relationship or a favour owed).'; my.pacts.push(pid); addPerm(p,6,'Allies in the Assembly'); thread('pact_'+pid,'Alliance with '+pname(p),'Pact agreed: '+pname(p)+' of '+(S.C[p.club]?S.C[p.club].name:'—')+' will vote with us.',[pid]); prestige(2); return 'Pact agreed. '+pname(p)+' will back you in the League Assembly and at council elections.'; }
function initCouncil(){ const top=Object.values(S.C).filter(c=>!c.mine&&c.div<=1).sort((a,b)=>b.rep-a.rep).slice(0,8); const seats=shuffle(top.slice()).slice(0,5).map(c=>c.id); S.council={seats,president:seats[0],next:S.year+2,run:false,lobby:0,history:[]}; }
function tvDistMult(d){ const t=S.rules.tvDist||'balanced'; if(t==='top') return [1.25,1,0.85,0.8][d]; if(t==='solidarity') return [0.9,1,1.2,1.25][d]; return 1; }
function councilElection(){
  const C=S.council, my=S.my;
  const cands=Object.values(S.C).filter(c=>!c.mine&&c.div<=1).sort((a,b)=>b.rep-a.rep).slice(0,7).map(c=>({id:c.id,v:14+(c.rep-50)*0.4+gauss()*6+(C.seats.includes(c.id)?4:0)}));
  let mine=null;
  if(C.run){ let v=0; for(const c of Object.values(S.C)){ if(c.mine) continue; const o=S.P[c.own]; if(!o) continue; if(my.pacts.includes(o.id)||opinion(o)+gauss()*12>18) v++; } v+=C.lobby+Math.round(my.prestige/40)+(my.tier-2)*3+(C.seats.includes(my.club)?4:0);
    let favs=0; for(const c of Object.values(S.C)){ if(!c.mine&&favs<6&&useFav(c.own)){ v+=3; favs++; } }
    mine={id:my.club,v}; cands.push(mine); }
  cands.sort((a,b)=>b.v-a.v); const was=C.seats.includes(my.club);
  C.seats=cands.slice(0,5).map(x=>x.id);
  const won=C.seats.includes(my.club);
  C.history.push({y:S.year,seats:C.seats.slice(),mine:mine?mine.v:null});
  if(C.run){ inform(null,'League Council election',won?'You have won a seat on the League Council with '+mine.v+' votes. You will now set the Assembly agenda each season.':'You fell short with '+mine.v+' votes. The fifth seat needed '+Math.round(cands[4].v)+'.',4); wire(3,won?pname(owner())+' elected to League Council':pname(owner())+' misses out on League Council',''); thread('council','Life on the League Council',won?'Won a seat with '+mine.v+' votes.':'Lost the council election.'); if(won){ prestige(12); } }
  else if(was&&!won) inform(null,'Council seat lost','You did not stand again and have left the League Council.',2);
  // presidency
  const seatedOwners=C.seats.filter(id=>id!==my.club).map(id=>S.P[S.C[id].own]).filter(Boolean);
  if(won&&my.prestige>=180){ const support=seatedOwners.filter(o=>my.pacts.includes(o.id)||opinion(o)>20).length; if(support>=2){ C.president=my.club; inform(null,'President of the League','The council has elected you President of the Northmarch League. Each summer you will set how TV money is shared.',5); addTimeline(pname(owner())+' became President of the League.'); prestige(25); thread('council',null,'Elected President of the League.'); } else C.president=C.seats.find(x=>x!==my.club); }
  else C.president=C.seats.find(x=>x!==my.club)||C.seats[0];
  C.next=S.year+3; C.run=false; C.lobby=0;
}
function raiderTick(){
  const my=S.my;
  if(!my.raider){
    if(S.week%4===0&&my.tier>=2&&myShare()<80&&chance(0.006*my.tier)){
      const cands=Object.values(S.C).filter(c=>!c.mine&&S.P[c.own]&&['control','glory'].includes(S.P[c.own].amb)).map(c=>S.P[c.own]).concat(my.town.investors.map(i=>S.P[i]).filter(p=>p&&p.alive&&p.amb==='control'));
      const r=cands.filter(p=>opinion(p)<10&&!my.pacts.includes(p.id))[0];
      if(r){ my.raider={pid:r.id,t:S.t}; thread('raider','The '+r.ln+' takeover bid',pname(r)+' has begun buying shares in the club.',[r.id]); inform(null,'A predator circles',pname(r)+' ('+r.title+') is quietly approaching our shareholders. If they gather more shares than you hold, they will force a vote on your chairmanship. Win directors over, owe them favours, or buy their shares first.',4); wire(3,'Takeover rumours at '+myClub().short,pname(r)+' said to be building a stake.'); }
    }
    return;
  }
  const R=S.P[my.raider.pid];
  if(!R||!R.alive||S.t-my.raider.t>138||opinion(R)>30){ closeThread('raider','The takeover attempt fizzled out.'); my.raider=null; return; }
  if(S.week%4!==0) return;
  const sellers=Object.keys(my.shares).filter(id=>id!==my.owner&&id!==R.id&&S.P[id]&&S.P[id].fam!=='dyn'&&opinion(S.P[id])<15&&!(my.fav[id]>0));
  if(sellers.length&&chance(0.55)){ const s=pick(sellers); const amt=Math.min(my.shares[s],ri(2,6)); my.shares[s]-=amt; if(my.shares[s]<=0.01) delete my.shares[s]; my.shares[R.id]=(my.shares[R.id]||0)+amt; if(!my.board.includes(R.id)) my.board.push(R.id);
    const note=pname(R)+' bought '+amt.toFixed(1)+'% from '+pname(S.P[s])+' — now holding '+my.shares[R.id].toFixed(1)+'% (you: '+myShare().toFixed(1)+'%).'; thread('raider',null,note); inform(null,'Takeover: stake rising',note,4); }
  if((my.shares[R.id]||0)>myShare()){
    const conf=agmConfidence();
    if(!conf.pass) my.gameOver={why:pname(R)+' won the battle for control of '+myClub().name+'. An emergency meeting removed you as chairman. The '+my.dynName+' era is over.'};
    else { closeThread('raider','You survived '+pname(R)+'\'s challenge at an emergency meeting.'); addPerm(R,-20,'Beaten in the boardroom'); prestige(10); my.raider=null; inform(null,'Takeover defeated','The directors stood by you at the emergency meeting. '+pname(R)+' keeps the shares — and a grudge.',4); }
  }
}
function favoursTick(){
  const my=S.my;
  for(const pid of Object.keys(my.owe)){ const p=S.P[pid]; if(!p||!p.alive){ delete my.owe[pid]; continue; } if(chance(0.02)&&!evOnCd('callFav'+pid)&&!my.inbox.some(m=>!m.done&&m.tpl==='callFavour')){ queueEvent('callFavour',{pid}); setCd('callFav'+pid,20); } }
}
function resolveElection(){
  const my=S.my, E=my.election; const inc=S.P[E.inc], ch=S.P[E.ch];
  const dyn=[inc,ch].find(p=>p&&p.fam==='dyn');
  let s=0.5+(inc.stance==='developer'?-0.03:0.03)+0.04+gauss()*0.1;
  if(E.endorse&&!dyn){ const sway=0.04+my.sh.fans/1000+owner().sk.cha*0.004; s+=E.endorse===E.inc?sway:-sway; }
  if(dyn){ const pw=(my.sh.fans-50)/250+((dyn.sk?dyn.sk.cha:10)-10)*0.015+my.prestige/3000+(pressScore()-50)/250-0.06-my.secrets*0.03+E.donate/600000+(dyn.office==='Council leader'?0.06:0)-0.1*(1-Math.min(1,my.prestige/150)); s+=(dyn===inc?1:-1)*pw; }
  s+=(!dyn?(E.endorse===E.inc?1:E.endorse===E.ch?-1:0)*E.donate/400000:0);
  const win=s>=0.5?inc:ch, lose=win===inc?ch:inc;
  E.done=true; E.winner=win.id;
  const tn=S.towns[myClub().town].n;
  if(lose.fam==='dyn'){ if(lose.office==='Mayor') lose.office=lose.prevOffice||null; } else if(lose===inc){ inc.role='none'; inc.title='Former mayor'; phist(inc,'Lost the mayoral election'); } else { ch.role='none'; ch.title='Defeated candidate'; phist(ch,'Lost the mayoral election'); }
  if(win.fam==='dyn'){ if(win.office!=='Mayor'){ win.prevOffice=win.office||null; win.office='Mayor'; } win.stance=win.stance||'developer'; }
  else { win.role='mayor'; win.title='Mayor of '+tn; }
  if(win!==inc||win.fam==='dyn') phist(win,'Elected Mayor of '+tn);
  my.town.mayor=win.id;
  if(!dyn){ if(E.endorse===win.id){ addMem(win,20,'Backed me in the election'); giveFav(win.id,1); } else if(E.endorse===lose.id) addPerm(win,-20,'Backed my opponent'); }
  if(dyn){ const t=thread('mayor','The '+plural(my.dynName)+' at the town hall',win===dyn?pname(dyn)+' won the mayoral election.':pname(dyn)+' lost the mayoral election.'); if(win===dyn){ prestige(15); addTimeline(pname(dyn)+' elected Mayor of '+tn+'.'); } }
  wire(4,pname(win)+' wins mayoral election',(win===inc?'Re-elected':'A new broom at the town hall')+(win.fam==='dyn'?' — critics fear the club now runs the town.':' — a '+win.stance+' agenda.'));
  inform(null,'Election result',pname(win)+' has won.'+(dyn?'':(E.endorse?(E.endorse===win.id?' Your endorsement will be remembered fondly.':' The new mayor knows you backed the other side.'):'')),3);
}

/* ================= FAMILY: lives of their own ================= */
const GOALN={chair:'Wants to run the club',career:'Wants a career of their own',wealth:'Wants to be rich',fame:'Wants to be famous',love:'Wants a happy family life'};
const CAREERN={business:'Business',politics:'Politics',media:'Media',football:'Football'};
const LAWN={chosen:'Chosen heir — you name your successor',primogeniture:'Eldest child inherits — no favourites',partition:'Partition — the heir leads, siblings share half your stake'};
function assignGoal(p){ const t=p.traits; p.goal=t.includes('Ambitious')?'chair':t.includes('Greedy')?'wealth':t.includes('Charming')?'fame':t.includes('Humble')||t.includes('Honest')?'love':t.includes('Diligent')?'career':pick(['chair','career','wealth','fame','love','career']); }
function skillFor(p){ return {business:p.sk.biz,politics:p.sk.cun,media:p.sk.cha,football:p.sk.foot}[p.career]||5; }
function careerStep(p){
  const my=S.my; p.cl=Math.min(5,(p.cl||0)+1); const L=p.cl; p.careerMilestones=p.careerMilestones||{}; const milestone=L>(p.careerMilestones[p.career]||0); p.careerMilestones[p.career]=Math.max(L,p.careerMilestones[p.career]||0); let txt=null;
  if(p.career==='business'){ p.sk.biz=clamp(p.sk.biz+1,0,20);
    if(milestone&&L===2){ const types=Object.keys(BIZ).filter(t=>!hasBiz(t)); if(types.length){ const t=pick(types); const b=addBusiness(t,true); b.mgr=p.id; b.name=p.fn+'\'s '+BIZ[t].n; txt=pname(p)+' founded '+b.name+' — a new family business.'; } }
    else if(milestone&&L===4){ const v=Math.round(200000*rf(0.5,1.5)*(S.econ||1)); wealth(v); txt=pname(p)+' sold a venture and put '+money(v)+' into the family fortune.'; }
    else if(milestone&&L===5) txt=pname(p)+' is now one of the richest people in the region.'; }
  if(p.career==='politics'){ p.sk.cun=clamp(p.sk.cun+1,0,20);
    if(milestone&&L===2&&p.office!=='Mayor'){ p.office='Councillor'; council(5); txt=pname(p)+' was elected to the town council.'; }
    else if(milestone&&L===4&&p.office!=='Mayor'){ p.office='Council leader'; council(5); txt=pname(p)+' now leads the council group — a run for mayor beckons.'; } }
  if(p.career==='media'){ p.sk.cha=clamp(p.sk.cha+1,0,20);
    if(milestone&&L===2){ p.office='Gazette columnist'; addMem(editor(),8,'A family member writes for us'); txt=pname(p)+' landed a weekly column in the Gazette.'; }
    else if(milestone&&L===4){ p.office='TV pundit'; fans(4); prestige(3); txt=pname(p)+' is now a regular on regional television.'; } }
  if(p.career==='football'){ p.sk.foot=clamp(p.sk.foot+1,0,20);
    if(milestone&&L===2){ p.office='Coach'; txt=pname(p)+' qualified as a football coach.'; }
    else if(L>=4&&!Object.values(my.staff).includes(p.id)&&p.role!=='manager'&&chance(0.6)){ const cl=pick(Object.values(S.C).filter(c=>!c.mine&&c.div>=Math.max(0,myClub().div-1)));
      if(cl){ const old=S.P[cl.mgr]; if(old){ old.role='none'; old.club=null; old.job='manager'; } p.role='manager'; p.club=cl.id; cl.mgr=p.id; p.form=pick(Object.keys(FORMS)); p.style=pick(['attacking','balanced','defensive']); p.phil='tophalf'; p.skill=clamp(nepoSkill(p,'manager')+2,4,18); p.office='Manager of '+cl.name; txt=pname(p)+' has been appointed manager of '+cl.name+'! Family on the opposite bench.'; } } }
  if(txt){ phist(p,txt); inform(null,'Family: '+pname(p),txt,2); thread('career_'+p.id,pname(p)+': a life of their own',txt,[p.id]); addTimeline(txt); }
}
function familyCareerSeason(){
  const my=S.my, o=owner(), heir=currentHeir();
  for(const p of activeDynastyIds().map(id=>S.P[id])){
    if(!p||!p.sk||p.id===o.spouse) continue; const a=age(p);
    if(a>=16&&!p.goal) assignGoal(p);
    if(a<18) continue;
    if(!p.career){ const best=Object.keys(p.sk).sort((x,y)=>p.sk[y]-p.sk[x])[0]; p.career={biz:'business',cun:'politics',cha:'media',foot:'football'}[best]; p.cl=0; phist(p,'Began a career in '+CAREERN[p.career].toLowerCase()); }
    if(!Object.values(my.staff).includes(p.id)&&p.title!=='Chairman Emeritus'&&a<70){
      const drive=p.goal==='career'||p.goal==='fame'?0.12:p.goal==='love'?-0.08:0;
      const odds=clamp(0.15+skillFor(p)*0.025+drive+(p.traits.includes('Diligent')?0.12:0)-(p.traits.includes('Reckless')?0.08:0),0.08,0.85);
      if(chance(odds)) careerStep(p);
      else if((p.cl||0)>0&&chance(p.traits.includes('Reckless')?0.25:0.10)){
        p.cl=Math.max(0,p.cl-1); phist(p,'Career setback in '+CAREERN[p.career].toLowerCase());
        inform(null,'Family: '+pname(p),pname(p)+' has suffered a career setback in '+CAREERN[p.career].toLowerCase()+'.',2);
      }
    }
    if(p.goal==='chair'&&heir&&heir.id!==p.id&&a>=20&&((o.kids||[]).includes(p.id)||(my.shares[p.id]||0)>0)){ addMem(p,-4,'Passed over for the chairmanship',true); if(chance(0.3)&&!evOnCd('sib'+p.id)){ queueEvent('siblingRivalry',{pid:p.id,heir:heir.id}); setCd('sib'+p.id,92); } }
    if(p.goal==='wealth'&&familyIds().includes(p.id)) addMem(p,my.lifestyle==='lavish'?3:my.lifestyle==='modest'?-4:0,'The household purse',true);
    if(p.goal==='love'&&p.spouse) addMem(p,2,'Happy at home',true);
    if(p.goal==='fame'&&p.office) addMem(p,3,'Making a name for myself',true);
  }
  my.legit=clamp((my.legit==null?70:my.legit)+8,0,100);
  const em=Object.values(S.P).find(p=>p.fam==='dyn'&&p.alive&&p.title==='Chairman Emeritus');
  if(em&&chance(0.4)) queueEvent('emeritus',{pid:em.id});
}
function giftShares(pid,pct){ const my=S.my; if(myShare()-pct<1) return; my.shares[my.owner]-=pct; my.shares[pid]=(my.shares[pid]||0)+pct; if(!my.board.includes(pid)) my.board.push(pid); const p=S.P[pid]; addPerm(p,12,'Given a stake in the club'); phist(p,'Received '+pct+'% of the club'); addTimeline(pname(p)+' received '+pct+'% of the club from '+pname(owner())+'.'); }

/* ================= AMBITIONS: a life's work per chairman ================= */
const AMBS={
 promote:{n:'Win promotion',d:'Take the club up a division.',av:()=>myClub().div>0,ok:a=>S.my.hist.seasons.some(s=>s.y>=a.y&&(s.res==='Promoted'||(s.res==='Champions'&&s.div>0))),pr:15},
 title:{n:'Win a league title',d:'Finish first in any division.',ok:a=>S.my.hist.seasons.some(s=>s.y>=a.y&&s.pos===1),pr:25},
 cup:{n:'Lift the Northmarch Cup',d:'Win the cup final.',ok:a=>S.my.hist.trophies.some(t=>t.y>=a.y&&t.n===CUPNAME),pr:30},
 top:{n:'The big time',d:'Reach Division One.',av:()=>myClub().div>0,ok:()=>myClub().div===0,pr:40},
 champions:{n:'Champions of Northmarch',d:'Win Division One.',av:()=>myClub().div<=1,ok:a=>S.my.hist.seasons.some(s=>s.y>=a.y&&s.div===0&&s.pos===1),pr:60},
 stadium:{n:'A cathedral of football',d:'Build a 16,000-capacity stadium.',av:()=>myClub().fac.stadium<5,ok:()=>myClub().fac.stadium>=5,pr:30},
 academy:{n:'Homegrown heroes',d:'Five academy graduates in the manager\'s first XI.',ok:()=>xiList(pickXI(myClub())).filter(p=>p.yth).length>=5,pr:30},
 beloved:{n:'The people\'s chairman',d:'Supporters\' mood of 90 or more.',av:()=>S.my.sh.fans<85,ok:()=>S.my.sh.fans>=90,pr:15},
 mayor:{n:'Town hall',d:'Win the mayoralty yourself or through a family member.',ok:()=>{ const m=S.P[S.my.town.mayor]; return !!m&&m.fam==='dyn'; },pr:35},
 council:{n:'A seat at the table',d:'Win a seat on the League Council.',av:()=>S.my.unl.council&&!S.council.seats.includes(S.my.club),ok:()=>S.council.seats.includes(S.my.club),pr:30},
 president:{n:'President of the League',d:'Be elected League President.',av:()=>S.council.seats.includes(S.my.club),ok:()=>S.council.president===S.my.club,pr:60},
 rich:{n:'A great fortune',d:'Personal wealth of £10m.',av:()=>S.my.wealth<5e6,ok:()=>S.my.wealth>=10e6,pr:25},
 empire:{n:'Business empire',d:'Own five businesses.',av:()=>S.my.biz.length<5,ok:()=>S.my.biz.length>=5,pr:25},
 solvent:{n:'Sound money',d:'Three profitable seasons in a row.',ok:a=>{ const s=S.my.hist.seasons.filter(x=>x.y>=a.y).slice(-3); return s.length===3&&s.every(x=>x.profit>0); },pr:20},
 majority:{n:'Undisputed owner',d:'Hold 85% of the shares.',av:()=>myShare()<85,ok:()=>myShare()>=85,pr:20},
 family:{n:'A growing house',d:'See three grandchildren born.',av:()=>grandkids()<3,ok:()=>grandkids()>=3,pr:20},
 alliance:{n:'Friends in high places',d:'Hold pacts with three fellow chairmen.',ok:()=>S.my.pacts.length>=3,pr:20},
 legends:{n:'Keepers of the flame',d:'Induct three players into the Hall of Fame.',av:()=>S.my.unl.hof,ok:()=>S.my.hof.length>=3,pr:20},
 culture:{n:'A club with a soul',d:'Adopt two club doctrines.',ok:()=>S.my.docs.length>=2,pr:20}
};
function ambitionOptions(){ const my=S.my; const done=new Set(my.ambDone.filter(a=>a.by===my.owner).map(a=>a.k)); const ks=Object.keys(AMBS).filter(k=>!done.has(k)&&(!AMBS[k].av||AMBS[k].av())); return shuffle(ks).slice(0,3); }
function checkAmbition(){
  const my=S.my, a=my.amb; if(!a) return; const A=AMBS[a.k]; if(!A) { my.amb=null; return; }
  let ok=false; try{ ok=A.ok(a); }catch(e){}
  if(!ok) return;
  my.ambDone.push({k:a.k,y:S.year,by:my.owner,who:pname(owner())}); my.amb=null;
  prestige(A.pr); const o=owner(); const sk=pick(Object.keys(o.sk)); o.sk[sk]=clamp(o.sk[sk]+1,0,20);
  addTimeline(pname(o)+' fulfilled a life\'s ambition: '+A.n+'.');
  pushInbox({id:uid('m'),kind:'info',from:my.owner,title:'★ Ambition fulfilled: '+A.n,body:'Prestige +'+A.pr+'. Your '+SKILLN[sk]+' improves. What next?',t:S.t,y:S.year,w:S.week,read:false,done:true,pri:4});
  queueEvent('chooseAmbition',{});
}

/* ================= PROMISES & CHRONICLE ================= */
function makePromise(o){ const my=S.my; const pr={id:uid('pm'),made:S.year,div0:myClub().div,...o}; my.promises.push(pr); thread('promise_'+pr.id,'Promise: '+o.txt,'Promised '+(o.to==='fans'?'the supporters':pname(S.P[o.to]))+', to be kept by '+seasonLabel(o.by)+'.'); return pr; }
const PROMISE_OK={
 promotion:pr=>myClub().div<pr.div0,
 stadium:pr=>myClub().fac.stadium>=pr.target,
 tickets:pr=>!pr.broken,
 youth:pr=>xiList(pickXI(myClub())).filter(p=>p.yth).length>=pr.target,
 funds:pr=>S.my.budget.transfer>=pr.target,
 foundation:pr=>!!S.my.foundation||S.my.idn.community>=60
};
function resolvePromise(pr,kept){
  const my=S.my; pr.done=true; pr.kept=kept; const p=pr.to==='fans'?null:S.P[pr.to];
  if(kept){ if(p) addPerm(p,15,'Kept a promise: '+pr.txt); else fans(8); prestige(3); addTimeline('Kept a promise: '+pr.txt+'.'); closeThread('promise_'+pr.id,'Kept.'); }
  else { if(p) addPerm(p,-25,'Broke a promise: '+pr.txt); else { fans(-12); addPerm(trustP(),-15,'Broke a promise to the fans'); } prestige(-5); addTimeline('Broke a promise: '+pr.txt+'.'); closeThread('promise_'+pr.id,'Broken. It will not be forgotten.'); wire(3,'Broken promise at '+myClub().short,'"'+pr.txt+'" — remember that?'); }
  inform(null,(kept?'Promise kept: ':'Promise broken: ')+pr.txt,kept?'You did what you said you would do. People remember.':'You gave your word and did not keep it. People remember that too.',3);
}
function checkPromises(final){
  for(const pr of S.my.promises.filter(p=>!p.done)){
    if(pr.kind==='tickets'&&S.my.man.commercial.tix!=='affordable'){ pr.broken=true; resolvePromise(pr,false); continue; }
    if(!final) continue;
    let ok=false; try{ ok=PROMISE_OK[pr.kind](pr); }catch(e){}
    if(pr.kind==='tickets'){ if(S.year>=pr.by) resolvePromise(pr,ok); continue; }
    if(ok) resolvePromise(pr,true); else if(S.year>=pr.by) resolvePromise(pr,false);
  }
}
function archiveLine(){ const tl=S.my.hist.timeline; const pool=tl.filter(t=>[10,20,25,30,40,50,75].includes(S.year-t.y)); if(!pool.length) return null; const t=pick(pool); return {ago:S.year-t.y,txt:t.txt}; }

/* ================= WEEKLY & SEASONAL HOOKS ================= */
function deepWeekly(){
  const my=S.my, c=myClub();
  checkStature(false);
  if(my.unl.members){ const base=(my.attHist&&my.attHist.length)?my.attHist:(my.attHistPrev&&my.attHistPrev.length?my.attHistPrev:[1000]); const target=avg(base)*0.5*(my.sh.fans/60)*(hasDoc('community')?1.3:1); my.members=Math.max(0,Math.round((my.members||0)+(target-(my.members||0))*0.05)); const fee=([60,45,30,20,15,12,10,8][c.div]||8); if(my.members) book('Memberships',Math.round(my.members*fee/46)); }
  if(my.foundation){ book('Foundation',-Math.round(1500*planScale())); my.sh.council+=0.08; my.sh.fans+=0.04; idnAdd('community',0.15); my.secrets=Math.max(0,my.secrets-0.02); if(S.week%8===0) addMem(editor(),1,'Foundation work',true); }
  // the board fills long vacancies with an interim appointment
  my.vacW=my.vacW||{};
  for(const r of roles()){ if(staff(r)){ my.vacW[r]=0; continue; } my.vacW[r]=(my.vacW[r]||0)+1; if(my.vacW[r]>=3){ const ids=hireCandidates(r); const pick1=ids.map(id=>S.P[id]).filter(p=>p&&willingStaff(p)).sort((a,b)=>a.skill-b.skill)[0]; if(pick1){ appointStaff(r,pick1.id); my.cands=null; my.vacW[r]=0; inform(r,'Interim '+ROLEN[r]+' appointed','With the post empty for three weeks, the board appointed '+pname(pick1)+' (skill '+pick1.skill+') as '+ROLEN[r]+'. You can replace them under Club › Staff.',3); } } }
  const ceo=staff('ceo');
  if(ceo){ if(my.man.ceo.style==='diplomat') my.friction=(my.friction||0)*(1-0.08*ceo.skill/12);
    if(my.auto.ceo==='free') for(const m of pendingDecisions()) if(CEO_TPL.includes(m.tpl)&&S.t-m.t>=1){ resolveMsg(m.id,m.def); m.auto=true; m.byCeo=true; slog('ceo',pname(ceo)+' handled: '+m.title+'.'); } }
  if(hasDoc('prudence')&&my.cash<0&&S.week%2===0) for(const id of my.board) addMem(S.P[id],-1,'The club is in the red',true);
  checkPromises(false);
  if(S.week%4===0) checkAmbition();
  // council campaign & elections
  const C=S.council;
  if(C&&C.next===S.year){ if(S.week===4&&my.unl.council&&!C.asked){ C.asked=S.year; queueEvent('councilRun',{}); } if(S.week===8){ councilElection(); C.asked=null; } }
  // feud threads with rival family
  if(S.week%8===0){ const rv=S.C[c.rival]; const ro=rv&&S.P[rv.own]; if(ro){ const o=opinion(ro); if(o<-35) thread('feud_'+rv.id,'Feud with the '+plural(ro.ln)+' of '+rv.name,o<-60?'The hatred runs deep.':'Relations with '+pname(ro)+' have soured.'); else if(o>15&&my.threads.some(t=>t.k==='feud_'+rv.id&&t.open)) closeThread('feud_'+rv.id,'Peace, of a kind, with '+pname(ro)+'.'); } }
  raiderTick(); favoursTick();
  if(my.naming&&S.t>=my.naming.until){ inform('commercial','Naming deal ends','The '+my.stadName+' deal has expired. The ground is '+my.stadOrig+' again.',2); my.stadName=my.stadOrig; my.naming=null; fans(4); }
  if(my.naming) book('Naming rights',my.naming.wk);
  if(my.breakaway){ if(S.week===20&&chance(0.3)){ my.breakaway=false; my.mods.tvX=1; fans(-8); prestige(-25); book('League fine',-Math.round(2000000)); wire(5,'BREAKAWAY LEAGUE COLLAPSES','The rebels crawl back. Fines and humiliation follow.'); thread('breakaway',null,'The breakaway collapsed. We paid the price.'); closeThread('breakaway'); addTimeline('The breakaway league collapsed.'); } }
}
function deepSeasonEnd(season){
  const my=S.my;
  checkPromises(true); checkAmbition();
  if(hasDoc('ambition')&&my.lastObj&&!my.lastObj.met){ fans(-8); for(const id of my.board) addMem(S.P[id],-6,'"Whatever it takes" — and still failing'); }
  if(my.man.commercial.tix==='premium') idnAdd('commerce',4);
  if(my.feeder){ const fc=S.C[my.feeder.club]; if(fc){ book('Feeder club',-Math.round(20000*planScale())); giveFav(fc.own,1); addMem(S.P[fc.own],3,'The partnership pays',true); } }
  for(const pid of my.pacts.slice()){ const p=S.P[pid]; if(!p||!p.alive||opinion(p)<5){ my.pacts=my.pacts.filter(x=>x!==pid); closeThread('pact_'+pid,'The alliance dissolved.'); if(p) inform(null,'Alliance ended',pname(p)+' no longer considers themselves bound to you.',2); } }
  if(S.council&&S.council.seats.includes(my.club)&&chance(0.25)){ my.secrets+=0.5; wire(2,'Conflict of interest?','The Gazette questions the chairman\'s dual role at the League.'); }
  for(const h of my.hof){ const p=Object.values(S.P).find(x=>x.legendPid===h.id&&x.alive); if(p) fans(0.5); }
  familyCareerSeason(); bailSeason();
}
function deepSeasonStart(){
  const my=S.my, c=myClub();
  if(!S.council) initCouncil();
  if(S.council.president===my.club) queueEvent('tvDeal',{});
  if(S.council.seats.includes(my.club)&&S.assembly) queueEvent('chooseMotion',{});
  if(my.unl.naming&&!my.naming&&!evOnCd('naming')){ queueEvent('namingRights',{}); setCd('naming',46*4); }
  if(my.unl.breakaway&&c.div===0&&!my.flags.breakaway){ my.flags.breakaway=1; queueEvent('breakaway',{}); }
  const yrs=S.year-c.founded; if([10,25,50,75,100].includes(yrs)) queueEvent('anniversary',{yrs});
  if(c.div>0&&my.sh.fans<65&&!evOnCd('fanPromise')&&chance(0.5)){ queueEvent('fanPromise',{}); setCd('fanPromise',92); }
  if((my.legit==null?70:my.legit)<45&&!evOnCd('challenge')){ const ch=my.board.map(id=>S.P[id]).find(p=>p&&p.fam!=='dyn'&&(p.amb==='control'||p.amb==='glory')); if(ch){ queueEvent('boardChallenge',{pid:ch.id}); setCd('challenge',60); } }
  if(!my.amb&&!my.inbox.some(m=>!m.done&&m.tpl==='chooseAmbition')) queueEvent('chooseAmbition',{});
  if(my.feeder&&S.C[my.feeder.club]) addOpp('feederTalent',{});
}

/* ================= NEW DILEMMAS ================= */
Object.assign(EV,{
 chooseAmbition:{make:c=>{ const opts=ambitionOptions(); if(!opts.length) return null; c.opts=opts; return {from:S.my.owner,title:'What will '+owner().fn+' be remembered for?',body:'Every chairman chases something bigger than a single season. Choose a life\'s ambition — fulfilling it brings prestige and growth. You can only pursue one at a time.',choices:opts.map(k=>({t:AMBS[k].n,tip:AMBS[k].d+' · prestige +'+AMBS[k].pr})),def:0,exp:6,pri:3}; },
  fx:(i,c)=>{ const k=c.opts[i]; S.my.amb={k,y:S.year,by:S.my.owner}; return 'Your ambition: '+AMBS[k].n+'.'; }},
 callFavour:{make:c=>{ const p=S.P[c.pid]; if(!p) return null; const my=S.my; const why=(my.oweWhy||{})[c.pid]||'past help';
   let kind='money', ask='"Remember '+why+'? I need '+money(Math.round(25000*planScale()))+' for a cause close to my heart."';
   if(p.role==='owner'&&p.club&&S.C[p.club]){ const pl=squadPlayers(myClub()).filter(x=>x.flag!=='keep').sort((a,b)=>b.ab-a.ab)[ri(2,6)]; if(pl){ kind='player'; c.plid=pl.id; ask='"You owe me for '+why+'. Sell me '+pname(pl)+' for '+money(Math.round(valueFor(pl)*0.6))+'. Friends do that for friends."'; } }
   else if(my.shares[c.pid]){ kind='dividend'; ask='"I backed you over '+why+'. Now I want a dividend of '+money(Math.round(Math.max(0,my.cash)*0.08))+' paid this season."'; }
   else if(p.role==='mayor'){ kind='money'; ask='"The council helped you with '+why+'. Now the town needs a new park, and the club will pay '+money(Math.round(25000*planScale()))+' towards it."'; }
   c.kind=kind; return {from:c.pid,title:pname(p)+' calls in a favour',body:ask,choices:[{t:'Honour the debt',tip:'Your word is your bond'},{t:'Refuse',tip:'They will never forget'}],def:0,exp:3}; },
  fx:(i,c)=>{ const p=S.P[c.pid], my=S.my; if(!p) return ''; if(i===1){ delete my.owe[c.pid]; addPerm(p,-30,'Broke their word to me'); thread('debt_'+c.pid,'A debt refused',pname(p)+' asked for a favour in return and was turned down.',[c.pid]); return pname(p)+' will not forget this.'; }
   my.owe[c.pid]--; if(my.owe[c.pid]<=0) delete my.owe[c.pid];
   if(c.kind==='player'){ const pl=S.PL[c.plid]; if(pl&&pl.club===my.club){ const fee=Math.round(valueFor(pl)*0.6); transferPlayer(pl,myClub(),S.C[p.club],fee); wire(2,pl.ln+' joins '+S.C[p.club].name+' in cut-price deal','Eyebrows raised.'); } }
   else if(c.kind==='dividend') payDividend(Math.round(Math.max(0,my.cash)*0.08));
   else book('Favours',-Math.round(25000*planScale()));
   addPerm(p,10,'Kept their word'); return 'Debt honoured.'; }},
 siblingRivalry:{make:c=>{ const p=S.P[c.pid], h=S.P[c.heir]; if(!p||!h||!p.alive||!h.alive) return null; return {from:c.pid,title:p.fn+' wants the succession',body:'"Why '+h.fn+'? I am '+(p.sk.biz+p.sk.cha+p.sk.cun>h.sk.biz+h.sk.cha+h.sk.cun?'more capable and everyone knows it':'just as much your child')+'. Name me heir — or at least give me a real stake in what this family has built."',choices:[{t:'Name '+p.fn+' as heir',tip:h.fn+' will feel betrayed'},{t:'Give '+p.fn+' 5% of your shares',tip:'A voice on the board — and a vote'},{t:'Refuse',tip:'Risk of a family rupture'}],def:2,exp:4}; },
  fx:(i,c)=>{ const p=S.P[c.pid], h=S.P[c.heir], my=S.my; if(i===0){ my.heir=p.id; addPerm(h,-25,'Disinherited for my sibling'); addMem(p,20,'Named heir'); thread('heirs','A house divided',p.fn+' replaced '+h.fn+' as heir.'); return p.fn+' is the new heir.'; }
   if(i===1){ if(myShare()>8) giftShares(p.id,5); return p.fn+' now has a say in the boardroom.'; }
   addPerm(p,-20,'Denied my birthright'); if(opinion(p)<-30&&chance(0.4)){ const rv=S.C[myClub().rival]; p.defected=true; p.office=rv?'Director at '+rv.name:'Estranged'; phist(p,'Broke with the family'+(rv?' and joined '+rv.name:'')); fans(-3); thread('heirs','A house divided',p.fn+' has broken with the family'+(rv?' and joined the board of '+rv.name:'')+'.'); wire(4,'FAMILY RIFT: '+p.fn.toUpperCase()+' '+p.ln.toUpperCase()+' WALKS OUT',rv?'And straight into the boardroom of '+rv.name+'.':''); return p.fn+' has walked out on the family.'; } thread('heirs','A house divided',p.fn+' was refused and is bitter.'); return p.fn+' storms out.'; }},
 contestWill:{make:c=>{ const p=S.P[c.pid]; if(!p) return null; return {from:c.pid,title:p.fn+' contests the succession',body:p.fn+', the eldest, challenges the new chairman\'s right to inherit. Lawyers are circling. The directors are watching to see how you handle your own family.',choices:[{t:'Buy them off',tip:money(Math.round(Math.max(50000,S.my.wealth*0.12)))+' personal'},{t:'Grant them 10% of the club',tip:'Peace, at a price in control'},{t:'Fight it in court',tip:'Cunning check; losing costs shares'},{t:'Call a family council',tip:'Charisma check'}],def:0,exp:4}; },
  fx:(i,c)=>{ const p=S.P[c.pid], my=S.my, o=owner(); if(i===0){ const v=Math.round(Math.max(50000,my.wealth*0.12)); wealth(-v); addMem(p,15,'Compensated'); return 'Settled for '+money(v)+'.'; } if(i===1){ giftShares(p.id,Math.min(10,Math.floor(myShare()-1))); return p.fn+' accepts a seat on the board.'; }
   if(i===2){ if(rnd()<0.35+(o.sk.cun-10)*0.05){ my.legit=clamp(my.legit+10,0,100); addPerm(p,-25,'Humiliated in court'); return 'The court upheld the will.'; } giftShares(p.id,Math.min(15,Math.floor(myShare()-1))); my.legit=clamp(my.legit-15,0,100); wire(3,'Chairman loses court battle to sibling',''); return 'You lost. '+p.fn+' was awarded 15% of the club.'; }
   if(chaCheck(0.45)){ addMem(p,20,'A family reconciled'); my.legit=clamp(my.legit+5,0,100); return 'A long night around the kitchen table. Peace.'; } addPerm(p,-15,'Patronised at the family council'); return 'Voices were raised. Nothing was settled.'; }},
 boardChallenge:{make:c=>{ const p=S.P[c.pid]; if(!p) return null; return {from:c.pid,title:'The board tests the new chairman',body:pname(p)+' openly questions whether you are fit to lead: "Your predecessor earned our trust. You have not — yet."',choices:[{t:'Win them over privately',tip:'Charisma check'},{t:'Promise promotion within two seasons',tip:'A public commitment'},{t:'Concede them more influence',tip:'They gain standing; you gain calm'}],def:2}; },
  fx:(i,c)=>{ const p=S.P[c.pid], my=S.my; if(i===0){ if(chaCheck(0.45)){ addMem(p,15,'Earned my respect'); my.legit=clamp(my.legit+12,0,100); return 'Respect, grudgingly given.'; } addMem(p,-8,'Unconvincing'); return 'You failed to convince them.'; }
   if(i===1){ makePromise({to:p.id,kind:'promotion',by:S.year+1,txt:'Promotion within two seasons'}); my.legit=clamp(my.legit+8,0,100); return 'They will hold you to it.'; }
   addPerm(p,15,'Given a stronger voice'); giveFav(p.id,0); my.legit=clamp(my.legit+6,0,100); oweFav(p.id,1,'your shaky start'); return pname(p)+' is placated — and you owe them one.'; }},
 emeritus:{make:c=>{ const p=S.P[c.pid]; if(!p) return null; const topic=pick(['the manager you appointed','the ticket prices','how you treat the old directors','the transfer policy','your lack of ambition','your recklessness']); return {from:c.pid,title:p.fn+' has opinions',body:'Your predecessor, '+pname(p)+', is unhappy about '+topic+' and has been saying so in the club bar. "In my day..."',choices:[{t:'Ask for their counsel',tip:'They feel valued; you gain their insight'},{t:'Ignore them',tip:'They feel sidelined'},{t:'Ask them to step back publicly',tip:'Asserts your authority'}],def:1}; },
  fx:(i,c)=>{ const p=S.P[c.pid], my=S.my, o=owner(); if(i===0){ addMem(p,10,'Asked for my counsel'); const best=Object.keys(p.sk||{}).sort((a,b)=>p.sk[b]-p.sk[a])[0]; if(best&&o.sk[best]<p.sk[best]) o.sk[best]=clamp(o.sk[best]+1,0,20); return 'Wise words, mostly.'; } if(i===1){ addMem(p,-6,'Sidelined'); return 'The grumbling continues.'; } addPerm(p,-15,'Pushed aside by my own successor'); my.legit=clamp(my.legit+6,0,100); return 'The club now knows who is in charge.'; }},
 namingRights:{make:c=>{ const cl=myClub(); const wk=Math.round((2000+cl.rep*cl.rep*1.2)*DIVMULT[cl.div]/100)*100; c.wk=wk; c.name=pick(['Vortex','Apex','Meridian','Kestrel','Nordline','Sunburst'])+' '+pick(['Arena','Stadium','Park','Dome']); return {from:S.my.staff.commercial,title:'Naming rights offer',body:'A corporation offers '+money(wk)+'/wk for five seasons to rename '+S.my.stadName+' as "'+c.name+'". The traditionalists will be appalled.'+(S.my.unl.members?' You could ask the members first.':''),choices:[{t:'Take the money',tip:'Fans −10, commercial identity +'},...(S.my.unl.members?[{t:'Put it to a members\' vote',tip:'Their verdict binds you'}]:[]),{t:'Never',tip:'Fans +3'}],def:S.my.unl.members?1:1,exp:4}; },
  fx:(i,c)=>{ const my=S.my; const yes=()=>{ my.stadOrig=my.stadOrig||my.stadName; my.naming={wk:c.wk,until:S.t+46*5,name:c.name}; my.stadName=c.name; idnAdd('commerce',10); addTimeline('The ground was renamed '+c.name+'.'); thread('naming','The '+c.name,'The ground was renamed for '+money(c.wk)+'/wk.'); };
   const memb=my.unl.members?1:-1;
   if(i===0){ yes(); fans(-10); for(const p of Object.values(S.P)) if(p.alive&&p.traits&&p.traits.includes('Traditionalist')&&p.mem) addMem(p,-6,'Sold the name of our ground'); return 'Welcome to '+c.name+'.'; }
   if(i===memb){ const ok=rnd()<0.25+my.sh.fans/400+(hasDoc('commerce')?0.2:0)-(hasDoc('community')?0.2:0); if(ok){ yes(); fans(-2); return 'The members narrowly voted yes. '+c.name+' it is.'; } fans(5); return 'The members voted no. The name stays.'; }
   fans(3); return 'The name is not for sale.'; }},
 breakaway:{make:()=>({from:null,title:'A secret meeting',body:'Five of the biggest chairmen invite you to a hotel near the motorway. Their plan: a breakaway Super League, triple the TV money, no relegation. The other 59 clubs — and every supporter — would call it treason.',choices:[{t:'Join the breakaway',tip:'TV money ×2.5; fans −20; most chairmen will hate you; it may collapse'},{t:'Refuse loudly',tip:'Fans +10, prestige +15; the big chairmen resent you'},{t:'Leak it to the press',tip:'Press loves you; the plotters never will'}],def:1,exp:4,pri:5}),
  fx:(i)=>{ const my=S.my; const big=Object.values(S.C).filter(c=>!c.mine&&c.div===0).sort((a,b)=>b.rep-a.rep).slice(0,5);
   if(i===0){ my.breakaway=true; my.mods.tvX=2.5; fans(-20); council(-10); for(const c of Object.values(S.C)) if(!c.mine&&!big.includes(c)) addPerm(S.P[c.own],-20,'Joined the breakaway'); for(const c of big) addPerm(S.P[c.own],15,'Joined our league'); thread('breakaway','The Super League','We joined the breakaway.'); addTimeline('Joined the breakaway Super League.'); wire(5,'TREACHERY: '+myClub().name.toUpperCase()+' JOIN BREAKAWAY','Supporters burn season tickets.'); return 'You are in. The country is not happy.'; }
   if(i===1){ fans(10); prestige(15); for(const c of big) addMem(S.P[c.own],-10,'Refused to join us'); addTimeline('Refused to join the breakaway league.'); return 'You stood with the pyramid.'; }
   addMem(editor(),20,'The scoop of the decade'); for(const c of big) addPerm(S.P[c.own],-30,'Leaked our plans'); prestige(10); fans(6); wire(5,'EXCLUSIVE: THE SECRET SUPER LEAGUE PLOT','Five chairmen exposed.'); return 'The plot is dead. Five powerful enemies made.'; }},
 councilRun:{make:()=>({from:null,title:'League Council elections',body:'Five seats on the League Council are elected in week 8. Councillors set the Assembly agenda; the President decides how TV money is shared. Votes come from chairmen who like you, your pacts, favours owed and your prestige. Campaigning (Agenda) helps.',choices:[{t:'Stand for election',tip:'Prestige if you win; scrutiny either way'},{t:'Not this time',tip:''}],def:1,exp:3}),
  fx:(i)=>{ if(i===0){ S.council.run=true; return 'Your name is on the ballot.'; } return 'You stay out of it.'; }},
 chooseMotion:{make:c=>{ const ks=Object.keys(ASSEMBLY); c.ks=ks; return {from:null,title:'Set the Assembly agenda',body:'As a League Councillor you decide what the 64 chairmen vote on this season.',choices:ks.map(k=>({t:(S.rules[k]?'Repeal: ':'')+ASSEMBLY[k].n,tip:assemblyHintText(k)})),def:ks.indexOf(S.assembly.k),exp:3}; },
  fx:(i,c)=>{ const k=c.ks[i]; S.assembly.k=k; S.assembly.repeal=!!S.rules[k]; S.assembly.lobby+=3; return 'The Assembly will vote on: '+ASSEMBLY[k].n+'.'; }},
 tvDeal:{make:()=>({from:null,title:'The TV deal',body:'As League President you decide how television money is shared between divisions this season.',choices:[{t:'Top-heavy',tip:'Division One +25%, lower divisions −15–20%'},{t:'Balanced',tip:'As it is'},{t:'Solidarity',tip:'Division One −10%, Divisions Three & Four +20–25%'}],def:1,exp:3}),
  fx:(i)=>{ const v=['top','balanced','solidarity'][i]; S.rules.tvDist=v; for(const c of Object.values(S.C)){ if(c.mine) continue; const o=S.P[c.own]; if(!o) continue; const m=tvDistMult(c.div); if(m!==1) addMem(o,(m-1)*40,'The President\'s TV deal'); } return 'TV deal set: '+v+'.'; }},
 anniversary:{make:c=>({from:S.my.board[0]||null,title:myClub().name+': '+c.yrs+' years',body:'The club was founded '+c.yrs+' years ago'+(myClub().founded===S.my.hist.chairmen[0].from?' by '+S.my.hist.chairmen[0].name:'')+'. How should it be marked?',choices:[{t:'A grand celebration',tip:money(Math.round(30000*planScale()))+' — fans, prestige'},{t:'A commemorative kit and a dinner',tip:'Merchandise boost'},{t:'Business as usual',tip:''}],def:1}),
  fx:(i,c)=>{ if(i===0){ book('Celebrations',-Math.round(30000*planScale())); fans(8); prestige(10); addTimeline(c.yrs+'th anniversary celebrated in style.'); return 'A night the town will talk about for years.'; } if(i===1){ S.my.mods.merch*=1.05; fans(3); prestige(4); addTimeline(c.yrs+'th anniversary kit launched.'); return 'The anniversary kit sold out.'; } return 'Another season begins.'; }},
 fanPromise:{make:()=>({from:S.my.town.trust,title:'The fans want a promise',body:pname(trustP())+': "Supporters are restless. Give them something to believe in."',choices:[{t:'Promise promotion within two seasons',tip:'Fans +8 now; broken promises are remembered'},{t:'Promise affordable tickets for two seasons',tip:'Fans +5; pricing locked'},{t:'Promise nothing',tip:'Fans −2'}],def:2}),
  fx:(i)=>{ if(i===0){ fans(8); makePromise({to:'fans',kind:'promotion',by:S.year+1,txt:'Promotion within two seasons'}); return 'The terraces sing your name — for now.'; } if(i===1){ fans(5); S.my.man.commercial.tix='affordable'; S.my.tixLock=S.t+92; makePromise({to:'fans',kind:'tickets',by:S.year+1,txt:'Affordable tickets for two seasons'}); return 'Prices frozen.'; } fans(-2); return 'Honest, if uninspiring.'; }},
 newBoss:{make:c=>{ const p=S.P[c.pid]; if(!p) return null; const amt=Math.round(Math.max(30000,S.my.budget.transfer*1.3)/5000)*5000; c.amt=amt; return {from:c.pid,title:p.fn+' wants backing',body:'"I took this job because I believe in what you are building. Promise me a transfer budget of at least '+money(amt)+' next season and I will give you everything."',choices:[{t:'Promise the money',tip:'Motivated manager; must keep it'},{t:'Make no promises',tip:'A cooler start'}],def:1}; },
  fx:(i,c)=>{ const p=S.P[c.pid]; if(i===0){ addMem(p,8,'Promised backing'); makePromise({to:p.id,kind:'funds',target:c.amt,by:S.year+1,txt:'A '+money(c.amt)+' transfer budget for the manager'}); return 'Promise made.'; } addMem(p,-4,'No commitment from above'); return 'They will have to prove themselves first.'; }}
});
function assemblyHintText(k){ const v=ASSEMBLY[k].interest(myClub()); return v>5?'good for us':v<-5?'bad for us':'roughly neutral'; }
Object.assign(OPP,{
 feederTalent:{w:()=>0,make:(c)=>{ const fc=S.my.feeder&&S.C[S.my.feeder.club]; if(!fc) return null; const p=squadPlayers(fc).filter(x=>age(x)<=21).sort((a,b)=>b.pot-a.pot)[0]; if(!p) return null; c.pid=p.id; c.fee=Math.round(valueFor(p)*0.5/1000)*1000; return {title:'First refusal: '+pname(p),body:'Our feeder club '+fc.name+' offer us their best prospect, '+POSN[p.pos].toLowerCase()+' '+pname(p)+' ('+age(p)+', scouts: ~'+scoutEst(p)+', potential ~'+scoutPot(p)+'), for '+money(c.fee)+'.',take:'Sign him',exp:5}; },
  take:(c)=>{ const p=S.PL[c.pid]; if(!p||!p.club) return 'He has gone elsewhere.'; if(S.my.cash<c.fee){ toast('Not enough club cash.'); return false; } transferPlayer(p,S.C[p.club],myClub(),c.fee); p.wage=Math.max(80,Math.round(wageFor(p.ab)*0.7/10)*10); return pname(p)+' joins from our feeder club.'; }},
 bailout:{w:()=>S.my.wealth>800000?0.25:0,make:(c)=>{ const cl=pick(Object.values(S.C).filter(x=>!x.mine)); const o=S.P[cl.own]; if(!o) return null; c.pid=o.id; c.amt=Math.round(clamp(cl.rep*4000,60000,500000)/5000)*5000; return {title:pname(o)+' needs help',body:'The chairman of '+cl.name+' is in a hole. A private loan of '+money(c.amt)+' from your fortune would save them — and put them in your debt.',take:'Lend '+money(c.amt),exp:4}; },
  take:(c)=>{ if(S.my.wealth<c.amt){ toast('Not enough personal wealth.'); return false; } wealth(-c.amt); const p=S.P[c.pid]; giveFav(c.pid,2,'Saved me from ruin'); addPerm(p,20,'Lent me money when nobody else would'); S.my.bail=S.my.bail||[]; S.my.bail.push({pid:c.pid,amt:c.amt,due:S.year+2}); thread('debt_'+c.pid,pname(p)+' in your debt','Lent '+money(c.amt)+'.',[c.pid]); return pname(p)+' owes you — twice over.'; }}
});

/* ================= SAVE MIGRATION ================= */
function migrate(){
  const my=S.my; if(!my) return;
  my.unl=my.unl||{}; if(my.tier==null) my.tier=0; my.fav=my.fav||{}; my.owe=my.owe||{}; my.pacts=my.pacts||[]; my.threads=my.threads||[]; my.promises=my.promises||[];
  my.docs=my.docs||[]; my.law=my.law||'chosen'; if(my.legit==null) my.legit=70; my.hof=my.hof||[]; my.ambDone=my.ambDone||[]; my.idn.commerce=my.idn.commerce||0; my.members=my.members||0;
  my.stadName=my.stadName||defaultStadName(); my.mods.tvX=my.mods.tvX||1;
  if(!S.council) initCouncil();
  checkStature(true);
  if(!my.amb&&!my.inbox.some(m=>!m.done&&m.tpl==='chooseAmbition')) queueEvent('chooseAmbition',{});
  S.ver=2;
}

/* ================= WRAPPERS: careers & generations ================= */
(function(){
  const _appoint=appointStaff;
  appointStaff=function(role,pid){ _appoint(role,pid); const p=S.P[pid]; phist(p,'Appointed '+ROLEN[role]+' of '+myClub().name); if(role==='manager'&&S.t>2&&S.my.promises) queueEvent('newBoss',{pid}); };
  const _sack=sackStaff;
  sackStaff=function(r){ const s=staff(r); if(s){ addPerm(s,-25,'Sacked by '+pname(owner())); phist(s,'Sacked by '+myClub().name); s.job=r; } _sack(r); };
  const _vac=vacate;
  vacate=function(r){ const s=staff(r); if(s){ s.job=r; if(!s.hist||!s.hist.length||!/Sacked/.test(s.hist[s.hist.length-1].t)) phist(s,'Left '+myClub().name); } _vac(r); };
  const _succ=succession;
  succession=function(how){
    const my=S.my, old=owner(), heir=currentHeir();
    if(heir){ for(const r of roles()) if(my.staff[r]===heir.id) _vac(r);
      if(heir.role==='manager'&&heir.club&&S.C[heir.club]&&!S.C[heir.club].mine){ const cl=S.C[heir.club]; const m=genStaff('manager',5+cl.rep/9); m.role='manager'; m.club=cl.id; cl.mgr=m.id; heir.club=null; heir.office=null; } }
    const total=my.shares[old.id]||0; const given=[];
    if(my.law==='partition'&&heir){ const sibs=(old.kids||[]).map(id=>S.P[id]).filter(p=>p&&p.alive&&p.id!==heir.id&&age(p)>=18&&!p.defected); if(sibs.length){ const each=total*0.5/sibs.length; for(const s of sibs){ my.shares[s.id]=(my.shares[s.id]||0)+each; if(!my.board.includes(s.id)) my.board.push(s.id); phist(s,'Inherited '+each.toFixed(1)+'% of the club'); given.push(s); } my.shares[old.id]=total*0.5; } }
    _succ(how);
    const nw=owner();
    for(const p of Object.values(S.P)){ if(!p.mem||p.fam==='dyn'||!p.alive) continue; for(const m of p.mem){ if(!m.inh){ m.v*=0.5; m.t='('+old.fn+'\'s day) '+m.t; m.inh=1; } } }
    my.legit=clamp(Math.round(35+avg(Object.values(nw.sk))*2.5+Math.min(20,my.prestige/25)+(age(nw)>=30?5:-5)),10,90);
    if(given.length) addTimeline('Under partition, '+given.map(pname).join(', ')+' each inherited '+(total*0.5/given.length).toFixed(1)+'% of the club.');
    if(my.law==='chosen'){ const eldest=(old.kids||[]).map(id=>S.P[id]).filter(p=>p&&p.alive&&age(p)>=18).sort((a,b)=>a.born-b.born)[0]; if(eldest&&eldest.id!==nw.id&&(eldest.goal==='chair'||opinion(eldest)<15)) queueEvent('contestWill',{pid:eldest.id}); }
    phist(nw,'Became chairman of '+myClub().name); phist(old,how==='death'?'Died as chairman':'Handed the club to '+pname(nw));
    my.amb=null; queueEvent('chooseAmbition',{});
    thread('gen'+my.gen,'Generation '+my.gen+': '+pname(nw),'Took over'+(how==='death'?' after the death of '+pname(old):' from '+pname(old))+'. Legitimacy '+my.legit+'.',[nw.id]);
  };
})();

/* ---------- extra pursuits ---------- */
Object.assign(AGENDA,{
 campaign:{n:'Campaign for the League Council',sk:'cha',wk:4,req:()=>S.council&&S.council.run,d:'Phone round, dinners, promises. Votes for the council election.',ok:()=>{ S.council.lobby+=ri(4,8); return 'Several chairmen promise you their vote ('+S.council.lobby+' extra).'; },fail:()=>{ S.council.lobby+=1; return 'Polite noises, few commitments.'; }},
 chairmen:{n:'Court fellow chairmen',sk:'cha',wk:6,d:'Golf, dinners and quiet words with the men and women who run the other clubs.',ok:()=>{ const cs=shuffle(Object.values(S.C).filter(c=>!c.mine&&Math.abs(c.div-myClub().div)<=1)).slice(0,5); for(const c of cs) addMem(S.P[c.own],12,'Good company'); return 'You made friends at '+cs.map(c=>c.short).join(', ')+'.'; },fail:()=>'An expensive round of golf, nothing more.'},
 venture:{n:'Start a new venture',sk:'biz',wk:8,req:()=>S.my.wealth>150000,d:'Found a new business from scratch. Cheaper than buying one — if it works.',ok:()=>{ const t=pick(Object.keys(BIZ).filter(t=>!hasBiz(t))||['pub']); if(!t) return 'No gap in the market.'; wealth(-Math.round(BIZ[t].price*0.4)); const b=addBusiness(t,true); return 'You founded '+b.name+' for '+money(BIZ[t].price*0.4)+'.'; },fail:()=>{ wealth(-60000); return 'The venture failed. £60k lost.'; }}
});

/* ---------- elections: stand yourself, or put family forward ---------- */
EV.election={make:c=>{ const my=S.my, E=my.election; const a=S.P[E.inc], b=S.P[E.ch]; const o=owner();
  const acts=['endA$','endB$','endA','endB','none'];
  const fam=activeDynastyIds().map(id=>S.P[id]).filter(p=>p.sk&&age(p)>=25&&p.career==='politics'&&p.cl>=2&&p.id!==a.id);
  if(a.fam!=='dyn'){ if(o.sk.cha>=9&&o.office!=='Mayor') acts.push('self'); if(fam[0]) acts.push('fam'); }
  c.acts=acts; c.fam=fam[0]?fam[0].id:null;
  const label={endA$:'Endorse '+a.fn+' + donate '+money(50000),endB$:'Endorse '+b.fn+' + donate '+money(50000),endA:'Endorse '+a.fn,endB:'Endorse '+b.fn,none:'Stay neutral',self:'Stand for mayor yourself',fam:fam[0]?'Put '+fam[0].fn+' forward as candidate':''};
  const tip={endA$:'Personal wealth',endB$:'Personal wealth',endA:'Free',endB:'Free',none:'No risk',self:'Win the town hall — at the cost of your time and the press\'s trust',fam:'A family member in the mayor\'s chair'};
  return {from:my.town.mayor,title:'Mayoral election: '+(a.fam==='dyn'?pname(a)+' defends the seat':'what will you do?'),body:'Mayor '+pname(a)+' ('+(a.stance||'developer')+') vs '+pname(b)+' ('+b.stance+')'+(b.legendPid?', a former club legend':'')+'. A "developer" mayor makes stadium planning easier; a "community" mayor prefers schools and parks.',choices:acts.map(k=>({t:label[k],tip:tip[k]})),def:acts.indexOf('none'),exp:6}; },
 fx:(i,c)=>{ const my=S.my, E=my.election; const k=c.acts[i];
  if(k==='none') return 'You stay out of politics.';
  if(k==='self'||k==='fam'){ const p=k==='self'?owner():S.P[c.fam]; const old=S.P[E.ch]; if(old&&old.fam!=='dyn'){ old.role='none'; old.title='Withdrawn candidate'; addMem(old,-10,'Pushed out of the race'); } E.ch=p.id; p.stance=p.stance||'developer'; E.endorse=null; thread('mayor','The '+plural(my.dynName)+' at the town hall',pname(p)+' is standing for mayor.'); wire(3,pname(p)+' to stand for mayor','The chairman\'s family eyes the town hall.'); if(k==='self') my.secrets+=0.3; return pname(p)+' is on the ballot. Fans, press and prestige will decide it.'; }
  E.endorse=(k==='endA'||k==='endA$')?E.inc:E.ch; if(k.endsWith('$')){ wealth(-50000); E.donate=50000; } return 'You publicly back '+pname(S.P[E.endorse])+'.'; }};

/* ---------- bail loans come home ---------- */
function bailSeason(){ const my=S.my; if(!my.bail) return; for(const b of my.bail.slice()){ if(S.year<b.due) continue; const p=S.P[b.pid]; my.bail=my.bail.filter(x=>x!==b); if(p&&p.alive&&chance(0.75)){ wealth(Math.round(b.amt*1.1)); addMem(p,5,'Repaid my debt'); closeThread('debt_'+b.pid,'Repaid with interest.'); inform(null,'Loan repaid',pname(p)+' repaid '+money(b.amt*1.1)+'.',2); } else { if(p) addPerm(p,-10,'Defaulted on the chairman'); closeThread('debt_'+b.pid,'They never paid it back.'); inform(null,'Loan defaulted',(p?pname(p):'The borrower')+' cannot repay. The money is gone — but they still owe you.',3); if(p) giveFav(p.id,1); } } }
