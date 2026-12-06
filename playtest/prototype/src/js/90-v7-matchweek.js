/* ==========================================================================
   V7 — MATCHWEEK. A creative overhaul of the presentation, not new mechanics.

   One idea: the week is a story told at a real place by real people.
   - Home is the Matchweek: Mill Lane drawn from the club's actual state, the
     countdown to Saturday with real stakes, the people of the club speaking,
     and a diary of what the staff actually did.
   - Saturday is an occasion (programme-style build-up, goal flashes).
   - Sunday is a newspaper worth reading (headline written from the result).

   This module is loaded AFTER 98-wiring and owns the effective home, reader,
   match presentation and Sunday paper. Every number shown comes from existing
   state (st, TAB, FIX, PEOPLE, league57, dept50, clubLedger, integrity53).
   No simulation rule, executor or random draw is added or changed here.
   ========================================================================== */

const DAYS7=['MON','TUE','WED','THU','FRI','SAT','SUN'];
const DAYN7=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const e7=v=>esc57a(v);
function day7(){return st.phase==='sun'?6:Math.min(5,calendar59().day);}
function surname7(n){return String(n||'').trim().split(/\s+/).slice(-1)[0]||'';}
function clubShort7(o){if(!o)return '';if(o.id==='CUP')return String(o.name).split(':').pop().trim();const w=String(o.name).split(' ');return w[0]==='Harrow'||w[0]==='Little'?w.slice(-1)[0]:w[0];}

/* --- who is speaking: one colour per part of the club ------------------- */
const TONE7={first:['Football','pitch'],med:['Medical','pitch'],rec:['Scouting','scout'],acad:['Academy','acad'],com:['Commercial','money'],fin:['Finance','money'],ops:['Grounds','ground'],comm:['Community','fans'],board:['Boardroom','board']};
function tone7(m){
 if(m.department&&TONE7[m.department])return TONE7[m.department];
 const w=m.who,k=m.kind;
 if(k==='family'||w==='laura'||w==='frank')return ['Family','fam'];
 if(k==='board'||w==='cyril'||w==='ann')return ['Boardroom','board'];
 if(k==='fans'||w==='nicola')return ['Supporters','fans'];
 if(k==='council'||w==='george')return ['Town hall','town'];
 if(k==='rival'||w==='vic'||w==='howard')return ['Rival club','rival'];
 if(w==='joe'||w==='rita'||w==='bob')return ['Football','pitch'];
 if(w==='meg')return ['Finance','money'];
 return ['Club','club'];
}
function hook7(m,n=96){const t=String(m.body||'').replace(/\s+/g,' ').trim();if(!t)return '';const s=t.match(/^.{20,}?[.!?](\s|$)/);let h=s?s[0].trim():t;if(h.length>n)h=h.slice(0,n-1).replace(/\s+\S*$/,'')+'…';return h;}

/* --- MILL LANE: the ground, drawn from what the club has actually built --- */
function scene7(day){
 const R=[];const q=(x,y,w,h,c,o)=>R.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"${o?` opacity="${o}"`:''}/>`);
 const sky={0:['#f6d9a8','#cfe2ee','#a9cbe6','#8dbbe0'],1:['#d3e6f2','#b5d4ec','#98c2e6','#7fb1de'],2:['#c9cfd6','#b4bcc6','#a0aab6','#8e99a7'],3:['#d9e9f3','#b9d7ee','#9cc6e8','#82b5e1'],4:['#ffd08a','#f6a96c','#d97e5f','#8c5a72'],5:['#bfe0fb','#97cbf5','#6fb3ee','#4f9be4'],6:['#d8d2c4','#c3bdb0','#aea89c','#9a9489']}[day];
 for(let i=0;i<4;i++)q(0,i*6,160,6,sky[3-i]);q(0,24,160,4,sky[0]);
 const sd=hsh('sky'+st.year+st.week+day);
 if(day===4)q(118,14,8,8,'#ffe9a8');else if(day!==2&&day!==6)q(132,4,6,6,'#fff6c8');
 for(let i=0;i<3;i++){const x=(sd>>>(i*7))%140,y=3+((sd>>>(i*5))%10);q(x,y,14,3,'#ffffff',day===2||day===6?.75:.55);q(x+3,y-2,8,2,'#ffffff',day===2||day===6?.75:.55);}
 // Little Harrow on the horizon: rooftops and the church spire
 const town='#6d7f8f';[[0,24,10,4],[10,22,8,6],[18,25,12,3],[30,21,6,7],[36,24,14,4],[50,23,9,5],[59,25,10,3],[69,22,7,6],[76,24,12,4],[88,21,10,7],[98,24,16,4],[114,22,8,6],[122,25,14,3],[136,23,10,5],[146,24,14,4]].forEach(([x,y,w,h])=>q(x,y,w,h,day===4?'#5e4a63':town));
 q(92,15,2,7,day===4?'#5e4a63':town);q(91,18,4,4,day===4?'#5e4a63':town);
 // academy: shed, building site or the centre
 if(st.facility==='open'){q(2,25,18,9,'#c9b48a');q(2,23,18,2,'#7a4a2a');for(let x=4;x<18;x+=5)q(x,27,3,3,day>=4?'#ffe28a':'#9cc4e4');}
 else if(st.facility==='building'){q(3,28,16,6,'#b3a27c');for(let x=3;x<20;x+=4)q(x,24,1,10,'#c79a3a');q(3,26,16,1,'#c79a3a');}
 else {q(4,29,10,5,'#8a6a4a');q(3,28,12,1,'#5a3a2a');}
 // building work anywhere at the club raises a crane
 const building=Object.values(st.development||{}).some(v=>v.state==='building')||st.facility==='building';
 if(building){q(30,6,2,28,'#e0a83a');q(18,6,34,2,'#e0a83a');q(48,8,1,8,'#555');q(46,16,4,2,'#777');}
 // floodlights
 if(isOpen('lights'))[[24,'L'],[134,'R']].forEach(([x])=>{q(x,8,1,26,'#9aa3a8');q(x-2,6,5,3,'#d9dde0');if(day>=4)q(x-4,9,9,6,'#fff6c8',.35);});
 // the main stand, taller when extended, coloured in the club's own green
 const ext=isOpen('stand'),top=ext?14:19;
 q(36,top-2,84,2,'#2a2f33');q(36,top,84,34-top,'#3b4a52');q(38,top+2,80,34-top-3,ME.col[0]);
 for(let x=40;x<116;x+=4)for(let y=top+3;y<33;y+=3)q(x,y,2,1,'#174e33');
 q(76,top-6,1,4,'#ddd');q(77,top-6,5,3,ME.col[0]);q(78,top-6,1,3,'#fff');
 // supporters in the stand: Saturday is full, the week is quiet
 const fill=day===5?Math.max(.25,Math.min(1,(st.fans||40)/100)):day===6?0:.04;
 const crowdCols=['#f1c27d','#e0ac69','#c68642','#ffdbac','#fff','#1f7a4a'];
 for(let x=40;x<116;x+=2)for(let y=top+3;y<33;y+=3){const r=(hsh(x+'-'+y+st.week)%1000)/1000;if(r<fill)q(x,y-1,1,1,crowdCols[(x+y)%6]);}
 // terrace on the far side when it is open
 if(st.projects?.terrace?.state==='open'){for(let i=0;i<4;i++)q(122+i*2,30-i*2,20-i*2,2,'#7b8790');if(day===5)for(let x=124;x<140;x+=2)q(x,27,1,1,'#f1c27d');}
 // clubhouse
 q(142,26,16,8,'#a07a52');q(141,24,18,2,'#5a3a2a');q(145,29,3,5,'#3a2a1a');q(151,28,4,3,isOpen('clubhouse')&&day>=4?'#ffe28a':'#9cc4e4');
 if(isOpen('shop'))q(152,22,6,2,'#d64545');
 // pitch with mowing stripes and markings
 for(let i=0;i<13;i++)q(i*13,34,13,26,i%2?'#3e9b4f':'#46a957');
 q(0,35,160,1,'#e9f5e9');q(80,35,1,25,'#e9f5e9');q(72,44,17,1,'#e9f5e9',.6);
 // ad board along the touchline: a signed sponsor appears by name
 const partner=(support43().partners||[]).find(p=>p.stage==='active');
 q(0,33,160,2,'#18212a');
 // Saturday: two teams on the pitch
 if(day===5){const opp=(nextFix()&&oppOf(nextFix()))||{col:['#b03030','#fff']};for(let i=0;i<11;i++){const s=hsh('p'+i+st.week);q(10+(s%62),38+((s>>>8)%20),1,2,ME.col[0]);q(88+((s>>>4)%62),38+((s>>>12)%20),1,2,opp.col[0]);}q(80,47,1,1,'#fff');}
 if(day===6){q(30,50,2,1,'#fff');q(110,44,2,1,'#e8d9b0');}
 return `<svg class="scene7svg" viewBox="0 0 160 60" preserveAspectRatio="none" shape-rendering="crispEdges" aria-hidden="true">${R.join('')}</svg>${partner?`<span class="board7">${e7(partner.name.toUpperCase())}</span>`:''}`;
}

