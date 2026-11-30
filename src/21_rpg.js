/* ================= NORTHMARCH VI: THE CHAIRMAN AS A CHARACTER ================= */
/* ---------- experience & perks ---------- */
const PERKS={
 biz:[[['bargainer','Hard Bargainer','Transfer fees −6%, wage demands −4%.'],['oldmoney','Old Money','Family businesses earn 15% more.']],
      [['dealmaker','Dealmaker','Investors pay 15% more; shirt deals +10%.'],['frugal','Frugal','Club upkeep −8%, household costs −25%.']],
      [['magnate','Magnate','Businesses can grow to level 4 and earn 10% more.'],['financier','Financier','Bank loans 2% cheaper.']]],
 cha:[[['silver','Silver Tongue','Personal pursuits +8% success.'],['touchline','Touchline Presence','Team talks are 50% stronger.']],
      [['people','One of Us','Supporters warm to you every week.'],['statesman','Statesman','Directors lean your way in votes.']],
      [['icon','Living Legend','One extra personal pursuit at a time.'],['mentorp','Born Teacher','Mentoring your heir teaches twice as much; staff like you more.']]],
 cun:[[['spy','Spymaster','Digging up dirt is faster and safer.'],['networker','Networker','Box guests owe you favours more often.']],
      [['kingmaker','Kingmaker','Extra weight in council and mayoral elections.'],['leverage','Velvet Glove','Using leverage often keeps it.']],
      [['puppet','Puppet Master','Raiders struggle; your legitimacy grows faster.'],['fixer','Fixer','Old scandals fade twice as fast.']]],
 foot:[[['eye','Eye for Talent','Your scouting requests are far more thorough.'],['tactician','Tactician','Opposition dossiers are 50% stronger.']],
      [['patronf','Academy Patron','Better children join the academy.'],['networkf','Football Network','Players are keener to join your club.']],
      [['legend','Football Man','Fans and staff respect your judgement; better managers apply.'],['director','Hands-on Director','Transfer talks collapse less often.']]]
};
const XPT=[60,180,400];
function hasPerk(k){ const o=S&&S.my&&owner(); return !!o&&(o.perks||[]).includes(k); }
function gainXP(sk,v,why){
  const o=owner(); if(!o||!o.sk) return; o.xp=o.xp||{biz:0,cha:0,cun:0,foot:0}; o.perks=o.perks||[];
  o.xp[sk]=(o.xp[sk]||0)+v;
  const tier=PERKS[sk].filter(t=>t.some(p=>o.perks.includes(p[0]))).length;
  if(tier<3&&o.xp[sk]>=XPT[tier]&&!S.my.inbox.some(m=>!m.done&&m.tpl==='perkChoice'&&m.ctx.sk===sk)){ queueEvent('perkChoice',{sk,tier}); o.sk[sk]=clamp(o.sk[sk]+1,0,20); }
}
function xpInfo(o,sk){ const x=(o.xp||{})[sk]||0; const tier=PERKS[sk].filter(t=>t.some(p=>(o.perks||[]).includes(p[0]))).length; const lo=tier?XPT[tier-1]:0, hi=XPT[tier]||XPT[2]; return {x,tier,pct:tier>=3?1:clamp((x-lo)/(hi-lo),0,1)}; }

