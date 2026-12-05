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
function ownerHTML(k){
 const o=OWNER[k],p=PEOPLE[o.who],done=st.cleared['o_'+k+st.week];
 return `<div class="card"><div class="who">${face(p,40)}<div class="grow"><b>${p.n}</b><div class="dim small">${p.role}</div></div></div><div class="ask">${o.title}</div><div class="small dim">${o.why}</div>${done?`<div class="res">✔ ${done}</div>`:`<div class="btns">${o.opts.map((x,i)=>`<button class="btn sm ${i?'':'pri'}" data-a="own" data-x="${k}" data-y="${i}">${x[0]}</button>`).join('')}</div>`}</div>`;
}
function ambitionSteps(){
 const fac=st.facility==='open'?'Youth facility open':st.facility==='building'?`Youth facility: building, ${st.facilityWeeks} wk left`:st.bank==='asked'?'Youth facility: the bank has made an offer':st.bank==='board'?'Youth facility: board votes Wednesday':'Youth facility (£18k): you need to find the money';
 return [
  [true,'Academy department set up',null],
  [true,'Head of Academy: Lars Hill',null],
  [st.facility!=='none',fac,st.facility==='none'&&st.bank==='none'?['fin','Bank, own money or sponsor']:null],
  [st.clarkeGames>=5,`Peter Clarke: ${Math.min(5,st.clarkeGames)}/5 first-team games`,st.clarkeGames<5&&!st.clarkeStarts?['first','Who picks the team, and to what end?']:null],
  [st.grads-1+(st.clarkeGames>=5?1:0)>=3,`Graduates with 5+ games: ${st.grads-1+(st.clarkeGames>=5?1:0)}/3`,st.facility==='open'?null:['acad','Needs the facility']]
 ];
}
function ambitionCard__v0(){
 const s=ambitionSteps(),n=s.filter(x=>x[0]).length;
 return `<div class="panel"><div class="row"><div class="grow"><b style="font-size:17px">Build an academy club</b><div class="dim small">Three-year plan · this season: three graduates become regulars</div></div><b class="warn">${n}/${s.length}</b></div><div class="bar"><b style="width:${n/s.length*100}%"></b></div>
 <ul class="path">${s.map(([ok,t,lv])=>`<li><span class="chk ${ok?'on':lv?'block':''}">${ok?'✔':''}</span><span class="grow">${t}${lv?`<br><button class="lnk" data-a="room" data-x="${lv[0]}">${lv[1]} ›</button>`:''}</span></li>`).join('')}</ul></div>`;
}
function movesHTML(){
 const m=[];
 if(st.bank==='asked')m.push(['Loan for the youth facility','The bank has answered: see above.']);
 if(st.bank==='board')m.push(['Loan for the youth facility','Board votes Wednesday.'+(st.cyrilTalked?' Cyril has heard you out.':' Cyril is against.')]);
 if(st.facility==='building')m.push(['Youth facility',`Under construction: ${st.facilityWeeks} weeks left.`]);
 if(st.frank==='trial')m.push(['Frank\'s trial','Lars is judging him like any other boy.']);
 const ideas=[['fin','Fund the youth facility'],['first','Change what the first team is for'],['rec','Appoint a Director of Football'],['town','Make your case to the town']].filter(([k])=>!(k==='fin'&&st.facility!=='none'));
 return `${m.length?`<div class="panel">${m.map(([a,b])=>`<div class="mv-row"><b>${a}</b><span class="dim small">${b}</span></div>`).join('')}</div>`:''}<div class="chips">${ideas.map(([k,l])=>`<button class="chip" data-a="${k==='town'?'tab':'room'}" data-x="${k}">${l} ›</button>`).join('')}</div>`;
}
function vWeek__v0(){
 let h=heroCard();
 if(st.owner.length)h+=`<h2>FOR YOU <span>only the owner can decide this</span></h2>`+st.owner.map(ownerHTML).join('');
 h+=`<h2>THIS WEEK AT THE CLUB <span>what your people did</span></h2>`+st.log.map(logHTML).join('');
 h+=`<h2>YOUR AMBITION <span>1992–1995</span></h2>`+ambitionCard();
 h+=`<h2>YOUR MOVES <span>you start these</span></h2>`+movesHTML();
 h+=`<h2>PEOPLE</h2><div class="people">${[st.manager==='lars'?'ann':st.manager,'lars','meg','nicola','cyril','laura'].map(pCard).join('')}</div>`;
 h+=`<p class="proto">Prototype V4.4.1 · Time & Leadership · local save · tap Notes for the design reasoning</p>`;
 return h;
}
function pCard(id){const p=PEOPLE[id];return `<button class="pp" data-a="person" data-x="${id}">${face(p,38)}<div><b>${p.n.split(' ')[0]}</b></div><small>${p.role}</small><div class="rel"><b style="width:${p.rel}%;background:${p.rel<40?'var(--bad)':p.rel<60?'var(--warn)':'var(--good)'}"></b></div></button>`;}
function vWeek__v1(){return vWeek__v0().replace(ambitionCard(),'<div class="panel"><b>'+PLANS[st.plan][0]+'</b><div class="small dim">'+PLANS[st.plan][1]+' · '+(planMet()?'On track':'Work in progress')+'</div><div class="chips">'+Object.entries(PLANS).map(([id,p])=>'<button class="chip '+(id===st.plan?'on':'')+'" data-a="planv2" data-x="'+id+'">'+p[0]+'</button>').join('')+'</div></div>'+ (st.plan==='academy'?ambitionCard():''));}
function vWeek__v2(){let h=vWeek__v1();const lead='<button class="mailbanner" data-a="inbox"><span>'+icon('mail',22)+' <b>Chairman’s Inbox</b><small>'+pending()+' decisions · '+unread()+' unread</small></span><b>›</b></button>';return lead+h.replace(/<h2>FOR YOU <span>only the owner can decide this<\/span><\/h2>[\s\S]*?(?=<h2>THIS WEEK)/,'');}
function vWeek__v3(){let h=vWeek__v2();if(st.weekEffects.length)h=h.replace('<h2>THIS WEEK','<h2>DEVELOPMENTS</h2>'+st.weekEffects.map(x=>'<div class="panel"><b>'+x.title+'</b><div class="small dim">'+x.detail+'</div></div>').join('')+'<h2>THIS WEEK');return h;}
function vWeek__v4(){
 const h=vWeek__v3();let a=h.indexOf('<h2>THIS WEEK AT THE CLUB'),b=h.indexOf('<h2>YOUR AMBITION',a);if(a<0||b<0)return h;
 const meaningful=st.log.filter(e=>!/picked Ray Hargreaves|picked Peter Clarke|Named Peter Clarke|Gave Peter Clarke|Closed the weekly books|coached the registered|Volunteer coaches are running|Scouted candidates under|Contacted local businesses|Ran recovery sessions|Inspected ground/i.test(e.did));
 const shown=st.weekExpanded?st.log:meaningful.slice(0,3);const rest=st.log.length-shown.length;
 const summary='<h2>CLUB THIS WEEK</h2><div class="panel"><div class="row"><div class="grow"><b>'+ord(posOf('LHA'))+' · '+division()+'</b><div class="small dim">Expected weekly cash movement</div></div><b class="'+(forecast38()<0?'bad':'good')+'">'+money(forecast38())+'</b></div><div class="quick38"><button class="btn sm" data-a="room" data-x="first">First team</button><button class="btn sm" data-a="room" data-x="acad">Academy</button><button class="btn sm" data-a="room" data-x="rec">Recruitment</button><button class="btn sm" data-a="room" data-x="fin">Finance</button></div></div>'+shown.map(logHTML).join('')+(rest||st.weekExpanded?'<button class="btn sm" data-a="expandlog38" style="width:100%">'+(st.weekExpanded?'Show highlights only':'View all '+st.log.length+' staff updates')+'</button>':'');
 return h.slice(0,a)+summary+h.slice(b);
}
ACT.expandlog38=()=>{st.weekExpanded=!st.weekExpanded;};
function opCard41(k){const o=init41();return '<h2>OPERATING RESOURCES</h2><div class="panel"><div class="row"><span class="grow">Weekly allowance</span><b>'+money(o.budgets[k])+'</b></div><div class="chips">'+[4,12,24,48].map(n=>'<button class="chip '+(o.budgets[k]===n?'on':'')+'" data-a="opbudget41" data-x="'+k+'" data-y="'+n+'">'+money(n)+'</button>').join('')+'</div><div class="small dim">Spent this week '+money(o.weekSpend[k])+' · season '+money(o.spent[k])+'. Unused allowance is not deducted.</div></div>';}
function vWeek__v5(){let h=vWeek__v4(),i=h.indexOf('<h2>YOUR MOVES');const body=diary45()+initiativeCards44();return i>=0?h.slice(0,i)+body+h.slice(i):h+body;}
function active46(room){const a=initiatives44().active.filter(x=>!room||INIT44[x.key].room===room);return a.length?'<h2>WORK YOU STARTED</h2><div class="panel">'+a.map(x=>'<div class="mv-row"><div class="grow"><b>'+INIT44[x.key].title+'</b><div class="small dim">'+x.done+'/'+INIT44[x.key].duration+' weeks'+(x.delays?' · '+x.delays+' delayed':'')+'</div></div><button class="btn sm" data-a="room" data-x="'+INIT44[x.key].room+'">View</button></div>').join('')+'</div>':'';}
function opportunityCard46(q){return '<div class="panel chance46"><div class="small dim">'+q.why.toUpperCase()+'</div><b>'+q.title+'</b><div class="small">'+q.body+'</div><button class="btn sm" data-a="preview44" data-x="'+q.key+'">Discuss ›</button></div>';}
function dashboard46(){const h=heroCard().replace(/<div class="stakes">[\s\S]*?<\/div><\/div>$/,'</div>');let out=h+'<div class="metrics46"><div><small>LEAGUE</small><b>'+ord(posOf('LHA'))+'</b></div><div><small>CASH</small><b>'+money(st.cash)+'</b></div><div><small>SUPPORTERS</small><b>'+st.supporterBase+'</b></div></div>';
 if(pending())out+='<button class="btn pri" style="width:100%;margin:8px 0" data-a="tab" data-x="office">'+pending()+' decisions await you ›</button>';
 const opps=opportunities46().slice(0,3);if(opps.length)out+='<h2>OPPORTUNITIES</h2>'+opps.map(opportunityCard46).join('');
 out+=active46(null)+'<h2>YOUR CLUB</h2><div class="rooms">'+Object.keys(ROOMS).map(k=>'<button class="room" data-a="room" data-x="'+k+'"><span class="dot '+roomStatus(k)[0]+'"></span><span><b>'+ROOMS[k].n+'</b><small>'+roomStatus(k)[1]+'</small></span></button>').join('')+'</div>';
 out+='<h2>YOUR DIRECTION</h2>'+ambitionCard()+'<div class="btns"><button class="btn sm" data-a="diary45">Meet people</button><button class="btn sm" data-a="tab" data-x="fam">Family</button><button class="btn sm" data-a="tab" data-x="town">Town</button></div><p class="proto">Prototype V4.5 · Gameplay Reset</p>';return out;}
