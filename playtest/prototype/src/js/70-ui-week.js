var vWeek=vWeek__v8;
var heroCard=heroCard__v2;
var feed48=feed48__v3;
var forYou48=forYou48__v1;
var stakeLine48=stakeLine48__v1;
var ambitionCard=ambitionCard__v2;

/* ============ WEEK ============ */
function heroCard__v0(){
 const f=nextFix(),o=oppOf(f),home=f[2]==='H',derby=f[1]===RIVAL;
 const op=f[1]==='CUP'?null:posOf(f[1]),mp=posOf('LHA');
 const stakes=[];
 if(derby)stakes.push(['d','DERBY · Vic Rowe will be there']);
 if(f[1]==='RED'&&mp<=4)stakes.push(['','Chance to strengthen our league position']);
 if(f[1]==='RED')stakes.push(['','Howard Bright in the away box']);
 if(home)stakes.push(['','Crowd forecast '+attendance().toLocaleString()+' / '+capacity().toLocaleString()]);
 if(st.clarkeGames<5)stakes.push(['','Clarke pathway: '+st.clarkeGames+'/5 appearances']);
 if(!st.briggs)stakes.push(['','Without Briggs']);
 if(st.manager!=='joe')stakes.push(['','Manager: '+mgr().n]);
 return `<div class="hero"><div class="hero-k"><span>SATURDAY 3PM</span><span>WEEK ${f[0]}</span></div>
 <div class="vs"><div>${badge(home?ME:o,48)}<b>${home?ME.name:o.name}</b><small class="dim">${home?ord(mp):op?ord(op):''}</small></div><div class="v">V</div><div>${badge(home?o:ME,48)}<b>${home?o.name:ME.name}</b><small class="dim">${home?(op?ord(op):''):ord(mp)}</small></div></div>
 <div class="stakes">${stakes.map(([c,t])=>`<span class="stake ${c}">${t}</span>`).join('')}</div></div>`;
}
function logHTML(e){
 const p=PEOPLE[e.who];
 return `<div class="log"><div class="who">${face(p,36)}<div class="grow"><b>${p.n}</b> <span class="dim small">${p.role}</span><div class="did">${e.did}</div>${e.say?`<div class="say">${e.say}</div>`:''}${e.other?`<div class="other"><b>${PEOPLE[e.other[0]].n.split(' ')[0]}:</b> ${e.other[1]}</div>`:''}${e.lever?`<button class="lnk" data-a="room" data-x="${e.lever[0]}">${e.lever[1]} ›</button>`:''}</div>${e.tag==='amb'?'<span class="tag amb">ambition</span>':''}</div></div>`;
}
function ambitionSteps(){
 const fac=st.facility==='open'?'Youth facility open':st.facility==='building'?`Youth facility: building, ${st.facilityWeeks} wk left`:st.bank==='asked'?'Youth facility: the bank has made an offer':st.bank==='board'?'Youth facility: board votes Wednesday':'Youth facility (£18k): you need to find the money';
 return [
  [true,'Academy department set up',null],
  [true,'Head of Academy: Lars Hill',null],
  [st.facility==='open',fac,st.facility==='none'&&st.bank==='none'?['fin','Bank, own money or sponsor']:null],
  [st.clarkeGames>=5,`Peter Clarke: ${Math.min(5,st.clarkeGames)}/5 first-team games`,st.clarkeGames<5&&!st.clarkeStarts?['first','Who picks the team, and to what end?']:null],
  [st.grads-1+(st.clarkeGames>=5?1:0)>=3,`Graduates with 5+ games: ${st.grads-1+(st.clarkeGames>=5?1:0)}/3`,st.facility==='open'?null:['acad','Needs the facility']]
 ];
}
function ambitionCard__v0(){
 const s=ambitionSteps(),n=s.filter(x=>x[0]).length;
 return `<div class="panel"><div class="row"><div class="grow"><b style="font-size:17px">Build an academy club</b><div class="dim small">Three-year plan · this season: three graduates become regulars</div></div><b class="warn">${n}/${s.length}</b></div><div class="bar"><b style="width:${n/s.length*100}%"></b></div>
 <ul class="path">${s.map(([ok,t,lv])=>`<li><span class="chk ${ok?'on':lv?'block':''}">${ok?'✔':''}</span><span class="grow">${t}${lv?`<br><button class="lnk" data-a="room" data-x="${lv[0]}">${lv[1]} ›</button>`:''}</span></li>`).join('')}</ul></div>`;
}
function pCard(id){const p=PEOPLE[id];return `<button class="pp" data-a="person" data-x="${id}">${face(p,38)}<div><b>${p.n.split(' ')[0]}</b></div><small>${p.role}</small><div class="rel"><b style="width:${p.rel}%;background:${p.rel<40?'var(--bad)':p.rel<60?'var(--warn)':'var(--good)'}"></b></div></button>`;}
ACT.expandlog38=()=>{st.weekExpanded=!st.weekExpanded;};
function opCard41(k){const o=init41();return '<h2>OPERATING RESOURCES</h2><div class="panel"><div class="row"><span class="grow">Weekly allowance</span><b>'+money(o.budgets[k])+'</b></div><div class="chips">'+[4,12,24,48].map(n=>'<button class="chip '+(o.budgets[k]===n?'on':'')+'" data-a="opbudget41" data-x="'+k+'" data-y="'+n+'">'+money(n)+'</button>').join('')+'</div><div class="small dim">Spent this week '+money(o.weekSpend[k])+' · season '+money(o.spent[k])+'. Unused allowance is not deducted.</div></div>';}
function active46(room){const a=initiatives44().active.filter(x=>!room||INIT44[x.key].room===room);return a.length?'<h2>WORK YOU STARTED</h2><div class="panel">'+a.map(x=>'<div class="mv-row"><div class="grow"><b>'+INIT44[x.key].title+'</b><div class="small dim">'+x.done+'/'+INIT44[x.key].duration+' weeks'+(x.delays?' · '+x.delays+' delayed':'')+'</div></div><button class="btn sm" data-a="room" data-x="'+INIT44[x.key].room+'">View</button></div>').join('')+'</div>':'';}
function opportunityCard46(q){return '<div class="panel chance46"><div class="small dim">'+q.why.toUpperCase()+'</div><b>'+q.title+'</b><div class="small">'+q.body+'</div><button class="btn sm" data-a="preview44" data-x="'+q.key+'">Discuss ›</button></div>';}
function stakeLine48__v0(){const f=nextFix();if(!f||f[1]==='CUP')return f&&f[1]==='CUP'?'Cup tie: lose and we are out':'';const S=sortTab(TAB),me=S.find(t=>t.id==='LHA'),cur=S.indexOf(me)+1,p=pts(me);
 const up=S.filter(t=>t.id!=='LHA'&&(pts(t)>p+3||(pts(t)===p+3&&(t.gf-t.ga)>(me.gf-me.ga)))).length+1;const down=S.filter(t=>t.id!=='LHA'&&pts(t)>=p).length+1;
 if(up<cur)return 'A win could lift us to '+ord(up);if(down>cur)return 'A defeat could drop us to '+ord(Math.min(S.length,down+1));return 'Three points keep us '+ord(cur);}
