var forecast38=forecast38__v1;
var spendExternal45=spendExternal45__v1;
function settleMatch(){
 const m=st.match,f=m.f;const before={};sortTab(TAB).forEach((t,i)=>before[t.id]=i+1);
 const apply=(id,gf,ga)=>{const t=TAB.find(x=>x.id===id);if(!t)return;t.gf+=gf;t.ga+=ga;if(gf>ga)t.w++;else if(gf<ga)t.l++;else t.d++;recordForm57(id,gf,ga);};
 if(m.o.id!=='CUP'){apply('LHA',m.us,m.them);apply(m.o.id,m.them,m.us);}
 if(m.o.id!=='CUP')for(const x of m.elsewhere){apply(x.h,x.hg,x.ag);apply(x.a,x.ag,x.hg);}
 if(m.o.id!=='CUP')for(const [h,a] of otherPairs57(m)){const [x,y]=score57(h,a);apply(h,x,y);apply(a,y,x);}
 const moves={};sortTab(TAB).forEach((t,i)=>{const d=before[t.id]-(i+1);if(d)moves[t.id]=d;});
 f[3]=m.home?m.us+'–'+m.them:m.them+'–'+m.us;
 if(m.home)st.cash+=gateReceipts38();
 st.cash+=st.net;
 const clarke=st.clarkeStarts;if(clarke)st.clarkeGames++;
 if(clarke){const why=st.manager==='rita'?'You appointed Rita Blake':st.mandate.first==='Develop youth'?'Your First Team mandate: Develop youth':'Joe\'s own call';st.because.push([why,'Clarke played 90 minutes'+(m.res!=='L'?', and his clearance mattered':'')+'. Pathway: '+st.clarkeGames+'/5 games.']);}
 else st.because.push([mgr().n+' picked Hargreaves','Clarke stays on '+st.clarkeGames+'/5. If you want youth to play, that is a question of mandate or manager.']);
 if(m.htRes)st.because.push(['Half-time',m.htRes]);
 st.fans=Math.max(5,Math.min(100,st.fans+(m.res==='W'?4:m.res==='L'?-4:0)+(m.o.id===RIVAL?(m.res==='W'?6:m.res==='L'?-6:0):0)));
 st.board+=m.res==='W'?2:m.res==='L'?-2:0;
 if(st.facility==='building'){st.facilityWeeks--;if(st.facilityWeeks<=0){st.facility='open';st.because.push(['Your funding','The youth facility is open. Lars can register boys.']);remember('Youth facility opened');}}
 st.last={res:m.res,us:m.us,them:m.them,o:m.o,home:m.home,clarke,moves,ht:m.htRes,choice:m.choice,line:`${m.res==='W'?'Won':m.res==='L'?'Lost':'Drew'} ${m.us}–${m.them} vs ${m.o.name} · now ${ord(posOf('LHA'))}`};
}
function recordAppearances(){
 ensureCareers();for(const p of senior36()){const h=st.playerHistory[p.n];h.recent.push(st.match.xi.includes(p));h.recent=h.recent.slice(-6);}
 ensureProfiles35();for(const p of st.match.xi){const h=st.playerHistory[p.n];h.seniorApps++;const events=st.match.evs||[],goals=events.filter(g=>g.t==='goal'&&g.s==='us'&&g.player59===p.n).length,shots=events.filter(g=>g.t==='misc'&&g.s==='us'&&g.player59===p.n&&/shoots|hits the bar/.test(g.txt)).length,clearances=events.filter(g=>g.t==='key'&&g.player59===p.n).length;const rec=h.matches591||(h.matches591=[]);rec.push({year:st.year,week:st.week,opponent:st.match.o.name,minutes:90,goals,shots,clearances});}for(const g of st.match.evs.filter(e=>e.t==='goal'&&e.s==='us')){const p=st.match.xi.find(p=>p.ln===g.p);if(p)st.playerHistory[p.n].seniorGoals++;}
}
function settleClubWeek(cash){
 st.wealth+=380;if(st.staff.comm)st.fans+=1;for(const [k,p] of Object.entries(st.projects))if(p.state==='building'){p.left-=st.staff.ops&&st.week%3===0?2:1;if(p.left<=0){p.state='open';st.because.push(['Your investment',PROJECTS[k][0]+' is open. '+PROJECTS[k][3]]);remember(PROJECTS[k][0]+' opened');}}if(st.sponsorWeeks&&!--st.sponsorWeeks){st.net-=st.sponsor;st.sponsor=0;remember('Sponsor expired');}if(st.bank==='loan'&&++st.loanWeeks>=156){st.bank='paid';st.net+=110;}st.fans=clamp(st.fans,0,100);st.board=clamp(st.board,0,100);st.financials.push(st.cash-cash);st.financials=st.financials.slice(-10);if(st.last.choice==='frank')remember('Watched football with Frank');
}
function settleAcademyNews(){
 if(st.academyOpening&&st.facility==='open'){st.academyOpening=false;st.fans=clamp(st.fans+4,0,100);rel('lars',3);post('report','lars','The academy opens its doors','Local schools attended the opening. Supporter confidence increased.');}if(st.match.htRes)st.because.push(['At the ground',st.match.htRes]);
}
function recordForm(){
 if(st.academyBonus>0)st.academyBonus--;st.form.push({year:st.year,week:st.week,res:st.last.res,us:st.last.us,them:st.last.them});st.form=st.form.slice(-8);st.lastOutcome=st.weekEffects.slice();
}
function settleCommercial(gate,trading,prior){
 st.cash+=trading;
 if(st.last.res==='W')st.supporterBase+=4+Math.max(0,st.tier)*2;
 else if(st.last.res==='L')st.supporterBase=Math.max(180,st.supporterBase-2);
 if(st.staff.comm)st.supporterBase+=level('comm')>=3?7:st.upgrades.comm?5:2;
 if(st.facility==='open')st.supporterBase+=1;
 for(const [k,d] of Object.entries(st.development))if(d.state==='building'){d.left=Math.max(0,d.left-(level('ops')>=3?2:st.upgrades.ops&&st.week%2===0?2:1));if(!d.left){d.state='open';st.net-=DEV[k].upkeep;effect(DEV[k].n+' opened',DEV[k].benefit+' Upkeep '+money(DEV[k].upkeep)+'/wk.');post('report','meg',DEV[k].n+' is operational',DEV[k].benefit);}}
 st.clubLedger.push({year:st.year,week:st.week,gate,trading,delta:st.cash-prior});st.clubLedger=st.clubLedger.slice(-32);if(st.financials.length)st.financials[st.financials.length-1]=st.cash-prior;st.lastOutcome=st.weekEffects.slice();
}
function chargeDivisionCosts(){
 const cost=divisionCosts38();st.cash-=cost;const l=st.clubLedger.at(-1);if(l){l.delta-=cost;l.runningCost=cost;}if(st.financials.length)st.financials[st.financials.length-1]-=cost;
}
function attendance(){return Math.min(st.projects.terrace?.state==='open'?1400:800,Math.round(300+st.fans*6+(st.projects.terrace?.state==='open'?180:0)));}



