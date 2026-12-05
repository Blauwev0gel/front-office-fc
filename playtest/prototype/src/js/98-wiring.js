/* wiring: the effective version of every layered function */
vRoom=vRoom__v24;
vWeek=vWeek__v8;
mapSVG=mapSVG__v2;
vClub=vClub__v3;
vSunday=vSunday__v7;
vFam=vFam__v3;
resolveMail=resolveMail__v7;
vTeam=vTeam__v4;
roomStatus=roomStatus__v2;
youthHTML=youthHTML__v1;
scoutingHTML=scoutingHTML__v1;
hireRoom=hireRoom__v1;
upgradeStaff=upgradeStaff__v1;
playerProfile35=playerProfile35__v3;
allPlayers35=allPlayers35__v1;
resolveBid=resolveBid__v1;
ensureCareers=ensureCareers__v1;
renderNav=renderNav__v1;
init39=init39__v1;
close39=close39__v1;
card39=card39__v1;
observe40=observe40__v1;
init41=init41__v1;
meeting41=meeting41__v1;
departmental42=departmental42__v1;
matchOdds38=matchOdds38__v1;
preMatch=preMatch__v2;
drawLive=drawLive__v2;
officeHTML=officeHTML__v4;
renderTop=renderTop__v2;
available44=available44__v2;
opportunities46=opportunities46__v2;
post=post__v2;
heroCard=heroCard__v2;
finance39=finance39__v1;
chooseYouth42=chooseYouth42__v1;
footballWeek=footballWeek__v1;
feed48=feed48__v3;
forYou48=forYou48__v1;
review51=review51__v2;
issue51=issue51__v2;
forecast38=forecast38__v1;
matchday=matchday__v1;
spendExternal45=spendExternal45__v1;
execute39=execute39__v1;
release36=release36__v1;
startDevelopment=startDevelopment__v1;
stakeLine48=stakeLine48__v1;
renderBar=renderBar__v1;
ambitionCard=ambitionCard__v2;
planMet=planMet__v1;
sheet=sheet__v1;
toast=toast__v1;
ACT.nextweek=ACT_nextweek__v3;
ACT.appoint=ACT_appoint__v1;
ACT.fund=ACT_fund__v2;
ACT.buildv2=ACT_buildv2__v4;
ACT.initiative=ACT_initiative__v2;
ACT.room=ACT_room__v2;
ACT.sunday=ACT_sunday__v2;
ACT.openmail48=ACT_openmail48__v2;
ACT.notes=ACT_notes__v1;


/* V5.7a: weekly department desk, existing records only. */
function esc57a(v){return String(v??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));}
function desk57a(){
 const history=dept50().history,o=init41(),rows=[];
 for(const k of ['rec','acad','com','comm','ops','med','first','fin']){
  const e=history[k]?.[0],result=o.results[k],blocked=result?.week===st.week&&/deferred/i.test(result.detail||'');
  if(!blocked&&(!e||e.year!==st.year||e.week!==st.week))continue;
  rows.push({k,p:PEOPLE[roomHead(k)],detail:blocked?result.detail:e.detail,blocked});
 }
 rows.sort((a,b)=>Number(b.blocked)-Number(a.blocked));
 if(!rows.length)return '';
 const card=q=>'<button class="foryou48" data-a="goto56" data-x="'+q.k+'" data-y="overview">'+(q.p?face(q.p,34):'')+'<span class="grow"><small>'+esc57a(ROOMS[q.k].n)+(q.blocked?' · Resources needed':' · Work report')+'</small><b>'+esc57a(q.detail)+'</b></span>›</button>';
 return '<h2>FROM YOUR DEPARTMENTS</h2>'+rows.slice(0,2).map(card).join('')+(rows.length>2?'<details class="fold47"><summary>'+ (rows.length-2)+' more department reports</summary>'+rows.slice(2).map(card).join('')+'</details>':'');
}
const baseWeek57a=vWeek;
vWeek=function(){const h=baseWeek57a();return st.agm56?h:h.replace('<h2>LEAD YOUR CLUB</h2>',desk57a()+'<h2>LEAD YOUR CLUB</h2>');};
const baseRoom57a=vRoom;
vRoom=function(k){let h=baseRoom57a(k);if(deptTab48(k)!=='people'||!VOL[k])return h;
 const ids=[roomHead(k),...(st.departmentPeople[k]||[])];
 return h+'<h2>DEPARTMENT CAPABILITY</h2><div class="panel"><div class="kv"><span>Weekly work capacity</span><b>'+capacity45(k)+' hours</b><span>Team expertise</span><b>'+Math.round(teamQuality37(k))+'/100</b><span>Staffing</span><b>'+esc57a(LEVELS[level(k)]||LEVELS[0])+'</b></div><div class="small dim">Paid posts and additional volunteers increase available work capacity.</div>'+ids.filter(id=>PEOPLE[id]).map(id=>{const p=PEOPLE[id],a=staffRecord37(id);return '<button class="foryou48" data-a="staff37" data-x="'+id+'">'+face(p,34)+'<span class="grow"><b>'+esc57a(p.n)+'</b><small>Expertise '+a.skill+' · Morale '+a.morale+' · Loyalty '+a.loyalty+' · Ambition '+a.ambition+'</small></span>›</button>';}).join('')+'</div>';
};


