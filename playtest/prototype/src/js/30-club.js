var staffWeek=staffWeek__v19;
var hireRoom=hireRoom__v1;
var upgradeStaff=upgradeStaff__v1;
var init41=init41__v1;
var meeting41=meeting41__v1;
var departmental42=departmental42__v1;
var available44=available44__v2;
var opportunities46=opportunities46__v2;
var startDevelopment=startDevelopment__v1;

/* ============ the club works: staff act on their own, every Monday ============ */
function staffWeek__v0(){
 const L=[],w=st.week,m=mgr(),youthMgr=st.manager==='rita';
 if(st.bank==='board'&&st.cash<3000){st.bank='none';L.push({who:'meg',did:'The loan could not close: the club lacks the £3,000 contribution.',say:'',tag:'money'});}
 if(st.bank==='board'){st.bank='loan';st.facility='building';st.facilityWeeks=8;st.cash-=3000;st.net-=110;
  if(st.cyrilTalked)L.push({who:'cyril',did:'Abstained in Wednesday\'s board vote. Your loan passed unanimously.',say:'"I said I would not stand in your way."',other:['meg','Building starts Monday: 8 weeks. £110 a week in repayments.'],tag:'amb'});
  else{PEOPLE.cyril.rel-=10;L.push({who:'cyril',did:'Voted against your loan. The proposal passed with your support.',say:'"I will say what I think in the Gazette."',other:['meg','Building starts Monday: 8 weeks. £110 a week in repayments.'],tag:'amb'});}}
 // 1. team selection: the manager's call, shaped by belief and mandate
 const mand=st.mandate.first;
 st.clarkeStarts=youthMgr||mand==='Develop youth'||(mand==='Balance'&&Math.random()<.25);
 if(st.clarkeStarts){
  if(youthMgr)L.push({who:'rita',did:'Named Peter Clarke at centre-back again.',say:'"He learns by playing, not by watching."',tag:'amb'});
  else if(mand==='Develop youth'){st.joeMood-=4;L.push({who:'joe',did:'Picked Peter Clarke, because the First Team mandate says Develop youth.',say:'"Your call, Chairman. If it goes wrong, it is my neck."',other:['lars','"Finally."'],tag:'amb',lever:['first','First Team mandate']});}
  else L.push({who:'joe',did:'Gave Peter Clarke a start: Hargreaves has a tight hamstring.',say:'"Just this once, mind."',other:['lars','"Watch him. You will see."'],tag:'amb'});
 }else{
  L.push({who:st.manager,did:'Picked Ray Hargreaves over Peter Clarke at centre-back.',say:st.manager==='joe'?'"Redmire will put long balls in. I need experience."':'"Results first."',other:['lars','"Clarke has '+st.clarkeGames+' games. How does he ever become a graduate?"'],tag:'amb',lever:['first','First Team: mandate or manager']});
 }
 // 2. the world bids; recruitment answers under its mandate
 if(w===6&&st.briggs){
  const plan={'Keep the core':'refuse it','Balanced':'ask £7,000','Sell for profit':'accept it'}[st.mandate.rec];
  st.bid={from:'howard',fee:4000};
  L.push({who:'howard',did:'Bid £4,000 for Tommy Briggs, our top scorer.',say:'"Generous, for a County League striker."',other:['joe','Handles it under your Recruitment mandate ('+st.mandate.rec+'): he will '+plan+' by Friday.'],tag:'money',lever:['rec','Recruitment mandate']});
 }
 // 3. academy and finance report what they are doing
 if(st.facility==='none')L.push({who:'lars',did:'Volunteer coaches are running local youth sessions.',say:'A proper facility would improve the pathway, not create it from nothing.',tag:'amb',lever:['acad','Youth teams']});
 else if(st.facility==='building')L.push({who:'lars',did:'Is planning the first intake while the facility goes up ('+st.facilityWeeks+' weeks).',say:'"Three boys are waiting."',tag:'amb'});
 else L.push({who:'lars',did:'Coached the registered academy squads and reviewed the senior pathway.',say:'Youth results and prospects are filed in the academy.',tag:'amb',lever:['acad','Youth teams']});
 if(st.bank==='asked')L.push({who:'meg',did:'Met the bank on Thursday, as you asked.',say:'"They will lend £15,000 at 8%. It is your decision, and then the board\'s."',tag:'money'});
 else if(st.cash<5000)L.push({who:'meg',did:'Froze non-essential spending.',say:'"Cash is under £5,000. I am not signing cheques for paint."',tag:'money',lever:['fin','Finance']});
 else L.push({who:'meg',did:'Closed the weekly books: '+money(st.net)+' a week.',say:st.net<0?'"We are losing money slowly. A cup run or a sponsor would help."':'"We are paying our way."',tag:'money'});
 // 4. people react to the chairman's structure
 if(st.manager==='joe'&&st.joeMood<55&&!st.cleared.joePress){st.cleared.joePress=1;L.push({who:'joe',did:'Told the Gazette: "Some people upstairs think they know football."',say:'',other:['ann','"He is undermining you in public."'],tag:'people',lever:['first','First Team']});}
 if(st.manager==='joe'&&st.joeMood<44&&!st.cleared.joeQuit){st.cleared.joeQuit=1;st.manager='lars';st.net+=70;L.push({who:'joe',did:'Resigned as manager. Lars Hill takes charge as caretaker.',say:'"I will not be a puppet."',other:['nicola','"What is going on at this club?"'],tag:'people',lever:['first','Appoint a manager']});st.fans-=5;}
 if(w===7)L.push({who:'vic',did:'Has sold out the away end for Saturday\'s derby.',say:'"One club in Harrow. Always has been."',tag:'people'});
 st.log=L;
 // owner matters: only things that are genuinely the chairman's, started by the chairman or by the world approaching him
 st.owner=[];
 if(st.bank==='asked')st.owner.push('bank');
 if(w===8&&!st.investor)st.owner.push('investor');
}
const roomHead=k=>k==='first'?st.manager:st.staff?.[k]?.id||ROOMS[k].head||('vol_'+k);
function hireRoom__v0(k,id){if(st.staff[k])return toast('Already staffed.');const spec=STAFF[k];if(st.cash<1500||st.net-spec[1]<-800)return toast('Finance cannot support another salary.');const name=k==='rec'?(id==='bill'?'Bill Cotter':'Sandra Leigh'):spec[0],wage=k==='rec'?(id==='bill'?70:60):spec[1];const pid='staff_'+k;PEOPLE[pid]={id:pid,n:name,role:ROOMS[k].n+' lead',age:42,belief:spec[2],rel:60,wants:'Resources and time to deliver.'};st.staff[k]={id:pid,wage};st.net-=wage;remember(name+' joined the club');st.because.push(['Your appointment',name+' starts work at '+money(wage)+'/wk.']);toast(name+' appointed.');}
function build(k){const p=PROJECTS[k];if(!p||st.projects[k])return;if(st.cash-p[1]<2000)return toast('Not enough cash: keep £2,000 in reserve.');st.cash-=p[1];st.projects[k]={left:p[2],state:'building'};remember('Started '+p[0]);st.because.push(['Your investment',p[0]+' construction begins.']);}
function sponsorSearch(){if(st.sponsorDue||st.sponsorWeeks)return toast('A sponsor is already being pursued or active.');st.sponsorDue=st.upgrades.com?1:st.staff.com?2:5;remember('Commissioned a sponsor search');toast('Sponsor search started.');}
function staffWeek__v1(){staffWeek__v0();for(const [k,job] of Object.entries(st.staff)){st.log.push({who:job.id,did:k==='rec'?'Scouted candidates under the recruitment mandate.':k==='com'?'Contacted local businesses.':k==='med'?'Ran recovery sessions.':k==='comm'?'Organised school and supporter outreach.':'Inspected ground and building work.',say:'',tag:'people'});}
if(false){const cost=st.mandate.rec==='Sell for profit'?1600:2300;st.cash-=cost;st.net-=35;const n=['Ellis Reed','Owen Holt','Sam Bell','Jamie Moss','Alex Wood'][SQUAD.length%5];SQUAD.push({n,ln:n.split(' ')[1],pos:'FW',age:st.mandate.rec==='Sell for profit'?19:26,ab:54});st.because.push(['Your recruitment department',n+' signed for '+money(cost)+' and £35/wk.']);remember(n+' signed');}
if(st.sponsorDue&&!--st.sponsorDue){if(Math.random()<(st.staff.com?.85:.65)){st.sponsor=level('com')>=3?280+Math.round(teamQuality37('com')/5):st.upgrades.com?230:st.staff.com?180:100;st.sponsorWeeks=26;st.net+=st.sponsor;st.log.push({who:'meg',did:'Secured a sponsor: '+money(st.sponsor)+'/wk for 26 weeks.',say:'',tag:'money'});st.because.push(['Your sponsor search','New income: '+money(st.sponsor)+'/wk.']);}else st.log.push({who:'meg',did:'Sponsor talks ended without a deal.',say:'We can try again.',tag:'money'});}
if(false){st.grads++;st.net-=25;st.log.push({who:'lars',did:'Promoted another academy graduate to senior training.',say:'',tag:'amb'});st.because.push(['Your academy investment','Another graduate joins senior training.']);}}
var ACT_appoint__v0=ACT.appoint;function ACT_appoint__v1(d){if(d.x==='rec')hireRoom(d.x,d.y);else if(st.manager!==d.y){const wage={joe:70,rita:85,bob:110,lars:0};const cost=st.manager==='joe'?1500:0;if(st.cash-cost<2000)return toast('Insufficient reserve.');st.net-=wage[d.y]-wage[st.manager];ACT_appoint__v0(d);remember('Appointed '+mgr().n);}}
var ACT_fund__v0=ACT.fund;function ACT_fund__v1(d){if(d.x==='spon')return sponsorSearch();if(st.facility!=='none')return toast('Facility already underway.');if(d.x==='own'&&st.cash<11500)return toast('Club cannot cover its £11,500 share.');if(d.x==='bank'&&st.bank!=='none')return toast('Loan already requested.');ACT_fund__v0(d);}
function ACT_buildv2__v1(d){return (build(d.x));}
ACT.establish=d=>hireRoom(d.x);
function staffWeek__v2(){expireMail();staffWeek__v1();generateMail();}
function ACT_initiative__v1(d){const k=d.x;if(hasOpen(k)||dueKind(k)||!flagReady('initiative-'+k,3))return toast('Already in progress or recently requested.');if(k==='sponsor'&&(st.sponsorDue||st.sponsorWeeks))return toast('Sponsor search or contract already active.');st.mailFlags['initiative-'+k]=clock();const p={recruit:[st.staff.rec?.id||st.manager,'Review recruitment','You requested a review of recruitment needs.'],fans:['nicola','Talk to the trust','You asked the supporters’ trust for a meeting.'],sponsor:['meg','Explore local sponsorship','You asked Margaret about commercial opportunities.'],board:['cyril','Review the club’s direction','You called for a review of the strategy.']}[k];const m=post(k,p[0],p[1],p[2],OPT[k],3);st.mailFilter='open';st.mailSelected=m.id;m.read=true;}
function ACT_buildv2__v2(d){if(d.x==='terrace'&&!st.terracePermit){if(!hasOpen('council')&&!dueKind('council'))post('council','george','Planning permission required','Before building the terrace, submit a planning proposal for £500.',OPT.council,3);st.tab='office';st.mailFilter='open';return;}ACT_buildv2__v1(d);}
function staffWeek__v3(){staffWeek__v2();for(const m of st.mail){if(m.status!=='open')continue;if((m.kind==='bank'&&st.bank!=='asked')||(m.kind==='investor'&&st.investor)||(m.kind==='sponsor'&&(st.sponsorDue||st.sponsorWeeks))||(m.kind==='council'&&(st.terracePermit||dueKind('council')))||(m.kind==='coach'&&st.manager!=='joe')){m.status='answered';m.outcome='Resolved through your existing club actions.';m.read=true;}}}
function ACT_initiative__v2(d){
 const k=d.x;if(hasOpen(k)){const m=st.mail.find(m=>m.kind===k&&m.status==='open');st.mailSelected=m.id;m.read=true;st.mailFilter='open';return;}
 if(dueKind(k)||!flagReady('initiative-'+k,3))return toast('Already in progress or recently requested.');
 if(k==='sponsor'&&(st.sponsorDue||st.sponsorWeeks))return toast('Sponsor search or contract already active.');
 st.mailFlags['initiative-'+k]=clock();
 if(k==='recruit')scheduleFollow('recruit',2);
 else if(k==='fans'){scheduleFollow('fans',2,{mode:'listen'});rel('nicola',4);}
 else if(k==='board')scheduleFollow('board',3,{cash:st.cash,board:st.board});
 else if(k==='sponsor'){sponsorSearch();scheduleFollow('sponsor',st.sponsorDue+1);}
 const msg={recruit:'Recruitment report commissioned',fans:'Supporters’ meeting arranged',board:'Board review scheduled',sponsor:'Sponsor search started'}[k];
 post('report','meg',msg,'Your instruction has been recorded. You will receive a follow-up automatically.');remember(msg);toast(msg);
}
function ACT_buildv2__v3(d){
 if(d.x==='terrace'&&!st.terracePermit){if(dueKind('council'))return toast('Planning application already pending.');if(st.cash<700)return toast('Not enough cash for the £500 planning fee.');st.cash-=500;scheduleFollow('council',3);remember('Terrace planning application submitted');for(const m of st.mail)if(m.kind==='council'&&m.status==='open'){m.status='answered';m.read=true;m.outcome='Planning application submitted directly.';}toast('£500 planning application submitted. No further approval required.');return;}ACT_buildv2__v2(d);
}
function staffWeek__v4(){st.weekEffects=[];processStoryFollow();const oldSponsor=st.sponsorWeeks;staffWeek__v3();if(!oldSponsor&&st.sponsorWeeks){st.sponsorContractId=(st.sponsorContractId||0)+1;effect('New sponsor',money(st.sponsor)+'/wk for '+st.sponsorWeeks+' weeks.');}storyTick();}
const isOpen=k=>st.development[k]?.state==='open';
function investRecord(name,cost){st.investmentLog.unshift({name,cost,year:st.year,week:st.week});st.investmentLog=st.investmentLog.slice(0,80);}
function startDevelopment__v0(k){
 const p=DEV[k];if(!p||st.development[k])return;
 if(!p.requires())return toast('Requirements not met.');
 if(!canSpend(p.cost))return toast('Finance: keep '+money(reserve())+' in reserve.');
 st.cash-=p.cost;st.development[k]={state:'building',left:p.weeks,total:p.weeks};investRecord(p.n,p.cost);remember('Started '+p.n);st.because.push(['Your investment',p.n+' begins construction.']);toast('Construction started. No further approval required.');
}
function upgradeStaff__v0(k){
 const u=UPG[k],staff=st.staff[k];if(!u||!staff||st.upgrades[k])return;
 if(!canSpend(u.cost)||st.net-u.wage<-850)return toast('The club cannot support this upgrade.');
 st.cash-=u.cost;st.net-=u.wage;staff.wage+=u.wage;st.upgrades[k]=true;investRecord(u.n,u.cost);remember('Established '+u.n);st.because.push(['Your staff investment',u.n+' now operating at +'+money(u.wage)+'/wk.']);toast('Department upgraded.');
}
function developmentHTML(){
 const demand=crowdDemand(),cap=capacity(),open=Object.values(st.development).filter(p=>p.state==='open').length;
 let h='<h2>BUILD YOUR CLUB</h2><div class="panel"><div class="row"><div class="grow"><b>Mill Lane</b><div class="small dim">Capacity '+cap.toLocaleString()+' · demand '+demand.toLocaleString()+'</div></div><b>'+Math.round(Math.min(demand,cap)/cap*100)+'%</b></div><div class="bar"><b style="width:'+Math.min(100,demand/cap*100)+'%"></b></div><div class="small dim">Cash '+money(st.cash)+' · protected reserve '+money(reserve())+'</div></div>';
 h+=Object.entries(DEV).map(([k,p])=>{const d=st.development[k],ready=p.requires(),afford=canSpend(p.cost);return '<div class="panel"><div class="row"><div class="grow"><b>'+p.n+'</b><div class="small dim">'+p.benefit+'</div></div><b>'+ (d?d.state==='open'?'OPEN':d.left+' wk':money(p.cost))+'</b></div>'+ (d?.state==='building'?'<div class="bar"><b style="width:'+((1-d.left/d.total)*100)+'%"></b></div>':!d?'<div class="row" style="margin-top:7px"><span class="small dim grow">'+money(p.upkeep)+'/wk upkeep · '+p.weeks+' weeks'+(!ready?' · prerequisite missing':!afford?' · insufficient reserve':'')+'</span>'+(ready&&afford?'<button class="btn sm" data-a="develop33" data-x="'+k+'">Build</button>':'')+'</div>':'<div class="small good">Operational · '+money(p.upkeep)+'/wk upkeep</div>')+'</div>';}).join('');
 return h;
}
function ACT_buildv2__v4(d){if(d.x!=='terrace'||st.terracePermit){const p=PROJECTS[d.x];if(p&&!st.projects[d.x]&&!canSpend(p[1]))return toast('Protected reserve: '+money(reserve()));}const before=!!st.projects[d.x];ACT_buildv2__v3(d);if(!before&&st.projects[d.x])investRecord(PROJECTS[d.x][0],PROJECTS[d.x][1]);}
ACT.develop33=d=>startDevelopment(d.x);ACT.upgrade33=d=>upgradeStaff(d.x);
function initDepartments(){
 if(!st.youth){st.youth={teams:{u15:{name:'Under-15',roster:Array.from({length:13},(_,i)=>youthPlayer(i,14)),results:[]},u18:{name:'Under-18',roster:Array.from({length:14},(_,i)=>youthPlayer(i+14,16+i%2)),results:[]}},graduates:[],local:[]};st.youth.teams.u18.roster[0].n='Dragan Tattersall';st.youth.teams.u18.roster[0].age=17;}
 if(!st.scouting)st.scouting={reports:[],nextId:0,history:[],lastSearch:0};
 st.trainingReports=st.trainingReports||[];st.medicalCases=st.medicalCases||[];st.transferLog=st.transferLog||[];
}
function staffWeek__v5(){initDepartments();staffWeek__v4();academyWeek();scoutWeek();footballWeek();}
function initVolunteers(){for(const [k,[n,role,belief]] of Object.entries(VOL)){const id='vol_'+k;if(!PEOPLE[id])PEOPLE[id]={id,n,role,belief,age:44,rel:60,wants:'Help the local club grow.'};}}
function staffWeek__v6(){initVolunteers();staffWeek__v5();ensureProfiles35();if(!st.staff.comm&&st.week%3===0){st.supporterBase+=1;st.log.push({who:'vol_comm',did:'Organised a school visit and local football session.',say:'One new regular supporter joined.',tag:'people'});}if(!st.staff.ops&&st.week%4===0)st.log.push({who:'vol_ops',did:'Prepared the pitch and checked matchday facilities.',say:'Volunteer work completed.',tag:'people'});if(!st.staff.med&&st.medicalCases.some(c=>c.left>0))st.log.push({who:'vol_med',did:'Reviewed '+st.medicalCases.filter(c=>c.left>0).length+' injured players.',say:'Basic recovery plan in place.',tag:'people'});if(!st.staff.com&&!st.sponsorWeeks&&!st.sponsorDue&&st.week%6===0){sponsorSearch();st.log.push({who:'vol_com',did:'Started talks with local businesses.',say:'A sponsor search is underway.',tag:'money'});}for(const p of allPlayers35()){const a=st.playerHistory[p.n].ability;if(a.at(-1)?.ab!==p.ab)a.push({year:st.year,week:st.week,ab:p.ab});}}
const level=k=>st.staffLevels[k]||0;
function hireRoom__v1(k,id){hireRoom__v0(k,id);if(st.staff[k]&&level(k)===0)st.staffLevels[k]=1;ensureCareers();}
function upgradeStaff__v1(k){upgradeStaff__v0(k);if(st.upgrades[k]&&level(k)<2)st.staffLevels[k]=2;ensureCareers();}
function staffWeek__v7(){staffWeek__v6();ensureCareers();careersWeek();for(const k of Object.keys(VOL)){const c=st.staffCareer[roomHead(k)];if(c)c.tenure++;}}
function staffRecord37(id){if(!st.staffCareer[id])st.staffCareer[id]={skill:40+hsh(id)%35,ambition:35+hsh(id+'amb')%55,loyalty:40+hsh(id+'loy')%55,tenure:0};const c=st.staffCareer[id];if(!c.history)c.history=[];if(c.morale==null)c.morale=65;return c;}
function teamQuality37(k){const ids=[roomHead(k),...(st.departmentPeople[k]||[])];return ids.reduce((n,id)=>n+staffRecord37(id).skill,0)/ids.length;}
function staffMove37(k,id,destination){
 const c=staffRecord37(id),p=PEOPLE[id];c.history.unshift({year:st.year,week:st.week,event:'Joined '+destination});st.staffAlumni.unshift({id,club:destination,role:p.role});st.staffAlumni=st.staffAlumni.slice(0,40);
 if(id===roomHead(k)&&st.staff[k]){
 // Preserve the funded post and team; promote an assistant or appoint an interim lead without extra wages.
 const team=st.departmentPeople[k],replacement=team.shift();
 if(replacement){st.staff[k].id=replacement;PEOPLE[replacement].role=ROOMS[k].n+' interim lead';staffRecord37(replacement).history.unshift({year:st.year,week:st.week,event:'Promoted to interim lead'});}
 else{const newId='interim_'+k+'_'+(++st.staffSerial);PEOPLE[newId]={id:newId,n:STAFF_NAMES[st.staffSerial%STAFF_NAMES.length],role:ROOMS[k].n+' interim lead',age:38,belief:'Maintain continuity.',rel:55,wants:'Prove myself.'};st.staff[k].id=newId;staffRecord37(newId);}
 }else{const team=st.departmentPeople[k];const idx=team.indexOf(id);if(idx>=0)team.splice(idx,1);}
 followNews(roomHead(k),p.n+' has accepted another job',p.role+' moves to '+destination+'. The department continues under its existing resources.');syncTeams37();
}
function staffMobility37(){
 for(const k of Object.keys(VOL)){
 if(!st.staff[k])continue;
 const ids=[roomHead(k),...(st.departmentPeople[k]||[])];
 for(const id of ids){const c=staffRecord37(id);if(id!==roomHead(k))c.tenure++;if(st.week%6===0)c.skill=Math.min(95,c.skill+(Math.random()<.5?1:0));c.morale=clamp(c.morale+(st.cash<2000?-2:st.last?.res==='W'?1:0),0,100);
 if(c.tenure>=16&&c.skill>=55&&c.ambition>65&&clock()-(st.staffOfferFlags[id]||0)>20&&st.week%6===0&&Math.random()<.12){st.staffOfferFlags[id]=clock();const dest=CLUBS.filter(x=>x[0]!=='LHA')[(hsh(id)+st.year)%15][1];if(c.ambition-c.loyalty/2+(65-c.morale)/2>35){staffMove37(k,id,dest);break;}else{c.history.unshift({year:st.year,week:st.week,event:'Declined approach from '+dest});post('report',id,PEOPLE[id].n+' stays',dest+' made an approach, but the employee chose to remain.');}}
 }
 }
}
ACT.staff37=d=>{const p=PEOPLE[d.x],c=staffRecord37(d.x);sheet('<div class="rhead">'+face(p,56)+'<div class="grow"><h1>'+p.n+'</h1><div class="small dim">'+p.role+'</div></div></div><div class="panel kv"><span>Expertise</span><b>'+c.skill+'</b><span>Ambition</span><b>'+c.ambition+'</b><span>Loyalty</span><b>'+c.loyalty+'</b><span>Morale</span><b>'+c.morale+'</b><span>Weeks in post</span><b>'+c.tenure+'</b></div><h2>CAREER HISTORY</h2>'+c.history.map(e=>'<div class="panel small">'+e.year+' · '+e.event+'</div>').join('')+'<button class="btn" data-a="close">Back</button>');return 'nr';};
function staffWeek__v8(){staffWeek__v7();staffMobility37();externalWeek37();relationshipWeek37();}
function staffWeek__v9(){st.weekExpanded=false;staffWeek__v8();}
function init39__v0(){
 if(!st.institution)st.institution={case:null,history:[],serial:0,nextReview:0,review:null,training:null,academy:null,allowance:900,spend:0,year:st.year};
 const d=st.institution;if(d.year!==st.year){d.year=st.year;d.spend=0;d.nextReview=0;}return d;
}
function start39(){
 const d=init39(),n=needs39()[0];if(d.case||clock()<d.nextReview||n.need<3)return;
 d.case={id:++d.serial,pos:n.pos,reason:n.gap?'Squad depth':'First-team quality',baseline:n.quality,status:'searching',requested:clock(),due:clock()+6,observations:[]};
 st.log.push({who:st.manager,did:'Agreed '+n.pos+' as squad priority with academy and recruitment.',say:'Finance will review proposals before committing funds.',tag:'people'});
}
function institutionWeek39(){
 const d=init39(),ns=needs39(),n=ns[0],tr=st.trainingReports[0];
 d.training={focus:n.pos==='FW'?'Finishing':n.pos==='DF'?'Defensive organisation':n.pos==='GK'?'Goalkeeping':'Ball retention',sessions:tr?.sessions||3,improved:tr?.improved||[]};
 const ready=st.youth.teams.u18.roster.filter(p=>p.age>=17&&p.ab>=39).sort((a,b)=>b.ab-a.ab);
 d.academy={ready:ready.map(p=>p.n),matching:ready.filter(p=>p.pos===n.pos).map(p=>p.n)};
 if(!d.case){start39();return;}
 const c=d.case,need=ns.find(x=>x.pos===c.pos);
 if(c.status==='reviewing'&&clock()>=c.due){const apps=Math.max(0,st.playerHistory[c.player]?.seniorApps||0),detail=c.player+': '+apps+' senior appearances; position quality '+c.baseline+' → '+need.quality+'. '+money(c.fee)+' fee, '+money(c.wage)+'/wk. Forecast '+money(forecast38())+'/wk.';d.review={title:'Four-week football review',detail};followNews('meg',d.review.title,detail);close39(c,'completed',detail);return;}
 if(c.status!=='searching')return;
 const youth=ready.find(p=>p.pos===c.pos),reports=st.scouting.reports.filter(r=>r.pos===c.pos&&r.status==='observed'&&r.confidence>=(st.staff.rec?65:45));
 c.observations=reports.slice(0,5).map(r=>r.n);
 const target=reports.filter(r=>finance39(r.fee,r.wage).ok&&(r.ab>=need.quality+1||need.gap>0)).sort((a,b)=>b.ab-a.ab)[0];
 const windowOpen=st.week<=6||st.week>=24&&st.week<=30;
 if(youth&&finance39(0,academyActive()?35:15).ok&&senior36().length<24&&(need.gap>0||st.mandate.first==='Develop youth'||youth.ab>=need.quality-4)&&(!target||st.plan==='academy'||youth.ab>=target.ab-5)){execute39(youth,c,true);return;}
 if(target&&windowOpen&&senior36().length<23){execute39(target,c,false);return;}
 if(clock()>=c.due){const reason=!windowOpen&&target?'Transfer window closed; shortlist retained.':reports.length&&!reports.some(r=>finance39(r.fee,r.wage).ok)?'Finance rejected available options.':'No suitable improvement at present.';d.review={title:'Selection plan update',detail:c.pos+': '+reason};close39(c,'deferred',reason);}
}
function staffWeek__v10(){init39();staffWeek__v9();institutionWeek39();}