/* ---------- stress ---------- */
function stress(v,why){ const o=owner(); if(!o) return; let m=1; if(o.traits.includes('Calm')) m=0.6; if(o.traits.includes('Temperamental')) m=1.3; o.stress=clamp((o.stress||10)+(v>0?v*m:v),0,100); }
function stressWeekly(){
  const my=S.my,o=owner(),c=myClub(); if(!o) return;
  const m=S.lastMatch; if(m&&m.ev){ const home=m.h===my.club; const gf=home?m.hg:m.ag, ga=home?m.ag:m.hg; stress(gf<ga?1.5:gf>ga?-1:0); }
  if(my.cash<0) stress(1.5); if(my.admin) stress(2); if(my.raider) stress(0.8);
  if(my.agenda.length>=agendaSlots()) stress(0.4);
  if(pendingDecisions().length>=4) stress(0.5);
  stress(my.lifestyle==='lavish'?-0.9:my.lifestyle==='modest'?-0.2:-0.5);
  if(o.stress>=70&&S.week%2===0) o.hp=clamp(o.hp-0.4,0,100);
  if(o.stress>=85&&!evOnCd('breakdown')&&chance(0.1)){ setCd('breakdown',20); queueEvent('breakdown',{}); }
  if(hasPerk('fixer')) my.secrets=Math.max(0,my.secrets-0.03);
  if(hasPerk('people')) my.sh.fans=clamp(my.sh.fans+0.06,0,100);
  if(hasPerk('legend')) my.sh.fans=clamp(my.sh.fans+0.03,0,100);
}

/* ---------- traits earned through life ---------- */
Object.assign(TRAITS,{Ruthless:'Sacks people who fail. Directors approve; staff fear it.',Beloved:'Adored by the terraces.',Builder:'Leaves bricks and mortar behind.',Patron:'Gives back to the town.',Scandalous:'Trails gossip wherever they go.',Drunkard:'Finds comfort in the bottle.',Wrathful:'Has a terrible temper.',Shrewd:'Never overpays, never forgets a number.'});
function earnTrait(t,why){ const o=owner(); if(!o||o.traits.includes(t)) return; o.traits.push(t); phist(o,'Became known as '+t.toLowerCase()+': '+why); pushInbox({id:uid('m'),kind:'info',from:o.id,title:'New trait: '+t,body:TRAITS[t]+' ('+why+')',t:S.t,y:S.year,w:S.week,read:false,done:true,pri:3}); addTimeline(pname(o)+' became '+t.toLowerCase()+'.'); }
function traitChecks(){
  const my=S.my,o=owner(); if(!o) return;
  if((o.sacked||0)>=3) earnTrait('Ruthless','three dismissals');
  if(my.secrets>=3) earnTrait('Scandalous','too many secrets');
  if(my.sh.fans>=88) earnTrait('Beloved','the supporters adore the chairman');
  if(myClub().fac.stadium>=5&&(o.built||0)>=2) earnTrait('Builder','raised a great stadium');
  if((o.foundW||0)>=92) earnTrait('Patron','two seasons of the Foundation');
  if((o.deals||0)>=6) earnTrait('Shrewd','a string of good deals');
}

/* ---------- business: harder, riskier, taxed ---------- */
const BIZTAX=0.25;
function bizIncome(b){
  const m=b.mgr&&S.P[b.mgr]&&S.P[b.mgr].alive?S.P[b.mgr]:null; const o=owner();
  const mgmt=m?0.85+m.sk.biz*0.02:0.55+(o?o.sk.biz:8)*0.015;
  const econ=1+((S.econ||1)-1)*3;
  const lvl=1+(b.lvl-1)*0.5;
  const shock=b.shock&&b.shock.until>S.t?b.shock.v:1;
  let v=BIZ[b.type].inc*0.8*lvl*econ*mgmt*shock*(hasPerk('oldmoney')?1.15:1)*(hasPerk('magnate')?1.1:1);
  return Math.round(v*(1-BIZTAX));
}
function bizUpgradeCost(b){ return Math.round(BIZ[b.type].price*0.9*b.lvl); }
function bizValue(b){ return Math.round(BIZ[b.type].price*(0.6+0.35*(b.lvl-1))*(S.econ||1)); }
function householdCost(){ const my=S.my; const base={modest:900,comfortable:2000,lavish:6000}[my.lifestyle]; const adults=familyIds().map(id=>S.P[id]).filter(p=>p&&age(p)>=18&&!p.defected).length; const per={modest:250,comfortable:600,lavish:1400}[my.lifestyle]; return Math.round((base+adults*per+Math.max(0,my.wealth)*0.0002)*(hasPerk('frugal')?0.75:1)); }
function bizWeekly(){
  const my=S.my;
  for(const b of my.biz){ if(chance(0.006)){ const bad=chance(0.65); b.shock={v:bad?rf(0.1,0.5):rf(1.4,1.9),until:S.t+ri(4,10)}; inform(null,(bad?'Trouble at ':'Boom at ')+b.name,bad?pick(['A fire closed the premises.','A key contract was lost.','Suppliers went bust.','The local economy hit the business hard.']):pick(['A big contract came in.','Trade is booming.','A rival closed down.']),2); } }
  if(S.week%46===0) for(const b of my.biz) if(b.lvl>1&&chance(0.15)){ b.lvl--; inform(null,b.name+' shrinks','Without enough investment, '+b.name+' has lost ground to competitors.',2); }
}

