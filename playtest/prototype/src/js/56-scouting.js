/* ============ the dossier: FM-style player data ============
   Every player (ours, the academy's, scouted, former) has attributes on a 1–20 scale derived from
   his ability, position, age and identity. What we KNOW depends on who watched him: scouted players
   show ranges until the scouts have seen enough. Scouting reports carry a grade, pros and cons,
   a role, a personality read and a comparison with our own best player in that position.
   Every name and club mentioned anywhere on screen links to its dossier or club card. */

const FIRST58=['Alan','Barry','Carl','Danny','Eddie','Frank','Gary','Huw','Ian','Jason','Kevin','Lee','Mark','Neil','Owen','Paul','Rob','Steve','Tony','Wayne','Craig','Darren','Gavin','Jamie','Kieran','Lewis','Martin','Nicky','Ricky','Shaun','Terry','Vince','Dean','Glen','Joel','Ross','Sean','Tom','Will','Andy'];
const LAST58=['Ashworth','Barlow','Cartwright','Dawson','Eccles','Fowler','Gilmore','Hadley','Ingram','Jowett','Kenyon','Lister','Maddox','Nuttall','Oakes','Pilling','Quinlan','Rimmer','Sheard','Thorpe','Unsworth','Varley','Whiteley','Yates','Booth','Croft','Dunne','Fearn','Hurst','Kay','Lowe','Mather','Pratt','Riley','Swift','Tolley','Wilde','Brook','Hollins','Spencer'];
function freshName58(seed){
 const taken=new Set([...SQUAD,...(st.scouting?.reports||[]),...(st.careerMarket||[]),...Object.values(st.youth?.teams||{}).flatMap(t=>t.roster)].map(p=>p.n));
 for(let i=0;i<400;i++){const k=hsh('n'+seed+'-'+i),n=FIRST58[k%FIRST58.length]+' '+LAST58[(k>>>6)%LAST58.length];if(!taken.has(n))return n;}
 return FIRST58[seed%FIRST58.length]+' '+LAST58[seed%LAST58.length]+' '+seed;
}

const GROUPS58={
 out:[['Technical',['Passing','First touch','Finishing','Tackling','Heading','Crossing']],['Mental',['Decisions','Composure','Work rate','Positioning','Leadership']],['Physical',['Pace','Stamina','Strength']]],
 gk:[['Goalkeeping',['Handling','Reflexes','Aerial reach','Kicking','One on ones']],['Mental',['Decisions','Composure','Work rate','Positioning','Leadership']],['Physical',['Pace','Stamina','Strength']]]
};
const KEY58={GK:['Handling','Reflexes','Aerial reach','Positioning','One on ones'],DF:['Tackling','Heading','Positioning','Strength','Decisions'],MF:['Passing','First touch','Decisions','Work rate','Stamina'],FW:['Finishing','First touch','Pace','Composure','Heading']};
const WORDS58={Passing:['Excellent passer','Gives the ball away'],'First touch':['Lovely first touch','Heavy first touch'],Finishing:['Clinical in front of goal','Wasteful finisher'],Tackling:['Wins his tackles','Weak in the tackle'],Heading:['Dominant in the air','Poor in the air'],Crossing:['Dangerous crosses','Crossing lets him down'],Decisions:['Reads the game well','Poor decisions under pressure'],Composure:['Cool head','Panics on the ball'],'Work rate':['Never stops running','Lazy off the ball'],Positioning:['Always in the right place','Caught out of position'],Leadership:['Natural leader','Goes quiet when it matters'],Pace:['Quick','Lacks pace'],Stamina:['Lasts ninety minutes','Fades late on'],Strength:['Physically strong','Easily knocked off the ball'],Handling:['Safe hands','Spills shots'],Reflexes:['Superb reflexes','Slow to react'],'Aerial reach':['Commands his box','Stays on his line'],Kicking:['Long, accurate kicking','Poor distribution'],'One on ones':['Brave one on one','Beaten one on one']};
const POSNAME58={GK:'Goalkeeper',DF:'Defender',MF:'Midfielder',FW:'Forward'};

