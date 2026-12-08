"use strict";
/* The Commissioner — phone-first interface. All game logic lives in commissioner.js and the engine. */
const E=FootballSim,C=Commissioner,app=document.getElementById("app"),bar=document.getElementById("status"),KEY="commissioner-save-v7";
let lastVote=null,D,S,G=null,tab="office",busy=false,progress="",pick={country:"ENG",stage:"choose",platform:null},chapter=null;
const esc=x=>String(x??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const money=C.money,pct=x=>Math.round(x);
const moodColor=m=>m<30?"#b55247":m<45?"#d9a24a":m<60?"#9aa889":"#3c7a50";
const moodWord=m=>m<30?"Hostile":m<45?"Wary":m<60?"Neutral":m<75?"Friendly":"Loyal";
const short=n=>String(n||"").replace(/ (F\.C\.|A\.F\.C\.|FC|AFC|CF|C\.F\.)$/,"");
const club=id=>S.clubs[id]?short(S.clubs[id].name):id;
const nation=code=>(E.nationLabel?E.nationLabel(code):code);
/* ---------- storage ---------- */
let db=null;
const openStore=()=>new Promise((res,rej)=>{const r=indexedDB.open(KEY,1);r.onupgradeneeded=()=>r.result.createObjectStore("saves");r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);});
const readSave=()=>new Promise((res,rej)=>{const r=db.transaction("saves").objectStore("saves").get("current");r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);});
function save(){if(!db)return;try{db.transaction("saves","readwrite").objectStore("saves").put({S,G},"current");}catch(e){console.warn(e);}}
function resetSave(){if(!db){location.reload();return;}const tx=db.transaction("saves","readwrite");tx.objectStore("saves").delete("current");tx.oncomplete=()=>location.reload();}
/* ---------- helpers ---------- */
function phaseLabel(){if(!G)return "";if(S.phase==="complete")return "Season over";if(S.phase==="summer")return "Summer";if(S.phase==="winter")return "Winter window · week "+S.week;return "Week "+S.week+" of "+E.WEEKS;}
function line(a,b){return '<div class="line"><span>'+a+'</span><span>'+b+'</span></div>';}
function pips(n,max=6){return "●".repeat(Math.max(0,n))+"○".repeat(Math.max(0,max-n));}
function opts(list,attr){return '<div class="options">'+list.map(o=>'<button data-'+attr+'="'+esc(o.id)+'" '+(o.disabled||busy?"disabled":"")+'>'+esc(o.label)+'<small>'+esc(o.detail)+'</small></button>').join("")+'</div>';}
function renderStatus(){
 if(!G){bar.innerHTML="";return;}
 const conf=G.confidence;
 bar.innerHTML='<div title="Congress confidence. Below 30 triggers a no-confidence motion."><small>Confidence</small><b>'+pct(conf)+'</b><div class="bar"><i class="'+(conf<35?"low":"")+'" style="width:'+conf+'%"></i><em></em></div></div>'+
 '<div title="Influence buys meetings, deals and extraordinary congresses."><small>Influence</small><b class="pips">'+pips(G.influence)+'</b></div>'+
 '<div title="Federation treasury: pays the national coach, staff, programmes and rescues."><small>Treasury</small><b>'+money(G.treasury)+'</b></div>'+
 '<div title="Supporters\' mood."><small>Supporters</small><b>'+moodWord(G.fans)+'</b><div class="bar"><i class="'+(G.fans<35?"low":"")+'" style="width:'+G.fans+'%"></i></div></div>';
}
const TABS=[["office","Week"],["rules","Rules"],["congress","Congress"],["national","Nation"],["table","League"],["press","News"]];
function render(){
 if(!S)return;renderStatus();
 document.getElementById("mast").textContent=G?C.COUNTRIES[G.country]+" · "+S.year+"/"+String(S.year+1).slice(-2)+" · "+phaseLabel()+" · Mandate "+G.mandate:"A mandate to change the game.";
 if(!G){app.innerHTML=pick.stage==="brief"?briefScreen():startScreen();return;}
 const unread=G.news.length&&G.news[0].seen!==true;
 let h='<nav>'+TABS.map(([k,n])=>'<button data-tab="'+k+'" class="'+(tab===k?"active":"")+'">'+n+(k==="congress"&&C.congressOpen(S,G)?'<span class="dot"></span>':"")+(k==="press"&&unread&&tab!=="press"?'<span class="dot"></span>':"")+'</button>').join("")+'</nav>';
 h+=({office,rules,congress,national,table,press}[tab])();
 h+='<p class="muted" id="progress">'+esc(progress)+'</p><button class="small" data-a="reset" '+(busy?"disabled":"")+'>New career</button>';
 app.innerHTML=h;
}
/* ---------- start ---------- */
function startScreen(){
 const countries=Object.keys(C.COUNTRIES).filter(k=>Object.values(S.leagues).some(l=>l.country===k&&l.tier===2));
 return '<h2>Take office</h2><p>You are the new president of a national football federation. You do not run a club. You write the rules every club plays by, appoint the national coach and answer to Congress.</p>'+
 '<div class="card"><div class="label">How it works</div>'+
 line("<b>The rulebook</b> · 19 rules in five chapters","")+
 '<p class="muted" style="margin:4px 0 8px">Television money, the competition format, financial regulation, talent and the national team, supporters. Most rules have three levels. Congress votes on up to three motions every summer.</p>'+
 line("<b>The week</b> · two appointments","")+
 '<p class="muted" style="margin:4px 0 8px">The season runs week by week. Lunch with bloc leaders, hold press conferences, draft bills, visit the national team. The blocs make demands, and Congress votes on their motions if you turn them down.</p>'+
 line("<b>The national team</b> · your coach, your rules","")+
 '<p class="muted" style="margin:4px 0 8px">The best players of your nation play qualifiers, the Nations League, the Euros and the World Cup. You hire the coach, fund the staff and decide what clubs owe the national side.</p>'+
 line("<b>Your mandate</b> · confidence and re-election","")+
 '<p class="muted" style="margin:4px 0 8px">Fall below 30 confidence and Congress can remove you. After three seasons a rival stands against you. You promise to improve two of six pillars.</p></div>'+
 '<label class="label">Federation</label><br><select id="country" style="width:100%;margin:6px 0 12px">'+countries.map(k=>'<option value="'+k+'" '+(k===pick.country?"selected":"")+'>'+C.COUNTRIES[k]+'</option>').join("")+'</select>'+
 '<button class="primary" data-a="brief">Read the state of the game</button>';
}
/* ---------- visuals ---------- */
const FLAG={ENG:'<rect width="30" height="20" fill="#fff"/><rect x="12" width="6" height="20" fill="#c8102e"/><rect y="7" width="30" height="6" fill="#c8102e"/>',NLD:'<rect width="30" height="7" fill="#ae1c28"/><rect y="7" width="30" height="6" fill="#fff"/><rect y="13" width="30" height="7" fill="#21468b"/>',ESP:'<rect width="30" height="20" fill="#aa151b"/><rect y="5" width="30" height="10" fill="#f1bf00"/>',FRA:'<rect width="10" height="20" fill="#002395"/><rect x="10" width="10" height="20" fill="#fff"/><rect x="20" width="10" height="20" fill="#ed2939"/>',DEU:'<rect width="30" height="7" fill="#000"/><rect y="7" width="30" height="6" fill="#dd0000"/><rect y="13" width="30" height="7" fill="#ffce00"/>',ITA:'<rect width="10" height="20" fill="#009246"/><rect x="10" width="10" height="20" fill="#fff"/><rect x="20" width="10" height="20" fill="#ce2b37"/>'};
const flag=(code,w=22)=>'<svg class="flag" width="'+w+'" height="'+Math.round(w*2/3)+'" viewBox="0 0 30 20" aria-label="'+esc(code)+'">'+(FLAG[code]||'<rect width="30" height="20" fill="#ccc"/>')+'</svg>';
const BLOC_COLOR={elite:"#c9a227",middle:"#5b8c6a",strugglers:"#b55247",league:"#6d7f9a"};
const PILLAR_ICON={competition:"⚖",finance:"€",talent:"✦",europe:"★",fans:"♥",national:"⚑"};
/* Six-axis radar: rank 1 at the rim, rank 6 at the centre. */
function radar(ranks,of,platform){
 const P=C.PILLARS,cx=150,cy=128,R=96,pt=(i,r)=>{const a=-Math.PI/2+i*2*Math.PI/P.length;return [cx+Math.cos(a)*r,cy+Math.sin(a)*r];};
 const ring=k=>P.map((_,i)=>pt(i,R*k).join(",")).join(" ");
 const val=r=>R*(.18+.82*(of-r)/(of-1));
 let s='<svg viewBox="0 0 300 260" class="radar" role="img" aria-label="Rank per pillar">';
 for(const k of [1,.66,.33])s+='<polygon points="'+ring(k)+'" fill="none" stroke="#d8d4c4"/>';
 P.forEach((p,i)=>{const [x,y]=pt(i,R);s+='<line x1="'+cx+'" y1="'+cy+'" x2="'+x+'" y2="'+y+'" stroke="#e3e0d4"/>';});
 s+='<polygon points="'+P.map((p,i)=>pt(i,val(ranks[p.id])).join(",")).join(" ")+'" fill="rgba(35,75,55,.25)" stroke="#234b37" stroke-width="2"/>';
 P.forEach((p,i)=>{const [x,y]=pt(i,val(ranks[p.id])),[lx,ly]=pt(i,R+20),star=platform?.includes(p.id);s+='<circle cx="'+x+'" cy="'+y+'" r="4.5" fill="'+(ranks[p.id]>=of-1?"#b55247":ranks[p.id]<=2?"#3c7a50":"#d9a24a")+'"/><text x="'+lx+'" y="'+ly+'" text-anchor="middle" dominant-baseline="middle" font-size="11" font-family="system-ui" font-weight="'+(star?"700":"500")+'" fill="#232a24">'+(star?"★ ":"")+esc(p.name.replace("Financial health","Finance"))+'</text><text x="'+lx+'" y="'+(ly+13)+'" text-anchor="middle" font-size="10" font-family="system-ui" fill="#626d61">#'+ranks[p.id]+'</text>';});
 return s+'</svg>';
}
/* The six nations in order for one pillar, ours highlighted. */
function rankStrip(order,me){return '<div class="strip">'+order.map((x,i)=>'<span class="'+(x.code===me?"me":"")+'"><b>'+(i+1)+'</b>'+flag(x.code,18)+'</span>').join("")+'</div>';}
/* Every top-flight squad by strength, coloured by bloc. */
function ladder(country,blocMap){
 const top=C.scope(S,country).filter(c=>c.tier===1).map(c=>({c,st:E.strength(c)})).sort((a,b)=>b.st-a.st),max=top[0].st,min=top.at(-1).st,lo=min-4;
 const bloc=id=>blocMap?C.BLOCS.find(b=>blocMap.members[b].includes(id))||"middle":"middle";
 return '<div class="ladder">'+top.map(x=>'<div class="rung"><span class="nm">'+esc(short(x.c.name))+'</span><span class="bar"><i style="width:'+((x.st-lo)/(max-lo)*100).toFixed(1)+'%;background:'+BLOC_COLOR[bloc(x.c.id)]+'"></i></span><span class="v">'+x.st.toFixed(0)+'</span></div>').join("")+'</div><div class="legend" style="margin-top:6px">'+["elite","middle","strugglers"].map(b=>'<span><i style="background:'+BLOC_COLOR[b]+'"></i>'+C.BLOC_INFO[b].name+'</span>').join("")+'<span>Gap <b>'+(max-min).toFixed(1)+'</b></span></div>';
}
/* The pyramid: clubs, typical revenue and clubs in the red per division. */
function pyramid(country){
 const cs=C.scope(S,country),tiers=[...new Set(cs.map(c=>c.tier))].sort((a,b)=>a-b).slice(0,5),med=a=>{a=a.slice().sort((x,y)=>x-y);return a.length?a[a.length>>1]:0;};
 const rows=tiers.map(t=>{const cl=cs.filter(c=>c.tier===t);return {t,n:cl.length,rev:med(cl.map(c=>c.finance.revenue)),red:cl.filter(c=>c.finance.cash<0).length,name:S.leagues[cl[0].league]?.name||"Division "+t};}),top=rows[0].rev||1;
 return '<div class="pyr">'+rows.map((r,i)=>'<div class="tier" style="width:'+(46+i*12)+'%"><b>'+esc(r.name)+'</b><small>'+r.n+' clubs · '+money(r.rev)+' typical revenue'+(r.red?' · <span class="red">'+r.red+' in the red</span>':'')+'</small><span class="rev" style="width:'+Math.max(4,Math.sqrt(r.rev/top)*100).toFixed(0)+'%"></span></div>').join("")+'</div>';
}
/* The best eleven on a pitch (4-3-3). */
function pitch(snap,code){
 const sq=snap.squad,take=(pos,n)=>sq.filter(p=>p.pos===pos).slice(0,n);const xi={GK:take("GK",1),DF:take("DF",4),MF:take("MF",3),FW:take("FW",3)};
 const rowsY={FW:16,MF:40,DF:64,GK:86};let s='<div class="pitch"><svg viewBox="0 0 100 100" preserveAspectRatio="none" class="lines"><rect x="2" y="2" width="96" height="96" fill="none" stroke="rgba(255,255,255,.5)"/><line x1="2" y1="50" x2="98" y2="50" stroke="rgba(255,255,255,.4)"/><circle cx="50" cy="50" r="9" fill="none" stroke="rgba(255,255,255,.4)"/><rect x="30" y="84" width="40" height="14" fill="none" stroke="rgba(255,255,255,.4)"/><rect x="30" y="2" width="40" height="14" fill="none" stroke="rgba(255,255,255,.4)"/></svg>';
 for(const [pos,ps] of Object.entries(xi))ps.forEach((p,i)=>{const x=(i+1)*100/(ps.length+1);s+='<div class="pl'+(p.abroad?" ab":"")+'" style="left:'+x+'%;top:'+rowsY[pos]+'%"><b>'+p.rating+'</b><span>'+esc(String(p.name).split(" ").slice(-1)[0])+'</span><small>'+esc(short(p.club))+'</small></div>';});
 return s+'</div><div class="legend" style="margin-top:6px"><span><i style="background:#fff;border:1px solid #234b37"></i>Plays at home</span><span><i style="background:#f6d06f"></i>Plays abroad</span></div>';
}
/* Mandate goal: start, now and target on one bar. */
function goalBar(id,start,now,target){
 const good=C.pillarGood(id,now,start)??0,pctv=Math.max(0,Math.min(100,(good+.6)/(.3+.6)*66));
 return '<div class="goal"><div class="track"><i style="width:'+pctv.toFixed(0)+'%;background:'+(good>=.3?"#3c7a50":good<=-.3?"#b55247":"#d9a24a")+'"></i><em style="left:66%"></em></div><div class="ends"><small>Start '+esc(C.pillarFormat(id,start))+'</small><small><b>Now '+esc(C.pillarFormat(id,now))+'</b></small><small>Target '+esc(C.pillarFormat(id,target))+'</small></div></div>';
}
/* The season as a strip: weeks, reviews, internationals, now. */
function seasonStrip(){
 const w=S.phase==="summer"?0:S.week,fx=new Set(C.nationalFixtures(S,G).map(f=>f.week)),past=new Set((G.national?.results||[]).filter(r=>r.year===S.year).map(r=>r.week));
 let s='<div class="season">';for(let i=1;i<=46;i++){const cls=[i<=w?"done":"",C.CHECKPOINTS.includes(i)?"cp":"",fx.has(i)||past.has(i)?"nt":"",i===w?"now":""].join(" ");s+='<i class="'+cls+'" title="Week '+i+'"></i>';}
 return s+'</div><div class="legend"><span><i style="background:#234b37"></i>Played</span><span><i style="background:#f6d06f"></i>Quarterly review</span><span><i style="background:#b55247"></i>National team</span></div>';
}
function spark(d,T){
 const v=d.hist.map(x=>x.v);if(v.length<2)v.push(v[0]);const lo=Math.min(...v,d.target),hi=Math.max(...v,d.target),sp=hi-lo||1,W=120,H=34,x=i=>i*(W-6)/(v.length-1)+3,y=val=>H-4-(val-lo)/sp*(H-8);
 const good=T.dir>0?v.at(-1)<=v[0]:v.at(-1)>=v[0];
 return '<svg class="spark" viewBox="0 0 '+W+' '+H+'" width="'+W+'" height="'+H+'"><line x1="0" x2="'+W+'" y1="'+y(d.target)+'" y2="'+y(d.target)+'" stroke="#3c7a50" stroke-dasharray="3 3"/><polyline fill="none" stroke="'+(good?"#3c7a50":"#b55247")+'" stroke-width="2" points="'+v.map((q,i)=>x(i)+","+y(q)).join(" ")+'"/><circle cx="'+x(v.length-1)+'" cy="'+y(v.at(-1))+'" r="3" fill="'+(good?"#3c7a50":"#b55247")+'"/></svg>';
}
function dossierCard(d,withActions=true){
 const T=C.DOSSIER_TYPES[d.type],stage=C.STAGES[d.stage],taken=T.routes.filter(r=>G.laws[r]).concat(d.acted||[]);
 let h='<div class="card dossier st'+d.stage+'"><div class="dhead"><span class="stage">'+esc(stage)+'</span><small>Opened week '+d.opened.week+(d.opened.year!==S.year?' · '+d.opened.year:'')+' · '+esc(C.BLOC_INFO[T.bloc].name)+' care most</small></div><h3>'+PILLAR_ICON[T.pillar]+' '+esc(T.title)+'</h3>';
 h+='<div class="dmetric">'+spark(d,T)+'<div><b>'+esc(T.fmt(d.now??d.start))+'</b><br><small>Solved at '+esc(T.fmt(d.target))+'</small></div></div><p class="ev">'+esc(d.evidence)+'</p>';
 h+='<div class="chips">'+T.routes.map(r=>'<span class="chip '+(G.laws[r]?"support":"")+'">'+(G.laws[r]?"✓ ":"")+esc(C.law(r).title)+((G.drafts?.[r]||0)?' '+pips(G.drafts[r],3):'')+'</span>').join("")+'</div>';
 if(taken.length)h+='<small>Your answer so far: '+esc(taken.map(x=>C.law(x)?.title||x).join(", "))+'. It closes as solved once the numbers reach the target.</small>';
 else h+='<small>'+(d.stage>=2?"This is now a crisis. ":"")+'Still unanswered after next summer\'s Congress, the dossier fails and '+esc(C.BLOC_INFO[T.bloc].name)+' blame you.</small>';
 if(withActions&&!C.congressOpen(S,G)&&S.phase!=="complete")h+='<details'+(d.stage>=1?' open':'')+'><summary>Work on it this week</summary><div class="options">'+C.dossierActions(E,S,G,d).map(o=>'<button data-dossier="'+esc(o.id)+'"'+(o.tab?' data-goto="'+o.tab+'"':'')+' '+(o.disabled||busy?"disabled":"")+'>'+esc(o.label)+'<small>'+esc(o.disabled||o.detail)+'</small></button>').join("")+'</div></details>';
 return h+'</div>';
}
function deskDossiers(){
 const open=C.openDossiers(G),closed=(G.dossiers||[]).filter(d=>d.status!=="open").slice(-3).reverse();
 let h='<div class="label" style="margin-top:14px">On your desk · '+open.length+' open dossier'+(open.length===1?"":"s")+'</div>';
 if(!open.length)h+='<p class="muted">No dossiers yet. Problems surface as the season unfolds: clubs in the red, talent leaving, the national team, empty grounds.</p>';
 h+=open.sort((a,b)=>b.stage-a.stage).map(d=>dossierCard(d)).join("");
 if(closed.length)h+='<div class="card"><div class="label">Closed dossiers</div>'+closed.map(d=>{const T=C.DOSSIER_TYPES[d.type];return '<div class="law"><span class="tag" style="background:'+(d.status==="solved"?"#3c7a50":d.status==="failed"?"#b55247":"#8a8f80")+';color:#fff">'+esc(d.status)+'</span> <b>'+esc(T.title)+'</b><br><small>'+esc(T.fmt(d.start))+' → '+esc(T.fmt(d.hist.at(-1).v))+(d.by?.length?' · '+esc(d.by.map(x=>C.law(x)?.title||x).join(", ")):'')+'</small></div>';}).join("")+'</div>';
 return h;
}
function headline(b,country){
 const worst=b.weakest[0],L={competition:"Two-speed league: the gap at the top has never been wider",finance:"Lower divisions running on empty",talent:"Where are the young players?",europe:"Europe slips out of reach",fans:"Empty seats across the top flight",national:"National team falls behind Europe's best"};
 return L[worst]||"A new president takes office";
}
function briefScreen(){
 const b=C.briefing(E,S,pick.country);if(!pick.platform)pick.platform=b.weakest.slice();
 const k=pick.country,cn=C.COUNTRIES[k],blocs=C.assignBlocs(E,S,k),snap=C.nationalSnapshot(E,S,k),top=Object.values(S.leagues).find(l=>l.country===k&&l.tier===1);
 let h='<div class="paper"><div class="mast">'+flag(k,26)+' <span>'+esc(cn.toUpperCase())+' FOOTBALL GAZETTE</span><small>Summer '+S.year+'</small></div><h2>'+esc(headline(b,k))+'</h2><p class="lede"><b>A new federation president takes office today.</b> '+esc(b.lines[b.weakest[0]])+' '+esc(b.lines[b.weakest[1]])+'</p><p class="muted">Inside: how '+esc(cn)+' compares with Europe\'s big six, the '+esc(top.name)+' by strength, the pyramid and the national team.</p></div>';
 h+='<div class="card"><div class="label">Where '+esc(cn)+' stands · against Europe\'s big six</div>'+radar(b.ranks,b.of,pick.platform)+'<p class="muted" style="margin:0">Further out is better. Green: top two. Red: bottom two.</p></div>';
 h+='<div class="card"><div class="label">The '+esc(top.name)+' · squad strength</div>'+ladder(k,blocs)+'<p class="muted">Every top-flight club, strongest first. Colours show the Congress bloc each club votes with.</p></div>';
 h+='<div class="card"><div class="label">The pyramid</div>'+pyramid(k)+'</div>';
 if(snap)h+='<div class="card"><div class="label">The national team · best eleven</div>'+pitch(snap,k)+line("Strength of the best eleven",'<b>'+snap.top11.toFixed(1)+'</b> · #'+snap.rank+' of '+snap.of+' nations')+'</div>';
 h+='<h2 style="margin-top:22px">Your mandate</h2><p>Three seasons, then Congress votes on you. Choose the <b>two promises</b> you will be judged on. Your weakest areas are preselected.</p>';
 for(const p of C.PILLARS){const r=b.ranks[p.id],on=pick.platform.includes(p.id),now=b.raw[p.id],tgt=C.pillarTarget(p.id,now);
  h+='<label class="card promise'+(on?" on":"")+'"><div class="head"><b><input type="checkbox" name="pillar" value="'+p.id+'" '+(on?"checked":"")+'> <span class="icon">'+PILLAR_ICON[p.id]+'</span> '+esc(p.name)+'</b><span class="chip '+(r>=b.of-1?"oppose":r<=2?"support":"undecided")+'">#'+r+' of '+b.of+'</span></div>'+rankStrip(b.orders[p.id],k)+'<p style="margin:6px 0;font-size:15px">'+esc(b.lines[p.id])+'</p><div class="target">Promise: <b>'+esc(C.pillarFormat(p.id,now))+'</b> → <b>'+esc(C.pillarFormat(p.id,tgt))+'</b> by summer '+(S.year+3)+'</div></label>';}
 h+='<div class="sticky"><button class="primary" data-a="start" '+(pick.platform.length===2?"":"disabled")+'>Take office: '+(pick.platform.length===2?pick.platform.map(id=>C.PILLARS.find(p=>p.id===id).name.toLowerCase()).join(" and "):"choose two promises")+'</button><button class="secondary" data-a="back">Choose another federation</button></div>';
 return h;
}
/* ---------- the week ---------- */
function askText(x){
 const p=v=>(v*100).toFixed(v*100%1?1:0)+"%",names={rate:"levy",target:"minimum youth share",fine:"fine"};
 const kind=x.kind||"terms",L=C.law(x.law).title;
 if(kind==="adopt")return "Adopt: "+L;if(kind==="repeal")return "Repeal: "+L;
 if(x.terms?.level)return L+" at "+C.law(x.law).levels[x.terms.level-1];
 return "Amend "+L+": "+Object.entries(x.terms||{}).map(([k,v])=>(names[k]||k)+" "+p(v)).join(", ");
}
function agendaCard(){
 const a=G.agenda;if(!a||a.status!=="open"||G.ended)return "";
 return '<div class="card crisis"><div class="label">Demand · answer before week '+a.deadline+'</div><h3>'+esc(a.title)+'</h3><p><b>'+esc(C.BLOC_INFO[a.bloc].name)+'</b>: '+esc(a.reason)+'</p><p><b>They ask:</b> '+esc(askText(a))+'</p>'+opts(C.agendaOptions(E,S,G),"agenda")+'<small>Play on past the deadline and they will feel ignored, and table their own motion next summer.</small></div>';
}
function promisesCard(){if(G.ended)return "";
 const ps=(G.promises||[]).filter(p=>p.status==="pending"||p.resolved===S.year).slice(-4).reverse();if(!ps.length)return "";
 const word={pending:"Promised",fulfilled:"Kept",broken:"Broken"};
 return '<div class="card"><div class="label">Your promises</div>'+ps.map(p=>'<div class="law"><b>'+word[p.status]+'</b> · '+esc(C.BLOC_INFO[p.bloc].name)+'<p class="muted">'+esc(askText(p))+' · due at Congress '+p.due+'</p>'+(p.status==="pending"&&p.due<=S.year&&C.congressOpen(S,G)&&C.motionsLeft(G)?'<button class="small" data-promise="'+esc(p.id)+'">Table the promised motion</button>':"")+'</div>').join("")+'</div>';
}
function office(){
 let h="";
 if(G.ended){const e=G.ended;h+='<div class="card bad"><div class="label">Your presidency is over</div><h2>'+(e.reason==="motion"?"Removed by Congress":"Voted out")+'</h2><p>'+(e.reason==="motion"?"A motion of no confidence carried in "+e.year+". Only "+e.yes+" of "+e.total+" votes stood by you.":"Congress denied you another mandate in "+e.year+": "+e.yes+" of "+e.total+" votes, "+e.needed+" needed."+(e.rival?" "+e.rival.name+" of "+e.rival.club+" takes over, promising to "+e.rival.manifesto+".":""))+'</p><p>You served '+G.seasonsDone+' season'+(G.seasonsDone===1?"":"s")+' and passed '+passedCount()+' rule'+(passedCount()===1?"":"s")+'.</p><button class="primary" data-a="reset">Start a new career</button></div>';}
 if(!G.ended)h+=mandateCard();
 if(G.crisis)h+=crisisCard();h+=deskCards();h+=agendaCard();h+=campaignCard();h+=promisesCard();
 if(G.election&&!G.ended)h+='<div class="card good"><div class="label">Election</div><h3>Re-elected for mandate '+G.mandate+'</h3><p>Congress backed you '+G.election.yes+'–'+(G.election.total-G.election.yes)+(G.election.rival?' over '+esc(G.election.rival.name)+' ('+esc(G.election.rival.club)+')':'')+'. The next three seasons are yours.</p>'+(G.election.review?.status&&G.election.review.status!=="unmeasured"?'<p class="muted">'+esc(G.election.review.reason)+'</p>':'')+'</div>';
 if(!G.ended){h+=nextCard();h+=deskDossiers();h+=diaryCard();}
 h+=weekCard();h+=calendarCard();h+=pillarCard();
 if(G.platform.includes("talent")||G.laws.academy||G.laws.homegrown)h+=youthCard();
 h+='<div class="card"><div class="label">Congress blocs</div>'+C.BLOCS.map(b=>{const m=G.blocs[b].mood,lead=G.blocMap.leader[b],n=b==="league"?G.blocMap.leagueVotes:G.blocMap.members[b].length;return '<div class="bloc"><div class="head"><b>'+C.BLOC_INFO[b].name+'</b><small>'+n+' vote'+(n>1?"s":"")+' · '+moodWord(m)+'</small></div><div class="mood"><i style="width:'+m+'%;background:'+moodColor(m)+'"></i></div><small>'+esc(C.BLOC_INFO[b].about)+(lead?' Led by '+esc(C.person(lead))+', '+esc(club(lead))+'.':'')+'</small></div>';}).join("")+'</div>';
 h+='<div class="card"><div class="label">Latest from the press</div>'+G.news.slice(0,5).map(newsItem).join("")+'<button class="secondary small" data-tab="press">All news</button></div>';
 if(G.history.length)h+='<div class="card"><div class="label">Your record</div>'+G.history.map(x=>'<div class="law"><b>'+x.year+'/'+String(x.year+1).slice(-2)+' · '+esc(x.champion)+'</b><br><small>Rules: '+(x.laws.map(id=>C.law(id).title+(x.levels?.[id]?" ("+x.levels[id]+")":"")).join(", ")||"none")+' · moved '+money(Object.values(x.moved).reduce((a,b)=>a+b,0))+' · '+x.after.distressed+' clubs (div. 1–4) in deficit'+(x.national?' · national team: '+esc(x.national.text):'')+' · confidence '+x.confidence+'</small></div>').join("")+'</div>';
 return h;
}
function mandateCard(){
 const st=C.platformStatus(E,S,G),left=3-(G.seasonsDone%3),snap=C.nationalSnapshot(E,S,G.country);
 let h='<div class="card hero"><div class="row">'+flag(G.country,30)+'<div><div class="label">Mandate '+G.mandate+' · season '+(G.seasonsDone%3+1)+' of 3</div><b>'+(left===1?"Election at the end of this season":left+" seasons to the election")+'</b></div></div>'+seasonStrip();
 for(const id of G.platform){const x=st[id],p=C.PILLARS.find(q=>q.id===id);h+='<div style="margin-top:10px"><b>'+PILLAR_ICON[id]+' '+esc(p.name)+'</b> <small>'+esc(x.status==="unmeasured"?"measured after the first review":x.status)+'</small>'+goalBar(id,x.start,x.now,C.pillarTarget(id,x.start))+'</div>';}
 const l=Object.values(S.leagues).find(l=>l.country===G.country&&l.tier===1),t=E.sortedTable(S,l.id);
 if(t[0]?.p)h+='<div class="mini"><span>🏆 '+esc(club(t[0].id))+' '+t[0].pts+'</span><span>'+esc(club(t[1].id))+' '+t[1].pts+'</span><span>⬇ '+esc(club(t.at(-1).id))+' '+t.at(-1).pts+'</span>'+(snap?'<span>'+flag(G.country,14)+' #'+snap.rank+' in the world</span>':'')+'</div>';
 return h+'</div>';
}
function nextCard(){
 let h='<div class="card next"><div class="label">'+esc(phaseLabel())+'</div>';
 if(C.congressOpen(S,G)){const extra=C.extraOpen(G),bm=extra?0:C.blocMotionsDue(S,G).length,left=C.motionsLeft(G);h+='<h3>'+(extra?"Extraordinary congress in session":"Congress is in session")+'</h3><p>'+(extra?"One motion, mid-season. Work the blocs before you call the vote.":"You can table "+left+" more motion"+(left===1?"":"s")+" this summer: new rules, a different level, or repeals.")+(bm?" <b>"+bm+" motion"+(bm>1?"s":"")+" from the blocs</b> are voted when Congress closes.":"")+'</p><button class="primary" data-tab="congress">Go to Congress</button><button class="secondary" data-a="skip">'+(extra?"Close without a vote":"Close Congress and start the season")+'</button>';}
 else if(G.crisis){h+='<h3>Resolve the crisis first</h3><p>The season cannot continue until you decide.</p>';}
 else if(S.phase==="complete"&&G.season.q>3){h+='<h3>The season is over</h3><p>'+esc(G.history[0]?.champion||"")+' are champions. Promotion and relegation take effect when the new season starts.</p><button class="primary" data-a="newseason" '+(busy?"disabled":"")+'>Start the '+(S.year+1)+'/'+String(S.year+2).slice(-2)+' season</button>';}
 else{const nxt=C.calendar(E,S,G,46).find(x=>x.kind!=="cup"&&x.kind!=="window");h+='<h3>'+(S.phase==="summer"?"Kick-off":"The season continues")+'</h3><p>The clubs play on and your committees apply the rulebook. '+(nxt?'Next up: <b>'+esc(nxt.label)+'</b>'+(nxt.week?' in week '+nxt.week:'')+'.':'')+'</p><div style="display:flex;gap:8px"><button class="primary" data-a="week" style="flex:1" '+(busy?"disabled":"")+'>Next week</button><button class="primary" data-a="event" style="flex:1" '+(busy?"disabled":"")+'>Play until something happens</button></div><small>"Play until something happens" stops for demands, crises, national-team matches and decisions.</small>';}
 return h+'</div>';
}
function diaryCard(){
 if(S.phase==="complete"||C.congressOpen(S,G))return "";
 const acts=C.weekActions(E,S,G),left=C.slotsLeft(S,G),g=id=>acts.filter(a=>a.group===id);
 const btn=a=>'<button data-act="'+esc(a.id)+'" '+(a.disabled||busy?"disabled":"")+' title="'+esc(a.disabled||a.detail)+'">'+esc(a.label)+'<small>'+esc(a.disabled||a.detail)+'</small></button>';
 let h='<div class="card"><div class="label">Your diary this week · '+left+' of 2 appointments free</div>';
 const nat=g("national");if(nat.length)h+='<div class="diary">'+nat.map(btn).join("")+'</div>';
 h+='<b style="font:600 13px system-ui">People</b><div class="diary">'+g("people").map(btn).join("")+'</div>';
 h+='<b style="font:600 13px system-ui">Press conference</b><div class="diary">'+g("press").map(a=>btn({...a,label:a.label.replace("Press conference: ",""),detail:a.disabled?a.detail:""})).join("")+'</div><small>Each case you make lends support to motions that help that pillar (up to three times a season).</small>';
 h+='<b style="font:600 13px system-ui;display:block;margin-top:8px">Powers</b><div class="diary">'+g("powers").map(btn).join("")+'</div>';
 h+='<small>Drafting bills happens in the <a href="#" data-tab="rules">rulebook</a>. A drafted bill wins votes at Congress.</small></div>';
 return h;
}
function weekCard(){
 const w=G.lastWeek;if(!w||w.year!==S.year)return "";
 const top=Object.values(S.leagues).find(l=>l.country===G.country&&l.tier===1),rows=E.sortedTable(S,top.id);
 let h='<div class="card"><div class="label">The week in football · week '+w.week+'</div>';
 if(w.national?.length)h+=w.national.map(r=>'<div class="news '+(r.pts===3?"good":r.pts===0?"bad":"")+'"><small>'+esc(r.comp)+' · '+esc(r.stage)+'</small><b>'+esc(C.COUNTRIES[G.country])+' '+r.gf+'–'+r.ga+' '+esc(r.oppName)+'</b>'+(r.pens?' ('+(r.won?"won":"lost")+' on penalties)':'')+'</div>').join("");
 if(w.results.length)h+='<b style="font:600 13px system-ui">'+esc(top.name)+'</b>'+w.results.map(r=>'<div class="res"><span>'+esc(club(r.h))+'</span><b>'+r.hg+'–'+r.ag+'</b><span>'+esc(club(r.a))+'</span></div>').join("");
 else if(!w.national?.length)h+='<p class="muted">No league round this week.</p>';
 if(rows.length&&rows[0].p){const t=(x,i)=>line((i+1)+'. '+esc(club(x.id)),x.pts+' pts');h+='<div style="margin-top:8px">'+rows.slice(0,3).map(t).join("")+'<small>…</small>'+rows.slice(-3).map((x,i)=>t(x,rows.length-3+i)).join("")+'</div><button class="secondary small" data-tab="table">Full table</button>';}
 return h+'</div>';
}
function calendarCard(){
 const cal=C.calendar(E,S,G,8);if(!cal.length)return "";
 return '<div class="card"><div class="label">Coming up</div>'+cal.map(x=>'<div class="cal '+x.kind+'"><b>'+(x.week?'Wk '+x.week:'Now')+'</b><span>'+esc(x.label)+'</span></div>').join("")+'</div>';
}
function youthCard(){
 const d=C.youthDossier(E,S,G),p=x=>x==null?"—":(x*100).toFixed(1)+"%",r=G.youthReview;
 let h='<div class="card"><div class="label">Youth dossier</div><h3>Who gets to play?</h3>'+line("Under-21 minutes · top flight",'<b>'+p(d.share)+'</b>')+line("Under-21 minutes · divisions 2–4",'<b>'+p(d.pyramidShare)+'</b>')+line("Top-flight clubs below "+p(d.target),d.share==null?"—":d.low);
 if(d.share==null)h+='<p class="muted">No league football played yet this season.</p>';
 if(r?.stories?.length&&r.year===S.year)h+='<div class="label" style="margin-top:10px">What clubs did last quarter</div>'+r.stories.map(x=>'<div class="news '+x.tone+'">'+esc(x.text)+'</div>').join("");
 h+='<details><summary>Top-flight clubs</summary>'+d.rows.slice().sort((a,b)=>(a.share??0)-(b.share??0)).map(x=>line(esc(x.name),p(x.share)+' · '+x.available+' under-21s')).join("")+'</details>';
 return h+'</div>';
}
function pillarCard(){
 const st=C.platformStatus(E,S,G),arrow={improved:"▲",declined:"▼",flat:"■",unmeasured:""},col={improved:"#3c7a50",declined:"#b55247",flat:"#8a8f80",unmeasured:"#8a8f80"};
 const order=C.PILLARS.slice().sort((a,b)=>st[b.id].platform-st[a.id].platform);
 let h='<div class="card"><div class="label">State of the game · since you took office</div>';
 for(const p of order){const x=st[p.id];h+='<div class="line"><span>'+(x.platform?'<b>★ '+esc(p.name)+'</b>':esc(p.name))+'<br><small>'+esc(C.pillarFormat(p.id,x.start))+' at the start</small></span><span><b>'+esc(C.pillarFormat(p.id,x.now))+'</b> <span style="color:'+col[x.status]+'">'+arrow[x.status]+'</span></span></div>';}
 h+='<p class="muted">★ Your platform. Congress judges your mandate on these two pillars, and only credits pillars your own rules (or, for the national team, your appointments) aimed at.</p>';
 const m=G.lastMandateReview;if(m&&m.status!=="unmeasured")h+='<div class="law"><b>Last mandate: '+esc(m.status)+'</b><p class="muted">'+esc(m.reason)+'</p></div>';
 return h+'</div>';
}
function effectChips(id){const e=C.LAW_EFFECTS[id]||{};return '<div class="chips">'+Object.entries(e).map(([k,v])=>'<span class="chip '+(v>0?"support":"oppose")+'">'+esc(C.PILLARS.find(p=>p.id===k).name)+' '+(v>1?"▲▲":v>0?"▲":v<-1?"▼▼":"▼")+(G.platform.includes(k)?" ★":"")+'</span>').join("")+'</div>';}
function campaignCard(){
 const r=G.rival;if(!r||G.ended)return "";const o=C.campaignOptions(E,S,G);
 return '<div class="card bad"><div class="label">Election campaign · vote after week 46</div><h3>'+esc(r.name)+' wants your job</h3><p>Chair of '+esc(r.club)+', standing for '+esc(C.BLOC_INFO[r.bloc].name)+'. Programme: <b>'+esc(C.manifestoText(r))+'</b>.'+(r.done?' You already delivered their flagship promise.':'')+'</p><p class="muted">Their pull: '+"●".repeat(Math.round(r.appeal))+"○".repeat(Math.max(0,3-Math.round(r.appeal)))+'. Pass their flagship idea at Congress to steal it, win the debate on your record, or court the other blocs. Results of the national team count too.</p>'+(o.length?opts(o,"campaign"):'<small>One campaign action per quarter. Play on to the next review.</small>')+'</div>';
}
function blocMotionCards(){
 if(!C.congressOpen(S,G)||C.extraOpen(G))return "";const due=C.blocMotionsDue(S,G);if(!due.length)return "";
 let h='<div class="card crisis"><div class="label">Motions from the blocs · voted when Congress closes</div><p class="muted">Blocs you turned down table their own motions. At most two reach the floor, the best supported first. You cannot stop them being tabled, only win or lose the vote.</p>';
 for(const m of due){const v=C.blocMotionView(E,S,G,m),L=C.law(m.law);h+='<div class="law"><b>'+esc(C.BLOC_INFO[m.bloc].name)+': '+(m.kind==="adopt"?"adopt ":"repeal ")+esc(L.title)+'</b>'+effectChips(m.law)+'<p class="muted">Forecast: '+v.support+' of '+v.total+' votes, '+v.needed+' needed'+(m.whip?' · you have campaigned against it'+(m.whip>1?" ("+m.whip+"×)":""):"")+(m.backed?" · you back it":"")+(v.blocked?' · out of order: '+esc(v.blocked):'')+'</p><div class="chips" style="flex-wrap:nowrap"><button class="small" style="flex:1" data-bm="'+m.id+'|against" '+(G.influence<1||busy?"disabled":"")+'>Campaign against · 1 influence</button>'+(m.backed?'':'<button class="small" style="flex:1" data-bm="'+m.id+'|back" '+(G.influence<1||busy?"disabled":"")+'>Back it · 1 influence</button>')+'</div></div>';}
 return h+'</div>';
}
function deskCards(){
 let h="";for(const c of G.desk||[]){const v=C.caseView(E,S,G,c),auto=v.options.find(o=>o.id===v.auto);
  h+='<div class="card next"><div class="label">On your desk · decide before week '+c.deadline+'</div><h3>'+esc(v.title)+'</h3><p>'+esc(v.text)+'</p><div class="options">'+v.options.map(o=>'<button data-case="'+esc(c.id)+'|'+o.id+'" '+(o.disabled||busy?"disabled":"")+'>'+esc(o.label)+'<small>'+esc(o.detail)+'</small></button>').join("")+'</div><small>If you play on, the commission takes the standard route: '+esc(auto?auto.label.toLowerCase():"no action")+'.</small></div>';}
 return h;
}
function passedCount(){return G.news.filter(n=>/^Congress (adopts|amends)/.test(n.text)).length;}
function crisisCard(){const v=C.crisisView(E,S,G);return '<div class="card crisis"><div class="label" style="color:#9e352d">Crisis</div><h3>'+esc(v.title)+'</h3><p>'+esc(v.text)+'</p>'+opts(v.options,"crisis")+'</div>';}
function newsItem(n){return '<div class="news '+n.tone+'"><small>'+n.year+(n.week?' · week '+n.week:' · summer')+'</small>'+esc(n.text)+'</div>';}
/* ---------- rulebook ---------- */
function levelPills(id,terms){const L=C.law(id);if(!L.levels)return "";const lv=terms?C.levelOf(id,terms):0;return '<div class="chips">'+L.levels.map((x,i)=>'<span class="lv '+(lv===i+1?"":"off")+'">'+esc(x)+'</span>').join("")+'</div>';}
function rules(){
 const inForce=Object.keys(G.laws).length,open=C.congressOpen(S,G),drafts=C.draftOptions(S,G);
 let h='<h2>The rulebook</h2><p class="muted">'+inForce+' of '+C.LAWS.length+' rules in force. Rules are made, changed and repealed at Congress: up to three motions every summer, or one at an extraordinary congress. Between congresses your staff can draft bills (one appointment each, up to three per bill); a prepared bill wins votes.</p>';
 h+='<div class="chips">'+C.CHAPTERS.map(c=>'<button class="small'+((chapter||"all")===c.id?" primary":"")+'" data-chapter="'+c.id+'" style="width:auto;margin:0">'+esc(c.name)+'</button>').join("")+'<button class="small" data-chapter="all" style="width:auto;margin:0">All</button></div>';
 for(const ch of C.CHAPTERS){
  if(chapter&&chapter!=="all"&&chapter!==ch.id)continue;
  const list=C.LAWS.filter(L=>L.chapter===ch.id);
  h+='<div class="card"><div class="label">'+esc(ch.name)+' · '+list.filter(L=>G.laws[L.id]).length+' in force</div><p class="muted" style="margin:2px 0 6px">'+esc(ch.about)+'</p>';
  for(const L of list){
   const on=G.laws[L.id],d=drafts.find(x=>x.law===L.id),o=C.motionOptions(G).find(x=>x.law.id===L.id);
   h+='<div class="law">'+(on?'<span class="tag" style="background:#234b37;color:#fff">In force</span> ':'')+(on?.by?'<span class="tag">Bloc motion</span> ':'')+'<b>'+esc(L.title)+'</b>'+(on?'<br><small>Since '+on.since+(C.amendable(L.id)?' · '+esc(C.termsLabel(L.id,on.terms)):'')+(on.deals.length?' · deals: '+on.deals.map(x=>C.DEALS[C.BLOCS.find(b=>C.DEALS[b].id===x)].title).join(", "):'')+'</small>':'')+
   '<p class="muted" style="font-size:14px;margin:4px 0">'+esc(L.desc)+'</p>'+levelPills(L.id,on?.terms)+effectChips(L.id)+
   (on&&C.MONEY.has(L.id)?line("Moved this season",money(G.season.moved[L.id]||0)):"")+
   (L.id==="coaching"&&on?line("Cost per quarter",money(C.nationalCosts(G).coaching)):"")+
   '<div class="chips">'+(open&&!o.blocked&&C.motionsLeft(G)?'<button class="small" data-propose="'+L.id+'">'+(on?"Table repeal":"Table motion")+'</button>'+(on&&C.amendable(L.id)?'<button class="small" data-propose="'+L.id+'" data-mode="amend">Change level</button>':''):'')+
   (!open?'<button class="small" data-draft="'+L.id+'" '+(d.disabled||busy?"disabled":"")+' title="'+esc(d.disabled||"")+'">Draft bill '+pips(d.drafts,3)+'</button>':'')+(o.blocked&&!on?'<small>'+esc(o.blocked)+'</small>':'')+'</div></div>';
  }
  h+='</div>';
 }
 return h;
}
/* ---------- congress ---------- */
function congress(){
 const c=G.season.congress,extra=C.extraOpen(G),open=C.congressOpen(S,G);let h='<div class="label">'+(extra||c?.result?.extra?"Extraordinary congress · "+S.year:"Annual Congress · "+S.year)+'</div>';
 const res=(c?.results||(c?.result?[c.result]:[]));res.slice().reverse().forEach((r,i)=>{h+=resultCard(r,i===0&&lastVote===r);});
 if(!open){h+=blocMotionCards();if(!c?.results?.length&&!c?.result)h+='<p class="notice">'+(G.ended?"Your presidency is over.":c?.skipped?"You tabled no motion this year.":"Congress meets again next summer. Prepare bills in the rulebook; an extraordinary congress costs 2 influence.")+'</p>';return h;}
 const m=c?.motion;
 if(!m){
  const left=C.motionsLeft(G);
  h+='<h2>The agenda</h2><p>'+left+' of '+C.motionLimit(G)+' motion'+(C.motionLimit(G)>1?"s":"")+' left. Rules pass with 60% of Congress. Each top-flight club has one vote; the Football League casts a bloc vote.</p>';
  const dm=C.dossierMotions(G);
  if(dm.length){h+='<div class="label">Your dossiers · the problems you can answer today</div>';for(const x of dm){const d=x.dossier,T=x.type;h+='<div class="card dossier st'+d.stage+'"><div class="dhead"><span class="stage">'+esc(C.STAGES[d.stage])+'</span><small>'+esc(C.BLOC_INFO[T.bloc].name)+' care most</small></div><h3>'+PILLAR_ICON[T.pillar]+' '+esc(T.title)+'</h3><div class="dmetric">'+spark(d,T)+'<div><b>'+esc(T.fmt(d.now??d.start))+'</b><br><small>Solved at '+esc(T.fmt(d.target))+'</small></div></div><p class="ev">'+esc(d.evidence)+'</p>';
   for(const r of x.routes){const o=r.option,L=C.law(r.law),f=!o.blocked?C.forecast(E,S,G,{law:r.law,repeal:false,player:true,deals:[],terms:C.defaultTerms(r.law)}):null;if(G.laws[r.law]&&!o.amendable)continue;
    h+='<div class="law"><b>'+esc(L.title)+'</b>'+(G.laws[r.law]?' <small>· in force at '+esc(C.termsLabel(r.law,G.laws[r.law].terms))+'</small>':'')+(r.drafts?' <small>· bill drafted '+pips(r.drafts,3)+'</small>':'')+'<p class="muted" style="margin:3px 0">'+esc(L.desc)+'</p>'+effectChips(r.law)+(f&&!G.laws[r.law]?'<small>Whip count today: '+f.support+' for, '+f.undecided+' undecided, '+f.oppose+' against · '+f.needed+' needed</small>':'')+'<div class="chips">'+(o.blocked?'<small>'+esc(o.blocked)+'</small>':G.laws[r.law]?'<button class="small" data-propose="'+r.law+'" data-mode="amend">Raise the level</button>':'<button class="small" data-propose="'+r.law+'">Put it to Congress</button>')+'</div></div>';}
   h+='</div>';}}
  else h+='<p class="notice">No open dossiers. You can still change the rulebook below, but Congress listens best to a president who answers a real problem.</p>';
  h+=blocMotionCards();
  h+='<details><summary><b>The rest of the rulebook</b></summary>';
  for(const ch of C.CHAPTERS){
   h+='<div class="card"><div class="label">'+esc(ch.name)+'</div>';
   for(const o of C.motionOptions(G).filter(x=>x.law.chapter===ch.id)){const L=o.law,dr=G.drafts?.[L.id]||0;h+='<div class="law">'+(o.repeal?'<span class="tag" style="background:#234b37;color:#fff">In force</span> ':'')+'<b>'+esc(L.title)+'</b>'+(dr?' <small>· bill drafted '+pips(dr,3)+'</small>':'')+effectChips(L.id)+(o.blocked?'<small>'+esc(o.blocked)+'</small>':'<div class="chips"><button class="small" data-propose="'+L.id+'">'+(o.repeal?"Table repeal":"Table motion")+'</button>'+(o.amendable?'<button class="small" data-propose="'+L.id+'" data-mode="amend">Change level</button>':'')+'</div>')+'</div>';}
   h+='</div>';
  }
  h+='</details><button class="secondary" data-a="skip">'+(extra?"Close without a vote":"Close Congress")+'</button>';
  return h;
 }
 const L=C.law(m.law),f=C.forecast(E,S,G,m),w=x=>(x/f.total*100)+"%",gw=C.groundwork(G,m);
 h+='<h2>'+(m.repeal?"Repeal: ":m.amend?"Change: ":"")+esc(L.title)+'</h2>'+(m.repeal?'<p class="muted">Repealing reverses these expected effects:</p>':'')+effectChips(m.law)+'<p class="muted" style="font-size:14px">'+esc(L.desc)+'</p>';
 const dos=C.dossierOf(G,m.law);if(dos)h+='<div class="notice"><b>Answers the dossier “'+esc(C.DOSSIER_TYPES[dos.type].title)+'”</b><br><small>'+esc(C.DOSSIER_TYPES[dos.type].fmt(dos.now??dos.start))+' · solved at '+esc(C.DOSSIER_TYPES[dos.type].fmt(dos.target))+'</small></div>';
 const fl=C.floorLevels(E,S,G,m);if(fl.length)h+='<div class="card"><div class="label">How the floor sees each level</div>'+fl.map(x=>'<div class="line"><span>'+(x.level===C.levelOf(m.law,m.terms)?'<b>▶ '+esc(x.label)+'</b>':'<button class="small" data-level="'+x.level+'" style="padding:4px 8px">'+esc(x.label)+'</button>')+'</span><span><b style="color:'+(x.likely>=x.needed?"#3c7a50":"#b55247")+'">'+x.likely+'</b> likely of '+x.needed+' needed</span></div>').join("")+'<small>Likely = declared support plus half of the undecided.</small></div>';
 if(!m.repeal&&L.levels){const lv=C.levelOf(m.law,m.terms);h+='<div class="card"><div class="label">Level</div><select data-term="level" style="width:100%">'+L.levels.map((x,i)=>'<option value="'+(i+1)+'" '+(lv===i+1?"selected":"")+'>'+esc(x)+(m.amend&&C.levelOf(m.law,G.laws[m.law].terms)===i+1?" (current)":"")+'</option>').join("")+'</select><small>A higher level does more, and the blocs that pay push back harder.</small></div>';}
 if(C.YOUTH_LAWS.has(m.law)&&!m.repeal){const terms=m.terms||C.defaultTerms(m.law);h+='<div class="card"><div class="label">Design the reform</div>';const controls=m.law==="academy"?[["rate","Media levy",[.04,.08,.12]]]:[["target","Minimum youth share",[.08,.12,.16]],["fine","Revenue fine",[.015,.03,.045]]];for(const [k,label,values] of controls){h+='<label>'+label+' <select data-term="'+k+'">'+values.map(v=>'<option value="'+v+'" '+(v===terms[k]?"selected":"")+'>'+(v*100).toFixed(v*100%1?1:0)+'%</option>').join("")+'</select></label><br>';}h+='</div>';}
 if(C.MONEY.has(m.law)&&!m.repeal){const p=C.plan(E,S,G,m.law,m.deals,1,m.terms);h+=line("Money moved per season (estimate)",'<b>'+money(p.pool)+'</b>');}
 if(m.law==="coaching"&&!m.repeal)h+=line("Cost to the treasury per season",'<b>'+money(Math.round(G.annualDues*C.rateOf("coaching",m.terms)))+'</b>');
 if(gw)h+=line("Groundwork (drafted bill, press conferences)",'<b>'+(gw>0?"+":"")+gw.toFixed(1)+'</b> per voter');
 h+='<div class="card"><div class="label">Whip count</div><div class="forecast"><span class="y" style="width:'+w(f.support)+'"></span><span class="u" style="width:'+w(f.undecided)+'"></span><span class="n" style="width:'+w(f.oppose)+'"></span><em style="left:'+w(f.needed)+'"></em></div><div class="legend"><span><i style="background:#3c7a50"></i>For '+f.support+'</span><span><i style="background:#d9b44a"></i>Undecided '+f.undecided+'</span><span><i style="background:#b55247"></i>Against '+f.oppose+'</span><span>Need <b>'+f.needed+'</b> of '+f.total+'</span></div><p class="muted">Undecided votes can go either way when the vote is called.</p></div>';
 if(f.rows.some(r=>r.bloc==="fans"||r.bloc==="executive"))h+='<div class="card"><div class="label">Additional voting seats</div>'+f.rows.filter(r=>r.bloc==="fans"||r.bloc==="executive").map(r=>line(esc(r.name),esc(r.stance))).join("")+'</div>';
 for(const b of C.BLOCS){
  const s=f.blocs[b],known=G.revealed[b]===S.year,stance=s.redline?"redline":s.support>s.votes/2?"support":s.oppose>s.votes/2?"oppose":"undecided",d=C.DEALS[b],on=m.deals.includes(d.id);
  h+='<div class="card"><div class="bloc"><div class="head"><b>'+C.BLOC_INFO[b].name+'</b><small>'+s.votes+' vote'+(s.votes>1?"s":"")+' · '+moodWord(G.blocs[b].mood)+'</small></div><div class="chips"><span class="chip support">For '+s.support+'</span><span class="chip undecided">Undecided '+(s.votes-s.support-s.oppose)+'</span><span class="chip oppose">Against '+s.oppose+'</span>'+(s.redline?'<span class="chip redline">Red line</span>':'')+'</div><p class="quote">'+esc(C.quote(G,S,b,stance,m.law))+'</p>';
  if(known&&b!=="league")h+='<div class="chips">'+f.rows.filter(r=>r.bloc===b).map(r=>'<span class="chip '+(r.redline?"redline":r.stance)+'">'+esc(short(r.name))+'</span>').join("")+'</div>';
  h+=known?'<small>You have met them this season.</small>':'<button class="small" data-meet="'+b+'" '+(G.influence<1?"disabled":"")+'>Meet them · 1 influence</button> <small>Improves their mood and shows how each club leans.</small>';
  if(!m.repeal)h+='<div class="deal '+(on?"on":"")+'"><b>'+(on?"✓ ":"")+esc(d.title)+'</b><br><small>'+esc(d.desc)+(d.id==="parachute"?" ("+money(C.parachuteCost(G))+" per club)":d.id==="grassroots"?" ("+money(C.grassrootsCost(G))+" per quarter)":"")+'</small>'+(on?'':'<br><button class="small" style="margin-top:6px" data-deal="'+b+'" '+(G.influence<d.influence?"disabled":"")+'>Offer deal · '+d.influence+' influence</button>')+'</div>';
  h+='</div></div>';
 }
 h+='<div style="display:flex;gap:8px"><button class="secondary" data-a="withdraw" style="flex:1">Withdraw</button><button class="primary" data-a="vote" style="flex:2">Call the vote</button></div><small>Withdrawing refunds the influence spent on deals.</small>';
 return h;
}
function resultCard(r,fresh=false){
 const L=C.law(r.law);let h='<div class="card '+(r.passed?"good":"bad")+(fresh?" roll":"")+'"><div class="label">Congress has voted</div><h3>'+(r.passed?"Carried":"Defeated")+': '+(r.repeal?"repeal of ":r.amend?"change to ":"")+esc(L.title)+(L.levels&&!r.repeal?' ('+esc(C.termsLabel(r.law,r.terms))+')':'')+'</h3><p><b>'+r.yes+'</b> for, '+(r.total-r.yes)+' against · '+r.needed+' needed</p>';
 h+='<details'+(fresh?' open':'')+'><summary>Roll call</summary>';let k=0;
 for(const b of C.BLOCS){const rows=r.ballots.filter(x=>x.bloc===b);h+='<div class="chips"><b style="font:600 12px system-ui;width:100%">'+C.BLOC_INFO[b].name+'</b>'+rows.map(x=>'<span class="chip '+(x.yes?"support":"oppose")+'" style="animation-delay:'+(k++*70)+'ms">'+esc(short(x.name))+(x.votes>1?" ×"+x.votes:"")+'</span>').join("")+'</div>';}
 return h+'</details></div>';
}
/* ---------- national team ---------- */
function national(){
 const n=G.national,snap=C.nationalSnapshot(E,S,G.country),cost=C.nationalCosts(G);
 let h='<h2>'+esc(C.COUNTRIES[G.country])+' national team</h2>';
 if(!snap)return h+'<p class="notice">No national squad could be selected from the world database.</p>';
 h+='<div class="card"><div class="label">The squad · picked by the coach from every club in the world</div>'+line("Best eleven",'<b>'+snap.top11.toFixed(1)+'</b> · #'+snap.rank+' of '+snap.of+' nations')+line("Among the big six","#"+snap.bigRank)+line("Play in our own league",Math.round(snap.domestic*100)+'%')+line("Aged 23 or under",snap.u23+' of '+snap.squad.length)+line("Average age",snap.avgAge.toFixed(1));
 h+=pitch(snap,G.country);
 h+='<details><summary>All '+snap.squad.length+' players</summary>'+snap.squad.map(p=>line(esc(p.pos)+' · '+esc(p.name)+' <small>'+p.age+' · '+esc(short(p.club))+(p.abroad?" (abroad)":"")+'</small>','<b>'+p.rating+'</b>')).join("")+'</details></div>';
 const coach=n.coach;
 h+='<div class="card"><div class="label">Head coach</div>'+(coach?'<h3>'+esc(coach.name)+'</h3>'+line("Quality",'<b>'+coach.quality+'</b>')+line("Style",esc(C.COACH_STYLES[coach.style]))+line("Salary",money(coach.salary)+' a season')+line("In charge since",coach.since):'<p>No head coach.</p>');
 h+='<details><summary>Coaches available</summary><p class="muted">A new coach costs half a season\'s salary in compensation for the old one'+(S.phase!=="summer"?', and 1 influence mid-season':'')+'. The best coaches want a project and a president with backing.</p>'+C.coachMarket(E,S,G).map(c=>'<div class="law"><b>'+esc(c.name)+'</b> <small>quality '+c.quality+' · '+esc(C.COACH_STYLES[c.style])+' · '+money(c.salary)+' a season · age '+c.age+'</small>'+(c.refuses?'<br><small>'+esc(c.refuses)+'</small>':'<br><button class="small" data-coach="'+esc(c.id)+'" '+(busy?"disabled":"")+'>Appoint</button>')+'</div>').join("")+'</details></div>';
 h+='<div class="card"><div class="label">Staff · sports science, analysis, medical</div><div class="chips">'+C.STAFF.map((x,i)=>'<button class="small'+(n.staff===i+1?" primary":"")+'" style="width:auto;margin:0" data-staff="'+(i+1)+'">'+esc(x.label)+(x.cost?' · '+money(Math.round(G.annualDues*x.cost))+'/qtr':'')+'</button>').join("")+'</div>'+line("Treasury cost per quarter",money(cost.coach+cost.staff+cost.coaching)+' <small>(coach '+money(cost.coach)+(cost.staff?', staff '+money(cost.staff):'')+(cost.coaching?', coaching programme '+money(cost.coaching):'')+')</small>')+'</div>';
 const pol=["foreignlimit","coaching","priority"];
 h+='<div class="card"><div class="label">National-team rules</div>'+pol.map(id=>line(esc(C.law(id).title),G.laws[id]?'<b>'+esc(C.termsLabel(id,G.laws[id].terms))+'</b>':'<small>not in force</small>')).join("")+'<button class="secondary small" data-tab="rules">Open the rulebook</button></div>';
 const fx=C.nationalFixtures(S,G).slice(0,6);
 if(fx.length)h+='<div class="card"><div class="label">Fixtures</div>'+fx.map(f=>'<div class="cal national"><b>Wk '+f.week+'</b><span>'+esc(f.comp)+' · '+esc(f.stage)+'</span></div>').join("")+'</div>';
 for(const t of [S.qualifiers,S.international]){if(!t||!t.table?.[G.country])continue;const g=t.groups.find(x=>x.includes(G.country));if(!g)continue;const rows=g.map(id=>t.table[id]).sort((a,b)=>b.pts-a.pts||(b.gf-b.ga)-(a.gf-a.ga));h+='<div class="card"><div class="label">'+esc(t.type)+' · our group</div><table><thead><tr><th>Team</th><th>P</th><th>GD</th><th>Pts</th></tr></thead><tbody>'+rows.map(r=>'<tr class="'+(r.id===G.country?"up":"")+'"><td>'+esc(nation(r.id))+'</td><td>'+r.p+'</td><td>'+(r.gf-r.ga)+'</td><td><b>'+r.pts+'</b></td></tr>').join("")+'</tbody></table>'+(t.champion?'<small>Champions: '+esc(nation(t.champion))+'</small>':'')+'</div>';}
 if(n.results.length)h+='<div class="card"><div class="label">Results</div>'+n.results.slice(0,12).map(r=>'<div class="news '+(r.pts===3?"good":r.pts===0?"bad":"")+'"><small>'+r.year+' · week '+r.week+' · '+esc(r.comp)+' · '+esc(r.stage)+'</small>'+esc(C.COUNTRIES[G.country])+' '+r.gf+'–'+r.ga+' '+esc(r.oppName)+(r.pens?' (pens)':'')+'</div>').join("")+'</div>';
 if(n.tournaments?.length)h+='<div class="card"><div class="label">Tournaments</div>'+n.tournaments.map(t=>'<div class="law"><b>'+t.year+' · '+esc(t.text)+'</b><br><small>Squad ranked #'+t.rank+' · '+(t.score>.5?"above expectations":t.score<-.5?"below expectations":"as expected")+(t.coach?' · coach '+esc(t.coach):'')+'</small></div>').join("")+'</div>';
 return h;
}
/* ---------- league & press ---------- */
function press(){if(G.news[0])G.news[0].seen=true;return '<h2>The press</h2>'+G.news.map(newsItem).join("");}
function table(){
 const top=Object.values(S.leagues).find(l=>l.country===G.country&&l.tier===1),low=Object.values(S.leagues).find(l=>l.country===G.country&&l.tier===2),rows=E.sortedTable(S,top.id);
 const base=(G.country==="ENG"?3:2)+(["DEU","FRA","ITA","NLD"].includes(G.country)?1:0),down=G.laws.closed?0:base+(G.laws.extraplace?1:0)-(G.laws.protected?1:0);
 let h='<h2>'+esc(top.name)+'</h2><table><thead><tr><th>#</th><th>Club</th><th>P</th><th>GD</th><th>Pts</th></tr></thead><tbody>'+rows.map((x,i)=>'<tr class="'+(i>=rows.length-down?"down":G.laws.closed&&i>=rows.length-3?"safe":"")+'"><td>'+(i+1)+'</td><td>'+esc(short(S.clubs[x.id].name))+'</td><td>'+x.p+'</td><td>'+((x.gf??0)-(x.ga??0))+'</td><td><b>'+x.pts+'</b></td></tr>').join("")+'</tbody></table><p class="muted">'+(G.laws.closed?"Closed league: nobody goes down.":"Shaded: relegation places"+(down>base?" (including the extra place)":down<base?" (one fewer under relegation protection)":"")+".")+'</p>';
 if(low){const r2=E.sortedTable(S,low.id).slice(0,6);h+='<h3>'+esc(low.name)+' · top six</h3><table><tbody>'+r2.map((x,i)=>'<tr class="'+(!G.laws.closed&&i<2+(G.laws.extraplace?1:0)-(G.laws.protected?1:0)?"up":"")+'"><td>'+(i+1)+'</td><td>'+esc(short(S.clubs[x.id].name))+'</td><td><b>'+x.pts+'</b></td></tr>').join("")+'</tbody></table>';}
 h+='<div class="card"><div class="label">Squad strength</div>'+ladder(G.country,G.blocMap)+'</div><div class="card"><div class="label">The pyramid</div>'+pyramid(G.country)+'</div>';
 const cup=S.cups?.[G.country];if(cup)h+='<p class="muted">Cup: '+(cup.champion?esc(club(cup.champion))+' won the cup.':cup.remaining.length+' clubs left.')+'</p>';
 return h;
}
/* ---------- simulation ---------- */
const tick=()=>new Promise(r=>setTimeout(r,0));
async function play(mode){
 if(busy)return;busy=true;progress="";render();
 try{let n=0;for(;;){const r=C.advance(E,S,G);n++;progress="Week "+S.week+" · "+(r.events.map(e=>e.text).filter(Boolean).join(" · ")||"the league plays on");const p=document.getElementById("progress");if(p)p.textContent=progress;await tick();if(mode==="week"||r.stop||r.seasonOver||n>=60)break;}}
 catch(e){progress="Simulation error: "+e.message;console.error(e);}
 finally{busy=false;save();tab="office";render();window.scrollTo(0,0);}
}
/* ---------- events ---------- */
app.addEventListener("change",e=>{if(e.target.id==="country")pick.country=e.target.value;if(e.target.name==="pillar"){const id=e.target.value,p=pick.platform||[];pick.platform=e.target.checked?[...p.filter(x=>x!==id),id].slice(-2):p.filter(x=>x!==id);render();}if(e.target.dataset.term){C.configureMotion(G,e.target.dataset.term,e.target.value);save();render();}});
app.addEventListener("click",e=>{
 const b=e.target.closest("button,a[data-tab]");if(!b||busy)return;if(b.tagName==="A")e.preventDefault();
 try{
  if(b.dataset.case){const [id,opt]=b.dataset.case.split("|");C.resolveCase(E,S,G,id,opt);save();render();return;}
  if(b.dataset.bm){const [id,side]=b.dataset.bm.split("|");C.whipBlocMotion(G,id,side);save();render();return;}
  if(b.dataset.act){C.weekAct(E,S,G,b.dataset.act);save();render();return;}
  if(b.dataset.dossier){if(b.dataset.goto){C.dossierAct(E,S,G,b.dataset.dossier);tab=b.dataset.goto;save();render();window.scrollTo(0,0);return;}C.dossierAct(E,S,G,b.dataset.dossier);save();render();return;}
  if(b.dataset.level){C.configureMotion(G,"level",b.dataset.level);save();render();return;}
  if(b.dataset.draft){C.draftBill(S,G,b.dataset.draft);save();render();return;}
  if(b.dataset.chapter){chapter=b.dataset.chapter;render();return;}
  if(b.dataset.coach){if(!confirm("Appoint this coach?"+(G.national.coach?" "+G.national.coach.name+" will be dismissed.":"")))return;C.hireCoach(E,S,G,b.dataset.coach);save();render();return;}
  if(b.dataset.staff){C.setStaff(S,G,+b.dataset.staff);save();render();return;}
  if(b.dataset.campaign){C.campaign(E,S,G,b.dataset.campaign);save();render();return;}
  if(b.dataset.agenda){C.answerAgenda(E,S,G,b.dataset.agenda);save();render();return;}
  if(b.dataset.promise){if(!C.congressOpen(S,G))return;const p=(G.promises||[]).find(p=>p.id===b.dataset.promise&&p.status==="pending"&&p.due<=S.year);if(!p)return;const k=p.kind||"terms";C.propose(G,p.law,k==="terms"&&G.laws[p.law]?"amend":"default",k==="terms"?p.terms:null);tab="congress";save();render();return;}
  if(b.dataset.tab){tab=b.dataset.tab;render();window.scrollTo(0,0);return;}
  if(b.dataset.propose){if(!C.congressOpen(S,G))return;C.propose(G,b.dataset.propose,b.dataset.mode||"default");tab="congress";save();render();window.scrollTo(0,0);return;}
  if(b.dataset.meet){C.meet(S,G,b.dataset.meet);save();render();return;}
  if(b.dataset.deal){C.offerDeal(G,b.dataset.deal);save();render();return;}
  if(b.dataset.crisis){C.resolveCrisis(E,S,G,b.dataset.crisis);save();render();return;}
  const a=b.dataset.a;
  if(a==="brief"){pick.country=document.getElementById("country").value;pick.stage="brief";pick.platform=null;render();window.scrollTo(0,0);}
  else if(a==="back"){pick.stage="choose";render();}
  else if(a==="start"){G=C.newGame(E,S,pick.country,pick.platform);tab="office";save();render();window.scrollTo(0,0);}
  else if(a==="withdraw"){C.withdraw(G);save();render();}
  else if(a==="vote"){lastVote=C.callVote(E,S,G);save();render();window.scrollTo(0,0);}
  else if(a==="skip"){C.skipCongress(S,G,E);tab="office";save();render();}
  else if(a==="week")play("week");
  else if(a==="event")play("event");
  else if(a==="newseason"){C.newSeason(E,S,G);tab="congress";save();render();window.scrollTo(0,0);}
  else if(a==="reset"&&confirm("Start a new Commissioner career? Your other game saves are unaffected."))resetSave();
 }catch(err){alert(err.message);}
});
(async()=>{try{const r=await fetch("../football-simulator/world.json?v=commissioner-v2");if(!r.ok)throw Error("World database unavailable");D=await r.json();let saved=null;try{db=await openStore();saved=await readSave();}catch{}
 if(saved?.S&&saved?.G?.v===7&&saved.S.meta?.clubCount===D.meta.clubCount){S=saved.S;G=saved.G;}else S=E.create(D,2026);render();}catch(e){app.textContent="Unable to load: "+e.message;}})();
