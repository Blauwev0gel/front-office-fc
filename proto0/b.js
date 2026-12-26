// B · BUILD IT UP. Money in from the gate and the bar; money out on players, the ground and the town. The crowd follows the town and the results.
let G;
const UP={team:{name:"Squad wages",lv:["Part-timers","Semi-pro","Full-time core","Full-time squad","Pro squad"],cost:[0,900,2200,4500,8000],weekly:true,what:"Stronger team"},
 stand:{name:"Ground",lv:["Rope round a field","Covered terrace","Small stand","Two stands","Proper stadium"],cost:[0,12000,35000,80000,180000],cap:[300,700,1500,3000,6000],what:"More capacity"},
 bar:{name:"Clubhouse",lv:["Tea hut","Bar","Bar and kitchen","Function room","Hospitality suite"],cost:[0,6000,18000,45000,100000],spend:[1,3,5,7,10],what:"More spend per fan"},
 youth:{name:"Academy",lv:["None","Sunday sessions","Youth teams","Academy","Elite academy"],cost:[0,500,1200,2500,5000],weekly:true,what:"Squad improves each season"},
 town:{name:"Community",lv:["Nothing","School visits","Kids' camps","Community trust","Town partnership"],cost:[0,200,500,1000,2000],weekly:true,what:"Town grows faster"}};
function begin(club,me){G={club,me,tier:8,season:1,cash:15000,pop:6000,base:0,lv:{team:0,stand:0,bar:0,youth:0,town:0},form:[],price:8,hist:[]};G.L=newLeague(8,club);draw();}
function str(){return 34+(8-G.tier)*9+G.lv.team*6+G.base;}
function weekly(){return ["team","youth","town"].reduce((s,k)=>s+UP[k].cost[G.lv[k]],0);}
function crowd(){const f=G.form.slice(-5).reduce((s,r)=>s+(r==="W"?1:r==="L"?-1:0),0);return Math.round(clamp(G.pop*.05*(1+f*.08)*(1+(8-G.tier)*.25)*(10/G.price),40,UP.stand.cap[G.lv.stand]));}
function draw(){const o=nextOpp(G.L),T=Math.round(G.pop);
 $("app").innerHTML=`<header><div><b>${esc(G.club)}</b><small>Season ${G.season} · ${TIERS[G.tier]} · week ${G.L.round+1}/22</small></div><button class="go" onclick="week()">Play week ›</button></header>
 <div class="hero"><div><small>Cash</small><b class="${G.cash<0?"neg":""}">${eur(G.cash)}</b></div><div><small>Town</small><b>${T.toLocaleString("en-GB")}</b></div><div><small>Crowd</small><b>${crowd()}</b><small>of ${UP.stand.cap[G.lv.stand]}</small></div></div>
 <div class="card"><b>${o.home?"Home":"Away"}: ${esc(o.name)}</b><small class="soft"> · costs ${eur(weekly())}/week · ticket €${G.price} <button class="mini" onclick="G.price=Math.max(4,G.price-2);draw()">−</button><button class="mini" onclick="G.price=Math.min(20,G.price+2);draw()">+</button></small></div>
 ${tableHTML(G.L)}<h3>Build your club</h3>${Object.entries(UP).map(([k,u])=>{const l=G.lv[k],n=l+1<5;return `<div class="card up"><div><b>${u.name}</b><small>${u.lv[l]}</small></div>${n?`<button class="btn" onclick="buy('${k}')">${esc(u.lv[l+1])}<small>${u.weekly?eur(u.cost[l+1])+"/week":eur(u.cost[l+1])} · ${u.what}</small></button>`:"<small>Maxed</small>"}</div>`;}).join("")}
 ${G.hist.length?`<h3>History</h3><div class="card">${G.hist.map(h=>`<div>${h}</div>`).join("")}</div>`:""}`;}
