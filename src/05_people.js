/* ================= PEOPLE, OPINIONS, INBOX ================= */
function opinion(p){
  if(!p) return 0; let o=p.base||0; for(const m of p.mem||[]) o+=m.v;
  const ow=owner();
  if(ow&&p.id!==ow.id){
    if(p.traits.includes('Honest')&&S.my.secrets>0) o-=S.my.secrets*4;
    if(p.traits.includes('Traditionalist')&&S.my.man.commercial.tix==='premium') o-=6;
    if(p.traits.includes('Traditionalist')&&S.my.man.commercial.spon==='bidder') o-=3;
    if(p.traits.includes('Traditionalist')&&hasDoc('commerce')) o-=4;
    if(ow.traits.some(t=>p.traits.includes(t))) o+=5;
    if(p.role==='staff'){ if(p.traits.includes('Greedy')) o+=p.wage>=staffWage(p.skill,p.job)*1.1?6:-4; const ph=PHIL[p.job]; if(ph&&S.my.man[p.job][ph.key]!==p.phil) o-=p.traits.includes('Stubborn')?10:5; }
    if(p.fam==='dyn') o+=20;
  }
  return Math.round(clamp(o,-100,100));
}
function addMem(p,v,t,merge){ if(!p||!v||!p.mem) return; v=Math.round(v*10)/10; if(merge){ const m=p.mem.find(m=>m.t===t); if(m){ m.v=clamp(m.v+v,-40,40); return; } } p.mem.unshift({v,t,y:S.year}); while(p.mem.length>12){ let i=-1; for(let j=p.mem.length-1;j>=0;j--) if(!p.mem[j].perm){ i=j; break; } p.mem.splice(i<0?p.mem.length-1:i,1); } }
function pname(p){ return p?p.fn+' '+p.ln:'—'; }
function opWord(o){ return o>=60?'Devoted':o>=30?'Friendly':o>=10?'Warm':o>-10?'Neutral':o>-30?'Cool':o>-60?'Hostile':'Hateful'; }

function inform(dept,title,body,pri){
  const from=dept&&S.my.staff[dept]?S.my.staff[dept]:null;
  const m={id:uid('m'),kind:'info',from,dept,title,body,t:S.t,y:S.year,w:S.week,read:false,done:true,pri:pri||1};
  pushInbox(m);
}
function pushInbox(m){ const ib=S.my.inbox; ib.unshift(m); if(ib.length>70){ for(let i=ib.length-1;i>=0&&ib.length>70;i--) if(ib[i].done) ib.splice(i,1); } }
function queueEvent(tpl,ctx){
  const E=EV[tpl]; if(!E) return null; const d=E.make(ctx||{}); if(!d) return null;
  const m={id:uid('m'),kind:'dec',tpl,ctx:ctx||{},from:d.from||null,dept:d.dept||null,title:d.title,body:d.body,choices:d.choices.map(c=>({t:c.t,tip:c.tip||''})),def:d.def||0,exp:S.t+(d.exp||3),t:S.t,y:S.year,w:S.week,read:false,done:false,pri:d.pri||2};
  pushInbox(m); return m;
}
function resolveMsg(id,idx){
  const m=S.my.inbox.find(x=>x.id===id); if(!m||m.done) return;
  if(m.auto&&['dofSign','bid','deptRequest'].includes(m.tpl))idx=1;
  if(m.auto&&m.tpl==='plan'&&S.my.auto[m.ctx.dept]==='consult')idx=1;
  m.done=true; m.chosen=idx; m.read=true;
  try{ const r=EV[m.tpl].fx(idx,m.ctx,m); m.result=r||'Done.'; }catch(e){ console.error(e); m.result='(The matter lapsed.)'; }
}
function inboxExpire(){ for(const m of S.my.inbox) if(!m.done&&m.kind==='dec'&&S.t>=m.exp){ m.auto=true; resolveMsg(m.id,m.def); } }
function pendingDecisions(){ return S.my.inbox.filter(m=>!m.done); }

