/* ============ the living league ============
   Every other club has a chairman with a style, money and a squad strength.
   They play a real fixture list, make their own moves (signings, sackings, crises),
   bid for our players, and go up and down the pyramid like we do.
   Trigger: each round (settle), each week (staffWeek), each season end (advanceSeason).
   Feedback: Sunday paper "Around the league", club cards in the table, hero card, new-season desk. */

const TIERS57=[-2,-1,0,1,2,3,4];
const TOWNS57=['Ellerby','Garside','Hockley','Marston','Pendle','Quarry Bank','Rothwell','Sedgefield','Tilbury','Upton','Wexcombe','Yardley','Bramhope','Calder','Denholme','Eastwick','Farleigh','Gorsley','Halton','Ingleby','Kelbrook','Langley','Morley','Newholme','Ormsby','Padiham','Ravensworth','Shirebrook','Thornaby','Warley','Aldbury','Barwick','Cotgrave','Dalby','Elstow','Fulwood','Horwich','Kirkham','Lydgate','Netherby','Orrell','Prestbury','Ripley','Skelton','Thirsk','Wainfleet','Ashworth','Bexley Heath','Coldharbour','Draycott'];
const SUFFIX57=['Town','United','Athletic','Rovers','Albion','Wanderers','Villa','Sports','Borough','Swifts','Rangers','Colliery'];
const PAT57=['stripes','hoops','halves','sash','plain'];
const KIT57=[['#b3202a','#fff'],['#2a4fa8','#fff'],['#222','#e8c547'],['#6b2d8c','#fff'],['#e07b1f','#111'],['#0f6c8c','#fff'],['#8a1c3a','#9ad'],['#355e3b','#ff0'],['#7a5a2a','#fff'],['#c62','#fff'],['#555','#e33'],['#1a8a8a','#000'],['#eee','#222'],['#123','#fc0']];
const CHAIRF57=['Howard','Derek','Brian','Malcolm','Gordon','Roy','Keith','Graham','Vera','Pauline','Trevor','Barry','Sheila','Colin','Dennis','Maureen'];
const CHAIRL57=['Stokes','Pickering','Hargreave','Ollerton','Bramwell','Whitlock','Fairbrother','Kettle','Sowerby','Lumb','Craddock','Mellor','Ashcroft','Tetley','Dunmore','Quayle'];
const STYLE57={
 spender:{n:'Big spender',d:'Buys players whenever the money allows.',q:['We are here to win, not to count pennies.','Money in the bank never scored a goal.']},
 prudent:{n:'Prudent',d:'Balances the books first, football second.',q:['We live within our means. Always have.','A club that spends what it has not got will not be here in ten years.']},
 builder:{n:'Builder',d:'Invests in youth, the ground and the long term.',q:['Give me five years and a youth team.','We build. Others buy and burn.']},
 gambler:{n:'Gambler',d:'Borrows to chase success. Thrilling, until it is not.',q:['Fortune favours the brave.','Promotion pays for everything.']}
};
const STYLES57=Object.keys(STYLE57);
const baseStr57=t=>51+t*5;