function heroCard__v1(){const s=stakeLine48();let h=heroCard__v0();if(!s)return h;h=h.replace('<span class="stake ">Chance to strengthen our league position</span>','');return h.replace('<div class="stakes">','<div class="stakes"><span class="stake big48">'+s+'</span>');}
function forYou48__v0(){const open=st.mail.filter(m=>m.status==='open');if(!open.length)return '';
 return '<h2>FOR YOU <span>only the owner can decide this</span></h2>'+open.map(m=>{const p=PEOPLE[m.who]||PEOPLE.meg;return '<button class="foryou48" data-a="openmail48" data-x="'+m.id+'">'+face(p,38)+'<span class="grow"><b>'+m.title+'</b><small>'+p.n+' · '+p.role+'</small></span><span class="arrow47">›</span></button>';}).join('');}
function forYou48__v1(){const h=forYou48__v0();return h.replace('only the owner can decide this','Direction, resources & relationships');}
function feed48__v2(){const a=leadership51(),items=a.highlights.map(id=>st.mail.find(m=>m.id===id)).filter(m=>m&&m.year===st.year&&m.week===st.week),shown=st.weekExpanded?items:items.slice(0,4);let h='<h2>CLUB UPDATES <span>'+items.length+' from your departments</span></h2>';
 h+=shown.map(m=>{const p=PEOPLE[m.who]||PEOPLE.meg;return '<button class="foryou48 update52" data-a="openmail48" data-x="'+m.id+'">'+face(p,34)+'<span class="grow"><small>'+p.n+' · '+ROOMS[m.department].n+'</small><b>'+m.title+'</b></span>›</button>';}).join('');
 if(items.length>4)h+='<button class="btn sm" data-a="expandlog38">'+(st.weekExpanded?'Show fewer':'All '+items.length+' updates')+'</button>';
 const meaningful=st.log.filter(e=>PEOPLE[e.who]&&!ROUTINE48.test(e.did)&&!/Picked Ray Hargreaves|Picked Peter Clarke|Named Peter Clarke|Gave Peter Clarke/i.test(e.did));if(meaningful.length)h+='<h2>AROUND THE CLUB</h2>'+meaningful.slice(0,st.weekExpanded?meaningful.length:2).map(logHTML).join('');
 return h;}
function heroCard__v2(){return heroCard__v1().replace(/<span[^>]*>[^<>]*(?:Clarke pathway:|Without Briggs)[^<>]*<\/span>/g,'');}
function liveWeek54(){const open=st.mail.filter(m=>m.status==='open'),today=st.mail.filter(m=>m.year===st.year&&m.week===st.week&&m.status==='news'),ongoing=Object.values(matters54()).filter(q=>q.stage==='monitoring');const recent=st.form.slice(-3);let headline=open.length?open[0].title:today.length?today[0].title:recent.length===3&&recent.every(x=>x.res==='W')?'Momentum at Mill Lane': 'Preparing for '+oppOf(nextFix()).name;
 return '<div class="panel"><div class="small dim">WEEK '+st.week+' · '+st.year+'</div><h1 style="font-size:22px;margin:4px 0">'+headline+'</h1><div class="small dim">'+open.length+' decisions · '+today.length+' new reports · '+ongoing.length+' matters being followed</div></div>'+heroCard()+opponentLine57()+newSeasonDesk57()+forYou48()+feed48()+(ongoing.length?'<h2>WHAT HAPPENS NEXT</h2><div class="panel">'+ongoing.slice(0,3).map(q=>'<div class="mv-row"><b>'+q.title+'</b><small class="dim">Review in '+Math.max(0,q.due-clock())+' weeks</small></div>').join('')+'</div>':'')+'<h2>YOUR AMBITION</h2>'+ambitionCard()+'<h2>LEAD YOUR CLUB</h2><div class="quick47"><button class="btn" data-a="room" data-x="first">Football</button><button class="btn" data-a="tab" data-x="club">Departments</button><button class="btn" data-a="room" data-x="fin">Finance</button></div>'+people48()+'<p class="proto">Prototype V5.4 · Living Week</p>';
}
function vWeek__v7(){let h=liveWeek54();const a=initiatives44().active,opps=opportunities46().slice(0,2);const section='<h2>YOUR ACTIVE WORK</h2>'+active46(null).replace('<h2>WORK YOU STARTED</h2>','')+(opps.length?opps.map(opportunityCard46).join(''):'');return h.replace('<h2>LEAD YOUR CLUB</h2>',section+'<h2>LEAD YOUR CLUB</h2>').replace('Prototype V5.4 · Living Week','Prototype V5.7a · Department desk');}
function vWeek__v8(){if(st.agm56)return agmView56();return vWeek__v7().replace('<h2>YOUR ACTIVE WORK</h2><h2>','<h2>');}
function stakeLine48__v1(){const me=TAB.find(t=>t.id==='LHA');if(me&&me.w+me.d+me.l===0&&nextFix()?.[1]!=='CUP')return 'First match of the season';return stakeLine48__v0();}
// One ambition: the card follows the club's chosen plan, with real progress and a route for each step.
function ambitionStepsOther(){const x=support43(),pos=posOf('LHA');let s=[];
 const played=(TAB.find(t=>t.id==='LHA')||{w:0,d:0,l:0});const started=played.w+played.d+played.l>0;if(st.plan==='promotion')s=[[started&&pos<=2,'League position: '+ord(pos)+' (top two go up)',pos>2?['first','First team: mandate or manager']:null],[st.mandate.first==='Win now','First-team mandate: Win now',st.mandate.first!=='Win now'?['first','Set the mandate']:null],[!!st.staff.rec,'A paid recruitment lead',!st.staff.rec?['rec','Recruitment']:null],[st.cash>=reserve(),'Cash above the safety reserve',st.cash<reserve()?['fin','Finance']:null]];
 if(st.plan==='community')s=[[st.fans>=80,'Supporter confidence: '+st.fans+'/80%',st.fans<80?['comm','Community']:null],[x.volunteers>=18,'Volunteers: '+x.volunteers+'/18',x.volunteers<18?['comm','Recruit through partners']:null],[st.supporterBase>=600,'Regular supporters: '+st.supporterBase+'/600',st.supporterBase<600?['ops','Grounds & capacity']:null],[!!st.staff.comm,'A paid community lead',!st.staff.comm?['comm','Community']:null]];
 if(st.plan==='balanced')s=[[st.cash>st.seasonStartCash,'Cash vs start of season: '+money(st.cash-st.seasonStartCash),st.cash<=st.seasonStartCash?['fin','Finance']:null],[forecast38()>=0,'Weekly forecast: '+money(forecast38())+'/wk',forecast38()<0?['fin','Budgets']:null],[st.cash>=reserve(),'Cash above the safety reserve',null],[st.sponsorWeeks>0,'A shirt sponsor in place',st.sponsorWeeks>0?null:['com','Commercial']]];
 return s;}