/* ================= DEPARTMENT PLANS (staff initiative) ================= */
const PLANS={
 manager:[
  {k:'scisport',n:'Sports science overhaul',cost:8000,wk:6,d:'Fitness coaches and better recovery routines: fewer injuries.',fx:()=>{S.my.mods.inj*=0.82;}},
  {k:'setpiece',n:'Set-piece specialist',cost:6000,wk:4,d:'A coach dedicated to corners and free kicks.',fx:()=>{S.my.mods.str+=0.7;}},
  {k:'analysis',n:'Opposition analysis unit',cost:12000,wk:8,d:'Video analysis of every opponent.',fx:()=>{S.my.mods.str+=1;}},
  {k:'teambond',n:'Team-bonding retreat',cost:5000,wk:2,rep:true,d:'A few days away to build team spirit.',fx:()=>{const c=myClub(); c.coh=Math.min(100,c.coh+20); for(const p of squadPlayers(c)) p.mor=Math.min(100,p.mor+8);}}
 ],
 dof:[
  {k:'scoutnet',n:'Expand scouting coverage',cost:7000,wk:6,d:'More eyes in more grounds: better judgement of targets.',fx:()=>{S.my.mods.scout+=2;}},
  {k:'datadept',n:'Statistical scouting',cost:14000,wk:10,d:'Early adopter of performance data.',fx:()=>{S.my.mods.scout+=2.5;}},
  {k:'agentnet',n:'Agent network',cost:5000,wk:4,d:'Friendly agents tip us off about bargains.',fx:()=>{S.my.flags.agents=1;}}
 ],
 youth:[
  {k:'schools',n:'Schools coaching programme',cost:5000,wk:8,d:'Coaches in every local school. Community and youth benefit.',fx:()=>{S.my.mods.youthQ+=1.5; S.my.sh.council=clamp(S.my.sh.council+4,0,100); idnAdd('community',4); idnAdd('youth',4);}},
  {k:'ythscout',n:'Regional youth scouts',cost:12000,wk:10,d:'Find talent beyond town limits.',fx:()=>{S.my.mods.youthQ+=2.5;}},
  {k:'hostel',n:'Scholars\' hostel',cost:20000,wk:12,d:'Somewhere for young players from further afield to live.',fx:()=>{S.my.mods.youthQ+=2;}}
 ],
 commercial:[
  {k:'programme',n:'Relaunch the matchday programme',cost:4000,wk:4,d:'Glossy, collectable, profitable.',fx:()=>{S.my.mods.merch*=1.1; S.my.sh.fans=clamp(S.my.sh.fans+2,0,100);}},
  {k:'juniors',n:'Junior supporters club',cost:6000,wk:6,d:'Cheap memberships for kids: tomorrow\'s season-ticket holders.',fx:()=>{S.my.mods.att*=1.04; S.my.sh.fans=clamp(S.my.sh.fans+5,0,100); idnAdd('community',5);}},
  {k:'sponsor2',n:'Secondary sponsor hunt',cost:3000,wk:6,d:'Sleeve, training kit and stand sponsors.',fx:()=>{const c=myClub(); S.my.mods.sponX+=Math.round((300+c.rep*c.rep*0.4)*DIVMULT[c.div]);}},
  {k:'boxes',n:'Corporate hospitality push',cost:10000,wk:6,req:()=>myClub().fac.hospitality>0,d:'Sell boxes to local firms.',fx:()=>{S.my.mods.hosp*=1.2;}},
  {k:'tour',n:'Pre-season tour',cost:15000,wk:3,rep:true,req:()=>S.week<=4,d:'Friendlies abroad: money and profile.',fx:()=>{const c=myClub(); book('Tour income',Math.round(25000*DIVMULT[c.div]*DIVMULT[c.div]*rf(0.7,1.4))); c.rep=clamp(c.rep+1,1,99);}}
 ],
 finance:[
  {k:'audit',n:'Cost-cutting audit',cost:3000,wk:6,d:'Find savings in running costs.',fx:()=>{S.my.mods.upkeep*=0.9;}},
  {k:'refin',n:'Refinance debts',cost:2000,wk:4,req:()=>S.my.loans.length>0,d:'Negotiate better terms with the bank.',fx:()=>{S.my.mods.interest-=0.02;}},
  {k:'seasontix',n:'Season-ticket drive',cost:3000,wk:3,rep:true,req:()=>S.week<=3,d:'Cash up front for next season.',fx:()=>{const c=myClub(); book('Season tickets',Math.round(avg(S.my.attHistPrev||[800])*0.25*ticketPrice(c)*8));}}
 ]
};
function planScale(){ const d=myClub().div; return 1+(3-d)*0.7; }
function planCost(p){ return Math.round(p.cost*planScale()*(ceoStyle('controller')?0.85:1)/500)*500; }
function deptCapacity(r){ return 1+((S.my.org?orgLvl(r)>=3:S.my.hc[r]>=2)?1:0)+(skillOf(r)>=15?1:0)+(S.my.mods.cap||0)+(ceoStyle('delegator')&&r!=='ceo'?1:0); }
function committedCash(){return sum(S.my.projects,p=>Math.max(0,p.cost-p.paid));}
function discretionaryCash(){return Math.max(0,S.my.cash-committedCash());}
function financeReserve(){
 const m=S.my,f=cashForecast(),weeks={prudent:8,balanced:4,bold:2}[m.man.finance.stance]||4;
 return Math.max(0,Math.max(f.expenses-f.out.Construction-f.out['Player wages'], -f.net+f.out.Construction)*weeks);
}
function autonomousCash(){return Math.max(0,discretionaryCash()-financeReserve());}
function planAvailable(r,p){const m=S.my;return !!(staff(r)&&p&&(!m.done[p.k]||p.rep)&&(!p.req||p.req())&&!m.plans.some(x=>x.k===p.k&&x.st==='active')&&m.plans.filter(x=>x.dept===r&&x.st==='active').length<deptCapacity(r));}
function planPriority(r,p){
 const m=S.my,c=myClub(),h=staff(r),o=m.org,focus=m.man[r]?.[PHIL[r]?.key],inj=squadPlayers(c).filter(x=>x.inj>0).length;
 let v=5;
 switch(p.k){
 case 'scisport':v+=inj*3;break;
 case 'teambond':v+=Math.max(0,80-c.coh)/4;break;
 case 'analysis':case 'setpiece':v+=focus==='promotion'?8:focus==='survive'?4:0;break;
 case 'scoutnet':v+=Math.max(0,45-Object.keys(o.rep).length)/3;break;
 case 'datadept':v+=focus==='potential'?8:focus==='proven'?5:0;break;
 case 'agentnet':v+=focus==='bargain'?12:0;break;
 case 'schools':v+=focus==='local'?15:0;v+=Math.max(0,30-o.links.schools)/5;break;
 case 'ythscout':v+=focus==='regional'?15:0;break;
 case 'hostel':v+=focus==='fast'?10:focus==='regional'?5:0;break;
 case 'programme':v+=m.man.commercial.spon==='bidder'?5:0;break;
 case 'juniors':v+=m.man.commercial.spon==='local'?10:0;v+=Math.max(0,65-m.sh.fans)/5;break;
 case 'sponsor2':v+=o.pipe.length===0?8:0;v+=m.man.commercial.spon==='bidder'?7:0;break;
 case 'boxes':case 'tour':v+=m.man.commercial.spon==='bidder'?8:0;break;
 case 'audit':v+=focus==='prudent'?12:4;v+=projectedWeekly()<0?8:0;break;
 case 'refin':v+=m.loans.length*6;break;
 case 'seasontix':v+=focus==='bold'?5:0;break;
 case 'rehab':v+=focus==='recovery'?12:0;v+=inj*2;break;
 case 'screening':v+=focus==='prevention'?12:0;break;
 case 'drainage':v+=focus==='maintain'?12:0;v+=Math.max(0,85-o.cond.training)/5;break;
 case 'turnstiles':v+=focus==='matchday'?12:0;break;
 case 'walking':v+=focus==='supporters'?12:0;break;
 case 'kidscamp':v+=focus==='schools'||focus==='grassroots'?12:0;break;
 }
 // Initiative frequency depends on skill; project priorities reflect need, mandate and personality.
 const disagreement=PHIL[r]&&h.phil!==focus;
 if(disagreement&&h.traits.includes('Stubborn'))v=5+(v-5)*0.7;
 if(h.traits.includes('Ambitious'))v+=p.cost/10000;
 if(h.traits.includes('Cautious')||m.man.finance.stance==='prudent')v-=planCost(p)/Math.max(5000,discretionaryCash())*6;
 return Math.max(1,v);
}
function staffWeekly(){
  const my=S.my;
  for(const pl of my.plans){ if(pl.st!=='active') continue; pl.left--; if(pl.left<=0){ pl.st='done'; const P=PLANS[pl.dept].find(x=>x.k===pl.k); P.fx(); my.done[pl.k]=(my.done[pl.k]||0)+1; if(pl.dept==='commercial') idnAdd('commerce',2); slog(pl.dept,'Completed: '+P.n+'.'); const s=staff(pl.dept); if(s) addMem(s,3,'Chairman backed my plans',true); } }
  my.plans=my.plans.filter(p=>p.st==='active'||S.t-p.t<20);
  for(const r of roles()){
    const s=staff(r); if(!s) continue;
    const active=my.plans.filter(p=>p.dept===r&&p.st==='active').length;
    if(active>=deptCapacity(r)) continue;
    if(!chance(0.05+s.skill*0.004+(s.traits.includes('Diligent')?0.03:0))) continue;
    const opts=(PLANS[r]||[]).filter(p=>planAvailable(r,p)&&planCost(p)<=discretionaryCash()&&!my.inbox.some(m=>!m.done&&m.tpl==='plan'&&m.ctx.dept===r));
    if(!opts.length) continue;
    const P=opts.slice().sort((a,b)=>planPriority(r,b)-planPriority(r,a)||a.cost-b.cost)[0], cost=planCost(P);
    const disc=Math.max(5000,autonomousCash()*0.05);
    const fdObj=cost>autonomousCash();
    if(my.auto[r]==='free'&&cost<=disc&&!fdObj&&!needsBoard(cost)) startPlan(r,P.k);
    else if(!needsBoard(cost))queueEvent('plan',{dept:r,k:P.k,cost,fdObj,head:s.id});
  }
  // manager wants reinforcements outside the window
  const needs=squadNeeds(myClub());
  if(!inWindow(S.week)&&needs.length&&needs[0].gap>9&&chance(0.06)&&staff('manager')){ slog('manager',staff('manager').ln+' wants a '+POSN[needs[0].pos].toLowerCase()+' in the next window. "We are short there."'); my.mgrReq=needs[0].pos; }
  if((my.friction||0)<-28&&!evOnCd('clash')&&staff('manager')&&staff('dof')) { queueEvent('clash',{}); setCd('clash',20); }
  // poaching of ambitious staff
  if(S.week%4===2) for(const r of roles()){ const s=staff(r); if(!s) continue; if(s.traits.includes('Ambitious')&&s.skill>=12&&opinion(s)<25&&myClub().rep<75&&chance(0.06)&&!evOnCd('poach'+r)){ const bidder=pick(Object.values(S.C).filter(c=>!c.mine&&c.rep>myClub().rep+8)); if(bidder){ queueEvent('poach',{role:r,club:bidder.id}); setCd('poach'+r,30);} } }
  // staff contract ending
  if(S.week===30) for(const r of roles()){ const s=staff(r); if(s&&s.con<=1&&!my.inbox.some(m=>!m.done&&m.tpl==='staffContract'&&m.ctx.role===r)) queueEvent('staffContract',{role:r}); }
}
function startPlan(r,k){
  const my=S.my, P=(PLANS[r]||[]).find(x=>x.k===k); if(!planAvailable(r,P))return false;const cost=planCost(P);if(cost>discretionaryCash()||needsBoard(cost))return false;
  book('Department projects',-cost);
  my.plans.push({id:uid('pl'),dept:r,k,n:P.n,left:P.wk,tot:P.wk,cost,st:'active',t:S.t});
  slog(r,'Started: '+P.n+' ('+money(cost)+', '+P.wk+' wks).');return true;
}
function staffSeasonEnd(){
  const my=S.my;
  for(const r of roles()){ const s=staff(r); if(!s) continue; s.con--; if(s.con<=0){ if(opinion(s)>-20&&chance(0.85)){ s.con=ri(1,2); s.wage=Math.round(s.wage*1.08/10)*10; slog(r,pname(s)+' agreed a short extension.'); } else { inform(r,'Departure',pname(s)+' has left the club at the end of their contract.',3); vacate(r); } } }
  for(const r of roles()){ const s=staff(r); if(s&&age(s)>=66&&chance(0.4)){ inform(r,'Retirement',pname(s)+' is retiring after a long career.',2); vacate(r); } }
  for(const r of roles()){ const s=staff(r); if(s&&chance(0.3)) s.skill=clamp(s.skill+(age(s)<45?1:age(s)>58?-1:0),1,20); }
}
function vacate(r){ const s=staff(r); if(s){ s.role='none'; s.club=null; s.title='Former '+ROLEN[r]; } S.my.staff[r]=null; if(r==='manager'){ myClub().mgr=null; } S.my.vacancy=r; }
function hireCandidates(role){
  const my=S.my; if(my.cands&&my.cands.role===role&&S.t-my.cands.t<6) return my.cands.ids;
  const c=myClub(); const lvl=5+c.rep/9+(3-c.div)*0.6;
  const ids=[0,1,2,3].map(i=>{ const p=genStaff(role,lvl+(i===0?3:i===3?-1:0)); return p.id; });
  const known=Object.values(S.P).filter(p=>p.alive&&p.role==='none'&&p.job===role&&age(p)<66&&p.fam!=='dyn'&&p.hist).sort((a,b)=>b.skill-a.skill)[0];
  if(known){ known.wage=staffWage(known.skill,role); ids[3]=known.id; }
  my.cands={role,t:S.t,ids}; return ids;
}
function willingStaff(p){ if(p.mem&&p.mem.length){ const o=opinion(p); if(o<-20) return false; if(o>25) return true; } const c=myClub(); const lvl=5+c.rep/9+(3-c.div)*0.6; return p.skill<=lvl+3.5||p.traits.includes('Loyal')||(p.lowered); }
function sackStaff(r){ const s=staff(r); if(!s) return; const comp=Math.round(s.wage*Math.max(1,s.con)*12); book('Compensation',-comp); slog(r,pname(s)+' was dismissed ('+money(comp)+' compensation).'); for(const o of roles()) if(o!==r&&staff(o)) addMem(staff(o),-2,'Saw a colleague sacked',true); if(r==='manager') wire(3,myClub().name+' sack '+pname(s),'The search for a new manager begins.'); vacate(r); }

