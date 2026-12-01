
/* Expanded national pyramid, phase 1. Existing saves retain their league count. */
DIVN.push('National League','Regional League','District League','County League');
DIVAB.push(36,30,24,18); DIVREP.push([14,30],[10,24],[7,18],[5,14]);
TV.push(3000,2000,1200,800); TIXBASE.push(6,5,4,3); DIVMULT.push(.85,.7,.55,.45); PRIZE.push(40000,25000,15000,8000);
newWorld=function newWorld(seed){
  S={ v:1, seed, rs:seed|0, nid:1, year:1992, week:1, t:0, P:{}, PL:{}, C:{}, fa:[], L:[], cup:null, towns:TOWNS.map(t=>({n:t[0],pop:t[1],reg:t[2]})),
      news:[], wire:[], rules:{tvMerit:false,wageCap:false,homegrown:false,allSeater:false}, assembly:null, my:null, opt:{speed:2,quick:false}, lastMatch:null };
  const towns=shuffle(S.towns.map((t,i)=>i)); S.expandedWorld=1;
  const clubs=[];
  for(let d=0;d<8;d++){
    for(let i=0;i<16;i++){
      const ti=towns[(d*16+i)%towns.length]; const town=S.towns[ti];
      const rep=Math.round(rf(DIVREP[d][0],DIVREP[d][1])+town.pop*0.6);
      let col=[pick(PALETTE),pick(PALETTE)]; while(col[1]===col[0]) col[1]=pick(PALETTE);
      const c=newClub({name:clubName(town.n),town:ti,col,pat:pick(PATTERNS),rep:clamp(rep,10,98),div:d});
      c.fac.stadium=clamp([7,5,3,2,2,1,1,1][d]+ri(-1,1),1,8); c.fac.training=clamp(4-d+ri(-1,0),1,5); c.fac.academy=clamp(4-d+ri(-1,0),1,5);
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
  S.L=Array.from({length:8},(_,i)=>i).map(d=>({clubs:clubs.filter(c=>c.div===d).map(c=>c.id)}));
  return S;
};
foundClub=function foundClub(cfg){
  const town=S.towns[cfg.town];
  // the weakest Division Four club folds to make room
  const d4=S.L[S.L.length-1].clubs.map(id=>S.C[id]).filter(c=>c.town!==cfg.town).sort((a,b)=>a.rep-b.rep);
  const gone=d4[0];
  S.L[S.L.length-1].clubs=S.L[S.L.length-1].clubs.filter(id=>id!==gone.id);
  for(const pid of gone.sq.slice()){ const p=S.PL[pid]; removeFromClub(p); p.con=0; S.fa.push(pid); }
  S.P[gone.mgr].role='none'; S.P[gone.mgr].club=null; S.P[gone.own].role='none'; S.P[gone.own].club=null;
  delete S.C[gone.id];
  const c=newClub({name:cfg.name,short:cfg.short,town:cfg.town,col:cfg.col,pat:cfg.pat,rep:15,div:S.L.length-1,mine:true,founded:S.year});
  S.L[S.L.length-1].clubs.push(c.id);
  const base=Math.max(10,Math.round(avg(d4.filter(x=>x.id!==gone.id),x=>avg(squadPlayers(x),p=>p.ab)))-2)+(cfg.prio==='ambition'?2:0);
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
};
seasonEnd=function seasonEnd(){
  const my=S.my, c=myClub();
  const y=S.year;
  const pos=leaguePos(c.id); const div=c.div;
  // record season
  const tab=S.L[div].tab[c.id];
  const scorers=squadPlayers(c).sort((a,b)=>b.sGls-a.sGls);
  const cupR=S.cup.winner===c.id?'Winners':(()=>{ let r=0; S.cup.log.forEach((lg,i)=>{ if(lg&&lg.some(m=>m.h===c.id||m.a===c.id)) r=i; }); return CUP_ROUNDS[r]; })();
  const season={y,div,pos,pts:tab.pts,w:tab.w,d:tab.d,l:tab.l,gf:tab.gf,ga:tab.ga,cup:cupR,top:scorers[0]?scorers[0].fn+' '+scorers[0].ln+' ('+scorers[0].sGls+')':'-',mgr:staff('manager')?staff('manager').fn+' '+staff('manager').ln:'-',chair:owner().fn+' '+owner().ln,att:Math.round(avg(my.attHist||[0])),profit:Math.round(sum(Object.values(my.fin)))};
  // promotions
  const moves=[];
  for(let d=0;d<S.L.length;d++){ const t=sortedTable(d); if(d>0) for(const id of t.slice(0,3)) moves.push([id,d-1]); if(d<S.L.length-1) for(const id of t.slice(-3)) moves.push([id,d+1]);
    const champ=S.C[t[0]]; wire(3,champ.name+' are '+DIVN[d]+' champions!',''); }
  // rep updates
  for(let d=0;d<S.L.length;d++){ const t=sortedTable(d); t.forEach((id,i)=>{ const cl=S.C[id]; const mid=(DIVREP[d][0]+DIVREP[d][1])/2; cl.rep=clamp(cl.rep+(8.5-(i+1))*0.5+(mid-cl.rep)*0.06+(cl.mine?0.5:0),5,99); }); }
  // prize money
  book('Prize money',Math.round(PRIZE[div]*(17-pos)/136));
  let promoted=false, relegated=false;
  for(const [id,nd] of moves){ const cl=S.C[id]; if(nd<cl.div){ cl.rep=clamp(cl.rep+5,5,99); if(cl.mine) promoted=true; } else { cl.rep=clamp(cl.rep-5,5,99); if(cl.mine) relegated=true; } cl.div=nd; }
  S.L=Array.from({length:S.L.length},(_,i)=>i).map(d=>({clubs:Object.values(S.C).filter(x=>x.div===d).map(x=>x.id)}));
  season.res=pos===1?'Champions':promoted?'Promoted':relegated?'Relegated':'';
  my.hist.seasons.push(season);
  if(pos===1){ my.hist.trophies.push({y,n:DIVN[div]+' Champions'}); prestige(Math.max(5,30-div*5)); }
  if(promoted){ addTimeline('Promoted from '+DIVN[div]+' ('+pos+(pos===1?'st, champions':'th')+').'); prestige(15); my.sh.fans=clamp(my.sh.fans+12,0,100); }
  if(relegated){ addTimeline('Relegated from '+DIVN[div]+'.'); prestige(-10); my.sh.fans=clamp(my.sh.fans-12,0,100); }
  // objective judgement
  const obj=my.man.manager.obj; const met= obj==='promotion'?promoted||pos===1 : obj==='tophalf'?pos<=8||promoted : obj==='survive'?!relegated : true;
  my.lastObj={obj,met,pos,div,promoted,relegated};
  deepSeasonEnd(season);
  const mg=staff('manager'); if(mg) addMem(mg,met?10:-6,met?'Hit the season objective':'Missed the season objective');
  for(const id of my.board){ const b=S.P[id]; if(!b) continue; if(b.amb==='glory') addMem(b,promoted?15:relegated?-20:met?4:-6,promoted?'Promotion!':relegated?'Relegation':'The season'); if(b.amb==='profit') addMem(b,season.profit>0?8:-10,season.profit>0?'A profitable season':'Losing money'); }
  // identity from the season
  const ythMins=squadPlayers(c).filter(p=>p.yth&&p.sApps>10).length; idnAdd('youth',Math.min(6,ythMins*0.8)); if(season.profit>0) idnAdd('prudence',3); if(my.man.commercial.tix==='affordable') idnAdd('community',3);
  // players: contracts, retirements, youth
  playerSeasonEnd();
  staffSeasonEnd();
  familySeason();
  for(const p of Object.values(S.P)) if(p.mem&&p.mem.length){ for(const m of p.mem) m.v*=m.perm?0.9:0.6; p.mem=p.mem.filter(m=>Math.abs(m.v)>=(m.perm?0.8:1.5)); }
  prunePeople();
  my.finPrev={...my.fin}; my.fin={};
  my.spentT=0; my.winDeals=0; my.attHistPrev=(my.attHist&&my.attHist.length)?my.attHist:my.attHistPrev; my.attHist=[];
  S.year++; S.week=1;
  setupSeason();
  sponsorRenewal();
  politicsSeason();
  deepSeasonStart();
  my.pending.push('agm');
  my.agm={step:0, season, promoted, relegated, met};
  autosave();
};
setupSeason=function setupSeason(){
  for(const L of S.L){ L.fix=roundRobin(L.clubs); L.res=[]; L.tab={}; for(const id of L.clubs) L.tab[id]={p:0,w:0,d:0,l:0,gf:0,ga:0,pts:0}; }
  const all=shuffle(S.L.flatMap(L=>L.clubs)); if(all.length>64){ const mine=S.my.club; const chosen=all.filter(id=>id!==mine).slice(0,63); all.splice(0,all.length,...shuffle([mine,...chosen])); }
  S.cup={round:0,ties:[],log:[],alive:all,winner:null};
  cupDraw();
  for(const c of Object.values(S.C)) c.form=[];
  for(const p of Object.values(S.PL)){ p.sApps=0; p.sGls=0; }
};
vTable=function vTable(){
  const d=UI.div==null?myClub().div:UI.div; const L=S.L[d]; const t=sortedTable(d);
  let h=`<div class="chips">${Array.from({length:S.L.length},(_,i)=>i).map(i=>`<button class="${i===d?'on':''}" data-a="div" data-x="${i}">${DIVN[i].replace('Division ','Div ')}</button>`).join('')}</div>`;
  h+=sec(DIVN[d].toUpperCase()+' '+seasonLabel(S.year),`<table class="tbl lg"><tr><th>#</th><th>Club</th><th>P</th><th>W</th><th>D</th><th>L</th><th>GD</th><th>Pts</th></tr>${t.map((id,i)=>{ const r=L.tab[id], c=S.C[id]; const z=(d>0&&i<3)?'up':(d<S.L.length-1&&i>12)?'dn':''; return `<tr class="${z} ${c.mine?'me':''} click" data-a="club" data-x="${id}"><td>${i+1}</td><td class="cn">${badge(c,14)} ${esc(c.name)}</td><td>${r.p}</td><td>${r.w}</td><td>${r.d}</td><td>${r.l}</td><td>${sign(r.gf-r.ga)}</td><td><b>${r.pts}</b></td></tr>`; }).join('')}</table><div class="small dim">Top three promoted, bottom three relegated.</div>`);
  return h;
};
planScale=function(){return Math.max(.35,1+(3-myClub().div)*.7);};
tvDistMult=function(d){const t=S.rules.tvDist||'balanced';return t==='top'?[1.25,1,.85,.8][Math.min(d,3)]:t==='solidarity'?[.9,1,1.2,1.25][Math.min(d,3)]:1;};
clubAppeal=function(c){const range=DIVREP[c.div],mid=(range[0]+range[1])/2;return DIVAB[c.div]-5+clamp((c.rep-mid)*.3,-5,5)+(c.mine&&hasDoc('ambition')?2:0);};
willingToJoin=function(p,c){const ap=clubAppeal(c)+(c.mine?Math.min(3,idAppeal(p)*.3):0);const lim=ap+7+(c.mine&&p.loc?3:0)+(p.club?0:3)-(p.pers==='Ambitious'?4:0)-(p.pers==='Loyal'&&p.club?3:0);if(p.ab>lim)return false;if(p.club&&S.C[p.club]&&clubAppeal(S.C[p.club])>ap+8&&age(p)<30)return false;return true;};
function freeAgentBase(){const d=Math.min(DIVAB.length-1,Math.floor(Math.sqrt(rnd())*DIVAB.length));return DIVAB[d]-3;}
function clubOperatingCost(c){const base=65+(TV[c.div]||0)*.075+(DIVAB.length-c.div)*40;const efficiency=c.mine?clamp(1-(skillOf('finance')-6)*.035-(S.my.man.finance.stance==='prudent'?.12:0),.48,1.18):1;return Math.round(base*efficiency);}
function projectedGate(c){const my=S.my;const h=my.attHist?.length?my.attHist:my.attHistPrev;const att=Math.min(facCap(c),h?.length?avg(h):Math.min(500,facCap(c)));return att*ticketPrice(c)*15/SEASON_WEEKS;}
function affordableAIBuyer(b,p,fee){if(!b||b.mine||b.sq.length>=28||!willingToJoin(p,b))return false;const w=Math.max(1,playerWages(b));const cash=b.eco?.cash??Math.max(15000,w*16);return p.ab>=clubTarget(b)-10&&cash-fee-p.wage*12>=w*8&&p.wage<=Math.max(60,w*.16);}