function hub47(){
 const f=nextFix(),o=oppOf(f),home=f[2]==='H',opps=opportunities46().slice(0,3),a=initiatives44();
 let h='<div class="desk47"><div class="deskhead47"><span>CHAIRMAN’S DESK</span><span>W'+st.week+' · '+st.year+'</span></div><div class="deskmetrics47"><div><small>LEAGUE</small><strong>'+ord(posOf('LHA'))+'</strong><small>'+division()+'</small></div><div><small>CLUB CASH</small><strong>'+money(st.cash)+'</strong><small>'+money(forecast38())+'/wk forecast</small></div><div><small>SUPPORTERS</small><strong>'+st.supporterBase+'</strong><small>'+attendance()+' gate forecast</small></div></div></div>';
 h+='<div class="fixture47"><span>'+badge(home?ME:o,32)+'</span><div><small>NEXT MATCH · '+(home?'HOME':'AWAY')+'</small><b>'+o.name+'</b></div>'+badge(home?o:ME,32)+'</div>';
 if(pending())h+='<button class="mailbanner" data-a="tab" data-x="office"><span><b>'+pending()+' decisions need you</b><small>Chairman’s inbox</small></span>›</button>';
 if(opps.length)h+='<h2>OPPORTUNITIES <span>'+opps.length+' available</span></h2>'+opps.map(opportunityCard46).join('');
 if(a.active.length)h+=active46(null);
 h+='<h2>YOUR CLUB <span>Choose a department</span></h2><div class="rooms">'+Object.keys(ROOMS).map(compactRoom47).join('')+'</div>';
 h+='<h2>YOUR DIRECTION</h2><details class="fold47"><summary>Club ambition and milestones</summary>'+ambitionCard()+'</details><div class="quick47"><button class="btn" data-a="diary45">Meet people</button><button class="btn" data-a="tab" data-x="town">Town</button><button class="btn" data-a="tab" data-x="fam">Family</button></div>';return h;
}
function stakeLine48__v0(){const f=nextFix();if(!f||f[1]==='CUP')return f&&f[1]==='CUP'?'Cup tie: lose and we are out':'';const S=sortTab(TAB),me=S.find(t=>t.id==='LHA'),cur=S.indexOf(me)+1,p=pts(me);
 const up=S.filter(t=>t.id!=='LHA'&&(pts(t)>p+3||(pts(t)===p+3&&(t.gf-t.ga)>(me.gf-me.ga)))).length+1;const down=S.filter(t=>t.id!=='LHA'&&pts(t)>=p).length+1;
 if(up<cur)return 'A win could lift us to '+ord(up);if(down>cur)return 'A defeat could drop us to '+ord(Math.min(S.length,down+1));return 'Three points keep us '+ord(cur);}
