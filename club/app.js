"use strict";
// The playable club-building client. Everything shown comes from FrontOfficeClub.view(game),
// which reads the one world state; every button goes through FrontOfficeClub.act().
(function(){
const C=window.FrontOfficeClub,$=id=>document.getElementById(id);
const CLUB="1874 Northwich",SPEEDS=[0,1100,380,90];
let data=null,game=null,v=null,tab="ground",sel="bar",speed=0,timer=null,lastSave=0,busy=false,seenNews=0;
const eur=n=>(n<0?"−€":"€")+Math.abs(Math.round(n)).toLocaleString("en-GB");
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const fmtDate=iso=>{const d=new Date(iso+"T12:00:00Z");return ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"][d.getUTCDay()]+" "+d.getUTCDate()+" "+["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][d.getUTCMonth()]+" "+d.getUTCFullYear();};
function toast(t){const d=document.createElement("div");d.className="toast";d.textContent=t;document.body.appendChild(d);setTimeout(()=>d.remove(),2600);}

// ---------------------------------------------------------------- save (IndexedDB: the world is large)
const DB={open(){return new Promise((ok,no)=>{const r=indexedDB.open("northwich-chairman",1);r.onupgradeneeded=()=>r.result.createObjectStore("saves");r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);});},
  async put(g){try{const db=await this.open();await new Promise((ok,no)=>{const t=db.transaction("saves","readwrite");t.objectStore("saves").put(g,"current");t.oncomplete=ok;t.onerror=()=>no(t.error);});}catch(e){console.warn("save failed",e);}},
  async get(){try{const db=await this.open();return await new Promise((ok,no)=>{const r=db.transaction("saves").objectStore("saves").get("current");r.onsuccess=()=>ok(r.result||null);r.onerror=()=>no(r.error);});}catch(e){return null;}},
  async clear(){try{const db=await this.open();db.transaction("saves","readwrite").objectStore("saves").delete("current");}catch(e){}}};
function save(){lastSave=v?.day||0;return DB.put(game);}

// ---------------------------------------------------------------- start
async function boot(){
  try{
    const inline=document.getElementById("world-data");
    data=inline?JSON.parse(inline.textContent):await (await fetch("../play/england.json")).json();
  }catch(e){$("startStatus").textContent="Could not load the football data: "+e.message;return;}
  $("startStatus").textContent="Ready.";$("newBtn").disabled=false;
  const saved=await DB.get();
  if(saved?.world?.ops){$("contBtn").hidden=false;$("contBtn").onclick=()=>{game=saved;begin();};}
  $("newBtn").onclick=()=>{$("startStatus").textContent="Building the world…";$("newBtn").disabled=true;
    setTimeout(()=>{const club=data.clubs.find(c=>c.name===CLUB);game=C.newGame(data,club.id,Date.now()%100000);begin();save();},30);};
}
function begin(){$("start").hidden=true;$("top").hidden=false;$("tabs").hidden=false;seenNews=game.world.ops.nextId;refresh();}

// ---------------------------------------------------------------- clock
function setSpeed(n){speed=n;clearTimeout(timer);if(n)loop();render();}
function loop(){
  clearTimeout(timer);if(!speed)return;
  timer=setTimeout(()=>{
    if(busy)return loop();busy=true;
    let r;try{r=C.tick(game);}catch(e){busy=false;speed=0;toast("Error: "+e.message);console.error(e);return refresh();}
    busy=false;
    v=C.view(game);
    if(r.ended||v.ended){speed=0;save();return refresh();}
    if(r.pause||v.pending.some(p=>p.pause&&!p.seen)){speed=0;v.pending.forEach(p=>p.seen=true);game.world.ops.pending.forEach(p=>p.seen=true);tab="today";save();}
    else if(v.day-lastSave>=14)save();
    render();loop();
  },SPEEDS[speed]);
}
function act(a,msg){
  try{a.type==="facility"?C.startFacility(game,a.key):C.act(game,a);if(msg)toast(msg);}catch(e){toast(e.message);}
  refresh();
}
function refresh(){v=C.view(game);render();}

