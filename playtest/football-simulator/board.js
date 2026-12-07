/* Het Bestuur: board politics on top of the Football Owner season engine.
   The club runs on the engine; the five-member board votes on what happens. */
(function(root,factory){if(typeof module==="object"&&module.exports)module.exports=factory(require("./engine.js"));else root.Bestuur=factory(root.FootballSim);})(this,function(E){
"use strict";
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const euro=n=>{const a=Math.abs(n||0),s=n<0?"−":"";return s+"€"+(a>=1e6?(a/1e6).toFixed(1).replace(".",",")+" mln":a>=1000?Math.round(a/1000)+"k":Math.round(a));};
function rnd(b){let t=(b.rng=(b.rng+0x6D2B79F5)>>>0);t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;}
const pick=(b,a)=>a[Math.floor(rnd(b)*a.length)];
function shuffle(b,a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd(b)*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}

// ---- The people at the table ----
const AGENDAS={
 seller:{name:"De Verkoper",goal:"De club verkopen aan een investeringsfonds.",hint:"is gezien bij een lunch met buitenlandse investeerders",hint2:"vroeg de notaris hoe snel een aandelenoverdracht kan"},
 developer:{name:"De Projectontwikkelaar",goal:"Een bouwproject goedgekeurd krijgen (stadion, training of jeugd).",hint:"heeft grond gekocht pal naast het complex",hint2:"heeft al een architect gebeld, 'gewoon om te praten'"},
 uncle:{name:"De Oom",goal:"Zijn neef aangesteld als hoofdtrainer.",hint:"had het in de kantine weer over 'jong trainerstalent in de familie'",hint2:"liet een cv achter op het bureau van de technisch directeur"},
 idealist:{name:"De Idealist",goal:"Geen van de drie beste spelers verkocht en geen gokbedrijf op het shirt.",hint:"staat elke zaterdag langs de lijn bij de jeugd",hint2:"noemt de selectie 'ons erfgoed'"},
 profiteer:{name:"De Uitbetaler",goal:"Dividend uitgekeerd en geen geld verloren over het seizoen.",hint:"vroeg de penningmeester naar de winstverwachting",hint2:"heeft een nieuwe boot besteld, voor in de zomer"},
 fanman:{name:"De Supportersman",goal:"Fans eindigen boven 60, geen hogere ticketprijzen, geen gokbedrijf.",hint:"zat vrijdagavond tot sluitingstijd in het supportershome",hint2:"draagt nog steeds zijn sjaal uit 1987"},
 glory:{name:"De Gloriezoeker",goal:"Eindigen in de bovenste kwart van de competitie.",hint:"praat over niets anders dan promotie",hint2:"heeft de kampioensschaal al laten poetsen"}
};
const ROLES=["Penningmeester","Vicevoorzitter","Lid namens de supporters","Commercieel lid","Lid technische zaken","Secretaris"];
const MEETINGS=[
 {key:"summer",name:"Zomervergadering",short:"de zomer"},
 {key:"autumn",name:"Herfstvergadering",short:"de herfst"},
 {key:"january",name:"Wintervergadering",short:"de winter"},
 {key:"spring",name:"Voorjaarsvergadering",short:"het voorjaar"},
 {key:"alv",name:"Algemene ledenvergadering",short:"de ALV"}
];
const ACTIONS_PER_MEETING=3;

// How much each hidden agenda wants a "yes" on an agenda item (-10..10).
function pref(agenda,item){
 const k=item.kind,d=item.data||{};
 const T={
  seller:{takeover:10,sell:3,sponsor:3,tickets:2,buy:-2,project:-3,dividend:1,coach:0},
  developer:{project:d.type==="stadium"?10:7,takeover:4,sell:2,sponsor:3,tickets:3,dividend:-5,buy:-3,coach:0},
  uncle:{coach:d.nephew?10:-7,buy:1,sell:-1,sponsor:1,tickets:0,dividend:0,project:0,takeover:-1},
  idealist:{sell:d.top?-9:-3,buy:d.age>27?-4:2,sponsor:-6,takeover:-8,dividend:-3,project:d.type==="stadium"?0:5,tickets:-3,coach:d.style==="youth"?3:-1},
  profiteer:{dividend:10,sell:5,sponsor:6,takeover:6,tickets:5,buy:-6,project:-6,coach:-3},
  fanman:{sponsor:-9,tickets:-9,takeover:-7,sell:d.top?-6:-2,buy:5,dividend:-6,project:d.type==="stadium"?4:1,coach:0},
  glory:{buy:9,sell:-7,coach:d.better?5:-3,project:d.type==="training"?3:1,dividend:-8,sponsor:4,takeover:5,tickets:1}
 };
 return (T[agenda]||{})[k]||0;
}

// ---- Club helpers ----
const club=S=>S.clubs[S.board.club];
function fans(c){if(!c.supporterState)c.supporterState={sentiment:55,season:null,last:null};return c.supporterState;}
function shiftFans(c,d){const f=fans(c);f.sentiment=clamp(Math.round((f.sentiment+d)*10)/10,0,100);}
function snap(S){
 const c=club(S),rows=E.sortedTable(S,c.league),i=rows.findIndex(r=>r.id===c.id),r=rows[i]||{};
 return {rank:r.p?i+1:(c.expectedRank||Math.ceil(rows.length/2)),size:rows.length,p:r.p||0,w:r.w||0,d:r.d||0,l:r.l||0,pts:r.pts||0,cash:c.finance.cash,fans:Math.round(fans(c).sentiment),week:S.week,phase:S.phase};
}
function poorForm(S){const s=snap(S);return s.p>=6&&(s.pts/s.p<1.1||s.rank>Math.ceil(s.size*2/3));}
function reserve(S){return S.owner?.reserve??E.reserveFor(club(S));}

// ---- Agenda items: each one is built from the real club state and executes in the engine ----
const BUILD={
 coach(S,b,proposer){
  const c=club(S),market=E.coachMarket(S),m=b.members.find(x=>x.id===proposer),uncle=m?.agenda==="uncle";
  if(b.nephew&&c.coach?.id===b.nephew.id)return null;
  const cand=uncle?market.find(x=>x.id===b.nephew?.id):market.filter(x=>x.id!==b.nephew?.id).sort((a,b2)=>b2.quality-a.quality)[0];
  if(!cand)return null;
  const cost=(c.coach?.wage||0)*12+cand.wage*8;if(c.finance.cash-cost<reserve(S))return null;
  const style={youth:"jeugdtrainer",results:"resultaattrainer",balanced:"allrounder"}[cand.style]||"trainer";
  return {kind:"coach",title:(c.coach?"Trainer "+c.coach.name+" vervangen door ":"Aanstellen: ")+cand.name,
   text:cand.name+" ("+style+", kwaliteit "+cand.quality+") voor "+(c.coach?c.coach.name+" (kwaliteit "+Math.round(c.coach.quality||0)+")":"de lege plek")+". Afkoop en contract: ongeveer "+euro(cost)+".",
   cash:-cost,data:{id:cand.id,name:cand.name,quality:cand.quality,style:cand.style,nephew:!!b.nephew&&cand.id===b.nephew.id,better:cand.quality>(c.coach?.quality||0)+1}};
 },
 sell(S){
  if(!E.windowOpen(S))return null;const c=club(S),top=c.players.slice().sort((a,b)=>b.rating-a.rating).slice(0,3);
  let best=null;for(const p of top){const o=E.saleOffers(S,p.id)[0];if(o&&(!best||o.fee>best.o.fee))best={p,o};}
  if(!best)return null;const buyer=S.clubs[best.o.club];
  return {kind:"sell",title:"Verkoop "+best.p.name+" aan "+buyer.name,text:best.p.name+" ("+best.p.pos+", "+best.p.age+" jaar, een van onze drie beste spelers) voor "+euro(best.o.fee)+".",cash:best.o.fee,data:{id:best.p.id,to:best.o.club,fee:best.o.fee,name:best.p.name,top:true}};
 },
 buy(S){
  if(!E.windowOpen(S))return null;
  const t=E.marketTargets(S,{}).find(x=>x.affordable&&x.quote.available&&x.fit.gain>0&&x.p.age<=32);if(!t)return null;
  return {kind:"buy",title:"Koop "+t.p.name+" van "+t.from.name,text:t.p.name+" ("+t.p.pos+", "+t.p.age+" jaar, rating "+Math.round(t.p.rating)+") voor "+euro(t.quote.asking)+". Maakt het elftal direct beter.",cash:-t.quote.asking,data:{id:t.p.id,fee:t.quote.asking,name:t.p.name,age:t.p.age}};
 },
 sponsor(S,b){
  if(b.flags.sponsor)return null;const c=club(S),amount=Math.max(5000,Math.round(E.sponsorBase(c,S.leagues[c.league])*.3/1000)*1000);
  const name=b.sponsorName;
  return {kind:"sponsor",title:"Gokbedrijf "+name+" als shirtsponsor",text:name+" betaalt "+euro(amount)+" dit seizoen. De supporters zullen er niet blij mee zijn.",cash:amount,data:{amount,name}};
 },
 project(S){
  const c=club(S),room=E.budget(S);
  const q=["stadium","training","academy"].map(t=>({t,q:E.projectQuote(c,t)})).filter(x=>x.q&&x.q.available&&x.q.cost<=room).sort((a,b)=>a.q.cost-b.q.cost)[0];
  if(!q)return null;
  return {kind:"project",title:"Bouwen: "+({stadium:"stadionuitbreiding",training:"nieuw trainingscomplex",academy:"jeugdacademie"}[q.t]),text:"Kost "+euro(q.q.cost)+", klaar over "+q.q.weeks+" weken.",cash:-q.q.cost,data:{type:q.t,cost:q.q.cost}};
 },
 takeover(S,b){
  if(b.flags.takeover!==undefined)return null;const c=club(S),amount=Math.max(50000,Math.round(c.finance.revenue*.6/1000)*1000);
  return {kind:"takeover",title:"Overnamebod van Horizon Sports Capital",text:"Het fonds wil 51% van de aandelen en stort "+euro(amount)+" in de club. Daarna beslist het fonds mee.",cash:amount,data:{amount}};
 },
 dividend(S){
  const c=club(S),room=c.finance.cash-reserve(S),amount=Math.round(Math.min(room*.5,c.finance.revenue*.06)/1000)*1000;
  if(amount<2000)return null;
  return {kind:"dividend",title:"Dividend uitkeren",text:euro(amount)+" gaat van de clubrekening naar de aandeelhouders.",cash:-amount,data:{amount}};
 },
 tickets(S){
  const c=club(S);if(c.ticketing?.policy==="premium"||S.phase==="complete")return null;
  const o=E.ticketingOptions(S).find(x=>x.key==="premium");
  return {kind:"tickets",title:"Ticketprijzen omhoog",text:"Een kaartje gaat naar €"+o.price.toFixed(2).replace(".",",")+" (+15%). Meer recette, minder sfeer.",cash:0,data:{}};
 }
};
const BY_MEETING=[["coach","sell","buy","tickets","project"],["coach","sponsor","dividend","project"],["coach","sell","buy","takeover"],["coach","project","takeover","dividend","sponsor"],[]];
const KIND_LABEL={coach:"trainer",sell:"verkoop",buy:"aankoop",tickets:"ticketprijzen",project:"bouwproject",sponsor:"sponsor",takeover:"overname",dividend:"dividend"};

function build(S,kind,proposer){
 const b=S.board,f=BUILD[kind];if(!f)return null;let it=null;
 try{it=f(S,b,proposer);}catch(e){it=null;}
 if(!it)return null;it.id=kind+":"+b.meeting;it.proposer=proposer;return it;
}
function available(S,kind){
 const b=S.board;if(!BY_MEETING[b.meeting].includes(kind))return false;
 if(kind==="coach"&&!(poorForm(S)||b.members.some(m=>m.agenda==="uncle")))return false;
 return !b.agenda.some(x=>x.kind===kind);
}

// ---- AI voting ----
function scoreFor(S,m,item){
 const b=S.board,c=club(S);let s=pref(m.agenda,item)+(m.lean[item.kind]||0)+(b.pressure[item.id]||0);
 if(item.cash&&c.finance.cash<reserve(S)*1.3)s+=Math.sign(item.cash)*3;
 if(item.kind==="coach")s+=poorForm(S)?3:-3;
 if(item.proposer===m.id)s+=4;
 const deal=b.deals.find(d=>d.mid===m.id&&d.itemId===item.id);if(deal)return deal.side==="yes"?99:-99;
 return s;
}
const voteOf=(S,m,item)=>scoreFor(S,m,item)>0?"yes":"no";

// ---- Starting a game ----
function newGame(S,clubId,seed){
 if(S.board)throw Error("Er loopt al een bestuursspel");
 E.takeClub(S,clubId);
 for(const r of ["technical","infrastructure","finance","commercial"])try{E.setDepartmentAuthority(S,r,"delegate");}catch(e){}
 S.owner.nextEvent=1e9; // the owner dilemmas belong to Football Owner; the board gets agenda items instead
 const c=S.clubs[clubId],b=S.board={club:clubId,year:S.year,meeting:0,phase:"lobby",rng:(Number(seed)>>>0)||2026,members:[],agenda:[],pressure:{},deals:[],promises:[],credits:{},intel:{},log:[],history:[],pending:[],flags:{},actions:ACTIONS_PER_MEETING,leaks:0,cred:50,myVotes:{},start:{cash:c.finance.cash,top:c.players.slice().sort((a,b2)=>b2.rating-a.rating).slice(0,3).map(p=>p.id)}};
 const agendas=shuffle(b,Object.keys(AGENDAS)),roles=shuffle(b,ROLES),used=new Set();
 b.me={agenda:pick(b,Object.keys(AGENDAS)),role:roles[4]};b.sponsorName=pick(b,["WedNu","GoudGok","Kansrijk.bet","Jackpotje"]);
 const market=E.coachMarket(S),neph=market.find(x=>x.style==="youth"&&x.source==="generated");
 for(let i=0;i<4;i++){
  let name=E.personName("board:"+clubId+":"+i,c.country),n=0;while(used.has(name)&&n<9)name=E.personName("board:"+clubId+":"+i+":"+(++n),c.country);
  const agenda=agendas[i];
  if(agenda==="uncle"&&neph){b.nephew={id:neph.id,name:neph.name};name=name.split(" ")[0]+" "+neph.name.split(" ").slice(1).join(" ");}
  used.add(name);
  const lean={};for(const k of Object.keys(KIND_LABEL))lean[k]=Math.round((rnd(b)-.5)*4);
  b.members.push({id:"m"+i,name,role:roles[i],agenda,trust:0,standing:40+Math.round(rnd(b)*15),clues:0,talkedAt:-1,lean});
 }
 if(!b.nephew&&b.members.some(m=>m.agenda==="uncle")){const m=b.members.find(x=>x.agenda==="uncle");m.agenda=agendas[4];}
 startMeeting(S,null);return b;
}

// ---- A meeting: agenda, rumours, an approach ----
function startMeeting(S,recap){
 const b=S.board;b.agenda=[];b.pressure={};b.deals=[];b.myVotes={};b.actions=ACTIONS_PER_MEETING;b.intel={};b.approach=null;b.recap=recap;b.notes=[];
 if(b.meeting===4){b.phase="alv";return;}
 // No confidence: three members who distrust you vote you off the board.
 const against=b.members.filter(m=>m.trust<=-35);
 if(against.length>=3)return end(S,"removed",against.map(m=>m.name).join(", ")+" dienen een motie van wantrouwen in. Je wordt uit het bestuur gezet.");
 b.warning=against.length===2?against.map(m=>m.name).join(" en ")+" praten achter je rug over een motie van wantrouwen.":null;
 // Members put what they want on the agenda.
 const kinds=BY_MEETING[b.meeting];
 for(const m of shuffle(b,b.members)){
  if(b.agenda.length>=2)break;
  const opts=kinds.filter(k=>available(S,k)).map(k=>({k,it:build(S,k,m.id)})).filter(x=>x.it).map(x=>({...x,p:pref(m.agenda,x.it)})).sort((a,b2)=>b2.p-a.p);
  if(opts[0]&&opts[0].p>=6)b.agenda.push(opts[0].it);
 }
 if(poorForm(S)&&available(S,"coach")){const it=build(S,"coach","board");if(it)b.agenda.push(it);}
 for(const k of shuffle(b,kinds)){if(b.agenda.length>=3)break;if(available(S,k)){const it=build(S,k,"board");if(it)b.agenda.push(it);}}
 // Rumours: mostly true, sometimes not.
 b.rumours=[];for(const m of shuffle(b,b.members).slice(0,2)){const truth=rnd(b)<.7,a=truth?m.agenda:pick(b,Object.keys(AGENDAS).filter(x=>x!==m.agenda));b.rumours.push(m.name+" "+AGENDAS[a].hint+".");}
 // One member comes to you before the meeting.
 const mine=b.agenda.filter(it=>b.members.some(m=>m.id===it.proposer&&m.trust>-30));
 if(mine.length){const it=pick(b,mine);b.approach={mid:it.proposer,itemId:it.id};}
 b.phase="lobby";
}

// ---- Lobby actions ----
function spend(b){if(b.phase!=="lobby")throw Error("De lobby is gesloten");if(b.actions<=0)throw Error("Je hebt geen acties meer voor deze vergadering");b.actions--;}
const member=(b,id)=>{const m=b.members.find(x=>x.id===id);if(!m)throw Error("Onbekend bestuurslid");return m;};
const item=(b,id)=>{const it=b.agenda.find(x=>x.id===id);if(!it)throw Error("Onbekend agendapunt");return it;};
function talk(S,mid){
 const b=S.board,m=member(b,mid);spend(b);
 b.intel[mid]={};for(const it of b.agenda){const s=scoreFor(S,m,it);b.intel[mid][it.id]={vote:s>0?"yes":"no",sure:Math.abs(s)>=5};}
 if(m.talkedAt!==b.meeting){m.trust+=2;m.talkedAt=b.meeting;}
 m.clues++;const a=AGENDAS[m.agenda];
 const clue=m.clues===1?m.name+" "+a.hint2+".":"Je weet het nu zeker: "+m.name+" is "+a.name.toLowerCase()+". Doel: "+a.goal.toLowerCase();
 if(m.clues>=2)m.known=true;
 return note(b,"Gesprek met "+m.name+": "+clue);
}
function trade(S,mid,itemId,side){
 const b=S.board,m=member(b,mid),it=item(b,itemId);if(!["yes","no"].includes(side))throw Error("Kies voor of tegen");
 if(b.deals.some(d=>d.mid===mid&&d.itemId===itemId))throw Error("Daar heb je al een afspraak over");
 if(voteOf(S,m,it)===side)return note(b,m.name+": 'Daar hoef je me niet voor te paaien, ik stem al "+(side==="yes"?"voor":"tegen")+".'");
 spend(b);
 const s=Math.abs(scoreFor(S,m,it));
 if((b.credits[mid]||0)>0){b.credits[mid]--;b.deals.push({mid,itemId,side});return note(b,m.name+" lost zijn schuld in: hij stemt "+(side==="yes"?"voor":"tegen")+" '"+it.title+"'.");}
 if(s>5+Math.max(0,m.trust)/10){m.trust-=2;return note(b,m.name+": 'Nee. Dit punt is me te belangrijk.'");}
 b.deals.push({mid,itemId,side});
 const want=b.agenda.filter(x=>x.id!==itemId).map(x=>({x,p:pref(m.agenda,x)})).filter(x=>Math.abs(x.p)>=4).sort((a,b2)=>Math.abs(b2.p)-Math.abs(a.p))[0];
 if(want){const ws=want.p>0?"yes":"no";if(!b.promises.some(p=>!p.done&&p.mid===mid&&p.itemId===want.x.id))b.promises.push({mid,itemId:want.x.id,side:ws,title:want.x.title,meeting:b.meeting});return note(b,m.name+" stemt "+(side==="yes"?"voor":"tegen")+" '"+it.title+"'. In ruil beloof jij "+(ws==="yes"?"voor":"tegen")+" '"+want.x.title+"' te stemmen.");}
 b.promises.push({mid,next:true,side:"yes",meeting:b.meeting,title:"zijn volgende voorstel"});
 return note(b,m.name+" stemt "+(side==="yes"?"voor":"tegen")+" '"+it.title+"'. In ruil steun jij zijn volgende voorstel.");
}
function leak(S,itemId,side){
 const b=S.board,it=item(b,itemId);spend(b);const sign=side==="yes"?1:-1;
 b.pressure[itemId]=(b.pressure[itemId]||0)+4*sign;
 if(rnd(b)<.2+.2*b.leaks){b.leaks++;b.cred=clamp(b.cred-8,0,100);
  for(const m of b.members)if(Math.sign(pref(m.agenda,it))===-sign)m.trust-=8;
  if(b.leaks>=2)return end(S,"scandal","Het tweede lek wordt naar jou herleid. De krant opent met jouw naam. Je moet aftreden.");
  return note(b,"Het lek over '"+it.title+"' wordt naar jou herleid. Geloofwaardigheid −8. Nog één keer en het is een schandaal.");}
 return note(b,"De krant schrijft over '"+it.title+"'. De druk om "+(side==="yes"?"in te stemmen":"het af te wijzen")+" neemt toe.");
}
function propose(S,kind){
 const b=S.board;if(b.agenda.length>=4)throw Error("De agenda is vol");if(!available(S,kind))throw Error("Dit kan nu niet op de agenda");
 const it=build(S,kind,"me");if(!it)throw Error("Hier is nu geen haalbaar voorstel voor");spend(b);b.agenda.push(it);b.myVotes[it.id]="yes";
 return note(b,"Je zet '"+it.title+"' op de agenda.");
}
function answerApproach(S,accept){
 const b=S.board,a=b.approach;if(!a||b.phase!=="lobby")throw Error("Er is geen verzoek");const m=member(b,a.mid),it=item(b,a.itemId);b.approach=null;
 if(accept){if(!b.promises.some(p=>!p.done&&p.mid===m.id&&p.itemId===it.id))b.promises.push({mid:m.id,itemId:it.id,side:"yes",title:it.title,meeting:b.meeting});b.credits[m.id]=(b.credits[m.id]||0)+1;m.trust+=3;b.myVotes[it.id]="yes";return note(b,"Je belooft "+m.name+" voor '"+it.title+"' te stemmen. Hij staat bij je in het krijt.");}
 m.trust-=3;return note(b,m.name+" knikt koeltjes. 'Ik onthoud dit.'");
}
function setVote(S,itemId,side){const b=S.board;item(b,itemId);if(!["yes","no"].includes(side))throw Error("Kies voor of tegen");b.myVotes[itemId]=side;}
function note(b,t){b.notes.push(t);return t;}

// ---- The meeting votes; the majority decision is executed in the engine ----
const EXEC={
 coach:(S,d)=>E.hireCoach(S,d.id),
 sell:(S,d)=>E.sellPlayer(S,d.id,d.to),
 buy:(S,d)=>E.buyPlayer(S,d.id,d.fee),
 project:(S,d)=>E.invest(S,d.type),
 tickets:S=>E.decideTicketing(S,"premium"),
 sponsor:(S,d)=>{const c=club(S);c.finance.cash+=d.amount;c.finance.revenue+=d.amount;shiftFans(c,-8);S.board.flags.sponsor=true;},
 takeover:(S,d)=>{const c=club(S);c.finance.cash+=d.amount;shiftFans(c,-12);S.board.flags.takeover=true;},
 dividend:(S,d)=>{const c=club(S);if(c.finance.cash-d.amount<0)throw Error("Er staat niet genoeg op de rekening");c.finance.cash-=d.amount;c.finance.expenses+=d.amount;shiftFans(c,-3);S.board.flags.dividend=(S.board.flags.dividend||0)+d.amount;}
};
function hold(S){
 const b=S.board;if(b.phase!=="lobby")throw Error("Er is nu geen vergadering");
 const missing=b.agenda.filter(it=>!b.myVotes[it.id]);if(missing.length)throw Error("Kies eerst je stem bij: "+missing.map(x=>x.title).join(", "));
 const results=[];
 for(const it of b.agenda){
  const votes={me:b.myVotes[it.id]};for(const m of b.members)votes[m.id]=voteOf(S,m,it);
  const yes=Object.values(votes).filter(v=>v==="yes").length,passed=yes>=3;let executed=false,error=null;
  if(passed){try{EXEC[it.kind](S,it.data);executed=true;if(it.kind==="takeover")b.flags.takeover=true;}catch(e){error=e.message;}}
  else if(it.kind==="takeover")b.flags.takeover=false;
  if(it.kind==="sponsor"&&!passed)b.flags.sponsor=false;
  const changes=[];
  for(const m of b.members){
   let d=0;if(it.proposer===m.id)d+=votes.me==="yes"?4:-5;
   else{const p=pref(m.agenda,it);if(Math.abs(p)>=7)d+=(p>0)===(votes.me==="yes")?2:-3;}
   if(d){m.trust+=d;changes.push(m.name+" "+(d>0?"+":"")+d);}
  }
  for(const p of b.promises.filter(p=>!p.done&&(p.itemId===it.id||(p.next&&p.meeting<b.meeting&&it.proposer===p.mid)))){
   const m=member(b,p.mid);p.done=true;
   if(votes.me===p.side){m.trust+=3;changes.push(m.name+" +3 (belofte gehouden)");}
   else{m.trust-=25;b.cred=clamp(b.cred-4,0,100);for(const o of b.members)if(o!==m)o.trust-=4;changes.push("Je brak je belofte aan "+m.name+": "+m.name+" −25, de rest −4, geloofwaardigheid −4");}
  }
  if(it.proposer==="me")b.cred=clamp(b.cred+(passed?2:-4),0,100);
  const r={id:it.id,kind:it.kind,title:it.title,proposer:it.proposer,votes,yes,passed,executed,error,changes};
  results.push(r);if(executed)b.pending.push({kind:it.kind,title:it.title,votes,data:it.data});
  b.history.push({meeting:b.meeting,...r});
 }
 b.last={meeting:b.meeting,results};b.phase="result";
 return results;
}

// ---- The club plays until the next meeting; decisions are judged by what follows ----
const UNTIL=[S=>S.phase==="league"&&S.week>=12,S=>S.phase==="winter",S=>S.phase==="league"&&S.week>=35,S=>S.phase==="complete"];
function blockStart(S){
 const b=S.board;if(b.phase!=="result")throw Error("Eerst vergaderen");
 return {before:snap(S),matches:[],n:0,tlen:S.transferLog.length,slen:S.staffLog.length};
}
function blockStep(S,ctx){
 const b=S.board,id=b.club;if(UNTIL[b.meeting](S)||S.phase==="complete"||ctx.n++>=80||S.owner?.ended)return true;
 E.step(S);for(const r of S.lastRound||[])if(r.h===id||r.a===id)ctx.matches.push({h:r.h,a:r.a,hg:r.hg,ag:r.ag});return false;
}
function play(S){const ctx=blockStart(S);while(!blockStep(S,ctx));return blockEnd(S,ctx);}
async function playAsync(S,tick){const ctx=blockStart(S);while(!blockStep(S,ctx)){if(ctx.n%3===0){tick&&tick(ctx);await new Promise(r=>setTimeout(r,0));}}return blockEnd(S,ctx);}
// What the club did on its own while the board was away.
function clubNews(S,ctx){
 const b=S.board,id=b.club,out=[];
 for(const t of S.transferLog.slice(0,S.transferLog.length-ctx.tlen).reverse()){
  if(t.to===id)out.push("De technische staf haalde "+t.player+" ("+t.age+") "+(t.free?"transfervrij binnen":"voor "+euro(t.fee)+" van "+(S.clubs[t.from]?.name||t.from))+".");
  else if(t.from===id)out.push("De technische staf verkocht "+t.player+" voor "+euro(t.fee)+" aan "+(S.clubs[t.to]?.name||t.to)+".");
 }
 for(const x of S.staffLog.slice(0,S.staffLog.length-ctx.slen).reverse())if(x.club===id)out.push("Trainerswissel: "+x.before+" is weg, "+x.after+" neemt het over.");
 return out;
}
function blockEnd(S,ctx){
 const b=S.board,{before,matches}=ctx;
 const after=snap(S),games=after.p-before.p,pts=after.pts-before.pts,ppg=games?pts/games:1.35;
 const rankBefore=b.meeting===0?(club(S).expectedRank||before.rank):before.rank;
 const score=clamp(Math.round((ppg-1.35)*6+(rankBefore-after.rank)*.7),-8,8);
 const lines=[],credBefore=b.cred;
 const general=Math.round(score/3);if(general){b.cred=clamp(b.cred+general,0,100);for(const m of b.members)m.standing=clamp(m.standing+general,0,100);lines.push("Resultaten van de club: iedereen in het bestuur "+(general>0?"+":"")+general+".");}
 const EFF={coach:score,buy:Math.round(score/2)+1,sell:score<0?-3:1,sponsor:-2,tickets:-2,dividend:-3,takeover:-5,project:2};
 for(const p of b.pending){
  const eff=EFF[p.kind]||0;if(!eff)continue;
  const mine=p.votes.me==="yes"?eff:-Math.round(eff/2);b.cred=clamp(b.cred+mine,0,100);
  for(const m of b.members)m.standing=clamp(m.standing+(p.votes[m.id]==="yes"?eff:-Math.round(eff/2)),0,100);
  if(mine)lines.push("Je stemde "+(p.votes.me==="yes"?"voor":"tegen")+" '"+p.title+"': "+(mine>0?"+":"")+mine+".");
 }
 b.pending=[];
 const recap={from:b.meeting,before,after,matches,score,cred:b.cred-credBefore,lines,news:clubNews(S,ctx)};
 const c=club(S);
 if(S.owner?.ended||c.finance.cash<-Math.max(50000,c.finance.revenue*.3)){b.recap=recap;return end(S,"bankrupt","De bank zegt het krediet op. De club gaat failliet, en het bestuur gaat mee ten onder.");}
 b.meeting++;startMeeting(S,recap);return recap;
}

// ---- Goals and the chairman election ----
function goalMet(S,agenda){
 const b=S.board,c=club(S),s=snap(S),f=b.flags,h=b.history.filter(x=>x.executed);
 switch(agenda){
  case "seller":return !!f.takeover;
  case "developer":return h.some(x=>x.kind==="project");
  case "uncle":return !!b.nephew&&c.coach?.id===b.nephew.id;
  case "idealist":return !f.sponsor&&b.start.top.every(id=>c.players.some(p=>p.id===id));
  case "profiteer":return !!f.dividend&&c.finance.cash>=b.start.cash;
  case "fanman":return s.fans>=60&&!f.sponsor&&!h.some(x=>x.kind==="tickets");
  case "glory":return s.rank<=Math.max(1,Math.ceil(s.size/4));
 }
 return false;
}
function election(S){
 const b=S.board;if(b.phase!=="alv")throw Error("De ALV is nog niet begonnen");
 const rival=b.members.slice().sort((a,c)=>c.standing-a.standing)[0];
 const leden=clamp(Math.round(50+(b.cred-rival.standing)*.9+(fans(club(S)).sentiment-50)*.1),5,95);
 const boardVotes=[{name:"Jij",me:true}];
 for(const m of b.members){if(m===rival){continue;}if(m.trust>=8)boardVotes.push({name:m.name,me:true});else boardVotes.push({name:m.name,me:false});}
 const forMe=boardVotes.filter(v=>v.me).length,boardShare=Math.round(forMe/5*100);
 const total=Math.round(leden*.6+boardShare*.4),chair=total>50;
 const goals=b.members.map(m=>({name:m.name,role:m.role,agenda:AGENDAS[m.agenda].name,goal:AGENDAS[m.agenda].goal,met:goalMet(S,m.agenda)}));
 const mine=goalMet(S,b.me.agenda);
 b.election={rival:rival.name,rivalStanding:rival.standing,leden,boardVotes:boardVotes.concat([{name:rival.name,me:false}]),boardShare,total,chair,goals,mine};
 return end(S,chair?"elected":"lost",chair?"De leden kiezen jou tot voorzitter met "+total+"% van de stemmen.":rival.name+" wordt voorzitter. Jij haalt "+total+"%.");
}
function end(S,reason,text){const b=S.board;b.phase="end";b.ended={reason,text,goal:goalMet(S,b.me.agenda),meeting:b.meeting};return b.ended;}

function view(S){
 const b=S.board;if(!b)return null;
 return {...b,meetingInfo:MEETINGS[b.meeting],club:club(S),snap:snap(S),myAgenda:AGENDAS[b.me.agenda],
  proposable:BY_MEETING[b.meeting]?.filter(k=>available(S,k)).filter(k=>{const it=build(S,k,"me");return !!it;})||[]};
}

return {AGENDAS,MEETINGS,KIND_LABEL,ACTIONS_PER_MEETING,newGame,talk,trade,leak,propose,answerApproach,setVote,hold,play,playAsync,election,view,goalMet,pref,euro,snap};
});
