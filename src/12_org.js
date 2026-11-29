/* ================= NORTHMARCH III: THE LIVING ORGANISATION ================= */
const DEPTS={
 manager:{n:'First Team',head:'Manager',resp:'Picks the team, sets tactics and coaches the squad. Coaches develop players on the training ground; the assistant sharpens match preparation.',order:['Assistant Manager','Coach','Fitness Coach','Goalkeeping Coach','Coach','Coach','Fitness Coach','Coach']},
 dof:{n:'Football Operations',head:'Director of Football',resp:'Squad planning, scouting, recruitment and contracts. Scouts cover regions and file reports; the director only signs players the department actually knows.',order:['Scout','Scout','Analyst','Scout','Scout','Analyst','Scout','Scout']},
 youth:{n:'Academy',head:'Head of Academy',resp:'Recruits children from twelve, coaches the age groups, awards scholarships and decides who earns a professional contract.',order:['Youth Coach','Youth Recruiter','Youth Coach','Youth Coach','Youth Recruiter','Youth Coach','Youth Recruiter','Youth Coach']},
 medical:{n:'Medical & Sports Science',head:'Head of Medical',resp:'Injury prevention, rehabilitation and fitness. Decides when injured players are ready — and argues with the manager about it.',order:['Physio','Sports Scientist','Physio','Club Doctor','Sports Scientist','Physio','Physio','Sports Scientist']},
 commercial:{n:'Commercial',head:'Commercial Director',resp:'Works a pipeline of sponsor prospects, looks after partners and runs merchandising.',order:['Sales Executive','Retail Manager','Sales Executive','Sales Executive','Retail Manager','Sales Executive','Sales Executive','Sales Executive']},
 finance:{n:'Finance',head:'Finance Director',resp:'Forecasts cash, flags risks, appraises investments, controls costs and challenges unaffordable plans.',order:['Accountant','Accountant','Accountant','Accountant','Accountant','Accountant','Accountant','Accountant']},
 ops:{n:'Operations',head:'Head of Operations',resp:'Keeps the stadium, pitch and facilities in condition, speeds up construction and runs matchdays.',order:['Groundsman','Maintenance Crew','Stadium Manager','Groundsman','Maintenance Crew','Maintenance Crew','Groundsman','Stadium Manager']},
 community:{n:'Community',head:'Head of Community',resp:'Builds lasting links with schools, grassroots clubs and supporters — the roots of the club and of the academy.',order:['Community Coach','Supporter Liaison','Community Coach','Community Coach','Supporter Liaison','Community Coach','Community Coach','Community Coach']}
};
const ORGLV=['Not established','Volunteers','Part-time','Professional','Elite'];
const ORGMAX=[0,2,3,5,8], ORGCAP=[0,8,12,16,20], ORGWAGE=[0,0.15,0.5,1,1.35], ORGSETUP=[0,0,15000,60000,250000], ORGTIER=[0,0,0,2,4];
const NEWROLES=['medical','ops','community'];
Object.assign(ROLEN,{medical:'Head of Medical',ops:'Head of Operations',community:'Head of Community',youth:'Head of Academy'});
Object.assign(DEPTN,{medical:'Medical',ops:'Operations',community:'Community',dof:'Football Ops',youth:'Academy'});
Object.assign(MANDATES,{
 medical:{focus:{label:'Medical priority',opts:{prevention:'Injury prevention',recovery:'Careful rehabilitation',availability:'Maximum availability'}}},
 ops:{focus:{label:'Operations priority',opts:{maintain:'Keep everything in order',cheap:'Keep costs down',matchday:'Matchday experience'}}},
 community:{focus:{label:'Community priority',opts:{schools:'Schools',grassroots:'Grassroots clubs',supporters:'Supporters'}}}
});
Object.assign(PHIL,{medical:{key:'focus',opts:['prevention','recovery','availability']},ops:{key:'focus',opts:['maintain','cheap','matchday']},community:{key:'focus',opts:['schools','grassroots','supporters']}});
PLANS.medical=[{k:'rehab',n:'Hydrotherapy & rehab suite',cost:15000,wk:8,d:'Injured players recover faster.',fx:()=>{S.my.mods.rehab=(S.my.mods.rehab||0)+0.1;}},{k:'screening',n:'Pre-season screening',cost:5000,wk:3,rep:true,req:()=>S.week<=4,d:'Spot problems before they become injuries.',fx:()=>{S.my.mods.inj*=0.95;}}];
PLANS.ops=[{k:'drainage',n:'New pitch drainage',cost:20000,wk:6,d:'A better surface all winter.',fx:()=>{S.my.mods.pitch=(S.my.mods.pitch||0)+0.3;}},{k:'turnstiles',n:'Modern turnstiles',cost:12000,wk:4,d:'Smoother matchdays.',fx:()=>{S.my.mods.att*=1.02;}}];
PLANS.community=[{k:'walking',n:'Walking football for the elderly',cost:3000,wk:4,d:'Small, warm, remembered.',fx:()=>{fans(2); council(2);}},{k:'kidscamp',n:'Summer kids\' camps',cost:6000,wk:4,rep:true,req:()=>S.week<=6,d:'Hundreds of children in club colours.',fx:()=>{const L=S.my.org.links; L.schools=clamp(L.schools+6,0,100); L.grass=clamp(L.grass+4,0,100);}}];
function roles(){ if(!S||!S.my) return BASE_ROLES; const r=BASE_ROLES.slice(); if(S.my.unl&&S.my.unl.ceo) r.push('ceo'); if(S.my.org) for(const k of NEWROLES) if(S.my.org.d[k].lvl>=1) r.push(k); return r; }

/* ---------- helpers ---------- */
function OD(k){ return S.my.org&&S.my.org.d[k]; }
function orgLvl(k){ const d=OD(k); return d?d.lvl:1; }
function emps(k,spec){ const d=OD(k); if(!d) return []; return d.emp.map(id=>S.P[id]).filter(p=>p&&p.alive&&(!spec||p.spec===spec)); }
function pw(k,spec){ return sum(emps(k,spec),p=>p.skill)/20; }
function dlog(k,t){ const d=OD(k); if(!d) return; d.log.unshift({y:S.year,w:S.week,t}); if(d.log.length>30) d.log.length=30; }
function empWage(skill,lvl){ return Math.round(staffWage(skill,'x')*0.55*ORGWAGE[lvl]/10)*10; }
function orgWages(){ if(!S.my.org) return 0; let t=0; for(const k in DEPTS) t+=sum(emps(k),p=>p.wage); return t; }
function newEmp(k,spec,skill,o={}){ const p=newPerson({role:'emp',club:S.my.club,skill,age:o.age||ri(22,58),sex:chance(0.3)?'f':'m',extra:{dept:k,spec}}); p.title=spec+' ('+DEPTS[k].n+')'; p.wage=empWage(skill,OD(k).lvl); p.con=ri(1,3); phist(p,'Joined '+myClub().name+' as '+spec); return p; }
function hireEmp(k,spec,quiet){
  const d=OD(k), lvl=d.lvl, head=staff(k);
  const capS=ORGCAP[lvl]; const base=3+(head?head.skill*0.45:3)+S.my.tier*0.8;
  const known=Object.values(S.P).filter(p=>p.alive&&p.role==='none'&&p.spec===spec&&age(p)<64&&p.fam!=='dyn'&&opinion(p)>-15&&p.skill<=capS+2);
  let p;
  if(known.length&&chance(0.6)){ p=known.sort((a,b)=>b.skill-a.skill)[0]; p.role='emp'; p.club=S.my.club; p.dept=k; p.wage=empWage(p.skill,lvl); p.con=ri(1,3); p.title=spec+' ('+DEPTS[k].n+')'; phist(p,'Returned to work at '+myClub().name+' as '+spec); if(!quiet) dlog(k,(head?pname(head):'The club')+' brought back a familiar face: '+pname(p)+' ('+spec+').'); }
  else { const sk=clamp(Math.round(base+gauss()*2.5),2,capS); p=newEmp(k,spec,sk); if(!quiet) dlog(k,(head?pname(head):'The club')+' hired '+pname(p)+' as '+spec+' (skill '+sk+').'); }
  if(spec==='Scout'){ const used=emps('dof','Scout').map(s=>s.reg); const regs=lvl>=4?REGS:REGS.slice(0,4); p.reg=regs.find(r=>!used.includes(r))||pick(regs); }
  d.emp.push(p.id); return p;
}
function releaseEmp(k,p,why){ const d=OD(k); d.emp=d.emp.filter(x=>x!==p.id); p.role='none'; p.club=null; p.title='Former '+p.spec; phist(p,why||('Left '+myClub().name)); }
function wantedSpecs(k){ return DEPTS[k].order.slice(0,ORGMAX[OD(k).lvl]); }