function attrs58(p){
 const base=(p.ab-18)/3.4,key=KEY58[p.pos]||[],age=p.age||24,out={};
 for(const [,list] of GROUPS58[p.pos==='GK'?'gk':'out'])for(const a of list){
  let v=base+(key.includes(a)?2:-1.2)+((hsh(p.n+a)%7)-3)*.8;
  if(a==='Pace')v+=age<23?1:age>30?-2:0;if(a==='Decisions'||a==='Composure')v+=age<21?-1.5:age>29?1:0;if(a==='Leadership')v+=age>29?2:age<21?-2:0;
  out[a]=clamp(Math.round(v),1,20);}
 return out;
}
function playerKind58(p){if(SQUAD.includes(p))return 'senior';if(Object.values(st.youth.teams).some(t=>t.roster.includes(p)))return 'youth';if(st.scouting.reports.includes(p))return 'scouted';return 'other';}
function knowledge58(p){const k=playerKind58(p);return k==='senior'||k==='youth'?100:k==='scouted'?(p.confidence||50):60;}
function range58(p,a,v){const k=knowledge58(p),w=k>=90?0:k>=75?1:k>=60?2:3;if(!w)return [v,v];const s=(hsh(p.n+a+'s')%(2*w+1))-w;return [clamp(v+s-w,1,20),clamp(v+s+w,1,20)];}
function tone58(v){return v>=16?'a4':v>=11?'a3':v>=6?'a2':'a1';}
function potential58(p){const age=p.age||24,est=p.potential||Math.round(p.ab+Math.max(0,24-age)*1.4+hsh(p.n+'pa')%4);return age>=28?p.ab:age>=24?Math.min(est,p.ab+3):Math.max(p.ab,est);}
function bestAt58(pos,except){return senior36().filter(q=>q.pos===pos&&q!==except).sort((a,b)=>b.ab-a.ab)[0];}
function starsFor58(v,pos){const xs=senior36().filter(q=>q.pos===pos),avg=xs.length?xs.reduce((n,q)=>n+q.ab,0)/xs.length:50,s=clamp(Math.round((3+(v-avg)/4)*2)/2,.5,5);
 return '<span class="st58">'+'★'.repeat(Math.floor(s))+(s%1?'<span class="half58">★</span>':'')+'<span class="dim">'+'★'.repeat(5-Math.ceil(s))+'</span></span>';}
function value58(p){return Math.max(0,Math.round(((p.ab-38)*170+Math.max(0,24-(p.age||24))*120)*(1+Math.max(0,st.tier)*.3)/50)*50);}
function grade58(p){const b=bestAt58(p.pos,p),d=p.ab-(b?b.ab:45);return d>=4?['A','Would be a key player for us']:d>=1?['B','Would walk into the starting eleven']:d>=-3?['C','Useful squad depth']:['D','Not good enough for the first team'];}
function personality58(p){const h=st.playerHistory[p.n]||{},a=h.ambition??50,l=h.loyalty??50,m=h.morale??60;
 return a>=75&&l<45?'Ambitious. Will want to move up if we stand still.':l>=75?'Loyal. Values the club and the people around him.':m<40?'Unsettled. Something is bothering him.':a>=60&&l>=55?'Professional. Driven and dependable.':'Balanced. No obvious concerns.';}
function role58(p,A){if(p.pos==='GK')return A.Kicking>=A.Handling?'Sweeper keeper':'Shot stopper';if(p.pos==='DF')return A.Pace>=A.Heading?(A.Crossing>=12?'Attacking full-back':'Covering defender'):'Stopper';if(p.pos==='MF')return A.Tackling>=A.Passing?'Ball-winning midfielder':A['Work rate']>=13?'Box-to-box midfielder':'Playmaker';return A.Pace>=A.Heading+2?'Advanced forward':A.Heading>=A.Finishing?'Target man':'Poacher';}
function spark58(vals,lo=30,hi=80){if(!vals.length)return '';return '<span class="spark58">'+vals.map(v=>'<i style="height:'+clamp(Math.round((v-lo)/(hi-lo)*100),8,100)+'%"></i>').join('')+'</span>';}