/* --- season shape: the next big moments, from the real fixture list ----- */
function moments7(){
 const out=[];for(const f of FIX){if(f[3])continue;if(f[1]===RIVAL)out.push([f[0],'Derby',1]);else if(f[1]==='CUP')out.push([f[0],'Cup tie',1]);}
 out.push([31,'Final day',1]);return out.filter(x=>x[0]>=st.week).sort((a,b)=>a[0]-b[0]);
}
function seasonStrip7(){
 const ms=moments7(),next=ms.find(x=>x[0]>st.week)||ms[0];const pct=w=>Math.min(100,Math.max(0,(w-1)/30*100));
 return `<div class="season7"><div class="season7-l"><span>${st.year}/${String(st.year+1).slice(-2)} · Week ${st.week} of 31</span>${next?`<span>Next: <b>${e7(next[1])}</b>${next[0]===st.week?' this week':' in '+(next[0]-st.week)+' wk'}</span>`:''}</div><div class="season7-bar"><i style="width:${pct(st.week)}%"></i>${ms.map(x=>`<em style="left:${pct(x[0])}%" title="${e7(x[1])}"></em>`).join('')}</div></div>`;
}

/* --- form guide: real recorded results ---------------------------------- */
function formPips7(arr){return `<span class="pips7">${(arr.length?arr:['–']).slice(-5).map(r=>`<i class="${r==='W'?'w':r==='L'?'l':r==='D'?'d':''}">${r}</i>`).join('')}</span>`;}
function oppForm7(o){if(!o||o.id==='CUP')return [];const c=club57(o.id);return c?.form||[];}

/* --- fixture tile in the hero ------------------------------------------- */
function fixture7(day){
 if(st.phase==='sun'&&st.last){const L=st.last,H=L.home?ME:L.o,A=L.home?L.o:ME,hs=L.home?L.us:L.them,as=L.home?L.them:L.us;
  return `<button class="fix7 ft" data-a="gazette63"><span class="fix7-k">FULL TIME · ${L.home?'MILL LANE':'AWAY'}</span><span class="fix7-row">${badge(H,30)}<b class="fix7-score">${hs}–${as}</b>${badge(A,30)}</span><span class="fix7-sub ${L.res==='W'?'good':L.res==='L'?'bad':''}">${L.res==='W'?'A win':L.res==='L'?'A defeat':'A draw'} · read the Gazette ›</span></button>`;}
 const f=nextFix();if(!f)return '';
 const o=oppOf(f),home=f[2]==='H',left=f[0]>st.week?'Week '+f[0]:Math.max(0,5-day),tag=f[1]===RIVAL?'DERBY':f[1]==='CUP'?'CUP':'LEAGUE';
 const when=f[0]>st.week?'Week '+f[0]:left===0?'TODAY':left===1?'TOMORROW':'IN '+left+' DAYS';
 return `<button class="fix7" data-a="club57" data-x="${e7(o.id)}"><span class="fix7-k"><em class="tag7 ${tag.toLowerCase()}">${tag}</em> SATURDAY · ${home?'MILL LANE':'AWAY'}</span><span class="fix7-row">${badge(home?ME:o,30)}<b class="fix7-v">V</b>${badge(home?o:ME,30)}</span><span class="fix7-sub"><b>${e7(o.name)}</b> · ${when}</span></button>`;
}

/* --- what is at stake: one sentence and two form guides ----------------- */
function stakes7(){
 if(st.phase==='sun')return '';
 const f=nextFix();if(!f)return '';const o=oppOf(f),line=stakeLine48()||'Saturday at Mill Lane';
 let opp='';const played=(t=>t?t.w+t.d+t.l:0)(TAB.find(t=>t.id==='LHA'));if(o.id!=='CUP'&&played){const S=sortTab(TAB),me=S.findIndex(t=>t.id==='LHA')+1,th=S.findIndex(t=>t.id===o.id)+1,gap=th&&me?pts(S[th-1])-pts(S[me-1]):0;if(th)opp=`${e7(clubShort7(o))} are ${ord(th)}${gap?', '+Math.abs(gap)+' pt'+(Math.abs(gap)===1?'':'s')+' '+(gap>0?'above':'below')+' us':', level on points'}`;}
 return `<section class="stakes7"><div class="k7">WHAT'S AT STAKE</div><p class="stakes7-line">${e7(line)}</p>${opp?`<p class="stakes7-sub">${opp}</p>`:''}<div class="stakes7-form"><span>${badge(ME,16)} Town ${formPips7(st.form.map(x=>x.res))}</span>${o.id!=='CUP'?`<span>${badge(o,16)} ${e7(clubShort7(o))} ${formPips7(oppForm7(o))}</span>`:''}</div></section>`;
}

