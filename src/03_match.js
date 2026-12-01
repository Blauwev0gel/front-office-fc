/* ================= SEASON SETUP & MATCH ENGINE ================= */
function roundRobin(ids){
  const a=shuffle(ids.slice()), n=a.length, rounds=[];
  for(let r=0;r<n-1;r++){ const m=[]; for(let i=0;i<n/2;i++){ const h=a[i],w=a[n-1-i]; m.push((r+i)%2===0?[h,w]:[w,h]); } rounds.push(m); a.splice(1,0,a.pop()); }
  return rounds.concat(rounds.map(rd=>rd.map(([h,w])=>[w,h])));
}
function setupSeason(){
  for(const L of S.L){ L.fix=roundRobin(L.clubs); L.res=[]; L.tab={}; for(const id of L.clubs) L.tab[id]={p:0,w:0,d:0,l:0,gf:0,ga:0,pts:0}; }
  const all=shuffle(S.L.flatMap(L=>L.clubs));
  S.cup={round:0,ties:[],log:[],alive:all,winner:null};
  cupDraw();
  for(const c of Object.values(S.C)) c.form=[];
  for(const p of Object.values(S.PL)){ p.sApps=0; p.sGls=0; }
}
function cupDraw(){ const a=shuffle(S.cup.alive.slice()); S.cup.ties=[]; for(let i=0;i<a.length;i+=2) S.cup.ties.push([a[i],a[i+1]]); }
function sortedTable(d){
  const L=S.L[d];
  return L.clubs.slice().sort((a,b)=>{ const A=L.tab[a],B=L.tab[b]; return B.pts-A.pts||(B.gf-B.ga)-(A.gf-A.ga)||B.gf-A.gf||S.C[b].rep-S.C[a].rep; });
}
function leaguePos(cid){ const c=S.C[cid]; return sortedTable(c.div).indexOf(cid)+1; }

