// A · THE DESK. One call a week. Four things to keep alive: fans, money, squad, board. Let one hit zero and you are gone.
let G;
const CARDS=[
 {who:"Your manager",t:g=>"A striker at "+pick(TOWNS)+" wants out. €"+(g.tier<7?"15k":"6k")+" and he's ours.",a:["Sign him",{money:-18,squad:+14,fans:+5}],b:["Not now",{squad:-4,board:+3}]},
 {who:"The treasurer",t:()=>"Wages are running ahead of income. Cut the squad budget?",a:["Cut it",{money:+14,squad:-10}],b:["Hold",{money:-6,board:-5}]},
 {who:"Supporters' club",t:()=>"Ticket prices are too high, they say. A protest is planned for Saturday.",a:["Drop prices",{fans:+14,money:-10}],b:["Explain the books",{fans:-8,board:+4}]},
 {who:"A local builder",t:()=>"He'll sponsor the shirts if his firm gets the stand contract.",a:["Shake hands",{money:+16,board:-6}],b:["Open tender",{board:+6,money:+4}]},
 {who:"Your manager",t:g=>g.lost>=3?"Three defeats. He wants a vote of confidence in public.":"He wants a training camp abroad before the run-in.",a:["Back him",{squad:+8,money:-6,board:-4}],b:["Say nothing",{squad:-8,board:+4}]},
 {who:"The youth coach",t:()=>"A 17-year-old is ready. Give him a contract and a shirt?",a:["Give him a chance",{squad:+5,fans:+8,money:-3}],b:["Too early",{fans:-3}]},
 {who:"The board",t:()=>"Two directors want a say in team selection.",a:["Let them",{board:+12,squad:-10}],b:["Over my dead body",{board:-10,squad:+6}]},
 {who:"The council",t:()=>"There's a grant for a community pitch, if the club runs it.",a:["Take it on",{fans:+10,money:-4,board:+5}],b:["Too much work",{board:-3}]},
 {who:"A bigger club",t:g=>"They want your best player. They offer €"+(g.tier<7?"40k":"12k")+".",a:["Sell",{money:+22,squad:-14,fans:-10}],b:["Not for sale",{fans:+8,money:-3}]},
 {who:"Local paper",t:g=>g.lost>=2?"\"Is the chairman out of his depth?\" They want an interview.":"They want a feature: the chairman's plan for the club.",a:["Do the interview",{fans:+6,board:-3}],b:["No comment",{fans:-5,board:+3}]},
 {who:"The groundsman",t:()=>"The pitch is a bog. A new drainage system, or keep patching?",a:["Drainage",{money:-14,squad:+6,board:+3}],b:["Patch it",{squad:-5}]},
 {who:"Your manager",t:()=>"He's had an offer from a club higher up. He'll stay for a pay rise.",a:["Pay him",{money:-12,squad:+6}],b:["Let him go",{squad:-14,money:+6,fans:-4}]},
 {who:"The bar committee",t:()=>"Beer festival weekend? Brings in money, but the neighbours will complain.",a:["Go for it",{money:+12,fans:+4,board:-6}],b:["Keep it quiet",{board:+3}]},
 {who:"An investor",t:()=>"A businessman offers money for 25% of the club.",a:["Sell a share",{money:+26,board:-14,fans:-6}],b:["The club stays ours",{fans:+6,board:+4}]}];