/* ================= WORLD AUTONOMY ================= */
function worldWeekly(){
  const my=S.my, c=myClub();
  // AI manager sackings
  if(S.week>12) for(const d of [0,1,2,3]){ const t=sortedTable(d); for(const id of t.slice(-3)){ const cl=S.C[id]; if(cl.mine) continue; if(chance(0.025)){ const old=S.P[cl.mgr]; if(old){ old.role='none'; old.club=null; old.title='Out of work'; old.free=S.t; old.job='manager'; phist(old,'Sacked by '+cl.name); } const m=hireFromPool('manager',5+cl.rep/9,cl); m.role='manager'; m.club=cl.id; cl.mgr=m.id; cl.coh=Math.max(30,cl.coh-15); wire(1,cl.name+' sack '+pname(old),pname(m)+' takes over.'); if(old&&old.skill>=12&&chance(0.5)) addOpp('freeManager',{pid:old.id}); } } }
  // rival owner mischief
  const rv=S.C[c.rival]; const ro=rv?S.P[rv.own]:null;
  const nm=nextMatch();
  if(ro&&nm&&(nm.h===rv.id||nm.a===rv.id)&&nm.w===S.week+1&&!evOnCd('rivalTalk')){ queueEvent('rivalTalk',{pid:ro.id}); setCd('rivalTalk',30); }
  // journalist
  const ed=S.P[my.town.editor];
  if(pressScore()<30&&chance(0.05)){ wire(2,'Gazette asks: is the chairman out of his depth?'.replace('his',owner().sex==='f'?'her':'his'),'A stinging editorial questions the direction of the club.'); my.sh.fans=clamp(my.sh.fans-2,0,100); }
  if(my.secrets>0&&chance(0.02*my.secrets)&&!evOnCd('dig')){ queueEvent('dig',{}); setCd('dig',25); }
  // supporters
  if(my.protest>0) my.protest--;
  if(my.sh.fans<28&&chance(0.12*(1-(my.org?Math.min(0.6,pw('community','Supporter Liaison')*0.5+my.org.links.sup/300):0)))&&!my.protest){ my.protest=4; wire(3,'Fans protest outside '+c.name+' ground','Banners demand change in the boardroom.'); for(const id of my.board) addMem(S.P[id],-3,'Fan protests',true); }
  if(my.sh.fans<35&&!evOnCd('trust')&&chance(0.05)){ queueEvent('trustDemand',{}); setCd('trust',40); }
  // board members' ambitions
  for(const id of my.board){ const b=S.P[id]; if(!b||!b.alive) continue; const op=opinion(b);
    if(b.amb==='profit'&&my.cash>250000*planScale()&&!evOnCd('div'+id)&&chance(0.03)){ queueEvent('dividend',{pid:id}); setCd('div'+id,46); }
    if(b.amb==='control'&&op<-15&&chance(0.03)){ const others=my.board.filter(x=>x!==id&&S.P[x]&&(my.shares[x]||0)>=3&&opinion(S.P[x])<15); if(others.length){ const o=pick(others); const amt=Math.min(my.shares[o],ri(2,5)); my.shares[o]-=amt; my.shares[id]=(my.shares[id]||0)+amt; if(my.shares[o]<=0.01) delete my.shares[o]; inform(null,'Boardroom manoeuvre',pname(b)+' has bought '+amt+'% of the club from '+pname(S.P[o])+'. They now hold '+Math.round(my.shares[id])+'%.',3); wire(2,'Boardroom shuffle at '+c.short,pname(b)+' increases stake.'); } }
    if(b.amb==='community'&&chance(0.01)&&!evOnCd('commProj')){ queueEvent('mayorProject',{pid:my.town.mayor}); setCd('commProj',40); }
  }
  // economy drift
  S.econ=clamp((S.econ||1)+gauss()*0.01+(1-(S.econ||1))*0.03,0.8,1.2);
  // random investor approach / world news colour
  if(chance(0.04)) worldColour();
}
function worldColour(){
  const cl=pick(Object.values(S.C).filter(c=>!c.mine)); const o=S.P[cl.own];
  const r=ri(0,3);
  if(r===0) wire(1,cl.name+' unveil stadium plans',pname(o)+' promises "a ground fit for the future".');
  else if(r===1){ cl.rep=clamp(cl.rep-2,5,99); wire(1,'Money worries at '+cl.name,'Players reportedly paid late.'); }
  else if(r===2) wire(1,pname(o)+' vows to back '+cl.name,'"Whatever it takes," says the chairman.');
  else { const p=squadPlayers(cl).sort((a,b)=>b.ab-a.ab)[0]; if(p) wire(1,p.ln+' the talk of '+DIVN[cl.div],'Scouts flock to watch the '+cl.name+' '+POSN[p.pos].toLowerCase()+'.'); }
}
function evOnCd(k){ return (S.my.cd&&S.my.cd[k]||0)>S.t; }
function setCd(k,w){ S.my.cd=S.my.cd||{}; S.my.cd[k]=S.t+w; }

/* ================= STAKEHOLDERS ================= */
function pressScore(){ const ed=S.P[S.my.town.editor]; return clamp(Math.round(50+opinion(ed)/2+S.my.pressBase),0,100); }
function boardScore(){ const my=S.my; let tot=0,w=0; for(const id in my.shares){ if(id===my.owner) continue; const p=S.P[id]; if(!p) continue; tot+=opinion(p)*my.shares[id]; w+=my.shares[id]; } for(const id of my.board){ if(my.shares[id]) continue; const p=S.P[id]; if(p){ tot+=opinion(p)*3; w+=3; } } return w?clamp(Math.round(50+tot/w/2+(hasDoc('prudence')?8:0)),0,100):60; }
function stakeholders(){ const my=S.my; return {fans:Math.round(my.sh.fans),council:Math.round(my.sh.council),sponsors:Math.round(my.sh.sponsors),press:pressScore(),board:boardScore()}; }
function stakeholderDrift(){
  const my=S.my,c=myClub();
  const tix=my.man.commercial.tix;
  my.sh.fans+=(tix==='affordable'?(hasDoc('community')?0.5:0.25):tix==='premium'?(hasDoc('community')?-0.85:-0.35):0)-(hasDoc('commerce')?0.08:0)+(pressScore()-50)*0.008+(55+Math.min(15,my.idn.community/6)-my.sh.fans)*0.03;
  if(hasBiz('radio')) my.sh.fans+=0.05;
  const mayor=S.P[my.town.mayor];
  my.sh.council+=(50+mayorOp()/3+(hasDoc('community')?6:0)-my.sh.council)*0.02-(hasBiz('property')?0.05:0)-(hasBiz('brewery')?0.02:0);
  const fp=c.form.slice(-5); const fs=fp.length?avg(fp,x=>x==='W'?3:x==='D'?1:0):1.3;
  my.sh.sponsors+=(35+c.rep*0.4+fs*5-my.sh.sponsors)*0.03;
  if(hasBiz('printing')&&S.week%6===0) addMem(S.P[my.town.editor],1,'Business ties',true);
  if(hasBiz('radio')&&S.week%8===0) addMem(S.P[my.town.editor],1,'Media connections',true);
  for(const k in my.sh) my.sh[k]=clamp(my.sh[k],0,100);
}

