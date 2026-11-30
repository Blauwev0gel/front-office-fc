/* ================= NORTHMARCH V: DEPTH & IDENTITY ================= */
/* ---------- temporary effects instead of compounding modifiers ---------- */
function addBoost(k,v,weeks,src){ const my=S.my; my.boosts=(my.boosts||[]).filter(b=>!(b.src===src&&b.k===k)); my.boosts.push({k,v,until:S.t+weeks,src}); }
function boost(k){ const my=S.my; if(!my||!my.boosts) return 1; let m=1; for(const b of my.boosts) if(b.k===k&&b.until>S.t) m*=b.v; return m; }
function weeksLeft(){ return SEASON_WEEKS-S.week+1; }
function recentOrders(k,weeks){ return (S.my.orderLog||[]).filter(o=>o.k===k&&S.t-o.t<weeks).length; }
(function(){
  const _att=attendance; attendance=function(c,opp,cup){ const v=_att(c,opp,cup); return c.mine?Math.min(facCap(c),Math.round(v*boost('att'))):v; };
  const _mi=merchIncome; merchIncome=function(c){ return Math.round(_mi(c)*boost('merch')); };
  const _fu=facUpkeep; facUpkeep=function(c){ return Math.round(_fu(c)*boost('upkeep')); };
  const _mp=medPrev; medPrev=function(){ return _mp()*boost('inj'); };
})();
// repeatable plans and events no longer compound forever
PLANS.medical.forEach(P=>{ if(P.k==='screening') P.fx=()=>{ addBoost('inj',0.9,weeksLeft(),'screening'); }; });
PLANS.commercial.forEach(P=>{ if(P.k==='globaltour') P.fx=()=>{ const c=myClub(); book('Tour income',Math.round(400000*rf(0.7,1.3)*(1+(S.my.idn.commerce||0)/300))); c.rep=clamp(c.rep+(S.my.done.globaltour?0.5:2),1,99); addBoost('merch',1.08,46,'tour'); idnAdd('commerce',4); }; });
EV.kitVote.fx=(i)=>{ if(i===0){ addBoost('merch',1.1,46,'kit'); fans(-2); idnAdd('commerce',2); return 'Shirts are flying off the shelves — this season.'; } if(i===1){ fans(4); idnAdd('community',1); return 'Twelve thousand votes cast.'; } fans(1); return 'Classic it is.'; };

/* ---------- identity: what the club is known for ---------- */
const IDN={youth:{n:'Academy',adj:'an academy club'},community:{n:'Community',adj:'the town\'s club'},ambition:{n:'Ambition',adj:'big spenders'},prudence:{n:'Prudence',adj:'a well-run club'},commerce:{n:'Commerce',adj:'a commercial machine'}};
const IDTIER=v=>v>=80?'defining':v>=45?'known for':v>=20?'emerging':null;
function idv(k){ return S.my&&S.my.idn?(S.my.idn[k]||0):0; }
function topIdentity(){ const i=S.my.idn; const ks=Object.keys(IDN).filter(k=>(i[k]||0)>=20).sort((a,b)=>i[b]-i[a]); return ks; }
function identityLabel(){ const t=topIdentity(); return t.length?t.slice(0,2).map(k=>IDN[k].n+' ('+IDTIER(idv(k))+')').join(' · '):'No clear identity yet'; }
const PHIL_ID={manager:{youth:'youth',ambition:'promotion',prudence:'tophalf',community:'tophalf'},dof:{youth:'potential',ambition:'proven',prudence:'bargain',community:'local'},youth:{youth:'fast',community:'local',ambition:'regional'},commercial:{commerce:'bidder',community:'local'},finance:{prudence:'prudent',ambition:'bold'}};
function idFit(role,phil){ const m=PHIL_ID[role]; if(!m) return 0; let s=0; for(const k in m) if(m[k]===phil) s+=idv(k); else s-=idv(k)*0.25; return s; }
function idAppeal(p){ let a=0; if(age(p)<=21) a+=Math.min(8,idv('youth')/10); if(p.pers==='Ambitious') a+=Math.min(9,idv('ambition')/9); a+=Math.min(4,idv('ambition')/20); if(p.loc) a+=Math.min(8,idv('community')/10); if(p.pers==='Professional'||p.pers==='Steady') a+=Math.min(5,idv('prudence')/15); if(p.pers==='Flair') a+=Math.min(5,idv('commerce')/15); return a; }
function identityWeekly(){
  const my=S.my,c=myClub(); const xi=xiList(pickXI(c));
  if(SCHED[S.week].t!=='none'){ const g=xi.filter(p=>p.yth).length; idnAdd('youth',Math.max(0,g-1)*0.025); if(xi.filter(p=>p.loc).length>=4) idnAdd('community',0.1); }
  if(S.week%4===0){ if(weeklyNet()>0&&!my.loans.length&&my.cash>0) idnAdd('prudence',0.25); if(playerWages(c)>projectedRevenueWeek()*0.75) idnAdd('ambition',0.5); }
  // supporters' expectations grow out of identity
  const ex=expectations(); my.expectNow=ex;
  for(const e of ex){ my.sh.fans=clamp(my.sh.fans+(e.met?0.08:-0.15),0,100); }
  // staff feel whether the club's direction suits them
  if(S.week%8===0) for(const r of roles()){ const s=staff(r); if(!s||!PHIL_ID[r]) continue; const f=idFit(r,s.phil); if(Math.abs(f)>=15) addMem(s,f>0?2:-2,f>0?'The club stands for what I believe in':'The club is going a way I do not believe in',true); }
}
function expectations(){
  const my=S.my,c=myClub(),out=[]; const xi=xiList(pickXI(c));
  if(idv('youth')>=45){ const n=xi.filter(p=>p.yth).length; out.push({k:'youth',t:'Academy graduates in the side ('+n+'/2)',met:n>=2}); }
  if(idv('community')>=45){ out.push({k:'community',t:'Affordable tickets and local lads',met:my.man.commercial.tix!=='premium'&&xi.filter(p=>p.loc).length>=2}); }
  if(idv('ambition')>=45){ const pos=leaguePos(c.id); out.push({k:'ambition',t:'Challenging at the top (now '+pos+ord(pos)+')',met:pos<=4}); }
  if(idv('prudence')>=45){ out.push({k:'prudence',t:'No debt, money in the bank',met:my.cash>0&&!my.loans.length}); if(my.cash>projectedRevenueWeek()*60) out.push({k:'prudence2',t:'…but not hoarding it (cash pile '+money(my.cash)+')',met:false}); }
  if(idv('commerce')>=45){ out.push({k:'commerce',t:'Trophies to sell shirts with',met:my.hist.trophies.some(t=>t.y>=S.year-2)}); }
  return out;
}
function projectedRevenueWeek(){const my=S.my,c=myClub();return TV[c.div]*tvDistMult(c.div)*(my.mods.tvX||1)+(my.sponsor?.wk||0)+(my.mods.sponX||0)+sum((my.deals||[]).filter(d=>d.until>S.t),d=>d.wk)+merchIncome(c)+projectedGate(c);}
function identitySeason(){
  const my=S.my; const prof=sum(Object.values(my.fin)); if(prof>0) idnAdd('prudence',4); if(my.spentT<my.budget.transfer*0.5&&my.cash>0&&!my.loans.length) idnAdd('prudence',3); if(my.spentT>my.budget.transfer*0.9&&my.spentT>0) idnAdd('ambition',3);
  for(const k in my.idn) my.idn[k]=Math.round(my.idn[k]*0.92*10)/10;
  const ch=my.hist.chairmen[my.hist.chairmen.length-1]; const t=topIdentity(); if(ch){ ch.eraVotes=ch.eraVotes||{}; if(t[0]) ch.eraVotes[t[0]]=(ch.eraVotes[t[0]]||0)+1; ch.era=Object.keys(ch.eraVotes).sort((a,b)=>ch.eraVotes[b]-ch.eraVotes[a])[0]||null; }
}

