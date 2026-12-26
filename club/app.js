"use strict";
// Playable chairman client (v3: inbox first, twelve departments). Everything shown comes from
// FrontOfficeClub.view / inbox / departments / deptDetail / growthLoop / preview, which read the one
// world state (and the engine's own read model, world.president). Every button goes through
// FrontOfficeClub.act() or FrontOfficeClub.respond(), which applies engine decisions via world.apply.
// Match replays use the engine's own match events.
(function(){
let C=window.FrontOfficeClub;
const checkStart=window.location?.search==="?checkStart";
const $=id=>document.getElementById(id);
const CLUB="1874 Northwich",SPEEDS=[0,900,320,80];
let saveFailed=false,data=null,game=null,v=null,tab="club",sheet=null,lastSave=0,busy=false,replay=null,floats=[],seenPause=new Set();
const eur=n=>(n<0?"−€":"€")+Math.abs(Math.round(n)).toLocaleString("en-GB");
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const enc=o=>encodeURIComponent(JSON.stringify(o));
const MON=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],DAY=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
const fmt=iso=>{const d=new Date(iso+"T12:00:00Z");return DAY[d.getUTCDay()]+" "+d.getUTCDate()+" "+MON[d.getUTCMonth()];};
function toast(t){document.querySelectorAll(".toast").forEach(x=>x.remove());const d=document.createElement("div");d.className="toast";d.textContent=t;document.body.appendChild(d);setTimeout(()=>d.remove(),2800);}
const PURPOSE={bar:"Sells drinks on matchdays and on weekday evenings. Too small and fans go thirsty: money you never see.",kiosk:"Sells food on matchdays. Every fan it can't serve is money lost.",shop:"Sells shirts and scarves to everyone who comes through the gate.",turnstiles:"Lets the crowd in. Too few gates means queues, and fans who stop coming to the bar.",floodlights:"Lights evening football. LED lights cost less to run and, with an artificial pitch, let you hire it out at night.",pitch:"Where the first team plays and where youth and women's teams can train. Grass wears out; an artificial 3G pitch can be used all week.",hall:"A room to hire out for parties, meetings and wakes: income on days without football.",solar:"Panels on the clubhouse roof cut the energy bill."};
const ICON={bar:"🍺",kiosk:"🍔",shop:"👕",turnstiles:"🎟️",floodlights:"💡",pitch:"⚽",hall:"🎉",solar:"☀️",stand:"🏟️",facilities:"🏋️",people:"🙋",gate:"🎟️",wrench:"🔧",coin:"money",ball:"⚽",hammer:"🔨",members:"vote"};

// ---------------------------------------------------------------- save (IndexedDB)
const DB={open(){return new Promise((ok,no)=>{const r=indexedDB.open("northwich-chairman",1);r.onupgradeneeded=()=>r.result.createObjectStore("saves");r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);});},
  async put(g){if(checkStart)return;try{const db=await this.open();await new Promise((ok,no)=>{const t=db.transaction("saves","readwrite");t.objectStore("saves").put(g,"current");t.oncomplete=ok;t.onerror=()=>no(t.error);});}catch(e){console.warn("save failed",e);saveFailed=true;toast("Could not save your career: "+(e?.message||"storage unavailable")+". Keep this tab open.");return;}saveFailed=false;},
  async get(){try{const db=await this.open();return await new Promise((ok,no)=>{const r=db.transaction("saves").objectStore("saves").get("current");r.onsuccess=()=>ok(r.result||null);r.onerror=()=>no(r.error);});}catch(e){return null;}},
  async clear(){if(checkStart)return;try{const db=await this.open();db.transaction("saves","readwrite").objectStore("saves").delete("current");}catch(e){}}};
function save(){if(checkStart)return Promise.resolve();lastSave=v?.day||0;return DB.put(game);}

// ---------------------------------------------------------------- start
function loadError(message){
  $("startStatus").textContent=message;
  $("newBtn").disabled=false;
  $("newBtn").textContent="Retry loading";
  $("newBtn").onclick=()=>window.location.reload();
}
async function boot(){
  const read=async(path,label)=>{
    for(let n=0;n<2;n++)try{
      const response=await fetch(path,n?{cache:"reload"}:{});
      if(!response.ok)throw Error(label+" HTTP "+response.status);
      return await response.text();
    }catch(error){
      if(n)throw error;
      $("startStatus").textContent="Retrying "+label+"…";
    }
  };
  const inline=$("world-data");
  const modules=[["FrontOfficeWorld","world"],["FrontOfficeClub","club"]].filter(([name])=>!window[name]||!window.FrontOfficeWorld);
  try{
    const [raw,...sources]=await Promise.all([inline?inline.textContent:read("../play/england.json","league data"),...modules.map(([,file])=>read("../engine/"+file+".cjs",file))]);
    data=JSON.parse(raw);
    modules.forEach((item,i)=>item.push(sources[i]));
  }
  catch(e){loadError("Could not load game files. "+e.message);return;}
  const status=$("startStatus"),start=$("newBtn"),resume=$("contBtn");
  try{
    if(!window.FootballSim)throw Error("Football engine missing");
    // Some static hosts serve CommonJS files as text. Load the same local source as JS.
    for(const [name,file,source] of modules){
      const src=URL.createObjectURL(new Blob([source],{type:"text/javascript"}));
      try{await new Promise((resolve,reject)=>{
        const tag=document.createElement("script");tag.onload=resolve;tag.onerror=()=>reject(Error(file+" failed to load"));
        tag.src=src;document.head.appendChild(tag);
      });}finally{URL.revokeObjectURL(src);}
      if(!window[name])throw Error(file+" unavailable");
    }
    C=window.FrontOfficeClub;
    if(!C?.commercialDesk)throw Error("Club version mismatch");
  }catch(e){loadError("Could not load the game. "+e.message);return;}
  const saved=checkStart?null:await DB.get();
  function launch(existing){
    status.textContent=existing?"Opening career…":"Building the world…";
    start.disabled=resume.disabled=true;
    setTimeout(()=>{
      try{
        if(existing)game=existing;
        else{
          const club=data.clubs.find(c=>c.name===CLUB);
          if(!club)throw Error(CLUB+" missing from football data");
          game=C.newGame(data,club.id,Date.now()%100000);
        }
        begin();
        if(!existing&&!checkStart)save();
      }catch(e){
        $("start").hidden=false;
        for(const id of ["hud","main","nav"])$(id).hidden=true;
        status.textContent="Could not start. "+e.message;
        start.disabled=resume.disabled=false;console.error(e);
      }
    },30);
  }
  if(saved?.world?.ops?.version){resume.hidden=false;resume.onclick=()=>launch(saved);}
  start.onclick=()=>{if(!saved||window.confirm("Replace your saved career with a new one?"))launch(null);};
  status.textContent=checkStart?"Startup check · saving off":"Ready.";
  start.disabled=false;
}
function begin(){C.directorSeason(game);$("start").hidden=true;["hud","main","nav"].forEach(id=>$(id).hidden=false);refresh();}

// ---------------------------------------------------------------- clock and matches
function startReplay({m,friendly}){
  const s=game.world,me=v.clubId,home=m.h===me,events=(m.events||[]).filter(e=>e.type==="goal"||e.type==="injury"||e.type==="red").sort((a,b)=>a.minute-b.minute);
  replay={m,friendly,home,events,minute:0,shown:[],hg:0,ag:0,done:false,ledger:home&&!friendly&&v.lastMatch&&v.lastMatch.date===v.date?v.lastMatch:null,hn:s.clubs[m.h]?.name,an:s.clubs[m.a]?.name};
  const step=()=>{if(!replay)return;replay.minute=Math.min(90,replay.minute+(friendly?3:2));
    for(const e of replay.events)if(e.minute<=replay.minute&&!replay.shown.includes(e)){replay.shown.push(e);if(e.type==="goal"){if(e.club===m.h)replay.hg++;else replay.ag++;}}
    if(replay.minute>=90){replay.done=true;replay.hg=m.hg;replay.ag=m.ag;renderMatch();return;}
    renderMatch();replay.timer=setTimeout(step,friendly?110:150);};
  renderMatch();replay.timer=setTimeout(step,300);
}
function endReplay(){if(!replay?.done)return;clearTimeout(replay.timer);replay=null;$("layer").innerHTML="";advanceWeek("fulltime");}
function renderMatch(){
  const r=replay;if(!r)return;const L=r.ledger;
  $("layer").innerHTML=`<div class="match"><div class="box">
    ${panorama(r.done&&(r.home?r.hg>r.ag:r.ag>r.hg)?"celebrate":"floodlights",fmt(v.date),r.done?"Full time":"Live match")}
    <div class="minute" aria-live="polite">${r.friendly?"Pre-season friendly":"League match"} · ${r.done?"Full time":r.minute+"′"}</div>
    <div class="board"><div class="t">${crest(r.hn,48,r.home)}${esc(r.hn)}</div><div class="score">${r.hg}–${r.ag}</div><div class="t">${crest(r.an,48,!r.home)}${esc(r.an)}</div></div>
    <div class="matchClock"><i style="width:${100*r.minute/90}%"></i>${r.shown.map(e=>`<span style="left:${Math.min(99,e.minute*100/90)}%" title="${esc(e.type)}"></span>`).join("")}</div>
    <div class="eventTitle">Match events <span>${r.done?"FT":r.minute+"′"}</span></div>
    <div class="ev">${r.shown.slice().reverse().map((e,i)=>`<div style="${i>0?"animation:none":""}">${e.minute}′ ${e.type==="goal"?(()=>{const p=game.world.clubs[v.clubId].players.find(x=>x.id===e.id);return p?`<span class="evf">${pface({...p},28)}</span>`:"";})()+"Goal · "+esc(e.player)+(e.assist?` <span style="opacity:.7">(${esc(e.assist)})</span>`:""):e.type==="injury"?"Injury · "+esc(e.player)+" injured":"Dismissed · "+esc(e.player)} · ${esc(e.club===r.m.h?r.hn:r.an)}</div>`).join("")||(r.done?`<div style="opacity:.6">No goals</div>`:`<div style="opacity:.6">${r.home?"Kick-off at home":"Away at "+esc(r.hn)}</div>`)}</div>
    ${r.done&&L?`<div class="tiles"><div><b>${L.attendance}</b>fans in the ground</div><div><b>${eur(L.gate)}</b>gate money</div><div><b>${eur(L.extra)}</b>bar, food, shop and programmes, after costs</div><div class="miss"><b>${eur(L.lost)}</b>missed: fans who wanted food or a drink and got none</div></div>
      ${(r.done?v.advice:[]).filter(a=>a.bad&&a.act&&["bar","kiosk","gates"].includes(a.key)).slice(0,2).map(a=>{const k=a.key==="gates"?"ground":"commercial",h=C.DEPTS[k];return `<div style="text-align:left;background:rgba(0,0,0,.3);border-radius:12px;padding:10px;margin:6px 0;display:flex;gap:10px;align-items:center">${avatar(k,28)}<div><b>${esc(a.title)}</b><div class="small" style="opacity:.85">${esc(a.text)}. ${esc(h?.head||"The head")} has noted it and will come to you with a proposal.</div></div></div>`;}).join("")}`:""}
    ${r.done?'<button class="btn gold" data-endmatch>Post-match briefing →</button>':""}
  </div></div>`;
}

// ---------------------------------------------------------------- actions
function act(a){
  try{a.type==="facility"?C.startFacility(game,a.key):C.act(game,a);toast(label(a));}catch(e){toast(e.message);return false;}
  refresh();save();

}
function label(a){if(a.type==="mandate"&&a.key==="tickets")return "Admission price updated";if(a.type==="strategy")return "Three-season plan adopted";if(a.type==="investment")return a.cancel?"Reserve released":game.world.ops.development.order?"Funds reserved":"Work commissioned";if(a.type==="wage-horizon")return "Policy duration updated";if(a.type==="mandate"&&a.key==="payroll")return "Squad wage limit updated";return ({"retail-watch":"Three-game review started","head-order":({approve:"Recruitment started",hold:"Hiring paused",resume:"Hiring resumed",ask:"Approval required",delegate:"Hiring delegated"})[a.order],outreach:"Booked for three home games","fund-assistant":"Recruitment started","director-course":"Course booked","youth-priority":"Eight-week block started","watch-player":"Following list updated","ground-plan":"Work commissioned · members will review three home games","ground-crew":a.on?"Relief crew booked":"Paid cover cancelled",budget:"Budget set: he staffs within it",["budget-plan"]:"Season plan set",mandate:"Mandate set",back:"You backed him",warn:"Warning given",["replace-head"]:"New head appointed",collide:"Settled",request:"Answered",["board-talk"]:"You talked",["board-portfolio"]:"Portfolio given",["egm-now"]:"The members vote",["mandate-plan"]:"Mandates set"})[a.type]||(a.type==="build"?(a.refurb?"Overhaul started":"Work has started: watch it on your ground"):a.type==="facility"||a.type==="stand"?"Work has started":a.type==="policy"||a.type==="ticketing"?"Policy changed":a.type==="staffing"?"Advert out: they start in 10 days":a.type==="team"?"Team registered":a.type==="campaign"?"Campaign under way":a.type==="hire"?"Hired":a.type==="fire"?"Let go":a.type==="shares"?"Share issue opened":a.type==="thanks"?"Volunteers' evening held":a.type==="answer"?"Decided":"Done");}
function respond(run){
  try{
    const a=run.engine,td=a&&["authority","meeting","direction","recruitment","sporting-review","renew","decline"].includes(a.type);
    const before=td?C.weekReport(game):null;
    C.respond(game,run);
    if(td&&(a.type!=="authority"||a.role==="technical")){
      const player=before.T.brief?.targets.find(x=>x.id===a.id)||before.T.pending.find(x=>x.id===a.id);
      const outcome={authority:a.authority==="ask"?"Chairman approval required":"Authority delegated",meeting:"Backed "+a.choice+" · "+(before.m?.reason||""),direction:"New direction · "+a.policy,recruitment:a.decision==="approve"?"Negotiations authorised":"Shortlist returned",renew:"Renewal offered",decline:"Release at expiry","sporting-review":"Line review · "+a.pos};
      C.minuteNote(game,[before.T.td.name,outcome[a.type],player?.name].filter(Boolean).join(" · "));
    }
    toast("Decided");refresh();save();return true;
  }catch(e){toast(e.message);return false;}
}
function refresh(){pcache.key=null;for(const k in memo)delete memo[k];v=C.view(game);v.clubId=game.world.owner.club;render();}

