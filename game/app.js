{
"use strict";
const DATA="england.json";
const $=s=>document.querySelector(s);
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const money=v=>{const n=Math.round(v||0),a=Math.abs(n);return (n<0?"−":"")+"€"+(a>=1e6?(a/1e6).toFixed(1)+"m":a>=1e4?Math.round(a/1e3)+"k":a.toLocaleString("en-GB"));};
const DEPT={coach:"First team",technical:"Squad building",scouting:"Scouting",youth:"Youth academy",medical:"Medical",commercial:"Commercial",infrastructure:"Ground and facilities",finance:"Finance",club:"Club"};
const REPLACE={coach:"coach",technical:"technical",commercial:"commercial",infrastructure:"infrastructure",finance:"finance"};
const ICON={club:'<path d="M4 21V9l8-6 8 6v12h-5v-6H9v6z"/>',desk:'<path d="M3 13h18M5 13l2-7h10l2 7v6H5z"/>',week:'<circle cx="12" cy="12" r="8"/><path d="M12 7v5l3 2"/>',numbers:'<path d="M5 20V10M12 20V4M19 20v-7"/>',development:'<circle cx="9" cy="7" r="3"/><path d="M3 20v-4a6 6 0 0 1 12 0v4M16 8l3 3 4-5"/>'};
let state={youthPlayer:null,devTab:'academy',prospect:null,view:null,since:null,tab:"desk",inboxId:null,room:null,matchStage:"preview",matchIndex:0,agmStrategy:null,clubs:null,error:null,saved:false};

// ---------------------------------------------------------------- simulation host
let host=null;
function useWorker(){
  return new Promise((ok,fail)=>{
    let w;try{w=new Worker("sim-worker.js");}catch(e){return fail(e);}
    let seq=0;const wait=new Map();
    w.onmessage=e=>{const x=wait.get(e.data.id);if(!x)return;if("progress" in e.data){x.p&&x.p(e.data.progress);return;}wait.delete(e.data.id);e.data.error?x.no(Error(e.data.error)):x.ok(e.data.result);};
    w.onerror=e=>{e.preventDefault&&e.preventDefault();for(const x of wait.values())x.no(Error("The simulation stopped"));wait.clear();fail(Error("worker"));};
    const call=(msg,p)=>new Promise((ok,no)=>{const id=++seq;wait.set(id,{ok,no,p});w.postMessage({id,msg});});
    const timer=setTimeout(()=>fail(Error("worker timeout")),8000);
    call({cmd:"boot"}).then(r=>{clearTimeout(timer);ok({call,boot:r});},e=>{clearTimeout(timer);fail(e);});
  });
}
function script(src){return new Promise((ok,no)=>{const s=document.createElement("script");s.src=src;s.onload=ok;s.onerror=()=>no(Error("Could not load "+src));document.head.appendChild(s);});}
async function usePage(){
  for(const s of ["engine.js","world.js","sim.js"])await script(s);
  const call=(msg,p)=>new Promise(r=>setTimeout(r,30)).then(()=>window.FrontOfficeSim.handle(msg,p));
  return {call,boot:await call({cmd:"boot"})};
}
async function connect(){try{host=await useWorker();}catch(e){host=await usePage();}return host.boot;}

// ---------------------------------------------------------------- busy and errors
function busy(text,total){
  $("#layer").innerHTML='<div class="busy" role="status"><div><span id="busyText">'+esc(text)+'</span><div class="bar"><i id="busyBar"></i></div></div></div>';
  return n=>{const b=$("#busyBar");if(!b)return;if(total){b.style.width=Math.min(100,n/total*100)+"%";}else{b.style.width="100%";}};
}
function idle(){$("#layer").innerHTML="";}
async function run(msg,text,total,label){
  const tick=busy(text,total);
  try{const r=await host.call(msg,n=>{tick(n);if(label){const t=$("#busyText");if(t)t.textContent=label(n);}});state.error=null;return r;}
  catch(e){state.error=e.message;render();return null;}
  finally{idle();}
}

// ---------------------------------------------------------------- start
async function boot(){
  try{const b=await connect();state.saved=b.saved;}catch(e){state.error="This browser cannot run the game: "+e.message;}
  renderStart();
}
function renderStart(){
  $("#tabs").hidden=true;
  const list=state.clubs;
  $("#app").innerHTML=`<section class="hero gut"><div class="wrap"><h1>Front Office FC</h1>
<p>The members have elected you chair of their club in English non-league football. You do not pick the team. You choose the people who run each department, decide how far they may go without asking, and deal with what reaches your desk. The world does not wait for you.</p></div></section>
<main class="gut"><div class="wrap grid">
${state.error?`<p class="err">${esc(state.error)}</p>`:""}
${state.saved?`<div class="card"><h3>Your career</h3><p class="k">A saved career is on this device.</p><div class="opts"><button class="go" id="resume">Continue</button><button id="abandon">Start again</button></div></div>`:""}
<div class="card"><h3>Choose your club</h3>
${list?`<label class="k" for="q">Search ${list.length} clubs in levels 7–9</label><input id="q" placeholder="Club or league" autocomplete="off"><div class="pick" id="pick"></div>`:`<p class="k">The football world is about 7 MB: every club, player and fixture in the English pyramid.</p><div class="opts"><button class="go" id="load">Load the clubs</button></div>`}
</div>
<p class="note">Clubs, players and leagues: OpenFootballBase (CC BY-SA 4.0), season 2026/27. Money is shown in euros as the engine keeps it.</p>
</div></main>`;
  $("#resume")&&($("#resume").onclick=resume);
  $("#abandon")&&($("#abandon").onclick=async()=>{await run({cmd:"abandon"},"Clearing the saved career…");state.saved=false;renderStart();});
  $("#load")&&($("#load").onclick=loadClubs);
  if(list){const q=$("#q");const draw=()=>{const t=q.value.trim().toLowerCase();const rows=(t?list.filter(c=>(c.name+" "+c.league).toLowerCase().includes(t)):list.filter(c=>c.tier===8)).slice(0,30);
    $("#pick").innerHTML=rows.map(c=>`<button data-id="${esc(c.id)}"><span>${esc(c.name)}<br><small>${esc(c.league)}</small></span><small>${c.capacity?esc(c.capacity.toLocaleString("en-GB"))+" capacity":""}</small></button>`).join("")||'<p class="k">No club found.</p>';
    for(const b of $("#pick").querySelectorAll("button"))b.onclick=()=>begin(b.dataset.id);};
    q.oninput=draw;draw();}
}
async function loadClubs(){
  const r=await run({cmd:"clubs",url:DATA},"Loading the football world…",7.5e6,n=>"Loading the football world… "+(n/1e6).toFixed(1)+" MB");
  if(r){state.clubs=r.sort((a,b)=>a.name.localeCompare(b.name));renderStart();}
}
async function begin(id){
  const r=await run({cmd:"start",url:DATA,club:id,seed:Math.floor(Math.random()*1e5)},"Building the season…");
  if(r){state.view=r.view;state.since=r.view.sequence;state.tab="desk";state.inboxId=null;location.hash="desk";render();}
}
async function resume(){
  const r=await run({cmd:"resume"},"Opening your career…");
  if(r){state.view=r.view;state.since=r.view.sequence;state.tab="desk";location.hash="desk";render();}
}

// ---------------------------------------------------------------- actions
async function advance(weeks,untilDesk){
  const since=state.view.sequence;
  const r=await run({cmd:"advance",weeks,untilDesk,since},"Playing…",weeks,n=>"Playing week "+(state.view.week+n)+"…");
  if(r){state.view=r.view;state.since=since;state.matchStage="result";state.explicitResult=false;state.matchIndex=0;state.inboxId=null;state.tab="week";location.hash="week";render();window.scrollTo(0,0);}
}
async function decide(action){
  const r=await run({cmd:"decide",action,since:state.since},"Done. Updating the club…");
  if(r){state.view=r.view;render();}
}
async function rollover(){
  const r=await run({cmd:"rollover"},"The summer starts…");
  if(r){state.view=r.view;state.since=r.view.sequence;state.tab="desk";location.hash="desk";render();}
}
async function openMarket(role){
  const r=await run({cmd:"market",role},"Asking around…");if(!r)return;
  sheet(role==="coach"?"Head coach candidates":"Candidates: "+(DEPT[role]||role),r.length?r.map(p=>`<div class="card"><b>${esc(p.name)}</b><span class="k">${esc(p.detail)}</span><div class="opts"><button class="go" data-id="${esc(p.id)}" ${p.available===false?"disabled":""}>Appoint</button></div></div>`).join(""):'<p class="k">Nobody suitable is available.</p>',
    el=>{for(const b of el.querySelectorAll("button[data-id]"))b.onclick=()=>{closeSheet();decide(role==="coach"?{type:"coach",id:b.dataset.id}:{type:"appoint",role,id:b.dataset.id});};});
}
async function openSquad(){
  const r=await run({cmd:"squad"},"Fetching the squad list…");if(!r)return;
  sheet("Squad",`<p class="k">Ratings are not shown: you know players from their record, their age and what the scouts say.</p><div class="scroll"><table><thead><tr><th>Pos</th><th>Player</th><th>Age</th><th>Apps</th><th>Goals</th><th>Wage</th><th>Until</th></tr></thead><tbody>${r.map(p=>`<tr><td>${esc(p.pos.slice(0,3))}</td><td>${esc(p.name)}${p.academy?" ·&nbsp;academy":""}${p.injured?" ·&nbsp;injured":""}${p.loan?" ·&nbsp;on loan":""}<br><span class="small">${esc(p.outlook)}</span></td><td>${esc(p.age??"")}</td><td>${p.apps}</td><td>${p.goals}</td><td>${money(p.wage)}</td><td>${esc(p.contract)}</td></tr>`).join("")}</tbody></table></div>`);
}
function sheet(title,html,wire){
  $("#layer").innerHTML=`<div class="sheet" id="sheet"><div role="dialog" aria-modal="true" aria-label="${esc(title)}"><header><h2>${esc(title)}</h2><button id="close">Close</button></header><div class="grid">${html}</div></div></div>`;
  $("#close").onclick=closeSheet;$("#sheet").onclick=e=>{if(e.target.id==="sheet")closeSheet();};wire&&wire($("#sheet"));
}
function closeSheet(){$("#layer").innerHTML="";document.body.classList.remove("office-room-open");}
function officeSheet(title,content,wire){
 document.body.classList.add("office-room-open");$("#layer").innerHTML=`<div class="office-room" id="sheet"><header class="room-top"><button id="close" aria-label="Back to office">‹ Back</button><h2>${esc(title)}</h2></header><main class="room-content grid">${content}</main></div>`;
 $("#close").onclick=closeSheet;wire&&wire($("#sheet"));
}

// ---------------------------------------------------------------- screens
function render(){
  const v=state.view;if(!v)return renderStart();
  const tabs=[["desk","Inbox"],["week","Matchday"],["club","Club"],["development","Academy"],["numbers","Finance"]];
  $("#tabs").hidden=false;
  $("#tabs").innerHTML=tabs.map(([k,l])=>`<a href="#${k}" ${state.tab===k?'aria-current="page"':""}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round">${ICON[k]}</svg>${l}${k==="desk"&&v.desk.length?`<span class="badge">${v.desk.length}</span>`:""}</a>`).join("");
  const done=v.phase==="complete",ended=!!v.ended;
  const when=v.phase==="summer"?"Summer "+v.year:v.phase==="winter"?"Winter window "+v.year:done?"Season "+v.year+" finished":"Week "+v.week+" of "+v.weeks+" · "+v.year;
  const top=`<header class="band gut"><div class="wrap office-top"><div><div class="eyebrow">FRONT OFFICE FC · CHAIRMAN</div><h2>${esc(v.club.name)}</h2><div class="meta"><span>${esc(v.club.league)}</span><span>${esc(when)}</span></div></div><div class="office-cash"><b>${money(v.club.cash)}</b><small>Club cash</small></div></div><div class="wrap season-track" aria-label="Season progress"><i style="width:${Math.max(1,v.week/v.weeks*100)}%"></i></div></header>`;
  const body={club:clubScreen,desk:deskScreen,week:weekScreen,numbers:numbersScreen,development:developmentScreen}[state.tab](v);
  $("#app").innerHTML=top+`<main class="gut"><div class="wrap grid">${state.error?`<p class="err">${esc(state.error)}</p>`:""}${ended?`<div class="card desk"><h3>Your time as chair is over</h3><p>${esc(v.ended.reason)}.</p><div class="opts"><button class="go" id="again">Start a new career</button></div></div>`:""}${body}</div></main>`;
  $("#one")&&($("#one").onclick=()=>advance(1,false));
  $("#many")&&($("#many").onclick=()=>advance(4,true));
  $("#next")&&($("#next").onclick=rollover);
  $("#again")&&($("#again").onclick=async()=>{await run({cmd:"abandon"},"Clearing…");state.view=null;state.saved=false;state.clubs=null;renderStart();});
  wire();
}
function lines(rows){return rows.length?`<ul class="lines">${rows.map(r=>`<li><span class="w">${r.week?"wk "+esc(r.week):"summer"}</span><span>${esc(r.text)}</span></li>`).join("")}</ul>`:"";}

function boardPanel(v){
 const b=v.board;if(!b)return "";
 const name={GK:"Goalkeeper",DF:"Defence",MF:"Midfield",FW:"Attack"}[b.priority]||"Squad planning";
 return `<section class="card"><p class="k">EXECUTIVE OFFICE · ${b.active?"Agreement in force":b.expired?"New season review":"Season planning"}</p><h3>Football conference</h3><p><b>${esc(b.staff.td)}</b> · Technical director</p><p>${esc(name)} · ${esc(b.agenda||"Assessing squad and department needs")}</p><div class="row"><span>${money(b.available)} available</span><span>${b.reportCount} fixture reports</span></div>${b.reviewDue?'<p class="k">Scheduled review due — open when convenient.</p>':""}<div class="opts"><button class="go" data-board>Review the squad with the TD</button><button data-sporting>Squad list</button></div></section>`;
}
function openBoard(initial="team"){
 const v=state.view,b=v.board;if(!b)return;const d={...b.draft},football=v.football;let section=typeof initial==="string"?initial:"team",reportIndex=0,playerId=null,candidateId=null,showEvidence=false,advanced=false,selected=football?.priority||"MF",choices=Object.fromEntries((football?.rows||[]).map(r=>[r.pos,r.options.some(o=>o.key===r.active?.route)&&r.active?.status==="active"?r.active.route:r.recommended]));const positions=v.sporting.positions,need=positions.find(p=>p.pos===b.priority)||positions[0],pos=need?.name||"Squad";
 const currency=n=>money(Math.round(n));
 function calculation(){return Math.max(0,d.fee-b.spent)+Math.max(0,b.basePayroll+d.wage-b.payroll)*b.wageRatio+Math.max(0,d.scouts-b.paidScouts)*b.scoutCost*b.wageRatio+(d.academy&&!b.specialist?b.specialistCost*b.remainingWeeks:0)+d.reserve;}
 function draw(){
 const inputs=[["fee","Season transfer ceiling",b.spent,Math.max(b.spent,d.fee,b.spent+b.headroom),500],["cap","Maximum autonomous deal",0,Math.max(0,d.fee),500],["wage","Additional player wages / week",Math.max(0,b.payroll-b.basePayroll),Math.max(d.wage,150,Math.ceil(b.headroom/b.wageRatio)),5],["reserve","Extra cash protection",0,Math.max(d.reserve,b.headroom),250],["scouts","Extra contracted local scouts",b.paidScouts,Math.max(3,b.paidScouts),1]];
 const tab=`<div class="football-nav">${[["team","Squad"],["delivery","Recruitment"],["monthly","Review"]].map(([k,t])=>`<button data-boardtab="${k}" aria-pressed="${section===k||k==="team"&&["discussion","plan","agreement"].includes(section)}">${t}</button>`).join("")}</div>`;
 const message=(name,title,body)=>`<section class="card"><p class="k">${esc(title)}</p><h3>${esc(name||"Vacant")}</h3><p>${esc(body)}</p></section>`;
 const agenda=message(b.staff.td,"TECHNICAL DIRECTOR",pos+": "+need.depth+" players today; "+need.projected+" projected against "+need.target+" needed. "+(b.agenda||"We need a sustainable plan for the next window."))+message(b.staff.finance,"FINANCE DIRECTOR","Cash "+currency(b.cash)+". Forecast season-end "+currency(b.endCash)+". Existing commitments leave "+currency(b.headroom)+" to distribute, including any current extra reserve.")+message(b.staff.recruitment,"RECRUITMENT","We have "+b.localScouts+" locally available scouts. "+b.assignments.length+" active assignments and "+b.reportCount+" fixture observations this season. Extra local contracts consume "+currency(b.scoutCost)+" per week each.")+message(b.staff.academy,"ACADEMY",b.youth.length+" U18 players in "+pos.toLowerCase()+". "+b.youth.reduce((n,p)=>n+p.minutes,0)+" recorded minutes. Additional individual coaching costs "+currency(b.specialistCost)+" per playing week; no guaranteed promotion.")+`<div class="opts"><button class="go" data-boardtab="agreement">Discuss resources and mandate</button></div>`;

 const exact=n=>"€"+Math.round(n||0).toLocaleString("en-GB"),row=football.rows.find(r=>r.pos===selected)||football.rows[0];
 const short=n=>String(n||"").split(" ").at(-1);
 const rows=["FW","MF","DF","GK"].map(k=>football.rows.find(x=>x.pos===k)).filter(Boolean);
 const allBriefs=b.briefs||[],brief=allBriefs.find(x=>x.pos===row.pos),p=row.players.find(x=>x.id===playerId)||row.players.find(x=>x.name===row.renewal?.starter)||row.players[0];
 const profile=p?.assessment,issue=row.urgent?"Cover required":row.quality?.concern?"Improve "+row.quality.priority.toLowerCase():row.succession?"Plan succession":row.quality?.dataReview?"Review performance":"Renew the squad";
 const initials=n=>String(n||"").split(" ").map(x=>x[0]).slice(0,2).join("");
 const head=(n,role)=>`<div class="staff-head"><span class="staff-avatar">${esc(initials(n))}</span><span><b>${esc(n||"Vacant")}</b><small>${esc(role)}</small></span></div>`;
 const pitch=`<div class="football-pitch"><div class="pitch-line"></div><div class="pitch-circle"></div>${rows.map(r=>`<div class="pitch-unit ${r.pos===selected?"picked":""}"><button data-teampos="${r.pos}" class="unit-selector">${esc(r.name)} <i class="unit-light ${r.urgent?"urgent":r.need?"review":"steady"}"></i></button><div class="pitch-players">${r.players.filter(x=>x.starter).map(x=>`<button data-pitchplayer="${esc(x.id)}" data-pos="${r.pos}" class="pitch-player ${x.name===r.renewal?.starter?"under-review":""} ${x.id===p?.id?"chosen":""}"><span class="shirt">${esc(initials(x.name))}</span><b>${esc(short(x.name))}</b></button>`).join("")||'<small>No available starter</small>'}</div></div>`).join("")}</div>`;
 const qualityBlock=r=>r.quality?.roles.map(q=>`<div class="skill-benchmark"><span>${esc(q.role)}</span><div class="benchmark-track"><i style="width:${q.percentile??0}%"></i><em style="left:${q.targetPercentile}%"></em></div><b>${q.percentile==null?"—":q.percentile+"%"}</b></div>`).join("")||"";
 const observed=row.quality?.observed,metrics=(observed?.metrics||[]).filter(x=>x.own!=null);
 const playerDetail=p?`<div class="player-focus"><div class="player-top"><span class="staff-avatar">${esc(initials(p.name))}</span><div><h3>${esc(p.name)}</h3><small>${p.age}y · ${esc(profile?.role||"Squad")}</small></div><div class="player-cost"><b>${exact(p.wage)}</b><small>/ week</small></div></div><div class="skill-chips">${(profile?.skills||[]).map(x=>`<span class="skill-chip ${x.assessment==="Strength"?"positive":x.assessment==="Below XI level"?"negative":""}">${esc(x.skill)} <b>${x.assessment==="Strength"?"+":x.assessment==="Below XI level"?"−":"="}</b></span>`).join("")}</div><div class="player-foot">${p.minutes} min · Contract ${p.end} · ${esc(profile?.trend||"")}</div></div>`:"";
 const bench=`<div class="bench-strip">${row.players.filter(x=>!x.starter).map(x=>`<button data-pitchplayer="${esc(x.id)}" data-pos="${row.pos}" aria-pressed="${x.id===p?.id}"><b>${esc(short(x.name))}</b><small>${x.age}y · ${esc(x.assessment?.role||"Reserve")}</small></button>`).join("")||'<small>No reserve available</small>'}</div>`;
 const alternatives=row.options.map(o=>`<button class="route-option" data-routechoice="${o.key}" aria-pressed="${choices[row.pos]===o.key}"><span class="route-icon">${o.key==="external"?"↗":o.key==="internal"?"↑":o.key==="retain"?"↻":"Ⅱ"}</span><span><b>${esc(o.label)}</b><small>${esc(o.detail)}</small></span><b>${choices[row.pos]===o.key?"✓":""}</b></button>`).join("");
 const team=`<section class="football-summary"><div><p class="eyebrow">FIRST TEAM · WEEK ${v.week}</p><h2>Squad planner</h2><small>${esc(v.club.objective||"Season objective")}</small></div><button data-boardtab="plan" class="small-action">TD meeting ›</button></section>${pitch}<div class="pitch-legend">Gold shirt = starter under review · Tap any player</div><section class="unit-focus"><div class="football-summary"><div><small>${esc(row.name.toUpperCase())}</small><h3>${esc(issue)}</h3></div><b>${row.fit}/${row.depth} fit</b></div>${qualityBlock(row)}<small class="muted">Staff estimate vs league peers · marker = target</small>${playerDetail}<p class="eyebrow">DEPTH & SUCCESSION</p>${bench}<button data-boardtab="discussion" class="primary-action">Talk to the TD ›</button><button data-evidence class="backlink">${showEvidence?"Hide":"View"} match evidence</button>${showEvidence?`<div><h4>Observed league performance</h4>${metrics.length?metrics.map(x=>`<div class="stat-line"><b>${x.own}</b><span>${esc(x.label)} · median ${x.median}</span><b>${x.percentile}%</b></div>`).join(""):`<p>Not enough minutes (${observed?.minutes||0}/${observed?.minimumMinutes||0}).</p>`}</div>`:""}</section>`;
 const discussion=`<button data-boardtab="team" class="backlink">‹ Squad planner</button><section class="unit-focus">${head(football.td,"Technical director")}<p class="eyebrow">${esc(row.name)} · ${esc(issue)}</p><h2>${esc(row.options.find(x=>x.key===row.recommended)?.label||issue)}</h2><div class="comparison"><div><small>Starter under review</small><b>${esc(row.renewal?.starter||"Vacant")}</b></div><div><small>Internal challenger</small><b>${esc(row.renewal?.internal||"None ready")}</b></div></div>${qualityBlock(row)}<div class="budget-line"><span>Available funds</span><b>${currency(b.available)}</b></div><small>${brief?.targets.filter(t=>t.reports>=2).length||0} assessed candidates</small></section><div class="meeting-note">${head(football.coach,"Head coach")}<p>${esc(row.voices.find(x=>x.role==="Head coach")?.text||"")}</p></div><div class="agenda-list">${alternatives}</div><button class="primary-action" data-boardtab="plan">Return to football plan ›</button>`;
 const priorities=football.rows.filter(r=>r.need||r.quality?.dataReview||choices[r.pos]!=="monitor"),stable=football.rows.filter(r=>!priorities.includes(r));
 const plan=`<section class="unit-focus">${head(football.td,"Technical director")}<p class="eyebrow">FOOTBALL MEETING · W${v.week}</p><h2>Four-week football plan</h2><div class="budget-line"><span>Available funds</span><b>${currency(b.available)}</b></div></section><div class="agenda-list">${priorities.map(r=>{const o=r.options.find(x=>x.key===choices[r.pos])||r.options[0];return `<button data-teamjump="${r.pos}" class="route-option"><span class="route-icon">${r.pos}</span><span><small>${esc(r.name)} · ${r.urgent?"Urgent":r.quality?.concern?"Quality":r.succession?"Succession":"Review"}</small><b>${esc(o.label)}</b><small>${esc(r.renewal?.starter||"Current squad")}</small></span><b>›</b></button>`}).join("")||'<p class="quiet-line">No urgent change. The TD continues proactive squad renewal.</p>'}${stable.length?`<p class="quiet-line">${stable.map(r=>esc(r.name)).join(", ")}: standing search for upgrades.</p>`:""}</div>${b.active?`<button class="primary-action" data-footballconfirm ${v.ended||v.phase==="complete"?"disabled":""}>Agree plan · staff execute ›</button><button class="backlink" data-boardtab="agreement">Review financial mandate</button>`:'<button class="primary-action" data-boardtab="agreement">Agree resources ›</button>'}`;
 const agreement=`<section class="unit-focus">${head(b.staff.finance,"Finance director")}<h2>Resources for the TD</h2><div class="budget-meter"><i style="width:${Math.min(100,calculation()/Math.max(1,b.headroom)*100)}%"></i></div><div class="budget-numbers"><span><small>Committed</small><b>${currency(calculation())}</b></span><span><small>Unallocated</small><b>${currency(b.headroom-calculation())}</b></span></div><div class="budget-line"><span>Season transfers</span><b>${currency(d.fee)}</b></div><div class="budget-line"><span>Additional wages / week</span><b>${currency(d.wage)}</b></div><div class="budget-line"><span>Extra scouts</span><b>${d.scouts}</b></div><div class="budget-line"><span>Starter sale protection</span><b>${d.protect?"On":"Off"}</b></div><button class="backlink" data-advanced>${advanced?"Hide detailed limits":"Adjust limits & staffing ›"}</button>${advanced?`<div class="opts">${[["balanced","Balanced"],["results","Results"],["youth","Youth"]].map(([k,t])=>`<button data-focus="${k}" aria-pressed="${d.focus===k}">${t}</button>`).join("")}</div>${inputs.map(([k,t,min,max,step])=>`<div class="budget-line"><span>${t}<b> ${k==="scouts"?d[k]:currency(d[k])}</b></span><div class="opts"><button data-adjust="${k}" data-delta="-${step}" ${d[k]<=min?"disabled":""}>−</button><button data-adjust="${k}" data-delta="${step}" ${d[k]>=max?"disabled":""}>+</button></div></div>`).join("")}<label><input type="checkbox" data-academy ${d.academy?"checked":""} ${b.specialist?"disabled":""}> Fund individual development coach</label><label><input type="checkbox" data-protect ${d.protect?"checked":""}> Protect starters</label>`:""}</section><button class="primary-action" data-agree ${calculation()>b.headroom||d.cap>d.fee||v.ended||v.phase==="complete"?"disabled":""}>Record agreement · return to office ›</button>${calculation()>b.headroom?'<p class="quiet-line">Finance cannot fund the current commitment.</p>':""}`;
 const activeBrief=brief||allBriefs[0],targets=activeBrief?.targets||[],candidate=targets.find(t=>t.id===candidateId)||targets[0],marketRow=football.rows.find(r=>r.pos===activeBrief?.pos)||row,incumbent=marketRow.players.find(p=>p.name===(candidate?.renewal?.replaces||marketRow.renewal?.starter));
 const pipeline=[["Searching",allBriefs.filter(x=>["monitoring","scouting"].includes(x.status)).length],["Ready",allBriefs.filter(x=>["ready","approved"].includes(x.status)).length],["Signed",b.arrivals.length]];
 const delivery=`<section class="football-summary"><div><p class="eyebrow">RECRUITMENT DEPARTMENT</p><h2>Market watch</h2><small>${b.assignments.length} assignments · ${b.reportCount} match reports</small></div></section><div class="pipeline">${pipeline.map(([label,n])=>`<div><b>${n}</b><small>${label}</small></div>`).join("")}</div><div class="dossier-switch">${allBriefs.map(x=>`<button data-dossier="${x.pos}" aria-pressed="${x.pos===activeBrief?.pos}"><b>${x.pos}</b><small>${esc(x.status)}</small></button>`).join("")}</div>${activeBrief?`<section class="unit-focus"><p class="eyebrow">${esc(activeBrief.pos)} · ${esc(activeBrief.reason)}</p><h3>${targets.length} candidates</h3><div class="candidate-list">${targets.map(t=>`<button data-candidate="${esc(t.id)}" aria-pressed="${t.id===candidate?.id}"><span><b>${esc(t.name)}</b><small>${esc(t.club)} · ${t.age}y</small></span><span><b>${currency(t.fee)}</b><small>${t.reports} reports</small></span></button>`).join("")||'<p>Searching for suitable players.</p>'}</div>${candidate?`<div class="comparison"><div><small>Current player</small><b>${esc(incumbent?.name||marketRow.renewal?.starter||"Vacant")}</b><small>${incumbent?incumbent.age+"y · "+currency(incumbent.wage)+"/wk":""}</small></div><div><small>Scouted alternative</small><b>${esc(candidate.name)}</b><small>${candidate.age}y · ${currency(candidate.wage)}/wk</small></div></div><div class="evidence-dots">${[0,1].map(i=>`<i class="${candidate.reports>i?"complete":""}"></i>`).join("")}<span>${candidate.free?"Desk assessments":"Match observations"} · ${candidate.reports}</span></div><b>${esc(candidate.upgrade||candidate.constraint||"Assessment in progress")}</b><small>${esc(activeBrief.blocker||"Within current mandate")}</small>`:""}</section>`:'<section class="unit-focus">Agree the TD mandate to begin recruitment.</section>'}<section class="unit-focus"><h3>Completed work</h3>${(b.renewals||[]).slice(0,3).map(x=>`<div class="budget-line"><span>↑ ${esc(x.name)}<small>${esc(x.status)}${x.outgoing?" · ↓ "+esc(x.outgoing):""}</small></span><b>${currency(x.fee)}</b></div>`).join("")||b.arrivals.slice(-3).map(t=>`<div class="budget-line"><span>↑ ${esc(t.name)}</span><b>${currency(t.fee)}</b></div>`).join("")||'<p>No new signings yet.</p>'}</section><button data-boardtab="plan" class="backlink">Review TD plan ›</button>`;
 const reportHistory=v.monthly?.reports||[],monthly=reportHistory[reportIndex]||null,conference=(v.monthly?.conferences||[]).find(x=>x.reportId===monthly?.id);
 const reportNav=reportHistory.length?`<div class="opts"><button data-report-prev ${reportIndex===reportHistory.length-1?"disabled":""}>Older</button><span>${reportIndex+1} / ${reportHistory.length}</span><button data-report-next ${reportIndex===0?"disabled":""}>Newer</button></div>`:"";
 const reports=monthly?`<section class="card"><p class="k">${monthly.year} · W${monthly.fromWeek}–${monthly.throughWeek}</p><h3>Monthly department report</h3><p>First team: ${monthly.firstTeam.games} matches · ${monthly.firstTeam.points} points · position ${monthly.firstTeam.rank}</p><p>Finance: ${currency(monthly.finance.opening)} → ${currency(monthly.finance.closing)} · forecast minimum ${currency(monthly.finance.minimum)}</p><p>Income ${currency(monthly.finance.income)} · expenses ${currency(monthly.finance.expenses)} · transfers in/out ${currency(monthly.finance.feesIn)} / ${currency(monthly.finance.feesOut)}</p><p>TD: ${monthly.technical.incoming.length} arrivals · ${monthly.technical.outgoing.length} departures · ${monthly.technical.contracts.length} expiring contracts</p><p>Scouting: ${monthly.scouting.reports.length} reports · ${monthly.scouting.briefs.length} open dossiers</p><p>Academy: ${monthly.youth.sessions} sessions · ${currency(monthly.youth.cost)} cost</p><p>Medical: ${monthly.medical.injuries} injuries · ${monthly.medical.weeksLost} weeks lost</p><p>Commercial: ${currency(monthly.commercial.gate)} gate receipts · ${monthly.commercial.homeGames} home matches</p><p>Infrastructure: ${monthly.infrastructure.projects.length} active · ${monthly.infrastructure.completed.length} completed</p></section>`:"<section class='card'><p>First report after four playing weeks.</p></section>";
 const minutes=conference?`<section class="card"><p class="k">FOOTBALL CONFERENCE · W${conference.week} · ${conference.status==="board-responded"?"Board responded; outcome pending":conference.ownerReview?"Board review requested":"Staff continuing agreed work"}</p><p>${conference.attendees.map(esc).join(" · ")}</p>${conference.agenda.map(x=>`<p><b>${esc(x.role)}</b> · ${esc(x.detail)}<br><span class="k">${esc(x.action)}</span></p>`).join("")}${conference.ownerReview?'<button data-boardtab="team">Discuss squad plan</button> <button data-boardtab="agreement">Review financial limits</button>':""}</section>`:"";
 officeSheet("Football office",tab+(section==="team"?team:section==="discussion"?discussion:section==="plan"?plan:section==="agreement"?agreement:section==="monthly"?reportNav+reports+minutes:delivery),el=>{
 for(const x of el.querySelectorAll("[data-teampos]"))x.onclick=()=>{selected=x.dataset.teampos;playerId=null;showEvidence=false;draw();};
 for(const x of el.querySelectorAll("[data-pitchplayer]"))x.onclick=()=>{selected=x.dataset.pos;playerId=x.dataset.pitchplayer;showEvidence=false;draw();};
 for(const x of el.querySelectorAll("[data-dossier]"))x.onclick=()=>{selected=x.dataset.dossier;candidateId=null;draw();};
 for(const x of el.querySelectorAll("[data-candidate]"))x.onclick=()=>{candidateId=x.dataset.candidate;draw();};
 const evidence=el.querySelector("[data-evidence]");if(evidence)evidence.onclick=()=>{showEvidence=!showEvidence;draw();};
 const extra=el.querySelector("[data-advanced]");if(extra)extra.onclick=()=>{advanced=!advanced;draw();};
 for(const x of el.querySelectorAll("[data-teamjump]"))x.onclick=()=>{selected=x.dataset.teamjump;playerId=null;section="discussion";draw();};
 for(const x of el.querySelectorAll("[data-routechoice]"))x.onclick=()=>{choices[row.pos]=x.dataset.routechoice;draw();};
 const fc=el.querySelector("[data-footballconfirm]");if(fc)fc.onclick=async()=>{closeSheet();await decide({type:"football-plan",choices});};
 for(const x of el.querySelectorAll("[data-boardtab]"))x.onclick=()=>{section=x.dataset.boardtab;draw();};
 const prev=el.querySelector("[data-report-prev]"),next=el.querySelector("[data-report-next]");if(prev)prev.onclick=()=>{reportIndex=Math.min(reportIndex+1,reportHistory.length-1);draw();};if(next)next.onclick=()=>{reportIndex=Math.max(0,reportIndex-1);draw();};
 for(const x of el.querySelectorAll("[data-focus]"))x.onclick=()=>{d.focus=x.dataset.focus;draw();};
 for(const x of el.querySelectorAll("[data-adjust]"))x.onclick=()=>{const k=x.dataset.adjust,row=inputs.find(t=>t[0]===k);d[k]=Math.min(row[3],Math.max(row[2],d[k]+Number(x.dataset.delta)));if(k==="fee")d.cap=Math.min(d.cap,d.fee);draw();};
 const academy=el.querySelector("[data-academy]");if(academy)academy.onchange=()=>{d.academy=academy.checked;draw();};
 const protect=el.querySelector("[data-protect]");if(protect)protect.onchange=()=>{d.protect=protect.checked;draw();};
 const confirm=el.querySelector("[data-agree]");if(confirm)confirm.onclick=async()=>{closeSheet();await decide({type:"board-agreement",plan:{...d,football:choices}});};
 });}
 draw();
}

function sportingPanel(v){
 const s=v.sporting;if(!s)return "";
 return `<section class="card"><h3>Football office</h3><p class="k">TD priority: ${esc(s.priority)} · wage room ${money(s.wageRoom)}/wk</p><div class="opts"><button data-squad>Meet the squad</button><button data-sporting>Review squad needs</button></div>${s.review?`<p><b>${esc(s.review.pos)} review:</b> ${esc(s.review.reason)}</p>`:""}${s.brief?`<p><b>${esc(s.brief.pos)} · ${esc(s.brief.status)}</b><br>${esc(s.brief.blocker||s.brief.reason)}</p>`:""}</section>`;
}
function openSporting(){
 const s=state.view.sporting;if(!s)return;
 sheet("Squad review",s.positions.map(p=>`<section class="card"><h3>${esc(p.name)}</h3><p>${p.depth} players · ${p.projected} projected / ${p.target} desired · ${p.unavailable} unavailable</p><p class="k">${esc(p.concern)} · ${p.succession} succession gaps</p>${p.risk.map(r=>`<p class="small">${esc(r.name)} · ${esc(r.reason)}</p>`).join("")}<button data-review="${esc(p.pos)}" ${s.review||state.view.ended?"disabled":""}>Ask TD to review</button></section>`).join("")+`<section class="card"><h3>Current recruitment</h3>${s.brief?`<p>${esc(s.brief.pos)} · ${esc(s.brief.status)} · ${esc(s.brief.blocker||s.brief.reason)}</p>${s.brief.targets.map(t=>`<p>${esc(t.name)} · ${esc(t.club)} · ${money(t.fee)} / ${money(t.wage)} per week</p>`).join("")}`:"No active brief."}</section>`,el=>{for(const b of el.querySelectorAll("[data-review]"))b.onclick=()=>{closeSheet();decide({type:"sporting-review",pos:b.dataset.review});};});
}
function clubScreen(v){
 const room=v.departments.find(d=>d.key===state.room);
 if(room){
  const d=room,role=REPLACE[d.key],auth=v.authorities,boarded=d.key==="technical"&&v.board?.active;
  return `<button class="backlink" data-room-back>‹ Club office</button><div class="section-title"><p class="eyebrow">DEPARTMENT</p><h1>${esc(d.title)}</h1></div><section class="office-paper"><h3>${esc(d.lead.name||"Vacant")}</h3><p class="k">${esc(d.lead.role)} · ${esc(d.lead.note||"")}</p><p>${esc(d.doing)}</p><h4>Mandate</h4><p>${esc(d.authority)}</p>${role&&role!=="coach"&&!boarded?`<div class="opts"><button data-auth="${role}" data-val="delegate" aria-pressed="${auth[role]==="delegate"}">Free hand</button><button data-auth="${role}" data-val="ask" aria-pressed="${auth[role]!=="delegate"}">Ask first</button></div>`:""}<dl>${d.facts.map(([k,x])=>`<dt>${esc(k)}</dt><dd>${esc(x)}</dd>`).join("")}</dl><div class="opts">${d.key==="coach"?'<button data-squad>Squad list</button>':""}${d.key==="technical"||d.key==="scouting"?'<button data-board-section="delivery">Recruitment dossiers</button>':""}${d.key==="technical"?'<button data-board>Football conference</button>':""}${d.key==="youth"?'<button data-go="development">Academy</button>':""}${role?`<button data-market="${role}">Review appointments</button>`:""}</div></section><section class="office-paper"><h3>Recent work</h3>${lines(d.recent)||'<p class="k">No new report.</p>'}</section>`;
 }
 return `<div class="section-title"><p class="eyebrow">THE CLUB</p><h1>Club offices</h1></div><div class="office-list"><button class="office-row" data-board><span><b>Football office</b><small>Squad planner · TD meetings · recruitment</small></span><i>›</i></button><button class="office-row" data-board-section="monthly"><span><b>Monthly reports</b><small>${v.monthly?.latest?"Latest: week "+v.monthly.latest.throughWeek:"First report after four weeks"}</small></span><i>›</i></button>${v.departments.map(d=>`<button class="office-row" data-room="${esc(d.key)}"><span><b>${esc(d.title)}</b><small>${esc(d.lead.name||"Vacant")} · ${esc(d.lead.role)}</small></span><i>›</i></button>`).join("")}</div>`;
}
function academyScreen(v){
 const a=v.academy;if(!a)return '<h1>Academy</h1><p class="k">The regional youth programme will be established when the next playing week begins.</p>';
 const p=a.players.find(x=>x.id===state.youthPlayer),followed=v.development.followed;
 const nav='<div class="fm-nav"><button data-dev-tab="academy" aria-pressed="'+(state.devTab==="academy")+'">Squad</button><button data-dev-tab="fixtures" aria-pressed="'+(state.devTab==="fixtures")+'">Fixtures</button><button data-dev-tab="staff" aria-pressed="'+(state.devTab==="staff")+'">Staff</button><button data-dev-tab="senior">Pathways</button></div>';
 if(p)return `<div class="dev-head"><button data-youth-back>← Youth squad</button><button data-follow="${esc(p.id)}" ${v.ended?"disabled":""}>${followed.includes(p.id)?"Following · unfollow":"☆ Follow"}</button></div><h1>${esc(p.name)}</h1><p class="k">U18 · ${p.age} years · ${esc(p.pos)}${p.injured?" · Injured":""}</p><div class="dev-summary"><div><b>${p.minutes}</b><span>Match minutes</span></div><div><b>${p.goals}</b><span>Goals</span></div><div><b>${p.training?.hours??0}</b><span>Last training hours</span></div></div><section class="card"><h3>Coaching record</h3><p class="k">Training focus: ${esc(p.training?.focus.join(", ")||"Awaiting first session")}. Skill changes are not shown as omniscient ratings.</p>${p.history.slice(0,10).map(h=>`<div class="dev-row"><span>${h.year} · wk ${h.week}<br><b>${h.type==="match"?esc(h.opponent):"Training record"}</b></span><span>${h.type==="match"?esc(h.score)+" · "+h.minutes+" min":esc((h.focus||[]).join(", "))+" · "+h.hours+"h training"}</span></div>`).join("")||'<p class="k">No training or match record yet.</p>'}</section>`;
 const top=`<h1>Development Centre</h1><p class="k">U18 · Regional development league</p>${nav}`;
 if(state.devTab==="fixtures")return top+`<section class="card"><h3>League table</h3><table><thead><tr><th>#</th><th>Club</th><th>P</th><th>GD</th><th>Pts</th></tr></thead><tbody>${a.table.map((r,j)=>`<tr class="${r.ours?"ours":""}"><td>${j+1}</td><td>${esc(r.name)}</td><td>${r.p}</td><td>${r.gd}</td><td>${r.pts}</td></tr>`).join("")}</tbody></table></section><section class="card"><h3>Upcoming fixtures</h3>${a.fixtures.map(r=>`<div class="dev-row"><span>Week ${r.week}</span><b>${esc(r.home)} – ${esc(r.away)}</b></div>`).join("")||"Season complete"}</section><section class="card"><h3>Results</h3>${a.results.map(r=>`<div class="dev-row"><span><b>${esc(r.home)} – ${esc(r.away)}</b><br><small>Week ${r.week} · Shots ${r.shots.join("–")} · xG ${r.xg.join("–")}</small><br><small>${esc(r.goals.map(g=>g.name+" "+g.minute+"′").join(", "))}</small></span><b>${r.hg}–${r.ag}</b></div>`).join("")||"No matches played"}</section>`;
 if(state.devTab==="staff")return top+`<section class="card"><h3>${esc(a.coach.name)}</h3><p>Lead youth coach · volunteer · ${a.coach.hours} hours/week</p><p class="k">Two team sessions each week. Coach chooses the detailed programme, individual focus and match selections.</p><h3>Curriculum</h3><div class="opts">${["balanced","technical","physical"].map(f=>`<button data-academy-policy="${f}" aria-pressed="${a.focus===f}" ${v.ended||v.phase==="complete"?"disabled":""}>${f}</button>`).join("")}</div></section>${a.work?`<section class="card"><h3>Last week’s work</h3><dl><dt>Team training</dt><dd>${a.work.teamHours}h</dd><dt>Match duties</dt><dd>${a.work.matchHours}h</dd><dt>Planning</dt><dd>${a.work.planningHours}h</dd><dt>Individual coaching</dt><dd>${a.work.individualHours}h</dd></dl></section>`:""}<section class="card"><h3>Individual coaching</h3>${a.specialist?`<p>${esc(a.specialist.name)} · ${a.specialist.hours}h/week · ${money(a.specialist.wage)}/wk</p>`:`<p>Add a part-time specialist and additional rented pitch time. Finance must cover the season commitment.</p><button class="go" data-academy-specialist ${v.ended||v.phase==="complete"?"disabled":""}>Authorise additional coaching</button>`}<p class="k">Programme costs ${money(a.weeklyCost)}/playing week · ${money(a.spent)} spent this season.</p></section>`;
 return top+`<div class="dev-summary"><div><b>${a.players.length}</b><span>Registered</span></div><div><b>${a.sessions}</b><span>Sessions</span></div><div><b>${a.results.length}</b><span>Matches</span></div></div><p class="dev-note">${a.fixtures.length?"Next U18 fixture · week "+a.fixtures[0].week+" · "+esc(a.fixtures[0].home)+" v "+esc(a.fixtures[0].away):"No remaining U18 fixtures."}</p><section class="card"><h3>U18 squad</h3><table class="fm-roster"><thead><tr><th>Pos</th><th>Player</th><th>Age</th><th>Min</th><th>G</th></tr></thead><tbody>${a.players.map(p=>`<tr><td>${esc(p.pos)}</td><td><button class="dev-link" data-youth-player="${esc(p.id)}">${esc(p.name)}${followed.includes(p.id)?" ★":""}</button>${p.injured?"<small>Injured</small>":""}</td><td>${p.age}</td><td>${p.minutes}</td><td>${p.goals}</td></tr>`).join("")}</tbody></table></section>`;
}
function developmentScreen(v){
 if(state.devTab!=="senior")return academyScreen(v);
 const d=v.development,p=d.players.find(x=>x.id===state.prospect),active=d.reviews.some(r=>r.status==="active");
 const fixture=d.nextFixture?"Next league fixture: "+esc(d.nextFixture.home)+" v "+esc(d.nextFixture.away):"No remaining league fixture.";
 const progress=x=>x.plan?'<div class="dev-progress"><i style="width:'+Math.min(100,100*x.plan.minutes/Math.max(1,x.plan.target))+'%"></i></div>':"";
 if(p){const r=p.review,plan=p.plan;return `<div class="dev-head"><button data-dev-back>← Prospects</button><button data-follow="${esc(p.id)}" ${v.ended?"disabled":""}>${d.followed.includes(p.id)?"Following · unfollow":"☆ Follow"}</button></div>
 <h1>${esc(p.name)}</h1><p class="k">${esc(p.age??"—")} years · ${esc(p.pos||"—")} · ${esc(p.club)}${p.academy?" · Club graduate":""}</p>
 <section class="card"><h3>Development pathway</h3>${plan?`<b>${esc(plan.route)} · ${esc(plan.status)}</b><p>${plan.minutes} observed minutes / ${plan.expected} expected to date · season target ${plan.target}</p>${progress(p)}<p class="k">Last staff review: week ${plan.reviewWeek}. ${plan.loan?"On loan at "+esc(plan.loan.club):""}</p>`:"<p>No active pathway plan. Staff have not assigned one this season.</p>"}<dl><dt>Contract</dt><dd>${esc(p.contract??"—")}</dd><dt>Weekly wage</dt><dd>${p.wage==null?"—":money(p.wage)}</dd><dt>Season record at current club</dt><dd>${p.apps} apps · ${p.goals} goals · ${p.observedMinutes} observed minutes</dd></dl></section>
 <section class="card"><h3>Succession · ${esc(p.pos||"")}</h3><p class="k">Current positional peers and contract commitments. A vacancy is not a promise of selection.</p>${p.peers.length?`<table><thead><tr><th>Min</th><th>Player / contract</th><th>Wage</th></tr></thead><tbody>${p.peers.map(q=>`<tr><td>${q.minutes}</td><td>${esc(q.name)} · ${q.age}<br><span class="small">Until ${esc(q.end)} · ${esc(q.contract)}</span></td><td>${money(q.wage)}</td></tr>`).join("")}</tbody></table>`:"<p>No current positional peers available.</p>"}
 ${p.loan?`<p><b>Loan desk: ${esc(p.loan.status)}</b> · ${esc(p.loan.club||"")}<br>${esc(p.loan.reason)}</p>`:""}<p class="k">TD: ${esc(d.td)} · Coach: ${esc(d.coach)}</p>
 ${r?`<div class="dev-note"><b>Review · ${esc(r.status)}</b><p>${esc(r.reason)}</p><p>${esc(r.outcome||("Observed minutes since review: "+Math.max(0,r.minutes-r.baseline)+" · due week "+r.endWeek))}</p></div>`:""}
 ${p.own&&plan&&!v.ended&&v.phase!=="complete"?`<button class="go" data-dev-review="${esc(p.id)}" ${active||(r?.year===v.year&&v.week-r.week<4)?"disabled":""}>Ask coach and TD to review pathway</button><p class="small">Staff may decline. Any selection preference is limited to four weeks and comparable fit players; contracts and loan authority are unchanged.</p>`:""}</section>
 ${p.academyHistory?.length?`<section class="card"><h3>Academy history</h3>${p.academyHistory.slice(0,5).map(h=>`<div class="dev-row"><span>${h.year} · wk ${h.week}<br>${esc(h.opponent||"Training record")}</span><span>${h.type==="match"?h.minutes+" min":h.hours+"h"}</span></div>`).join("")}</section>`:""}<section class="card"><h3>Observed senior appearances</h3>${p.matchHistory.length?p.matchHistory.map(m=>`<div class="dev-row"><span>${m.year} · wk ${m.week}<br><b>${esc(m.opponent)}</b></span><span>${esc(m.score)}<br>${m.minutes} min</span></div>`).join(""):"<p class='k'>No detailed appearance in the club's recorded league matches yet.</p>"}</section>`;
 }
 return `<div class="fm-nav"><button data-dev-tab="academy">← U18 squad</button><button data-dev-tab="senior" aria-pressed="true">Pathways</button></div><h1>Development Centre</h1><p class="k">Senior development prospects · ${esc(d.coach)} · ${esc(d.td)}</p><p class="dev-note">${fixture}</p><div class="dev-summary"><div><b>${d.players.filter(p=>p.plan).length}</b><span>On a plan</span></div><div><b>${d.players.filter(p=>p.plan?.status==="Behind target").length}</b><span>Behind target</span></div><div><b>${d.followed.length}</b><span>Following</span></div></div>
 <section class="card"><h3>Prospects and followed players</h3>${d.players.length?d.players.map(p=>`<button class="dev-player" data-prospect="${esc(p.id)}"><span><b>${esc(p.name)}${d.followed.includes(p.id)?" ★":""}</b><small>${esc(p.pos||"—")} · ${esc(p.age??"—")} · ${esc(p.plan?.status||"No current plan")}</small></span><span>${p.plan?p.plan.minutes+" min":"—"} ›</span></button>`).join(""):"<p>No current prospects. Staff continue normal squad planning.</p>"}</section>
 <p class="k">This is the senior pathway, not a separate youth-team competition. The club's normal calendar and transfer windows remain in force.</p>`;
}
function developmentInbox(v){const d=v.development;if(!d)return "";const reports=d.reviews.filter(r=>d.followed.includes(r.id)||r.status==="active");const followed=d.players.filter(p=>d.followed.includes(p.id));return (reports.length||followed.length)?`<section class="card"><h3>Development watch</h3><p class="k">Followed players and review outcomes · no approval needed.</p>${followed.map(p=>`<button class="dev-player" data-prospect="${esc(p.id)}"><span><b>${esc(p.name)}</b><small>${esc(p.plan?.status||p.club)} · ${p.plan?.minutes??p.observedMinutes} observed minutes</small></span>›</button>`).join("")}${reports.map(r=>`<button class="dev-player" data-prospect="${esc(r.id)}"><span><b>${esc(r.name)} · ${esc(r.status)}</b><small>${esc(r.outcome||r.reason)}</small></span>›</button>`).join("")}</section>`:"";}
function academyInbox(v){const a=v.academy;if(!a)return "";const stories=a.stories.filter(r=>r.key!=="fixture"||r.week===v.week).slice(0,5);return stories.length?`<section class="card"><h3>Academy reports</h3>${stories.map(r=>`<div class="dev-row"><span><small>${r.year} · wk ${r.week}</small><br><b>${esc(r.title)}</b><br>${esc(r.detail)}</span>${r.player&&a.players.some(p=>p.id===r.player)?`<button data-youth-player="${esc(r.player)}">View</button>`:r.player&&v.development.players.some(p=>p.id===r.player)?`<button data-prospect="${esc(r.player)}">View</button>`:""}</div>`).join("")}</section>`:"";}
function nextAction(v){
 if(v.ended)return '<button id="again" class="primary-action">Start a new career</button>';
 if(v.phase==="complete")return '<button id="next" class="primary-action">Start next season ›</button>';
 return '<button class="primary-action" data-match-preview>'+ (v.phase==="summer"?"Open the summer window":v.phase==="winter"?"Open January window":"Continue to matchweek")+' ›</button>';
}
function fixtureBanner(v){
 const f=v.office?.fixtures?.[0],phase=v.phase;
 if(phase==="summer"||phase==="winter")return `<div class="fixture-hero"><p class="eyebrow">NEXT EVENT</p><h2>${phase==="summer"?"Summer transfer window":"January transfer window"}</h2><p>The TD handles registration under the agreed mandate.</p></div>`;
 if(!f)return `<div class="fixture-hero"><p class="eyebrow">SEASON</p><h2>${phase==="complete"?"Season complete":"No league fixture remaining"}</h2></div>`;
 return `<div class="fixture-hero"><div class="eyebrow">NEXT LEAGUE FIXTURE · WEEK ${f.week}</div><div class="fixture-pair"><span>${esc(f.home)}</span><b>v</b><span>${esc(f.away)}</span></div><div class="fixture-meta">${esc(f.venue)} · Opponent ${f.opponentRank?"#"+f.opponentRank:"—"} · ${esc(v.club.league)}</div></div>`;
}
function deskDetail(v,x,i){
 return `<button class="backlink" data-inbox-back>‹ Inbox</button><section class="office-paper message-detail"><p class="eyebrow">${esc(DEPT[x.dept]||"Club")} · ${esc(x.from||"Club office")}</p><h1>${esc(x.title)}</h1>${x.weeks!=null?`<p class="k">${x.weeks?x.weeks+" weeks left":"This week"}</p>`:""}<p>${esc(x.why||"")}</p>${x.views.length?`<div class="letter-notes"><h4>Staff advice</h4>${x.views.map(t=>`<p>${esc(t)}</p>`).join("")}</div>`:""}${x.agm?`<h4>Long-term direction</h4><div class="office-list">${x.strategies.map(s=>`<button class="office-row" data-strategy-pick="${esc(s.key)}" aria-pressed="${(state.agmStrategy||x.current||x.strategies[0].key)===s.key}"><span><b>${esc(s.name)}</b><small>${esc(s.goal)}</small></span><i>›</i></button>`).join("")}</div>`:""}${x.candidates?x.candidates.map((c,j)=>`<div class="office-row"><span><b>${esc(c.name)}</b><small>${esc(c.detail)}</small></span><button data-item="${i}" data-cand="${j}">Sign</button></div>`).join(""):""}<div class="opts">${x.options.map((o,j)=>`<button class="${j===0?"go":""}" data-item="${i}" data-opt="${j}">${esc(o.label)}</button>`).join("")}</div></section>`;
}
function deskScreen(v){
 const idx=v.desk.findIndex(x=>x.id===state.inboxId);if(idx>=0)return deskDetail(v,v.desk[idx],idx);
 const latest=v.office?.lastMatch,conference=v.monthly?.conference,report=v.monthly?.latest,items=v.desk;
 const news=(v.office?.news||[]).filter(x=>x.week===v.week||x.week===v.week-1).slice(0,4);
 return `<div class="week-desk"><div class="section-title"><p class="eyebrow">${v.phase==="summer"?"PRE-SEASON":v.phase==="winter"?"WINTER WINDOW":v.phase==="complete"?"SEASON REVIEW":"WEEK "+v.week+" · THE CHAIRMAN'S DESK"}</p><h1>Inbox</h1></div>${fixtureBanner(v)}${nextAction(v)}<div class="standing-strip"><div><small>Position</small><b>${v.week?v.club.rank:"—"}<em>/${v.club.size}</em></b></div><div><small>Board confidence</small><b>${v.office?.confidence??"—"}<em>/100</em></b></div><div><small>Available funds</small><b>${money(v.office?.available)}</b></div></div></div><section class="inbox-section"><div class="inbox-heading"><h3>Needs your attention</h3><span>${items.length}</span></div><div class="office-list">${items.map(x=>`<button class="office-row inbox-message" data-inbox="${esc(x.id)}"><span class="mail-dot"></span><span><small>${esc(x.from||DEPT[x.dept]||"Club")}</small><b>${esc(x.title)}</b></span><i>›</i></button>`).join("")||'<p class="quiet-line">No outstanding decisions. Your staff are at work.</p>'}</div></section><section class="inbox-section"><div class="inbox-heading"><h3>Club news</h3></div><div class="office-list">${latest?`<button class="office-row" data-match-result><span><small>Latest result · week ${latest.week}</small><b>${esc(latest.home)} ${latest.hg}–${latest.ag} ${esc(latest.away)}</b></span><i>›</i></button>`:""}${report?`<button class="office-row" data-board-section="monthly"><span><small>Department report · W${report.throughWeek}</small><b>${conference?.ownerReview&&conference.status!=="board-responded"?"Football conference requests review":"Monthly report available"}</b></span><i>›</i></button>`:""}${news.map(x=>`<div class="office-row news-row"><span><small>${esc(DEPT[x.dept]||"Club")} · W${x.week}</small><b>${esc(x.text)}</b></span></div>`).join("")}${!latest&&!report&&!news.length?'<p class="quiet-line">The season is about to begin.</p>':""}</div></section>`;
}
function tablePanel(v){
 return `<section class="office-paper"><h3>${esc(v.club.league)}</h3><div class="scroll"><table><thead><tr><th>#</th><th>Club</th><th>P</th><th>GD</th><th>Pts</th></tr></thead><tbody>${v.table.map(r=>`<tr class="${r.ours?"ours":""}"><td>${r.pos}</td><td>${esc(r.name)}</td><td>${r.p}</td><td>${r.gd>0?"+":""}${r.gd}</td><td>${r.pts}</td></tr>`).join("")}</tbody></table></div></section>`;
}
function weekScreen(v){
 const m=v.office?.matchHistory?.[state.matchIndex||0],result=state.matchStage==="result";
 if(!result)return `<button class="backlink" data-go="desk">‹ Inbox</button><div class="section-title"><p class="eyebrow">THE NEXT EVENT</p><h1>${v.phase==="summer"||v.phase==="winter"?"Transfer window":"Matchday"}</h1></div>${fixtureBanner(v)}<section class="office-paper"><h3>${v.phase==="summer"||v.phase==="winter"?"Football operations":"The directors' box"}</h3><p>${esc(v.departments.find(d=>d.key==="coach")?.doing||"The coach is preparing the team.")}</p><p class="k">${esc(v.club.objective||"")}</p></section>${v.ended||v.phase==="complete"?nextAction(v):'<button class="primary-action" id="one">Play next event ›</button><button class="backlink" id="many">Advance up to four weeks</button>'}<div class="office-list"><button class="office-row" data-squad><span><b>First-team squad</b></span><i>›</i></button><button class="office-row" data-match-result><span><b>Latest result & league table</b></span><i>›</i></button></div>`;
 const played=v.recent?.matches?.length,show=m&&(played||state.matchIndex>0||state.explicitResult);
 const events=show?m.events||[]:[];
 return `<div class="section-title"><p class="eyebrow">THE WEEK IN FOOTBALL</p><h1>${show?"Full time":"Club update"}</h1></div>${show?`<div class="fixture-hero result-hero"><p class="eyebrow">WEEK ${m.week} · FULL TIME</p><div class="fixture-pair"><span>${esc(m.home)}</span><b>${m.hg}–${m.ag}</b><span>${esc(m.away)}</span></div><div class="fixture-meta">${m.attendance.toLocaleString("en-GB")} spectators${m.gate?" · Gate "+money(m.gate):""}</div></div>`:`<section class="office-paper"><h3>${v.phase==="league"?"Club operations":"Transfer window"}</h3><p>No first-team league match in this step.</p><p>Cash change: ${money(v.recent?.cash||0)}</p></section>`}<button class="primary-action" data-go="desk">Return to the inbox ›</button>${show&&m.stats?`<section class="office-paper"><h3>Match statistics</h3>${[["Shots","shots"],["On target","onTarget"],["Possession %","possession"],["Expected goals","xg"]].map(([label,key])=>`<div class="stat-line"><b>${m.stats.home[key]??"—"}</b><span>${label}</span><b>${m.stats.away[key]??"—"}</b></div>`).join("")}</section>`:""}${events.length?`<section class="office-paper"><h3>Match events</h3>${events.map(e=>`<div class="event-row"><time>${e.minute}′</time><span>${e.type==="goal"?"⚽":e.type==="red"?"🟥":e.type==="injury"?"Injury":"Sub"} · ${esc(e.player)}${e.out?" for "+esc(e.out):""}</span><small>${esc(e.side==="home"?m.home:m.away)}</small></div>`).join("")}</section>`:""}${tablePanel(v)}`;
}
function ordinal(n){return ["th","st","nd","rd"][(n%100-20)%10]||["th","st","nd","rd"][n%100]||"th";}
function delta(a,b,isMoney){if(a==null||b==null)return "";const d=b-a;if(!d)return '<span class="small">no change</span>';return `<span class="${d>0?"up":"down"}">${d>0?"+":"−"}${isMoney?money(Math.abs(d)):Math.abs(Math.round(d)).toLocaleString("en-GB")}</span>`;}
function rowsOf(list,isMoney){return list.map(([k,a,b])=>`<tr><td></td><td>${esc(k)}</td><td>${a==null?"":isMoney?money(a):Math.round(a).toLocaleString("en-GB")}</td><td>${b==null?"–":isMoney?money(b):Math.round(b).toLocaleString("en-GB")}</td><td>${delta(a,b,isMoney)}</td></tr>`).join("");}
function numbersScreen(v){
  const n=v.numbers;
  const finance=`<div class="section-title"><p class="eyebrow">FINANCE DIRECTOR</p><h1>Club finances</h1></div><section class="office-paper"><div class="standing-strip"><div><small>Cash</small><b>${money(v.club.cash)}</b></div><div><small>Available</small><b>${money(v.office?.available)}</b></div><div><small>Forecast low</small><b>${money(v.office?.forecast)}</b></div></div><p>${esc(v.departments.find(d=>d.key==="finance")?.doing||"")}</p><div class="opts"><button data-board-section="agreement">Review budgets</button><button data-board-section="monthly">Monthly accounts</button></div></section>`;
  if(!n)return finance;
  const table=(title,list,isMoney)=>`<section class="card"><h3>${title}</h3><div class="scroll"><table><thead><tr><th></th><th>&nbsp;</th><th>Start</th><th>End</th><th>Change</th></tr></thead><tbody>${rowsOf(list,isMoney)}</tbody></table></div></section>`;
  const names=(t,l)=>l.length?`<div><span class="k">${t}: </span>${esc(l.join(", "))}</div>`:"";
  return finance+`<h1>${esc(n.year)}: ${esc(n.rank)}${ordinal(n.rank)} in ${esc(n.league)}</h1>${v.vote?`<p class="k">Annual meeting: ${esc(v.vote.result)}. ${esc(v.vote.detail)}.</p>`:""}
<div class="grid two">${table("The base",n.base)}${table("The club",n.club)}</div>
${n.causes.length?`<section class="card"><h3>Why the support changed</h3><ul class="lines">${n.causes.map(c=>`<li><span class="w ${c.change>0?"up":c.change<0?"down":""}">${c.change>0?"+":""}${esc(c.change)}</span><span>${esc(c.label)}</span></li>`).join("")}</ul></section>`:""}
${table("Money",n.money,true)}
<section class="card"><h3>People and projects</h3>${names("Built",n.built)}${names("Signed",n.signed)}${names("Left",n.sold.concat(n.departures))}${names("New this summer",n.arrivals)}${names("Development",n.development)}</section>`;
}
function wire(){
  const v=state.view;
  const go=t=>{state.tab=t;state.inboxId=null;state.room=null;location.hash=t;render();window.scrollTo(0,0);};
  for(const b of document.querySelectorAll("[data-go]"))b.onclick=()=>go(b.dataset.go);
  for(const b of document.querySelectorAll("[data-inbox]"))b.onclick=()=>{state.inboxId=b.dataset.inbox;state.agmStrategy=null;render();window.scrollTo(0,0);};
  for(const b of document.querySelectorAll("[data-inbox-back]"))b.onclick=()=>{state.inboxId=null;render();};
  for(const b of document.querySelectorAll("[data-room]"))b.onclick=()=>{state.room=b.dataset.room;render();window.scrollTo(0,0);};
  for(const b of document.querySelectorAll("[data-room-back]"))b.onclick=()=>{state.room=null;render();};
  for(const b of document.querySelectorAll("[data-match-preview]"))b.onclick=()=>{state.matchStage="preview";state.explicitResult=false;go("week");};
  for(const b of document.querySelectorAll("[data-match-result]"))b.onclick=()=>{state.matchStage="result";state.matchIndex=0;state.explicitResult=true;go("week");};
  for(const b of document.querySelectorAll("[data-board-section]"))b.onclick=()=>openBoard(b.dataset.boardSection);
  for(const b of document.querySelectorAll("[data-strategy-pick]"))b.onclick=()=>{state.agmStrategy=b.dataset.strategyPick;render();};
  for(const b of document.querySelectorAll("[data-open-youth-fixtures]"))b.onclick=()=>{state.devTab="fixtures";state.youthPlayer=null;state.tab="development";location.hash="development";render();};
  for(const b of document.querySelectorAll("[data-dev-tab]"))b.onclick=()=>{state.devTab=b.dataset.devTab;state.youthPlayer=null;state.prospect=null;render();};
  for(const b of document.querySelectorAll("[data-youth-player]"))b.onclick=()=>{state.youthPlayer=b.dataset.youthPlayer;state.devTab="academy";state.tab="development";location.hash="development";render();window.scrollTo(0,0);};
  for(const b of document.querySelectorAll("[data-youth-back]"))b.onclick=()=>{state.youthPlayer=null;render();};
  for(const b of document.querySelectorAll("[data-academy-policy]"))b.onclick=()=>decide({type:"academy-policy",focus:b.dataset.academyPolicy});
  for(const b of document.querySelectorAll("[data-academy-specialist]"))b.onclick=()=>decide({type:"academy-specialist"});
  for(const b of document.querySelectorAll("[data-prospect]"))b.onclick=()=>{state.devTab="senior";state.prospect=b.dataset.prospect;state.tab="development";location.hash="development";render();window.scrollTo(0,0);};
  for(const b of document.querySelectorAll("[data-dev-back]"))b.onclick=()=>{state.prospect=null;render();window.scrollTo(0,0);};
  for(const b of document.querySelectorAll("[data-follow]"))b.onclick=()=>decide({type:"follow-player",id:b.dataset.follow});
  for(const b of document.querySelectorAll("[data-dev-review]"))b.onclick=()=>decide({type:"development-review",id:b.dataset.devReview});
  for(const b of document.querySelectorAll("[data-auth]"))b.onclick=()=>decide({type:"authority",role:b.dataset.auth,authority:b.dataset.val});
  for(const b of document.querySelectorAll("[data-market]"))b.onclick=()=>openMarket(b.dataset.market);
  for(const b of document.querySelectorAll("[data-squad]"))b.onclick=openSquad;
  for(const b of document.querySelectorAll("[data-sporting]"))b.onclick=openSporting;
  for(const b of document.querySelectorAll("[data-board]"))b.onclick=openBoard;
  for(const s of document.querySelectorAll("[data-direction]"))s.onchange=()=>decide({type:"direction",policy:s.value});
  for(const b of document.querySelectorAll("[data-opt]")){const x=v.desk[+b.dataset.item],o=x.options[+b.dataset.opt];
    b.onclick=()=>{if(o.board)return openBoard();if(o.open)return openMarket(o.open);let a=o.action;if(x.agm){a={type:"agm",options:{...a.options,strategy:state.agmStrategy||x.current||x.strategies[0].key}};}decide(a);};}
  for(const b of document.querySelectorAll("[data-cand]"))b.onclick=()=>decide(v.desk[+b.dataset.item].candidates[+b.dataset.cand].action);
}
function route(){const t=(location.hash||"").slice(1);if(["club","desk","week","development","numbers"].includes(t)&&state.view){if(state.tab!==t){state.inboxId=null;state.room=null;if(t==="week"){state.matchStage="preview";state.explicitResult=false;}}state.tab=t;render();window.scrollTo(0,0);}}
window.addEventListener("hashchange",route);
boot();
}
