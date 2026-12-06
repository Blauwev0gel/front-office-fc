var vFam=vFam__v3;
var vTeam=vTeam__v4;
function vTeam__v0(){
 let h=subtabs('team',[['squad','Squad'],['table','Table'],['fix','Fixtures'],['scout','Scouting'],['trans','Transfers']]);
 const s=st.sub.team;
 if(s==='squad'){h+=`<div class="panel small dim">The manager picks the team. You decide who the manager is and what the first team is for. Manager: <b class="good">${mgr().n}</b> · mandate <b>${st.mandate.first}</b></div>`;
  h+=`<div class="panel"><table>${SQUAD.filter(p=>p.n!=='Tommy Briggs'||st.briggs).map(p=>`<tr data-a="player35" data-x="${playerKey(p)}"><td><span class="pos">${p.pos}</span>${p.n}${p.f==='acad'?' <span class="tag amb">ACADEMY</span>':''}${p.f==='top'?' <span class="tag">top scorer</span>':''}</td><td class="n dim">${p.age}</td><td class="n">${stars(p.ab)}</td></tr>`).join('')}</table></div>`;}
 if(s==='scout')h+=shortlist58();
 if(s==='table')h+=`<div class="panel">${tableHTML(TAB)}</div><div class="dim small">Top two promoted${st.tier>-2?' · bottom two relegated to '+theDiv57(st.tier-1):''} · tap a club to meet its chairman</div>`;
 if(s==='fix')h+=`<div class="panel"><table>${FIX.map(f=>{const o=oppOf(f);return `<tr class="${f[1]===RIVAL?'rv':''}"><td class="dim">Wk ${f[0]}</td><td>${o.name}${f[1]===RIVAL?' · DERBY':''}</td><td>${f[2]}</td><td class="n"><b>${f[3]||(f[0]===st.week?'SAT':'')}</b></td></tr>`;}).join('')}</table></div>`;
 if(s==='trans')h+=`<div class="panel"><b>Transfer window</b> <span class="${st.week<=6?'warn':'dim'}">${st.week<=6?'closes Friday':'closed · reopens week 24'}</span><div class="small dim">Transfers are staff work. With no Director of Football, the manager handles them part-time, under your Recruitment mandate: <b>${st.mandate.rec}</b>.</div><div class="btns"><button class="btn sm" data-a="room" data-x="rec">Recruitment ›</button></div></div>
 <h2>ACTIVITY</h2><div class="panel small">${st.bid?`Redmire Villa bid £4,000 for Tommy Briggs. ${st.bid.res||'Being handled: answer due Friday.'}`:'No bids.'}</div>
 <h2>THE MANAGER'S WISH LIST</h2><div class="panel small"><div class="row"><span class="pos">DF</span><span class="grow">Left-back, experienced</span><span class="dim">~£2k</span></div><div class="row" style="margin-top:6px"><span class="pos">FW</span><span class="grow">Striker ${st.briggs?'(cover)':'(urgent: Briggs gone)'}</span><span class="dim">~£5k</span></div><div class="dim" style="margin-top:6px">Without a director, nobody is searching. That is a structure problem, not a click.</div></div>`;
 return h;
}

