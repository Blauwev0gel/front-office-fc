var render=render__v4;
var renderNav=renderNav__v1;
var renderTop=renderTop__v2;
var renderBar=renderBar__v1;

function renderTop__v0(){
 $('#top').innerHTML=`${badge(ME,28)}<div><div class="tb-n">${ME.name}</div><div class="tb-d">${st.phase==='mon'?'MON':'SUN'} · WK ${st.week}/31</div></div>
 <div class="tb-r"><span class="cash ${st.cash<0?'bad':''}">${money(st.cash)}</span><button class="ib" data-a="inbox" aria-label="Background news">${icon('mail',18)}</button><button class="notes-btn" data-a="savev2">Save</button><button class="notes-btn" data-a="notes">Notes</button></div>`;
 const M=[[6,'Window shuts',0],[7,'Derby',1],[10,'Cup R1',1],[24,'Winter',0],[30,'Deadline day',1],[31,'Final day · AGM',1]];
 const next=M.find(m=>m[0]>=st.week)||M[M.length-1];
 $('#strip').innerHTML=`<div class="st-l"><span>Season ${st.year}/${String(st.year+1).slice(-2)} · <b>${ord(posOf('LHA'))}</b> in ${division()}</span><span>Next: <b>${next[1]}</b> wk ${next[0]}</span></div><div class="st-bar"><div class="st-fill" style="width:${st.week/31*100}%"></div>${M.map(m=>`<i class="st-m ${m[2]?'big':''}" style="left:${m[0]/31*100}%" title="${m[1]}"></i>`).join('')}<i class="st-now" style="left:${st.week/31*100}%"></i></div>`;
}
function renderNav__v0(){
 const tabs=[['week','Week','house',st.owner.length],['team','Team','ball',0],['club','Club','shirt',0],['town','Town','crown',0],['fam','Family','star',0]];
 $('#nav').innerHTML=tabs.map(([k,n,ic,b])=>`<button class="${st.tab===k?'on':''}" data-a="tab" data-x="${k}">${icon(ic,16)}<span>${n}</span>${b?`<i>${b}</i>`:''}</button>`).join('');
}
function renderBar__v0(){
 if(st.phase==='sun'){$('#bar').innerHTML=`<div class="t"><b>Sunday</b>${st.last?st.last.line:''}</div><button class="go" data-a="nextweek">${st.week===31?'NEXT SEASON':'WEEK '+(st.week+1)} ▶</button>`;return;}
 const f=nextFix(),o=oppOf(f);
 $('#bar').innerHTML=`${badge(o,22)}<div class="t"><b>Saturday: ${o.name}</b>${f[2]==='H'?'Home, Mill Lane':'Away'}${f[1]===RIVAL?' · <span class="bad">DERBY</span>':''}</div><button class="go match" data-a="matchday">PLAY ▶</button>`;
}
function showNotes(){
 const key=$('#mscreen').innerHTML?'match':st.phase==='sun'&&st.tab==='week'?'sun':st.tab;
 sheet(`<h3>Ontwerpnotities</h3><div class="dim small" style="margin-bottom:8px">Voor de eigenaar: waarom dit scherm zo is. Geen onderdeel van het spel.</div>${(NOTES[key]||NOTES.week).map(([t,b])=>`<div class="note"><b>${t}.</b> ${b}</div>`).join('')}<button class="btn" data-a="close">Sluiten</button>`);
}

/* ============ router ============ */
function render__v0(){
 BN=0;renderTop();renderNav();renderBar();
 $('#main').innerHTML=st.phase==='sun'&&st.tab==='week'?vSunday():{week:vWeek,team:vTeam,club:vClub,town:vTown,fam:vFam,office:officeHTML}[st.tab]();
}
document.addEventListener('click',e=>{const el=e.target.closest('[data-a]');if(!el)return;const fn=ACT[el.dataset.a];if(!fn)return;const r=fn(el.dataset);if(r!=='nr')render();});
$('#sheet').addEventListener('click',e=>{if(e.target.id==='sheet')$('#sheet').classList.remove('on');});
var ACT_nextweek__v0=ACT.nextweek;function ACT_nextweek__v1(){if(st.week>=31)advanceSeason();else ACT_nextweek__v0();}
function render__v1(){render__v0();saveGame();}
function render__v2(){render__v1();if(st.tab==='office'){$('#main').innerHTML=officeHTML();}const el=$('#top');if(el&&typeof el.innerHTML==='string')el.innerHTML=el.innerHTML.replace('aria-label="Background news"','aria-label="Chairman’s inbox"').replace('</button><button class="notes-btn" data-a="savev2">','<span class="mailcount">'+unread()+'</span></button><button class="notes-btn" data-a="savev2">');}
function ACT_nextweek__v2(){ACT_nextweek__v1();if(st.tab==='office')st.tab='week';}
function renderNav__v1(){renderNav__v0();const n=$('#nav');if(n)n.innerHTML=n.innerHTML.replace(/<button class="([^"]*)" data-a="tab" data-x="week">([\s\S]*?)<\/button>/,(_,c,h)=>'<button class="'+(st.tab==='office'?'on':c)+'" data-a="tab" data-x="week">'+h.replace(/<i>\d+<\/i>/,'')+'</button>');}
function renderTop__v1(){renderTop__v0();$('#top').innerHTML=$('#top').innerHTML.replace(/<button class="notes-btn" data-a="notes">Notes<\/button>/,'<button class="notes-btn" data-a="notes" aria-label="Game notes">?</button>');}
// Less chrome: the game autosaves on every render, so the Save button goes; help explains it.
function renderTop__v2(){renderTop__v1();const b=$('#top [data-a="savev2"]');if(b)b.remove();}
var ACT_notes__v0=ACT.notes;function ACT_notes__v1(d){const r=ACT_notes__v0?ACT_notes__v0(d):undefined;const s=$('#sheet .sh')||$('#sheet');if(s&&!s.innerHTML.includes('autosave48'))s.insertAdjacentHTML('afterbegin','<p class="small dim autosave48">Your game saves automatically in this browser.</p>');return r;}
function ACT_nextweek__v3(d){if(st.week>=31&&st.phase==='sun'&&!st.agm56){st.agm56={v:verdict56(),choice:null};st.tab='week';window.scrollTo(0,0);return;}return ACT_nextweek__v2(d);}
function renderBar__v1(){if(st.agm56){$('#bar').innerHTML='<div class="t"><b>Annual general meeting</b>'+(st.agm56.choice?PLANS[st.agm56.choice][0]:'Choose next season’s ambition')+'</div><button class="go" data-a="agmstart56"'+(st.agm56.choice?'':' style="opacity:.5"')+'>START '+(st.year+1)+'/'+String(st.year+2).slice(-2)+' ▶</button>';return;}renderBar__v0();}
function render__v3(){render__v2();if(st.focus56){const t=st.focus56;st.focus56=null;const h=[...document.querySelectorAll('#main h2')].find(e=>e.textContent.toUpperCase().includes(t));if(h){const y=h.getBoundingClientRect().top+window.scrollY-120;window.scrollTo(0,Math.max(0,y));h.classList.add('focus56');}}}
function render__v4(){render__v3();retext56($('#main'));retext56($('#bar'));}