/* V5.8: immutable report snapshots; routine work stays in department history. */
function report58a(k,key,title,body,metrics,links,gap=3){
 const seq=st.mailSeq;update52(k,key,title,body,gap);
 if(st.mailSeq===seq)return;
 const m=st.mail.find(q=>q.id===st.mailSeq);if(m)m.report58={metrics,links};
}
function reports58a(x,rec){
 const visits=rec.visits.filter(v=>v.year===st.year&&v.week===st.week);
 for(const v of visits.slice(0,1)){
  const p=st.scouting.reports.find(q=>q.n===v.name);if(!p)continue;
  const n=outlook41().find(q=>q.pos===p.pos),obs=(p.observations||[]).length;
  report58a('rec','watch-'+p.n,'Scouting: '+p.n,
   (n?(n.gap?'We have a depth shortage in '+p.pos:n.expiring?'Contracts are expiring in '+p.pos:'This is an option for our '+p.pos+' group')+'. ':'')+
   'This is a scouting estimate, not a signing recommendation. Recruitment continues under '+rec.focus+'.',
   [['Position',p.pos],['Age',p.age??'Unknown'],['Club',p.club||'Not recorded'],['Confidence',v.confidence+'%'],['Observations',obs],['Estimated ability',p.ab??'Unknown'],['Senior players in position',n?.count??'Unknown']],
   [{a:'player35',x:playerKey(p),label:'Player profile'},{a:'scoutdb58',label:'Scouting shortlist'}],3);
 }
 for(const t of Object.values(st.youth.teams)){
  const f=t.results[0];if(f?.year!==st.year||f.week!==st.week)continue;
  const prospects=t.roster.slice().sort((a,b)=>b.potential-a.potential).slice(0,2);
  if(!prospects.length)continue;
  report58a('acad','youth-'+t.name,t.name+' development report',
   'Against '+f.opponent+': '+f.gf+'–'+f.ga+'. The players below are the highest estimated potential in this group, not necessarily the best performers in this match. Coaching continues '+(academyActive()?'at the academy centre.':'on shared pitches.'),
   [['Squad size',t.roster.length],['Match goalscorers',f.players?f.players.filter(p=>p.goals).map(p=>p.n+' ('+p.goals+')').join(', ')||'None':'Not recorded'],...prospects.map(p=>[p.n,p.age+' yrs · '+p.pos+' · '+p.apps+' apps · '+p.goals+' goals'])],
   [...prospects.map(p=>({a:'player35',x:playerKey(p),label:p.n})),{a:'goto56',x:'acad',y:'work',label:'Youth teams'}],6);
 }
 const work=x.history.filter(e=>e.year===st.year&&e.week===st.week);
 const commercial=work.find(e=>e.k==='com');
 if(commercial){const p=x.partners.find(p=>commercial.t.startsWith(p.name));if(p){
  const target=direction50('com')==='Revenue growth'?5:4;
  const stage=p.stage==='active'?'Signed':p.stage==='renewal'?'Renewal':p.progress<=1?'Initial discussions':'Negotiating terms';
  report58a('com','partner-'+p.name,p.name+' · '+stage,
   p.stage==='active'?'The agreement is active and contributes to weekly club income.':'This is potential income, not secured revenue. Commercial continues discussions within its mandate.',
   [['Stage',stage],['Weekly value',money(p.value)],['Status',p.stage==='active'?'Secured':'Not signed'],['Negotiation progress',p.stage==='active'?'Complete':p.progress+' of '+target],...(p.stage==='active'?[['Weeks remaining',Math.max(0,p.end-clock())]]:[])],
   [{a:'goto56',x:'com',y:'work',label:'Commercial pipeline'}],2);
 }}
 const ops=work.find(e=>e.k==='ops');
 if(ops&&x.ground<65)report58a('ops','ground-risk','Ground condition needs attention','Maintenance is being recorded, but the ground remains below 65%. Review the facilities and operating resources before changing policy.',[['Condition',x.ground+'%'],['Previous condition',ops.before==null?'Not recorded':ops.before+'%'],['Weekly change',ops.before==null?'Not recorded':(ops.after-ops.before)+' pp'],['Maintenance cost',ops.cost==null?'Not recorded':money(ops.cost)]], [{a:'goto56',x:'ops',y:'overview',label:'Ground & facilities'}],4);
 const comm=work.find(e=>e.k==='comm'&&/partnership established|volunteers recruited/.test(e.t));
 if(comm)report58a('comm','community-result','Community partnership',comm.t,[['Volunteers',x.volunteers],['Supporter base',st.supporterBase]],[{a:'goto56',x:'comm',y:'work',label:'Community relationships'}],2);
 const med=work.find(e=>e.k==='med'&&/reviewed/.test(e.t));
 if(med){const p=st.medicalCases.find(p=>med.t.startsWith(p.n));if(p&&p.left===0)report58a('med','recovery-'+p.n,p.n+' · recovery completed','The medical record now shows no remaining recovery weeks. Selection remains the manager’s responsibility.',[['Recovery remaining','0 weeks']],[{a:'goto56',x:'med',y:'work',label:'Medical cases'}],2);}
}
function reportHTML58a(m){
 const r=m.report58;if(!r)return '';
 return '<div class="panel kv">'+r.metrics.map(([k,v])=>'<span>'+esc57a(k)+'</span><b>'+esc57a(v)+'</b>').join('')+'</div><div class="mailchoices">'+r.links.map(l=>'<button class="btn sm" data-a="'+l.a+'" data-x="'+esc57a(l.x||'')+'" data-y="'+esc57a(l.y||'')+'">'+esc57a(l.label)+' ›</button>').join('')+'</div>';
}
function legacy58(m){return m.kind==='department-report'&&!m.report58&&m.status==='news'&&(/^(Recruitment: |Commercial update$|Grounds & Ops update$|Under-\d+ against )/.test(m.title));}
function migrate58(){for(const m of st.mail||[])if(legacy58(m)){m.status='archived';m.read=true;}}
const office58a=officeHTML;
officeHTML=function(){let h=office58a();const m=st.mail.find(q=>q.id===st.mailSelected);if(m?.report58)h=h.replace('<div class="mailbody">'+m.body+'</div>','<div class="mailbody">'+esc57a(m.body)+'</div>'+reportHTML58a(m));return h;};
// No duplicate raw routine reports on the home screen.
vWeek=baseWeek57a;