function heroCard__v1(){const s=stakeLine48();let h=heroCard__v0();if(!s)return h;h=h.replace('<span class="stake ">Chance to strengthen our league position</span>','');return h.replace('<div class="stakes">','<div class="stakes"><span class="stake big48">'+s+'</span>');}
function forYou48__v0(){const open=st.mail.filter(m=>m.status==='open');if(!open.length)return '';
 return '<h2>FOR YOU <span>only the owner can decide this</span></h2>'+open.map(m=>{const p=PEOPLE[m.who]||PEOPLE.meg;return '<button class="foryou48" data-a="openmail48" data-x="'+m.id+'">'+face(p,38)+'<span class="grow"><b>'+m.title+'</b><small>'+p.n+' · '+p.role+'</small></span><span class="arrow47">›</span></button>';}).join('');}
function slipped48(){const t=time45(),out=[];for(const [k,n] of Object.entries(t.deferred||{}))if(n>0&&ROOMS[k]){const id=roomHead(k),p=PEOPLE[id];if(p)out.push({who:id,did:ROOMS[k].n+': '+n+(n>1?' jobs':' job')+' slipped this week.',say:'Not enough hands to do everything. More people would help.',tag:'people',lever:[k,'Staff & structure']});}return out;}
function feed48__v0(){const all=st.log.filter(e=>PEOPLE[e.who]),key=all.filter(e=>!ROUTINE48.test(e.did)),extra=slipped48(),shown=st.weekExpanded?all.concat(extra):key.concat(extra).slice(0,4),rest=all.length+extra.length-shown.length;
 if(!shown.length)return '<h2>THIS WEEK AT THE CLUB <span>what your people did</span></h2><div class="panel small dim">A quiet week. Everyone is doing their routine work.</div>';
 return '<h2>THIS WEEK AT THE CLUB <span>what your people did</span></h2>'+shown.map(logHTML).join('')+(rest>0||st.weekExpanded?'<button class="btn sm" data-a="expandlog38" style="width:100%">'+(st.weekExpanded?'Highlights only':'All '+(all.length+extra.length)+' staff updates')+'</button>':'');}