/* ---------- children: tutors and coming of age ---------- */
function tutorFor(p){ return p.tutor&&S.P[p.tutor]&&S.P[p.tutor].alive?S.P[p.tutor]:null; }
function childSeason(){
  const my=S.my; const L=my.legacy||[];
  for(const p of activeDynastyIds().map(id=>S.P[id]).filter(p=>p&&p.sk&&p.id!==owner().spouse)){
    const a=age(p); const t=tutorFor(p);
    if(a>=6&&a<=17&&t){ const best=t.sk?Object.keys(t.sk).sort((x,y)=>t.sk[y]-t.sk[x])[0]:{manager:'foot',dof:'foot',youth:'foot',commercial:'biz',finance:'biz',ops:'biz',community:'cha',medical:'cha',ceo:'biz'}[t.job]||'cha'; p.sk[best]=clamp(p.sk[best]+rf(0.6,1.4),0,20); addMem(p,2,'Learning from '+t.fn,true); }
    if(a===16&&!p.coa){ p.coa=1; const score=avg(Object.values(p.sk))+(t?2:0)+rf(-2,2); let res='an average student'; if(score>=8){ res='an outstanding student'; if(!p.traits.includes('Diligent')) p.traits.push('Diligent'); } else if(score<4){ res='a disappointing student'; if(!p.traits.includes('Reckless')&&chance(0.5)) p.traits.push('Reckless'); }
      if(t&&t.traits&&chance(0.3)){ const tt=pick(t.traits.filter(x=>!p.traits.includes(x))); if(tt){ p.traits.push(tt); res+=', and picked up '+t.fn+'\'s '+tt.toLowerCase()+' streak'; } }
      if(L.includes('football')) p.sk.foot=clamp(p.sk.foot+3,0,20); if(L.includes('merchant')) p.sk.biz=clamp(p.sk.biz+2,0,20); if(L.includes('political')) p.sk.cun=clamp(p.sk.cun+2,0,20); if(L.includes('people')) p.sk.cha=clamp(p.sk.cha+2,0,20);
      phist(p,'Came of age: '+res); pushInbox({id:uid('m'),kind:'info',from:p.id,title:p.fn+' comes of age',body:pname(p)+' turns sixteen as '+res+'. Strongest at '+SKILLN[Object.keys(p.sk).sort((x,y)=>p.sk[y]-p.sk[x])[0]]+'.',t:S.t,y:S.year,w:S.week,read:false,done:true,pri:3}); }
  }
}
const LEGACY={football:['Football Family','Children grow up with a ball at their feet (+3 Football at 16).'],merchant:['Merchant House','A head for money runs in the family (+2 Business at 16).'],political:['Political Dynasty','Born to the council chamber (+2 Cunning at 16, stronger in elections).'],people:['The People\'s Family','The town sees itself in you (+2 Charisma at 16, supporters warmer).']};
function legacyCheck(){ const my=S.my; my.legacy=my.legacy||[]; const due=Math.floor(Math.max(0,my.prestige)/150); if(my.legacy.length<due&&my.legacy.length<4&&!my.inbox.some(m=>!m.done&&m.tpl==='legacyChoice')) queueEvent('legacyChoice',{}); }

