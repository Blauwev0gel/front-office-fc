/* ================= WORLD GENERATION ================= */
function wageFor(ab){ return Math.max(60, Math.round(10*Math.pow(1.09,ab)/10)*10); }
function staffWage(skill,role){const d=S?.my?myClub()?.div:0;const rate=[1,1,.95,.85,.7,.55,.42,.32][d]??1;return Math.max(10,Math.round((90+skill*skill*4)*(role==='manager'?1.5:1)*rate/10)*10); }
function age(p){ return S.year-p.born; }
function valueFor(p){
  const a=age(p); let v=0.4*Math.pow(1.105,p.ab)*1000;
  if(a<=21) v*=1.4+(p.pot-p.ab)/35; else if(a<=24) v*=1.15+(p.pot-p.ab)/60; else if(a>=31) v*=Math.max(0.2,1-(a-30)*0.16);
  v*=0.55+0.15*Math.min(p.con,3);
  return Math.max(1000,Math.round(v/1000)*1000);
}
function randTraits(n){ const k=Object.keys(TRAITS); const out=[]; while(out.length<n){ const t=pick(k); if(!out.includes(t)) out.push(t);} return out; }
function newPerson(o={}){
  const sex=o.sex||(chance(0.5)?'m':'f');
  const p={ id:uid('p'), fn:o.fn||pick(sex==='m'?MFN:FFN), ln:o.ln||pick(SUR), sex, born:o.born||(S.year-(o.age||ri(32,62))),
    role:o.role||'none', club:o.club||null, skill:o.skill||ri(6,14), traits:o.traits||randTraits(2), amb:o.amb||null,
    base:o.base||0, mem:[], alive:true, wage:o.wage||0, con:o.con||0, face:ri(1,1e9), spouse:null, kids:[], parents:o.parents||[],
    fam:o.fam||null, cd:0, title:o.title||'' };
  if(o.extra) Object.assign(p,o.extra);
  S.P[p.id]=p; return p;
}
function genStaff(role,level,o={}){
  const skill=clamp(Math.round(level+gauss()*2.6),3,20);
  const extra={ phil:pick(PHIL[role].opts) };
  if(role==='manager'){ extra.form=pick(Object.keys(FORMS)); extra.style=pick(['attacking','balanced','defensive']); }
  const p=newPerson({role:'cand', skill, age:ri(32,61), sex:chance(role==='manager'?0.08:0.3)?'f':'m', extra, ...o});
  p.job=role; p.wage=staffWage(skill,role); return p;
}
function genPlayer(base,pos,o={}){
  const ag=o.age!=null?o.age:ri(17,34);
  let ab=clamp(base+gauss()*5.5-(ag<21?(21-ag)*2.2:0)-(ag>31?(ag-31)*1.4:0),ag<17?5:ag<20?8:11,95);
  let pot=ag<25?ab+Math.abs(gauss())*8+(25-ag):ab;
  if(o.pot) pot=Math.max(pot,o.pot);
  pot=softCap(pot); pot=clamp(pot,ab,97);
  const sex='m';
  const p={ id:uid('x'), fn:pick(MFN), ln:pick(SUR), born:S.year-ag, pos, ab, pot, mor:62, form:0, wage:wageFor(ab), con:ri(1,4), club:null,
    inj:0, pers:pick(PTRAITS), apps:0, gls:0, sApps:0, sGls:0, yth:!!o.yth, loc:!!o.loc, joined:S.year, fee:0, ca:0, cg:0, flag:null };
  p.wage=Math.round(wageFor(p.ab)*rf(0.85,1.15)/10)*10;
  S.PL[p.id]=p; return p;
}
function softCap(v){ return v>82?82+(v-82)*0.45:v; }
function addToClub(p,c){ p.club=c.id; c.sq.push(p.id); p.joined=S.year; const i=S.fa.indexOf(p.id); if(i>=0) S.fa.splice(i,1); }
function removeFromClub(p){ if(!p.club) return; const c=S.C[p.club]; c.sq=c.sq.filter(x=>x!==p.id); p.club=null; }
function squadPlayers(c){ return c.sq.map(id=>S.PL[id]); }
function clubTarget(c){ const r=DIVREP[c.div]; let t=DIVAB[c.div]+(c.rep-(r[0]+r[1])/2)*0.4; if(c.chase) t+=c.chase; return t; }
function divLevel(d){ S._dl=S._dl||{}; if(S._dl.t!==S.t){ S._dl={t:S.t}; } if(S._dl[d]==null){ const L=S.L[d]; S._dl[d]=L&&L.clubs.length?avg(L.clubs,id=>avg(xiList(pickXI(S.C[id])),p=>p.ab)):DIVAB[d]; } return S._dl[d]; }

