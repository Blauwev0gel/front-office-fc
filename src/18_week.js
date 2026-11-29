/* ================= NORTHMARCH V.2: THE WEEK TURNS ================= */

function weekPhase(y,w){ if(w<=5) return 'Summer transfer window'; if(WINTER_WIN.includes(w)) return 'January window'; if(w>=40&&w<=45) return 'The run-in'; if(w>=46) return 'Season\'s end'; if(w<=12) return 'Early season'; return 'Midwinter'; }
function snapWeek(){ const my=S.my; return {t:S.t,y:S.year,w:S.week,pos:leaguePos(my.club),div:myClub().div,fans:my.sh.fans,cash:my.cash,wealth:my.wealth,prestige:my.prestige,inbox:new Set(my.inbox.map(m=>m.id))}; }
function weekReport(sn){
  const my=S.my,c=myClub(); const R={from:sn,to:{y:S.year,w:S.week},sig:0,club:[],world:[],desk:[],grounds:[],money:null,match:null};
  const s=SCHED[sn.w]||{t:'none'};
  const m=S.lastMatch&&S.lastMatch.ev?S.lastMatch:null;
  if(m){ const home=m.h===c.id, opp=S.C[home?m.a:m.h]; const gf=home?m.hg:m.ag, ga=home?m.ag:m.hg; let res=gf>ga?'W':gf<ga?'L':'D'; if(m.pens) res=((m.pens[0]>m.pens[1])===home)?'W':'L';
    R.match={score:S.C[m.h].short+' '+m.hg+'–'+m.ag+' '+S.C[m.a].short+(m.pens?' (p '+m.pens.join('–')+')':''),res,opp:opp.name,comp:m.comp,lines:(my.fallout?my.fallout.lines:[]).slice(0,3)}; R.sig+=2+(m.derby?2:0)+(m.cup!=null?1:0)+(Math.abs(gf-ga)>=3?1:0); }
  // around the grounds: real results from this round
  if(s.t==='league'&&sn.div===c.div&&sn.y===S.year){ const rs=S.L[c.div].res[s.r]||[]; R.grounds=rs.filter(r=>r.h!==c.id&&r.a!==c.id).map(r=>({t:S.C[r.h].short+' '+r.hg+'–'+r.ag+' '+S.C[r.a].short,hot:r.h===c.rival||r.a===c.rival||Math.abs(r.hg-r.ag)>=4})); }
  else if(s.t==='cup'){ const lg=S.cup.log[s.r]||[]; R.grounds=lg.filter(r=>r.h!==c.id&&r.a!==c.id).map(r=>{ const hw=r.hg>r.ag||(r.pens&&r.pens[0]>r.pens[1]); const loser=S.C[hw?r.a:r.h], win=S.C[hw?r.h:r.a]; return {t:S.C[r.h].short+' '+r.hg+'–'+r.ag+' '+S.C[r.a].short+(r.pens?' p':''),hot:win.div-loser.div>=2,big:loser.div===0}; }).filter(x=>x.hot||x.big).slice(0,8); }
  if(R.grounds.length>8) R.grounds=R.grounds.filter(g=>g.hot).concat(R.grounds.filter(g=>!g.hot)).slice(0,8);
  if(sn.y===S.year&&s.t==='league'){ const np=leaguePos(c.id); if(np!==sn.pos){ R.move=np<sn.pos?'Up to '+np+ord(np)+' from '+sn.pos+ord(sn.pos):'Down to '+np+ord(np)+' from '+sn.pos+ord(sn.pos); if(Math.abs(np-sn.pos)>=2) R.sig++; } }
  // at the club: what departments and people actually did
  const seen=new Set();
  const logs=my.log.filter(l=>l.t>=sn.t).map(l=>({d:l.dept,t:l.txt}));
  if(my.org) for(const k in DEPTS) for(const l of OD(k).log) if(l.y===sn.y&&(l.w===sn.w||l.w===sn.w+1)&&!/^The chairman asked/.test(l.t)) logs.push({d:k,t:l.t});
  for(const l of logs){ const key=l.t.slice(0,40); if(seen.has(key)) continue; seen.add(key); R.club.push(l); }
  R.club=R.club.sort((a,b)=>clubWeight(b.t)-clubWeight(a.t)).slice(0,5);
  // the desk: what arrived
  const fresh=my.inbox.filter(x=>!sn.inbox.has(x.id));
  for(const x of fresh){ if(!x.done){ R.desk.push({t:x.title,dec:true,id:x.id}); R.sig+=1; } else if((x.pri||0)>=3) { R.desk.push({t:x.title,id:x.id}); R.sig+=(x.pri>=4?2:1); } }
  // elsewhere in the football world
  R.world=(S._weekWire||[]).filter(w=>w.cat!=='match'&&!w.h.includes(c.name)&&!w.h.includes(c.short)).sort((a,b)=>b.pri-a.pri).slice(0,3).map(w=>w.h);
  if((S._weekWire||[]).some(w=>w.pri>=4&&!w.h.includes(c.name))) R.sig++;
  // money
  const net=Math.round(my.cash-sn.cash); const wf=my.weekFin||{}; const cats=Object.keys(wf).filter(k=>Math.abs(wf[k])>500).sort((a,b)=>Math.abs(wf[b])-Math.abs(wf[a])).slice(0,3);
  R.money={net,cats:cats.map(k=>k+' '+money(wf[k])),notable:Math.abs(net)>Math.max(5000,Math.abs(projectedWeekly())*1.6)||(m&&m.gate)};
  if(R.money.notable&&Math.abs(net)>50000) R.sig++;
  R.fans=Math.round(my.sh.fans-sn.fans); R.pos=leaguePos(c.id);
  R.paper=S.news[0]&&S.news[0].w===sn.w?S.news[0].head.h:null;
  if(S.year!==sn.y) R.sig+=4;
  R.quiet=R.sig<=1&&!R.match;
  return R;
}
function clubWeight(t){ return /signed|sign|sold|appointed|captain|debut|promoted|refused|granted|completed|record|resigned|died|birth/i.test(t)?3:/hired|released|loan|renewed/i.test(t)?2:1; }