/* ---------- people interpret the plan through who they are ---------- */
function dofFocus(){ const my=S.my, d=staff('dof'); const mand=my.man.dof.focus; if(!d||d.phil===mand) return mand; const lean=d.traits.includes('Stubborn')||d.traits.includes('Proud')?0.6:my.auto.dof==='free'?0.3:0.1; return hrand(d.id+'|'+S.year+'|'+(S.week<20?'s':'w'))<lean?d.phil:mand; }
function tension(k,v,why){ const my=S.my; my.tens=my.tens||{}; my.tens[k]=clamp((my.tens[k]||0)+v,-60,40); if(why&&Math.abs(v)>=5) slog(k==='mgrYouth'?'youth':'finance',why); }
function tensionsWeekly(){
  const my=S.my; my.tens=my.tens||{}; for(const k in my.tens) my.tens[k]*=0.97;
  const m=staff('manager'), y=staff('youth');
  if(m&&y&&S.week%4===0){ if(planHas('pathway')||idv('youth')>=45) tension('mgrYouth',m.phil==='youth'?2:-3,m.phil==='youth'?null:pname(m)+' grumbles about having to play kids.'); }
  if(m&&y&&(my.tens.mgrYouth||0)<-28&&!evOnCd('clashYouth')){ setCd('clashYouth',30); queueEvent('clashYouth',{}); }
  const fd=staff('finance'); if(fd&&(my.tens.fin||0)<-30&&!evOnCd('fdQuit')&&chance(0.15)){ setCd('fdQuit',40); queueEvent('fdUltimatum',{}); }
  // trust: free hand vs micromanagement
  if(S.week%6===0) for(const r of roles()){ const s=staff(r); if(!s) continue; if(my.auto[r]==='consult'&&(s.skill>=14||s.traits.includes('Proud'))) addMem(s,-1.5,'The chairman will not let me do my job',true); if(my.auto[r]==='free'&&recScore(s)>=2) addMem(s,1,'Trusted to get on with it',true); }
}
function busyFactor(k){ const n=deptBusy(k); return n?Math.max(0.5,1-0.3*n/Math.max(1,deptCapacity(k))):1; }