function genSquad(c,base){
  const plan={GK:3,DF:7,MF:7,FW:5};
  for(const pos of POS) for(let i=0;i<plan[pos];i++){ const p=genPlayer(base,pos); addToClub(p,c); }
}
function clubName(town){ return town+' '+pick(SUFFIX); }
function newClub(o){
  const c={ id:uid('c'), name:o.name, short:o.short||o.name.replace(/[^A-Za-z]/g,'').slice(0,3).toUpperCase(), town:o.town, col:o.col, pat:o.pat, rep:o.rep, div:o.div,
    mgr:null, own:null, sq:[], fac:{stadium:1,training:1,academy:1,medical:0,shop:0,hospitality:0}, coh:70, fan:55, mine:!!o.mine, rival:null, tb:0, form:[], founded:o.founded||ri(1870,1910) };
  S.C[c.id]=c; return c;
}

function newWorld(seed){
  S={ v:1, seed, rs:seed|0, nid:1, year:1992, week:1, t:0, P:{}, PL:{}, C:{}, fa:[], L:[], cup:null, towns:TOWNS.map(t=>({n:t[0],pop:t[1],reg:t[2]})),
      news:[], wire:[], rules:{tvMerit:false,wageCap:false,homegrown:false,allSeater:false}, assembly:null, my:null, opt:{speed:2,quick:false}, lastMatch:null };
  const towns=shuffle(S.towns.map((t,i)=>i));
  const clubs=[];
  for(let d=0;d<4;d++){
    for(let i=0;i<16;i++){
      const ti=towns[d*16+i]; const town=S.towns[ti];
      const rep=Math.round(rf(DIVREP[d][0],DIVREP[d][1])+town.pop*0.6);
      let col=[pick(PALETTE),pick(PALETTE)]; while(col[1]===col[0]) col[1]=pick(PALETTE);
      const c=newClub({name:clubName(town.n),town:ti,col,pat:pick(PATTERNS),rep:clamp(rep,10,98),div:d});
      c.fac.stadium=clamp([7,5,3,2][d]+ri(-1,1),1,8); c.fac.training=clamp(4-d+ri(-1,0),1,5); c.fac.academy=clamp(4-d+ri(-1,0),1,5);
      c.fac.medical=clamp(3-d,0,3);
      genSquad(c,clubTarget(c)-6);
      const lvl=5+c.rep/9;
      const m=genStaff('manager',lvl); m.role='manager'; m.club=c.id; c.mgr=m.id;
      const o=newPerson({role:'owner',club:c.id,age:ri(40,72),amb:pick(['glory','profit','control','community']),extra:{wealth:Math.round(Math.pow(c.rep,2)*rf(300,900))}});
      o.title='Chairman of '+c.name; c.own=o.id;
      clubs.push(c);
    }
  }
  // extra free agents
  for(let i=0;i<60;i++){ const p=genPlayer(freeAgentBase(),pick(POS)); p.con=0; S.fa.push(p.id); }
  S.L=[0,1,2,3].map(d=>({clubs:clubs.filter(c=>c.div===d).map(c=>c.id)}));
  return S;
}
function assignRivals(){
  const all=Object.values(S.C);
  for(const c of all){
    const same=all.filter(o=>o!==c&&o.town===c.town);
    if(same.length){ c.rival=same[0].id; continue; }
    const reg=all.filter(o=>o!==c&&S.towns[o.town].reg===S.towns[c.town].reg);
    reg.sort((a,b)=>Math.abs(a.rep-c.rep)-Math.abs(b.rep-c.rep));
    c.rival=reg.length?reg[0].id:null;
  }
}
function townClubs(ti){ return Object.values(S.C).filter(c=>c.town===ti); }

