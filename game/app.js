{
"use strict";
const DATA="england.json";
const $=s=>document.querySelector(s);
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const money=v=>{const n=Math.round(v||0),a=Math.abs(n);return (n<0?"−":"")+"€"+(a>=1e6?(a/1e6).toFixed(1)+"m":a>=1e4?Math.round(a/1e3)+"k":a.toLocaleString("en-GB"));};
const DEPT={coach:"First team",technical:"Squad building",scouting:"Scouting",youth:"Youth academy",medical:"Medical",commercial:"Commercial",infrastructure:"Ground and facilities",finance:"Finance",club:"Club"};
const REPLACE={coach:"coach",technical:"technical",commercial:"commercial",infrastructure:"infrastructure",finance:"finance"};
const ICON={club:'<path d="M4 21V9l8-6 8 6v12h-5v-6H9v6z"/>',desk:'<path d="M3 13h18M5 13l2-7h10l2 7v6H5z"/>',week:'<circle cx="12" cy="12" r="8"/><path d="M12 7v5l3 2"/>',numbers:'<path d="M5 20V10M12 20V4M19 20v-7"/>',development:'<circle cx="9" cy="7" r="3"/><path d="M3 20v-4a6 6 0 0 1 12 0v4M16 8l3 3 4-5"/>'};
let state={youthPlayer:null,devTab:'academy',prospect:null,view:null,since:null,tab:"club",clubs:null,error:null,saved:false};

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
${list?`<label class="k" for="q">Search ${list.length} clubs in the seventh to ninth level</label><input id="q" placeholder="Club or league" autocomplete="off"><div class="pick" id="pick"></div>`:`<p class="k">The football world is about 7 MB: every club, player and fixture in the English pyramid.</p><div class="opts"><button class="go" id="load">Load the clubs</button></div>`}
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
  if(r){state.view=r.view;state.since=r.view.sequence;state.tab="club";location.hash="club";render();openBoard();}
}
async function resume(){
  const r=await run({cmd:"resume"},"Opening your career…");
  if(r){state.view=r.view;state.since=r.view.sequence;render();}
}