/* ---------- initiatives: valuable when circumstances make them so ---------- */
function orderValue(k){
  const my=S.my,c=myClub(); const rep=recentOrders(k,12);
  switch(k){
   case 'campaign': { const fill=avg(my.attHist&&my.attHist.length?my.attHist:[facCap(c)*0.7])/facCap(c); return {v:clamp((1-fill)*2.2,0,1)/(1+rep),why:fill>0.95?'The ground is already full.':fill>0.8?'Few empty seats to fill.':'Plenty of empty seats.'}; }
   case 'medscreen': { const pre=S.week<=6; return {v:(pre?1:0.45)/(1+rep*2),why:pre?'Pre-season is the right time.':'Mid-season screening catches less.'}; }
   case 'openday': { const L=my.org.links; return {v:clamp((100-(L.schools+L.sup)/2)/80,0.1,1)/(1+rep),why:(L.schools+L.sup)/2>60?'The club is already close to the town.':'The town barely knows us.'}; }
   case 'dossier': { const nm=nextMatch(); if(!nm) return {v:0,why:'No match coming.'}; const opp=S.C[nm.h===c.id?nm.a:nm.h]; const big=opp.rep>c.rep+5||nm.comp==='C'||opp.rival===c.id||c.rival===opp.id; return {v:big?1:0.4,why:big?'A big match — worth the homework.':'An ordinary opponent.'}; }
   case 'trials': { const g=groupsOn()[0]; if(!g) return {v:0,why:'No age groups.'}; const room=g.size-groupPlayers(g.k).length; return {v:clamp((room+2)/g.size,0.1,1),why:room>0?'Room in the '+g.k+'s.':'The '+g.k+'s are full.'}; }
   case 'review': { const last=my.lastReview||0; return {v:S.year-last>=2?1:0.5,why:S.year-last>=2?'No review for a while — there will be waste.':'Reviewed recently; less to find.'}; }
  }
  return {v:1,why:''};
}
function canOrder(k,key){
  const O=ORDERS[key], my=S.my;
  if(!staff(O.dept)&&!(O.dept==='dof'&&emps('dof','Scout').length)) return 'Nobody to do it — appoint a '+DD(O.dept).head+'.';
  if(deptBusy(O.dept)>=deptCapacity(O.dept)) return DD(O.dept).n+' is at full capacity.';
  const cost=O.cost(); if(cost&&my.cash<cost) return 'Not enough cash.';
  const fd=staff('finance'); if(cost&&fd&&(my.man.finance.stance==='prudent'||planHas('books'))&&my.cash<cost*5) return pname(fd)+' will not release discretionary money while cash is this tight.';
  if(key==='review'&&my.flags.review===S.year) return 'Already done this season.';
  return null;
}
function ordersTick(){
  const my=S.my; if(!my.orders) return;
  for(const o of my.orders.slice()){ o.left--; if(o.left>0) continue; my.orders=my.orders.filter(x=>x!==o);
    my.orderLog=(my.orderLog||[]).concat({k:o.k,t:S.t}).slice(-40);
    let r; try{ r=runOrder(o); }catch(e){ console.error(e); r={ok:false,txt:'The work could not be completed.'}; }
    const head=S.P[o.by]; const ok=r.ok!==false;
    pushInbox({id:uid('m'),kind:'info',from:o.by||null,dept:o.dept,title:(ok?'Done: ':'Not done: ')+ORDERS[o.k].n,body:r.txt,t:S.t,y:S.year,w:S.week,read:false,done:true,pri:2});
    dlog(o.dept,(ok?'Completed for the chairman: ':'Could not complete for the chairman: ')+ORDERS[o.k].n.toLowerCase()+'.');
    if(head&&r.rec) trec(head,r.rec,ok?(r.good?1:0):-1);
  }
}
function runOrder(o){
  const my=S.my,c=myClub(),head=S.P[o.by]; const hs=head?head.skill:6; const val=orderValue(o.k);
  switch(o.k){
   case 'watch': { const p=S.PL[o.tgt]; if(!p) return {ok:false,txt:'He has left the game.'}; const sc=emps('dof','Scout').sort((a,b)=>b.skill-a.skill)[0]||{id:head&&head.id,skill:Math.max(3,hs-2),reg:'N'}; for(let i=0;i<3;i++) fileReport(p,sc); const r=reportOf(p); const s=S.P[sc.id]; return {ok:true,txt:(s?pname(s):'Our scout')+' watched '+pname(p)+' three times: ability ~'+Math.round(r.est)+', potential ~'+Math.round(Math.max(r.est,r.pot))+' ('+Math.round(r.conf)+'% sure). Verdict: '+r.rec+'.'+(willingToJoin(p,c)?'':' He would not want to join a club of our stature.')}; }
   case 'approach': { const p=S.PL[o.tgt]; if(!p||p.club===my.club) return {ok:false,txt:'No longer relevant.'}; if(!inWindow(S.week)){ my.wish=p.id; return {ok:true,txt:'The window is shut. '+(head?pname(head):'The Director')+' will make '+pname(p)+' the first call when it opens.'}; } return chairmanSigning(p); }
   case 'region': { const reg=o.tgt||'N'; const scs=emps('dof','Scout'); if(!scs.length) return {ok:false,txt:'We have no scouts to send.'}; let n=0; for(const s of scs){ const pool=scoutPool({...s,reg,asg:{t:'region'}}); for(let i=0;i<4&&pool.length;i++){ fileReport(pool.splice(ri(0,pool.length-1),1)[0],s); n++; } } return {ok:n>0,txt:'The scouts filed '+n+' reports on players in '+REGN[reg]+'.',rec:'Scoured '+REGN[reg]+' for the chairman ('+n+' reports)',good:n>=6}; }
   case 'trials': { const g=groupsOn()[0]; if(!g) return {ok:false,txt:'We have no age groups to put them in.'}; const L=my.org.links; const room=Math.max(0,g.size+2-groupPlayers(g.k).length); const n=Math.min(room,1+Math.floor((L.schools+L.grass)/60)+(chance(0.4)?1:0)); if(!n) return {ok:false,txt:'The '+g.k+'s are full — the coaches turned everyone away.'}; const got=[]; let gem=null; for(let i=0;i<n;i++){ const p=recruitKid(ri(g.min,g.max)); p.loc=true; if(!gem&&chance(0.08+hs*0.01+idv('youth')/1000)){ gem=p; p.pot=clamp(softCap(p.pot+ri(5,10)),p.ab,97); phist(p,'Spotted at open trials — the coaches could not believe their eyes'); } else phist(p,'Spotted at open trials'); got.push(p); } idnAdd('community',1); return {ok:true,txt:got.length+' children earned a place: '+got.map(pname).join(', ')+'.'+(gem?' One of them, '+pname(gem)+', has something special.':''),rec:'Ran open trials'+(gem?' and found '+pname(gem):''),good:!!gem}; }
   case 'fasttrack': { const p=S.PL[o.tgt]; if(!p||!p.acad) return {ok:false,txt:'No longer relevant.'}; promoteYouth(p); const m=staff('manager'); if(m){ addMem(m,m.phil==='youth'?4:-4,m.phil==='youth'?'Gave me a young player':'Had a kid forced on me'); if(m.phil!=='youth') tension('mgrYouth',-8,pname(m)+' is unhappy that '+pname(p)+' was forced on him.'); } return {ok:true,txt:pname(p)+' has signed professional forms and joins the first-team squad.',rec:'Fast-tracked '+pname(p)+' on the chairman\'s word'}; }
   case 'dossier': { my.dossier=(0.3+hs*0.04+pw('dof','Analyst')*0.4)*(val.v>=1?1.6:0.8); return {ok:true,txt:'The dossier is ready. '+val.why}; }
   case 'campaign': { if(val.v<0.15) return {ok:false,txt:'The campaign ran, but there was nobody left to reach: '+val.why,rec:'Ran a marketing campaign the club did not need'}; const v=1+0.06*val.v*(0.8+(staff('commercial')?staff('commercial').skill:6)/25); addBoost('att',v,10,'campaign'); fans(1); if(my.unl.members) my.members=Math.round((my.members||0)*(1+0.04*val.v)); return {ok:true,txt:'Crowds should rise for the next couple of months (+'+Math.round((v-1)*100)+'%). '+val.why,rec:'Ran a marketing campaign',good:val.v>0.5}; }
   case 'pitch': { const it=my.org.pipe.slice().sort((a,b)=>b.st-a.st||b.prog-a.prog)[0]; if(!it) return {ok:false,txt:'There were no leads worth chasing.'}; it.prog+=40+hs*3*busyFactor('commercial'); return {ok:true,txt:'The team went after '+it.n+' ('+PIPEST[it.st]+', '+Math.min(100,Math.round(it.prog))+'%).'}; }
   case 'openday': { const L=my.org.links; const v=val.v; L.schools=clamp(L.schools+6*v,0,100); L.grass=clamp(L.grass+4*v,0,100); L.sup=clamp(L.sup+7*v,0,100); fans(Math.round(3*v)); return {ok:true,txt:(v>0.6?'Thousands came. ':'A decent turnout. ')+val.why,rec:'Organised a community open day',good:v>0.6}; }
   case 'review': { my.lastReview=S.year; const f=1-Math.min(0.08,(0.02+hs*0.002+pw('finance','Accountant')*0.01)*val.v); addBoost('upkeep',f,weeksLeft(),'review'); const w=[['player wages',playerWages(c)],['staff',staffWages()+orgWages()],['upkeep',facUpkeep(c)]].sort((a,b)=>b[1]-a[1])[0]; return {ok:true,txt:'Running costs down '+Math.round((1-f)*100)+'% for the rest of the season. '+val.why+' Biggest single cost: '+w[0]+' ('+money(w[1])+'/wk).',rec:'Led a cost review',good:f<0.96}; }
   case 'refurb': { const k=Object.keys(FAC).filter(f=>c.fac[f]>0).sort((a,b)=>my.org.cond[a]-my.org.cond[b])[0]; if(!k) return {ok:false,txt:'Nothing to refurbish.'}; if(my.org.cond[k]>85) return {ok:false,txt:'Everything is in good shape; the money was spent on paint.'}; my.org.cond[k]=clamp(my.org.cond[k]+25+hs,0,100); return {ok:true,txt:FAC[k].n+' refurbished: now '+Math.round(my.org.cond[k])+'%.',rec:'Refurbished the '+FAC[k].n.toLowerCase()}; }
   case 'medscreen': { const v=val.v; addBoost('inj',1-0.12*v*(0.8+pw('medical','Sports Scientist')*0.3),S.week<=6?20:8,'screen'); let n=0; for(const p of squadPlayers(c)) if(p.inj>1&&chance(0.3*v)){ p.inj--; n++; } return {ok:true,txt:'Screening done. '+val.why+(n?' '+n+' recoveries sped up.':''),rec:'Screened the squad',good:v>0.6}; }
  }
  return {ok:false,txt:''};
}
/* governance: the chairman cannot overspend the agreed budget by fiat */
function chairmanSigning(p){
  const my=S.my,c=myClub(); const dof=staff('dof');
  if(!willingToJoin(p,c)){ return {ok:false,txt:pname(p)+' is not interested in joining us.',rec:'Approach for '+pname(p)+' rebuffed'}; }
  const t={pid:p.id,fee:askPrice(p,c),wage:demandWage(p,c),est:scoutEst(p)};
  const gap=t.fee-(my.budget.transfer-my.spentT);
  if(gap>0){ queueEvent('overBudget',{pid:p.id,fee:t.fee,wage:t.wage,est:t.est,gap}); return {ok:false,txt:pname(p)+' would cost '+money(t.fee)+' — '+money(gap)+' more than the transfer budget allows. The decision is on your desk.'}; }
  return doChairmanDeal(p,t);
}
function doChairmanDeal(p,t){
  const my=S.my, dof=staff('dof'); const r=reportOf(p); const rated=r&&r.rec==='Sign';
  const ok=attemptSign(t);
  if(dof) addMem(dof,rated?2:-3,rated?'The chairman backed my department\'s report':'The chairman went around my department');
  if(ok){ trackSigning(p,[rated&&dof?dof.id:null,r&&r.by],'chairman'); return {ok:true,txt:'Done: '+pname(p)+' joins for '+money(t.fee)+'.'+(rated?'':' The Director of Football makes it clear this was your signing, not his.')}; }
  return {ok:false,txt:'The deal for '+pname(p)+' fell through.'};
}
(function(){ const _t=trackSigning; trackSigning=function(p,b,how){ S.my.evals=(S.my.evals||[]).filter(e=>e.pid!==p.id); _t(p,b,how); }; })();
(function(){ const _as=attemptSign; attemptSign=function(t){ const my=S.my; const before=my.evals?my.evals.length:0; const ok=_as(t); if(ok&&t.fee>0) idnAdd('ambition',Math.min(5,t.fee/(25000*planScale())));
    if(ok&&!(my.evals||[]).some(e=>e.pid===t.pid)){ const p=S.PL[t.pid]; const r=reportOf(p)||{}; trackSigning(p,[my.staff.dof,r.by],'dof'); } return ok; }; })();

