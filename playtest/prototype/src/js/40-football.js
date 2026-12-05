var youthHTML=youthHTML__v1;
var scoutingHTML=scoutingHTML__v1;
var playerProfile35=playerProfile35__v3;
var allPlayers35=allPlayers35__v1;
var resolveBid=resolveBid__v1;
var ensureCareers=ensureCareers__v1;
var init39=init39__v1;
var close39=close39__v1;
var card39=card39__v1;
var observe40=observe40__v1;
var finance39=finance39__v1;
var chooseYouth42=chooseYouth42__v1;
var footballWeek=footballWeek__v1;
var execute39=execute39__v1;
var release36=release36__v1;

/* ============ MATCHDAY ============ */
function resolveBid__v0(){
 if(!st.bid||st.bid.res)return;
 const r=st.mandate.rec;let t;
 if(r==='Keep the core')t='Refused, under your Keep the core mandate. Howard: "Your loss."';
 else if(r==='Balanced'){if(Math.random()<.55){st.briggs=false;st.cash+=7000;t='The manager asked £7,000 and Howard paid. Briggs has gone.';}else t='The manager asked £7,000. Howard walked away.';}
 else{st.briggs=false;st.cash+=4000;t='Accepted, under your Sell for profit mandate. +£4,000. The dressing room is stunned.';}
 st.bid.res=t;st.because.push(['Your Recruitment mandate: '+r,t]);
}
function youthPlayer(i,age){return {id:'y'+st.year+'-'+i+'-'+age,n:YN[i%YN.length]+(i>=YN.length?' '+String(st.year).slice(-2):''),age,pos:i%11===0?'GK':i%11<5?'DF':i%11<9?'MF':'FW',ab:26+Math.floor(Math.random()*15)+age-13,potential:48+Math.floor(Math.random()*25),apps:0,goals:0};}
function academyActive(){return st.facility==='open';}
function academyWeek(){
 const active=academyActive();
 for(const [key,t] of Object.entries(st.youth.teams)){
  if(st.week%(active?2:3)!==0||t.roster.length<11)continue;
  const avg=t.roster.reduce((n,p)=>n+p.ab,0)/t.roster.length;
  const opponent=CLUBS.filter(x=>x[0]!=='LHA')[(st.week+ (key==='u15'?3:7))%15][1];
  const gf=rpois(1.1+avg/65),ga=rpois(1.4);const lineup=t.roster.slice().sort((a,b)=>b.ab-a.ab).slice(0,11);
  for(const p of lineup){p.apps++;if(Math.random()<(active?.25:.12)&&p.ab<p.potential)p.ab++;}
  const attackers=lineup.filter(p=>p.pos!=='GK');for(let i=0;i<gf;i++)attackers[Math.floor(Math.random()*attackers.length)].goals++;
  t.results.unshift({year:st.year,week:st.week,opponent,gf,ga});t.results=t.results.slice(0,15);
 }
 if(!active){if(st.week%4===0&&st.youth.local.length<8){const i=st.youth.local.length;st.youth.local.push({n:YN[28+i],age:13+i%3,school:'Harrow Grammar',note:'Observed at school football; available to the volunteer coaches.'});}}
 if(false){const t=st.youth.teams.u18;const candidate=t.roster.filter(p=>p.age>=17&&p.ab>=39).sort((a,b)=>b.ab-a.ab)[0];if(candidate&&SQUAD.length<24&&st.net>-650&&st.cash>reserve()){const wage=active?35:15;st.net-=wage;SQUAD.push({...candidate,ln:candidate.n.split(' ').at(-1),f:'acad',wage,joined:st.year,seniorApps:0,seniorGoals:0});t.roster=t.roster.filter(p=>p.id!==candidate.id);st.youth.graduates.unshift({...candidate,year:st.year,week:st.week,wage});st.grads++;st.log.push({who:'lars',did:'Promoted '+candidate.n+' to the senior squad.',say:'First-team selection remains with the manager.',tag:'amb'});followNews('lars','A new academy graduate',candidate.n+' has signed a senior contract for '+money(wage)+'/wk.');}}
}
function squadNeeds(){const players=SQUAD.filter(p=>p.n!=='Tommy Briggs'||st.briggs);const needs=[['GK',2],['DF',5],['MF',5],['FW',4]].map(([pos,goal])=>{const ps=players.filter(p=>p.pos===pos),avg=ps.reduce((n,p)=>n+p.ab,0)/Math.max(1,ps.length);return {pos,count:ps.length,avg:Math.round(avg),score:(goal-ps.length)*10+(52-avg)};}).sort((a,b)=>b.score-a.score);return needs;}
function scoutWeek(){
 const rec=st.staff.rec,interval=rec?(level('rec')>=2?1:2):4;
 if(false){
  const need=st.institution?.case?.status==='searching'?{pos:st.institution.case.pos}:squadNeeds()[0],seq=++st.scouting.nextId,club=CLUBS.filter(x=>x[0]!=='LHA')[(seq*3)%15][1];
  const age=st.mandate.rec==='Sell for profit'?18+seq%4:23+seq%8,ab=(rec?47:39)+Math.floor(Math.random()*12),fee=rec?900+Math.round((ab-45)*140/100)*100:0;
  const n=['Neil Foster','Gareth Lane','Paul Sutton','Martin Kerr','Ian Walsh','Chris Berry','Lee Morgan','Scott Hart','Andy Dale','Mark Palmer','Dean White','Rob Fisher','Jamie Shaw','Simon Cross','Alan Reed','Tony Green'][seq%16]+' '+String(seq);
  st.scouting.reports.unshift({id:seq,n,club,pos:need.pos,age,ab,fee,wage:25+Math.floor((ab-45)*2),confidence:rec?Math.min(97,55+level('rec')*8+Math.round(teamQuality37('rec')/5)):45,year:st.year,week:st.week,status:'observed'});
  st.scouting.reports=st.scouting.reports.slice(0,30);st.log.push({who:rec?.id||st.manager,did:'Scouted '+n+' ('+need.pos+') at '+club+'.',say:'Estimated fee '+money(fee)+'. Report filed in Recruitment.',tag:'people',lever:['rec','Scouting reports']});
 }
 const windowOpen=st.week<=6||st.week>=24&&st.week<=30;
 if(false){
  const target=st.scouting.reports.find(r=>r.status==='observed'&&r.pos===squadNeeds()[0].pos&&r.confidence>=(rec?65:45)&&r.fee<=(rec?st.departmentBudget*15:600)&&canSpend(r.fee)&&r.wage<=st.wageCeiling&&st.net-r.wage>-650);
  if(target){target.status='signed';st.cash-=target.fee;st.net-=target.wage;SQUAD.push({n:target.n,ln:target.n.split(' ')[1],pos:target.pos,age:target.age,ab:target.ab,wage:target.wage,joined:st.year,origin:target.club});st.transferLog.unshift({...target});followNews(rec?.id||'vol_rec','Recruitment completed',target.n+' joined for '+money(target.fee)+' and '+money(target.wage)+'/wk under the recruitment budget.');}
 }
}
function footballWeek__v0(){
 const available=SQUAD.filter(p=>p.n!=='Tommy Briggs'||st.briggs);
 for(const c of st.medicalCases)if(c.left>0)c.left--;
 const injured=st.medicalCases.filter(c=>c.left>0);
 if(available.length>15&&Math.random()<(st.staff.med?.10:.20)){const pool=available.filter(p=>!injured.some(c=>c.n===p.n));const p=pool[Math.floor(Math.random()*pool.length)];if(p)st.medicalCases.unshift({n:p.n,left:st.upgrades.med?1:2+Math.floor(Math.random()*3),issue:'Training strain',week:st.week});}
 st.medicalCases=st.medicalCases.slice(0,18);
 const improving=available.filter(p=>p.age<=23&&!st.medicalCases.some(c=>c.n===p.n&&c.left>0));const improved=[];
 if(improving.length&&Math.random()<(st.projects.training?.state==='open'?.65:.30)){const p=improving[Math.floor(Math.random()*improving.length)];p.ab=Math.min(72,p.ab+1);improved.push(p.n);}
 st.trainingReports.unshift({year:st.year,week:st.week,sessions:st.projects.training?.state==='open'?5:3,improved,unavailable:st.medicalCases.filter(c=>c.left>0).map(c=>c.n)});st.trainingReports=st.trainingReports.slice(0,12);
 st.teamPlan={needs:squadNeeds(),manager:mgr().n,week:st.week};
}
function youthHTML__v0(){
 let h='<h2>YOUTH FOOTBALL</h2><div class="panel"><b>'+ (academyActive()?'Registered academy':'Volunteer youth football')+'</b><div class="small dim">'+(academyActive()?'Lars selects and trains both age groups. Fixtures run every other week.':'Volunteer coaches run local friendly fixtures every third week. An academy improves coaching, fixture frequency and the senior pathway.')+'</div></div>';
 for(const t of Object.values(st.youth.teams)){h+='<h2>'+t.name+' <span>'+t.roster.length+' prospects</span></h2><div class="panel">'+(t.results.length?'<div class="row"><b class="grow">'+t.results[0].opponent+'</b><b>'+t.results[0].gf+'–'+t.results[0].ga+'</b></div><div class="small dim">Last youth match · week '+t.results[0].week+'</div>':'<div class="small dim">'+'Awaiting next youth fixture'+'</div>')+'<table>'+t.roster.map(p=>'<tr><td><span class="pos">'+p.pos+'</span>'+p.n+'</td><td class="n dim">'+p.age+'</td><td class="n">'+stars(p.ab)+'</td><td class="n small">'+p.apps+' app</td></tr>').join('')+'</table></div>';}
 if(st.youth.graduates.length)h+='<h2>SENIOR PATHWAY</h2><div class="panel">'+st.youth.graduates.map(p=>'<div class="mv-row"><b>'+p.n+'</b><span class="small dim">'+p.year+' · W'+p.week+' · '+money(p.wage)+'/wk</span></div>').join('')+'</div>';
 if(st.youth.local.length)h+='<h2>LOCAL OBSERVATIONS</h2><div class="panel">'+st.youth.local.map(p=>'<div class="mv-row"><b>'+p.n+' · '+p.age+'</b><span class="small dim">'+p.school+'</span></div>').join('')+'</div>';
 return h;
}
function scoutingHTML__v0(){
 let h='<h2>SCOUTING DESK</h2><div class="panel"><b>'+(st.staff.rec?'Director-led recruitment':'Volunteer scouting network')+'</b><div class="small dim">Mandate: '+st.mandate.rec+' · '+(st.staff.rec?'Autonomous fee ceiling '+money(st.departmentBudget*15):'Volunteers identify local free agents. The manager can sign within a £600 ceiling.')+'</div></div><h2>SQUAD PLANNING</h2><div class="panel">'+squadNeeds().map(p=>'<div class="row"><span class="pos">'+p.pos+'</span><span class="grow">'+p.count+' players</span><b>'+p.avg+' ability</b></div>').join('')+'</div><h2>SCOUT REPORTS <span>'+st.scouting.reports.length+'</span></h2>';
 h+=st.scouting.reports.length?st.scouting.reports.map(p=>'<div class="panel"><div class="row"><span class="pos">'+p.pos+'</span><div class="grow"><b>'+p.n+'</b><div class="small dim">'+p.age+' · '+p.club+'</div></div><b>'+stars(p.ab)+'</b></div><div class="small dim">'+money(p.fee)+' fee · '+money(p.wage)+'/wk · '+p.confidence+'% confidence · '+p.status+'</div></div>').join(''):'<div class="panel small dim">Scouts have not filed their first report yet.</div>';
 if(st.transferLog.length)h+='<h2>COMPLETED DEALS</h2><div class="panel">'+st.transferLog.map(p=>'<div class="mv-row"><b>'+p.n+'</b><span class="small dim">'+money(p.fee)+' · '+money(p.wage)+'/wk</span></div>').join('')+'</div>';
 if(st.staff.rec)h+='<h2>DELEGATED RECRUITMENT BUDGET</h2><div class="chips">'+[60,120,200].map(n=>'<button class="chip '+(st.departmentBudget===n?'on':'')+'" data-a="recbudget34" data-x="'+n+'">'+money(n*15)+'/deal</button>').join('')+'</div>';
 return h;
}
function trainingHTML(){const r=st.trainingReports[0];return '<h2>TRAINING REPORT</h2><div class="panel">'+(r?'<b>Week '+r.week+' · '+r.sessions+' sessions</b><div class="small dim">'+(r.improved.length?'Development: '+r.improved.join(', '):'No significant ability changes.')+'</div><div class="small dim">Unavailable: '+(r.unavailable.join(', ')||'None')+'</div>':'No training report yet.')+'</div>';}
function medicalHTML(){return '<h2>MEDICAL REGISTER</h2><div class="panel">'+(st.medicalCases.length?st.medicalCases.map(c=>'<div class="mv-row"><b>'+c.n+'</b><span class="small dim">'+c.issue+' · '+(c.left?c.left+' weeks remaining':'Recovered')+'</span></div>').join(''):'<span class="small dim">No recorded injuries.</span>')+'</div>';}
ACT.recbudget34=d=>{st.departmentBudget=Number(d.x);toast('Delegated fee ceiling set to '+money(st.departmentBudget*15)+'.');};
let profileReturn=null;
function playerKey(p){return encodeURIComponent(p.n);}
function allPlayers35__v0(){return [...SQUAD,...Object.values(st.youth.teams).flatMap(t=>t.roster),...st.scouting.reports,...st.youth.graduates];}
function findPlayer35(key){const n=decodeURIComponent(key);return allPlayers35().find(p=>p.n===n);}
function playerProfile35__v0(p){
 const h=st.playerHistory[p.n]||{},senior=SQUAD.includes(p),team=Object.values(st.youth.teams).find(t=>t.roster.includes(p)),inj=st.medicalCases.find(c=>c.n===p.n&&c.left>0);
 const club=senior?'Little Harrow Town':team?'Little Harrow · '+team.name:p.club||h.origin;
 const salary=p.wage!=null?money(p.wage)+'/wk':senior?'Existing contract (rate not recorded)':'No senior contract';
 const portrait=face({id:p.n,age:p.age,shirt:'#1f7a4a'},56);
 return '<div class="panel"><div class="rhead">'+portrait+'<div class="grow"><div class="small dim">'+club+'</div><h1>'+p.n+'</h1><b>'+p.pos+' · '+p.age+' years</b></div></div></div><h2>FOOTBALL</h2><div class="panel kv"><span>Current ability'+(!senior&&!team?' (scout estimate)':'')+'</span><b>'+stars(p.ab)+'</b><span>Potential</span><b>'+(p.potential!=null?stars(p.potential):'Not assessed')+'</b><span>Availability</span><b>'+(inj?inj.issue+' · '+inj.left+' wk':senior?'Available':team?'Youth squad':'External player')+'</b><span>Contract</span><b>'+salary+'</b></div><h2>CAREER RECORD</h2><div class="panel kv"><span>Origin</span><b>'+h.origin+'</b><span>First recorded</span><b>'+h.joined+'</b><span>Senior appearances</span><b>'+(h.seniorApps||0)+'</b><span>Senior goals</span><b>'+(h.seniorGoals||0)+'</b><span>Youth appearances</span><b>'+(p.apps||0)+'</b><span>Youth goals</span><b>'+(p.goals||0)+'</b></div>'+ (p.confidence!=null?'<h2>SCOUT ASSESSMENT</h2><div class="panel kv"><span>Confidence</span><b>'+p.confidence+'%</b><span>Estimated fee</span><b>'+money(p.fee)+'</b><span>Estimated wage</span><b>'+money(p.wage)+'/wk</b></div>':'')+'<h2>DEVELOPMENT</h2><div class="panel">'+(h.ability||[]).slice(-8).map(a=>'<div class="row"><span class="grow small dim">'+a.year+' · W'+a.week+'</span><b>'+stars(a.ab)+'</b></div>').join('')+'</div>';
}
function youthHTML__v1(){let h=youthHTML__v0();for(const t of Object.values(st.youth.teams))for(const p of t.roster)h=h.replace('</span>'+p.n+'</td>','</span>'+playerLink(p)+'</td>');for(const p of st.youth.graduates)h=h.replace('<b>'+p.n+'</b>',playerLink(p));return h;}
function scoutingHTML__v1(){let h=scoutingHTML__v0();for(const p of st.scouting.reports)h=h.replace('<b>'+p.n+'</b>',playerLink(p));return h;}
ACT.player35=d=>{const p=findPlayer35(d.x);if(!p)return;ensureProfiles35();sheet(playerProfile35(p)+'<button class="btn" data-a="close">Back</button>');return 'nr';};
const senior36=()=>SQUAD.filter(p=>p.n!=='Tommy Briggs'||st.briggs);
function ensureCareers__v0(){
 ensureProfiles35();
 for(const p of allPlayers35()){
 const h=st.playerHistory[p.n],seed=hsh(p.n),senior=senior36().includes(p);
 if(!h.personality){h.personality=TRAITS[seed%6];h.ambition=35+seed%55;h.loyalty=35+(seed>>>5)%60;h.morale=65;h.managerTrust=55;h.career=[];h.recent=[];h.lastInterest=0;}
 if(senior&&!h.contract){h.contract={wage:p.wage??(p.age<22?15:20+seed%16),expires:clock()+20+seed%35};h.career.unshift({year:st.year,week:st.week,club:'Little Harrow Town',event:'Senior contract recorded'});}
 if(senior)p.wage=h.contract.wage;
 }
 for(const k of Object.keys(VOL)){if(st.staffLevels[k]==null)st.staffLevels[k]=st.upgrades[k]?2:st.staff[k]?1:0;const id=roomHead(k);if(!st.staffCareer[id])st.staffCareer[id]={skill:42+hsh(id)%20,ambition:40+hsh(id+'a')%45,loyalty:55+hsh(id+'l')%35,tenure:0};}
}
function careerNote(p,event,club='Little Harrow Town'){const h=st.playerHistory[p.n];h.career.unshift({year:st.year,week:st.week,club,event});h.career=h.career.slice(0,24);}
function release36__v0(p,reason,destination,fee=0){const h=st.playerHistory[p.n];if(!h?.contract)return;st.cash+=fee;st.net+=h.contract.wage;h.contract=null;careerNote(p,reason,destination);st.careerMarket.unshift({...p,club:destination,status:'departed'});st.careerMarket=st.careerMarket.slice(0,45);SQUAD.splice(SQUAD.indexOf(p),1);if(p.n==='Tommy Briggs')st.briggs=false;followNews(st.staff.rec?.id||'vol_rec',p.n+' leaves Little Harrow',reason+(fee?' · '+money(fee):'')+'.');}
function careersWeek(){
 for(const p of senior36().slice()){
 const h=st.playerHistory[p.n];if(!h.contract)continue;const apps=h.recent.filter(Boolean).length;
 if(h.recent.length>=4){h.morale=clamp(h.morale+(apps>=3?1:apps===0?-3:-1),0,100);h.managerTrust=clamp(h.managerTrust+(apps>=3?1:-1),0,100);}
 if(h.contract.expires<=clock()){
 const ask=Math.round(h.contract.wage*(h.ambition>70?1.18:1.05)),delta=ask-h.contract.wage;
 if(h.morale+h.loyalty/3+st.tier*3>=48&&ask<=st.wageCeiling&&st.net-delta>-650&&st.cash>reserve()){st.net-=delta;h.contract.wage=ask;h.contract.expires=clock()+31+(h.loyalty>70?31:0);p.wage=ask;careerNote(p,'Renewed at '+money(ask)+'/wk');st.log.push({who:st.staff.rec?.id||'vol_rec',did:p.n+' renewed his contract.',say:'Within the delegated wage ceiling.',tag:'people'});}
 else if(senior36().length>15)release36(p,'Contract expired; player chose to leave','Free agent');
 else h.contract.expires=clock()+4;
 }}
 if((st.week<=6||st.week>=24&&st.week<=30)&&st.week%3===0&&senior36().length>15){
 const p=senior36().filter(p=>p.n!=='Tommy Briggs'&&p.ab>=54&&st.playerHistory[p.n].ambition>=65&&clock()-st.playerHistory[p.n].lastInterest>10).sort((a,b)=>b.ab-a.ab)[0];
 if(p&&Math.random()<.5){const h=st.playerHistory[p.n];h.lastInterest=clock();const fee=Math.round((p.ab-35)*180),buyer=CLUBS.filter(x=>x[0]!=='LHA')[(hsh(p.n)+st.year)%15][1],wants=h.ambition-h.loyalty/2+(70-h.morale)/2>35;
 if(wants&&(st.mandate.rec==='Sell for profit'||st.mandate.rec==='Balanced'&&fee>=3500))release36(p,'Accepted an offer from '+buyer,buyer,fee);
 else{h.morale=clamp(h.morale+(wants?-5:2),0,100);careerNote(p,'Interest from '+buyer+'; retained');post('report',st.staff.rec?.id||'vol_rec','Interest in '+p.n,buyer+' offered '+money(fee)+'. Retained under your '+st.mandate.rec+' mandate. '+(wants?'The player wanted to explore the move.':'The player is content to stay.'));}
 }}
}
function expand36(k){
 const l=level(k);if(!UPG[k]||l<2||l>=4)return;const cost=l===2?2500:7500,extra=l===2?75:150;
 if(st.tier<(l===2?1:3))return toast('Requires a higher football division.');
 if(!canSpend(cost)||st.net-extra<-850)return toast('Finance cannot support this expansion.');
 st.cash-=cost;st.net-=extra;st.staff[k].wage+=extra;st.staffLevels[k]=l+1;st.staffCareer[roomHead(k)].skill=Math.min(95,st.staffCareer[roomHead(k)].skill+8);investRecord(LEVELS[l+1]+' '+ROOMS[k].n,cost);effect('Department expansion',ROOMS[k].n+' is now '+LEVELS[l+1]+'.');toast('Expansion implemented.');
}
function playerProfile35__v1(p){let h=playerProfile35__v0(p),c=st.playerHistory[p.n];if(!c)return h;const senior=senior36().includes(p);return h+'<h2>PERSON & CAREER</h2><div class="panel kv"><span>Personality</span><b>'+c.personality+'</b><span>Ambition</span><b>'+c.ambition+'/100</b><span>Loyalty</span><b>'+c.loyalty+'/100</b>'+(senior?'<span>Morale</span><b>'+c.morale+'/100</b><span>Trust in manager</span><b>'+c.managerTrust+'/100</b>':'')+(senior&&c.contract?'<span>Contract remaining</span><b>'+Math.max(0,c.contract.expires-clock())+' weeks</b>':'')+'</div><h2>CAREER HISTORY</h2><div class="panel">'+(c.career.length?c.career.map(e=>'<div class="mv-row"><b>'+e.event+'</b><span class="small dim">'+e.year+' · W'+e.week+' · '+e.club+'</span></div>').join(''):'<div class="small dim">Career history starts here.</div>')+'</div>';}
function allPlayers35__v1(){return [...allPlayers35__v0(),...st.careerMarket];}
function resolveBid__v1(){const before=st.briggs;ensureCareers();resolveBid__v0();if(before&&!st.briggs){const p=SQUAD.find(p=>p.n==='Tommy Briggs');if(p){const h=st.playerHistory[p.n];st.net+=h.contract?.wage||0;h.contract=null;careerNote(p,'Transferred to Redmire Villa','Redmire Villa');st.careerMarket.unshift({...p,club:'Redmire Villa',status:'departed'});SQUAD.splice(SQUAD.indexOf(p),1);}}}
ACT.expand36=d=>expand36(d.x);
function syncTeams37(){
 for(const k of Object.keys(VOL)){
 const l=level(k),wanted=l>=4?3:l>=3?2:l>=2?1:0,team=st.departmentPeople[k]||(st.departmentPeople[k]=[]);
 while(team.length<wanted){const serial=++st.staffSerial,id='team_'+k+'_'+serial,role=JOBS[k][team.length],n=STAFF_NAMES[(serial-1)%STAFF_NAMES.length]+(serial>STAFF_NAMES.length?' '+Math.floor(serial/STAFF_NAMES.length):'');PEOPLE[id]={id,n,role,age:27+serial%17,belief:'Deliver useful work within the department budget.',rel:65,wants:'A rewarding career in football.'};staffRecord37(id);team.push(id);}
 staffRecord37(roomHead(k));
 }
}
function externalWeek37(){
 for(const p of st.careerMarket){const h=st.playerHistory[p.n];if(!h)continue;let e=st.externalStats[p.n];if(!e)e=st.externalStats[p.n]={apps:0,goals:0,seasonApps:0,seasonGoals:0,lastClub:p.club};
 if(p.status==='retired')continue;
 if(p.club==='Free agent'){if(st.week%4===0&&Math.random()<.35){p.club=CLUBS.filter(x=>x[0]!=='LHA')[(hsh(p.n)+st.week)%15][1];careerNote(p,'Signed as free agent',p.club);e.lastClub=p.club;}continue;}
 if(Math.random()<Math.min(.9,.4+p.ab/130)){e.apps++;e.seasonApps++;if(p.pos==='FW'&&Math.random()<.25||p.pos==='MF'&&Math.random()<.1){e.goals++;e.seasonGoals++;}}
 if(p.age<24&&Math.random()<.1)p.ab=Math.min(80,p.ab+1);
 if(h.ability.at(-1)?.ab!==p.ab)h.ability.push({year:st.year,week:st.week,ab:p.ab});
 }
}
function ensureCareers__v1(){ensureCareers__v0();syncTeams37();}
function playerProfile35__v2(p){let h=playerProfile35__v1(p);const r=st.relationships[p.n],e=st.externalStats[p.n];if(r)h+='<h2>FOOTBALL RELATIONSHIPS</h2><div class="panel">'+Object.values(r).map(x=>'<div class="mv-row"><b>'+x.n+'</b><span class="small dim">'+(x.type||'Manager')+' · '+x.value+'/100</span></div>').join('')+'</div>';if(e)h+='<h2>AFTER LITTLE HARROW</h2><div class="panel kv"><span>Current club</span><b>'+p.club+'</b><span>External appearances</span><b>'+e.apps+'</b><span>External goals</span><b>'+e.goals+'</b></div>';return h;}
function needs39(){
 const target=51+st.tier*5,players=senior36(),unavailable=new Set(st.medicalCases.filter(c=>c.left>0).map(c=>c.n));
 return [['GK',2,1],['DF',5,4],['MF',5,4],['FW',3,2]].map(([pos,count,xi])=>{
 const all=players.filter(p=>p.pos===pos),fit=all.filter(p=>!unavailable.has(p.n)).sort((a,b)=>b.ab-a.ab),best=fit.slice(0,xi),quality=best.length?Math.round(best.reduce((n,p)=>n+p.ab,0)/best.length):0,gap=Math.max(0,count-all.length);
 return {pos,count:all.length,fit:fit.length,quality,target,gap,need:gap*12+Math.max(0,target-quality)+(fit.length<xi?12:0)};
 }).sort((a,b)=>b.need-a.need);
}
function finance39__v0(fee=0,wage=0){
 const d=init39(),weekly=forecast38()-wage,projected=st.cash-fee+Math.min(0,weekly)*8,remaining=Math.max(0,d.allowance-d.spend);
 return {weekly,projected,remaining,ok:fee<=remaining&&fee<=(st.staff.rec?st.departmentBudget*15:600)&&wage<=st.wageCeiling&&projected>=reserve()};
}
function close39__v0(c,status,detail){const d=init39();c.status=status;c.result=detail;d.history.unshift({...c});d.history=d.history.slice(0,16);d.case=null;d.nextReview=clock()+3;}
function execute39__v0(p,c,academy){
 const d=init39(),wage=academy?(academyActive()?35:15):p.wage,fee=academy?0:p.fee;
 st.cash-=fee;st.net-=wage;d.spend+=fee;
 if(academy){const t=st.youth.teams.u18;SQUAD.push({...p,ln:p.n.split(' ').at(-1),f:'acad',wage,joined:st.year,seniorApps:0,seniorGoals:0});t.roster=t.roster.filter(x=>x.id!==p.id);st.youth.graduates.unshift({...p,year:st.year,week:st.week,wage});st.grads++;}
 else{p.status='signed';SQUAD.push({n:p.n,ln:p.n.split(' ')[1],pos:p.pos,age:p.age,ab:p.ab,wage,joined:st.year,origin:p.club});st.transferLog.unshift({...p});}
 c.player=p.n;c.fee=fee;c.wage=wage;c.route=academy?'Academy':'Recruitment';c.status='reviewing';c.due=clock()+4;c.startApps=0;
 ensureCareers();followNews(academy?'lars':st.staff.rec?.id||'vol_rec','Joint football plan completed',p.n+' joins the senior squad via '+c.route+'. '+money(fee)+' fee, '+money(wage)+'/wk. Finance approved within delegated limits.');
}
function card39__v0(k){
 const d=init39(),c=d.case,n=needs39()[0],title={first:'Football plan',rec:'Shared recruitment assignment',acad:'Senior pathway plan',fin:'Football budget & forecast'}[k];
 let h='<h2>'+title.toUpperCase()+'</h2><div class="panel">';
 h+=c?'<div class="row"><div class="grow"><b>'+c.pos+' · '+c.reason+'</b><div class="small dim">'+(c.status==='reviewing'?c.player+' · '+c.route+' · review in '+Math.max(0,c.due-clock())+' weeks':'First team → Academy / Recruitment → Finance')+'</div></div><b class="good">'+(c.status==='reviewing'?'IN REVIEW':'SEARCHING')+'</b></div>':'<b>No active assignment</b><div class="small dim">Next priority: '+n.pos+' · '+n.quality+' / '+n.target+'</div>';
 if(k==='first'&&d.training)h+='<div class="small dim">Training focus: '+d.training.focus+' · '+d.training.sessions+' sessions. '+(d.training.improved.join(', ')||'No recorded improvement this week.')+'</div>';
 if(k==='rec'&&c)h+='<div class="small dim">Shortlist: '+(c.observations.join(', ')||'Awaiting observations')+'</div>';
 if(k==='acad'&&d.academy)h+='<div class="small dim">Ready: '+(d.academy.ready.join(', ')||'None')+'. Matching priority: '+(d.academy.matching.join(', ')||'None')+'</div>';
 if(k==='fin'){const f=finance39();h+='<div class="panel kv"><span>Season recruitment allowance</span><b>'+money(d.allowance)+'</b><span>Remaining</span><b>'+money(f.remaining)+'</b><span>8-week downside forecast</span><b>'+money(f.projected)+'</b></div><div class="chips">'+[300,900,1800,3600].map(x=>'<button class="chip '+(d.allowance===x?'on':'')+'" data-a="budget39" data-x="'+x+'">'+money(x)+'</button>').join('')+'</div><div class="small dim">Allowance sets limits, not spending. Fee and wage ceilings still apply.</div>';}
 h+='</div>';if(d.review)h+='<div class="panel"><b>'+d.review.title+'</b><div class="small dim">'+d.review.detail+'</div></div>';return h;
}
function close39__v1(c,status,detail){const d=init39();close39__v0(c,status,detail);d.cases=d.cases.filter(x=>x.id!==c.id);d.cooldowns[c.pos]=clock()+3;}
function observe40__v0(){
 const d=init39(),c=d.cases.filter(x=>x.status==='searching').sort((a,b)=>(a.lastScout||0)-(b.lastScout||0))[0];if(!c)return;
 if(clock()-(c.lastScout||0)<(st.staff.rec?2:3))return;c.lastScout=clock();
 const rec=st.staff.rec,rs=st.scouting.reports.filter(r=>r.pos===c.pos&&r.status==='observed'),r=rs.find(x=>(x.observations||[]).length<3);
 if(r){r.observations=r.observations||[{year:r.year,week:r.week,rating:r.ab,confidence:r.confidence}];const rating=clamp(r.ab+(Math.random()<.5?-1:1),30,80);r.confidence=Math.min(98,r.confidence+12);r.ab=Math.round((r.ab+rating)/2);r.observations.push({year:st.year,week:st.week,rating,confidence:r.confidence});}
 else{const seq=++st.scouting.nextId,ab=(rec?48:42)+Math.floor(Math.random()*12)+Math.max(0,st.tier)*3,club=CLUBS.filter(x=>x[0]!=='LHA')[(seq*3)%15][1],name=['Neil Foster','Gareth Lane','Paul Sutton','Martin Kerr','Ian Walsh','Chris Berry','Lee Morgan','Scott Hart','Andy Dale','Mark Palmer','Dean White','Rob Fisher','Jamie Shaw','Simon Cross','Alan Reed','Tony Green'][seq%16]+' '+seq,confidence=rec?65:50;
 st.scouting.reports.unshift({id:seq,n:name,club,pos:c.pos,age:21+seq%9,ab,fee:rec?Math.max(400,Math.round((ab-44)*110/100)*100):0,wage:Math.max(12,Math.round(18+(ab-40)*1.5)),confidence,year:st.year,week:st.week,status:'observed',observations:[{year:st.year,week:st.week,rating:ab,confidence}]});}
 st.scouting.reports=st.scouting.reports.slice(0,60);
}
function youthPlans40(){const d=init39(),ids=new Set();for(const t of Object.values(st.youth.teams))for(const p of t.roster){ids.add(p.id);let a=d.plans[p.id];if(!a)a=d.plans[p.id]={name:p.n,baseline:p.ab,target:Math.min(p.potential,p.ab+3),apps:p.apps,review:clock()+6,focus:{GK:'Handling',DF:'Positioning',MF:'Passing',FW:'Finishing'}[p.pos]};if(clock()>=a.review){a.last={gain:p.ab-a.baseline,apps:p.apps-a.apps};a.baseline=p.ab;a.target=Math.min(p.potential,p.ab+3);a.apps=p.apps;a.review=clock()+6;}a.priority=d.cases.some(c=>c.pos===p.pos)?'Senior pathway':'Age-group development';}for(const k of Object.keys(d.plans))if(!ids.has(k))delete d.plans[k];}
function card39__v1(k){const d=init39();let h=card39__v0(k);h+='<h2>ACTIVE FOOTBALL ASSIGNMENTS</h2><div class="panel">'+(d.cases.length?d.cases.map(c=>'<div class="mv-row"><b>'+c.pos+' · '+c.reason+'</b><span class="small dim">'+(c.status==='reviewing'?c.player+' · review '+Math.max(0,c.due-clock())+' wk':c.observations.length+' candidates · searching')+'</span></div>').join(''):'<span class="small dim">No current need requiring action.</span>')+'</div>';
 if(k==='fin'){const a=annual40();h+='<h2>REMAINING SEASON FORECAST</h2><div class="panel kv"><span>Weekly receipts</span><b>'+money(a.income)+'</b><span>Weekly costs</span><b>'+money(a.cost)+'</b><span>Forecast closing cash</span><b>'+money(a.closing)+'</b><span>Facility upkeep (included)</span><b>'+money(a.upkeep)+'/wk</b></div><h2>DEPARTMENT COMMITMENTS</h2><div class="panel kv">'+a.departments.map(([n,w])=>'<span>'+n+'</span><b>'+money(w*a.weeks)+'</b>').join('')+'</div><div class="small dim">Known wage commitments for remaining weeks; excludes unallocated overhead. Academy volunteers unpaid.</div>';}
 if(k==='acad')h+='<div class="panel small">'+Object.keys(d.plans).length+' individual development plans. Open a youth player profile to review progress.</div>';
 if(k==='rec')h+='<div class="panel small">'+st.scouting.reports.filter(r=>r.observations?.length>=2).length+' candidates observed more than once. Open a profile for observation history.</div>';return h;}