function league57(){
 if(st.league57&&st.league57.clubs)return st.league57;
 // First time (new game or an older save): the current division becomes real clubs with chairmen.
 const L=st.league57={v:1,clubs:{},news:[],rounds:null,roundsYear:null,serial:0,moves:[],last:null};
 const tier=st.tier||0,avg=TAB.reduce((n,t)=>n+pts(t),0)/Math.max(1,TAB.length);
 for(const [id,name,a,b,pat] of CLUBS){
  const row=TAB.find(t=>t.id===id),lean=row?clamp((pts(row)-avg)*.7,-5,5):0;
  L.clubs[id]=makeClub57({id,name,col:[a,b],pat,tier,str:baseStr57(tier)+((hsh(id)%9)-4)+lean+(id===RIVAL?3:id==='RED'?-2:0)});
 }
 for(const t of [tier-1,tier+1])if(TIERS57.includes(t))fillDivision57(t);
 sync57();return L;
}
function makeClub57(c){
 const h=hsh(c.id+c.name),style=c.style||STYLES57[h%4];
 return Object.assign({tier:0,str:51,cash:2500+(h%7)*700+Math.max(0,c.tier)*1500,style,amb:35+h%60,chair:CHAIRF57[h%16]+' '+CHAIRL57[(h>>>4)%16],form:[],sacked:-99,signings:0,pen:0,history:[],founded:1880+h%60},c,{style});
}
function newClub57(tier){
 const L=st.league57,used=new Set(Object.values(L.clubs).map(c=>c.name));let name,i=0;
 do{const k=hsh('club'+(++L.serial)+st.year+i++);name=TOWNS57[k%TOWNS57.length]+' '+SUFFIX57[(k>>>3)%SUFFIX57.length];}while(used.has(name)&&i<200);
 const id='Z'+L.serial,k=hsh(id+name),kit=KIT57[k%KIT57.length];
 return makeClub57({id,name,col:kit,pat:PAT57[(k>>>2)%5],tier,str:baseStr57(tier)+((k%11)-5)});
}
function fillDivision57(t){const L=st.league57;while(divIds57(t).length<16){const c=newClub57(t);L.clubs[c.id]=c;}}
function divIds57(t=st.tier){const L=st.league57;return Object.values(L.clubs).filter(c=>c.tier===t).map(c=>c.id);}
function club57(id){return league57().clubs[id];}
function sync57(){
 const L=st.league57;for(const c of Object.values(L.clubs))C[c.id]={id:c.id,name:c.name,short:c.id.length===3?c.id:c.name.slice(0,3).toUpperCase(),col:c.col,pat:c.pat};
 const cur=divIds57(st.tier).filter(id=>id!=='LHA').map(id=>{const c=L.clubs[id];return [id,c.name,c.col[0],c.col[1],c.pat];});
 CLUBS.splice(0,CLUBS.length,['LHA',ME.name,ME.col[0],ME.col[1],ME.pat],...cur);
}

/* ---------- football: strength-based results ---------- */
function strOf57(id){if(id==='CUP')return baseStr57(st.tier)+2;const c=club57(id);return c?c.str:baseStr57(st.tier);}
function score57(h,a){
 const sh=strOf57(h)+2,sa=strOf57(a);
 return [rpois(clamp(1.25*Math.exp((sh-sa)/22),.3,3)),rpois(clamp(1.05*Math.exp((sa-sh)/22),.25,3))];
}
function round57(week=st.week){const L=league57();if(!L.rounds||L.roundsYear!==st.year||week===10)return null;return L.rounds[week<10?week-1:week-2]||null;}
/* Live scores shown on matchday: the three most interesting other games of this round. */
function elsewhere57(m){
 const r=round57();let pairs;
 if(r){const S=sortTab(TAB).map(t=>t.id),rank=id=>S.indexOf(id);pairs=r.filter(([h,a])=>h!=='LHA'&&a!=='LHA').sort((x,y)=>Math.min(rank(x[0]),rank(x[1]))-Math.min(rank(y[0]),rank(y[1]))).slice(0,3);}
 else pairs=[['ASH','MIL'],['HRV','KNT'],['STW','BRC']].filter(([h,a])=>h!==m.o.id&&a!==m.o.id&&C[h]&&C[a]).concat(m.o.id===RIVAL?[['FEN','WEL']]:[]);
 return pairs.map(([h,a])=>{const [hg,ag]=score57(h,a);return {h,a,hg,ag};});
}
/* The rest of the round, played off-screen. */
function otherPairs57(m){
 const r=round57(),busy=new Set(['LHA',m.o.id,...m.elsewhere.flatMap(x=>[x.h,x.a])]);
 if(r)return r.filter(([h,a])=>!busy.has(h)&&!busy.has(a));
 const others=TAB.map(t=>t.id).filter(id=>!busy.has(id)),out=[];for(let i=0;i+1<others.length;i+=2)out.push([others[i],others[i+1]]);return out;
}
function recordForm57(id,gf,ga){const c=club57(id);if(!c||id==='LHA')return;c.form.push(gf>ga?'W':gf<ga?'L':'D');c.form=c.form.slice(-6);}