/* V4.0 — coordinated football assignments and evidence-led scouting. */
function init39__v1(){const d=init39__v0();if(!d.cases)d.cases=d.case?[d.case]:[];d.plans=d.plans||{};d.minutes=d.minutes||[];d.cooldowns=d.cooldowns||{};return d;}
function openPlans40(){const d=init39();for(const n of needs39()){if(d.cases.length>=(st.staff.rec?3:2))break;if(n.need<3||d.cases.some(c=>c.pos===n.pos)||(d.cooldowns[n.pos]||0)>clock())continue;d.cases.push({id:++d.serial,pos:n.pos,reason:n.gap?'Squad depth':'First-team quality',baseline:n.quality,status:'searching',requested:clock(),due:clock()+14,observations:[]});}d.case=d.cases.find(c=>c.status==='searching')||d.cases[0]||null;}
function annual40(){const weeks=Math.max(1,32-st.week),wages=senior36().reduce((n,p)=>n+(st.playerHistory[p.n]?.contract?.wage||0),0),upkeep=Object.entries(st.development).filter(([k,v])=>v.state==='open').reduce((n,[k])=>n+DEV[k].upkeep,0);const income=Math.round(gateReceipts38()/2)+(isOpen('clubhouse')?Math.round(attendance()*.13/2):0)+(isOpen('shop')?Math.round(attendance()*.17/2):0)+st.sponsor;return {weeks,wages,upkeep,income,cost:income-forecast38(),closing:st.cash+weeks*forecast38(),departments:[['First team',wages],['Recruitment',st.staff.rec?.wage||0],['Academy',0],['Medical',st.staff.med?.wage||0],['Commercial',st.staff.com?.wage||0],['Operations',st.staff.ops?.wage||0],['Community',st.staff.comm?.wage||0]]};}
function conflict40(c,p,y){const d=init39();if(!p||!y||st.plan!=='academy'||p.ab-y.ab<5||p.fee<=finance39().remaining||hasOpen('institution-budget')||d.conflictYear===st.year)return false;if(p.fee>(st.staff.rec?st.departmentBudget*15:600)||p.wage>st.wageCeiling||finance39(p.fee,p.wage).projected<reserve())return false;const m=post('institution-budget','meg','Board: youth pathway or recruitment investment?',mgr().n+' recommends '+p.n+' for '+money(p.fee)+'. Lars recommends '+y.n+'. Finance can fund the transfer only with an increased seasonal allowance.',[['youth','Retain budget; prioritise youth'],['increase','Increase recruitment allowance'],['hold','Retain existing plan']],3);m.caseId=c.id;m.targetFee=p.fee;c.boardPending=m.id;d.conflictYear=st.year;return true;}
institutionWeek39=function(){
 const d=init39(),n=needs39()[0],tr=st.trainingReports[0];openPlans40();observe40();youthPlans40();d.training={focus:{GK:'Goalkeeping',DF:'Defensive organisation',MF:'Ball retention',FW:'Finishing'}[n.pos],sessions:tr?.sessions||3,improved:tr?.improved||[]};
 const ready=st.youth.teams.u18.roster.filter(p=>p.age>=17&&p.ab>=39).sort((a,b)=>b.ab-a.ab);d.academy={ready:ready.map(p=>p.n),matching:ready.filter(p=>p.pos===n.pos).map(p=>p.n)};
 for(const c of d.cases.slice()){
 const need=needs39().find(x=>x.pos===c.pos);
 if(c.status==='reviewing'&&clock()>=c.due){const apps=Math.max(0,(st.playerHistory[c.player]?.seniorApps||0)-(c.startApps||0)),detail=c.player+': '+apps+' senior appearances; position quality '+c.baseline+' → '+need.quality+'. '+money(c.fee)+' fee, '+money(c.wage)+'/wk. Forecast '+money(forecast38())+'/wk.';d.review={title:'Four-week football review',detail};followNews('meg',d.review.title,detail);close39(c,'completed',detail);continue;}
 if(c.status!=='searching'||c.boardPending&&st.mail.some(m=>m.id===c.boardPending&&m.status==='open'))continue;
 const youth=ready.find(p=>p.pos===c.pos&&st.youth.teams.u18.roster.includes(p)),reports=st.scouting.reports.filter(r=>r.pos===c.pos&&r.status==='observed'&&(r.observations||[]).length>=2&&r.confidence>=(st.staff.rec?72:60)).sort((a,b)=>b.ab-a.ab);
 c.observations=st.scouting.reports.filter(r=>r.pos===c.pos&&r.status==='observed').slice(0,5).map(r=>r.n);
 const potential=reports.find(r=>r.ab>=need.quality+1||need.gap>0),target=reports.find(r=>finance39(r.fee,r.wage).ok&&(r.ab>=need.quality+1||need.gap>0)),windowOpen=st.week<=6||st.week>=24&&st.week<=30;
 if(windowOpen&&conflict40(c,potential,youth))continue;
 if(!c.preferRecruit&&youth&&finance39(0,academyActive()?35:15).ok&&senior36().length<24&&(need.gap>0||st.mandate.first==='Develop youth'||youth.ab>=need.quality-4)&&(!target||st.plan==='academy'||youth.ab>=target.ab-5)){const apps=st.playerHistory[youth.n]?.seniorApps||0;execute39(youth,c,true);c.startApps=apps;continue;}
 if(target&&windowOpen&&senior36().length<23){const apps=st.playerHistory[target.n]?.seniorApps||0;execute39(target,c,false);c.startApps=apps;continue;}
 if(clock()>=c.due){const reason=!windowOpen&&target?'Transfer window closed; shortlist retained.':reports.length&&!reports.some(r=>finance39(r.fee,r.wage).ok)?'Finance rejected available options.':'No suitable improvement at present.';d.review={title:'Selection plan update',detail:c.pos+': '+reason};close39(c,'deferred',reason);}
 }d.case=d.cases.find(c=>c.status==='searching')||d.cases[0]||null;
};