/* ================= BUSINESSES & WEALTH ================= */
function addBusiness(type,free){
  const my=S.my; const nm=BIZNAMES[type]; const base=pick(nm);
  const name=base.startsWith('The ')?base:(type==='pub'?base:my.dynName+' '+base);
  const b={id:uid('b'),type,name,lvl:1}; my.biz.push(b);
  if(!free) wealth(-BIZ[type].price);
  return b;
}
function hasBiz(t){ return S.my.biz.some(b=>b.type===t); }
function bizIncome(b){ const m=b.mgr&&S.P[b.mgr]&&S.P[b.mgr].alive?S.P[b.mgr]:null; return Math.round(BIZ[b.type].inc*(1+(b.lvl-1)*0.7)*(S.econ||1)*(1+(owner().sk.biz-10)*0.02)*(m?1+(m.sk.biz-8)*0.03:1)); }
function bizUpgradeCost(b){ return Math.round(BIZ[b.type].price*0.6*b.lvl); }
function bizValue(b){ return Math.round(BIZ[b.type].price*(0.75+0.45*(b.lvl-1))*(S.econ||1)); }

/* ================= CHAIRMAN'S AGENDA (personal pursuits) ================= */
const AGENDA={
 sponsor:{n:'Court a major sponsor',sk:'biz',wk:6,d:'Wine and dine regional businesses for a lucrative extra deal.',ok:()=>{ const c=myClub(); S.my.deals=(S.my.deals||[]).filter(d=>d.until>S.t); const v=Math.round((400+c.rep*c.rep*0.7)*DIVMULT[c.div]*(1+(owner().sk.biz-10)*0.04)*Math.pow(0.55,S.my.deals.length)/10)*10; S.my.deals.push({wk:v,until:S.t+92}); S.my.sh.sponsors=clamp(S.my.sh.sponsors+6,0,100); return 'Signed a two-season supporting sponsor worth '+money(v)+'/wk.'; },fail:()=>{ return 'The sponsors politely declined.'; }},
 council:{n:'Lobby the town council',sk:'cun',wk:5,d:'Corridors, committees and quiet words. Helps planning applications.',ok:()=>{ S.my.sh.council=clamp(S.my.sh.council+12,0,100); addMem(S.P[S.my.town.mayor],8,'Worked closely with the council'); return 'The council is warming to the club (+12).'; },fail:()=>{ S.my.sh.council=clamp(S.my.sh.council-4,0,100); return 'Councillors felt pressured. It backfired slightly.'; }},
 community:{n:'Work the local community',sk:'cha',wk:4,d:'Pubs, schools, working men\'s clubs. Be seen.',ok:()=>{ S.my.sh.fans=clamp(S.my.sh.fans+8,0,100); addMem(S.P[S.my.town.trust],6,'Chairman is one of us'); addMem(S.P[S.my.town.editor],3,'Good copy'); idnAdd('community',3); return 'The town is talking about you — in a good way.'; },fail:()=>{ S.my.sh.fans=clamp(S.my.sh.fans+2,0,100); return 'A few handshakes, little else.'; }},
 investor:{n:'Seek an investor',sk:'biz',wk:8,d:'Find someone willing to buy new shares. Money now, less control later.',ok:()=>{ investorOffer(true); return 'An investor is interested — see Opportunities.'; },fail:()=>'No serious money came forward.'},
 family:{n:'Spend time with family',sk:null,wk:4,d:'Holidays, school plays, Sunday dinners. Family and health benefit.',ok:()=>{ const o=owner(); for(const id of familyIds()) addMem(S.P[id],10,'Quality time together'); o.hp=clamp(o.hp+6,0,100); S.my.lastFamily=S.t; return 'The family feels close again.'; }},
 mentor:{n:'Mentor your heir',sk:'cha',wk:8,tgt:'heir',d:'Teach your successor the ways of the boardroom.',ok:(t)=>{ const h=S.P[t]; const o=owner(); const best=Object.keys(o.sk).sort((a,b)=>o.sk[b]-o.sk[a])[0]; h.sk[best]=clamp(h.sk[best]+ri(1,3),0,20); addMem(h,10,'Taught me everything'); return pname(h)+' improved in '+SKILLN[best]+'.'; },fail:(t)=>{ const h=S.P[t]; addMem(h,-4,'Lectured endlessly'); return pname(h)+' wasn\'t really listening.'; }},
 woo:{n:'Win someone over',sk:'cha',wk:5,tgt:'person',d:'Invest time in a relationship.',ok:(t)=>{ addMem(S.P[t],20,'Took the time to understand me'); return pname(S.P[t])+' thinks much more highly of you.'; },fail:(t)=>{ addMem(S.P[t],-5,'Clumsy flattery'); return pname(S.P[t])+' saw through it.'; }},
 dirt:{n:'Dig up dirt',sk:'cun',wk:8,tgt:'person',d:'Hire a private investigator. Leverage forces cooperation — if it doesn\'t blow up in your face.',ok:(t)=>{ if(!S.my.hooks.includes(t)) S.my.hooks.push(t); S.my.secrets++; return 'You now hold leverage over '+pname(S.P[t])+'.'; },fail:(t)=>{ if(chance(0.5)){ S.my.secrets+=2; addMem(S.P[t],-35,'Had me followed!'); wire(3,'Chairman in snooping scandal','A private investigator was caught tailing '+pname(S.P[t])+'.'); prestige(-8); return 'Your investigator was caught. Scandal!'; } return 'The investigator found nothing useful.'; }},
 undermine:{n:'Undermine the rivals',sk:'cun',wk:8,d:'Poach their contacts, plant stories, unsettle their dressing room.',ok:()=>{ const rv=S.C[myClub().rival]; if(rv){ rv.rep=clamp(rv.rep-3,5,99); rv.coh=Math.max(20,rv.coh-25); S.my.sh.fans=clamp(S.my.sh.fans+3,0,100); addMem(S.P[rv.own],-15,'Dirty tricks'); return rv.name+' are in turmoil.'; } return 'Nothing to undermine.'; },fail:()=>{ S.my.secrets++; addMem(S.P[S.my.town.editor],-8,'Chairman playing dirty'); return 'Word got out that you were behind the rumours.'; }},
 assembly:{n:'Lobby the League Assembly',sk:'cha',wk:3,req:()=>S.assembly&&!S.assembly.done,d:'Phone round the other chairmen before the vote.',ok:()=>{ S.assembly.lobby+=ri(5,9); return 'You swung several chairmen ('+S.assembly.lobby+' votes in play).'; },fail:()=>{ S.assembly.lobby+=1; return 'Most chairmen wouldn\'t take your call.'; }},
 rest:{n:'Rest and recover',sk:null,wk:4,d:'Doctor\'s orders.',ok:()=>{ const o=owner(); o.hp=clamp(o.hp+14,0,100); return 'You feel much better.'; }},
 headhunt:{n:'Headhunt a top manager',sk:'cha',wk:6,d:'Find a manager better than this club would normally attract.',ok:()=>{ const c=myClub(); const m=genStaff('manager',8+c.rep/9+3); m.lowered=true; addOpp('freeManager',{pid:m.id}); return pname(m)+' would consider the job — see Opportunities.'; },fail:()=>'The top names weren\'t interested.'}
};
function agendaSlots(){ const o=owner(); return Math.max(1,(o.hp<35?2:3)+(o.sk.cha>=16?1:0)-(o.office==='Mayor'?1:0)-(S.council&&S.council.president===S.my.club?1:0)); }
function startAgenda(k,tgt){
  const my=S.my; if(my.agenda.length>=agendaSlots()) return false;
  const A=AGENDA[k]; my.agenda.push({id:uid('a'),k,tgt:tgt||null,left:A.wk,tot:A.wk}); return true;
}
function agendaChance(a){ const A=AGENDA[a.k]; if(!A.sk) return 1; const o=owner(); let c=0.35+(o.sk[A.sk]-10)*0.045; if(a.tgt&&S.P[a.tgt]){ const p=S.P[a.tgt]; if(a.k==='woo') c+=p.traits.includes('Stubborn')?-0.15:0; if(a.k==='dirt') c+=p.traits.includes('Schemer')?-0.15:p.traits.includes('Reckless')?0.15:0; } return clamp(c,0.08,0.95); }
function agendaTick(){
  const my=S.my;
  for(const a of my.agenda.slice()){
    a.left--; if(a.left>0) continue;
    my.agenda=my.agenda.filter(x=>x!==a);
    const A=AGENDA[a.k]; if(a.tgt&&!S.P[a.tgt]) continue;
    const ok=rnd()<agendaChance(a);
    const txt=ok?A.ok(a.tgt):(A.fail?A.fail(a.tgt):'');
    if(ok&&A.sk){ const o=owner(); o.sk[A.sk]=clamp(o.sk[A.sk]+0.25,0,20); }
    pushInbox({id:uid('m'),kind:'info',from:my.owner,title:(ok?'✔ ':'✘ ')+A.n,body:txt,t:S.t,y:S.year,w:S.week,read:false,done:true,pri:2});
  }
}

