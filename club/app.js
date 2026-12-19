"use strict";
// Playable club-building client. Everything shown comes from FrontOfficeClub.view(game) and
// FrontOfficeClub.preview(game, option), which read the one world state; every button goes
// through FrontOfficeClub.act() / startFacility(). Match replays use the engine's own events.
(function(){
const C=window.FrontOfficeClub,$=id=>document.getElementById(id);
const CLUB="1874 Northwich",SPEEDS=[0,900,320,80];
let data=null,game=null,v=null,tab="club",sheet=null,speed=0,timer=null,lastSave=0,busy=false,resumeSpeed=1,replay=null,floats=[],seenPause=new Set();
let watch=true;try{watch=localStorage.getItem("nc-watch")!=="0";}catch(e){}
const eur=n=>(n<0?"−€":"€")+Math.abs(Math.round(n)).toLocaleString("en-GB");
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const enc=o=>encodeURIComponent(JSON.stringify(o));
const MON=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],DAY=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
const fmt=iso=>{const d=new Date(iso+"T12:00:00Z");return DAY[d.getUTCDay()]+" "+d.getUTCDate()+" "+MON[d.getUTCMonth()];};
function toast(t){document.querySelectorAll(".toast").forEach(x=>x.remove());const d=document.createElement("div");d.className="toast";d.textContent=t;document.body.appendChild(d);setTimeout(()=>d.remove(),2800);}
const PURPOSE={bar:"Sells drinks on matchdays and on weekday evenings. Too small and fans go thirsty: money you never see.",kiosk:"Sells food on matchdays. Every fan it can't serve is money lost.",shop:"Sells shirts and scarves to everyone who comes through the gate.",turnstiles:"Lets the crowd in. Too few gates means queues, and fans who stop coming to the bar.",floodlights:"Lights evening football. LED lights cost less to run and, with an artificial pitch, let you hire it out at night.",pitch:"Where the first team plays and where youth and women's teams can train. Grass wears out; an artificial 3G pitch can be used all week.",hall:"A room to hire out for parties, meetings and wakes: income on days without football.",solar:"Panels on the clubhouse roof cut the energy bill."};
const ICON={bar:"🍺",kiosk:"🍔",shop:"👕",turnstiles:"🎟️",floodlights:"💡",pitch:"⚽",hall:"🎉",solar:"☀️",stand:"🏟️",facilities:"🏋️",people:"🙋",gate:"🎟️",wrench:"🔧",coin:"💶",ball:"⚽",hammer:"🔨",members:"🗳️"};

// ---------------------------------------------------------------- save (IndexedDB)
const DB={open(){return new Promise((ok,no)=>{const r=indexedDB.open("northwich-chairman",1);r.onupgradeneeded=()=>r.result.createObjectStore("saves");r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);});},
  async put(g){try{const db=await this.open();await new Promise((ok,no)=>{const t=db.transaction("saves","readwrite");t.objectStore("saves").put(g,"current");t.oncomplete=ok;t.onerror=()=>no(t.error);});}catch(e){console.warn("save failed",e);}},
  async get(){try{const db=await this.open();return await new Promise((ok,no)=>{const r=db.transaction("saves").objectStore("saves").get("current");r.onsuccess=()=>ok(r.result||null);r.onerror=()=>no(r.error);});}catch(e){return null;}},
  async clear(){try{const db=await this.open();db.transaction("saves","readwrite").objectStore("saves").delete("current");}catch(e){}}};
function save(){lastSave=v?.day||0;return DB.put(game);}

// ---------------------------------------------------------------- start
async function boot(){
  try{const inline=$("world-data");data=inline?JSON.parse(inline.textContent):await (await fetch("../play/england.json")).json();}
  catch(e){$("startStatus").textContent="Could not load the football data: "+e.message;return;}
  $("startStatus").textContent="Ready.";$("newBtn").disabled=false;
  const saved=await DB.get();
  if(saved?.world?.ops?.version){$("contBtn").hidden=false;$("contBtn").onclick=()=>{game=saved;begin();};}
  $("newBtn").onclick=()=>{$("startStatus").textContent="Building the world…";$("newBtn").disabled=true;
    setTimeout(()=>{const club=data.clubs.find(c=>c.name===CLUB);game=C.newGame(data,club.id,Date.now()%100000);begin();save();},30);};
}
function begin(){$("start").hidden=true;["hud","main","nav"].forEach(id=>$(id).hidden=false);refresh();if(v.day===0)toast("Tap the clubhouse bar to start building. Press ▶ to let time run.");}