/* V4.1: continuous work within real operational limits. */
function init41__v0(){
 const d=init39();if(!d.operations)d.operations={year:st.year,budgets:{rec:12,acad:12},spent:{rec:0,acad:0},weekSpend:{rec:0,acad:0},watch:null,lastWatch:0,meetings:[],nextMeeting:0,leagueArchive:[],intake:[],coach:{u15:'Alan Marsh',u18:'Lars Hill'}};
 const o=d.operations;if(o.year!==st.year){o.year=st.year;o.spent={rec:0,acad:0};o.weekSpend={rec:0,acad:0};o.watch=null;o.nextMeeting=0;}
 return o;
}
function proactive41(){
 const o=init41(),d=init39(),interval=st.staff.rec?(level('rec')>=2?1:2):3;
 if(clock()-o.lastWatch<interval)return;
 if(!spend41('rec',st.staff.rec?8:4))return;
 o.lastWatch=clock();
 const n=outlook41()[0],pos=n.pos;
 // A watchlist observation is not a transfer instruction.
 const candidates=st.scouting.reports.filter(r=>r.status==='observed'&&r.watch&&r.pos===pos&&(r.observations||[]).length<3);
 let r=candidates[0];
 if(r){const rating=clamp(r.ab+(Math.random()<.5?-1:1),30,80);r.confidence=Math.min(98,r.confidence+12);r.observations.push({year:st.year,week:st.week,rating,confidence:r.confidence});r.ab=Math.round((r.ab+rating)/2);}
 else{const seq=++st.scouting.nextId,ab=(st.staff.rec?46:39)+Math.floor(Math.random()*13)+Math.max(0,st.tier)*3,confidence=st.staff.rec?65:50;const names=['Peter Finch','Alan Cross','Richard Moss','James Ward','Neil Cook','Chris Grant','Martin Reed','David West','Paul Fox','Ian Hall','Mark Shaw','Robert Dale'];r={id:seq,n:names[seq%12]+' '+seq,club:CLUBS.filter(x=>x[0]!=='LHA')[(seq*3)%15][1],pos,age:18+seq%6,ab,potential:Math.min(85,ab+8+seq%8),fee:st.staff.rec?Math.max(400,Math.round((ab-42)*100)):0,wage:Math.max(12,18+Math.round((ab-40)*1.5)),confidence,year:st.year,week:st.week,status:'observed',watch:true,observations:[{year:st.year,week:st.week,rating:ab,confidence}]};st.scouting.reports.unshift(r);}
 o.watch={pos,reason:n.expiring?'Contract succession':n.older?'Ageing squad':'Future talent',name:r.n,week:st.week};st.scouting.reports=st.scouting.reports.slice(0,60);
}
function meeting41__v0(){
 const o=init41(),d=init39();if(clock()<o.nextMeeting)return;o.nextMeeting=clock()+8;
 const f=forecast38()-o.budgets.rec-o.budgets.acad,n=outlook41()[0],a=d.academy?.ready?.length||0;
 o.meetings.unshift({year:st.year,week:st.week,football:n.pos+' · '+n.quality+'/'+n.target,recruitment:n.expiring+' expiring contracts, '+n.older+' ageing players',academy:a+' prospects eligible for senior review',finance:money(f)+'/wk after operating allowances',decision:f<0?'Protect cash; no extra operating commitments.':'Maintain delegated budgets; continue scouting and youth work.'});o.meetings=o.meetings.slice(0,12);
 if(f< -60&&st.cash<reserve()+2500&&!hasOpen('operating-budget')&&o.lastEscalation!==st.year){o.lastEscalation=st.year;post('operating-budget','meg','Board: protect the cash reserve','The football departments need to continue work, but the forecast is '+money(f)+'/wk after operating allowances. Finance recommends a temporary spending reduction.',[['reduce','Reduce scouting and academy allowances'],['hold','Retain current operating allowances']],3);}
}
function staffWeek__v11(){const o=init41();o.weekSpend={rec:0,acad:0};staffWeek__v10();proactive41();meeting41();ensureCareers();}

