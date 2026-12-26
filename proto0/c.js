// C · YOUR MANAGER. You do not pick the team. You pick the man who does, give him money, and decide when he has had enough chances.
let G;
const FIRST=["Gary","Steve","Dean","Lee","Paul","Mark","Craig","Darren","Ian","Neil","Rob","Tony"],LAST=["Hughes","Barlow","Pickering","Clough","Marsh","Dale","Oakes","Bentley","Royle","Kerr","Walsh","Fenton"];
const STYLES=[["Old-school","Organised, dull, hard to beat",{def:3,att:-1}],["Attacking","Exciting, leaky",{def:-2,att:3}],["Youth man","Brings kids through",{def:0,att:0,youth:1}],["Wheeler-dealer","Always wants a new signing",{def:0,att:1,deal:1}],["Motivator","Players run through walls for him",{def:1,att:1}]];
function candidate(){const s=pick(STYLES),q=Math.round(rand()*10);return {name:pick(FIRST)+" "+pick(LAST),style:s[0],desc:s[1],t:s[2],q,wage:300+q*90+Math.round(rand()*100),ego:Math.round(rand()*3),mood:60};}
function begin(club,me){G={club,me,tier:8,season:1,cash:20000,squad:40,trust:60,mgr:null,asks:0,hist:[],sacked:0};G.L=newLeague(8,club);hire("Your first appointment");}
function hire(title){const C=[candidate(),candidate(),candidate()];G.cands=C;
 sheet(`<h2>${title}</h2><p class="soft">Three men want the job. Each wants a weekly wage.</p>${C.map((c,i)=>`<button class="btn" onclick="appoint(${i})"><b>${esc(c.name)}</b> · ${esc(c.style)}<small style="display:block;font-weight:400">${esc(c.desc)}</small><small style="display:block;font-weight:400">Ability ${"★".repeat(1+Math.floor(c.q/2.5))}${"☆".repeat(4-Math.floor(c.q/2.5))} · ${eur(c.wage)}/week${c.ego>1?" · big ego":""}</small></button>`).join("")}`);}
function appoint(i){G.mgr=G.cands[i];G.mgr.w=0;G.mgr.pts=0;closeSheet();draw();}
function str(){const m=G.mgr;return 34+(8-G.tier)*9+(G.squad-40)/3+m.q*.9+(m.t.def+m.t.att)*.6+(m.mood-60)/15;}
function draw(){const m=G.mgr,o=nextOpp(G.L),ppg=m.w?(m.pts/m.w).toFixed(2):"–";
 $("app").innerHTML=`<header><div><b>${esc(G.club)}</b><small>Season ${G.season} · ${TIERS[G.tier]} · week ${G.L.round+1}/22 · ${eur(G.cash)}</small></div><button class="go" onclick="week()">Play week ›</button></header>
 <div class="mgr"><div class="av">${esc(m.name.split(" ").map(x=>x[0]).join(""))}</div><div><b>${esc(m.name)}</b><small>${esc(m.style)} · ${m.w} games · ${ppg} pts/game</small><small>Mood</small><div class="bar"><i style="width:${m.mood}%;background:${m.mood<35?"var(--red)":m.mood<60?"var(--amber)":"var(--green)"}"></i></div></div></div>
 <div class="card"><small class="soft">Members' trust in you</small><div class="bar"><i style="width:${G.trust}%;background:${G.trust<30?"var(--red)":"#8a5bc8"}"></i></div><small class="soft">Squad quality ${Math.round(G.squad)} · ${o.home?"Home":"Away"} vs ${esc(o.name)}</small></div>
 ${tableHTML(G.L)}<h3>Your options</h3>
 <button class="row btn" onclick="talk()">Talk to him<small style="display:block;font-weight:400">Ask how it's going</small></button>
 <button class="row btn" onclick="sack()">Sack him<small style="display:block;font-weight:400">Pay off his contract: ${eur(m.wage*8)}</small></button>
 ${G.hist.length?`<h3>History</h3><div class="card">${G.hist.map(h=>`<div>${h}</div>`).join("")}</div>`:""}`;}