function begin(club,me){G={club,me,tier:8,season:1,fans:55,money:50,squad:45,board:55,lost:0,log:[],card:null};G.L=newLeague(8,club);deal();draw();}
function str(){return 38+(8-G.tier)*9+(G.squad-50)/5;}
function deal(){G.card=pick(CARDS.filter(c=>c!==G.last));G.last=G.card;G.text=G.card.t(G);}
const M=[["fans","Fans","#e0a21a"],["money","Money","#2e9b57"],["squad","Squad","#3b7bd1"],["board","Board","#8a5bc8"]];
function draw(){const c=G.card,o=nextOpp(G.L);
 $("app").innerHTML=`<header><div><b>${esc(G.club)}</b><small>Season ${G.season} · ${TIERS[G.tier]} · week ${G.L.round+1}/22</small></div></header>
 <div class="meters">${M.map(([k,l,col])=>`<div><small>${l}</small><div class="bar"><i style="width:${G[k]}%;background:${G[k]<20?"var(--red)":col}"></i></div></div>`).join("")}</div>
 <div class="deal"><small class="soft">${esc(c.who)}</small><p class="q">${esc(G.text)}</p>
 <button class="btn" onclick="choose('a')">${esc(c.a[0])}<span class="fx">${fx(c.a[1])}</span></button><button class="btn" onclick="choose('b')">${esc(c.b[0])}<span class="fx">${fx(c.b[1])}</span></button></div>
 <h3>Saturday: ${o.home?"":"at "}${esc(o.name)}</h3>${tableHTML(G.L)}
 ${G.log.length?`<h3>Recent</h3><div class="card">${G.log.slice(-4).reverse().map(l=>`<div>${l}</div>`).join("")}</div>`:""}`;}
function fx(e){return Object.entries(e).map(([k,n])=>`<span class="${n>0?"u":"d"}">${M.find(m=>m[0]===k)[1]} ${n>0?"↑":"↓"}</span>`).join("");}
function choose(side){const e=G.card[side][1];for(const k in e)G[k]=clamp(G[k]+e[k],0,100);
 const m=playRound(G.L,str());G.lost=m.res==="L"?G.lost+1:0;
 const d={W:{fans:4,board:3},D:{},L:{fans:-4,board:-4}}[m.res];for(const k in d)G[k]=clamp(G[k]+d[k],0,100);G.money=clamp(G.money-2,0,100);
 G.log.push(`<b>${m.res}</b> ${m.home?"":"at "}${esc(m.opp)} ${m.us}–${m.them}`);
 const dead=M.find(([k])=>G[k]<=0);
 if(dead)return sheet(`<h2>You're out</h2><p>${{fans:"The fans turned on you. The members called an emergency meeting.",money:"The money ran out. The bank took over.",squad:"The squad fell apart. Nobody wanted to play for you.",board:"The board voted you off."}[dead[0]]}</p><p>${G.season} season${G.season>1?"s":""} as chairman of ${esc(G.club)}.</p><button class="btn main" onclick="location.reload()">Try again</button>`);
 if(G.L.round>=22){const r=seasonEnd(G.L);sheet(`<h2>${r.text}</h2><p>${esc(G.club)} finished ${ord(r.p)} in ${TIERS[G.tier]}.</p><button class="btn main" onclick="nextSeason(${r.up?-1:r.down?1:0})">Next season</button>`);return;}
 sheet(`<small class="soft">${m.home?"Home":"Away"} · week ${G.L.round}</small><div class="score">${m.us} – ${m.them}</div><p style="text-align:center">${esc(m.opp)}</p><button class="btn main" onclick="closeSheet();deal();draw()">Next week</button>`);}
function nextSeason(dt){G.tier+=dt;G.season++;if(dt<0){G.fans=clamp(G.fans+15,0,100);G.board=clamp(G.board+10,0,100);}if(dt>0){G.board-=15;}G.L=newLeague(G.tier,G.club);G.log=[];closeSheet();deal();draw();}
document.head.insertAdjacentHTML("beforeend",`<style>.meters{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;padding:14px;background:var(--pine);color:#fff}.meters .bar{background:#ffffff25}.deal{background:var(--card);margin:14px 12px;padding:18px 14px;border-radius:10px;border:1px solid var(--line)}.q{font-size:20px;font-weight:600;line-height:1.3;margin:6px 0 10px}</style>`);
startScreen("The Desk","Every week one thing lands on your desk. You choose. Keep the fans, the money, the squad and the board alive, and climb.",begin);