/* ---------- events ---------- */
Object.assign(EV,{
 perkChoice:{make:c=>{ const opts=PERKS[c.sk][c.tier]; return {from:S.my.owner,title:'A new talent: '+SKILLN[c.sk],body:pname(owner())+' has grown as a '+{biz:'businessperson',cha:'leader',cun:'schemer',foot:'football mind'}[c.sk]+'. Choose how.',choices:opts.map(p=>({t:p[1],tip:p[2]})),def:0,exp:6,pri:3}; },
  fx:(i,c)=>{ const o=owner(); const p=PERKS[c.sk][c.tier][i]; o.perks=o.perks||[]; if(!o.perks.includes(p[0])) o.perks.push(p[0]); phist(o,'Mastered: '+p[1]); return p[1]+': '+p[2]; }},
 breakdown:{make:()=>{ const o=owner(); const sp=o.spouse&&S.P[o.spouse]; return {from:o.id,title:'The pressure is too much',body:pname(o)+' has not slept properly in weeks. Something has to give.',choices:[{t:'Find comfort in the bottle',tip:'Relief now, health and reputation later'},{t:'Take it out on the staff',tip:'Relief; someone pays for it'},{t:'Retreat to the countryside for a month',tip:'Pursuits cleared'},...(sp&&sp.alive&&opinion(sp)>10?[{t:'Confide in '+sp.fn,tip:'If the marriage is strong'}]:[])],def:2}; },
  fx:(i)=>{ const o=owner(),my=S.my; if(i===0){ stress(-30); o.hp=clamp(o.hp-8,0,100); if(chance(0.5)) earnTrait('Drunkard','drinking through the pressure'); return 'The edge comes off. For now.'; } if(i===1){ stress(-25); const s=staff(pick(roles().filter(r=>staff(r)))); if(s) addPerm(s,-15,'Screamed at by the chairman'); if(chance(0.5)) earnTrait('Wrathful','a public outburst'); return s?pname(s)+' bore the brunt of it.':'You shouted at the walls.'; } if(i===2){ stress(-40); my.agenda=[]; return 'A month of walks and silence.'; } const sp=S.P[o.spouse]; stress(-30); if(sp) addMem(sp,6,'Let me in'); return 'Talking helped more than expected.'; }},
 legacyChoice:{make:()=>{ const L=S.my.legacy||[]; const ks=Object.keys(LEGACY).filter(k=>!L.includes(k)); return {from:S.my.owner,title:'The family name means something now',body:'The '+S.my.dynName+' name carries weight. What should it stand for, for generations to come?',choices:ks.map(k=>({t:LEGACY[k][0],tip:LEGACY[k][1]})),def:0,exp:8,pri:3,ctx:ks}; },
  fx:(i,c,m)=>{ const ks=Object.keys(LEGACY).filter(k=>!(S.my.legacy||[]).includes(k)); const k=ks[i]; S.my.legacy=(S.my.legacy||[]).concat(k); addTimeline('The '+S.my.dynName+' family became known as '+LEGACY[k][0]+'.'); return LEGACY[k][0]+'.'; }}
});

