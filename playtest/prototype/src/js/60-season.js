var planMet=planMet__v1;
function planMet__v0(){return st.plan==='academy'?st.grads>=3:st.plan==='promotion'?posOf('LHA')<=2:st.plan==='community'?st.fans>=80:st.cash>st.seasonStartCash;}
function promoteOrRelegate(){
 const pos=posOf('LHA'),old=st.tier;st.tier=clamp(st.tier+(pos<=2?1:pos>=15?-1:0),-2,4);const result=st.tier>old?'Promoted':st.tier<old?'Relegated':'Stayed in division';st.history.unshift({year:st.year,pos,result,cash:st.cash,met:planMet()});remember('Season finished: '+ord(pos)+', '+result);st.year++;st.week=1;st.phase='mon';st.tab='week';st.room=null;st.last=null;st.bid=null;st.because=[];st.seasonStartCash=st.cash;st.clarkeGames=0;st.vote=null;st.owner=[];for(const p of Object.values(PEOPLE))if(p.age)p.age++;for(const p of SQUAD)p.age++;TAB=Object.keys(C).map(id=>({id,w:0,d:0,l:0,gf:0,ga:0}));schedule(false);staffWeek();window.scrollTo(0,0);
}
function closeSeasonCases(){
 for(const old of init39().cases.slice())if(old.status==='searching')close39(old,'deferred','Season ended; new requirements assessed.');
}
function seasonAudit(){
 st.seasonAudit.unshift({year:st.year,cash:st.cash,net:st.net,players:senior36().length,tier:st.tier});for(const p of st.careerMarket){p.age++;const e=st.externalStats[p.n];if(e){careerNote(p,'Season: '+e.seasonApps+' appearances, '+e.seasonGoals+' goals',p.club);e.seasonApps=0;e.seasonGoals=0;}if(p.age>=37){p.status='retired';careerNote(p,'Retired',p.club);}}
}
function rollYouthTeams(){
 for(const t of Object.values(st.youth.teams))for(const p of t.roster)p.age++;const junior=st.youth.teams.u15,senior=st.youth.teams.u18;const moved=junior.roster.filter(p=>p.age>=16);junior.roster=junior.roster.filter(p=>p.age<16);senior.roster=senior.roster.filter(p=>p.age<=18).concat(moved);for(let i=junior.roster.length;i<13;i++)junior.roster.push(youthPlayer(40+i,14));for(let i=senior.roster.length;i<13;i++)senior.roster.push(youthPlayer(60+i,16));for(const t of [junior,senior])t.results=[];
}
function promotionLegacy(previous){
 st.peakTier=Math.max(st.peakTier,st.tier);if(st.tier>previous){st.supporterBase+=100;effect('Promotion legacy','The club gains 100 regular supporters.');}else if(st.tier<previous)st.supporterBase=Math.max(180,st.supporterBase-60);
}
function newDivisionPlan(previous){
 const d=init39();if(st.tier!==previous){const n=needs39()[0],detail=division()+': squad target '+n.target+', priority '+n.pos+'. Forecast '+money(forecast38())+'/wk.';d.review={title:'New division, new football plan',detail};post('report','meg',d.review.title,detail);}
}
function registerIntake(before){
 for(const [k,t] of Object.entries(st.youth.teams))for(const p of t.roster)if(!before.has(p.id)){p.id='y-intake-'+st.year+'-'+(++st.scouting.nextId);p.n=YN[st.scouting.nextId%YN.length]+' '+st.scouting.nextId;init41().intake.unshift({n:p.n,team:k,year:st.year,week:1});}
}