/* ---------- identity-driven opportunities and conflicts ---------- */
Object.assign(EV,{
 overBudget:{make:c=>{ const p=S.PL[c.pid]; const fd=staff('finance'); if(!p) return null; return {from:fd?fd.id:S.my.staff.dof,dept:'finance',title:pname(p)+' is over budget',body:'Signing '+pname(p)+' costs '+money(c.fee)+'. The agreed transfer budget leaves '+money(c.fee-c.gap)+'. '+(fd?pname(fd)+': "Either the money comes from somewhere, or we walk away."':''),choices:[{t:'Fund the gap personally ('+money(c.gap)+')',tip:'Your wealth: '+money(S.my.wealth)},{t:'Take it from club cash',tip:'Over '+money(Math.max(50000,S.my.budget.transfer*0.25))+' needs the board; Finance will remember'},{t:'Walk away',tip:'No deal'}],def:2,exp:2}; },
  fx:(i,c)=>{ const my=S.my,p=S.PL[c.pid]; if(!p||p.club===my.club) return 'Moot.'; const t={pid:c.pid,fee:c.fee,wage:c.wage,est:c.est};
   if(i===2) return 'You walked away.';
   if(i===0){ if(my.wealth<c.gap) return 'You do not have that kind of money.'; wealth(-c.gap); book('Owner investment',c.gap); my.ownerLoan=(my.ownerLoan||0)+c.gap; my.budget.transfer+=c.gap; return doChairmanDeal(p,t).txt; }
   if(c.gap>Math.max(50000,my.budget.transfer*0.25)){ const v=boardVote({kind:'spend',need:0.5,cost:c.gap}); if(!v.pass){ return 'The board refused to break the budget ('+Math.round(v.yes)+'% in favour).'; } }
   my.budget.transfer+=c.gap; const fd=staff('finance'); if(fd){ addMem(fd,-6,'The budget was broken for the chairman\'s signing'); tension('fin',-10,pname(fd)+' objects to breaking the budget.'); } return doChairmanDeal(p,t).txt; }},
 clashYouth:{make:()=>{ const m=staff('manager'),y=staff('youth'); if(!m||!y) return null; return {from:y.id,dept:'youth',title:'Manager versus Academy',body:pname(y)+': "Our best youngsters are rotting on the bench." '+pname(m)+': "I am paid to win matches, not to run a crèche." The academy staff and the first-team coaches have stopped talking.',choices:[{t:'Back the academy',tip:'Youth get chances; the manager resents it'},{t:'Back the manager',tip:'Results first; the academy loses heart'},{t:'Set up a joint development group',tip:'Charisma check; both may come round'}],def:2}; },
  fx:(i)=>{ const m=staff('manager'),y=staff('youth'),my=S.my; if(!m||!y) return 'Moot.'; if(i===0){ addMem(y,10,'Backed the academy'); addMem(m,-12,'Overruled for the academy'); my.tens.mgrYouth=0; idnAdd('youth',3); trec(y,'Won the argument over youth football',1); return 'The kids will play.'; } if(i===1){ addMem(m,10,'Backed me over the academy'); addMem(y,-12,'The academy was ignored'); my.tens.mgrYouth=0; trec(m,'Won the argument over youth football',1); return 'Results come first.'; } if(chaCheck(0.45)){ addMem(m,4,'A fair compromise'); addMem(y,4,'A fair compromise'); my.tens.mgrYouth=10; return 'An uneasy peace — but a peace.'; } my.tens.mgrYouth=-20; return 'The meeting ended in shouting.'; }},
 fdUltimatum:{make:()=>{ const fd=staff('finance'); if(!fd) return null; return {from:fd.id,dept:'finance',title:pname(fd)+'\'s ultimatum',body:'"I cannot sign off accounts I do not believe in. Either we live within the budget, or you find another Finance Director."',choices:[{t:'Promise discipline',tip:'A promise to stay within budget this season'},{t:'Let them go',tip:'A vacancy in Finance'}],def:0}; },
  fx:(i)=>{ const fd=staff('finance'); if(!fd) return ''; if(i===0){ makePromise({to:fd.id,kind:'books',by:S.year,txt:'Stay within budget'}); S.my.tens.fin=0; return 'They stay — for now.'; } vacate('finance'); return pname(fd)+' has resigned.'; }},
 wonderkidBid:{w:()=>idv('youth')>=30&&squadPlayers(myClub()).some(p=>p.yth&&age(p)<=21&&p.ab>=divLevel(myClub().div))?0.5:0,make:c=>{ const my=S.my; const p=squadPlayers(myClub()).filter(p=>p.yth&&age(p)<=21).sort((a,b)=>b.pot-a.pot)[0]; const big=Object.values(S.C).filter(x=>!x.mine&&x.div===0).sort((a,b)=>b.rep-a.rep)[ri(0,3)]; if(!p||!big) return null; c.pid=p.id; c.club=big.id; c.fee=Math.round(valueFor(p)*(1.6+idv('youth')/150)/1000)*1000; return {from:my.staff.dof,dept:'dof',title:big.name+' want '+pname(p),body:big.name+' offer '+money(c.fee)+' for academy graduate '+pname(p)+' ('+age(p)+'). It would be a record for one of our own. The academy staff, the supporters and the boy himself are watching what you do.',choices:[{t:'Sell',tip:'Money; the academy reputation grows, but fans mourn'},{t:'Refuse and offer him a new contract',tip:'Wages up; a statement of intent'},{t:'Let him decide',tip:'Ambitious players usually go'}],def:2}; },
  fx:(i,c)=>{ const p=S.PL[c.pid], big=S.C[c.club], my=S.my; if(!p||p.club!==my.club) return 'Moot.'; const go=i===0||(i===2&&(p.pers==='Ambitious'||chance(0.5)));
   if(go){ transferPlayer(p,myClub(),big,c.fee); idnAdd('youth',3); fans(idv('community')>=45?-6:-3); const y=staff('youth'); if(y) trec(y,'Produced '+pname(p)+', sold to '+big.name+' for '+money(c.fee),1); addTimeline('Academy graduate '+pname(p)+' sold to '+big.name+' for '+money(c.fee)+'.'); return pname(p)+' leaves for '+big.name+'.'; }
   p.wage=Math.round(Math.max(p.wage,wageFor(p.ab))*1.3/10)*10; p.con=4; p.mor=Math.min(100,p.mor+(i===1?10:5)); fans(4); phist(p,'Turned down '+big.name+' to stay'); return pname(p)+' stays — on a much better contract.'; }},
 starWantsIn:{w:()=>idv('ambition')>=30&&inWindow(S.week)?0.6:0,make:c=>{ const my=S.my,cl=myClub(); const pool=Object.values(S.C).filter(x=>!x.mine&&x.div<=cl.div).flatMap(x=>squadPlayers(x)).filter(p=>p.pers==='Ambitious'&&p.ab>=divLevel(cl.div)+6&&age(p)<=30); const p=pick(pool); if(!p) return null; c.pid=p.id; c.fee=Math.round(askPrice(p,cl)/1000)*1000; c.wage=Math.round(wageFor(p.ab)*1.4/10)*10; return {from:my.staff.dof,dept:'dof',title:pname(p)+' wants to join',body:'Our reputation for spending has reached '+pname(p)+' ('+age(p)+', '+p.pos+', '+(p.club?S.C[p.club].name:'free')+'). His agent says he would come — for '+money(c.wage)+'/wk and a fee of '+money(c.fee)+'. It would blow the wage structure apart.',choices:[{t:'Make it happen',tip:'Still subject to the transfer budget'},{t:'Not at those wages',tip:''}],def:1,exp:2}; },
  fx:(i,c)=>{ const p=S.PL[c.pid]; if(i===1||!p) return 'Declined.'; const r=chairmanSigning(p); if(r.ok){ p.wage=c.wage; for(const q of squadPlayers(myClub())) if(q!==p&&q.ab>=p.ab-8) q.mor=Math.max(10,q.mor-6); idnAdd('ambition',4); } return r.txt; }},
 hoarding:{w:()=>idv('prudence')>=45&&S.my.cash>projectedRevenueWeek()*60?0.5:0,make:()=>({from:S.my.town.trust,title:'"Spend the money!"',body:'With '+money(S.my.cash)+' in the bank, supporters are asking why the club is not investing. The Trust has a banner ready: "WE ARE A FOOTBALL CLUB, NOT A BANK".',choices:[{t:'Raise the transfer budget by a third',tip:'Fans happy; prudence questioned'},{t:'Explain the long-term plan',tip:'Charisma check'},{t:'Ignore them',tip:'Fans −5'}],def:1}),
  fx:(i)=>{ const my=S.my; if(i===0){ my.budget.transfer=Math.round(my.budget.transfer*1.33/5000)*5000+Math.round(my.cash*0.1/5000)*5000; fans(6); idnAdd('ambition',3); return 'The budget is up.'; } if(i===1&&chaCheck(0.5)){ fans(3); idnAdd('prudence',2); return 'The fans grudgingly accept the plan.'; } fans(-5); return 'The banner went up at the next home game.'; }},
 brandOffer:{w:()=>idv('commerce')>=30?0.4:0,make:c=>{ const cl=myClub(); c.v=Math.round((5000+cl.rep*cl.rep*2)*DIVMULT[cl.div]/100)*100; return {from:S.my.staff.commercial,title:'A global brand calls',body:'A multinational wants to change our home kit colours for its own branding — and pay '+money(c.v)+'/wk for three seasons.',choices:[{t:'Accept',tip:'Big money; traditionalists and the Trust will never forgive it'},{t:'Accept, but keep the colours',tip:'Half the money'},{t:'Refuse',tip:'Fans +3'}],def:2}; },
  fx:(i,c)=>{ const my=S.my; if(i===0){ my.deals=(my.deals||[]); my.deals.push({wk:c.v,until:S.t+138,n:'Global kit deal'}); fans(-12); idnAdd('commerce',8); idnAdd('community',-10); addPerm(trustP(),-20,'Sold our colours'); addTimeline('The club changed its kit colours for a global sponsor.'); return 'The new kit is unveiled to boos.'; } if(i===1){ my.deals=(my.deals||[]); my.deals.push({wk:Math.round(c.v/2),until:S.t+138,n:'Global partner'}); idnAdd('commerce',4); return 'A compromise: the money, but not the soul.'; } fans(3); return 'Not for sale.'; }},
 councilGift:{w:()=>idv('community')>=45?0.35:0,make:()=>({from:S.my.town.mayor,title:'The council wants to help',body:'Mayor '+pname(mayorP())+': "This club does more for the town than any other institution. The council would like to fund new pitches for your academy and schools programme."',choices:[{t:'Accept gratefully',tip:'Academy facilities improve; the council will want things back'},{t:'Accept, and open the pitches to the public',tip:'Community bonds deepen'}],def:1}),
  fx:(i)=>{ const my=S.my,c=myClub(); my.org.cond.academy=100; my.org.cond.training=Math.min(100,my.org.cond.training+20); if(c.fac.academy<5&&!my.projects.some(p=>p.fac==='academy')){ const lvl=c.fac.academy+1; my.projects.push({id:uid('pr'),fac:'academy',lvl,left:FAC.academy.wk[lvl],tot:FAC.academy.wk[lvl],cost:0,paid:0}); } if(i===0){ oweFav(my.town.mayor,1,'the council\'s pitches'); return 'Work begins on the new academy pitches.'; } const L=my.org.links; L.schools=clamp(L.schools+10,0,100); L.grass=clamp(L.grass+10,0,100); idnAdd('community',5); addMem(mayorP(),10,'Opened the pitches to the town'); return 'The pitches will belong to the whole town.'; }},
 newDirection:{make:c=>{ const p=owner(); const t=topIdentity()[0]; if(!t) return null; c.k=t; return {from:my_board0(),title:'Keep the club\'s tradition?',body:'For years the club has been '+IDN[t].adj+'. Supporters and staff want to know whether '+pname(p)+' will continue that way.',choices:[{t:'"We stay who we are."',tip:'Legitimacy up; the tradition deepens'},{t:'"A new era starts now."',tip:'The old identity fades fast; some staff and fans resent it'}],def:0}; },
  fx:(i,c)=>{ const my=S.my; if(i===0){ my.legit=clamp((my.legit||60)+10,0,100); idnAdd(c.k,5); return 'Continuity.'; } my.idn[c.k]=Math.round(my.idn[c.k]*0.6); fans(-5); for(const r of roles()){ const s=staff(r); if(s&&PHIL_ID[r]&&PHIL_ID[r][c.k]===s.phil) addMem(s,-8,'The new chairman abandoned what we built'); } return 'A clean break with the past.'; }}
});
function my_board0(){ return S.my.board[0]||null; }
PROMISE_OK.books=pr=>S.my.spentT<=S.my.budget.transfer;