/* ================= FACILITY PROJECTS, PLANNING, VOTES ================= */
function projectCost(fac,lvl){ let c=FAC[fac].cost[lvl]; if(hasBiz('construction')) c*=0.85; if(fac==='stadium'&&hasBiz('property')) c*=0.9; return Math.round(c); }
function needsPlanning(fac,lvl){ return fac==='stadium'&&lvl>=FAC.stadium.plan; }
function annualRevenue(){ const f=S.my.finPrev||S.my.fin; let r=0; for(const k in f) if(f[k]>0&&k!=='Owner investment'&&k!=='Loan') r+=f[k]; return Math.max(r,300000); }
function needsBoard(cost){ return cost>Math.max(250000,annualRevenue()/3); }
function canStartProject(fac){
  const c=myClub(); const lvl=c.fac[fac]+1; const F=FAC[fac]; const my=S.my;
  if(lvl>F.max) return 'Already at maximum.';
  if(my.projects.some(p=>p.fac===fac)) return 'Already under construction.';
  if(F.req) for(const k in F.req) if(c.fac[k]<F.req[k]) return 'Requires '+FAC[k].n+' level '+F.req[k]+'.';
  if(needsPlanning(fac,lvl)&&(my.approved||{})[fac]!==lvl) return 'planning';
  return null;
}
function startProject(fac){
  const c=myClub(), lvl=c.fac[fac]+1, cost=projectCost(fac,lvl), wk=FAC[fac].wk[lvl];
  S.my.projects.push({id:uid('pr'),fac,lvl,left:wk,tot:wk,cost,paid:0});
  slog('finance','Construction begins: '+FAC[fac].n+' level '+lvl+' ('+money(cost)+' over '+wk+' weeks).');
  if(fac==='stadium') addTimeline('Work began on stadium expansion (capacity '+FAC.stadium.cap[lvl].toLocaleString()+').');
  if(hasBiz('construction')&&cost>200000){ S.my.secrets+=0.5; }
}
function projectsTick(){
  const my=S.my,c=myClub();
  for(const p of my.projects.slice()){
    const inst=constructionInstalment(p); book('Construction',-inst); p.paid+=inst; p.left--;
    if(p.fac==='stadium'&&p.left===Math.floor(p.tot/2)&&!evOnCd('residents')){ queueEvent('residents',{}); setCd('residents',20); }
    if(p.left<=0){ if(p.paid<p.cost){ book('Construction',-(p.cost-p.paid)); p.paid=p.cost; } c.fac[p.fac]=p.lvl; my.projects=my.projects.filter(x=>x!==p); inform('finance','Completed: '+FAC[p.fac].n,FAC[p.fac].n+' now at level '+p.lvl+'.'+(p.fac==='stadium'?' Capacity: '+facCap(c).toLocaleString()+'.':''),3);
      wire(p.fac==='stadium'?3:1,c.name+' open new '+FAC[p.fac].n.toLowerCase(),'Level '+p.lvl+'.'); if(p.fac==='stadium'||p.lvl>=4) addTimeline('Opened: '+FAC[p.fac].n+' level '+p.lvl+'.'); prestige(p.fac==='stadium'?6:2); c.rep=clamp(c.rep+(p.fac==='stadium'?1:0.5),1,99); }
  }
  for(const a of my.planning.slice()){
    a.left--; if(a.left>0) continue; my.planning=my.planning.filter(x=>x!==a);
    const mayor=S.P[my.town.mayor];
    const ch=clamp(0.3+(my.sh.council-50)/70+(mayor&&mayor.stance==='developer'?0.15:-0.08)+mayorOp()/250+(S.my.hooks.includes(my.town.mayor)?0.25:0)+(a.fav?0.3:0),0.05,0.95);
    a.chance=ch;
    if(rnd()<ch){ my.approved=my.approved||{}; my.approved[a.fac]=a.lvl; inform(null,'Planning permission granted','The council has approved our application for '+FAC[a.fac].n+' level '+a.lvl+'. Construction can begin whenever we are ready.',3); wire(2,'Council backs '+c.short+' ground plans',''); }
    else { inform(null,'Planning permission refused','The planning committee rejected our application ('+Math.round(ch*100)+'% looked likely). Improve relations with the council and try again.',3); wire(2,'Council rejects '+c.short+' expansion','Residents\' objections carried the day.'); my.sh.fans=clamp(my.sh.fans-3,0,100); }
  }
}
function applyPlanning(fac){ const c=myClub(); S.my.planning.push({fac,lvl:c.fac[fac]+1,left:6}); book('Planning fees',-Math.round(5000*planScale())); slog('finance','Submitted a planning application for '+FAC[fac].n+' level '+(c.fac[fac]+1)+'.'); }
function voteStance(p,issue){
  const my=S.my; let s=opinion(p)/2, why='Opinion of you';
  if(p.fam==='dyn'){ const h=currentHeir(); if(p.goal==='chair'&&h&&h.id!==p.id){ s-=25; why='Resents the succession'; } else s+=10; } else s+=((my.legit==null?70:my.legit)-60)/4;
  if((my.fav[p.id]||0)>0) s+=6;
  const k=issue.kind;
  if(p.amb==='glory'){ s+=k==='spend'?18:k==='shares'?8:k==='loan'?6:0; why='Wants glory'; }
  if(p.amb==='profit'){ s+=k==='spend'?(my.cash>issue.cost*1.5?2:-18):k==='shares'?6:k==='loan'?-12:0; why='Watches the money'; }
  if(p.amb==='control'){ s+=k==='shares'?-45:-6; why='Wants control'; }
  if(p.amb==='community'){ s+=issue.community?20:k==='shares'?-8:0; why='Cares about the community'; }
  if(p.traits.includes('Visionary')&&k==='spend') s+=10;
  if(p.traits.includes('Traditionalist')&&k==='shares') s-=10;
  return {yes:s>=0,s,why};
}
function boardVote(issue){
  const my=S.my; const voters=[];
  for(const id in my.shares){ const sh=my.shares[id]; if(id===my.owner){ voters.push({id,sh,yes:true,why:'Chairman'}); continue; } const p=S.P[id]; if(!p) continue; const st=voteStance(p,issue); const forced=(issue.forced||[]).includes(id), fv=(issue.favs||[]).includes(id); voters.push({id,sh,yes:st.yes||forced||fv,why:forced?'Leverage':fv?'Called in a favour':st.why,s:st.s}); }
  const yes=sum(voters.filter(v=>v.yes),v=>v.sh), tot=sum(voters,v=>v.sh);
  return {voters,yes,tot,pass:yes/tot>(issue.need||0.5)-(issue.need===0.75?0.0001:0)};
}
function myShare(){ return S.my.shares[S.my.owner]||0; }
function clubValue(){ const c=myClub(); let v=annualRevenue()*1.5+sum(squadPlayers(c),p=>valueFor(p))*0.6; for(const k in FAC){ for(let i=1;i<=c.fac[k];i++) v+=(FAC[k].cost[i]||0)*0.5; } v-=sum(S.my.loans,l=>l.bal); v+=Math.max(0,S.my.cash)*0.5+Math.min(0,S.my.cash); return Math.max(100000,Math.round(v)); }
function issueShares(pct,price,toId){
  const my=S.my; const f=1-pct/100;
  for(const id in my.shares) my.shares[id]*=f;
  my.shares[toId]=(my.shares[toId]||0)+pct;
  if(!my.board.includes(toId)) my.board.push(toId);
  const p=S.P[toId]; p.role='board'; p.club=my.club; p.title='Director & Shareholder';
  book('Share issue',price);
  addTimeline(pname(p)+' bought '+pct+'% of the club for '+money(price)+'.');
}

