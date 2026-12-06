/* ============ V8 — Horizons ============
   Presentation only. Reads existing state and calls existing actions (ACT.planv2,
   goto56, room, person). No executor, no random draw, no simulation rule.
   1. The first 30 minutes: an arrival that makes the club yours.
   2. The dynasty: a reign, an honours board and the club's legends, from st.history,
      st.memories and st.playerHistory.
*/

/* ---------- 1. Arrival ---------- */
function arrival7Fresh(){return !st.arrived7&&st.year===1992&&st.week===6&&st.phase==='mon'&&!(st.history||[]).length&&!st.agm56&&!st.last;}
function arrival7On(){return arrival7Fresh()&&(st.arrPending7||day7()===0);}
// The first staff week runs after the chairman has chosen the ambition, so the opening correspondence follows that choice.
function arrival7Done(){st.arrived7=1;delete st.arrStep7;delete st.arrPick7;if(st.arrPending7){delete st.arrPending7;if(typeof pitchesInit9==='function')pitchesInit9();staffWeek();}}
function arrStep7(){return clamp(+st.arrStep7||0,0,3);}
function arrDots7(i){return `<div class="ar7-dots">${[0,1,2,3].map(k=>`<i class="${k===i?'on':k<i?'past':''}"></i>`).join('')}</div>`;}
function arrPerson7(id,label){const p=PEOPLE[id];if(!p)return '';
 return `<div class="ar7-p"><div class="ar7-face">${face(p,46)}</div><div class="ar7-pt"><em>${e7(label)}</em><b>${e7(p.n)}</b><q>${e7(p.belief||'')}</q>${p.wants?`<small>Wants: ${e7(p.wants)}</small>`:''}</div></div>`;}