function moves48(){const opps=opportunities46().slice(0,2);let h='<h2>YOUR MOVES <span>you start these</span></h2>'+active46(null).replace('<h2>WORK YOU STARTED</h2>','');
 if(opps.length)h+=opps.map(opportunityCard46).join('');return h+movesHTML();}
function vWeek__v6(){return heroCard()+forYou48()+feed48()+'<h2>YOUR AMBITION <span>'+st.year+'–'+(st.year+3)+'</span></h2>'+ambitionCard()+moves48()+people48()+'<p class="proto">Prototype V5.3 · Integrity & Living Week</p>';}
function feed48__v1(){const a=leadership51(),items=a.highlights.map(id=>st.mail.find(m=>m.id===id)).filter(m=>m&&m.year===st.year&&m.week===st.week);let h=items.length?'<h2>FROM YOUR DEPARTMENTS</h2>'+items.map(m=>{const p=PEOPLE[m.who]||PEOPLE.meg;return '<div class="log"><div class="who">'+face(p,36)+'<div class="grow"><b>'+p.n+'</b><div class="did">'+m.title+'</div><div class="small dim">'+m.body+'</div><button class="lnk" data-a="room" data-x="'+m.department+'">'+ROOMS[m.department].n+' ›</button></div></div></div>';}).join(''):'';return h+feed48__v0();}
function forYou48__v1(){const h=forYou48__v0();return h.replace('only the owner can decide this','Direction, resources & relationships');}
function feed48__v2(){const a=leadership51(),items=a.highlights.map(id=>st.mail.find(m=>m.id===id)).filter(m=>m&&m.year===st.year&&m.week===st.week),shown=st.weekExpanded?items:items.slice(0,4);let h='<h2>CLUB UPDATES <span>'+items.length+' from your departments</span></h2>';
 h+=shown.map(m=>{const p=PEOPLE[m.who]||PEOPLE.meg;return '<button class="foryou48 update52" data-a="openmail48" data-x="'+m.id+'">'+face(p,34)+'<span class="grow"><small>'+p.n+' · '+ROOMS[m.department].n+'</small><b>'+m.title+'</b></span>›</button>';}).join('');
 if(items.length>4)h+='<button class="btn sm" data-a="expandlog38">'+(st.weekExpanded?'Show fewer':'All '+items.length+' updates')+'</button>';
 const meaningful=st.log.filter(e=>PEOPLE[e.who]&&!ROUTINE48.test(e.did)&&!/Picked Ray Hargreaves|Picked Peter Clarke|Named Peter Clarke|Gave Peter Clarke/i.test(e.did));if(meaningful.length)h+='<h2>AROUND THE CLUB</h2>'+meaningful.slice(0,st.weekExpanded?meaningful.length:2).map(logHTML).join('');
 return h;}