/* Context for existing owner matters, recorded at the moment of delivery. */
const post58b=post;
post=function(kind,who,title,body,opts=[],days=2,key=null){
 const m=post58b(kind,who,title,body,opts,days,key);if(!m?.id||m.report58)return m;
 const person=PEOPLE[who],relationship=person?.rel;
 const family=kind==='family'||who==='laura',board=kind==='board'||who==='cyril',fans=kind==='fans'||who==='nicola',rival=kind==='rival'||who==='vic',council=kind==='council'||who==='george';
 let metrics=[],links=[];
 const link=(x,label)=>({a:'tab',x,label});
 if(family){metrics=[['Relationship',relationship??'Not recorded'],['Existing family commitment',st.commitments.some(q=>q.type==='family')?'Scheduled':'None scheduled']];links=[link('fam','Family')];}
 else if(board){metrics=[['Board confidence',st.board+'/100'],['Cash',money(st.cash)],['Weekly forecast',money(forecast38())],['Recent form',st.form.slice(-5).map(q=>q.res).join(' ')||'No matches']];links=[{a:'goto56',x:'board',y:'work',label:'Board meetings'},{a:'goto56',x:'fin',y:'work',label:'Accounts'}];}
 else if(fans){metrics=[['Supporter approval',st.fans+'/100'],['Supporter base',st.supporterBase],['Academy mandate',st.mandate.acad]];links=[{a:'goto56',x:'comm',y:'work',label:'Community'}];}
 else if(council){metrics=[['Planning permission',st.terracePermit?'Granted':'Not granted'],['Club cash',money(st.cash)]];links=[{a:'goto56',x:'ops',y:'overview',label:'Facilities'},link('town','Town')];}
 else if(rival){metrics=[['Relationship with chairman',relationship??'Not recorded'],['Supporter approval',st.fans+'/100']];links=[link('town','Local relationships')];}
 if(metrics.length)m.report58={metrics,links};
 return m;
};


