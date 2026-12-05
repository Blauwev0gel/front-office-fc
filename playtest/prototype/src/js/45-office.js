var resolveMail=resolveMail__v7;
var officeHTML=officeHTML__v4;
var post=post__v2;
var review51=review51__v2;
var issue51=issue51__v2;
function post__v0(kind,who,title,body,opts=[],days=2,key=null){
 if(key&&st.mailFlags[key])return null;
 if(key)st.mailFlags[key]=true;
 const m={id:++st.mailSeq,kind,who,title,body,opts,created:clock(),year:st.year,week:st.week,due:clock()+days,read:false,status:opts.length?'open':'news'};
 st.mail.unshift(m);return m;
}
function pending(){return st.mail.filter(m=>m.status==='open').length;}
function unread(){return st.mail.filter(m=>!m.read).length;}
function scheduleFollow(type,delay,detail={}){st.commitments.push({type,due:clock()+delay,...detail});}
function hasOpen(kind){return st.mail.some(m=>m.kind===kind&&m.status==='open');}
function dueKind(kind){return st.commitments.some(c=>c.type===kind);}
function flagReady(key,gap){return !st.mailFlags[key]||clock()-st.mailFlags[key]>=gap;}
function trigger(key,gap,fn){if(flagReady(key,gap)){st.mailFlags[key]=clock();fn();}}
function syncOwnerMail(){
 for(const k of st.owner){if((k==='bank'&&st.bank!=='asked')||(k==='investor'&&st.investor))continue;
 if(!hasOpen(k)){const o=OWNER[k];post(k,o.who,k==='bank'?'The bank has made an offer':'An investor wants a stake',o.title+' '+o.why,o.opts.map((x,i)=>[String(i),x[0]]),2);}}
}
function generateMail(){
 syncOwnerMail();
 for(const c of st.commitments.filter(c=>c.due<=clock())){
  if(c.type==='coach'){const compatible=st.manager==='joe'&&st.mandate.first==='Balance';if(compatible){st.joeMood=clamp(st.joeMood+6,0,100);rel('lars',4);}post('report','lars','The meeting is over',compatible?'Joe agreed to consider young players when the match allows. He retains selection authority.':'The manager and academy could not agree on the pathway. Your current mandate remains in force.');}
  if(c.type==='sponsor'){post('report','meg','Sponsor meeting update',st.sponsorWeeks?'A contract is active at '+money(st.sponsor)+'/wk.':st.sponsorDue?'Negotiations are still in progress.':'Talks have ended without a signed contract.');}
  if(c.type==='family'){const kept=c.kept===true;rel('laura',kept?6:-7);post('report','laura',kept?'Thank you for Sunday':'We were waiting for you',kept?'It was good to have a day together.':'You promised us time. Please do not make promises you cannot keep.');}
  if(c.type==='council'){st.terracePermit=true;rel('george',5);post('report','george','Planning permission granted','The council approved the terrace proposal. Construction can begin once funding is available.');}
  if(c.type==='fans'){const success=st.mandate.acad==='Local roots'||c.mode==='listen';st.fans=clamp(st.fans+(success?4:-4),0,100);post('report','nicola','Supporters’ trust follow-up',success?'The trust welcomes your approach.':'We have seen little evidence of your commitment to local talent.');}
  if(c.type==='board'){const gain=st.cash>=c.cash||st.board>=c.board;st.board=clamp(st.board+(gain?4:-4),0,100);post('report','cyril','Board review',gain?'The board accepts the current direction for now.':'The board wants results, not another promise.');}
  if(c.type==='rival'){const ok=PEOPLE.vic.rel>=30;post('report','vic','Talks with Rovers',ok?'We can explore a shared youth tournament.':'No agreement. Rovers will pursue their own plans.');if(ok){st.fans=clamp(st.fans+3,0,100);rel('vic',3);}}
  if(c.type==='recruit'){post('report',st.staff.rec?.id||st.manager,'Recruitment report',st.staff.rec?'The shortlist is being monitored under your mandate. Existing funds and transfer windows still apply.':'Without a director, the manager can only scout part-time. A dedicated appointment is the next step.');}
 }
 st.commitments=st.commitments.filter(c=>c.due>clock());
 if(st.manager==='joe'&&!hasOpen('coach')&&!dueKind('coach')&&(st.joeMood<48||st.plan==='academy'&&st.week===6))trigger('coach',12,()=>post('coach','joe','I need your backing','Lars wants academy players in the side. I am accountable for results. What are we trying to achieve?',OPT.coach,2));
 if(!hasOpen('sponsor')&&!st.sponsorDue&&!st.sponsorWeeks&&st.cash<18000)trigger('sponsor',9,()=>post('sponsor','meg','A local business wants a meeting','Harrow Motors is considering supporting the club. They would like to know the chairman’s plans.',OPT.sponsor,2));
 if(!hasOpen('family')&&!dueKind('family')&&(PEOPLE.laura.rel<70||st.week===7||st.week%9===0))trigger('family',12,()=>post('family','laura','We need some time together','The club is taking up our weekends. Can we agree how next Sunday will work?',OPT.family,2));
 if(!hasOpen('council')&&!st.terracePermit&&!dueKind('council')&&st.fans>=60&&st.cash>=3000)trigger('council',10,()=>post('council','george','The land behind Mill Lane','The council is open to a covered terrace. A planning proposal would cost £500. No commitment to build yet.',OPT.council,3));
 if(!hasOpen('fans')&&!dueKind('fans')&&(st.fans<55||st.plan==='community'))trigger('fans',12,()=>post('fans','nicola','What sort of club are we building?','Supporters want to see local players and a club that listens to them.',OPT.fans,2));
 if(!hasOpen('finance')&&st.cash<4500)trigger('finance',8,()=>post('finance','meg','Cash is becoming tight','We have '+money(st.cash)+' in the bank and a weekly forecast of '+money(st.net)+'. We need a financial direction, not approval for individual bills.',OPT.finance,1));
 if(!hasOpen('board')&&!dueKind('board')&&st.board<48)trigger('board',10,()=>post('board','cyril','The board is losing confidence','Results and finances are raising questions about the current strategy.',OPT.board,2));
 if(!hasOpen('rival')&&!dueKind('rival')&&st.week===7)trigger('rival',10,()=>post('rival','vic','A word before the derby','We disagree on plenty, but the town might benefit if the clubs can talk.',OPT.rival,1));
 if(st.last&&st.form.length>=3&&st.form.slice(-3).every(x=>x.res==='W'))storyOnce('win-run-'+st.year,()=>post('news','jimmy','Three wins on the bounce','Little Harrow are building momentum. The supporters are taking notice.'));
 if(st.mail.length>160)st.mail=st.mail.filter(m=>m.status==='open').concat(st.mail.filter(m=>m.status!=='open').slice(0,100));
}
function resolveMail__v0(m,choice,expired=false){
 if(m.status!=='open')return;
 if(!expired&&!m.opts.some(x=>x[0]===choice))return;
 let outcome='';
 if(expired){
  if(m.kind==='bank'&&st.bank==='asked'){st.bank='none';outcome='The bank withdrew its offer.';}
  else if(m.kind==='investor'&&!st.investor){st.investor='no';outcome='The investor moved on.';}
  else if(m.kind==='coach'){st.joeMood=clamp(st.joeMood-3,0,100);outcome='Joe continued with his current approach.';}
  else if(m.kind==='family'){rel('laura',-3);outcome='Laura made her own plans.';}
  else if(m.kind==='board'){st.board=clamp(st.board-3,0,100);outcome='The board remains concerned.';}
  else outcome='The opportunity passed; staff continued their existing work.';
 }else if(m.kind==='bank'||m.kind==='investor'){
  if((m.kind==='bank'&&st.bank!=='asked')||(m.kind==='investor'&&st.investor))outcome='This matter has already been settled.';
  else{outcome=OWNER[m.kind].opts[Number(choice)][1]();st.cleared['o_'+m.kind+st.week]=outcome;}
 }else if(m.kind==='coach'){
  if(st.manager!=='joe')outcome='Joe is no longer manager; the issue is closed.';
  else if(choice==='results'){st.mandate.first='Win now';st.joeMood+=10;rel('joe',6);rel('lars',-6);outcome='Joe has your backing; the academy pathway loses priority.';}
  else if(choice==='youth'){st.mandate.first='Develop youth';st.joeMood-=8;rel('lars',6);rel('joe',-5);outcome='The youth mandate stands. Joe is unhappy.';}
  else if(choice==='talk'){st.mandate.first='Balance';scheduleFollow('coach',2);outcome='A meeting is arranged. Expect a report in two weeks.';}
  else{outcome='The manager retains the existing mandate.';}
 }else if(m.kind==='sponsor'){
  if(choice==='reject')outcome='The opportunity was declined.';
  else if(st.sponsorWeeks||st.sponsorDue)outcome='A sponsor process is already active.';
  else{sponsorSearch();if(choice==='meet'){st.sponsorDue=Math.max(1,st.sponsorDue-1);rel('meg',3);}scheduleFollow('sponsor',st.sponsorDue+1);outcome='Negotiations started. '+(choice==='meet'?'Your introduction shortened the search.':'Margaret will lead the talks.');}
 }else if(m.kind==='family'){
  if(choice==='promise'){scheduleFollow('family',2,{kept:true});outcome='Next Sunday reserved for family automatically. No further action required.';}
  else if(choice==='invite'){st.familyVisit=true;outcome='The family will join you at the next home match.';}
  else{rel('laura',-5);outcome='Laura understands the pressure, but is disappointed.';}
 }else if(m.kind==='council'){
  if(choice==='prepare'){if(st.cash<700)return toast('Not enough cash for planning.');st.cash-=500;scheduleFollow('council',3);outcome='Planning proposal commissioned for £500.';}else outcome='The council will revisit the matter later.';
 }else if(m.kind==='fans'){
  if(choice==='local'){st.mandate.acad='Local roots';scheduleFollow('fans',3,{mode:'local'});outcome='A local youth pathway is now part of the academy mandate.';}
  else if(choice==='listen'){scheduleFollow('fans',2,{mode:'listen'});rel('nicola',4);outcome='A meeting with the trust is arranged.';}else outcome='No commitment was made.';
 }else if(m.kind==='finance'){
  if(choice==='freeze'){st.mandate.fin='Prudent';outcome='Prudent finance mandate set.';}
  else if(choice==='cash'){if(st.wealth<2000)return toast('Not enough personal funds.');st.wealth-=2000;st.cash+=2000;outcome='£2,000 transferred from your personal funds.';}else outcome='The existing budget continues.';
 }else if(m.kind==='board'){
  if(choice==='review'){scheduleFollow('board',3,{cash:st.cash,board:st.board});outcome='A review is scheduled for three weeks from now.';}else{rel('cyril',-3);outcome='You stand by your strategy; Cyril remains unconvinced.';}
 }else if(m.kind==='rival'){
  if(choice==='meet'){rel('vic',8);scheduleFollow('rival',2);outcome='Talks arranged with Rovers.';}else outcome='No talks will take place.';
 }else if(m.kind==='recruit'){
  if(choice==='brief'){scheduleFollow('recruit',2);outcome='A report has been commissioned.';}else outcome='Current arrangements retained.';
 }
 st.joeMood=clamp(st.joeMood,0,100);m.status=expired?'expired':'answered';m.read=true;m.outcome=outcome;m.answer=choice;
 if(!expired){remember(m.title+': '+outcome);st.because.push([m.title,outcome]);}
}
function expireMail(){for(const m of st.mail)if(m.status==='open'&&m.due<=clock())resolveMail(m,null,true);}
function officeHTML__v0(){
 const list=st.mail.filter(m=>st.mailFilter==='all'||(st.mailFilter==='open'?m.status==='open':st.mailFilter==='news'?m.status==='news':m.status==='answered'||m.status==='expired'));
 let h='<h2>CHAIRMAN’S INBOX <span>'+pending()+' open · '+unread()+' unread</span></h2><div class="chips">'+[['open','Open'],['news','News'],['closed','Archive'],['all','All']].map(([k,n])=>'<button class="chip '+(st.mailFilter===k?'on':'')+'" data-a="mailfilter" data-x="'+k+'">'+n+'</button>').join('')+'</div>';
 if(!list.length)h+='<div class="panel small dim">Nothing here. Your staff are working; you can make your own moves or go to the match.</div>';
 for(const m of list){const p=PEOPLE[m.who]||PEOPLE.meg;const expanded=st.mailSelected===m.id;
 h+='<div class="panel"><button class="mailrow" data-a="mailopen" data-x="'+m.id+'">'+face(p,34)+'<span class="grow"><b>'+(!m.read?'● ':'')+m.title+'</b><small>'+p.n+' · '+p.role+' · W'+m.week+'</small></span><span class="small '+(m.status==='open'?'warn':'dim')+'">'+(m.status==='open'?'DECISION':m.status==='news'?'NEWS':m.status.toUpperCase())+'</span></button>';
 if(expanded){h+='<div class="mailbody">'+m.body+'</div>';if(m.status==='open')h+='<div class="small dim">Reply by week '+((m.due-1)%31+1)+'</div><div class="mailchoices">'+m.opts.map(([id,label])=>'<button class="btn sm" data-a="mailreply" data-x="'+m.id+'" data-y="'+id+'">'+label+'</button>').join('')+'</div>';if(m.outcome)h+='<div class="res">'+m.outcome+'</div>';}
 h+='</div>';}
 h+='<h2>YOUR INITIATIVES</h2><div class="chips"><button class="chip" data-a="initiative" data-x="recruit">Request recruitment report</button><button class="chip" data-a="initiative" data-x="fans">Meet supporters</button><button class="chip" data-a="initiative" data-x="sponsor">Explore sponsorship</button><button class="chip" data-a="initiative" data-x="board">Arrange board review</button></div>';
 if(st.commitments.length)h+='<h2>FOLLOW-UPS</h2><div class="panel">'+st.commitments.map(c=>'<div class="mv-row"><b>'+c.type.charAt(0).toUpperCase()+c.type.slice(1)+'</b><span class="small dim">Review in '+Math.max(0,c.due-clock())+' weeks</span></div>').join('')+'</div>';
 return h;
}
ACT.inbox=()=>{st.tab='office';st.room=null;window.scrollTo(0,0);};
ACT.mailfilter=d=>{st.mailFilter=d.x;st.mailSelected=null;};
ACT.mailopen=d=>{const m=st.mail.find(x=>x.id===Number(d.x));if(m){m.read=true;st.mailSelected=st.mailSelected===m.id?null:m.id;}};
ACT.mailreply=d=>{const m=st.mail.find(x=>x.id===Number(d.x));if(m){resolveMail(m,d.y);if(m.status!=='open'){st.mailFilter='all';st.mailSelected=m.id;}}};
function storyOnce(id,fn){if(st.stories[id])return false;st.stories[id]=clock();fn();return true;}
function followNews(who,title,detail){post('report',who,title,detail);effect(title,detail);}
function recordDecision(m,choice,outcome){m.status='answered';m.read=true;m.answer=choice;m.outcome=outcome;remember(m.title+': '+outcome);st.because.push([m.title,outcome]);}
function resolveMail__v1(m,choice,expired=false){
 if(m.status!=='open')return;
 if(!['academy-path','sponsor-renew','recruit-target','board-confidence'].includes(m.kind)){resolveMail__v0(m,choice,expired);return;}
 if(!expired&&!m.opts.some(x=>x[0]===choice))return;
 if(expired){m.status='expired';m.read=true;m.outcome='The opportunity passed without an instruction.';if(m.kind==='sponsor-renew')st.commercialOffer=null;return;}
 let outcome='';
 if(m.kind==='academy-path'){
  if(choice==='coach'){if(st.cash<750)return toast('The club cannot afford the coaching budget.');st.cash-=500;st.academyBonus=8;scheduleFollow('academy-review',4,{games:st.clarkeGames});outcome='£500 committed to four weeks of extra youth coaching. Lars will report on actual first-team minutes.';}
  else{outcome='Lars will continue with current resources.';}
 }
 if(m.kind==='sponsor-renew'){
  if(!st.sponsorWeeks||!st.commercialOffer){recordDecision(m,choice,'The original contract has ended; the renewal is no longer available.');return;}
  if(choice==='extend'){st.sponsorWeeks+=26;st.net+=40;st.sponsor+=40;outcome='Renewed for another 26 weeks at '+money(st.sponsor)+'/wk.';}
  else if(choice==='community'){st.sponsorWeeks+=26;st.fans=clamp(st.fans+4,0,100);outcome='Renewed at the current rate with community events included.';}
  else outcome='The current contract will finish as agreed.';
  st.commercialOffer=null;
 }
 if(m.kind==='recruit-target'){
  const target=m.target;
  if(choice==='sign'){
   if(!(st.week<=6||st.week>=24&&st.week<=30)){recordDecision(m,choice,'The transfer window closed; no deal was made.');return;}
   if(st.cash-target.fee<2000||st.net-target.wage<-800)return toast('The club cannot safely fund this contract.');
   if(SQUAD.some(p=>p.n===target.n)){recordDecision(m,choice,'This player already signed.');return;}
   st.cash-=target.fee;st.net-=target.wage;SQUAD.push({n:target.n,ln:target.n.split(' ')[1],pos:'FW',age:target.age,ab:target.ab});st.recruitImpact=0.18;scheduleFollow('signing-review',4,{name:target.n,goals:st.form.reduce((n,x)=>n+x.us,0)});outcome=target.n+' signed for '+money(target.fee)+' and '+money(target.wage)+'/wk. The manager controls selection.';
  }else outcome='The director will continue working within the existing budget.';
 }
 if(m.kind==='board-confidence'){
  if(choice==='adjust'){st.mandate.fin='Prudent';st.mandate.first='Balance';scheduleFollow('board-recovery',4,{cash:st.cash,board:st.board});outcome='The board agrees to a four-week recovery review under a prudent mandate.';}
  else{rel('ann',-4);rel('cyril',-4);outcome='You retain the current direction; directors will judge it on results.';}
 }
 recordDecision(m,choice,outcome);
}
function storyTick(){
 const last=st.last, recent=st.form.slice(-4), losses=recent.filter(x=>x.res==='L').length, goals=recent.reduce((n,x)=>n+x.us,0);
 // Trigger once for a real milestone. No calendar-driven duplicate requests.
 if(st.facility==='open')storyOnce('academy-open',()=>{followNews('lars','The academy is operational','Your investment has opened a pathway for local players. Lars can now register and develop prospects.');});
 
 for(const [k,p] of Object.entries(st.projects))if(p.state==='open')storyOnce('facility-'+k,()=>{followNews('meg',PROJECTS[k][0]+' is operational',PROJECTS[k][3]+'. The cost is already reflected in the club’s accounts.');});
 if(st.sponsorWeeks>0&&st.sponsorWeeks<=5&&!st.commercialOffer&&!hasOpen('sponsor-renew'))storyOnce('renew-'+(st.sponsorContractId||1),()=>{st.commercialOffer=true;post('sponsor-renew','meg','The sponsor wants to renew','The current deal has '+st.sponsorWeeks+' weeks remaining. They are willing to extend if we agree the terms now.',[['extend','Renew at +£40/wk'],['community','Renew at current rate + community events'],['decline','Allow contract to finish']],Math.min(3,st.sponsorWeeks));});
 if(recent.length===4&&losses>=3&&goals<=3&&st.staff.rec&&st.cash>=4500&&(st.week<=6||st.week>=24&&st.week<=30)&&!hasOpen('recruit-target')&&!dueKind('signing-review'))storyOnce('striker-case-'+st.year,()=>{const m=post('recruit-target',st.staff.rec.id,'A solution to our scoring problem','We scored '+goals+' goals in four matches. Our director has identified a forward who could help, but signing him requires extra funds beyond the normal recruitment reserve.',[['sign','Authorise the exception · £2,200 + £45/wk'],['decline','Keep the existing budget']],2);m.target={n:'Daniel Mercer '+String(st.year).slice(-2),age:23,ab:58,fee:2200,wage:45};});
 if(recent.length===4&&losses>=3&&st.board<55&&!hasOpen('board-confidence')&&!dueKind('board-recovery'))storyOnce('confidence-'+st.year,()=>{post('board-confidence','ann','A difficult run of results','Three or more defeats in four matches have weakened confidence. The board wants a response to the situation, not a new weekly approval process.',[['adjust','Agree a four-week recovery plan'],['hold','Stand by the current direction']],3);});
 if(st.plan==='academy'&&st.clarkeGames>=5&&st.manager==='joe'&&st.mandate.first==='Develop youth')storyOnce('joe-recognition',()=>{st.joeMood=clamp(st.joeMood+5,0,100);followNews('joe','Clarke is proving a point','The youngster has become a regular. Joe acknowledges the progress even though he still values experience.');});
}
function processStoryFollow(){
 for(const c of st.commitments.filter(c=>c.due<=clock())){
  if(c.type==='academy-review'){const n=st.clarkeGames-c.games;followNews('lars','Youth coaching review','Clarke added '+Math.max(0,n)+' senior appearances during the review. '+(n>=2?'The pathway is moving forward.':'The manager has not found enough minutes yet.'));}
  if(c.type==='signing-review'){const n=st.form.slice(-4).reduce((a,x)=>a+x.us,0);followNews(st.staff.rec?.id||st.manager,'Recruitment investment review',c.name+' has joined the squad. The team scored '+n+' goals over the last four matches; results remain the manager’s responsibility.');}
  if(c.type==='board-recovery'){const improved=st.board>c.board||st.cash>c.cash;st.board=clamp(st.board+(improved?3:-3),0,100);followNews('ann','Recovery plan reviewed',improved?'The club has improved its cash position or confidence. The board will give the plan time.':'The club has not improved either measure. The board remains concerned.');}
 }
 st.commitments=st.commitments.filter(c=>!(c.due<=clock()&&['academy-review','signing-review','board-recovery'].includes(c.type)));
}
function resolveMail__v2(m,choice,expired=false){if(m.kind!=='institution-budget')return resolveMail__v1(m,choice,expired);if(m.status!=='open'||!expired&&!m.opts.some(o=>o[0]===choice))return;const d=init39(),c=d.cases.find(x=>x.id===m.caseId);if(!expired&&choice==='increase'){d.allowance=Math.max(d.allowance,d.spend+m.targetFee);if(c)c.preferRecruit=true;m.outcome='Allowance increased to '+money(d.allowance)+'. Recruitment to assess the external option.';}else if(!expired&&choice==='youth'){st.mandate.first='Develop youth';m.outcome='Academy pathway prioritised.';}else m.outcome='Existing plan retained.';if(c)c.boardPending=null;m.status=expired?'expired':'answered';m.read=true;m.answer=choice;d.minutes.unshift({year:st.year,week:st.week,title:m.title,outcome:m.outcome});}
function resolveMail__v3(m,choice,expired=false){if(m.kind!=='operating-budget')return resolveMail__v2(m,choice,expired);if(m.status!=='open'||!expired&&!m.opts.some(x=>x[0]===choice))return;const o=init41();if(!expired&&choice==='reduce'){o.budgets.rec=4;o.budgets.acad=4;m.outcome='Operating allowances reduced to £4/wk each.';}else m.outcome='Existing operating allowances retained.';m.status=expired?'expired':'answered';m.read=true;m.answer=choice;init39().minutes.unshift({year:st.year,week:st.week,title:m.title,outcome:m.outcome});}
function officeHTML__v1(){let h=officeHTML__v0();h=h.replace(/<h2>YOUR INITIATIVES<\/h2>[\s\S]*?<\/div>(?=<h2>FOLLOW-UPS|$)/,'');return '<div class="pagehead47"><small>CLUB OFFICE</small><h1>Inbox</h1><p>Decisions first. Club news when you need it.</p></div>'+h;}
// A sponsor approach is staff work: Margaret opens talks herself and reports. The chairman can still join (Commercial).
function post__v1(kind,who,title,body,opts=[],days=2,key=null){
 if(kind==='sponsor'&&opts.length){if(!st.sponsorDue&&!st.sponsorWeeks){const t=toast;toast=()=>{};try{sponsorSearch();}finally{toast=t;}scheduleFollow('sponsor',st.sponsorDue+1);}
  st.log.push({who:'meg',did:'Opened talks with Harrow Motors about a shirt deal.',say:'They asked about your plans. I told them what we are building. Join the talks if you want to make the case yourself.',tag:'money',lever:['com','Commercial']});
  return post__v0('report',who,'Talks opened with Harrow Motors','Harrow Motors approached the club. Margaret has opened talks under the current commercial approach. You can join the talks yourself from Commercial.');}
 return post__v0(kind,who,title,body,opts,days,key);}