function ambitionCard__v1(){if(st.plan==='academy')return ambitionCard__v0();const P=PLANS[st.plan]||PLANS.balanced,s=ambitionStepsOther();const n=s.filter(q=>q[0]).length;return '<div class="panel"><div class="row"><div class="grow"><b style="font-size:17px">'+P[0]+'</b><div class="dim small">Chosen at the AGM · this season: '+P[1].toLowerCase()+'</div></div><b class="warn">'+n+'/'+s.length+'</b></div><div class="bar"><b style="width:'+n/s.length*100+'%"></b></div><ul class="path">'+s.map(([ok,t,lv])=>'<li><span class="chk '+(ok?'on':lv?'block':'')+'">'+(ok?'✔':'')+'</span><span class="grow">'+t+(lv?'<br><button class="lnk" data-a="goto56" data-x="'+lv[0]+'" data-y="'+(lv[0]==='fin'||/mandate/i.test(lv[1])?'policy':lv[0]==='rec'||lv[0]==='comm'&&/lead/i.test(t)?'people':'overview')+'">'+lv[1]+' ›</button>':'')+'</span></li>').join('')+'</ul></div>';}
function feed48__v3(){const a=leadership51(),keep=a.highlights;a.highlights=keep.filter(id=>{const m=st.mail.find(x=>x.id===id);return !m||!NOISE56.test(m.title);});try{return feed48__v2().replace(/<h2>CLUB UPDATES <span>0 from your departments<\/span><\/h2>/,'');}finally{a.highlights=keep;}}
// V5.6b: ambition steps read real state and every link lands where the action is.
ACT.goto56=d=>{if(!ROOMS[d.x])return;st.focus56=d.z||null;st.tab='club';st.room=d.x;st.detail46=null;(st.deptTabs48||(st.deptTabs48={}))[d.x]=d.y||'overview';window.scrollTo(0,0);};
ambitionSteps=function(){const head=PEOPLE[roomHead('acad')],regs=academyRegulars56(),ready=regs.filter(x=>x.apps>=5).length,close=regs.filter(x=>x.apps<5).sort((a,b)=>b.apps-a.apps)[0];
 const fac=st.facility==='open'?'Academy centre open: twice the coaching':st.facility==='building'?'Youth facility: building, '+st.facilityWeeks+' wk left':st.bank==='asked'?'Youth facility: the bank has made an offer':st.bank==='board'?'Youth facility: the board votes on your loan':'Academy centre (£18k): twice the coaching, more matches';
 return [[!!head,'Head of Academy: '+(head?head.n:'vacant'),head?null:['acad','people','Appoint one']],
  [st.facility==='open',fac,st.facility==='none'&&st.bank==='none'?['acad','overview','Build it: bank loan or your own money']:st.bank==='asked'?['office','','Answer the bank']:null],
  [regs.length>=3,'Academy players in the senior squad: '+regs.length+'/3',regs.length<3?['acad','work','Youth teams & promotions']:null],
  [ready>=3,'Academy players with 5+ senior games: '+ready+'/3'+(close?' · next: '+close.n+' '+close.apps+'/5':''),ready<3?['first','policy','First team: mandate or manager']:null]];};
function ambitionCard__v2(){if(st.plan!=='academy')return ambitionCard__v1();const s=ambitionSteps(),n=s.filter(x=>x[0]).length;
 return '<div class="panel"><div class="row"><div class="grow"><b style="font-size:17px">Build an academy club</b><div class="dim small">This season: three academy players become regulars</div></div><b class="warn">'+n+'/'+s.length+'</b></div><div class="bar"><b style="width:'+n/s.length*100+'%"></b></div><ul class="path">'+s.map(([ok,t,lv])=>'<li><span class="chk '+(ok?'on':lv?'block':'')+'">'+(ok?'✔':'')+'</span><span class="grow">'+t+(lv?'<br><button class="lnk" '+(lv[0]==='office'?'data-a="tab" data-x="office"':'data-a="goto56" data-x="'+lv[0]+'" data-y="'+lv[1]+'"'+(lv[0]==='acad'&&lv[1]==='overview'?' data-z="ACADEMY CENTRE"':''))+'>'+lv[2]+' ›</button>':'')+'</span></li>').join('')+'</ul></div>';}