/* V4.2 — department capacity is a budgeted, human process. */

function init41__v1(){const o=init41__v0();if(!o.extraYear||o.extraYear!==st.year){o.extraYear=st.year;for(const k of ['first','med','com','ops','comm','fin']){o.spent[k]=0;o.weekSpend[k]=0;}}
 for(const [k,b] of Object.entries({first:12,med:8,com:8,ops:12,comm:8,fin:4})){if(o.budgets[k]==null)o.budgets[k]=b;if(o.spent[k]==null)o.spent[k]=0;if(o.weekSpend[k]==null)o.weekSpend[k]=0;}
 o.coachRecords=o.coachRecords||{u15:{name:'Alan Marsh',skill:48,focus:'Fundamentals',weeks:0,improved:0},u18:{name:'Lars Hill',skill:57,focus:'Senior readiness',weeks:0,improved:0}};o.results=o.results||{};o.marketEvents=o.marketEvents||[];o.lastWork=o.lastWork||{};return o;}
function operating42(k,cost,fn){
 const o=init41();if(o.lastWork[k]===clock())return;o.lastWork[k]=clock();
 if(!spend41(k,cost)){o.results[k]={week:st.week,detail:'Work deferred: operating resources or cash reserve insufficient.',cost:0};return;}
 o.results[k]={week:st.week,detail:fn(),cost};
}
function departmental42__v0(){
 const o=init41();for(const c of Object.values(o.coachRecords))c.weeks++;
 operating42('first',4,()=>{const p=senior36().filter(p=>p.age<=23&&p.ab<70&&!st.medicalCases.some(c=>c.n===p.n&&c.left>0)).sort((a,b)=>a.ab-b.ab)[0];if(p&&Math.random()<.20){p.ab++;return p.n+' improved following targeted coaching.';}return 'Targeted training completed; no measurable ability change.';});
 if(st.medicalCases.some(c=>c.left>0))operating42('med',4,()=>{const c=st.medicalCases.find(c=>c.left>0);if(c&&Math.random()<(st.staff.med?.55:.25)){c.left=Math.max(0,c.left-1);return c.n+' recovery shortened by one week.';}return 'Injury reviewed; existing recovery estimate retained.';});
 if(st.sponsorDue>1)operating42('com',4,()=>{if(st.staff.com&&Math.random()<.3){st.sponsorDue=Math.max(1,st.sponsorDue-1);return 'Sponsor discussions accelerated.';}return 'Local sponsor contacts followed up.';});
 if(Object.values(st.projects).some(p=>p.state==='building')||Object.values(st.development).some(p=>p.state==='building'))operating42('ops',4,()=>{const project=Object.values(st.development).find(p=>p.state==='building'&&p.left>1);if(project&&st.staff.ops&&Math.random()<.25){project.left--;return 'Construction advanced by one week.';}return 'Construction progress inspected.';});
 if(st.week%3===0)operating42('comm',4,()=>{st.supporterBase+=st.staff.comm?3:1;return 'Local outreach added '+(st.staff.comm?3:1)+' regular supporters.';});
 if(st.week%4===0)operating42('fin',2,()=>{const a=annual40();return 'Cash forecast reviewed: '+money(a.closing)+' at season end.';});
}
function competing42(){
 const o=init41();if(st.week%3!==0)return;
 const candidates=st.scouting.reports.filter(r=>r.status==='observed'&&(r.observations||[]).length>=2&&r.ab>=49);
 const r=candidates.find(r=>!r.rivalClock||clock()-r.rivalClock>=12);if(!r)return;r.rivalClock=clock();
 const rival=CLUBS.filter(x=>x[0]!=='LHA')[(r.id+st.year)%15][1];
 if(r.ambition==null){r.ambition=35+hsh(r.n)%55;r.localLoyalty=30+hsh(r.n+'local')%65;}
 const appeal=st.tier*5+(st.staff.rec?5:0)+r.localLoyalty/3-r.ambition/4;
 if(Math.random()<.32&&appeal<18){r.status='unavailable';r.destination=rival;o.marketEvents.unshift({year:st.year,week:st.week,name:r.n,detail:'Joined '+rival+' instead of remaining available.'});}
 else{o.marketEvents.unshift({year:st.year,week:st.week,name:r.n,detail:rival+' registered interest; player remains available.'});}
 o.marketEvents=o.marketEvents.slice(0,20);
}
function meeting41__v1(){
 const o=init41(),due=clock()>=o.nextMeeting;meeting41__v0();if(!due)return;
 const m=o.meetings[0];if(!m)return;const n=outlook41()[0],cash=forecast38()-Object.values(o.budgets).reduce((a,b)=>a+b,0);
 m.managerView=n.need>5?'Prioritise immediate first-team reinforcement.':'Maintain the current core.';
 m.academyView=(init39().academy?.ready?.length||0)>0?'Give eligible graduates a pathway before paying fees.':'Develop the next intake before expecting senior output.';
 m.financeView=cash<0?'Reduce discretionary commitments.':'Existing commitments are affordable under the current forecast.';
 m.agreed=cash<0?'Protect reserves; continue only affordable work.':n.need>5?'Compare academy and market options before signing.':'Continue succession scouting and development.';
}
function staffWeek__v12(){staffWeek__v11();departmental42();competing42();}

