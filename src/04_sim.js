/* ================= WEEKLY SIMULATION ================= */
function wire(pri,h,b,cat){ S.wire.push({pri,h,b:b||'',cat:cat||'news'}); }
function slog(dept,txt){ S.my.log.unshift({t:S.t,y:S.year,w:S.week,dept,txt}); if(S.my.log.length>80) S.my.log.length=80; }
function addTimeline(txt){ S.my.hist.timeline.unshift({y:S.year,w:S.week,txt}); if(S.my.hist.timeline.length>200) S.my.hist.timeline.length=200; }
function book(cat,amt){ const my=S.my; my.cash+=amt; my.fin[cat]=(my.fin[cat]||0)+amt; my.weekFin[cat]=(my.weekFin[cat]||0)+amt; }
function wealth(amt){ S.my.wealth+=amt; }

function advance(){
  const my=S.my; if(my.gameOver) return;
  if(my.pending.includes('agm')) return;
  S.wire=[]; my.injNews=[]; my.weekFin={}; S.lastMatch=null; S._ids=Object.keys(S.PL);
  const w=S.week, s=SCHED[w];
  if(s.t==='league') playLeagueRound(s.r); else if(s.t==='cup') playCupRound(s.r);
  weeklyFinance();
  if(w%4===0) develop();
  weeklyPlayers();
  if(inWindow(w)){ aiTransfers(); dofWork(); } else my.winDeals=0;
  staffWeekly(); worldWeekly(); agendaTick(); projectsTick(); oppsTick(); familyWeekly(); politicsWeekly(); deepWeekly(); orgWeekly(); eventsTick();
  inboxExpire(); stakeholderDrift(); financeHealth();
  my.dressing=false; my.dressingFx=0;
  my.cashHist.push(Math.round(my.cash)); if(my.cashHist.length>92) my.cashHist.shift();
  makeNewspaper();
  S.t++; S.week++;
  if(S.week>SEASON_WEEKS) seasonEnd();
}

/* ---------- matches ---------- */
function playLeagueRound(r){
  for(const L of S.L){
    const out=[];
    for(const [h,a] of L.fix[r]){
      const m=simMatch(h,a); out.push({h,a,hg:m.hg,ag:m.ag}); applyTable(L,m);
      pushForm(S.C[h],resLetter(m,h)); pushForm(S.C[a],resLetter(m,a));
      if(m.ev){ m.comp=DIVN[S.C[h].div]; S.lastMatch=m; postMatch(m,false); }
      else if(m.derby && Math.abs(m.hg-m.ag)>=3) wire(1,S.C[m.hg>m.ag?h:a].name+' humiliate rivals',m.hg+'–'+m.ag+' in a one-sided derby.');
    }
    L.res[r]=out;
  }
}
function playCupRound(r){
  const out=[], win=[];
  for(const [h,a] of S.cup.ties){
    const m=simMatch(h,a,{ko:true,neutral:r===5});
    const hw=m.hg>m.ag||(m.hg===m.ag&&m.pens[0]>m.pens[1]);
    out.push({h,a,hg:m.hg,ag:m.ag,pens:m.pens}); win.push(hw?h:a);
    if(m.ev){ m.comp=CUPNAME+' — '+CUP_ROUNDS[r]; m.cup=r; S.lastMatch=m; postMatch(m,true); }
    const big=S.C[hw?a:h], small=S.C[hw?h:a];
    if(big.div-small.div<=-2) wire(2,'GIANT-KILLING! '+small.name+' knock out '+big.name,'The '+CUPNAME+' claims another famous scalp.');
  }
  S.cup.log[r]=out; S.cup.alive=win; S.cup.round=r+1;
  if(win.length===1){ S.cup.winner=win[0]; wire(3,S.C[win[0]].name+' lift the '+CUPNAME+'!','Scenes of celebration.'); }
  else cupDraw();
}
function postMatch(m,cup){
  const my=S.my, c=myClub(); const home=m.h===c.id; const opp=S.C[home?m.a:m.h];
  const gf=home?m.hg:m.ag, ga=home?m.ag:m.hg;
  let won=gf>ga, lost=gf<ga; if(m.pens){ const hw=m.pens[0]>m.pens[1]; won=home?hw:!hw; lost=!won; }
  const derby=m.derby;
  const k=derby?2:1; const edge=(home?m.rating.h-m.rating.a:m.rating.a-m.rating.h)+(home?2.6:-2.6);
  const exp=clamp(edge/8,-1,1);
  my.sh.fans=clamp(my.sh.fans+(won?1.6-exp*0.9:lost?-1.7-Math.max(0,exp)*1.2:0.2-exp*0.6)*k,0,100);
  if(home){ const att=attendance(c,opp,cup); m.att=att; const price=ticketPrice(c); m.gate=Math.round(att*price*(cup?0.8:1)); book('Gate receipts',m.gate);
    if(c.fac.hospitality) book('Hospitality',homeHospitality(c));
    const rec=my.hist.records; if(!rec.att||att>rec.att.v) rec.att={v:att,y:S.year,txt:'vs '+opp.name};
    my.attHist=(my.attHist||[]).concat(att).slice(-30);
  } else m.att=attendance(opp,c,cup);
  if(cup && won){ book('Prize money',CUP_PRIZE[m.cup]); }
  const rec=my.hist.records; const margin=gf-ga;
  if(margin>0&&(!rec.win||margin>rec.win.m)) rec.win={m:margin,txt:gf+'–'+ga+' vs '+opp.name,y:S.year};
  if(margin<0&&(!rec.loss||-margin>rec.loss.m)) rec.loss={m:-margin,txt:gf+'–'+ga+' vs '+opp.name,y:S.year};
  // legends tally
  for(const pid of m.lineups[home?'h':'a']){ const p=S.PL[pid]; const L=my.legends[pid]||(my.legends[pid]={n:p.fn+' '+p.ln,pos:p.pos,apps:0,gls:0,from:S.year,to:S.year,yth:p.yth}); L.apps++; L.to=S.year; }
  for(const e of m.ev) if(e.t==='goal'&&e.side===(home?'h':'a')){ my.legends[e.pid].gls++; }
  const score=(home?c.short:opp.short)+' '+m.hg+'–'+m.ag+' '+(home?opp.short:c.short);
  const pri=derby?4:cup?3:2;
  const hl=won?(derby?'DERBY DELIGHT! ':'')+c.name+' beat '+opp.name:lost?(derby?'Derby despair: ':'')+c.name+' lose to '+opp.name:c.name+' held by '+opp.name;
  wire(pri,hl,score+(m.pens?' (pens '+m.pens.join('–')+')':'')+'. Attendance '+(m.att||0).toLocaleString()+'.','match');
  if(cup && won && m.cup===5){ my.hist.trophies.push({y:S.year,n:CUPNAME}); addTimeline('Won the '+CUPNAME+'!'); prestige(25); c.rep=clamp(c.rep+5,1,99); }
  if(cup && won && m.cup>=3 && m.cup<5) addTimeline('Reached the '+CUP_ROUNDS[m.cup+1]+' of the '+CUPNAME+'.');
  if(lost&&hasDoc('academy')&&m.lineups[home?'h':'a'].filter(id=>S.PL[id]&&S.PL[id].yth).length>=3) my.sh.fans=clamp(my.sh.fans+0.9*k,0,100);
  boxEffect(m,home,won,lost,opp);
  // owner dressing-room visit result memory on manager
  if(my.dressingDone){ const mg=staff('manager'); if(mg&&mg.traits.includes('Proud')) addMem(mg,-4,'Chairman barged into my dressing room'); my.dressingDone=false; }
  // board glory reaction
  for(const id of my.board){ const b=S.P[id]; if(b&&b.amb==='glory') addMem(b,won?1:lost?-1:0,won?'Winning football':'Poor results',true); }
}
function ticketPrice(c){ return Math.round(TIXBASE[c.div]*{affordable:0.75,balanced:1,premium:1.35}[S.my.man.commercial.tix]*2)/2; }
function attendance(c,opp,cup,expected=false){
  const town=S.towns[c.town]; const my=S.my;
  let d=(300+town.pop*120+0.6*Math.pow(c.rep,2.2))*DIVMULT[c.div];
  if(c.mine){
    d*=0.6+0.8*my.sh.fans/100; d*=Math.pow(TIXBASE[c.div]/ticketPrice(c),0.8); d*=my.mods.att*(my.org?1+pw('ops','Stadium Manager')*0.04+(my.man.ops&&my.man.ops.focus==='matchday'?0.03:0):1);
    if(my.protest>0) d*=0.7; if(hasBiz('pub')) d*=1.03;
  } else d*=0.6+0.8*(c.fan||55)/100;
  const fp=c.form.slice(-5); if(fp.length) d*=0.88+0.05*avg(fp,x=>x==='W'?3:x==='D'?1:0);
  if(opp){ if(c.rival===opp.id||opp.rival===c.id) d*=1.45; d*=1+(opp.rep-c.rep)/250; }
  if(cup) d*=1.1;
  return Math.max(150,Math.round(Math.min(facCap(c),d*(expected?1:rf(0.93,1.07)))));
}