/* ---------- scouting ---------- */
const REGS=['N','E','S','W','Abroad'];
const REGN={N:'the North',E:'the East',S:'the South',W:'the West',Abroad:'abroad'};
function scoutPool(s){
  const c=myClub(); let ps;
  if(s.reg==='Abroad'){ ps=S.fa.map(id=>S.PL[id]).filter(p=>p&&!p.acad); if(chance(0.35)){ const p=genPlayer(divLevel(c.div)+ri(-5,6),s.asg&&s.asg.pos?s.asg.pos:pick(POS),{age:ri(19,28)}); p.con=0; p.foreign=true; S.fa.push(p.id); ps.push(p); } }
  else ps=Object.values(S.C).filter(x=>!x.mine&&Math.abs(x.div-c.div)<=1&&S.towns[x.town].reg===s.reg).flatMap(x=>squadPlayers(x));
  if(s.asg&&s.asg.t==='need') ps=ps.filter(p=>p.pos===s.asg.pos);
  if(s.asg&&s.asg.t==='youth') ps=ps.filter(p=>age(p)<=21);
  const focus=S.my.man.dof.focus;if(focus==='bargain'){const free=S.fa.map(id=>S.PL[id]).filter(p=>p&&!p.acad&&!p.club&&(!s.asg?.pos||p.pos===s.asg.pos));ps=ps.concat(free.filter(p=>!ps.includes(p)));}
  const preferred=ps.filter(p=>focus==='potential'?age(p)<=23:focus==='proven'?age(p)>=24&&age(p)<=31:focus==='local'?recruitmentLocal(p,c):focus==='bargain'?!p.club||p.con<=1:true);return preferred.length>=3?preferred:ps;
}
function fileReport(p,s){
  const R=S.my.org.rep; const r=R[p.id]||{conf:0,est:null,pot:null};
  const w=12+s.skill; const conf=Math.min(100,r.conf+w);
  const sd=Math.max(0.8,(22-s.skill)*0.55*(1-conf/140)*(1-Math.min(0.4,pw('dof','Analyst')*0.12+S.my.mods.scout*0.03)));
  const obs=p.ab+gauss()*sd, obsP=Math.max(obs,p.pot+gauss()*sd*1.6);
  r.est=r.est==null?obs:(r.est*r.conf+obs*w)/(r.conf+w); r.pot=r.pot==null?obsP:(r.pot*r.conf+obsP*w)/(r.conf+w);
  r.conf=conf; r.by=s.id; r.t=S.t; if(r.first==null) r.first=S.t;
  const c=myClub(),need=squadNeeds(c).find(n=>n.pos===p.pos),focus=S.my.man.dof.focus;const affordable=askPrice(p,c)<=Math.min(S.my.budget.transfer-S.my.spentT,discretionaryCash())&&playerWages(c)+demandWage(p,c)<=S.my.budget.wage;const quality=need&&r.est>=need.weak+(need.why==='depth'?-4:2);r.rec=willingToJoin(p,c)&&affordable&&quality?'Sign':(age(p)<=23&&r.pot>=divLevel(c.div)+(focus==='potential'?0:3))?'Watch':'Pass';
  R[p.id]=r;
}
function scoutWeekly(){
  const my=S.my, org=my.org, c=myClub(); const sc=emps('dof','Scout'); const needs=squadNeeds(c);
  sc.forEach((s,i)=>{
    if(!s.reg) s.reg=REGS[i%4];
    if(!s.asg||S.week%4===1){const focus=my.man.dof.focus,n=needs[i];if(i===0&&focus==='local')s.reg=S.towns[c.town].reg;else if(i===0&&focus==='bargain')s.reg=REGS[(Math.floor(S.week/4)+i)%4];const t=n?{t:'need',pos:n.pos}:{t:focus==='potential'?'youth':'region'};s.asg=t;}
    const pool=scoutPool(s); const n=2+Math.floor(s.skill/6);
    for(let j=0;j<n&&pool.length;j++) fileReport(pool.splice(ri(0,pool.length-1),1)[0],s);
  });
  const td=staff('dof');
  if(td&&!sc.length&&S.week%2===0){ const s={id:td.id,skill:Math.max(3,td.skill-3),reg:pick(REGS.slice(0,4)),asg:needs[0]?{t:'need',pos:needs[0].pos}:{t:'region'}}; const pool=scoutPool(s); for(let j=0;j<2&&pool.length;j++) fileReport(pool.splice(ri(0,pool.length-1),1)[0],s); }
  const ks=Object.keys(org.rep); if(ks.length>180){ ks.sort((a,b)=>org.rep[a].t-org.rep[b].t).slice(0,ks.length-180).forEach(k=>delete org.rep[k]); }
  for(const k of ks) if(!S.PL[k]||(S.PL[k].club===my.club)) delete org.rep[k];
  if(S.week%8===4) for(const s of sc){ const mine=Object.entries(org.rep).filter(([id,r])=>r.by===s.id&&r.rec==='Sign'&&S.t-r.first>8).length; if(mine>=3&&(s.traits.includes('Proud')||s.traits.includes('Ambitious'))){ addMem(s,-3,'My reports are ignored',true); dlog('dof',pname(s)+' complains that three of their "sign" recommendations have gathered dust.'); } }
}
function scoutEst(p){
  if(p.club&&S.C[p.club]&&S.C[p.club].mine) return Math.round(p.ab);
  if(p.acad)return academyObservation(p,false);
  const r=S.my&&S.my.org&&S.my.org.rep[p.id]; if(r) return Math.round(r.est);
  return Math.round(p.ab+(hrand(p.id+'|'+S.my.staff.dof)*2-1)*(24-skillOf('dof'))*1.1);
}
function scoutPot(p){
  if(p.acad)return Math.max(scoutEst(p),academyObservation(p,true));
  const r=S.my&&S.my.org&&S.my.org.rep[p.id]; if(r) return Math.round(Math.max(r.est,r.pot));
  return Math.max(scoutEst(p),Math.round(p.pot+(hrand(p.id+'pot'+S.my.staff.dof)*2-1)*(24-skillOf('dof'))*0.7));
}
function reportOf(p){ return S.my.org&&S.my.org.rep[p.id]; }