/* --- the people of the club, speaking ----------------------------------- */
function voice7(m,fresh){
 const p=PEOPLE[m.who]||PEOPLE.meg,[label,tone]=tone7(m),open=m.status==='open';
 const due=open?Math.max(0,m.due-clock()):null;
 return `<button class="voice7 t-${tone}${open?' needs':''}${!m.read?' unread':''}${fresh?' fresh7':''}" data-a="pick62" data-x="${m.id}"><span class="voice7-face">${face(p,44)}</span><span class="voice7-body"><span class="voice7-who"><em>${e7(label)}</em> ${e7(p.n)}${fresh?'<i class="new7">NEW</i>':''}</span><strong>${e7(m.title)}</strong>${open?`<span class="voice7-due">${due===0?'Needs an answer now':'Reply within '+due+' wk'}</span>`:`<span class="voice7-hook">${e7(hook7(m))}</span>`}</span></button>`;
}

/* --- the diary: what the departments really did this week --------------- */
function diary7(){
 const h=dept50().history,rows=[];
 for(const k of ['first','rec','acad','med','com','ops','comm','fin']){for(const e of (h[k]||[])){if(e.year===st.year&&e.week===st.week)rows.push({k,e});}}
 if(!rows.length)return '';
 const row=({k,e})=>{const p=PEOPLE[roomHead(k)];const [lab,tone]=TONE7[k]||['Club','club'];return `<button class="diary7-row t-${tone}" data-a="goto56" data-x="${k}" data-y="work">${p?face(p,26):''}<span><em>${e7(lab)}${p?' · '+e7(p.n):''}</em>${e7(e.detail)}</span></button>`;};
 return `<section class="sec7"><div class="k7">THE CLUB AT WORK <span>${rows.length} ${rows.length===1?'entry':'entries'} this week</span></div><div class="diary7">${rows.slice(0,3).map(row).join('')}${rows.length>3?`<details class="fold7"><summary>${rows.length-3} more from the staff</summary>${rows.slice(3).map(row).join('')}</details>`:''}</div></section>`;
}

/* --- the ambition, small and always present ----------------------------- */
function ambitionPath7(){
 // Steps as data: [done, label, room, tab, call to action]. Academy uses ambitionSteps(); the other plans ambitionStepsOther().
 if(st.plan==='academy')return ambitionSteps().map(([ok,t,lv])=>({ok:!!ok,label:t,room:lv&&lv[0],tab:lv&&lv[1],cta:lv&&lv[2]}));
 return ambitionStepsOther().map(([ok,t,lv])=>({ok:!!ok,label:t,room:lv&&lv[0],tab:lv&&(lv[0]==='fin'||/mandate/i.test(lv[1])?'policy':lv[0]==='rec'||lv[0]==='comm'&&/lead/i.test(t)?'people':'overview'),cta:lv&&lv[1]}));
}
function plan7(){
 const s=ambitionPath7(),done=s.filter(x=>x.ok).length,nx=s.find(x=>!x.ok);
 let go='';if(nx&&nx.room)go=nx.room==='office'?`<button class="plan7-go" data-a="inbox">${e7(nx.cta)} ›</button>`:`<button class="plan7-go" data-a="goto56" data-x="${e7(nx.room)}" data-y="${e7(nx.tab||'overview')}">${e7(nx.cta)} ›</button>`;
 return {done,total:s.length,label:nx?nx.label:'',go};
}
function ambition7(){
 const P=PLANS[st.plan];if(!P)return '';
 const x=plan7(),left=Math.max(0,31-st.week),pct=x.total?x.done/x.total*100:0;
 const next=x.label?`<div class="plan7-next"><small>${x.go?'YOUR NEXT MOVE':'WAITING ON'}</small><b>${e7(x.label)}</b>${x.go}</div>`:`<div class="plan7-next ok"><small>ON COURSE</small><b>Every step is in place. Now the club has to deliver.</b></div>`;
 return `<section class="sec7"><div class="k7">YOUR AMBITION <span>${left?left+' week'+(left===1?'':'s')+' left':'Final day'}</span></div><div class="amb7 plan7"><div class="plan7-top"><b>${e7(P[0])}</b><span class="amb7-n">${x.done}/${x.total}</span></div><small class="plan7-goal">This season: ${e7(P[1].toLowerCase())}</small><span class="amb7-bar"><i style="width:${pct}%"></i></span>${next}<details class="plan7-all"><summary>The whole plan</summary><div class="amb7-full">${ambitionCard()}</div></details></div></section>`;
}

/* --- Sunday: the paper waits on the doormat ------------------------------ */
function doormat7(){
 const g=gazette63();if(!g)return '';
 return `<button class="doormat7${g.read?' read':''}" data-a="gazette63"><span class="doormat7-mast">The Northmarch Gazette</span><span class="doormat7-head">${e7(headline7())}</span><span class="doormat7-sub">${g.read?'Read again ›':'Sunday edition · tap to read ›'}</span></button>`;
}