/* V5.8.1: actionable scouting dossier in incoming reports and recruitment. */
function scoutActions581(p){
 const id=esc57a(playerKey(p));return '<div class="mailchoices"><button class="btn sm" data-a="player35" data-x="'+id+'">Profile ›</button><button class="btn sm" data-a="priority581" data-x="'+id+'">'+(p.priority581?'Cancel follow-up':'Request follow-up')+'</button><button class="btn sm" data-a="dismiss581" data-x="'+id+'">Remove from watchlist</button></div>';
}
ACT.priority581=d=>{const p=st.scouting.reports.find(q=>playerKey(q)===d.x&&q.status==='observed');if(!p)return;p.priority581=!p.priority581;toast(p.priority581?'Scout will prioritise this player at the next available observation.':'Follow-up priority removed.');};
ACT.dismiss581=d=>{const p=st.scouting.reports.find(q=>playerKey(q)===d.x&&q.status==='observed');if(!p)return;p.status='dismissed';p.watch=false;p.priority581=false;toast('Removed from active watchlist. Historical reports retained.');};
function watch581(){
 const rs=st.scouting.reports.filter(p=>p.status==='observed');
 return '<h2>ACTIVE WATCHLIST <span>'+rs.length+'</span></h2>'+ (rs.length?rs.map(p=>{const best=bestAt58(p.pos,p);return '<div class="panel"><div class="row"><span class="pos">'+esc57a(p.pos)+'</span><div class="grow"><b>'+esc57a(p.n)+'</b><div class="small dim">'+esc57a(p.age??'?')+' yrs · '+esc57a(p.club||'Unknown club')+'</div></div><b>'+starsFor58(p.ab,p.pos)+'</b></div><div class="kv"><span>Scout confidence</span><b>'+knowledge58(p)+'%</b><span>Estimated fee / wages</span><b>'+money(p.fee||0)+' / '+money(p.wage||0)+'/wk</b><span>Current best in position</span><b>'+(best?esc57a(best.n)+' '+starsFor58(best.ab,p.pos):'No senior player')+'</b></div><div class="small">'+esc57a(grade58(p)[1])+' · '+(p.priority581?'Follow-up requested':knowledge58(p)<75?'Further observations advised':'Review financial and squad fit')+'</div>'+scoutActions581(p)+'</div>';}).join(''):'<div class="panel small dim">No active prospects. Scouts continue their standing work.</div>')+'<button class="btn sm" data-a="scoutdb58">Full scouting database ›</button>';
}
const office581=officeHTML;
officeHTML=function(){let h=office581();const m=st.mail.find(q=>q.id===st.mailSelected);if(m&&m.department==='rec'&&/^(Scouting:|Recruitment:)/.test(m.title))h+=watch581();return h;};
const scoutRoom581=vRoom;
vRoom=function(k){const h=scoutRoom581(k);return k==='rec'&&deptTab48(k)==='work'?h+watch581():h;};

