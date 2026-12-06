/* ============ V9 — Pressure, pitches and the bet ============
   Owner-approved direction (December 2026): the chairman backs people, not proposals.
   A problem comes out of the simulation itself; the people it concerns each pitch their own answer,
   coloured by what they believe. The chairman backs one of them, or leaves it with the club (status quo).
   No timer, no default decision, no approval of routine work. Backing executes through existing
   executors (ACT.mand), costs standing with whoever was overruled, and becomes a bet that the season
   settles: after six matches the club sees who was right, and remembers it.
   Also: the season archive and AGM integrity, and an expectations ratchet at the AGM.
*/

function p9(){if(!st.pitch9)st.pitch9={open:[],bets:[],done:[],next:{},record:{},seq:0};return st.pitch9;}
const first9=id=>(PEOPLE[id]?.n||'').split(' ')[0];
function player9(n){return senior36().find(p=>p.n===n)||SQUAD.find(p=>p.n===n);}
function apps9(n,year){return (st.playerHistory[n]?.matches591||[]).filter(m=>m.year===year).length;}
function abNow9(n){const p=player9(n);return p?p.ab:0;}
function formPpg9(){const f=(st.form||[]).slice(-6);if(!f.length)return 1.3;return f.reduce((s,x)=>s+(x.res==='W'?3:x.res==='D'?1:0),0)/f.length;}
function record9(id){const r=p9().record[id]||{backed:0,right:0,wrong:0};return r;}
function recordLine9(id){const r=record9(id);return r.backed?`You have backed ${first9(id)} ${r.backed}× · right ${r.right}, wrong ${r.wrong}`:`You have never backed ${first9(id)}`;}

/* ---------- the problem: a kid knocking on the door ---------- */
// Pure: compares the manager's XI under the current mandate with the XI a youth mandate would produce.
function kidProblem9(){
 if(st.manager==='rita'||st.mandate.first==='Develop youth'||!roomHead('acad'))return null;
 const m0=st.mandate.first;let now,young;
 try{now=select54().map(p=>p.n);st.mandate.first='Develop youth';young=select54();}finally{st.mandate.first=m0;}
 const kids=young.filter(p=>p.age<=21&&!now.includes(p.n)).sort((a,b)=>b.ab-a.ab);if(!kids.length)return null;
 const kid=kids[0],out=senior36().filter(p=>now.includes(p.n)&&!young.some(y=>y.n===p.n)),inc=out.find(p=>p.pos===kid.pos)||out[0];
 return inc?{kid:kid.n,inc:inc.n,pos:kid.pos}:null;
}
function openKid9(pr){
 const P=p9(),acad=roomHead('acad'),mgr=st.manager;
 P.open.push({id:++P.seq,type:'kid',at:clock(),kid:pr.kid,inc:pr.inc,pos:pr.pos,base:formPpg9(),baseN:(st.form||[]).slice(-6).length,voices:[{who:acad,opt:'youth'},{who:mgr,opt:'form'}]});
}
function week9(){
 const P=p9();
 // a pitch whose problem has gone away closes quietly
 P.open=P.open.filter(x=>{if(x.type!=='kid')return true;const pr=kidProblem9();return pr&&pr.kid===x.kid;});
 if(st.week<1||st.week>27)return;
 if(!P.open.some(x=>x.type==='kid')&&!P.bets.some(b=>b.type==='kid'&&!b.verdict)&&(P.next.kid||0)<=clock()){const pr=kidProblem9();if(pr)openKid9(pr);}
}
const staffWeek9=staffWeek;
staffWeek=function(){const r=staffWeek9.apply(this,arguments);try{week9();}catch(e){console.error('week9',e);}return r;};
// Joe's abstract "I need your backing" letter is the same dilemma without faces; the pitch replaces it in new games.
function pitchesInit9(){p9();if(!st.mailFlags.coach)st.mailFlags.coach=clock();}
function pitchOpenFor9(id){return p9().open.some(x=>x.voices.some(v=>v.who===id));}