/* --- the Matchweek home -------------------------------------------------- */
function hub7(){
 const day=day7(),fresh=st.fresh7||[];st.fresh7=[];
 const week=items62('week'),open=st.mail.filter(m=>m.status==='open'&&delivered61(m)).sort((a,b)=>a.due-b.due||a.id-b.id);
 const voices=week.filter(m=>m.status!=='open');
 const S=sortTab(TAB),pos=S.findIndex(t=>t.id==='LHA')+1;
 const counts=DAYS7.map((_,i)=>st.mail.filter(m=>m.year===st.year&&m.week===st.week&&['open','news','answered'].includes(m.status)&&mailDay59(m)===i).length);
 let h=`<div class="hub7"><section class="hero7 d${day}"><div class="scene7">${scene7(day)}</div><div class="hero7-top"><span class="when7">${DAYN7[day].toUpperCase()} · WEEK ${st.week}</span><button class="pos7" data-a="table59">${(t=>t&&t.w+t.d+t.l)(TAB.find(t=>t.id==='LHA'))?`<b>${ord(pos)}</b> `:'<b>New season</b> · '}${e7(division())}</button></div>${fixture7(day)}</section>`;
 h+=`<div class="days7">${DAYS7.map((d,i)=>`<span class="${i<day?'past':i===day?'now':''} ${i===5?'sat':i===6?'sun':''}"><small>${d}</small><b>${i===5?'⚽':i===6?'▤':i<day?'✓':counts[i]&&i<=day?counts[i]:'·'}</b></span>`).join('')}</div>`;
 if(fresh.length)h+=`<div class="dayflash7"><b>${DAYN7[day]} at Mill Lane</b> · ${fresh.length} new ${fresh.length===1?'arrival':'arrivals'}</div>`;
 h+=doormat7();
 h+=stakes7();
 if(open.length)h+=`<section class="sec7"><div class="k7 gold">NEEDS YOU <span>${open.length}</span></div>${open.map(m=>voice7(m,fresh.includes(m.id))).join('')}</section>`;
 h+=typeof pitches9==='function'?pitches9():'';
 h+=ambition7();
 h+=`<section class="sec7"><div class="k7">${st.phase==='sun'?'THIS WEEK AT THE CLUB':'AT THE CLUB THIS WEEK'} <span>${voices.length||''}</span></div>`;
 if(voices.length)h+=voices.slice().sort((a,b)=>Number(fresh.includes(b.id))-Number(fresh.includes(a.id))||Number(!b.read)-Number(!a.read)||b.id-a.id).map(m=>voice7(m,fresh.includes(m.id))).join('');
 else h+=`<div class="quiet7"><b>${day===0?'A quiet Monday':'Nothing new yet'}</b><span>${day<5?'The staff are at work. Continue and the week unfolds.':'Everything points to Saturday now.'}</span></div>`;
 h+='</section>';
 h+=diary7();
 h+=seasonStrip7();
 h+=`<div class="links7"><button data-a="mailbox7" data-x="all">All correspondence ›</button><button data-a="mailbox7" data-x="archive">Archive ›</button></div></div>`;
 return h;
}

/* --- the reader: a person talking to you, then the facts, then your move -- */
function reader7(m){
 const p=PEOPLE[m.who]||PEOPLE.meg,[label,tone]=tone7(m),a=items62(),i=a.findIndex(q=>q.id===m.id),open=m.status==='open';
 let body=article62(m);
 const plain=body.startsWith('<article class="article62">'),cut=plain?body.indexOf('<p class="copy62">'):-1;
 const relation=typeof p.rel==='number'?`<span class="rel7"><i style="width:${clamp(p.rel,0,100)}%"></i></span><small>Relationship ${p.rel}</small>`:'';
 const head=`<header class="rhead7 t-${tone}"><button class="rback7" data-a="list62">‹ This week</button><span class="rcount7">${i>=0?(i+1)+' / '+a.length:''}</span><div class="rwho7"><button class="rface7" data-a="person" data-x="${e7(m.who)}">${face(p,64)}</button><div><em>${e7(label)}${open?' · <b class="gold">Your decision</b>':''}</em><b>${e7(p.n)}</b><small>${e7(p.role||'')} · ${e7(date62(m))}</small>${relation}</div></div><h1>${e7(m.title)}</h1></header>`;
 if(cut>=0)body='<article class="article62 r7">'+body.slice(cut).replace('<p class="copy62">','<p class="copy62 speech7">');
 else{const open=body.match(/^<article class="([^"]*)">/),h1=body.indexOf('</h1>');if(open&&h1>0)body='<article class="'+open[1]+' r7">'+body.slice(h1+5);}
 return `<div class="reader7">${head}${body}</div>`;
}

/* --- the old list survives as the archive, one tap away ------------------ */
function mailbox7(){
 const h=inbox62().replace('<h1>Inbox</h1>','<h1>Correspondence</h1>');
 return '<button class="rback7 solo" data-a="list62">‹ Back to this week</button>'+h;
}
ACT.mailbox7=d=>{const s=mobile62();s.view='mailbox';s.filter=d.x||'all';s.offset=0;st.tab='week';st.room=null;window.scrollTo(0,0);};
const list7=ACT.list62;
ACT.list62=d=>{const r=list7(d);if(d&&d.x)mobile62().view='mailbox';return r;};
ACT.inbox=()=>{const s=mobile62();s.view='list';s.filter='week';st.tab='week';st.room=null;st.mailSelected=null;window.scrollTo(0,0);};

function home7(){
 if(st.agm56&&st.tab==='week')return agmView56();
 const s=mobile62();
 if(s.view==='gazette'&&gazette63())return paper7();
 if(s.view==='message'){const m=st.mail.find(q=>q.id===st.mailSelected&&delivered61(q));if(m)return reader7(m);}
 if(s.view==='mailbox')return mailbox7();
 return hub7();
}
vWeek=home7;officeHTML=home7;

/* Continue: the day turns, and what arrives is announced, not hidden. */
const continue7=ACT.continue59;
ACT.continue59=d=>{const before=new Set(items62('week').map(m=>m.id).concat(st.mail.filter(m=>m.status==='open'&&delivered61(m)).map(m=>m.id)));const r=continue7(d);
 const now=items62('week').concat(st.mail.filter(m=>m.status==='open'&&delivered61(m)));st.fresh7=[...new Set(now.map(m=>m.id).filter(id=>!before.has(id)))];return r;};

/* The action bar tells you what Continue will do. */
const bar7=renderBar;
renderBar=function(){bar7();const b=$('#bar');if(!b)return;const t=b.querySelector('.t'),go=b.querySelector('.go');
 if(go&&go.dataset.a==='continue59'&&t){const c=calendar59(),waiting=dueMail59().length,next=c.day+1;t.innerHTML='<b>'+DAYN7[c.day]+'</b>'+(waiting?waiting+' waiting at the club':next>=5?'Next: matchday':'Next: '+DAYN7[next]);go.innerHTML=(waiting?'NEXT ▶':(next>=5?'TO SATURDAY ▶':DAYS7[next]+' ▶'));}
 if(go&&go.dataset.a==='matchday'){go.textContent='MATCHDAY ▶';}
 if(go&&go.dataset.a==='nextweek'&&t&&!st.agm56){const nf=FIX.find(f=>f[0]===st.week+1&&!f[3]),no=nf&&oppOf(nf);t.innerHTML='<b>Sunday</b>'+(st.week>=31?'The season is over':no?'Next: '+e7(nf[1]===RIVAL?'the derby':nf[1]==='CUP'?'the cup':clubShort7(no))+(nf[2]==='H'?' at Mill Lane':' away'):'Week '+(st.week+1)+' awaits');}
 const pg=b.querySelector('.pager62 [data-a="list62"]');if(pg)pg.textContent='This week';
 b.classList.toggle('sat7',!!(go&&go.dataset.a==='matchday'));
};