// ---------------------------------------------------------------- render
function render(){if(!v)return;if(week().phase==="match"){if(!replay)startReplay(week().queue[0]);return;}if(v.ended)return renderEnd();renderHud();renderNav();$("main").innerHTML=({inbox,finance:accounts,club:office,plan:planScreen,football:home,team:footballHub,depts:clubArchive,match:matchTab,league:worldTable})[tab]();renderSheet();}
function voteToday(){return v.agmYes;}
function ring(p,col,size=30){const r=size/2-3,c=2*Math.PI*r;return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true"><circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="rgba(255,255,255,.2)" stroke-width="5"/><circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="${col}" stroke-width="5" stroke-dasharray="${c*p/100} ${c}" transform="rotate(-90 ${size/2} ${size/2})" stroke-linecap="round"/></svg>`;}
function clubShield(size){
 return `<svg width="${size}" height="${size}" viewBox="0 0 48 54" aria-hidden="true"><path d="M24 2Q35 8 45 7V28Q44 42 24 52Q4 42 3 28V7Q13 8 24 2Z" fill="#071613" stroke="#fff" stroke-width="2"/><path d="M8 25h6v15l-6-7zm13 0h6v22h-6zm13 0h6v8l-6 7z" fill="#11ad65"/><text x="24" y="21" text-anchor="middle" font-size="12" font-weight="900" fill="white">1874</text></svg>`;
}
function renderHud(){
  if(!v)return;const vote=voteToday(),n=v.next;
  $("hud").innerHTML=`<div class="in"><div class="r1">
    ${clubShield(49)}
    <div class="who"><b>${esc(v.club)}</b><span>Season ${v.seasonNo} &nbsp; / &nbsp; ${tab==="club"?"Chairman":"Week "+week().number}</span></div>
    <div class="contWrap"><time>${fmt(v.date)} ${v.date.slice(0,4)}</time>${contButton()}</div></div>
    <div class="meters">
      <button class="meter" data-tab="finance"><small>Cash ›</small><b>${eur(v.money.cash)}</b></button>
      <button class="meter" data-open="${enc({kind:"dept",key:"members",tab:"vote"})}"><small>Re-election</small><b>${vote}%</b></button>
      <button class="meter" data-tab="league"><small>Position</small><b>${v.table.find(r=>r.me)?.p?"#"+v.rank+" / "+v.size:"Pre-season"}</b></button>
    </div></div>`;
}
const symbols={
 match:"M3 4h18v16H3z M12 4v16 M3 9h4v6H3 M21 9h-4v6h4 M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
 club:"M4 5h16v16H4z M8 3v4m8-4v4M4 10h16M8 14h2m4 0h2m-8 3h2",
 inbox:"M3 5h18v14H3z M3 6l9 7 9-7",
 depts:"M12 2l9 4v6q-1 6-9 10-8-4-9-10V6z M8 10h8m-4 0v6",
 team:"M3 3h18v18H3z M3 12h18M9 3v4h6V3M9 21v-4h6v4 M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
 league:"M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20"
};
function renderNav(){
 const ib=P().inbox,n=ib.needs.length,unread=ib.feed.some(x=>x.unread);
 const active=tab==="football"?"team":tab==="finance"?"depts":tab==="plan"?(planMode==="rivals"?"league":"depts"):tab==="inbox"?"club":tab;
 $("nav").innerHTML=Object.entries({club:"Office",team:"Football",depts:"Club",league:"World",match:"Matchday"}).map(([k,label])=>
 `<button data-tab="${k}" class="${active===k?"on":""}" ${active===k?'aria-current="page"':""}>
 <svg viewBox="0 0 24 24" aria-hidden="true"><path d="${symbols[k]}"/></svg>${label}${k==="club"&&(n||unread)?`<span class="cnt" aria-label="${n?n+" decisions":"Unread reports"}">${n||"•"}</span>`:""}</button>`).join("");
}
const chips=c=>`<div class="chips">${(c||[]).map(x=>`<span class="chip ${x.good===true?"g":x.good===false?"b":""}">${esc(x.text)}</span>`).join("")}</div>`;
const pips=(n,max)=>`<span class="pips">${Array.from({length:max},(_,i)=>`<i class="${i<n?"on":""}"></i>`).join("")}</span>`;
const condBar=c=>`<div class="bar ${c<45?"x":c<65?"w":""}"><i style="width:${Math.max(0,Math.min(100,c))}%"></i></div>`;

// ---------------------------------------------------------------- the ground (illustration)
// Estate plan. Plots represent the engine's land units, not map coordinates.
const grounds={kind:"dept",key:"ground",tab:"ground"};
function plotArt(f){
  const key=f.key,n=f.level,active=f.active;
  const pitch=key==="training"||key==="academy",health=key==="medical"||key==="recovery";
  const roof=pitch?"#277253":health?"#337990":key==="community"?"#b36340":"#374e65";
  const tree=(x,y)=>`<g transform="translate(${x} ${y})"><ellipse cy="6" rx="7" ry="3" fill="#52785a"/><path d="M0 6V-5" stroke="#6c573c" stroke-width="2"/><circle cy="-3" r="6" fill="#245d42"/><circle cx="-2" cy="-5" r="4" fill="#448454"/></g>`;
  const block=(x,y,w,h)=>`<g transform="translate(${x} ${y})">
    <path d="M0 0h${w}l17 -9h-${w}Z" fill="#476653" opacity=".55"/>
    <rect y="-${h}" width="${w}" height="${h}" fill="#f4ebcf"/>
    <path d="M${w} 0l12 -8v-${h}l-12 8Z" fill="#abae9f"/>
    <path d="M-2 -${h}l13 -9h${w+3}l-13 9Z" fill="${roof}"/>
    ${Array.from({length:Math.floor(h/7)},(_,j)=>`<path d="M4 -${4+j*7}h${w-7}" stroke="#366174" stroke-width="4" stroke-dasharray="5 2"/>`).join("")}
    <rect x="4" y="-7" width="6" height="7" fill="#253e44"/></g>`;
  const blueprint={
    training:'M44 22h72v34H44zM80 22v34M44 30h12v18H44M116 30h-12v18h12M87 39a7 7 0 1 1-14 0a7 7 0 1 1 14 0',
    academy:'M48 33l32-12 32 12-32 12zM61 39v10q19 11 38 0V39M110 34v17',
    medical:'M74 22h12v11h12v12H86v11H74V45H62V33h12z',
    recovery:'M46 40h18l7-11 8 22 9-29 6 18h20',
    analysis:'M52 49V26h56v23zM72 55h16M80 49v6M60 43l11-8 9 5 18-10',
    community:'M52 51q4-15 16-9M66 53q14-26 28 0M92 42q12-6 16 9M86 30a6 6 0 1 1-12 0a6 6 0 1 1 12 0M64 34a4 4 0 1 1-8 0a4 4 0 1 1 8 0M104 34a4 4 0 1 1-8 0a4 4 0 1 1 8 0',
    commercial:'M56 36l7-12h34l7 12zM60 36v17h40V36M73 53V42h14v11M75 24l-3 12M85 24l3 12',
    hospitality:'M54 46h52M59 46a21 21 0 0 1 42 0M80 25v-4M62 52h36'
  };
  return `<svg viewBox="0 0 160 80" width="160" height="80" style="width:100%;height:auto;display:block" aria-hidden="true">
    <rect width="160" height="80" fill="#96bf82"/><path d="M0 73H160M79 74L105 49" stroke="#ddd4b7" stroke-width="10"/>
    <path d="M0 78H160" stroke="#85877a" stroke-width="3"/>
    ${tree(12,20)}${tree(24,14)}${tree(145,55)}${tree(151,42)}
    ${!n?`<rect x="29" y="18" width="104" height="42" rx="3" fill="#7da56c" stroke="#f5f0ce" stroke-width="2" stroke-dasharray="5 3"/>
    <path d="${blueprint[key]}" stroke="#fff" fill="none" stroke-width="2"/>`:
    (pitch?`<g transform="translate(36 19) skewX(-25)"><rect width="63" height="41" fill="#318253" stroke="#eff8cf"/><path d="M31 0v41M0 10h10v21H0M63 10H53v21h10" fill="none" stroke="white"/><circle cx="31" cy="20" r="7" fill="none" stroke="white"/></g>`:block(25,54,42,10+n*3))+
    block(pitch?94:73,60,pitch?34:50,11+n*5)+
    (key==="medical"?'<path d="M37 34h14M44 27v14" stroke="#bf433b" stroke-width="5"/>':"")+
    (key==="recovery"?'<rect x="10" y="49" width="46" height="15" rx="6" fill="#4dabc1" stroke="#ffffff" stroke-width="2"/><path d="M15 56h36" stroke="white" stroke-dasharray="5 2"/>':"")+
    (key==="commercial"?'<path d="M24 43h43l-6 6H18z" fill="#bc5131"/><path d="M26 43l-6 6m16-6-6 6m16-6-6 6m16-6-6 6" stroke="white" stroke-width="5"/>':"")+
    (key==="hospitality"?'<circle cx="36" cy="60" r="7" fill="#e3b755"/><circle cx="56" cy="60" r="7" fill="#e3b755"/>':"")+
    (key==="analysis"?'<path d="M43 34V9m-9 4q9 14 18 0" fill="none" stroke="#f1eedc" stroke-width="3"/>':"")+
    (n>=3?block(106,23,23,10):"")}
    ${active?`<path d="M24 66V8h78M24 22L56 8M88 8V27" fill="none" stroke="#89541c" stroke-width="4"/><path d="M24 66V8h78M24 22L56 8" stroke="#ffbe32" fill="none" stroke-width="2"/><rect x="81" y="26" width="14" height="6" fill="#e4972a"/>`:""}
  </svg>`;
}
function fundingGap(cost,annual=0){
  const e=v.estate;
  return Math.max(0,Math.ceil(cost-e.cashRoom),e.forecastRoom==null?0:Math.ceil(cost+annual-e.forecastRoom));
}
function estatePlan(){
  const e=v.estate,free=Math.max(0,e.land-e.committed),reserved=e.committed-e.used;
  const name={training:"Training",academy:"Academy",medical:"Medical",recovery:"Recovery",analysis:"Analysis",community:"Community",commercial:"Commercial",hospitality:"Hospitality"};
  return `<div class="estateTitle">Ground plan <span>${v.usable} / ${v.capacity} usable</span></div><div class="card scene">${scene()}</div>
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:8px 0">${v.stands.map(s=>`<button class="wkAlt" style="margin:0;min-width:0;padding:9px" data-open="${enc({kind:"stand",i:s.index,back:grounds})}"><b>${esc(s.name)} · ${s.seats}</b>${s.project?s.project.remaining+" wk left":s.condition+"% · "+(s.roof?"Roof":"Open")}</button>`).join("")}</div>
  <p class="small">${v.usable} of ${v.capacity} places usable${v.lastMatch?" · Last gate "+v.lastMatch.attendance:""}</p>
  <button class="wkAlt" data-open="${enc({kind:"land",back:grounds})}"><b>${free} of ${e.land} land units free · Land purchase ›</b>
  <span style="display:flex;height:9px;background:#cedbc7;border-radius:5px;overflow:hidden;margin:7px 0"><i style="background:#20573b;width:${100*e.used/e.land}%"></i><i style="background:#d09a27;width:${100*reserved/e.land}%"></i></span>
  ${e.used} in use · ${reserved} committed${e.purchase?" · +"+e.purchase.land+" in "+e.purchase.remaining+" wk":""}</button>
  <h3 class="sh">Training ground & facilities</h3>
  <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px">${v.facilities.map(f=>`<button data-open="${enc({kind:"facility",only:f.key,back:grounds})}" style="padding:0;background:#193d31;color:white;border:0;border-radius:9px;overflow:hidden;text-align:left;font:inherit">${plotArt(f)}<span style="display:block;padding:7px;font-size:13px"><b>${name[f.key]} · ${f.level}/5</b><br>${f.active?f.active.remaining+" wk left":f.level>=5?"Complete":esc(f.quote.prerequisite||eur(f.quote.cost))}</span></button>`).join("")}</div>
  ${groundChoice()}${capitalControls()}`;
}
function scene(){
  const A=Object.fromEntries(v.assets.map(a=>[a.key,a])),S=v.stands,last=v.lastMatch,warn=new Set(v.advice.filter(a=>a.bad).map(a=>a.sel).filter(Boolean));
  const perStand=(last?last.attendance:0)/4;
  const sel=k=>sheet&&((sheet.kind==="asset"&&sheet.key===k)||(sheet.kind==="stand"&&"stand"+sheet.i===k)||(sheet.kind==="facility"&&k==="facilities"))?"sel":"";
  const bubble=(k,x,y)=>{const a=A[k],p=a?.project,st=k.startsWith("stand")?S[+k.slice(5)]:null,ep=st?.project;
    if(p||ep)return `<g transform="translate(${x},${y})" pointer-events="none"><circle r="13" fill="#d98b1c" stroke="#fff" stroke-width="2"/><text y="4" text-anchor="middle" font-size="12">🔨</text><text x="16" y="5" class="lbl">${p?(p.status==="awaiting-grant"?"grant?":p.status==="paused"?"stopped":p.left+"d"):ep.remaining+"w"}</text></g>`;
    if(warn.has(k))return `<g transform="translate(${x},${y})" pointer-events="none"><circle r="12" fill="#c8402f" stroke="#fff" stroke-width="2"/><text y="5" text-anchor="middle" fill="#fff" font-weight="800" font-size="15">!</text></g>`;
    return "";};
  const flo=floats.map(f=>{const pos={bar:[180,366],kiosk:[336,376],turnstiles:[508,378]}[f.k];return pos?`<text class="lbl" x="${pos[0]}" y="${pos[1]}" text-anchor="middle" style="font-size:17px;fill:#ffe27a">${esc(f.t)}</text>`:"";}).join("");
  const P=A.pitch,g3=P.level===2,wear=(100-P.condition)/100;
  let stripes="";for(let i=0;i<10;i++)stripes+=`<rect x="${120+i*40}" y="92" width="40" height="206" fill="${g3?(i%2?"#2f8f5b":"#339a62"):(i%2?"#4e9a45":"#58a64e")}"/>`;
  const pitch=`<g class="b ${sel("pitch")}" data-open="${enc({kind:"asset",key:"pitch"})}">${stripes}
    ${g3?"":`<ellipse cx="320" cy="195" rx="${30+wear*40}" ry="${14+wear*20}" fill="#9a7b4f" opacity="${Math.min(.75,wear*1.1).toFixed(2)}"/><ellipse cx="142" cy="195" rx="${14+wear*18}" ry="${20+wear*24}" fill="#9a7b4f" opacity="${Math.min(.75,wear*1.2).toFixed(2)}"/><ellipse cx="498" cy="195" rx="${14+wear*18}" ry="${20+wear*24}" fill="#9a7b4f" opacity="${Math.min(.75,wear*1.2).toFixed(2)}"/>`}
    <rect class="hl" x="122" y="94" width="396" height="202" fill="none" stroke="#fff" stroke-width="2.5"/><line x1="320" y1="94" x2="320" y2="296" stroke="#fff" stroke-width="2"/><circle cx="320" cy="195" r="26" fill="none" stroke="#fff" stroke-width="2"/>
    <rect x="122" y="150" width="40" height="90" fill="none" stroke="#fff" stroke-width="2"/><rect x="478" y="150" width="40" height="90" fill="none" stroke="#fff" stroke-width="2"/>
    <rect x="114" y="180" width="8" height="30" fill="#fff"/><rect x="518" y="180" width="8" height="30" fill="#fff"/>
    <text x="320" y="286" text-anchor="middle" class="lbl">${esc(P.now)}</text></g>`;
  const standG=(i,x,y,w,h)=>{const s=S[i],vert=h>w,col=s.condition<45?"#a77f6a":s.condition<65?"#a3a092":"#b4b9b1";let rows="";
    for(let r=1;r<4;r++)rows+=vert?`<line x1="${x+r*w/4}" y1="${y+4}" x2="${x+r*w/4}" y2="${y+h-4}" stroke="#8d938b" stroke-width="1"/>`:`<line x1="${x+4}" y1="${y+r*h/4}" x2="${x+w-4}" y2="${y+r*h/4}" stroke="#8d938b" stroke-width="1"/>`;
    let dots="";const n=Math.min(90,Math.round(Math.min(perStand,s.seats)/s.seats*90));for(let k=0;k<n;k++){const a=(k*37%90)/90,b=(k*53%29)/29;dots+=`<circle cx="${(vert?x+5+b*(w-10):x+6+a*(w-12)).toFixed(1)}" cy="${(vert?y+6+a*(h-12):y+5+b*(h-10)).toFixed(1)}" r="2.3" fill="${k%3?"#1d5c38":"#ffffff"}"/>`;}
    const roof=s.roof?`<rect x="${x-3}" y="${y-3}" width="${w+6}" height="${h+6}" rx="4" fill="#33413a" opacity=".5"/>`:"";
    return `<g class="b ${sel("stand"+i)}" data-open="${enc({kind:"stand",i})}"><rect class="hl" x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${col}" stroke="#6f766e" stroke-width="1"/>${rows}${dots}${roof}
      ${s.project?`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#hatch)"/>`:""}
      ${vert?`<text x="${x+w/2}" y="${y+h/2}" text-anchor="middle" class="lbl">${esc(s.name[0])}</text><text x="${x+w/2}" y="${y+h/2+15}" text-anchor="middle" class="lbl">${s.seats}</text>`:`<text x="${x+w/2}" y="${y+h/2+5}" text-anchor="middle" class="lbl">${esc(s.name)} · ${s.seats}${s.roof?" · roof":""}</text>`}</g>`;};
  const led=A.floodlights.level>0;
  const lights=`<g class="b ${sel("floodlights")}" data-open="${enc({kind:"asset",key:"floodlights"})}">${[[96,62],[544,62],[96,328],[544,328]].map(([x,y])=>`${led?`<circle cx="${x}" cy="${y}" r="20" fill="#fff6b0" opacity=".35"/>`:""}<rect x="${x-2}" y="${y}" width="4" height="22" fill="#59605b"/><rect class="hl" x="${x-11}" y="${y-9}" width="22" height="11" rx="2" fill="${led?"#fff3a0":"#c9c9bd"}" stroke="#59605b"/>`).join("")}</g>`;
  const bar=A.bar.level,hall=A.hall.level,solar=A.solar.level,bw=bar>=2?160:140;
  const clubhouse=`<g class="b ${sel("hall")}" data-open="${enc({kind:"asset",key:"hall"})}">${hall?`<rect class="hl" x="34" y="380" width="70" height="62" rx="4" fill="#c6b49a" stroke="#8a7a62"/><rect x="34" y="374" width="70" height="10" fill="#8a5b4a"/><text x="69" y="418" text-anchor="middle" class="lbl">Hall</text>`:`<rect class="hl" x="34" y="380" width="70" height="62" rx="6" fill="rgba(255,255,255,.25)" stroke="#5d6b5a" stroke-dasharray="6 5" stroke-width="2"/><text x="69" y="416" text-anchor="middle" class="lbl">+ hall</text>`}</g>
    <g class="b ${sel("bar")}" data-open="${enc({kind:"asset",key:"bar"})}"><rect class="hl" x="108" y="372" width="${bw}" height="72" rx="4" fill="#e6dccb" stroke="#8a7a62"/><rect x="104" y="364" width="${bw+8}" height="14" rx="3" fill="#7a2e2e"/>
      ${[0,1,2,3].map(i=>`<rect x="${118+i*32}" y="392" width="20" height="16" fill="${bar?"#ffe7a3":"#cfd8dc"}" stroke="#8a7a62"/>`).join("")}<rect x="${108+bw-26}" y="410" width="18" height="34" fill="#6b4a32"/>
      ${bar===0?`<rect x="150" y="448" width="40" height="7" fill="#a77f4f"/>`:""}
      ${bar>=3?[0,1,2].map(i=>`<circle cx="${130+i*45}" cy="456" r="9" fill="#e8b931"/>`).join(""):""}
      ${solar?[0,1,2,3,4].map(i=>`<rect x="${112+i*28}" y="366" width="24" height="10" fill="#28406b" stroke="#9fb3d9" stroke-width=".8"/>`).join(""):""}
      <text x="${108+bw/2}" y="432" text-anchor="middle" class="lbl">${bar===0?"Trestle bar":"Clubhouse bar"}</text></g>
    <g class="b ${sel("solar")}" data-open="${enc({kind:"asset",key:"solar"})}"><circle class="hl" cx="${108+bw+18}" cy="372" r="12" fill="${solar?"#e8b931":"#cfd2c9"}" stroke="#8a7a62"/><text x="${108+bw+18}" y="377" text-anchor="middle" font-size="13">☀</text></g>`;
  const kl=A.kiosk.level;
  const kiosk=`<g class="b ${sel("kiosk")}" data-open="${enc({kind:"asset",key:"kiosk"})}">${kl===0?`<rect class="hl" x="300" y="392" width="72" height="36" rx="8" fill="#f2f2ee" stroke="#777"/><rect x="352" y="398" width="18" height="16" fill="#9fd3ff"/><circle cx="316" cy="430" r="7" fill="#333"/><circle cx="356" cy="430" r="7" fill="#333"/><text x="336" y="452" text-anchor="middle" class="lbl">Burger van</text>`:
    (kl>1?[0,1]:[0]).map(i=>`<rect class="hl" x="${300+i*40}" y="388" width="${kl>1?36:72}" height="48" rx="3" fill="#f6efe3" stroke="#8a7a62"/>${Array.from({length:kl>1?4:7},(_,j)=>`<rect x="${300+i*40+j*(kl>1?9:10.3)}" y="380" width="${kl>1?9:10.3}" height="12" fill="${j%2?"#c8402f":"#fff"}"/>`).join("")}`).join("")+`<text x="336" y="452" text-anchor="middle" class="lbl">Food kiosk</text>`}</g>`;
  const sh=A.shop.level;
  const shop=`<g class="b ${sel("shop")}" data-open="${enc({kind:"asset",key:"shop"})}">${sh===0?`<rect class="hl" x="384" y="386" width="66" height="54" rx="6" fill="rgba(255,255,255,.25)" stroke="#5d6b5a" stroke-dasharray="6 5" stroke-width="2"/><text x="417" y="418" text-anchor="middle" class="lbl">+ shop</text>`:
    sh===1?`<rect class="hl" x="388" y="410" width="58" height="10" fill="#a77f4f"/><path d="M386 408 L417 386 L448 408Z" fill="#1d5c38"/><text x="417" y="440" text-anchor="middle" class="lbl">Stall</text>`:
    `<rect class="hl" x="382" y="384" width="${sh>2?76:66}" height="54" fill="#1d5c38" stroke="#0f3a22"/>${[0,1,2,3,4,5].map(i=>`<line x1="${386+i*11}" y1="388" x2="${386+i*11}" y2="434" stroke="#0f3a22"/>`).join("")}<text x="${sh>2?420:415}" y="416" text-anchor="middle" class="lbl">Shop</text>`}</g>`;
  const gates=A.turnstiles.level===0?2:A.turnstiles.level===1?3:5;
  const turn=`<g class="b ${sel("turnstiles")}" data-open="${enc({kind:"asset",key:"turnstiles"})}"><rect class="hl" x="466" y="388" width="84" height="46" rx="3" fill="#7b7f78" stroke="#4d524c"/>${Array.from({length:gates},(_,i)=>`<rect x="${(470+i*(76/gates)).toFixed(1)}" y="404" width="${(76/gates-4).toFixed(1)}" height="30" fill="#3a3f3a"/>`).join("")}<text x="508" y="400" text-anchor="middle" class="lbl" style="font-size:11px">${gates} turnstiles</text>
    ${last?.queue?Array.from({length:14},(_,i)=>`<circle cx="${476+(i%7)*11}" cy="${446+Math.floor(i/7)*10}" r="3.5" fill="${i%2?"#1d5c38":"#fff"}"/>`).join(""):""}</g>`;
  const fac=v.facilities.filter(f=>f.level>0).length;
  const train=`<g class="b ${sel("facilities")}" data-open="${enc({kind:"facility"})}"><rect class="hl" x="8" y="96" width="50" height="200" rx="4" fill="#6aa85c" stroke="#fff" stroke-width="1.5"/><rect x="14" y="110" width="38" height="70" fill="none" stroke="#fff"/><rect x="14" y="200" width="38" height="70" fill="none" stroke="#fff"/>${v.facilities.some(f=>f.active)?`<rect x="8" y="96" width="50" height="200" fill="url(#hatch)"/>`:""}
    <text x="33" y="88" text-anchor="middle" class="lbl" style="font-size:12px">Training</text><text x="33" y="314" text-anchor="middle" class="lbl" style="font-size:11px">${fac} built</text></g>`;
  const trees=[[604,110],[616,160],[602,210],[616,260],[604,312]].map(([x,y])=>`<circle cx="${x}" cy="${y+4}" r="15" fill="#2c5a2c" opacity=".35"/><circle cx="${x}" cy="${y}" r="14" fill="#3f7d3a"/><circle cx="${x-4}" cy="${y-4}" r="6" fill="#5c9b4d"/>`).join("");
  const park=`<rect x="566" y="380" width="70" height="80" rx="4" fill="#8e938c"/>${[0,1,2].map(i=>`<line x1="566" y1="${400+i*20}" x2="636" y2="${400+i*20}" stroke="#d6d9d2"/>`).join("")}<rect x="574" y="386" width="20" height="11" rx="3" fill="#c8402f"/><rect x="604" y="406" width="20" height="11" rx="3" fill="#2a5d9f"/>`;
  return `<svg viewBox="0 0 640 470" role="img" aria-label="Your ground. Tap a building.">
    <defs><pattern id="hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="4" height="8" fill="#e8b931" opacity=".6"/></pattern></defs>
    <rect width="640" height="470" fill="#7fae6a"/><rect x="0" y="352" width="640" height="118" fill="#c9c3b2"/><rect x="0" y="352" width="640" height="6" fill="#b3ac98"/>
    ${trees}${park}${pitch}${standG(0,120,40,400,46)}${standG(2,120,304,400,44)}${standG(3,66,92,46,206)}${standG(1,528,92,46,206)}${lights}${train}${clubhouse}${kiosk}${shop}${turn}
    ${bubble("bar",112,368)}${bubble("kiosk",304,384)}${bubble("shop",388,382)}${bubble("turnstiles",470,384)}${bubble("hall",38,376)}${bubble("pitch",300,112)}${bubble("floodlights",544,50)}${bubble("stand0",132,46)}${bubble("stand2",132,310)}${bubble("stand3",89,104)}${bubble("stand1",551,104)}${flo}
  </svg>`;
}

// ---------------------------------------------------------------- engine read model (cached per game step)
let moreFeed=false;
const scrollByRoom=new WeakMap();
function rememberRoom(){
 if(sheet)scrollByRoom.set(sheet,$("layer").querySelector(".sheet")?.scrollTop||0);
 return sheet;
}
const ordn=n=>n+(n%100>=11&&n%100<=13?"th":["th","st","nd","rd"][n%10]||"th");
let pcache={key:null,pres:null,depts:null,inbox:null,loop:null};
function stateKey(){const o=game.world.ops;return o.day+":"+game.sequence+":"+o.nextId+":"+game.history.length;}
const memo={};function M_(k,f){const key=stateKey();if(memo[k]?.key!==key)memo[k]={key,v:f()};return memo[k].v;}
const wall=()=>M_("wall",()=>C.squadWall(game)),mweek=()=>M_("mw",()=>C.matchWeek(game));
function P(){const k=stateKey();if(pcache.key!==k){const pres=C.engineView(game);pcache={key:k,pres,depts:C.departments(game,pres),inbox:C.inbox(game,pres),loop:C.growthLoop(game),gov:C.govView(game,pres),boards:Object.fromEntries(Object.keys(C.DEPTS).map(d=>[d,C.workBoard(game,d,pres)]))};}return pcache;}
const DI={plan:"📋",whistle:"📣",eye:"🔭",sprout:"🌱",cross:"🩺",star:"⭐",coin:"💷",mega:"📰",stadium:"🏟️",people:"🏘️",hand:"🙋",bank:"🏦",club:"🛡️"};
const DCOL={technical:"#3a6fb0",firstteam:"#1d5c38",scouting:"#6a4fb0",youth:"#4c9a2a",medical:"#c8402f",women:"#c0508a",commercial:"#d98b1c",media:"#2f8fa0",ground:"#6b6f68",members:"#8a5a2b",volunteers:"#b07a1f",finance:"#2e4a3a",club:"#1d5c38"};
const dIcon=k=>{const d=C.DEPTS[k];return DI[d?.icon]||DI.club;};
const avatar=(k,size=40)=>`<span class="av" style="width:${size}px;height:${size}px;background:${DCOL[k]||DCOL.club}">${dIcon(k)}</span>`;
const lvlPips=(n)=>`<span class="pips">${[0,1,2].map(i=>`<i class="${i<n?"on":""}"></i>`).join("")}</span>`;

function matchCard(f){
  if(f.kind!=="match")return "";const m=String(f.title).match(/^(Home|Away): (.+?) (\d+)–(\d+) (.+)$/);if(!m)return "";
  const home=m[1]==="Home",me=v.club,hg=+m[3],ag=+m[4],weHome=m[2]===me,us=weHome?hg:ag,them=weHome?ag:hg,opp=weHome?m[5]:m[2],r=us>them?"W":us<them?"L":"D";
  const friendly=/friendly/i.test(f.text||"");
  return `<div class="matchc ${r}"><div class="mres">${r}</div><div class="mbody"><span class="small soft">${friendly?"Friendly":home?"Home":"Away"} · ${fmt(f.date)}</span><b class="mscore">${us}–${them}</b><span>${home?"v":"at"} ${esc(opp)}</span>${f.text&&!friendly&&f.text!=="League"?`<span class="small soft">${esc(f.text)}</span>`:""}${f.chain?`<ul class="chain">${f.chain.map(t=>`<li>${esc(t)}</li>`).join("")}</ul>`:""}</div></div>`;}
// ---------------------------------------------------------------- inbox
const needCard=x=>x.dossier?caseCard(x):x.mandates?`<button class="meetc plan" data-open="${enc({kind:"mandates"})}"><span class="mci">📜</span><div><b>Mandates for the season</b><span>Decide what each head may do alone. Pros, cons and their wishes.</span></div><span class="btn sm gold">Set</span></button>`:x.planner?`<button class="meetc plan" data-open="${enc({kind:"budget"})}"><span class="mci">📊</span><div><b>Budget plan for the season</b><span>${esc(x.from)}: give each department a budget. Advice, pros and cons per department.</span></div><span class="btn sm gold">Plan</span></button>`:x.meeting?`<button class="meetc" data-open="${enc({kind:"meeting"})}"><span class="mci">🗓️</span><div><b>Monthly meeting</b><span>Twelve heads of department report. Then you decide what is on the table.</span></div><span class="btn sm gold">Open</span></button>`:`<div class="msg need" style="--dc:${DCOL[x.dept]||DCOL.club}">
    <div class="mh">${avatar(x.dept)}<div class="mf"><b>${esc(x.from)}</b><span>${esc(C.DEPTS[x.dept]?.name||"The club")}${x.days!=null?` · <span class="due">${x.days<=0?"today":x.days+" days to answer"}</span>`:""}</span></div></div>
    <h3>${esc(x.title)}</h3>${x.text?`<p class="small">${esc(x.text)}</p>`:""}${x.views.length?`<ul class="chain">${x.views.map(t=>`<li>${esc(t)}</li>`).join("")}</ul>`:""}
    <div class="choices">${x.options.map(o=>`<div class="choice"><button class="btn sm" data-run="${enc(o.run)}">${esc(o.label)}</button>${o.detail?`<span class="small soft">${esc(o.detail)}</span>`:""}${o.impact?.length?chips(o.impact):""}</div>`).join("")}</div></div>`;
function inbox(){
  const {inbox:ib}=P();
  const priority=C.calendarStop(game)?.id;
  const need=[...ib.needs].sort((a,b)=>Number(b.id===priority)-Number(a.id===priority)||(a.days??999)-(b.days??999)).map(needCard).join("");
  const feedAll=ib.feed;const feed=feedAll.slice(0,moreFeed?80:12).map(f=>matchCard(f)||`<div class="msg feedm ${f.unread?"unread":""}" style="--dc:${DCOL[f.dept]||DCOL.club}"><div class="mh">${avatar(C.DEPTS[f.dept]?f.dept:"club",32)}<div class="mf"><b>${esc(f.title)}</b><span>${esc(f.from)} · ${fmt(f.date)}</span></div></div>
    ${f.text?`<p class="small soft">${esc(f.text)}</p>`:""}${f.chain?`<ul class="chain">${f.chain.map(t=>`<li>${esc(t)}</li>`).join("")}</ul>`:""}
    ${f.lines?`<div class="digest">${f.lines.map(([k,t])=>`<button data-dept="${k}">${dIcon(k)} <b>${esc(C.DEPTS[k]?.name||k)}</b><span>${esc(t)}</span></button>`).join("")}</div>`:""}</div>`).join("");
  
  const bar=routeBar("inbox",editionsOpen?"editions":reportMode?"reports":"decisions",[["decisions","Decisions ("+ib.needs.length+")"],["reports","Reports"],["editions","Weekly"]]);
  if(editionsOpen)return bar+weeklyArchive();
  if(reportMode)return bar+`<div class="weekBoard">${feed||'<p>No reports yet.</p>'}${feedAll.length>12&&!moreFeed?'<button class="btn ghost" data-more>Older reports</button>':""}</div>`;
  return bar+`<div class="weekBoard"><h2>${ib.needs.length?"Needs your decision":"Nothing waiting for you"}</h2>${need||`<p class="small soft">Your heads of department get on with it. Reports arrive here during the week.</p>`}
    ${staffConcerns()}
    ${v.advice.length?`<p class="small soft" style="margin-top:10px">💡 Your staff have ${v.advice.length} suggestion${v.advice.length===1?"":"s"} about buildings and money. They are in the department rooms; open <button class="linkb" data-tab="depts">the club</button>.</p>`:""}
  </div>`;
}

// ---------------------------------------------------------------- the club: growth loop and departments
function loopSvg(lp){
  const R=118,cx=170,cy=162,N=lp.nodes.length,col={ok:"var(--good)",warn:"var(--warn)",bad:"var(--bad)"};
  const pos=i=>{const a=-Math.PI/2+i*2*Math.PI/N;return [cx+R*Math.cos(a),cy+R*Math.sin(a)];};
  let arrows="";for(let i=0;i<N;i++){const [x1,y1]=pos(i),[x2,y2]=pos((i+1)%N),mx=(x1+x2)/2,my=(y1+y2)/2,dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy),ux=dx/L,uy=dy/L;
    arrows+=`<line x1="${(x1+ux*40).toFixed(1)}" y1="${(y1+uy*40).toFixed(1)}" x2="${(x2-ux*44).toFixed(1)}" y2="${(y2-uy*44).toFixed(1)}" stroke="var(--line)" stroke-width="3" marker-end="url(#ar)"/>`;}
  const nodes=lp.nodes.map((n,i)=>{const [x,y]=pos(i),w=n.key===lp.weakest;return `<g><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${w?38:34}" fill="var(--card)" stroke="${col[n.state]}" stroke-width="${w?6:4}"/>
    <text x="${x.toFixed(1)}" y="${(y-4).toFixed(1)}" text-anchor="middle" class="ln">${esc(n.label)}</text><text x="${x.toFixed(1)}" y="${(y+13).toFixed(1)}" text-anchor="middle" class="lv">${esc(n.value.replace(" a match","").replace(" strongest","").replace(" of "+v.size,"/"+v.size))}</text></g>`;}).join("");
  return `<svg viewBox="0 0 340 326" class="loop" role="img" aria-label="Growth loop"><defs><marker id="ar" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--soft)"/></marker></defs>${arrows}${nodes}
    <text x="${cx}" y="${cy-6}" text-anchor="middle" class="lc">Your club</text><text x="${cx}" y="${cy+14}" text-anchor="middle" class="lc2">season ${v.seasonNo}</text></svg>`;
}
function growthSummary(){const lp=P().loop;return `<div class="card"><h2 style="margin-top:0">How your club grows</h2>${loopSvg(lp)}<p class="small"><b>Where it sticks:</b> ${esc(lp.tip)}</p>
      <div class="lgrid">${lp.nodes.map(n=>`<div class="${n.state}"><b>${esc(n.label)}</b><span>${esc(n.value)}</span><span class="soft">${esc(n.note)}</span></div>`).join("")}</div></div>`;}
// ---------------------------------------------------------------- faces
const KIT="#1d5c38";
const pface=(p,size=48)=>Faces.face(p.id,{size,age:p.age,number:p.number,nation:p.nation,kit:KIT,kit2:"#fff",label:p.name});
// Use the same likeness on an incoming request, in the directory and in the meeting.
function sface(name,k,size=40){
 const roles=["finance","technical","firstteam","scouting","ground","commercial","members","youth","medical","media","volunteers","women"];
 const staff=P().depts.find(d=>d.head.name===name);
 const role=roles.indexOf(staff?.key||k);
 const slot=staff&&role>=0?role:12+Array.from(String(name||k)).reduce((n,c)=>(n*31+c.charCodeAt(0))%4,0);
 return `<span class="portrait" role="img" aria-label="${esc(name||k)}" style="width:${size}px;height:${size}px;background-position:${slot%4*100/3}% ${Math.floor(slot/4)*100/3}%"></span>`;
}
const fanface=(name,size=40)=>Faces.face(name||"fan",{size,age:40,role:"fan",kit:KIT,kit2:"#fff",label:name});
const faceAt=(svg,x,y)=>svg.replace('<svg class="face"',`<svg class="face" x="${x}" y="${y}"`);
function wallCard(p){return `<button class="wcardp ${p.injury?"inj":""} ${p.starter?"xi":""}" data-player="${enc(p.id)}">${pface(p,58)}<span class="wnum">${p.number}</span><b>${esc(p.first[0])}. ${esc(p.short)}</b><small>${esc(p.role)}</small></button>`;}
function squadWallUI(){const W_=wall(),g={GK:"Goalkeepers",DF:"Defenders",MF:"Midfielders",FW:"Forwards"};
  return playerList(false)+Object.entries(g).map(([k,l])=>`<h3 class="sh">${l}</h3><div class="pwall">${W_.filter(p=>p.pos===k).map(wallCard).join("")}</div>`).join("")+`<p class="small soft">Green ring: in the head coach's eleven. Tap a player for his season.</p>`;}
// ---------------------------------------------------------------- the technical director's room
const POSC={GK:"#d98b1c",DF:"#3a6fb0",MF:"#1f8a4c",FW:"#c8402f"};
const rCol=r=>r>=60?"#1f8a4c":r>=48?"#5f9e3a":r>=40?"#c9a227":"#c8402f";
const initials=n=>String(n||"?").split(" ").map(x=>x[0]).slice(0,2).join("");
function comparison(brief){
 const targets=brief.targets;
 const rows=[["Fee",p=>eur(p.fee)],["Wage",p=>eur(p.wage)+"/wk"],["First year",p=>eur(p.annual)],["Confidence",p=>p.scout?.confidence!=null?p.scout.confidence+"%":"Unscouted"],["TD choice",p=>brief.recommendation===p.id?"Preferred":"—"]];
 return `<div class="shortlist"><table><thead><tr><th>${esc(brief.pos)}</th>${targets.map(p=>`<th>${esc(p.name)}</th>`).join("")}</tr></thead><tbody>${rows.map(([label,value])=>`<tr><th>${label}</th>${targets.map(p=>`<td>${esc(value(p))}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
}
function techRoom(tabKey){
  const T=C.technicalRoom(game,P().pres),tabs=[["work","🛠️","At work"],["squad","ball","Squad"],["hunt","🔎","Deals"],["moves","🔁","In & out"],["contracts","📝","Contracts"],["office","🏢","Office"]],t=tabKey||"work";
  const run=(r,text,cls="",dis=false)=>`<button class="btn sm ${cls}" data-run="${enc(r)}" ${dis?"disabled":""}>${esc(text)}</button>`;
  const bar=(v,max=100,col="var(--good)")=>`<div class="mbar"><i style="width:${Math.max(2,Math.min(100,v/max*100))}%;background:${col}"></i></div>`;
  const hero=`<div class="hero"><div class="hbadge hface">${sface(T.td.name,"technical",74,T.td.age||48)}</div><div class="hinfo"><span class="kick">Technical director</span><b>${esc(T.td.name)}</b>
      <span class="small">${esc(T.td.employment)} · ${esc(T.td.quality)} · ${esc(T.td.philosophy)}</span>
      <div class="hskills">${Object.entries(T.td.skills).map(([k,v])=>`<div><span>${esc(k)}</span>${bar(v,100,"#e8b931")}<b>${v}</b></div>`).join("")}</div></div>
    <button class="x" data-close aria-label="Close" style="background:rgba(255,255,255,.15);color:#fff">✕</button></div>
    <div class="rtabs">${tabs.map(([k,i,l])=>`<button class="${t===k?"on":""}" data-rtab="${k}">${l}</button>`).join("")}</div>`;
  let body="";
  if(t==="work")body=workTab("technical",C.workBoard(game,"technical",P().pres));
  if(t==="moves")body=movesTab();
  if(t==="squad"){
    const xi=T.lines.flatMap(l=>l.starters.map(p=>({...p})));const rows={GK:[], DF:[], MF:[], FW:[]};for(const p of xi)rows[p.pos].push(p);
    const Y={GK:372,DF:292,MF:190,FW:88};
    const tok=(p,x,y)=>`<g class="tok" data-player="${enc(p.id)}" transform="translate(${x},${y})"><circle r="20.5" fill="${p.expiring?"#ff8a78":"#fff"}"/>${faceAt(pface(p,38),-19,-19)}<circle cx="15" cy="-14" r="10" fill="${rCol(p.rating)}" stroke="#fff" stroke-width="1.5"/><text x="15" y="-10" text-anchor="middle" class="tr">${p.rating}</text>
      ${p.injured?`<text x="-16" y="-10" class="tr" style="font-size:13px">✚</text>`:""}<text y="34" text-anchor="middle" class="tl">${esc(p.short)}</text></g>`;
    let toks="";for(const pos of ["GK","DF","MF","FW"]){const r=rows[pos],n=r.length;r.forEach((p,i)=>{toks+=tok(p,Math.round(160+(i-(n-1)/2)*(n>2?68:96)),Y[pos]);});}
    const pitch=`<svg viewBox="0 0 320 420" class="tpitch" role="img" aria-label="Starting eleven"><rect width="320" height="420" rx="14" fill="#3f8f4a"/>${Array.from({length:7},(_,i)=>`<rect y="${i*60}" width="320" height="30" fill="#469a50"/>`).join("")}
      <rect x="14" y="14" width="292" height="392" fill="none" stroke="rgba(255,255,255,.7)" stroke-width="2"/><line x1="14" y1="210" x2="306" y2="210" stroke="rgba(255,255,255,.7)" stroke-width="2"/><circle cx="160" cy="210" r="38" fill="none" stroke="rgba(255,255,255,.7)" stroke-width="2"/>
      <rect x="90" y="346" width="140" height="60" fill="none" stroke="rgba(255,255,255,.7)" stroke-width="2"/><rect x="90" y="14" width="140" height="60" fill="none" stroke="rgba(255,255,255,.7)" stroke-width="2"/>${toks}</svg>`;
    const lineCard=l=>{const diff=Math.round((l.avg-l.median)*10)/10,state=l.rank<=Math.ceil(l.clubs/3)?"ok":l.rank<=Math.ceil(l.clubs*2/3)?"warn":"bad";
      return `<div class="line ${state}${l.priority?" pri":""}" style="--pc:${POSC[l.pos]}"><div class="row"><b style="flex:1">${esc(l.name)}</b>${l.priority?`<span class="badge">TD's priority</span>`:""}<span class="lrank">${ordn(l.rank)}<small>/${l.clubs}</small></span></div>
        <div class="vs"><span>Ours <b>${l.avg}</b></span>${bar(l.avg,70,POSC[l.pos])}<span class="soft">league middle ${l.median} (${diff>=0?"+":""}${diff})</span></div>
        ${l.roles.map(r=>`<div class="role"><span>${esc(r.role)}</span>${bar(r.pct,100,r.concern?"var(--bad)":"var(--good)")}<b>${r.pct}</b><small class="soft">aim ${r.target}</small></div>`).join("")}
        <div class="bench">${l.bench.map(p=>`<button data-player="${enc(p.id)}" class="${p.expiring?"exp":""}"><i style="background:${rCol(p.rating)}">${p.rating}</i>${esc(p.short)} <small>${p.age}</small></button>`).join("")||`<span class="small soft">No cover</span>`}</div>
        <div class="row" style="justify-content:space-between;flex-wrap:wrap"><span class="small soft">${l.depth} players · ${l.target} wanted${l.succession?" · "+l.succession+" to replace soon":""}${l.concern?" · coach: "+esc(l.concern.toLowerCase()):""}</span>${run({engine:{type:"sporting-review",pos:l.pos}},"Strengthen "+l.name.toLowerCase(),"ghost")}</div></div>`;};
    body=`<div class="tgrid"><div><div class="card" style="padding:8px">${pitch}<p class="small soft" style="margin:6px 4px">Team strength ${T.strength} · the head coach (${esc(T.coach.name)}, ${esc(T.coach.style)}) picks the eleven. Red ring: contract ends within a year. Tap a player.</p></div></div>
      <div><h3 class="sh" style="margin-top:0">The four lines against the league</h3>${T.review?`<div class="adv ${T.review.accepted?"tip":"bad"}"><div class="txt"><b>${T.review.accepted?"The technical director takes it on":"The technical director pushes back"}</b><div class="small">${esc(T.review.reason||"")}</div></div></div>`:""}${T.lines.map(lineCard).join("")}</div></div>`;
  }
  if(t==="squad")body+=`<h2 style="margin-top:16px">The squad</h2>${squadWallUI()}`;
  if(t==="hunt"){
    const steps=[["need","Need"],["scouting","Scouting"],["ready","Proposal"],["approved","Deal"],["signed","Signed"]],b=T.brief,cur=b?Math.max(0,steps.findIndex(x=>x[0]===b.status)):0;
    const stepper=`<div class="stepper">${steps.map(([k,l],i)=>`<div class="${b&&i<cur?"done":""} ${b&&i===cur?"now":""}"><i>${i+1}</i><span>${l}</span></div>`).join("")}</div>`;
    const cand=x=>{const chosen=b.approved===x.id,rec=b.recommendation===x.id;
      return `<div class="pcard ${chosen?"chosen":""}"><div class="pc-top" style="background:${POSC[b.pos]||"#1d5c38"}"><span class="pc-r">${x.rating??"?"}</span><span class="pc-pos">${esc(b.pos)}</span>${rec?`<span class="pc-rec">TD's pick</span>`:""}</div>
        <div class="pc-b"><b>${esc(x.name)}</b><span class="small soft">${x.age} · ${esc(x.club)}</span>
        <div class="pc-gain">replaces ${esc(x.replace||"—")} <b style="color:var(--good)">+${x.gain}</b></div>
        <div class="pc-st"><div><small>Fee</small><b>${x.fee?eur(x.fee):"free"}</b></div><div><small>Wage</small><b>€${x.wage}/wk</b></div><div><small>A year</small><b>${eur(x.annual)}</b></div></div>
        <div class="pc-scout">${x.scout?.watching?`👁️ A scout is watching (${x.scout.observations} seen)`:x.scout?`🔭 ${esc(x.scout.outlook)}${bar(x.scout.confidence,100,"#6a4fb0")}<small>${x.scout.confidence}% sure · ${esc(x.scout.scout||"")}</small>`:`<span class="soft">Not scouted yet</span>`}</div>
        ${chosen?`<span class="badge">Chosen: the TD negotiates</span>`:""}</div></div>`;};
    const dirs={balanced:"⚖️",youth:"🌱",promotion:"target",experience:"🎖️",trading:"💹"};
    const files=game.world.ops.dealFiles||[];
    body=`${panorama("training","Technical director · "+T.td.name,"Recruitment")}
      ${b?.targets?.length>1?comparison(b):""}<h3 class="sh">Negotiations · ${esc(T.td.name)}</h3>
      ${files.map((f,i)=>`<details class="card" ${i===0?"open":""}><summary style="min-height:44px;cursor:pointer"><b>${esc(f.name)} · ${esc(f.pos)}</b> · ${esc(f.stage)}</summary>
      <p class="small">${esc(f.club)} · ${esc(f.why)}</p>
      <b>${eur(f.fee)} fee · ${eur(f.wage)}/wk</b>
      <p class="small soft">Fee + 52 weeks of wages · ${eur(f.fee+52*f.wage)}</p>
      ${f.history.map(h=>`<p class="small"><b>${fmt(h.date)}</b> · ${esc(h.text)}</p>`).join("")}
      ${f.stage==="signed"?`<button class="btn sm ghost" data-player="${enc(f.id)}">Player record ›</button>`:""}</details>`).join("")||'<p class="small">No negotiations yet. The director will negotiate when a target fits the mandate.</p>'}
      <details><summary style="min-height:44px">Recruitment direction</summary><h3 class="sh" style="margin-top:0">Club direction</h3><div class="dirs">${T.policies.map(p=>`<button class="dir ${T.policy===p.key?"on":""}" data-run="${enc({engine:{type:"direction",policy:p.key}})}"><span style="font-size:26px">${dirs[p.key]||"•"}</span><b>${esc(p.name)}</b><small>${esc(p.text)}</small></button>`).join("")}</div>
</details>
      ${youthDesk()?`<button class="wkAlt" data-open="${enc({...youthReturn,back:{kind:"dept",key:"technical",tab:"hunt"}})}"><b>Internal options${b?.pos?" · "+b.pos:""} ›</b>${b?.pos?(youthDesk().lines.find(l=>l.pos===b.pos)?.pool||0)+" youth registrations ending on this line":"Check next season’s squad depth"} · ${youthDesk().priority||"No"} summer priority</button>`:""}
      <h3 class="sh">Current search</h3>${stepper}
      ${b?`<div class="card"><div class="row" style="flex-wrap:wrap"><b style="flex:1;font:800 22px 'Barlow Condensed'">${esc(b.name||b.pos)}: ${esc(b.reason)}</b>${b.blocker?`<span class="chip b">${esc(b.blocker)}</span>`:""}</div>
        <p class="small soft">${{scouting:"The scouts are watching the shortlist. The director chooses a target after reviewing the reports.",ready:"The director is reviewing the shortlist.",approved:"The director negotiates within the wage limit when the window opens.",signed:"Done.",blocked:"He could not find anyone. He has come to you with ways out.",rejected:"You said no. He looks again in a few weeks.",expired:"He is looking again."}[b.status]||""}</p>
        ${b.status==="blocked"?(()=>{const n=P().inbox.needs.find(x=>x.dossier?.kind==="stuck");return n?`<button class="wkGo" style="width:100%;margin-top:8px" data-open="${enc({kind:"case",id:n.id})}">Hear his proposals <span>→</span></button>`:"";})():""}
        <div class="pcards">${b.targets.map(cand).join("")}</div></div>`
        :`<div class="card small soft">No hunt running. Pick a line to strengthen on the Squad tab, and the technical director starts scouting.</div>`}
      <p class="small soft">Wage bill €${T.wages.bill} a week · room for €${T.wages.room} more · transfer window ${T.window?"open":"closed (free agents can still sign)"}.</p>`;
  }
  if(t==="contracts"){
    const tot=T.wages.bill+T.wages.room;
    body=`<div class="card"><div class="row"><b style="flex:1">Wage bill</b><span>€${T.wages.bill} of €${tot} a week</span></div>${bar(T.wages.bill,tot,T.wages.room<50?"var(--bad)":"var(--club)")}<p class="small soft">Room for €${T.wages.room} a week more. Signings and renewals have to fit.</p></div>
      ${T.pending.length?`<h3 class="sh">Retention risks · TD review</h3>${T.pending.map(x=>`<button class="wkAlt" data-player="${enc(x.id)}"><b>${esc(x.pos)} · ${esc(x.name)} ›</b>${esc(x.reason)} · ${eur(x.wage)} → ${eur(x.requested)}/wk</button>`).join("")}`:""}
      <button class="wkAlt" data-tab="football">Review squad mandate ›</button>
      <h3 class="sh">When contracts end</h3><div class="tline">${T.timeline.map(y=>`<div class="ty ${y.year<=T.year+1?"soon":""}"><b>${y.year}</b><small>${y.players.length} player${y.players.length===1?"":"s"}</small>${y.players.map(p=>`<button data-player="${enc(p.id)}"><i style="background:${POSC[p.pos]}">${p.pos}</i>${esc(p.short)}<span style="color:${rCol(p.rating)}">${p.rating}</span></button>`).join("")}</div>`).join("")}</div>
      <p class="small soft">Most non-league players are out of contract every summer. The director manages renewals under your retention policy in Office.</p>`;
  }
  if(t==="office"){
    body=`<div class="card"><h3 style="margin-top:0">Technical director and head coach</h3><p class="small">${esc(T.td.name)} (${esc(T.td.philosophy.toLowerCase())}) works with ${esc(T.coach.name)} (${esc(T.coach.style)} style, ${esc(T.coach.quality)}). ${T.td.philosophy==="Results"&&T.coach.style==="youth"||T.td.philosophy==="Development"&&T.coach.style==="results"?"They pull in different directions: expect disagreements.":"Their ideas fit well enough."}</p></div>${govOffice("technical")}`;
  }

  return hero+`<div class="rbody"><button class="wkAlt" data-tab="football"><b>Meet the technical director ›</b>Squad needs and recruitment brief</button>${t==="hunt"?`<button class="wkAlt" data-open="${enc({kind:"dept",key:"finance",tab:"forecast",back:{kind:"dept",key:"technical",tab:"hunt"}})}"><b>${eur(C.capital(game).available)} recruitment headroom ›</b>Cash forecast & construction commitments</button>`:""}${body}</div>`;
}
const seasonData=()=>M_("seasonData",()=>C.seasonRoom(game));
function audienceLink(copy="Plan three home games"){
 return `<button class="wkAlt" data-open="${enc({kind:"dept",key:"members",tab:"support"})}"><b>Supporters ›</b>${esc(copy)}</button>`;
}
function marketUI(m){
 return `<details class="opt"><summary style="min-height:44px"><b>${m.label} · +${m.premium}% on new shirt offers</b></summary>
 <p>${m.visits} regional visits in the last 12 home league games · ${m.reach} reach · ${m.rep} reputation</p>
 <p>Regional +4% · 100 visits and 2,000 reach<br>National +8% · 300 visits, 10,000 reach and 49 reputation</p>
 Only coach arrivals count. Offers already made and signed deals stay fixed.</details>`;
}
function resultLine(x){
 return `+${x.joined} members · +${x.retained} fans · ${eur(x.gate)} extra gate`;
}
function supportersUI(){
 const {fans,market,options,active,history,next,first,members,archives,price,spare}=C.audiencePlan(game);
 const delta=(n,b)=>n+" ("+(n>b?"+":"")+(n-b)+")";
 const report=p=>`<div class="opt"><b>${esc(p.name)} · ${p.results.length}/3</b>
 <p>${eur(p.cost)} paid · ${eur(p.results.reduce((sum,x)=>sum+x.gate,0))} extra gate</p>
 ${p.results.map(x=>`<p><b>${esc(x.opponent)}</b> · ${x.service}% service<br>${p.key==="members"?"":x.added+" arrivals · "+x.turnedAway+" turned away<br>"}${resultLine(x)}</p>`).join("")}</div>`;
 const notes={schools:"Half-price seats. Families are more likely to stay fans. Community facilities expand the invitation list.",regional:"Full price. Coach arrivals build reach and attract shirt sponsors.",members:"Recruit from the crowd, even at a sell-out. No extra ticket income."};
 return `<div class="opt"><b>Since season start</b><p>${delta(fans.fanbase,first.fans)} fans · ${delta(members,first.members)} members<br>${delta(market.reach,first.reach)} reach · ${fans.sentiment}/100 mood</p>
 <small>${fans.seasonTickets} season tickets · ${eur(price)} standard admission</small></div>
 ${marketUI(market)}
 <h3>Home league games</h3><p>${next.slice(0,3-(active?.results.length||0)).map(esc).join(" · ")||"Awaiting fixtures"} · Carries into next season if needed</p>
 ${active?report(active):`<p>Choose one for three games. After regular sales, expect about ${spare} spare places per game. Poor service and low mood hurt recruitment.</p>
 ${options.map(x=>`<div class="opt"><b>${esc(x.name)}</b><p>${x.invites?"About "+x.invites+" interested per game · "+eur(3*Math.round(Math.min(spare,x.invites)*price*x.priceShare))+" estimated extra gate over three games. ":""}${notes[x.key]}</p>
 ${x.repeat?"<small>Reduced response after recent use</small>":""}
 <button class="btn gold" style="width:100%;min-height:44px" data-act="${enc({type:"outreach",key:x.key,cost:x.cost})}" ${x.short?"disabled":""}>${x.short?eur(x.short)+" short after reserves":"Book three games · "+eur(x.cost)}</button></div>`).join("")}`}
 ${history.length?`<details class="opt"><summary>Past programmes</summary>${history.map(report).join("")}</details>`:""}
 ${archives.length?`<details class="opt"><summary>Season records</summary>${archives.map(a=>`<p>${a.year} · ${a.label}<br>${a.fans} fans · ${a.members} members · ${a.reach} reach</p>`).join("")}</details>`:""}`;
}
function partnerUI(){
 const {partners:d}=seasonData(),p=d.proposal,t=d.terms;
 const ask=d.authority==="ask",choose=(decision,label)=>runB({engine:{type:"commercial",decision}},label);
 return `${marketUI(C.audiencePlan(game).market)}<div class="opt"><b>${esc(d.director)}</b><p>${ask?"You sign off on offers.":"The director can sign qualifying offers."}</p>
 ${runB({engine:{type:"authority",role:"commercial",authority:ask?"delegate":"ask"}},ask?"Delegate offers":"Ask me before signing","ghost")}
 ${t?`<h3>${esc(p.name)} · ${esc(p.slot)}</h3><p>${p.slot==="shirt"?"Audience uplift included: "+(p.audiencePremium||0)+"% · ":""}From ${t.start} · Current ${eur(p.oldAnnual)}/yr${p.exclusive?" · exclusive":""}</p>
 <p>${choose("approve",t.years+" years · "+eur(p.annual)+"/yr")}</p>
 ${t.pct?`<p>${choose("partner",(t.years+1)+" years · "+eur(t.annual)+"/yr")}</p><small>+${t.pct}% for another year locked in. A promotion could leave you underpriced.</small>`:""}
 <p class="small">${p.slot==="local"?"Hall":"Commercial facilities"} +${t.building}% · Members +${t.community}%${p.slot==="local"?" · U20 league players +"+t.minutes+"%":""} · capped at 15%</p>
 ${choose("decline","Decline and wait")}`:`<p class="small">${esc(d.last?.report||"The director looks for openings as existing deals approach renewal.")}</p>`}</div>`;
}
function playerProgress(p){
 const d=seasonData(),x=d.paths.plans.find(q=>q.id===p.id),r=d.reviews[p.id],base=d.base.players[p.id];
 const changes=Object.entries(base?.skills||{}).filter(([k,n])=>Number.isFinite(p.skills?.[k])&&p.skills[k]!==n).map(([k,n])=>k+" "+n+" → "+p.skills[k]);
 return `<div class="opt">${doBtn({type:"watch-player",id:p.id},d.watch.includes(p.id)?"Stop following":"Follow this player","ghost")}
 ${base?`<p class="small">Since ${fmt(base.date)} · Rating ${base.rating} → ${p.rating}<br>${esc(changes.join(" · ")||"No skill changes recorded yet")}</p>`:""}
 ${x?`<b>${esc(x.route)} · ${esc(x.status)}</b><p>${x.minutes} / ${x.target} min · expected by now ${x.expected}</p>${mbar(x.minutes,x.target)}
 <p class="small">Focus · ${esc(x.skill)} · ${x.trainingWeeks} training weeks</p>
 ${r?.year===d.year?`<p>${esc(r.outcome||r.reason)}</p>`:""}
 ${x.status==="Behind target"&&!Object.values(d.reviews).some(y=>y.status==="active")&&!(r?.year===d.year&&v.week-r.week<4)?runB({engine:{type:"development-review",id:p.id}},"Ask coach for a four-week review"):""}`:""}</div>`;
}
const youthDesk=()=>M_("youthDesk",()=>C.academyRead(game));
const youthReturn={kind:"dept",key:"youth",tab:"academy"};
function youthPath(){
 const d=youthDesk();if(!d)return "";
 const b=d.block,busy=b?.left>0;
 const senior=x=>d.senior.some(y=>y.id===x.id)?`<button class="wkAlt" data-player="${enc(x.id)}"><b>${esc(x.name)} ›</b>${x.pos} · ${eur(x.wage)}/wk · two years</button>`:`<p>${esc(x.name)} · ${esc(x.reason||"Signed, since moved")}</p>`;
 return `<div class="card"><small>${esc(d.td)} · Technical director</small>
 <h3 style="margin:5px 0">${busy?POS_LONG[b.pos]+" focus · "+b.left+" weeks left":"Who can step up?"}</h3>
 <details><summary style="min-height:44px;padding-top:8px">${d.senior.length} club graduates · ${d.senior.reduce((sum,x)=>sum+x.minutes,0)} observed senior minutes</summary>
 ${d.senior.map(x=>`<button class="wkAlt" data-player="${enc(x.id)}"><b>${esc(x.name)} ›</b>${x.minutes} minutes this season</button>`).join("")||"<p>No graduates currently in the senior squad.</p>"}
 ${d.history.map(y=>`<details><summary style="padding:12px 0">${y.year} · ${y.decisions.filter(x=>!x.reason).length} signed / ${y.decisions.length} reviewed</summary>${y.decisions.map(senior).join("")}</details>`).join("")}</details>
 <p class="small">${d.priority?POS_LONG[d.priority]+" group first for summer contracts.":"No line has priority for summer contracts."} Players still need to meet the senior standard and fit the wage bill and squad.</p>
 ${b?.results?`<details><summary>Latest review · ${b.pos}</summary>${b.results.map(x=>`<p>${esc(x.name)} · rating ${x.delta>=0?"+":""}${x.delta}</p>`).join("")}</details>`:""}
 <p class="small">${busy?"Group coaching is committed until review.":d.timeLeft?"Choose one line for eight training weeks or keep equal coaching. The last completed block sets summer priority.":"Too few weeks left for another block."}</p>
 ${d.lines.map(l=>`<details><summary style="padding:13px 0;border-top:1px solid #8884;cursor:pointer"><b>${l.pos} · ${l.projected}/${l.target} senior places projected</b><br><small>${l.pool} U18s due to leave · ${l.need?l.need+" short":l.successors?"Succession risk":"Covered"}</small></summary>
 ${l.closest?`<button class="wkAlt" data-open="${enc({kind:"junior",id:l.closest.id,back:youthReturn})}"><b>${esc(l.closest.name)} ›</b>Top-rated final-year player · ${l.closest.minutes} U18 min</button>`:""}
 ${(!busy&&d.timeLeft)||b?.pos===l.pos?`<p class="small">Group coaching per player · +${l.boost}% here, −${l.cost}% on other lines.</p>`:""}
 ${!busy&&d.timeLeft?doBtn({type:"youth-priority",pos:l.pos},"Prioritise "+l.pos+" for 8 weeks"):""}</details>`).join("")}
 </div>
 ${d.intake?`<details class="card"><summary>Summer decisions · ${d.intake.year}</summary>${d.intake.decisions.map(senior).join("")}</details>`:""}
 <button class="wkAlt" data-open="${enc({kind:"facility",only:"academy",back:youthReturn})}"><b>Academy facilities · ${d.level}/5 ›</b>Training efficiency +${5*d.level}%</button>`;
}
function juniorSheet(id){
 const d=youthDesk(),p=d?.players.find(x=>x.id===id);
 if(!p)return "<p>Registration ended.</p>";
 return `<h2>${esc(p.name)}</h2><p>${esc(p.nation)} · ${p.pos} · ${p.age} yrs · ${p.age>=17?"Senior review this summer":"U18 registration"}${p.injury?" · Injured":""}</p>
 ${kpis([["U18 minutes",p.minutes,""],["Goals",p.goals,""],["Rating",p.rating,"From "+p.start.rating]])}
 ${doBtn({type:"watch-player",id},seasonData().watch.includes(id)?"Stop following":"Follow into first team","ghost")}
 <h3 class="sh">Development since ${fmt(p.start.date)}</h3>
 ${Object.entries(p.skills).map(([k,n])=>`<div class="wf"><span>${esc(k)}</span><b>${p.start.skills[k]} → ${n}</b></div>`).join("")}
 <h3 class="sh">Recent U18 games</h3>${p.history.map(x=>`<p>W${x.week} · ${esc(x.opponent)} · ${esc(x.score)}<br>${x.minutes} min · ${x.goals} goals</p>`).join("")||"<p>No appearances yet.</p>"}`;
}
function playerList(academy){
  const {paths,watch}=seasonData(),players=wall();
  const rows=academy?paths.plans:players.filter(p=>watch.includes(p.id));
  if(!rows.length)return "";
  return `<h3 class="sh">${academy?"Path to the first team":"Following"}</h3>`+rows.map(p=>{
    const note=academy?p.status+" · "+p.minutes+"/"+p.target+" min · "+p.skill:p.pos+" · "+p.minutes+" min · rating "+p.rating;
    if(p.loan||!players.some(q=>q.id===p.id))return `<p>${esc(p.name)} · On loan<br>${esc(note)}</p>`;
    return `<button class="wkAlt" data-player="${enc(p.id)}"><b>${esc(p.name)} ›</b>${esc(note)}</button>`;
  }).join("");
}
function staffConcerns(){
  const heads=seasonData().heads.filter(h=>h.trust<40||h.red>0);
  return heads.length?`<h3 class="sh">Staff concerns</h3>${heads.map(h=>`<button class="wkAlt" data-open="${enc({kind:"dept",key:h.key,tab:"office"})}"><b>${esc(h.name)} · ${esc(h.department)} ›</b>Trust ${h.trust}/100 · ${esc(h.last||h.measure)}</button>`).join("")}`:"";
}
function playerCard(id){
  const T=C.technicalRoom(game,P().pres),p=T.lines.flatMap(l=>[...l.starters,...l.bench]).find(x=>x.id===id),S=C.playerStory(game,id);if(!p||!S)return `<p>Player has left.</p>`;
  const SK=["pace","finishing","passing","dribbling","defending","physical","goalkeeping","stamina"],ico={goal:"⚽",assist:"🅰️",injury:"🚑",debut:"🌟",signed:"✍️"};
  return `<div class="pchero training">${pface(S,96)}<div style="flex:1"><span class="pnum">${S.number}</span><b>${esc(S.name)}</b><span>${esc(S.role)}</span><span class="small" style="opacity:.8">${S.role.startsWith(POS_LONG[S.pos])?"":esc(POS_LONG[S.pos]||S.pos)+" · "+S.age+" · "}${esc(S.nation||"")}${S.foot?" · "+esc(S.foot)+" foot":""}</span></div><div class="pc-big">${p.rating}<small>rating</small></div><button class="x" data-close aria-label="Close" style="background:rgba(255,255,255,.15);color:#fff">✕</button></div>
    ${kpis([["Matches",String(S.apps),S.starts+" starts"],["Goals",String(S.goals),""],["Assists",String(S.assists),""],["Minutes",String(S.minutes),""]])}
    ${playerProgress(p)}<h3 class="sh">His season</h3>${S.items.length?`<div class="logb">${S.items.map(x=>`<div><time>${x.date?fmt(x.date):""}</time><b>${ico[x.kind]||"•"} ${esc(x.text)}</b></div>`).join("")}</div>`:`<p class="small soft">Nothing yet this season.</p>`}
    <div class="facts"><div><span class="soft">Contract until</span><b>${p.end}${p.expiring?" ⚠️":""}</b></div><div><span class="soft">Wage</span><b>€${p.wage}/wk</b></div><div><span class="soft">Value</span><b>${eur(p.value)}</b></div><div><span class="soft">Could become</span><b>${p.potential}</b></div></div>
    <h3 class="sh">Skills</h3>${SK.filter(k=>p.skills[k]!=null).map(k=>`<div class="role"><span>${k}</span><div class="mbar"><i style="width:${p.skills[k]}%;background:${rCol(p.skills[k])}"></i></div><b>${p.skills[k]}</b></div>`).join("")}
    ${p.contract?`<div class="opt"><b>${esc(p.contract.reason)}</b><p class="small">Asks €${p.contract.requested}/wk.</p></div>`:""}
    <div class="row" style="flex-wrap:wrap;margin-top:10px"><button class="btn sm ghost" data-run="${enc({engine:{type:"sporting-review",pos:p.pos}})}">Strengthen this line</button></div>`;
}
const POS_LONG={GK:"Goalkeeper",DF:"Defender",MF:"Midfielder",FW:"Forward"};

// ---------------------------------------------------------------- department rooms
// Every department is a room: its head up top, a few tabs to play in, the office last.
const mbar=(x,max=100,col="var(--good)")=>`<div class="mbar"><i style="width:${Math.max(2,Math.min(100,x/Math.max(1,max)*100))}%;background:${col}"></i></div>`;
const kpis=list=>`<div class="kpis">${list.filter(Boolean).map(([l,val,sub,col])=>`<div class="kpi"><small>${esc(l)}</small><b${col?` style="color:${col}"`:""}>${val}</b>${sub?`<span>${esc(sub)}</span>`:""}</div>`).join("")}</div>`;
function gauge(p,col,big,small){const r=70,L=Math.PI*r,f=Math.max(0,Math.min(1,p/100));
  return `<svg viewBox="0 0 180 112" class="gauge" role="img" aria-label="${esc(big)} ${esc(small)}"><path d="M20 96 A70 70 0 0 1 160 96" fill="none" stroke="var(--chip)" stroke-width="16" stroke-linecap="round"/><path d="M20 96 A70 70 0 0 1 160 96" fill="none" stroke="${col}" stroke-width="16" stroke-linecap="round" stroke-dasharray="${L*f} ${L}"/><text x="90" y="84" text-anchor="middle" class="g1">${esc(big)}</text><text x="90" y="104" text-anchor="middle" class="g2">${esc(small)}</text></svg>`;}
const runB=(r,text,cls="",dis=false)=>`<button class="btn sm ${cls}" data-run="${enc(r)}" ${dis?"disabled":""}>${esc(text)}</button>`;
const ROOM_TABS={
  firstteam:[["squad","people","Squad"],["match","⚽","Matchday"],["table","📊","League"],["coach","📣","Coach"]],
  scouting:[["watch","👁️","Watchlist"],["network","🔭","Scouts"]],
  youth:[["academy","🌱","Academy"],["league","📊","U18 league"]],
  medical:[["room","🩺","Treatment"]],
  women:[["teams","⭐","Teams"],["pitch","🟩","Pitch time"]],
  commercial:[["money","💷","Matchday"],["sponsors","promise","Sponsors"],["prices","🎟️","Prices"]],
  media:[["reach","📣","Reach"],["news","📰","Headlines"]],
  ground:[["ground","🏟️","Ground"],["grading","✅","Grading"]],
  members:[["support","🏟️","Supporters"],["vote","vote","The vote"],["town","🏘️","Identity"]],
  volunteers:[["rota","🙋","Rota"]],
  finance:[["forecast","🔮","Forecast"],["money","🏦","Money"],["history","📈","History"]]};
const OFFICE_SKIP={firstteam:["coach"],youth:["curriculum"],women:["team"],commercial:["tickets","policy"],media:["campaign"],volunteers:["thanks"]};
function roomHero(k,R,d){const p=R.person,col=DCOL[k];
  const sk=p.skills?`<div class="hskills">${Object.entries(p.skills).slice(0,3).map(([n,x])=>`<div><span>${esc(n)}</span>${mbar(x,100,"#e8b931")}<b>${x}</b></div>`).join("")}</div>`:`<div class="hstat">${(d.facts||[]).slice(0,2).map(([a,b])=>`<span><small>${esc(a)}</small><b>${esc(b)}</b></span>`).join("")}</div>`;
  return `<div class="hero" style="background:linear-gradient(135deg,#0f2a1c,${col})"><div class="hbadge hface">${sface(p.name,k,74,p.age||46)}</div><div class="hinfo"><span class="kick">${esc(d.name)} · ${esc(p.role||d.head.role)}</span><b>${esc(p.name)}</b>
    <span class="small">${esc([p.employment,p.quality,p.philosophy].filter(Boolean).join(" · "))}${R.level?" · staff level "+R.level:""}</span>${sk}</div>
    <button class="x" data-close aria-label="Close" style="background:rgba(255,255,255,.15);color:#fff">✕</button></div>`;}
function teamTable(rows,target){return `<table class="ltab"><tr><th></th><th>Club</th><th class="n">P</th><th class="n">GD</th><th class="n">Pts</th></tr>${rows.map(r=>`<tr class="${r.us?"me":""}${target&&r.pos===target?" cut":""}"><td class="n">${r.pos}</td><td>${esc(r.name)}</td><td class="n">${r.p}</td><td class="n">${r.gd>0?"+":""}${r.gd}</td><td class="n"><b>${r.pts}</b></td></tr>`).join("")}</table>`;}
// ---------------------------------------------------------------- the cash forecast
function forecastChart(f){
  const W_=340,H_=170,pad=26,pts=[{i:0,cash:f.cash,home:0,date:v.date},...f.weeks],n=Math.max(1,pts.length-1);
  const lo=Math.min(f.floor,...pts.map(p=>p.cash),0),hi=Math.max(f.floor,...pts.map(p=>p.cash))*1.05,X=i=>pad+(W_-pad-6)*i/n,Y=c=>8+(H_-36)*(1-(c-lo)/Math.max(1,hi-lo));
  const path=pts.map((p,i)=>(i?"L":"M")+X(i).toFixed(1)+" "+Y(p.cash).toFixed(1)).join(" "),low=f.low,li=pts.findIndex(p=>p.date===low.date&&p.cash===low.cash);
  const area=path+` L${X(n).toFixed(1)} ${Y(lo).toFixed(1)} L${X(0)} ${Y(lo).toFixed(1)} Z`;
  const months=[];let last="";pts.forEach((p,i)=>{const m=String(p.date).slice(0,7);if(m!==last){last=m;if(i)months.push(`<text x="${X(i).toFixed(1)}" y="${H_-4}" font-size="9" fill="#777" text-anchor="middle">${new Date(p.date+"T00:00:00Z").toLocaleString("en-GB",{month:"short",timeZone:"UTC"})}</text>`);}});
  return `<svg viewBox="0 0 ${W_} ${H_}" class="chart" role="img" aria-label="Cash forecast to the end of the season">
    <path d="${area}" fill="rgba(29,92,56,.10)"/>
    <line x1="${pad}" x2="${W_-6}" y1="${Y(f.floor).toFixed(1)}" y2="${Y(f.floor).toFixed(1)}" stroke="var(--bad)" stroke-dasharray="4 3"/><text x="${W_-6}" y="${(Y(f.floor)-3).toFixed(1)}" font-size="9" fill="var(--bad)" text-anchor="end">floor ${eur(f.floor)}</text>
    ${lo<0?`<line x1="${pad}" x2="${W_-6}" y1="${Y(0).toFixed(1)}" y2="${Y(0).toFixed(1)}" stroke="#999"/>`:""}
    <path d="${path}" fill="none" stroke="#1d5c38" stroke-width="2.5" stroke-linejoin="round"/>
    ${pts.map((p,i)=>p.home?`<circle cx="${X(i).toFixed(1)}" cy="${(H_-22).toFixed(1)}" r="2.6" fill="#d98b1c"/>`:"").join("")}
    ${li>=0?`<circle cx="${X(li).toFixed(1)}" cy="${Y(low.cash).toFixed(1)}" r="4" fill="${low.cash<f.floor?"var(--bad)":"#1d5c38"}"/><text x="${Math.min(W_-50,Math.max(pad+30,X(li))).toFixed(1)}" y="${(Y(low.cash)+14).toFixed(1)}" font-size="10" text-anchor="middle" font-weight="700">low ${eur(low.cash)}</text>`:""}
    <text x="2" y="${(Y(hi/1.05)+4).toFixed(1)}" font-size="9" fill="#777">${eur(hi/1.05).replace("€","€")}</text>
    ${months.join("")}</svg><p class="small soft" style="margin:4px 0 0"><span style="color:#d98b1c">●</span> home match · dashed: your cash floor</p>`;}
function forecastView(f){
  const mx=Math.max(1,...f.lines.map(l=>Math.abs(l[1])));
  return `${kpis([["Cash now",eur(f.cash),""],["Lowest point",eur(f.low.cash),f.low.i?fmt(f.low.date):"now",f.low.cash<f.floor?"var(--bad)":null],["Season end",eur(f.end),f.homeLeft+" home matches to come",f.end<f.floor?"var(--bad)":null]])}
    <div class="card">${forecastChart(f)}</div>
    ${f.below?`<p class="sig">Risk · Below the floor from ${fmt(f.below.date)}. Cut costs, sell, or bring money in before then.</p>`:`<p class="small soft">Cash stays above the floor on this forecast.</p>`}
    <h3 class="sh">What makes up the rest of the season</h3><div class="card">${f.lines.map(([l,n_,why])=>`<div class="wf"><span>${esc(l)}${why?`<small class="soft" style="display:block;font-size:11px">${esc(why)}</small>`:""}</span>${mbar(Math.abs(n_),mx,n_<0?"var(--bad)":"var(--good)")}<b style="color:${n_<0?"var(--bad)":"inherit"}">${eur(n_)}</b></div>`).join("")}
    <p class="small soft">From the engine's season forecast (every home league match still to play, player wages, sponsors, its loans) plus the club's own books: matchday takings at today's crowd, rentals, staff, upkeep, loans and building still to pay. Cup runs, transfers and new deals are not in it.</p></div>`;}
function roomBody(k,t,R,d){
  const x=()=>C.deptDetail(game,k,P().pres);
  if(k==="firstteam"&&t==="squad")return squadWallUI();
  if(k==="firstteam"){
    if(t==="match"){const n=R.next;
      return `${n?`<div class="nextm"><small>${n.friendly?"Friendly":"Next match"} · ${n.days===0?"today":n.days===1?"tomorrow":"in "+n.days+" days"}</small><b>${n.home?"1874 Northwich":esc(n.opponent)} <i>v</i> ${n.home?esc(n.opponent):"1874 Northwich"}</b><span>${n.home?"Home":"Away"}${n.oppRank?" · they are "+ordn(n.oppRank):""}</span></div>`:""}
        <h3 class="sh">Form</h3><div class="form">${R.form.length?R.form.map(f=>`<i class="fm ${f}">${f}</i>`).join(""):`<span class="small soft">No matches yet</span>`}</div>
        ${kpis([["League position",R.rank&&R.form.length?ordn(R.rank):"—","of "+R.clubs+(R.target?" · target top "+R.target:""),R.target&&R.rank>R.target?"var(--bad)":"var(--good)"],["Squad strength",ordn(R.strengthRank),"strength "+R.strength],["Training bonus","+"+Math.round((R.training-65)*.065*10)/10,"assistant quality "+R.training]])}
        <h3 class="sh">Top scorers</h3>${R.scorers.length?R.scorers.map(p=>`<button class="lrow" data-player="${enc(p.id)}"><i style="background:${POSC[p.pos]}">${p.pos}</i><span>${esc(p.name)}</span><small>${p.apps} apps</small><b>${p.goals} ⚽</b></button>`).join(""):`<p class="small soft">Nobody has played yet.</p>`}
        <p class="small soft">The head coach picks the team; you never do. The technical director decides who is in the squad.</p><button class="btn sm ghost" data-open="${enc({kind:"dept",key:"technical",tab:"squad",back:{kind:"dept",key:"firstteam",tab:"match"}})}">See the eleven in the technical room</button>`;}
    if(t==="table")return `<div class="card" style="padding:6px">${teamTable(R.table,R.target)}</div><p class="small soft">${R.target?"The dashed line is the board's target: finish in the top "+R.target+".":""}</p>`;
    if(t==="coach"){const X=x(),cq=X.coach||{};
      return `<div class="pcards"><div class="pcard chosen"><div class="pc-top" style="background:${DCOL.firstteam}"><span class="pc-r">${cq.q??"?"}</span><span class="pc-pos">COACH</span></div><div class="pc-b"><b>${esc(cq.name||"")}</b><span class="small soft">${esc(cq.style||"")} style · ${esc(cq.quality||"")}</span>
        <div class="pc-st"><div><small>Training staff</small><b>${R.training}</b></div><div><small>Form</small><b>${R.form.slice(-3).join(" ")||"—"}</b></div></div><span class="badge">Your head coach</span></div></div></div>
        <h3 class="sh">Coaches you could hire</h3><div class="pcards">${(X.coaches||[]).map(cn=>`<div class="pcard"><div class="pc-top" style="background:#556"><span class="pc-r">${cn.q}</span><span class="pc-pos">COACH</span></div><div class="pc-b"><b>${esc(cn.name)}</b><span class="small soft">${esc(cn.style)} style · ${esc(cn.quality)}</span><div class="pc-st"><div><small>Wage</small><b>€${cn.wage}/wk</b></div><div><small>Better?</small><b style="color:${cn.q>(cq.q||0)?"var(--good)":"var(--bad)"}">${cn.q>(cq.q||0)?"+":""}${cn.q-(cq.q||0)}</b></div></div>${runB({engine:{type:"coach",id:cn.id}},"Hire "+cn.name.split(" ")[0],"ghost")}</div></div>`).join("")||`<p class="small soft">No coaches available now.</p>`}</div>
        <p class="small soft">Changing the coach is the one football decision a chairman takes himself. Staffing the first team (Office) raises training for whoever is in charge.</p>`;}
  }
  if(k==="scouting"){
    if(t==="watch")return `${kpis([["Report sharpness",R.quality,"engine recruitment quality"],["Players watched",R.watch.length,""],["With a report",R.watch.filter(w=>w.confidence!=null).length,""]])}
      <div class="pcards">${R.watch.map(w=>`<div class="pcard"><div class="pc-top" style="background:${POSC[w.pos]||"#6a4fb0"}"><span class="pc-r">${w.quality??"?"}</span><span class="pc-pos">${esc(w.pos)}</span>${w.ours?`<span class="pc-rec">ours</span>`:""}</div><div class="pc-b"><b>${esc(w.name)}</b><span class="small soft">${w.age} · ${esc(w.club)}</span>
        <div class="pc-scout">${w.confidence!=null?`🔭 ${esc(w.outlook||"")}${mbar(w.confidence,100,"#6a4fb0")}<small>${w.confidence}% sure · ${w.observations} seen · ${esc(w.scout||"")}</small>`:`👁️ ${esc(w.scout||"A scout")} is watching (${w.observations} seen)`}</div></div></div>`).join("")||`<p class="small soft">Nobody on the list. Scouts start when the technical director looks for a player.</p>`}</div>
      <button class="btn sm ghost" data-open="${enc({kind:"dept",key:"technical",tab:"hunt",back:{kind:"dept",key:"scouting",tab:"watch"}})}">Go to the transfer hunt</button>`;
    if(t==="network")return `<div class="pcards">${R.scouts.map(sc=>`<div class="pcard"><div class="pc-top" style="background:${DCOL.scouting}"><span class="pc-r">${sc.q}</span><span class="pc-pos">SCOUT</span></div><div class="pc-b"><b>${esc(sc.name)}</b><span class="small soft">${esc(sc.specialty)} · ${esc(sc.region)}</span>${mbar(sc.q,100,"#6a4fb0")}<span class="small">${esc(sc.quality)}</span></div></div>`).join("")}</div><p class="small soft">More staff (Office) sharpens every report: the technical director then picks better players.</p>`;
  }
  if(k==="youth"){
    if(t==="academy"){const X=x(),icons={balanced:"⚖️",technical:"🎯",physical:"💪"};
      return `${youthPath()}${playerList(true)}${kpis([["Under-18s",R.players.length,""],["Sessions this season",R.sessions,""],["Individual coach",R.specialist?"yes":"no",R.specialist?esc(R.specialist.name||""):"part-time staff adds one"]])}
        <h3 class="sh">What they train</h3><div class="dirs">${(X.focuses||[]).map(([fk,tx])=>`<button class="dir ${R.focus===fk?"on":""}" data-run="${enc({engine:{type:"academy-policy",focus:fk}})}"><span style="font-size:26px">${icons[fk]||"•"}</span><b>${esc(tx.split(":")[0])}</b><small>${esc(tx.split(":")[1]||"")}</small></button>`).join("")}</div>
        <h3 class="sh">The players</h3><div class="ygrid">${[...R.players].sort((a,b)=>Number(seasonData().watch.includes(b.id))-Number(seasonData().watch.includes(a.id))).map(p=>`<button data-open="${enc({kind:"junior",id:p.id,back:youthReturn})}" class="ycard" style="--pc:${POSC[p.pos]}"><i>${esc(p.pos)}</i><b>${seasonData().watch.includes(p.id)?"★ ":""}${esc(p.name)}</b><span>${p.age} yrs${p.injured?" · ✚":""}</span><small>${p.minutes}′ · ${p.goals} goals</small></button>`).join("")}</div>`;}
    if(t==="league")return `<div class="card" style="padding:6px">${teamTable(R.table)}</div><h3 class="sh">Recent results</h3>${R.results.map(r=>`<div class="lrow"><span>${esc(r.home)}</span><b>${r.hg}–${r.ag}</b><span>${esc(r.away)}</span></div>`).join("")||`<p class="small soft">No matches yet.</p>`}
      ${R.stories.length?`<h3 class="sh">From the academy</h3>${R.stories.map(s_=>`<div class="post"><b>${esc(s_.title)}</b><span class="small soft">${esc(s_.detail)}</span></div>`).join("")}`:""}`;
  }
  if(k==="medical"){const pct=Math.round(R.fit/Math.max(1,R.squad)*100);
    return `<div class="duo"><div class="card" style="text-align:center">${gauge(pct,pct>=85?"var(--good)":pct>=70?"#c9a227":"var(--bad)",R.fit+"/"+R.squad,"fit to play")}</div>
      <div class="card"><small class="soft">Medical quality (engine)</small><b style="font:800 34px 'Barlow Condensed'">${R.quality}</b>${mbar(R.quality,100,DCOL.medical)}<p class="small soft">Higher means fewer injuries and faster recovery. Each step of staff adds 5.</p><small class="soft">This season: ${R.season.injuries} injuries, ${R.season.weeks} weeks lost</small></div></div>
      <h3 class="sh">On the treatment table</h3>${R.injured.length?R.injured.map(p=>`<button class="bed" data-player="${enc(p.id)}"><span class="bi">🛏️</span><span><b>${esc(p.name)}</b><small>${esc(p.pos)} · rated ${p.rating}${p.starter?" · starter":""}</small></span><span class="bw">${mbar(p.weeks,8,DCOL.medical)}<small>${p.weeks} week${p.weeks===1?"":"s"}</small></span></button>`).join(""):`<div class="card small" style="text-align:center">Benefit · Everyone is fit.</div>`}`;
  }
  if(k==="women"){const w=R.week,teams=R.girls+(R.women?1:0);
    if(t==="teams"){let slots="";for(let i=0;i<9;i++){const isW=R.women&&i===R.girls,filled=i<teams;
        slots+=filled?`<div class="slot on" style="--c:${DCOL.women}"><span>${isW?"👩":"👧"}</span><b>${isW?"Women's first team":"Girls' team "+(i+1)}</b></div>`:i<R.cap?`<button class="slot open" data-act="${enc({type:"team",team:"girls"})}"><span>＋</span><b>Add a girls' team</b><small>€400</small></button>`:`<div class="slot lock"><span>🔒</span><b>Needs more staff</b></div>`;}
      return `${kpis([["Teams",teams+" of "+R.cap,"the organiser's limit"],["Players",R.players,""],["Subs a week","€"+Math.round(w.fees),""]])}<div class="slots">${slots}</div>
        ${R.women?"":optCard({title:"Found a women's first team",sub:"€2,500",prev:C.preview(game,{type:"team",team:"women"}),buttons:doBtn({type:"team",team:"women"},"Found it","gold")})}`;}
    if(t==="pitch"){const mx=Math.max(w.demand,1);
      return `<div class="card"><div class="role"><span>Hours needed</span>${mbar(w.demand,mx,DCOL.women)}<b>${w.demand}</b></div><div class="role"><span>Our own pitch</span>${mbar(w.supply,mx,"var(--good)")}<b>${w.supply}</b></div><div class="role"><span>Hired from council</span>${mbar(w.short,mx,"var(--bad)")}<b>${w.short}</b></div>
        <p class="small soft">${w.short?"Short of "+w.short+" hours: hiring costs €"+Math.round(w.hire)+" a week. More community pitch time (Ground) or a 3G pitch fixes it.":"Our own pitch covers every team."}</p></div>`;}
  }
  if(k==="commercial"){
    if(t==="money"){const m=R.match;if(!m)return `<div class="card small soft">No home match yet. After the first one you see what every outlet took.</div>`;const mx=Math.max(...m.lines.map(l=>Math.abs(l.value)),1);
      return `<h3 class="sh" style="margin-top:0">Last home match: v ${esc(m.opponent)}</h3><div class="card">${m.lines.map(l=>`<div class="wf"><span>${esc(l.label.replace(" (tickets, engine)",""))}<small>${esc(l.note||"")}</small></span>${mbar(Math.abs(l.value),mx,l.value<0?"var(--bad)":DCOL.commercial)}<b style="color:${l.value<0?"var(--bad)":"inherit"}">${eur(l.value)}</b></div>`).join("")}</div>
        ${kpis([["Sales missed",eur(R.lost),"too few served",R.lost>150?"var(--bad)":null],["Service",R.service+"%",R.queue?"queues at the gates":"no queues"],["Fans' mood",Math.round(R.fans.sentiment)+"/100",R.fans.seasonTickets+" season tickets"]])}`;}
    if(t==="sponsors")return `<button class="wkAlt" data-tab="plan" data-view="invest">Project sponsorship · compare offers ›</button>${partnerUI()}${kpis([["Sponsorship a year",eur(R.annual),"From "+eur(seasonData().base.annual)+" on "+fmt(seasonData().base.date)]])}<div class="pcards">${R.sponsors.map(sp=>`<div class="pcard"><div class="pc-top" style="background:${DCOL.commercial}"><span class="pc-r" style="font-size:22px">${sp.slot==="shirt"?"👕":"promise"}</span><span class="pc-pos">${esc(sp.slot)}</span></div><div class="pc-b"><b>${esc(sp.name)}</b><div class="pc-st"><div><small>A year</small><b>${eur(sp.annual)}</b></div><div><small>Until</small><b>${sp.end}</b></div></div>${sp.renewal?`<span class="small" style="color:var(--good)">Signed next: ${esc(sp.renewal.name)}, ${eur(sp.renewal.annual)} a year to ${sp.renewal.end}</span>`:""}</div></div>`).join("")||`<p class="small soft">No sponsor contracts.</p>`}</div><p class="small soft">Renewals start after the current contract.</p>`;
    if(t==="prices"){const T=v.ticketing,Po=v.policyOptions.bar;
      return `<h3 class="sh" style="margin-top:0">Ticket prices</h3><div class="dirs">${T.options.map(o_=>{const cur=T.current===o_.key;return `<button class="dir ${cur?"on":""}" ${cur?"":`data-act="${enc({type:"ticketing",key:o_.key})}"`}><span style="font-size:24px">🎟️</span><b>${esc(o_.name)} · €${o_.price}</b><small>crowd about ${o_.crowd}</small></button>`;}).join("")}</div>
        <h3 class="sh">${esc(Po.label)}</h3><div class="dirs">${Object.entries(Po.options).map(([pk,l])=>{const cur=v.policies.bar===pk,pv=cur?null:C.preview(game,{type:"policy",key:"bar",value:pk});return `<button class="dir ${cur?"on":""}" ${cur?"":`data-act="${enc({type:"policy",key:"bar",value:pk})}"`}><span style="font-size:24px">🍺</span><b>${esc(l)}</b>${pv?chips(pv.chips):`<small>now</small>`}</button>`;}).join("")}</div>`;}
  }
  if(k==="media"){
    if(t==="reach"){const next=[2000,5000,10000,20000,40000].find(n=>n>R.reach)||R.reach;
      return `<div class="duo"><div class="card" style="text-align:center">${gauge(R.reach/next*100,DCOL.media,R.reach.toLocaleString("en-GB"),"people reached · next "+next.toLocaleString("en-GB"))}</div>
        <div class="card"><div class="funnel"><div style="--w:100%"><b>${R.reach.toLocaleString("en-GB")}</b> reached</div><div style="--w:72%"><b>${d.facts[1]?.[1]||""}</b> new members</div><div style="--w:50%"><b>${d.facts[2]?.[1]||""}</b> shop sales</div><div style="--w:34%"><b>${d.facts[3]?.[1]||""}</b> bad news softened</div></div></div></div>
        ${audienceLink()}`;}
    if(t==="news"){const ic={match:"⚽",engine:"📋",digest:"🗞️",building:"🏗️"};return R.headlines.map(n=>`<div class="post"><span class="pi">${ic[n.kind]||"📣"}</span><div><b>${esc(n.title)}</b><small class="soft">${fmt(n.date)}</small></div></div>`).join("")||`<p class="small soft">Nothing posted yet.</p>`;}
  }
  if(k==="ground"){
    if(t==="ground")return `${estatePlan()}<h3 class="sh">Condition</h3><div class="card">${R.assets.map(a=>`<button class="wf lnk" data-open="${enc({kind:"asset",key:a.key,back:{kind:"dept",key:"ground",tab:"ground"}})}"><span>${ICON[a.key]||""} ${esc(a.name)}</span>${mbar(a.condition,100,a.condition<45?"var(--bad)":a.condition<65?"#c9a227":"var(--good)")}<b>${a.condition}%</b></button>`).join("")}</div>`;
    if(t==="grading"){const ok=R.grading.filter(g=>g.ok).length;return `<div class="card" style="text-align:center">${gauge(ok/Math.max(1,R.grading.length)*100,DCOL.ground,ok+"/"+R.grading.length,"ground grading met")}</div>${R.grading.map(g=>`<div class="check ${g.ok?"ok":""}"><span>${g.ok?"✅":"⬜"}</span>${esc(g.label)}</div>`).join("")}<p class="small soft">The league checks these before a club may go up.</p>`;}
  }
  if(k==="members"){
    if(t==="support")return supportersUI();
    if(t==="vote"){const mx=Math.max(1,...R.log.map(l=>Math.abs(l.delta)));
      return `<button class="wkAlt" data-open="${enc({kind:"board",back:{kind:"dept",key:"members",tab:"vote"}})}"><b>Board support · ${seasonData().backing}/5 ›</b>Members · ${seasonData().base.members} → ${seasonData().members}</button><div class="duo"><div class="card" style="text-align:center">${gauge(R.vote,R.vote>=60?"var(--good)":R.vote>=50?"#c9a227":"var(--bad)",R.vote+"%","would vote for you today")}<small class="soft">50% of voting members needed at the AGM</small></div>
        <div class="card"><small class="soft">Members' trust</small><b style="font:800 34px 'Barlow Condensed'">${R.trust}/100</b>${mbar(R.trust,100,DCOL.members)}<small class="soft">${R.count} members</small></div></div>
        <h3 class="sh">Why trust moved</h3><div class="card">${R.log.map(l=>`<div class="tl"><span>${esc(l.reason)}</span><div class="tb"><i class="${l.delta<0?"neg":"pos"}" style="width:${Math.abs(l.delta)/mx*50}%"></i></div><b style="color:${l.delta<0?"var(--bad)":"var(--good)"}">${l.delta>0?"+":""}${l.delta}</b></div>`).join("")||`<span class="small soft">Nothing yet.</span>`}</div>`;}
    if(t==="town")return `<div class="card"><small class="soft">The club is becoming</small><b style="font:800 28px 'Barlow Condensed'">${esc(R.identity.label)}</b><p class="small soft">You never choose this: it grows from what you do.</p></div>${kpis(d.facts.slice(0,4).map(([a,b])=>[a,esc(b),""]))}
      ${R.seasons.length?`<h3 class="sh">Your seasons</h3>${R.seasons.map(s_=>`<div class="lrow"><span>${s_.year}/${String(s_.year+1).slice(2)}</span><span>${ordn(s_.rank)}</span><small>crowd ${s_.attendance}</small><b>${s_.election?s_.election.yes+"%":""}</b></div>`).join("")}`:""}`;
  }
  if(k==="volunteers"){const n=R.need,jobs=[["🍺","Bar",n.bar],["🌭","Kiosk",n.kiosk],["👕","Shop",n.shop],["🎟️","Turnstiles",n.gates],["🦺","Stewards",n.stewards]].filter(j=>j[2]>0);let left=R.have;
    const rows=jobs.map(([i,l,c])=>{const f=Math.max(0,Math.min(c,left));left-=f;return `<div class="rota"><span>${i} ${l}</span><div>${Array.from({length:c},(_,j)=>`<b class="${j<f?"on":""}">●</b>`).join("")}</div><small>${f}/${c}</small></div>`;}).join("");
    return `${kpis([["Turn up",R.have+" of "+n.total,"jobs on a matchday",R.have<n.total?"var(--bad)":"var(--good)"],["Volunteers",R.count,""],["Morale",R.morale+"/100","",R.morale<45?"var(--bad)":null]])}
      <h3 class="sh">Matchday rota (crowd about ${R.crowd})</h3><div class="card">${rows}${n.crew?`<p class="small soft">An organised crew saves ${n.crew} jobs.</p>`:""}</div>
      ${optCard({title:"Volunteers' evening",sub:"€600",prev:C.preview(game,{type:"thanks"}),buttons:doBtn({type:"thanks"},"Hold one","gold")})}`;}
  if(k==="finance"){const m=R.money,w=R.weekly;
    if(t==="forecast")return capitalControls()+forecastView(C.forecast(game));
    if(t==="money"){const lines=[["Pitch hire",w.rent],["Function room",w.hall],["Bar on weekday evenings",w.evening],["Girls' and women's subs",w.fees],["Council pitches",-w.pitchHire],["Upkeep",-w.upkeep],["Department staff",-w.wages]],mx=Math.max(1,...lines.map(l=>Math.abs(l[1]||0)));
      return `${capitalControls()}${kpis([["In the bank",eur(m.cash),"From "+eur(seasonData().base.cash)+" on "+fmt(seasonData().base.date),m.cash<0?"var(--bad)":null],["Still to pay on works",eur(m.committed),""],["Debt",eur(m.debt),""],["Grant money (restricted)",eur(m.restricted),""]])}
        <h3 class="sh">A normal week between matches</h3><div class="card">${lines.map(([l,n_])=>`<div class="wf"><span>${l}</span>${mbar(Math.abs(n_||0),mx,n_<0?"var(--bad)":"var(--good)")}<b style="color:${n_<0?"var(--bad)":"inherit"}">${eur(n_||0)}</b></div>`).join("")}<p class="small soft">Plus every home match. Player wages and league money run through the engine.</p></div>
        ${R.loans.length?`<h3 class="sh">Loans</h3>${R.loans.map(L=>`<div class="lrow"><span>🏦 ${esc(L.name)}</span><b>${eur(L.balance)}</b></div>`).join("")}`:""}`;}
    if(t==="history"){const H=R.history;if(!H.length)return `<p class="small soft">No weeks booked yet.</p>`;const mx=Math.max(1,...H.map(h=>Math.abs(h.net))),bw=300/H.length;
      return `<div class="card"><svg viewBox="0 0 300 160" class="chart" role="img" aria-label="Net result per week and match"><line x1="0" y1="80" x2="300" y2="80" stroke="var(--line)"/>${H.map((h,i)=>{const hh=Math.abs(h.net)/mx*72;return `<rect x="${i*bw+2}" y="${h.net>=0?80-hh:80}" width="${bw-4}" height="${Math.max(1,hh)}" rx="2" fill="${h.net>=0?(h.match?DCOL.commercial:"var(--good)"):"var(--bad)"}"><title>${esc(h.date+" "+h.label+": "+eur(h.net))}</title></rect>`;}).join("")}</svg>
        <p class="small soft">Each bar is a week (green) or a home match (orange) from the club's own books; red is a loss. Oldest left.</p></div>`;}
  }
  return "";
}
function deptRoomUI(k,tabKey){
  const {depts,pres}=P(),d=depts.find(x=>x.key===k),R=C.deptRoom(game,k,pres),tabs=[["work","🛠️","At work"],...(ROOM_TABS[k]||[]),["office","🏢","Office"]],t=tabKey&&tabs.some(x=>x[0]===tabKey)?tabKey:tabs[0][0];
  const adv=k!=="commercial"&&d.advice.length?`<div class="rbody" style="padding-bottom:0">${d.advice.map(a=>`<div class="adv bad"><div class="txt"><b>${esc(a.title)}</b><div class="small soft">${esc(a.text)}</div>${a.act&&a.act.type==="build"?`<button class="btn sm" data-open="${enc(openFor(a))}">${esc(d.head?.name?.split(" ")[0]||"He")} proposes: ${esc(a.label)} · compare ›</button>`:`<span class="small soft">${esc(d.head?.name||"The head")} handles this within your frame.</span>`}</div></div>`).join("")}</div>`:"";
  const body=t==="work"?workTab(k,R.board):t==="office"?`<p class="small" style="margin-top:0">${esc(d.doing)}</p>${govOffice(k)}`:roomBody(k,t,R,d);
  return (k==="youth"?panorama("training","Youth development","Academy"):"")+roomHero(k,R,d)+`<div class="rtabs">${tabs.map(([tk,i,l])=>`<button class="${t===tk?"on":""}" data-rtab="${tk}">${l}</button>`).join("")}</div>`+(t==="office"?"":adv)+`<div class="rbody">${body}</div>`;
}

// ---------------------------------------------------------------- at work, transfers, the monthly meeting
const staffPlans=()=>M_("directors",()=>C.executivePlans(game,P().pres,P().depts));
const staffState={request:"Your call",hiring:"Recruiting",hold:"Paused",reserve:"Cash limit",ready:"Delegated",monitor:"Monitoring",cut:"Budget cut"};
function directorsLink(){
 const a=staffPlans(),n=a.filter(p=>p.state==="request").length;
 const r=game.world.ops.retailReviews?.[0];
 const link=r&&r.results.length&&r.results.at(-1).date!==v.date&&!r.done?`<button class="directorLink" data-open="${enc({kind:"dept",key:"commercial",tab:"work"})}">Commercial review <b>${r.results.length}/3 home games ›</b></button>`:"";
 return link+`<button class="directorLink" data-tab="depts" data-view="directors">Department heads <b>${n?n+(n===1?" hiring request":" hiring requests"):"Weekly review"} ›</b></button>`;
}
function directors(){
 const rows=staffPlans();
 return '<div class="dirList">'+[[["request","cut","reserve"],"For review"],[["ready","hiring","hold"],"Staff plans"],[["monitor"],"Around the club"]].map(([states,title])=>{
   const group=rows.filter(p=>states.includes(p.state));
   return group.length?`<h3>${title}</h3>`+group.map(p=>`<button data-open="${enc({kind:"dept",key:p.key,tab:"work"})}">${sface(p.head,p.key,42)}<span><strong>${esc(p.name)}</strong> · ${esc(p.head)}<small>${esc(p.action||(["request","ready","hiring"].includes(p.state)?p.post:p.reason))}</small></span><b>${staffState[p.state]} ›</b></button>`).join(""):"";
 }).join("")+'</div>';
}
function staffPlan(k){
 const p=staffPlans().find(x=>x.key===k);if(!p)return "";
 const order=(id,label)=>`<button data-act="${enc({type:"head-order",dept:k,order:id,stamp:p.stamp})}">${esc(label)}</button>`;
 const offer=["request","reserve","ready"].includes(p.state);
 return `<div class="dirPlan"><header>Staffing · ${staffState[p.state]}<b>Limit €${p.budget}/wk</b></header>
 <p>${esc(p.reason)}</p><small>${esc(p.metric)} · ${p.previous?esc(p.previous)+" → ":""}<b>${esc(p.now)}</b> · Target ${esc(p.goal)}</small>
 ${p.action?`<p>${fmt(p.review)} · ${esc(p.action)}</p>`:""}
 ${offer||p.state==="hiring"?`<p><strong>${esc(p.post)}</strong><br>${esc(p.effect)}</p>`:""}
 ${offer?`<small>€${p.fee} recruitment · €${p.wage}/wk total staff pay</small>
 ${p.gap?`<p>€${p.gap} short after reserving fees and four weeks of pay.</p>`:p.state==="ready"?"<p>Advert goes out at the next weekly review if funds allow.</p>":""}
 ${!p.gap?order("approve",p.wage>p.budget?"Raise limit to €"+p.wage+"/wk & recruit":"Recruit now"):""}${order("hold","Pause hiring for 4 weeks")}`:""}
 ${p.state==="hold"?order("resume","Resume hiring · "+p.days+" days left"):""}
 ${p.state==="hiring"?`<p>Due in ${p.starts} days · €${p.wage}/wk</p>`:""}
 ${p.state==="cut"?"<p>Pay exceeds the limit. Staff will be cut at the next review.</p>":""}
 <small>Hiring policy · ${p.ask?"Your approval":"Delegated within budget"}</small>
 ${p.ask?order("delegate","Delegate within budget"):order("ask","Require my approval")}</div>`;
}
function retailPanel(){
 const d=M_("retail",()=>C.commercialDesk(game)),p=staffPlans().find(x=>x.key==="commercial");
 const signed=n=>(n>0?"+":"")+eur(n);
 const row=(label,detail,dest)=>`<button data-open="${enc(dest)}"><b>${esc(label)} ›</b><small>${esc(detail)}</small></button>`;
 const log=r=>`<article><b>${esc(r.name)} · ${r.done?r.hits+"/3 met":r.wait?"Pending":r.results.length+"/3 games"}</b>
 <small>${fmt(r.date)} · Initial forecast ${r.base}% at ${r.att} fans</small>
 ${r.results.map(x=>`<small>${fmt(x.date)} · ${esc(x.opponent)} · ${x.att} fans · <b>${x.cover}%</b> · ${eur(x.sales)}</small>`).join("")}</article>`;
 const last=d.reviews[0];
 return `<div class="outlets"><header>Matchday trade · ${d.att} expected</header>
 <p>${esc(d.advice)}</p>
 <div class="retailStats">${d.options.map(x=>`<span>${x.asset==="bar"?"Drinks":"Food"}<b>${x.served} served</b></span>`).join("")}<span>Combined sales<b>${eur(d.sales)}</b></span></div>
 ${last?log(last):""}
 <small>Target · Serve 90% at both counters in two of three home league games. Reviews start after opening or appointment.</small>
 ${d.options.map(x=>row(x.work|| (x.asset==="bar"?"Bar":"Food kiosk"),x.cost?`${eur(x.cost)} · ${x.days} days · ${x.gain} extra served · ${signed(x.delta)} per home game`:x.work?"Check building progress":"Inspect condition",{kind:"asset",key:x.asset})).join("")}
 ${d.short?row("Volunteer rota",d.short+" jobs unfilled",{kind:"dept",key:"volunteers",tab:"rota"}):""}
 ${p.starts==null&&d.hire&&["request","ready","reserve"].includes(p.state)?`<p><b>${esc(p.post)}</b><br>${signed(d.hire.delta)} per home game before ${eur(d.hire.extra)}/wk extra pay. Coverage ${d.cover}% → ${d.hire.cover}%.</p>`:""}
 ${!d.reviews.some(x=>!x.done)?doBtn({type:"retail-watch"},"Pause new hires · review 3 league games","ghost"):""}
 ${d.reviews.some(x=>x.observe&&!x.done)?doBtn({type:"retail-resume"},"Resume hiring · keep measuring","ghost"):""}
 ${d.reviews.length>1?`<details><summary>Other reviews (${d.reviews.length-1})</summary>${d.reviews.slice(1).map(log).join("")}</details>`:""}</div>`;
}
function buildChoices(a,o,bank){
 const base={asset:a.key,level:o.level},pledge=C.pledgeQuote(game,a.key,o.level);
 const build=(funding,label)=>doBtn({...base,type:"build",funding},label,"ghost",funding==="loan"&&!bank.ok);
 const promise=funding=>doBtn({...base,type:"ground-plan",cost:o.cost,funding},funding==="loan"?"Pledge · bank loan":"Pledge · pay daily","gold");
 const eligible=["bar","kiosk","turnstiles"].includes(a.key);
 return (eligible?"<p>Build without a public pledge</p>":"")+build("cash","Build · pay daily")+" "+build("loan",bank.ok?"Bank loan":"Bank says no")+
 (o.grant?" "+build("grant","Apply for "+eur(o.grant)+" grant"):"")+
 (pledge?`<p><b>Promise ${esc(pledge.group)} a result</b><br>Serve 90% here at two of three home league games. One pledge per season. Failure costs support.</p><p class="pledgeForecast ${pledge.served<pledge.required?"miss":""}"><b>${pledge.served<pledge.required?"Below target":"On target"} · ${pledge.served} served</b><br>${pledge.required} needed at ${pledge.att} fans${pledge.short?" · "+pledge.short+" jobs vacant":""}</p>${promise("cash")} ${bank.ok?promise("loan"):""}`:eligible?"<p>Public pledge unavailable for this option.</p>":"");
}
function diaryDay(date){
 const gap=Math.round((Date.parse(date)-Date.parse(v.date))/86400000),o=game.world.ops,n=mweek().next;
 const list=P().inbox.needs.filter(x=>x.days===gap);
 const events=[];
 if(n?.date===date)events.push(`<button data-tab="match" data-view="next">${esc(n.opponent)} · Match preview ›</button>`);
 for(const h of o.hiring)if(h.starts===o.day+gap)events.push(`<button data-open="${enc({kind:"dept",key:h.dept,tab:"work"})}">${esc(C.DEPTS[h.dept].name)} · New staff due ›</button>`);
 for(const p of o.projects)if(p.status==="building"&&p.left===gap)events.push(`<button data-open="${enc({kind:"asset",key:p.asset})}">${esc(p.name)} · Expected completion ›</button>`);
 for(const item of o.news.filter(x=>x.date===date).slice(0,5))events.push(`<p>${esc(item.title)}</p>`);
 if(new Date(date+"T12:00Z").getUTCDay()===0)events.push(gap<=0?`<button data-tab="inbox" data-view="editions">Weekly editions ›</button>`:"<p>Sunday review</p>");
 return `<div class="top"><h2>${fmt(date)}</h2><button class="x" data-close aria-label="Close">×</button></div><div class="outlets">
 ${list.map(x=>weekDecision(x,C.calendarStop(game)?.id===x.id&&!!C.calendarStop(game)?.required)).join("")}
 ${events.join("")||(!list.length?"<p>No scheduled business.</p>":"")}
 <button data-close>Return to week</button></div>`;
}
// No dead ends: a stuck item says who handles it and where the chairman can change it.
function stuckRoute(k){const n=P().inbox.needs.find(x=>x.dept===k&&x.dossier),head=P().depts.find(d=>d.key===k)?.head?.name?.split(" ")[0]||"He";
 if(n)return `<button class="btn sm gold" style="margin-top:6px" data-open="${enc({kind:"case",id:n.id})}">${esc(head)} has a proposal ›</button>`;
 return `<span class="small" style="display:block;margin-top:4px">${esc(head)} works on it within your frame. <button class="linkb" data-rtab="office">Change his frame ›</button></span>`;}
function workTab(k,board){
  const log=P().inbox.feed.filter(f=>f.dept===k&&!/scheduled payroll and operating settlement/i.test(f.title)).slice(0,12);
  const col={busy:DCOL[k]||"var(--club)",stuck:"var(--bad)",you:"var(--gold)"};
  return (k==="commercial"?retailPanel():"")+staffPlan(k)+`<h3 class="sh" style="margin-top:0">Working on now</h3>${board.length?`<div class="wboard">${board.map(b=>`<div class="wcard ${b.state}" style="--wc:${col[b.state]||col.busy}"><div class="row"><b style="flex:1">${esc(b.title)}</b><span class="wst">${b.state==="stuck"?"stuck":b.state==="you"?"needs you":"busy"}</span></div><span class="small soft">${esc(b.detail)}</span>${b.state==="stuck"?stuckRoute(k):""}${b.progress!=null?mbar(b.progress*100,100,col[b.state]||col.busy):""}</div>`).join("")}</div>`:`<div class="card small soft">Nothing running. Staff up or give them a task to do more.</div>`}
    <h3 class="sh">Logbook</h3>${log.length?`<div class="logb">${log.map(f=>`<div><time>${fmt(f.date)}</time><b>${esc(f.title)}</b>${f.text?`<span class="small soft">${esc(f.text)}</span>`:""}</div>`).join("")}</div>`:`<p class="small soft">Nothing logged yet. Every report this department sends lands here, dated.</p>`}`;
}
function movesTab(){
  const T=C.transfers(game);
  const card=(t,into)=>`<div class="mv ${into?"in":"out"}"><span class="mva">${into?"⬅":"➡"}</span><div><b>${esc(t.player)}</b><span class="small soft">${into?"from "+esc(t.from):"to "+esc(t.to)} · ${t.age??""} yrs · rated ${t.rating}</span></div><b class="mvf">${t.fee?eur(t.fee):"free"}</b></div>`;
  return `${kpis([["Spent this season",eur(T.spent),""],["Received",eur(T.received),""],["Window",T.window==null?"—":T.window?"open":"closed",T.window?"clubs can buy and sell":"free agents can still sign"]])}
    <div class="duo"><div><h3 class="sh" style="margin-top:0">In</h3>${T.ins.map(t=>card(t,true)).join("")||`<p class="small soft">Nobody signed yet.</p>`}</div>
      <div><h3 class="sh" style="margin-top:0">Out</h3>${T.outs.map(t=>card(t,false)).join("")}${T.left.map(p=>`<div class="mv out"><span class="mva">👋</span><div><b>${esc(p.player)}</b><span class="small soft">contract ended ${p.since||""} · ${p.pos} · rated ${p.rating}</span></div><b class="mvf">free agent</b></div>`).join("")||(T.outs.length?"":`<p class="small soft">Nobody left.</p>`)}</div></div>
    <h3 class="sh">Around the league</h3>${T.ticker.length?T.ticker.map(t=>`<div class="lrow"><span>${esc(t.player)} <small>${t.age??""} · ${t.rating}</small></span><small>${esc(t.from)} → ${esc(t.to)}</small><b>${t.fee?eur(t.fee):"free"}</b></div>`).join(""):`<p class="small soft">No moves in this league yet.</p>`}`;
}
// ---------------------------------------------------------------- dossiers: the context behind every decision
const KIND_ICON={bottleneck:"🍺",runway:"📉",desk:"📁","desk-sign":"✍️","desk-grant":"🏛️","desk-target":"🎯","desk-money":"money",motion:"✋",council:"🏫",clash:"⚔️",storm:"📰",dissent:"🪑",poach:"🧲",youth:"🌱",perf:"🎯"};
function caseCard(x,back){const d=x.dossier,col=DCOL[x.dept]||DCOL.club;
  return `<button class="casec" style="--dc:${col}" data-open="${enc({kind:"case",id:x.id,back:back||null})}"><span class="cico">${KIND_ICON[d.kind]||"📁"}</span><div class="cbody"><span class="ctag">Dossier · ${esc(C.DEPTS[x.dept]?.name||"The club")}${x.days!=null?` · <em>${x.days<=0?"today":x.days+" days"}</em>`:""}</span><b>${esc(x.title)}</b><span>${esc(x.text||"")}</span><span class="cwho">${(d.people||[]).slice(0,4).map(p=>`<i title="${esc(p.name)}">${p.key==="outside"?fanface(p.name,24):sface(p.name,p.key,24)}</i>`).join("")}<small>${(d.people||[]).length} people involved · ${d.options.length} options</small></span></div><span class="btn sm gold">Open</span></button>`;}
function findDossier(id){
  const n=P().inbox.needs.find(x=>x.id===id);if(n?.dossier)return {d:n.dossier,options:n.options};
  const M=C.meetingView(game,P().pres),a=M?.agenda.find(x=>x.id===id);if(a?.dossier)return {d:a.dossier,options:a.options};return null;}
function dossierSheet(){
  const f=findDossier(sheet.id);if(!f)return `<div class="top"><h2 style="margin:0">Settled</h2><button class="x" data-close aria-label="Close">✕</button></div><p class="soft">This matter has been decided.</p>`;
  const d=f.d,col=DCOL[d.dept]||DCOL.club,st=d.situation||{};
  const bars=(st.bars||[]).map(([l,val,max,low])=>`<div class="dbar"><span>${esc(l)}</span><div><i style="width:${Math.max(2,Math.min(100,(val||0)/Math.max(1,max)*100))}%;background:${col}"></i></div><b>${Math.round(val||0).toLocaleString("en-GB")}</b></div>`).join("");
  const tr=t=>t==null?"":`<div class="dtrust"><i style="width:${t}%;background:${t>=60?"var(--good)":t>=35?"#d9a21c":"var(--bad)"}"></i></div><small class="soft">trust ${t}/100</small>`;
  const people=(d.people||[]).map(p=>`<div class="dperson">${p.key==="outside"?fanface(p.name,44):p.key==="board"?Faces.face(p.name,{size:44,age:58,role:"staff",kit:"#5a3a1b",kit2:"#e8b931"}):sface(p.name,p.key,44)}<div style="flex:1;min-width:0"><b>${esc(p.name)}</b><span class="small soft">${esc(p.role||"")}</span>${tr(p.trust)}<q>${esc((p.quote||"").replace(/^"|"$/g,""))}</q>${p.want?`<span class="dwant">Wants: ${esc(p.want)}</span>`:""}</div></div>`).join("");
  return decisionPanel({...d,options:d.options.map((o,i)=>({...o,run:o.run||f.options[i]?.run}))},`
    <h3 class="sh">The situation</h3><div class="card dsit" style="border-left:5px solid ${col}">${st.verdict?`<span class="dverdict ${st.verdict.startsWith("Not")?"g":"b"}">${esc(st.verdict)}</span>`:""}<p>${esc(st.text||d.summary||"")}</p>${st.kpis?kpis(st.kpis.map(([l,v2,sub])=>[l,esc(v2),sub])):""}${bars}${st.forecast?forecastChart(st.forecast):""}</div>
    ${people?`<h3 class="sh">Who thinks what</h3><div class="dpeople">${people}</div>`:""}
    ${d.chain?.length?`<h3 class="sh">How it came to this</h3><ul class="chain">${d.chain.map(t=>`<li>${esc(t)}</li>`).join("")}</ul>`:""}
  `);
}
function decisionPanel(d,brief){
  const choices=d.options,idx=sheet.preview??0,opt=choices[idx],letter=i=>String.fromCharCode(65+i);
  const titles={top:"League finish",prices:"Ticket freeze",members:"Membership",cash:"Cash reserve",kids:"Youth minutes",none:"No pledge"};
  const pledge=d.kind==="promise",title=i=>pledge?titles[choices[i].key]:choices[i].label;
  const audience=pledge?pol().factions.filter(f=>opt.groups?.includes(f.key)):[];
  const effects=pledge&&audience.length?[{text:"Now  +6 mood for both · −2 for others"},{text:"Kept  +15 for both · +5 for others · 100 XP",good:true},{text:"Missed  −20 for both · −8 for others",good:false}]:opt.effects||[];
  const context=pledge?"Pick a target. Members judge it at the AGM.":d.summary||d.situation?.text||"";
  const deadline=d.days==null?"":d.days+"d left";
  const action=opt.run?"data-run=\""+enc(opt.run)+"\" data-endcase":opt.act?"data-act=\""+enc(opt.act)+"\"":"data-close";
  return `<header class="deskHead"><div><small>${esc(d.from)} · ${deadline}</small><h2>${esc(d.title)}</h2></div><button data-close aria-label="Close">×</button></header>
  <section class="deskBody">
    <button class="deskInfo" data-brief aria-expanded="${!!sheet.brief}">${sheet.brief?"← Back to choices":"View briefing & evidence  ›"}</button>
    ${sheet.brief?brief:`<p class="deskLead">${esc(context)}</p>
    <div class="deskGrid ${pledge?"pledges":""}">${choices.map((o,i)=>`<button data-preview="${i}" aria-pressed="${idx===i}"><span>${letter(i)}</span>${esc(title(i))}</button>`).join("")}</div>
    <article class="deskOutcome" aria-live="polite">
    <strong>${esc(opt.label)}</strong>
    ${audience.length?`<div class="deskFans">${audience.map(f=>`<span>${facFace(f.key,32)}${esc(f.short)} · ${f.share}%</span>`).join("")}</div>`:""}
    ${effects.map(e=>`<div class="deskEffect ${e.good===true?"gain":e.good===false?"loss":""}"><b>${e.good===true?"↑":e.good===false?"↓":"•"}</b>${esc(e.text)}</div>`).join("")}
    ${opt.next?`<p>${esc(pledge&&opt.key==="prices"?"Supporter prices apply now. Raising them breaks the pledge.":opt.next)}</p>`:""}
    </article>`}
  </section>
  <footer class="deskFoot">${d.days!=null?`<small>Deadline in ${d.days} days · No reply → ${esc(title(choices.length-1))}</small>`:""}
    ${sheet.brief?'<button data-brief>Compare options</button>':`<button ${action}>${opt.run||opt.act?"Confirm "+letter(idx)+" · "+esc(title(idx)):"Decide later"}</button>`}</footer>`;
}
// In the meeting every head can be answered: hear his proposal, act on the fix, back him or press him.
function headActions(r){
 const needs=P().inbox.needs,own=needs.filter(x=>x.dept===r.dept&&x.dossier),stuck=own[0],bad=r.kpi?.state==="red"||r.status==="bad"||/blocked|stuck/i.test(r.line);
 const fix=r.fix,h=game.world.ops.gov?.heads?.[r.dept],backed=h?.backed!=null&&game.world.ops.day-h.backed<28,pushed=h?.pushed!=null&&game.world.ops.day-h.pushed<28;
 const btn=(attrs,label,gold)=>`<button class="btn sm ${gold?"gold":""}" ${attrs}>${esc(label)}</button>`;
 const out=[];
 if(stuck)out.push(btn(`data-open="${enc({kind:"case",id:stuck.id})}"`,"Hear his proposal",true));
 else if(fix)out.push(btn(`data-act="${enc(fix.act)}"`,fix.label,true));
 if(bad&&!backed&&!pushed){out.push(btn(`data-act="${enc({type:"back",dept:r.dept})}"`,"Back him"));out.push(btn(`data-act="${enc({type:"warn",dept:r.dept})}"`,"Press him"));}
 else if(!bad&&!backed)out.push(btn(`data-act="${enc({type:"back",dept:r.dept})}"`,"Thank him"));
 if(backed)out.push(`<span class="small soft">You back him this month</span>`);if(pushed)out.push(`<span class="small soft">You pressed him this month</span>`);
 return out.length?`<div class="row" style="gap:6px;flex-wrap:wrap;margin:-4px 0 10px 56px">${out.join("")}</div>`:"";
}
function meetingSheet(){
  const M=C.meetingView(game,P().pres);if(!M)return `<p>No meeting.</p>`;
  const n=M.reports.length,seat=(r,i)=>{const a=-Math.PI/2+i*2*Math.PI/n,x=170+Math.cos(a)*128,y=118+Math.sin(a)*86;
    return `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)})"><circle r="19" fill="${DCOL[r.dept]}" stroke="${r.status==="bad"?"#c8402f":r.status==="warn"?"#e8b931":"#fff"}" stroke-width="3"/><text y="6" text-anchor="middle" font-size="17">${dIcon(r.dept)}</text></g>`;};
  const table=`<svg viewBox="0 0 340 236" class="mtable" role="img" aria-label="The meeting table"><ellipse cx="170" cy="118" rx="96" ry="56" fill="#8a5a2b"/><ellipse cx="170" cy="114" rx="90" ry="50" fill="#a87442"/><text x="170" y="112" text-anchor="middle" class="mt1">Monthly meeting</text><text x="170" y="130" text-anchor="middle" class="mt2">${esc(M.month)}</text>${M.reports.map(seat).join("")}</svg>`;
  const reports=M.reports.map(r=>`<button class="spk" data-dept="${r.dept}"><span class="fwrap">${sface(r.head,r.dept,40)}<span class="hdept sm" style="background:${DCOL[r.dept]}">${dIcon(r.dept)}</span></span><div style="flex:1;min-width:0"><div class="row"><b style="flex:1">${esc(r.head)}</b>${r.kpi?`<span class="tl-dot" style="background:${TL[r.kpi.state]}" title="${esc(r.kpi.state)}"></span>`:""}</div><span class="small soft">${esc(r.name)}${r.trust!=null?" · trust "+r.trust:""}</span>
    ${r.kpi?`<div class="kline"><span>${esc(r.kpi.label)}</span><b>${fmtK(r.kpi,r.kpi.value)}</b><small>target ${fmtK(r.kpi,r.kpi.target)}</small></div>`:""}<p>${esc(r.line)}</p>${r.signal?`<p class="sig">Risk · ${esc(r.signal)}</p>`:""}</div></button>${headActions(r)}`).join("");
  const greens=M.reports.filter(r=>r.kpi?.state==="green").length,reds=M.reports.filter(r=>r.kpi?.state==="red").length;
  const agenda=M.agenda.map(x=>x.dossier?caseCard(x,{kind:"meeting"}):x.mandates?`<button class="meetc plan" data-open="${enc({kind:"mandates"})}"><span class="mci">📜</span><div><b>Mandates for the season</b><span>Not set yet.</span></div><span class="btn sm gold">Set</span></button>`:x.planner?`<button class="meetc plan" data-open="${enc({kind:"budget"})}"><span class="mci">📊</span><div><b>Budget plan for the season</b><span>Not set yet.</span></div><span class="btn sm gold">Plan</span></button>`:`<div class="msg need" style="--dc:${DCOL[x.dept]||DCOL.club}"><div class="mh">${avatar(C.DEPTS[x.dept]?x.dept:"club",34)}<div class="mf"><b>${esc(x.from)}</b><span>${esc(C.DEPTS[x.dept]?.name||"The club")}</span></div></div><h3>${esc(x.title)}</h3>${x.text?`<p class="small">${esc(x.text)}</p>`:""}${x.views?.length?`<ul class="chain">${x.views.map(t=>`<li>${esc(t)}</li>`).join("")}</ul>`:""}
    <div class="choices">${x.options.map(o=>`<div class="choice"><button class="btn sm" data-run="${enc(o.run)}">${esc(o.label)}</button>${o.impact?.length?chips(o.impact):""}</div>`).join("")}</div></div>`).join("");
  return `<div class="top"><div><span class="small soft">${fmt(M.date)}</span><h2 style="margin:2px 0 0">Monthly meeting</h2></div><button class="x" data-close aria-label="Close">✕</button></div>
    <div class="card" style="padding:6px">${table}</div>
    ${kpis([["On target",greens+" of "+M.reports.length,"heads"],["Missing it",reds,"heads",reds?"var(--bad)":null],["Board",M.board.backing+" of 5","back you",M.board.backing<3?"var(--bad)":null]])}
    <h3 class="sh">Round the table</h3><div class="spks">${reports}</div>
    <h3 class="sh">On the table</h3>${agenda||`<p class="small soft">Nothing on the table: the heads get on with it. Close the meeting.</p>`}
    <button class="btn gold" data-run="${enc({club:{type:"meeting-close"}})}" data-endmeet style="margin-top:12px;width:100%">Close the meeting</button>`;
}
// ---------------------------------------------------------------- running the club: office, boardroom
const TL={green:"var(--good)",amber:"#d9a21c",red:"var(--bad)",none:"var(--soft)"};
const fmtK=(x,val)=>val==null?"—":x.fmt==="ord"?ordn(val):x.fmt==="eur"?eur(val):x.fmt==="pct"?val+"%":String(val);
function footballStanding(){
 const x=C.officeDevelopment(game,"technical"),r=x.profile,h=game.world.ops.repHistory||[];
 return `<details class="card"><summary style="padding:12px 0;min-height:44px"><b>${esc(r.label)} · ${esc(x.label)} ${x.rep}/100</b><br><small>${r.games} league matches · ${r.home}% academy minutes</small></summary>
 <p class="small">Minutes in the last 12 recorded league games. Academy graduates can also be in either age group.</p>
 ${[["Club graduates",r.home],["23 or under",r.youth],["27 or older",r.senior]].map(([label,n])=>`<div class="role"><span>${label}</span>${mbar(n)}<b>${n}%</b></div>`).join("")}
 <p>${r.fit?esc(r.fit)+" specialists can now be approached. They require an analyst and sufficient club reputation.":"After six games the playing record attracts a specialist candidate for the technical director post."}</p>
 <p class="small">Academy graduates at 20% or young players at 35% attract development specialists. Otherwise, 60% older players attracts results specialists. A mixed side attracts generalists.</p>
 ${h.map(y=>`<p class="small">${y.year} · #${y.rank} · ${esc(y.profile.label)} · Reputation ${y.oldRep} → ${y.rep}</p>`).join("")}
 </details>`;
}
function directorPanel(k,x,candidates){
 if(!x)return "";
 const c=x.course,own=c?.dept===k;
 const skills=Object.entries(x.skills).map(([name,value])=>`<div class="role"><span>${esc(name)}</span>${mbar(value)}<b>${value}</b></div>`).join("");
 const hire=!x.lv&&!x.hire?doBtn({type:"fund-assistant",dept:k,id:x.id},"Hire · "+eur(x.pay*2)+" now + "+eur(x.pay)+"/wk","ghost"):"";
 return `<div class="card gcard"><b>${esc(x.name)} · ${eur(x.wage)}/wk</b>${skills}
 <p class="small">${esc(x.team)}${x.hire?" · New staff in "+(x.hire.starts-v.day)+" days":""}</p>
 ${hire?`<p class="small">Add a ${esc(x.next.toLowerCase())} in ten days. Raises the department budget if needed.</p>${hire}`:""}
 <p><b>${!x.lv&&!own?"With paid support · ":""}${esc(x.skill)} · ${x.value} → ${x.value+(own?c.gain:x.lv?x.gain:Math.min(6,99-x.value))}</b></p><p class="small">${esc(x.effect)}</p>
 ${own?`<b>${x.lv?"Training · "+c.left+" days left":"Training paused · restore paid support"}</b>`:x.reason?`<small>${esc(x.reason)}</small>`:`<p class="small">One course at a time. Six weeks of staff cover. Replacing the director forfeits the fee.</p>${doBtn({type:"director-course",dept:k,id:x.id},"Train director · "+eur(x.fee))}`}
 <details><summary style="padding:14px 0;min-height:44px">Compare replacements · ${x.label} reputation ${x.rep}</summary>
 ${own?"<p>Changing director ends the current course without a refund.</p>":""}
 ${candidates.map(y=>`<div style="border-top:1px solid #8885;padding:12px 0"><b>${esc(y.name)} · ${esc(y.philosophy)}</b>
 <p class="small">${esc(y.previous)} · ${esc(y.employment)}${y.specialist?" · Attracted by your playing record":""}</p>
 ${Object.entries(y.skills).map(([name,value])=>`<div class="wf"><span>${esc(name)}</span><b>${x.skills[name]} → ${value}</b></div>`).join("")}
 <p class="small">${eur(y.wage)}/wk (${y.delta>0?"+":""}${eur(y.delta)}) · ${eur(y.fee)} upfront incl. ${eur(y.compensation)} severance</p>
 ${!y.willing?esc(y.reason||"Not interested at this reputation"):!y.affordable?"Outside the current budget":runB({engine:{type:"appoint",role:k==="ground"?"infrastructure":k,id:y.id}},"Appoint "+y.name,"ghost")}
 </div>`).join("")}</details></div>`;
}
function govOffice(k){
  const G=P().gov,h=G.heads[k],d=P().depts.find(x=>x.key===k),R=C.deptRoom(game,k,P().pres),p=R.person;
  const tcol=h.trust>=60?"var(--good)":h.trust>=35?"#d9a21c":"var(--bad)";
  const X=(C.DEPTS[k].engine||k==="ground"||k==="finance"||k==="commercial")?C.deptDetail(game,k,P().pres):{};
  const xDev=C.officeDevelopment(game,k);
  const head=`<div class="card gcard"><div class="row"><span class="av" style="width:44px;height:44px;background:${DCOL[k]}">${initials(p.name)}</span><div style="flex:1"><b>${esc(p.name)}</b><div class="small soft">${esc(p.role||d.head.role)}${p.quality?" · "+esc(p.quality):""}</div></div></div>
    <div class="role" style="text-transform:none"><span>Trust in you</span>${mbar(h.trust,100,tcol)}<b>${h.trust}</b></div>
    <p class="small" style="margin:6px 0">He ${esc(h.agenda)}.</p>
    ${h.memory.length?`<div class="mem">${h.memory.slice(0,5).map(m=>`<div><b style="color:${m.d>0?"var(--good)":m.d<0?"var(--bad)":"var(--soft)"}">${m.d>0?"+":""}${m.d||"·"}</b><span>${esc(m.text)}</span><small>${fmt(m.date)}</small></div>`).join("")}</div>`:`<p class="small soft">He remembers what you do: backing, overruling, cuts and promises.</p>`}
    <div class="row" style="flex-wrap:wrap;margin-top:8px">${h.assessment?`<p class="small">Review in ${Math.max(0,h.assessment.due-v.day)} days · ${esc(h.assessment.label||"Performance")} · ${h.assessment.action==="back"?"Backed":"Warned"}</p>`:`<p class="small">Review in four weeks. Backing an underperforming head risks members’ trust. A warning strains your relationship and pushes hiring within budget.</p>${doBtn({type:"back",dept:k},"Back him","ghost")}${doBtn({type:"warn",dept:k},"Warn him","ghost")}`}${h.canReplace?doBtn({type:"replace-head",dept:k},"Replace him","ghost"):""}${k==="firstteam"?`<button class="btn sm ghost" data-rtab="coach">Change the coach</button>`:""}</div></div>`;
  const x=h.kpi,target=`<div class="card gcard"><div class="row"><span class="tl-dot" style="background:${TL[x.state]}"></span><b style="flex:1">${esc(x.label)}</b><b style="font:800 22px 'Barlow Condensed'">${fmtK(x,x.value)}</b></div><span class="small soft">Target ${fmtK(x,x.target)} · ${x.state==="green"?"on target":x.state==="amber"?"close":x.state==="red"?"missing it"+(h.red>=2?" for "+h.red+" months":""):"no data yet"}</span>${h.signal?`<p class="small" style="margin:6px 0 0">Risk · ${esc(h.signal)}</p>`:""}</div>`;
  const budget=`<div class="card gcard"><div class="row"><b style="flex:1">Budget</b><span class="small soft">spends €${h.spend} of €${h.budget} a week</span></div>
    <div class="steps">${h.steps.map(st=>`<button class="${st.amount===h.budget?"on":""}" ${st.amount===h.budget?"":`data-act="${enc({type:"budget",dept:k,amount:st.amount})}"`}><b>€${st.amount}</b><small>${esc(st.label)}</small></button>`).join("")}</div>
    <p class="small soft">He takes on staff within this himself when the department needs it, and cuts back if you lower it. You are not asked again.</p></div>`;
  const MR=h.mandates.length?C.mandatePlanner(game,P().pres).find(r=>r.key===k):null;
  const mand=MR?`<h3 class="sh">His mandate</h3><div class="card gcard">${MR.items.map(it=>mandateCards(k,it,it.value,true)).join("")}</div><p class="small soft">Within the mandate he acts alone. Going against his preference costs trust. <button class="linkb" data-open="${enc({kind:"mandates"})}">All mandates at once</button></p>`:"";
  return `${k==="technical"?footballStanding():""}<div class="duo"><div>${head}${directorPanel(k,xDev,X.candidates||[])}</div><div>${target}${budget}</div></div>${mand}${deptSheet(k,{bare:true,skip:["authority","policy","tickets","direction","need","curriculum","appoint","coach","team","campaign","thanks"]})}`;
}
function boardroom(){
  const G=P().gov;
  return `<div class="top"><div><span class="small soft">Elected by the members at the AGM</span><h2 style="margin:2px 0 0">The board</h2></div><button class="x" data-close aria-label="Close">✕</button></div>
    <div class="card" style="text-align:center">${gauge(G.backing/5*100,G.backing>=3?"var(--good)":"var(--bad)",G.backing+" of 5","board members back you")}<p class="small soft">Lose the majority for two months and the board calls an extraordinary members' meeting.${G.egm?" <b style='color:var(--bad)'>It meets in "+G.egm.due+" days.</b>":""}</p></div>
    ${G.board.map(b=>`<div class="card gcard"><div class="row"><span class="av" style="width:40px;height:40px;background:#8a5a2b">${initials(b.name)}</span><div style="flex:1"><b>${esc(b.name)}</b>${b.ally?` <span class="badge">your running mate</span>`:""}<div class="small soft">${esc(b.stanceText)} · portfolio: ${esc(C.DEPTS[b.portfolio]?.name||b.portfolio)}</div></div></div>
      <div class="role" style="text-transform:none"><span>Backs you</span>${mbar(b.support,100,b.support>=50?"var(--good)":"var(--bad)")}<b>${b.support}</b></div>
      <div class="row" style="flex-wrap:wrap">${doBtn({type:"board-talk",id:b.id},"Talk with him","ghost")}<details class="small"><summary>Give him a portfolio</summary><div class="mopts">${Object.keys(C.DEPTS).filter(k=>k!==b.portfolio).map(k=>`<button data-act="${enc({type:"board-portfolio",id:b.id,dept:k})}">${dIcon(k)} ${esc(C.DEPTS[k].name)}</button>`).join("")}</div></details></div></div>`).join("")}
    <p class="small soft">Each judges you by his own stance, every month. A portfolio wins his support; the head of that department likes it less.</p>`;
}
function govStrip(){
  const G=P().gov;
  return `<div class="card govs"><div><small class="soft">Department budgets</small><b>€${G.totalBudget}/wk</b><span class="small soft">spending €${G.spend} · cash floor ${eur(G.floor)}</span></div>
    <button class="btn sm ghost" data-open="${enc({kind:"budget"})}">📊 Budget plan</button><button class="btn sm ghost" data-open="${enc({kind:"mandates"})}">📜 Mandates</button><button class="btn sm ghost" data-open="${enc({kind:"board"})}">🏛️ Board: ${G.backing} of 5 back you</button></div>`;
}
// ---------------------------------------------------------------- the budget planner
let draft=null;
function plannerSheet(){
  const B=C.budgetPlanner(game,P().pres),M=B.money;if(!draft)draft=Object.fromEntries(B.rows.map(r=>[r.key,P().gov.planSet?r.budget:r.rec]));
  const total=B.rows.reduce((n,r)=>n+(draft[r.key]||0),0),margin=M.free-total,head=M.cash-M.floor,runway=margin<0?Math.max(0,Math.floor(head/-margin)):null;
  const below=B.rows.filter(r=>r.rec>0&&(draft[r.key]||0)<r.rec),scale=Math.max(M.free,total,1);
  const stack=`<div class="pstack" title="Department budgets against what the club earns">${B.rows.filter(r=>draft[r.key]).map(r=>`<i style="width:${draft[r.key]/scale*100}%;background:${DCOL[r.key]}" title="${esc(r.name)} €${draft[r.key]}"></i>`).join("")}<b style="left:${Math.min(100,Math.max(0,M.free/scale*100))}%"></b></div>`;
  const row=r=>{const sel=draft[r.key]||0,st=r.steps.find(x=>x.amount===sel)||r.steps[0],uniq=r.steps.filter((x,i,a)=>i===0||x.amount!==a[i-1].amount);
    return `<div class="prow" style="--dc:${DCOL[r.key]}"><div class="row">${sface(r.head,r.key,38)}<div style="flex:1;min-width:0"><b>${esc(r.name)}</b><div class="small soft">${esc(r.head)} · trust ${r.trust}</div></div><b class="pamt">€${sel}<small>/wk</small></b></div>
      <div class="ptrack">${uniq.map(x=>`<button class="${x.amount===sel?"on":""}" aria-pressed="${x.amount===sel}" data-pstep="${r.key}:${x.amount}"><b>€${x.amount}</b><small>${esc(x.label)}</small>${x.amount===r.rec?`<span class="prec">★ advice</span>`:""}${x.level===r.level?`<span class="pnow">now</span>`:""}</button>`).join("")}</div>
      <div class="ppc"><span class="pro">Benefit · ${esc(st.pro)}</span><span class="con">Risk · ${esc(st.con)}</span></div>
      <div class="padv"><span><b>${esc(r.head.split(" ")[0])}:</b> "I'd go for €${r.rec} a week. ${esc(r.why)}."${sel<r.rec?` <i class="soft">Less than he asks: trust −2.</i>`:""}</span></div></div>`;};
  return `<div class="top planHead">${sface(P().depts.find(d=>d.key==="finance").head.name,"finance",56)}<div><span>${esc(P().depts.find(d=>d.key==="finance").head.name)} · Finance</span><h2>Season budget</h2></div><button class="x" data-close aria-label="Close">✕</button></div>
    <div class="psum card"><div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:8px"><div><small class="soft">Plan</small><b>€${total}/wk</b></div><div><small class="soft">Free each week (estimate)</small><b>€${M.free}</b></div><div><small class="soft">${margin>=0?"Left over":"Short"}</small><b style="color:${margin>=0?"var(--good)":"var(--bad)"}">€${Math.abs(margin)}</b></div></div>
      ${stack}<p class="small soft" style="margin:6px 0 0">${margin>=0?"The club can carry this plan from its income.":runway!=null?"Cash covers this for about "+runway+" weeks before it hits the floor of "+eur(M.floor)+".":""} Income about €${M.income}/wk, players €${M.players}/wk, upkeep €${M.upkeep}/wk.${below.length?" "+below.length+" head"+(below.length>1?"s get":" gets")+" less than he asks.":""}</p>
      <button class="financeLink" data-open="${enc({kind:"dept",key:"finance",tab:"forecast"})}">Cash ${eur(M.cash)} · View forecast ›</button>
      <div class="presets">${Object.entries(B.presets).map(([k,p])=>`<button data-preset="${k}">${k==="advice"?"★ ":""}${esc(p.label.split(":")[0])}</button>`).join("")}</div></div>
    <h3 class="sh">Football</h3>${B.rows.filter(r=>r.group==="football").map(row).join("")}
    <h3 class="sh">The club</h3>${B.rows.filter(r=>r.group==="club").map(row).join("")}
    <button class="btn gold" data-act="${enc({type:"budget-plan",budgets:draft})}" style="width:100%;margin-top:12px">Approve this plan · €${total} a week</button>
    <p class="small soft">After this, heads take on staff within their budget themselves. You can change any budget later in a department's office.</p>`;
}
// ---------------------------------------------------------------- the mandate planner
let mdraft=null;
function mandateCards(k,it,sel,live){
  return `<div class="mitem"><b>${esc(it.label)}</b><div class="mcards">${it.options.map(o=>{const on=o.value===sel,attr=live?(on?"":`data-act="${enc({type:"mandate",dept:k,key:it.key,value:o.value})}"`):`data-mstep="${enc({k,key:it.key,value:o.value})}"`;
    return `<button class="mcard ${on?"on":""}" ${attr}>${it.pref===o.value?`<span class="prec">★ his preference</span>`:""}<b>${esc(o.label)}</b><span class="pro">✅ ${esc(o.pro)}</span>${o.con&&o.con!=="—"?`<span class="con">Risk · ${esc(o.con)}</span>`:""}${o.value===it.value?`<span class="pnow">now</span>`:""}</button>`;}).join("")}</div></div>`;
}
function mandateSheet(){
  const rows=C.mandatePlanner(game,P().pres);if(!mdraft)mdraft=Object.fromEntries(rows.flatMap(r=>r.items.map(it=>[r.key+"."+it.key,it.value])));
  let changes=[],plus=0,minus=0;for(const r of rows)for(const it of r.items){const v_=mdraft[r.key+"."+it.key];if(v_!==it.value){changes.push({dept:r.key,key:it.key,value:v_});if(it.pref)(v_===it.pref?plus++:minus++);}}
  const row=r=>{const against=r.items.filter(it=>it.pref&&mdraft[r.key+"."+it.key]!==it.pref).length;
    return `<div class="prow" style="--dc:${DCOL[r.key]}"><div class="row">${sface(r.head,r.key,38)}<div style="flex:1;min-width:0"><b>${esc(r.name)}</b><div class="small soft">${esc(r.head)} · trust ${r.trust}</div></div>${against?`<span class="chip b">${against} against his wish</span>`:`<span class="chip g">as he wants</span>`}</div>
      ${r.items.map(it=>mandateCards(r.key,it,mdraft[r.key+"."+it.key],false)).join("")}
      <div class="padv"><span><b>${esc(r.head.split(" ")[0])}:</b> "I ${esc(r.agenda.replace(/^wants/,"want"))}. Give me a frame and I will work within it."</span></div></div>`;};
  return `<div class="top"><div><span class="small soft">What each head may decide alone</span><h2 style="margin:2px 0 0">Mandates</h2></div><button class="x" data-close aria-label="Close">✕</button></div>
    <div class="psum card"><div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:8px"><div><small class="soft">Changes</small><b>${changes.length}</b></div><div><small class="soft">With his wish</small><b style="color:var(--good)">+${plus*3} trust</b></div><div><small class="soft">Against it</small><b style="color:${minus?"var(--bad)":"inherit"}">−${minus*3} trust</b></div></div>
      <p class="small soft" style="margin:6px 0 0">A tight frame protects the club but costs a head's trust; a loose frame leaves room for his own agenda.</p>
      <div class="presets"><button data-mpreset="pref">★ What the heads prefer</button><button data-mpreset="now">Keep as it is</button></div></div>
    <h3 class="sh">Football</h3>${rows.filter(r=>r.group==="football").map(row).join("")}
    <h3 class="sh">The club</h3>${rows.filter(r=>r.group==="club").map(row).join("")}
    <button class="btn gold" data-act="${enc({type:"mandate-plan",changes})}" style="width:100%;margin-top:12px">Set these mandates${changes.length?" · "+changes.length+" change"+(changes.length>1?"s":""):""}</button>
    <p class="small soft">You can change any mandate later in a department's office.</p>`;
}
// ---------------------------------------------------------------- one department
function deptSheet(k,opt={}){
  const {depts,pres}=P(),d=depts.find(x=>x.key===k),x=C.deptDetail(game,k,pres),def=C.DEPTS[k];
  const runBtn=(run,text,cls="",dis=false)=>`<button class="btn sm ${cls}" data-run="${enc(run)}" ${dis?"disabled":""}>${esc(text)}</button>`;
  const sec=(t,b)=>b?`<h3 class="sh">${t}</h3>${b}`:"";
  const facts=d.facts.length?`<div class="facts">${d.facts.map(([a,b])=>`<div><span class="soft">${esc(a)}</span><b>${esc(b)}</b></div>`).join("")}</div>`:"";
  const adv=d.advice.map(a=>`<div class="adv bad"><div class="txt"><b>${esc(a.title)}</b><div class="small soft">${esc(a.text)}</div>${a.act?doBtn(a.act,a.label):""}</div></div>`).join("");
  const ladder=d.levels.map(L=>{const cur=L.level===d.level,hire=d.hiring&&d.hiring.level===L.level,p=cur||hire?null:C.preview(game,{type:"staffing",dept:k,level:L.level});
    return `<div class="opt ${cur?"cur":""}"><div class="row"><b style="flex:1">${esc(L.label)}</b><span class="small soft">${L.wage?"€"+L.wage+" a week":"no wages"}</span></div>
      ${cur?`<span class="small" style="color:var(--club);font-weight:700">Now${d.staffName&&L.level?" · "+esc(d.staffName):""}</span>`:hire?`<span class="badge busy">Starts in ${d.hiring.starts} days: ${esc(d.hiring.name)}</span>`:chips(p?.chips)+doBtn({type:"staffing",dept:k,level:L.level},L.level>d.level?"Hire"+(p?.cost?" · €"+p.cost+" recruitment":""):"Cut back to this","",false)}</div>`;}).join("");
  let levers="";
  for(const L of d.levers){
    if(opt.skip?.includes(L.kind))continue;
    if(L.kind==="authority")levers+=`<div class="opt"><b>Who decides</b><div class="seg">${[["ask","Asks me first"],["delegate","Decides alone"]].map(([v_,t])=>`<button class="${L.value===v_?"on":""}" data-run="${enc({engine:{type:"authority",role:L.role,authority:v_}})}">${t}</button>`).join("")}</div>
      <p class="small soft">${L.role==="technical"?"Asks first: every signing, renewal and loan comes to your inbox. Decides alone: the technical director acts within the budget.":L.role==="commercial"?"Sponsor deals and ticket prices.":L.role==="finance"?"Savings and selling surplus players when cash runs short.":"Starting building projects from the budget."}</p></div>`;
    if(L.kind==="need")levers+=`<div class="opt"><b>The squad: what do we need?</b><p class="small soft">Tell the technical director which line to strengthen. He scouts candidates and brings you the deal.</p>
      <table class="sq"><tr><th>Line</th><th class="n">Players</th><th class="n">Wanted</th><th></th></tr>${(x.positions||[]).map(p=>`<tr class="${x.priority===p.name?"me":""}"><td>${esc(p.name)}${p.concern?` <span class="small soft">· ${esc(p.concern)}</span>`:""}</td><td class="n">${p.depth}</td><td class="n">${p.target}</td><td class="n"><button class="btn sm ghost" data-run="${enc({engine:{type:"sporting-review",pos:p.pos}})}">Strengthen</button></td></tr>`).join("")}</table>
      ${x.review?`<p class="small"><b>${esc(x.review.accepted?"Accepted":"Not accepted")}</b>: ${esc(x.review.reason||"")}</p>`:""}${x.brief?`<p class="small">Now: ${esc(x.brief.pos)} · ${esc(x.brief.status)}${x.brief.blocker?" · "+esc(x.brief.blocker):""}</p>`:""}</div>`;
    if(L.kind==="direction")levers+=`<div class="opt"><b>Recruitment direction</b><div class="seg wrap">${(x.policies||[]).map(p=>`<button class="${x.policy===p.key?"on":""}" data-run="${enc({engine:{type:"direction",policy:p.key}})}">${esc(p.name)}</button>`).join("")}</div></div>`;
    if(L.kind==="curriculum")levers+=`<div class="opt"><b>What the youth coaches train</b>${(x.focuses||[]).map(([k_,t])=>`<div class="row" style="margin:4px 0"><span class="small" style="flex:1">${esc(t)}</span>${x.focus===k_?`<span class="badge">now</span>`:runBtn({engine:{type:"academy-policy",focus:k_}},"Choose","ghost")}</div>`).join("")}</div>`;
    if(L.kind==="appoint")levers+=`<div class="opt"><b>Replace the head</b><p class="small soft">Candidates the market offers now. Paid people cost wages through the engine's payroll.</p>${(x.candidates||[]).map(cn=>`<div class="cand"><div><b>${esc(cn.name)}</b> <span class="small soft">${esc(cn.employment)} · ${esc(cn.quality)} · ${esc(cn.philosophy)} · was ${esc(cn.previous)}</span><div class="small">${cn.wage?"€"+cn.wage+" a week":"unpaid"}${cn.fee?" · €"+cn.fee+" to appoint":""}${cn.willing?"":" · not interested"}</div></div>${runBtn({engine:{type:"appoint",role:L.role,id:cn.id}},"Appoint","ghost",!cn.affordable)}</div>`).join("")}</div>`;
    if(L.kind==="coach")levers+=`<div class="opt"><b>Head coach: ${esc(x.coach?.name||"")}</b> <span class="small soft">${esc(x.coach?.style||"")} style · ${esc(x.coach?.quality||"")}</span><p class="small soft">Form ${esc((x.form||[]).join(" ")||"—")}${x.injured?.length?" · injured: "+esc(x.injured.map(i=>i.name+" ("+i.weeks+"w)").join(", ")):""}</p>
      <details><summary class="small">Coaches available</summary>${(x.coaches||[]).map(cn=>`<div class="cand"><div><b>${esc(cn.name)}</b> <span class="small soft">${esc(cn.style)} · ${esc(cn.quality)} · €${cn.wage} a week</span></div>${runBtn({engine:{type:"coach",id:cn.id}},"Hire","ghost")}</div>`).join("")}</details></div>`;
    if(L.kind==="tickets")levers+=`<div class="opt"><b>Ticket prices</b>${v.ticketing.options.map(o=>{const cur=v.ticketing.current===o.key,p=cur?null:C.preview(game,{type:"ticketing",key:o.key});return `<div class="row" style="margin:6px 0;flex-wrap:wrap"><span style="flex:1"><b>${esc(o.name)}</b> <span class="small soft">€${o.price} · crowd about ${o.crowd}</span></span>${cur?`<span class="badge">now</span>`:doBtn({type:"ticketing",key:o.key},"Choose","ghost")}</div>${p?chips(p.chips):""}`;}).join("")}</div>`;
    if(L.kind==="policy"){const Po=v.policyOptions[L.key];levers+=`<div class="opt"><b>${esc(Po.label)}</b>${Object.entries(Po.options).map(([k_,l])=>{const cur=v.policies[L.key]===k_,p=cur?null:C.preview(game,{type:"policy",key:L.key,value:k_});return `<div class="row" style="margin:6px 0"><span class="small" style="flex:1"><b>${esc(l)}</b></span>${cur?`<span class="badge">now</span>`:doBtn({type:"policy",key:L.key,value:k_},"Choose","ghost")}</div>${p?chips(p.chips):""}`;}).join("")}</div>`;}
    if(L.kind==="shares"){const p=C.preview(game,{type:"shares"});levers+=optCard({title:"Community share issue",sub:"members invest",prev:p,buttons:doBtn({type:"shares"},"Open a share issue")});}
    if(L.kind==="thanks"){const p=C.preview(game,{type:"thanks"});levers+=optCard({title:"Volunteers' evening",sub:"€600",prev:p,buttons:doBtn({type:"thanks"},"Hold one")});}
    if(L.kind==="campaign")levers+=audienceLink();
    if(L.kind==="team"){const p=C.preview(game,{type:"team",team:L.team}),has=L.team==="women"&&game.world.ops.women.women;levers+=optCard({title:L.team==="women"?"Found a women's first team":"Add a girls' team",sub:L.team==="women"?"€2,500":"€400",prev:has?null:p,buttons:has?`<span class="small soft">Already playing.</span>`:doBtn({type:"team",team:L.team},L.team==="women"?"Found it":"Add a team")});}
  }
  // Buildings this department looks after.
  const A=Object.fromEntries(v.assets.map(a=>[a.key,a]));
  const bld=[...d.assets.map(key=>{const a=A[key];return `<button class="mini" data-open="${enc({kind:"asset",key,back:{kind:"dept",key:k}})}">${ICON[key]} <b>${esc(a.name)}</b><span class="small soft">${esc(a.now)}${a.project?" · 🔨":""}</span>${pips(a.level,a.max)}</button>`;}),
    ...(d.stands?v.stands.map(st=>`<button class="mini" data-open="${enc({kind:"stand",i:st.index,back:{kind:"dept",key:k}})}">🏟️ <b>${esc(st.name)} stand</b><span class="small soft">${st.seats} places · ${st.condition}%${st.project?" · 🔨":""}</span></button>`):[]),
    ...d.facilities.map(f=>{const F=v.facilities.find(y=>y.key===f);return F?`<button class="mini" data-open="${enc({kind:"facility",only:f,back:{kind:"dept",key:k}})}">🏋️ <b>${esc(F.name)}</b><span class="small soft">level ${F.level}${F.active?" · 🔨":""}</span></button>`:"";})].join("");
  const track=`<div class="track">${d.levels.map(L=>`<div class="${L.level<=d.level?"on":""} ${L.level===d.level?"now":""}"><i>${L.level}</i><span>${esc(L.label)}</span></div>`).join("")}</div>`;
  if(opt.bare)return `${sec("Decisions",levers)}${bld?sec("Buildings",`<div class="minis">${bld}</div>`):""}${sec("Staffing",track+`<p class="small soft">Now: ${esc(d.levels[d.level].label)}${d.hiring?" · hiring: starts in "+d.hiring.starts+" days":""}</p>`)}${d.recent.length?sec("Recently",d.recent.map(r=>`<div class="small soft">${esc(r.text)}</div>`).join("")):""}`;
  let extra="";
  if(k==="ground")extra=`<div class="card scene" style="margin-top:10px">${scene()}<div class="hint">Tap any building</div></div>`+sec("Ground grading for the next step up",v.grading.map(g=>`<div class="small">${g.ok?"✅":"⬜"} ${esc(g.label)}</div>`).join(""));
  if(k==="youth"&&x.players)extra=sec("Under-18s",`<table class="sq"><tr><th>Player</th><th>Pos</th><th class="n">Age</th><th class="n">Min</th><th class="n">Goals</th></tr>${x.players.map(p=>`<tr><td>${esc(p.name)}</td><td>${esc(p.pos)}</td><td class="n">${p.age}</td><td class="n">${p.minutes}</td><td class="n">${p.goals}</td></tr>`).join("")}</table>`);
  if(k==="scouting")extra=sec("Scouts",(x.scouts||[]).map(sc=>`<div class="small">🔭 <b>${esc(sc.name)}</b> · ${esc(sc.specialty)} · ${esc(sc.region)} · ${esc(sc.quality)}</div>`).join(""))+sec("Latest reports",(x.reports||[]).map(r=>`<div class="small">${fmt(r.date)} · ${esc(r.text)}</div>`).join("")||`<p class="small soft">No reports yet. The technical director assigns scouts when he looks for a player.</p>`);
  if(k==="commercial"&&x.sponsors)extra=sec("Sponsors",x.sponsors.map(sp=>`<div class="small">🤝 <b>${esc(sp.name)}</b> · ${sp.slot==="shirt"?"shirt":"partner"} · ${eur(sp.annual)} a year to ${sp.end}</div>`).join("")||`<p class="small soft">No sponsor contracts yet.</p>`);
  if(k==="members"&&x.trustLog){const vote=voteToday();extra=`<div class="card" style="text-align:center;margin-top:10px"><b style="font:800 40px 'Barlow Condensed'">${vote}%</b><div class="small">would vote for you at the AGM today (50% needed). Members' trust ${v.trust}/100.</div></div>`+sec("Why their trust moved",x.trustLog.map(t=>`<div class="small"><b style="color:${t.delta>=0?"var(--good)":"var(--bad)"}">${t.delta>0?"+":""}${t.delta}</b> ${esc(t.reason)}</div>`).join(""))+sec("What the club is becoming",`<b>${esc(x.identity.label)}</b><p class="small soft">You never choose this: it grows from what you do.</p>`)+(x.seasons.length?sec("Your seasons",x.seasons.map(s=>`<div class="small">${s.year}/${String(s.year+1).slice(2)} · ${s.rank}th · crowd ${s.attendance} · ${s.election?s.election.yes+"% at the AGM":""}</div>`).join("")):"");}
  if(k==="finance"&&x.money){const m=x.money,w=x.weekly;extra=sec("Money",`<div class="two"><div class="stat"><b>${eur(m.cash)}</b>in the bank</div><div class="stat"><b>${eur(m.committed)}</b>still to pay on works</div><div class="stat"><b>${eur(m.debt)}</b>debt</div><div class="stat"><b>${eur(m.restricted)}</b>restricted grant money</div></div>`)+sec("A normal week between matches",[["Pitch hire",w.rent],["Function room",w.hall],["Bar on weekday evenings",w.evening],["Girls' and women's subs",w.fees],["Council pitches",-w.pitchHire],["Upkeep",-w.upkeep],["Department staff",-w.wages]].map(([l,n])=>`<div class="row small"><span style="flex:1">${l}</span><b style="color:${n<0?"var(--bad)":"inherit"}">${eur(n)}</b></div>`).join("")+`<p class="small soft">Plus every home match. Player wages and league costs run through the engine.</p>`);}
  return `<div class="top">${avatar(k,46)}<div><h2 style="margin:0">${esc(d.name)}</h2><span class="small soft">${esc(d.does)}</span></div><button class="x" data-close aria-label="Close">✕</button></div>
    <div class="head"><b>${esc(d.head.name)}</b><span class="small soft">${esc(d.head.role)}${d.head.note?" · "+esc(d.head.note):""}${d.head.quality?" · "+esc(d.head.quality):""}</span><p class="small">${esc(d.doing)}</p></div>
    ${facts}${adv?sec("Needs attention",adv):""}${extra}${sec("Decisions",levers)}${bld?sec("Buildings",`<div class="minis">${bld}</div>`):""}${sec("Staffing",ladder)}
    ${d.recent.length?sec("Recently",d.recent.map(r=>`<div class="small soft">${esc(r.text)}</div>`).join("")):""}`;
}


function openFor(a){if(a.act?.type==="staffing")return {kind:"dept",key:a.act.dept,tab:"work"};if(a.act&&(a.act.type==="thanks"||a.act.type==="shares"||a.act.type==="policy"))return {kind:"action",act:a.act};if(a.sel?.startsWith("stand"))return {kind:"stand",i:+a.sel.slice(5)};if(a.sel)return {kind:"asset",key:a.sel};return {kind:"action",act:a.act};}

function optCard({title,sub,prev,buttons,cur}){return `<div class="opt ${cur?"cur":""}"><div class="row"><b style="flex:1">${esc(title)}</b>${sub?`<span class="small soft">${esc(sub)}</span>`:""}</div>${prev?chips(prev.chips):""}${prev?.payback?`<span class="badge">pays back in ${prev.payback} seasons</span> `:""}${prev?.note?`<div class="small" style="color:var(--bad)">${esc(prev.note)}</div>`:""}<div>${buttons||""}</div></div>`;}

const doBtn=(a,text,cls="",dis=false)=>`<button class="btn sm ${cls}" data-act="${enc(a)}" ${dis?"disabled":""}>${esc(text)}</button>`;

function zoneOf(pos){const z=v.ladder;if(!z)return "";if(z.direct&&pos<=z.direct)return "zup";if(z.playoff&&pos>=z.playoff[0]&&pos<=z.playoff[1])return "zpo";if(z.down&&pos>z.size-z.down)return "zdown";return "";}
function ladderCard(){const z=v.ladder;if(!z)return "";const tiers=[];for(let t=Math.max(1,z.tier-4);t<=z.tier+(z.down?1:0);t++)tiers.push(t);
  const msg=!z.played?"The season has not started.":z.rank<=z.direct?"In the promotion place.":z.playoff&&z.rank<=z.playoff[1]?"In the play-offs: "+z.toPromotion+" points off the title.":z.toPlayoff!=null?z.toPlayoff+" points off "+(z.playoff?"the play-offs":"promotion")+".":"";
  return `<div class="card ladder"><div class="lrungs">${tiers.map(t=>`<div class="lrung ${t===z.tier?"on":""}"><span>Tier ${t}</span>${t===z.tier?`<b>${esc(z.leagueName)}</b>`:t<z.tier?`<i>${z.tier-t} up</i>`:`<i>below</i>`}</div>`).join("")}</div>
    <p style="margin:8px 0 0"><b>${z.played?ordn(z.rank):"—"}</b> · ${esc(msg)}${z.down&&z.aboveDrop!=null&&z.played?` ${z.aboveDrop} points above the drop.`:""}</p>
    <div class="lkey small soft">${z.direct?`<span class="k zup"></span>promotion`:""}${z.playoff?` <span class="k zpo"></span>play-offs ${z.playoff[0]}–${z.playoff[1]}`:""}${z.down?` <span class="k zdown"></span>relegation`:""}</div></div>`;}
function league(){
  const mine=game.history.filter(h=>h.matches&&h.matches.length).flatMap(h=>h.matches.filter(m=>m.h===v.clubId||m.a===v.clubId).map(m=>({m,date:h.date}))).slice(-8).reverse();
  const name=id=>esc(game.world.clubs[id]?.name||"");
  return `<div class="cols"><div><h2>Results</h2>${mine.length?mine.map(({m,date})=>{const home=m.h===v.clubId,us=home?m.hg:m.ag,them=home?m.ag:m.hg,r=us>them?"W":us<them?"L":"D";return `<div class="card"><div class="row"><span class="pill ${r}">${r}</span><b style="flex:1">${name(m.h)} ${m.hg}–${m.ag} ${name(m.a)}</b><span class="small soft">${date?fmt(date):""}</span></div><div class="small soft" style="margin-top:4px">${m.league?"":"Friendly · "}${(m.goals||[]).map(g=>`⚽ ${g.minute}′ ${esc(g.player)}`).join(" · ")||"No goals"}</div></div>`;}).join(""):`<div class="card small soft">No matches yet. Pre-season starts soon.</div>`}</div>
    <div><h2>${esc(v.league)}</h2>${ladderCard()}<div class="card tbl"><table><tr><th>#</th><th>Club</th><th class="n">P</th><th class="n">GD</th><th class="n">Pts</th></tr>${v.table.map(r=>`<tr class="${r.me?"me":""} ${zoneOf(r.pos)}"><td>${r.pos}</td><td>${esc(r.name)}</td><td class="n">${r.p}</td><td class="n">${r.gd}</td><td class="n">${r.pts}</td></tr>`).join("")}</table></div>
    <p class="small soft">The board's football target: ${esc(v.objective)}. Missing it costs trust at the end of the season.</p>${honoursBoard()}</div></div>`;
}

// ---------------------------------------------------------------- the climb, the following and the chairman
const pol=()=>M_("pol",()=>C.politics(game));
const FAC_FACE={oldguard:{age:68},families:{age:36},young:{age:20},business:{age:52}};
const facFace=(k,size=40)=>Faces.face("faction:"+k,{size,age:FAC_FACE[k]?.age||40,role:k==="business"?"staff":"fan",kit:k==="business"?"#2b2f36":KIT,kit2:k==="business"?"#e8b931":"#fff",label:C.FACTIONS[k]?.name});
const moodCol=m=>m>=65?"#1f8a4c":m>=45?"#c9a227":"#c8402f";
function chairBadge(){const ch=pol().chair,pct=(ch.xp-ch.from)/Math.max(1,ch.to-ch.from)*100;
  return `<button class="chairb" data-open="${enc({kind:"chair"})}" aria-label="Chairman level ${ch.level}"><svg width="46" height="46" viewBox="0 0 46 46"><circle cx="23" cy="23" r="19" fill="none" stroke="#e6e3da" stroke-width="5"/><circle cx="23" cy="23" r="19" fill="none" stroke="#e8b931" stroke-width="5" stroke-dasharray="${(pct/100*119.4).toFixed(1)} 200" transform="rotate(-90 23 23)" stroke-linecap="round"/><text x="23" y="28" text-anchor="middle" font-size="16" font-weight="800" font-family="Barlow Condensed,system-ui" fill="#1c1a16">${ch.level}</text></svg><small>Chair lv</small></button>`;}
function climbCard(){const Y=pol().pyramid,L=Y.ladder;
  const gap=L.toPromotion===0?"In a promotion place":L.toPlayoff===0?"In the play-off places":L.toPlayoff!=null?L.toPlayoff+" pts off the play-offs":L.toPromotion!=null?L.toPromotion+" pts off promotion":"";
  return `<div class="card climb"><span class="kick dk">The climb</span><ol>${Y.rows.map(r=>`<li class="${r.me?"me":""} ${r.below?"below":""}"><span class="tn">${r.tier}</span><b>${esc(r.name)}</b>${r.me?`<em>${L.played?ordn(L.rank):"—"}${gap?" · "+esc(gap):""}</em>`:""}</li>`).join("")}</ol></div>`;}
function promiseCard(){const p=pol().promise;if(!p||p.key==="none")return p?`<div class="card promise none"><span class="kick dk">Season promise</span><b>No promise this season</b></div>`:"";const pr=p.progress||{};
  return `<div class="card promise ${pr.ok?"ok":""}"><span class="kick dk">Your promise to ${p.to.map(x=>esc(x.name)).join(" and ")}</span><div class="prw"><span class="pfaces">${p.to.map(x=>facFace(x.key,34)).join("")}</span><b>${esc(p.text)}</b></div>
    <div class="pbar"><i style="width:${pr.pct||0}%;background:${pr.ok?"#1f8a4c":"#c9a227"}"></i></div><small>${esc(pr.now||"")} · judged at the AGM${p.broken?" · <b style='color:var(--bad)'>broken</b>":""}</small>
    ${pr.rows?.length?`<details><summary style="padding:14px 0;cursor:pointer">Who counted? · ${pr.rows.length}</summary>
    <small>First qualifying league appearance. Players still count after a transfer.</small>
    ${pr.rows.map(r=>`<p><b>${esc(r.name)}</b><br><small>${fmt(r.date)} · vs ${esc(r.opp)} · ${r.minutes} min</small></p>`).join("")}</details>`:""}</div>`;}
function followingCard(){const Q=pol();
  return `<div class="card following"><div class="row" style="justify-content:space-between"><span class="kick dk">The following</span><span class="small">AGM today: <b style="color:${Q.vote.yes>=50?"var(--good)":"var(--bad)"}">${Q.vote.yes}% yes</b></span></div>
    ${Q.alliance?`<div class="small" style="margin:8px 0"><b>${esc(Q.alliance.headline)}</b><br>${esc(Q.alliance.detail)}${Q.alliance.stage==="trial"&&!Q.alliance.closed?` · <b>${Math.max(0,Q.alliance.until-v.day)} days left</b>`:""}<br>${Q.vote.rows.filter(r=>r.swing).map(r=>esc(r.name)+" "+(r.swing>0?"+":"")+r.swing+" pts").join(" · ")}</div>`:""}
    <div class="facs">${Q.factions.map(f=>`<div class="fac ${f.promised?"prom":""}">${facFace(f.key,46)}<b>${esc(f.short)}</b><small>${f.share}% of the vote</small><div class="mbar2"><i style="width:${f.mood}%;background:${moodCol(f.mood)}"></i></div><small class="fwhy">${f.why[0]?(f.why[0].n>0?"▲ ":"▼ ")+esc(f.why[0].text):esc(f.wants)}</small></div>`).join("")}</div></div>`;}
function chairSheet(){const Q=pol(),ch=Q.chair,pct=(ch.xp-ch.from)/Math.max(1,ch.to-ch.from)*100;
  return `<div class="top"><div><span class="small soft">Elected by the members</span><h2 style="margin:2px 0 0">You, the chairman</h2></div><button class="x" data-close aria-label="Close">✕</button></div>
    <div class="card"><div class="row"><b style="font:800 34px 'Barlow Condensed'">Level ${ch.level}</b><span class="small soft" style="margin-left:auto">${ch.xp} XP · next level at ${ch.to}</span></div><div class="pbar"><i style="width:${pct}%;background:#e8b931"></i></div>
    </div>${traitsBlock()}
    <h3 class="sh">How you earn XP</h3><div class="card small">Only from outcomes: a promise kept (100), promotion (200), beating the board's target (50), re-election (30, or 50 with 70% or more), a faction won over (25), a kid's league debut (15), a club record crowd after your first season (10).</div>
    <h3 class="sh">What you earned</h3><div class="card">${ch.log.length?ch.log.map(x=>`<div class="xpl"><b>+${x.xp}</b><span>${esc(x.text)}</span><small>${fmt(x.date)}</small></div>`).join(""):`<p class="small soft">Nothing yet.</p>`}</div>
    <h3 class="sh">Promises</h3><div class="card">${Q.history.length?Q.history.map(p=>`<div class="xpl"><b>${p.met?"✔":"✘"}</b><span>${p.year}/${String(p.year+1).slice(2)}: ${esc(p.text)}</span></div>`).join(""):`<p class="small soft">No promise judged yet.</p>`}</div>
    <h3 class="sh">What each faction sees</h3>${Q.factions.map(f=>`<div class="card fsee">${facFace(f.key,40)}<div><b>${esc(f.name)}</b> <small>${f.mood}/100 · ${f.share}% of the vote</small><ul>${f.why.map(w=>`<li class="${w.n>0?"g":"b"}">${w.n>0?"+":""}${w.n} ${esc(w.text)}</li>`).join("")||"<li>Nothing stands out</li>"}</ul><small class="soft">Wants: ${esc(f.wants)}</small></div></div>`).join("")}`;}
// ---------------------------------------------------------------- home: the compact club screen
const ID_ICON={community:"🏘️",commercial:"💷",football:"⚽",prudence:"🏦",benefactor:"🎩"};
function identityCard(){const I=C.identity(game),T=I.tallies||{},max=Math.max(1,...Object.values(T));
  return `<div class="idcard">${crest(v.club,52,true)}<div class="idt"><span class="kick">Who we are becoming</span><b>${esc(I.label)}</b>${I.key?"":`<small class="soft" style="font-size:11px;display:block">Your choices decide it.</small>`}
    <div class="idbars">${Object.entries(T).map(([k,n])=>`<span title="${esc(k)}">${ID_ICON[k]||"•"}<i><em style="width:${n/max*100}%"></em></i></span>`).join("")}</div></div>
    ${chairBadge()}<div class="idrank"><b>${(v.table.find(r=>r.me)?.p)?ordn(v.rank):"—"}</b><small>${esc(v.league)}</small></div></div>`;}
function nextMini(){const N=mweek().next;if(!N)return "";
  return `<button class="nextmini" data-tab="match"><span class="kick dk">${N.friendly?"Friendly":"Next match"} · ${N.days===0?"today":N.days===1?"tomorrow":"in "+N.days+" days"}</span>
    <div class="nmrow">${crest(N.opponent,34)}<div><b>${N.home?"":"at "}${esc(N.opponent)}</b><small>${N.oppRank?ordn(N.oppRank)+" · ":""}${formPills(N.oppForm)}</small></div>${N.danger?`<div class="nmd">${oface(N.danger,34)}<small>${esc(N.danger.name.split(" ").slice(-1)[0])}<br>${N.danger.goals} goals</small></div>`:""}<span class="go">›</span></div></button>`;}
function chipFor(x){const op=x.dossier?{kind:"case",id:x.id}:x.mandates?{kind:"mandates"}:x.planner?{kind:"budget"}:x.meeting?{kind:"meeting"}:null;if(!op)return null;
  const ic=x.dossier?(KIND_ICON[x.dossier.kind]||"📁"):x.mandates?"📜":x.planner?"📊":"🗓️",t=x.mandates?"Mandates for the season":x.planner?"Budget plan":x.meeting?"Monthly meeting":x.title;
  return `<button class="dchip" style="--dc:${DCOL[x.dept]||DCOL.club}" data-open="${enc(op)}"><span>${ic}</span><b>${esc(t)}</b>${x.days!=null?`<em>${x.days<=0?"today":x.days+"d"}</em>`:""}</button>`;}
function deptGrid(){const {depts}=P();
  return `<div class="igrid">${depts.map(d=>`<button class="itile ${d.status}" data-dept="${d.key}" style="--dc:${DCOL[d.key]}">${avatar(d.key,40)}<small>${esc(d.name.replace(/^(The |Women and girls)$/,"Women"))}</small>${d.status!=="ok"?`<i class="st ${d.status}">!</i>`:""}</button>`).join("")}</div>`;}
function digest(){const ib=P().inbox,ROUTINE=/scheduled payroll and operating settlement|summer progress review/i,
  f=ib.feed.filter(x=>!ROUTINE.test(x.title)&&x.kind!=="match").slice(0,5);
  return `<div class="card digestc">${f.map(x=>`<div class="dg ${x.unread?"unread":""}">${avatar(C.DEPTS[x.dept]?x.dept:"club",26)}<span><b>${esc(x.title)}</b><small>${esc(x.from)} · ${fmt(x.date)}</small></span></div>`).join("")||`<p class="small soft">Quiet week.</p>`}
    <button class="linkb" data-tab="inbox" data-view="reports">All reports ›</button></div>`;}
const week=()=>C.weekState(game);
const roomLink=(key,title)=>`<button data-open="${enc({kind:"dept",key:"technical",tab:key})}">${title} ›</button>`;
function advanceWeek(command,value){
  if(busy)return;
  busy=true;
  try{
    C.chairStep(game,command,value);
    sheet=null;tab="club";window.scrollTo(0,0);
    refresh();save();
  }catch(e){toast(e.message);console.error(e);}
  finally{busy=false;}
}
function capitalControls(){
  if(!C.capital||!game.world.ops.projects.length)return "";
  const b=C.capital(game);
  if(!b.rows.length)return "";
  return `<details id="capital"><summary style="padding:14px 0"><b>Ground or squad? · ${eur(b.available)} available</b><br>Protected from recruitment · ${eur(b.protected)}</summary>
  <p>Recruitment headroom after reserves. Wage and deal limits still apply. Payroll and other bills can still use cash.</p>
  ${b.rows.map(p=>`<div style="border-top:1px solid #8886;padding:12px 0"><b>${esc(p.name)} · ${eur(p.remaining)} left</b>
  <p>${p.left} work days · ${eur(p.daily)} a day${p.paused?" · waiting for cash":""}</p>
  ${[["protect","Fund first","Pay first each day. Keep the unpaid balance out of recruitment."],["daily","Pay as you go","Keep building. The TD can use the same money."],["hold","Suspend work","Stop payments and delay opening. Loan costs continue."]].map(([mode,title,hint])=>{
    const selected=p.mode===mode;
    return `<button class="wkAlt" style="display:block;text-align:left;width:100%;min-height:52px;white-space:normal;padding:10px;margin:5px 0;opacity:1;${selected?"border:2px solid currentColor":""}" ${selected?"disabled":`data-act="${enc({type:"capital",id:p.id,mode})}"`}><b>${selected?"✓ ":""}${title}</b><br>${hint}</button>`;
  }).join("")}</div>`).join("")}</details>`;
}
function groundChoice(){
  if(!C.groundPlan)return "";
  const {att,short,cash,floor,choices,plan:p,build}=C.groundPlan(game);
  const terms="Serve at least 90% of the crowd at two of the first three home games after opening. Your backers will judge the result.";
  const action=(a,t)=>`<button class="wkGo" style="min-height:48px;width:100%;white-space:normal" data-act="${enc(a)}">${esc(t)}</button>`;
  if(choices.length)return `<details id="groundWorks"><summary style="padding:14px 0"><b>Matchday improvements ›</b><br>Where should we invest? · ${att} expected</summary>
  <p>One public commitment this season. ${terms} You can also keep the cash for the squad.</p>
  <p>Cash ${eur(cash)} · Reserve ${eur(floor)} · ${short?short+" more helpers needed":"Enough volunteers"} at this crowd.</p>
  ${choices.map(q=>`<details><summary style="padding:14px 0"><b>${esc(q.name)} · ${eur(q.cost)}</b><br>${esc(q.group)} · ${q.before} → ${q.after} places</summary>
  <p>${q.asset==="kiosk"?"Families want food before the second half.":q.asset==="bar"?"Local traders want more sales on matchdays.":"Long queues outside the gates are costing us goodwill. An extra gate needs another steward."}</p>
  <p>${q.days} days · ${eur(q.cost/q.days)} per day. Cash after cost alone ${eur(cash-q.cost)}${cash-q.cost<floor?" · below reserve":""}. Work can stall if cash runs out.</p>
  <p>${q.served<q.required?"Below target with current staffing.":"On target with current staffing."}</p>
  <button class="wkGo" data-open="${enc({kind:"asset",key:q.asset})}">Compare funding &amp; pledge ›</button></details>`).join("")}</details>`;
  if(!p)return "";
  const last=p.results.at(-1),hits=p.results.filter(x=>x.ok).length;
  return `<details id="groundWorks"><summary style="padding:14px 0"><b>${esc(p.name)} · ${build?(build.status==="held"?"On hold":build.status==="paused"?"Work halted":build.left+" days left"):p.done?(p.met?"Pledge kept":"Pledge missed"):hits+"/2 targets met"}</b><br>${esc(p.group)} · ${last?last.served+" of "+last.att+" covered last time":"Awaiting first crowd"}</summary>
  <p>${p.done?(p.met?"Members cite your work in support of you.":"Your backers now count the queues against you."):terms}</p>
  ${p.results.map(x=>`<p>${fmt(x.date)} · ${x.served}/${x.att} · ${x.ok?"Met":"Missed"} · crew ${eur(x.paid)}</p>`).join("")}
  ${p.done?"":`<p>${3-p.results.length} games left. At ${att} fans we are ${short} helpers short. Relief staff cover up to four vacancies at €75 each per home game until review. They cannot expand capacity.</p>
  ${action({type:"ground-crew",on:!p.crew,id:p.id},p.crew?"Cancel paid cover":"Book cover · up to €300 per game")}`}</details>`;
}
let editionsOpen=false,minutesOpen=false,reportMode=false,matchMode="next",clubMode="rooms";
function routeBar(key,current,links){
 return `<div class="routeBar">${links.map(([id,label])=>`<button data-tab="${key}" data-view="${id}" aria-pressed="${id===current}">${esc(label)}</button>`).join("")}</div>`;
}
function weeklyArchive(){
 const editions=week().editions||[];
 return `<div class="weekBoard"><h2>Weekly editions</h2>${editions.map(e=>`<section><small>${fmt(e.day)} · Cash ${eur(e.cash)} · Vote ${e.vote} pts</small><h2>${esc(e.scores.join(" · ")||"Club review")}</h2>${e.stories.map(t=>`<p>${esc(t)}</p>`).join("")}</section>`).join("")||"<p>Your first review arrives on Sunday.</p>"}</div>`;
}
function worldTabs(active){
 return `<div class="routeBar worldTabs">${[["league","Table"],["next","Fixture"],["report","Report"],["paper","News"]].map(([id,label])=>`<button data-tab="${id==="league"?"league":"match"}" data-view="${id}" aria-pressed="${active===id}">${label}</button>`).join("")}</div>`;
}
function worldTable(){return worldTabs("league")+planLink("Division scouting","Inspect rival investment and new arrivals","rivals")+league();}
function directory(rows){
 return `<div class="directory">${rows.map(([key,tab,label])=>{
 const d=P().depts.find(x=>x.key===key);
 const pending=P().inbox.needs.filter(x=>x.dept===key).length;
 const detail=({ground:v.usable+" usable",forecast:eur(v.money.cash),vote:voteToday()+"% re-election",support:v.members+" members",rota:v.volunteers.count+" volunteers",hunt:tab==="hunt"?eur(M_("week",()=>C.weekReport(game)).T.wages.room)+"/wk room":""})[tab];
 return `<button data-open="${enc({kind:"dept",key,tab})}"><span aria-hidden="true">${sface(d.head.name,key,38)}</span><span>${esc(label)}<small>${esc(d.head.name)}</small></span><em>${pending?pending+" pending":detail||""}</em><b aria-hidden="true">›</b></button>`;
 }).join("")}</div>`;
}
function panorama(kind,label,heading){
 return `<div class="panorama ${kind}"><small>${esc(label)}</small><h2>${esc(heading)}</h2></div>`;
}
// Project the four stands and the eight facility plots onto the same pitch.
function campus(){
 const xy=(x,y,z=0)=>[220+(x-y)*1.55,130+(x+y)*.73-z];
 const points=(a,z)=>a.map(([x,y])=>xy(x,y,z).join(",")).join(" ");
 const face=(pts,fill)=>`<polygon points="${pts}" fill="${fill}"/>`;
 const rect=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
 const tile=(x,y,w,h,col,z=0)=>face(points(rect(x,y,w,h),z),col);
 function box(x,y,w,h,z,top,side="#8d998c",front="#d7d4bd"){
   const p=rect(x,y,w,h),wall=(i,j,col)=>face([xy(...p[i]),xy(...p[j]),xy(...p[j],z),xy(...p[i],z)].join(" "),col);
   return tile(x+2,y+3,w,h,"#203f3670")+wall(1,2,side)+wall(2,3,front)+tile(x,y,w,h,top,z);
 }
 const touch=(link,body)=>`<g data-open="${enc(link)}" style="cursor:pointer">${body}</g>`;
 const trees=Array.from({length:44},(_,i)=>{
   const [x,y]=xy(i<22?-99+i*9:-100+(i%3)*3,i<22?-77+(i%3)*3:-68+(i-22)*6);
   return `<g transform="translate(${x} ${y})"><ellipse rx="7" ry="3" fill="#23463380"/><path d="M0 0v-8" stroke="#665037" stroke-width="2"/><circle cy="-8" r="6" fill="#155239"/><circle cx="-2" cy="-10" r="4" fill="#428051"/></g>`;
 }).join("");
 const stand=(i)=>{
  const s=v.stands[i];if(!s)return "";
  const deep=Math.min(22,7+Math.round(Math.sqrt(s.seats)/5)),z=Math.min(18,4+Math.round(Math.sqrt(s.seats)/6));
  const pos=(d,l)=>[[-54,-38-d-l,108,l],[57+d,-33,l,66],[-54,38+d,108,l],[-57-d-l,-33,l,66]][i];
  let art=box(...pos(0,deep),z,"#c6cfc2","#566f68","#a6b8b3");
  for(let j=0;j<deep-1;j+=2)art+=tile(...pos(j,1.4),s.project?"#ca8a2c":s.condition<50?"#947763":j===4?"#fff5d5":"#167457",z);
  if(s.roof)art+=box(...pos(2,deep-1),z+4,"#e1e6dc","#778c87","#acbab7");
  if(s.project)art+=box(...pos(1,2),z+5,"#ffd359");
  return touch({kind:"stand",i},art);
 };
 const building=(f,i)=>{
  const [x,y]=[[-84,-58],[-84,-28],[-84,2],[-84,32],[72,-56],[72,-26],[72,4],[72,34]][i];
  const n=f.level,h=6+3*n;
  let art=tile(x,y,16,22,"#c2cd9e")+tile(x+1,y+1,14,20,"#77a16d");
  if(n||f.active){
    art+=box(x+1,y+2,14,17,h,f.active?"#f6ac44":i<4?"#236455":"#3e5764");
    for(let j=0;j<n;j++)art+=tile(x+2,y+3+j*3,12,1,"#c2e1d3",h);
  }
  return `<g data-tab="plan" data-view="invest" data-plot="${f.key}" style="cursor:pointer">${art}</g>`;
 };
 const svg=`<svg viewBox="0 0 440 262" width="100%" aria-label="Stadium and facility plots">
 <rect width="440" height="262" fill="#588859"/>
 ${tile(-98,-70,196,140,"#779b61")}${tile(-69,-67,138,134,"#c2bda6")}${tile(-64,-62,128,124,"#778180")}
 ${trees}${v.facilities.slice(0,4).map(building).join("")}${stand(3)}${stand(0)}
 <g transform="matrix(1.55 .73 -1.55 .73 220 130)" data-open="${enc({kind:"asset",key:"pitch"})}">
 <rect x="-56" y="-37" width="112" height="74" fill="#278359"/>
 ${Array.from({length:6},(_,i)=>`<rect x="${-54+i*18}" y="-35" width="9" height="70" fill="#3d9f61"/>`).join("")}
 <g fill="none" stroke="#eaf3d8" stroke-width=".85"><rect x="-52" y="-33" width="104" height="66"/><circle r="9"/><path d="M0 -33V33M-52 -19h16v38h-16M52 -19H36v38h16M-52 -9h6v18h-6M52 -9h-6v18h6"/></g></g>
 ${stand(1)}${stand(2)}${v.facilities.slice(4).map((f,i)=>building(f,i+4)).join("")}
 ${[[-55,-38],[55,-38],[-55,38],[55,38]].map(([u,w])=>{const [x,y]=xy(u,w);return `<path d="M${x} ${y}v-30" stroke="#43564c" stroke-width="2"/><rect x="${x-6}" y="${y-34}" width="12" height="5" fill="#fff7cd" stroke="#455753"/>`}).join("")}
 </svg>`;
 return `<div class="estateMap campus"><div><b>${v.usable} usable / ${v.capacity}</b><small>${v.estate.land-v.estate.committed} free plots</small></div>${svg}</div>
 <div class="stands4">${v.stands.map(s=>`<button data-open="${enc({kind:"stand",i:s.index})}"><b>${esc(s.name)} · ${s.seats} ›</b><small>${s.project?s.project.remaining+" wk left":s.condition+"% · "+(s.roof?"Covered":"Open")}</small></button>`).join("")}</div>
 <div class="groundLinks"><button data-dept="ground">Ground plan ›</button><button data-open="${enc({kind:"land"})}">Land ›</button><button data-dept="youth">Academy ›</button></div>`;
}
function plots(){
 return `<div class="plots">${v.facilities.map(f=>`<button data-tab="plan" data-view="invest" data-plot="${f.key}">${plotArt(f)}<b>${esc(f.name)} ›</b><small>Lv ${f.level} · ${f.active?f.active.remaining+" wk left":f.level>=5?"Complete":esc(f.quote.prerequisite||eur(f.quote.cost))}</small></button>`).join("")}</div>`;
}
const money2=n=>"€"+Number(n).toFixed(2);
const plus=n=>(n>0?"+":"")+n;
const changeMoney=n=>(n>0?"+":"")+eur(n);
const venueLink=(key,t)=>enc({kind:"dept",key,tab:t});
function homeFixture(N,title){
 if(!N)return panorama("crowd","Chairman’s office",title);
 const price=v.ticketing.options.find(x=>x.key===v.ticketing.current);
 return `<button class="panorama crowd gameTicket" data-tab="match" data-view="next">
 <small>${esc(title)} · ${N.home?"Home":"Away"} · ${N.friendly?"Friendly":"League"}</small>
 <span class="versus">${crest(N.opponent,43)}<b>${esc(N.opponent)}</b><i>›</i></span>
 <span>${fmt(N.date)}${N.home&&!N.friendly?" · "+N.crowd+" expected · "+money2(price.price):N.oppForm.length?" · Form "+N.oppForm.join(" "):" · Match preview"}</span></button>`;
}
function localTable(){
 const ix=v.table.findIndex(r=>r.me),at=Math.max(0,Math.min(ix-1,v.table.length-3));
 if(ix<0||!v.table[ix].p)return `<button class="race goalLine" data-tab="league"><b>${esc(v.league)} ›</b><span>${esc(v.objective||"See the opening table")}</span></button>`;
 return `<button class="race" data-tab="league"><span><b>${esc(v.league)} ›</b><i>P</i><i>GD</i><i>Pts</i></span>
 ${v.table.slice(at,at+3).map(r=>`<span class="${r.me?"mine":""}"><b>${r.pos}　${esc(r.name)}</b><i>${r.p}</i><i>${plus(r.gd)}</i><i>${r.pts}</i></span>`).join("")}</button>`;
}
function footballDesk(){
 const T=C.weekReport(game).T, coach=T.coach, players=wall(),a=C.academyRead(game),roster=game.world.clubs[v.clubId].players;
 const trained=roster.filter(p=>p.academyClub===v.clubId).length;
 const r=C.directorReport(game),m=C.strategyDesk(game).current;
 return `<div class="footHQ"><div class="pair">
 ${[[coach?.name||"Caretaker","Coach",`data-open="${venueLink("firstteam","coach")}"`,m?(m.coachAligned?"Fits strategy":"Style differs"):coach?.style||"Review team","firstteam"],[T.td.name,"Meet the director", 'data-tab="football"',r.joined+" in · "+r.left+" out","technical"]].map(([n,h,route,line,key])=>`<button ${route}>${sface(n,key,52)}<span><small>${h} ›</small><b>${esc(n)}</b><em>${esc(line)}</em></span></button>`).join("")}</div>
 <button class="wageLine" data-tab="plan" data-view="outlook"><span>${players.length} players · ${eur(r.amount)}/wk</span><b>${eur(r.room)} free ›</b><progress value="${r.amount}" max="${Math.max(1,r.amount+r.room)}"></progress></button>
 <button class="youthLine" data-open="${venueLink("youth","academy")}"><b>Academy · level ${v.facilities.find(f=>f.key==="academy")?.level||0} ›</b><small>${a?.players.length||0} prospects · ${trained} graduates in squad</small></button></div>`;
}
function matchLens(list,played){
 const s=game.world,c=s.clubs[v.clubId],opening=s.ops.gov.football?.roster||[];
 const academy=new Set(c.players.filter(p=>p.academyClub===c.id).map(p=>p.id));
 const arrivals=new Set(c.players.filter(p=>!opening.includes(p.id)).map(p=>p.id));
 const count=set=>list.reduce((n,p)=>n+(set.has(p.id)?played?p.minutes:1:0),0);
 if(!list.length)return "";
 const unit=played?" min":"";
 const reserves=played?[]:c.players.filter(p=>!list.some(x=>x.id===p.id)&&!(p.injury>0||p.ban>0)).sort((a,b)=>b.wage-a.wage);
 return `<div class="matchLens"><small>${played?"Actual minutes":"Likely XI"} · ${esc(c.coach?.name||"Caretaker")}</small>
 <div><button data-open="${venueLink("youth","academy")}">Academy <b>${count(academy)}${unit} ›</b></button>
 <button data-tab="football">Arrivals <b>${count(arrivals)}${unit} ›</b></button></div>
 ${reserves.length?`<button data-player="${enc(reserves[0].id)}">Outside the XI · ${esc(reserves[0].name)} · ${eur(reserves[0].wage)}/wk ›</button>`:""}</div>`;
}
let ticketChoice=null;
function accounts(){
 const d=M_("priceSheet",()=>C.ticketDesk(game)),now=d.rows.find(x=>x.key===d.current),r=d.rows.find(x=>x.key===ticketChoice)||now;
 const row=(label,a,b)=>`<div class="shift"><span>${label}</span><span>${a}</span><b>${b}</b></div>`;
 return `<div class="weekBoard moneyDesk">${panorama("crowd","Finance · "+d.home+" home league games left","Ticket office")}
 <div class="planBody">
 <div class="cashStrip"><button data-dept="finance">Bank balance<b>${eur(v.money.cash)} ›</b></button><button data-tab="plan" data-view="outlook">Season end<b>${eur(d.end)} ›</b></button></div>
 <h3>Compare admission prices</h3>
 <div class="priceSet">${d.rows.map(x=>`<button data-price="${x.key}" aria-pressed="${x.key===r.key}"><small>${esc(x.name)}</small><b>${money2(x.price)}</b>${x.key===d.current?"In force":"Preview"}</button>`).join("")}</div>
 ${row("Per game","Today","Preview")}${row("Crowd",now.crowd,r.crowd)}${row("Counter cover",now.cover+"%",r.cover+"%")}${row("Helpers short",now.short,r.short)}
 ${row("Run-in","Today","Preview")}${row("Ticket sales",eur(now.gate),eur(r.gate))}${row("Trading net",eur(now.trade),eur(r.trade))}${row("Cash at close",eur(d.end),eur(r.estimate))}
 <p>Estimated change <b>${changeMoney(r.delta)}</b> · supporters’ mood ${plus(r.sentimentChange)} pts. ${r.early?"Includes projected season ticket sales.":"Existing season tickets stay fixed."}</p>
 ${d.pledge&&r.key!=="accessible"?'<p class="warn">This price conflicts with your promise to members.</p>':""}
 ${d.locked?"<p>Prices locked for this season.</p>":d.current!==r.key?`<button class="commit" data-act="${enc({type:"mandate",dept:"commercial",key:"tickets",value:r.key})}">Set admission to ${money2(r.price)} ›</button>`:""}
 <p>Forecast uses projected demand and current staffing. Trading includes food, drinks, shop, programmes and running costs.</p>
 <button data-open="${venueLink("commercial","work")}">Review service & queues ›</button><button data-open="${venueLink("commercial","sponsors")}">Sponsor contracts ›</button>
 <button data-tab="plan" data-view="outlook">Three-season budget ›</button></div></div>`;
}
function footballPolicy(){
 const r=C.directorReport(game),choices=[["flat","Hold payroll","Only replace wages freed by departures."],["half","Split the difference","Use half the wage room available at the start."],["full","Back the director","Use the full live allowance for transfers and renewals."]];
 return `<div class="outlets tdPolicy"><header>Squad mandate · ${eur(r.amount)}/wk</header>
 <p>The director handles signings, loans and renewals. Finance can tighten any limit. ${game.world.ops.development?.through>v.year?"Policy through "+game.world.ops.development.through+"/"+String(game.world.ops.development.through+1).slice(-2):"Resets next season."}</p>
 <div class="retailStats"><span>In / out<b>${r.joined} / ${r.left}</b></span><span>Renewed<b>${r.retained}</b></span><span>Room per week<b>${eur(r.room)}</b></span></div>
 ${r.risk?`<p><b>At risk · ${esc(r.lines.join(" · "))}</b><br>${r.blocked} beyond budget · ${r.risk-r.blocked} seeking a move</p>`:""}
 ${choices.map(([value,label,detail])=>`<button aria-pressed="${r.mode===value}" ${r.mode===value?"disabled":'data-act="'+enc({type:"mandate",dept:"technical",key:"payroll",value})+'"'}><b>${r.mode===value?"✓ ":""}${label} · ${r.caps[value]==null?"Finance limit":eur(r.caps[value])+"/wk"}</b><small>${detail}</small></button>`).join("")}
 ${r.last?`<p><b>Last review · ${fmt(r.last.date)}</b><br>${esc(r.last.text)}</p>`:""}</div>`;
}
function footballHub(){
 return `<div class="weekBoard">${panorama("training","Football","First team")}${footballDesk()}
 ${directory([["technical","squad","Squad"],["technical","hunt","Transfers"],["scouting","network","Scouting"],["technical","contracts","Contracts"],["firstteam","coach","Head coach"],["youth","academy","Academy"],["medical","room","Medical"],["women","teams","Women & girls"]])}</div>`;
}
function weekDecision(x,required){
 const dest=x.dossier?{kind:"case",id:x.id}:x.planner?{kind:"budget"}:x.mandates?{kind:"mandates"}:x.meeting?{kind:"meeting"}:null;
 if(!dest)return needCard(x);
 const due=x.days==null?"":x.days<=0?" · Today":" · "+x.days+"d left";
 return `<button class="decisionRow" data-open="${enc(dest)}"><span class="asker" aria-hidden="true">${sface(x.from?.split(",")[0]||"Board",x.dept||"club",68)}</span><small>${required?"Decision required":"For your review"}${due}</small><b>${esc(x.title)}</b><span>${esc(x.from||"Board")}</span><strong>${x.planner?"Review budget":x.mandates?"Set mandates":x.meeting?"Join meeting":"Review options"} ›</strong></button>`;
}
function agenda(w,N,needs,stop){
 const d=new Date(v.date+"T12:00:00Z"),start=d.getUTCDate()-((d.getUTCDay()+6)%7);
 const dates=Array.from({length:7},(_,i)=>{
   const date=new Date(d);date.setUTCDate(start+i);
   const iso=date.toISOString().slice(0,10);
   const gap=Math.round((date-d)/86400000);
   const due=needs.filter(x=>x.days!=null&&x.days===gap).length;
   const planned=game.world.ops.hiring.some(h=>h.starts===game.world.ops.day+gap)||game.world.ops.projects.some(p=>p.status==="building"&&p.left===gap);
   return `<button data-open="${enc({kind:"diary",date:iso})}" aria-label="${fmt(iso)}${N?.date===iso?" match":""}${due?" · "+due+" due":""}"><span class="${iso===v.date?"todayDate":""}">${["Mo","Tu","We","Th","Fr","Sa","Su"][i]}<b>${date.getUTCDate()}</b><i>${N?.date===iso?(due?"⚑ +"+due:"Match"):due?due+" due":planned?"Due":i===6?"Review":""}</i></span></button>`;
 }).join("");
 
 return `<div class="agenda"><div class="dates">${dates}</div></div>`;
}
const plan=()=>M_("capitalPlan",()=>C.developmentPlan(game,true));
function planLink(title,detail,view="invest"){
 return `<button class="nextMove" data-tab="plan" data-view="${view}"><span><b>${esc(title)}</b><small>${esc(detail)}</small></span><strong>›</strong></button>`;
}
function projectStatus(x,p){
 if(x.cancelled)return "Reserve released · "+x.cancelled;
 if(x.review)return "Reviewed · "+(x.verdict?.evidence||x.review.date);
 if(x.opened)return "Open · "+x.points+" pts / "+x.games+" games · review in "+Math.max(0,56-v.day+x.opened.day)+"d";
 if(x.started)return "Building · "+(v.facilities.find(f=>f.key===x.key)?.active?.remaining??0)+" football weeks left";
 return p.blocker;
}
function planLead(){
 const p=plan(),x=p.d.orders.find(x=>x.review&&v.day-x.review.day<7)||p.d.order||p.active[0];
 if(x)return planLink(x.name,projectStatus(x,p),x.review?"legacy":"invest");
 const c=C.strategyDesk(game).current;
 if(!c||c.completed)return planLink(c?"Review your three seasons":"Set club direction",eur(p.room)+" safe to invest · compare six approaches","aim");
 const t=c.targets.find(x=>x.actual<x.target)||c.targets[0],val=n=>t.unit==="€"?eur(n):n+t.unit;
 return planLink(c.name,t.label+" · "+val(t.actual)+" / "+val(t.target),"aim");
}
function timeline(){
 const p=plan(),a=p.d.start,b=p.now;
 const lines=(a,b)=>[["Cash",eur(a.cash),eur(b.cash)],["Wages / wk",eur(a.payroll),eur(b.payroll)],["Sponsors / yr",eur(a.sponsor),eur(b.sponsor)],["Supporters",a.fans,b.fans],["Members",a.members,b.members],["Vote estimate",a.vote+"%",b.vote+"%"],["Seats",a.seats,b.seats]].map(row=>`<div class="shift">${row.map(v=>`<span>${esc(v)}</span>`).join("")}</div>`).join("");
 return `<div class="planBody"><h3>Under your chairmanship</h3><div class="shift"><b>Since ${a.date}</b><b>Then</b><b>Now</b></div>${lines(a,b)}
 <p>${p.change.through} of the original ${a.cohort.length} prospects now in the squad · ${p.change.improved} still at the academy have improved.</p>
 <details><summary>First academy group · ${a.cohort.length}</summary>${p.change.group.map(x=>{
 const player=game.world.clubs[v.clubId].players.find(q=>q.id===x.id);
 return `<div class="target"><span>${esc(x.name)}</span><b>${player?"Senior · "+player.rating:x.delta==null?"Left group":x.rating+" → "+(x.rating+x.delta)}</b></div>`;
 }).join("")}<button data-dept="youth">Open academy ›</button></details>
 <details><summary>Facilities since appointment</summary>${v.facilities.map(x=>`<div class="target"><span>${esc(x.name)}</span><b>${a.levels[x.key]||0} → ${x.level}</b></div>`).join("")}</details>
 ${p.d.orders.map(x=>`<article><small>${x.before.date} · ${x.paid==null?"Limit":"Paid"} ${eur(x.paid??x.limit)}</small><h3>${esc(x.name)}</h3><p>${esc(projectStatus(x,p))}</p>${fundingRecord(x)}
 ${x.verdict?`<p><b>${esc(x.group)} · ${x.verdict.met==null?"No verdict":x.verdict.met?"Target met":"Target missed"}</b><br>${esc(x.verdict.goal)}. ${esc(x.verdict.evidence)}.</p><button data-open="${enc({kind:"dept",key:"members",tab:"vote"})}">Member reaction ›</button>`:""}
 ${x.review?`<div class="shift"><b>Observation</b><b>Order</b><b>Review</b></div>${lines(x.before,x.review)}<p>${x.change.joined} in · ${x.change.left} out · ${x.change.through} from the original academy group in the squad. Other changes also affect these figures.</p>`:""}</article>`).join("")}
 ${v.seasons.map(y=>{const f=p.d.seasons.find(x=>x.year===y.year);return `<article><small>${y.year} / ${y.year+1} · ${esc(y.league)}</small><h3>#${y.rank} · ${esc(y.identity)}</h3><p>${y.attendance} average gate · ${eur(y.cash)} cash · ${y.election?y.election.yes+"% at AGM":"No election"}</p>${f?`<p>${eur(f.sponsor)} sponsors · ${eur(f.payroll)}/wk wages · ${f.seats} seats</p>`:""}</article>`}).join("")}
 <button data-tab="depts" data-view="growth">Club records & progress ›</button></div>`;
}
function ambition(){
 const {current:c,choices,archives}=C.strategyDesk(game);
 const value=(n,u)=>u==="€"?eur(n):n+u;
 const targets=ts=>ts.map(t=>`<div class="target"><span>${esc(t.label)}</span><b>${value(t.actual,t.unit)} / ${value(t.target,t.unit)}</b></div>`).join("");
 const past=h=>(h||[]).map(r=>`<details><summary>${r.year} · season review</summary>${targets(r.targets)}</details>`).join("");
 return `<div class="planBody">${c?`<article><small>${c.start}–${c.end+1} · ${c.completed?"Final review":"Current plan"}</small><h3>${esc(c.name)}</h3>${targets(c.targets)}
 <p>Coach ${c.coachAligned?"fits the plan":"prefers a different approach"} · recruitment ${c.recruitmentAligned?"aligned":"has changed"}</p>
 <button data-tab="football">Discuss squad needs ›</button>${past(c.history)}</article>`:""}
 <h3>${c?"Review alternatives":"Where should the club go?"}</h3>
 <p>${esc(v.objective)}. The members vote every summer. Your direction changes the TD’s search and financial limits immediately.</p>
 ${choices.filter(x=>!c||c.completed||c.key!==x.key).map(x=>`<details><summary><span>${esc(x.name)}<small>${esc(x.goal)}</small></span></summary>
 <p>${esc(x.preferred)} · ${x.fit?"Fits the coach":"Different from the coach’s style"}</p>
 <p>Reserve ${eur(x.reserve)} · salary ceiling ${eur(x.wageLimit)}/wk at current revenue. Existing wages stay in force. Other limits may be tighter.</p>
 <p>Priorities · ${esc(x.projects.join(" / "))}. ${c?"Replaces the current plan. ":""}A new profile can end unsigned searches.</p>
 <button class="commit" data-act="${enc({type:"strategy",key:x.key})}">Adopt for three seasons ›</button></details>`).join("")}
 ${archives.map(a=>`<article>${esc(choices.find(x=>x.key===a.key)?.name)} · ${a.start}–${a.closed} ${past(a.history)}</article>`).join("")}
 </div>`;
}

let planMode="invest";
function planScreen(){
 if(planMode==="rivals")return '<button class="wkAlt" data-tab="league">← League table</button>'+competition();
 const p=plan(),r=C.directorReport(game),d=p.d;
 const head=routeBar("plan",planMode,[["aim","Vision"],["invest","Projects"],["outlook","Budget"],["legacy","Legacy"]]);
 const section=planMode==="aim"?ambition():planMode==="legacy"?timeline():planMode==="outlook"?budgetOutlook(p,r):projectList(p,r);
 return `<div class="weekBoard strategy">${head}${panorama(planMode==="invest"?"training":"crowd","Season "+v.seasonNo+" · "+esc(v.club),planMode==="aim"?"Club direction":planMode==="legacy"?"Club history":planMode==="invest"?"Investment plan":"Three seasons")}${section}</div>`;
}
function budgetOutlook(p,r){
 const expiry=p.d.through||v.year;
 const stress=Math.round((p.now.sponsor||0)*.25);
 return `<div class="planBody"><h3>What if sponsors cut back?</h3><p>Lowest cash forecast ${eur(p.low.cash)} on ${fmt(p.low.date)} · keep ${eur(p.floor)} in reserve.</p>
 <div class="shift"><b>Year end</b><b>Current</b><b>Stress</b></div>
 ${[0,1,2].map(i=>`<div class="shift"><span>${v.year+i+1}</span><span>${eur(p.end+i*p.annual-p.debt[i])}</span><span>${eur(p.end+i*(p.annual-stress)-p.debt[i])}</span></div>`).join("")}
 <p>This season uses the live forecast. Later years repeat today's football operations and weekly club balance. Existing club loans follow their repayment schedule. Stress assumes 25% less sponsor income from next year. No promotion windfall, future projects or new loans included.</p>
 <button data-dept="finance">Inspect weekly cash flow ›</button>
 <h3>Wage policy</h3><p>Carry the selected rule through each summer. Limits are recalculated with the new opening payroll. Finance can still cut them.</p>
 <button data-act="${enc({type:"wage-horizon",years:expiry>v.year?1:3})}">${expiry>v.year?"Through "+expiry+"/"+String(expiry+1).slice(-2)+" · end after this season":"Apply this policy for three seasons"}</button>
 ${footballPolicy()}<button data-tab="football">Meet the director ›</button></div>`;
}
function fundingRecord(x){
 const f=x.finance;
 if(!f)return "";
 if(f.loan){
   const l=game.world.ops.loans.find(l=>l.projectId===x.id);
   return `<p>Bank · ${eur(f.net)} club cash · ${eur(l?.balance||0)} principal left · 7.5%.</p>`;
 }
 return `<p><b>${esc(f.partner)} · ${eur(f.received)} received</b>${f.bonus?(x.review?(x.verdict.met?" · bonus paid":" · no bonus"):" · "+eur(f.bonus)+" at stake"):""}<br>Net project cost so far · ${eur(x.paid-f.received)}</p>`;
}
function fundingOptions(q,p){
 if(!q.bids.length)return "";
 return `<div class="bids"><h3>Who pays?</h3>
 <p>One sponsored project per season. Saltworks will pay more upfront for a smaller bonus. Bonuses require a confirmed result eight weeks after opening.</p>
 <div class="shift"><b>Offer</b><b>Club pays</b><b>Bonus</b></div>
 ${q.bids.map(b=>`<button class="shift" data-fund="${b.id}" aria-expanded="false"><b>${b.id==="counter"?"Counteroffer":b.partner||"Bank"} ›</b><span>${eur(b.net)}</span><span>${b.loan?"7.5% p.a.":b.bonus?eur(b.bonus):"Fixed"}</span></button>
 <div hidden class="terms"><p>${b.loan?"Borrow "+eur(b.advance)+" for eight years. First payment "+eur(b.first)+", falling weekly. Total repayment "+eur(b.repay)+".":(b.id==="counter"?"Trade part of the bonus for more cash upfront. ":"")+b.partner+" pays "+eur(b.advance)+" now for project rights."+(b.bonus?" Earn another "+eur(b.bonus)+" if you meet the target.":" No performance condition.")}</p>
 ${b.reason?`<p>${esc(b.reason)}</p>`:`<p>TD funds after payment · ${eur(Math.max(0,p.available-b.net-b.service))}<br>Season-end cash estimate · ${eur(b.end)} before new operating effects or bonuses.</p>
 <button class="commit" data-act="${enc({type:"investment",key:q.key,level:q.level,limit:q.cost,bid:b.id,year:b.year,advance:b.advance,bonus:b.bonus})}">${b.loan?"Borrow & build":"Sign & build"} · pay ${eur(b.net)}</button>`}</div>`).join("")}
 <h3>Club cash only</h3></div>`;
}
function projectList(p,r){
 const d=p.d,priorities=C.strategyDesk(game).current?.projects.map(x=>x.type)||[];
 return `<div class="planBody"><div class="shift"><b>Safe to commit</b><b>TD funds</b><b>Wage room</b></div>
 <div class="shift"><b>${eur(p.room)}</b><b>${eur(p.available)}</b><b>${eur(r.room)}/wk</b></div>
 ${p.active.map(x=>`<article><small>${x.started?"Committed":"Reserved"} · ${eur(x.paid??x.limit)}</small><h3>${esc(x.name)}</h3><p>${esc(projectStatus(x,p))}</p>${fundingRecord(x)}
 ${x.goal?`<p>${esc(x.group)} · ${esc(x.goal)}.</p>`:""}
 ${!x.started?`<progress value="${Math.min(p.room,x.limit)}" max="${x.limit}"></progress><p>Finance checks daily. The reserve reduces recruitment room. Operating bills still come first.</p><button data-act="${enc({type:"investment",cancel:true,id:x.id})}">Release funds to the director</button>`:`<button data-tab="plan" data-view="legacy">View investment record ›</button>`}</article>`).join("")}
 <p>${d.order?"Release the current priority before choosing another.":"Select a quote. Finance will start work at or below your limit once both cash forecasts cover the cost."}</p>
 ${p.offers.filter(q=>!p.active.some(x=>x.key===q.key&&!x.opened)).sort((a,b)=>Number(!a.available)-Number(!b.available)||Number(priorities.includes(b.key))-Number(priorities.includes(a.key))).map(q=>`<details data-quote="${q.key}"><summary><span>${esc(q.name)}<small>${priorities.includes(q.key)?"Plan priority · ":""}${esc(q.reason||(q.weeks+" weeks · "+(q.gap?q.bids.some(b=>!b.reason)?"finance available":eur(q.gap)+" short":"funded now")))}</small></span><b>${eur(q.cost)}</b></summary>
 <p>${esc(q.fx.text)}</p><p><b>${esc(q.group)} · eight weeks after opening</b><br>${esc(q.goal)}. ${esc(q.head)} leads the project. The outcome counts towards member mood for 12 weeks.</p><p>${eur(q.fx.upkeep)} extra annual upkeep · ${eur(q.fx.income)} estimated direct income per season.</p>
 ${fundingOptions(q,p)}${q.available&&!d.order&&game.world.phase!=="complete"?`<p>TD funds after reserving this quote · <b>${eur(Math.max(0,p.available-q.cost))}</b>. The price is paid once, when work starts.</p>
 <button class="commit" data-act="${enc({type:"investment",key:q.key,level:q.level,limit:q.cost})}">${q.gap?"Reserve up to":"Start for"} ${eur(q.cost)} ›</button>`:""}
 <button data-dept="${({academy:"youth",commercial:"commercial",medical:"medical",training:"firstteam",recovery:"medical",analysis:"firstteam",hospitality:"commercial",community:"members"})[q.key]}">Inspect department ›</button></details>`).join("")}
 <button data-dept="ground">Stands, land & matchday trading ›</button><button data-tab="football">Compare squad needs ›</button></div>`;
}
function officeBrief(){
 const p=plan(),o=game.world.ops,td=C.directorReport(game),month=Number(v.date.slice(5,7)),a=C.academyRead(game);
 const group=a?.players?.slice().sort((x,y)=>(y.rating-y.start.rating)-(x.rating-x.start.rating)||y.rating-x.rating)[0];
 const candidates=[
  [p.low.cash<p.floor,"finance","forecast","Cash below reserve",eur(p.floor-p.low.cash)+" forecast gap by "+fmt(p.low.date)],
  [o.projects.some(b=>b.status==="paused"),"ground","ground","Contractor waiting","Review remaining costs and funding priority."],
  [td.blocked,"technical","contracts","Retention at risk",td.blocked+" contracts exceed the current limit."],
  [group&&(month===2||month===3||month===10),"youth","academy","Academy review",group?.name+" · "+group?.pos+" · "+group?.rating+" rating"],
  [month>=3&&month<=5,"commercial","sponsors","Next season’s partners",eur(p.now.sponsor)+" contracted per year · check expiries"],
  [month===12||month===1,"technical","squad","Mid-season review",td.joined+" in · "+td.left+" out · "+eur(td.room)+" / week left"],
  [month>=6&&month<=8,"technical","squad","Squad planning",v.objective+" · "+eur(td.room)+" / week left"],
  [true,"members","vote","Member confidence",v.agmYes+"% projected · 50% required"]
 ];
 const [,key,t,title,detail]=candidates.find(x=>x[0]);
 return `<button class="nextMove" data-open="${enc({kind:"dept",key,tab:t})}"><span><b>${esc(title)}</b><small>${esc(detail)}</small></span><strong>›</strong></button>`;
}
function competition(){
 const s=game.world,l=s.clubs[v.clubId].league;
 const clubs=Object.values(s.clubs).filter(c=>c.league===l&&c.id!==v.clubId);
 const moves=s.transferLog.filter(x=>x.year===s.year);
 return `<div class="planBody"><h3>Across the division</h3><p>Open a club to compare its ground, arrivals and construction.</p>${clubs.map(c=>{
  const deals=moves.filter(x=>x.to===c.id);
  const works=(c.projects||[]).map(x=>x.name+" · "+x.remaining+" weeks");
  return `<details><summary><span>${esc(c.name)}<small>${c.capacity} seats · ${deals.length} arrivals</small></span>${works.length?"Building":"›"}</summary><p>${esc(works.join(" / ")||"No works under way")}</p><p>${esc(deals.map(x=>x.name||x.playerName||c.players.find(p=>p.id===x.player)?.name).filter(Boolean).join(" · ")||"No named arrivals on record")}</p></details>`;
 }).join("")}</div>`;
}

// ---------------------------------------------------------------- continue: one fixed button, a weekly report
// Like a manager game: Continue plays on to the next stop (a match, a required decision or Sunday).
// A non-required deadline is left to the club. Each Sunday the week's report opens.
function contState(){const w=week(),stop=C.calendarStop(game),needs=P().inbox.needs,issue=needs.find(x=>x.id===stop?.id);
 if(stop?.required&&issue)return {label:"Decide",issue};
 if(w.phase==="preview")return {label:"Kick off"};
 return {label:"Continue"};}
function contButton(){if(!game||v?.ended)return "";const st=contState();return `<button class="contBtn ${st.issue?"must":""}" data-cont="1">${esc(st.label)} <span aria-hidden="true">›</span></button>`;}
function openIssue(x){const dest=x.dossier?{kind:"case",id:x.id}:x.planner?{kind:"budget"}:x.mandates?{kind:"mandates"}:x.meeting?{kind:"meeting"}:null;if(dest){sheet=dest;renderSheet();}else{tab="inbox";sheet=null;render();}}
function continueGame(){
 if(busy||week().phase==="match")return;
 const st=contState();if(st.issue)return openIssue(st.issue);
 const before=week().editions?.[0]?.day||null,stop=C.calendarStop(game);
 if(stop){try{C.chairStep(game,"defer",stop.id);const n=P().inbox.needs.find(x=>x.id===stop.id);if(n)toast("Left to the club: "+n.title);}catch(e){}}
 advanceWeek("continue");
 const ed=week().editions?.[0];
 if(ed&&ed.day!==before&&ed.day===v.date&&week().phase!=="match"){sheet={kind:"weekly"};renderSheet();}
}
function weeklySheet(){const w=week(),ed=w.editions?.[0];if(!ed)return `<div class="top"><h2>No report yet</h2><button class="x" data-close aria-label="Close">✕</button></div>`;
 const prev=w.editions?.[1]?.day||"0000",{needs,feed}=P().inbox;
 const ROUTINE=/scheduled payroll and operating settlement|summer progress review|^Football meeting/i;
 const events=feed.filter(f=>f.date>prev&&f.date<=ed.day&&!ROUTINE.test(f.title)&&f.kind!=="match").slice(0,8);
 const played=v.table.find(r=>r.me)?.p;
 return `<div class="top"><div><span class="small soft">Week ${w.number-1} · to ${fmt(ed.day)}</span><h2 style="margin:2px 0 0">Weekly report</h2></div><button class="x" data-close aria-label="Close">✕</button></div>
  <div class="wkR">
   <div class="oDelta"><span>Cash<b class="${ed.cash<0?"neg":""}">${ed.cash>=0?"+":""}${eur(ed.cash)}</b></span><span>Vote<b class="${ed.vote<0?"neg":""}">${ed.vote>=0?"+":""}${ed.vote} pts</b></span><span>League<b>${played?ordn(v.rank):"—"}</b></span></div>
   <h3 class="sh">Results</h3>${ed.scores.length?ed.scores.map(x=>`<p class="oLine">⚽ ${esc(x)}</p>`).join(""):`<p class="oLine soft">No matches this week.</p>`}
   <h3 class="sh">What happened</h3>${events.map(f=>`<p class="oLine">${avatar(C.DEPTS[f.dept]?f.dept:"club",22)} <span>${esc(f.title)}${f.text?`<small class="soft" style="display:block">${esc(String(f.text).slice(0,140))}</small>`:""}</span></p>`).join("")||`<p class="oLine soft">A quiet week. Your heads got on with their work.</p>`}
   ${(()=>{const B=C.betsView(game).filter(b=>b.state!=="gone").slice(0,3);return B.length?`<h3 class="sh">Your bets</h3>${B.map(betCard).join("")}`:"";})()}
   <h3 class="sh">Needs you</h3>${needs.length?needs.slice(0,4).map(x=>officeRow(`data-close-open="${enc(x.dossier?{kind:"case",id:x.id}:x.planner?{kind:"budget"}:x.mandates?{kind:"mandates"}:x.meeting?{kind:"meeting"}:{kind:"inbox"})}"`,"pin",x.id==="desk:ambition"?"Agree the season target with the board":x.title,(x.from||"The club")+(x.days!=null?" · "+(x.days<=0?"today":x.days+" days left"):""),"risk")).join(""):`<p class="oLine soft">Nothing. Continue when you are ready.</p>`}
   <button class="wkGo contBig" data-cont="1">${esc(contState().label)} <span>→</span></button>
  </div>`;}
// ---------------------------------------------------------------- the game layer: bets, town, traits
function traitsBlock(){const T=C.traitsView(game);
 return `<h3 class="sh">Your traits · ${T.points} point${T.points===1?"":"s"} to spend</h3><div class="card">${T.list.map(t=>`<div class="trait"><div><b>${esc(t.name)}</b> <span class="tlv">${"●".repeat(t.level)}${"○".repeat(3-t.level)}</span><small class="soft" style="display:block">${esc(t.text)}</small></div>${T.points>0&&t.level<3?`<button class="btn sm gold" data-act="${enc({type:"trait",key:t.key})}">+1</button>`:""}</div>`).join("")}<p class="small soft" style="margin:6px 0 0">One point per chairman level. Levels come only from outcomes.</p></div>`;}
const BET_STATE={building:["Building","#8aa"],open:["Running","#6a8"],paying:["Paying back","#2e9b57"],paid:["Paid for itself","#d6fc53"],"not yet":["No return yet","#e0a21a"],gone:["Ended","#999"]};
function betCard(b){const [label,col]=BET_STATE[b.state]||BET_STATE.open,pct=b.returned!=null&&b.cost?Math.max(0,Math.min(100,b.returned/b.cost*100)):null;
 return `<div class="bet"><div class="row"><b style="flex:1">${esc(b.name)}</b><span class="bst" style="background:${col}">${label}</span></div>
  <small class="soft">${b.kind==="signing"?"Signed":b.kind==="staff"?"Hired":b.kind==="campaign"?"Launched":"Started"} ${fmt(b.date)}${b.spent?" · cost so far "+eur(b.spent):""}${b.returned!=null?" · returned "+eur(b.returned):""}</small>
  ${pct!=null?`<div class="pbar"><i style="width:${pct}%;background:${col}"></i></div>`:""}${b.lines.map(l=>`<p class="oLine" style="margin:3px 0">${esc(l)}</p>`).join("")}</div>`;}
function betsBlock(n=4,title="Your bets"){const B=C.betsView(game).filter(b=>b.state!=="gone").slice(0,n);
 if(!B.length)return `<h2 class="oH">${title}</h2><div class="oCard"><p class="oLine soft">No bets yet. Every building, signing, hire and campaign becomes a bet here, with what it cost and what it brought back.</p></div>`;
 return `<h2 class="oH">${title}</h2><div class="oCard">${B.map(betCard).join("")}</div>`;}
function townArt(T){const n=Math.min(60,Math.round(T.pop/350)),W=340,H=96;let h="";
 for(let i=0;i<n;i++){const r=((i*9301+49297)%233280)/233280,row=i%3,x=8+((i*37)%(W-24)),y=H-10-row*14,w=12+r*8,hh=10+r*10+(T.stage>=3&&r>.85?26:0)+(T.stage>=4&&r>.92?30:0);
  h+=`<rect x="${x}" y="${y-hh}" width="${w}" height="${hh}" fill="${row===0?"#2f5d54":row===1?"#3f7065":"#567f74"}"/><polygon points="${x-1},${y-hh} ${x+w/2},${y-hh-6} ${x+w+1},${y-hh}" fill="#a2573a"/>`;}
 if(T.stage>=1)h+=`<rect x="290" y="${H-48}" width="10" height="38" fill="#cfc6a8"/><polygon points="288,${H-48} 295,${H-62} 302,${H-48}" fill="#cfc6a8"/>`;
 if(T.stage>=2)h+=`<rect x="30" y="${H-40}" width="44" height="30" fill="#c8b98d"/><text x="52" y="${H-20}" font-size="8" text-anchor="middle" fill="#081f1d">SCHOOL</text>`;
 return `<svg viewBox="0 0 ${W} ${H}" class="townArt" role="img" aria-label="${esc(T.name)}"><rect width="${W}" height="${H}" fill="#cfe3d8"/><rect y="${H-10}" width="${W}" height="10" fill="#7fa36a"/><ellipse cx="170" cy="${H-8}" rx="34" ry="6" fill="#d6fc53" opacity=".9"/>${h}</svg>`;}
function townCard(){const T=C.townView(game),pct=T.next?(T.pop-T.from)/Math.max(1,T.next.at-T.from)*100:100;
 return `<button class="townCard" data-open="${enc({kind:"town"})}">${townArt(T)}<span class="tinfo"><small>Our town</small><b>${esc(T.name)} · ${T.pop.toLocaleString("en-GB")} people</b><span class="pbar"><i style="width:${pct}%;background:var(--lime)"></i></span><small>${T.next?"Next: "+esc(T.next.name)+" at "+T.next.at.toLocaleString("en-GB"):"The biggest it gets"}${T.trend!=null?" · "+(T.trend>=0?"+":"")+T.trend+" in four weeks":""}</small></span></button>`;}
function townSheet(){const T=C.townView(game);
 return `<div class="top"><div><span class="small soft">From village to city</span><h2 style="margin:2px 0 0">Our town</h2></div><button class="x" data-close aria-label="Close">✕</button></div>
  <div class="card" style="padding:0;overflow:hidden">${townArt(T)}</div>
  ${kpis([["Population",T.pop.toLocaleString("en-GB"),T.name],["Next stage",T.next?T.next.name:"—",T.next?T.next.at.toLocaleString("en-GB"):""],["Pull on the club","×"+T.factor,"members and volunteers"]])}
  <h3 class="sh">What makes the town grow</h3><div class="card small">The club does: pitch hours for the community and schools, people reached by the media, the crowd, and success on the pitch. A promotion is felt in the whole town. The Networker trait speeds it up.</div>
  <h3 class="sh">What a bigger town gives</h3><div class="card small">More people to draw on: members join faster, more volunteers turn up, the bar is busier on weekday evenings. Each new stage earns you XP.</div>
  <h3 class="sh">Milestones</h3><div class="card">${T.hist.length?T.hist.map(h=>`<div class="xpl"><b>${esc(C.TOWN_STAGES[h.stage][0])}</b><span>${h.pop.toLocaleString("en-GB")} people</span><small>${fmt(h.date)}</small></div>`).join(""):`<p class="small soft">Still a village. Grow it.</p>`}</div>`;}
// ---------------------------------------------------------------- office: the blueprint's three questions
// What am I trying to achieve? What has changed since I acted? What can I look into or change now?
// One primary action at the bottom always says what happens next. Matchday phases keep their own screen.
const OI={target:'<path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 4a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0 4a1 1 0 1 0 0 2 1 1 0 0 0 0-2z"/>',promise:'<path d="M3 12l4-4 5 3 5-3 4 4-9 7z"/>',compass:'<circle cx="12" cy="12" r="9"/><path d="M15 9l-2 5-4 1 2-5z"/>',vote:'<path d="M4 11h16v9H4zM8 11l3-7 6 3-2 4"/>',pin:'<path d="M12 21s-6-6-6-11a6 6 0 0 1 12 0c0 5-6 11-6 11z"/><circle cx="12" cy="10" r="2"/>',ball:'<circle cx="12" cy="12" r="9"/><path d="M12 7l4 3-1.5 5h-5L8 10z"/>',money:'<rect x="3" y="6" width="18" height="12" rx="1"/><circle cx="12" cy="12" r="3"/>',people:'<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3 20c0-4 3-6 6-6s6 2 6 6M15 14c3 0 6 2 6 5"/>',plan:'<path d="M5 3h10l4 4v14H5zM9 11h6M9 15h6"/>'};
const oic=k=>`<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round">${OI[k]||OI.pin}</svg>`;
function officeRow(attrs,icon,title,detail,state=""){return `<button class="oRow ${state}" ${attrs}><span class="oIc" aria-hidden="true">${oic(icon)}</span><span class="oTx"><b>${esc(title)}</b><small>${esc(detail)}</small></span><span class="oGo" aria-hidden="true">›</span></button>`;}
// The blueprint's opening loop: ambitions and constraints, then budgets and mandates.
function seasonSetup(){const s=game.world,g=s.ops.gov||{},lg=s.clubs[v.clubId].league,started=(s.playedRounds?.[lg]||0)>0;if(s.phase!=="summer"||started)return [];
 const {needs}=P().inbox,promise=needs.find(x=>x.dossier?.kind==="promise"),amb=needs.find(x=>x.id==="desk:ambition"),c=C.strategyDesk(game).current;
 return [
  {label:"Agree the season target",done:!amb,open:amb?`data-open="${enc({kind:"case",id:amb.id})}"`:""},
  {label:"Set the budget plan",done:!!g.planSet,open:`data-open="${enc({kind:"budget"})}"`},
  {label:"Set your heads' mandates",done:!!g.mandatesSet,open:`data-open="${enc({kind:"mandates"})}"`},
  {label:"Choose a club direction",done:!!(c&&!c.completed),open:`data-tab="plan" data-view="aim"`},
  {label:"Make the season promise",done:!!pol().promise,open:promise?`data-open="${enc({kind:"case",id:promise.id})}"`:`data-open="${enc({kind:"chair"})}"`}];}
function office(){
 const w=week();
 const N=mweek().next,{needs,feed}=P().inbox,stop=C.calendarStop(game),Q=pol(),T=M_("week",()=>C.weekReport(game)).T,p=plan();
 const played=v.table.find(r=>r.me)?.p,edition=w.editions?.[0];
 // 1. What am I trying to achieve?
 const target=game.world.owner.objective?.target,onTrack=!played?"":v.rank<=target?"ok":"risk";
 const pr=Q.promise,c=C.strategyDesk(game).current;
 const goals=[
  officeRow(`data-tab="league"`,"target","Board target · "+(v.objective||"—"),played?ordn(v.rank)+" now after "+played+" games":"The league starts "+(N&&!N.friendly?fmt(N.date):"after pre-season"),onTrack),
  pr&&pr.key!=="none"?officeRow(`data-open="${enc({kind:"chair"})}"`,"promise","Your promise · "+pr.text,(pr.progress?.now||"")+" · judged at the AGM",pr.progress?.ok?"ok":"risk")
   :officeRow(needs.find(x=>x.dossier?.kind==="promise")?`data-open="${enc({kind:"case",id:needs.find(x=>x.dossier?.kind==="promise").id})}"`:`data-open="${enc({kind:"chair"})}"`,"promise","Season promise",pr?"No promise this season":"Not made yet · the members expect one before the season",pr?"":"risk"),
  c&&!c.completed?officeRow(`data-tab="plan" data-view="aim"`,"compass","Club direction · "+c.name,(()=>{const t=c.targets.find(x=>x.actual<x.target)||c.targets[0],val=n=>t.unit==="€"?eur(n):n+t.unit;return t.label+" · "+val(t.actual)+" of "+val(t.target);})())
   :officeRow(`data-tab="plan" data-view="aim"`,"compass","Club direction · not set",eur(p.room)+" safe to invest · compare six approaches","risk"),
  (()=>{const T=C.traitsView(game),ch=pol().chair;return officeRow(`data-open="${enc({kind:"chair"})}"`,"promise","You · chairman level "+ch.level,ch.xp+" XP · next level at "+ch.to+(T.points?" · "+T.points+" trait point"+(T.points>1?"s":"")+" to spend":""),T.points?"risk":"");})(),
  officeRow(`data-open="${enc({kind:"chair"})}"`,"vote","Re-election · "+v.agmYes+"% would vote for you","50% needed at the AGM · lowest: "+Q.factions.slice().sort((a,b)=>a.mood-b.mood)[0].name,v.agmYes>=55?"ok":"risk")];
 // 2. What has changed since I acted?
 const since=new Date(v.date+"T12:00:00Z");since.setUTCDate(since.getUTCDate()-7);const sinceIso=since.toISOString().slice(0,10);
 const ROUTINE=/scheduled payroll and operating settlement|summer progress review|^Monthly department report|^Football meeting/i;
 const cash=v.money.cash-(w.cash??v.money.cash),vote=v.agmYes-(w.vote??v.agmYes);
 const scores=(w.scores.length?w.scores:edition?.day>=sinceIso?edition.scores:[])||[];
 const events=feed.filter(f=>f.date>=sinceIso&&!ROUTINE.test(f.title)&&f.kind!=="match").slice(0,4);
 const changed=`<div class="oDelta"><span>Cash this week<b class="${cash<0?"neg":""}">${cash>=0?"+":""}${eur(cash)}</b></span><span>Vote this week<b class="${vote<0?"neg":""}">${vote>=0?"+":""}${vote} pts</b></span><span>Cash now<b>${eur(v.money.cash)}</b></span></div>
  ${scores.map(x=>`<p class="oLine">⚽ ${esc(x)}</p>`).join("")}${events.map(f=>`<p class="oLine">${avatar(C.DEPTS[f.dept]?f.dept:"club",22)} ${esc(f.title)}</p>`).join("")||(!scores.length?`<p class="oLine soft">A quiet week so far.</p>`:"")}`;
 // 3. What can I look into or change now?
 const worst=(T.lines||[]).slice().sort((a,b)=>b.rank/b.clubs-a.rank/a.clubs)[0];
 const low=Q.factions.slice().sort((a,b)=>a.mood-b.mood)[0];
 const setupOn=seasonSetup().some(x=>!x.done),waiting=needs.filter(x=>x.id!==stop?.id&&!w.seen.includes(x.id)&&!(setupOn&&(x.id==="desk:ambition"||x.planner||x.mandates||x.dossier?.kind==="promise")));
 const look=[
  ...waiting.slice(0,3).map(x=>{const dest=x.dossier?{kind:"case",id:x.id}:x.planner?{kind:"budget"}:x.mandates?{kind:"mandates"}:x.meeting?{kind:"meeting"}:null;
    return officeRow(dest?`data-open="${enc(dest)}"`:`data-tab="inbox"`,"pin",x.id==="desk:ambition"?"Agree the season target with the board":x.title,(x.from||"The club")+(x.days!=null?" · "+(x.days<=0?"today":x.days+" days left"):""),"risk");}),
  worst?officeRow(`data-open="${enc({kind:"dept",key:"technical",tab:"squad"})}"`,"ball","Squad · weakest: "+worst.name,ordn(worst.rank)+" of "+worst.clubs+" in the league · "+worst.depth+" of "+worst.target+" players"):"",
  officeRow(`data-tab="finance"`,"money","Money · lowest point "+eur(p.low.cash),fmt(p.low.date)+" · reserve "+eur(p.floor),p.low.cash<p.floor?"risk":""),
  officeRow(`data-open="${enc({kind:"chair"})}"`,"people","Members · "+low.name+" "+low.mood+"/100",low.why?.[0]?low.why[0].text:low.wants,low.mood<45?"risk":""),
  officeBrief()];
 return `<div class="office">${homeFixture(N,"Next match")}${localTable()}
  ${(()=>{const su=seasonSetup();if(!su.length||su.every(x=>x.done))return "";return `<h2 class="oH">Season setup · ${su.filter(x=>x.done).length} of ${su.length}</h2><div class="oList">${su.map(x=>x.done?`<div class="oRow ok"><span class="oIc">✓</span><span class="oTx"><b>${esc(x.label)}</b><small>Done</small></span></div>`:`<button class="oRow risk" ${x.open}><span class="oIc">${oic("plan")}</span><span class="oTx"><b>${esc(x.label)}</b><small>Open it, or press Continue and your heads use their own judgement</small></span><span class="oGo">›</span></button>`).join("")}</div>`;})()}
  <h2 class="oH">What you are aiming for</h2><div class="oList">${goals.join("")}</div>
  ${townCard()}${betsBlock(4)}
  <h2 class="oH">Since last week</h2><div class="oCard">${changed}</div>
  <h2 class="oH">Look into now</h2><div class="oList">${look.join("")}</div>
  <div class="oLinks"><button data-tab="inbox">Inbox${needs.length?" ("+needs.length+")":""}</button><button data-tab="depts" data-view="directors">Directors</button><button data-tab="plan" data-view="legacy">History</button></div>
</div>`;
}
function home(){
  const w=week(),phase=w.phase,{T,line,m,lead,update}=M_("week",()=>C.weekReport(game)),N=mweek().next;
  const {needs,feed}=P().inbox;
  const stop=C.calendarStop(game),issue=needs.find(x=>x.id===stop?.id),important=!!stop?.required;
  const days=C.sundayIn(game.world),edition=w.editions?.[0],meeting=tab==="football";
  const sunday=new Date(v.date+"T12:00:00Z");sunday.setUTCDate(sunday.getUTCDate()+days);
  const target=phase==="preview"?"Kick off":N&&N.days<=days?"Match preview · "+fmt(N.date):"Review week · "+fmt(sunday.toISOString().slice(0,10));
  const button=(cmd,text,value="")=>`<button class="wkGo" data-week="${cmd}" data-value="${esc(value)}">${esc(text)} <span>→</span></button>`;
  const role=(name,dept,job,text)=>`<div class="wkVoice">${sface(name,dept,46,48)}<div><small>${job} · ${esc(name)}</small><p>${esc(text)}</p></div></div>`;
  const ask=a=>a?[a.pos,a.reason].filter(Boolean).join(" · "):"";
  const name=T.td.name,now=T.policies.find(x=>x.key===T.policy);
  const headline=feed.find(f=>f.kind==="chair"||f.kind==="season"||f.kind==="staff");
  let body="",cta="",optional=false;
  if(meeting){
    if(minutesOpen)return `<div class="weekBoard"><button class="wkAlt" data-tab="football">← Director</button><h2>Meeting minutes</h2>${w.log.map(x=>`<section><small>Week ${x.week} · ${fmt(x.date)}</small><p>${esc(x.text)}</p></section>`).join("")||"<p>No decisions recorded yet.</p>"}</div>`;
    const important=!!stop?.required&&issue?.dept==="technical";
    const offer=!!T.brief&&["scouting","ready","approved"].includes(T.brief.status);
    body=`<h2>${important?"A decision on recruitment":offer?"The search for "+esc(T.brief.name||T.brief.pos):esc(line.name)+" under review"}</h2>
      ${role(T.coach.name||"Caretaker","firstteam","Coach",ask(m?.coachAsk)||line.concern||line.starters.length+" starters · "+line.bench.length+" in reserve")}
      ${role(name,"technical","Director",offer?update:ask(m?.tdAsk)||line.name+" · "+line.depth+" available against a target of "+line.target)}
      <div class="wkFacts"><span>Line rank<b>${line.rank} / ${line.clubs}</b></span><span>Cover<b>${line.depth} / ${line.target}</b></span><span>Wage room<b>${eur(T.wages.room)}/wk</b></span></div>
      <div class="wkLinks">${roomLink("squad","Inspect squad")}${roomLink("hunt","Transfer file")}</div>`;
    if(!important){
      body+=footballPolicy();
      body+=`<details open><summary>Recruitment brief · ${esc(now?.name)}</summary><p>Changing direction may cancel scouting and unsigned recommendations.</p>
      ${T.policies.filter(x=>x.key!==T.policy).map(x=>`<button class="wkAlt" data-week="meet" data-value="${x.key}"><b>${esc(x.name)}</b>${esc(x.text)}</button>`).join("")}
      ${button("meet","Ask for a "+line.name+" review","review")}</details>`;
      cta="";
    }
  }else if(phase==="preview"&&N){
    body=`<small>${N.friendly?"Friendly":esc(v.league)} · ${fmt(N.date)}</small><h2>${N.home?"Home to ":"Away at "}${esc(N.opponent)}</h2>
    ${role(T.coach.name||"Caretaker","firstteam","Team news",N.out.length?N.out.map(x=>x.name).join(", ")+" unavailable":"No injuries reported.")}
    ${matchLens(N.xi,false)}<div class="wkLinks"><button data-tab="match" data-view="next">Likely XI ›</button>${roomLink("squad","Squad")}</div>`;
    cta=button("continue","Kick off");
  }else if(phase==="reaction"){
    const r=mweek().last,marks=r?.marks.filter(p=>p.pos===w.focus)||[];
    body=`<small>Full time</small><h2>${esc(w.scores.at(-1)||edition?.scores.at(-1))}</h2>
    ${r?.audienceResult?audienceLink(resultLine(r.audienceResult)):""}
    ${r?.motm?`<button class="wkAlt" data-player="${enc(r.motm.id)}"><b>${esc(r.motm.name)} · ${r.motm.mark}/10</b>Player of the match ›</button>`:""}
    ${(w.debrief||[]).map(x=>`<p><b>New signing</b> · ${esc(x)}</p>`).join("")}
    ${marks.length?role(name,"technical","Follow-up",w.focus+" · "+marks.map(p=>p.name+" "+p.mark).join(" / ")):""}
    ${matchLens(r?.marks||[],true)}<div class="wkLinks"><button data-tab="match" data-view="report">Match report ›</button></div>`;
  }else{
    const focus=needs.filter(x=>!w.seen.includes(x.id)).sort((a,b)=>(a.days??999)-(b.days??999))[0];
    if(!issue&&edition?.day===v.date)body=`<small>Sunday · Week ${w.number-1}</small><h2>${esc(edition.scores.join(" · ")||edition.stories[0]||"Week in review")}</h2>
      <div class="wkFacts"><span>Cash change<b>${eur(edition.cash)}</b></span><span>Vote change<b>${edition.vote} pts</b></span></div>
      ${edition.stories.filter(x=>edition.scores.length||x!==edition.stories[0]).slice(0,2).map(x=>`<p>${esc(x)}</p>`).join("")}`;
    else if(!issue&&focus){
      optional=true;
      body=weekDecision(focus,false);
      const other=needs.filter(x=>x.id!==focus.id&&!w.seen.includes(x.id));
      if(other.length)body+=`<button class="also" data-tab="inbox"><span>Also waiting${other.length>1?" ("+other.length+")":""}</span><b>${esc(other[0].title)} ›</b></button>`;
    }
    else if(!issue)body=officeBrief();
  }
  if(!meeting){
    if(stop)cta=important?"":`<button class="later" data-week="defer" data-value="${esc(stop.id)}">Decide later in Inbox</button><p class="risk">If the deadline passes, the club decides.</p>`;
    else if(phase==="reaction"&&edition?.day===v.date)cta=button("review","Review Sunday edition");
    else cta=button("continue",target);
  }
  if(meeting)return `<div class="weekBoard">${panorama("training","Technical director",name)}
    <div class="depthLine" aria-label="Available players against target">${T.lines.map(l=>`<button data-open="${enc({kind:"dept",key:"technical",tab:"squad"})}" class="${l.depth<l.target?"short":""}">${esc(l.pos)}<b>${l.depth} / ${l.target}</b></button>`).join("")}</div><div class="wkLinks"><button data-tab="team">← Football</button><button data-tab="football" data-view="minutes">Minutes ›</button></div><section>${body}${issue?.dept==="technical"?needCard(issue):""}</section></div>`;
  const strategy=game.world.owner.strategy;
  if(phase==="reaction"&&strategy){
    const c=C.strategyDesk(game).current,t=c.targets[0];
    body+=planLink(c.name,t.label+" · "+(t.unit==="€"?eur(t.actual):t.actual+t.unit)+" · plan target "+(t.unit==="€"?eur(t.target):t.target+t.unit),"aim");
  }
  const report=game.world.ops.gov.football?.reports?.[0];
  if(report&&!issue&&game.world.ops.day-report.day<7)body+=`<button class="wkAlt" data-tab="team"><b>Four-week squad review ›</b>${esc(report.text)}</button>`;
  const trade=game.world.ops.retailReviews?.find(r=>r.results.at(-1)?.date===v.date);
  if(trade&&!issue)body+=`<button class="wkAlt" data-open="${enc({kind:"dept",key:"commercial",tab:"work"})}"><b>${esc(trade.name)} · ${trade.results.length}/3</b>${trade.results.at(-1).cover}% served · Review sales ›</button>`;
  const matchDay=phase==="preview"||phase==="reaction";
  const title=stop?"Decision due":phase==="preview"?"Matchday":phase==="reaction"?"Full time":edition?.day===v.date?"Sunday review":"Week "+w.number;
  const banner=matchDay||stop?panorama(matchDay?"floodlights":"crowd",matchDay?fmt(v.date):"Chairman’s office",title):homeFixture(N,title);
  return `<div class="weekBoard playWeek ${optional?"optional":""} ${phase==="preview"||phase==="reaction"?"gameDay":""}"><div class="weekTop">${banner}${agenda(w,N,needs,stop)}${!matchDay&&!stop?localTable():""}</div><section>${issue?weekDecision(issue,important):""}${body}${cta}</section><div class="officeBottom">${phase==="reaction"&&strategy&&!plan().active.length?"":planLead()}<div><button data-tab="inbox">Inbox ${needs.length?"("+needs.length+")":""} ›</button><button data-tab="depts" data-view="directors">Directors ${staffPlans().filter(p=>p.state==="request").length||""} ›</button><button data-tab="plan" data-view="legacy">History ›</button></div></div></div>`;
}
function clubArchive(){
 const bar=routeBar("depts",clubMode,[["rooms","Club"],["directors","Directors"],["board","Board"],["growth","Progress"]]);
 if(clubMode==="directors")return bar+directors();
 if(clubMode==="board")return bar+govStrip()+chairBadge()+promiseCard()+identityCard();
 if(clubMode==="growth")return bar+planLink("Club history","Compare your first day with today","legacy")+growthSummary()+footballStanding()+followingCard()+climbCard();
 return bar+`<div class="weekBoard">${campus()}<div class="campRoutes"><button data-tab="finance">Finances ›</button><button data-open="${venueLink("commercial","sponsors")}">Sponsors ›</button></div>${planLink("Investment plan",eur(plan().room)+" safe to commit · projects and budget")}${plots()}${directory([["commercial","work","Commercial"],["members","support","Supporters"],["members","vote","Members"],["media","reach","Media"],["volunteers","rota","Volunteers"]])}<button class="directorLink" data-tab="depts" data-view="directors">All departments · staff and trust ›</button></div>`;
}
// ---------------------------------------------------------------- the paper, stories and honours
const STORY_ICON={politics:"vote",debut:"🌱",servant:"🎖️",newman:"✍️",drought:"🏜️",injury:"🩹",run:"🔥",slump:"🌧️",record:"📈",race:"👟",match:"⚽"};
function anyFace(id,size){if(!id)return "";const p=wall().find(x=>x.id===id);return p?pface(p,size):Faces.face(id,{size,kit:"#777"});}
function frontPage(P,small){const L=P.latest;if(!L)return small?"":`<div class="paper"><div class="mast">${esc(P.name)}</div><p class="small" style="margin:8px 0 0">The first edition comes out after our first league match.</p></div>`;
  return `<div class="paper"><div class="mast">${esc(P.name)}<small>No. ${L.no} · ${fmt(L.date)}</small></div>
    <div class="plead">${L.player?`<div class="pphoto">${anyFace(L.player,92)}</div>`:`<div class="pphoto ic">${STORY_ICON[L.kind]||"⚽"}</div>`}<div><h3>${esc(L.headline)}</h3><p>${esc(L.sub)}</p>
    <span class="pscore ${L.res}">${L.home?"v ":"at "}${esc(L.opp)} ${L.score}${L.rank?` · now ${ordn(L.rank)}`:""}</span></div></div>
    ${!small&&L.others.length?`<div class="pothers">${L.others.map(o=>`<div>${o.player?anyFace(o.player,30):""}<span><b>${esc(o.title)}</b> ${esc(o.text)}</span></div>`).join("")}</div>`:""}</div>`;}
function storiesBlock(){const T=C.stories(game);if(!T.length)return "";
  return `<h3 class="sh">The stories so far</h3><div class="stories">${T.slice(0,8).map(t=>`<div class="card story ${t.open?"open":""}">${t.player?`<button data-player="${enc(t.player)}" class="sface">${anyFace(t.player,44)}</button>`:`<span class="sface ic">${STORY_ICON[t.kind]||"•"}</span>`}<div><span class="kick dk">${STORY_ICON[t.kind]||""} ${t.open?"Ongoing":"Closed"} · ${esc(t.sub||"")}</span><b>${esc(t.title)}</b><ol>${t.beats.slice(0,t.kind==="politics"?6:3).map(b=>`<li><small>${fmt(b.date)}</small> ${esc(b.text)}</li>`).join("")}</ol></div></div>`).join("")}</div>`;}
function honoursBoard(){const H=C.honours(game);
  const list=(arr,unit)=>arr.length?`<ol class="hlist">${arr.map(x=>`<li>${x.here?`<button data-player="${enc(x.id)}">${anyFace(x.id,30)}</button>`:anyFace(x.id,30)}<span>${esc(x.name)}</span><b>${x.n}</b></li>`).join("")}</ol>`:`<p class="small soft">Nothing yet.</p>`;
  return `<h2>Honours board</h2><div class="card honours"><div class="hcrest">${crest(v.club,56,true)}<div><b>${esc(v.club)}</b><small>${esc(H.identity.label)}${H.identity.share?` · ${H.identity.share}%`:""}</small></div></div>
    <div class="hrec"><div><span>Biggest win</span><b>${H.win?esc(H.win.score+" "+H.win.where+" "+H.win.opp):"—"}</b></div><div><span>Heaviest defeat</span><b>${H.loss?esc(H.loss.score+" "+H.loss.where+" "+H.loss.opp):"—"}</b></div><div><span>Record crowd</span><b>${H.crowd?H.crowd.n+" v "+esc(H.crowd.opp):"—"}</b></div><div><span>Longest unbeaten run</span><b>${H.unbeaten||"—"}</b></div></div>
    <div class="hcols"><div><h4>Goals for the club</h4>${list(H.scorers)}</div><div><h4>Appearances</h4>${list(H.apps)}</div></div>
    ${H.seasons.length?`<h4>Seasons</h4><table class="hseas">${H.seasons.map(x=>`<tr><td>${x.year}/${String(x.year+1).slice(2)}</td><td>${esc(x.league)}</td><td class="n">${ordn(x.rank)}</td><td>${x.scorer?esc(x.scorer.name)+" "+x.scorer.goals:""}</td></tr>`).join("")}</table>`:`<p class="small soft">Seasons are written here when they end.</p>`}
    <p class="small soft">Counted from your first match as chairman.</p></div>`;}
// ---------------------------------------------------------------- the match week
const crest=(name,size=44,ours=false)=>{const n=String(name||"?"),ini=n.replace(/^\d+\s*/,"").split(/\s+/).filter(w=>!/^(FC|AFC|Town|City|United|Athletic|Rangers|Albion)$/.test(w)).map(w=>w[0]).join("").slice(0,2)||n[0];let x=0;for(const ch of n)x=(x*31+ch.charCodeAt(0))>>>0;const hue=x%360;
  if(ours)return clubShield(size);const col=ours?KIT:`hsl(${hue} 55% 38%)`,col2=ours?"#fff":`hsl(${(hue+40)%360} 70% 85%)`;
  return `<svg width="${size}" height="${size}" viewBox="0 0 40 46" class="crest" aria-label="${esc(n)}"><path d="M20 1 L38 7 L38 22 Q38 37 20 45 Q2 37 2 22 L2 7Z" fill="${col}" stroke="${col2}" stroke-width="2"/><text x="20" y="28" text-anchor="middle" font-size="14" font-weight="800" fill="${col2}" font-family="Barlow Condensed,system-ui">${esc(ini)}</text></svg>`;};
const formPills=f=>`<span class="fpills">${(f||[]).map(x=>`<i class="${x}">${x}</i>`).join("")}</span>`;
const markCol=k=>k>=7.5?"#1f8a4c":k>=6.5?"#5f9e3a":k>=6?"#c9a227":"#c8402f";
function oface(p,size=44){return Faces.face(p.id,{size,age:p.age,number:p.number,nation:p.nation,kit:"#8a1f2b",kit2:"#fff",label:p.name});}
function matchTab(){
  const W_=mweek(),N=W_.next,L=W_.last,me=v.club;
  let next="";
  if(N){const xi=N.xi;
    next=`${panorama("floodlights",fmt(N.date),"Matchday")}<div class="mwnext"><span class="kick">${N.friendly?"Pre-season friendly":"League · round "+((game.world.playedRounds?.[game.world.clubs[v.clubId].league]||0)+1)} · ${N.days===0?"today":N.days===1?"tomorrow":"in "+N.days+" days"}</span>
      <div class="vsrow"><div>${crest(N.home?me:N.opponent,54,N.home)}<b>${esc(N.home?me:N.opponent)}</b>${N.home?`<small>${ordn(N.ourRank)} · ${formPills(N.ourForm)}</small>`:`<small>${ordn(N.oppRank)} · ${formPills(N.oppForm)}</small>`}</div><span class="vs">v</span>
      <div>${crest(N.home?N.opponent:me,54,!N.home)}<b>${esc(N.home?N.opponent:me)}</b>${N.home?`<small>${ordn(N.oppRank)} · ${formPills(N.oppForm)}</small>`:`<small>${ordn(N.ourRank)} · ${formPills(N.ourForm)}</small>`}</div></div>
      ${N.crowd!=null?`<div class="crowdbar"><span>Expected crowd</span><div><i style="width:${Math.min(100,N.crowd/Math.max(1,N.capacity)*100)}%"></i></div><b>${N.crowd} / ${N.capacity}</b></div>`:`<p class="small" style="opacity:.8;margin:6px 0 0">Away day at ${esc(N.opponent)}.</p>`}</div>
      ${matchLens(xi,false)}${miniPitch(xi)}<div class="mwgrid">
      ${N.danger?`<div class="card mwp">${oface(N.danger,52)}<div><span class="kick dk">Their danger man</span><b>${esc(N.danger.name)}</b><small>${N.danger.goals} goal${N.danger.goals===1?"":"s"} · rating ${N.danger.rating}</small></div></div>`:""}
      ${N.inform.length?`<div class="card"><span class="kick dk">In form</span><div class="frow">${N.inform.map(p=>`<button data-player="${enc(p.id)}">${pface(p,44)}<small>${esc(p.short)}<br>${p.recent} in 3</small></button>`).join("")}</div></div>`:""}
      <div class="card"><span class="kick dk">Out</span>${N.out.length?`<div class="frow">${N.out.map(p=>`<button data-player="${enc(p.id)}" class="inj">${pface(p,44)}<small>${esc(p.short)}<br>${p.injury} wk</small></button>`).join("")}</div>`:`<p class="small soft" style="margin:4px 0 0">Everyone fit.</p>`}</div></div>
`;}
  let last="";
  if(L){const goal=g=>`<div class="mg ${g.ours?"us":""}"><span>${g.minute}′</span>${g.ours?(()=>{const p=wall().find(x=>x.id===g.id);return p?pface(p,30):"";})():""}<b>${esc(g.player)}</b>${g.assist?`<small>${esc(g.assist)}</small>`:""}</div>`;
    const mv=L.rank&&L.rankBefore?L.rankBefore-L.rank:0;
    last=`<div class="ftcard ${L.res}"><span class="kick">${L.league?"Full time":"Friendly"} · ${fmt(L.date)}</span>
      <div class="ftscore"><div>${crest(L.home?me:L.opp,40,L.home)}<b>${esc(L.home?me:L.opp)}</b></div><strong>${L.home?L.us:L.them}–${L.home?L.them:L.us}</strong><div>${crest(L.home?L.opp:me,40,!L.home)}<b>${esc(L.home?L.opp:me)}</b></div></div>
      ${matchLens(L.marks,true)}<div class="mgoals">${L.goals.map(goal).join("")||`<p class="small" style="opacity:.8">No goals.</p>`}</div>
      ${L.rank?`<div class="ftmeta"><span>Now ${ordn(L.rank)}</span>${mv?`<span class="${mv>0?"up":"down"}">${mv>0?"▲":"▼"} ${Math.abs(mv)}</span>`:`<span>=</span>`}${L.attendance&&L.home?`<span>👥 ${L.attendance}</span>`:""}${L.takings?`<span>🍺 ${eur(L.takings.bar)}</span>`:""}</div>`:""}</div>
      ${L.motm?`<div class="card motm">${L.motm.here?pface(L.motm,64):""}<div><span class="kick dk">Man of the match</span><b>${esc(L.motm.name)}</b><small>${L.motm.goals?L.motm.goals+" goal"+(L.motm.goals>1?"s":"")+" · ":""}${L.motm.assists?L.motm.assists+" assist · ":""}mark ${L.motm.mark}</small></div></div>`:""}
      <h3 class="sh">Marks</h3><div class="marks">${L.marks.map(x=>`<button data-player="${enc(x.id)}">${x.here?pface(x,40):""}<i style="background:${markCol(x.mark)}">${x.mark}</i><small>${esc(x.name.split(" ").slice(-1)[0])}</small></button>`).join("")}</div>
      <p class="small soft">The mark reads the engine's events: 6, plus goals, assists, a clean sheet for keepers and defenders, and the result.</p>`;}
  const bar=worldTabs(matchMode);
  const kick=week().phase==="preview"&&!C.calendarStop(game);
  const nav=kick&&matchMode==="next"?'<button class="wkGo" data-week="continue">Kick off →</button>':'<button class="wkAlt" data-tab="club">← Return to week</button>';
  return bar+`<div class="weekBoard">${nav}${matchMode==="report"?(last||"<p>No result yet.</p>"):matchMode==="paper"?frontPage(C.paper(game))+storiesBlock():(next||"<p>No fixture scheduled.</p>")}</div>`;
}
function miniPitch(xi){const rows={GK:[],DF:[],MF:[],FW:[]};for(const p of xi)(rows[p.pos]||rows.MF).push(p);const Y={GK:262,DF:200,MF:126,FW:54};let t="";
  for(const pos of ["GK","DF","MF","FW"]){const r=rows[pos],n=r.length;r.forEach((p,i)=>{const x=Math.round(160+(i-(n-1)/2)*Math.min(100,308/n));t+=`<g class="tok" data-player="${enc(p.id)}" transform="translate(${x},${Y[pos]})"><circle r="18" fill="#fff"/>${faceAt(pface(p,34),-17,-17)}<circle cx="16" cy="-12" r="10" fill="#d6fc53"/><text x="16" y="-8" text-anchor="middle" font-size="11" font-weight="900" fill="#062e26">${p.rating}</text><text y="30" text-anchor="middle" class="tl">${esc(p.short.length>Math.floor(46/n)?p.short.slice(0,Math.floor(46/n)-1)+"…":p.short)}</text></g>`;});}
  return `<div class="card" style="padding:6px"><svg viewBox="0 0 320 300" class="tpitch" role="img" aria-label="Likely eleven"><rect width="320" height="300" rx="12" fill="#3f8f4a"/>${Array.from({length:5},(_,i)=>`<rect y="${i*60}" width="320" height="30" fill="#469a50"/>`).join("")}<rect x="12" y="12" width="296" height="276" fill="none" stroke="rgba(255,255,255,.6)" stroke-width="2"/><path d="M94 12v38h132V12M94 288v-38h132v38M130 12v13h60V12M130 288v-13h60v13" fill="none" stroke="#fff9" stroke-width="2"/><circle cx="160" cy="150" r="28" fill="none" stroke="#fff9" stroke-width="2"/><line x1="12" y1="150" x2="308" y2="150" stroke="rgba(255,255,255,.6)" stroke-width="2"/>${t}</svg></div>`;}
// ---------------------------------------------------------------- sheets
function renderSheet(){
  if(replay)return;
  if(!sheet){$("layer").innerHTML="";return;}
  let body="";
  if(sheet.kind==="weekly")body=weeklySheet();
  else if(sheet.kind==="diary")body=diaryDay(sheet.date);
  else if(sheet.kind==="dept"&&sheet.key==="technical"){body=techRoom(sheet.tab);}
  else if(sheet.kind==="junior"){body=juniorSheet(sheet.id);}
  else if(sheet.kind==="player"){body=playerCard(sheet.id);}
  else if(sheet.kind==="meeting"){body=meetingSheet();}
  else if(sheet.kind==="case"){body=dossierSheet();}
  else if(sheet.kind==="chair"){body=chairSheet();}
  else if(sheet.kind==="town"){body=townSheet();}
  else if(sheet.kind==="board"){body=boardroom();}
  else if(sheet.kind==="budget"){body=plannerSheet();}
  else if(sheet.kind==="mandates"){body=mandateSheet();}
  else if(sheet.kind==="dept"){body=deptRoomUI(sheet.key,sheet.tab);}
  else if(sheet.kind==="asset"){
    const a=v.assets.find(x=>x.key===sheet.key);
    const opts=a.project?"":a.options.map(o=>{const p=C.preview(game,{type:"build",asset:a.key,level:o.level}),bank=C.bankDecision(game,o.cost);
      return optCard({title:o.name,sub:eur(o.cost)+" · "+o.days+" days",prev:p,buttons:buildChoices(a,o,bank)});}).join("");
    const ref=!a.project&&a.condition<90?optCard({title:"Overhaul",sub:eur(a.refurb.cost)+" · "+a.refurb.days+" days",prev:C.preview(game,{type:"build",asset:a.key,refurb:true}),buttons:doBtn({type:"build",asset:a.key,refurb:true},"Overhaul","ghost")}):"";
    body=`<div class="top"><div class="ico" style="font-size:26px">${ICON[a.key]}</div><div><h2 style="margin:0">${esc(a.name)}</h2>${pips(a.level,a.max)}</div><button class="x" data-close aria-label="Close">✕</button></div>
      <p>${esc(PURPOSE[a.key])}</p><div class="cmp"><div><span class="soft small">Now</span><b>${esc(a.now)}</b>${esc(a.service)}</div><div></div><div><span class="soft small">Condition</span><b>${a.condition}%</b>${condBar(a.condition)}</div></div>
      ${a.project?`<div class="opt"><b>🔨 ${esc(a.project.name)}</b><p class="small">${a.project.status==="awaiting-grant"?"Waiting for the grant decision.":a.project.status==="paused"?"Stopped: the club ran out of money. It restarts when there is cash.":a.project.left+" of "+a.project.days+" days to go."}</p></div>`:""}
      ${opts||(!a.project?`<p class="soft">Fully built.</p>`:"")}${ref}`;
  }else if(sheet.kind==="land"){
    const e=v.estate,q=e.quote,p=e.purchase;
    const buy=finance=>{const cost=q.cost-(finance?q.loan:0),gap=fundingGap(cost,q.annualDebt);
      return `<p>${doBtn({type:"stand",kind:"land",index:-1,finance},finance?"Borrow "+eur(q.loan)+" · pay "+eur(cost):"Pay "+eur(cost),finance?"ghost":"",!!gap||!q.available)}
        ${gap?"<br>Short by "+eur(gap)+" after reserves":""}${finance?"<br>First year debt service "+eur(q.annualDebt):""}</p>`;};
    body=`<h2>Adjacent land</h2><p>${e.used} units used · ${e.committed-e.used} reserved for projects.</p>
    ${p?`<b>+ ${p.land} units in ${p.remaining} weeks</b>`:`<b>${e.land} → ${e.land+q.land} units · ${q.weeks} weeks</b>
    <p>Each facility level needs one unit. Expanding a stand also reserves land. You can use new land once the purchase completes.</p>
    ${esc(q.reason)}${buy(false)}${q.loan?buy(true):""}`}`;
  }else if(sheet.kind==="stand"){
    const s=v.stands[sheet.i],q=[["renovate","Renovate",s.renovate],["expand","Extend",s.expand],["roof","Put a roof on",s.roofQuote]].filter(x=>x[2]);
    body=`<div class="top"><div class="ico" style="font-size:26px">🏟️</div><div><h2 style="margin:0">${esc(s.name)} stand</h2><span class="small soft">${s.seats} places · ${s.roof?"covered":"open to the rain"}</span></div><button class="x" data-close aria-label="Close">✕</button></div>
      <p>Where your fans stand and sit. Below 45% condition the safety officer closes a quarter of it.</p><div class="cmp"><div><span class="soft small">Places</span><b>${s.seats}</b></div><div></div><div><span class="soft small">Condition</span><b>${s.condition}%</b>${condBar(s.condition)}</div></div>
      ${s.extensions.map(x=>`<div class="opt"><b>+${x.seats} seats · ${eur(x.cost)}</b><p>Old capacity ${x.capacity} · ${x.games.length}/3 home games with extra space</p>
      ${x.games.map(m=>`<p>${fmt(m.date)} · ${m.attendance} fans · ${m.extra} above old capacity · ${eur(m.gate)} total gate</p>`).join("")}
      <small>Original extra gate estimate · ${eur(x.forecast)}/season. Gate totals include existing seats.</small></div>`).join("")}
      ${s.project?`<div class="opt"><b>🔨 ${esc(s.project.name)}</b><p class="small">${s.project.remaining} weeks to go.</p></div>`:q.map(([k,l,x])=>optCard({title:l,sub:(x.seats?Math.ceil(x.seats/1000)+" land · ":"")+eur(x.cost)+" · "+x.weeks+" weeks",prev:C.preview(game,{type:"stand",kind:k,index:s.index}),buttons:doBtn({type:"stand",kind:k,index:s.index},"Pay from cash","",!x.available)+(x.loan?" "+doBtn({type:"stand",kind:k,index:s.index,finance:true},"Borrow "+eur(x.loan),"ghost",!x.available):"")})).join("")}`;
  }else if(sheet.kind==="facility"){
    body=`<div class="top"><div class="ico" style="font-size:26px">🏋️</div><div><h2 style="margin:0">Training ground &amp; club buildings</h2><span class="small soft">These change the football itself</span></div><button class="x" data-close aria-label="Close">✕</button></div>
      ${v.facilities.filter(f=>!sheet.only||f.key===sheet.only).map(f=>f.active?optCard({title:f.name,sub:"🔨 "+f.active.remaining+" weeks to go"}):f.quote.level>=5?optCard({title:f.name,sub:"maximum level"}):optCard({title:f.name+" · level "+f.level+" → "+(f.level+1),sub:eur(f.quote.cost)+" · "+f.quote.weeks+" weeks · 1 land unit",prev:C.preview(game,{type:"facility",key:f.key}),buttons:(f.quote.prerequisite==="Not enough land"?`<button class="wkAlt" data-open="${enc({kind:"land",back:sheet})}">Review land purchase ›</button>`:`<button class="wkAlt" data-tab="plan" data-view="invest" data-plot="${f.key}">Compare funding ›</button>`)})).join("")}`;
  }else if(sheet.kind==="action"){
    const a=sheet.act,p=C.preview(game,a);
    body=`<div class="top"><h2 style="margin:0">${a.type==="thanks"?"Volunteers' evening":a.type==="shares"?"Community share issue":"Change how the club runs"}</h2><button class="x" data-close aria-label="Close">✕</button></div>${optCard({title:a.type==="policy"?v.policyOptions[a.key].options[a.value]:a.type==="thanks"?"€600: food, a quiz and a thank-you":"Members buy shares in their own club",prev:p,buttons:doBtn(a,"Do it","gold")})}`;
  }else if(sheet.kind==="pending"){
    const p=v.pending.find(x=>x.id===sheet.id);if(!p){sheet=null;$("layer").innerHTML="";return;}
    const who={volunteers:"🙋 Volunteer coordinator","grant-offer":"🏛️ County FA",benefactor:"💰 Local businessman",proposal:"🏗️ Head of buildings","engine-event":"📣 At the club"}[p.kind]||"📣";
    body=decisionPanel({from:who,title:p.title,summary:p.text,days:Math.max(0,p.expires-v.day),
      options:p.choices.map(c=>({label:c.label,effects:c.impact,act:{type:"answer",id:p.id,key:c.key}}))},
      `<p>${esc(p.text)}</p>${(p.chain||[]).map(c=>`<p>${esc(c)}</p>`).join("")}`);
  }
  const back=sheet.back?`<button class="backb" data-close>← ${esc(sheet.back.kind==="budget"?"Return to budget":sheet.back.kind==="meeting"?"Monthly meeting":C.DEPTS[sheet.back.key]?.name||"Back")}</button>`:"";
  const keepScroll=$("layer").querySelector(".sheet")?.dataset.k===JSON.stringify(sheet)?$("layer").querySelector(".sheet").scrollTop:0;
  $("layer").innerHTML=`<div class="veil" data-veil><div class="sheet${body.startsWith('<header class="deskHead"')?" decision":""}${sheet.kind==="dept"||sheet.kind==="player"?" room":""}" role="dialog" aria-modal="true" data-k='${esc(JSON.stringify(sheet))}'>${back}${body}</div></div>`;
  const y=keepScroll||scrollByRoom.get(sheet);
  if(y)$("layer").querySelector(".sheet").scrollTop=y;
  scrollByRoom.delete(sheet);
}
function renderEnd(){
  $("nav").hidden=true;renderHud();
  const ended=game.world.ops.development;
  $("main").innerHTML=`<div class="card" style="margin-top:20px;border:2px solid var(--bad)"><h2>You are no longer chairman</h2><p>${esc(v.ended.reason)}.</p><p class="small">${Math.max(v.seasons.length,v.ended.seasons||0)} season(s) · ${v.members} members · ${v.volunteers.count} volunteers · the club was becoming: ${esc(v.identity.label)}.</p>
    <h3>Final record</h3>${ended?`<p>Cash ${eur(ended.start.cash)} → ${eur(v.money.cash)} · members ${ended.start.members} → ${v.members} · league position #${v.rank}</p>`:""}${(game.world.ops.development?.orders||[]).map(x=>`<p>${esc(x.name)} · ${x.opened?"opened "+x.opened.date:x.cancelled?"cancelled":x.started?"under construction":"planned"}</p>`).join("")}<h3>What the members held against you</h3>${v.trustLog.filter(t=>t.delta<0).slice(0,6).map(t=>`<div class="small">${t.delta} · ${esc(t.reason)}</div>`).join("")}<button class="btn gold" data-restart style="margin-top:12px">Stand again</button></div>`;
  $("layer").innerHTML="";
}

// ---------------------------------------------------------------- input
document.addEventListener("click",e=>{
  const b=e.target.closest("[data-cont],[data-close-open],[data-fund],[data-price],[data-preview],[data-brief],[data-week],[data-tab],[data-open],[data-act],[data-run],[data-dept],[data-more],[data-rtab],[data-player],[data-pstep],[data-preset],[data-mstep],[data-mpreset],[data-close],[data-veil],[data-restart],[data-endmatch],[data-skip],[data-fix],#watchBox");if(!b)return;
  if(b.dataset.price){ticketChoice=b.dataset.price;return render();}
  if(b.dataset.preview!=null||b.dataset.brief!=null){
    if(b.dataset.preview!=null)sheet.preview=Number(b.dataset.preview);
    else sheet.brief=!sheet.brief;
    renderSheet();
    const el=$("layer").querySelector(b.dataset.preview!=null?"[data-preview][aria-pressed=true]":"[data-brief]");
    el?.focus({preventScroll:true});
    if(b.dataset.preview!=null)$("layer").querySelector(".deskOutcome")?.scrollIntoView({block:"nearest"});
    return;
  }
  if(replay&&b.dataset.fix!=null&&!replay.done)return;
  if(b.dataset.cont)return continueGame();
  if(b.dataset.closeOpen){const d=JSON.parse(decodeURIComponent(b.dataset.closeOpen));if(d.kind==="inbox"){sheet=null;tab="inbox";return render();}sheet=d;return renderSheet();}
  if(b.dataset.week)return advanceWeek(b.dataset.week,b.dataset.value);
  if(b.dataset.veil!=null&&e.target!==b)return;
  if(b.dataset.tab){
    if(tab==="inbox"&&!editionsOpen&&reportMode&&(moreFeed||P().inbox.feed.length<=12)){C.markRead(game);pcache.key=null;save();}
    tab=b.dataset.tab;sheet=null;ticketChoice=null;if(tab==="plan")planMode=b.dataset.view||"invest";
    editionsOpen=tab==="inbox"&&b.dataset.view==="editions";
    minutesOpen=tab==="football"&&b.dataset.view==="minutes";
    if(tab==="inbox")reportMode=b.dataset.view==="reports"||(!b.dataset.view&&!P().inbox.needs.length);
    if(tab==="match")matchMode=b.dataset.view||(week().phase==="reaction"?"report":"next");
    if(tab==="depts")clubMode=b.dataset.view||"rooms";
    window.scrollTo(0,0);render();
    if(b.dataset.plot){
      const item=$("main").querySelector('[data-quote="'+b.dataset.plot+'"]');
      if(item){item.open=true;item.scrollIntoView?.({block:"start"});}
    }
    return;
  }
  if(b.dataset.dept){const parent=rememberRoom();sheet=b.dataset.dept==="members"?{kind:"dept",key:"members",tab:"support"}:b.dataset.dept==="youth"?{...youthReturn}:b.dataset.dept==="ground"?{...grounds}:{kind:"dept",key:b.dataset.dept,tab:ROOM_TABS[b.dataset.dept]?.[0]?.[0]||"hunt"};if(parent&&parent.key!==sheet.key)sheet.back=parent;return render();}
  if(b.dataset.run){if(!respond(JSON.parse(decodeURIComponent(b.dataset.run))))return;if(b.dataset.endmeet!=null)sheet=null;if(b.dataset.endcase!=null)sheet=sheet?.back||null;return render();}
  if(b.dataset.open){const prev=rememberRoom();sheet=JSON.parse(decodeURIComponent(b.dataset.open));if(prev?.kind==="diary"&&!sheet.back)sheet.back=prev;if(prev?.kind==="budget"&&sheet.key==="finance")sheet.back=prev;if(prev?.key==="ground"&&!sheet.back&&["stand","asset","facility"].includes(sheet.kind))sheet.back=grounds;if(prev?.kind==="dept"&&sheet.kind!=="dept")sheet.back=prev;
    if(!sheet.back&&prev&&sheet.kind==="dept"&&prev.key!==sheet.key)sheet.back=prev;
    if(sheet.kind==="budget")draft=null;if(sheet.kind==="mandates")mdraft=null;return render();}
  if(b.dataset.close!=null||b.dataset.veil!=null){sheet=b.dataset.veil!=null?null:(sheet?.back||null);return render();}
  if(b.dataset.fund){
    const show=b.nextElementSibling.hidden;
    for(const row of b.parentElement.querySelectorAll("[data-fund]")){
      const open=row===b&&show;
      row.setAttribute("aria-expanded",String(open));row.nextElementSibling.hidden=!open;
    }
    if(show)b.nextElementSibling.scrollIntoView?.({block:"nearest"});
    return;
  }
  if(b.dataset.act){const a=JSON.parse(decodeURIComponent(b.dataset.act));if(act(a)===false)return;if(a.type==="investment"||a.type==="strategy"){window.scrollTo(0,0);return;}if(a.type==="ground-plan"){sheet={...grounds};render();const node=document.getElementById("groundWorks");if(node){node.open=true;node.scrollIntoView?.({block:"nearest"});}return;}if(["capital","ground-crew"].includes(a.type)){const box=document.getElementById(a.type==="capital"?"capital":"groundWorks");if(box)box.open=true;return;}if(a.type==="budget-plan"){toast("Approved · "+eur(Object.values(a.budgets).reduce((sum,n)=>sum+n,0))+"/wk allocated");draft=null;sheet=null;}if(a.type==="mandate-plan"){mdraft=null;sheet=null;}if(a.type==="answer"||a.type==="build"||a.type==="stand"||a.type==="facility"||(sheet?.kind==="action"&&a.type!=="policy"))sheet=sheet?.back||null;return render();}
  if(b.dataset.rtab){sheet={...sheet,tab:b.dataset.rtab};renderSheet();const n=$("layer").querySelector(".sheet");if(n)n.scrollTop=0;return;}
  if(b.dataset.player){sheet={kind:"player",id:JSON.parse(decodeURIComponent(b.dataset.player)),back:rememberRoom()};return render();}
  if(b.dataset.mstep){const x=JSON.parse(decodeURIComponent(b.dataset.mstep));mdraft[x.k+"."+x.key]=x.value;return renderSheet();}
  if(b.dataset.mpreset){const rows=C.mandatePlanner(game,P().pres);mdraft=Object.fromEntries(rows.flatMap(r=>r.items.map(it=>[r.key+"."+it.key,b.dataset.mpreset==="pref"&&it.pref?it.pref:it.value])));return renderSheet();}
  if(b.dataset.pstep){const [k,amt]=b.dataset.pstep.split(":");draft[k]=+amt;return renderSheet();}
  if(b.dataset.preset){const B=C.budgetPlanner(game,P().pres);draft={...B.presets[b.dataset.preset].budgets};return renderSheet();}
  if(b.dataset.more!=null){moreFeed=true;return render();}
  if(b.dataset.endmatch!=null)return endReplay();
  if(b.dataset.fix){const a=JSON.parse(decodeURIComponent(b.dataset.fix));endReplay();if(!replay){sheet=openFor(a);render();}return;}
  if(b.dataset.restart!=null){$("layer").innerHTML=`<div class="veil"><div class="sheet"><h2>Start a new game?</h2><p>Your saved club is replaced.</p><button class="btn" id="yesNew">Yes, start again</button> <button class="btn ghost" data-close>Keep playing</button></div></div>`;$("yesNew").onclick=async()=>{await DB.clear();location.reload();};}
});
window.__club={get game(){return game},get view(){return v},get replay(){return replay},get week(){return week().phase}};
boot();
})();