/* ================= OPPORTUNITIES ================= */
function addOpp(k,ctx){ const O=OPP[k]; const d=O.make(ctx||{}); if(!d) return; S.my.opps.unshift({id:uid('o'),k,ctx:ctx||{},title:d.title,body:d.body,take:d.take||'Accept',exp:S.t+(d.exp||6),cost:d.cost||0}); if(S.my.opps.length>6) S.my.opps.pop(); }
function takeOpp(id){ const my=S.my; const o=my.opps.find(x=>x.id===id); if(!o) return; const r=OPP[o.k].take(o.ctx,o); if(r===false) return; my.opps=my.opps.filter(x=>x!==o); if(typeof r==='string') pushInbox({id:uid('m'),kind:'info',title:o.title,body:r,t:S.t,y:S.year,w:S.week,read:true,done:true}); }
function oppsTick(){
  const my=S.my; my.opps=my.opps.filter(o=>o.exp>S.t);
  if(my.opps.length<4&&chance(0.22)){
    const k=wpick(Object.keys(OPP),k=>OPP[k].w?OPP[k].w():0); if(k) addOpp(k,{});
  }
}
function investorOffer(sought){
  const my=S.my; let inv=my.town.investors.map(id=>S.P[id]).filter(p=>p&&p.alive&&!my.shares[p.id]);
  if(!inv.length){ const p=newPerson({role:'investor',age:ri(40,65),amb:pick(['profit','glory','control']),extra:{wealth:ri(1000,6000)*1000}}); p.title='Investor'; my.town.investors.push(p.id); inv=[p]; }
  const p=pick(inv); const pct=ri(10,25); const price=Math.round(clubValue()*pct/100*rf(sought?1.05:0.9,sought?1.35:1.2)/1000)*1000;
  addOpp('investor',{pid:p.id,pct,price});
}
const OPP={
 business:{w:()=>1.2,make:(c)=>{ const types=Object.keys(BIZ).filter(t=>!hasBiz(t)); if(!types.length) return null; const t=c.t||pick(types); c.t=t; return {title:'For sale: '+BIZ[t].n,body:'A local '+BIZ[t].n.toLowerCase()+' is up for sale at '+money(BIZ[t].price)+'. Expected income ~'+money(BIZ[t].inc)+'/wk. '+BIZ[t].syn,cost:BIZ[t].price,take:'Buy ('+money(BIZ[t].price)+')',exp:8}; },
   take:(c)=>{ if(S.my.wealth<BIZ[c.t].price){ toast('Not enough personal wealth.'); return false; } const b=addBusiness(c.t); prestige(2); return 'You now own '+b.name+'.'; }},
 investor:{w:()=>0.5,make:(c)=>{ if(!c.pid){ const my=S.my; const inv=my.town.investors.map(id=>S.P[id]).filter(p=>p&&!my.shares[p.id]); if(!inv.length) return null; const p=pick(inv); c.pid=p.id; c.pct=ri(10,22); c.price=Math.round(clubValue()*c.pct/100*rf(0.9,1.25)/1000)*1000; }
   const p=S.P[c.pid]; return {title:pname(p)+' wants to invest',body:pname(p)+' ('+AMBN[p.amb]+' minded) offers '+money(c.price)+' for '+c.pct+'% of newly issued shares. Your stake would fall from '+Math.round(myShare())+'% to '+Math.round(myShare()*(1-c.pct/100))+'%. Needs 75% board approval.',take:'Put to the board',exp:8}; },
   take:(c)=>{ const r=boardVote({kind:'shares',need:0.75}); openVote({kind:'shares',need:0.75,title:'Issue '+c.pct+'% new shares to '+pname(S.P[c.pid]),act:'issue',ctx:c}); return false; }},
 friendly:{w:()=>S.week<=5||BREAK_WEEKS.includes(S.week+1)?1.2:0,make:(c)=>{ const big=pick(Object.values(S.C).filter(x=>x.div===0)); c.club=big.id; const fee=Math.round((8000+big.rep*150)*(1+(myClub().fac.stadium-1)*0.3)); c.fee=fee; return {title:'Friendly vs '+big.name,body:big.name+' offer a glamour friendly at our ground. Estimated takings '+money(fee)+'. Fans would love it.',take:'Arrange it',exp:3}; },
   take:(c)=>{ book('Friendly income',c.fee); S.my.sh.fans=clamp(S.my.sh.fans+3,0,100); return 'A full house and a memorable day. Takings: '+money(c.fee)+'.'; }},
 loan:{w:()=>S.my.cash<50000?1.5:0.3,make:(c)=>{ const amt=Math.round(Math.min(annualRevenue()*0.5,2000000)/5000)*5000; c.amt=amt; c.rate=0.08+ (S.my.man.finance.stance==='bold'?0.01:0); return {title:'Northmarch Bank: credit facility',body:'The bank offers a loan of '+money(amt)+' at '+Math.round(c.rate*100)+'% over three seasons (≈'+money(amt/138+amt*c.rate/52)+'/wk).',take:'Take the loan',exp:6}; },
   take:(c)=>{ if(needsBoard(c.amt)&&c.amt>500000){ openVote({kind:'loan',need:0.5,cost:c.amt,title:'Borrow '+money(c.amt),act:'loan',ctx:c}); return false; } takeLoan(c.amt,c.rate); return 'Loan of '+money(c.amt)+' received.'; }},
 freeManager:{w:()=>0,make:(c)=>{ const p=S.P[c.pid]; if(!p) return null; return {title:pname(p)+' is available',body:'Manager '+pname(p)+' (skill '+p.skill+', prefers '+p.form+', '+p.style+') is looking for a job and has hinted they would talk to us. Wage ~'+money(staffWage(p.skill,'manager'))+'/wk.',take:'Appoint as manager',exp:5}; },
   take:(c)=>{ const p=S.P[c.pid]; p.wage=staffWage(p.skill,'manager'); p.free=null; if(staff('manager')) sackStaff('manager'); appointStaff('manager',p.id); wire(3,myClub().name+' appoint '+pname(p),'A coup for the club?'); addTimeline('Appointed '+pname(p)+' as manager.'); return pname(p)+' is our new manager.'; }},
 land:{w:()=>myClub().fac.training<5?0.5:0,make:(c)=>{ const cost=Math.round(FAC.training.cost[myClub().fac.training+1]*0.55); c.cost=cost; return {title:'Council land for a training ground',body:'The council is selling playing fields that could upgrade our training ground (level '+(myClub().fac.training+1)+') at '+money(cost)+' — well below normal cost. Better council relations get better deals.',take:'Buy & build ('+money(cost)+')',exp:6}; },
   take:(c)=>{ if(S.my.cash<c.cost*0.3){ toast('The club cannot afford the deposit.'); return false; } if(S.my.projects.some(p=>p.fac==='training')){ toast('Already building.'); return false; } const lvl=myClub().fac.training+1; S.my.projects.push({id:uid('pr'),fac:'training',lvl,left:FAC.training.wk[lvl],tot:FAC.training.wk[lvl],cost:c.cost,paid:0}); addMem(S.P[S.my.town.mayor],4,'Bought council land'); oweFav(S.my.town.mayor,1,'the council land deal'); return 'Work has begun on the new training ground.'; }},
 distressed:{w:()=>inWindow(S.week)?1:0,make:(c)=>{ const my=myClub(); const pool=Object.values(S.C).filter(x=>!x.mine&&x.div>=my.div-1); const cl=pick(pool); const p=squadPlayers(cl).sort((a,b)=>b.ab-a.ab)[ri(0,3)]; if(!p||!willingToJoin(p,my)) return null; c.pid=p.id; c.fee=Math.round(valueFor(p)*0.55/1000)*1000; c.wage=demandWage(p,my); return {title:'Cut-price deal: '+pname(p),body:cl.name+' need cash fast. They will sell '+POSN[p.pos].toLowerCase()+' '+pname(p)+' ('+age(p)+', scout rating ~'+scoutEst(p)+') for '+money(c.fee)+'. Wage '+money(c.wage)+'/wk. Outside the DoF budget — club cash.',take:'Do the deal',exp:2}; },
   take:(c)=>{ const p=S.PL[c.pid]; if(!p||p.club===S.my.club){ return 'The deal fell through.'; } if(S.my.cash<c.fee){ toast('Not enough club cash.'); return false; } transferPlayer(p,p.club?S.C[p.club]:null,myClub(),c.fee); p.wage=c.wage; const d=staff('dof'); if(d) addMem(d,-3,'Chairman went over my head'); return pname(p)+' has signed.'; }},
 documentary:{w:()=>0.25,make:()=>({title:'TV documentary proposal',body:'A regional broadcaster wants a fly-on-the-wall season documentary. Money and fame — but cameras everywhere, and the manager hates the idea.',take:'Let the cameras in',exp:4}),
   take:()=>{ book('Media income',Math.round(30000*planScale())); myClub().rep=clamp(myClub().rep+2,1,99); S.my.sh.sponsors=clamp(S.my.sh.sponsors+8,0,100); const m=staff('manager'); if(m) addMem(m,-10,'Cameras in my dressing room'); prestige(4); return 'The documentary crew arrives next week.'; }},
 gala:{w:()=>0.4,make:()=>({title:'Charity gala invitation',body:'The hospital trust asks you to headline its annual gala. A '+money(10000)+' personal donation is expected.',take:'Attend and donate',exp:4}),
   take:()=>{ if(S.my.wealth<10000){ toast('Not enough personal wealth.'); return false; } wealth(-10000); S.my.sh.council=clamp(S.my.sh.council+5,0,100); S.my.sh.fans=clamp(S.my.sh.fans+3,0,100); addMem(S.P[S.my.town.mayor],5,'Generous at the gala'); prestige(2); return 'A glittering evening; the town noticed.'; }}
};
function takeLoan(amt,rate){ S.my.loans.push({id:uid('l'),bal:amt,rate,pay:Math.round(amt/138),orig:amt}); book('Loan',amt); slog('finance','Took a bank loan of '+money(amt)+'.'); }