/* ---------- money ---------- */
function hcCost(role){ if(S.my.org) return 0; const l=S.my.hc[role]; const d=myClub().div; return [0,0,600,1800][l]*(1+(3-d)*0.4); }
function facUpkeep(c){ let u=0; for(const k in FAC){ const lvl=c.fac[k]; let tot=0; for(let i=1;i<=lvl;i++) tot+=FAC[k].cost[i]||0; u+=tot*0.0022+(k==='stadium'?FAC.stadium.cap[lvl]*0.12:0); } return Math.round(u*S.my.mods.upkeep*(S.my.org?(1-pw('finance','Accountant')*0.03)*opsUpkeepMul():1)); }
function playerWages(c){ return sum(squadPlayers(c),p=>p.wage); }
function staffWages(){ return sum(roles(),r=>(staff(r)?staff(r).wage:0)+hcCost(r)); }
function merchIncome(c){ return Math.round(Math.pow(c.rep,1.5)*3*(1+c.fac.shop*0.45)*S.my.mods.merch*(S.my.org?1+pw('commercial','Retail Manager')*0.25+pw('commercial','Sales Executive')*0.05:1+(S.my.hc.commercial-1)*0.1)*(hasBiz('sports')?1.2:1)*(1+(skillOf('commercial')-10)*0.02)*(hasDoc('commerce')?1.25:1)); }
function weeklyFinance(){
  const c=myClub(), my=S.my;
  book('TV money',weeklyTV(c));
  if(my.sponsor){ book('Sponsorship',my.sponsor.wk); }
  my.deals=(my.deals||[]).filter(d=>d.until>S.t); const dx=sum(my.deals,d=>d.wk)+my.mods.sponX; if(dx) book('Sponsorship',dx);
  book('Merchandise',merchIncome(c));
  book('Player wages',-playerWages(c));
  book('Staff wages',-Math.round(staffWages()));
  book('Upkeep',-facUpkeep(c));
  for(const l of my.loans){ const int=loanInterest(l); const pay=Math.min(l.bal,l.pay); book('Loan interest',-Math.round(int)); book('Loan repayment',-Math.round(pay)); l.bal-=pay; }
  my.loans=my.loans.filter(l=>l.bal>1);
  if(my.cash<0) book('Overdraft interest',-Math.round(-my.cash*0.16/52));
  // personal wealth
  let inc=0; for(const b of my.biz) inc+=bizIncome(b);
  const life={modest:-1200,comfortable:-3000,lavish:-8000}[my.lifestyle];
  wealth(inc+life); my.wInc=inc; my.wOut=life;
}
function weeklyNet(){ return sum(Object.values(S.my.weekFin)); }
// A shared, deterministic forecast of current commitments.
function weeklyTV(c){let tv=TV[c.div];if(S.rules.tvMerit)tv*=1.35-leaguePos(c.id)*0.04;return Math.round(tv*tvDistMult(c.div)*(S.my.mods.tvX||1));}
function homeHospitality(c){return Math.round(c.fac.hospitality*c.rep*28*S.my.mods.hosp*(S.my.org?1+pw('ops','Stadium Manager')*0.1:1)*(1+(c.div<2?1:0)));}
function loanInterest(l){return l.bal*Math.max(0.01,l.rate+S.my.mods.interest-(hasDoc('prudence')?0.03:0))/52;}
function constructionInstalment(p){const remaining=Math.max(0,p.cost-p.paid);return p.left<=1?remaining:Math.min(remaining,Math.round(p.cost/p.tot));}
function cashForecast(){
 const c=myClub(),m=S.my,homeRate=(S.L[c.div].clubs.length-1)/SEASON_WEEKS,expectedAtt=attendance(c,null,false,true);
 const income={'TV money':weeklyTV(c),'Sponsorship':(m.sponsor?m.sponsor.wk:0)+m.mods.sponX+sum((m.deals||[]).filter(d=>d.until>S.t),d=>d.wk),'Merchandise':merchIncome(c),'Gate receipts':Math.round(expectedAtt*ticketPrice(c)*homeRate),'Hospitality':Math.round(homeHospitality(c)*homeRate),'Memberships':m.unl?.members?Math.round((m.members||0)*[60,45,30,20][c.div]/46):0,'Naming rights':m.naming&&m.naming.until>S.t?m.naming.wk:0};
 const out={'Player wages':playerWages(c),'Staff wages':Math.round(staffWages()),'Department staff':m.org?orgWages():0,'Upkeep':facUpkeep(c),'Loan interest':sum(m.loans,l=>Math.round(loanInterest(l))),'Loan repayment':sum(m.loans,l=>Math.round(Math.min(l.bal,l.pay))),'Overdraft interest':m.cash<0?Math.round(-m.cash*0.16/52):0,'Foundation':m.foundation?Math.round(1500*planScale()):0,'Construction':sum(m.projects,constructionInstalment)};
 const inc=sum(Object.values(income)),expenses=sum(Object.values(out));return {income,out,inc,expenses,net:inc-expenses,expectedAtt,homeRate};
}
function projectedWeekly(){return cashForecast().net;}
function financeHealth(){
  const my=S.my, c=myClub();
  const limit=-(150000+TV[c.div]*20);
  if(my.cash<limit) my.negWeeks++; else my.negWeeks=Math.max(0,my.negWeeks-1);
  if(my.negWeeks>=2&&!evOnCd('crisis')){ queueEvent('cashCrisis',{}); setCd('crisis',10); }
  if(my.negWeeks===3) inform('finance','Overdraft warning','We are deep into the overdraft ('+money(my.cash)+'). If this lasts much longer the club will be forced into administration. Sell players, cut costs, or inject funds.',3);
  if(my.negWeeks>=7 && !my.admin){ enterAdministration(); }
  if(my.admin){ my.admin++; my.budget.transfer=my.spentT; if(my.cash>limit*0.4){ my.admin=0; inform('finance','Out of administration','The administrators have left the building. We survived — just.',3); addTimeline('Exited administration.'); } else if(my.admin>30){ my.gameOver={why:'The club was liquidated after thirty weeks in administration. The gates are padlocked.'}; } }
}
function enterAdministration(){
  const my=S.my,c=myClub(); my.admin=1;
  S.L[c.div].tab[c.id].pts-=9; c.rep=clamp(c.rep-6,1,99); my.sh.fans=clamp(my.sh.fans-15,0,100); my.sh.sponsors=clamp(my.sh.sponsors-15,0,100);
  for(const id of my.board) addMem(S.P[id],-30,'Dragged the club into administration');
  const best=squadPlayers(c).sort((a,b)=>valueFor(b)-valueFor(a)).slice(0,2);
  for(const p of best){ const buyer=pick(Object.values(S.C).filter(x=>!x.mine&&x.div<=c.div)); const fee=Math.round(valueFor(p)*0.6); transferPlayer(p,c,buyer,fee); }
  addTimeline('Entered administration: 9-point deduction, '+best.map(p=>p.ln).join(' & ')+' sold off cheaply.');
  wire(5,c.name.toUpperCase()+' IN ADMINISTRATION','Nine points deducted. Fire sale under way. Questions for the chairman.');
  prestige(-20);
}

