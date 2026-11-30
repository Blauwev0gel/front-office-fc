/* ================= NORTHMARCH VI.1: READABLE, GAME-LIKE CHROME ================= */
function renderCont(){
  const my=S.my; const s=SCHED[S.week]||{t:'none'}; const nm=nextMatch(); let lbl='NEXT WEEK', main='', sub='', opp=null, ic='cal';
  if(my.gameOver){ lbl='THE END'; main='The story has ended'; ic='book'; }
  else if(my.pending.includes('agm')){ lbl='AGM'; main='Annual General Meeting'; sub='Review the season, set the plan'; ic='board'; }
  else if(s.t!=='none'&&nm&&nm.w===S.week){ opp=S.C[nm.h===my.club?nm.a:nm.h]; lbl='PLAY'; main=opp.name; sub=(nm.comp==='C'?CUP_ROUNDS[s.r]:DIVN[myClub().div])+' · '+(nm.h===my.club?'Home':'Away'); }
  else { main=s.t==='cup'?'Cup week — we are out':inWindow(S.week)?'Transfer window open':S.week>=SEASON_WEEKS?'Season finale':'No match this week'; if(nm){ const o=S.C[nm.h===my.club?nm.a:nm.h]; sub='Next: '+o.name+' · week '+nm.w; } }
  const pd=pendingDecisions().filter(m=>m.exp<=S.t+1).length;
  $('#cont').innerHTML=`<div class="abar">${opp?`<span class="ab-b">${badge(opp,24)}</span>`:`<span class="ab-i">${icon(ic,18)}</span>`}<div class="ab-t"><b>${esc(main)}</b><span>${esc(sub)}${pd?`${sub?' · ':''}<em>${pd} decision${pd>1?'s':''} will default</em>`:''}</span></div><button class="go2 ${opp?'match':''}" data-a="advance">${esc(lbl)}<i>▶</i></button></div>`;
}
function renderNav(){
  const pend=pendingDecisions().length, unread=S.my.inbox.filter(m=>m.done&&!m.read).length;
  const asm=S.assembly&&!S.assembly.done&&S.assembly.myVote==null; const win=inWindow(S.week);
  const tabs=[['office','Home','house',pend?`<i class="dot">${pend}</i>`:unread?`<i class="dot hot">${unread}</i>`:''],['football','Football','ball',win?'<i class="dot hot">T</i>':''],['club','Club','shirt',''],['power','Power','crown',asm?'<i class="dot">!</i>':''],['dyn','Dynasty','star','']];
  $('#nav').innerHTML=tabs.map(([k,n,ic,b])=>`<button class="${UI.tab===k?'on':''}" data-a="tab" data-x="${k}">${icon(ic,16)}<span>${n}</span>${b}</button>`).join('');
}