/* ================= FAMILY & DYNASTY ================= */
function familyIds(){ const o=owner(); const ids=[]; if(o.spouse&&S.P[o.spouse]&&S.P[o.spouse].alive) ids.push(o.spouse); for(const k of allDescendants(o)) ids.push(k); return ids; }
function allDescendants(p,acc=[]){ for(const k of p.kids||[]){ const c=S.P[k]; if(c&&c.alive){ acc.push(k); allDescendants(c,acc);} } return acc; }
function dynastyMembers(){ return Object.values(S.P).filter(p=>p.fam==='dyn'&&p.alive); }
function heirCandidates(){ return dynastyMembers().filter(p=>p.id!==S.my.owner&&p.sk); }
function currentHeir(){
  const my=S.my; if(my.law!=='primogeniture'&&my.heir&&S.P[my.heir]&&S.P[my.heir].alive) return S.P[my.heir];
  const o=owner(); const kids=(o.kids||[]).map(id=>S.P[id]).filter(p=>p&&p.alive).sort((a,b)=>a.born-b.born);
  if(kids.length) return kids.find(k=>age(k)>=18)||kids[0];
  const sp=o.spouse&&S.P[o.spouse]; if(sp&&sp.alive) return sp;
  const any=heirCandidates().sort((a,b)=>a.born-b.born); return any[0]||null;
}
function familyWeekly(){
  const my=S.my,o=owner();
  if(S.week%4===0){ const a=age(o); o.hp=clamp(o.hp-(a>55?0.4:0.1)-(my.agenda.length>=agendaSlots()?0.3:0)-(o.traits.includes('Frail')?0.3:0)+(my.lifestyle==='lavish'?-0.1:0)+0.15,0,100); }
  if(S.t-my.lastFamily>30&&!evOnCd('spouse')&&o.spouse&&S.P[o.spouse].alive&&chance(0.05)){ queueEvent('spouse',{}); setCd('spouse',26); }
  if(o.hp<45&&!evOnCd('health')&&chance(0.08)){ queueEvent('health',{}); setCd('health',20); }
  if(my.lifestyle==='lavish'&&S.week%10===0) for(const id of familyIds()) addMem(S.P[id],1,'Living well',true);
  if(my.wealth<0&&S.week%4===0){ for(const id of familyIds()) addMem(S.P[id],-2,'Money troubles',true); if(my.lifestyle!=='modest'){ my.lifestyle='modest'; inform(null,'Belt-tightening','With your personal finances in the red, the household has cut back to a modest lifestyle.',2); } }
  // child events
  for(const k of familyIds().map(id=>S.P[id]).filter(p=>p.sk&&p.id!==o.spouse)){
    const a=age(k);
    if(a>=10&&a<=16&&!k.asked&&chance(0.01)){ k.asked=1; queueEvent('kidFootball',{pid:k.id}); }
    if(a>=18&&k.traits.includes('Reckless')&&chance(0.006)&&!evOnCd('heirScandal')){ queueEvent('heirScandal',{pid:k.id}); setCd('heirScandal',40); }
    if(a>=20&&!k.spouse&&!k.mOff&&chance(0.012)){ k.mOff=1; queueEvent('marriage',{pid:k.id}); }
  }
}
function familySeason(){
  const my=S.my;
  for(const p of dynastyMembers().concat(Object.values(S.P).filter(p=>p.alive&&p.role!=='cand'&&p.fam!=='dyn'))){
    const a=age(p);
    if(p.fam==='dyn'&&p.sk){
      if(a>=6&&a<=17){ const f=p.edu; for(const k in p.sk) p.sk[k]=clamp(p.sk[k]+(k===f?rf(1,2.2):rf(0.2,0.8)),0,20); }
      if(a===16&&p.traits.length<3) p.traits.push(pick(Object.keys(TRAITS)));
      if(a>50) p.hp=clamp((p.hp||80)-ri(1,4)-(a>68?3:0),0,100);
    }
    // deaths
    let dc=a<50?0.002:0.004*Math.pow(1.115,a-50); if(p.hp!=null&&p.hp<30) dc*=3; if(p.traits&&p.traits.includes('Frail')) dc*=1.5;
    if(p.fam!=='dyn'&&p.role!=='board'&&p.role!=='mayor'&&p.role!=='staff'&&p.role!=='owner') continue;
    if(chance(dc)) die(p);
  }
  // births (each couple once)
  const seen=new Set();
  for(const p of dynastyMembers()){ if(!p.spouse) continue; const sp=S.P[p.spouse]; if(!sp||!sp.alive) continue; const key=[p.id,sp.id].sort().join(); if(seen.has(key)) continue; seen.add(key);
    const blood=p.parents.length||p.id===my.owner||p.role==='chairman'?p:sp; const mom=p.sex==='f'?p:sp;
    if(age(mom)>=20&&age(mom)<=42&&blood.kids.length<5&&chance(0.22)){ const kid=newPerson({ln:blood.ln,age:0,role:'family',fam:'dyn',parents:[p.id,sp.id],extra:{sk:{biz:ri(0,3),cha:ri(0,3),cun:ri(0,3),foot:ri(0,3)},hp:90,edu:null}}); kid.born=S.year; kid.title='Child'; p.kids.push(kid.id); sp.kids.push(kid.id); inform(null,'A birth in the family',pname(p)+' and '+pname(sp)+' welcome '+kid.fn+' into the world.',2); addTimeline('Birth: '+pname(kid)+'.'); } }
  // aging board members, staff etc handled elsewhere
}
function die(p){
  p.alive=false; p.died=S.year; const my=S.my;
  if(my.town.mayor===p.id&&p.fam==='dyn'){ const m=newPerson({role:'mayor',age:ri(40,60),extra:{stance:pick(['developer','community'])}}); m.title='Mayor of '+S.towns[myClub().town].n; my.town.mayor=m.id; }
  if(p.id===my.owner){ succession('death'); return; }
  if(p.fam==='dyn'){ inform(null,'Bereavement',pname(p)+' has died, aged '+age(p)+'.',3); addTimeline('Death of '+pname(p)+'.'); return; }
  if(p.role==='staff'){ const r=p.job; inform(r,'Tragedy',pname(p)+' has died suddenly. The club is in mourning.',3); vacate(r); return; }
  if(my.shares[p.id]){ const heir=newPerson({ln:p.ln,role:'board',club:my.club,age:ri(28,50),amb:pick(['control','profit','glory','community'])}); heir.title='Director & Shareholder'; my.shares[heir.id]=my.shares[p.id]; delete my.shares[p.id]; my.board=my.board.map(x=>x===p.id?heir.id:x); inform(null,'Boardroom change',pname(p)+' has died. Their '+Math.round(my.shares[heir.id])+'% stake passes to '+pname(heir)+' ('+AMBN[heir.amb]+').',3); return; }
  if(p.role==='mayor'){ const m=newPerson({role:'mayor',age:ri(40,60),extra:{stance:pick(['developer','community'])}}); m.title=p.title; my.town.mayor=m.id; inform(null,'New mayor',pname(m)+' becomes acting mayor after the death of '+pname(p)+'.',2); }
  if(p.role==='owner'&&p.club){ const c=S.C[p.club]; const n=newPerson({role:'owner',club:c.id,ln:p.ln,age:ri(30,55),amb:pick(['glory','profit','control','community'])}); n.title='Chairman of '+c.name; c.own=n.id; for(const m of (p.mem||[]).slice().reverse()) if(Math.abs(m.v)>=5) addPerm(n,Math.round(m.v*0.6),(m.t.startsWith('Family memory')?'':'Family memory: ')+m.t); phist(n,'Inherited '+c.name+' from '+pname(p)); }
}
function succession(how){
  const my=S.my, old=owner(); const heir=currentHeir();
  let nw;
  if(heir){ nw=heir; }
  else { nw=newPerson({ln:old.ln,age:ri(25,45),role:'family',fam:'dyn',extra:{sk:{biz:ri(4,10),cha:ri(4,10),cun:ri(4,10),foot:ri(2,8)},hp:80}}); nw.title='Distant cousin'; }
  if(!nw.sk) nw.sk={biz:5,cha:5,cun:5,foot:5};
  if(nw.hp==null) nw.hp=80;
  const sh=my.shares[old.id]||0; delete my.shares[old.id]; my.shares[nw.id]=(my.shares[nw.id]||0)+sh;
  const tax=Math.round(Math.max(0,my.wealth)*0.2); my.wealth-=tax;
  my.owner=nw.id; nw.role='chairman'; nw.club=my.club; nw.title='Chairman & Owner'; old.role=how==='death'?'deceased':'family'; old.title=how==='death'?'Late Chairman':'Chairman Emeritus';
  myClub().own=nw.id; my.heir=null; my.gen++;
  const ch=my.hist.chairmen; if(ch.length) ch[ch.length-1].to=S.year; ch.push({name:pname(nw),id:nw.id,from:S.year,to:null});
  for(const id of my.board) addMem(S.P[id],-8,'New chairman, unproven');
  for(const r of roles()) if(staff(r)) addMem(staff(r),-5,'A new boss');
  const txt=how==='death'?pname(old)+' has died aged '+age(old)+'. '+pname(nw)+' inherits the chairmanship':pname(old)+' hands the chairmanship to '+pname(nw);
  addTimeline(txt+'.'); wire(5,how==='death'?'END OF AN ERA: '+pname(old).toUpperCase()+' DIES':'A NEW CHAIRMAN AT '+myClub().name.toUpperCase(),txt+'.');
  pushInbox({id:uid('m'),kind:'info',title:how==='death'?'The chairman is dead. Long live the chairman.':'Abdication',body:txt+'. Inheritance tax took '+money(tax)+'. The dynasty enters generation '+my.gen+'.',t:S.t,y:S.year,w:S.week,read:false,done:true,pri:5});
  my.agenda=[];
  prestige(how==='death'?0:5);
  my.flags.succession=S.t;
}
function arrangeMarriage(kid,spouse){
  kid.spouse=spouse.id; spouse.spouse=kid.id; spouse.fam='dyn'; spouse.role='family'; spouse.title='Spouse of '+kid.fn; if(!spouse.sk) spouse.sk={biz:ri(3,12),cha:ri(3,12),cun:ri(3,12),foot:ri(1,8)}; spouse.hp=85;
  if(kid.sex==='f'&&chance(0.5)){}
  addTimeline('Marriage: '+pname(kid)+' weds '+pname(spouse)+'.');
}