/* ============ TOWN ============ */
function vTown(){
 let h=subtabs('town',[['board','Board'],['fans','Supporters'],['council','Council'],['rivals','Rivals'],['league','League'],['press','Press']]);
 const s=st.sub.town;
 const block=(ids,meter,text)=>`${meter?`<div class="panel"><div class="row"><b class="grow">${meter[0]}</b><b>${meter[1]}%</b></div><div class="bar"><b style="width:${meter[1]}%"></b></div><div class="small dim" style="margin-top:6px">${text}</div></div>`:''}<div class="people">${ids.map(pCard).join('')}</div>`;
 if(s==='board')h+=block(['cyril','ann','you'].concat(st.investor==='yes'?['gordon']:[]),['Board confidence',st.board],'Cyril fears debt. Ann wants promotion within three seasons. You can outvote them, but they remember how.');
 if(s==='fans')h+=block(['nicola'],['Supporters',st.fans],'Expected gate '+attendance()+' at Mill Lane. The Trust wants local players and a covered terrace. They love a derby win.');
 if(s==='council')h+=block(['george'],['Council goodwill',48],'The council owns the land behind Mill Lane. Any new stand needs planning permission. Election in May.');
 if(s==='rivals')h+=`<div class="people">${['vic','howard'].map(pCard).join('')}</div><div class="panel small" style="margin-top:8px"><b class="bad">Harrow Rovers</b> · Vic Rowe calls you "a hobby club". <br><b>Redmire Villa</b> · Howard Bright wanted Briggs.</div>`;
 if(s==='league')h+=`<div class="panel"><b>League assembly · week 12</b><div class="small dim">Vote: allow Sunday kick-offs? Every chairman votes; it is yours to cast.</div><div class="btns"><button class="btn sm" data-a="votev2" data-x="For">For</button><button class="btn sm" data-a="votev2" data-x="Against">Against</button><button class="btn sm" data-a="votev2" data-x="Abstain">Abstain</button></div></div>`;
 if(s==='press')h+=`<div class="people">${pCard('jimmy')}</div><div class="panel small" style="margin-top:8px">You can give Jimmy Cole an interview whenever you like. What you say lands on the front page.<div class="btns"><button class="btn sm" data-a="pressv2" data-x="derby">Talk up the derby</button><button class="btn sm" data-a="pressv2" data-x="academy">Talk about the academy</button></div></div>`;
 return h;
}
/* ============ FAMILY ============ */
function vFam__v0(){
 let h=subtabs('fam',[['family','Family'],['wealth','Wealth'],['legacy','Legacy']]);
 const s=st.sub.fam;
 if(s==='family')h+=`<div class="people">${['you','laura','frank','joanne'].map(pCard).join('')}</div><div class="panel small" style="margin-top:8px"><b>Frank (12)</b> wants a trial with the club's under-13s. <b>Laura</b> wants Sundays without football. <b>Joanne</b> wants a pony.${st.frank?'':`<div class="btns"><button class="btn sm" data-a="frank" data-x="trial">Ask Lars to judge Frank fairly</button><button class="btn sm" data-a="frank" data-x="no">Not while I am chairman</button></div>`}${st.frank==='trial'?'<div class="res">Frank trains on Tuesdays. Lars: "Raw, but he listens."</div>':st.frank==='no'?'<div class="res">Frank sulks. Laura thinks you are right.</div>':''}</div>`;
 if(s==='wealth')h+=`<div class="panel kv"><span>Personal wealth</span><b>${money(st.wealth)}</b><span>Marsh Haulage (3 lorries)</span><b>+£380/wk</b><span>Shares in the club</span><b>${st.share+'%'}</b><span>Home</span><b>Elm Road, owned</b></div><div class="small dim">Your money is not the club's money. Putting it in is your choice and your risk.</div>`;
 if(s==='legacy')h+=`<div class="panel"><b>What will they remember you for?</b><div class="chips" style="margin-top:8px">${['The academy club','A league title','The new stadium','A family dynasty'].map(l=>`<button class="chip ${st.legacy===l?'on':''}" data-a="legacy" data-x="${l}">${l}</button>`).join('')}</div></div><div class="panel small"><b>Succession</b> · no heir named. Frank is 12.</div>`;
 return h;
}
function vFam__v1(){return vFam__v0()+(st.sub.fam==='legacy'?'<h2>CLUB HISTORY</h2>'+st.history.map(h=>'<div class="panel">'+h.year+'/'+(h.year+1)+' · '+ord(h.pos)+' · '+h.result+' · '+money(h.cash)+'</div>').join('')+'<h2>FAMILY & CLUB MEMORIES</h2>'+st.memories.slice(0,12).map(m=>'<div class="panel small">'+m.year+' · wk '+m.week+' · '+m.text+'</div>').join(''):'');}ACT.sponsorv2=()=>sponsorSearch();ACT.planv2=d=>{if(st.plan!==d.x){st.plan=d.x;remember('Set strategy: '+PLANS[d.x][0]);}};
ACT.votev2=d=>{if(st.week>12||st.vote)return toast('Voting closed or already cast.');st.vote=d.x;PEOPLE.cyril.rel=clamp(PEOPLE.cyril.rel+(d.x==='Against'?4:-2),0,100);remember('League vote: '+d.x);toast('Vote recorded.');};
function vFam__v2(){let h=vFam__v1();if(st.sub.fam==='family'&&st.commitments.some(c=>c.type==='family'&&!c.kept))h+='<div class="panel"><b>Your promise to Laura</b><p class="small">Keep this Sunday free of club business.</p><button class="btn sm" data-a="familyday">Keep Sunday free</button></div>';return h;}
function vTeam__v1(){let h=vTeam__v0();h=h.replace("['trans','Transfers']","['trans','Transfers']");if(st.sub.team==='squad')h+='<div class="btns"><button class="btn" data-a="room" data-x="acad">Youth teams ›</button><button class="btn" data-a="room" data-x="first">Training reports ›</button></div>';if(st.sub.team==='trans')h=scoutingHTML();return h;}
function vTeam__v2(){let h=vTeam__v1();if(st.sub.team==='squad')for(const p of SQUAD)h=h.replace('</span>'+p.n,'</span>'+playerLink(p));return h;}
function vTeam__v3(){let h=vTeam__v2();if(st.sub.team==='trans'&&st.careerMarket.length)h+='<h2>FORMER PLAYERS</h2><div class="panel">'+st.careerMarket.map(p=>'<div class="mv-row">'+playerLink(p)+'<span class="small dim">'+p.club+'</span></div>').join('')+'</div>';return h;}
function vTeam__v4(){let h=vTeam__v3();if(st.sub.team==='trans'&&!h.includes('class="subtabs"'))h=subtabs('team',[['squad','Squad'],['table','Table'],['fix','Fixtures'],['scout','Scouting'],['trans','Transfers']])+h;return h;}
function vFam__v3(){return vFam__v2().replace(/Frank \(12\)/g,'Frank ('+PEOPLE.frank.age+')').replace(/Frank is 12\./g,'Frank is '+PEOPLE.frank.age+'.');}