/* ---------- the transition sheet ---------- */
function showWeek(R,afterMatch){
  const mode=(S.opt&&S.opt.week)||'auto';
  if(mode==='off'){ postAdvance(); return; }
  const c=myClub(); const lines=[]; const big=mode!=='brief'&&R.sig>=4; const G=big?8:4, CL=big?5:3, WO=big?3:1;
  const L=(cls,t,a)=>lines.push({cls,t,a});
  if(R.match&&!afterMatch){ L('vp-score vp-'+R.match.res,R.match.score); for(const l of R.match.lines.slice(0,2)) L('vp-sub',l); }
  else if(R.match&&afterMatch){ if(R.move) L('vp-sub',R.move); }
  if(!R.match&&R.move) L('vp-sub',R.move);
  if(R.grounds.length){ L('vp-h','AROUND THE GROUNDS'); for(const g of R.grounds.slice(0,G)) L(g.hot?'vp-r hot':'vp-r',g.t); }
  if(R.club.length&&!R.quiet){ L('vp-h','AT THE CLUB'); for(const l of R.club.slice(0,CL)) L('vp-c','<span class="tag t-'+l.d+'">'+esc(DEPTN[l.d]||'')+'</span> '+esc(l.t)); }
  else if(R.club.length) L('vp-c','<span class="tag t-'+R.club[0].d+'">'+esc(DEPTN[R.club[0].d]||'')+'</span> '+esc(R.club[0].t));
  if(R.money&&R.money.notable){ L('vp-h','THE BOOKS'); L('vp-c',(R.money.net>=0?'+':'')+money(R.money.net)+' this week'+(R.money.cats.length?' · '+R.money.cats.join(' · '):'')); }
  if(R.world.length&&!R.quiet){ L('vp-h','ELSEWHERE'); for(const w of R.world.slice(0,WO)) L('vp-c',esc(w)); }
  if(R.desk.length){ L('vp-h','ON YOUR DESK'); for(const d of R.desk.slice(0,4)) L('vp-d'+(d.dec?' dec':''),(d.dec?'▶ ':'')+esc(d.t),d.id); }
  const stay=big;
  const head=`<div class="vp-top"><span>${dateStr(R.from.y,R.from.w)}</span><span class="vp-arrow">▶</span><span class="vp-now">${dateStr(R.to.y,R.to.w)}</span></div><div class="vp-ph">Week ${Math.min(R.to.w,46)} of 46 · ${esc(weekPhase(R.to.y,R.to.w))}${R.fans?` · supporters ${R.fans>0?'+':''}${R.fans}`:''}</div>`;
  const foot=`<div class="vp-foot">${!big?'<div class="small dim vp-hint">Tap to hold</div>':''}${R.paper?`<button class="vp-paper" data-a="wkPaper"><b>THE GAZETTE</b> ${esc(R.paper)}</button>`:''}<div class="vp-btns"><button class="btn sm ghost" data-a="wkClose">To the office</button><button class="btn sm" data-a="wkNext">Next week ▶</button></div></div>`;
  openModal(`<div class="vp" data-a="wkSkip">${head}<div class="vp-body" id="vpb"></div>${foot}</div>`,'weekm');
  const body=$('#vpb'); let i=0;
  UI.wk={done:false,stay,timer:null,lines,R};
  const put=()=>{ if(i>=lines.length){ clearInterval(UI.wk.timer); UI.wk.done=true; if(!stay) UI.wk.auto=setTimeout(()=>{ if(UI.wk&&$('#modal').className.includes('weekm')) ACT.wkClose(); },R.quiet?700:Math.min(2600,900+lines.length*140)); return; } const l=lines[i++]; const d=document.createElement('div'); d.className='vp-l '+l.cls; d.innerHTML=l.cls.startsWith('vp-c')||l.cls.startsWith('vp-d')?l.t:esc(l.t); if(l.a){ d.dataset.a='wkMsg'; d.dataset.x=l.a; } body.appendChild(d); };
  if(!lines.length) put(); else UI.wk.timer=setInterval(put,stay?110:70);
}
function wkFinish(){ const W=UI.wk; if(!W) return; clearInterval(W.timer); const body=$('#vpb'); if(body&&!W.done){ body.innerHTML=''; for(const l of W.lines){ const d=document.createElement('div'); d.className='vp-l '+l.cls; d.innerHTML=l.cls.startsWith('vp-c')||l.cls.startsWith('vp-d')?l.t:esc(l.t); if(l.a){ d.dataset.a='wkMsg'; d.dataset.x=l.a; } body.appendChild(d); } W.done=true; } }
function closeWeek(){ if(UI.wk){ clearInterval(UI.wk.timer); clearTimeout(UI.wk.auto); } UI.wk=null; closeModal(); render(); }
Object.assign(ACT,{
 wkSkip:(d,el)=>{ if(UI.wk&&!UI.wk.done) wkFinish(); else if(UI.wk){ clearTimeout(UI.wk.auto); UI.wk.stay=true; } },
 wkClose:()=>{ closeWeek(); postAdvance(); },
 wkNext:()=>{ closeWeek(); if(pendingDecisions().some(m=>m.exp<=S.t)&&false) return; doAdvance(); },
 wkPaper:()=>{ closeWeek(); showPaper(0); },
 wkMsg:d=>{ closeWeek(); showMsg(d.x); },
 matchDone:()=>{ closeModal(); render(); if(UI.pendWeek){ const R=UI.pendWeek; UI.pendWeek=null; showWeek(R,true); } else postAdvance(); },
 optWeek:d=>{ S.opt.week=d.x; showMenu(); }
});
function doAdvance(){
  if(S.my.gameOver){ showGameOver(); return; }
  if(S.my.pending.includes('agm')){ showAGM(); return; }
  const sn=snapWeek(); let R=null;
  try{ advance(); }catch(e){ console.error(e); toast('Error: '+e.message); }
  autosave();
  try{ R=weekReport(sn); }catch(e){ console.error(e); }
  S.my.lastWeek=R?{pos:R.pos,move:R.move,fans:R.fans,net:R.money?R.money.net:0,dec:R.desk.filter(d=>d.dec).length,match:R.match?{score:R.match.score,res:R.match.res}:null,paper:R.paper,w:R.from.w,y:R.from.y}:null;
  render(); window.scrollTo(0,0);
  if(S.lastMatch&&S.lastMatch.ev&&!S.opt.quick){ UI.pendWeek=R; openMatch(S.lastMatch); return; }
  if(R) showWeek(R,false); else postAdvance();
}
// remember the week's wire before the next week clears it
(function(){ const _mk=makeNewspaper; makeNewspaper=function(){ S._weekWire=S.wire.slice(); _mk(); enrichPaper(); }; })();