function dossier58(p){
 const A=attrs58(p),kind=playerKind58(p),know=knowledge58(p),h=st.playerHistory[p.n]||{},groups=GROUPS58[p.pos==='GK'?'gk':'out'];
 const club=kind==='senior'?'Little Harrow Town':kind==='youth'?'Little Harrow academy':p.club||h.origin||'Unknown';
 const sorted=Object.entries(A).sort((a,b)=>b[1]-a[1]),pros=sorted.slice(0,3).filter(([,v])=>v>=9),cons=sorted.slice(-2).reverse().filter(([,v])=>v<=12);
 let s='<div class="dos58"><div class="row"><span class="pos big58">'+p.pos+'</span><div class="grow"><h1 style="margin:0">'+p.n+'</h1><div class="small dim">'+(p.age||'?')+' · '+POSNAME58[p.pos]+' · '+club+'</div></div></div>';
 s+='<div class="kv58"><div><small>Ability</small>'+starsFor58(p.ab,p.pos)+'</div><div><small>Potential</small>'+starsFor58(potential58(p),p.pos)+'</div><div><small>Value</small><b>'+money(value58(p))+'</b></div><div><small>'+(kind==='scouted'?'Wants':'Wage')+'</small><b>'+(p.wage!=null?money(p.wage)+'/wk':h.contract?.wage!=null?money(h.contract.wage)+'/wk':'–')+'</b></div></div></div>';
 if(kind==='scouted'){const [g,txt]=grade58(p),b=bestAt58(p.pos),obs=p.observations||[],scout=PEOPLE[roomHead('rec')];
  s+='<h2>SCOUT REPORT <span>'+(scout?scout.n:'Volunteer scout')+' · wk '+(obs.at(-1)?.week||p.week)+'</span></h2><div class="panel rep58"><div class="row"><div class="grade58 g'+g+'">'+g+'</div><div class="grow"><b>'+txt+'</b><div class="small dim">Watched '+obs.length+'× · knowledge '+know+'%'+(know<75?' · attributes shown as ranges until we have seen more':'')+'</div></div></div>'+
   '<div class="pc58"><div><small class="good">FOR</small>'+(pros.length?pros.map(([a])=>'<div>+ '+WORDS58[a][0]+'</div>').join(''):'<div class="dim">Nothing stands out</div>')+'</div><div><small class="bad">AGAINST</small>'+(cons.length?cons.map(([a])=>'<div>− '+WORDS58[a][1]+'</div>').join(''):'<div class="dim">No clear weakness</div>')+'</div></div>'+
   '<div class="small"><b>Best role:</b> '+role58(p,A)+' · <b>Character:</b> '+personality58(p)+'</div>'+
   (b?'<div class="cmp58"><div><small>'+p.n.split(' ')[1]+'</small><b>'+starsFor58(p.ab,p.pos)+'</b><span class="small dim">'+(p.age||'?')+' yrs · '+money(p.wage||0)+'/wk</span></div><div class="vs58">vs</div><div><small>'+b.ln+' (ours)</small><b>'+starsFor58(b.ab,b.pos)+'</b><span class="small dim">'+b.age+' yrs · '+money(st.playerHistory[b.n]?.contract?.wage||0)+'/wk</span></div></div>':'')+
   '<div class="kvline58"><span>Asking fee</span><b>'+(p.fee?money(p.fee):'Free')+'</b><span>Can we afford it?</span><b class="'+(p.fee&&!canSpend(p.fee)?'bad':'good')+'">'+(p.fee&&!canSpend(p.fee)?'Not without breaking the reserve':'Yes, within the reserve')+'</b></div></div>';
  if(obs.length)s+='<h2>OBSERVATIONS</h2><div class="panel small">'+obs.slice(-5).map(o=>'<div class="mv-row"><span>'+o.year+' wk '+o.week+'</span><span class="dim">rating '+o.rating+' · '+o.confidence+'% sure</span></div>').join('')+'</div>';}
 s+='<h2>ATTRIBUTES'+(know<100?' <span>'+know+'% known</span>':'')+'</h2><div class="att58">'+groups.map(([g,list])=>'<div><small>'+g.toUpperCase()+'</small>'+list.map(a=>{const [lo,hi]=range58(p,a,A[a]),key=(KEY58[p.pos]||[]).includes(a);return '<div class="ar58'+(key?' key58':'')+'"><span>'+a+'</span><b class="'+tone58(Math.round((lo+hi)/2))+'">'+(know<45?'?':lo===hi?lo:lo+'–'+hi)+'</b></div>';}).join('')+'</div>').join('')+'</div><div class="small dim">Highlighted: key attributes for a '+POSNAME58[p.pos].toLowerCase()+'.</div>';
 if(kind==='senior'||kind==='youth'){const ab=(h.ability||[]).map(x=>x.ab),recent=(h.recent||[]);
  s+='<h2>RECORD</h2><div class="panel"><div class="kvline58"><span>Senior games</span><b>'+(h.seniorApps||0)+'</b><span>Senior goals</span><b>'+(h.seniorGoals||0)+'</b><span>Played in last 6</span><b>'+recent.filter(Boolean).length+'/'+recent.length+'</b><span>Character</span><b class="small">'+personality58(p).split('.')[0]+'</b></div>'+(ab.length>1?'<div class="small dim" style="margin-top:6px">Ability trend '+spark58(ab.slice(-12))+' '+ab[0]+' → '+ab.at(-1)+'</div>':'')+'</div>';}
 return s;
}