function playerProfile35__v3(p){let h=playerProfile35__v2(p);const a=init39().plans[p.id];if(a)h+='<h2>INDIVIDUAL DEVELOPMENT</h2><div class="panel kv"><span>Focus</span><b>'+a.focus+'</b><span>Ability target</span><b>'+p.ab+' → '+a.target+'</b><span>Review</span><b>'+Math.max(0,a.review-clock())+' wk</b><span>Pathway</span><b>'+a.priority+'</b></div>'+(a.last?'<div class="panel small">Last review: '+a.last.gain+' ability change · '+a.last.apps+' youth appearances.</div>':'');if(p.observations?.length)h+='<h2>SCOUT OBSERVATIONS</h2><div class="panel">'+p.observations.map(o=>'<div class="mv-row"><b>'+o.year+' · W'+o.week+'</b><span class="small dim">Rating '+o.rating+' · '+o.confidence+'% confidence</span></div>').join('')+'</div>';return h;}
function outlook41(){
 return needs39().map(n=>{const ps=senior36().filter(p=>p.pos===n.pos),expiring=ps.filter(p=>(st.playerHistory[p.n]?.contract?.expires||Infinity)-clock()<=12).length,older=ps.filter(p=>p.age>=32).length;return {...n,expiring,older,priority:n.need+expiring*4+older*3};}).sort((a,b)=>b.priority-a.priority);
}
function observe40__v1(){const o=init41(),d=init39(),c=d.cases.filter(x=>x.status==='searching').sort((a,b)=>(a.lastScout||0)-(b.lastScout||0))[0];if(!c||clock()-(c.lastScout||0)<(st.staff.rec?2:3))return;if(spend41('rec',st.staff.rec?8:4))observe40__v0();}
function youthLeague41(t){
 if(!t.league||t.league.year!==st.year){const ids=['LHA','HRV','RED','ASH','MIL','KNT','BRC','WEL'];t.league={year:st.year,round:0,table:ids.map(id=>({id,w:0,d:0,l:0,gf:0,ga:0})),fixtures:[],lastClock:0};}
 return t.league;
}
function youthPairings41(round){
 const ids=['LHA','HRV','RED','ASH','MIL','KNT','BRC','WEL'];for(let i=0;i<round%7;i++)ids.splice(1,0,ids.pop());const pairs=[];for(let i=0;i<4;i++)pairs.push(round>=7?[ids[7-i],ids[i]]:[ids[i],ids[7-i]]);return pairs;
}
academyWeek=function(){
 const active=academyActive(),o=init41();
 for(const [key,t] of Object.entries(st.youth.teams)){
 const l=youthLeague41(t);if(l.lastClock===clock())continue;
 if(t.roster.length<11){const senior=key==='u18';while(t.roster.length<12){const p=youthPlayer(1000+(++st.scouting.nextId),senior?16:14);p.id='y-local-'+st.year+'-'+st.scouting.nextId;p.n=YN[st.scouting.nextId%YN.length]+' '+st.scouting.nextId;t.roster.push(p);o.intake.unshift({n:p.n,team:key,year:st.year,week:st.week});}}
 const training=spend41('acad',active?4:2);
 if(training){const eligible=t.roster.filter(p=>p.ab<p.potential);if(eligible.length&&Math.random()<coachChance42(key,active)){const p=chooseYouth42(key,eligible);p.ab++;}}
 const interval=2;if(st.week%interval!==0||l.round>=14)continue;
 const pairs=youthPairings41(l.round),apply=(id,gf,ga)=>{const r=l.table.find(x=>x.id===id);r.gf+=gf;r.ga+=ga;if(gf>ga)r.w++;else if(gf<ga)r.l++;else r.d++;};
 for(const [h,a] of pairs){const ours=h==='LHA'||a==='LHA',opp=h==='LHA'?a:h;let hg=rpois(1.4),ag=rpois(1.2);
 if(ours){const lineup=[];for(const [pos,n] of [['GK',1],['DF',4],['MF',4],['FW',2]])lineup.push(...t.roster.filter(p=>p.pos===pos).sort((a,b)=>b.ab-a.ab).slice(0,n));for(const p of t.roster)if(lineup.length<11&&!lineup.includes(p))lineup.push(p);const avg=lineup.reduce((n,p)=>n+p.ab,0)/lineup.length,gf=rpois(Math.max(.4,1.25+(avg-38)/22)),ga=rpois(Math.max(.5,1.35-(avg-38)/30));if(h==='LHA'){hg=gf;ag=ga;}else{hg=ga;ag=gf;}for(const p of lineup)p.apps++;const scorers=lineup.filter(p=>p.pos!=='GK');for(let i=0;i<gf;i++)scorers[Math.floor(Math.random()*scorers.length)].goals++;t.results.unshift({year:st.year,week:st.week,opponent:C[opp].name,gf,ga});t.results=t.results.slice(0,15);}
 apply(h,hg,ag);apply(a,ag,hg);l.fixtures.push({round:l.round+1,h,a,hg,ag});}
 l.round++;l.lastClock=clock();
 }
};
function coachChance42(k,active){const c=init41().coachRecords[k];return Math.min(.85,(active?.42:.20)+c.skill/250);}
function chooseYouth42__v0(k,ps){const c=init41().coachRecords[k],priority=init39().case?.pos;let pool=c.focus==='Senior readiness'?ps.filter(p=>p.pos===priority||p.age>=17):ps.filter(p=>p.ab<40);if(!pool.length)pool=ps;c.improved++;return pool[Math.floor(Math.random()*pool.length)];}
ACT.youthfocus48=d=>{if(['u15','u18'].includes(d.x))st.youthFocus48=d.x;};
function rec49(){const o=init41();return o.rec49||(o.rec49={focus:'Balanced',last:0,cursor:0,visits:[],blocked:''});}
ACT.recfocus49=d=>{if(FOCUS49[d.x]){rec49().focus=d.x;remember('Recruitment direction: '+d.x);toast('Direction agreed with recruitment lead.');}};
function recNav49(){return '<div class="depttabs48 recnav49">'+[['overview','Overview'],...DEPT48.rec].map(([k,n])=>'<button class="'+(deptTab48('rec')===k?'on':'')+'" data-a="depttab48" data-x="rec" data-y="'+k+'">'+n+'</button>').join('')+'</div>';}
function squad49(){return '<h2>SQUAD OUTLOOK <span>Next 12 weeks</span></h2>'+outlook41().map(n=>'<div class="panel"><div class="row"><b class="grow">'+n.pos+' · '+(n.gap?'Depth shortage':n.expiring?'Contract succession':n.older?'Ageing group':n.quality<n.target?'Improve quality':'Maintain options')+'</b><b>'+n.count+' players</b></div><div class="small dim">'+n.expiring+' expiring · '+n.older+' aged 32+ · quality '+n.quality+'/'+n.target+'</div><div class="depth49">'+senior36().filter(p=>p.pos===n.pos).sort((a,b)=>b.ab-a.ab).map(p=>'<div>'+playerLink(p)+'<small>'+p.age+' yrs · '+Math.max(0,(st.playerHistory[p.n]?.contract?.expires||clock())-clock())+' wk contract</small></div>').join('')+'</div><div class="small dim">Academy: '+(st.youth.teams.u18.roster.filter(p=>p.pos===n.pos).sort((a,b)=>b.ab-a.ab).slice(0,2).map(p=>p.n).join(', ')||'None')+'</div><div class="small dim">External watch: '+st.scouting.reports.filter(p=>p.pos===n.pos&&p.status==='observed').length+' prospects</div></div>').join('');}
function scout49(){const r=rec49(),rs=st.scouting.reports.filter(p=>p.status==='observed');return '<div class="panel"><b>'+PEOPLE[roomHead('rec')].n+' · '+(st.staff.rec?'Paid network':'Volunteer network')+'</b><div class="small dim">'+FOCUS49[r.focus]+'</div><div class="metrics46"><div><small>WATCHING</small><b>'+rs.length+'</b></div><div><small>FOLLOWED UP</small><b>'+rs.filter(p=>(p.observations||[]).length>=2).length+'</b></div><div><small>VISITS</small><b>'+r.visits.length+'</b></div></div>'+(r.blocked?'<p class="small warn">'+r.blocked+'</p>':'')+'</div><h2>LATEST WORK</h2><div class="panel">'+(r.visits.slice(0,4).map(v=>'<div class="mv-row"><b>'+v.action+' · '+v.name+'</b><span class="small dim">W'+v.week+' · '+v.pos+' · '+v.club+' · '+v.confidence+'% confidence</span></div>').join('')||'First observation due next club week.')+'</div><h2>WATCHLIST</h2>'+rs.slice(0,16).map(p=>'<div class="panel"><div class="row"><span class="pos">'+p.pos+'</span><div class="grow">'+playerLink(p)+'<div class="small dim">'+p.age+' yrs · '+p.club+'</div></div><b>'+stars(p.ab)+'</b></div><div class="small dim">'+money(p.fee)+' fee · '+money(p.wage)+'/wk · '+(p.observations||[]).length+' observations</div><div class="bar"><b style="width:'+p.confidence+'%"></b></div><div class="small dim">'+p.confidence+'% confidence</div></div>').join('')+(st.transferLog.length?'<h2>COMPLETED DEALS</h2><div class="panel">'+st.transferLog.slice(0,8).map(p=>'<div class="mv-row"><b>'+p.n+'</b><span class="small dim">'+money(p.fee)+' · '+money(p.wage)+'/wk</span></div>').join('')+'</div>':'');}
function finance39__v1(fee=0,wage=0){const f=finance39__v0(fee,wage),extra=st.mandate.fin==='Prudent'?1000:st.mandate.fin==='Ambitious'?0:400;return {...f,ok:f.ok&&f.projected>=reserve()+extra};}
function chooseYouth42__v1(k,ps){const m=st.mandate.acad;if(m==='Fast-track'){const a=ps.filter(p=>p.age>=17);if(a.length)ps=a;}if(m==='Sell on'){const a=ps.filter(p=>p.potential>=Math.max(...ps.map(q=>q.potential))-3);if(a.length)ps=a;}return chooseYouth42__v0(k,ps);}
function footballWeek__v1(){const x=support43(),before=new Set(st.medicalCases.filter(c=>c.left>0).map(c=>c.n));footballWeek__v0();if(direction50('med')==='Prevention'&&x.prevention50===clock()-1){const fresh=st.medicalCases.find(c=>c.left>0&&!before.has(c.n)&&c.week===st.week);if(fresh&&Math.random()<.30){fresh.left=Math.max(0,fresh.left-1);note43('med',fresh.n+' benefited from preventative conditioning; estimated absence shortened.');}}}
function record50(k,detail){const d=dept50(),a=d.history[k]||(d.history[k]=[]);a.unshift({year:st.year,week:st.week,detail});d.history[k]=a.slice(0,31);}
function stats50(k){const x=support43(),o=init41(),d=init39(),n=outlook41()[0],tr=st.trainingReports[0],inj=st.medicalCases.filter(c=>c.left>0),active=x.partners.filter(p=>p.stage==='active'),pending=x.partners.filter(p=>p.stage!=='active');switch(k){
 case 'first':return {m:[['League',ord(posOf('LHA'))],['Available',senior36().length-inj.length],['Sessions',tr?.sessions||0]],next:'Prepare for '+oppOf(nextFix()).name,detail:'Manager selects and trains the squad; '+n.pos+' is the current planning priority.'};
 case 'acad':return {m:[['U15',st.youth.teams.u15.roster.length],['U18',st.youth.teams.u18.roster.length],['Graduates',st.youth.graduates.length]],next:'Develop both youth teams',detail:'Coaches train and play fixtures, with senior readiness reviewed against the squad plan.'};
 case 'com':return {m:[['Contracts',active.length+(st.sponsorWeeks?1:0)],['Income / wk',money(active.reduce((n,p)=>n+p.value,0)+(st.sponsorWeeks?st.sponsor:0))],['Leads',pending.length]],next:pending.length?'Continue sponsor negotiations':'Maintain partners and find new business',detail:pending.length?pending[0].name+' · '+pending[0].stage:'Lead pursues contacts within current capacity.'};
 case 'comm':return {m:[['Volunteers',x.volunteers],['Supporters',st.supporterBase],['Partners',x.community.filter(p=>p.joined).length]],next:'Maintain local relationships',detail:'Schools, supporter groups and local organisations are approached autonomously.'};
 case 'ops':return {m:[['Condition',x.ground+'%'],['Capacity',capacity()],['Projects',Object.values(st.development).filter(p=>p.state==='building').length+Object.values(st.projects).filter(p=>p.state==='building').length+(st.facility==='building'?1:0)]],next:'Maintain Mill Lane',detail:'Ground staff inspect the pitch and manage existing construction.'};
 case 'med':return {m:[['Injured',inj.length],['Available',senior36().length-inj.length],['Reviews',Object.values(x.medical).reduce((n,r)=>n+r.reviews,0)]],next:inj.length?'Treat current injuries':'Monitor fitness and prevention',detail:inj.length?inj.map(c=>c.n+' · '+c.left+' wk').join(' · '):'No active injury cases.'};
 case 'fin':return {m:[['Cash',money(st.cash)],['Forecast / wk',money(forecast38())],['Reserve',money(reserve())]],next:'Review affordability and cash',detail:'Finance monitors cash, existing commitments and proposed investments.'};
 case 'board':return {m:[['Confidence',st.board+'%'],['Your shares',st.share+'%'],['Review',o.meetings.length? 'W'+o.meetings[0].week:'Pending']],next:'Review club strategy',detail:'Next football committee review in '+Math.max(0,o.nextMeeting-clock())+' weeks.'};
 }}