/* ---------- what each of them says ---------- */
function case9(x,v){
 const kid=player9(x.kid),inc=player9(x.inc),gap=(inc?.ab||0)-(kid?.ab||0),regs=academyRegulars56().length,pos=posOf('LHA');
 if(v.opt==='youth')return {title:`Give ${x.kid} the shirt`,say:`${x.kid} is ${kid?.age}. He is ${gap>0?gap+' points behind':'level with'} ${x.inc.split(' ').pop()} today, and he will only close that gap by playing. ${regs} academy ${regs===1?'player is':'players are'} in the senior squad. If we never pick them, the academy is a hobby.`,does:'First-team mandate becomes Develop youth: the manager must favour young players.',cost:`${first9(st.manager)} loses face`};
 return {title:`Let me pick on merit`,say:`${apps9(x.inc,st.year)>=3?x.inc+' has played '+apps9(x.inc,st.year)+' times this season':x.inc.split(' ').pop()+' is '+Math.max(0,gap)+' points better today'} and we are ${ord(pos)}. Points keep a club alive. ${x.kid.split(' ')[0]} gets his chance when he is ready, not because the chairman wants a story.`,does:'First-team mandate becomes Win now: the strongest eleven plays, whatever their age.',cost:`${first9(roomHead('acad'))} loses face`};
}
function pitchCard9(x){
 const a=x.voices.map(v=>PEOPLE[v.who]).filter(Boolean);
 return `<button class="pt9" data-a="pitch9" data-x="${x.id}"><span class="pt9-faces">${a.map(p=>`<span>${face(p,40)}</span>`).join('<b>vs</b>')}</span><span class="pt9-t"><em>TWO OF YOUR PEOPLE DISAGREE</em><b>${e7(x.kid)}: ready or not?</b><small>${e7(a.map(p=>p.n.split(' ')[0]).join(' and '))} want different things. Back one, or leave it with them.</small></span></button>`;
}
function pitches9(){const o=p9().open;return o.length?`<section class="sec7"><div class="k7 gold">YOUR CALL <span>${o.length}</span></div>${o.map(pitchCard9).join('')}</section>`:'';}
function pitchView9(x){
 const kid=player9(x.kid),inc=player9(x.inc);
 const cmp=(p,label)=>p?`<div class="pv9-pl"><em>${label}</em><b>${e7(p.n)}</b><span>${p.pos} · age ${p.age}</span><span class="pv9-ab"><i style="width:${clamp(p.ab,0,100)}%"></i></span><small>Ability ${p.ab} · ${apps9(p.n,st.year)} games this season</small></div>`:'';
 let h=`<div class="pv9"><p class="pv9-k">YOUR CALL · WEEK ${st.week}<button class="pv9-later" data-a="close">Decide later</button></p><h1>${e7(x.kid)}: ready or not?</h1><div class="pv9-cmp">${cmp(kid,'The kid')}${cmp(inc,'In the side')}</div>`;
 h+=x.voices.map(v=>{const p=PEOPLE[v.who];if(!p)return '';const c=case9(x,v);
  return `<div class="pv9-v"><div class="pv9-who">${face(p,48)}<div><b>${e7(p.n)}</b><small>${e7(p.role||'')} · “${e7(p.belief||'')}”</small></div></div><h2>${e7(c.title)}</h2><p class="pv9-say">“${e7(c.say)}”</p><p class="pv9-does">${e7(c.does)}</p><p class="pv9-rec">${e7(recordLine9(v.who))} · ${e7(c.cost)}</p><button class="pv9-back" data-a="back9" data-x="${x.id}" data-y="${v.opt}">Back ${e7(first9(v.who))}</button></div>`;}).join('');
 h+=`<button class="pv9-leave" data-a="back9" data-x="${x.id}" data-y="leave">Leave it with them</button><p class="pv9-foot">Nothing changes if you leave it: the manager keeps picking under the current mandate. Whoever you back, the club will find out within six matches whether they were right.</p></div>`;
 return h;
}
ACT.pitch9=d=>{const x=p9().open.find(q=>q.id===+d.x);if(!x)return;sheet(pitchView9(x));return 'nr';};
ACT.back9=d=>{
 const P=p9(),x=P.open.find(q=>q.id===+d.x);if(!x)return;
 $('#sheet').classList.remove('on');P.open=P.open.filter(q=>q!==x);
 if(d.y==='leave'){P.next.kid=clock()+8;remember('Left the '+x.kid+' question with the manager');toast('Left with the club. The manager keeps picking.');return;}
 const v=x.voices.find(q=>q.opt===d.y);if(!v)return;const other=x.voices.find(q=>q!==v);
 ACT.mand({x:'first',y:d.y==='youth'?'Develop youth':'Win now'});
 rel(v.who,4);if(other)rel(other.who,-3);
 const r=P.record[v.who]||(P.record[v.who]={backed:0,right:0,wrong:0});r.backed++;
 P.bets.push({id:x.id,type:'kid',opt:d.y,who:v.who,against:other&&other.who,kid:x.kid,inc:x.inc,start:clock(),y:st.year,n:0,pts:0,kidApps:0,base:x.base,baseN:x.baseN||0,ab0:abNow9(x.kid),seen:null});
 const line=d.y==='youth'?x.kid+' is in. We will know within six matches.':x.inc+' keeps his place. We will know within six matches.';
 st.because.push(['You backed '+PEOPLE[v.who].n,line]);remember('Backed '+PEOPLE[v.who].n+' on '+x.kid+': '+line);
 toast('You backed '+first9(v.who)+'. '+(other?first9(other.who)+' will remember.':''));
};