/* The top bar: the club, the day and the money, and nothing else. */
const top7=renderTop;
renderTop=function(){top7();const d=$('#top .tb-d');if(d)d.textContent=DAYS7[day7()]+' · WK '+st.week+'/31 · '+st.year;$('#app').classList.add('v7');
 const ib=$('#top .ib');if(ib){const n=st.mail.filter(m=>m.status==='open'&&delivered61(m)).length;ib.setAttribute('data-a','inbox');ib.innerHTML=icon('mail',18)+(n?'<i>'+n+'</i>':'');}};
const nav7=renderNav;
renderNav=function(){nav7();const n=$('#nav button[data-x="week"] span');if(n)n.textContent='Week';};

/* ==========================================================================
   SATURDAY — a matchday programme, then the match itself
   ========================================================================== */
const pre7=preMatch;
preMatch=function(){
 pre7();const m=st.match,o=m.o,mw=$('#mw');if(!mw)return;
 const H=m.home?ME:o,A=m.home?o:ME,tag=o.id===RIVAL?'DERBY DAY':o.id==='CUP'?'COUNTY CUP':division().toUpperCase();
 const S=sortTab(TAB),posL=id=>{const i=S.findIndex(t=>t.id===id);return i>=0&&o.id!=='CUP'?ord(i+1):'';};
 const side=(c,form)=>`<div class="prog7-side">${badge(c,58)}<b>${e7(c.name)}</b><small>${posL(c.id)}</small>${formPips7(form)}</div>`;
 const ours=st.form.map(x=>x.res),theirs=oppForm7(o);
 const hero=`<div class="prog7"><div class="prog7-mast"><span>MATCHDAY PROGRAMME</span><span>WEEK ${m.f[0]} · ${st.year}</span></div><div class="prog7-tag">${e7(tag)}</div><div class="prog7-vs">${side(H,m.home?ours:theirs)}<span class="prog7-v">V</span>${side(A,m.home?theirs:ours)}</div><div class="prog7-foot"><span>${m.home?'Mill Lane · 2:15pm':'Away · 2:15pm'}</span><span>${m.home?'Expected crowd '+attendance():'Away support travelling'}</span></div></div>`;
 mw.querySelector('.hero-k')?.remove();const board=mw.querySelector('.board');if(board)board.outerHTML=hero;else mw.insertAdjacentHTML('afterbegin',hero);
 const stake=mw.querySelector('.prestake48 b');if(stake)stake.textContent=stakeLine48()||'Saturday football';
 mw.classList.add('pre7');
};

const skip7=ACT.skip;ACT.skip=d=>{if(st.match)st.match.skip7=true;return skip7(d);};
const live7=drawLive;
drawLive=function(){
 live7();const m=st.match;if(!m)return;const mw=$('#mw');if(mw){mw.classList.remove('pre7');mw.classList.add('live7');}
 const now=m.us+'-'+m.them;
 if(m._s7!==undefined&&m._s7!==now&&!m.skip7&&m.min<90){
  const ours=m.us>Number(m._s7.split('-')[0]);const g=(m.evs||[]).filter(e=>e.t==='goal'&&e.m<=m.min&&e.s===(ours?'us':'them')).slice(-1)[0];
  const host=$('#mscreen .mscreen');if(host){const el=document.createElement('div');el.className='goal7 '+(ours?'us':'them');el.innerHTML='<b>'+(ours?'GOAL!':'GOAL')+'</b><span>'+e7(g?.p||'')+(ours?'':' · '+e7(m.o.name))+'</span><small>'+(m.home?m.us+'–'+m.them:m.them+'–'+m.us)+' · '+(g?.m||m.min)+"'</small>";host.appendChild(el);setTimeout(()=>el.remove(),1700);}
 }
 m._s7=now;
};

/* ==========================================================================
   SUNDAY — the Northmarch Gazette, written from what actually happened
   ========================================================================== */
