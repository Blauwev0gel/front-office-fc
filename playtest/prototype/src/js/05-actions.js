const ACT={
 tab:d=>{st.tab=d.x;if(d.x!=='club')st.room=null;window.scrollTo(0,0);},
 sub:d=>{st.sub[d.x]=d.y;},
 room:d=>{st.tab='club';st.room=d.x||null;window.scrollTo(0,0);},
 own:d=>{const o=OWNER[d.x];st.cleared['o_'+d.x+st.week]=o.opts[+d.y][1]();},
 fund:d=>{
  if(d.x==='bank'){st.bank='asked';toast('Margaret will see the bank on Thursday. Their offer comes to you next week.');}
  if(d.x==='own'){if(st.wealth<6500){toast('You do not have that much.');return;}st.wealth-=6500;st.cash-=11500;st.facility='building';st.facilityWeeks=8;st.because.push(['You put in £6,500 of your own money','Construction starts Monday: 8 weeks. Laura raises an eyebrow.']);toast('Personal cheque written. Construction starts Monday.');}
  if(d.x==='spon')toast('Margaret will try. Without a Commercial department, expect weeks, not days.');
 },
 mand:d=>{st.mandate[d.x]=d.y;if(d.x==='first'&&d.y==='Develop youth'&&st.manager==='joe')st.joeMood-=3;toast('Mandate: '+d.y+'. Staff work to it from now on.');},
 appoint:d=>{
  if(d.x==='first'){const wasJoe=st.manager==='joe';st.manager=d.y;PEOPLE[d.y].role='Manager';if(wasJoe){st.cash-=1500;st.fans-=3;st.because.push(['You sacked Joe Ward',PEOPLE[d.y].n+' takes over. £1,500 compensation; some players are upset.']);}toast(PEOPLE[d.y].n+' is the new manager. They pick the team from Saturday.');}
  else toast('Appointed. First shortlist in about 2 weeks.');
 },
 matchday:()=>{matchday();return 'nr';},
 pre:d=>{kickoff(d.x);return 'nr';},
 speed:d=>{const m=st.match;clearInterval(m.timer);m.timer=setInterval(tick,+d.x);return 'nr';},
 skip:()=>{const m=st.match;clearInterval(m.timer);while(m.min<89){tick();if(m.paused)return 'nr';}tick();return 'nr';},
 ht:d=>{htChoice(+d.x);return 'nr';},
 sunday:()=>{settle();st.match.done=true;$('#mscreen').innerHTML='';st.phase='sun';st.tab='week';window.scrollTo(0,0);},
 nextweek:()=>{st.week++;st.phase='mon';st.because=[];st.bid=st.bid&&st.week<=6?st.bid:null;st.inbox.unshift({t:'Weekly round-up: '+st.last.line,w:st.week-1});staffWeek();window.scrollTo(0,0);},
 frank:d=>{st.frank=d.x;if(d.x==='trial')PEOPLE.frank.rel+=6;else{PEOPLE.frank.rel-=10;PEOPLE.laura.rel+=3;}},
 legacy:d=>{st.legacy=d.x;toast('Legacy: '+d.x);},
 toast:d=>{toast(d.x);return 'nr';},
 inbox:()=>{sheet(`<h3>Background news</h3><div class="dim small" style="margin-bottom:8px">Things that happen in the world. They don't need you.</div>${st.inbox.map(i=>`<div class="panel small"><span class="dim">Wk ${i.w}</span> · ${i.t}</div>`).join('')}<button class="btn" data-a="close">Close</button>`);return 'nr';},
 notes:()=>{showNotes();return 'nr';},
 person:d=>{personSheet(d.x);return 'nr';},
 talk:d=>{const e=$('#tk'),[,r]=sheet.talk[+d.y];
  if(r==='cyril'){st.cyrilTalked=true;PEOPLE.cyril.rel+=4;e.textContent='Cyril: "I still do not like debt. But I will not stand in your way."';}
  else if(r==='joe'){st.cleared.joeTalk=1;st.joeMood+=8;e.textContent='A long lunch at the Crown. Joe feels heard, for now.';}
  else e.textContent=r;return 'nr';},
 close:()=>{$('#sheet').classList.remove('on');}
};