/* ---------- the season's fixture list (double round robin, cup in week 10) ---------- */
function schedule57(){
 const L=league57();let ids=divIds57(st.tier).slice();const k=hsh('fx'+st.year);
 ids.sort((a,b)=>hsh(a+k)-hsh(b+k));const n=ids.length,rounds=[];
 const home={},last={};for(const id of ids){home[id]=0;last[id]='A';}
 for(let r=0;r<n-1;r++){const pr=[];for(let i=0;i<n/2;i++){const x=ids[i],y=ids[n-1-i];
   // alternate venues: whoever has had fewer home games (or was away last) plays at home
   const xh=home[x]<home[y]||home[x]===home[y]&&last[x]==='A'&&last[y]!=='A'||home[x]===home[y]&&last[x]===last[y]&&(r+i)%2===0;
   const g=xh?[x,y]:[y,x];home[g[0]]++;last[g[0]]='H';last[g[1]]='A';pr.push(g);}
  rounds.push(pr);ids=[ids[0],ids[n-1],...ids.slice(1,n-1)];}
 const all=rounds.concat(rounds.map(r=>r.map(([h,a])=>[a,h])));
 L.rounds=all;L.roundsYear=st.year;
 const games=all.map((r,i)=>{const p=r.find(x=>x.includes('LHA'));return [i+1+(i>=9?1:0),p[0]==='LHA'?p[1]:p[0],p[0]==='LHA'?'H':'A'];});
 games.splice(9,0,[10,'CUP','A']);FIX.splice(0,FIX.length,...games);
}

/* ---------- chairmen act every week ---------- */
function news57(id,text,kind='move'){const L=league57();L.news.unshift({year:st.year,week:st.week,id,text,kind});L.news=L.news.slice(0,60);}
function chairmen57Week(){
 const L=league57();if(L.last===clock())return;L.last=clock();
 const S=sortTab(TAB).map(t=>t.id),n=S.length;
 for(const id of S){if(id==='LHA')continue;const c=L.clubs[id];if(!c)continue;const pos=S.indexOf(id)+1;
  // money: gate and sponsors by division and position, wages by squad strength
  c.cash+=Math.round(380+110*(c.tier+2)+(n/2-pos)*12-(c.str-30)*18);
  const say=STYLE57[c.style].q[(hsh(id)+st.week)%2],target=c.amb>70?2:c.amb>45?6:10,losing=c.form.slice(-5).filter(x=>x==='L').length;
  if(Math.random()>.16)continue;
  if(losing>=4&&clock()-c.sacked>8&&(pos>n/2||c.amb>60)){c.sacked=clock();c.str+=2;c.cash-=600;news57(id,c.name+' sack their manager after '+['','one','two','three','four','five'][losing]+' defeats in five. '+c.chair+': “'+(c.style==='prudent'?'This was not a decision I wanted to make.':'Results are everything.')+'”','sack');continue;}
  if(c.cash<-4000&&!c.pen){c.pen=3;c.str-=1;news57(id,c.name+' are deducted three points for unpaid debts. '+c.chair+' blames “a difficult winter”.','crisis');continue;}
  if(c.cash<-1500){c.str-=2.5;c.cash+=2800;news57(id,c.name+' sell their best player to balance the books.','sale');continue;}
  const spend={spender:2500,gambler:800,builder:6000,prudent:9000}[c.style],cost=1200+Math.max(0,c.tier+2)*600+Math.floor(Math.random()*900);
  if(pos>target&&c.cash-cost>(c.style==='gambler'?-3500:spend-2500)&&c.cash>=spend-1500&&(st.week<=6||st.week>=24&&st.week<=30||c.style==='gambler')){c.cash-=cost;c.str+=1+Math.random()*2;c.signings++;news57(id,c.name+' sign a '+['striker','centre-half','midfielder','goalkeeper','winger'][hsh(id+st.week)%5]+' for '+money(cost)+'. '+c.chair+': “'+say+'”','signing');continue;}
  if(c.style==='builder'&&st.week%8===0&&c.cash>3000){c.cash-=1500;c.str+=.6;news57(id,c.name+' open a new youth pitch. '+c.chair+': “'+say+'”','build');}
 }
}
/* A real club makes the bid for one of our players. */
function buyer57(p){
 const L=league57(),pool=Object.values(L.clubs).filter(c=>c.id!=='LHA'&&c.tier>=st.tier&&c.cash>2500&&c.str<p.ab+6);
 if(!pool.length)return CLUBS.filter(x=>x[0]!=='LHA')[(hsh(p.n)+st.year)%15][1];
 return pool.sort((a,b)=>b.cash+b.amb*40-(a.cash+a.amb*40))[hsh(p.n+st.year)%Math.min(3,pool.length)].name;
}
function sold57(clubName,p,fee){const c=Object.values(league57().clubs).find(c=>c.name===clubName);if(!c)return;c.cash-=fee;c.str+=Math.max(.5,(p.ab-c.str)/6);news57(c.id,c.name+' sign '+p.n+' from Little Harrow for '+money(fee)+'.','signing');}