/* ---------- arrival: what changed since last week ---------- */
function sinceCard(){
  const L=S.my.lastWeek; if(!L) return '';
  const ch=[];
  if(L.match) ch.push(`<span class="chip ${L.match.res==='W'?'ok':L.match.res==='L'?'no':''}">${esc(L.match.score)}</span>`);
  if(L.move) ch.push(`<span class="chip">${/^Up/.test(L.move)?'▲':'▼'} ${esc(L.move.replace(/ from .*/,''))}</span>`);
  if(L.fans) ch.push(`<span class="chip ${L.fans>0?'ok':'no'}">Fans ${L.fans>0?'+':''}${L.fans}</span>`);
  if(L.net) ch.push(`<span class="chip ${L.net>=0?'ok':'no'}">${L.net>=0?'+':''}${money(L.net)}</span>`);
  if(L.dec) ch.push(`<span class="chip act">${L.dec} new decision${L.dec>1?'s':''}</span>`);
  if(!ch.length&&!L.paper) return '';
  return `<div class="since"><span class="since-k">SINCE LAST WEEK</span>${ch.join('')}${L.paper?`<span class="lnk small" data-a="paper" data-x="0">“${esc(L.paper)}” ›</span>`:''}</div>`;
}
function vHome(){ return sinceCard()+heroCard()+needsCard()+seasonCard()+movesCard()+footerCard(); }

