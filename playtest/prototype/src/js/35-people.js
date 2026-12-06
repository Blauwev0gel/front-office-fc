const mgr=()=>PEOPLE[st.manager];
function personSheet(id){
 const p=PEOPLE[id];
 const talk=[['Ask what they want',`"${p.wants}"`]];
 if(id==='cyril'&&st.bank==='board'&&!st.cyrilTalked)talk.push(['Make your case for the loan','cyril']);
 if(id==='joe'&&st.manager==='joe'&&st.joeMood<60&&!st.cleared.joeTalk)talk.push(['Clear the air over lunch','joe']);
 sheet(`<div class="rhead">${face(p,64)}<div><h3>${p.n}</h3><div class="dim">${p.role}${p.age?' · '+p.age:''}</div><div class="belief">"${p.belief}"</div></div></div>
 <div class="panel kv" style="margin-top:10px"><span>Relationship</span><b>${p.rel}/100</b><span>Wants</span><b style="white-space:normal;text-align:right">${p.wants||'—'}</b></div>
 ${id!=='you'?`<h2>TALK</h2>${talk.map(([a],i)=>`<button class="btn sm" style="width:100%;text-align:left;margin-bottom:6px" data-a="talk" data-x="${id}" data-y="${i}">${a}</button>`).join('')}<div id="tk" class="small good"></div>`:''}<button class="btn" data-a="close" style="margin-top:8px">Close</button>`);
 sheet.talk=talk;
}
function remember(t){st.memories.unshift({year:st.year,week:st.week,text:t});st.memories=st.memories.slice(0,240);}
const rel=(id,delta)=>{PEOPLE[id].rel=clamp(PEOPLE[id].rel+delta,0,100);};
ACT.familyday=()=>{if(st.phase!=='sun')return toast('Keep your promise on Sunday, after the match.');const c=st.commitments.find(x=>x.type==='family'&&!x.kept);if(c){c.kept=true;remember('Kept Sunday free for the family');toast('Sunday reserved for family.');}};
function effect(title,detail){st.weekEffects.push({title,detail});remember(title+': '+detail);}
function relationshipWeek37(){
 const ps=senior36(),manager=st.manager;for(const p of ps){const h=st.playerHistory[p.n];const mate=ps.find(x=>x!==p&&x.pos===p.pos);const mentor=ps.filter(x=>x!==p&&x.age>=29&&p.age<=23).sort((a,b)=>b.age-a.age)[0];let r=st.relationships[p.n]||(st.relationships[p.n]={});r.manager={id:manager,n:mgr().n,value:h.managerTrust};
 if(mate){const key=mate.n;r[key]=r[key]||{n:key,value:55,type:'Teammate'};r[key].value=clamp(r[key].value+(h.recent.at(-1)&&st.playerHistory[key]?.recent.at(-1)?1:0),0,100);}
 if(mentor){r[mentor.n]=r[mentor.n]||{n:mentor.n,value:60,type:'Mentor'};if(st.mandate.first==='Develop youth')r[mentor.n].value=clamp(r[mentor.n].value+1,0,100);if(r[mentor.n].value>=75&&st.week%6===0&&p.ab<65&&Math.random()<.35){p.ab++;careerNote(p,'Development through mentoring by '+mentor.n);}}
 }
}
function diary45(){const t=time45();return '<h2>CHAIRMAN’S DIARY</h2><div class="panel"><div class="row"><b class="grow">'+ownerUsed45()+' / '+ownerLimit45()+' hours arranged</b><button class="btn sm" data-a="diary45">Diary</button></div><div class="small dim">'+(t.agenda.map(x=>x.name).join(' · ')||'No meetings arranged')+'</div></div>';}
ACT.diary45=()=>{sheet('<h1>Your diary</h1><div class="panel small">'+ownerUsed45()+' / '+ownerLimit45()+' hours arranged this week.</div>'+[['manager','Meet the manager'],['lars','Visit youth training'],['nicola','Meet supporters'],['laura','Spend time with family']].map(([k,n])=>'<button class="btn sm" data-a="meet45" data-x="'+k+'">'+n+' · 2h</button>').join('')+'<button class="btn" data-a="close">Back</button>');return 'nr';};
ACT.meet45=d=>{const id=d.x==='manager'?st.manager:d.x,p=PEOPLE[id];if(!p||time45().agenda.some(x=>x.person===id)||!ownerSlot45('Meet '+p.n,2))return toast('Already arranged or no time available.');time45().agenda.at(-1).person=id;rel(id,3);remember('Spent time with '+p.n);$('#sheet').classList.remove('on');};
ACT.meet45=d=>{const id=d.x==='manager'?st.manager:d.x,p=PEOPLE[id];if(!p||time45().agenda.some(x=>x.person===id))return toast('Already met this week.');if(!ownerSlot45('Meet '+p.n,2))return;time45().agenda.at(-1).person=id;rel(id,3);if(id==='laura'){rel('frank',1);}else if(id==='nicola'){const partner=support43().community.find(x=>x.name==='Supporters association');if(partner)partner.trust=Math.min(100,partner.trust+5);}else if(id===st.manager&&id==='joe')st.joeMood=clamp(st.joeMood+3,0,100);remember('Spent time with '+p.n);$('#sheet').classList.remove('on');};
ACT.diary45=()=>{sheet('<h1>Your diary</h1><p class="small dim">Choose who deserves your attention. You do not have to fill every week.</p>'+[['manager','Meet the manager'],['lars','Visit youth training'],['nicola','Meet supporters'],['laura','Spend time with family']].map(([k,n])=>'<button class="btn sm" data-a="meet45" data-x="'+k+'">'+n+'</button>').join('')+'<div class="panel small">'+(time45().agenda.map(x=>x.name).join(' · ')||'No meetings yet')+'</div><button class="btn" data-a="close">Back</button>');return 'nr';};
function people48(){const ids=[st.manager==='lars'?'ann':st.manager,'lars','meg','nicola','cyril','laura'].filter(id=>PEOPLE[id]);return '<h2>PEOPLE <span>how they feel about you</span></h2><div class="people">'+ids.map(pCard).join('')+'</div>';}

/* V5.2: connect existing work, characters and owner-level decisions. */
function people52(){const a=leadership51();return a.people52||(a.people52={last:0,seen:{}});}