/* ---------- hooks ---------- */
(function(){
  const _w=willingToJoin; willingToJoin=function(p,c){ if(!c.mine) return _w(p,c); const ap=clubAppeal(c)+idAppeal(p); let lim=ap+8+(p.loc?6:0)-(p.pers==='Ambitious'?6:0)+(p.pers==='Loyal'&&p.club?-3:0); if(!p.club) lim+=5; if(p.ab>lim) return false; if(p.club){ const cur=S.C[p.club]; if(clubAppeal(cur)>ap+10&&age(p)<30) return false; } return true; };
  const _dw=demandWage; demandWage=function(p,c){ return Math.round(_dw(p,c)*(c.mine?1+Math.min(0.12,idv('ambition')/800):1)/10)*10; };
  const _ws=willingStaff; willingStaff=function(p){ if(p.job&&PHIL_ID[p.job]&&p.phil){ const f=idFit(p.job,p.phil); if(f>=30) return true; if(f<=-25&&p.skill>=12&&!(p.role==='emp')) return false; } return _ws(p); };
  const _he=hireEmp; hireEmp=function(k,spec,quiet){ const p=_he(k,spec,quiet); const align={youth:'youth',community:'community',commercial:'commerce',finance:'prudence',dof:'ambition',manager:'youth'}[k]; if(align&&idv(align)>=45&&p.skill<ORGCAP[OD(k).lvl]&&chance(0.5)){ p.skill++; } return p; };
  const _ab=aiBidsForMine; aiBidsForMine=function(){ _ab(); };
  const _ds=deepSeasonEnd; deepSeasonEnd=function(s){ _ds(s); identitySeason(); };
  const _succ=succession; succession=function(how){ _succ(how); const o=owner(); const t=topIdentity()[0]; if(t&&(o.traits.includes('Visionary')||o.traits.includes('Reckless')||(t==='community'&&o.traits.includes('Greedy'))||(t==='prudence'&&o.traits.includes('Ambitious'))||chance(0.3))) queueEvent('newDirection',{}); };
  const _ow=orgWeekly; orgWeekly=function(){ _ow(); if(S.my.org){ identityWeekly(); tensionsWeekly(); } };
  const _mig=migrate; migrate=function(){ _mig(); const my=S.my; if(!my) return; my.boosts=my.boosts||[]; my.tens=my.tens||{}; my.orderLog=my.orderLog||[];
    if(!my.flags.v5){ my.flags.v5=1; my.mods.att=Math.min(my.mods.att,1.12); my.mods.inj=Math.max(my.mods.inj,0.7); my.mods.upkeep=Math.max(my.mods.upkeep,0.8); my.mods.merch=Math.min(my.mods.merch,1.3); }
    for(const it of planItems()) if(!it.ownerId){ const o=staff(it.owner); it.ownerId=o?o.id:null; }
    S.ver=5; };
})();

