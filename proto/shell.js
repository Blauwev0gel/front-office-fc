"use strict";
// Shared shell for the minimal prototypes: the real engine, world and club layer, one career, one clock.
const E=FootballSim,W=FrontOfficeWorld,C=FrontOfficeClub,$=id=>document.getElementById(id);
const esc=x=>String(x??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);
const eur=n=>(n<0?"−€":"€")+Math.abs(Math.round(n)).toLocaleString("en-GB");
const fmt=d=>new Date(d+"T12:00:00Z").toLocaleDateString("en-GB",{weekday:"short",day:"numeric",month:"short",timeZone:"UTC"});
const ord=n=>n+(["th","st","nd","rd"][(n%100>10&&n%100<14)?0:n%10]||"th");
let game,data,lastWeek=null;
function boot(render){data=JSON.parse($("world-data").textContent);const club=data.clubs.find(c=>c.name==="1874 Northwich");
  game=C.newGame(data,club.id,Date.now()%100000);C.govView(game);window.R=render;draw();}
function draw(){const v=C.view(game);document.body.dataset.ended=!!v.ended;$("app").innerHTML=v.ended?endScreen(v):R(v);}
function act(a){try{C.act(game,a);}catch(e){toast(e.message);}draw();}
function run(r){try{C.respond(game,r);}catch(e){toast(e.message);}closeSheet();draw();}
function toast(t){const n=$("toast");n.textContent=t;n.hidden=false;clearTimeout(n.t);n.t=setTimeout(()=>n.hidden=true,2600);}
// One week: tick day by day to Sunday; stop for a required decision. Matches are collected for the report.
function nextWeek(){const s=game.world,n0=game.history.length,o=s.ops,before={cash:s.clubs[s.owner.club].finance.cash,vote:C.politics(game).vote.yes,moods:Object.fromEntries(C.politics(game).factions.map(f=>[f.key,f.mood])),news:o.nextId,town:C.townView(game).pop};
  let stop=null;
  for(let i=0;i<7;i++){if(s.owner.ended)break;const st=C.calendarStop(game);if(st?.required){stop=st;break;}C.tick(game);if(o.dow===0&&i>0)break;}
  const me=s.owner.club,matches=[];for(const h of game.history.slice(n0))for(const m of h.matches||[])if(m.h===me||m.a===me)matches.push(s.clubs[m.h].name+" "+m.hg+"–"+m.ag+" "+s.clubs[m.a].name+(m.friendly?" (friendly)":""));
  const P=C.politics(game);lastWeek={matches,cash:s.clubs[me].finance.cash-before.cash,vote:P.vote.yes-before.vote,moods:P.factions.map(f=>({name:f.name,d:f.mood-before.moods[f.key]})),news:C.inbox(game).feed.filter(f=>f.id>=before.news&&!/payroll and operating|^Football meeting/i.test(f.title)).slice(0,6),town:C.townView(game).pop-before.town,stop};
  draw();if(stop)openNeed(stop.id);else showWeek();}
function showWeek(){const w=lastWeek;if(!w)return;sheet(`<h2>This week</h2>
  ${w.matches.length?w.matches.map(m=>`<p class="big">⚽ ${esc(m)}</p>`).join(""):`<p class="soft">No match this week.</p>`}
  <div class="deltas"><span>Cash<b class="${w.cash<0?"neg":""}">${w.cash>=0?"+":""}${eur(w.cash)}</b></span><span>Vote<b class="${w.vote<0?"neg":""}">${w.vote>=0?"+":""}${w.vote}</b></span><span>Town<b>+${w.town}</b></span></div>
  ${w.news.map(f=>`<p>• ${esc(f.title)}</p>`).join("")}<button class="go" onclick="closeSheet()">OK</button>`);}
function needs(){return C.inbox(game).needs;}
function openNeed(id){const n=needs().find(x=>x.id===id);if(!n)return;const d=n.dossier;
  const opts=(d?d.options.map((o,i)=>({label:o.label,run:{club:{type:"case",id:n.id,choice:i}},fx:o.effects})):(n.options||[]).map(o=>({label:o.label,run:o.run})));
  sheet(`<small class="soft">${esc(n.from||"The club")}</small><h2>${esc(n.title)}</h2><p>${esc(d?.summary||n.text||"")}</p>
   ${(d?.people||[]).map(p=>`<p class="quote"><b>${esc(p.name)}</b> ${esc(p.quote||"")}</p>`).join("")}
   ${opts.length?opts.map(o=>`<button class="opt" onclick='run(${JSON.stringify(o.run).replace(/'/g,"&#39;")})'>${esc(o.label)}${(o.fx||[]).map(e=>`<small class="${e.good?"g":"b"}">${e.good?"↑":"↓"} ${esc(e.text)}</small>`).join("")}</button>`).join(""):`<p class="soft">Open this in the full game.</p>`}
   <button class="later" onclick="closeSheet()">Later</button>`);}
function sheet(h){$("sheet").innerHTML=`<div class="sh">${h}</div>`;$("sheet").hidden=false;}
function closeSheet(){$("sheet").hidden=true;}
function topBar(v){const N=v.next,me=v.table.find(r=>r.me);return `<header><div><b>${esc(v.club)}</b><small>${fmt(v.date)} · ${me?.p?ord(v.rank)+" of "+v.size:"pre-season"} · ${eur(v.money.cash)}</small></div><button class="cont" onclick="nextWeek()">Continue ›</button></header>
  ${N?`<div class="fixture">Next: ${N.home?"":"at "}${esc(N.opponent)} · ${fmt(N.date)}${N.friendly?" · friendly":""}</div>`:""}`;}
function needList(){const N=needs();return N.length?`<h3>Waiting for you</h3>${N.slice(0,4).map(n=>`<button class="row" onclick="openNeed('${n.id}')"><b>${esc(n.title)}</b><small>${esc(n.from||"")}${n.days!=null?" · "+n.days+" days":""}</small></button>`).join("")}`:"";}
function endScreen(v){return `<div class="end"><h1>Your time is over</h1><p>${esc(v.ended?.reason||v.ended||"The members voted you out.")}</p><button class="go" onclick="location.reload()">Start again</button></div>`;}