/* End of season: archive, age everyone, move divisions, plan the next one. */
function advanceSeason(){
 const o=init41();for(const t of Object.values(st.youth.teams))youthLeague41(t);
 for(const [k,t] of Object.entries(st.youth.teams)){if(t.league)o.leagueArchive.unshift({year:st.year,team:k,table:t.league.table.map(x=>({...x})),round:t.league.round});}
 const before=new Set(Object.values(st.youth.teams).flatMap(t=>t.roster.map(p=>p.id)));
 const previous=st.tier;
 closeSeasonCases();
 seasonAudit();
 rollYouthTeams();
 promoteOrRelegate();
 promotionLegacy(previous);
 newDivisionPlan(previous);
 registerIntake(before);
 o.leagueArchive=o.leagueArchive.slice(0,12);
}
function goals56(){const base=st.goalBase56||{};return senior36().map(p=>({p,g:(st.playerHistory[p.n]?.seniorGoals||0)-(base[p.n]||0)})).sort((a,b)=>b.g-a.g)[0];}
function verdict56(){
 const S=sortTab(TAB),me=TAB.find(t=>t.id==='LHA'),pos=S.indexOf(me)+1,last=S.length,met=planMet(),cashDelta=st.cash-st.seasonStartCash;
 const result=pos===1?'champions':pos<=2?'promoted':pos>=last-1?'relegated':'stayed';
 const head={champions:'CHAMPIONS!',promoted:'PROMOTED!',relegated:'RELEGATED',stayed:ord(pos)+' IN THE '+division().toUpperCase()}[result];
 const sub={champions:'Little Harrow win the '+division()+'. The town will talk about this for years.',promoted:'Second place is enough. Next season: a higher division.',relegated:'The drop. The board wants answers.',stayed:'Another season at this level.'}[result];
 let board=met?6:-6,fans=0;if(result==='champions'||result==='promoted'){board+=5;fans+=6;}if(result==='relegated'){board-=8;fans-=6;}
 st.board=clamp(st.board+board,0,100);st.fans=clamp(st.fans+fans,0,100);const adv=AMB56[st.plan];if(adv&&PEOPLE[adv.who])rel(adv.who,met?4:-3);
 const top=goals56();
 const voices=[
  ['cyril',cashDelta>=0?'We end the season with '+money(cashDelta)+' more than we started. That is how a club survives.':'We have lost '+money(-cashDelta)+' this season. That cannot become a habit.'],
  ['ann',result==='promoted'||result==='champions'?'This is what ambition looks like. Now we build on it.':result==='relegated'?'Unacceptable. I expect a plan, not excuses.':pos<=5?'Close. Close is not enough.':'Mid-table is a decision, not bad luck.'],
  ['nicola',st.fans>=65?'The terraces are behind you. Do not waste that.':st.fans>=45?'Supporters are patient. For now.':'People are asking who this club is for.']
 ];
 remember('Season '+st.year+'/'+String(st.year+1).slice(-2)+': '+head.toLowerCase()+' · ambition '+(met?'achieved':'missed'));
 return {year:st.year,pos,result,head,sub,met,plan:st.plan,w:me.w,d:me.d,l:me.l,gf:me.gf,ga:me.ga,pts:pts(me),cashDelta,board,fans,boardNow:st.board,top:top&&top.g>0?{n:top.p.n,g:top.g}:null,voices,table:tableHTML(TAB,false)};
}
function agmView56(){const a=st.agm56,v=a.v,P=PLANS[v.plan];
 let h='<div class="season56 '+v.result+'"><small>END OF SEASON '+v.year+'/'+String(v.year+1).slice(-2)+'</small><h1>'+v.head+'</h1><p>'+v.sub+'</p></div>';
 h+='<div class="nums56"><div><b>'+v.pts+'</b><small>points</small></div><div><b>'+v.w+'-'+v.d+'-'+v.l+'</b><small>W-D-L</small></div><div><b>'+v.gf+':'+v.ga+'</b><small>goals</small></div><div><b class="'+(v.cashDelta<0?'bad':'good')+'">'+money(v.cashDelta)+'</b><small>cash</small></div></div>';
 if(v.top)h+='<div class="panel small">Top scorer: <b>'+v.top.n+'</b> · '+v.top.g+' goals</div>';
 h+='<h2>FINAL TABLE</h2><div class="panel">'+v.table+'</div>';
 h+='<h2>YOUR AMBITION <span>'+P[0]+'</span></h2><div class="panel verdict56 '+(v.met?'ok':'no')+'"><b>'+(v.met?'✔ Achieved':'✘ Missed')+': '+P[1].toLowerCase()+'</b><div class="small dim">Board confidence '+(v.board>=0?'+':'')+v.board+' → '+v.boardNow+'%'+(v.fans?' · supporters '+(v.fans>0?'+':'')+v.fans:'')+'</div></div>';
 h+='<h2>THE BOARDROOM REACTS</h2><div class="panel">'+v.voices.map(([id,t])=>{const p=PEOPLE[id];return p?'<div class="who" style="margin:6px 0">'+face(p,34)+'<div class="grow"><b>'+p.n+'</b> <span class="small dim">'+p.role+'</span><div class="say">“'+t+'”</div></div></div>':'';}).join('')+'</div>';
 h+='<h2>AGM · NEXT SEASON <span>what will the club be?</span></h2><p class="small dim">Your people each want something different. Whoever you back will remember it, and so will whoever you overrule.</p>';
 h+=Object.entries(PLANS).map(([k,pl])=>{const x=AMB56[k],p=PEOPLE[x.who],ag=x.against(),q=ag&&PEOPLE[ag];return '<button class="amb56 '+(a.choice===k?'on':'')+'" data-a="agmpick56" data-x="'+k+'"><div class="row"><b class="grow">'+pl[0]+'</b><span class="small">'+pl[1]+'</span></div>'+(p?'<div class="who">'+face(p,30)+'<div class="grow small"><b>'+p.n.split(' ')[0]+':</b> “'+x.pitch+'”</div></div>':'')+(q?'<div class="small dim against56">'+q.n.split(' ')[0]+' disagrees: “'+x.no+'”</div>':'')+'</button>';}).join('');
 return h;}
ACT.agmpick56=d=>{if(st.agm56&&PLANS[d.x])st.agm56.choice=d.x;};
ACT.agmstart56=()=>{const a=st.agm56;if(!a)return;if(!a.choice)return toast('Choose next season’s ambition first.');const k=a.choice,x=AMB56[k],ag=x.against();
 if(k!==st.plan)remember('AGM: the club will be a '+PLANS[k][0].toLowerCase());st.plan=k;if(PEOPLE[x.who])rel(x.who,5);if(ag&&PEOPLE[ag])rel(ag,-3);
 st.agm56=null;ACT_nextweek__v2();st.goalBase56=Object.fromEntries(senior36().map(p=>[p.n,st.playerHistory[p.n]?.seniorGoals||0]));st.because.push(['Your AGM',PLANS[k][0]+': '+PLANS[k][1]+'.']);window.scrollTo(0,0);};
function planMet__v1(){if(st.plan==='academy')return academyRegulars56().filter(x=>x.apps>=5).length>=3;return planMet__v0();}
function split56(){const club=Math.max(0,Math.min(11500,Math.floor((st.cash-reserve())/500)*500));return {club,own:18000-club};}