/* ---------- the weekly picture: how the past shapes the present ---------- */
function clubWeekCard(){
  const my=S.my; if(!my.org) return ''; const L=[];
  L.push('<b>Known as:</b> '+esc(identityLabel()));
  for(const e of (my.expectNow||expectations())) L.push((e.met?'<span class="good">✔</span> ':'<span class="bad">✘</span> ')+'Supporters expect: '+esc(e.t));
  const d=staff('dof'); const f=dofFocus(); if(d&&f!==my.man.dof.focus) L.push('<span class="warn">▸</span> '+esc(pname(d))+' is leaning towards '+esc(MANDATES.dof.focus.opts[f].toLowerCase())+', not your mandate.');
  const T=my.tens||{}; if((T.mgrYouth||0)<-10) L.push('<span class="warn">▸</span> Manager and Academy are pulling in different directions.'); if((T.fin||0)<-10) L.push('<span class="warn">▸</span> The Finance Director is losing patience with spending.'); if((my.friction||0)<-15) L.push('<span class="warn">▸</span> Manager and Director of Football are at odds.');
  for(const k of Object.keys(DEPTS)) if(deptBusy(k)) L.push('▸ '+esc(DD(k).n)+' is busy with your commission'+(busyFactor(k)<1?' (routine work −'+Math.round((1-busyFactor(k))*100)+'%)':'')+'.');
  const bn={att:'crowds',inj:'injury risk',merch:'merchandise',upkeep:'running costs'}; for(const b of (my.boosts||[]).filter(b=>b.until>S.t)) L.push('▸ '+(bn[b.k]||b.k)+' '+(b.v>1?'+':'−')+Math.round(Math.abs(b.v-1)*100)+'% for '+(b.until-S.t)+' more week'+(b.until-S.t>1?'s':'')+' ('+b.src+').');
  return sec('THE CLUB THIS WEEK',L.map(l=>`<div class="small">${l}</div>`).join(''));
}