function arrival7(){
 const i=arrStep7(),S=sortTab(TAB),pos=S.findIndex(t=>t.id==='LHA')+1,f=nextFix(),o=f?oppOf(f):null,mgr=st.manager;
 const skip=`<button class="ar7-skip" data-a="arrskip7">Skip</button>`;
 let h='';
 if(i===0){
  h=`<section class="ar7 ar7s0"><div class="ar7-scene">${scene7(0)}</div><div class="ar7-crest">${badge(ME,64)}</div>
  <p class="ar7-k">AUTUMN ${st.year} · MILL LANE</p><h1 class="ar7-h">Little Harrow Town</h1>
  <p class="ar7-lead">You have just bought into your hometown club. The deal is signed, the kettle is on, and the pitch still floods at the Mill end.</p>
  <div class="ar7-facts"><span><b>${st.share}%</b>yours</span><span><b>${money(st.cash)}</b>in the bank</span><span><b>${st.supporterBase||420}</b>regulars</span><span><b>${ord(pos)}</b>${e7(division())}</span></div>
  <p class="ar7-note">The club ran before you came, and it will run without you. What it becomes is up to you.</p>
  <button class="ar7-go" data-a="arr7" data-x="1">Walk into Mill Lane ▶</button></section>`;
 }else if(i===1){
  h=`<section class="ar7 ar7s1"><p class="ar7-k">THE PEOPLE</p><h1 class="ar7-h sm">They run the club</h1>
  <p class="ar7-lead">Each of them has a view and wants something. They decide within their own remit. You never pick the team.</p>
  <div class="ar7-people">${arrPerson7(mgr,'Your manager')}${arrPerson7('lars','Head of Academy')}${arrPerson7('meg','Treasurer')}${arrPerson7('cyril','On your board')}${arrPerson7('nicola','The terraces')}${arrPerson7('vic','Across town')}${arrPerson7('laura','At home')}</div>
  <button class="ar7-go" data-a="arr7" data-x="2">And what do I do? ▶</button></section>`;
 }else if(i===2){
  h=`<section class="ar7 ar7s2"><p class="ar7-k">YOUR WEEK</p><h1 class="ar7-h sm">Every week builds to Saturday</h1>
  <div class="ar7-beats"><div class="b-mon"><b>MON–FRI · The club</b><span>Your people report what they did and decided. When a matter is truly yours, it waits for you in gold.</span></div>
  <div class="b-sat"><b>SATURDAY · The match</b><span>You watch from the directors' box. The crowd, the goals, the table moving.</span></div>
  <div class="b-sun"><b>SUNDAY · The paper</b><span>The Gazette tells the town what happened, and why.</span></div></div>
  <p class="ar7-k gold">WHAT A CHAIRMAN DOES</p>
  <div class="ar7-verbs"><span><b>Appoint</b>the people</span><span><b>Fund</b>the work</span><span><b>Build</b>the ground</span><span><b>Deal</b>with banks, council, rivals</span></div>
  ${o?`<div class="ar7-next">${badge(f[2]==='H'?ME:o,22)}<span>First up: <b>${e7(o.name)}</b>, ${f[2]==='H'?'at Mill Lane':'away'}, this Saturday.</span>${badge(f[2]==='H'?o:ME,22)}</div>`:''}
  <button class="ar7-go" data-a="arr7" data-x="3">One more thing ▶</button></section>`;
 }else{
  const pick=PLANS[st.arrPick7]?st.arrPick7:st.plan;
  h=`<section class="ar7 ar7s3"><p class="ar7-k">YOUR AMBITION</p><h1 class="ar7-h sm">What will Little Harrow become?</h1>
  <p class="ar7-lead">The board have pencilled in <b>${e7((PLANS[st.plan]||PLANS.balanced)[0].toLowerCase())}</b>. Keep their plan or set your own. Every choice has a champion in the club, and a sceptic.</p>
  ${Object.entries(PLANS).map(([k,pl])=>{const x=AMB56[k],p=x&&PEOPLE[x.who],ag=x&&x.against(),q=ag&&PEOPLE[ag];
   return `<button class="ar7-amb${pick===k?' on':''}" data-a="arrpick7" data-x="${k}"><span class="ar7-amb-h"><b>${e7(pl[0])}</b><small>${e7(pl[1])}</small></span>${p?`<span class="ar7-amb-p">${face(p,28)}<span>“${e7(x.pitch)}”</span></span>`:''}${q?`<span class="ar7-amb-no">${e7(q.n.split(' ')[0])}: “${e7(x.no)}”</span>`:''}</button>`;}).join('')}
  <button class="ar7-go" data-a="arrive7">This is my club ▶</button></section>`;
 }
 return `<div class="ar7-wrap">${i<3?skip:''}${arrDots7(i)}${h}</div>`;
}
ACT.arr7=d=>{st.arrStep7=clamp(+d.x||0,0,3);window.scrollTo(0,0);};
ACT.arrpick7=d=>{if(PLANS[d.x])st.arrPick7=d.x;};
ACT.arrive7=()=>{const k=PLANS[st.arrPick7]?st.arrPick7:st.plan;if(k!==st.plan)ACT.planv2({x:k});arrival7Done();st.tab='week';window.scrollTo(0,0);toast('Welcome to Mill Lane, chairman.');};
ACT.arrskip7=()=>{arrival7Done();window.scrollTo(0,0);};
const homeArr7=vWeek;
vWeek=function(){return arrival7On()?arrival7():homeArr7();};officeHTML=vWeek;
const barArr7=renderBar;
renderBar=function(){barArr7();document.body.classList.toggle('arr7-on',arrival7On());};