function headline7(){
 const L=st.last;if(!L)return 'NO MATCH THIS WEEK';
 const o=clubShort7(L.o).toUpperCase(),rival=L.o.id===RIVAL,cup=L.o.id==='CUP',margin=L.us-L.them,mv=L.moves?.LHA||0,pos=posOf('LHA');
 const tally={};for(const n of (L.scorers||[]))tally[n]=(tally[n]||0)+1;const star=Object.entries(tally).sort((a,b)=>b[1]-a[1])[0];
 const hero=star?surname7(star[0]).toUpperCase():'';
 if(L.res==='W'){
  if(cup)return 'CUP JOY AGAINST '+o;
  if(star&&star[1]>=3)return hero+' HAT-TRICK!';
  if(rival)return star&&star[1]>=2?hero+' DOUBLE SINKS '+o:'DERBY DAY DELIGHT';
  if(margin>=3)return 'TOWN RUN RIOT';
  if(star&&star[1]>=2)return hero+' DOUBLE DOES IT';
  if(mv>0&&pos<=2)return 'TOWN CLIMB INTO THE TOP TWO';
  if(mv>0)return 'TOWN UP TO '+ord(pos).toUpperCase();
  if(Object.keys(tally).length===1&&margin===1)return hero+' THE HERO';
  return 'TOWN TAKE THE POINTS';
 }
 if(L.res==='D'){if(rival)return 'HONOURS EVEN IN THE DERBY';if(L.us===0)return L.home?'STALEMATE AT MILL LANE':'GOALLESS AWAY DAY';if(L.us>=3)return 'SIX-GOAL THRILLER';return 'POINTS SHARED';}
 if(cup)return 'CUP DREAM ENDS';if(rival)return 'DERBY MISERY';if(margin<=-3)return 'TOWN HAMMERED';if(mv<0)return 'TOWN SLIP TO '+ord(pos).toUpperCase();return 'DEFEAT FOR TOWN';
}
function paper7(){
 const L=st.last,o=L.o,H=L.home?ME:o,A=L.home?o:ME,hs=L.home?L.us:L.them,as=L.home?L.them:L.us,mv=L.moves?.LHA||0,pos=posOf('LHA');
 const l=st.clubLedger.find(q=>q.year===st.year&&q.week===st.week),a=integrity53().entries.find(q=>q.year===st.year&&q.week===st.week);
 const live=st.match&&st.match.done&&st.match.f?.[0]===st.week?st.match:null;
 const goals=live?live.evs.filter(e=>e.t==='goal').map(e=>({s:e.s,n:e.s==='us'?(live.xi.find(p=>p.ln===e.p)?.n||e.p):e.p,m:e.m})):(L.scorers||[]).map(n=>({s:'us',n}));
 const verb=L.res==='W'?(L.us-L.them>=3?'swept aside':'beat'):L.res==='L'?'lost to':'drew with';
 const standfirst=`${ME.name} ${verb} ${o.name} ${L.us}–${L.them}${L.home?' at Mill Lane':' away from home'}.`+(o.id==='CUP'?'':mv>0?` The win lifts Town ${mv} place${mv>1?'s':''} to ${ord(pos)} in ${division()}.`:mv<0?` Town drop ${-mv} place${mv<-1?'s':''} to ${ord(pos)}.`:` Town stay ${ord(pos)} in ${division()}.`);
 const because=(st.because||[]).filter(x=>x&&x[0]);
 const news=st.mail.filter(m=>m.year===st.year&&m.week===st.week&&m.status==='news'&&material61(m)).slice(0,4);
 const elsewhere=live&&live.o.id!=='CUP'?live.elsewhere:[];
 const leagueNews=(league57().news||[]).filter(n=>n.year===st.year&&n.week===st.week).slice(0,3);
 const next=nextFix(),no=next?oppOf(next):null;
 let h=`<div class="paper7"><div class="p7-nav"><button data-a="list62">‹ Back to the club</button><span>Sunday edition</span></div><div class="p7-sheet">`;
 h+=`<div class="p7-mast"><span class="p7-ear">No. ${st.week}<br>${st.year}</span><b>The Northmarch Gazette</b><span class="p7-ear">Sunday<br>20p</span></div><div class="p7-rule">FOOTBALL · ${e7(division().toUpperCase())}${o.id===RIVAL?' · DERBY SPECIAL':''}</div>`;
 h+=`<h1 class="p7-head">${e7(headline7())}</h1><p class="p7-stand">${e7(standfirst)}</p>`;
 h+=`<div class="p7-score">${badge(H,40)}<div><b>${hs}–${as}</b><small>FULL TIME</small></div>${badge(A,40)}</div>`;
 if(goals.length)h+=`<div class="p7-goals">${goals.map(g=>`<span class="${g.s==='us'?'us':''}">⚽ ${e7(g.n)}${g.m?' '+g.m+'\'':''}</span>`).join('')}</div>`;
 if(L.home&&l?.gate!=null)h+=`<p class="p7-small">Gate receipts ${money(l.gate)}.${L.ht?' '+e7(L.ht):''}</p>`;else if(L.ht)h+=`<p class="p7-small">${e7(L.ht)}</p>`;
 if(because.length)h+=`<div class="p7-box"><div class="p7-kicker">THE CHAIRMAN'S HAND</div>${because.map(([c,e])=>`<p><b>${e7(c)}.</b> ${e7(e)}</p>`).join('')}</div>`;
 if(o.id!=='CUP')h+=`<div class="p7-kicker">THE TABLE</div><div class="p7-table">${tableHTML(TAB,false,L.moves||{})}</div>`;
 if(elsewhere.length||leagueNews.length){h+=`<div class="p7-kicker">AROUND THE LEAGUE</div>`;if(elsewhere.length)h+=`<div class="p7-results">${elsewhere.map(x=>`<span>${e7(C[x.h]?.name||x.h)}</span><b>${x.hg}–${x.ag}</b><span>${e7(C[x.a]?.name||x.a)}</span>`).join('')}</div>`;h+=leagueNews.map(n=>`<p class="p7-brief">${e7(n.text)}</p>`).join('');}
 if(news.length)h+=`<div class="p7-kicker">CLUB NOTES</div>${news.map(m=>`<button class="p7-note" data-a="pick62" data-x="${m.id}"><b>${e7(m.title)}</b><span>${e7(hook7(m,80))}</span></button>`).join('')}`;
 h+=`<div class="p7-kicker">THE LEDGER</div><div class="p7-ledger">${L.home?`<span>Gate</span><b>${l?.gate!=null?money(l.gate):'—'}</b>`:''}<span>Match-week cash</span><b>${l?.delta!=null?money(l.delta):'—'}</b>${a?`<span>Whole week</span><b class="${a.closing-a.opening<0?'neg':''}">${money(a.closing-a.opening)}</b>`:''}<span>In the bank</span><b>${money(st.cash)}</b></div>`;
 if(no)h+=`<div class="p7-next">NEXT SATURDAY · ${next[2]==='H'?'Mill Lane':'away'} · <b>${e7(no.name)}</b>${next[1]===RIVAL?' · THE DERBY':''}</div>`;
 return h+`</div><button class="link62" data-a="table59">Full league table ›</button></div>`;
}

/* ==========================================================================
   CLUB — the ground you are building opens the Club tab
   ========================================================================== */
function built7(){
 const out=[];for(const [k,v] of Object.entries(st.development||{})){if(DEV[k]&&v.state)out.push([DEV[k].n,v.state]);}
 if(st.projects?.terrace?.state)out.push(['Terrace',st.projects.terrace.state]);
 if(st.facility&&st.facility!=='none')out.push(['Academy centre',st.facility]);
 return out;
}
const club7=vClub;
vClub=function(){const h=club7();if(st.room)return h;const b=built7();
 return `<section class="hero7 clubhero7"><div class="scene7">${scene7(day7())}</div><div class="hero7-top"><span class="when7">MILL LANE</span><span class="pos7">Capacity <b>${capacity()}</b></span></div></section><div class="built7">${b.length?b.map(([n,s])=>`<span class="${s==='open'?'on':'wip'}">${s==='open'?'✓':'⚒'} ${e7(n)}</span>`).join(''):'<span>Nothing built yet. What goes up here is your legacy.</span>'}</div>`+h;};

/* ==========================================================================
   TEAM — the dressing room, not a spreadsheet. Every sub-tab fits a phone
   screen: the manager's XI on a pitch, a one-screen table, the season as
   a grid of tiles. Same data: senior36, select54 (pure), TAB, FIX.
   ========================================================================== */