/* ---------- honest scouting: low confidence means cautious estimates ---------- */
function priorAb(p){ const cl=p.club&&S.C[p.club]; return cl?divLevel(cl.div)-2:divLevel(Math.min(S.L.length-1,myClub().div+1))-3; }
function fileReport(p,s){
  const R=S.my.org.rep; const r=R[p.id]||{conf:0,raw:null,rawP:null};
  if(r.raw==null&&r.est!=null){ r.raw=r.est; r.rawP=r.pot; }
  const w=12+s.skill; const conf=Math.min(100,r.conf+w);
  const sd=Math.max(0.8,(22-s.skill)*0.55*(1-conf/140)*(1-Math.min(0.4,pw('dof','Analyst')*0.12+S.my.mods.scout*0.03)));
  const obs=p.ab+gauss()*sd, obsP=Math.max(obs,p.pot+gauss()*sd*1.6);
  r.raw=r.raw==null?obs:(r.raw*r.conf+obs*w)/(r.conf+w); r.rawP=r.rawP==null?obsP:(r.rawP*r.conf+obsP*w)/(r.conf+w);
  const pr=priorAb(p), k=conf/(conf+25);
  r.est=pr+(r.raw-pr)*k; r.pot=Math.max(r.est,pr+(r.rawP-pr)*k);
  r.conf=conf; r.by=s.id; r.t=S.t; if(!r.first) r.first=S.t;
  const c=myClub(); const need=squadNeeds(c).find(n=>n.pos===p.pos);
  r.rec=willingToJoin(p,c)&&need&&r.est>=need.weak+2?'Sign':(age(p)<=21&&r.pot>=divLevel(c.div)+3)?'Watch':'Pass';
  R[p.id]=r;
}
function scoutEst(p){
  if(p.club&&S.C[p.club]&&S.C[p.club].mine) return Math.round(p.ab);
  if(p.acad){ const y=staff('youth'); return Math.round(p.ab+(hrand(p.id+'ae'+(y?y.id:''))*2-1)*Math.max(1,(20-(y?y.skill:4))*0.4)); }
  const r=S.my&&S.my.org&&S.my.org.rep[p.id]; if(r) return Math.round(r.est);
  const pr=priorAb(p); const noisy=p.ab+(hrand(p.id+'|'+S.my.staff.dof)*2-1)*(24-skillOf('dof'))*1.1;
  return Math.round(pr+(noisy-pr)*0.3);
}