// ---------------------------------------------------------------- render
function render(){
  if(!v)return;
  if(v.ended)return renderEnd();
  const unread=v.news.filter(n=>n.id>=seenNews).length;
  $("top").innerHTML=`<div class="row"><div class="grow"><div class="club">${esc(v.club)}</div><div class="date">${fmtDate(v.date)}</div></div>
    <div class="clock">${["❚❚","▶","▶▶","▶▶▶"].map((l,i)=>`<button class="${speed===i?"on":""}" data-speed="${i}" aria-label="${i?"speed "+i:"pause"}">${l}</button>`).join("")}</div></div>
    <div class="stats"><div class="stat"><span>Cash</span><b class="${v.money.cash<0?"neg":""}">${eur(v.money.cash)}</b></div>
    <div class="stat"><span>Members' trust</span><b>${v.trust}/100</b></div>
    <div class="stat"><span>League</span><b>#${v.rank} of ${v.size}</b></div>
    <div class="stat"><span>Members</span><b>${v.members.toLocaleString("en-GB")}</b></div></div>`;
  const tabs=[["today","Today",v.pending.length],["ground","Ground"],["match","Matchday"],["money","Money"],["members","Members"]];
  $("tabs").innerHTML=tabs.map(([k,l,dot])=>`<button class="${tab===k?"on":""}" data-tab="${k}">${l}${dot?'<span class="dot"></span>':""}</button>`).join("");
  $("main").innerHTML=({today,ground,match,money,members})[tab]();
}
function pendingCards(){
  return v.pending.map(p=>`<div class="card pending"><p class="k">${esc(p.date)} · needs your answer</p><h3>${esc(p.title)}</h3><p>${esc(p.text)}</p>${chain(p.chain)}
    <div>${p.choices.map(c=>`<button class="btn ${c===p.choices[p.choices.length-1]?"ghost":""}" data-answer="${p.id}" data-key="${esc(c.key)}">${esc(c.label)}</button>`).join("")}</div>
    <p class="small muted">If you don't answer, the last option happens on its own.</p></div>`).join("");
}
const chain=c=>c&&c.length?`<ul class="chain">${c.filter(Boolean).map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`:"";
function newsList(items){return items.map(n=>`<div class="news ${esc(n.kind)}"><div class="small muted">${esc(n.date)}</div><div class="t">${esc(n.title)}</div>${n.text?`<div class="small">${esc(n.text)}</div>`:""}${chain(n.chain)}</div>`).join("");}
function today(){
  seenNews=game.world.ops.nextId;
  const busy=v.assets.filter(a=>a.project).map(a=>a.project).concat(v.stands.filter(s=>s.project).map(s=>s.project),v.facilities.filter(f=>f.active).map(f=>f.active));
  return `${pendingCards()}
  ${v.pending.length?"":`<div class="card"><p class="k">${esc(v.league)} · tier ${v.tier}</p><h3>${speed?"Time is running":"Paused"}</h3><p class="small">${speed?"The clock stops by itself when someone needs you.":"Press ▶ to let the days run. Build, set policies and answer people whenever you like; nothing waits for a turn."}</p>${v.objective?`<p class="small muted">Board objective (engine): ${esc(v.objective)}</p>`:""}</div>`}
  ${busy.length?`<div class="card"><p class="k">Under construction</p>${busy.map(p=>`<div class="progress"><b>${esc(p.name)}</b> · ${p.left!=null?p.left+" days left"+(p.status!=="building"?" · "+esc(p.status):""):p.remaining+" weeks left"}</div>`).join("")}</div>`:""}
  <h2>News</h2>${newsList(v.news.slice(0,30))}`;
}

