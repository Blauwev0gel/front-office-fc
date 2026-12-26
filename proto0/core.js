"use strict";
// Shared core for the from-zero prototypes: a fictional pyramid, a simple match model and a season.
// Deliberately independent of engine/ and club/: these test what the game should be, not how the old one works.
const $=id=>document.getElementById(id);
const esc=x=>String(x??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);
const eur=n=>(n<0?"−€":"€")+Math.abs(Math.round(n)).toLocaleString("en-GB");
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
let seed=Date.now()%1e9;const rand=()=>{seed=(seed*1103515245+12345)%2147483648;return seed/2147483648;};
const pick=a=>a[Math.floor(rand()*a.length)];
const TOWNS=["Winsford","Middlewich","Sandbach","Nantwich","Frodsham","Knutsford","Congleton","Holmes Chapel","Tarporley","Alsager","Helsby","Lymm","Bollington","Poynton","Wilmslow","Audlem","Malpas","Kelsall","Tattenhall","Disley","Prestbury","Mobberley","Goostrey","Elworth"];
const TIERS={8:"Northern League One",7:"Northern Premier",6:"National North",5:"National League",4:"League Two"};
const ord=n=>n+(["th","st","nd","rd"][(n%100>10&&n%100<14)?0:n%10]||"th");
function newLeague(tier,me){const base=38+(8-tier)*9,names=TOWNS.slice().sort(()=>rand()-.5).slice(0,11);
  const clubs=names.map(n=>({name:n+(rand()<.5?" Town":" Athletic"),str:base+rand()*14-6,p:0,w:0,d:0,l:0,gf:0,ga:0,pts:0}));
  clubs.push({name:me,me:true,str:0,p:0,w:0,d:0,l:0,gf:0,ga:0,pts:0});
  const n=clubs.length,idx=clubs.map((_,i)=>i),rounds=[];
  for(let r=0;r<n-1;r++){const pr=[];for(let i=0;i<n/2;i++){const a=idx[i],b=idx[n-1-i];pr.push(r%2?[b,a]:[a,b]);}rounds.push(pr);idx.splice(1,0,idx.pop());}
  return {tier,clubs,rounds:rounds.concat(rounds.map(r=>r.map(([a,b])=>[b,a]))),round:0};}
function goals(x){let k=0,p=Math.exp(-x),s=p,u=rand();while(u>s&&k<9){k++;p*=x/k;s+=p;}return k;}
// Plays this week's round. myStr is the player's club strength today. Returns the player's match.
function playRound(L,myStr){const me=L.clubs.find(c=>c.me);me.str=myStr;let mine=null;
  for(const [h,a] of L.rounds[L.round]){const H=L.clubs[h],A=L.clubs[a],d=(H.str+3-A.str)/12,hg=goals(clamp(1.35+d*.55,.2,4)),ag=goals(clamp(1.1-d*.5,.15,4));
    for(const [c,f,g] of [[H,hg,ag],[A,ag,hg]]){c.p++;c.gf+=f;c.ga+=g;if(f>g){c.w++;c.pts+=3;}else if(f===g){c.d++;c.pts++;}else c.l++;}
    if(H.me||A.me)mine={home:H.me,opp:H.me?A.name:H.name,us:H.me?hg:ag,them:H.me?ag:hg};}
  L.round++;mine.res=mine.us>mine.them?"W":mine.us<mine.them?"L":"D";return mine;}
function table(L){return L.clubs.slice().sort((a,b)=>b.pts-a.pts||(b.gf-b.ga)-(a.gf-a.ga)||b.gf-a.gf);}
function myPos(L){return table(L).findIndex(c=>c.me)+1;}
function nextOpp(L){if(L.round>=L.rounds.length)return null;const me=L.clubs.findIndex(c=>c.me);const pr=L.rounds[L.round].find(p=>p.includes(me));return {home:pr[0]===me,name:L.clubs[pr[0]===me?pr[1]:pr[0]].name};}
function tableHTML(L){const T=table(L),i=T.findIndex(c=>c.me),from=clamp(i-2,0,T.length-5);
  return `<div class="tbl">${T.slice(from,from+5).map((c,k)=>`<div class="${c.me?"me":""} ${from+k<2?"up":from+k>=T.length-2?"down":""}"><span>${from+k+1}</span><b>${esc(c.name)}</b><span>${c.p}</span><span>${c.gf-c.ga>0?"+":""}${c.gf-c.ga}</span><b>${c.pts}</b></div>`).join("")}</div>`;}