/* V6.0 — chairman's desk: one round, with progressive disclosure. */
function desk60Mail(m){const p=PEOPLE[m.who]||PEOPLE.meg;const deadline=m.status==='open'?Math.max(0,m.due-clock()):null;return '<button class="desk60-mail '+(m.status==='open'?'decision':'')+'" data-a="openmail48" data-x="'+m.id+'">'+face(p,34)+'<span class="grow"><b>'+esc57a(m.title)+'</b><small>'+esc57a(p.n)+' · '+(deadline===null?'Update':deadline===0?'Due now':'Due in '+deadline+' wk')+'</small></span><span aria-hidden="true">›</span></button>';}
function desk60Fold(title,count,html,open=false){return '<details class="desk60-fold"'+(open?' open':'')+'><summary><b>'+esc57a(title)+'</b><span>'+esc57a(count)+'</span></summary><div class="desk60-body">'+html+'</div></details>';}
function home60(){
 if(st.agm56)return agmView56();
 const c=calendar59(),open=st.mail.filter(m=>m.status==='open').sort((a,b)=>a.due-b.due||a.id-b.id),news=st.mail.filter(m=>m.year===st.year&&m.week===st.week&&m.status==='news'&&mailDay59(m)<=c.day),unread=news.filter(m=>!m.read),matters=Object.values(matters54()).filter(q=>q.stage==='monitoring'),work=initiatives44().active,opps=opportunities46().slice(0,2);
 const f=nextFix(),o=f?oppOf(f):null,home=f?.[2]==='H',me=TAB.find(t=>t.id==='LHA'),form=st.form.slice(-5);
 const match=o?'<div class="desk60-match"><div class="desk60-kicker">NEXT FIXTURE <span>SATURDAY · '+(f[1]==='CUP'?'CUP':'LEAGUE')+'</span></div><div class="desk60-versus"><div>'+badge(home?ME:o,38)+'<b>'+esc57a(home?ME.name:o.name)+'</b></div><span>V</span><div>'+badge(home?o:ME,38)+'<b>'+esc57a(home?o.name:ME.name)+'</b></div></div><div class="desk60-matchfoot"><span>'+esc57a(home?'Mill Lane':'Away')+' · '+esc57a(stakeLine48()||'Next match')+'</span><span>'+form.map(x=>'<i class="form60 '+x.res+'">'+x.res+'</i>').join('')+'</span></div></div>':'';
 let h='<div class="desk60">'+calendarHTML59()+match;
 h+='<div class="desk60-section"><div class="desk60-kicker">CHAIRMAN’S DESK <span>'+open.length+' decisions · '+unread.length+' unread</span></div>';
 if(open.length){h+=open.slice(0,2).map(desk60Mail).join('');if(open.length>2)h+=desk60Fold('More decisions',open.length-2,open.slice(2).map(desk60Mail).join(''));}
 else h+='<div class="desk60-clear"><b>No decision required</b><span>Your staff are working within their mandates.</span></div>';
 if(unread.length)h+=unread.slice(0,1).map(desk60Mail).join('')+(unread.length>1?desk60Fold('More unread updates',unread.length-1,unread.slice(1).map(desk60Mail).join('')):'');
 h+='<button class="desk60-link" data-a="inbox">Open inbox <span>›</span></button></div>';
 h+='<div class="desk60-amb"><div class="desk60-kicker">SEASON AMBITION <span>'+esc57a(division())+'</span></div>'+ambitionCard()+'</div>';
 if(opps.length)h+=desk60Fold('Opportunities to pursue',opps.length,opps.map(opportunityCard46).join(''),true);
 if(work.length||matters.length)h+=desk60Fold('Work & commitments',work.length+matters.length,active46(null)+matters.map(q=>'<button class="desk60-link" data-a="openmail48" data-x="'+q.mail+'">'+esc57a(q.title)+'<span>Review in '+Math.max(0,q.due-clock())+' wk ›</span></button>').join(''));
 if(news.some(m=>m.read))h+=desk60Fold('Earlier this week',news.filter(m=>m.read).length,news.filter(m=>m.read).map(desk60Mail).join(''));
 h+=desk60Fold('Club leadership','People & resources','<div class="quick47"><button class="btn" data-a="room" data-x="first">Football</button><button class="btn" data-a="tab" data-x="club">Departments</button><button class="btn" data-a="room" data-x="fin">Finance</button></div>'+newSeasonDesk57());
 return h+'<p class="proto">Prototype V6.0 · Chairman’s desk</p></div>';
}