// ---------------------------------------------------------------- clock and matches
function setSpeed(n){speed=n;if(n)resumeSpeed=n;clearTimeout(timer);if(n&&!replay)loop();renderHud();}
function loop(){
  clearTimeout(timer);if(!speed||replay)return;
  timer=setTimeout(()=>{
    if(busy)return loop();busy=true;const h0=game.history.length;
    let r;try{r=C.tick(game);}catch(e){busy=false;speed=0;toast("Error: "+e.message);console.error(e);return refresh();}
    busy=false;v=C.view(game);v.clubId=game.world.owner.club;
    if(v.ended){speed=0;save();return render();}
    const mine=game.history.slice(h0).flatMap(h=>(h.matches||[]).filter(m=>m.h===v.clubId||m.a===v.clubId).map(m=>({m,friendly:!m.league})));
    if(v.lastMatch&&v.lastMatch.date===v.date&&mine.some(x=>x.m.h===v.clubId&&!x.friendly))floatMoney();
    const pause=v.pending.find(p=>p.pause&&!seenPause.has(p.id));
    if(mine.length&&watch)startReplay(mine[mine.length-1]);
    if(pause){seenPause.add(pause.id);speed=0;sheet={kind:"pending",id:pause.id};save();}
    else if(r.season){speed=0;save();}
    else if(v.day-lastSave>=14)save();
    render();loop();
  },SPEEDS[speed]);
}
function floatMoney(){const m=v.lastMatch,val=l=>m.lines.find(x=>x.label===l)?.value||0;floats=[{k:"bar",t:"+"+eur(val("Bar"))},{k:"kiosk",t:"+"+eur(val("Food kiosk"))},{k:"turnstiles",t:"+"+eur(m.gate)}];setTimeout(()=>{floats=[];},2600);}
function startReplay({m,friendly}){
  const s=game.world,me=v.clubId,home=m.h===me,events=(m.events||[]).filter(e=>e.type==="goal"||e.type==="injury"||e.type==="red").sort((a,b)=>a.minute-b.minute);
  replay={m,friendly,home,events,minute:0,shown:[],hg:0,ag:0,done:false,ledger:home&&!friendly&&v.lastMatch&&v.lastMatch.date===v.date?v.lastMatch:null,hn:s.clubs[m.h]?.name,an:s.clubs[m.a]?.name};
  clearTimeout(timer);
  const step=()=>{if(!replay)return;replay.minute=Math.min(90,replay.minute+(friendly?6:2));
    for(const e of replay.events)if(e.minute<=replay.minute&&!replay.shown.includes(e)){replay.shown.push(e);if(e.type==="goal"){if(e.club===m.h)replay.hg++;else replay.ag++;}}
    if(replay.minute>=90){replay.done=true;replay.hg=m.hg;replay.ag=m.ag;renderMatch();return;}
    renderMatch();replay.timer=setTimeout(step,friendly?40:70);};
  renderMatch();replay.timer=setTimeout(step,300);
}
function endReplay(){if(replay)clearTimeout(replay.timer);replay=null;$("layer").innerHTML="";render();if(speed)loop();}
function renderMatch(){
  const r=replay;if(!r)return;const L=r.ledger;
  $("layer").innerHTML=`<div class="match"><div class="box">
    <div class="minute">${r.friendly?"Pre-season friendly":"League match"} · ${r.done?"Full time":r.minute+"′"}</div>
    <div class="board"><div class="t">${esc(r.hn)}</div><div class="score">${r.hg}–${r.ag}</div><div class="t">${esc(r.an)}</div></div>
    <div class="ev">${r.shown.map((e,i)=>`<div style="${i<r.shown.length-1?"animation:none":""}">${e.minute}′ ${e.type==="goal"?"⚽ "+esc(e.player)+(e.assist?` <span style="opacity:.7">(${esc(e.assist)})</span>`:""):e.type==="injury"?"🚑 "+esc(e.player)+" injured":"🟥 "+esc(e.player)} · ${esc(e.club===r.m.h?r.hn:r.an)}</div>`).join("")||(r.done?`<div style="opacity:.6">No goals</div>`:`<div style="opacity:.6">${r.home?"Kick-off at home":"Away at "+esc(r.hn)}</div>`)}</div>
    ${r.done&&L?`<div class="tiles"><div><b>${L.attendance}</b>fans in the ground</div><div><b>${eur(L.gate)}</b>gate money</div><div><b>${eur(L.extra)}</b>bar, food, shop and programmes, after costs</div><div class="miss"><b>${eur(L.lost)}</b>missed: fans who wanted food or a drink and got none</div></div>
      ${v.advice.filter(a=>a.bad&&a.act).slice(0,2).map(a=>`<div style="text-align:left;background:rgba(0,0,0,.3);border-radius:12px;padding:10px;margin:6px 0"><b>${esc(a.title)}</b><div class="small" style="opacity:.85">${esc(a.text)}</div><button class="btn gold sm" data-fix="${enc(a)}">${esc(a.label)}</button></div>`).join("")}`:""}
    <div style="margin-top:14px">${r.done?`<button class="btn gold" data-endmatch>Continue</button>`:`<button class="btn ghost" data-skip>Skip to full time</button>`}
    <label style="display:block;margin-top:10px;font-size:13px;opacity:.8"><input type="checkbox" id="watchBox" ${watch?"checked":""}> Show matches as they happen</label></div>
  </div></div>`;
}