/* ---------- academy ---------- */
const AGEG=[{k:'U14',min:12,max:14,size:10,fac:3},{k:'U16',min:15,max:16,size:12,fac:2},{k:'U18',min:17,max:18,size:14,fac:1}];
function groupsOn(){ const a=myClub().fac.academy; return AGEG.filter(g=>a>=g.fac); }
function acadPlayers(){ return S.my.org.acad.map(id=>S.PL[id]).filter(Boolean); }
function groupOf(p){ const a=age(p); return AGEG.find(g=>a>=g.min&&a<=g.max)||AGEG[2]; }
function groupPlayers(k){ return acadPlayers().filter(p=>groupOf(p).k===k); }
function acadQuality(){
 const my=S.my,c=myClub(),y=staff('youth'),L=my.org.links,f=my.man.youth.focus,reach=Math.min(2,pw('youth','Youth Recruiter')),local=(L.grass+L.schools)/80;
 return divLevel(c.div)-7+c.fac.academy*1.1+((y?y.skill:4)-10)*.45+reach*2+my.mods.youthQ*.6+(hasDoc('academy')?2:0)+(f==='regional'?Math.min(3,reach*2):f==='local'?local:0)+L.grass/55;
}
function academyRecruitPos(ag){
 const g=AGEG.find(x=>ag>=x.min&&ag<=x.max)||AGEG[2],ps=groupPlayers(g.k),target={GK:2,DF:5,MF:5,FW:3};
 const need=squadNeeds(myClub());
 return wpick(POS,pos=>Math.max(.5,target[pos]-ps.filter(p=>p.pos===pos).length)+(ag>=16&&need.some(n=>n.pos===pos)?1:0));
}
function recruitKid(ag,quiet){
  const my=S.my, L=my.org.links; const focus=my.man.youth.focus;
  const loc=chance(clamp(focus==='local'?.65+L.grass/220+L.schools/300:focus==='regional'?.15+L.grass/300+L.schools/500:.35+L.grass/300,.1,.95));
  const p=genPlayer(acadQuality()+(focus==='fast'?2:0)-(loc&&focus==='regional'?1:0),academyRecruitPos(ag),{age:ag,yth:true,loc});
  if(focus==='fast')p.pot=clamp(p.pot-2,p.ab,97);
  p.yTotal=0; p.yTotalGoals=0; p.yStart=p.ab;
  p.acad=true; p.club=null; p.con=0; p.wage=0; p.yApps=0; p.yGls=0; p.ent=S.year;
  phist(p,'Joined the '+myClub().name+' academy aged '+ag+(loc?' — a local lad':' — scouted from further afield'));
  my.org.acad.push(p.id);p.yStartEst=scoutEst(p);return p;
}
function academyMentor(p){const m=S.PL[p.mentor];return m&&m.club===S.my.club&&!m.loan&&(m.pers==='Leader'||m.pers==='Professional')?m:null;}
function assignCoaches(){
 const coaches=emps('youth','Youth Coach').sort((a,b)=>b.skill-a.skill),gs=groupsOn().slice().reverse(),org=S.my.org;
 org.coach={};gs.forEach((g,i)=>{const co=coaches[i%Math.max(1,coaches.length)];org.coach[g.k]=co?co.id:null;});
 const seniors=squadPlayers(myClub()).filter(p=>age(p)>=27&&!p.loan&&(p.pers==='Leader'||p.pers==='Professional'));
 const load={};for(const p of groupPlayers('U18')){const m=academyMentor(p);if(m)load[m.id]=(load[m.id]||0)+1;}
 for(const p of acadPlayers()){if(groupOf(p).k!=='U18'){p.mentor=null;continue;}if(academyMentor(p))continue;
  const m=seniors.filter(s=>(load[s.id]||0)<3).sort((a,b)=>Number(b.pos===p.pos)-Number(a.pos===p.pos)||(load[a.id]||0)-(load[b.id]||0))[0];
  p.mentor=m?m.id:null;if(m){load[m.id]=(load[m.id]||0)+1;phist(p,'Mentored by '+pname(m));}
 }
}
function academyCoachInfo(p){
 const g=groupOf(p),o=S.my.org,y=staff('youth'),id=o.coach[g.k],co=emps('youth','Youth Coach').find(x=>x.id===id);
 const count=acadPlayers().filter(x=>co?o.coach[groupOf(x).k]===co.id:!emps('youth','Youth Coach').some(z=>z.id===o.coach[groupOf(x).k])).length;
 return {skill:co?co.skill:y?y.skill*.6:3,load:count,capacity:co?16:10,coach:co};
}
function academyObservation(p,potential){
 const y=staff('youth'),c=academyCoachInfo(p),apps=(p.yTotal??0)+(p.yApps||0),yrs=Math.max(0,S.year-(p.ent??S.year));
 const skill=(y?y.skill:4)*.6+c.skill*.4,experience=Math.min(1,yrs*.22+apps/60);
 const uncertainty=Math.max(potential?2:1,(22-skill)*(potential?.65:.4)*(1-experience*.55));
 return Math.round(clamp((potential?p.pot:p.ab)+(hrand(p.id+(potential?'ap':'ae')+(y?.id||''))*2-1)*uncertainty,5,99));
}
function youthLineup(k){
 const pool=groupPlayers(k).filter(p=>p.inj<=0),xi=[],shape={GK:1,DF:4,MF:4,FW:2},focus=S.my.man.youth.focus;
 const score=p=>p.ab+(focus==='fast'&&k==='U18'?Math.min(3,Math.max(0,scoutPot(p)-scoutEst(p))*.15):0)+Math.max(0,5-(p.yApps||0))*.3;
 for(const pos of POS)xi.push(...pool.filter(p=>p.pos===pos).sort((a,b)=>score(b)-score(a)).slice(0,shape[pos]).map(p=>({p,oop:false})));
 const rest=pool.filter(p=>!xi.some(x=>x.p.id===p.id)).sort((a,b)=>score(b)-score(a));
 for(const p of rest.slice(0,11-xi.length))xi.push({p,oop:true});
 return xi;
}
function groupStrength(k,xi=youthLineup(k)){
 const coach=emps('youth','Youth Coach').find(p=>p.id===S.my.org.coach[k]);
 return xi.length?avg(xi,x=>x.p.ab-(x.oop?7:0))+(coach?coach.skill*.3:0)-(11-xi.length)*2:0;
}
function groupBaseline(g){ const mid=(g.min+g.max)/2; return DIVAB[2]-4-(21-mid)*2.2; }
function youthMatchday(){
  const org=S.my.org;
  for(const g of groupsOn()){
    const selected=youthLineup(g.k);if(selected.length<7)continue;
    const st=groupStrength(g.k,selected),opp=groupBaseline(g)+rf(-5,5);
    const gf=poisson(clamp(1.4*Math.exp((st-opp)*.06),.12,5)),ga=poisson(clamp(1.4*Math.exp((opp-st)*.06),.12,5));
    const R=org.yres[g.k]||(org.yres[g.k]={w:0,d:0,l:0,gf:0,ga:0}); R.gf+=gf; R.ga+=ga; if(gf>ga) R.w++; else if(gf<ga) R.l++; else R.d++;
    const xi=selected.map(x=>x.p);for(const p of xi)p.yApps=(p.yApps||0)+1;
    for(let i=0;i<gf;i++){ const s=wpick(xi,p=>({GK:0.02,DF:0.5,MF:2,FW:4}[p.pos])); if(s) s.yGls=(s.yGls||0)+1; }
    if(chance(0.03)){ const p=pick(xi); p.inj=ri(2,10); if(p.inj>=6) phist(p,'Long injury in the '+g.k+'s'); }
  }
}
function youthCupRound(r){
  const org=S.my.org, Y=org.ycup; if(!Y||!Y.alive||!groupsOn().some(g=>g.k==='U18')) return;
  const xi=youthLineup('U18');const st=groupStrength('U18',xi);const p=xi.length<7?0:1/(1+Math.exp(-(st-(groupBaseline(AGEG[2])+r*2.2))*0.15));
  if(rnd()<p){ Y.round=r+1; if(r===5){ Y.alive=false; Y.won=true; S.my.hist.trophies.push({y:S.year,n:'Northmarch Youth Cup'}); addTimeline('The U18s won the Northmarch Youth Cup!'); wire(3,myClub().name+' U18s win the Youth Cup','The future looks bright.'); prestige(8); fans(3); for(const pl of groupPlayers('U18')) phist(pl,'Won the Northmarch Youth Cup'); dlog('youth','The U18s won the Youth Cup!'); }
    else if(r>=3) wire(1,myClub().short+' U18s reach the Youth Cup '+CUP_ROUNDS[r+1],''); }
  else { Y.alive=false; Y.out=r; dlog('youth','The U18s went out of the Youth Cup in the '+CUP_ROUNDS[r]+'.'); }
}
function acadDevelop(){
 const c=myClub(),o=S.my.org,cond=clamp(o.cond.academy/100,.2,1);
 for(const p of acadPlayers()){
  if(p.inj>0)continue;
  if(p.yStart==null)p.yStart=p.ab;if(p.yStartEst==null)p.yStartEst=scoutEst(p);
  const co=academyCoachInfo(p),load=Math.min(1,co.capacity/Math.max(1,co.load));
  const pm=p.pers==='Professional'?1.15:p.pers==='Lazy'?.73:p.pers==='Leader'?1.06:1;
  const games=o.yres[groupOf(p).k],played=games?games.w+games.d+games.l:0;
  const minutes=played?clamp((p.yApps||0)/played,0,1):.45;
  const mentor=academyMentor(p);
  const rate=.069*(.65+co.skill/20)*(1+(c.fac.academy-1)*.045*cond)*(.55+.45*cond)*(.60+.40*load)*(.75+.40*minutes)*(mentor?1.09:1)*pm;
  p.ab=clamp(p.ab+Math.max(0,p.pot-p.ab)*rate*rf(.45,1.55),5,99);
 }
}
function fringeLevel(pos){ const c=myClub(); const m=S.P[c.mgr]; const f=FORMS[(m&&m.form)||'4-4-2']; const ps=squadPlayers(c).filter(p=>p.pos===pos&&!p.loan).sort((a,b)=>b.ab-a.ab); const i=Math.min(ps.length-1,f[pos]); return ps.length?ps[Math.max(0,i)].ab:20; }
function releaseYouth(p,why){ const my=S.my; my.org.acad=my.org.acad.filter(x=>x!==p.id); p.acad=false; p.con=0; p.exAcad=my.club;p.yTotal=(p.yTotal||0)+(p.yApps||0);p.yTotalGoals=(p.yTotalGoals||0)+(p.yGls||0);p.yApps=0;p.yGls=0;p.mentor=null; if(!S.fa.includes(p.id)) S.fa.push(p.id); phist(p,why); my.org.alumni.unshift({pid:p.id,n:pname(p),y:S.year,how:'released',a:age(p)}); if(my.org.alumni.length>80) my.org.alumni.pop(); }
function graduateWage(p){return Math.max(80,Math.round(wageFor(p.ab)*.6/10)*10);}
function promoteYouth(p){ const my=S.my,c=myClub(); my.org.acad=my.org.acad.filter(x=>x!==p.id); p.acad=false; addToClub(p,c); p.yth=true; p.con=3; p.wage=graduateWage(p);p.yTotal=(p.yTotal||0)+(p.yApps||0);p.yTotalGoals=(p.yTotalGoals||0)+(p.yGls||0);p.yApps=0;p.yGls=0;p.mentor=null;phist(p,'Signed a first professional contract with '+c.name); my.org.alumni.unshift({pid:p.id,n:pname(p),y:S.year,how:'graduated',a:age(p)}); if(my.org.alumni.length>80) my.org.alumni.pop(); my.org.kpi.grad=(my.org.kpi.grad||0)+1; idnAdd('youth',1.5); return p; }
/* season-end academy decisions (replaces the old one-shot intake) */
function academyGraduationSlots(){return 1+Math.floor(myClub().fac.academy/2)+(S.my.man.youth.focus==='fast'?1:0);}
function academyPositionalNeed(p){const c=myClub(),f=FORMS[staff('manager')?.form||'4-4-2'];return Math.max(0,f[p.pos]+1-squadPlayers(c).filter(x=>x.pos===p.pos&&!x.loan&&x.con>0).length);}
function academyProfessionalPath(p,na=age(p),obj=S.my.man.manager.obj){
 const c=myClub(),focus=S.my.man.youth.focus,dl=divLevel(c.div),est=scoutEst(p),pe=scoutPot(p),need=academyPositionalNeed(p);
 if(na<17||(na<19&&est<fringeLevel(p.pos)-(focus==='fast'?3:0)))return false;
 return est>=Math.max(dl-15,fringeLevel(p.pos)-3-(focus==='fast'?2:0)-(hasDoc('academy')?1:0)-Math.min(4,need*2))||(na>=19&&pe>=dl+3&&est>=dl-15&&(need>0||obj==='youth'||c.sq.length<24));
}
function academyPriority(p){const est=scoutEst(p);return est+Math.min(10,Math.max(0,scoutPot(p)-est))*.3+academyPositionalNeed(p)*3+(S.my.man.youth.focus==='fast'?est*.12:0);}
function academyContractCandidates(obj=S.my.man.manager.obj){
 if(S.my.org.reviewYear==null||!staff('youth'))return [];
 return acadPlayers().filter(p=>academyProfessionalPath(p,age(p),obj)).sort((a,b)=>academyPriority(b)-academyPriority(a)).slice(0,Math.max(0,Math.min(academyGraduationSlots(),28-myClub().sq.length)));
}
function youthIntake(reviewYear=S.year-1){
  const my=S.my,c=myClub(),org=my.org,focus=my.man.youth.focus,y=staff('youth');
  const out={grad:[],sch:[],rel:[],blocked:0};const dl=divLevel(c.div);let slots=academyGraduationSlots();
  for(const p of acadPlayers().sort((a,b)=>academyPriority(b)-academyPriority(a))){
    const na=age(p);const est=scoutEst(p),pe=scoutPot(p);
    if(na>=19||(na>=17&&est>=fringeLevel(p.pos)-(focus==='fast'?3:0))){
      const pathway=academyProfessionalPath(p,na);
      const affordable=c.sq.length<28&&playerWages(c)+graduateWage(p)<=my.budget.wage&&discretionaryCash()>=graduateWage(p)*8;
      if(y&&slots>0&&pathway&&affordable){promoteYouth(p);out.grad.push(p);slots--;continue;}
      if(na>=19){if(pathway&&!affordable)out.blocked++;releaseYouth(p,'Released by the academy — '+(!pathway?'no clear senior pathway':!affordable?'no affordable professional place':!y?'leadership vacant':'professional places filled'));out.rel.push(p);continue;}
    }
    if(na===17){ const th=dl-9+(focus==='regional'?1:0)-(hasDoc('academy')?2:0)-(focus==='local'&&p.loc?2:0)-Math.min(2,academyPositionalNeed(p)); if(pe>=th){ phist(p,'Awarded a scholarship'); out.sch.push(p); } else { releaseYouth(p,'Not offered a scholarship at 16'); out.rel.push(p);continue; } }
    if(na<=17&&chance(0.25)){ const d=ri(-6,6); p.pot=clamp(softCap(p.pot+d),p.ab,97); if(d>=4) phist(p,'A growth spurt — coaches are excited'); if(d<=-4) phist(p,'Development has stalled'); }
    p.yTotal=(p.yTotal||0)+(p.yApps||0);p.yTotalGoals=(p.yTotalGoals||0)+(p.yGls||0);p.yLastGain=p.yStartEst==null?null:scoutEst(p)-p.yStartEst;p.yStart=p.ab;p.yStartEst=scoutEst(p);p.yApps=0;p.yGls=0;
  }
  // Do not release senior players merely to force space for academy graduates.
  const R=org.yres; const recs=Object.entries(R).map(([k,r])=>k+' W'+r.w+' D'+r.d+' L'+r.l).join(', ');
  const best=acadPlayers().sort((a,b)=>scoutPot(b)-scoutPot(a))[0];
  inform('youth','Academy report '+seasonLabel(reviewYear),(y?pname(y):'The academy')+': '+(out.grad.length?'Professional contracts for '+out.grad.map(pname).join(', ')+'. ':'No graduates this year. ')+(out.sch.length?out.sch.length+' scholarships awarded. ':'')+(out.rel.length?out.rel.length+' released. ':'')+(out.blocked?out.blocked+' otherwise suitable prospect(s) lacked an affordable senior place. ':'')+(recs?'Results: '+recs+'. ':'')+(org.ycup&&org.ycup.won?'Youth Cup winners! ':'')+(best?'Brightest prospect: '+pname(best)+' ('+age(best)+', '+best.pos+').':''),2);
  for(const p of out.grad) if(p.loc) wire(2,'Local lad '+pname(p)+' turns professional','An academy product signs his first contract.');
  org.yhist.unshift({y:reviewYear,res:recs,grad:out.grad.map(pname),cup:org.ycup&&org.ycup.won?'Winners':org.ycup&&org.ycup.out!=null?CUP_ROUNDS[org.ycup.out]:'—'}); if(org.yhist.length>40) org.yhist.pop();
  org.yres={};delete org.reviewYear;
}
function academyIntake(){
  const org=S.my.org; const gs=groupsOn();if(!gs.length)return;
  const entry=gs[0];
  for(const g of gs){const n=groupPlayers(g.k).length,limit=Math.max(11,Math.round(g.size*(.9+Math.min(1.5,pw('youth','Youth Recruiter'))*.15)));let want=Math.max(0,limit-n);if(g!==entry)want=Math.min(want,Math.max(2,7-n));if(!staff('youth'))want=Math.min(want,2);for(let i=0;i<want;i++)recruitKid(ri(g.min,g===entry?g.min:g.max));}
  org.ycup={round:0,alive:true};
  assignCoaches();
}