// ---------------------------------------------------------------- actions
async function advance(weeks,untilDesk){
  const since=state.view.sequence;
  const r=await run({cmd:"advance",weeks,untilDesk,since},"Playing…",weeks,n=>"Playing week "+(state.view.week+n)+"…");
  if(r){state.view=r.view;state.since=since;if(state.tab!=="development"){state.tab="week";location.hash="week";}render();}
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
function closeSheet(){$("#layer").innerHTML="";}

// ---------------------------------------------------------------- screens
function render(){
  const v=state.view;if(!v)return renderStart();
  const tabs=[["club","Club"],["desk","Inbox"],["week","Week"],["development","Develop"],["numbers","Numbers"]];
  $("#tabs").hidden=false;
  $("#tabs").innerHTML=tabs.map(([k,l])=>`<a href="#${k}" ${state.tab===k?'aria-current="page"':""}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round">${ICON[k]}</svg>${l}${k==="desk"&&v.desk.length?`<span class="badge">${v.desk.length}</span>`:""}</a>`).join("");
  const done=v.phase==="complete",ended=!!v.ended;
  const when=v.phase==="summer"?"Summer "+v.year:v.phase==="winter"?"Winter window "+v.year:done?"Season "+v.year+" finished":"Week "+v.week+" of "+v.weeks+" · "+v.year;
  const top=`<header class="band gut"><div class="wrap row"><div><h2>${esc(v.club.name)}</h2><div class="meta"><span>${esc(v.club.league)}</span><span>${esc(when)}</span><span><b>${v.week>0||done?esc(v.club.rank)+"<small>/"+esc(v.club.size)+"</small>":"–"}</b> position</span><span><b>${money(v.club.cash)}</b> cash</span></div></div>
<div class="adv">${ended?"":done?`<button id="next">Start next season</button>`:`<button id="one">Next week</button><button class="alt" id="many">Until something needs me</button>`}</div></div></header>`;
  const body={club:clubScreen,desk:deskScreen,week:weekScreen,numbers:numbersScreen,development:developmentScreen}[state.tab](v);
  $("#app").innerHTML=top+`<main class="gut"><div class="wrap grid">${state.error?`<p class="err">${esc(state.error)}</p>`:""}${ended?`<div class="card desk"><h3>Your time as chair is over</h3><p>${esc(v.ended.reason)}.</p><div class="opts"><button class="go" id="again">Start a new career</button></div></div>`:""}${body}</div></main>`;
  $("#one")&&($("#one").onclick=()=>advance(1,false));
  $("#many")&&($("#many").onclick=()=>advance(8,true));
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
function openBoard(){
 const v=state.view,b=v.board;if(!b)return;const d={...b.draft},football=v.football;let section="team",reportIndex=0,selected=football?.priority||"MF",choices=Object.fromEntries((football?.rows||[]).map(r=>[r.pos,r.options.some(o=>o.key===r.active?.route)&&r.active?.status==="active"?r.active.route:r.recommended]));const positions=v.sporting.positions,need=positions.find(p=>p.pos===b.priority)||positions[0],pos=need?.name||"Squad";
 const currency=n=>money(Math.round(n));
 function calculation(){return Math.max(0,d.fee-b.spent)+Math.max(0,b.basePayroll+d.wage-b.payroll)*b.wageRatio+Math.max(0,d.scouts-b.paidScouts)*b.scoutCost*b.wageRatio+(d.academy&&!b.specialist?b.specialistCost*b.remainingWeeks:0)+d.reserve;}
 function draw(){
 const inputs=[["fee","Season transfer ceiling",b.spent,Math.max(b.spent,d.fee,b.spent+b.headroom),500],["cap","Maximum autonomous deal",0,Math.max(0,d.fee),500],["wage","Additional player wages / week",Math.max(0,b.payroll-b.basePayroll),Math.max(d.wage,150,Math.ceil(b.headroom/b.wageRatio)),5],["reserve","Extra cash protection",0,Math.max(d.reserve,b.headroom),250],["scouts","Extra contracted local scouts",b.paidScouts,Math.max(3,b.paidScouts),1]];
 const tab=`<div class="opts">${[["team","Squad meeting"],["plan","Football plan"],["agreement","Perimeters"],["delivery","Progress"],["monthly","Reports"]].map(([k,t])=>`<button data-boardtab="${k}" aria-pressed="${section===k}">${t}</button>`).join("")}</div>`;
 const message=(name,title,body)=>`<section class="card"><p class="k">${esc(title)}</p><h3>${esc(name||"Vacant")}</h3><p>${esc(body)}</p></section>`;
 const agenda=message(b.staff.td,"TECHNICAL DIRECTOR",pos+": "+need.depth+" players today; "+need.projected+" projected against "+need.target+" needed. "+(b.agenda||"We need a sustainable plan for the next window."))+message(b.staff.finance,"FINANCE DIRECTOR","Cash "+currency(b.cash)+". Forecast season-end "+currency(b.endCash)+". Existing commitments leave "+currency(b.headroom)+" to distribute, including any current extra reserve.")+message(b.staff.recruitment,"RECRUITMENT","We have "+b.localScouts+" locally available scouts. "+b.assignments.length+" active assignments and "+b.reportCount+" fixture observations this season. Extra local contracts consume "+currency(b.scoutCost)+" per week each.")+message(b.staff.academy,"ACADEMY",b.youth.length+" U18 players in "+pos.toLowerCase()+". "+b.youth.reduce((n,p)=>n+p.minutes,0)+" recorded minutes. Additional individual coaching costs "+currency(b.specialistCost)+" per playing week; no guaranteed promotion.")+`<div class="opts"><button class="go" data-boardtab="agreement">Discuss resources and mandate</button></div>`;

 const exact=n=>"€"+Math.round(n||0).toLocaleString("en-GB"),row=football.rows.find(r=>r.pos===selected)||football.rows[0];
 const pTabs=`<div class="opts">${football.rows.map(r=>`<button data-teampos="${r.pos}" aria-pressed="${r.pos===selected}">${esc(r.name)}${r.need?" · !":""}</button>`).join("")}</div>`;
 const squadCards=row.players.map(p=>`<div class="row" style="align-items:flex-start;border-top:1px solid #8884;padding:8px 0"><div><b>${esc(p.name)}</b><p class="k">${p.age} yrs · ${p.starter?"Current XI":"Squad"} · ${p.minutes} min${p.injury?" · injured "+p.injury+"w":p.ban?" · suspended":""}</p><p class="small">${esc(p.contract)}${p.path?" · "+esc(p.path.route):""}</p></div><div style="text-align:right;white-space:nowrap"><b>${p.end}</b><p class="k">${exact(p.wage)}/wk</p></div></div>`).join("");
 const team=`<section class="card"><p class="k">FOOTBALL CONFERENCE · ${v.year} / WEEK ${v.week}</p><h3>Look at the team together</h3><p>${esc(football.td)} has brought the squad plan. Review any line; other lines retain staff recommendations.</p>${pTabs}<h3>${esc(row.name)}</h3><p><b>${row.fit}/${row.depth} available</b> · ${row.projected}/${row.target} projected · ${row.succession} succession gaps</p>${squadCards||"<p>No senior players in this unit.</p>"}</section>${row.voices.map(p=>message(p.name,p.role,p.text)).join("")}<section class="card"><h3>Agree an approach with the TD</h3>${row.options.map(o=>`<div style="border-top:1px solid #8884;padding:9px 0"><b>${esc(o.label)}${o.key===row.recommended?" · TD recommends":""}</b><p>${esc(o.detail)}</p><button data-routechoice="${o.key}" aria-pressed="${choices[row.pos]===o.key}">${choices[row.pos]===o.key?"In the plan":"Discuss this approach"}</button></div>`).join("")}<div class="opts"><button class="go" data-boardtab="plan">Review the whole football plan</button></div></section>`;
 const plan=`<section class="card"><p class="k">PROPOSED FOOTBALL PLAN</p><h3>${esc(football.td)}'s work for the next four weeks</h3>${football.rows.map(r=>{const o=r.options.find(x=>x.key===choices[r.pos])||r.options[0];return `<div style="border-top:1px solid #8884;padding:8px 0"><b>${esc(r.name)} — ${esc(o.label)}</b><p>${esc(o.detail)}</p><button data-teamjump="${r.pos}">Discuss ${esc(r.name.toLowerCase())}</button></div>`}).join("")}<p class="k">Coach selects the XI. TD handles recruitment and contracts. Board agrees approach and limits.</p><div class="opts">${b.active?`<button class="go" data-footballconfirm ${v.ended||v.phase==="complete"?"disabled":""}>Agree football plan within existing mandate</button><button data-boardtab="agreement">Review financial limits too</button>`:`<button class="go" data-boardtab="agreement">Agree resources for this plan</button>`}</div></section>`;
 const progress=`<section class="card"><h3>What happened to the agreed football plan?</h3>${football.agreement?football.agreement.items.map(x=>`<div style="border-top:1px solid #8884;padding:8px 0"><b>${esc(football.rows.find(r=>r.pos===x.pos)?.name||x.pos)} · ${esc(x.route)}${x.name?" · "+esc(x.name):""}</b><p>${esc(x.outcome||"Work ongoing.")}</p><p class="k">${esc(x.status)} · Review week ${x.reviewWeek}</p></div>`).join(""):"<p>No football plan agreed yet.</p>"}<button data-boardtab="team">Discuss changes with the staff</button></section>`;

 const agreement=`<section class="card"><h3>Football direction</h3><div class="opts">${[["balanced","Balanced"],["results","First-team results"],["youth","Succession & youth"]].map(([k,t])=>`<button data-focus="${k}" aria-pressed="${d.focus===k}">${t}</button>`).join("")}</div></section><section class="card"><h3>Financial perimeter</h3>${inputs.map(([k,t,min,max,step])=>`<div class="row"><div><b>${t}</b><p class="k">${k==="scouts"?d[k]:currency(d[k])}</p></div><div class="opts"><button data-adjust="${k}" data-delta="-${step}" ${d[k]<=min?"disabled":""}>−</button><button data-adjust="${k}" data-delta="${step}" ${d[k]>=max?"disabled":""}>+</button></div></div>`).join("")}<p class="k">Fees already spent: ${currency(b.spent)}. Existing employment contracts cannot be cancelled by reducing a budget.</p><label><input type="checkbox" data-academy ${d.academy?"checked":""} ${b.specialist?"disabled":""}> Fund individual development coach</label><p><label><input type="checkbox" data-protect ${d.protect?"checked":""}> Protect first-team starters from delegated sale</label></p><hr><p>Remaining commitments <b>${currency(calculation())}</b></p><p>Unallocated headroom <b>${currency(b.headroom-calculation())}</b></p><p class="k">${calculation()>b.headroom?"Finance cannot fund this plan.":"Finance: plan within available headroom. Actual transactions must still pass cash and wage checks."}</p><div class="opts"><button class="go" data-agree ${calculation()>b.headroom||d.cap>d.fee||v.ended||v.phase==="complete"?"disabled":""}>Record board agreement</button></div></section>`;
 const delivery=`<section class="card"><h3>Delivery against agreement</h3><p>${b.active?"Agreed week "+b.mandate.week+" · review week "+b.mandate.reviewWeek:"No current-season agreement yet."}</p><p>Fees spent ${currency(b.spent)}${b.active?" / "+currency(b.mandate.fee):""} · Current payroll ${currency(b.payroll)}/wk</p><p>${esc(b.agenda||"TD monitoring the squad.")}</p></section><section class="card"><h3>Recruitment at work</h3>${b.assignments.map(t=>`<p>${esc(t.scout||"Scout")} → ${esc(t.name)}</p>`).join("")||"<p>No active assignment.</p>"}${(b.briefs||[]).map(d=>`<p class="k">${esc(d.pos)} · ${esc(d.status)} · ${esc(d.blocker||d.reason)}</p>${d.targets.map(t=>`<p><b>${esc(t.name)}</b> · ${esc(t.club)} · ${t.age}<br><span class="k">${t.free?t.reports+" desk assessments (no live matches)":t.reports+" matches · "+t.minutes+" min"} · ${currency(t.fee)} · ${t.affordable?"within overall budget":esc(t.constraint||"unaffordable or unavailable")}</span></p>`).join("")}`).join("")}</section><section class="card"><h3>Observed fixtures</h3>${b.reports.slice(-8).reverse().map(r=>`<p><b>${esc(r.name)}</b> · ${r.minutes} min<br><span class="k">Week ${r.fixture.week}: ${esc(r.fixture.home)} ${r.fixture.hg}–${r.fixture.ag} ${esc(r.fixture.away)} · ${esc(r.scout)}</span></p>`).join("")||"<p>Awaiting actual matches.</p>"}</section><section class="card"><h3>Academy pathway</h3>${b.youth.map(p=>`<p>${esc(p.name)} · ${p.age} · ${p.minutes} min</p>`).join("")||"<p>No matching U18 players.</p>"}<p class="k">Minutes are evidence of exposure, not proof of first-team readiness.</p></section><section class="card"><h3>Board minutes</h3>${b.history.map(h=>`<p>${h.year} · W${h.week} · ${esc(h.director)}<br><span class="k">${esc(h.focus)} · ${currency(h.fee)} fees · ${currency(h.cap)} per deal · ${h.scouts} added scouts</span></p>`).join("")||"<p>No recorded agreement.</p>"}${b.arrivals.map(t=>`<p>Signed ${esc(t.name)} · ${currency(t.fee)} · W${t.week}</p>`).join("")}</section>`;
 const reportHistory=v.monthly?.reports||[],monthly=reportHistory[reportIndex]||null,conference=(v.monthly?.conferences||[]).find(x=>x.reportId===monthly?.id);
 const reportNav=reportHistory.length?`<div class="opts"><button data-report-prev ${reportIndex===reportHistory.length-1?"disabled":""}>Older</button><span>${reportIndex+1} / ${reportHistory.length}</span><button data-report-next ${reportIndex===0?"disabled":""}>Newer</button></div>`:"";
 const reports=monthly?`<section class="card"><p class="k">${monthly.year} · W${monthly.fromWeek}–${monthly.throughWeek}</p><h3>Monthly department report</h3><p>First team: ${monthly.firstTeam.games} matches · ${monthly.firstTeam.points} points · position ${monthly.firstTeam.rank}</p><p>Finance: ${currency(monthly.finance.opening)} → ${currency(monthly.finance.closing)} · forecast minimum ${currency(monthly.finance.minimum)}</p><p>Income ${currency(monthly.finance.income)} · expenses ${currency(monthly.finance.expenses)} · transfers in/out ${currency(monthly.finance.feesIn)} / ${currency(monthly.finance.feesOut)}</p><p>TD: ${monthly.technical.incoming.length} arrivals · ${monthly.technical.outgoing.length} departures · ${monthly.technical.contracts.length} expiring contracts</p><p>Scouting: ${monthly.scouting.reports.length} reports · ${monthly.scouting.briefs.length} open dossiers</p><p>Academy: ${monthly.youth.sessions} sessions · ${currency(monthly.youth.cost)} cost</p><p>Medical: ${monthly.medical.injuries} injuries · ${monthly.medical.weeksLost} weeks lost</p><p>Commercial: ${currency(monthly.commercial.gate)} gate receipts · ${monthly.commercial.homeGames} home matches</p><p>Infrastructure: ${monthly.infrastructure.projects.length} active · ${monthly.infrastructure.completed.length} completed</p></section>`:"<section class='card'><p>First report after four playing weeks.</p></section>";
 const minutes=conference?`<section class="card"><p class="k">FOOTBALL CONFERENCE · W${conference.week} · ${conference.status==="board-responded"?"Board responded; outcome pending":conference.ownerReview?"Board review requested":"Staff continuing agreed work"}</p><p>${conference.attendees.map(esc).join(" · ")}</p>${conference.agenda.map(x=>`<p><b>${esc(x.role)}</b> · ${esc(x.detail)}<br><span class="k">${esc(x.action)}</span></p>`).join("")}${conference.ownerReview?'<button data-boardtab="team">Discuss squad plan</button> <button data-boardtab="agreement">Review financial limits</button>':""}</section>`:"";
 sheet("Football conference",tab+(section==="team"?team:section==="plan"?plan:section==="agreement"?agreement:section==="monthly"?reportNav+reports+minutes:progress+delivery),el=>{
 for(const x of el.querySelectorAll("[data-teampos]"))x.onclick=()=>{selected=x.dataset.teampos;draw();};
 for(const x of el.querySelectorAll("[data-teamjump]"))x.onclick=()=>{selected=x.dataset.teamjump;section="team";draw();};
 for(const x of el.querySelectorAll("[data-routechoice]"))x.onclick=()=>{choices[row.pos]=x.dataset.routechoice;section="plan";draw();};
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
  const auth=v.authorities;
  return `<h1>The club</h1>${boardPanel(v)}${sportingPanel(v)}<p class="k">${esc(v.club.objective||"")}. Each department works on its own within what you allow.</p><div class="grid two">${v.departments.map(d=>{
    const role=d.key==="technical"?"technical":["commercial","infrastructure","finance"].includes(d.key)?d.key:null;
    return `<section class="card"><h3>${esc(d.title)}</h3>
<div class="lead"><b>${esc(d.lead.name||"Vacant")}</b><span class="k">${esc(d.lead.role)}</span><span class="chip">${esc(d.lead.note)}</span><span class="chip">${esc(d.lead.quality)}</span></div>
<div><span class="k">May decide alone: </span>${esc(d.authority)}</div>
${role&&!(role==="technical"&&v.board?.active)?`<div class="toggle"><span class="k">Without asking you</span><button data-auth="${role}" data-val="delegate" aria-pressed="${auth[role]==="delegate"}">Yes</button><button data-auth="${role}" data-val="ask" aria-pressed="${auth[role]!=="delegate"}">Ask me first</button></div>`:""}
<div><span class="k">Now: </span>${esc(d.doing)}</div>
<dl>${d.facts.map(([k,x])=>`<dt>${esc(k)}</dt><dd>${esc(x)}</dd>`).join("")}</dl>
${lines(d.recent)}
<div class="opts">${d.key==="coach"?'<button data-squad>Squad</button>':""}${d.key==="technical"&&!v.board?.active?`<select data-direction aria-label="Recruitment direction">${[["balanced","Balanced"],["youth","Talent development"],["promotion","Immediate results"],["experience","Experienced core"],["trading","Transfer profits"]].map(([k,l])=>`<option value="${k}" ${d.facts.find(f=>f[0]==="Club direction")?.[1]===l?"selected":""}>${l}</option>`).join("")}</select>`:""}${REPLACE[d.key]?`<button class="quiet" data-market="${REPLACE[d.key]}">Replace ${d.key==="coach"?"the coach":"this head"}</button>`:""}</div>
</section>`;}).join("")}</div>`;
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
function deskScreen(v){
  if(!v.desk.length)return `<h1>Your inbox</h1>${academyInbox(v)}${developmentInbox(v)}<p class="empty">Nothing needs you this week. The departments carry on within their mandates.</p>`;
  return `<h1>Your inbox</h1>${academyInbox(v)}${developmentInbox(v)}<p class="k">Only what your people cannot or may not decide themselves.</p>${v.desk.map((x,i)=>`<section class="card desk"><div class="lead"><span class="chip">${esc(DEPT[x.dept]||"Club")}</span>${x.from?`<span class="k">from ${esc(x.from)}</span>`:""}${x.weeks!=null?`<span class="due">${x.weeks?esc(x.weeks)+" weeks left":"this week"}</span>`:""}</div>
<h3>${esc(x.title)}</h3>${x.why?`<p style="margin:0">${esc(x.why)}</p>`:""}
${x.views.length?`<div><span class="k">What others say</span><ul class="views">${x.views.map(t=>`<li>${esc(t)}</li>`).join("")}</ul></div>`:""}
${x.agm?`<label class="k" for="strat${i}">Three-season direction</label><select id="strat${i}" data-strategy>${x.strategies.map(s=>`<option value="${esc(s.key)}" ${s.key===x.current?"selected":""}>${esc(s.name)}: ${esc(s.goal)}</option>`).join("")}</select>`:""}
${x.candidates?`<div class="cand">${x.candidates.map((c,j)=>`<div><span><b>${esc(c.name)}</b><br>${esc(c.detail)}</span><button class="go" data-item="${i}" data-cand="${j}">Sign</button></div>`).join("")}</div>`:""}
<div class="opts">${x.options.map((o,j)=>`<button ${j===0&&!x.candidates?'class="go"':""} data-item="${i}" data-opt="${j}">${esc(o.label)}</button>`).join("")}</div></section>`).join("")}`;
}
function weekScreen(v){
  const w=v.recent,ours=v.table.find(r=>r.ours);
  const groups={};for(const r of w.reports)(groups[r.dept]=groups[r.dept]||[]).push(r);
  const span=w.from===w.to?(w.to?"Week "+w.to:"The summer"):"Weeks "+(w.from||1)+"–"+w.to;
  return `<h1>${esc(span)}</h1>${v.academy?.fixtures.length?`<p class="dev-note">Next U18 fixture · week ${v.academy.fixtures[0].week} · ${esc(v.academy.fixtures[0].home)} v ${esc(v.academy.fixtures[0].away)} <button data-open-youth-fixtures>Fixtures</button></p>`:""}<p class="k">${w.matches.length?"":"No match. "}Cash ${w.cash>=0?"up":"down"} ${money(Math.abs(w.cash))} since you last looked.</p>
${w.matches.length?`<section class="card"><h3>Matches</h3>${w.matches.map(m=>`<div class="match"><span class="res ${m.result}">${m.result}</span><div><b>${esc(m.home)}</b> v <b>${esc(m.away)}</b><div class="small">${m.attendance?esc(m.attendance.toLocaleString("en-GB"))+" crowd":""}${m.gate?" · gate "+money(m.gate):""}${m.scorers.filter(s=>s.ours).length?" · "+m.scorers.filter(s=>s.ours).map(s=>esc(s.name)+" "+esc(s.minute)+"′").join(", "):""}</div></div><span class="score">${m.hg}–${m.ag}</span></div>`).join("")}</section>`:""}
<div class="grid two">${Object.entries(groups).map(([k,rows])=>`<section class="card"><h3>${esc(DEPT[k]||k)}</h3>${lines(rows.slice(0,8))}</section>`).join("")||'<p class="empty">Nothing was reported.</p>'}</div>
<section class="card"><h3>${esc(v.club.league)}${ours&&v.week>0?" · "+esc(ours.pos)+ordinal(ours.pos):""}</h3><div class="scroll"><table><thead><tr><th>#</th><th>Club</th><th>P</th><th>GD</th><th>Pts</th></tr></thead><tbody>${v.table.map(r=>`<tr class="${r.ours?"ours":""}"><td>${r.pos}</td><td>${esc(r.name)}</td><td>${r.p}</td><td>${r.gd>0?"+":""}${r.gd}</td><td>${r.pts}</td></tr>`).join("")}</tbody></table></div></section>`;
}
function ordinal(n){return ["th","st","nd","rd"][(n%100-20)%10]||["th","st","nd","rd"][n%100]||"th";}
function delta(a,b,isMoney){if(a==null||b==null)return "";const d=b-a;if(!d)return '<span class="small">no change</span>';return `<span class="${d>0?"up":"down"}">${d>0?"+":"−"}${isMoney?money(Math.abs(d)):Math.abs(Math.round(d)).toLocaleString("en-GB")}</span>`;}
function rowsOf(list,isMoney){return list.map(([k,a,b])=>`<tr><td></td><td>${esc(k)}</td><td>${a==null?"":isMoney?money(a):Math.round(a).toLocaleString("en-GB")}</td><td>${b==null?"–":isMoney?money(b):Math.round(b).toLocaleString("en-GB")}</td><td>${delta(a,b,isMoney)}</td></tr>`).join("");}
function numbersScreen(v){
  const n=v.numbers;
  if(!n)return `<h1>The club in numbers</h1><p class="empty">The first review comes when this season ends: supporters, sponsors, facilities, the squad and the money, each with what caused the change.</p>`;
  const table=(title,list,isMoney)=>`<section class="card"><h3>${title}</h3><div class="scroll"><table><thead><tr><th></th><th>&nbsp;</th><th>Start</th><th>End</th><th>Change</th></tr></thead><tbody>${rowsOf(list,isMoney)}</tbody></table></div></section>`;
  const names=(t,l)=>l.length?`<div><span class="k">${t}: </span>${esc(l.join(", "))}</div>`:"";
  return `<h1>${esc(n.year)}: ${esc(n.rank)}${ordinal(n.rank)} in ${esc(n.league)}</h1>${v.vote?`<p class="k">Annual meeting: ${esc(v.vote.result)}. ${esc(v.vote.detail)}.</p>`:""}
<div class="grid two">${table("The base",n.base)}${table("The club",n.club)}</div>
${n.causes.length?`<section class="card"><h3>Why the support changed</h3><ul class="lines">${n.causes.map(c=>`<li><span class="w ${c.change>0?"up":c.change<0?"down":""}">${c.change>0?"+":""}${esc(c.change)}</span><span>${esc(c.label)}</span></li>`).join("")}</ul></section>`:""}
${table("Money",n.money,true)}
<section class="card"><h3>People and projects</h3>${names("Built",n.built)}${names("Signed",n.signed)}${names("Left",n.sold.concat(n.departures))}${names("New this summer",n.arrivals)}${names("Development",n.development)}</section>`;
}
function wire(){
  const v=state.view;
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
    b.onclick=()=>{if(o.board)return openBoard();if(o.open)return openMarket(o.open);let a=o.action;if(x.agm){const sel=b.closest(".card").querySelector("[data-strategy]");a={type:"agm",options:{...a.options,strategy:sel.value}};}decide(a);};}
  for(const b of document.querySelectorAll("[data-cand]"))b.onclick=()=>decide(v.desk[+b.dataset.item].candidates[+b.dataset.cand].action);
}
function route(){const t=(location.hash||"").slice(1);if(["club","desk","week","development","numbers"].includes(t)&&state.view){state.tab=t;render();window.scrollTo(0,0);}}
window.addEventListener("hashchange",route);
boot();
}
