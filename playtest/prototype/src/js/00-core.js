var sheet=sheet__v1;
var toast=toast__v1;


/* ============ pixel art ============ */
const ICONS={
 house:['...##...','..####..','.######.','########','.#....#.','.#.##.#.','.#.##.#.','.######.'],
 ball:['..####..','.##..##.','#..##..#','#.####.#','#.####.#','#..##..#','.##..##.','..####..'],
 shirt:['##....##','###..###','########','.######.','.######.','.######.','.######.','........'],
 crown:['#..##..#','##.##.##','########','########','.######.','.######.','........','........'],
 star:['...##...','...##...','########','.######.','..####..','.##..##.','##....##','........'],
 mail:['........','########','##....##','#.#..#.#','#..##..#','#......#','########','........']
};
const icon=(n,sz=16)=>{const m=ICONS[n];let r='';for(let y=0;y<8;y++)for(let x=0;x<8;x++)if(m[y][x]==='#')r+=`<rect x="${x}" y="${y}" width="1" height="1"/>`;return `<svg class="ico" viewBox="0 0 8 8" width="${sz}" height="${sz}" shape-rendering="crispEdges" fill="currentColor">${r}</svg>`;};
let BN=0;
function badge(c,sz=28){const [a,b]=c.col,id='bd'+(BN++),sh='M1 1H19V11C19 18 10 23 10 23C10 23 1 18 1 11Z';let pat=`<rect width="20" height="24" fill="${a}"/>`;
 if(c.pat==='stripes')pat+=[3,8,13].map(x=>`<rect x="${x}" width="3" height="24" fill="${b}"/>`).join('');
 else if(c.pat==='hoops')pat+=[4,10,16].map(y=>`<rect y="${y}" width="20" height="3" fill="${b}"/>`).join('');
 else if(c.pat==='halves')pat+=`<rect x="10" width="10" height="24" fill="${b}"/>`;
 else pat+=`<polygon points="0,4 4,0 20,18 20,24 16,24 0,8" fill="${b}"/>`;
 return `<svg viewBox="0 0 20 24" width="${sz}" height="${sz*1.2}"><defs><clipPath id="${id}"><path d="${sh}"/></clipPath></defs><g clip-path="url(#${id})">${pat}<rect y="8" width="20" height="6" fill="#000" opacity=".35"/></g><path d="${sh}" fill="none" stroke="#000" stroke-width="1.2"/><text x="10" y="12.6" text-anchor="middle" font-size="5" font-family="monospace" font-weight="bold" fill="#fff">${c.short}</text></svg>`;}
