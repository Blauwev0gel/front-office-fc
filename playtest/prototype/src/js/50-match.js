var matchOdds38=matchOdds38__v1;
var preMatch=preMatch__v2;
var drawLive=drawLive__v2;
var matchday=matchday__v1;
function matchday__v0(){
 resolveBid();
 if(st.manager==='rita'||st.mandate.first==='Develop youth')st.clarkeStarts=true;else if(st.mandate.first==='Win now'||st.manager==='bob')st.clarkeStarts=false;
 const f=nextFix(),o=oppOf(f),home=f[2]==='H';
 st.match={f,o,home,min:0,us:0,them:0,crowd:home?55:35,ev:[],choice:null,ht:false,done:false};
 const xi=select54();st.match.xi=xi;st.clarkeStarts=xi.some(p=>p.n==='Peter Clarke');
 $('#mscreen').innerHTML=`<div class="mscreen"><div class="mwrap" id="mw"></div></div>`;
 preMatch();
}
function preMatch__v0(){
 const m=st.match,o=m.o;
 m.dayEvent=chooseMatchEvent(m);
 $('#mw').innerHTML=`<div class="hero-k" style="color:var(--hi)"><span>${m.home?'MILL LANE':'AWAY'} · 2:15PM</span><span>WEEK ${m.f[0]}</span></div>
 <div class="board" style="margin-top:8px"><div class="tn">${badge(m.home?ME:o,40)}<br>${m.home?ME.short:o.short}</div><div class="sc">–:–</div><div class="tn">${badge(m.home?o:ME,40)}<br>${m.home?o.short:ME.short}</div></div>
 <div class="stands" style="margin-top:8px"></div><div class="panel" style="margin-top:10px"><b>${mgr().n}'s team</b><div class="small dim">${m.xi.map(p=>p.ln).join(' · ')}</div>${st.bid&&st.bid.res?`<div class="small warn">Briggs: ${st.bid.res}</div>`:''}</div>
 ${m.dayEvent?`<div class="panel"><b>At the ground today</b><div class="small dim">${m.dayEvent.teaser}</div></div>`:''}
 <button class="go" style="width:100%" data-a="pre" data-x="routine">KICK OFF ▶</button>`;
}
function kickoff(choice){
 const m=st.match;m.choice=choice;
 const {lu,lt}=matchOdds38(m);
 const g=[];for(let i=0,n=rpois(lu);i<n;i++)g.push({m:1+Math.floor(Math.random()*90),s:'us'});for(let i=0,n=rpois(lt);i<n;i++)g.push({m:1+Math.floor(Math.random()*90),s:'them'});
 const oppXI=m.o.id===RIVAL?HRV_XI:RED_XI;const fw=m.xi.filter(p=>p.pos==='MF'||p.pos==='FW');
 const evs=g.map(x=>({m:x.m,t:'goal',s:x.s,p:x.s==='us'?fw[Math.floor(Math.random()*fw.length)].ln:oppXI[6+Math.floor(Math.random()*5)]}));
 const misc=['%P shoots just wide.','Great save from the keeper!','%P goes into the book.','Corner. Cleared.','%P hits the bar!','A long ball, nobody there.','The crowd want a penalty. Nothing given.'];
 for(let i=0;i<8;i++){const us=Math.random()<.55;evs.push({m:2+Math.floor(Math.random()*87),t:'misc',s:us?'us':'them',txt:misc[Math.floor(Math.random()*misc.length)].replace('%P',us?m.xi[1+Math.floor(Math.random()*10)].ln:oppXI[Math.floor(Math.random()*11)])});}
 if(m.xi.some(p=>p.pos==='DF'&&p.age<=21)){const p=m.xi.find(p=>p.pos==='DF'&&p.age<=21);evs.push({m:30+Math.floor(Math.random()*50),t:'key',txt:p.ln+'! A goal-line clearance. The ground is on its feet.'});}
 evs.sort((a,b)=>a.m-b.m);m.evs=evs;
 m.elsewhere=[['ASH','MIL'],['HRV','KNT'],['STW','BRC']].filter(([h,a])=>h!==m.o.id&&a!==m.o.id).concat(m.o.id===RIVAL?[['FEN','WEL']]:[]).map(([h,a])=>({h,a,hg:rpois(1.4),ag:rpois(1.1)})).map(x=>({...x,gm:[...Array(x.hg).fill('h'),...Array(x.ag).fill('a')].map(s=>({s,m:1+Math.floor(Math.random()*90)}))}));
 drawLive();m.timer=setInterval(tick,140);
}
function drawLive__v0(){
 const m=st.match,o=m.o;const H=m.home?ME:o,A=m.home?o:ME;const hs=m.home?m.us:m.them,as=m.home?m.them:m.us;
 const eh=m.elsewhere.map(x=>{const hg=x.gm.filter(g=>g.s==='h'&&g.m<=m.min).length,ag=x.gm.filter(g=>g.s==='a'&&g.m<=m.min).length;return `<span>${C[x.h].name}</span><span>${hg}–${ag}</span><span>${C[x.a].name}</span>`;}).join('');
 $('#mw').innerHTML=`<div class="board"><div class="tn">${badge(H,36)}<br>${H.short}</div><div><div class="sc">${hs}–${as}</div><div class="clk">${m.min>=90?'FT':m.ht&&m.min===45?'HT':m.min+"'"}</div></div><div class="tn">${badge(A,36)}<br>${A.short}</div></div>
 <div class="stands" id="stands"></div>
 <div class="crowd"><span>Crowd</span><span class="m"><b style="width:${m.crowd}%"></b></span><span>${m.home?String(attendance()):m.o.id===RIVAL?'1,412':'—'}</span></div>
 ${m.over||''}
 <div class="feed">${m.ev.slice().reverse().join('')||'<div class="ev dim">Kick-off.</div>'}</div>
 <h2>ELSEWHERE</h2><div class="panel else">${eh}</div>
 ${m.min<90&&!m.over?`<div class="btns"><button class="btn sm" data-a="speed" data-x="60">▶▶</button><button class="btn sm" data-a="speed" data-x="15">▶▶▶</button><button class="btn sm" data-a="skip">Skip to full time</button></div>`:''}${m.end||''}`;
}
function tick(){
 const m=st.match;if(m.paused)return;m.min++;
 for(const e of m.evs.filter(e=>e.m===m.min)){
  if(e.t==='goal'){if(e.s==='us'){m.us++;m.crowd=Math.min(100,m.crowd+20);}else{m.them++;m.crowd=Math.max(5,m.crowd-15);}m.ev.push(`<div class="ev goal ${e.s==='them'?'them':''}"><b>${e.m}'</b>GOAL! ${e.p} ${e.s==='us'?'scores for Little Harrow!':'for '+m.o.name+'.'}</div>`);m.roar=e.s==='us';}
  else if(e.t==='key'){m.ev.push(`<div class="ev key"><b>${e.m}'</b>${e.txt}</div>`);m.crowd=Math.min(100,m.crowd+10);m.roar=true;}
  else {m.ev.push(`<div class="ev"><b>${e.m}'</b>${e.txt}</div>`);m.crowd=Math.max(5,Math.min(100,m.crowd+(e.s==='us'?3:-2)));}
 }
 if(m.min===45&&!m.ht){m.ht=true;if(m.dayEvent){m.paused=true;halftime();}}
 if(m.min>=90){clearInterval(m.timer);fullTime();return;}
 drawLive();
 if(m.roar){const s=$('#stands');if(s)s.classList.add('roar');m.roar=false;}
}
function halftime(){
 const m=st.match,e=m.dayEvent;
 if(!e){m.paused=false;return;}
 m.over=`<div class="overlay"><b>HALF-TIME · ${e.title}</b><p style="margin:6px 0">${e.body}</p><div class="btns">${e.opts.map((o,i)=>`<button class="btn sm" data-a="ht" data-x="${i}">${o[0]}</button>`).join('')}</div></div>`;drawLive();
}
function htChoice(i){
 const m=st.match,e=m.dayEvent;if(!m.paused||!e||!e.opts[i])return;
 const r=e.opts[i][1]();m.htRes=r;remember(e.title+': '+r);m.over='';m.ev.push(`<div class="ev key"><b>HT</b>${r}</div>`);m.paused=false;drawLive();
}
function fullTime(){
 const m=st.match;m.min=90;const res=m.us>m.them?'W':m.us<m.them?'L':'D';m.res=res;
 const gate=m.home?gateReceipts38():0;
 m.end=`<div class="big-res ${res==='W'?'good':res==='L'?'bad':''}">${res==='W'?'VICTORY':res==='L'?'DEFEAT':'DRAW'}</div><div class="panel kv"><span>Attendance</span><b>${m.home?String(attendance()):m.o.id===RIVAL?'1,412':'—'}</b><span>Gate receipts</span><b>${gate?money(gate):'away'}</b></div><button class="go" style="width:100%" data-a="sunday">READ SUNDAY'S GAZETTE ▶</button>`;
 drawLive();
}
ACT.pressv2=d=>{if(st.pressWeek===st.year*100+st.week)return toast('Interview already published this week.');st.pressWeek=st.year*100+st.week;st.fans=clamp(st.fans+2,0,100);if(d.x==='derby')PEOPLE.vic.rel-=3;else PEOPLE.lars.rel+=3;remember('Gazette interview: '+d.x);st.inbox.unshift({w:st.week,t:'Gazette: Chairman backs '+d.x});toast('Interview published.');};
function chooseMatchEvent(m){
 const options=[];
 const add=(id,priority,title,teaser,body,opts)=>{if(!st.matchSeen[id])options.push({id,priority,title,teaser,body,opts});};
 if(m.o.id===RIVAL)add('derby',10,'The derby','Vic Rowe is in the directors’ box.','Vic proposes a joint appeal for the local hospital, but wants both clubs on the poster.',[
 ['Share the stage',()=>{rel('vic',7);st.fans=clamp(st.fans+2,0,100);return 'Both clubs will support the appeal; Vic appreciates the gesture.';}],
 ['Keep the clubs separate',()=>{rel('vic',-3);return 'Rovers will run their own appeal.';}]
 ]);
 if(st.familyVisit&&m.home)add('family-'+st.year+'-'+st.week,9,'Family day','Laura and Frank are at Mill Lane.','Laura asks whether you can leave the directors’ box and spend the second half together.',[
 ['Join them',()=>{rel('laura',5);rel('frank',3);return 'You spend the second half with your family.';}],['Stay with the directors',()=>{rel('laura',-4);return 'Laura understands, but leaves disappointed.';}]
 ]);
 if(m.home&&st.fans<55)add('terrace-trust',6,'A restless terrace','The supporters’ trust is in attendance.','Nicola says supporters feel ignored. She asks for a regular meeting with the club.',[
 ['Arrange a meeting',()=>{scheduleFollow('fans',2,{mode:'listen'});rel('nicola',3);return 'The meeting is booked; a report will follow.';}],
 ['Explain the financial pressure',()=>{rel('nicola',1);return 'Nicola appreciates the explanation but wants progress.';}]
 ]);
 if(m.home&&st.facility==='building')add('academy-build',5,'The academy takes shape','Local families have seen the building work.','Lars asks if the club can invite local schools to the opening once construction is finished.',[
 ['Invite the schools',()=>{st.academyOpening=true;return 'Lars will organise the opening when the facility is ready.';}],
 ['Keep the opening small',()=>{return 'Lars will focus on getting the facility operational.';}]
 ]);
 if(m.o.id==='RED'&&!st.briggs)add('briggs-return',8,'An old face','Tommy Briggs is back at the ground.','Howard asks whether your two clubs could cooperate on future player deals.',[
 ['Keep communication open',()=>{rel('howard',5);return 'Howard agrees to keep you informed of future opportunities.';}],
 ['No special relationship',()=>{rel('howard',-2);return 'Future deals will be handled at arm’s length.';}]
 ]);
 if(m.home&&st.sponsorWeeks)add('sponsor-visit',4,'A commercial guest','Your sponsor is attending today.','The sponsor asks whether the club can host local customers at a future home game.',[
 ['Offer a small hospitality day',()=>{if(st.cash<150)return 'Finance cannot cover the event; no money spent.';st.cash-=150;st.sponsorWeeks+=4;return '£150 hospitality budget approved; the sponsor extends by four weeks.';}],
 ['Keep the existing agreement',()=>{return 'The existing sponsorship agreement remains unchanged.';}]
 ]);
 if(!m.home&&st.week>=20&&posOf('LHA')<=3)add('promotion-pressure',7,'The run-in','Ann is following the promotion race.','Ann asks whether the club should publicly promise promotion or keep expectations realistic.',[
 ['Keep expectations realistic',()=>{rel('ann',-2);return 'No public promotion promise is made.';}],
 ['Back the promotion push',()=>{rel('ann',5);st.plan='promotion';return 'Promotion is now the club’s stated ambition.';}]
 ]);
 if(st.familyVisit&&m.home)st.familyVisit=false;
 if(!options.length)return null;
 // At most one occasion in a match, with a minimum gap except for the derby or an arranged visit.
 const e=options.sort((a,b)=>b.priority-a.priority)[0];
 if(e.priority<9&&st.lastMatchEvent&&clock()-st.lastMatchEvent<3)return null;
 st.matchSeen[e.id]=clock();st.lastMatchEvent=clock();return e;
}
function matchOdds38__v0(m){
 const avg=(ps,def)=>ps.length?ps.reduce((n,p)=>n+p.ab,0)/ps.length:def;
 const attack=avg(m.xi.filter(p=>p.pos==='FW'||p.pos==='MF'),35);
 const defense=avg(m.xi.filter(p=>p.pos==='DF'||p.pos==='GK'),35);
 const opposition=51+st.tier*5+(m.o.id===RIVAL?3:m.o.id==='RED'?-2:0);
 const prep=(st.projects.training?.state==='open'?.10:0)+(isOpen('lights')?.04:0)+(isOpen('pitch')&&m.home?.06:0);
 const coaching=st.manager==='bob'?.08:st.manager==='lars'?-.08:0;
 const lu=clamp(1.14*Math.exp((attack-opposition)/24)+(m.home?.18:-.06)+prep+coaching,.22,3.2);
 const lt=clamp(1.24*Math.exp((opposition-defense)/26)+(m.home?-.06:.10)-(st.staff.med?.04:0)-(isOpen('gym')?.04:0),.25,3.4);
 st.lastMatchOdds={attack:Math.round(attack),defense:Math.round(defense),opposition,lu,lt};return {lu,lt};
}
function matchOdds38__v1(m){const r=matchOdds38__v0(m),x=support43();if(m.home&&x.ground<65)r.lu*=.94;return r;}
ACT.preview44=d=>{const p=INIT44[d.x];if(!p)return;const blocked=available44(d.x);sheet('<h1>'+p.title+'</h1><p>'+p.desc+'</p><div class="panel kv"><span>Personal meeting</span><b>1 hour</b><span>Staff commitment</span><b>'+p.hours+' h/wk</b><span>Work weeks</span><b>'+p.duration+'</b><span>Direct costs</span><b>'+money(p.cost)+'</b></div><p class="small">'+p.risk+'</p>'+(blocked?'<div class="panel warn">'+blocked+'</div>':'<button class="btn pri" data-a="commission44" data-x="'+d.x+'">Agree with staff</button>')+'<button class="btn" data-a="close">Back</button>');return 'nr';};
function preMatch__v1(){preMatch__v0();const m=st.match;const groups=[['GK','Goalkeeper'],['DF','Defence'],['MF','Midfield'],['FW','Attack']];const pitch='<div class="lineup47"><div class="pitchlabel47">STARTING XI · '+mgr().n+'</div>'+groups.slice().reverse().map(([pos,n])=>'<div class="line47">'+m.xi.filter(p=>p.pos===pos).map(p=>'<div class="shirt47"><span class="kit47">▣</span><b>'+p.ln+'</b></div>').join('')+'</div>').join('')+'</div>';let h=$('#mw').innerHTML;h=h.replace(/<div class="panel" style="margin-top:10px"><b>[\s\S]*?<\/div>\s*(?=<div class="panel"><b>At the ground today|<button class="go")/,pitch);$('#mw').innerHTML=h.replace(/(<button class="go"[^>]*data-a="pre"[^>]*>[\s\S]*?<\/button>)/,'<div class="matchdock47">$1</div>');}
function drawLive__v1(){drawLive__v0();let h=$('#mw').innerHTML,m=st.match;if(m.min>=90&&m.end){h=h.replace(m.end,'');const btn=m.end.match(/<button[^>]*data-a="sunday"[^>]*>[\s\S]*?<\/button>/);const details=btn?m.end.replace(btn[0],''):m.end;h=h.replace('<div class="feed">',details+'<div class="feed">');if(btn)h+='<div class="matchdock47">'+btn[0]+'</div>';}else if(!m.over){h=h.replace(/<div class="btns"><button class="btn sm" data-a="speed"[\s\S]*?<\/div>/,v=>'<div class="matchdock47">'+v+'</div>');}$('#mw').innerHTML=h;}
var ACT_sunday__v0=ACT.sunday;function ACT_sunday__v1(d){if(!st.match||st.match.done||st.match.min<90)return;return ACT_sunday__v0(d);}
// Matchday: the stakes go with you into the ground; the manager's team is his call.
function preMatch__v2(){preMatch__v1();const s=stakeLine48(),dock=$('#mw .matchdock47');const html='<div class="panel prestake48"><b>'+(s||'Saturday at Mill Lane')+'</b><div class="small dim">'+mgr().n+' picked this side. You watch from the directors’ box.</div></div>';if(dock)dock.insertAdjacentHTML('beforebegin',html);}
function drawLive__v2(){const m=st.match,prev=m._s48;drawLive__v1();const now=m.us+'-'+m.them;if(prev!==undefined&&prev!==now){const ours=Number(now.split('-')[0])>Number(prev.split('-')[0]);const b=$('#mw .board');if(b){b.classList.add(ours?'goal48':'conc48');}try{if(ours&&navigator.vibrate)navigator.vibrate([70,40,70]);}catch(e){}}m._s48=now;}
function controls50(k){const p=PEOPLE[roomHead(k)],D=ROOMDATA[k](),dir=DIR50[k]?direction50(k):D.mk?st.mandate[D.mk]:k==='board'?(PLANS[st.plan]?.[0]||st.plan):'';return '<h2>YOUR DIRECTION</h2><div class="panel"><b>'+ (dir||'Existing club strategy')+'</b><div class="small dim">Standing instructions remain in force until you change them.</div><div class="quick47 two47"><button class="btn" data-a="depttab48" data-x="'+k+'" data-y="policy">Change direction ›</button><button class="btn" data-a="depttab48" data-x="'+k+'" data-y="people">Develop staff ›</button></div></div>';}
function matchday__v1(){const before=st.cash;matchday__v0();st.match.opening53=before;st.match.kickoffCash53=st.cash;}
function ACT_sunday__v2(d){
 if(!st.match||st.match.done||st.match.min<90)return;const m=st.match,a=integrity53(),pre=st.cash,net=st.net,opening=a.opening?.year===st.year&&a.opening.week===st.week?a.opening:null;
 const players=m.xi.map(p=>({n:p.n,age:p.age,academy:p.f==='acad',apps:st.playerHistory[p.n]?.seniorApps||0}));ACT_sunday__v1(d);
 const l=st.clubLedger.at(-1);if(l){l.delta=st.cash-pre;l.recurring=net;l.otherMatch=l.delta-(l.gate||0)-(l.trading||0)-net+(l.runningCost||0);if(st.financials.length)st.financials[st.financials.length-1]=l.delta;
 const start=opening?.cash??pre,staffDelta=opening?opening.after-opening.cash:0,between=opening?pre-opening.after:0;
 a.entries.push({year:st.year,week:st.week,opening:start,closing:st.cash,staffDelta,staffCost:opening?.cost||0,between,matchDelta:l.delta,residual:st.cash-start-staffDelta-between-l.delta});a.entries=a.entries.slice(-64);}
 st.last.participants=players;st.last.scorers=m.evs.filter(e=>e.t==='goal'&&e.s==='us').map(e=>m.xi.find(p=>p.ln===e.p)?.n||e.p);
}