function quality51(k){return VOL[k]?teamQuality37(k):50;}
function signature53(k,key,data){const x=support43(),h=st.playerHistory[data.player];switch(key){
case 'player52':return [data.player,Math.floor((h?.morale||0)/25)];
case 'network52':return [st.tier,!!st.staff.rec,rec49().focus];
case 'staff52':return [data.id,level(k),Math.floor(staffRecord37(data.id).morale/25)];
case 'crowd52':return [capacity(),!!st.terracePermit,Math.floor(attendance()/capacity()*4)];
case 'squad52':return [st.wageCeiling,st.mandate.rec];
case 'ground-budget':return [init41().budgets.ops,direction50('ops'),Math.floor(x.ground/15)];
case 'medical52':return [!!st.staff.med,direction50('med'),Math.floor(st.medicalCases.filter(c=>c.left>0).length/2)];
case 'academy52':case 'football-direction':return [st.manager,st.mandate.first,st.youth.graduates.length];
default:return [!!st.staff[k],direction50(k),st.tier];}}

/* V5.4: general selection policy, standing matters with evidence and follow-through.
   Reuse the existing decision executor and weekly cycle. */
function select54(){
 const pool=senior36().filter(p=>!st.medicalCases.some(c=>c.n===p.n&&c.left>0)),xi=[],mand=st.mandate.first,manager=st.manager;
 const score=p=>{const youth=p.age<=21,bonus=mand==='Develop youth'&&youth?7:mand==='Balance'&&youth?2:0;return p.ab+bonus+(manager==='rita'&&youth?3:0)+(manager==='bob'&&p.age>=27?2:0);};
 for(const [pos,n] of [['GK',1],['DF',4],['MF',4],['FW',2]])xi.push(...pool.filter(p=>p.pos===pos).sort((a,b)=>score(b)-score(a)).slice(0,n));
 for(const p of pool.slice().sort((a,b)=>score(b)-score(a)))if(xi.length<11&&!xi.includes(p))xi.push(p);
 // Emergency cover is explicit; existing match renderer requires eleven players.
 if(xi.length<11)for(const p of senior36())if(xi.length<11&&!xi.includes(p))xi.push(p);
 return xi;
}
function execute39__v1(p,c,academy){return cash55('Recruitment fee',p.n,()=>execute39__v0(p,c,academy));}
function release36__v1(p,reason,destination,fee=0){return cash55('Player departure',p.n,()=>release36__v0(p,reason,destination,fee));}
function academyRegulars56(){const ps=senior36(),grads=new Set(st.youth.graduates.map(g=>g.n));return ps.filter(p=>grads.has(p.n)||p.f==='acad'||p.n==='Peter Clarke').map(p=>({n:p.n,apps:Math.max(st.playerHistory[p.n]?.seniorApps||0,p.n==='Peter Clarke'?st.clarkeGames||0:0)}));}