/* ---------- medical ---------- */
function medPrev(){ if(!S.my.org) return 1; const f=S.my.man.medical?S.my.man.medical.focus:'prevention'; return clamp(1.12-pw('medical','Sports Scientist')*0.12-(staff('medical')?skillOf('medical')*0.008:0)-pw('manager','Fitness Coach')*0.08-(f==='prevention'?0.08:0)+(f==='availability'?0.06:0),0.5,1.2); }
function medDuration(){ return clamp(1-pw('medical','Club Doctor')*0.3-(S.my.mods.rehab||0),0.5,1); }
function medicalWeekly(){
  const my=S.my, c=myClub(); const f=my.man.medical?my.man.medical.focus:'prevention';
  const inj=squadPlayers(c).filter(p=>p.inj>0); my.org.kpi.injWk=(my.org.kpi.injWk||0)+inj.length;
  const ch=0.1+pw('medical','Physio')*0.22+(f==='recovery'?0.08:f==='availability'?0.15:0)+(my.mods.rehab||0);
  for(const p of inj) if(p.inj>1&&chance(ch)) p.inj--;
  const star=inj.filter(p=>p.inj>=2&&p.inj<=4).sort((a,b)=>b.ab-a.ab)[0];
  if(star&&staff('manager')&&staff('medical')&&star.ab>=avg(squadPlayers(c),p=>p.ab)+3&&!evOnCd('rush')&&chance(0.25)){ queueEvent('rushBack',{pid:star.id}); setCd('rush',12); }
}