const POSN7={GK:'Goalkeeper',DF:'Defender',MF:'Midfielder',FW:'Forward'};
function seasonGoals7(n){return (st.playerHistory?.[n]?.matches591||[]).filter(r=>r.year===st.year).reduce((a,r)=>a+r.goals,0);}
function injured7(n){return (st.medicalCases||[]).find(c=>c.n===n&&c.left>0);}
function teamHead7(){
 const S=sortTab(TAB),me=TAB.find(t=>t.id==='LHA'),pos=S.indexOf(me)+1,pl=me?me.w+me.d+me.l:0;
 const top=senior36().map(p=>[p,seasonGoals7(p.n)]).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1])[0];
 const f=nextFix(),o=f?oppOf(f):null;
 return `<section class="tm7-head"><div class="tm7-badge">${badge(ME,38)}</div><div class="tm7-pos"><b>${pl?ord(pos):'–'}</b><small>${e7(division())}</small></div><div class="tm7-nums"><span><b>${me?pts(me):0}</b>pts</span><span><b>${me?(me.gf-me.ga>0?'+':'')+(me.gf-me.ga):0}</b>GD</span><span><b>${pl}</b>played</span></div><div class="tm7-line">${formPips7(st.form.map(x=>x.res))}${top?`<span>⚽ ${e7(top[0].ln||surname7(top[0].n))} ${top[1]}</span>`:''}${o?`<span class="tm7-next">Next: ${f[2]==='H'?'v':'@'} ${e7(clubShort7(o))}${f[1]===RIVAL?' · derby':''}</span>`:''}</div></section>`;
}
function tabs7(){const cur=st.sub.team;return `<div class="tm7-tabs">${[['squad','Squad'],['table','Table'],['fix','Fixtures'],['scout','Scouting'],['trans','Transfers']].map(([k,n])=>`<button class="${cur===k?'on':''}" data-a="sub" data-x="team" data-y="${k}">${n}</button>`).join('')}</div>`;}
function chip7(p,big){
 const g=seasonGoals7(p.n),acad=p.f==='acad',inj=injured7(p.n);
 return `<button class="pl7${big?' big':''}${acad?' acad':''}" data-a="player35" data-x="${playerKey(p)}"><span class="pl7-face">${face({id:p.n,age:p.age,shirt:ME.col[0]},big?34:30)}${g?`<i class="pl7-g">${g}</i>`:''}${inj?'<i class="pl7-inj">+</i>':''}</span><b>${e7(p.ln||surname7(p.n))}</b><span class="pl7-st">${starsFor58(p.ab,p.pos)}</span></button>`;
}
function squad7(){
 const xi=select54(),rest=senior36().filter(p=>!xi.includes(p)).sort((a,b)=>'GKDFMFFW'.indexOf(a.pos)-'GKDFMFFW'.indexOf(b.pos)||b.ab-a.ab);
 const line=pos=>`<div class="pitch7-line">${xi.filter(p=>p.pos===pos).map(p=>chip7(p,true)).join('')}</div>`;
 const acad=senior36().filter(p=>p.f==='acad').length,avgAge=Math.round(senior36().reduce((n,p)=>n+p.age,0)/Math.max(1,senior36().length));
 let h=`<div class="pitch7"><div class="pitch7-cap"><span>${e7(mgr().n)}'s XI</span><span>Mandate: <b>${e7(st.mandate.first)}</b></span></div>${['FW','MF','DF','GK'].map(line).join('')}</div>`;
 h+=`<div class="k7 tm7-k">SQUAD <span>${senior36().length} players · avg ${avgAge} yrs${acad?' · '+acad+' from the academy':''}</span></div><div class="bench7">${rest.map(p=>`<button class="card7" data-a="player35" data-x="${playerKey(p)}"><span class="card7-pos">${p.pos}</span>${face({id:p.n,age:p.age,shirt:ME.col[0]},40)}<b>${e7(p.n)}</b><small>${p.age} · ${injured7(p.n)?'<em class="bad">injured</em>':POSN7[p.pos]}</small>${starsFor58(p.ab,p.pos)}</button>`).join('')||'<span class="dim small">Everyone fit is in the side.</span>'}</div>`;
 h+=`<p class="tm7-note">The manager picks the team. You choose the manager and what the first team is for. <button class="lnk" data-a="room" data-x="first">First team ›</button> <button class="lnk" data-a="room" data-x="acad">Academy ›</button></p>`;
 return h;
}
function table7(){
 const S=sortTab(TAB),n=S.length,down=st.tier>-2;
 return `<div class="lt7"><div class="lt7-h"><span>#</span><span>Club</span><span>P</span><span>GD</span><span>Pts</span><span>Form</span></div>${S.map((t,i)=>{const c=C[t.id]||{},f=t.id==='LHA'?st.form.map(x=>x.res):(club57(t.id)?.form||[]),zone=i<2?'up':down&&i>=n-2?'down':'';return `<button class="lt7-r ${zone}${t.id==='LHA'?' me':''}${t.id===RIVAL?' rv':''}" data-a="club57" data-x="${t.id}"><span>${i+1}</span><span class="lt7-c">${c.col?badge(c,14):''}${e7(c.name||t.id)}</span><span>${t.w+t.d+t.l}</span><span>${t.gf-t.ga>0?'+':''}${t.gf-t.ga}</span><b>${pts(t)}</b><span class="lt7-f">${f.slice(-3).map(r=>`<i class="${r==='W'?'w':r==='L'?'l':'d'}"></i>`).join('')}</span></button>`;}).join('')}</div><p class="tm7-note"><i class="lt7-key up"></i> promotion${down?' · <i class="lt7-key down"></i> relegation to '+e7(theDiv57(st.tier-1)):''} · tap a club to meet its chairman</p>`;
}
function fixtures7(){
 const next=nextFix();let w=0,d=0,l=0;
 const tiles=FIX.map(f=>{const o=oppOf(f),home=f[2]==='H';let res='',score='';if(f[3]){const [a,b]=String(f[3]).split('–').map(Number),us=home?a:b,th=home?b:a;res=us>th?'w':us<th?'l':'d';score=us+'–'+th;if(res==='w')w++;else if(res==='l')l++;else d++;}
  return `<button class="fx7 ${res}${f===next?' next':''}${f[1]===RIVAL?' derby':''}${f[1]==='CUP'?' cup':''}" data-a="${o.id==='CUP'?'toast':'club57'}" data-x="${o.id==='CUP'?e7(o.name):o.id}"><small>W${f[0]}</small>${badge(o,20)}<span>${home?'H':'A'} · ${e7(clubShort7(o))}</span><b>${score||(f===next?'NEXT':f[1]===RIVAL?'DERBY':f[1]==='CUP'?'CUP':'')}</b></button>`;}).join('');
 return `<div class="fx7-sum"><span class="w">${w} won</span><span class="d">${d} drawn</span><span class="l">${l} lost</span><span>${FIX.filter(f=>!f[3]).length} to play</span></div><div class="fx7-grid">${tiles}</div>`;
}
const team7=vTeam;
vTeam=function(){const s=st.sub.team,head=teamHead7()+tabs7();
 if(s==='squad')return head+squad7();if(s==='table')return head+table7();if(s==='fix')return head+fixtures7();
 return head+team7().replace(/<div class="subtabs">[\s\S]*?<\/div>/,'');};