function sheet(h){$("sheet").innerHTML=`<div class="sh">${h}</div>`;$("sheet").hidden=false;}
function closeSheet(){$("sheet").hidden=true;}
const CSS=`:root{--pine:#081f1d;--lime:#d6fc53;--ink:#102d27;--soft:#5b7268;--line:#cbd4c6;--card:#fffef6;--bg:#e5e9de;--red:#c8402f;--green:#2e9b57;--amber:#e0a21a}
*{box-sizing:border-box}body{margin:0;font:16px/1.45 system-ui,sans-serif;background:var(--bg);color:var(--ink)}#app{max-width:520px;margin:0 auto;padding-bottom:30px}
header{position:sticky;top:0;z-index:3;display:flex;align-items:center;gap:10px;background:var(--pine);color:#fff;padding:12px 14px}header div{flex:1;min-width:0}header b{display:block;font:800 21px/1.1 "Arial Narrow",sans-serif;text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}header small{color:#bcd;font-size:13px}
.go{background:var(--lime);color:var(--pine);border:0;font:800 18px "Arial Narrow",sans-serif;text-transform:uppercase;padding:13px 16px;border-radius:2px;cursor:pointer}
h3{margin:18px 14px 6px;font:800 17px "Arial Narrow",sans-serif;text-transform:uppercase}
.card{background:var(--card);border:1px solid var(--line);border-radius:6px;margin:10px 12px;padding:12px}
.soft{color:var(--soft)}small{font-size:13px}.neg{color:var(--red)}.pos{color:var(--green)}
.tbl{margin:0 12px;background:var(--card);border:1px solid var(--line);border-radius:6px;overflow:hidden}.tbl div{display:grid;grid-template-columns:28px 1fr 28px 36px 34px;gap:4px;padding:7px 10px;font-size:14px;border-top:1px solid var(--line)}.tbl div:first-child{border-top:0}.tbl .me{background:#eef8c8;font-weight:700}.tbl .up span:first-child{color:var(--green);font-weight:800}.tbl .down span:first-child{color:var(--red);font-weight:800}
.bar{height:8px;background:#e3e7dc;border-radius:4px;overflow:hidden}.bar i{display:block;height:100%;border-radius:4px}
#sheet{position:fixed;inset:0;background:#0009;z-index:9;display:flex;align-items:flex-end}#sheet[hidden]{display:none}.sh{background:var(--card);width:100%;max-width:520px;margin:0 auto;max-height:88vh;overflow:auto;padding:20px 16px 26px;border-radius:14px 14px 0 0}
.sh h2{margin:2px 0 10px;font:800 26px/1.1 "Arial Narrow",sans-serif;text-transform:uppercase}.score{font:800 40px/1 "Arial Narrow",sans-serif;text-align:center;margin:10px 0}
.btn{display:block;width:100%;margin-top:10px;padding:14px;border-radius:4px;font:inherit;font-weight:700;text-align:left;background:#fff;border:1px solid var(--line);cursor:pointer;color:inherit}.btn.main{background:var(--lime);border:0;text-align:center;font:800 18px "Arial Narrow",sans-serif;text-transform:uppercase}
.fx{display:flex;flex-wrap:wrap;gap:4px;margin-top:6px}.fx span{font-size:12px;font-weight:600;padding:2px 7px;border-radius:10px;background:#edf0e2}.fx .u{background:#d9f2df;color:#1d6b3a}.fx .d{background:#f8dcd7;color:#9a2c1d}
.start{max-width:520px;margin:0 auto;padding:40px 18px}.start h1{font:800 44px/1 "Arial Narrow",sans-serif;text-transform:uppercase;margin:0 0 14px}.start input{width:100%;font:inherit;font-size:18px;padding:12px;border:1px solid var(--line);border-radius:4px;margin:6px 0 14px}
footer{text-align:center;font-size:11px;color:var(--soft);margin-top:20px}`;
document.head.insertAdjacentHTML("beforeend","<style>"+CSS+"</style>");
// Found your club: name and town. Shared by all three.
function startScreen(title,pitch,cb){$("app").innerHTML=`<div class="start"><h1>${title}</h1><p>${pitch}</p>
 <label>Your club<input id="cn" value="Saltworks FC" maxlength="28"></label><label>Your name<input id="pn" value="" placeholder="Chairman" maxlength="24"></label>
 <button class="btn main" id="sb">Found the club</button><footer>Prototype · fictional clubs and leagues</footer></div>`;
 $("sb").onclick=()=>cb(($("cn").value.trim()||"Saltworks FC"),($("pn").value.trim()||"Chairman"));}
function seasonEnd(L,extra){const p=myPos(L),up=p<=2&&L.tier>4,down=p>=11&&L.tier<8;return {p,up,down,text:up?"Promoted!":down?"Relegated.":"Stayed in "+TIERS[L.tier]+"."};}