function ACT_openmail48__v1(d){st.tab='office';st.mailFilter='open';const m=st.mail.find(x=>x.id===Number(d.x));if(m){m.read=true;st.mailSelected=m.id;}window.scrollTo(0,0);}

/* V5.1: departmental evidence -> owner-level intervention -> measured review.
   Uses existing mail, authority, staff work and state; never a second task executor. */
function leadership51(){const o=init41();return o.leadership51||(o.leadership51={last:0,flags:{},reviews:[],highlights:[],blocked:{},baseline:null});}
function head51(k){const id=roomHead(k);return PEOPLE[id]?id:k==='board'?'cyril':'meg';}
function snapshot51(){const x=support43();return {cash:st.cash,forecast:forecast38(),volunteers:x.volunteers,supporters:st.supporterBase,ground:x.ground,contracts:x.partners.filter(p=>p.stage==='active').length,commercial:x.partners.filter(p=>p.stage==='active').reduce((n,p)=>n+p.value,0),injured:st.medicalCases.filter(c=>c.left>0).length,scouts:rec49().visits.length,graduates:st.youth.graduates.length,board:st.board};}
function highlight51(k,title,detail,key){const a=leadership51();if(a.flags[key])return;a.flags[key]=clock();const m=post('department-report',head51(k),title,detail);if(m){m.department=k;a.highlights.unshift(m.id);a.highlights=a.highlights.slice(0,20);} }
function issue51__v0(k,key,title,body,opts,data){const a=leadership51(),kind='leadership-'+key;if(hasOpen(kind)||clock()-(a.flags[kind]||0)<8||a.reviews.some(r=>r.key===key))return;const m=post(kind,head51(k),title,body,opts,4);if(m){m.department=k;m.context51={key,...data};a.flags[kind]=clock();}}
function review51__v0(r){const now=snapshot51(),old=r.before,measure={com:'commercial',comm:'volunteers',ops:'ground',med:'injured',rec:'scouts',fin:'cash',first:'board',acad:'graduates'}[r.k]||'board',label={commercial:'partner income per week',volunteers:'volunteers',ground:'ground condition',injured:'unavailable players',scouts:'recorded scouting observations',cash:'club cash',board:'board confidence',graduates:'academy graduates'}[measure],v=now[measure],b=old[measure];const text=r.choice+'. '+label+': '+b+' → '+v+'. '+(v===b?'No measured change yet.':'This is the observed change, not proof that the decision alone caused it.');highlight51(r.k,'Review: '+r.title,text,'review51-'+r.id);}
function post__v2(kind,who,title,body,opts=[],days=2,key=null){
 if(kind==='academy-path')return post__v1('department-report',who,'Academy pathway milestone','The youth coaches continue development within their standing direction.',[],days,key);
 if(kind==='recruit-target')return {kind,status:'suppressed'}; // fabricated individual signing proposal removed; live squad cases remain authoritative
 if(kind==='sponsor-renew'&&st.commercialOffer&&st.sponsorWeeks>0){st.sponsorWeeks+=26;st.commercialOffer=null;return post__v1('department-report','meg','Shirt sponsor renewed','Finance renewed the existing deal for 26 weeks at '+money(st.sponsor)+'/wk, without changing the agreed terms.',[],days,key);}
 if(kind==='recruit'&&opts.length)return post__v1('department-report',head51('rec'),'Recruitment watchlist','The recruitment team continues scouting under its standing direction.',[],days,key);
 return post__v1(kind,who,title,body,opts,days,key);
}
function resolveMail__v4(m,choice,expired=false){
 if(!m.kind.startsWith('leadership-'))return resolveMail__v3(m,choice,expired);
 if(m.status!=='open'||!expired&&!m.opts.some(x=>x[0]===choice))return;
 const c=m.context51,k=m.department,before=snapshot51();let outcome='Existing direction retained; staff continue within their authority.';
 if(!expired&&choice!=='hold'){
  if(c.key==='ground-budget'&&choice==='materials'){const o=init41();if(o.budgets.ops>=c.target)outcome='Materials allowance is already sufficient.';else if(st.cash<reserve()+c.target*4)return toast('Cash reserve cannot support this allowance.');else{o.budgets.ops=c.target;outcome='Ground materials allowance increased to '+money(c.target)+'/wk; staff decide what to purchase.';}}
  if(c.key==='ground-budget'&&choice==='essential'){dept50().direction.ops='Protect cash';outcome='Essential ground maintenance prioritised; cosmetic work deferred.';}
  if(c.key==='commercial-capacity'&&choice==='hire'){if(st.staff.com)outcome='A paid lead is already in post.';else{if(st.cash<reserve()+200||forecast38()-50<-150)return toast('Finance cannot safely support this appointment.');hireRoom('com');if(!st.staff.com)return;outcome='A paid commercial lead appointed at '+money(st.staff.com.wage)+'/wk.';}}
  if(c.key==='commercial-capacity'&&choice==='renew'){dept50().direction.com='Local relationships';outcome='Commercial instructed to prioritise existing partner relationships and renewals.';}
  if(c.key==='football-direction'&&choice==='youth'){st.mandate.first='Develop youth';rel('lars',4);if(st.manager==='joe'){st.joeMood=clamp(st.joeMood-4,0,100);rel('joe',-3);}outcome='The youth pathway is the standing first-team direction. The manager retains selection authority.';}
  if(c.key==='football-direction'&&choice==='results'){st.mandate.first='Win now';rel(st.manager,4);rel('lars',-3);outcome='Immediate results are the standing first-team direction; academy development continues.';}
  if(c.key==='volunteer-capacity'&&choice==='volunteers'){dept50().direction.comm='Volunteer network';outcome='Community will prioritise recruiting and retaining volunteers.';}
  if(c.key==='volunteer-capacity'&&choice==='hire'){if(st.staff.comm)outcome='A paid community lead is already in post.';else{if(st.cash<reserve()+140||forecast38()-35<-150)return toast('Finance cannot safely support this appointment.');hireRoom('comm');if(!st.staff.comm)return;outcome='A paid community lead appointed at '+money(st.staff.comm.wage)+'/wk.';}}
 }
 if(expired){m.status='expired';m.read=true;m.outcome=outcome;return;}
 recordDecision(m,choice,outcome);
 leadership51().reviews.push({id:m.id,key:c.key,k,title:m.title,choice:outcome,before,due:clock()+4});
}
function departmentNews51(){const a=leadership51(),x=support43(),o=init41(),now=snapshot51(),old=a.baseline;if(a.last===clock())return;a.last=clock();
 if(old){
  for(const p of x.partners.filter(p=>p.stage==='active'&&p.end>clock())){const key='contract-'+p.name+'-'+p.end;const work=x.history.find(e=>e.k==='com'&&e.week===st.week&&e.year===st.year&&e.t.includes(p.name)&&e.t.includes('signed'));if(work)highlight51('com',p.name+' signs a deal',work.t,key);}
  if(now.volunteers>old.volunteers)highlight51('comm','New faces at Mill Lane',now.volunteers-old.volunteers+' volunteers joined. The club now has '+now.volunteers+' volunteers; staff can distribute the extra capacity.','vol-'+clock());
  if(old.ground<85&&now.ground>=85)highlight51('ops','Mill Lane is improving','Ground condition rose from '+old.ground+'% to '+now.ground+'%.','ground-'+st.year);
  if(now.graduates>old.graduates){const g=st.youth.graduates[0];highlight51('acad',g.n+' steps up','The academy graduate has joined the senior squad. The manager decides how to use him.','graduate-'+g.n);}
  if(now.injured<old.injured&&old.injured>=2)highlight51('med','The squad is getting fitter',old.injured+' → '+now.injured+' unavailable players. Medical continues to manage individual treatment.','fitness-'+clock());
 }
 a.baseline=now;
 const deferred=time45().deferred||{};for(const k of ['rec','com','comm','ops','med','acad','first'])a.blocked[k]=deferred[k]?(a.blocked[k]||0)+1:0;
 const target=direction50('ops')==='Ground quality'?95:85;
 if(x.ground<target-5&&(o.budgets.ops<4||a.blocked.ops>=2||o.results.ops?.detail?.includes('Deferred')))issue51('ops','ground-budget','Alf needs a decision on ground standards','Ground condition is '+x.ground+'%. The current materials allowance is '+money(o.budgets.ops)+'/wk. Finance needs to know whether you want higher standards or only essential maintenance.',[['materials','Raise materials allowance to £12/wk'],['essential','Prioritise essential maintenance'],['hold','Keep the existing policy']],{target:12});
 const leads=x.partners.filter(p=>p.stage!=='active');
 if(!st.staff.com&&x.partners.length>=4&&leads.length>=2&&forecast38()-50>=-150&&st.cash>=reserve()+200)issue51('com','commercial-capacity','Martin has more contacts than he can cover','There are '+leads.length+' open leads and '+now.contracts+' active local contracts. A paid lead costs £50/wk. Keeping the current team means a slower pipeline.',[['hire','Appoint a paid commercial lead · £50/wk'],['renew','Focus on existing partnerships'],['hold','Keep the volunteer model']],{});
 if(!st.staff.comm&&a.blocked.comm>=2&&x.volunteers<18)issue51('comm','volunteer-capacity','Jean needs more hands','Community work has been deferred in '+a.blocked.comm+' consecutive weeks. Recruiting volunteers or funding a paid lead could improve coverage.',[['volunteers','Prioritise volunteer recruitment'],['hire','Appoint paid community lead · £35/wk'],['hold','Keep existing resources']],{});
 const young=st.youth.graduates.filter(p=>st.year-p.year<=1),unused=young.filter(p=>(st.playerHistory[p.n]?.seniorApps||0)<2),recent=st.form.slice(-4);
 if(young.length>=2&&unused.length>=2&&st.mandate.first!=='Develop youth'&&recent.length===4&&recent.filter(f=>f.res==='L').length>=2&&!hasOpen('coach'))issue51('first','football-direction','The manager and academy need a common direction','Lars has developed '+unused.length+' graduates with fewer than two senior appearances. '+mgr().n+' is accountable for a difficult run of results. Which long-term priority should guide them?', [['youth','Commit to the youth pathway'],['results','Prioritise immediate results'],['hold','Maintain the existing balance']],{});
 for(const r of a.reviews.filter(r=>r.due<=clock()))review51(r);a.reviews=a.reviews.filter(r=>r.due>clock());
}
function retire51(){for(const m of st.mail||[])if(m.status==='open'&&['recruit-target','academy-path','sponsor','sponsor-renew','recruit'].includes(m.kind)){m.status='expired';m.read=true;m.outcome='Routine work remains delegated to the department. No chairman approval required.';}if(st.commercialOffer&&st.sponsorWeeks>0){st.sponsorWeeks+=26;st.commercialOffer=null;}}
function officeHTML__v2(){let h=officeHTML__v1();const m=st.mail.find(m=>m.id===st.mailSelected);if(m?.department)h+='<div class="panel"><button class="btn" data-a="room" data-x="'+m.department+'">Visit '+ROOMS[m.department].n+' ›</button></div>';return h;}
function update52(k,key,title,body,gap=4){const a=people52();if(clock()-(a.seen[key]||0)<gap)return;a.seen[key]=clock();highlight51(k,title,body,'52-'+key+'-'+clock());}
function resolveMail__v5(m,choice,expired=false){
 const c=m.context51;if(!c||!['network52','staff52','squad52','academy52','medical52','crowd52','player52'].includes(c.key))return resolveMail__v4(m,choice,expired);
 if(m.status!=='open'||!expired&&!m.opts.some(x=>x[0]===choice))return;
 let out='Existing approach retained. Staff continue independently.',before=snapshot51(),k=m.department;
 if(expired){m.status='expired';m.read=true;m.outcome=out;return;}
 if(choice==='hold'){}
 else if(c.key==='network52'){
  if(choice==='hire'){if(st.staff.rec)return recordDecision(m,choice,'Recruitment already has a paid lead.');if(st.cash<reserve()+300||forecast38()-60<-150)return toast('Finance cannot support the salary.');hireRoom('rec','sandra');if(!st.staff.rec)return;out='Sandra Leigh appointed; the paid network can cover additional observations and markets.';}
  if(choice==='local'){rec49().focus='Local network';out='Local free-agent recruitment becomes the standing direction.';}
  if(choice==='youth'){rec49().focus='Youth potential';out='Recruitment will prioritise young prospects.';}
 }else if(c.key==='staff52'){
  if(!PEOPLE[c.id]||head51(k)!==c.id)return recordDecision(m,choice,'The original employee is no longer leading this department.');
  if(choice==='back'){const r=staffRecord37(c.id);r.morale=clamp(r.morale+8,0,100);r.loyalty=clamp(r.loyalty+4,0,100);rel(c.id,4);out='You backed '+PEOPLE[c.id].n+' personally. Their morale and loyalty improved; the existing budget remains.';}
  if(choice==='expand'){if(level(k)<2||level(k)>=4)return toast('Current department level cannot support this expansion.');const b=level(k);expand36(k);if(level(k)===b)return;out='Department expanded; additional roles and capacity are funded.';}
 }else if(c.key==='squad52'){
  if(choice==='retain'){st.mandate.rec='Keep the core';out='Recruitment will prioritise retaining key players.';}
  if(choice==='trade'){st.mandate.rec='Sell for profit';out='Recruitment will prioritise sustainable player trading.';}
  if(choice==='wages'){const n=[35,55,85,130].find(v=>v>st.wageCeiling);if(!n)return toast('The ceiling is already at its maximum.');if(st.cash<reserve()+500||forecast38()-(n-st.wageCeiling)*2<-150)return toast('Finance cannot support the higher ceiling.');st.wageCeiling=n;out='Delegated wage ceiling raised to '+money(n)+'/wk. Recruitment negotiates contracts independently.';}
 }else if(c.key==='academy52'){
  if(choice==='path'){st.mandate.first='Develop youth';rel('lars',4);out='First-team mandate changed to develop youth. Selection remains with the manager.';}
  if(choice==='local'){st.mandate.acad='Local roots';out='Academy direction changed to local development.';}
 }else if(c.key==='medical52'){
  if(choice==='hire'){if(st.staff.med)return recordDecision(m,choice,'A paid medical lead is already appointed.');if(st.cash<reserve()+300||forecast38()-60<-150)return toast('Finance cannot support the appointment.');hireRoom('med');if(!st.staff.med)return;out='Paid medical lead appointed; recovery expertise and capacity increased.';}
  if(choice==='prevention'){dept50().direction.med='Prevention';out='Prevention becomes the standing medical direction.';}
 }else if(c.key==='crowd52'){
  if(choice==='plan'){if(st.terracePermit||dueKind('council'))return recordDecision(m,choice,'Planning permission already exists or is being pursued.');if(st.cash-500<reserve())return toast('Insufficient cash for planning.');st.cash-=500;scheduleFollow('council',3);out='£500 planning application commissioned. No construction authorised.';}
  if(choice==='community'){dept50().direction.comm='Supporter growth';out='Community will prioritise supporter engagement.';}
 }else if(c.key==='player52'){
  const h=st.playerHistory[c.player],p=senior36().find(p=>p.n===c.player);if(!p||!h)return recordDecision(m,choice,'The player has left the club.');
  if(choice==='listen'){h.morale=clamp(h.morale+5,0,100);h.loyalty=clamp(h.loyalty+3,0,100);careerNote(p,'Chairman listened to career concerns; selection remains with manager');out='You heard '+p.n+' out without promising minutes or a contract. Morale and loyalty improved.';}
  if(choice==='manager'){h.managerTrust=clamp(h.managerTrust+3,0,100);out='You asked the manager to explain the club pathway; no selection instruction was issued.';}
 }
 recordDecision(m,choice,out);leadership51().reviews.push({id:m.id,key:c.key,k,title:m.title,choice:out,before,due:clock()+4,person:c.player||c.id||null});
}
function review51__v1(r){if(r.key==='player52'){const h=st.playerHistory[r.person],p=senior36().find(p=>p.n===r.person);highlight51('first','Review: '+r.person,p&&h?'Current morale '+h.morale+'/100; manager trust '+h.managerTrust+'/100. Selection remains delegated.':'The player has left the club.','review51-'+r.id);return;}if(r.key==='staff52'){const h=st.staffCareer[r.person];highlight51(r.k,'Review: department leadership',h?'Current morale '+h.morale+'/100; loyalty '+h.loyalty+'/100.':'The previous employee is no longer in post.','review51-'+r.id);return;}return review51__v0(r);}
function events52(){
 const a=people52();if(a.last===clock())return;a.last=clock();const x=support43(),rec=rec49(),ps=senior36(),n=outlook41()[0];
 const visits=rec.visits.filter(v=>v.year===st.year&&v.week===st.week);
 if(visits.length){const v=visits[0];update52('rec','watch','Recruitment: '+v.name,v.action+' in '+v.pos+'; '+v.confidence+'% confidence. '+st.scouting.reports.filter(q=>q.status==='observed').length+' players on the watchlist.',3);}
 for(const t of Object.values(st.youth.teams)){const f=t.results[0];if(f?.year===st.year&&f.week===st.week)update52('acad','youth-'+t.name,t.name+' against '+f.opponent,'The youth side finished '+f.gf+'–'+f.ga+'. '+t.roster.length+' players in the group.',3);}
 const work=x.history.filter(e=>e.year===st.year&&e.week===st.week);
 for(const k of ['com','comm','ops','med']){const e=work.find(e=>e.k===k);if(e)update52(k,'work-'+k,ROOMS[k].n+' update',e.t,4);}
 const tr=st.trainingReports[0];if(tr?.improved?.length)update52('first','training','Progress on the training ground',tr.improved.join(', ')+' · recorded improvement in the latest training report.',3);
 const exp=ps.filter(p=>{const h=st.playerHistory[p.n];return h?.contract&&h.contract.expires-clock()<=8;});
 if(exp.length>=2)update52('rec','contracts','Contracts coming up',exp.map(p=>p.n).join(', ')+'. Recruitment is reviewing renewals within the wage ceiling of '+money(st.wageCeiling)+'/wk.',6);
 const watched=st.scouting.reports.filter(p=>p.status==='observed'),covered=new Set(watched.map(p=>p.pos)).size;
 if(!st.staff.rec&&watched.length>=5&&covered>=3&&n.expiring+n.older+n.gap>=1&&forecast38()-60>=-150&&st.cash>=reserve()+300)issue51('rec','network52','Ron: the limits of our local network','We are watching '+watched.length+' players across '+covered+' positions. '+n.pos+' has '+n.expiring+' expiring contracts and '+n.older+' older players. A paid lead would broaden coverage; Finance reminds us of the permanent salary.',[['hire','Appoint Sandra Leigh · £60/wk'],['youth','Focus on young prospects'],['local','Stay local and affordable'],['hold','Keep current approach']],{});
 if(exp.length>=2&&exp.some(p=>{const h=st.playerHistory[p.n];return Math.round(h.contract.wage*(h.ambition>70?1.18:1.05))>st.wageCeiling;})&&st.wageCeiling<130)issue51('rec','squad52','Recruitment and Finance: contract ceiling','Several contracts are approaching expiry. At least one expected renewal exceeds the delegated wage ceiling.',[['wages','Increase delegated wage ceiling'],['retain','Prioritise retaining the core'],['trade','Prioritise player trading'],['hold','Keep current direction']],{});
 const graduates=st.youth.graduates.filter(p=>st.year-p.year<=1&&ps.some(q=>q.n===p.n)),unused=graduates.filter(p=>(st.playerHistory[p.n]?.seniorApps||0)<2);
 if(unused.length&&st.mandate.first!=='Develop youth'&&st.week>=7&&!hasOpen('coach')&&!hasOpen('leadership-football-direction'))issue51('acad','academy52','Lars wants clarity on the pathway',unused.map(p=>p.n).join(', ')+' joined the senior squad but have fewer than two appearances. '+mgr().n+' retains selection authority; the academy wants a clear institutional direction.',[['path','Make youth development the first-team mandate'],['local','Keep the academy focused on local development'],['hold','Keep existing policy']],{});
 const injured=st.medicalCases.filter(c=>c.left>0);
 if(injured.length>=2&&!st.staff.med&&forecast38()-60>=-150&&st.cash>=reserve()+300)issue51('med','medical52','Ellen: our medical coverage is stretched',injured.map(c=>c.n+' ('+c.left+' wk)').join(', ')+'. A paid lead would increase capacity and recovery expertise; prevention is an alternative within existing resources.',[['hire','Appoint paid medical lead · £60/wk'],['prevention','Prioritise preventative work'],['hold','Keep volunteer coverage']],{});
 if(attendance()>=capacity()*.90&&!st.terracePermit&&!dueKind('council')&&!hasOpen('council')&&st.cash>=reserve()+500)issue51('ops','crowd52','Mill Lane is approaching capacity','Expected attendance '+attendance()+' against '+capacity()+' places. Planning could open a future expansion option; construction would be a separate decision.',[['plan','Commission planning application · £500'],['community','Focus on supporter engagement'],['hold','Leave capacity unchanged']],{});
 for(const k of Object.keys(VOL)){const id=head51(k),r=staffRecord37(id);if(!st.staff[k]||r.tenure<8||r.ambition<60||r.morale>70)continue;const opts=[['back','Meet and back the department lead'],['hold','Maintain the current arrangement']];if(level(k)>=2&&level(k)<4)opts.unshift(['expand','Fund department expansion']);issue51(k,'staff52',PEOPLE[id].n+' wants to discuss their future','Their ambition is high and morale is '+r.morale+'/100 after '+r.tenure+' weeks. They want to know whether there is room to develop their department.',opts,{id});}
 const unhappy=ps.find(p=>{const h=st.playerHistory[p.n];return h?.morale<52&&h.recent.length>=4&&h.recent.filter(Boolean).length<=1;});
 if(unhappy){const h=st.playerHistory[unhappy.n];issue51('first','player52',unhappy.n+' asks to speak with you','The player has had limited involvement recently and morale has fallen to '+h.morale+'/100. He wants to understand his future at the club. The manager remains responsible for selection.',[['listen','Hear his concerns personally'],['manager','Ask the manager to explain the pathway'],['hold','Leave the matter with the manager']],{player:unhappy.n});}
}
function ACT_openmail48__v2(d){const m=st.mail.find(m=>m.id===Number(d.x));ACT_openmail48__v1(d);if(m&&m.status!=='open')st.mailFilter='news';}
function officeHTML__v3(){return officeHTML__v2().replace('Decisions first. Club news when you need it.','Decisions, staff advice and results from your club.').replace('>Open</button>','>Decisions</button>').replace('>News</button>','>Updates</button>');}
function issue51__v1(k,key,title,body,opts,data={}){
 const id=key+'|'+(data.player||data.id||k),a=integrity53(),sig=JSON.stringify(signature53(k,key,data)),old=a.issues[id];
 if(old?.sig===sig)return;const seq=st.mailSeq;issue51__v0(k,key,title,body,opts,data);if(st.mailSeq>seq)a.issues[id]={sig,mail:st.mailSeq,week:clock()};
}
function officeHTML__v4(){return officeHTML__v3().replace(/<h2>YOUR INITIATIVES<\/h2>[\s\S]*?(?=<h2>|$)/,'');}
function matters54(){return integrity53().matters||(integrity53().matters={});}
function measure54(m){const c=m.context51||{},x=support43(),h=st.playerHistory[c.player];switch(c.key){
case 'player52':return {morale:h?.morale??null,apps:h?.seniorApps??0,atClub:senior36().some(p=>p.n===c.player)};
case 'network52':return {paid:!!st.staff.rec,observations:rec49().visits.length,positions:new Set(st.scouting.reports.filter(p=>p.status==='observed').map(p=>p.pos)).size};
case 'staff52':return {morale:st.staffCareer[c.id]?.morale??null,level:level(m.department),inPost:roomHead(m.department)===c.id};
case 'crowd52':return {capacity:capacity(),permit:!!st.terracePermit,demand:crowdDemand()};
case 'academy52':case 'football-direction':return {policy:st.mandate.first,graduateApps:st.youth.graduates.reduce((n,p)=>n+(st.playerHistory[p.n]?.seniorApps||0),0)};
case 'squad52':return {ceiling:st.wageCeiling,players:senior36().length};
case 'ground-budget':return {ground:x.ground,budget:init41().budgets.ops};
case 'medical52':return {injured:st.medicalCases.filter(c=>c.left>0).length,paid:!!st.staff.med};
case 'commercial-capacity':return {income:x.partners.filter(p=>p.stage==='active').reduce((n,p)=>n+p.value,0),paid:!!st.staff.com};
case 'volunteer-capacity':return {volunteers:x.volunteers,paid:!!st.staff.comm};
default:return {cash:st.cash,confidence:st.board};}}
function issue51__v2(k,key,title,body,opts,data={}){
 const id=key+'|'+(data.player||data.id||k),prior=matters54()[id];if(prior?.stage==='monitoring')return;
 const seq=st.mailSeq;issue51__v1(k,key,title,body,opts,data);if(st.mailSeq>seq){const m=st.mail.find(m=>m.id===st.mailSeq);if(m){m.matter54=id;matters54()[id]={id,k,title,subject:subject54(m),stage:'open',mail:m.id,created:clock(),before:measure54(m),chapters:(prior?.chapters||[]).slice(-5)};}}
}
function resolveMail__v6(m,choice,expired=false){
 const was=m.status,original=m.matter54,prior=original&&matters54()[original];resolveMail__v5(m,choice,expired);
 if(was!=='open'||m.status==='open'||!prior)return;
 prior.stage='monitoring';prior.answer=m.outcome||'Existing direction retained.';prior.due=clock()+4;prior.chapters.push({week:clock(),text:prior.answer});
}
function matterText54(b,n){return Object.keys(n).map(k=>{const label={atClub:'At club',inPost:'In post',graduateApps:'Graduate senior appearances',paid:'Paid lead',positions:'Positions covered',observations:'Stored observations',apps:'Senior appearances'}[k]||k.replace(/^./,x=>x.toUpperCase());const fmt=v=>v===true?'Yes':v===false?'No':v==null?'Unknown':v;return label+': '+fmt(b[k])+' → '+fmt(n[k]);}).join(' · ');}
function progress54(){
 for(const q of Object.values(matters54())){if(q.stage!=='monitoring'||q.due>clock())continue;const m=st.mail.find(m=>m.id===q.mail);if(!m){q.stage='closed';continue;}const now=measure54(m),text=matterText54(q.before,now);q.stage='reviewed';q.after=now;q.chapters.push({week:clock(),text});q.chapters=q.chapters.slice(-6);
 // Existing decision reviews cover answered matters; this one also follows ignored requests.
 if(m.status==='expired')highlight51(q.k,'What happened next: '+q.title,'You left the matter with staff. '+text,'matter54-'+q.mail);
 }
}
function review51__v2(r){const m=st.mail.find(m=>m.id===r.id),q=m?.matter54&&matters54()[m.matter54];if(!q)return review51__v1(r);const now=measure54(m);highlight51(q.k,'Four weeks later: '+q.title,r.choice+' '+matterText54(q.before,now)+'. Observed progress, not a guarantee of causation.','review51-'+r.id);}
function resolveMail__v7(m,choice,expired=false){return cash55('Owner decision',m.title,()=>resolveMail__v6(m,choice,expired));}
function stories55(){return integrity53().stories55||(integrity53().stories55={last:0,players:{},milestones:{}});}
function chapter55(k,id,title,body){highlight51(k,title,body,'chapter55-'+id);}
function follow55(){
 const a=stories55();if(a.last===clock())return;a.last=clock();
 for(const q of Object.values(matters54())){
 if(q.stage!=='reviewed'||q.follow55===q.mail)continue;
 q.follow55=q.mail;const m=st.mail.find(x=>x.id===q.mail);if(!m)continue;const c=m.context51||{};
 if(c.key==='player52'){
 const h=st.playerHistory[c.player],p=senior36().find(x=>x.n===c.player);
 if(!p||!h)continue;
 if(h.morale<30&&h.recent.filter(Boolean).length<=1){
  const old=a.players[p.n];if(old&&old.contract===h.contract?.expires)continue;
  if(h.contract){a.players[p.n]={contract:h.contract.expires,week:clock(),apps:h.seniorApps};careerNote(p,'Considering departure after limited senior opportunities');chapter55('rec','career-'+q.mail,p.n+' is considering his future','The player remains unhappy after the earlier discussion. Recruitment will review his existing contract and alternatives; no playing-time promise has been made.');}
 }else if(h.seniorApps>(q.before.apps||0))chapter55('first','path-'+q.mail,p.n+' finds a way back',h.seniorApps-(q.before.apps||0)+' further senior appearances since the original discussion. The manager remains responsible for selection.');
 }else if(c.key==='crowd52'&&st.terracePermit&&!st.projects.terrace&&!st.development.stand){
 chapter55('ops','permit-'+q.mail,'Planning secured: the next step is yours','Permission is available. Construction remains an owner decision; visit Grounds & Ops to compare cost and reserves.');
 }else if(c.key==='network52'&&st.staff.rec){
 chapter55('rec','network-'+q.mail,'The new recruitment structure is working','A paid lead is in post. '+rec49().visits.length+' observations are currently recorded. Review the current watchlist before committing more resources.');
 }}
 // An unresolved career concern influences the existing renewal decision, not a parallel transfer executor.
 for(const [name,x] of Object.entries(a.players)){const p=senior36().find(z=>z.n===name),h=st.playerHistory[name];if(!p||!h){if(!x.closed){x.closed=true;chapter55('rec','left-'+name+'-'+x.week,name+' has left Town','The earlier career concern is now closed. Recruitment must assess the resulting squad needs.');}continue;}if(!x.closed&&h.contract?.expires!==x.contract){x.closed=true;chapter55('rec','contract-'+name+'-'+x.week,name+' remains at Town','The contract position has changed since the earlier discussion. Current senior appearances: '+h.seniorApps+'.');}if(!x.closed&&h.morale>=45){x.closed=true;chapter55('first','recovered-'+name+'-'+x.week,name+' settles back in','Morale has recovered to '+h.morale+'/100.');}}
 for(const p of senior36()){const h=st.playerHistory[p.n];if(!h)continue;for(const n of [10,50,100])if(h.seniorApps>=n&&h.seniorApps<n+2&&!a.milestones[p.n+'-'+n]){a.milestones[p.n+'-'+n]=true;chapter55('first','apps-'+p.n+'-'+n,p.n+' reaches '+n+' appearances','A real milestone in the club career of the '+p.age+'-year-old '+p.pos+'.');}}
}
ACT.own56=()=>{if(st.facility!=='none')return toast('The academy centre is already underway.');const sp=split56();if(st.wealth<sp.own)return toast('You do not have '+money(sp.own)+' of your own.');st.wealth-=sp.own;st.cash-=sp.club;st.facility='building';st.facilityWeeks=8;rel('lars',4);rel('laura',-2);st.because.push(['You paid '+money(sp.own)+' of your own money','The academy centre is going up: 8 weeks. Lars is delighted; Laura raises an eyebrow.']);remember('Funded the academy centre: '+money(sp.own)+' personal, '+money(sp.club)+' club');toast('Cheque written. Building starts Monday.');};