/* ---------- the Gazette: report, opinion, voices ---------- */
const QUOTES={
 W:{Calm:['"We stuck to the plan. Pleasing."','"Three points, nothing more, nothing less."'],Proud:['"I said all week we were the better side. Now everyone can see it."'],Temperamental:['"That is what this club is about! Magnificent!"'],Humble:['"The lads deserve all the credit."'],x:['"A good afternoon\'s work."','"The supporters drove us on."']},
 D:{Calm:['"A point is a point."'],Proud:['"We should have won that comfortably."'],Temperamental:['"I am sick of conceding goals like that."'],x:['"Fair result, probably."','"We will take it and move on."']},
 L:{Calm:['"We will learn from it."'],Proud:['"I will not accept that kind of performance."'],Temperamental:['"Embarrassing. Some of them will not play again."'],Humble:['"I take responsibility."'],x:['"Not good enough. Simple as that."','"We were second best."']}
};
function mgrQuote(res){ const m=staff('manager'); const Q=QUOTES[res]; const t=m&&m.traits.find(t=>Q[t]); return {who:m?pname(m):'The manager',q:pick(t?Q[t]:Q.x)}; }
function matchReport(m){
  const my=S.my,c=myClub(); const home=m.h===c.id, opp=S.C[home?m.a:m.h]; const gf=home?m.hg:m.ag, ga=home?m.ag:m.hg;
  let res=gf>ga?'W':gf<ga?'L':'D'; if(m.pens) res=((m.pens[0]>m.pens[1])===home)?'W':'L';
  const side=home?'h':'a'; const goals=m.ev.filter(e=>e.t==='goal'&&e.side===side);
  const cnt={}; for(const g of goals) cnt[g.pid]=(cnt[g.pid]||0)+1;
  const heroId=Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a])[0]; const hero=heroId&&S.PL[heroId];
  const late=goals.find(g=>g.m>=80&&res==='W'&&gf-ga===1); const lateP=late&&S.PL[late.pid];
  const S1=c.short, O=opp.short, ON=opp.name.toUpperCase(), CN=c.name.toUpperCase();
  let h;
  if(m.cup!=null){ h=res==='W'?(m.cup===5?'GLORY! '+CN+' LIFT THE CUP':pick([S1+' MARCH ON',ON+' SENT PACKING','CUP DREAM LIVES ON'])):pick(['CUP DREAM OVER','HEARTBREAK FOR '+S1,O+' END THE RUN']); }
  else if(m.derby) h=res==='W'?(hero?'DERBY HERO '+hero.ln.toUpperCase()+'!':'DERBY DELIGHT!'):res==='L'?'DERBY DESPAIR':'HONOURS EVEN IN THE DERBY';
  else if(res==='W'&&cnt[heroId]>=3) h=hero.ln.toUpperCase()+' HAT-TRICK SINKS '+ON;
  else if(lateP) h=lateP.ln.toUpperCase()+'\'S LATE WINNER';
  else if(res==='W'&&gf-ga>=3) h=pick([S1+' RUN RIOT',ON+' THRASHED','FIVE-STAR '+S1].map(x=>x.replace('FIVE-STAR',gf>=5?'FIVE-STAR':'RAMPANT')));
  else if(res==='W') h=pick([S1+' SEE OFF '+O,hero?hero.ln.toUpperCase()+' DOES IT AGAIN':S1+' GRIND IT OUT','THREE POINTS FOR '+S1]);
  else if(res==='D') h=pick([S1+' HELD BY '+O,'STALEMATE AT '+(home?my.stadName.toUpperCase():S.towns[opp.town].n.toUpperCase()),'HONOURS EVEN']);
  else h=ga-gf>=3?pick(['HUMILIATION FOR '+S1,'NIGHTMARE AT '+(home?my.stadName.toUpperCase():S.towns[opp.town].n.toUpperCase())]):pick([O+' PUNISH '+S1,'NO WAY THROUGH FOR '+S1,'FRUSTRATION FOR '+S1]);
  const sc=goals.map(g=>{ const p=S.PL[g.pid]; return p?p.ln+' '+g.m+"'":''; }).filter(Boolean);
  const q=mgrQuote(res);
  const motm=hero||pick((m.lineups[side]||[]).map(id=>S.PL[id]).filter(Boolean));
  const b=(res==='W'?c.name+' beat ':res==='L'?c.name+' lost to ':c.name+' drew with ')+opp.name+' '+gf+'–'+ga+(m.pens?' (penalties '+m.pens.join('–')+')':'')+(sc.length?', with goals from '+sc.join(', '):'')+'. '+(m.att?m.att.toLocaleString()+' watched'+(home?' at '+my.stadName:'')+'. ':'')+q.who+': '+q.q+(motm?' Our man of the match: '+pname(motm)+'.':'');
  return {h,b,res,special:m.derby?'DERBY DAY':m.cup===5?'CUP FINAL SPECIAL':m.cup===4?'CUP SEMI-FINAL':null};
}
function supporterLetter(){
  const my=S.my,c=myClub(); const f=my.sh.fans; const ex=(my.expectNow||[]).find(e=>!e.met); const nm=pick(MFN.concat(FFN))+' '+pick(SUR)+', '+pick(['Season ticket holder','Lower terrace','Away end regular','Member since '+(c.founded+ri(0,Math.max(0,S.year-c.founded))),'Junior supporter\'s dad'].filter(Boolean));
  let t;
  if(ex) t=pick(['Sir — '+ex.t.replace(/\(.*\)/,'').trim()+'. That is what this club is supposed to stand for. Is anyone in the boardroom listening?','I have watched this club for years and I know what it is. '+ex.t.replace(/\(.*\)/,'').trim()+' — not much to ask, is it?']);
  else if(f>=80) t=pick(['I cannot remember a better time to support '+c.name+'. Whoever is running this club: thank you.','My grandson asked why I was crying at the final whistle on Saturday. Pride, son. Pride.']);
  else if(f<=35) t=pick(['Enough is enough. The chairman must explain where this club is going.','Ticket prices up, results down. I will think hard about renewing.']);
  else if(my.man.commercial.tix==='premium') t='£'+ticketPrice(c).toFixed(2)+' to stand in the rain. Football is pricing out the people who built it.';
  else t=pick(['Mixed feelings this season, but the effort is there. Keep going, lads.','Could someone fix the tea hut? Otherwise, good to see the club moving forward.','The young lad in midfield looks the real thing. Give him a run.']);
  return {t,n:nm};
}
function enrichPaper(){
  const n=S.news[0]; if(!n) return; const my=S.my,c=myClub();
  const m=S.lastMatch&&S.lastMatch.ev?S.lastMatch:null;
  if(m){ const r=matchReport(m); const old=n.head; n.head={h:r.h,b:r.b}; n.special=r.special; if(old&&!/^(DERBY|.* beat |.* lose to |.* held by )/.test(old.h)&&!old.h.includes(c.name+' beat')) n.stories=[old].concat(n.stories.filter(s=>s!==old)).slice(0,6); n.stories=n.stories.filter(s=>!(s.h.includes(c.name)&&(/ beat | lose to | held by /.test(s.h)))); }
  if(S.week===45) n.special='FINAL DAY';
  if(chance(0.55)) n.letter=supporterLetter();
  const col=familyIds().map(id=>S.P[id]).find(p=>p&&p.office==='Gazette columnist');
  if(col&&S.week%2===0) n.column={who:pname(col),t:pick(['Some say my family has too much influence in this town. I say: look at the club, and judge us by that.','The Assembly vote this season matters more than most people realise.','A club is more than eleven players. It is a promise to a town.'])};
}
(function(){
  const _sp=showPaper; showPaper=function(i){ _sp(i); const n=S.news[i]; if(!n) return; const mast=$('#modal .mast'); if(mast&&n.special) mast.insertAdjacentHTML('afterend',`<div class="special">★ ${esc(n.special)} ★</div>`); const cols=$('#modal .cols'); if(!cols) return; let x=''; if(n.letter) x+=`<div class="story letter"><h2>LETTERS</h2><p>${esc(n.letter.t)}</p><p class="sig">— ${esc(n.letter.n)}</p></div>`; if(n.column) x+=`<div class="story"><h2>THE ${esc(n.column.who.split(' ').slice(-1)[0].toUpperCase())} COLUMN</h2><p><i>${esc(n.column.t)}</i></p><p class="sig">— ${esc(n.column.who)}</p></div>`; if(x) cols.insertAdjacentHTML('beforeend',x); };
  const _sm=showMenu; showMenu=function(){ _sm(); const b=$('#modal .mbody'); if(!b) return; const w=(S.opt.week)||'auto'; const html=`<h4>Weekly summary</h4><div class="ctl">${[['auto','Smart'],['brief','Always brief'],['off','Off']].map(([k,n])=>`<button class="btn sm ${w===k?'on':''}" data-a="optWeek" data-x="${k}">${n}</button>`).join('')}</div><div class="small dim">Smart: quiet weeks flash past; big weeks wait for you. Tap the summary to skip it.</div>`; const g=[...b.querySelectorAll('h4')].find(h=>h.textContent==='Game'); if(g) g.insertAdjacentHTML('beforebegin',html); else b.insertAdjacentHTML('beforeend',html); };
})();