/* ---------- season end: everybody moves ---------- */
function simSeason57(t){
 const ids=divIds57(t),T=ids.map(id=>({id,w:0,d:0,l:0,gf:0,ga:0}));
 for(const h of T)for(const a of T)if(h!==a){const [x,y]=score57(h.id,a.id);h.gf+=x;h.ga+=y;a.gf+=y;a.ga+=x;if(x>y){h.w++;a.l++;}else if(x<y){a.w++;h.l++;}else{h.d++;a.d++;}}
 return sortTab(T).map(r=>r.id);
}
function seasonEnd57(){
 const L=league57(),t=st.tier,ours=sortTab(TAB).map(r=>r.id),order={[t]:ours},moves=[];
 for(const x of [t-1,t+1])if(TIERS57.includes(x)&&divIds57(x).length)order[x]=simSeason57(x);
 for(const [x,o] of Object.entries(order)){const tier=+x;o.forEach((id,i)=>{const c=L.clubs[id];if(c&&id!=='LHA')c.history.unshift({year:st.year,tier,pos:i+1});});
  if(tier!==t)news57(o[0],L.clubs[o[0]].name+' are champions of '+theDiv57(tier)+'.','champions');}
 for(const [x,o] of Object.entries(order)){const tier=+x;
  if(tier<4)for(const id of o.slice(0,2))if(id!=='LHA'){L.clubs[id].tier=tier+1;moves.push({id,from:tier,to:tier+1});}
  if(tier>-2)for(const id of o.slice(-2))if(id!=='LHA'){L.clubs[id].tier=tier-1;moves.push({id,from:tier,to:tier-1});}}
 // a summer at every club: squads drift towards their new level, chairmen get a fresh budget
 for(const c of Object.values(L.clubs)){if(c.id==='LHA')continue;c.str+=(baseStr57(c.tier)-c.str)*.3+((hsh(c.id+st.year)%7)-3)*.6;c.cash=Math.max(c.cash,0)+1500+Math.max(0,c.tier+2)*900;c.pen=0;c.form=[];c.signings=0;
  const m=moves.find(m=>m.id===c.id);if(m&&m.to>m.from&&c.style!=='prudent')c.cash+=2500;}
 L.moves=moves.map(m=>({...m,name:L.clubs[m.id].name,year:st.year}));
}
function theDiv57(t){const n=divName57(t);return /League/.test(n)?'the '+n:n;}
function divName57(t){return ['District Two','District One','County League','Regional League','National League','League Two','League One'][t+2];}
/* After our own promotion/relegation: rebuild the window of divisions around us and start the new season. */
function newSeason57(){
 const L=league57();L.clubs.LHA=L.clubs.LHA||makeClub57({id:'LHA',name:ME.name,col:ME.col,pat:ME.pat,tier:st.tier});L.clubs.LHA.tier=st.tier;
 for(const c of Object.values(L.clubs))if(c.id!=='LHA'&&Math.abs(c.tier-st.tier)>1)delete L.clubs[c.id];
 // keep our division at sixteen: leftovers drop or rise to the neighbour, gaps are filled by clubs from beyond the window
 for(const t of [st.tier-1,st.tier,st.tier+1]){if(!TIERS57.includes(t))continue;let ids=divIds57(t);
  while(ids.length>16){const sorted=ids.filter(i=>i!=='LHA').sort((a,b)=>L.clubs[a].str-L.clubs[b].str),x=L.clubs[sorted[0]];if(TIERS57.includes(t-1)&&Math.abs(t-1-st.tier)<=1)x.tier=t-1;else delete L.clubs[x.id];ids=divIds57(t);}
  fillDivision57(t);}
 for(const c of Object.values(L.clubs))if(c.id!=='LHA'&&c.tier!==st.tier&&!TIERS57.includes(c.tier))delete L.clubs[c.id];
 sync57();TAB=divIds57(st.tier).map(id=>({id,w:0,d:0,l:0,gf:0,ga:0}));schedule57();
 const ids=new Set(divIds57(st.tier)),fresh=L.moves.filter(m=>ids.has(m.id)&&m.id!=='LHA'&&m.to===st.tier);
 L.intro={year:st.year,fresh:fresh.map(m=>[m.name,m.from<m.to?'promoted':'relegated']),fav:favourites57().slice(0,3)};
}
function favourites57(){return divIds57(st.tier).filter(id=>id!=='LHA').sort((a,b)=>club57(b).str-club57(a).str).map(id=>club57(id).name);}