function heroCard__v2(){return heroCard__v1().replace(/<span[^>]*>[^<>]*(?:Clarke pathway:|Without Briggs)[^<>]*<\/span>/g,'');}
function liveWeek54(){const open=st.mail.filter(m=>m.status==='open'),today=st.mail.filter(m=>m.year===st.year&&m.week===st.week&&m.status==='news'),ongoing=Object.values(matters54()).filter(q=>q.stage==='monitoring');const recent=st.form.slice(-3);let headline=open.length?open[0].title:today.length?today[0].title:recent.length===3&&recent.every(x=>x.res==='W')?'Momentum at Mill Lane': 'Preparing for '+oppOf(nextFix()).name;
 return '<div class="panel"><div class="small dim">WEEK '+st.week+' · '+st.year+'</div><h1 style="font-size:22px;margin:4px 0">'+headline+'</h1><div class="small dim">'+open.length+' decisions · '+today.length+' new reports · '+ongoing.length+' matters being followed</div></div>'+heroCard()+forYou48()+feed48()+(ongoing.length?'<h2>WHAT HAPPENS NEXT</h2><div class="panel">'+ongoing.slice(0,3).map(q=>'<div class="mv-row"><b>'+q.title+'</b><small class="dim">Review in '+Math.max(0,q.due-clock())+' weeks</small></div>').join('')+'</div>':'')+'<h2>YOUR AMBITION</h2>'+ambitionCard()+'<h2>LEAD YOUR CLUB</h2><div class="quick47"><button class="btn" data-a="room" data-x="first">Football</button><button class="btn" data-a="tab" data-x="club">Departments</button><button class="btn" data-a="room" data-x="fin">Finance</button></div>'+people48()+'<p class="proto">Prototype V5.4 · Living Week</p>';
}
function vWeek__v7(){let h=liveWeek54();const a=initiatives44().active,opps=opportunities46().slice(0,2);const section='<h2>YOUR ACTIVE WORK</h2>'+active46(null).replace('<h2>WORK YOU STARTED</h2>','')+(opps.length?opps.map(opportunityCard46).join(''):'');return h.replace('<h2>LEAD YOUR CLUB</h2>',section+'<h2>LEAD YOUR CLUB</h2>').replace('Prototype V5.4 · Living Week','Prototype V5.6 · A season with an ending');}
function vWeek__v8(){if(st.agm56)return agmView56();return vWeek__v7().replace('<h2>YOUR ACTIVE WORK</h2><h2>','<h2>');}
function stakeLine48__v1(){const me=TAB.find(t=>t.id==='LHA');if(me&&me.w+me.d+me.l===0&&nextFix()?.[1]!=='CUP')return 'First match of the season';return stakeLine48__v0();}
// One ambition: the card follows the club's chosen plan, with real progress and a route for each step.
function ambitionCard__v1(){if(st.plan==='academy')return ambitionCard__v0();const x=support43(),pos=posOf('LHA'),P=PLANS[st.plan]||PLANS.balanced;let s=[];
 const played=(TAB.find(t=>t.id==='LHA')||{w:0,d:0,l:0});const started=played.w+played.d+played.l>0;if(st.plan==='promotion')s=[[started&&pos<=2,'League position: '+ord(pos)+' (top two go up)',pos>2?['first','First team: mandate or manager']:null],[st.mandate.first==='Win now','First-team mandate: Win now',st.mandate.first!=='Win now'?['first','Set the mandate']:null],[!!st.staff.rec,'A paid recruitment lead',!st.staff.rec?['rec','Recruitment']:null],[st.cash>=reserve(),'Cash above the safety reserve',st.cash<reserve()?['fin','Finance']:null]];
 if(st.plan==='community')s=[[st.fans>=80,'Supporter confidence: '+st.fans+'/80%',st.fans<80?['comm','Community']:null],[x.volunteers>=18,'Volunteers: '+x.volunteers+'/18',x.volunteers<18?['comm','Recruit through partners']:null],[st.supporterBase>=600,'Regular supporters: '+st.supporterBase+'/600',st.supporterBase<600?['ops','Grounds & capacity']:null],[!!st.staff.comm,'A paid community lead',!st.staff.comm?['comm','Community']:null]];
 if(st.plan==='balanced')s=[[st.cash>st.seasonStartCash,'Cash vs start of season: '+money(st.cash-st.seasonStartCash),st.cash<=st.seasonStartCash?['fin','Finance']:null],[forecast38()>=0,'Weekly forecast: '+money(forecast38())+'/wk',forecast38()<0?['fin','Budgets']:null],[st.cash>=reserve(),'Cash above the safety reserve',null],[st.sponsorWeeks>0,'A shirt sponsor in place',st.sponsorWeeks>0?null:['com','Commercial']]];
 const n=s.filter(q=>q[0]).length;return '<div class="panel"><div class="row"><div class="grow"><b style="font-size:17px">'+P[0]+'</b><div class="dim small">Chosen at the AGM · this season: '+P[1].toLowerCase()+'</div></div><b class="warn">'+n+'/'+s.length+'</b></div><div class="bar"><b style="width:'+n/s.length*100+'%"></b></div><ul class="path">'+s.map(([ok,t,lv])=>'<li><span class="chk '+(ok?'on':lv?'block':'')+'">'+(ok?'✔':'')+'</span><span class="grow">'+t+(lv?'<br><button class="lnk" data-a="goto56" data-x="'+lv[0]+'" data-y="'+(lv[0]==='fin'||/mandate/i.test(lv[1])?'policy':lv[0]==='rec'||lv[0]==='comm'&&/lead/i.test(t)?'people':'overview')+'">'+lv[1]+' ›</button>':'')+'</span></li>').join('')+'</ul></div>';}