/* V5.9 — calendar beats and two presentations of the same match simulation. */
function calendar59(){
 const key=clock();if(!st.calendar59||st.calendar59.key!==key)st.calendar59={key,day:0,seen:[]};
 return st.calendar59;
}
function mailDay59(m){if(m.status==='open')return 0;return m.department==='rec'||m.department==='acad'?1:m.department==='com'||m.department==='ops'?2:3;}
function dueMail59(){const c=calendar59();return st.mail.filter(m=>m.year===st.year&&m.week===st.week&&['open','news'].includes(m.status)&&!c.seen.includes(m.id)&&!m.read&&mailDay59(m)<=c.day).sort((a,b)=>Number(b.status==='open')-Number(a.status==='open')||a.id-b.id);}
function calendarHTML59(){
 const c=calendar59(),day=st.phase==='sun'?6:c.day,days=['MON','TUE','WED','THU','FRI','SAT','SUN'],f=FIX.find(f=>f[0]===st.week)||nextFix(),o=f?oppOf(f):st.last?.o;
 return '<div class="panel"><div class="row"><b class="grow">WEEK '+st.week+' · '+st.year+'</b><span class="small dim">'+days[day]+'</span></div><div style="display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:3px;margin:9px 0">'+days.map((d,i)=>'<div style="text-align:center;padding:7px 0;border:1px solid '+(i===day?'var(--hi)':'var(--line,#444)')+';opacity:'+(i<day?'.55':'1')+'"><small>'+d+'</small><div style="font-size:17px">'+(i===5?'⚽':i===6?'▤':st.mail.filter(m=>m.year===st.year&&m.week===st.week&&['open','news'].includes(m.status)&&mailDay59(m)===i).length||'·')+'</div></div>').join('')+'</div><div class="small dim">Saturday · '+esc57a(o?.name||'No fixture')+' · '+(f?.[2]==='H'?'Home':'Away')+'</div></div>';
}
const week59=vWeek;
vWeek=function(){return st.agm56?week59():calendarHTML59()+week59().replace(/Prototype V5\.7a · Department desk/,'Prototype V5.9 · Calendar & Matchday');};
const bar59=renderBar;
renderBar=function(){if(st.phase==='sun'||st.agm56)return bar59();const c=calendar59();if(c.day>=5&&!dueMail59().length)return bar59();$('#bar').innerHTML='<div class="t"><b>'+['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][c.day]+'</b>Club calendar · week '+st.week+'</div><button class="go" data-a="continue59">CONTINUE ▶</button>';};
ACT.continue59=()=>{const c=calendar59();let m=dueMail59()[0];while(!m&&c.day<5){c.day++;m=dueMail59()[0];}if(m){c.seen.push(m.id);st.tab='office';st.mailFilter=m.status==='open'?'open':'news';st.mailSelected=m.id;m.read=true;}else{st.tab='week';st.room=null;}window.scrollTo(0,0);};
const preview59=preMatch;
preMatch=function(){preview59();const dock=$('#mw .matchdock47');if(dock)dock.innerHTML='<div class="btns"><button class="go" data-a="pre" data-x="routine">TEXT MATCH ▶</button><button class="btn" data-a="pre" data-x="scores59">LIVE SCORES ▶</button></div>';};
const elsewhere59=elsewhere57;
elsewhere57=function(m){const r=round57();return r&&m.o.id!=='CUP'?r.filter(([h,a])=>h!=='LHA'&&a!=='LHA').map(([h,a])=>{const [hg,ag]=score57(h,a);return {h,a,hg,ag};}):elsewhere59(m);};
const start59=ACT.pre;
ACT.pre=d=>{const m=st.match;if(!m||m.timer||m.min>0)return 'nr';m.mode59=d.x==='scores59'?'scores':'text';const result=start59({x:'routine'});if(m.mode59==='scores'){clearInterval(m.timer);m.timer=setInterval(tick,55);}return result;};
function scores59(m){return [{h:m.home?'LHA':m.o.id,a:m.home?m.o.id:'LHA',hg:m.home?m.us:m.them,ag:m.home?m.them:m.us},...m.elsewhere.map(x=>({h:x.h,a:x.a,hg:x.gm.filter(g=>g.s==='h'&&g.m<=m.min).length,ag:x.gm.filter(g=>g.s==='a'&&g.m<=m.min).length}))];}
function liveTable59(m,rows){const table=TAB.map(t=>({...t}));if(m.o.id==='CUP')return table;for(const x of rows){for(const [id,gf,ga] of [[x.h,x.hg,x.ag],[x.a,x.ag,x.hg]]){const t=table.find(t=>t.id===id);if(!t)continue;t.gf+=gf;t.ga+=ga;if(gf>ga)t.w++;else if(gf<ga)t.l++;else t.d++;}}return table;}
const live59=drawLive;
drawLive=function(){const m=st.match;if(m.mode59!=='scores')return live59();const rows=scores59(m),minute=m.min>=90?'FT':m.min===45?'HT':m.min+"'";const name=id=>id==='LHA'?ME.name:id===m.o.id?m.o.name:C[id]?.name||id;
 $('#mw').innerHTML='<div class="hero-k"><span>LIVE SCORES · '+esc57a(division())+'</span><b>'+minute+'</b></div><div class="panel">'+rows.map((x,i)=>'<div style="display:grid;grid-template-columns:1fr 54px 1fr;gap:6px;align-items:center;padding:10px 0;border-bottom:1px solid #ffffff20;'+(!i?'color:var(--hi);font-weight:bold':'')+'"><span>'+esc57a(name(x.h))+'</span><b style="text-align:center;font-size:20px">'+x.hg+'–'+x.ag+'</b><span style="text-align:right">'+esc57a(name(x.a))+'</span></div>').join('')+'</div>'+(m.over||'')+'<h2>'+(m.o.id==='CUP'?'LEAGUE TABLE · unchanged':'LIVE TABLE · provisional')+'</h2><div class="panel">'+tableHTML(liveTable59(m,rows),true)+'</div>'+(m.min>=90?(m.end||''):m.over?'':'<div class="matchdock47"><button class="btn" data-a="skip">FULL TIME ▶</button></div>');
};
const sunday59=vSunday;
vSunday=function(){if(st.agm56||!st.last)return sunday59();const L=st.last,l=st.clubLedger.at(-1),a=integrity53().entries.at(-1);const news=st.mail.filter(m=>m.year===st.year&&m.week===st.week&&m.status==='news'&&m.report58).slice(0,3);
 return calendarHTML59()+'<div class="paper"><div class="mast"><b>The Northmarch Gazette</b><span>SUNDAY · WK '+st.week+'</span></div><h1>'+esc57a(L.res==='W'?'TOWN TAKE THE POINTS':L.res==='L'?'DEFEAT FOR TOWN':'POINTS SHARED')+'</h1><p>'+esc57a(L.line)+'</p>'+(L.scorers?.length?'<p><b>Goals:</b> '+esc57a(L.scorers.join(', '))+'</p>':'')+(L.ht?'<p>'+esc57a(L.ht)+'</p>':'')+'</div><h2>CLUB HEADLINES</h2>'+news.map(m=>'<button class="foryou48" data-a="openmail48" data-x="'+m.id+'"><span class="grow"><b>'+esc57a(m.title)+'</b></span>›</button>').join('')+'<h2>FINANCE</h2><div class="panel kv"><span>Gate receipts</span><b>'+money(l?.gate||0)+'</b><span>Match cash movement</span><b>'+money(l?.delta||0)+'</b><span>Club cash</span><b>'+money(st.cash)+'</b>'+(a?.week===st.week&&a?.year===st.year?'<span>Full week movement</span><b>'+money(a.closing-a.opening)+'</b>':'')+'</div><button class="btn" data-a="table59">League table ›</button>';
};

ACT.table59=()=>{st.tab='team';st.sub.team='table';window.scrollTo(0,0);};

/* V5.9.1: actionable player evidence for every mail referencing a real player. */
function playerMail591(m){
 const names=new Set();if(m.context51?.player)names.add(m.context51.player);
 const body=m.title+' '+m.body;for(const p of allPlayers35())if(p.n&&body.includes(p.n))names.add(p.n);
 return [...names].map(n=>allPlayers35().find(p=>p.n===n)).filter(Boolean);
}
function playerEvidence591(p){
 const h=st.playerHistory[p.n]||{},recent=h.recent||[],season=(h.matches591||[]).filter(r=>r.year===st.year),last=season.slice(-3),minutes=season.reduce((n,r)=>n+r.minutes,0),goals=season.reduce((n,r)=>n+r.goals,0),peers=senior36().filter(q=>q.pos===p.pos&&q.n!==p.n).sort((a,b)=>b.ab-a.ab);
 const senior=senior36().some(q=>q.n===p.n),contract=h.contract;
 return '<div class="panel"><div class="row"><span class="pos">'+esc57a(p.pos)+'</span><div class="grow"><b>'+esc57a(p.n)+'</b><div class="small dim">'+esc57a(p.age??'?')+' years · '+esc57a(p.club|| (senior?'First team':'Academy / recruitment'))+'</div></div><b>'+starsFor58(p.ab,p.pos)+'</b></div><div class="kv"><span>Ability / potential</span><b>'+starsFor58(p.ab,p.pos)+' / '+starsFor58(potential58(p),p.pos)+'</b><span>Senior appearances (career)</span><b>'+(h.seniorApps??'Not recorded')+'</b><span>Played in last '+recent.length+'</span><b>'+recent.filter(Boolean).length+'/'+recent.length+'</b><span>Recorded minutes this season</span><b>'+(season.length?minutes+' min':'No detailed records yet')+'</b><span>Recorded goals this season</span><b>'+(season.length?goals:'Not recorded')+'</b><span>Morale / manager trust</span><b>'+(h.morale??'–')+' / '+(h.managerTrust??'–')+'</b><span>Wages / contract remaining</span><b>'+(contract?money(contract.wage)+'/wk · '+Math.max(0,contract.expires-clock())+' wk':'Not recorded')+'</b></div>'+(last.length?'<h2>RECENT MATCH EVIDENCE</h2>'+last.map(r=>'<div class="mv-row"><b>W'+r.week+' · '+esc57a(r.opponent)+'</b><span class="small dim">'+r.minutes+' min · '+r.goals+' goals · '+r.shots+' recorded attempts · '+r.clearances+' key clearances</span></div>').join(''):'<p class="small dim">Detailed match events are recorded from this version onwards. Older appearances have no individual event breakdown.</p>')+(senior&&peers.length?'<div class="small dim">Competition for places: '+peers.slice(0,3).map(q=>esc57a(q.n)+' '+starsFor58(q.ab,q.pos)).join(' · ')+'</div>':'')+'<button class="btn sm" data-a="player35" data-x="'+esc57a(playerKey(p))+'">Open player profile ›</button></div>';
}
const office591=officeHTML;
officeHTML=function(){let html=office591();const m=st.mail.find(q=>q.id===st.mailSelected);if(!m)return html;const ps=playerMail591(m);if(!ps.length)return html;const evidence='<h2>PLAYER EVIDENCE · CURRENT</h2>'+ps.map(playerEvidence591).join('');const anchor='<div class="mailbody">';const i=html.indexOf(anchor);return i<0?html+evidence:html.slice(0,i)+evidence+html.slice(i);};

/* V6.0 home entry point */
vWeek=home60;

/* V6.1 active routing: inbox and home are the same renderer. */
vWeek=livingInbox61;officeHTML=livingInbox61;
const nav61=renderNav;renderNav=function(){nav61();const n=$('#nav button[data-x="week"] span');if(n)n.textContent='Inbox';};
const next61=ACT.nextweek;ACT.nextweek=d=>{const r=next61(d);inbox61State().filter='week';inbox61State().list=false;st.mailSelected=null;return r;};
dueMail59=function(){const c=calendar59();return st.mail.filter(m=>m.year===st.year&&m.week===st.week&&['open','news'].includes(m.status)&&!c.seen.includes(m.id)&&!m.read&&material61(m)&&mailDay59(m)<=c.day).sort((a,b)=>Number(b.status==='open')-Number(a.status==='open')||a.id-b.id);};
ACT.continue59=()=>{const c=calendar59();let m=dueMail59()[0];while(!m&&c.day<5){c.day++;m=dueMail59()[0];}inbox61State().filter='week';inbox61State().list=false;if(m){c.seen.push(m.id);select61(m.id);}else{st.tab='week';st.room=null;}window.scrollTo(0,0);};
const reply61=ACT.mailreply;ACT.mailreply=d=>{const r=reply61(d);inbox61State().list=false;return r;};
const review61=review51;review51=function(r){const seq=st.mailSeq,prev=st.mail.find(m=>m.id===r.id);review61(r);if(st.mailSeq>seq)linkThread61(st.mail.find(m=>m.id===st.mailSeq),prev);};
const report61=report58a;report58a=function(k,key,title,body,metrics,links,gap){const previous=st.mail.find(m=>m.topic61===key),seq=st.mailSeq;report61(k,key,title,body,metrics,links,gap);if(st.mailSeq>seq){const m=st.mail.find(q=>q.id===st.mailSeq);if(m){m.topic61=key;linkThread61(m,previous);}}};

const agm61=ACT.agmstart56;ACT.agmstart56=d=>{const before=st.year,r=agm61(d);if(st.year!==before){inbox61State().filter='week';inbox61State().list=false;st.mailSelected=null;}return r;};
const top61=renderTop;renderTop=function(){top61();const d=$('#top .tb-d');if(d&&st.phase!=='sun')d.textContent=['MON','TUE','WED','THU','FRI','SAT'][calendar59().day]+' · WK '+st.week+'/31';};

/* V6.2 — effective mobile routing. Continue delivers an event without reading it. */
vWeek=inbox62;officeHTML=inbox62;
ACT.inbox=()=>ACT.list62({x:'week'});
ACT.openmail48=d=>pick62(d.x);
ACT.pick61=d=>pick62(d.x);
ACT.list61=d=>ACT.list62(d);
ACT.mailfilter=d=>ACT.list62({x:({open:'decisions',news:'week',closed:'archive',all:'all'})[d.x]||'week'});
const tab62=ACT.tab;ACT.tab=d=>{const r=tab62(d);if(d.x==='week'){mobile62().view='list';mobile62().filter='week';mobile62().offset=0;}return r;};
const next62=ACT.nextweek;ACT.nextweek=d=>{const r=next62(d);st.mobile62={view:'list',filter:'week',offset:0};st.mailSelected=null;return r;};
ACT.continue59=()=>{const c=calendar59();let m=dueMail59()[0];while(!m&&c.day<5){c.day++;m=dueMail59()[0];}if(m)c.seen.push(m.id);st.mobile62={view:'list',filter:'week',offset:0};st.tab='week';st.room=null;st.mailSelected=null;window.scrollTo(0,0);};
const bar62=renderBar;renderBar=function(){bar62();const isInbox=(st.tab==='week'&&st.phase!=='sun'&&!st.agm56)||st.tab==='office';if(!isInbox||mobile62().view!=='message')return;const a=items62(),i=a.findIndex(q=>q.id===st.mailSelected),bar=$('#bar');if(i<0||!bar)return;const dock=document.createElement('div');dock.className='pager62';dock.innerHTML='<button data-a="move62" data-x="-1" aria-label="Previous message" '+(i===0?'disabled':'')+'>‹</button><button data-a="list62" aria-label="Back to inbox">Inbox</button><button data-a="move62" data-x="1" aria-label="Next message" '+(i===a.length-1?'disabled':'')+'>›</button>';const old=bar.querySelector('.t');if(old)old.replaceWith(dock);};
const top62=renderTop;renderTop=function(){top62();const isInbox=(st.tab==='week'&&st.phase!=='sun'&&!st.agm56)||st.tab==='office';$('#app').classList.toggle('mode62',isInbox);};

const reply62=ACT.mailreply;ACT.mailreply=d=>{const r=reply62(d);if(!items62().some(q=>q.id===st.mailSelected))mobile62().filter='all';return r;};

/* V6.2.1: Sunday navigation always returns to inbox; settlement still runs once. */
vWeek=inbox63;officeHTML=inbox63;
const sunday63=ACT.sunday;ACT.sunday=d=>{const before=st.phase,r=sunday63(d);if(before!=='sun'&&st.phase==='sun'){st.mobile62={view:'list',filter:'week',offset:0};st.mailSelected=null;st.tab='week';window.scrollTo(0,0);}return r;};
const top63=renderTop;renderTop=function(){top63();$('#app').classList.toggle('mode62',(st.tab==='week'&&!st.agm56)||st.tab==='office');};