function capacity(){return 800+(st.projects.terrace?.state==='open'?600:0)+(isOpen('stand')?1000:0);}
function crowdDemand(){return Math.max(120,Math.round(st.supporterBase*(.75+st.fans/100)+Math.max(0,st.tier)*65));}
attendance=function(){return Math.min(capacity(),crowdDemand());};
function reserve(){return Math.max(2000,Math.max(0,-st.net)*5);}
function canSpend(cost){return st.cash-cost>=reserve();}


ACT.wage36=d=>{st.wageCeiling=Number(d.x);toast('Delegated wage ceiling updated.');};
function gateReceipts38(){return Math.round(attendance()*(.82+Math.max(-2,st.tier)*.08));}
function forecast38__v0(){const income=Math.round(gateReceipts38()/2)+(isOpen('clubhouse')?Math.round(attendance()*.13/2):0)+(isOpen('shop')?Math.round(attendance()*.17/2):0);return st.net+income-divisionCosts38();}
function divisionCosts38(){return 70+Math.max(0,st.tier)*35;}
/* After the final whistle: table, money, people, projects. */
function settle(){
 recordAppearances();
 const home=st.match.home,gate=home?gateReceipts38():0,prior=st.cash;
 const trading=home?Math.round((isOpen('clubhouse')?attendance()*.13:0)+(isOpen('shop')?attendance()*.17:0)):0;
 const cash=st.cash;
 settleMatch();
 settleClubWeek(cash);
 settleAcademyNews();
 recordForm();
 settleCommercial(gate,trading,prior);
 chargeDivisionCosts();
}
ACT.budget39=d=>{const x=Number(d.x);if([300,900,1800,3600].includes(x)){init39().allowance=x;toast('Season recruitment allowance updated.');}};
function spend41(k,amount){const o=init41();if(o.weekSpend[k]+amount>o.budgets[k]||st.cash-amount<reserve()||forecast38()-amount< -180)return false;st.cash-=amount;o.weekSpend[k]+=amount;o.spent[k]+=amount;return true;}
ACT.opbudget41=d=>{const k=d.x,n=Number(d.y);if(['rec','acad'].includes(k)&&[4,12,24,48].includes(n)){init41().budgets[k]=n;toast('Weekly operating allowance updated.');}};
ACT.opbudget41=d=>{const k=d.x,n=Number(d.y),o=init41();if(Object.hasOwn(o.budgets,k)&&[4,12,24,48].includes(n)){o.budgets[k]=n;toast('Weekly operating allowance updated.');}};
function capacity45(k){const extra=distribute45()[k]||0;const base={rec:6,acad:8,comm:5,ops:6,com:5,med:5,first:9,fin:4}[k]||4;const paid=st.staff[k]?Math.max(1,level(k))*6:0;return base+paid+extra*2+(k==='acad'&&academyActive()?4:0);}
function spendExternal45__v0(k,amount){const o=init41();if(o.weekSpend[k]+amount>o.budgets[k]||st.cash-amount<reserve())return false;st.cash-=amount;o.weekSpend[k]+=amount;o.spent[k]+=amount;return true;}
/* Routine internal work is not a cash purchase. Scouting travel and ground supplies remain expenses. */
spend41=function(k,amount){const cashCost=k==='rec'?amount:k==='ops'?amount:0;const h=k==='rec'?2:k==='acad'?2:1;if(cashCost&&(init41().weekSpend[k]+cashCost>init41().budgets[k]||st.cash-cashCost<reserve()))return false;if(!use45(k,h,k==='rec'?'Scouting visit':k==='acad'?'Youth coaching':'Routine work'))return false;return !cashCost||spendExternal45(k,cashCost);};
function forecast38__v1(){const a=integrity53().entries.slice(-8);return Math.round(forecast38__v0()-(a.length?a.reduce((n,e)=>n+e.staffCost,0)/a.length:0));}


/* V5.5 acceptance candidate: actual work, durable follow-through, transaction evidence. */
function journal55(){return integrity53().journal55||(integrity53().journal55={entries:[],seq:0,last:null});}
function cash55(kind,subject,fn){const before=st.cash,r=fn(),delta=st.cash-before;if(delta){const j=journal55();j.entries.push({id:++j.seq,year:st.year,week:st.week,kind,subject,delta,before,after:st.cash});j.entries=j.entries.slice(-300);}return r;}
function spendExternal45__v1(k,n){return cash55('Department materials',k,()=>spendExternal45__v0(k,n));}