/* ---------- 2. The dynasty: reign, honours board, legends ---------- */
function seasons7(){
 // st.history is newest first; reconstruct the division each season was played in from today's tier.
 let t=st.tier;return (st.history||[]).map(h=>{const r=String(h.result||'').toLowerCase(),d=/promot|champion/.test(r)||h.champion?1:/relegat/.test(r)?-1:0;t-=d;if(h.tier!=null)t=h.tier;return {...h,tier:t,move:d};});
}
function divName7(t){return ['District Two','District One','County League','Regional League','National League','League Two','League One'][t+2]||'League';}
function legends7(){
 const ph=Object.entries(st.playerHistory||{}).map(([n,h])=>({n,apps:h.seniorApps||0,goals:h.seniorGoals||0,local:/youth/i.test(h.origin||''),joined:h.joined,here:SQUAD.some(p=>p.n===n)}));
 return {scorers:ph.filter(x=>x.goals>0).sort((a,b)=>b.goals-a.goals||b.apps-a.apps).slice(0,3),apps:ph.filter(x=>x.apps>0).sort((a,b)=>b.apps-a.apps||b.goals-a.goals).slice(0,3),local:ph.filter(x=>x.local&&x.apps>0).sort((a,b)=>b.apps-a.apps)};
}
function seasonMem7(y){return (st.memories||[]).filter(m=>m.year===y&&!/^Season /.test(m.text)).slice(-3).reverse();}
function reign7(){
 const S=seasons7(),n=S.length,best=S.reduce((b,s)=>!b||s.tier>b.tier||s.tier===b.tier&&s.pos<b.pos?s:b,null),met=S.filter(s=>s.met).length,ups=S.filter(s=>s.move>0).length,downs=S.filter(s=>s.move<0).length;
 const L=legends7(),cur=sortTab(TAB),pos=cur.findIndex(t=>t.id==='LHA')+1,played=(t=>t?t.w+t.d+t.l:0)(TAB.find(t=>t.id==='LHA'));
 let h=`<section class="rg7"><div class="rg7-head"><span class="k7">YOUR REIGN</span><b>${n?n+' season'+(n===1?'':'s'):'Your first season'} at Mill Lane</b><small>Since autumn 1992</small></div>
 <div class="rg7-stats"><span><b>${best?ord(best.pos):'–'}</b>best finish${best?'<i>'+e7(divName7(best.tier))+'</i>':''}</span><span><b>${met}/${n}</b>ambitions met</span><span><b class="${ups?'good':''}">${ups}</b>promotions</span><span><b class="${downs?'bad':''}">${downs}</b>relegations</span></div>`;
 // the climb: one bar per season, height = division + position
 const bars=S.slice().reverse().concat(played>=5?[{year:st.year,pos,tier:st.tier,now:1}]:[]);
 if(bars.length){const max=Math.max(...bars.map(b=>b.tier))+1,min=Math.min(...bars.map(b=>b.tier));
  h+=`<div class="rg7-climb" aria-label="League position by season">${bars.map(b=>{const span=Math.max(1,max-min),v=(b.tier-min)+(1-(b.pos-1)/Math.max(2,TAB.length));return `<span class="${b.now?'now':b.move>0?'up':b.move<0?'down':''}"><i style="height:${Math.round(14+v/span*70)}%"></i><b>${ord(b.pos)}</b><small>${String(b.year).slice(-2)}</small></span>`;}).join('')}</div><div class="rg7-cap">Higher is better: each step is a division${played>=5?'; the striped bar is this season so far':''}.</div>`;}
 h+='</section>';
 // honours board
 h+=`<section class="hb7"><div class="hb7-h">HONOURS BOARD</div>`;
 h+=S.length?S.map(s=>{const r=String(s.result||''),tag=s.champion||/champion/i.test(r)?'CHAMPIONS':s.move>0?'PROMOTED':s.move<0?'RELEGATED':'';const mem=s.story&&s.story.length?s.story.slice(0,4).map(m=>({week:m.w,text:m.t})):seasonMem7(s.year);
  return `<details class="hb7-row"><summary><span class="hb7-yd"><span class="hb7-y">${s.year}/${String(s.year+1).slice(-2)}</span><span class="hb7-d">${e7(divName7(s.tier))}</span></span><span class="hb7-p">${ord(s.pos)}</span>${tag?`<em class="hb7-tag ${s.move>0?'up':'down'}">${tag}</em>`:''}<span class="hb7-a ${s.met?'ok':'no'}" title="Ambition ${s.met?'achieved':'missed'}">${s.met?'★':'·'}</span></summary><div class="hb7-more"><div>${s.plan&&PLANS[s.plan]?e7(PLANS[s.plan][0])+': ':''}${s.met?'ambition achieved.':'ambition missed.'}${s.pts!=null?' '+s.pts+' pts, '+s.w+'-'+s.d+'-'+s.l+'.':''}${s.top?' Top scorer '+e7(s.top.n)+' ('+s.top.g+').':''}${s.manager?' Manager: '+e7(s.manager)+'.':''} Cash at the close: ${money(s.cash)}.</div>${mem.map(m=>`<p><small>wk ${m.week}</small>${e7(m.text)}</p>`).join('')}</div></details>`;}).join('')
  :`<p class="hb7-empty">The board is blank. Your first line goes up after the final day of ${st.year}/${String(st.year+1).slice(-2)}.</p>`;
 h+=`<div class="hb7-key">★ ambition achieved · tap a season for what happened</div></section>`;
 // legends
 const row=(x,v,u)=>{const inner=`<b>${e7(x.n)}</b>${x.local?'<em>LOCAL</em>':''}${x.here?'':'<small>left</small>'}<span>${v} ${u}</span>`;return x.here?`<button class="lg7-r" data-a="player35" data-x="${e7(encodeURIComponent(x.n))}">${inner}</button>`:`<div class="lg7-r">${inner}</div>`;};
 h+=`<section class="lg7"><div class="k7">LEGENDS OF MILL LANE</div><div class="lg7-grid"><div><h3>Goals</h3>${L.scorers.map(x=>row(x,x.goals,'g')).join('')||'<p class="hb7-empty">No goals yet.</p>'}</div><div><h3>Appearances</h3>${L.apps.map(x=>row(x,x.apps,'apps')).join('')||'<p class="hb7-empty">No games yet.</p>'}</div></div>
 <div class="lg7-local"><b>${L.local.length}</b> ${L.local.length===1?'player':'players'} from Little Harrow's own youth ${L.local.length===1?'has':'have'} played for the first team${L.local.length?': '+L.local.slice(0,4).map(x=>e7(x.n)).join(', ')+(L.local.length>4?' and '+(L.local.length-4)+' more':''):''}.</div></section>`;
 return h;
}
const famArr7=vFam;
vFam=function(){
 let h=famArr7();
 if(st.sub.fam!=='legacy')return h;
 // replace the plain club-history list with the reign; memories stay as the last fold
 h=h.replace(/<details class="fold7r"[^>]*data-k="[^"]*\|CLUB HISTORY"[^>]*>[\s\S]*?<\/details>/,'');
 h=h.replace(/<h2>CLUB HISTORY<\/h2>(?:<div class="panel">[^<]*<\/div>)*/,'');
 const at=h.indexOf('<details class="fold7r"');
 return at>=0?h.slice(0,at)+reign7()+h.slice(at):h+reign7();
};

/* ---------- 3. Your reign at the AGM: the line that makes a season part of a story ---------- */
const agmArr7=agmView56;
agmView56=function(){
 const h=agmArr7(),S=seasons7(),v=st.agm56&&st.agm56.v;if(!v)return h;
 const prev=S[0],n=S.length+1;
 const line=prev?`Season ${n} of your reign. Last year: ${ord(prev.pos)} in the ${divName7(prev.tier)}. This year: ${ord(v.pos)}${v.result==='promoted'||v.result==='champions'?', and up':v.result==='relegated'?', and down':''}.`:`Your first season as chairman, in the books.`;
 return h.replace('</div><div class="nums56">',`<em class="reign7">${e7(line)}</em></div><div class="nums56">`);
};