/* V4.3 — persistent non-football work, within existing operating allowances. */
function support43(){const o=init41();return o.support||(o.support={partners:[{name:'Mill Lane Bakery',stage:'lead',progress:0,value:12},{name:'Harrow Motors',stage:'lead',progress:0,value:18},{name:'Station Inn',stage:'lead',progress:0,value:10}],ground:78,volunteers:6,community:[{name:'Local primary school',trust:20},{name:'Supporters association',trust:30}],medical:{},history:[],last:0});}
function note43(k,t){const x=support43();x.history.unshift({k,t,year:st.year,week:st.week});x.history=x.history.slice(0,40);return t;}
function supportWeek43(){const x=support43();if(x.last===clock())return;x.last=clock();
 for(const p of x.partners)if(p.stage==='active'&&clock()>=p.end){st.net-=p.value;p.stage='renewal';p.progress=0;note43('com',p.name+' contract expired.');}
 if(st.week%2===0){const p=x.partners.find(p=>p.stage!=='active');if(p)operating42('com',4,()=>{p.progress+=st.staff.com?2:1;if(p.progress>=4){p.stage='active';p.end=clock()+26;st.net+=p.value;return note43('com',p.name+' signed for 26 weeks at '+money(p.value)+'/wk.');}p.stage='negotiating';return note43('com',p.name+' discussions '+p.progress+'/4.');});}
 for(const c of st.medicalCases.filter(c=>c.left>0)){let r=x.medical[c.n]||(x.medical[c.n]={reviews:0,initial:c.left,remaining:c.left});r.remaining=c.left;}
 if(st.medicalCases.some(c=>c.left>0))operating42('med',4,()=>{const c=st.medicalCases.find(c=>c.left>0),r=x.medical[c.n];r.reviews++;if(Math.random()<(st.staff.med?.55:.25))c.left=Math.max(0,c.left-1);r.remaining=c.left;return note43('med',c.n+' reviewed; '+c.left+' weeks remaining.');});
 x.ground=Math.max(35,x.ground-1);
 if(x.ground<85)operating42('ops',4,()=>{x.ground=Math.min(100,x.ground+(st.staff.ops?4:2));return note43('ops','Pitch and ground maintenance: condition '+x.ground+'%.');});
 if(st.week%3===0)operating42('comm',4,()=>{const p=x.community.slice().sort((a,b)=>a.trust-b.trust)[0];p.trust=Math.min(100,p.trust+(st.staff.comm?12:7));if(p.trust>=50&& !p.joined){p.joined=true;x.volunteers+=2;st.supporterBase+=8;return note43('comm',p.name+' partnership established; two volunteers recruited.');}st.supporterBase+=st.staff.comm?3:1;return note43('comm',p.name+' outreach; relationship '+p.trust+'/100.');});
}
function departmental42__v1(){supportWeek43();departmental42__v0();}
function initiatives44(){const o=init41();return o.initiatives||(o.initiatives={active:[],history:[],seq:0});}
function time45(){const o=init41();if(!o.time)o.time={week:clock(),agenda:[],used:{},deferred:{},entries:[],assignments:{},priority:{}};const t=o.time;if(t.week!==clock()){t.week=clock();t.agenda=[];t.used={};t.deferred={};t.entries=[];}return t;}
function distribute45(){const t=time45(),n=Math.max(0,support43().volunteers-6),keys=['rec','acad','comm','ops','com','med'];for(const k of keys)t.assignments[k]=Math.max(0,Math.floor(n/keys.length)+(keys.indexOf(k)<n%keys.length?1:0));return t.assignments;}
function use45(k,h,work){const t=time45();if((t.used[k]||0)+h>capacity45(k)){t.deferred[k]=(t.deferred[k]||0)+1;return false;}t.used[k]=(t.used[k]||0)+h;t.entries.push({k,h,work});return true;}
function ownerLimit45(){return 8;}
function ownerUsed45(){return time45().agenda.reduce((n,x)=>n+x.hours,0);}
function ownerSlot45(name,h){if(ownerUsed45()+h>ownerLimit45())return false;time45().agenda.push({name,hours:h});return true;}
function available44__v0(k){const p=INIT44[k],a=initiatives44();if(!p)return 'Unknown initiative';if(a.active.some(x=>x.key===k))return 'Already underway';if(a.history.some(x=>x.key===k&&clock()-x.ended<6))return 'Recently completed';if(k==='recovery'&&!st.medicalCases.some(c=>c.left>0))return 'No injured players';if(k==='pitch'&&support43().ground>=90)return 'Ground already in good condition';if(k==='business'&&support43().partners.some(p=>p.ownerLead&&p.stage!=='active'))return 'Previous lead still being pursued';if(p.cost>0&&!canSpend(p.cost))return 'Finance: materials not affordable';if(ownerUsed45()+1>ownerLimit45())return 'No time for another meeting this week';return '';}
function commission44(k){const p=INIT44[k],blocked=available44(k);if(blocked){toast(blocked);return false;}if(!ownerSlot45('Brief '+ROOMS[p.room].n,1))return false;const a=initiatives44(),n=outlook41()[0];st.cash-=p.cost;const x={id:++a.seq,key:k,started:clock(),last:clock(),done:0,spent:p.cost,pos:n.pos,outputs:[],gain:0,hours:0,delays:0};a.active.push(x);remember('Chairman commissioned '+p.title);toast('Agreed with the department. Work starts next week.');return true;}
function step44(x){const p=INIT44[x.key],o=init41(),support=support43(),d=init39();if(x.last===clock())return;x.last=clock();if(!use45(p.room,p.hours,p.title)){x.delays=(x.delays||0)+1;return;}x.hours=(x.hours||0)+p.hours;x.done++;
 if(x.key==='youth'){const eligible=st.youth.teams.u18.roster.filter(q=>q.ab<q.potential);if(eligible.length&&Math.random()<coachChance42('u18',academyActive())){const q=chooseYouth42('u18',eligible);q.ab++;x.gain++;x.outputs.push(q.n+' improved');}}
 if(x.key==='business'&&x.done===p.duration){const trust=PEOPLE[roomHead('com')]?.rel||50;if(Math.random()<.35+trust/200){const name=['Harrow Printing Works','County Building Supplies','Market Street Grocer','Harrow Engineering'][x.id%4]+' '+x.id;support.partners.push({name,stage:'lead',progress:0,value:18+Math.max(0,st.tier)*6,ownerLead:true});x.gain++;}}
 if(x.key==='squad'){let c=d.cases.find(c=>c.pos===x.pos&&c.status==='searching');if(!c&&!d.cases.some(c=>c.pos===x.pos)){const n=needs39().find(q=>q.pos===x.pos);c={id:++d.serial,pos:x.pos,reason:'Chairman-commissioned succession review',baseline:n.quality,status:'searching',requested:clock(),due:clock()+14,observations:[]};d.cases.push(c);}if(c){const r=st.scouting.reports.find(r=>r.pos===c.pos&&r.status==='observed'&&(r.observations||[]).length<3);if(r){r.observations=r.observations||[{year:r.year,week:r.week,rating:r.ab,confidence:r.confidence}];r.confidence=Math.min(98,r.confidence+12);r.observations.push({year:st.year,week:st.week,rating:r.ab,confidence:r.confidence});x.gain++;}else{const seq=++st.scouting.nextId,ab=42+Math.floor(Math.random()*12)+Math.max(0,st.tier)*3;st.scouting.reports.unshift({id:seq,n:'Alex '+['Reed','Ward','Moss','Lane'][seq%4]+' '+seq,club:'Local football',pos:c.pos,age:19+seq%8,ab,fee:0,wage:Math.max(15,ab-25),confidence:50,year:st.year,week:st.week,status:'observed',observations:[{year:st.year,week:st.week,rating:ab,confidence:50}]});x.gain++;}c.lastScout=clock();}}
 if(x.key==='local'&&x.done===p.duration){const partner=support.community.slice().sort((a,b)=>b.trust-a.trust)[0],gained=partner.trust>=45?2:1;support.volunteers+=gained;st.supporterBase+=gained*5;partner.trust=Math.min(100,partner.trust+8);x.gain=gained;}
 if(x.key==='pitch'){const before=support.ground;support.ground=Math.min(100,support.ground+(st.staff.ops?5:3));x.gain+=support.ground-before;}
 if(x.key==='recovery'){const c=st.medicalCases.find(c=>c.left>0);if(c&&Math.random()<(st.staff.med?.65:.4)){c.left--;x.gain++;}}
}
function run44(){const a=initiatives44();for(const x of a.active.slice()){step44(x);const p=INIT44[x.key];if(x.done>=p.duration){x.ended=clock();x.result=x.key==='youth'?x.gain+' additional ability improvements':x.key==='business'?(x.gain?'New sponsor lead; negotiations continue.':'No viable new lead'):x.key==='squad'?x.gain+' succession scouting observations':x.key==='local'?x.gain+' volunteers recruited and allocated to departments':x.key==='pitch'?x.gain+' condition points restored':x.gain+' injury weeks saved';a.history.unshift(x);a.active=a.active.filter(q=>q!==x);followNews(roomHead(p.room),p.title+' — review',x.result+'. '+(x.hours||0)+' staff hours; '+money(x.spent)+' direct costs.');st.because.push(['Your initiative',p.title+': '+x.result]);}}a.history=a.history.slice(0,30);}
ACT.commission44=d=>{if(commission44(d.x))$('#sheet').classList.remove('on');};
ACT.priority45=d=>{const p=INIT44[d.x];if(!p||!initiatives44().active.some(x=>x.key===d.x))return;const t=time45();if(t.priority[p.room]===d.x){delete t.priority[p.room];return;}t.priority[p.room]=d.x;toast('Department will prioritise this work next week.');};
ACT.cancel45=d=>{const a=initiatives44(),x=a.active.find(x=>x.key===d.x);if(!x)return;x.ended=clock();x.result='Stopped by chairman; work completed so far remains.';a.history.unshift(x);a.active=a.active.filter(q=>q!==x);delete time45().priority[INIT44[x.key].room];};
operating42=function(k,cost,fn){const o=init41();if(o.lastWork[k]===clock())return;o.lastWork[k]=clock();const before=st.cash;if(!spend41(k,cost)){o.results[k]={week:st.week,detail:'Deferred: department time or material budget unavailable.',cost:0};return;}o.results[k]={week:st.week,detail:fn(),cost:before-st.cash};};
function staffWeek__v13(){const t=time45();for(const x of initiatives44().active)if(t.priority[INIT44[x.key].room]===x.key)step44(x);staffWeek__v12();run44();}