/* ==========================================================================
   CLUB · TOWN · FAMILY — the Team-tab logic everywhere: a header that says
   where you stand, tabs as a strip, and long pages folded so each opens on
   one screen. Folding is presentation; every section and action remains.
   ========================================================================== */
const OPEN7={};
document.addEventListener('toggle',e=>{const d=e.target;if(d&&d.classList&&d.classList.contains('fold7r'))OPEN7[d.dataset.k]=d.open;},true);
function fold7(html,key,keep=1){
 const t=document.createElement('template');t.innerHTML=html;const kids=[...t.content.childNodes];const out=document.createElement('div');
 let sec=null,n=0;
 for(const node of kids){
  if(node.nodeType===1&&node.tagName==='H2'){n++;if(n>keep){const k=key+'|'+node.textContent.trim();sec=document.createElement('details');sec.className='fold7r';sec.dataset.k=k;if(OPEN7[k])sec.open=true;const s=document.createElement('summary');s.innerHTML=node.innerHTML;sec.appendChild(s);out.appendChild(sec);continue;}sec=null;}
  (sec||out).appendChild(node);
 }
 return out.innerHTML;
}
function roomTone7(k){return (TONE7[k]||['Club','club'])[1];}

/* --- Club: the ground and its people ------------------------------------ */
const ROOMORDER7=['first','rec','acad','med','fin','com','ops','comm','board'];
// The dot means "this person wants a word": an open matter from the head, or an open pitch they are part of. Routine work does not light it.
function attention7(k){const h=roomHead(k);if(!h)return false;if(st.mail.some(m=>m.status==='open'&&m.who===h&&delivered61(m)))return true;return typeof pitchOpenFor9==='function'&&pitchOpenFor9(h);}
function clubHome7(base){
 const build=(base.match(/<button class="btn"[^>]*>[^<]*<\/button>\s*$/)||[''])[0],x=support43(),f=forecast38();
 const stat=(v,l,c='')=>`<span><b class="${c}">${v}</b><small>${l}</small></span>`;
 let h=`<section class="hero7 clubhero7"><div class="scene7">${scene7(day7())}</div><div class="hero7-top"><span class="when7">MILL LANE</span><span class="pos7">${e7(division())}</span></div></section>`;
 h+=`<div class="cl7-stats">${stat(money(st.cash),'cash',st.cash<0?'neg':'')}${stat((f>=0?'+':'')+money(f),'per week',f<0?'neg':'pos')}${stat(capacity(),'capacity')}${stat(st.supporterBase,'supporters')}${stat(x.ground+'%','pitch',x.ground<65?'neg':'')}</div>`;
 const b=built7();h+=`<div class="built7">${b.length?b.map(([n,s])=>`<span class="${s==='open'?'on':'wip'}">${s==='open'?'✓':'⚒'} ${e7(n)}</span>`).join(''):'<span>Nothing built yet. What goes up here is your legacy.</span>'}</div>`;
 h+=`<div class="k7">YOUR PEOPLE <span>tap a department</span></div><div class="cl7-grid">${ROOMORDER7.map(k=>{const p=PEOPLE[roomHead(k)],[c,txt]=roomStatus(k),[lab,tone]=TONE7[k]||['Club','club'];
  return `<button class="cl7-room t-${tone} s-${c}" data-a="room" data-x="${k}">${attention7(k)?'<i class="cl7-new" title="Wants a word"></i>':''}<span class="cl7-face">${p?face(p,40):''}</span><b>${e7(ROOMS[k].n)}</b><small>${e7(p?p.n:'Vacant')}</small><em>${e7(txt)}</em></button>`;}).join('')}</div>`;
 if(build)h+=`<div class="cl7-build">${build}</div>`;
 return h;
}
vClub=function(){const base=club7();if(st.room)return base;return clubHome7(base);};

/* --- Rooms: a hero in the department's colour, folded sections ---------- */
const room7=vRoom;
vRoom=function(k){
 let h=room7(k);const tone=roomTone7(k),[c,txt]=roomStatus(k);
 h=h.replace('<div class="dept48">',`<div class="dept48 hero7r t-${tone} s-${c}">`).replace(/(<div class="grow"><h1>[\s\S]*?<\/div>)(<\/div>)/,`$1<span class="r7-status">${e7(txt)}</span>$2`);
 const cut=h.indexOf('</div>',h.indexOf('<div class="depttabs48">'));if(cut<0)return h;const j=cut+6;
 return h.slice(0,j)+fold7(h.slice(j),'room-'+k+'-'+deptTab48(k),1);
};

/* --- Town: where you stand in Little Harrow ----------------------------- */
function gauge7(v,label,who){const c=v<40?'bad':v<60?'mid':'good';return `<button class="g7 ${c}"${who?` data-a="person" data-x="${who}"`:''}>${who&&PEOPLE[who]?face(PEOPLE[who],28):''}<span><b>${Math.round(v)}</b><small>${e7(label)}</small></span><i style="--v:${clamp(v,0,100)}%"></i></button>`;}
const town7=vTown;
vTown=function(){
 const P=PEOPLE,head=`<section class="tw7-head"><div class="k7">YOUR STANDING IN LITTLE HARROW</div><div class="tw7-g">${gauge7(st.board,'Board','cyril')}${gauge7(st.fans,'Supporters','nicola')}${P.george?gauge7(P.george.rel,'Council','george'):''}${P.vic?gauge7(P.vic.rel,'Rivals','vic'):''}</div></section>`;
 return head+fold7(town7(),'town-'+st.sub.town,1);
};

/* --- Family: the man behind the chairman -------------------------------- */
const fam7=vFam;
vFam=function(){
 const kids=['laura','frank','joanne'].filter(id=>PEOPLE[id]);
 const head=`<section class="fm7-head"><div class="fm7-row"><div><small>Personal wealth</small><b>${money(st.wealth)}</b></div><div><small>Your shares</small><b>${st.share}%</b></div><div><small>Legacy</small><b class="fm7-leg">${e7(st.legacy||'Not chosen')}</b></div></div><div class="fm7-faces">${kids.map(id=>`<button data-a="person" data-x="${id}">${face(PEOPLE[id],34)}<small>${e7(PEOPLE[id].n.split(' ')[0])}</small><i style="--v:${clamp(PEOPLE[id].rel,0,100)}%"></i></button>`).join('')}</div></section>`;
 return head+fold7(fam7(),'fam-'+st.sub.fam,1);
};