/* ---------- players ---------- */
function develop(){
  for(const id of S._ids){
    const p=S.PL[id]; if(p.acad) continue; const a=age(p); const club=p.club?S.C[p.club]:null;
    let tr=2, ms=9, hc=0;
    if(club){ tr=club.mine&&S.my.org?1+(club.fac.training-1)*S.my.org.cond.training/100:club.fac.training; const m=S.P[club.mgr]; ms=m?m.skill:6; if(club.mine) hc=S.my.org?Math.min(0.35,pw('manager','Coach')*0.12+pw('manager','Assistant Manager')*0.08+pw('manager','Goalkeeping Coach')*(p.pos==='GK'?0.25:0)):(S.my.hc.manager-1)*0.07; }
    if(!club) tr=1;
    if(p.loan&&club?.mine&&S.C[p.loan]){const dest=S.C[p.loan];tr=dest.fac.training;ms=S.P[dest.mgr]?.skill||6;hc=0;}
    const played=p.loan&&S.C[p.loan]?(.65+.65*loanFit(p,S.C[p.loan])):p.sApps>Math.max(1,S.week/4)?1.2:(club&&club.mine&&((S.my.feeder&&a<=21)||(club.fac.academy>=4&&a<=23))?1.1:0.8);
    if(a<=23){ const rate=0.044*(1+(tr-1)*0.12*(ms/12)+(ms-10)*0.025+hc)*played*clamp(1-(p.ab-74)/28,0.2,1); p.ab+=(p.pot-p.ab)*rate*rf(0.4,1.6); }
    else if(a<=29){ p.ab+=(p.pot>p.ab?(p.pot-p.ab)*0.03:0)+gauss()*0.25; }
    else p.ab-=(a-29)*0.12*rf(0.4,1.6)*(club&&club.mine&&club.fac.medical>=2?0.85:1);
    p.ab=clamp(p.ab,10,99); if(p.ab>p.pot) p.pot=p.ab;
  }
}
function weeklyPlayers(){
  const c=myClub();
  const xiIds=new Set(xiList(pickXI(c)).map(p=>p.id));
  const sqAvg=avg(squadPlayers(c),p=>p.ab);
  for(const id of S._ids){ const p=S.PL[id]; if(p.inj>0) p.inj--; p.mor+=(62-p.mor)*0.04; }
  for(const p of squadPlayers(c)){
    const a=age(p);
    if(!xiIds.has(p.id)&&p.ab>=sqAvg&&a>=21&&a<=31){ p.mor-=p.pers==='Ambitious'?2:1; }
    if(p.mor<22&&p.ab>=sqAvg&&p.flag!=='unhappy'&&p.flag!=='keep'){ p.flag='unhappy'; slog('manager',p.fn+' '+p.ln+' has asked away. Morale is rock bottom.'); if(chance(0.5)) S.my.wantsOut=p.id; }
  }
  if(c.coh<100) c.coh=Math.min(100,c.coh+1.5);
}
function scoutEst(p){
  if(p.club&&S.C[p.club].mine) return Math.round(p.ab);
  const sd=Math.max(1,(22-skillOf('dof')-(S.my.hc.dof-1)*2.5-S.my.mods.scout)*0.45);
  return Math.round(p.ab+(hrand(p.id+'|'+S.my.staff.dof)*2-1)*sd*1.7);
}
function scoutPot(p){ const e=scoutEst(p); return Math.max(e,Math.round(p.pot+(hrand(p.id+'pot'+S.my.staff.dof)*2-1)*(24-skillOf('dof'))*0.5)); }
function clubAppeal(c){ return c.rep*0.4+(3-c.div)*8+38+(c.mine&&hasDoc('ambition')?6:0); }
function willingToJoin(p,c){
  const ap=clubAppeal(c);
  let lim=ap+8+(p.loc?6:0)-(p.pers==='Ambitious'?6:0)+(p.pers==='Loyal'&&p.club?-3:0);
  if(!p.club) lim+=5;
  if(p.ab>lim) return false;
  if(p.club){ const cur=S.C[p.club]; if(clubAppeal(cur)>ap+10&&age(p)<30) return false; }
  return true;
}
function demandWage(p,c){
  let w=wageFor(p.ab)*(p.club?1.1:1)*(p.pers==='Ambitious'?1.15:1);
  const ap=clubAppeal(c); if(p.ab>ap) w*=1+(p.ab-ap)*0.04;
  w*=1-(skillOf('finance')-10)*0.01-(S.my.org?pw('finance','Accountant')*0.02:0);
  return Math.round(w/10)*10;
}
function askPrice(p,buyer){
  if(!p.club) return 0;
  const c=S.C[p.club]; let v=valueFor(p);
  const top=squadPlayers(c).sort((a,b)=>b.ab-a.ab).slice(0,5).map(x=>x.id);
  v*=top.includes(p.id)?1.5:1.15;
  if(buyer&&(c.rival===buyer.id||buyer.rival===c.id)) v*=1.35;
  if(c.mine) return Math.round(v/1000)*1000;
  v*=1-(skillOf('dof')-10)*0.015;
  return Math.round(v/1000)*1000;
}
function transferPlayer(p,from,to,fee){
  if(to&&to.mine&&p.ex&&p.ex.includes(to.id)){ phist(p,'Returned to '+to.name); wire(2,pname(p)+' returns to '+to.name,'Back where it all began.'); }
  if(from&&to&&from.id!==to.id) p.ex=(p.ex||[]).concat(from.id).slice(-5);
  if((from&&from.mine)||(to&&to.mine)) phist(p,to?'Joined '+to.name+(fee?' for '+money(fee):' on a free'):'Released by '+from.name);
  p.loan=null;removeFromClub(p);
  if(to){ addToClub(p,to); p.fee=fee; p.con=ri(2,4); p.mor=70; p.flag=null; }
  else { p.con=0; S.fa.push(p.id); }
  if(from&&from.mine){ book('Transfer fees',fee); const r=S.my.hist.records; if(!r.sale||fee>r.sale.v) r.sale={v:fee,n:p.fn+' '+p.ln,y:S.year}; if(S.my.legends[p.id]) S.my.legends[p.id].left=to?to.name:'released'; }
  if(to&&to.mine){ book('Transfer fees',-fee); to.coh=Math.max(20,to.coh-5); const r=S.my.hist.records; if(fee&&(!r.buy||fee>r.buy.v)) r.buy={v:fee,n:p.fn+' '+p.ln,y:S.year}; }
}
function squadNeeds(c){
  const m=S.P[c.mgr]; const f=FORMS[(m&&m.form)||'4-4-2'];
  const obj=S.my.man.manager.obj; const target=divLevel(c.div)+(obj==='promotion'?4:obj==='survive'?-2:obj==='youth'?-1:1);
  const out=[];
  for(const pos of POS){
    const ps=squadPlayers(c).filter(p=>p.pos===pos&&!p.loan).sort((a,b)=>b.ab-a.ab);
    const depth=f[pos]+(pos==='GK'?1:2);
    if(ps.length<depth) out.push({pos,gap:12+(depth-ps.length)*2,why:'depth',weak:ps.length?ps[ps.length-1].ab:20});
    else { const starters=ps.slice(0,f[pos]); const weak=starters[starters.length-1].ab; const gap=target-weak; if(gap>2) out.push({pos,gap,why:'quality',weak}); }
  }
  return out.sort((a,b)=>(b.gap+(b.pos===S.my.mgrReq?2:0))-(a.gap+(a.pos===S.my.mgrReq?2:0)));
}
function recruitmentLocal(p,c){return p.club?S.C[p.club]?.town===c.town||S.towns[S.C[p.club]?.town]?.reg===S.towns[c.town].reg:!!p.loc;}
function findTargets(c,need){
  const my=S.my, focus=my.man.dof.focus;
  const budgetLeft=Math.min(my.budget.transfer-my.spentT,discretionaryCash());
  const wageRoom=my.budget.wage-playerWages(c);
  const out=[];
  for(const id of S._ids){
    const p=S.PL[id]; if(p.pos!==need.pos) continue; if(p.club===c.id||p.acad||p.loan) continue; if(S.my.org&&p.club&&!(S.my.org.rep[p.id]&&S.my.org.rep[p.id].conf>=25)) continue;
    if(p.club){ const pc=S.C[p.club]; if(pc.div<c.div-1) continue; }
    const est=scoutEst(p); if(est<need.weak+(need.why==='depth'?-4:2)) continue;
    if(!willingToJoin(p,c)) continue;
    const fee=askPrice(p,c); if(fee>budgetLeft) continue;
    const wage=demandWage(p,c); if(wage>wageRoom) continue;
    const a=age(p); let sc=est-fee/Math.max(20000,budgetLeft)*6;
    if(focus==='potential'){ sc+=a<=23?(scoutPot(p)-est)*0.4:a>28?-6:0; }
    if(focus==='proven'){ sc+=a>=25&&a<=31?4:a<22?-6:0; }
    if(focus==='bargain'){ sc-=fee/Math.max(20000,budgetLeft)*12; if(!p.club) sc+=4; }
    if(focus==='local'){ sc+=recruitmentLocal(p,c)?12:-3; }
    if(a>=33) sc-=6;
    if(need.why==='quality'&&a<=23&&acadPlayers().some(q=>q.pos===p.pos&&age(q)>=17&&scoutEst(q)>=need.weak-2&&scoutPot(q)>=est+3))sc-=3;
    out.push({pid:p.id,fee,wage,est,sc,from:p.club||null});
  }
  return out.sort((a,b)=>b.sc-a.sc).slice(0,4);
}
function sellableWage(c,pos){ const ps=squadPlayers(c).filter(p=>p.pos===pos).sort((a,b)=>a.ab-b.ab); return ps.length>3?ps[0].wage:0; }
function dofWork(){
  const my=S.my, c=myClub(), dof=staff('dof'); if(!dof) return;
  my.winDeals=my.winDeals||0;
  aiBidsForMine();
  if(my.wantsOut){ const p=S.PL[my.wantsOut]; my.wantsOut=null; if(p&&p.club===c.id) queueEvent('transferRequest',{pid:p.id}); }
  // trim surplus
  if(squadPlayers(c).length>25){ const formation=FORMS[(staff('manager')?.form)||'4-4-2'],xi=new Set(xiList(pickXI(c)).map(p=>p.id));const w=squadPlayers(c).filter(p=>!p.loan&&p.flag!=='keep'&&!xi.has(p.id)&&squadPlayers(c).filter(q=>q.pos===p.pos&&!q.loan).length>formation[p.pos]+(p.pos==='GK'?1:2)).sort((a,b)=>(a.ab-age(a)*0.2)-(b.ab-age(b)*0.2))[0]; if(w){ const buyer=pick(Object.values(S.C).filter(x=>!x.mine&&x.div>=c.div)); const fee=Math.round(valueFor(w)*0.7); transferPlayer(w,c,buyer,fee); slog('dof','Sold surplus '+w.pos+' '+w.fn+' '+w.ln+' to '+buyer.name+' for '+money(fee)+'.'); } }
  // listed players
  for(const p of squadPlayers(c).filter(p=>!p.loan&&(p.flag==='list'||p.flag==='unhappy'))){ if(chance(0.35)){ const buyer=pick(Object.values(S.C).filter(x=>!x.mine&&Math.abs(x.div-c.div)<=1)); const fee=Math.round(valueFor(p)*rf(0.6,0.95)); transferPlayer(p,c,buyer,fee); slog('dof','Moved on '+p.fn+' '+p.ln+' to '+buyer.name+' for '+money(fee)+'.'); wire(1,p.ln+' leaves '+c.short,'Joins '+buyer.name+'.'); } }
  if(my.winDeals>=2+orgLvl('dof')) return;
  if(!chance(0.45+orgLvl('dof')*0.1)) return;
  const needs=squadNeeds(c); if(!needs.length) return;
  let n=needs[0],t=[];for(const need of needs){const candidates=findTargets(c,need);if(candidates.length){n=need;t=candidates;break;}}
  if(!t.length){ if(!my.flags['noT'+S.year+'_'+S.week]&&chance(0.4)){ slog('dof','Searched for a '+POSN[n.pos].toLowerCase()+' but found nobody suitable who would come within budget.'); my.flags['noT'+S.year+'_'+S.week]=1; } return; }
  const best=t[0]; const p=S.PL[best.pid];
  const big=best.fee>Math.max(15000,my.budget.transfer*0.4)||best.wage>wageFor(divLevel(c.div))*1.6;
  if((my.auto.dof==='consult'&&big)||best.fee>autonomousCash()){
    if(my.inbox.some(m=>m.tpl==='dofSign'&&!m.done)) return;
    queueEvent('dofSign',{pid:p.id,fee:best.fee,wage:best.wage,est:best.est,pos:n.pos,from:p.club||null,head:dof.id});
  } else attemptSign(best);
}
function attemptSign(t){
  const my=S.my,c=myClub(),p=S.PL[t.pid]; if(!p||!staff('dof')||p.acad||p.loan||!inWindow(S.week)||!willingToJoin(p,c)) return false;
  if(p.club===c.id||(Object.prototype.hasOwnProperty.call(t,'from')&&(p.club||null)!==t.from)||(t.head&&staff('dof').id!==t.head)||!Number.isFinite(t.fee)||!Number.isFinite(t.wage)||t.fee<0||t.wage<0||t.fee>discretionaryCash()||playerWages(c)+t.wage>my.budget.wage||c.sq.length>=28) return false;
  const from=p.club?S.C[p.club]:null;
  if(t.fee>my.budget.transfer-my.spentT+1){ slog('dof','Could not afford '+p.ln+' any more.'); return false; }
  const ok=chance(0.72+(skillOf('dof')-10)*0.02);
  if(!ok){ slog('dof','Talks to sign '+p.fn+' '+p.ln+(from?' from '+from.name:'')+' broke down.'); return false; }
  const rp=S.my.org&&S.my.org.rep[p.id]; if(rp){ const sc=S.P[rp.by]; if(sc){ if(Math.abs(rp.est-p.ab)<4) sc.hits=(sc.hits||0)+1; else sc.miss=(sc.miss||0)+1; } dlog('dof','Signed '+pname(p)+' on the strength of '+(sc?pname(sc)+'\'s':'our')+' report.'); }
  if(S.my.org) S.my.org.kpi.sign=(S.my.org.kpi.sign||0)+1;
  transferPlayer(p,from,c,t.fee); p.wage=t.wage; my.spentT+=t.fee; my.winDeals++;
  slog('dof','Signed '+p.pos+' '+p.fn+' '+p.ln+' ('+age(p)+')'+(from?' from '+from.name:' on a free')+(t.fee?' for '+money(t.fee):'')+', '+money(t.wage)+'/wk.');
  wire(t.fee>50000?3:1,c.name+' sign '+p.fn+' '+p.ln,(from?'From '+from.name:'Free transfer')+(t.fee?' — '+money(t.fee):'')+'.','transfer');
  // manager reaction
  const m=staff('manager'), d=staff('dof');
  if(m&&d){ let v=0; const a=age(p); if(m.phil==='youth'&&a>28) v-=7; if(m.phil==='promotion'&&a<21) v-=5; if(p.ab<t.est-6) v-=6; if(t.est>divLevel(c.div)+3) v+=4; S.my.friction=clamp((S.my.friction||0)+v,-100,100); if(v<0) slog('manager',m.ln+' is unconvinced by the signing of '+p.ln+'.'); }
  idnAdd('ambition',t.fee>my.budget.transfer*0.5?2:0); if(p.loc) idnAdd('community',1);
  if(hasDoc('academy')&&t.fee>Math.max(20000,my.budget.transfer*0.4)){ fans(-2); slog('dof','The academy faithful grumble about the fee for '+p.ln+'.'); }
  return true;
}
function aiBidsForMine(){
  const my=S.my,c=myClub(); if(!chance(0.3)) return;
  const xi=new Set(xiList(pickXI(c)).map(p=>p.id));
  const buyers=Object.values(S.C).filter(x=>!x.mine&&(x.rep>c.rep+5||x.div<c.div));
  if(!buyers.length) return;
  const buyer=pick(buyers);
  const cands=squadPlayers(c).filter(p=>!p.loan&&p.ab>=clubTarget(buyer)-4&&p.flag!=='keep');
  if(!cands.length) return;
  const p=pick(cands); const v=valueFor(p); const offer=Math.round(v*rf(0.85,1.5)/1000)*1000;
  const pol=my.man.dof.sell; const starter=xi.has(p.id);
  let accept= pol==='sell'?offer>=v*0.9 : pol==='balance'?(!starter&&offer>=v*0.9)||offer>=v*1.35 : (!starter&&offer>=v*1.2)||offer>=v*1.8;
  if(p.flag==='list') accept=offer>=v*0.7;
  if(my.auto.dof==='consult'&&(starter||offer>Math.max(15000,my.budget.transfer*0.4))){ if(!my.inbox.some(m=>m.tpl==='bid'&&!m.done)) queueEvent('bid',{pid:p.id,buyer:buyer.id,offer,rec:accept?0:1}); return; }
  if(accept){ transferPlayer(p,c,buyer,offer); slog('dof','Accepted '+money(offer)+' from '+buyer.name+' for '+p.fn+' '+p.ln+'.'); wire(2,p.ln+' sold to '+buyer.name,money(offer)+' deal.','transfer'); if(starter){ my.sh.fans=clamp(my.sh.fans-2,0,100); S.my.friction=clamp((S.my.friction||0)-5,-100,100); slog('manager',staff('manager')?staff('manager').ln+' is furious to lose a starter mid-window.':''); } }
  else { slog('dof','Rejected '+money(offer)+' from '+buyer.name+' for '+p.ln+'.'); if(p.pers==='Ambitious'){ p.mor-=15; } }
}
function aiTransfers(){
  const clubs=Object.values(S.C).filter(c=>!c.mine);
  for(const c of clubs){
    if(!chance(S.week<=5?0.22:0.1)) continue;
    const t=clubTarget(c); const xi=pickXI(c);
    let worst=null; for(const pos of POS){ const w=xi[pos].length?Math.min(...xi[pos].map(p=>p.ab)):0; const g=t-w; if(!worst||g>worst.g) worst={pos,g}; }
    if(worst.g<5&&c.sq.length>=19) continue;
    let got=null;
    for(let i=0;i<50&&!got;i++){ const p=S.PL[pick(S._ids)]; if(!p||p.acad||p.pos!==worst.pos||p.club===c.id) continue; if(p.ab<t-4||p.ab>t+3) continue; if(p.club){ const pc=S.C[p.club]; if(pc.mine||pc.rep>=c.rep) continue; } got=p; }
    if(got){ const from=got.club?S.C[got.club]:null; transferPlayer(got,from,c,from?valueFor(got):0); if(from&&from.sq.length<18) addToClub(genPlayer(clubTarget(from)-6,got.pos,{age:ri(19,27)}),from); if(valueFor(got)>300000) wire(1,c.name+' sign '+got.ln,'From '+(from?from.name:'free agency')+' for '+money(valueFor(got))+'.','transfer'); }
    else addToClub(genPlayer(t-ri(2,5),worst.pos,{age:ri(22,29)}),c);
    if(c.sq.length>24){ const w=squadPlayers(c).sort((a,b)=>(a.ab-age(a)*0.3)-(b.ab-age(b)*0.3))[0]; transferPlayer(w,c,null,0); }
  }
}