/* V4.5 — gameplay reset: surface meaningful decisions, hide routine detail. */
function opportunities46__v0(){const x=support43(),d=init39(),o=init41(),n=outlook41()[0],list=[];
 const add=(key,title,body,why)=>{if(!available44(key))list.push({key,title,body,why});};
 if(st.medicalCases.some(c=>c.left>0)){const c=st.medicalCases.find(c=>c.left>0);add('recovery',c.n+' needs recovery support',c.left+' weeks estimated absence. Medical can prioritise his rehabilitation.','Football');}
 if(n.need>=4||n.expiring>0)add('squad',n.pos+' succession concern',n.expiring?n.expiring+' contracts nearing expiry. Plan ahead before the squad loses depth.':'The manager has identified a weakness in this position.','Football');
 const young=st.youth.teams.u18.roster.filter(p=>p.age>=17&&p.ab<p.potential).sort((a,b)=>b.potential-a.potential)[0];if(young&&young.potential-young.ab>=5)add('youth',young.n+' has room to grow','Lars could give the youth group extra coaching within existing resources.','Academy');
 const lead=x.partners.find(p=>p.stage!=='active');if(!lead&&x.partners.length<6)add('business','Expand the local business network','Existing sponsors are active. An introduction could open a new relationship.','Commercial');
 const partner=x.community.find(p=>p.trust>=35);if(partner&&x.volunteers<18)add('local',partner.name+' can help', 'Use this relationship to recruit people for the club.','Community');
 if(x.ground<70)add('pitch','Mill Lane needs attention','Pitch condition '+x.ground+'%. Restore it before home performances suffer.','Ground');
 return list;
}
function ownerLimit46(){return Infinity;}
ownerLimit45=ownerLimit46;
ownerSlot45=function(name,h){const t=time45();if(t.agenda.some(x=>x.name===name))return false;t.agenda.push({name,hours:h});return true;};
function nextOpportunity46(){const t=time45();return t.agenda.filter(x=>x.person).length;}
function work48(k,sections){let selected=sections.filter(x=>sectionType48(x.title,k)==='work');const seen=new Set();selected=selected.filter(x=>!seen.has(x.title)&&(seen.add(x.title),true));if(k==='acad'){const key=st.youthFocus48||'u18',t=st.youth.teams[key],l=youthLeague41(t);return '<div class="quick47 two47">'+['u15','u18'].map(q=>'<button class="btn '+(q===key?'pri':'')+'" data-a="youthfocus48" data-x="'+q+'">'+q.toUpperCase()+'</button>').join('')+'</div><h2>'+key.toUpperCase()+' SQUAD</h2><div class="panel scroll"><table><tr><th>Player</th><th>Age</th><th>Ability</th><th>Apps</th></tr>'+t.roster.map(p=>'<tr><td><span class="pos">'+p.pos+'</span>'+playerLink(p)+'</td><td>'+p.age+'</td><td>'+stars(p.ab)+'</td><td>'+p.apps+'</td></tr>').join('')+'</table></div><h2>LEAGUE TABLE</h2><div class="panel">'+tableHTML(l.table,true)+'</div><h2>RECENT RESULTS</h2><div class="panel">'+(t.results.slice(0,5).map(r=>'<div class="row"><span class="grow">'+r.opponent+'</span><b>'+r.gf+'–'+r.ga+'</b></div>').join('')||'No matches yet.')+'</div>'+selected.filter(x=>/SENIOR PATHWAY|YOUTH INTAKE|INDIVIDUAL DEVELOPMENT|LOCAL OBSERVATIONS/.test(x.title)).map(x=>x.html).join('');}return selected.map(x=>x.html).join('')||'<div class="panel small dim">No reports yet.</div>';}