/* V6.1 Living Inbox: one event, one shared mail store, existing executors. */
function inbox61State(){return st.inbox61||(st.inbox61={list:false,filter:'week'});}
function delivered61(m){return m.year<st.year||m.year===st.year&&(m.week<st.week||m.week===st.week&&(st.phase==='sun'||mailDay59(m)<=calendar59().day));}
function material61(m){return m.status==='open'||m.status==='news'&&(!!m.report58||!!m.thread61||m.kind!=='department-report'||/review|four weeks later|what happened next|signed|joined|left town|milestone|reaches|injury|promotion|relegation|opened|completed|secured/i.test(m.title));}
function inbox61Items(filter='week'){return st.mail.filter(m=>delivered61(m)&&(filter==='archive'?['archived','answered','expired'].includes(m.status):filter==='decisions'?m.status==='open':filter==='all'?true:m.status==='open'||m.year===st.year&&m.week===st.week&&(material61(m)||m.status==='answered'))).sort((a,b)=>a.created-b.created||a.id-b.id);}
function select61(id){const m=st.mail.find(q=>q.id===Number(id));if(!m||!delivered61(m))return;st.mailSelected=m.id;m.read=true;inbox61State().list=false;st.tab='week';st.room=null;}
ACT.pick61=d=>{select61(d.x);if(st.phase==='sun')st.tab='office';window.scrollTo(0,0);};
ACT.list61=d=>{const s=inbox61State();s.list=true;s.filter=d.x||'week';if(st.phase==='sun')st.tab='office';else st.tab='week';window.scrollTo(0,0);};
ACT.move61=d=>{const a=inbox61Items(inbox61State().filter),i=a.findIndex(m=>m.id===st.mailSelected),j=i+Number(d.x);if(a[j])ACT.pick61({x:a[j].id});};
ACT.inbox=()=>ACT.list61({x:'week'});
ACT.openmail48=d=>{const m=st.mail.find(q=>q.id===Number(d.x));if(!m||!delivered61(m))return;inbox61State().filter=inbox61Items('week').some(q=>q.id===m.id)?'week':'all';ACT.pick61(d);};
ACT.mailfilter=d=>ACT.list61({x:({open:'decisions',news:'week',closed:'archive',all:'all'})[d.x]||'week'});
function thread61(m){const ids=m.thread61||[];return ids.map(id=>st.mail.find(q=>q.id===id)).filter(Boolean);}
function linkThread61(m,previous){if(m&&previous&&m.id!==previous.id){m.thread61=[...new Set([...(previous.thread61||[]),previous.id])].slice(-8);}}
function inboxCalendar61(){const day=st.phase==='sun'?6:calendar59().day,days=['MON','TUE','WED','THU','FRI','SAT','SUN'];return '<div class="cal61">'+days.map((d,i)=>'<div class="'+(i===day?'today':'')+(i<day?' past':'')+'"><small>'+d+'</small><b>'+(i===5?'⚽':i===6?'▤':i<day?'✓':i===day?'●':'·')+'</b></div>').join('')+'</div>';}
function inbox61Fixture(){const f=nextFix(),o=f?oppOf(f):null;return o?'<div class="fixture61">'+badge(o,25)+'<span class="grow"><b>Saturday · '+esc57a(o.name)+'</b><small>'+(f[2]==='H'?'Mill Lane · Home':'Away')+' · '+esc57a(division())+'</small></span><span>'+esc57a(stakeLine48()||'')+'</span></div>':'';}
function inbox61Article(m){
 const p=PEOPLE[m.who]||PEOPLE.meg,category=m.status==='open'?'DECISION':m.thread61?.length?'FOLLOW-UP':m.status==='news'?'CLUB NEWS':m.status.toUpperCase(),ps=playerMail591(m),thread=thread61(m);
 let h='<article class="event61 '+(m.status==='open'?'decision':'')+'"><div class="event61-type">'+category+'<span>'+esc57a(m.department&&ROOMS[m.department]?ROOMS[m.department].n:p.role)+'</span></div><div class="event61-sender">'+face(p,42)+'<div><b>'+esc57a(p.n)+'</b><small>'+esc57a(p.role)+' · Week '+m.week+'</small></div></div><h1>'+esc57a(m.title)+'</h1><p class="event61-copy">'+esc57a(m.body)+'</p>';
 if(thread.length)h+='<details class="desk60-fold"><summary><b>Previously in this story</b><span>'+thread.length+'</span></summary><div class="desk60-body">'+thread.map(q=>'<button class="desk60-link" data-a="openmail48" data-x="'+q.id+'">W'+q.week+' · '+esc57a(q.title)+' ›</button>').join('')+'</div></details>';
 if(m.report58)h+=reportHTML58a(m);
 if(ps.length)h+=ps.map(playerEvidence591).join('');
 if(m.department==='rec'&&/^(Scouting:|Recruitment:)/.test(m.title))h+=watch581();
 if(m.status==='open')h+='<div class="event61-response"><small>YOUR RESPONSE · DUE WEEK '+((m.due-1)%31+1)+'</small>'+m.opts.map(([id,label])=>'<button class="response61" data-a="mailreply" data-x="'+m.id+'" data-y="'+esc57a(id)+'">'+esc57a(label)+' <span>›</span></button>').join('')+'</div>';
 if(m.outcome)h+='<div class="event61-result"><b>YOUR DECISION</b><p>'+esc57a(m.outcome)+'</p></div>';
 if(m.department&&ROOMS[m.department])h+='<button class="desk60-link" data-a="goto56" data-x="'+m.department+'" data-y="overview">Visit '+esc57a(ROOMS[m.department].n)+' ›</button>';
 return h+'</article>';
}
function livingInbox61(){
 if(st.agm56&&st.tab==='week')return agmView56();
 const state=inbox61State(),items=inbox61Items(state.filter),selected=items.find(m=>m.id===st.mailSelected),m=selected||items.find(q=>!q.read)||items.at(-1);
 let h='<div class="inbox61">'+inboxCalendar61()+'<div class="inbox61-head"><b>INBOX</b><span>'+inbox61Items('week').filter(q=>!q.read).length+' unread · '+pending()+' decisions</span><button class="btn sm" data-a="list61" data-x="week">All mail</button></div>';
 if(state.list){h+='<div class="chips">'+[['week','This week'],['decisions','Decisions'],['archive','Archive'],['all','All']].map(([k,n])=>'<button class="chip '+(state.filter===k?'on':'')+'" data-a="list61" data-x="'+k+'">'+n+'</button>').join('')+'</div>'+ (items.length?items.map(q=>desk60Mail(q).replace('data-a="openmail48"','data-a="pick61"')).join(''):'<div class="panel">No messages in this view.</div>');}
 else if(m){st.mailSelected=m.id;m.read=true;const i=items.indexOf(m);h+='<div class="inbox61-pager"><button class="btn sm" data-a="move61" data-x="-1" '+(i===0?'disabled':'')+'>◀ Previous</button><span>'+(i+1)+' / '+items.length+'</span><button class="btn sm" data-a="move61" data-x="1" '+(i===items.length-1?'disabled':'')+'>Next ›</button></div>'+inbox61Article(m);}
 else h+='<div class="quiet61"><div class="quiet61-mark">✉</div><h1>All quiet at the club</h1><p>Your staff are working. Continue to the next development or take the initiative yourself.</p></div>';
 h+=inbox61Fixture()+'<div class="inbox61-shortcuts"><button class="btn sm" data-a="desk61">Club strategy & opportunities ›</button><button class="btn sm" data-a="tab" data-x="club">Departments ›</button></div></div>';return h;
}
ACT.desk61=()=>{sheet('<h1>Chairman’s desk</h1>'+ambitionCard()+opportunities46().slice(0,4).map(opportunityCard46).join('')+active46(null)+'<button class="btn" data-a="close">Back</button>');return 'nr';};