/* ---- found the player's club ---- */
const BACKGROUNDS={
 industrialist:{n:'Industrialist',d:'Made a fortune in manufacturing. Rich, shrewd, not much of a football mind.',w:1100000,sk:{biz:15,cha:9,cun:10,foot:6},biz:['construction'],fx:{}},
 explayer:{n:'Former Player',d:'A local hero from the terraces to the pitch. Beloved, knowledgeable, short of money.',w:320000,sk:{biz:7,cha:14,cun:8,foot:16},biz:['pub'],fx:{fans:12}},
 politician:{n:'Local Politician',d:'Twenty years on the council. Knows where the bodies are buried.',w:600000,sk:{biz:9,cha:12,cun:15,foot:6},biz:['printing'],fx:{council:18}},
 media:{n:'Media Personality',d:'A familiar face from regional television. Charming and well-connected.',w:720000,sk:{biz:10,cha:16,cun:9,foot:9},biz:['radio'],fx:{press:15}}
};
const PRIORITIES={
 community:{n:'Roots in the Community',d:'Cheap tickets, local lads, a club that belongs to the town. Fans and council warm to you; money is tighter.'},
 academy:{n:'Academy First',d:'Start with a better academy and an eye for youth. Slower start, stronger future.'},
 commercial:{n:'Commercial Engine',d:'A club shop from day one and better sponsor terms. Some fans grumble about commercialism.'},
 ambition:{n:'Footballing Ambition',d:'Extra cash for players and a stronger founding squad. Expectations start high.'}
};
function foundClub(cfg){
  const town=S.towns[cfg.town];
  // the weakest Division Four club folds to make room
  const d4=S.L[3].clubs.map(id=>S.C[id]).filter(c=>c.town!==cfg.town).sort((a,b)=>a.rep-b.rep);
  const gone=d4[0];
  S.L[3].clubs=S.L[3].clubs.filter(id=>id!==gone.id);
  for(const pid of gone.sq.slice()){ const p=S.PL[pid]; removeFromClub(p); p.con=0; S.fa.push(pid); }
  S.P[gone.mgr].role='none'; S.P[gone.mgr].club=null; S.P[gone.own].role='none'; S.P[gone.own].club=null;
  delete S.C[gone.id];
  const c=newClub({name:cfg.name,short:cfg.short,town:cfg.town,col:cfg.col,pat:cfg.pat,rep:15,div:3,mine:true,founded:S.year});
  S.L[3].clubs.push(c.id);
  const base=cfg.prio==='ambition'?38:35;
  const plan={GK:3,DF:7,MF:7,FW:5};
  for(const pos of POS) for(let i=0;i<plan[pos];i++){ const p=genPlayer(base,pos,{loc:chance(cfg.prio==='community'?0.6:0.3)}); p.yth=false; addToClub(p,c); }
  if(cfg.prio==='academy') c.fac.academy=2;
  if(cfg.prio==='commercial') c.fac.shop=1;
  assignRivals();
  const bg=BACKGROUNDS[cfg.bg];
  // dynasty
  const owner=newPerson({fn:cfg.fn,ln:cfg.ln,sex:cfg.sex||'m',age:42,role:'chairman',club:c.id,traits:cfg.traits||randTraits(2),fam:'dyn',extra:{sk:{...bg.sk},hp:85}});
  owner.title='Chairman & Owner';
  c.own=owner.id;
  const spouse=newPerson({sex:owner.sex==='m'?'f':'m',ln:owner.ln,age:40,role:'family',fam:'dyn',extra:{sk:{biz:ri(4,12),cha:ri(6,14),cun:ri(4,12),foot:ri(1,8)},hp:85}});
  owner.spouse=spouse.id; spouse.spouse=owner.id; spouse.title='Spouse';
  for(const a of [14,11]){ const k=newPerson({ln:owner.ln,age:a,role:'family',fam:'dyn',parents:[owner.id,spouse.id],extra:{sk:{biz:ri(1,5),cha:ri(1,5),cun:ri(1,5),foot:ri(1,5)},hp:90,edu:null}}); owner.kids.push(k.id); spouse.kids.push(k.id); k.title='Child'; }
  const cf=[0,1].map(()=>{ const p=newPerson({role:'board',club:c.id,age:ri(38,66),amb:pick(['control','profit','glory','community']),extra:{wealth:ri(150,600)*1000}}); p.title='Co-founder & Director'; p.base=10; return p; });
  const mk=(role,title,o={})=>{ const p=newPerson({role,age:ri(35,62),...o}); p.title=title; return p; };
  const mayor=mk('mayor','Mayor of '+town.n,{extra:{stance:pick(['developer','community'])}});
  const trust=mk('trust','Chair, Supporters\' Trust'); const editor=mk('editor','Editor, '+town.n+' Gazette');
  const inv=[0,1].map(()=>mk('investor','Local Businessperson',{amb:pick(['profit','glory','control']),extra:{wealth:ri(800,4000)*1000}}));
  const rivalClub=S.C[c.rival];
  const my={ club:c.id, owner:owner.id, dynName:owner.ln, gen:1, cash:cfg.prio==='ambition'?200000:120000, wealth:bg.w, lifestyle:'comfortable',
    shares:{[owner.id]:70,[cf[0].id]:15,[cf[1].id]:15},
    staff:{}, man:{manager:{obj:cfg.prio==='ambition'?'promotion':'tophalf'},dof:{focus:cfg.prio==='academy'?'potential':cfg.prio==='community'?'local':'proven',sell:'balance'},youth:{focus:'local'},commercial:{tix:cfg.prio==='community'?'affordable':'balanced',spon:'local'},finance:{stance:'balanced'}},
    auto:{manager:'free',dof:'free',youth:'free',commercial:'free',finance:'free'}, hc:{manager:1,dof:1,youth:1,commercial:1,finance:1},
    plans:[], done:{}, agenda:[], opps:[], inbox:[], log:[], projects:[], loans:[], biz:[], hooks:[], secrets:0,
    budget:{transfer:cfg.prio==='ambition'?20000:8000,wage:Math.ceil(playerWages(c)*(cfg.prio==='ambition'?1.35:1.15)/100)*100}, spentT:0,
    sh:{fans:55+(bg.fx.fans||0)+(cfg.prio==='community'?8:0)-(cfg.prio==='commercial'?5:0), council:50+(bg.fx.council||0)+(cfg.prio==='community'?8:0), sponsors:50},
    mods:{merch:1,att:1,upkeep:1,inj:1,str:0,youthQ:0,scout:0,sponX:0,hosp:1,interest:0,sponMult:cfg.prio==='commercial'?1.3:1},
    sponsor:null, fin:{}, finPrev:null, cashHist:[], weekFin:{}, prestige:0, idn:{youth:cfg.prio==='academy'?15:0,community:cfg.prio==='community'?15:0,ambition:cfg.prio==='ambition'?15:0,prudence:0},
    hist:{seasons:[],timeline:[],trophies:[],chairmen:[{name:owner.fn+' '+owner.ln,id:owner.id,from:S.year,to:null}],records:{}}, legends:{},
    town:{mayor:mayor.id,trust:trust.id,editor:editor.id,investors:inv.map(p=>p.id)}, board:cf.map(p=>p.id), dressing:false, lastFamily:0,
    pressBase:bg.fx.press||0, heir:null, admin:0, negWeeks:0, gameOver:null, flags:{}, pending:[] , election:null, planning:[] , tixLock:0 };
  S.my=my;
  owner.title='Chairman & Owner';
  for(const b of bg.biz) addBusiness(b,true);
  if(rivalClub){ addTimeline('Founded in '+town.n+'. Local rivals: '+rivalClub.name+'.'); }
  else addTimeline('Founded in '+town.n+'.');
  // staff candidates
  const lvl=7.5;
  S.setupCands={};
  for(const r of ROLES){ S.setupCands[r]=[genStaff(r,lvl+ (cfg.prio==='academy'&&r==='youth'?2:0)).id,genStaff(r,lvl).id]; }
  return c;
}
function appointStaff(role,pid){
  const c=myClub(); const old=S.my.staff[role];
  if(old){ const o=S.P[old]; o.role='none'; o.club=null; o.title='Former '+ROLEN[role]+' of '+c.name; }
  const p=S.P[pid]; p.role='staff'; p.job=role; p.club=c.id; p.con=ri(2,3); p.title=ROLEN[role]; p.mem=[]; p.base=8;
  S.my.staff[role]=pid; if(role==='manager') c.mgr=pid;
  if(role==='manager') c.coh=Math.max(30,c.coh-15);
}
function myClub(){ return S.C[S.my.club]; }
function owner(){ return S.P[S.my.owner]; }
function staff(role){ return S.P[S.my.staff[role]]; }
function skillOf(role){ const p=staff(role); return p?p.skill:3; }