/* ================= POLITICS: assembly, elections ================= */
const ASSEMBLY={
 tvMerit:{n:'Merit-based TV money',d:'TV income scales with league position (top clubs +35%, bottom −25%).',interest:c=>(8-leaguePosSafe(c))*4+(c.div===0?10:-5)},
 wageCap:{n:'Wage cap',d:'Clubs spending over 70% of turnover on player wages are fined at season end.',interest:c=>c.div>=2?12:-12},
 homegrown:{n:'Homegrown quota',d:'Clubs fielding fewer than four academy or local players suffer (−1.5 strength); those that do gain.',interest:c=>c.fac.academy>=3?15:-8},
 allSeater:{n:'All-seater grounds',d:'Grounds in the top two divisions lose 15% capacity (terraces closed) — safer, smaller.',interest:c=>c.div<=1?-15:8},
 solidarity:{n:'Solidarity payments',d:'Division One TV money down 10%; Divisions Three and Four up 40%.',interest:c=>c.div>=2?18:c.div===0?-18:-4}
};
function leaguePosSafe(c){ try{ return leaguePos(c.id); }catch(e){ return 8; } }
function politicsSeason(){
  const my=S.my;
  const ks=Object.keys(ASSEMBLY);
  const k=pick(ks); S.assembly={k,repeal:!!S.rules[k],week:5,lobby:0,myVote:null,done:false,res:null};
  inform(null,'League Assembly: '+(S.rules[k]?'Repeal ':'')+ASSEMBLY[k].n,'The chairmen of all 64 clubs vote in week 5 on whether to '+(S.rules[k]?'repeal':'introduce')+': '+ASSEMBLY[k].d+' Cast your vote under Power › League. You can lobby other chairmen through your agenda.',2);
  if(S.year%4===0){ const inc=S.P[my.town.mayor]; if(!inc.stance) inc.stance='developer'; const ch=pickChallenger(inc); my.election={week:30,inc:inc.id,ch:ch.id,endorse:null,donate:0,done:false}; inform(null,'Mayoral election this season','Mayor '+pname(inc)+' ('+inc.stance+') faces '+pname(ch)+' ('+ch.stance+') in week 30. Endorsements and donations may tip the balance — and will be remembered.',2); }
  // wage cap fine
  if(S.rules.wageCap){ const f=my.finPrev||{}; const inc=sum(Object.keys(f).filter(k=>f[k]>0&&!['Loan','Owner investment','Share issue'].includes(k)),k=>f[k]); const wages=-(f['Player wages']||0); if(inc>0&&wages>inc*0.7){ const fine=Math.round((wages-inc*0.7)*0.15); book('League fine',-fine); inform('finance','Wage-cap fine','The league has fined us '+money(fine)+' for breaching the wage cap.',3); } }
}
function politicsWeekly(){
  const my=S.my, A=S.assembly;
  if(A&&!A.done&&S.week===A.week){
    let yes=0; const me=myClub();
    for(const c of Object.values(S.C)){
      if(c.mine){ const v=A.myVote==null?false:A.myVote; if(v) yes++; continue; }
      const o=S.P[c.own]; let s=ASSEMBLY[A.k].interest(c)*(A.repeal?-1:1)+gauss()*12;
      if(A.myVote!=null&&o){ const op=opinion(o); s+=(A.myVote?1:-1)*op*0.15; if(my.pacts.includes(o.id)) s=(A.myVote?1:-1)*100; }
      if(s>0) yes++;
    }
    if(A.myVote!=null) yes+=(A.myVote?1:-1)*A.lobby;
    yes=clamp(yes,0,64);
    A.done=true; A.yes=yes; A.res=yes>32;
    if(A.res) S.rules[A.k]=!A.repeal;
    const nm=(A.repeal?'Repeal of ':'')+ASSEMBLY[A.k].n;
    wire(3,'League Assembly '+(A.res?'passes':'rejects')+' '+nm,yes+' votes to '+(64-yes)+'.');
    inform(null,'Assembly result: '+nm,'The motion '+(A.res?'PASSED':'FAILED')+' by '+yes+'–'+(64-yes)+'.'+(A.myVote==null?' We abstained.':A.res===A.myVote?' We were on the winning side.':' We were on the losing side.'),2);
    if(A.myVote!=null&&A.res===A.myVote) prestige(2);
  }
  const E=my.election;
  if(E&&!E.done&&S.week===20&&!E.asked){ E.asked=1; queueEvent('election',{}); }
  if(E&&!E.done&&S.week===E.week) resolveElection();
}
function sponsorRenewal(){
  const my=S.my,c=myClub();
  if(my.sponsor&&my.sponsor.yrs>1){ my.sponsor.yrs--; return; }
  const cs=skillOf('commercial'); const loc=my.man.commercial.spon==='local';
  const val=Math.round((600+c.rep*c.rep*1.5)*DIVMULT[c.div]*(0.8+cs/25)*(loc?0.85:1.15)*(hasDoc('ambition')?1.1:1)*(hasDoc('commerce')?1.15:1)*(0.8+my.sh.sponsors/250)*my.mods.sponMult*(S.econ||1)/10)*10;
  const town=S.towns[c.town].n;
  const name=loc?pick([town+' Building Society',town+' Motors',pick(SUR)+'\'s Bakery',town+' Steelworks',pick(SUR)+' & Sons']):pick(['Vortex Electronics','Nordline Ferries','Kestrel Lager','Apex Insurance','Meridian Computers','Sunburst Cola']);
  my.sponsor={name,wk:val,yrs:ri(1,3),local:loc};
  inform('commercial','New shirt sponsor: '+name,(staff('commercial')?pname(staff('commercial')):'The office')+' has agreed a '+my.sponsor.yrs+'-season shirt deal with '+name+' worth '+money(val)+' per week.',2);
  if(loc){ my.sh.fans=clamp(my.sh.fans+2,0,100); idnAdd('community',2); } else { idnAdd('commerce',4); if(hasDoc('community')) my.sh.fans=clamp(my.sh.fans-3,0,100); }
  const own=my.biz.find(b=>b.type==='brewery'||b.type==='dealership');
  if(own&&!evOnCd('selfspon')){ queueEvent('selfSponsor',{bid:own.id,val}); setCd('selfspon',100); }
}