/* ---------- hooks: XP and perks wired into existing actions ---------- */
(function(){
  const _ac=agendaChance; agendaChance=function(a){ return clamp(_ac(a)+(hasPerk('silver')&&AGENDA[a.k].sk?0.08:0)+(hasPerk('spy')&&a.k==='dirt'?0.1:0),0.05,0.97); };
  const _as=agendaSlots; agendaSlots=function(){ return _as()+(hasPerk('icon')?1:0); };
  const _vs=voteStance; voteStance=function(p,issue){ const r=_vs(p,issue); if(hasPerk('statesman')) r.s+=6; r.yes=r.s>=0; return r; };
  const _aq=acadQuality; acadQuality=function(){ return _aq()+(hasPerk('patronf')?2:0); };
  const _ia=idAppeal; idAppeal=function(p){ return _ia(p)+(hasPerk('networkf')?4:0)+(hasPerk('legend')?1:0); };
  const _ap=askPrice; askPrice=function(p,buyer){ return Math.round(_ap(p,buyer)*(buyer&&buyer.mine&&hasPerk('bargainer')?0.94:1)/1000)*1000; };
  const _dw=demandWage; demandWage=function(p,c){ return Math.round(_dw(p,c)*(c&&c.mine&&hasPerk('bargainer')?0.96:1)/10)*10; };
  const _at=attemptSign; attemptSign=function(t){ let ok=_at(t); if(!ok&&hasPerk('director')&&S.PL[t.pid]&&S.PL[t.pid].club!==S.my.club&&chance(0.5)) ok=_at(t); return ok; };
  const _ce=councilElection; councilElection=function(){ if(hasPerk('kingmaker')&&S.council.run) S.council.lobby+=6; if((S.my.legacy||[]).includes('political')&&S.council.run) S.council.lobby+=2; _ce(); if(S.council.seats.includes(S.my.club)) gainXP('cha',15); };
  const _re=resolveElection; resolveElection=function(){ const E=S.my.election; if(E&&(hasPerk('kingmaker')||(S.my.legacy||[]).includes('political'))) E.donate=(E.donate||0)+(hasPerk('kingmaker')?60000:30000); _re(); if(E&&S.P[E.winner]&&(E.endorse===E.winner||S.P[E.winner].fam==='dyn')) gainXP('cun',15); };
  const _ev=execVote; execVote=function(v){ const keep=hasPerk('leverage')?(v.forced||[]).filter(()=>chance(0.5)):[]; const ok=_ev(v); for(const id of keep) if(!S.my.hooks.includes(id)) S.my.hooks.push(id); if(ok) gainXP('cha',4); return ok; };
  const _be=boxEffect; boxEffect=function(m,home,won,lost,opp){ const g=S.my.boxGuest; _be(m,home,won,lost,opp); if(g&&g!=='spon'&&home&&hasPerk('networker')&&won&&chance(0.25)) giveFav(g,1); if(g&&home) gainXP('cun',1); };
  const _ro=runOrder; runOrder=function(o){ const r=_ro(o); if(o.k==='watch'&&hasPerk('eye')&&S.PL[o.tgt]){ const sc=emps('dof','Scout')[0]||{id:null,skill:10}; for(let i=0;i<2;i++) fileReport(S.PL[o.tgt],sc); } if(o.k==='dossier'&&hasPerk('tactician')) S.my.dossier*=1.5; if(['watch','dossier','approach'].includes(o.k)) gainXP('foot',3); if(['review','campaign'].includes(o.k)) gainXP('biz',2); if(['openday'].includes(o.k)) gainXP('cha',2); return r; };
  const _hc=hireCandidates; hireCandidates=function(role){ const ids=_hc(role); if(hasPerk('legend')&&role==='manager') for(const id of ids){ const p=S.P[id]; if(p&&!p._lg){ p.skill=Math.min(20,p.skill+1); p._lg=1; } } return ids; };
  const _ss=sackStaff; sackStaff=function(r){ const o=owner(); o.sacked=(o.sacked||0)+1; stress(4); _ss(r); };
  const _tl=trackSigning; trackSigning=function(p,b,how){ _tl(p,b,how); if(how==='chairman') gainXP('foot',6); };
  const _ab=addBusiness; addBusiness=function(t,free){ const b=_ab(t,free); if(!free&&S.my.owner) gainXP('biz',8); return b; };
  const _sp=startProject; startProject=function(f){ _sp(f); if(f==='stadium'){ const o=owner(); o.built=(o.built||0)+1; } gainXP('biz',3); };
  const _io=issueShares; issueShares=function(a,b,c){ _io(a,b,c); gainXP('biz',6); };
  const _io2=investorOffer; investorOffer=function(s){ _io2(s); if(hasPerk('dealmaker')){ const o=S.my.opps[0]; if(o&&o.k==='investor'&&o.ctx.price&&!o.ctx._dm){ o.ctx.price=Math.round(o.ctx.price*1.15/1000)*1000; o.ctx._dm=1; } } };
  const _fu=facUpkeep; facUpkeep=function(c){ return Math.round(_fu(c)*(c.mine&&hasPerk('frugal')?0.92:1)); };
  const _tk=takeLoan; takeLoan=function(a,r){ _tk(a,Math.max(0.02,r-(hasPerk('financier')?0.02:0))); };
  const _sr=sponsorRenewal; sponsorRenewal=function(){ const before=S.my.sponsor; _sr(); if(hasPerk('dealmaker')&&S.my.sponsor&&S.my.sponsor!==before) S.my.sponsor.wk=Math.round(S.my.sponsor.wk*1.1/10)*10; };
  const _dr=ACT.dressing; ACT.dressing=d=>{ _dr(d); if(hasPerk('touchline')) S.my.dressingFx*=1.5; gainXP('cha',1); };
  const _bu=ACT.bizUp; ACT.bizUp=d=>{ const b=S.my.biz.find(x=>x.id===d.x); if(b&&b.lvl>=3&&!hasPerk('magnate')){ toast('Only a Magnate can grow a business beyond level 3.'); return; } if(b&&b.lvl>=4){ toast('Maximum size.'); return; } _bu(d); if(b) gainXP('biz',4); };
  const _at2=agendaTick; agendaTick=function(){ const before=S.my.agenda.filter(a=>a.left<=1).map(a=>a.k); _at2(); for(const k of before){ const A=AGENDA[k]; if(A&&A.sk) gainXP(A.sk,6); if(k==='family') stress(-15); if(k==='rest') stress(-20); if(k==='mentor'&&hasPerk('mentorp')){ const h=currentHeir(); if(h&&h.sk){ const o=owner(); const best=Object.keys(o.sk).sort((a,b)=>o.sk[b]-o.sk[a])[0]; h.sk[best]=clamp(h.sk[best]+2,0,20); } } } };
  const _dw2=deepWeekly; deepWeekly=function(){ _dw2(); bizWeekly(); stressWeekly(); const o=owner(); if(S.my.foundation&&o) o.foundW=(o.foundW||0)+1; if(S.week%4===0) traitChecks(); };
  const _ds=deepSeasonEnd; deepSeasonEnd=function(s){ _ds(s); childSeason(); legacyCheck(); if(hasPerk('puppet')) S.my.legit=clamp((S.my.legit||60)+6,0,100); const o=owner(); if(s&&s.profit>0&&o) o.deals=(o.deals||0)+1; };
  const _rt=raiderTick; raiderTick=function(){ if(hasPerk('puppet')&&S.my.raider&&chance(0.5)) return; _rt(); };
  const _op=opinion; opinion=function(p){ let o=_op(p); const ow=S.my&&owner(); if(!p||!ow||p.id===ow.id) return o; const t=ow.traits; if(t.includes('Ruthless')){ if(p.role==='staff'||p.role==='emp') o-=6; if(p.role==='board') o+=4; } if(t.includes('Beloved')&&p.role==='trust') o+=12; if(t.includes('Scandalous')&&(p.role==='editor'||p.traits.includes('Honest'))) o-=8; if(t.includes('Wrathful')&&(p.role==='staff'||p.fam==='dyn')) o-=5; if(t.includes('Drunkard')&&p.fam==='dyn') o-=6; if(t.includes('Patron')&&(p.role==='mayor'||p.role==='trust')) o+=6; if(hasPerk('mentorp')&&p.role==='staff') o+=4; if(hasPerk('legend')&&(p.role==='staff'||p.role==='emp')) o+=3; return Math.round(clamp(o,-100,100)); };
  const _mig=migrate; migrate=function(){ _mig(); const o=S.my&&owner(); if(o){ o.xp=o.xp||{biz:0,cha:0,cun:0,foot:0}; o.perks=o.perks||[]; if(o.stress==null) o.stress=15; } if(S.my){ S.my.legacy=S.my.legacy||[]; if(!S.my.flags.v6){ S.my.flags.v6=1; for(const b of S.my.biz) if(b.lvl>3) b.lvl=3; } } };
  const _succ=succession; succession=function(how){ _succ(how); const o=owner(); o.xp=o.xp||{biz:0,cha:0,cun:0,foot:0}; o.perks=o.perks||[]; o.stress=20; };
})();
OPP.business.w=()=>0.5;