/* ---------- operations ---------- */
function opsWeekly(){
  const my=S.my,c=myClub(),org=my.org; const f=my.man.ops?my.man.ops.focus:'maintain'; const head=staff('ops');
  const decay=f==='cheap'?1.4:1;
  for(const k in FAC) if(c.fac[k]>0) org.cond[k]=clamp((org.cond[k]==null?85:org.cond[k])-(0.22+0.12*c.fac[k])*decay*rf(0.5,1.5),0,100);
  let cap=0.15+((head?head.skill*0.5:0)+pw('ops','Groundsman')*10+pw('ops','Maintenance Crew')*12+pw('ops','Stadium Manager')*5)*0.06*(f==='maintain'?1.3:f==='matchday'?0.85:1);
  const ks=Object.keys(FAC).filter(k=>c.fac[k]>0).sort((a,b)=>org.cond[a]-org.cond[b]);
  for(const k of ks){ if(cap<=0) break; const add=Math.min(cap,100-org.cond[k]); org.cond[k]+=add; cap-=add; }
  if((pw('ops','Stadium Manager')>0||orgLvl('ops')>=3)) for(const p of my.projects) if(p.left>1&&chance(0.08+pw('ops','Stadium Manager')*0.12)){ p.left--; if(chance(0.3)) dlog('ops','Construction of '+FAC[p.fac].n+' is ahead of schedule.'); }
  const worst=ks[0];
  if(worst&&org.cond[worst]<35&&!evOnCd('fail')){ queueEvent('facilityFail',{fac:worst}); setCd('fail',16); }
}
function condCapMul(){ const c=S.my.org?S.my.org.cond.stadium:85; return c<50?0.7+c/167:1; }
function pitchBonus(){ if(!S.my.org) return 0; return clamp(pw('ops','Groundsman')*0.8+(S.my.org.cond.stadium-70)/60+(S.my.mods.pitch||0),-0.6,1.2); }
function opsUpkeepMul(){ const f=S.my.man.ops?S.my.man.ops.focus:'maintain'; return f==='cheap'?0.92:1; }

/* ---------- community ---------- */
function communityWeekly(){
  const my=S.my,L=my.org.links; const f=my.man.community?my.man.community.focus:'schools'; const head=staff('community');
  const p=pw('community','Community Coach')*0.45+(head?head.skill*0.03:0)+(my.foundation?0.15:0)+(orgLvl('community')>=1?0.05:0);
  L.schools=clamp(L.schools+p*(f==='schools'?1.4:0.8)-0.06,0,100);
  L.grass=clamp(L.grass+p*(f==='grassroots'?1.4:0.8)-0.06,0,100);
  L.sup=clamp(L.sup+(pw('community','Supporter Liaison')*0.6+p*0.3)*(f==='supporters'?1.4:0.8)-0.06,0,100);
  my.sh.fans+=(L.sup-30)*0.002; my.sh.council+=(L.schools+L.grass-60)*0.0008;
  if(S.week%4===0&&pw('community','Supporter Liaison')>0) addMem(trustP(),1,'Listened to by the club',true);
}