const hsh=s=>{let h=2166136261;for(const ch of s){h^=ch.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;};
function face(p,sz=44){const s=hsh(p.id);const r=k=>(hsh(s+k)%1000)/1000;const skins=['#f1c27d','#e0ac69','#c68642','#8d5524','#ffdbac','#f5cfa0'];const skin=skins[Math.floor(r('s')*skins.length)];const a=p.age||30;
 let hair=['#2b1b0e','#5a3825','#a0522d','#d6b370','#111','#7b3f00'][Math.floor(r('h')*6)];if(a>58)hair='#d8d8d8';else if(a>46&&r('g')<.6)hair='#8a8a8a';
 const R=[];const q=(x,y,w,h,c)=>R.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`);
 q(0,0,12,14,'#1a2a2c');q(1,11,10,3,p.shirt||'#3a5a4a');q(5,10,2,1,skin);const kid=a<14;q(3,kid?4:3,6,kid?6:7,skin);q(2,6,1,2,skin);q(9,6,1,2,skin);
 if(p.f){q(2,2,8,2,hair);q(2,4,1,6,hair);q(9,4,1,6,hair);q(3,4,2,1,hair);}else if(a>45&&r('b')<.45){q(2,4,1,3,hair);q(9,4,1,3,hair);}else{q(3,2,6,2,hair);q(2,3,1,3,hair);q(9,3,1,3,hair);}
 if(r('gl')<.25&&!kid){q(3,6,2,1,'#9ab');q(7,6,2,1,'#9ab');}q(4,6,1,1,'#111');q(7,6,1,1,'#111');q(5,9,2,1,'#8a3b2e');if(!p.f&&!kid&&a>20&&r('m')<.3)q(4,8,4,1,hair);
 return `<svg viewBox="0 0 12 14" width="${sz}" height="${Math.round(sz*14/12)}" shape-rendering="crispEdges">${R.join('')}</svg>`;}
const pts=t=>t.w*3+t.d-(st.league57?.clubs?.[t.id]?.pen||0);
const sortTab=T=>T.slice().sort((a,b)=>pts(b)-pts(a)||(b.gf-b.ga)-(a.gf-a.ga)||b.gf-a.gf);
const posOf=(id,T=TAB)=>sortTab(T).findIndex(t=>t.id===id)+1;
const ord=n=>n+(['th','st','nd','rd'][(n%100-20)%10]||['th','st','nd','rd'][n%100]||'th');

/* ============ rendering helpers ============ */
const $=s=>document.querySelector(s);
const money=v=>(v<0?'-':'')+'£'+(Math.abs(v)>=1000?(Math.abs(v)/1000).toFixed(1)+'k':Math.abs(v));
const stars=ab=>{const n=Math.max(1,Math.min(5,Math.round((ab-35)/5)));return `<span class="stars">${'★'.repeat(n)}<i>${'★'.repeat(5-n)}</i></span>`;};
function toast__v0(t){const e=$('#toast');e.textContent=t;e.style.display='block';clearTimeout(toast.t);toast.t=setTimeout(()=>e.style.display='none',2800);}
function nextFix(){return FIX.find(f=>f[0]>=st.week&&!f[3]);}
const oppOf=f=>f[1]==='CUP'?{id:'CUP',name:'County Cup: Oakhurst',short:'OAK',col:['#7a5a2a','#fff'],pat:'plain'}:C[f[1]];

/* ============ TEAM ============ */
function subtabs(g,opts){return `<div class="subtabs">${opts.map(([k,n])=>`<button class="${st.sub[g]===k?'on':''}" data-a="sub" data-x="${g}" data-y="${k}">${n}</button>`).join('')}</div>`;}
function tableHTML(T,full=true,moves={}){
 const S=sortTab(T);const rows=full?S:S.filter((t,i)=>i<5||t.id==='LHA');
 return `<div class="scroll"><table><tr><th>#</th><th>Club</th><th class="n">P</th>${full?'<th class="n">W</th><th class="n">D</th><th class="n">L</th>':''}<th class="n">GD</th><th class="n">Pts</th></tr>${rows.map(t=>{const i=S.indexOf(t)+1,m=moves[t.id];return `<tr data-a="club57" data-x="${t.id}" class="${t.id==='LHA'?'me':''} ${t.id===RIVAL?'rv':''} ${i<=2?'zone':''} ${i>=15?'zdown':''} ${m?'slide':''}"><td>${i}${m?`<span class="mv ${m>0?'good':'bad'}">${m>0?'▲':'▼'}</span>`:''}</td><td>${C[t.id].name}</td><td class="n">${t.w+t.d+t.l}</td>${full?`<td class="n">${t.w}</td><td class="n">${t.d}</td><td class="n">${t.l}</td>`:''}<td class="n">${t.gf-t.ga>0?'+':''}${t.gf-t.ga}</td><td class="n"><b>${pts(t)}</b></td></tr>`;}).join('')}</table></div>`;
}
function rpois(l){let L=Math.exp(-l),k=0,p=1;do{k++;p*=Math.random();}while(p>L);return k-1;}
function sheet__v0(h){$('#sheet').innerHTML=`<div class="sh">${h}</div>`;$('#sheet').classList.add('on');}
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
function division(){return ['District Two','District One','County League','Regional League','National League','League Two','League One'][st.tier+2];}
function playerLink(p){return '<button class="playerlink35" data-a="player35" data-x="'+playerKey(p)+'">'+p.n+'</button>';}
// V5.6c: the Academy centre. Youth football already exists (volunteer U15/U18 on shared council pitches);
// the centre is an upgrade with visible effects, built from the Academy room. Same state: st.facility / st.bank / ACT.fund.
const TEXT56=[[/Lars can now register and develop prospects/g,'Lars’s boys now train twice as effectively'],[/Lars can register boys/g,'Lars’s boys get twice the coaching'],[/Cannot register anyone without a youth facility\./g,'Volunteer coaches on shared council pitches.'],[/Registration opens with the facility\./g,'Better coaching once the centre opens.'],[/Coaching the first registered boys\./g,'Coaching in the academy centre.'],[/Facility open: boys registered/g,'Academy centre open'],[/Blocked: no youth facility/g,'Volunteer youth football'],[/Lets the Academy register boys\./g,'Twice the coaching, more youth matches.'],[/The youth facility \(£18k\) is missing\. The money is the chairman's problem: Finance has the options\./g,'An academy centre (£18k) would double the coaching. Build it from this room.'],[/the youth facility/g,'the academy centre'],[/The youth facility/g,'The academy centre'],[/youth facility/g,'academy centre'],[/Youth facility/g,'Academy centre'],[/Facility being built/g,'Academy centre being built'],[/^Facility$/,'Academy centre']];
function retext56(root){if(!root)return;const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;while((n=w.nextNode())){let t=n.nodeValue,o=t;if(!/acilit|egist/.test(t))continue;for(const [a,b] of TEXT56)t=t.replace(a,b);if(t!==o)n.nodeValue=t;}}
function sheet__v1(h){sheet__v0(h);retext56($('#sheet'));}
function toast__v1(t){toast__v0(t);retext56($('#toast'));}