function buy(k){const u=UP[k],l=G.lv[k];if(!u.weekly&&G.cash<u.cost[l+1])return sheet(`<h2>Not enough cash</h2><p>${esc(u.lv[l+1])} costs ${eur(u.cost[l+1])}. You have ${eur(G.cash)}.</p><button class="btn main" onclick="closeSheet()">OK</button>`);if(!u.weekly)G.cash-=u.cost[l+1];G.lv[k]++;draw();}
function cut(k){if(G.lv[k]>0)G.lv[k]--;draw();}
function week(){const o=nextOpp(G.L),m=playRound(G.L,str());G.form.push(m.res);let gate=0,bar=0,c=0;
 if(m.home){c=crowd();gate=c*G.price;bar=c*UP.bar.spend[G.lv.bar];}
 const cost=weekly(),spons=300+(8-G.tier)*500;G.cash+=gate+bar+spons-cost;
 G.pop*=1+.0012+G.lv.town*.0008+(m.res==="W"?.0004:0);
 const end=G.L.round>=22;
 sheet(`<small class="soft">${m.home?"Home":"Away"} · ${esc(m.opp)}</small><div class="score">${m.us} – ${m.them}</div>
  <div class="rows">${m.home?`<div>Crowd<b>${c}</b></div><div>Gate<b>+${eur(gate)}</b></div><div>Bar<b>+${eur(bar)}</b></div>`:""}<div>Sponsors<b>+${eur(spons)}</b></div><div>Running costs<b class="neg">−${eur(cost)}</b></div><div>Cash<b class="${G.cash<0?"neg":""}">${eur(G.cash)}</b></div></div>
  ${G.cash<-5000?`<p class="neg"><b>The bank has stopped your overdraft.</b></p><button class="btn main" onclick="location.reload()">Start again</button>`:end?`<button class="btn main" onclick="endSeason()">End of season</button>`:`<button class="btn main" onclick="closeSheet();draw()">Next week</button>`}`);
 if(G.cash>=-5000&&!end)draw();}
function endSeason(){const r=seasonEnd(G.L);G.hist.push(`Season ${G.season}: ${ord(r.p)} in ${TIERS[G.tier]}${r.up?" · promoted":r.down?" · relegated":""}`);G.base+=G.lv.youth*1.2;
 if(G.tier===4&&r.p<=2)return sheet(`<h2>League football!</h2><p>${esc(G.club)} has reached the Football League in ${G.season} seasons.</p><button class="btn main" onclick="location.reload()">Play again</button>`);
 sheet(`<h2>${r.text}</h2><p>${ord(r.p)} in ${TIERS[G.tier]}. The town now has ${Math.round(G.pop).toLocaleString("en-GB")} people.</p>${G.lv.youth?`<p>The academy made the squad stronger.</p>`:""}<button class="btn main" onclick="next(${r.up?-1:r.down?1:0})">Next season</button>`);}
function next(dt){G.tier+=dt;G.season++;G.L=newLeague(G.tier,G.club);G.form=[];closeSheet();draw();}
document.head.insertAdjacentHTML("beforeend",`<style>.hero{display:grid;grid-template-columns:repeat(3,1fr);background:var(--pine);color:#fff;padding:14px;gap:8px}.hero b{display:block;font:800 26px "Arial Narrow",sans-serif;color:var(--lime)}.hero small{color:#bcd}.up{display:flex;gap:10px;align-items:center}.up>div{flex:1;display:flex;flex-direction:column}.up .btn{flex:1.3;margin:0;padding:10px;font-size:14px}.up .btn small{display:block;font-weight:400;color:var(--soft)}.mini{border:1px solid var(--line);background:#fff;border-radius:3px;width:28px;height:28px;margin-left:4px}.rows div{display:flex;justify-content:space-between;padding:6px 0;border-top:1px solid var(--line)}</style>`);
startScreen("Build it up","A field, a tea hut and 6,000 people. Spend on the team, the ground and the town. Reach the Football League.",begin);