/* ---------- commercial pipeline ---------- */
const PIPEST=['Lead','Talks','Proposal','Signed'];
function commercialWeekly(){
  const my=S.my,c=myClub(),org=my.org; const head=staff('commercial');
  const L=org.links;
  const activeDeals=(my.deals||[]).filter(d=>d.n).length;
  if(S.week%6===0&&org.pipe.length<1+emps('commercial','Sales Executive').length&&activeDeals<2+emps('commercial','Sales Executive').length){
    const local=chance(my.man.commercial.spon==='local'?0.7:0.3+L.schools/300); const town=S.towns[c.town].n;
    const n=local?pick([town+' Glass',town+' Timber',pick(SUR)+' Haulage',pick(SUR)+' Solicitors',town+' Dairies',pick(SUR)+' Printers']):pick(['Orion Tyres','Delta Airways','Northern Rail','Comet Electrical','Atlas Bank','Ridley Beer','Halcyon Foods']);
    const val=Math.round((150+c.rep*c.rep*0.28)*DIVMULT[c.div]*(local?0.7:1.2)*rf(0.7,1.3)/10)*10;
    org.pipe.push({id:uid('sp'),n,local,st:0,prog:0,val});
  }
  const power=3+pw('commercial','Sales Executive')*14+(head?head.skill*0.5:0);
  for(const it of org.pipe.slice().sort((a,b)=>b.st-a.st).slice(0,3)){
    it.prog+=power*rf(0.6,1.4)*(it.local?1.1:0.9);
    if(it.prog<100) continue; it.prog=0; it.st++;
    if(it.st===3){ const ok=rnd()<0.3+my.sh.sponsors/300+c.rep/400; org.pipe=org.pipe.filter(x=>x!==it);
      if(ok){ my.deals=my.deals||[]; my.deals.push({wk:it.val,until:S.t+92,n:it.n}); org.kpi.deals=(org.kpi.deals||0)+1; dlog('commercial','Signed '+it.n+' as a partner: '+money(it.val)+'/wk for two seasons.'); slog('commercial','New partner: '+it.n+' ('+money(it.val)+'/wk).'); if(it.local) idnAdd('community',1); else idnAdd('commerce',1); }
      else dlog('commercial',it.n+' walked away at the final stage.'); }
  }
  for(const d of (my.deals||[])) if(d.until===S.t+2&&d.n&&!org.pipe.some(x=>x.n===d.n)) org.pipe.push({id:uid('sp'),n:d.n,local:true,st:2,prog:30,val:Math.round(d.wk*rf(0.95,1.15)/10)*10,renew:true});
}

/* ---------- finance ---------- */
function financeWeekly(){
  const my=S.my,org=my.org; if(S.week%4!==2) return;
  const f=cashForecast(),proj=f.net; const weeks=proj<0?Math.max(0,Math.floor(my.cash/-proj)):null;
  org.fc={proj:Math.round(proj),weeks,t:S.t};
  const fd=staff('finance');
  if(fd&&weeks!=null&&weeks<14&&!evOnCd('fcwarn')){ setCd('fcwarn',10); const drains=Object.entries(f.out).sort((a,b)=>b[1]-a[1]); inform('finance','Forecast: cash runs out in ~'+weeks+' weeks',pname(fd)+': "On current trends we hit zero in about '+weeks+' weeks. Our biggest costs are '+drains.slice(0,2).map(d=>d[0]+' ('+money(d[1])+'/wk)').join(' and ')+'. '+(my.man.finance.stance==='prudent'?'I strongly advise a hiring freeze and selling before buying.':'We can ride it for a while, but not forever.')+'"',3); dlog('finance','Issued a cash warning: '+weeks+' weeks of runway.'); }
}
function finAppraise(fac){
  const fd=staff('finance'); const c=myClub(); const lvl=c.fac[fac]+1; const cost=projectCost(fac,lvl);
  if(!fd) return 'No finance director to appraise this.';
  const noise=(20-fd.skill)*0.04;
  if(fac==='stadium'){ const add=FAC.stadium.cap[lvl]-facCap(c); const avgAtt=avg(S.my.attHist&&S.my.attHist.length?S.my.attHist:(S.my.attHistPrev||[1000])); const util=avgAtt>=facCap(c)*0.9?0.75:Math.max(0,(avgAtt*1.15-facCap(c))/Math.max(1,add)); const gain=add*clamp(util,0,1)*ticketPrice(c)*18*(1+gauss()*noise); const pb=gain>0?cost/gain:null; return pname(fd)+': '+(pb?'pays for itself in about '+Math.max(1,Math.round(pb))+' season'+(pb>=1.5?'s':'')+' at current crowds.':'we do not fill the ground we have — this will not pay back on gate money.'); }
  if(fac==='shop'||fac==='hospitality') return pname(fd)+': a commercial investment; payback depends on the commercial team and reputation.';
  return pname(fd)+': no direct return — the value is on the pitch'+(fac==='academy'?' and in future transfer fees.':'.');
}