/* ---------- season end ---------- */
function seasonEnd(){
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
  for(let d=0;d<4;d++){ const t=sortedTable(d); if(d>0) for(const id of t.slice(0,3)) moves.push([id,d-1]); if(d<3) for(const id of t.slice(-3)) moves.push([id,d+1]);
    const champ=S.C[t[0]]; wire(3,champ.name+' are '+DIVN[d]+' champions!',''); }
  // rep updates
  for(let d=0;d<4;d++){ const t=sortedTable(d); t.forEach((id,i)=>{ const cl=S.C[id]; const mid=(DIVREP[d][0]+DIVREP[d][1])/2; cl.rep=clamp(cl.rep+(8.5-(i+1))*0.5+(mid-cl.rep)*0.06+(cl.mine?0.5:0),5,99); }); }
  // prize money
  book('Prize money',Math.round(PRIZE[div]*(17-pos)/136));
  let promoted=false, relegated=false;
  for(const [id,nd] of moves){ const cl=S.C[id]; if(nd<cl.div){ cl.rep=clamp(cl.rep+5,5,99); if(cl.mine) promoted=true; } else { cl.rep=clamp(cl.rep-5,5,99); if(cl.mine) relegated=true; } cl.div=nd; }
  S.L=[0,1,2,3].map(d=>({clubs:Object.values(S.C).filter(x=>x.div===d).map(x=>x.id)}));
  season.res=pos===1?'Champions':promoted?'Promoted':relegated?'Relegated':'';
  my.hist.seasons.push(season);
  if(pos===1){ my.hist.trophies.push({y,n:DIVN[div]+' Champions'}); prestige(30-div*5); }
  if(promoted){ addTimeline('Promoted from '+DIVN[div]+' ('+pos+(pos===1?'st, champions':'th')+').'); prestige(15); my.sh.fans=clamp(my.sh.fans+12,0,100); }
  if(relegated){ addTimeline('Relegated from '+DIVN[div]+'.'); prestige(-10); my.sh.fans=clamp(my.sh.fans-12,0,100); }
  // objective judgement
  const obj=my.man.manager.obj; const met= obj==='promotion'?promoted||pos===1 : obj==='tophalf'?pos<=8||promoted : obj==='survive'?!relegated : obj==='youth'?squadPlayers(c).filter(p=>age(p)<=21&&p.sApps>=10).length>=2:true;
  my.lastObj={obj,met,pos,div,promoted,relegated};
  deepSeasonEnd(season);
  const mg=staff('manager'); if(mg) addMem(mg,met?10:-6,met?'Hit the season objective':'Missed the season objective');
  for(const id of my.board){ const b=S.P[id]; if(!b) continue; if(b.amb==='glory') addMem(b,promoted?15:relegated?-20:met?4:-6,promoted?'Promotion!':relegated?'Relegation':'The season'); if(b.amb==='profit') addMem(b,season.profit>0?8:-10,season.profit>0?'A profitable season':'Losing money'); }
  // identity from the season
  const ythMins=squadPlayers(c).filter(p=>p.yth&&p.sApps>10).length; idnAdd('youth',ythMins*2); if(season.profit>0) idnAdd('prudence',3); if(my.man.commercial.tix==='affordable') idnAdd('community',3);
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
}
function playerSeasonEnd(){
  const my=S.my, c=myClub();
  for(const p of squadPlayers(c))if(p.loan){phist(p,'Returned from a loan spell at '+(S.C[p.loan]?.name||'another club'));p.loan=null;}
  for(const id of Object.keys(S.PL)){
    const p=S.PL[id]; if(p.acad) continue; const a=age(p);
    const retire=a>=38||(a>=33&&chance((a-32)*0.18))||(!p.club&&(a>=31||p.ab<25)&&chance(0.5));
    if(retire){ const cl=p.club?S.C[p.club]:null; if(cl&&cl.mine){ const L=my.legends[p.id]; if(L&&L.apps>=150) queueEvent('legend',{pid:p.id,n:L.n,apps:L.apps}); if(L&&(L.apps>=100||(p.yth&&L.apps>=40))) legendPerson(p,L); slog('manager',p.fn+' '+p.ln+' has retired.'); if(L) L.left='retired'; } removeFromClub(p); const i=S.fa.indexOf(id); if(i>=0) S.fa.splice(i,1); delete S.PL[id]; continue; }
    if(p.club){ p.con--; if(p.con<=0){ const cl=S.C[p.club];
      if(cl.mine) continue; // handled below
      if(chance(0.78)){ p.con=ri(1,3); p.wage=wageFor(p.ab); } else transferPlayer(p,cl,null,0); } }
    if(!p.club&&!S.fa.includes(id)) S.fa.push(id);
    if(age(p)<=20&&chance(0.25)) p.pot=clamp(p.pot+ri(-6,6),p.ab,99);
  }
  // players who have outgrown cheap deals demand more
  for(const p of squadPlayers(c)){ const fair=wageFor(p.ab); if(p.con>0&&fair>p.wage*2){ const nw=Math.round(fair*0.85/10)*10; slog('dof','Renegotiated '+p.fn+' '+p.ln+'\'s deal ('+money(p.wage)+' → '+money(nw)+'/wk) — he has outgrown it.'); p.wage=nw; p.con=Math.max(p.con,2); } }
  // ambitious AI chairmen chase a dominant club in their division
  const myXI=avg(xiList(pickXI(c)),p=>p.ab);
  for(const cl of Object.values(S.C)){ if(cl.mine) continue; const o=S.P[cl.own]; const base=DIVAB[cl.div]+(cl.rep-(DIVREP[cl.div][0]+DIVREP[cl.div][1])/2)*0.4; cl.chase=0; if(cl.div===c.div&&o&&(o.amb==='glory'||o.amb==='control')&&cl.rep>=DIVREP[cl.div][0]+8&&myXI>base+5) { cl.chase=Math.min(8,(myXI-base)*0.45); } }
  // my contracts: DoF decides
  const xi=new Set(xiList(pickXI(c)).map(p=>p.id));
  for(const p of squadPlayers(c).filter(p=>p.con<=0)){
    const a=age(p); const keep=p.flag==='keep'||(p.flag!=='list'&&(xi.has(p.id)||(a<=22&&p.pot>=divLevel(c.div))||(a<=30&&p.ab>=avg(squadPlayers(c),q=>q.ab)-2)));
    if(keep){ const nw=Math.round(Math.max(p.wage,wageFor(p.ab)*(p.pers==='Loyal'?0.95:1.1))/10)*10; slog('dof','Renewed '+p.fn+' '+p.ln+' ('+money(p.wage)+' → '+money(nw)+'/wk).'); p.wage=nw; p.con=ri(1,3); }
    else { slog('dof','Released '+p.fn+' '+p.ln+' at the end of his contract.'); transferPlayer(p,c,null,0); }
  }
  // AI squads: youth + top-up
  for(const cl of Object.values(S.C)){
    if(cl.mine) continue;
    for(let i=0;i<2;i++){ const p=genPlayer(clubTarget(cl)-18,pick(POS),{age:ri(16,18),yth:true}); p.pot=clamp(p.pot+cl.fac.academy*2,p.ab,99); addToClub(p,cl); }
    const need={GK:3,DF:6,MF:6,FW:4};
    for(const pos of POS){ while(squadPlayers(cl).filter(p=>p.pos===pos).length<need[pos]) addToClub(genPlayer(clubTarget(cl)-5,pos,{age:ri(21,29)}),cl); }
    const av=avg(squadPlayers(cl).sort((a,b)=>b.ab-a.ab).slice(0,11),p=>p.ab), t=clubTarget(cl);
    if(av<t-3) for(let i=0;i<2;i++) addToClub(genPlayer(t-2,pick(POS),{age:ri(23,29)}),cl);
    if(av>t+3&&cl.div===0){ const best=squadPlayers(cl).sort((a,b)=>b.ab-a.ab)[0]; if(best){ wire(1,best.ln+' leaves '+cl.name+' for a club abroad','A big-money move to the continent.','transfer'); removeFromClub(best); delete S.PL[best.id]; } }
    if(av>t+3&&cl.div>0){ const best=squadPlayers(cl).sort((a,b)=>b.ab-a.ab)[0]; const up=pick(Object.values(S.C).filter(x=>!x.mine&&x.div===cl.div-1)); if(best&&up){ transferPlayer(best,cl,up,valueFor(best)); if(valueFor(best)>200000) wire(1,up.name+' sign '+best.ln+' from '+cl.name,money(valueFor(best))+'.','transfer'); } }
    while(cl.sq.length>25){ const w=squadPlayers(cl).sort((a,b)=>(a.ab-age(a)*0.3)-(b.ab-age(b)*0.3))[0]; transferPlayer(w,cl,null,0); }
  }
  // free agent pool refresh
  while(S.fa.length>160){ const id=S.fa.shift(); delete S.PL[id]; }
  for(let i=0;i<40;i++){ const p=genPlayer(ri(28,64),pick(POS)); p.con=0; S.fa.push(p.id); }
  // Preserve the cohort until the new season's wage budget is approved.
  my.org.reviewYear=S.year;
}
function youthIntake(){
  const my=S.my,c=myClub(); const y=staff('youth');
  const n=2+c.fac.academy+(my.hc.youth-1);
  const focus=my.man.youth.focus;
  const ys=y?y.skill:4;
  const q=divLevel(c.div)-21+c.fac.academy*2.2*(ys/12)+(ys-10)*0.5+(my.hc.youth-1)*1.5+my.mods.youthQ+(focus==='regional'?3:0)+(hasDoc('academy')?3:0);
  const got=[];
  for(let i=0;i<n;i++){
    const p=genPlayer(q,pick(POS),{age:ri(16,17),yth:true,loc:focus==='local'?true:chance(0.3)});
    p.pot=clamp(softCap(p.pot+c.fac.academy*1.0+(ys-10)*0.4+(focus==='fast'?-3:1)),p.ab,97); if(focus==='fast') p.ab+=3;
    p.wage=Math.max(60,Math.round(wageFor(p.ab)*0.5/10)*10); p.con=3; addToClub(p,c); got.push(p);
  }
  if(focus==='regional') book('Academy scouting',-Math.round(15000*(1+(3-c.div)*0.5)));
  const best=got.sort((a,b)=>b.pot-a.pot)[0];
  if(best){ inform('youth','Youth intake '+S.year,(y?y.fn+' '+y.ln:'The academy')+' presents '+got.length+' new scholars. The pick of the bunch: '+best.pos+' '+best.fn+' '+best.ln+' — "'+(best.pot>divLevel(Math.max(0,c.div-1))+5?'could be something really special':best.pot>divLevel(c.div)?'a proper prospect':'honest, hard-working lad')+'."',2); if(best.loc) idnAdd('youth',2); }
  // keep squad sane: release weakest surplus youth
  while(c.sq.length>28){ const w=squadPlayers(c).filter(p=>p.flag!=='keep').sort((a,b)=>a.pot-b.pot)[0]; transferPlayer(w,c,null,0); }
}
function prunePeople(){
  const my=S.my; const keep=new Set([...Object.values(my.staff).filter(Boolean),...my.board,...Object.keys(my.shares),...my.hooks,my.town.mayor,my.town.trust,my.town.editor,...my.town.investors,my.owner,my.heir].filter(Boolean));
  for(const c of Object.values(S.C)){ keep.add(c.own); keep.add(c.mgr); }
  if(my.election){ keep.add(my.election.inc); keep.add(my.election.ch); }
  for(const ch of my.hist.chairmen) keep.add(ch.id);
  for(const o of my.opps) if(o.ctx&&o.ctx.pid) keep.add(o.ctx.pid);
  for(const m of my.inbox) if(!m.done&&m.ctx){ for(const k of ['pid','opts']) { const v=m.ctx[k]; if(Array.isArray(v)) v.forEach(x=>keep.add(x)); else if(v) keep.add(v); } }
  if(my.cands) my.cands.ids.forEach(x=>keep.add(x));
  [...Object.keys(my.fav||{}),...Object.keys(my.owe||{}),...(my.pacts||[]),...(my.bail||[]).map(b=>b.pid),my.raider&&my.raider.pid].filter(Boolean).forEach(x=>keep.add(x));
  for(const id of Object.keys(S.P)){ const p=S.P[id]; if(keep.has(id)||p.fam==='dyn') continue; if(p.alive&&p.hist&&p.job&&age(p)<70) continue; if(['cand','suitor','none','candidate'].includes(p.role)||(!p.alive&&S.year-(p.died||0)>3)) delete S.P[id]; }
}
function idnAdd(k,v){ S.my.idn[k]=clamp((S.my.idn[k]||0)+v,0,200); }
function identity(){ const i=S.my.idn; const tags=[]; const map={youth:'Academy club',community:'Community club',ambition:'Big spenders',prudence:'Well-run club',commerce:'Commercial powerhouse'}; for(const k in i) if(i[k]>=20) tags.push({k,n:map[k],v:i[k]}); return tags.sort((a,b)=>b.v-a.v); }
function prestige(v){ S.my.prestige=Math.round(S.my.prestige+v); }