/* V4.8 — subtraction release (game-feel charter §5–§6). No new systems: Home is the week again,
   staff decisions are shown not approved, no hour meters, the chairman acts through structure. */
// Medical decides treatment priorities; the chairman does not prioritise individual players' rehab.
function available44__v1(k){if(k==='recovery')return 'Medical decides treatment priorities';return available44__v0(k);}
// The academy opportunity is about the group and its resources, never one boy.
function opportunities46__v1(){return opportunities46__v0().map(q=>{if(q.key!=='youth')return q;const n=st.youth.teams.u18.roster.filter(p=>p.ab<p.potential-4).length;return {...q,title:'The U18 group has room to grow',body:'Lars sees '+n+' boys well below their potential. Extra sessions need his coaches’ time, not your selection.'};});}
proactive41=function(){const r=rec49(),o=init41(),paid=!!st.staff.rec;if(r.last===clock())return;r.last=clock();r.blocked='';const reports=st.scouting.reports,ns=outlook41(),positions=['GK','DF','MF','FW'];for(let i=0;i<(paid?Math.min(3,Math.max(1,level('rec'))):1);i++){
 const pos=r.cursor%2===0?ns[0].pos:positions[Math.floor(r.cursor/2)%4];r.cursor++;
 const cost=paid&&r.focus!=='Local network'&&st.cash-8>=reserve()&&(o.weekSpend.rec||0)+8<=o.budgets.rec?8:0;
 if(!use45('rec',2,'Market observation')){r.blocked='Not enough scout time. More hands would help.';break;}
 if(cost&&!spendExternal45('rec',cost))break;
 let q=reports.find(x=>x.pos===pos&&x.status==='observed'&&(x.observations||[]).length<3&&!(x.observations||[]).some(a=>a.year===st.year&&a.week===st.week)),action='Follow-up';
 if(q){q.observations=q.observations||[];const rating=clamp(q.ab+(Math.random()<.5?-1:1),30,90);q.ab=Math.round((q.ab+rating)/2);q.confidence=Math.min(98,q.confidence+(paid?Math.round(8+quality51('rec')/10):10));q.observations.push({year:st.year,week:st.week,rating,confidence:q.confidence});}
 else{action='New prospect';const id=++st.scouting.nextId,ab=(paid?46:39)+Math.floor(Math.random()*13)+Math.max(0,st.tier)*3+(r.focus==='Immediate quality'?2:0),confidence=paid?65:50,club=cost?CLUBS.filter(x=>x[0]!=='LHA')[(id*3)%15][1]:'Local unattached players';q={id,n:['Peter Finch','Alan Cross','Richard Moss','James Ward','Neil Cook','Chris Grant','Martin Reed','David West','Paul Fox','Ian Hall','Mark Shaw','Robert Dale'][id%12]+' '+id,club,pos,age:r.focus==='Youth potential'?18+id%4:21+id%10,ab,potential:Math.min(90,ab+(r.focus==='Youth potential'?12:5)+id%7),fee:cost?Math.max(400,Math.round((ab-42)*100)):0,wage:Math.max(12,Math.round(18+(ab-40)*1.5)),confidence,year:st.year,week:st.week,status:'observed',watch:true,observations:[{year:st.year,week:st.week,rating:ab,confidence}]};reports.unshift(q);}
 q.watch=true;o.lastWatch=clock();o.watch={pos,reason:'Continuous squad planning',name:q.n,week:st.week};r.visits.unshift({year:st.year,week:st.week,name:q.n,pos,action,club:q.club,confidence:q.confidence,cost});}r.visits=r.visits.slice(0,60);st.scouting.reports=reports.slice(0,60);};