/* ---------- the bet: Saturday settles it ---------- */
function betLive9(){return p9().bets.find(b=>!b.verdict);}
function betTick9(){
 const L=st.last;if(!L)return;const key=st.year*100+st.week;
 for(const b of p9().bets){if(b.verdict||b.seen===key||clock()<b.start)continue;b.seen=key;b.n++;b.pts+=L.res==='W'?3:L.res==='D'?1:0;
  const m=(st.playerHistory[b.kid]?.matches591||[]).at(-1);if(m&&m.year===st.year&&m.week===st.week)b.kidApps++;
  if(b.n>=6)settle9(b);}
}
function settle9(b){
 const ppg=b.pts/b.n,ab1=abNow9(b.kid),grew=ab1-b.ab0,who=PEOPLE[b.who],vs=b.against&&PEOPLE[b.against];
 const right=b.opt==='youth'?(b.kidApps>=4&&ppg>=b.base-0.2):(ppg>=b.base);
 b.verdict=right?'right':'wrong';b.ppg=Math.round(ppg*100)/100;b.ab1=ab1;
 const r=p9().record[b.who]||(p9().record[b.who]={backed:0,right:0,wrong:0});r[b.verdict]++;
 const tally=`${b.pts} points from ${b.n} games (${ppg.toFixed(1)} a game, against ${b.baseN>=3?b.base.toFixed(1)+' before':'a mid-table pace of '+b.base.toFixed(1)})`;
 let title,body,speaker;
 if(right){rel(b.who,5);speaker=b.who;
  title=b.opt==='youth'?`${b.kid} has earned it`:`Experience did its job`;
  body=b.opt==='youth'?`${b.kid} played ${b.kidApps} of the ${b.n}. ${tally}.${grew>0?` He has grown from ${b.ab0} to ${ab1}.`:''} You were right to back me.`:`${tally}. ${b.inc} kept his place and the results held. Thank you for trusting me.`;}
 else{if(vs)rel(b.against,3);rel(b.who,-2);speaker=b.against||b.who;
  title=b.opt==='youth'?`Not ready yet`:`We gained nothing`;
  body=b.opt==='youth'?`${tally}. ${b.kid} played ${b.kidApps} times and we paid for it in points. I said he was not ready. Give me back the team.`:`${tally}, and ${b.kid} sat on the bench. We did not win more, and we learned nothing about him.`;}
 followNews(speaker,title,body);
 remember(`The ${b.kid} call: ${who?.n.split(' ')[0]} was ${b.verdict}. ${tally}.`);
 st.because.push([`Your call on ${b.kid}, six games on`,`${who?.n.split(' ')[0]} was ${b.verdict}: ${tally}.`]);
 p9().done.unshift(b);p9().bets=p9().bets.filter(x=>x!==b);p9().done=p9().done.slice(0,30);
 p9().next.kid=clock()+4;
}
const sunday9=ACT.sunday;
ACT.sunday=function(d){const before=st.phase,r=sunday9(d);if(before!=='sun'&&st.phase==='sun'){try{betTick9();}catch(e){console.error('bet9',e);}}return r;};

/* Saturday: the bet is part of what is at stake */
const stakes9=stakes7;
stakes7=function(){
 const h=stakes9(),b=betLive9();if(!h||!b)return h;
 const line=b.opt==='youth'?`${b.kid} starts: ${first9(b.who)}'s way`:`${b.inc} keeps the shirt: ${first9(b.who)}'s way`;
 return h.replace('</section>',`<p class="bet9"><b>YOUR CALL</b> ${e7(line)} · ${b.n} of 6 games, ${b.pts} pts</p></section>`);
};

/* ---------- AGM: honest verdicts, a permanent archive and rising expectations ---------- */
const verdict9=verdict56;
verdict56=function(){
 const v=verdict9(),last=(st.history||[])[0];if(!last)return v;
 const lastTier=last.tier!=null?last.tier:st.tier;if(lastTier!==st.tier||v.result==='promoted'||v.result==='champions'||v.result==='relegated')return v;
 const diff=v.pos-last.pos;let b=0,f=0,say='';
 if(diff>=3){b=-4;f=-3;say=`${ord(last.pos)} last year, ${ord(v.pos)} now. Standing still is going backwards.`;}
 else if(diff<=-3){b=3;f=2;say=`Up from ${ord(last.pos)} to ${ord(v.pos)}. That is a club moving.`;}
 if(b){st.board=clamp(st.board+b,0,100);st.fans=clamp(st.fans+f,0,100);v.board+=b;v.fans+=f;v.boardNow=st.board;v.voices.unshift(['ann',say]);}
 return v;
};
const agmStart9=ACT.agmstart56;
ACT.agmstart56=function(d){
 const a=st.agm56,v=a&&a.v,plan=st.plan,year=st.year,tier=st.tier,mgr=PEOPLE[st.manager]?.n,story=(st.memories||[]).filter(m=>m.year===year&&!/^Season /.test(m.text)).slice(0,8).map(m=>({w:m.week,t:m.text}));
 const r=agmStart9(d);
 const h=(st.history||[])[0];
 if(v&&st.year!==year&&h&&h.year===year)Object.assign(h,{met:!!v.met,plan,tier,champion:v.result==='champions',w:v.w,d:v.d,l:v.l,gf:v.gf,ga:v.ga,pts:v.pts,top:v.top||null,manager:mgr||null,story,calls:p9().done.filter(b=>b.y===year).map(b=>({kid:b.kid,who:b.who,verdict:b.verdict}))});
 return r;
};