/* ---------- what the player sees ---------- */
function stars57(c){const d=c.str-baseStr57(st.tier);return '★'.repeat(clamp(Math.round(3+d/3),1,5))+'<span class="dim">'+'★'.repeat(5-clamp(Math.round(3+d/3),1,5))+'</span>';}
function money57(c){return c.cash<-1500?'<span class="bad">In crisis</span>':c.cash<1000?'<span class="warn">Stretched</span>':c.cash>9000?'<span class="good">Rich</span>':'Comfortable';}
function formHTML57(f){return f.length?f.map(r=>'<span class="frm57 '+r+'">'+r+'</span>').join(''):'<span class="dim small">no games yet</span>';}
ACT.club57=d=>{const c=club57(d.x);if(!c||c.id==='LHA')return 'nr';const S=STYLE57[c.style],L=league57(),row=TAB.find(t=>t.id===c.id),pos=row&&row.w+row.d+row.l>0?posOf(c.id):null;
 const news=L.news.filter(n=>n.id===c.id).slice(0,3),hist=c.history.slice(0,3);
 sheet('<div class="row">'+badge(C[c.id],44)+'<div class="grow"><h1 style="margin:0">'+c.name+'</h1><div class="small dim">'+divName57(c.tier)+(pos?' · '+ord(pos):'')+' · founded '+c.founded+'</div></div></div>'+
  '<div class="panel kv"><span>Squad strength</span><b>'+stars57(c)+'</b><span>Form</span><b>'+formHTML57(c.form.slice(-5))+'</b><span>Finances</span><b>'+money57(c)+'</b>'+(c.pen?'<span>Points deducted</span><b class="bad">−'+c.pen+'</b>':'')+'</div>'+
  '<div class="panel"><b>Chairman: '+c.chair+'</b><div class="small">'+S.n+'. '+S.d+'</div><div class="say">“'+S.q[0]+'”</div></div>'+
  (news.length?'<h2>LATELY</h2>'+news.map(n=>'<div class="because small">'+(n.year===st.year?'Wk '+n.week:n.year+'/'+String(n.year+1).slice(-2))+'. '+n.text+'</div>').join(''):'')+
  (hist.length?'<h2>RECENT SEASONS</h2><div class="panel small">'+hist.map(x=>x.year+'/'+String(x.year+1).slice(-2)+': '+ord(x.pos)+' in '+divName57(x.tier)).join('<br>')+'</div>':'')+
  '<button class="btn" data-a="close">Close</button>');linkify58($('#sheet'));return 'nr';};
function aroundLeague57(){const L=league57(),items=L.news.filter(n=>n.year===st.year&&n.week===st.week).slice(0,3);if(!items.length)return '';
 return '<h2>AROUND THE LEAGUE</h2>'+items.map(n=>'<div class="because small" data-a="club57" data-x="'+n.id+'">'+n.text+'</div>').join('');}
function opponentLine57(){const f=nextFix();if(!f||f[1]==='CUP')return '';const c=club57(f[1]);if(!c)return '';
 return '<div class="panel opp57" data-a="club57" data-x="'+c.id+'"><div class="row"><div class="grow"><b>'+c.name+'</b> <span class="small dim">'+ord(posOf(c.id))+' · '+stars57(c)+'</span><div class="small">Form '+formHTML57(c.form.slice(-5))+'</div></div><span class="small dim">'+c.chair.split(' ')[1]+' · '+STYLE57[c.style].n.toLowerCase()+' ›</span></div></div>';}
function newSeasonDesk57(){const L=league57(),x=L.intro;if(!x||x.year!==st.year||st.week>2)return '';
 return '<h2>THE NEW '+division().toUpperCase()+'</h2><div class="panel small">'+(x.fresh.length?'<div>New faces: '+x.fresh.map(([n,w])=>'<b>'+n+'</b> ('+w+')').join(', ')+'.</div>':'')+'<div>The papers fancy '+x.fav.join(', ')+'.</div><div class="dim">Tap any club in the table to meet its chairman.</div></div>';}
function agmMoves57(){const S=sortTab(TAB).map(t=>t.id),up=st.tier<4?S.slice(0,2):[],down=st.tier>-2?S.slice(-2):[];
 const nm=id=>id==='LHA'?'<b>Little Harrow</b>':C[id].name;
 return '<h2>UP AND DOWN</h2><div class="panel small">'+(up.length?'<div>▲ Up to '+theDiv57(st.tier+1)+': '+up.map(nm).join(', ')+'</div>':'')+(down.length?'<div>▼ Down to '+theDiv57(st.tier-1)+': '+down.map(nm).join(', ')+'</div>':'')+'</div>';}