/* ---------- UI: the chairman's character sheet ---------- */
const PERK_ICON={biz:'coins',cha:'mic',cun:'target',foot:'ball'};
function rpgPanel(){
  const my=S.my,o=owner(); o.xp=o.xp||{}; o.perks=o.perks||[];
  const st=Math.round(o.stress||0);
  const rows=Object.keys(SKILLN).map(k=>{ const x=xpInfo(o,k); const ps=PERKS[k].map(t=>t.find(p=>o.perks.includes(p[0]))).filter(Boolean); return `<div class="rp"><span class="rp-i">${icon(PERK_ICON[k],12)}</span><span class="rp-n">${SKILLN[k]} <b>${Math.floor(o.sk[k])}</b></span><i class="mbar xp"><i style="width:${Math.round(x.pct*100)}%"></i></i><span class="rp-t">${'◆'.repeat(x.tier)}<i>${'◆'.repeat(3-x.tier)}</i></span></div>${ps.length?`<div class="rp-p">${ps.map(p=>`<span class="perk" title="${esc(p[2])}">${esc(p[1])}</span>`).join('')}</div>`:''}`; }).join('');
  const kids=activeDynastyIds().map(id=>S.P[id]).filter(p=>p&&p.sk&&age(p)>=6&&age(p)<=17);
  const tutors=roles().map(r=>staff(r)).filter(Boolean).concat([S.P[o.spouse]].filter(p=>p&&p.alive)).concat(Object.values(S.P).filter(p=>p.fam==='dyn'&&p.alive&&p.title==='Chairman Emeritus'));
  const up=kids.map(k=>`<div class="sel"><span>${esc(k.fn)} (${age(k)})</span><select data-a="tutor" data-x="${k.id}"><option value="">No tutor</option>${tutors.map(t=>`<option value="${t.id}" ${k.tutor===t.id?'selected':''}>${esc(pname(t))}${t.job?' — '+esc(ROLEN[t.job]):''}</option>`).join('')}</select></div>`).join('');
  const L=my.legacy||[];
  return `<section class="panel"><h3>${icon('star',11)} ${esc(pname(o).toUpperCase())}<span class="h3x">${o.perks.length} talents</span></h3>${rows}
   <div class="rp st"><span class="rp-i">${icon('heart',12)}</span><span class="rp-n">Stress</span><i class="mbar xp"><i class="${st>=70?'r':st<35?'g':''}" style="width:${st}%"></i></i><span class="rp-t">${st>=85?'<b class="bad">breaking</b>':st>=70?'<b class="warn">high</b>':st<35?'calm':''}</span></div>
   <div class="small dim">Experience comes from what you do: pursuits, deals, elections, signings, team talks. Each level brings a choice of talent. Stress builds with defeats, debt and conflict; family time, rest and a comfortable life ease it.</div>
   ${up?`<h4>Upbringing</h4>${up}<div class="small dim">A tutor passes on their strongest skill — and sometimes a trait — before the child comes of age at sixteen.</div>`:''}
   ${L.length?`<h4>Family legacy</h4>${L.map(k=>`<div class="small">${icon('crown',10)} <b>${esc(LEGACY[k][0])}</b> — ${esc(LEGACY[k][1])}</div>`).join('')}`:''}</section>`;
}
(function(){ const _vf=vFamily; vFamily=function(){ return rpgPanel()+_vf(); }; })();
ACT.tutor=(d,el)=>{ const p=S.P[d.x]; p.tutor=el.value||null; if(el.value){ const t=S.P[el.value]; addMem(t,3,'Trusted with the chairman\'s child'); } render(); };