/* ---- team selection: done by the manager, never by the chairman ---- */
function pickXI(c){
  const m=S.P[c.mgr]; const f=FORMS[(m&&m.form)||'4-4-2'];
  const youthBias=c.mine&&(S.my.man.manager.obj==='youth'||planHas('pathway'));
  const pool=squadPlayers(c).filter(p=>p.inj<=0&&!p.loan);
  const score=p=>p.ab+(p.mor-60)/12+p.form+(youthBias&&age(p)<=21?(m&&m.phil==='youth'?6:3):0)+(m&&m.phil==='youth'&&age(p)<=21?1.5:0);
  const used=new Set(), xi={GK:[],DF:[],MF:[],FW:[]};
  for(const pos of POS){ const c2=pool.filter(p=>p.pos===pos).sort((a,b)=>score(b)-score(a)); for(const p of c2){ if(xi[pos].length>=f[pos]) break; xi[pos].push(p); used.add(p.id);} }
  for(const pos of POS){ while(xi[pos].length<f[pos]){ const rest=pool.filter(p=>!used.has(p.id)).sort((a,b)=>score(b)-score(a)); if(!rest.length) break; const p=rest[0]; used.add(p.id); xi[pos].push({...p,_oop:true,ab:p.ab-12,real:p}); } }
  return xi;
}
function xiList(xi){ return POS.flatMap(pos=>xi[pos].map(p=>p.real||p)); }
function teamRating(c,xi){
  xi=xi||pickXI(c);
  const a=(pos)=>xi[pos].length?avg(xi[pos],p=>p.ab):25;
  const gk=a('GK'),df=a('DF'),mf=a('MF'),fw=a('FW');
  const m=S.P[c.mgr];
  const all=xiList(xi);
  let mods=(avg(all,p=>p.mor)-60)/9 + ((m?m.skill:3)-10)*0.85 + (c.coh-60)/14 + avg(all,p=>p.form)*0.6;
  mods-=squadFinancialStress(c)*2.5;
  if(c.mine){ mods+=effectiveProject('manager','str')+(S.my.dossier||0); if(S.my.dressing) mods+=S.my.dressingFx||0; }
  const style=m?m.style:'balanced';
  let att=0.6*fw+0.4*mf, def=0.5*df+0.3*gk+0.2*mf;
  if(style==='attacking'){ att+=2; def-=1.5; } else if(style==='defensive'){ att-=1.5; def+=2; }
  if(xi.FW.length===3){ att+=1; def-=0.8; } if(xi.DF.length===5){ def+=1.2; att-=1; }
  return {att,def,mods,overall:(att+def)/2+mods, xi};
}
function poisson(l){ const L=Math.exp(-l); let k=0,p=1; do{ k++; p*=rnd(); }while(p>L&&k<12); return k-1; }
function pickScorer(xi){
  const all=POS.flatMap(pos=>xi[pos]).map(p=>p.real||p);
  return wpick(all,p=>({GK:0.02,DF:0.6,MF:2,FW:4.5}[p.pos])*(1+(p.ab-40)/80)*(p.pers==='Flair'?1.2:1));
}
const C_GOAL=['%P fires low into the corner!','%P rises highest and heads home!','%P slots it past the keeper!','A thunderbolt from %P!','%P pounces on a loose ball — GOAL!','%P curls a beauty into the top corner!','%P taps in from close range!','Penalty! %P sends the keeper the wrong way!'];
const C_CHANCE=['%P drives just wide.','Great save to deny %P!','%P hits the post!','%P scuffs it from six yards.','%P\'s header is cleared off the line.','%P blasts over the bar.'];
const C_MISC=['A crunching tackle from %P. The crowd roar.','%P goes into the book for a cynical foul.','%P is down injured... but plays on.','Lovely footwork from %P.','%P wins a corner after a lung-bursting run.'];
function simMatch(hid,aid,o={}){
  const H=S.C[hid],A=S.C[aid];
  const rh=teamRating(H), ra=teamRating(A);
  const homeAdv=o.neutral?0:2.6+(H.mine&&S.my.sh.fans>75?0.8:0)+(H.mine?pitchBonus():0);
  const derby=H.rival===aid||A.rival===hid;
  let lh=1.35*Math.exp(((rh.att-ra.def)+(rh.mods-ra.mods)+homeAdv)*0.055);
  let la=1.35*Math.exp(((ra.att-rh.def)+(ra.mods-rh.mods)-homeAdv)*0.055);
  lh=clamp(lh,0.2,4.5); la=clamp(la,0.2,4.5);
  let hg=poisson(lh), ag=poisson(la);
  const ev=[]; const goals=[];
  for(let i=0;i<hg;i++){ const p=pickScorer(rh.xi); goals.push({m:ri(1,90),side:'h',p}); }
  for(let i=0;i<ag;i++){ const p=pickScorer(ra.xi); goals.push({m:ri(1,90),side:'a',p}); }
  goals.sort((a,b)=>a.m-b.m);
  for(const g of goals){ g.p.gls++; g.p.sGls++; if(S.C[g.p.club]&&S.C[g.p.club].mine) g.p.cg++; }
  let pens=null;
  if(o.ko&&hg===ag){ const ph=ri(2,5),pa=ph+(chance(0.5+(rh.overall-ra.overall)*0.01)?-1:1); pens=[ph,Math.max(0,pa)]; if(pens[0]===pens[1]) pens[0]++; }
  const xh=xiList(rh.xi), xa=xiList(ra.xi);
  for(const p of xh.concat(xa)){ p.apps++; p.sApps++; if(S.C[p.club]&&S.C[p.club].mine){ p.ca++; } }
  // morale / form / injury
  const res=hg>ag?1:hg<ag?-1:(pens?(pens[0]>pens[1]?1:-1):0);
  for(const [team,sgn,club] of [[xh,res,H],[xa,-res,A]]){
    for(const p of team){
      p.mor=clamp(p.mor+sgn*5+ri(-2,2),5,100); p.form=clamp(p.form*0.6+sgn*0.6+gauss()*0.6,-3,3);
      const prevention=1-.32*facilityGain(club.fac.medical)*facilityCondition(club,'medical'); const training=1-.14*facilityGain(Math.max(0,club.fac.training-1))*facilityCondition(club,'training');
      const injP=0.012*prevention*training*(club.mine?(1+(S.my.mods.inj-1)*projectUtilisation('medical'))*medPrev()*(p.reinj?4:1):1); if(p.reinj) p.reinj=0;
      if(chance(injP)){ p.inj=ri(1,8)*(1-.24*facilityGain(club.fac.medical)*facilityCondition(club,'medical'))*(club.mine?medDuration():1)|0||1; if(club.mine) S.my.injNews=(S.my.injNews||[]).concat(p.id); }
    }
  }
  if(H.mine||A.mine){
    const mineSide=H.mine?'h':'a';
    const names={h:xh,a:xa};
    ev.push({m:0,t:'ko',txt:'Kick-off at '+(H.mine&&S.my.stadName?S.my.stadName:S.towns[H.town].n)+'!'});
    const misc=ri(7,11);
    for(let i=0;i<misc;i++){ const side=chance(lh/(lh+la))?'h':'a'; const p=pick(names[side]); const tpl=chance(0.6)?pick(C_CHANCE):pick(C_MISC); ev.push({m:ri(2,89),t:'misc',side,txt:tpl.replace('%P',p.ln)}); }
    let sh=0,sa=0;
    for(const g of goals){ if(g.side==='h') sh++; else sa++; ev.push({m:g.m,t:'goal',side:g.side,txt:pick(C_GOAL).replace('%P',g.p.fn+' '+g.p.ln)+(g.p.ex&&g.p.ex.includes(g.side==='h'?aid:hid)?' Against his old club!':''),score:[sh,sa],pid:g.p.id}); }
    ev.push({m:45,t:'ht',txt:'Half-time.'});
    ev.sort((a,b)=>a.m-b.m||(a.t==='ht'?1:-1));
    ev.push({m:90,t:'ft',txt:'Full-time!'});
    if(pens) ev.push({m:120,t:'pens',txt:'Penalty shoot-out: '+pens[0]+'–'+pens[1]+'!'});
    return {h:hid,a:aid,hg,ag,pens,derby,ev,lineups:{h:xh.map(p=>p.id),a:xa.map(p=>p.id)},rating:{h:rh.overall,a:ra.overall},xg:[lh,la],mineSide};
  }
  return {h:hid,a:aid,hg,ag,pens,derby};
}
function applyTable(L,r){
  const th=L.tab[r.h],ta=L.tab[r.a];
  th.p++;ta.p++;th.gf+=r.hg;th.ga+=r.ag;ta.gf+=r.ag;ta.ga+=r.hg;
  if(r.hg>r.ag){th.w++;th.pts+=3;ta.l++;} else if(r.hg<r.ag){ta.w++;ta.pts+=3;th.l++;} else {th.d++;ta.d++;th.pts++;ta.pts++;}
}
function pushForm(c,res){ c.form.push(res); if(c.form.length>6) c.form.shift(); }
function resLetter(r,cid){ const mine=r.h===cid; const gf=mine?r.hg:r.ag, ga=mine?r.ag:r.hg; if(gf>ga) return 'W'; if(gf<ga) return 'L'; if(r.pens){ const w=(r.pens[0]>r.pens[1])===mine; return w?'W':'L'; } return 'D'; }
function myFixtures(){
  const c=myClub(); const out=[];
  for(let w=1;w<=SEASON_WEEKS;w++){ const s=SCHED[w]; if(s.t==='league'){ const L=S.L[c.div]; const f=L.fix[s.r].find(m=>m[0]===c.id||m[1]===c.id); const res=L.res[s.r]&&L.res[s.r].find(m=>m.h===c.id||m.a===c.id); if(f) out.push({w,comp:'L',h:f[0],a:f[1],res}); }
    else if(s.t==='cup'){ const lg=S.cup.log[s.r]; const r=lg&&lg.find(m=>m.h===c.id||m.a===c.id); if(r) out.push({w,comp:'C',h:r.h,a:r.a,res:r}); else if(s.r===S.cup.round&&S.cup.alive.includes(c.id)){ const t=S.cup.ties.find(t=>t.includes(c.id)); if(t) out.push({w,comp:'C',h:t[0],a:t[1],res:null}); } } }
  return out;
}
function nextMatch(){ return myFixtures().find(f=>!f.res&&f.w>=S.week); }