/* V6.2 — portrait inbox. List is home; article is an explicit navigation state. */
function mobile62(){return st.mobile62||(st.mobile62={view:'list',filter:'week',offset:0});}
function items62(filter=mobile62().filter){
 return st.mail.filter(m=>delivered61(m)&&(filter==='archive'?['archived','answered','expired'].includes(m.status):filter==='decisions'?m.status==='open':filter==='unread'?(!m.read&&['open','news'].includes(m.status)):filter==='all'?true:m.status==='open'||m.year===st.year&&m.week===st.week&&!['archived','expired'].includes(m.status))).sort((a,b)=>b.created-a.created||mailDay59(b)-mailDay59(a)||b.id-a.id);
}
function date62(m){return ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'][mailDay59(m)]+' · Week '+m.week+' · '+m.year;}
function row62(m){const p=PEOPLE[m.who]||PEOPLE.meg,open=m.status==='open';return '<button class="mail62 '+(!m.read?'unread':'')+(open?' decision':'')+'" data-a="pick62" data-x="'+m.id+'"><span class="mail62-dot" aria-label="'+(!m.read?'Unread':'Read')+'">'+(!m.read?'●':open?'!':'')+'</span><span class="mail62-face">'+face(p,30)+'</span><span class="mail62-text"><strong>'+esc57a(m.title)+'</strong><small>'+esc57a(p.n)+(open?' · <em>Decision</em>':m.status==='answered'?' · Answered':m.status==='expired'?' · Expired':'')+'</small></span><span class="mail62-arrow">›</span></button>';}
function pick62(id){const m=st.mail.find(q=>q.id===Number(id));if(!m||!delivered61(m))return;const s=mobile62();if(!items62().some(q=>q.id===m.id))s.filter='all';s.view='message';st.mailSelected=m.id;if(s.filter==='unread')s.filter='week';if(!items62().some(q=>q.id===m.id))s.filter='all';m.read=true;st.tab=st.phase==='sun'?'office':'week';st.room=null;window.scrollTo(0,0);}
ACT.pick62=d=>pick62(d.x);
ACT.list62=d=>{const s=mobile62();s.view='list';if(d.x){s.filter=d.x;s.offset=0;}st.tab=st.phase==='sun'?'office':'week';st.room=null;window.scrollTo(0,0);};
ACT.more62=()=>{mobile62().offset+=40;};
ACT.move62=d=>{const a=items62(),i=a.findIndex(m=>m.id===st.mailSelected);if(a[i+Number(d.x)])pick62(a[i+Number(d.x)].id);};
ACT.calendar62=()=>{sheet('<h1>Club calendar</h1>'+inboxCalendar61()+inbox61Fixture()+'<button class="btn" data-a="close">Back</button>');return 'nr';};
ACT.evidence62=d=>{const p=findPlayer35(d.x);if(!p)return 'nr';sheet('<h1>Player evidence</h1>'+playerEvidence591(p)+'<button class="btn" data-a="close">Back to message</button>');return 'nr';};
ACT.watch62=()=>{sheet('<h1>Recruitment watchlist</h1>'+watch581()+'<button class="btn" data-a="close">Back to message</button>');return 'nr';};
function player62(p){
 const h=st.playerHistory[p.n]||{},senior=senior36().some(q=>q.n===p.n),scouted=st.scouting.reports.includes(p)&&!senior,recent=h.recent||[],records=(h.matches591||[]).filter(r=>r.year===st.year),minutes=records.reduce((n,r)=>n+r.minutes,0),goals=records.reduce((n,r)=>n+r.goals,0);
 const metrics=scouted?[['Estimated fee',p.fee==null?'—':money(p.fee)],['Wages / wk',p.wage==null?'—':money(p.wage)],['Confidence',knowledge58(p)+'%']]:[['Recent games',recent.length?recent.filter(Boolean).length+'/'+recent.length:'—'],['Recorded mins',records.length?minutes:'—'],['Morale',h.morale??'—']];
 return '<div class="player62"><button class="player62-name" data-a="player35" data-x="'+esc57a(playerKey(p))+'">'+face({id:p.n,age:p.age,shirt:'#1f7a4a'},40)+'<span class="grow"><strong>'+esc57a(p.n)+'</strong><small>'+esc57a(p.age??'?')+' yrs · '+esc57a(p.pos)+' · '+starsFor58(p.ab,p.pos)+'</small></span><span>›</span></button><div class="stats62">'+metrics.map(([k,v])=>'<div><small>'+esc57a(k)+'</small><b>'+esc57a(v)+'</b></div>').join('')+'</div><button class="link62" data-a="evidence62" data-x="'+esc57a(playerKey(p))+'">Match record & context ›</button></div>';
}
function article62(m){
 const prospect=scoutProspect64(m);if(prospect)return scoutArticle64(m,prospect);
 const p=PEOPLE[m.who]||PEOPLE.meg,open=m.status==='open',ps=playerMail591(m),thread=thread61(m);
 let h='<article class="article62"><div class="meta62"><span class="'+(open?'warn':'')+'">'+(open?'DECISION':m.thread61?.length?'FOLLOW-UP':m.status==='news'?'NEWS':m.status.toUpperCase())+'</span><span>'+esc57a(m.department&&ROOMS[m.department]?ROOMS[m.department].n:p.role)+'</span></div><h1>'+esc57a(m.title)+'</h1><div class="sender62">'+face(p,32)+'<div><b>'+esc57a(p.n)+'</b><small>'+esc57a(date62(m))+'</small></div></div><p class="copy62">'+esc57a(m.body)+'</p>';
 if(ps.length)h+=ps.slice(0,2).map(player62).join('')+(ps.length>2?'<details class="more62"><summary>Other players ('+(ps.length-2)+')</summary>'+ps.slice(2).map(player62).join('')+'</details>':'');
 if(m.report58){const r=m.report58;h+='<div class="facts62">'+r.metrics.slice(0,4).map(([k,v])=>'<div><small>'+esc57a(k)+'</small><b>'+esc57a(v)+'</b></div>').join('')+'</div>';if(r.metrics.length>4)h+='<details class="more62"><summary>More report details</summary><div class="facts62">'+r.metrics.slice(4).map(([k,v])=>'<div><small>'+esc57a(k)+'</small><b>'+esc57a(v)+'</b></div>').join('')+'</div></details>';h+=r.links.map(l=>'<button class="link62" data-a="'+l.a+'" data-x="'+esc57a(l.x||'')+'" data-y="'+esc57a(l.y||'')+'">'+esc57a(l.label)+' ›</button>').join('');}
 if(open)h+='<div class="response-title62">YOUR RESPONSE <small>Due W'+((m.due-1)%31+1)+'</small></div>'+m.opts.map(([id,label])=>'<button class="answer62" data-a="mailreply" data-x="'+m.id+'" data-y="'+esc57a(id)+'">'+esc57a(label)+' <span>›</span></button>').join('');
 if(m.outcome)h+='<div class="event61-result"><b>Outcome</b><p>'+esc57a(m.outcome)+'</p></div>';
 if(m.department==='rec'&&/^(Scouting:|Recruitment:)/.test(m.title))h+='<button class="link62" data-a="watch62">Recruitment watchlist ('+st.scouting.reports.filter(q=>q.status==='observed').length+') ›</button>';
 if(thread.length)h+='<details class="more62"><summary>Previous developments ('+thread.length+')</summary>'+thread.map(q=>'<button class="link62" data-a="openmail48" data-x="'+q.id+'">W'+q.week+' · '+esc57a(q.title)+' ›</button>').join('')+'</details>';
 if(m.department&&ROOMS[m.department])h+='<button class="link62" data-a="goto56" data-x="'+m.department+'" data-y="overview">Visit '+esc57a(ROOMS[m.department].n)+' ›</button>';
 return h+'</article>';
}
function inbox62(){
 if(st.agm56&&st.tab==='week')return agmView56();
 const s=mobile62(),a=items62(),m=st.mail.find(q=>q.id===st.mailSelected&&delivered61(q));
 if(s.view==='message'&&m)return '<div class="inbox62"><div class="readerhead62"><button data-a="list62">‹ Inbox</button><span>'+Math.max(1,a.indexOf(m)+1)+' / '+a.length+'</span><button data-a="calendar62">Calendar</button></div>'+article62(m)+'</div>';
 const counts=[['week','This week',items62('week').length],['unread','Unread',items62('unread').length],['decisions','Decisions',items62('decisions').length],['all','All',null],['archive','Archive',null]];
 let h='<div class="inbox62"><div class="inboxhead62"><h1>Inbox</h1><button class="calendarbtn62" data-a="calendar62">▦ Calendar</button></div><div class="filters62">'+counts.map(([k,n,c])=>'<button class="'+(s.filter===k?'on':'')+'" data-a="list62" data-x="'+k+'">'+n+(c==null?'':' '+c)+'</button>').join('')+'</div>';
 let last='';for(const q of a.slice(0,40+s.offset)){const group=date62(q);if(group!==last){h+='<div class="date62">'+esc57a(group)+'</div>';last=group;}h+=row62(q);}
 if(a.length>40+s.offset)h+='<button class="link62" data-a="more62">Older messages ›</button>';
 if(!a.length)h+='<div class="empty62"><b>You’re up to date</b><p>Continue to the next club event.</p></div>';
 return h+'</div>';
}

/* V6.2.1: the Gazette is a Sunday inbox entry, not a replacement for the inbox. */
function gazette63(){const L=st.last;if(st.phase!=='sun'||!L)return null;return {id:'gazette63',title:'The Northmarch Gazette · '+L.us+'–'+L.them+' vs '+L.o.name,who:'meg',year:st.year,week:st.week,created:clock(),status:'news',read:st.gazetteRead63===clock(),kind:'gazette63'};}
function gazetteRow63(m){return '<button class="mail62 '+(m.read?'':'unread')+'" data-a="gazette63"><span class="mail62-dot">'+(m.read?'':'●')+'</span><span class="gazette-icon63">▤</span><span class="mail62-text"><strong>'+esc57a(m.title)+'</strong><small>Sunday edition · Match & club finances</small></span><span class="mail62-arrow">›</span></button>';}
ACT.gazette63=()=>{if(!gazette63())return;mobile62().view='gazette';st.gazetteRead63=clock();st.tab='week';st.room=null;window.scrollTo(0,0);};
function gazetteArticle63(){const L=st.last,l=st.clubLedger.find(q=>q.year===st.year&&q.week===st.week),a=integrity53().entries.find(q=>q.year===st.year&&q.week===st.week),news=st.mail.filter(m=>m.year===st.year&&m.week===st.week&&m.status==='news'&&material61(m)).slice(0,3);return '<div class="inbox62"><div class="readerhead62"><button data-a="list62">‹ Inbox</button><span>Sunday edition</span></div><div class="paper gazette63"><div class="mast"><b>The Northmarch Gazette</b><span>WK '+st.week+' · '+st.year+'</span></div><h1>'+esc57a(L.res==='W'?'TOWN TAKE THE POINTS':L.res==='L'?'DEFEAT FOR TOWN':'POINTS SHARED')+'</h1><div class="score63"><div>'+badge(ME,38)+'<b>'+esc57a(ME.name)+'</b></div><strong>'+L.us+'–'+L.them+'</strong><div>'+badge(L.o,38)+'<b>'+esc57a(L.o.name)+'</b></div></div><p>'+esc57a(L.home?'At Mill Lane':'Away')+' · '+esc57a(ord(posOf('LHA')))+' in '+esc57a(division())+'</p>'+(L.scorers?.length?'<p><b>Town scorers:</b> '+esc57a(L.scorers.join(', '))+'</p>':'')+(L.ht?'<p class="small"><b>Around the ground:</b> '+esc57a(L.ht)+'</p>':'')+'</div>'+(news.length?'<h2>CLUB HEADLINES</h2>'+news.map(row62).join(''):'')+'<h2>FINANCE</h2><div class="facts62"><div><small>Gate receipts</small><b>'+(l?.gate!=null?money(l.gate):'Not recorded')+'</b></div><div><small>Match cash movement</small><b>'+(l?.delta!=null?money(l.delta):'Not recorded')+'</b></div><div><small>Club cash</small><b>'+money(st.cash)+'</b></div>'+(a?'<div><small>Week net</small><b>'+money(a.closing-a.opening)+'</b></div>':'')+'</div><button class="link62" data-a="table59">League table ›</button></div>';}
function inbox63(){if(st.agm56&&st.tab==='week')return agmView56();const g=gazette63(),s=mobile62();if(s.view==='gazette'&&g)return gazetteArticle63();const h=inbox62();if(!g||s.view==='message'||!['week','all','unread'].includes(s.filter)||s.filter==='unread'&&g.read)return h;const marker='</div>';const i=h.indexOf(marker,h.indexOf('class="filters62"'));if(i<0)return h;const j=i+marker.length;return h.slice(0,j)+'<div class="date62">Sunday · Week '+st.week+' · '+st.year+'</div>'+gazetteRow63(g)+h.slice(j).replace(/<div class="empty62">[\s\S]*?<\/div>/,'');}

/* V6.2.2 — recruitment mail is an opportunity, not a navigation directory. */
function scoutProspect64(m){if(m.department!=='rec'||m.status==='open'||!/^Scouting: /.test(m.title))return null;return st.scouting.reports.find(p=>p.n===m.title.slice(10));}
function scoutArticle64(m,p){
 const who=PEOPLE[m.who]||PEOPLE.meg,known=knowledge58(p),best=bestAt58(p.pos,p),fee=p.fee,wage=p.wage,finance=fee!=null&&wage!=null?finance39(fee,wage):null,active=p.status==='observed',pos=({GK:'Goalkeeper',DF:'Defender',MF:'Midfielder',FW:'Forward'})[p.pos]||p.pos,id=esc57a(playerKey(p)),observations=p.observations||[],thread=thread61(m);
 const assessment=best?(p.ab>=best.ab+1?'Could improve our starting side':p.ab>=best.ab-3?'Possible competition for places':'Unlikely to improve our strongest XI'):'No senior player in this position';
 const next=!active?'This prospect is no longer on the active watchlist.':p.priority581?'A follow-up is queued for the next available scouting visit.':known<75?'More observations would reduce uncertainty before any signing decision.':'Recruitment can assess this player against squad needs and delegated limits.';
 return '<article class="article62 scout64"><div class="meta62"><span>SCOUT REPORT</span><span>'+esc57a(who.n)+'</span></div><h1>'+esc57a(p.n)+'</h1><button class="scout64-profile" data-a="player35" data-x="'+id+'">'+face({id:p.n,age:p.age,shirt:'#1f7a4a'},44)+'<span class="grow"><b>'+esc57a(p.age??'?')+' yrs · '+esc57a(pos)+'</b><small>'+esc57a(p.club||'Club unknown')+'</small></span><span>Profile ›</span></button><div class="scout64-verdict"><b>'+esc57a(assessment)+'</b><small>Current scout estimate · '+known+'% confidence</small></div><div class="scout64-compare"><div><small>Prospect</small><b>'+starsFor58(p.ab,p.pos)+'</b></div><div><small>'+esc57a(best?.n||'Best in position')+'</small><b>'+(best?starsFor58(best.ab,best.pos):'—')+'</b></div></div><div class="scout64-money"><div><small>Estimated fee</small><b>'+ (fee==null?'—':money(fee))+'</b></div><div><small>Weekly wages</small><b>'+(wage==null?'—':money(wage))+'</b></div><div><small>Finance</small><b class="'+(finance?.ok?'good':'warn')+'">'+(finance?finance.ok?'Within limits':'Outside limits':'Unknown')+'</b></div></div><p class="scout64-next">'+esc57a(next)+'</p>'+(active?'<div class="response-title62">OPTIONAL INSTRUCTION</div><button class="answer62 scout64-primary" data-a="priority581" data-x="'+id+'">'+(p.priority581?'Cancel priority scouting':'Prioritise another scouting visit')+'<span>›</span></button><button class="scout64-dismiss" data-a="dismiss581" data-x="'+id+'">Remove from watchlist</button><small class="scout64-autonomy">Or continue: recruitment retains its standing mandate. No signing authorised.</small>':'')+'<details class="more62"><summary>Scouting history & details</summary><p class="small">'+observations.length+' recorded observations. Current estimates may differ from the original report.</p><p class="copy62">'+esc57a(m.body)+'</p>'+observations.slice(-4).reverse().map(o=>'<div class="mv-row">W'+o.week+' · '+o.year+'<b>'+o.confidence+'% confidence</b></div>').join('')+thread.map(q=>'<button class="link62" data-a="openmail48" data-x="'+q.id+'">W'+q.week+' · '+esc57a(q.title)+' ›</button>').join('')+'</details></article>';
}