function talk(){const m=G.mgr,p=myPos(G.L);sheet(`<h2>${esc(m.name)}</h2><p class="q">"${m.mood<35?"I'm not sure you back me, chairman. The lads can feel it.":p<=3?"We're flying. Keep the faith and give me what I need.":m.t.deal?"I need another body in. One more signing and we kick on.":m.t.youth?"Give the kids time. They'll come good.":"We're getting there. The squad needs strengthening though."}"</p><button class="btn main" onclick="closeSheet()">OK</button>`);}
function sack(){const m=G.mgr,cost=m.wage*8;G.cash-=cost;G.sacked++;G.trust=clamp(G.trust+(myPos(G.L)>6?6:-10),0,100);G.hist.push(`Sacked ${esc(m.name)} after ${m.w} games (${eur(cost)})`);hire("Who's next?");}
function ask(){const m=G.mgr,tierCost=[0,0,0,0,40000,24000,14000,8000,5000][G.tier];
 const asks=[{t:`"There's a ${["centre-back","winger","striker","keeper"][Math.floor(rand()*4)]} I want. ${eur(tierCost)} and he's ours."`,yes:()=>{G.cash-=tierCost;G.squad+=6;},cost:tierCost},
  {t:`"I want a bigger budget for wages. ${eur(m.wage)} more a week."`,yes:()=>{m.wage*=1.5;G.squad+=3;},cost:0},
  {t:`"Let me bring two kids from the youth team into the squad."`,yes:()=>{G.squad+=1;G.trust=clamp(G.trust+5,0,100);},cost:0}];
 const a=m.t.deal?asks[0]:m.t.youth?asks[2]:pick(asks);G.pending=a;
 sheet(`<small class="soft">${esc(m.name)} knocks on your door</small><p class="q">${a.t}</p><button class="btn" onclick="answer(1)">Yes${a.cost?" · "+eur(a.cost):""}</button><button class="btn" onclick="answer(0)">No</button>`);}
function answer(y){const m=G.mgr;if(y){if(G.pending.cost>G.cash)return sheet(`<p>You don't have ${eur(G.pending.cost)}.</p><button class="btn" onclick="answer(0)">Tell him no</button>`);G.pending.yes();m.mood=clamp(m.mood+12,0,100);}else m.mood=clamp(m.mood-10-m.ego*4,0,100);closeSheet();draw();}
function week(){const m=G.mgr,r=playRound(G.L,str());m.w++;m.pts+=r.res==="W"?3:r.res==="D"?1:0;
 m.mood=clamp(m.mood+(r.res==="W"?4:r.res==="L"?-4:0),0,100);G.trust=clamp(G.trust+(r.res==="W"?2:r.res==="L"?-2:0),0,100);
 G.cash+=(r.home?2200:0)+400+(8-G.tier)*600-m.wage-G.squad*8;
 if(m.mood<12){G.hist.push(`${esc(m.name)} walked out`);sheet(`<h2>He's gone</h2><p>${esc(m.name)} resigned. "I can't work with this chairman."</p><button class="btn main" onclick="hire('Find a new manager')">Find a new manager</button>`);return;}
 if(G.trust<=0||G.cash<-8000)return sheet(`<h2>You're out</h2><p>${G.trust<=0?"The members voted you out.":"The bank pulled the plug."}</p><button class="btn main" onclick="location.reload()">Try again</button>`);
 if(G.L.round>=22){const e=seasonEnd(G.L);G.hist.push(`Season ${G.season}: ${ord(e.p)} under ${esc(m.name)}`);return sheet(`<h2>${e.text}</h2><p>${ord(e.p)} in ${TIERS[G.tier]}.</p><button class="btn main" onclick="next(${e.up?-1:e.down?1:0},${e.up})">Next season</button>`);}
 sheet(`<small class="soft">${r.home?"Home":"Away"} · ${esc(r.opp)}</small><div class="score">${r.us} – ${r.them}</div><p style="text-align:center" class="soft">${esc(m.name)}: "${r.res==="W"?"Deserved.":r.res==="L"?"We'll go again.":"A point's a point."}"</p><button class="btn main" onclick="closeSheet();${rand()<.3?"ask()":"draw()"}">Next week</button>`);draw();}
function next(dt,up){G.tier+=dt;G.season++;if(up)G.trust=clamp(G.trust+20,0,100);G.squad=Math.max(30,G.squad-4);G.mgr.mood=clamp(G.mgr.mood+(up?15:0),0,100);G.L=newLeague(G.tier,G.club);closeSheet();draw();}
document.head.insertAdjacentHTML("beforeend",`<style>.mgr{display:flex;gap:12px;align-items:center;background:var(--pine);color:#fff;padding:16px 14px}.mgr>div:last-child{flex:1;display:flex;flex-direction:column;gap:2px}.mgr b{font:800 22px "Arial Narrow",sans-serif;text-transform:uppercase}.mgr small{color:#bcd}.mgr .bar{background:#ffffff25}.av{width:56px;height:56px;border-radius:50%;background:var(--lime);color:var(--pine);display:grid;place-items:center;font:800 22px "Arial Narrow",sans-serif}.row.btn{width:calc(100% - 24px);margin:8px 12px}.q{font-size:19px;font-weight:600;line-height:1.35}</style>`);
startScreen("Your manager","You don't pick the team. You pick the man who does, give him what he asks or not, and decide when his time is up.",begin);