/* ---------- department heads at work ---------- */
function deptStaffing(){
  const my=S.my,org=my.org;
  const freeze=!!staff('finance')&&autonomousCash()<=0;
  for(const k in DEPTS){
    const d=org.d[k]; if(d.lvl<1) { if(d.emp.length) for(const p of emps(k)) releaseEmp(k,p,'Let go when the department closed'); continue; }
    const want=wantedSpecs(k); const have=emps(k);
    if(have.length>want.length){const target={};want.forEach(x=>target[x]=(target[x]||0)+1);const counts={};have.forEach(p=>counts[p.spec]=(counts[p.spec]||0)+1);const w=have.filter(p=>counts[p.spec]>(target[p.spec]||0)).sort((a,b)=>a.skill-b.skill)[0]||have.sort((a,b)=>a.skill-b.skill)[0]; releaseEmp(k,w,'Let go in a restructure at '+myClub().name); dlog(k,pname(w)+' was let go: the department is smaller now.'); continue; }
    if(freeze){ if(have.length<want.length&&S.week%8===1) dlog(k,'Hiring frozen by Finance: no cash above committed construction and operating reserve.'); continue; }
    if(!staff(k)&&k!=='manager'&&d.lvl>=2) continue;
    const counts={}; have.forEach(p=>counts[p.spec]=(counts[p.spec]||0)+1);
    const need={}; want.forEach(s=>need[s]=(need[s]||0)+1);
    const miss=Object.keys(need).find(s=>(counts[s]||0)<need[s]);
    if(miss&&(have.length<want.length)){const estimated=empWage(Math.min(ORGCAP[d.lvl],Math.round(3+(staff(k)?staff(k).skill*.45:3)+my.tier*.8)),d.lvl);if(autonomousCash()>=estimated*8)hireEmp(k,miss);}
  }
}
function empCareers(){
  const my=S.my;
  for(const k in DEPTS) for(const p of emps(k)){
    const a=age(p), cap=ORGCAP[OD(k).lvl];
    if(a<45&&chance(0.4)) p.skill=Math.min(20,p.skill+1); else if(a>58&&chance(0.4)) p.skill=Math.max(1,p.skill-1);
    if(a>=66){ releaseEmp(k,p,'Retired'); dlog(k,pname(p)+' retired.'); continue; }
    if(p.skill>cap+2&&chance(0.35)||(p.traits.includes('Ambitious')&&p.skill>=12&&opinion(p)<20&&chance(0.25))){ const cl=pick(Object.values(S.C).filter(x=>!x.mine&&x.rep>myClub().rep)); if(cl){ releaseEmp(k,p,'Left to become '+p.spec+' at '+cl.name); p.job=k==='manager'&&p.spec==='Assistant Manager'?'manager':k==='dof'&&p.spec==='Scout'&&p.skill>=13?'dof':k==='youth'&&p.skill>=12?'youth':null; dlog(k,pname(p)+' left for a bigger job at '+cl.name+'.'); } continue; }
    p.wage=Math.max(p.wage,empWage(p.skill,OD(k).lvl));
  }
}
function setDeptLevel(k,lvl){
  const my=S.my, d=OD(k), old=d.lvl; lvl=clamp(lvl,0,4); if(lvl===old) return 'No change.';
  if(lvl>old){ if(my.tier<ORGTIER[lvl]) return 'The club must be bigger first ('+TIERS[ORGTIER[lvl]].n+').'; const cost=sum(ORGSETUP.slice(old+1,lvl+1)); if(discretionaryCash()<cost) return 'The club cannot afford the setup cost ('+money(cost)+').'; book('Organisation',-cost); }
  d.lvl=lvl;
  for(const p of emps(k)) p.wage=empWage(p.skill,lvl);
  if(NEWROLES.includes(k)&&lvl>=1&&!my.man[k]) { my.man[k]={focus:PHIL[k].opts[0]}; my.auto[k]='free'; my.hc[k]=1; if(!(k in my.staff)) my.staff[k]=null; }
  if(NEWROLES.includes(k)&&lvl===0&&staff(k)){ vacate(k); }
  const s=staff(k); if(s) addMem(s,lvl>old?8:-10,lvl>old?'Department upgraded':'Department downgraded');
  dlog(k,'The department is now: '+ORGLV[lvl]+'.'); addTimeline(DEPTS[k].n+' department: '+ORGLV[old]+' → '+ORGLV[lvl]+'.');
  if(lvl>=3&&old<3) thread('org_'+k,'Building the '+DEPTS[k].n+' department','Became a professional department.');
  return DEPTS[k].n+': '+ORGLV[lvl]+'.';
}
function deptRequests(){
  const my=S.my;
  for(const k in DEPTS){ const d=OD(k), s=staff(k); if(!s||d.lvl>=4||d.req===S.year) continue; if(my.tier<ORGTIER[d.lvl+1]) continue;
    const why=deptProblem(k); const keen=s.traits.includes('Ambitious')||s.traits.includes('Visionary')||s.traits.includes('Diligent');
    if(!why&&!keen) continue; if(!chance(why?0.5:0.25)) continue;
    d.req=S.year; queueEvent('deptRequest',{k,level:d.lvl+1,head:s.id,why:why||'"I believe we can do far more with a proper structure."'}); return;
  }
}
function deptProblem(k){
  const my=S.my,org=my.org,c=myClub();
  if(k==='medical'&&(org.kpi.injWk||0)>S.week*1.6) return 'Injuries have cost us '+org.kpi.injWk+' player-weeks this season.';
  if(k==='dof'&&Object.keys(org.rep).length<30) return 'We only know '+Object.keys(org.rep).length+' players outside the club well enough to sign them.';
  if(k==='ops'&&Math.min(...Object.keys(FAC).filter(f=>c.fac[f]>0).map(f=>org.cond[f]))<55) return 'Our facilities are falling into disrepair.';
  if(k==='youth'&&groupsOn().length>0&&acadPlayers().length<8) return 'The academy is too thin to produce players.';
  if(k==='community'&&org.links.schools<20) return 'We barely exist in local schools.';
  if(k==='commercial'&&org.pipe.length<1) return 'We have no sponsors in the pipeline.';
  return null;
}
function captainCheck(){
  const my=S.my,c=myClub(); const xi=xiList(pickXI(c)); if(!xi.length) return;
  const cap=xi.slice().sort((a,b)=>((b.pers==='Leader'?30:0)+b.ca/8+age(b)*0.5+(b.pers==='Professional'?5:0))-((a.pers==='Leader'?30:0)+a.ca/8+age(a)*0.5+(a.pers==='Professional'?5:0)))[0];
  if(cap&&my.org.captain!==cap.id){ const old=S.PL[my.org.captain]; my.org.captain=cap.id; phist(cap,'Named club captain'); slog('manager',pname(cap)+' is the new club captain'+(old&&old.club===my.club?', taking the armband from '+pname(old):'')+'.'); if(cap.yth) { wire(2,'Academy graduate '+pname(cap)+' named captain','From the youth team to the armband.'); addTimeline(pname(cap)+', an academy graduate, became club captain.'); } }
}
function matchJourneys(){
  const m=S.lastMatch, my=S.my; if(!m||!m.ev) return; const home=m.h===my.club; const opp=S.C[home?m.a:m.h];
  for(const pid of m.lineups[home?'h':'a']){ const p=S.PL[pid]; if(p&&p.ca===1){ phist(p,'First-team debut against '+opp.name); if(p.yth){ wire(2,'Debut for academy product '+pname(p),'Aged '+age(p)+', against '+opp.name+'.'); dlog('youth',pname(p)+' made his first-team debut.'); } } }
}
function loanFit(p,to){
 const m=S.P[to.mgr],f=FORMS[m?.form||'4-4-2'],ps=squadPlayers(to).filter(x=>x.pos===p.pos&&!x.loan).sort((a,b)=>b.ab-a.ab);
 const cutoff=ps[Math.max(0,f[p.pos]-1)]?.ab||20;
 return clamp(.55+(p.ab-cutoff)*.045,.15,.9);
}
function loanWindow(){
 const c=myClub();if(c.fac.academy>=4||!staff('dof')||!staff('youth'))return;
 const xi=new Set(xiList(pickXI(c)).map(p=>p.id)),f=FORMS[staff('manager')?.form||'4-4-2'];
 const candidates=squadPlayers(c).filter(p=>age(p)>=17&&age(p)<=21&&!xi.has(p.id)&&!p.loan&&p.flag!=='keep'&&p.flag!=='list'&&p.ab<fringeLevel(p.pos)).sort((a,b)=>scoutPot(b)-scoutPot(a));
 let count=0;
 for(const p of candidates){if(count>=2||squadPlayers(c).filter(x=>x.loan).length>=3)break;if(squadPlayers(c).filter(x=>x.pos===p.pos&&!x.loan).length<=f[p.pos]+1)continue;
 const choices=Object.values(S.C).filter(x=>!x.mine&&x.div>=c.div&&loanFit(p,x)>=.4).sort((a,b)=>(loanFit(p,b)*8+b.fac.training)-(loanFit(p,a)*8+a.fac.training));
 const to=choices[0];if(!to)continue;p.loan=to.id;count++;phist(p,'Loaned to '+to.name+' for experience');dlog('youth',pname(p)+' goes on loan to '+to.name+'; estimated playing opportunity '+Math.round(loanFit(p,to)*100)+'%.');
 }
}

/* ---------- weekly / seasonal ---------- */
function orgWeekly(){
  const my=S.my; if(!my.org) return;
  const s=SCHED[S.week];
  scoutWeekly(); medicalWeekly(); opsWeekly(); communityWeekly(); commercialWeekly(); financeWeekly();
  if(s.t==='league') youthMatchday(); if(s.t==='cup') youthCupRound(s.r);
  if(S.week%4===1){deptStaffing();assignCoaches();}
  if(S.week%4===0) acadDevelop();
  if(S.week===10||S.week===30) deptRequests();
  if(S.week===3||S.week===27) loanWindow();
  matchJourneys(); if(S.week%2===0) captainCheck();
  const w=orgWages(); if(w) book('Department staff',-w);
}
function orgSeasonEnd(){
  const my=S.my,org=my.org,c=myClub(); if(!org) return;
  const k=org.kpi; const rep=Object.keys(org.rep).length;
  const sum1={manager:'Finished '+my.lastObj.pos+ord(my.lastObj.pos)+' in '+DIVN[my.lastObj.div],dof:rep+' players on file; '+(k.sign||0)+' signings',youth:(k.grad||0)+' graduates; '+acadPlayers().length+' in the academy',medical:(k.injWk||0)+' player-weeks lost to injury',commercial:(k.deals||0)+' new partners signed',finance:'Season result '+money(sum(Object.values(my.fin))),ops:'Average facility condition '+Math.round(avg(Object.keys(FAC).filter(f=>c.fac[f]>0),f=>org.cond[f])),community:'Schools '+Math.round(org.links.schools)+', grassroots '+Math.round(org.links.grass)+', supporters '+Math.round(org.links.sup)};
  for(const d in DEPTS){ org.d[d].hist.unshift({y:S.year,lvl:org.d[d].lvl,head:staff(d)?pname(staff(d)):'—',staff:emps(d).length,t:sum1[d]}); if(org.d[d].hist.length>30) org.d[d].hist.pop(); }
  for(const s of emps('dof','Scout')){ if((s.miss||0)>(s.hits||0)+2&&staff('dof')&&chance(0.5)){ releaseEmp('dof',s,'Released after a run of poor recommendations'); dlog('dof',pname(staff('dof'))+' let '+pname(s)+' go after too many bad calls.'); } }
  empCareers();
  org.kpi={};
}
function orgSeasonStart(){ if(!S.my.org||S.my.org.reviewYear!=null)return; academyIntake(); }