/* ---------- the scouting database (Team › Scouting) ---------- */
function shortlist58(){
 const f=st.scoutFilter58||'all',sort=st.scoutSort58||'grade',rs=st.scouting.reports.filter(r=>r.status!=='signed'&&(f==='all'||r.pos===f));
 const val={grade:r=>-'ABCD'.indexOf(grade58(r)[0])*100+r.ab,ability:r=>r.ab,potential:r=>potential58(r),age:r=>-(r.age||30),fee:r=>-(r.fee||0),known:r=>knowledge58(r)};
 rs.sort((a,b)=>val[sort](b)-val[sort](a));
 const chip=(k,cur,a,n)=>'<button class="chip58 '+(cur===k?'on':'')+'" data-a="'+a+'" data-x="'+k+'">'+n+'</button>',scout=PEOPLE[roomHead('rec')];
 let h='<div class="panel small"><b>'+(scout?scout.n:'Volunteers')+'</b> · '+(st.staff.rec?'paid recruitment':'volunteer network')+' · '+st.scouting.reports.length+' players on file · mandate <b>'+st.mandate.rec+'</b><div class="dim">Your scouts decide who to watch. You can read everything they know.</div></div>';
 h+='<div class="chips58">'+['all','GK','DF','MF','FW'].map(k=>chip(k,f,'scoutf58',k==='all'?'All':k)).join('')+'</div><div class="chips58 small">Sort: '+[['grade','Report'],['ability','Ability'],['potential','Potential'],['age','Age'],['fee','Fee'],['known','Known']].map(([k,n])=>chip(k,sort,'scouts58',n)).join('')+'</div>';
 h+=rs.length?'<div class="panel db58">'+rs.slice(0,40).map(r=>{const g=grade58(r)[0];return '<div class="dbr58" data-a="player35" data-x="'+playerKey(r)+'"><span class="pos">'+r.pos+'</span><div class="grow"><b>'+r.n+'</b> <span class="small dim">'+(r.age||'?')+'</span><div class="small dim">'+(r.club||'')+' · '+knowledge58(r)+'% known</div><div class="small">'+starsFor58(r.ab,r.pos)+' <span class="dim">now</span> '+starsFor58(potential58(r),r.pos)+' <span class="dim">best</span></div></div><div class="dbx58"><span class="grade58 sm g'+g+'">'+g+'</span><div class="small">'+(r.fee?money(r.fee):'Free')+'</div></div></div>';}).join('')+'</div>':'<div class="panel small dim">No reports in this position yet. The scouts follow the squad plan.</div>';
 return h;
}
ACT.scoutf58=d=>{st.scoutFilter58=d.x;};
ACT.scouts58=d=>{st.scoutSort58=d.x;};

/* ---------- every mention links to the data ---------- */
function linkTargets58(){
 const m=new Map();for(const p of [...SQUAD,...Object.values(st.youth.teams).flatMap(t=>t.roster),...st.scouting.reports,...st.youth.graduates])if(p.n&&p.n.includes(' ')&&!/\d/.test(p.n))m.set(p.n,['player35',playerKey(p)]);
 for(const c of Object.values(st.league57?.clubs||{}))if(c.id!=='LHA')m.set(c.name,['club57',c.id]);return m;
}
function linkify58(root){
 if(!root||!root.ownerDocument)return;const m=linkTargets58();if(!m.size)return;
 const names=[...m.keys()].sort((a,b)=>b.length-a.length).map(n=>n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')),re=new RegExp('\\b('+names.join('|')+')\\b');
 const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentElement.closest('[data-a],h1,button,a,.dlink58,.db58,.dos58')?NodeFilter.FILTER_REJECT:re.test(n.nodeValue)?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_SKIP});
 const nodes=[];while(w.nextNode())nodes.push(w.currentNode);
 for(const n of nodes){const parts=n.nodeValue.split(new RegExp('\\b('+names.join('|')+')\\b'));if(parts.length<2)continue;const frag=document.createDocumentFragment();
  parts.forEach((t,i)=>{if(i%2&&m.has(t)){const [a,x]=m.get(t),s=document.createElement('span');s.className='dlink58';s.dataset.a=a;s.dataset.x=x;s.textContent=t;frag.appendChild(s);}else if(t)frag.appendChild(document.createTextNode(t));});
  n.parentNode.replaceChild(frag,n);}
}