// The ground plan: each shape is an asset; tap to see what it does and what you can start.
function ground(){
  const A=Object.fromEntries(v.assets.map(a=>[a.key,a])),S=v.stands;
  const hit=(key,shape,label,fill)=>`<g class="hit ${sel===key?"sel":""}" data-sel="${key}">${shape.replaceAll("FILL",fill)}${label}</g>`;
  const cond=c=>c<45?"#b3543f":c<65?"#b08a3c":"#857e70";
  const stand=(i,x,y,w,h)=>{const s=S[i];return hit("stand"+i,`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="FILL" stroke="${s.roof?"#3a3630":"none"}" stroke-width="${s.roof?3:0}"/>`,`${w<h?`<text x="${x+w/2}" y="${y+h/2-4}" text-anchor="middle" class="lbl">${esc(s.name[0])}</text><text x="${x+w/2}" y="${y+h/2+12}" text-anchor="middle" class="lbl">${s.seats}${s.project?"⚒":""}</text>`:`<text x="${x+w/2}" y="${y+h/2+4}" text-anchor="middle" class="lbl">${esc(s.name)} ${s.seats}${s.roof?" · roof":""}${s.project?" ⚒":""}</text>`}`,cond(s.condition));};
  const box=(key,x,y,w,h,label,fill)=>hit(key,`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="FILL"/>`,`<text x="${x+w/2}" y="${y+h/2+4}" text-anchor="middle" class="lbl">${label}${A[key]?.project?" ⚒":""}</text>`,fill);
  const lights=[[40,40],[420,40],[40,250],[420,250]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="9" fill="FILL"/>`).join("");
  const pitchFill=A.pitch.level===2?"#3f7f6a":"var(--pitch)";
  const svg=`<svg class="plan" viewBox="0 0 460 400" role="img" aria-label="Ground plan">
    <rect x="0" y="0" width="460" height="400" rx="12" fill="var(--chip)"/>
    ${hit("pitch",`<rect x="70" y="70" width="320" height="150" rx="3" fill="FILL" stroke="#fff" stroke-opacity=".7"/>`,`<line x1="230" y1="70" x2="230" y2="220" stroke="#fff" stroke-opacity=".6"/><circle cx="230" cy="145" r="22" fill="none" stroke="#fff" stroke-opacity=".6"/><text x="230" y="214" text-anchor="middle" class="lbl">${esc(A.pitch.now)}${A.pitch.project?" ⚒":""}</text>`,pitchFill)}
    ${stand(0,70,30,320,32)}${stand(2,70,228,320,32)}${stand(3,22,70,40,150)}${stand(1,398,70,40,150)}
    ${hit("floodlights",lights,"",A.floodlights.level?"#e8d27a":"#c9c2b3")}
    ${box("bar",22,282,150,64,"Clubhouse bar","#7a1f2b")}
    ${box("hall",22,350,150,38,A.hall.level?"Function room":"+ function room",A.hall.level?"#93404b":"#b9b1a2")}
    ${box("kiosk",184,282,80,48,"Kiosk","#a8701a")}
    ${box("shop",184,336,80,52,A.shop.level?"Shop":"+ shop",A.shop.level?"#5b6f8f":"#b9b1a2")}
    ${box("turnstiles",276,282,90,48,"Turnstiles ×"+(A.turnstiles.level===0?2:A.turnstiles.level===1?3:5),"#55504a")}
    ${box("solar",276,336,90,52,A.solar.level?"Solar ☀":"+ solar","#b9b1a2")}
    ${box("facilities",378,282,60,106,"Club","#2f6b3a")}
  </svg>`;
  return `<div class="card" style="padding:10px">${svg}<p class="small muted" style="margin:6px 4px 0">Tap any part of the ground. Capacity ${v.capacity.toLocaleString("en-GB")}${v.usable<v.capacity?` (${v.usable} usable)`:""}.</p></div>
  ${detail()}
  <h2>How the club runs</h2>${policies()}`;
}
function cost(q){return q?eur(q.cost):"";}
function detail(){
  if(sel.startsWith("stand")){
    const s=v.stands[+sel.slice(5)],q=[["renovate","Renovate",s.renovate],["expand","Extend",s.expand],["roof","Put a roof on",s.roofQuote]].filter(x=>x[2]);
    return `<div class="card"><p class="k">Stand · engine</p><h3>${esc(s.name)} stand</h3><p class="small">${s.seats} places · ${s.roof?"covered":"no roof"} · condition ${s.condition}/100${s.condition<45?" — below 45 the safety officer closes a quarter of it":""}</p>${condBar(s.condition)}
      ${s.project?`<p class="progress">⚒ ${esc(s.project.name)}: ${s.project.remaining} weeks left</p>`:q.map(([k,l,x])=>`<div style="margin-top:8px"><b>${l}</b> · ${eur(x.cost)} · ${x.weeks} weeks${x.seats?" · +"+x.seats+" places":""}${x.closure?" · "+x.closure+" places closed while building":""}${x.reason?` <span class="neg">· ${esc(x.reason)}</span>`:""}<br>
        <button class="btn" data-act='${JSON.stringify({type:"stand",kind:k,index:s.index})}' ${x.available?"":"disabled"}>Pay from cash</button>${x.loan?`<button class="btn ghost" data-act='${JSON.stringify({type:"stand",kind:k,index:s.index,finance:true})}' ${x.available?"":"disabled"}>Borrow ${eur(x.loan)}</button>`:""}</div>`).join("")}</div>`;
  }
  if(sel==="facilities")return `<div class="card"><p class="k">Club buildings · engine facilities</p><h3>Training, medical, academy and more</h3><p class="small muted">These change the football itself (the engine reads them). Start as many as you can pay for.</p>
    ${v.facilities.map(f=>`<div style="margin-top:10px"><b>${esc(f.name)}</b> · level ${f.level}${f.active?` · ⚒ ${f.active.remaining} weeks left`:f.quote.level>=5?" · maximum":` · next ${eur(f.quote.cost)}, ${f.quote.weeks} weeks${f.quote.prerequisite?` <span class="neg">· ${esc(f.quote.prerequisite)}</span>`:""}<br><button class="btn" data-act='${JSON.stringify({type:"facility",key:f.key})}' ${f.quote.available?"":"disabled"}>Start</button>`}</div>`).join("")}</div>`;
  const a=v.assets.find(x=>x.key===sel);if(!a)return "";
  return `<div class="card"><p class="k">${esc(a.name)} · level ${a.level} of ${a.max}</p><h3>${esc(a.now)}</h3><p class="small">${esc(a.service)}</p>${condBar(a.condition)}
    ${a.project?`<p class="progress">⚒ ${esc(a.project.name)}: ${a.project.status==="awaiting-grant"?"waiting for the grant decision":a.project.left+" of "+a.project.days+" days left"+(a.project.status==="paused"?" · <b class='neg'>stopped: no money</b>":"")}</p>`:`
    ${a.options.length?a.options.map(n=>`<div style="margin-top:8px"><b>${esc(n.name)}</b> · ${eur(n.cost)} · ${n.days} days<br>
      <button class="btn" data-act='${JSON.stringify({type:"build",asset:a.key,level:n.level})}'>Pay from cash</button>
      <button class="btn ghost" data-act='${JSON.stringify({type:"build",asset:a.key,level:n.level,funding:"loan"})}'>Bank loan</button>
      ${n.grant?`<button class="btn ghost" data-act='${JSON.stringify({type:"build",asset:a.key,level:n.level,funding:"grant"})}'>Apply for ${eur(n.grant)} grant</button>`:""}</div>`).join(""):`<p class="small muted">Fully built.</p>`}
    ${a.condition<90?`<div style="margin-top:8px"><b>Overhaul</b> · ${eur(a.refurb.cost)} · ${a.refurb.days} days<br><button class="btn ghost" data-act='${JSON.stringify({type:"build",asset:a.key,refurb:true})}'>Overhaul</button></div>`:""}`}
    <p class="small muted" style="margin-top:8px">Paid as the work goes on. If the cash runs out, the contractor stops until you can pay.</p></div>`;
}
function condBar(c){return `<div class="bar ${c<45?"bad":c<65?"warn":""}" title="condition ${c}"><i style="width:${c}%"></i></div>`;}
function policies(){
  const P=v.policyOptions,row=(key)=>`<div class="card"><p class="k">${esc(P[key].label)}</p><div class="chips">${Object.entries(P[key].options).map(([k,l])=>`<button class="chip ${v.policies[key]===k?"on":""}" data-act='${JSON.stringify({type:"policy",key,value:k})}'>${esc(l)}</button>`).join("")}</div></div>`;
  return row("pitch")+row("bar")+row("upkeep")+
  `<div class="card"><p class="k">Ticket prices · engine</p><div class="chips">${v.ticketing.options.map(o=>`<button class="chip ${v.ticketing.current===o.key?"on":""}" data-act='${JSON.stringify({type:"ticketing",key:o.key})}'>${esc(o.name)} · €${o.price}</button>`).join("")}</div><p class="small muted">Expected crowd: ${v.ticketing.options.map(o=>esc(o.name)+" "+o.crowd).join(" · ")}</p></div>
  <div class="card"><p class="k">Paid staff</p>${v.staff.map(s=>`<div style="margin:6px 0"><b>${esc(s.name)}</b> · €${s.wage}/week<br><span class="small muted">${esc(s.does)}</span><br><button class="btn ${s.hired?"ghost":""}" data-act='${JSON.stringify({type:s.hired?"fire":"hire",role:s.key})}'>${s.hired?"Let go":"Hire"}</button></div>`).join("")}</div>`;
}
function match(){
  const m=v.ledger.find(x=>!x.week);
  const led=m?`<div class="card"><p class="k">Last home match · ${esc(m.date)}</p><h3>${esc(v.club)} ${esc(m.score)} ${esc(m.opponent)}</h3><p class="small">${m.attendance} spectators of ${m.capacity} · service ${m.service}% · volunteers ${m.volunteers.have} for ${m.volunteers.need} jobs</p>
    <table>${m.lines.map(l=>`<tr><td>${esc(l.label)}${l.note?`<div class="small muted">${esc(l.note)}</div>`:""}</td><td class="n ${l.value<0?"neg":""}">${eur(l.value)}</td></tr>`).join("")}<tr><td><b>Matchday total</b></td><td class="n"><b>${eur(m.net)}</b></td></tr></table>
    ${m.lost>0?`<p class="small neg">Not taken: ${eur(m.lost)} — people who wanted a drink or food and didn't get one.</p>`:""}
    <p class="small muted">Jobs: bar ${m.volunteers.need_.bar} · kiosk ${m.volunteers.need_.kiosk} · turnstiles ${m.volunteers.need_.gates} · stewards ${m.volunteers.need_.stewards}${m.volunteers.need_.shop?" · shop 1":""}</p></div>`:`<div class="card"><p class="muted">No home league match yet. The season starts mid-August.</p></div>`;
  return led+`<div class="card"><p class="k">${esc(v.league)}</p><table><tr><th>#</th><th>Club</th><th class="n">P</th><th class="n">GD</th><th class="n">Pts</th></tr>${v.table.map(r=>`<tr class="${r.me?"me":""}"><td>${r.pos}</td><td>${esc(r.name)}</td><td class="n">${r.p}</td><td class="n">${r.gd}</td><td class="n">${r.pts}</td></tr>`).join("")}</table></div>`;
}
function money(){
  const m=v.money,k=(l,x,d)=>`<div class="stat"><span>${l}</span><b class="${x<0?"neg":""}">${eur(x)}</b><div class="small muted">${d}</div></div>`;
  const wk=v.ledger.find(x=>x.week);
  return `<div class="card money"><p class="k">Six kinds of money</p><div class="grid2">
    ${k("Cash",m.cash,"in the bank today")}${k("Committed",m.committed,"still to pay on work underway")}
    ${k("Contingent",m.contingent,"grants applied for, not yet decided")}${k("Restricted",m.restricted,"grant money, only for its project")}
    ${k("Debt",m.debt,"loans still owed")}${k("This season",m.profit,"cash now minus cash at the start")}</div>
    <p class="small muted">Free to spend: ${eur(m.free)}. The finance director keeps a reserve of ${eur(m.reserve)} for engine projects.</p></div>
  <div class="card"><p class="k">Raise money</p><p class="small">A community share issue: members buy shares in their own club. Not a loan, nothing to repay. It raises more when trust is high, and less each time you ask in the same season.</p><button class="btn" data-act='{"type":"shares"}'>Open a share issue</button></div>
  ${wk?`<div class="card"><p class="k">The last week between matches · ${esc(wk.date)}</p><table>${wk.lines.map(l=>`<tr><td>${esc(l.label)}</td><td class="n ${l.value<0?"neg":""}">${eur(l.value)}</td></tr>`).join("")}<tr><td><b>Net</b></td><td class="n"><b>${eur(wk.net)}</b></td></tr></table></div>`:""}
  ${v.loans.length?`<div class="card"><p class="k">Loans</p>${v.loans.map(L=>`<div class="small">${esc(L.name)} · ${eur(L.balance)} left · ${(L.rate*100).toFixed(1)}%</div>`).join("")}</div>`:""}
  ${v.grants.length?`<div class="card"><p class="k">Grants</p>${v.grants.map(g=>`<div class="small">${esc(g.name)} · ${eur(g.amount)} · ${esc(g.status)}</div>`).join("")}</div>`:""}`;
}
function members(){
  const yes=Math.max(0,Math.min(100,Math.round(18+v.trust*.8))),id=v.identity,total=Object.values(id.tallies).reduce((a,b)=>a+b,0)||1;
  const names={community:"Community",commercial:"Business",football:"Football",prudence:"Careful",benefactor:"Backer"};
  return `<div class="card"><p class="k">Re-election at the AGM, every summer</p><h3>If the vote were today: ${yes}% for you ${yes>=50?'<span class="pos">· re-elected</span>':'<span class="neg">· voted out</span>'}</h3>${condBar(v.trust)}<p class="small">Members' trust ${v.trust}/100. You need 50% of the votes. If trust reaches 0 mid-season, an extraordinary meeting removes you.</p></div>
  <div class="card"><p class="k">What the club is becoming</p><h3>${esc(id.label)}</h3><p class="small muted">Nobody chose this. It comes from what you do. Members reward a club that knows what it is, and grumble when it keeps changing.</p>
    <div class="idbars">${Object.entries(id.tallies).map(([k,n])=>`<div><span>${names[k]}</span><div class="bar"><i style="width:${Math.round(n/total*100)}%"></i></div><span class="small">${Math.round(n/total*100)}%</span></div>`).join("")}</div></div>
  <div class="card"><div class="grid2"><div class="stat"><span>Members</span><b>${v.members.toLocaleString("en-GB")}</b></div><div class="stat"><span>Volunteers</span><b>${v.volunteers.count}</b><div class="small muted">morale ${v.volunteers.morale}/100 · ~${v.volunteers.available} turn up</div></div>
    <div class="stat"><span>Supporters' mood (engine)</span><b>${v.stakeholders.fans}/100</b></div><div class="stat"><span>Staff mood (engine)</span><b>${v.stakeholders.staff}/100</b></div></div></div>
  <div class="card"><p class="k">Why trust moved</p>${v.trustLog.length?v.trustLog.map(t=>`<div class="small"><span class="${t.delta>=0?"pos":"neg"}">${t.delta>0?"+":""}${t.delta}</span> · ${esc(t.date)} · ${esc(t.reason)}</div>`).join(""):'<p class="small muted">Nothing yet. Members form a view every four weeks.</p>'}</div>
  <div class="card"><p class="k">Ground grading for the next step up (simplified)</p>${v.grading.map(g=>`<div class="small">${g.ok?"✔":"✘"} ${esc(g.label)}</div>`).join("")}<p class="small muted">Shown as advice. The engine does not yet refuse promotion on grading.</p></div>
  ${v.seasons.length?`<div class="card"><p class="k">Seasons</p>${v.seasons.map(s=>`<div class="small">${s.year}/${String(s.year+1).slice(2)} · #${s.rank} ${esc(s.league)} · crowd ${s.attendance} · ${s.election?s.election.yes+"% at the AGM":""} · ${esc(s.identity)}</div>`).join("")}</div>`:""}
  <div class="card"><button class="btn ghost" id="restart">Start again</button></div>`;
}
function renderEnd(){
  $("tabs").hidden=true;
  $("main").innerHTML=`<div class="card pending" style="margin-top:24px"><p class="k">${esc(v.date)}</p><h2>You are no longer chairman</h2><p>${esc(v.ended.reason)}.</p>
    <p class="small">${v.seasons.length} season(s). ${v.members} members, ${v.volunteers.count} volunteers. The club was becoming: ${esc(v.identity.label)}.</p>
    ${chain(v.trustLog.slice(0,6).map(t=>(t.delta>0?"+":"")+t.delta+" "+t.reason))}
    <button class="btn" id="restart">Stand again (new game)</button></div><h2>Last news</h2>${newsList(v.news.slice(0,12))}`;
}
document.addEventListener("click",e=>{
  const b=e.target.closest("[data-speed],[data-tab],[data-sel],[data-act],[data-answer],#restart");if(!b)return;
  if(b.dataset.speed!=null)return setSpeed(+b.dataset.speed);
  if(b.dataset.tab){tab=b.dataset.tab;return render();}
  if(b.dataset.sel){sel=b.dataset.sel;return render();}
  if(b.dataset.answer)return act({type:"answer",id:+b.dataset.answer,key:b.dataset.key});
  if(b.dataset.act)return act(JSON.parse(b.dataset.act));
  if(b.id==="restart"){if(!confirm("Start a new game? The saved game is replaced."))return;speed=0;clearTimeout(timer);DB.clear();location.reload();}
});
window.__club={get game(){return game},get view(){return v},tick:()=>{C.tick(game);refresh();}};
boot();
})();