function direction50(k){return dept50().direction[k]||'Balanced';}
ACT.direction50=d=>{if(!DIR50[d.x]?.[d.y])return;dept50().direction[d.x]=d.y;remember(ROOMS[d.x].n+' direction: '+d.y);toast('Standing direction updated. Staff will continue under it.');};
supportWeek43=function(){
 const x=support43();if(x.last===clock())return;x.last=clock();
 const com=direction50('com'),comm=direction50('comm'),ops=direction50('ops'),med=direction50('med');
 for(const p of x.partners)if(p.stage==='active'&&clock()>=p.end){st.net-=p.value;p.stage='renewal';p.progress=0;note43('com',p.name+' contract expired; renewal under review.');}
 if(st.week%2===0){
  operating42('com',4,()=>{
   let leads=x.partners.filter(p=>p.stage!=='active'),p=leads.sort((a,b)=>com==='Revenue growth'?b.value-a.value:com==='Local relationships'?Number(b.stage==='renewal')-Number(a.stage==='renewal'):b.progress-a.progress)[0];
   const limit=st.staff.com?Math.min(12,4+level('com')*2):4;
   if(!p&&x.partners.length<limit){const id=++dept50().serial;const names=['Harrow Hardware','Market Street Grocer','County Printing','Elm Road Garage','Harrow Engineering','Station Florist'];p={name:names[(id-1)%names.length]+' '+id,stage:'lead',progress:0,value:com==='Revenue growth'?24:com==='Local relationships'?12:18};x.partners.push(p);return note43('com','New contact established with '+p.name+'.');}
   if(!p)return note43('com','Existing sponsors reviewed; portfolio at current staff capacity.');
   p.progress+=st.staff.com?1+(quality51('com')>=55?1:0)+(level('com')>=3?1:0):1;const target=com==='Revenue growth'?5:4;
   if(p.progress>=target){p.stage='active';p.end=clock()+(com==='Local relationships'?39:26);st.net+=p.value;return note43('com',p.name+' signed at '+money(p.value)+'/wk for '+(p.end-clock())+' weeks.');}
   p.stage='negotiating';return note43('com',p.name+' negotiations: '+p.progress+'/'+target+'.');
  });
 }
 for(const c of st.medicalCases.filter(c=>c.left>0)){let r=x.medical[c.n]||(x.medical[c.n]={reviews:0,initial:c.left,remaining:c.left});r.remaining=c.left;}
 const injuries=st.medicalCases.filter(c=>c.left>0);
 if(injuries.length)operating42('med',4,()=>{const c=injuries.slice().sort((a,b)=>b.left-a.left)[0],r=x.medical[c.n];r.reviews++;if(Math.random()<(st.staff.med?.25+quality51('med')/200:.25)+(med==='Recovery'?.12:0))c.left=Math.max(0,c.left-1);r.remaining=c.left;return note43('med',c.n+' reviewed; '+c.left+' weeks remaining.');});
 else if(med==='Prevention'||st.week%2===0)operating42('med',4,()=>{x.prevention50=clock();return note43('med','Fitness and injury prevention review completed; no active injuries.');});
 x.ground=Math.max(35,x.ground-1);const target=ops==='Ground quality'?95:ops==='Protect cash'?70:85;
 if(x.ground<target)operating42('ops',ops==='Ground quality'?6:4,()=>{x.ground=Math.min(100,x.ground+(st.staff.ops?4:2));return note43('ops','Ground maintenance completed; condition '+x.ground+'%.');});
 if(st.week%2===0)operating42('comm',4,()=>{
  let p=x.community.slice().sort((a,b)=>comm==='Volunteer network'?Number(a.joined)-Number(b.joined)||a.trust-b.trust:comm==='Supporter growth'?Number(b.name.includes('Supporters'))-Number(a.name.includes('Supporters'))||a.trust-b.trust:a.trust-b.trust)[0];
  if(p.trust>=85&&x.community.length<(st.staff.comm?8:4)){const names=['Harrow youth club','Local sports association','Market traders group','Neighbourhood association'];p={name:names[(x.community.length-2)%names.length],trust:15};x.community.push(p);}
  p.trust=Math.min(100,p.trust+(st.staff.comm?12:7));if(p.trust>=50&&!p.joined){p.joined=true;const volunteers=comm==='Volunteer network'?3:2;x.volunteers+=volunteers;st.supporterBase+=8;return note43('comm',p.name+' partnership established; '+volunteers+' volunteers joined.');}
  const gain=comm==='Supporter growth'?3:st.staff.comm?3:1;st.supporterBase+=gain;return note43('comm',p.name+' outreach; '+gain+' new regular supporters.');
 });
};
function available44__v2(k){if(['youth','squad','local','recovery'].includes(k))return 'This is a permanent department responsibility.';return available44__v1(k);}
function opportunities46__v2(){return opportunities46__v1().filter(q=>['business','pitch'].includes(q.key));}
function staffWeek__v14(){staffWeek__v13();const d=dept50();if(d.last===clock())return;d.last=clock();const o=init41(),x=support43(),tr=st.trainingReports[0],m=o.meetings[0];
 record50('first',tr?'Training: '+tr.sessions+' sessions; '+(tr.improved.join(', ')||'no recorded ability change')+'.':'Preparing the squad for the next match.');
 record50('rec',rec49().visits[0]?.week===st.week?rec49().visits[0].action+': '+rec49().visits[0].name+'.':rec49().blocked||'Existing watchlist retained.');
 record50('acad',Object.values(st.youth.teams).map(t=>t.name+': '+t.roster.length+' players, '+(t.results[0]?.week===st.week?'played '+t.results[0].gf+'–'+t.results[0].ga:'training / development week')).join(' · '));
 for(const k of ['com','comm','med','ops']){const r=o.results[k],last=x.history.find(e=>e.k===k&&e.year===st.year&&e.week===st.week);if(last)record50(k,last.t);else if(r?.week===st.week)record50(k,r.detail);}
 record50('fin','Cash '+money(st.cash)+'; expected weekly movement '+money(forecast38())+'.');
 if(m?.year===st.year&&m.week===st.week)record50('board',m.decision);
}
function staffWeek__v15(){staffWeek__v14();departmentNews51();}
function staffWeek__v16(){staffWeek__v15();events52();}
function staffWeek__v17(){const before=st.cash;staffWeek__v16();integrity53().opening={year:st.year,week:st.week,cash:before,after:st.cash,cost:Object.values(init41().weekSpend||{}).reduce((n,v)=>n+(Number(v)||0),0)};}
function subject54(m){return m.context51?.player||m.context51?.id||m.department||m.who;}
function staffWeek__v18(){staffWeek__v17();progress54();}
function startDevelopment__v1(k){return cash55('Capital project',DEV[k]?.n||k,()=>startDevelopment__v0(k));}
function staffWeek__v19(){staffWeek__v18();follow55();}
function centre56(){const sp=split56(),ok=st.wealth>=sp.own;
 let h='<h2>ACADEMY CENTRE <span>'+(st.facility==='open'?'open':st.facility==='building'?st.facilityWeeks+' weeks to go':'not built')+'</span></h2>';
 const fx='<div class="fx56"><div><small>Chance a boy improves</small><b>20% → 42%</b></div><div><small>Youth matches</small><b>every 3 → 2 wks</b></div><div><small>Academy work</small><b>+4 capacity</b></div><div><small>First contracts</small><b class="warn">£15 → £35/wk</b></div></div>';
 if(st.facility==='open')return h+'<div class="panel"><b>The boys have their own centre.</b><div class="small dim">The upgrade is active. It improves the odds, not the outcome: coaching quality and minutes still decide who makes it.</div>'+fx.replace(/(\d+%|every \d|£\d+) → /g,'')+'</div>';
 if(st.facility==='building')return h+'<div class="panel"><b>Under construction</b><div class="bar"><b style="width:'+Math.round((8-st.facilityWeeks)/8*100)+'%"></b></div><div class="small dim">Opens in '+st.facilityWeeks+' weeks.</div></div>';
 h+='<div class="panel"><div class="small">Lars’s U15 and U18 train with volunteers on shared council pitches. A centre of their own costs <b>£18,000</b> and takes 8 weeks to build.</div>'+fx+'<div class="small dim">Better odds, not a guarantee.</div></div>';
 h+='<div class="panel row"><div class="grow"><b>Bank loan · £15,000</b><div class="small dim">Club pays £3,000 now and about £110/wk for three years. The board must vote'+(PEOPLE.cyril?'; Cyril dislikes debt':'')+'.</div></div>'+(st.bank==='none'?'<button class="btn sm" data-a="fund" data-x="bank">Ask the bank</button>':st.bank==='asked'?(hasOpen('bank')?'<button class="btn sm" data-a="tab" data-x="office">Offer in inbox ›</button>':'<span class="small dim">Margaret meets the bank this week</span>'):'<span class="small warn">Board votes</span>')+'</div>';
 h+='<div class="panel row"><div class="grow"><b>Your own money · '+money(sp.own)+'</b><div class="small dim">You put in what the club cannot spare: '+money(sp.own)+' of your '+money(st.wealth)+', the club adds '+money(sp.club)+' and keeps its '+money(reserve())+' reserve. Building starts Monday.</div></div><button class="btn sm" data-a="own56"'+(ok?'':' style="opacity:.5"')+'>Pay</button></div>';
 return h;}
function ACT_fund__v2(d){if(d.x==='spon')return toast('A sponsor will not pay for a youth building at this level.');if(d.x==='own'&&st.cash<11500+reserve())return toast('The club cannot cover its £11,500 share without breaking the reserve.');return ACT_fund__v1(d);}