/* ---------- initialisation & migration ---------- */
function initOrg(){
  const my=S.my, c=myClub();
  my.org={d:{},rep:{},acad:[],alumni:[],coach:{},yres:{},yhist:[],ycup:{round:0,alive:true},pipe:[],cond:{},links:{schools:my.idn.community>=15?20:8,grass:my.idn.community>=15?18:6,sup:15},kpi:{},captain:null,fc:null};
  for(const k in DEPTS){ const hc=my.hc&&my.hc[k]||1; my.org.d[k]={lvl:k==='manager'?Math.max(2,hc):NEWROLES.includes(k)?(k==='ops'?1:k==='community'&&my.idn.community>=15?1:k==='medical'?1:0):Math.max(1,hc),emp:[],log:[],hist:[],req:0}; }
  for(const k of NEWROLES) if(my.org.d[k].lvl>=1){ my.man[k]={focus:PHIL[k].opts[0]}; my.auto[k]='free'; my.hc[k]=1; my.staff[k]=my.staff[k]||null; }
  for(const k in FAC) my.org.cond[k]=85;
  for(const k in DEPTS) for(const s of wantedSpecs(k)) hireEmp(k,s,true);
  // seed the academy with existing youth age groups
  for(const g of groupsOn()){ const n=Math.round(g.size*0.7); for(let i=0;i<n;i++) recruitKid(ri(g.min,g.max),true); }
  assignCoaches();
  for(let i=0;i<6;i++) scoutWeekly();
  for(const k in DEPTS) dlog(k,'Department records begin.');
}
const _migrate2=migrate;
migrate=function(){ _migrate2(); if(S.my&&!S.my.org) initOrg(); if(S.my){ S.my.org.kpi=S.my.org.kpi||{}; } S.ver=3; };

/* ---------- integration wrappers ---------- */
(function(){
  const _hc=hireCandidates;
  hireCandidates=function(role){ const ids=_hc(role); if(S.my.org&&OD(role)){ const lvl=OD(role).lvl; if(NEWROLES.includes(role)&&lvl<3) for(const id of ids){ const p=S.P[id]; if(p&&!p._scaled){ p.wage=Math.round(p.wage*Math.max(0.3,ORGWAGE[lvl])/10)*10; p._scaled=1; } }
    const inside=emps(role).filter(p=>p.skill>=4).sort((a,b)=>b.skill-a.skill)[0]; if(inside&&!ids.includes(inside.id)){ ids[2]=inside.id; inside.internal=true; } } return ids; };
  const _will=willingStaff;
  willingStaff=function(p){ if(p.role==='emp'&&p.club===S.my.club) return opinion(p)>-20; return _will(p); };
  const _app=appointStaff;
  appointStaff=function(role,pid){ const p=S.P[pid]; if(S.my.org&&p&&p.role==='emp'){ for(const k in DEPTS){ const d=OD(k); if(d.emp.includes(pid)){ d.emp=d.emp.filter(x=>x!==pid); dlog(k,pname(p)+' was promoted to '+ROLEN[role]+'.'); } } phist(p,'Promoted to '+ROLEN[role]); p.wage=Math.max(p.wage,Math.round(staffWage(p.skill,role)*(NEWROLES.includes(role)&&OD(role).lvl<3?Math.max(0.3,ORGWAGE[OD(role).lvl]):1)/10)*10); addMem(p,15,'Promoted from within'); }
    _app(role,pid); };
  const _fin=deepSeasonEnd;
  deepSeasonEnd=function(s){ _fin(s); orgSeasonEnd(); };
  const _start=deepSeasonStart;
  deepSeasonStart=function(){ _start(); orgSeasonStart(); };
})();

/* ---------- organisational dilemmas ---------- */
Object.assign(EV,{
 deptRequest:{make:c=>{ const k=c.k, d=OD(k), s=staff(k); if(!s||d.lvl>=4) return null; const nl=c.level||d.lvl+1; const cost=ORGSETUP[nl]; const addW=sum(DEPTS[k].order.slice(0,ORGMAX[nl]),()=>empWage(9+nl*2,nl))-orgWagesDept(k); const fd=staff('finance'); const fdOk=autonomousCash()>=cost+Math.max(0,addW)*8;
   return {from:s.id,dept:k,title:DEPTS[k].n+': a case for '+ORGLV[nl].toLowerCase()+' status',body:pname(s)+': '+c.why+' "Make us a '+ORGLV[nl].toLowerCase()+' department and I will build it properly." Setup '+money(cost)+', about '+money(Math.max(0,addW))+'/wk more in wages.'+(fd&&k!=='finance'?(fdOk?' The Finance Director has no objection.':' The Finance Director warns we cannot afford it.'):''),choices:[{t:'Approve',tip:'Department grows'},{t:'Not this season',tip:pname(s)+' will be disappointed'}],def:1,exp:3}; },
  fx:(i,c)=>{ const s=staff(c.k); if(i===0){const d=OD(c.k),nl=c.level||d.lvl+1;if(!s||(c.head&&s.id!==c.head)||nl!==d.lvl+1||nl>4)return 'Circumstances changed; no expansion authorised.';const r=setDeptLevel(c.k,nl);if(d.lvl===nl)addMem(s,6,'Backed my plans for the department');return r;} if(s) addMem(s,s.traits.includes('Proud')?-10:-5,'Refused to invest in my department'); return 'Request declined.'; }},
 rushBack:{make:c=>{ const p=S.PL[c.pid]; const m=staff('manager'), d=staff('medical'); if(!p||!m||!d||p.inj<=0) return null; return {from:m.id,dept:'manager',title:'Rush '+p.ln+' back?',body:pname(m)+' wants '+pname(p)+' available now. '+pname(d)+' says he needs '+p.inj+' more week'+(p.inj>1?'s':'')+': "Play him now and we could lose him for months."',choices:[{t:'Back the manager — he plays',tip:'Available now; real risk of a worse injury'},{t:'Back the medical team',tip:'He returns when ready'},{t:'Let them sort it out',tip:'Medical priority decides'}],def:2}; },
  fx:(i,c)=>{ const p=S.PL[c.pid], m=staff('manager'), d=staff('medical'); if(!p) return ''; const f=S.my.man.medical?S.my.man.medical.focus:'prevention'; if(i===2) i=f==='availability'?0:1;
   if(i===0){ p.inj=0; if(d) addMem(d,-8,'Overruled on a medical decision'); if(m) addMem(m,4,'Backed me'); if(chance(0.35)){ p.reinj=1; } dlog('medical',pname(p)+' was rushed back against medical advice.'); return 'He is in the squad.'; }
   if(m) addMem(m,-4,'Kept my player out'); if(d) addMem(d,5,'Trusted the medical team'); return 'He stays in rehab.'; }},
 facilityFail:{make:c=>{ const f=c.fac; const cost=Math.round(FAC[f].cost[Math.max(1,myClub().fac[f])]*0.06+5000); c.cost=cost; return {from:S.my.staff.ops||S.my.staff.finance,dept:'ops',title:FAC[f].n+' in disrepair',body:(f==='stadium'?'A safety inspector has restricted parts of the ground. ':f==='training'?'The training pitches are a bog and the gym equipment is broken. ':'Leaking roofs, broken equipment. ')+'Emergency repairs would cost '+money(cost)+'.',choices:[{t:'Pay for emergency repairs',tip:'Condition restored'},{t:'Patch it up later',tip:'Effects continue'}],def:0}; },
  fx:(i,c)=>{ if(i===0){ book('Repairs',-c.cost); S.my.org.cond[c.fac]=Math.max(S.my.org.cond[c.fac],75); return 'Repairs done.'; } fans(c.fac==='stadium'?-3:0); return 'It will have to wait.'; }}
});
function orgWagesDept(k){ return sum(emps(k),p=>p.wage); }