function feed48__v3(){const a=leadership51(),keep=a.highlights;a.highlights=keep.filter(id=>{const m=st.mail.find(x=>x.id===id);return !m||!NOISE56.test(m.title);});try{return feed48__v2().replace(/<h2>CLUB UPDATES <span>0 from your departments<\/span><\/h2>/,'');}finally{a.highlights=keep;}}
// V5.6b: ambition steps read real state and every link lands where the action is.
ACT.goto56=d=>{if(!ROOMS[d.x])return;st.focus56=d.z||null;st.tab='club';st.room=d.x;st.detail46=null;(st.deptTabs48||(st.deptTabs48={}))[d.x]=d.y||'overview';window.scrollTo(0,0);};
ambitionSteps=function(){const head=PEOPLE[roomHead('acad')],regs=academyRegulars56(),ready=regs.filter(x=>x.apps>=5).length,close=regs.filter(x=>x.apps<5).sort((a,b)=>b.apps-a.apps)[0];
 const fac=st.facility==='open'?'Academy centre open: twice the coaching':st.facility==='building'?'Youth facility: building, '+st.facilityWeeks+' wk left':st.bank==='asked'?'Youth facility: the bank has made an offer':st.bank==='board'?'Youth facility: the board votes on your loan':'Academy centre (£18k): twice the coaching, more matches';
 return [[!!head,'Head of Academy: '+(head?head.n:'vacant'),head?null:['acad','people','Appoint one']],
  [st.facility!=='none',fac,st.facility==='none'&&st.bank==='none'?['acad','overview','Build it: bank loan or your own money']:st.bank==='asked'?['office','','Answer the bank']:null],
  [regs.length>=3,'Academy players in the senior squad: '+regs.length+'/3',regs.length<3?['acad','work','Youth teams & promotions']:null],
  [ready>=3,'Academy players with 5+ senior games: '+ready+'/3'+(close?' · next: '+close.n+' '+close.apps+'/5':''),ready<3?['first','policy','First team: mandate or manager']:null]];};
function ambitionCard__v2(){if(st.plan!=='academy')return ambitionCard__v1();const s=ambitionSteps(),n=s.filter(x=>x[0]).length;
 return '<div class="panel"><div class="row"><div class="grow"><b style="font-size:17px">Build an academy club</b><div class="dim small">This season: three academy players become regulars</div></div><b class="warn">'+n+'/'+s.length+'</b></div><div class="bar"><b style="width:'+n/s.length*100+'%"></b></div><ul class="path">'+s.map(([ok,t,lv])=>'<li><span class="chk '+(ok?'on':lv?'block':'')+'">'+(ok?'✔':'')+'</span><span class="grow">'+t+(lv?'<br><button class="lnk" '+(lv[0]==='office'?'data-a="tab" data-x="office"':'data-a="goto56" data-x="'+lv[0]+'" data-y="'+lv[1]+'"'+(lv[0]==='acad'&&lv[1]==='overview'?' data-z="ACADEMY CENTRE"':''))+'>'+lv[2]+' ›</button>':'')+'</span></li>').join('')+'</ul></div>';}