// ---------------------------------------------------------------- actions
function act(a){
  try{a.type==="facility"?C.startFacility(game,a.key):C.act(game,a);toast(label(a));}catch(e){toast(e.message);}
  refresh();
}
function label(a){return a.type==="build"?(a.refurb?"Overhaul started":"Work has started: watch it on your ground"):a.type==="facility"||a.type==="stand"?"Work has started":a.type==="policy"||a.type==="ticketing"?"Policy changed":a.type==="hire"?"Hired":a.type==="fire"?"Let go":a.type==="shares"?"Share issue opened":a.type==="thanks"?"Volunteers' evening held":a.type==="answer"?"Decided":"Done";}
function refresh(){v=C.view(game);v.clubId=game.world.owner.club;render();}

// ---------------------------------------------------------------- render
function render(){if(!v)return;if(v.ended)return renderEnd();renderHud();renderNav();$("main").innerHTML=({club,build,run,members,league})[tab]();renderSheet();}
function voteToday(){return Math.max(0,Math.min(100,Math.round(18+v.trust*.8)));}
function ring(p,col,size=30){const r=size/2-3,c=2*Math.PI*r;return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true"><circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="rgba(255,255,255,.2)" stroke-width="5"/><circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="${col}" stroke-width="5" stroke-dasharray="${c*p/100} ${c}" transform="rotate(-90 ${size/2} ${size/2})" stroke-linecap="round"/></svg>`;}
function renderHud(){
  if(!v)return;const vote=voteToday(),n=v.next;
  $("hud").innerHTML=`<div class="in"><div class="r1">
    <svg class="crest" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 2 36 8v12c0 9-7 15-16 18C11 35 4 29 4 20V8z" fill="#fff"/><path d="M20 6 32 10v10c0 7-5 12-12 14C13 32 8 27 8 20V10z" fill="#1d5c38"/><text x="20" y="24" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-weight="800" font-size="10" fill="#fff">1874</text></svg>
    <div class="who"><b>${esc(v.club)}</b><span>${fmt(v.date)} ${v.date.slice(0,4)} · season ${v.seasonNo}</span></div>
    <div class="clock">${["❚❚","▶","▶▶","▶▶▶"].map((l,i)=>`<button class="${speed===i?"on":""}" data-speed="${i}" aria-label="${i?"speed "+i:"pause"}">${l}</button>`).join("")}</div></div>
    <div class="meters">
      <button class="meter ${v.money.cash<0?"neg":""}" data-tab="run">${ring(Math.max(0,Math.min(100,v.money.cash/400)),"#e8b931")}<div><b>${eur(v.money.cash)}</b><small>in the bank</small></div></button>
      <button class="meter" data-tab="members">${ring(vote,vote>=50?"#5fd38b":"#ff8a78")}<div><b>${vote}%</b><small>would re-elect you</small></div></button>
      <button class="meter" data-tab="league">${ring(Math.max(4,100-(v.rank-1)/(v.size-1)*100),"#9fd3ff")}<div><b>#${v.rank}</b><small>of ${v.size} in the league</small></div></button>
    </div>
    ${n?`<div class="next">${n.friendly?"First league match":"Next"}: <span class="vs">${n.home?"🏠 "+esc(n.opponent):"✈️ at "+esc(n.opponent)}</span> <span style="opacity:.8">(#${n.oppRank})</span> · ${n.days===0?"today":n.days===1?"tomorrow":"in "+n.days+" days"} ${v.form.length?"· "+v.form.map(f=>`<span class="pill ${f}">${f}</span>`).join(""):""}</div>`:""}</div>`;
}
function renderNav(){
  const items=[["club","🏟️","Ground",v.advice.some(a=>a.bad)||v.pending.length],["build","🔨","Build"],["run","⚙️","Run club"],["members","🗳️","Members"],["league","🏆","League"]];
  $("nav").innerHTML=items.map(([k,i,l,dot])=>`<button class="${tab===k?"on":""}" data-tab="${k}"><span style="font-size:20px">${i}</span>${l}${dot?'<span class="dot"></span>':""}</button>`).join("");
}
const chips=c=>`<div class="chips">${(c||[]).map(x=>`<span class="chip ${x.good===true?"g":x.good===false?"b":""}">${esc(x.text)}</span>`).join("")}</div>`;
const pips=(n,max)=>`<span class="pips">${Array.from({length:max},(_,i)=>`<i class="${i<n?"on":""}"></i>`).join("")}</span>`;
const condBar=c=>`<div class="bar ${c<45?"x":c<65?"w":""}"><i style="width:${Math.max(0,Math.min(100,c))}%"></i></div>`;

// ---------------------------------------------------------------- the ground (illustration)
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

// ---------------------------------------------------------------- tabs
function club(){
  const pend=v.pending.map(p=>`<div class="adv bad"><div class="ico" style="font-size:22px">💬</div><div class="txt"><b>${esc(p.title)}</b><div class="small soft">Someone wants an answer from you</div><button class="btn sm" data-open="${enc({kind:"pending",id:p.id})}">Answer</button></div></div>`).join("");
  const adv=v.advice.map(a=>`<div class="adv ${a.bad?"bad":"tip"}"><div class="ico" style="font-size:22px">${ICON[a.icon]||"•"}</div><div class="txt"><b>${esc(a.title)}</b><div class="small soft">${esc(a.text)}</div>${a.act?`<button class="btn sm" data-open="${enc(openFor(a))}">${esc(a.label)}</button>`:a.sel?`<button class="btn sm ghost" data-open="${enc(openFor(a))}">Look</button>`:""}</div></div>`).join("");
  const busyList=[...v.assets.filter(a=>a.project).map(a=>({n:a.project.name,p:a.project.status==="awaiting-grant"?0:1-a.project.left/a.project.days,t:a.project.status==="awaiting-grant"?"waiting for the grant":a.project.status==="paused"?"stopped: no money":a.project.left+" days"})),...v.stands.filter(s=>s.project).map(s=>({n:s.project.name,p:1-s.project.remaining/s.project.total,t:s.project.remaining+" weeks"})),...v.facilities.filter(f=>f.active).map(f=>({n:f.name,p:1-f.active.remaining/f.active.total,t:f.active.remaining+" weeks"}))];
  return `<div class="cols"><div>
    <div class="card scene">${scene()}<div class="hint">Tap any building</div></div>
    ${busyList.length?`<div class="card"><h3>🔨 Being built</h3>${busyList.map(b=>`<div style="margin:8px 0"><div class="row"><b style="flex:1">${esc(b.n)}</b><span class="small soft">${esc(b.t)}</span></div>${condBar(Math.round(b.p*100))}</div>`).join("")}</div>`:""}
  </div><div>
    <h2>${pend||v.advice.length?"Needs you":"All quiet"}</h2>${pend}${adv||`<div class="card small soft">Nothing urgent. Build something that pays back, or press ▶.</div>`}
    <h2>At the club</h2><div class="card feed">${v.news.filter(n=>n.kind!=="engine").slice(0,8).map(n=>`<div><span class="d">${fmt(n.date)}</span> <b>${esc(n.title)}</b>${n.text?`<div class="small soft">${esc(n.text)}</div>`:""}${n.chain?`<ul class="chain">${n.chain.filter(Boolean).map(c=>`<li>${esc(c)}</li>`).join("")}</ul>`:""}</div>`).join("")}</div>
  </div></div>`;
}
function openFor(a){if(a.act&&(a.act.type==="thanks"||a.act.type==="shares"||a.act.type==="policy"))return {kind:"action",act:a.act};if(a.sel?.startsWith("stand"))return {kind:"stand",i:+a.sel.slice(5)};if(a.sel)return {kind:"asset",key:a.sel};return {kind:"action",act:a.act};}
function tileAsset(a){
  const busy=a.project,opt=a.options[0],p=opt&&!busy?C.preview(game,{type:"build",asset:a.key,level:opt.level}):null,main=p?.chips.find(c=>c.good===true&&/per home match|a week between|fans served|hours/.test(c.text));
  return `<button class="tile" data-open="${enc({kind:"asset",key:a.key})}"><div style="font-size:30px">${ICON[a.key]}</div><b>${esc(a.name)}</b>${pips(a.level,a.max)}<div class="small soft">${esc(a.now)}</div>
    ${busy?`<span class="badge busy">🔨 building</span>`:opt?`${main?`<span class="small" style="color:var(--good);font-weight:600">${esc(main.text)}</span>`:""}<span class="cost">${eur(opt.cost)}${p?.payback?` <span class="badge">back in ${p.payback} seasons</span>`:""}</span>`:`<span class="badge max">fully built</span>`}</button>`;
}
function build(){
  const A=Object.fromEntries(v.assets.map(a=>[a.key,a]));
  const stands=v.stands.map(s=>`<button class="tile" data-open="${enc({kind:"stand",i:s.index})}"><div style="font-size:30px">🏟️</div><b>${esc(s.name)} stand</b><div class="small soft">${s.seats} places · ${s.roof?"roof":"open"} · ${s.condition}%</div>${condBar(s.condition)}${s.project?`<span class="badge busy">🔨 ${esc(s.project.name)}</span>`:`<span class="cost">from ${eur(Math.min(...[s.renovate,s.expand,s.roofQuote].filter(Boolean).map(q=>q.cost)))}</span>`}</button>`).join("");
  const fac=`<button class="tile" data-open="${enc({kind:"facility"})}"><div style="font-size:30px">🏋️</div><b>Training ground &amp; club buildings</b><div class="small soft">Training, medical, academy, community, commercial…</div><span class="small" style="color:var(--good);font-weight:600">Makes the team stronger or the club bigger</span><span class="cost">from ${eur(Math.min(...v.facilities.map(f=>f.quote.cost)))}</span></button>`;
  return `<h2>Matchday: what fans spend</h2><div class="grid">${["bar","kiosk","shop","turnstiles"].map(k=>tileAsset(A[k])).join("")}</div>
    <h2>The ground</h2><div class="grid">${stands}${["pitch","floodlights"].map(k=>tileAsset(A[k])).join("")}</div>
    <h2>Club and community</h2><div class="grid">${fac}${["hall","solar"].map(k=>tileAsset(A[k])).join("")}</div>
    <p class="small soft">Every number here is worked out with the same sums the game uses, at your average crowd of ${v.crowd}. Build as many things at once as you can pay for: you pay as the work goes on.</p>`;
}
function optCard({title,sub,prev,buttons,cur}){return `<div class="opt ${cur?"cur":""}"><div class="row"><b style="flex:1">${esc(title)}</b>${sub?`<span class="small soft">${esc(sub)}</span>`:""}</div>${prev?chips(prev.chips):""}${prev?.payback?`<span class="badge">pays back in ${prev.payback} seasons</span> `:""}${prev?.note?`<div class="small" style="color:var(--bad)">${esc(prev.note)}</div>`:""}<div>${buttons||""}</div></div>`;}
const doBtn=(a,text,cls="",dis=false)=>`<button class="btn sm ${cls}" data-act="${enc(a)}" ${dis?"disabled":""}>${esc(text)}</button>`;
function run(){
  const P=v.policyOptions,pol=key=>`<div class="card"><h3>${esc(P[key].label)}</h3>${Object.entries(P[key].options).map(([k,l])=>{const cur=v.policies[key]===k,p=cur?null:C.preview(game,{type:"policy",key,value:k});return optCard({title:l,cur,sub:cur?"now":"",prev:p,buttons:cur?"":doBtn({type:"policy",key,value:k},"Switch to this","ghost")});}).join("")}</div>`;
  const tick=`<div class="card"><h3>Ticket prices</h3>${v.ticketing.options.map(o=>{const cur=v.ticketing.current===o.key,p=cur?null:C.preview(game,{type:"ticketing",key:o.key});return optCard({title:o.name+" · €"+o.price,cur,sub:cur?"now · about "+o.crowd+" fans":"",prev:p,buttons:cur?"":doBtn({type:"ticketing",key:o.key},"Switch to this","ghost")});}).join("")}</div>`;
  const staff=`<div class="card"><h3>Paid staff</h3>${v.staff.map(s=>{const p=C.preview(game,{type:s.hired?"fire":"hire",role:s.key});return optCard({title:s.name+" · €"+s.wage+"/week",sub:s.hired?"employed":"",cur:s.hired,prev:p,buttons:doBtn({type:s.hired?"fire":"hire",role:s.key},s.hired?"Let go":"Hire",s.hired?"ghost":"")});}).join("")}</div>`;
  const thanks=C.preview(game,{type:"thanks"}),shares=C.preview(game,{type:"shares"}),m=v.money,w=v.weekly;
  return `<div class="cols"><div>
    <h2>Money</h2><div class="card"><div class="two"><div class="stat"><b>${eur(m.cash)}</b>in the bank</div><div class="stat"><b>${eur(m.committed)}</b>still to pay on building work</div><div class="stat"><b>${eur(m.debt)}</b>loans owed</div><div class="stat"><b>${eur(m.contingent)}</b>grants applied for</div></div>
      <h3 style="margin-top:12px">A normal week between matches</h3>${[["Pitch hire",w.rent],["Function room",w.hall],["Bar on weekday evenings",w.evening],["Upkeep of the ground",-w.upkeep],["Paid staff",-w.wages]].map(([l,n])=>`<div class="row small" style="justify-content:space-between;padding:3px 0"><span>${l}</span><b style="color:${n<0?"var(--bad)":n>0?"var(--good)":"inherit"}">${eur(n)}</b></div>`).join("")}<div class="row" style="justify-content:space-between;border-top:1px solid var(--line);padding-top:4px"><b>Net per week</b><b>${eur(w.net)}</b></div>
      <p class="small soft">Plus every home match: gate money and what fans spend. Player wages and league costs run through the engine.</p></div>
    ${optCard({title:"Community share issue",sub:"members invest",prev:shares,buttons:doBtn({type:"shares"},"Open a share issue","gold")})}
    ${optCard({title:"Volunteers' evening",sub:"€600",prev:thanks,buttons:doBtn({type:"thanks"},"Hold one")})}
    ${staff}</div><div><h2>How the club runs</h2>${pol("pitch")}${pol("bar")}${pol("upkeep")}${tick}</div></div>`;
}
function members(){
  const vote=voteToday(),id=v.identity,tot=Object.values(id.tallies).reduce((a,b)=>a+b,0)||1;
  const names={community:"🏘️ The town's club",commercial:"💼 The business club",football:"⚽ The football club",prudence:"🧮 The careful club",benefactor:"💰 The backer's club"};
  const ang=p=>Math.PI*(1-p/100),pt=(p,r)=>[150+r*Math.cos(ang(p)),150-r*Math.sin(ang(p))];
  const [x1,y1]=pt(Math.max(.5,vote),110),[mx,my]=pt(50,126),[mx2,my2]=pt(50,92);
  const gauge=`<svg viewBox="0 0 300 184" style="width:100%;max-width:360px;display:block;margin:0 auto"><path d="M40 150 A110 110 0 0 1 260 150" fill="none" stroke="var(--line)" stroke-width="22"/><path d="M40 150 A110 110 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)}" fill="none" stroke="${vote>=50?"var(--good)":"var(--bad)"}" stroke-width="22"/><line x1="${mx.toFixed(1)}" y1="${my.toFixed(1)}" x2="${mx2.toFixed(1)}" y2="${my2.toFixed(1)}" stroke="var(--ink)" stroke-width="3"/><text x="150" y="140" text-anchor="middle" font-size="48" font-weight="800" fill="var(--ink)" font-family="Barlow Condensed,sans-serif">${vote}%</text><text x="150" y="176" text-anchor="middle" font-size="14" fill="var(--soft)">would vote for you today · 50% needed</text></svg>`;
  return `<div class="cols"><div>
    <div class="card" style="text-align:center"><h2 style="margin-bottom:0">The members' vote</h2>${gauge}<p class="small">Members' trust ${v.trust}/100. The vote is every summer at the AGM. If trust hits 0 during the season, an extraordinary meeting throws you out.</p></div>
    <div class="card"><h3>Why their trust moved</h3>${v.trustLog.length?v.trustLog.slice(0,12).map(t=>`<div class="row small" style="padding:4px 0;border-bottom:1px solid var(--line)"><b style="width:44px;color:${t.delta>=0?"var(--good)":"var(--bad)"}">${t.delta>0?"+":""}${t.delta}</b><span style="flex:1">${esc(t.reason)}</span><span class="soft">${fmt(t.date)}</span></div>`).join(""):`<p class="small soft">Members form a view every four weeks: about matchdays, the pitch, volunteers, money and whether anything changes. Results on the pitch move it too.</p>`}</div>
  </div><div>
    <div class="card"><h3>What the club is becoming</h3><div style="font:800 28px 'Barlow Condensed',sans-serif">${esc(id.key?names[id.key]:"Not yet known")}</div><p class="small soft">You never choose this. It grows from what you build and decide. Members reward a club that knows what it is.</p>
      ${Object.entries(id.tallies).map(([k,n])=>`<div class="row small" style="margin:4px 0"><span style="width:150px">${names[k]}</span><div class="bar" style="flex:1"><i style="width:${Math.round(n/tot*100)}%"></i></div></div>`).join("")}</div>
    <div class="card"><div class="two"><div class="stat"><b>${v.members.toLocaleString("en-GB")}</b>members</div><div class="stat"><b>${v.volunteers.count}</b>volunteers · morale ${v.volunteers.morale}</div><div class="stat"><b>${v.volunteers.available}</b>turn up on matchday</div><div class="stat"><b>${v.volunteers.need}</b>matchday jobs</div></div></div>
    <div class="card"><h3>To go up a league, the ground needs</h3>${v.grading.map(g=>`<div class="small" style="padding:3px 0">${g.ok?"✅":"⬜"} ${esc(g.label)}</div>`).join("")}<p class="small soft">Simplified, and shown as advice: the engine does not refuse promotion on it yet.</p></div>
    ${v.seasons.length?`<div class="card"><h3>Your seasons</h3>${v.seasons.map(s=>`<div class="small">${s.year}/${String(s.year+1).slice(2)} · #${s.rank} · crowd ${s.attendance} · ${s.election?s.election.yes+"% at the AGM":""}</div>`).join("")}</div>`:""}
    <button class="btn ghost" data-restart>Start a new game</button></div></div>`;
}
function league(){
  const mine=game.history.filter(h=>h.matches&&h.matches.length).flatMap(h=>h.matches.filter(m=>m.h===v.clubId||m.a===v.clubId).map(m=>({m,date:h.date}))).slice(-8).reverse();
  const name=id=>esc(game.world.clubs[id]?.name||"");
  return `<div class="cols"><div><h2>Results</h2>${mine.length?mine.map(({m,date})=>{const home=m.h===v.clubId,us=home?m.hg:m.ag,them=home?m.ag:m.hg,r=us>them?"W":us<them?"L":"D";return `<div class="card"><div class="row"><span class="pill ${r}">${r}</span><b style="flex:1">${name(m.h)} ${m.hg}–${m.ag} ${name(m.a)}</b><span class="small soft">${date?fmt(date):""}</span></div><div class="small soft" style="margin-top:4px">${m.league?"":"Friendly · "}${(m.goals||[]).map(g=>`⚽ ${g.minute}′ ${esc(g.player)}`).join(" · ")||"No goals"}</div></div>`;}).join(""):`<div class="card small soft">No matches yet. Pre-season starts soon.</div>`}</div>
    <div><h2>${esc(v.league)}</h2><div class="card tbl"><table><tr><th>#</th><th>Club</th><th class="n">P</th><th class="n">GD</th><th class="n">Pts</th></tr>${v.table.map(r=>`<tr class="${r.me?"me":""}"><td>${r.pos}</td><td>${esc(r.name)}</td><td class="n">${r.p}</td><td class="n">${r.gd}</td><td class="n">${r.pts}</td></tr>`).join("")}</table></div>
    <p class="small soft">The board's football target: ${esc(v.objective)}. Missing it costs trust at the end of the season.</p></div></div>`;
}

// ---------------------------------------------------------------- sheets
function renderSheet(){
  if(replay)return;
  if(!sheet){$("layer").innerHTML="";return;}
  let body="";
  if(sheet.kind==="asset"){
    const a=v.assets.find(x=>x.key===sheet.key);
    const opts=a.project?"":a.options.map(o=>{const p=C.preview(game,{type:"build",asset:a.key,level:o.level}),bank=C.bankDecision(game,o.cost);
      return optCard({title:o.name,sub:eur(o.cost)+" · "+o.days+" days",prev:p,buttons:doBtn({type:"build",asset:a.key,level:o.level},"Build · pay as it goes")+" "+doBtn({type:"build",asset:a.key,level:o.level,funding:"loan"},bank.ok?"Bank loan":"Bank says no","ghost",!bank.ok)+(o.grant?" "+doBtn({type:"build",asset:a.key,level:o.level,funding:"grant"},"Apply for "+eur(o.grant)+" grant","gold"):"")});}).join("");
    const ref=!a.project&&a.condition<90?optCard({title:"Overhaul",sub:eur(a.refurb.cost)+" · "+a.refurb.days+" days",prev:C.preview(game,{type:"build",asset:a.key,refurb:true}),buttons:doBtn({type:"build",asset:a.key,refurb:true},"Overhaul","ghost")}):"";
    body=`<div class="top"><div class="ico" style="font-size:26px">${ICON[a.key]}</div><div><h2 style="margin:0">${esc(a.name)}</h2>${pips(a.level,a.max)}</div><button class="x" data-close aria-label="Close">✕</button></div>
      <p>${esc(PURPOSE[a.key])}</p><div class="cmp"><div><span class="soft small">Now</span><b>${esc(a.now)}</b>${esc(a.service)}</div><div></div><div><span class="soft small">Condition</span><b>${a.condition}%</b>${condBar(a.condition)}</div></div>
      ${a.project?`<div class="opt"><b>🔨 ${esc(a.project.name)}</b><p class="small">${a.project.status==="awaiting-grant"?"Waiting for the grant decision.":a.project.status==="paused"?"Stopped: the club ran out of money. It restarts when there is cash.":a.project.left+" of "+a.project.days+" days to go."}</p></div>`:""}
      ${opts||(!a.project?`<p class="soft">Fully built.</p>`:"")}${ref}`;
  }else if(sheet.kind==="stand"){
    const s=v.stands[sheet.i],q=[["renovate","Renovate",s.renovate],["expand","Extend",s.expand],["roof","Put a roof on",s.roofQuote]].filter(x=>x[2]);
    body=`<div class="top"><div class="ico" style="font-size:26px">🏟️</div><div><h2 style="margin:0">${esc(s.name)} stand</h2><span class="small soft">${s.seats} places · ${s.roof?"covered":"open to the rain"}</span></div><button class="x" data-close aria-label="Close">✕</button></div>
      <p>Where your fans stand and sit. Below 45% condition the safety officer closes a quarter of it.</p><div class="cmp"><div><span class="soft small">Places</span><b>${s.seats}</b></div><div></div><div><span class="soft small">Condition</span><b>${s.condition}%</b>${condBar(s.condition)}</div></div>
      ${s.project?`<div class="opt"><b>🔨 ${esc(s.project.name)}</b><p class="small">${s.project.remaining} weeks to go.</p></div>`:q.map(([k,l,x])=>optCard({title:l,sub:eur(x.cost)+" · "+x.weeks+" weeks",prev:C.preview(game,{type:"stand",kind:k,index:s.index}),buttons:doBtn({type:"stand",kind:k,index:s.index},"Pay from cash","",!x.available)+(x.loan?" "+doBtn({type:"stand",kind:k,index:s.index,finance:true},"Borrow "+eur(x.loan),"ghost",!x.available):"")})).join("")}`;
  }else if(sheet.kind==="facility"){
    body=`<div class="top"><div class="ico" style="font-size:26px">🏋️</div><div><h2 style="margin:0">Training ground &amp; club buildings</h2><span class="small soft">These change the football itself</span></div><button class="x" data-close aria-label="Close">✕</button></div>
      ${v.facilities.map(f=>f.active?optCard({title:f.name,sub:"🔨 "+f.active.remaining+" weeks to go"}):f.quote.level>=5?optCard({title:f.name,sub:"maximum level"}):optCard({title:f.name+" · level "+f.level+" → "+(f.level+1),sub:eur(f.quote.cost)+" · "+f.quote.weeks+" weeks",prev:C.preview(game,{type:"facility",key:f.key}),buttons:doBtn({type:"facility",key:f.key},"Build","",!f.quote.available)})).join("")}`;
  }else if(sheet.kind==="action"){
    const a=sheet.act,p=C.preview(game,a);
    body=`<div class="top"><h2 style="margin:0">${a.type==="thanks"?"Volunteers' evening":a.type==="shares"?"Community share issue":"Change how the club runs"}</h2><button class="x" data-close aria-label="Close">✕</button></div>${optCard({title:a.type==="policy"?v.policyOptions[a.key].options[a.value]:a.type==="thanks"?"€600: food, a quiz and a thank-you":"Members buy shares in their own club",prev:p,buttons:doBtn(a,"Do it","gold")})}`;
  }else if(sheet.kind==="pending"){
    const p=v.pending.find(x=>x.id===sheet.id);if(!p){sheet=null;$("layer").innerHTML="";return;}
    const who={volunteers:"🙋 Volunteer coordinator","grant-offer":"🏛️ County FA",benefactor:"💰 Local businessman",proposal:"🏗️ Head of buildings","engine-event":"📣 At the club"}[p.kind]||"📣";
    body=`<div class="top"><div><span class="small soft">${esc(who)}</span><h2 style="margin:2px 0 0">${esc(p.title)}</h2></div><button class="x" data-close aria-label="Later">✕</button></div><p>${esc(p.text)}</p>${p.chain?`<ul class="chain">${p.chain.filter(Boolean).map(c=>`<li>${esc(c)}</li>`).join("")}</ul>`:""}
      ${p.choices.map(c=>`<div class="opt"><b>${esc(c.label)}</b>${chips(c.impact)}<button class="btn sm" data-act="${enc({type:"answer",id:p.id,key:c.key})}">Choose</button></div>`).join("")}
      <p class="small soft">No answer within ${Math.max(0,p.expires-v.day)} days and “${esc(p.choices[p.choices.length-1].label)}” happens.</p>`;
  }
  $("layer").innerHTML=`<div class="veil" data-veil><div class="sheet" role="dialog" aria-modal="true">${body}</div></div>`;
}
function renderEnd(){
  $("nav").hidden=true;renderHud();
  $("main").innerHTML=`<div class="card" style="margin-top:20px;border:2px solid var(--bad)"><h2>You are no longer chairman</h2><p>${esc(v.ended.reason)}.</p><p class="small">${v.seasons.length} season(s) · ${v.members} members · ${v.volunteers.count} volunteers · the club was becoming: ${esc(v.identity.label)}.</p>
    <h3>What the members held against you</h3>${v.trustLog.filter(t=>t.delta<0).slice(0,6).map(t=>`<div class="small">${t.delta} · ${esc(t.reason)}</div>`).join("")}<button class="btn gold" data-restart style="margin-top:12px">Stand again</button></div>`;
  $("layer").innerHTML="";
}

// ---------------------------------------------------------------- input
document.addEventListener("click",e=>{
  const b=e.target.closest("[data-speed],[data-tab],[data-open],[data-act],[data-close],[data-veil],[data-restart],[data-endmatch],[data-skip],[data-fix],#watchBox");if(!b)return;
  if(b.id==="watchBox"){watch=b.checked;try{localStorage.setItem("nc-watch",watch?"1":"0");}catch(x){}return;}
  if(b.dataset.veil!=null&&e.target!==b)return;
  if(b.dataset.speed!=null)return setSpeed(+b.dataset.speed);
  if(b.dataset.tab){tab=b.dataset.tab;sheet=null;window.scrollTo(0,0);return render();}
  if(b.dataset.open){sheet=JSON.parse(decodeURIComponent(b.dataset.open));return render();}
  if(b.dataset.close!=null||b.dataset.veil!=null){sheet=null;return render();}
  if(b.dataset.act){const a=JSON.parse(decodeURIComponent(b.dataset.act));act(a);if(a.type==="answer"||a.type==="build"||a.type==="stand"||a.type==="facility"||a.type==="thanks"||a.type==="shares")sheet=null;if(a.type==="answer"&&!v.pending.some(p=>p.pause)&&resumeSpeed&&!speed)setSpeed(resumeSpeed);return render();}
  if(b.dataset.skip!=null){if(replay)replay.minute=89;return;}
  if(b.dataset.endmatch!=null)return endReplay();
  if(b.dataset.fix){const a=JSON.parse(decodeURIComponent(b.dataset.fix));endReplay();tab="club";sheet=openFor(a);return render();}
  if(b.dataset.restart!=null){speed=0;clearTimeout(timer);$("layer").innerHTML=`<div class="veil"><div class="sheet"><h2>Start a new game?</h2><p>Your saved club is replaced.</p><button class="btn" id="yesNew">Yes, start again</button> <button class="btn ghost" data-close>Keep playing</button></div></div>`;$("yesNew").onclick=async()=>{await DB.clear();location.reload();};}
});
window.__club={get game(){return game},get view(){return v},get replay(){return replay},tick:()=>{C.tick(game);refresh();}};
boot();
})();
