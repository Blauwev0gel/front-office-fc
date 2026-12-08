/* Football Commissioner V2 — political layer on top of the unmodified FootballSim engine.
 * Every money law is cash-conserving between clubs (or between the federation treasury and clubs).
 * Promotion laws edit the engine's own season-end movement list before nextSeason applies it.
 * Pure functions of (E, S, G): Node-testable, no DOM. */
(function(root,factory){const api=factory();if(typeof module==="object"&&module.exports)module.exports=api;else root.Commissioner=api;})(globalThis,function(){
"use strict";

const CHECKPOINTS=[12,24,35,46];
const COUNTRIES={ENG:"England",NLD:"Netherlands",ESP:"Spain",FRA:"France",DEU:"Germany",ITA:"Italy"};
const BLOCS=["elite","middle","strugglers","league"];
const BLOC_INFO={
 elite:{name:"The Elite",about:"The richest clubs. They fund most levies and care about Europe."},
 middle:{name:"The Middle",about:"Established top-flight clubs. Pragmatic; they follow the money and the mood."},
 strugglers:{name:"The Strugglers",about:"The weakest top-flight squads. Survival is everything."},
 league:{name:"Football League",about:"Delegates of every lower-division club. One bloc vote."}
};
const LAWS=[
 {id:"solidarity",title:"Share the television wealth",desc:"10% of top-flight media income flows down the pyramid, weighted towards the second tier.",rate:.10,fans:6,interest:{elite:-1,middle:-1,strugglers:0,league:4}},
 {id:"balance",title:"Competitive balance fund",desc:"The richest half of the top flight hands 10% of its media income to the poorest half.",rate:.10,fans:4,interest:{elite:-2,middle:1,strugglers:3,league:0},redline:"elite"},
 {id:"academy",title:"Academy solidarity",desc:"An 8% levy on top-flight media income, paid to professional clubs (divisions 1–4) in proportion to the minutes they give under-21 players.",rate:.08,fans:5,interest:{elite:0,middle:0,strugglers:0,league:2}},
 {id:"wagecap",title:"Wage control",desc:"Top-two-division clubs whose wage bill exceeds 70% of revenue pay 20% of the excess into the pyramid fund.",fans:4,interest:{elite:-3,middle:0,strugglers:1,league:2},redline:"elite"},
 {id:"homegrown",title:"Homegrown quota",desc:"Top-flight clubs giving under-21s less than 8% of their league minutes are fined 3% of revenue; the fines reward clubs that play youth.",fans:5,interest:{elite:-1,middle:0,strugglers:-1,league:2}},
 {id:"extraplace",title:"Extra promotion place",desc:"One more club goes up and one more comes down between the top two divisions every season.",group:"promotion",fans:8,interest:{elite:0,middle:-2,strugglers:-5,league:6},redline:"strugglers"},
 {id:"closed",title:"Close the top flight",desc:"No relegation from, and no promotion into, the top division.",group:"promotion",fans:-25,interest:{elite:4,middle:3,strugglers:7,league:-9},redline:"league"}
];
const MONEY=new Set(["solidarity","balance","academy","wagecap","homegrown"]);
const DEALS={
 elite:{id:"cap",title:"Cap the big clubs' bill",desc:"Elite clubs pay half of any levy or fine under this law. Lifts their red line.",influence:1,bonus:3,lifts:true},
 middle:{id:"seat",title:"Seats on the executive",desc:"Two mid-table chairs join your executive committee.",influence:2,bonus:4},
 strugglers:{id:"parachute",title:"Parachute guarantee",desc:"While this law stands, the treasury pays every relegated top-flight club a parachute. Lifts their red line.",influence:1,bonus:4,lifts:true},
 league:{id:"grassroots",title:"Grassroots fund",desc:"While this law stands, the treasury pays the lower divisions every quarter.",influence:1,bonus:4}
};
const law=id=>LAWS.find(x=>x.id===id);
const sum=(a,f)=>a.reduce((n,x)=>n+f(x),0);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const median=a=>{a=a.slice().sort((x,y)=>x-y);return a.length?(a[(a.length-1)>>1]+a[a.length>>1])/2:0;};
function hash01(str){let h=2166136261;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619);}return ((h>>>0)%100000)/100000;}
const FIRST=["Helen","Martin","Ruth","Daniel","Sofia","Peter","Anna","Victor","Claire","Tomas","Ingrid","Marco","Lena","Pablo","Fiona","Erik","Nadia","Hugo","Elena","Frank"];
const LAST=["Ward","Kessler","Lindqvist","Moreau","Baxter","Ferreira","Holt","Van Dijkman","Okafor","Brandt","Castell","Nyström","Hale","Rossetti","Duarte","Albers","Grant","Varga","Mercer","Lindgren"];
const person=id=>FIRST[Math.floor(hash01(id+":first")*FIRST.length)]+" "+LAST[Math.floor(hash01(id+":last")*LAST.length)];

function minutes(p){return sum(Object.values(p.season||{}),x=>x.minutes||0);}
function u21Minutes(c){return sum(c.players.filter(p=>p.age!=null&&p.age<=21),minutes);}
/* Youth exposure: this season's minutes, else last season's, else a squad-size estimate before any football is played. */
function youthExposure(c){const young=c.players.filter(p=>p.age!=null&&p.age<=21);const now=sum(young,minutes);if(now>0)return now;const last=sum(young,p=>p.lastSeasonMinutes||0);return last>0?last:young.length*900;}
function scope(S,country){return Object.values(S.clubs).filter(c=>c.country===country&&!c.reserve);}
function topLeague(S,country){return Object.values(S.leagues).find(l=>l.country===country&&l.tier===1);}
function strengthOf(E,c){return E.strength(c);}


/* Youth dossier: measured domestic league minutes, not projected or cup minutes.
   Club incentives are bounded, opt-in and based on expected financial return. */
function youthDossier(E,S,G){
 const top=scope(S,G.country).filter(c=>c.tier===1),rows=top.map(c=>{
  const eligible=c.players.filter(p=>p.age!=null&&p.age<=21);
  const minutes=c.commissionerMinutes?.total||0,young=c.commissionerMinutes?.youth||0;
  return {id:c.id,name:c.name,minutes,young,share:minutes?young/minutes:null,available:eligible.length,cash:c.finance.cash,policy:c.commissionerYouth||null};
 });
 const total=sum(rows,r=>r.minutes),young=sum(rows,r=>r.young),share=total?young/total:null;
 const target=G.laws.homegrown?.terms?.target??.08,low=rows.filter(r=>r.share!=null&&r.share<target);
 const pyramid=scope(S,G.country).filter(c=>c.tier>=2&&c.tier<=4),pt=sum(pyramid,c=>c.commissionerMinutes?.total||0),py=sum(pyramid,c=>c.commissionerMinutes?.youth||0);
 return {year:S.year,week:S.week,share,young,total,target,low:low.length,noYouth:rows.filter(r=>!r.available).length,rows,pyramidShare:pt?py/pt:null,proShare:(total+pt)?(young+py)/(total+pt):null};
}
/* Club-level stories from measured league minutes since the previous checkpoint.
   Only clubs that held a policy incentive are credited; the club names its own reason. */
function youthStories(E,S,G){
 const prev=G.season.youthSnap||{},next={},stories=[],pct=x=>Math.round(x*100)+"%";
 const fines=new Map((G.season.lastFlows?.homegrown?.levies||[]).filter(x=>x.amount>0).map(x=>[x.id,x.amount]));
 for(const c of scope(S,G.country).filter(c=>c.tier<=4)){
  const m=c.commissionerMinutes||{total:0,youth:0},was=prev[c.id]||{total:0,youth:0,played:[]};
  const young=c.players.filter(p=>p.age!=null&&p.age<=21&&minutes(p)>0);
  next[c.id]={total:m.total,youth:m.youth,played:young.map(p=>p.id)};
  const dt=m.total-was.total,dy=m.youth-was.youth,incentive=c.commissionerYouth;
  if(!incentive||dt<=0)continue;
  const now=dy/dt,before=was.total?was.youth/was.total:null;
  const debuts=young.filter(p=>!was.played.includes(p.id)&&!(p.lastSeasonMinutes>0)&&!(p.appsReal>0));
  const rise=before==null?0:now-before;
  if(now>=.02&&(debuts.length||rise>=.03))stories.push({club:c,debuts,now,before,rise,score:debuts.length*2+rise*20+(c.tier===1?1:0),reason:incentive.penalty>0?"the homegrown fine it would otherwise pay":"the academy grant on offer"});
 }
 G.season.youthSnap=next;
 const out=stories.sort((a,b)=>b.score-a.score).slice(0,2).map(x=>{
  const names=x.debuts.slice(0,2).map(p=>p.name).join(" and ");
  return {club:x.club.id,tone:"good",text:x.club.name+(x.debuts.length?" hand "+names+(x.debuts.length>2?" and "+(x.debuts.length-2)+" more":"")+" a first taste of league football":" give their young players a run in the side")+": under-21s got "+pct(x.now)+" of their minutes this quarter"+(x.before!=null?" (was "+pct(x.before)+")":"")+". The club points to "+x.reason+"."};
 });
 const told=G.season.fineStories||(G.season.fineStories=[]);
 const payer=[...fines.entries()].filter(([id])=>!told.includes(id)).sort((a,b)=>b[1]-a[1])[0];
 if(payer){told.push(payer[0]);const c=S.clubs[payer[0]];out.push({club:c.id,tone:"bad",text:c.name+" pay "+money(payer[1])+" in homegrown fines this quarter rather than change the team. “We pick the best eleven, whatever their age.”"});}
 return out;
}
function youthResponse(E,S,G){
 const active=!!(G.laws.academy||G.laws.homegrown),cs=scope(S,G.country),pool=G.laws.academy?plan(E,S,G,"academy",G.laws.academy.deals,1).pool:0;
 const eligible=cs.filter(c=>c.tier<=4),denom=Math.max(1,sum(eligible,c=>youthExposure(c)+1));
 for(const c of cs){
  delete c.commissionerYouth;if(!active||c.tier>4)continue;
  const youth=c.players.filter(p=>p.age!=null&&p.age<=21),total=c.commissionerMinutes?.total||0,played=c.commissionerMinutes?.youth||0;
  const lastShare=G.history[0]?.youth?.rows?.find(r=>r.id===c.id)?.share??null,share=total?played/total:lastShare;
  const quota=G.laws.homegrown?.terms||{},target=quota.target??.08;
  const potentialGrant=pool*900/denom,penalty=G.laws.homegrown&&c.tier===1&&(share==null||share<target)?c.finance.revenue*(quota.fine??.03):0;
  const returnRatio=(potentialGrant+penalty)/Math.max(1,c.finance.revenue);
  const risk=(c.tier===1&&c.expectedRank>=Math.max(1,S.leagues[c.league].size-3))?.65:1;
  const selection=clamp(returnRatio*120*risk,0,4),recruitment=clamp(returnRatio*150*risk,0,5);
  if(selection>0||recruitment>0)c.commissionerYouth={selection,recruitment,expectedGrant:Math.round(potentialGrant),penalty:Math.round(penalty),year:S.year};
 }
}
function youthReview(E,S,G){
 const d=youthDossier(E,S,G),prev=G.youthReview?.year===S.year?G.youthReview:null;
 const active=!!(G.laws.academy||G.laws.homegrown);
 if(d.share!=null&&G.youthBaseline==null&&!active)G.youthBaseline=d.share;
 if(d.proShare!=null&&G.youthBaselinePro==null&&!active)G.youthBaselinePro=d.proShare;
 const stories=youthStories(E,S,G);
 const baseline=G.youthBaseline??null;
 const changed=prev?.share!=null&&d.share!=null?d.share-prev.share:null;
 const prior=G.history[0]?.youth?.share??null;
 const annualChange=S.week>=46&&prior!=null&&d.share!=null?d.share-prior:null;
 const ledger=G.season.youthLedger||{},net=sum(Object.values(ledger),x=>x),gross=G.season.youthGross||0;
 const direct={gross,net,grants:sum(Object.values(ledger),x=>Math.max(0,x)),levies:sum(Object.values(ledger),x=>Math.max(0,-x))};
 const responding=d.rows.filter(r=>r.policy&&(r.policy.selection>0||r.policy.recruitment>0)).length;
 G.youthReview={year:S.year,week:S.week,share:d.share,proShare:d.proShare,pyramidShare:d.pyramidShare,stories,target:d.target,low:d.low,responding,baseline,changed,annualChange,active,direct,rows:d.rows.map(r=>({id:r.id,share:r.share,young:r.young,available:r.available}))};
 for(const x of stories)say(G,S,x.text,x.tone);
 if(active&&d.share!=null){
  const pct=x=>(x*100).toFixed(1)+"%";
  say(G,S,"Under-21s now play "+pct(d.share)+" of top-flight minutes and "+pct(d.pyramidShare??0)+" in divisions 2–4. "+d.low+" top-flight club"+(d.low===1?" is":"s are")+" below the "+pct(d.target)+" benchmark.","info");
  if(changed!=null&&changed<-.005){G.blocs.league.mood=clamp(G.blocs.league.mood-3,0,100);say(G,S,"Football League delegates question why youth participation has fallen despite the reform. They want the policy reviewed at Congress.","bad");}
 }
 return G.youthReview;
}


const YOUTH_LAWS=new Set(["academy","homegrown"]);
const defaultTerms=id=>id==="academy"?{rate:.08}:id==="homegrown"?{target:.08,fine:.03}:{};
function validTerms(id,terms){
 const base=defaultTerms(id),out={...base};
 if(id==="academy"&&[.04,.08,.12].includes(terms?.rate))out.rate=terms.rate;
 if(id==="homegrown"){if([.08,.12,.16].includes(terms?.target))out.target=terms.target;if([.015,.03,.045].includes(terms?.fine))out.fine=terms.fine;}
 return out;
}
function configureMotion(G,field,value){
 const m=G.season.congress?.motion;if(!m||m.repeal||!YOUTH_LAWS.has(m.law))throw Error("No youth motion to configure");
 m.terms=validTerms(m.law,{...m.terms,[field]:Number(value)});
}
function youthDemands(E,S,G){
 const d=youthDossier(E,S,G),r=G.youthReview,prev=G.history[0]?.youth||null,active=G.laws.homegrown?"homegrown":G.laws.academy?"academy":null;
 const rows=d.share==null&&r?.rows?r.rows:d.rows;
 const share=d.share??r?.share??null;
 const weak=rows.filter(x=>x.share!=null&&x.share<(G.laws.homegrown?.terms?.target??.08));
 const elite=G.blocMap.members.elite.map(id=>S.clubs[id]);
 const lastLedger=G.history[0]?.youthLedger||{},ledger=G.season.youthLedger||{};
 const losses=sum(elite,c=>Math.max(0,-(S.week===0?lastLedger[c.id]||0:ledger[c.id]||0)));
 const burden=losses/Math.max(1,sum(elite,c=>c.finance.revenue));
 const demands=[];
 const current=active?validTerms(active,G.laws[active].terms):null;
 const stronger=active==="homegrown"?{target:Math.min(.16,Math.round((current.target+.04)*100)/100),fine:current.fine}:active==="academy"?{rate:Math.min(.12,Math.round((current.rate+.04)*100)/100)}:{rate:.08};
 const weaker=active==="homegrown"?{target:current.target,fine:Math.max(.015,Math.round((current.fine-.015)*1000)/1000)}:active==="academy"?{rate:Math.max(.04,Math.round((current.rate-.04)*100)/100)}:null;
 const same=(a,b)=>Object.keys(a||{}).every(k=>Math.abs(a[k]-(b?.[k]??-1))<1e-8);
 const push=x=>{x.terms=validTerms(x.law,x.terms);if(!current||x.law!==active||!same(x.terms,current))demands.push(x);};
 if(share==null||weak.length>=Math.max(1,Math.ceil(rows.length*.2))||(prev?.share!=null&&share<prev.share-.01)){
  const lead=G.blocMap.leader.league;
  push({bloc:"league",kind:"terms",direction:"more",title:"More genuine pathways into the first team",reason:share==null?"No measured season yet; delegates want a clear development policy.":weak.length+" top-flight clubs below the current participation benchmark.",law:active||"academy",terms:stronger,leader:lead});
 }
 if(active&&(burden>.025||G.blocs.elite.mood<40)){
  push({bloc:"elite",kind:"terms",direction:"less",title:"Reduce the cost of the youth reform",reason:"Elite net youth-policy contributions "+(S.week===0?"last season: ":"this season: ")+money(losses)+".",law:active,terms:weaker,leader:G.blocMap.leader.elite});
 }
 const vulnerable=G.blocMap.members.strugglers.map(id=>S.clubs[id]).filter(c=>c.finance.cash<0||c.expectedRank>=S.leagues[c.league].size-2);
 if(active==="homegrown"&&vulnerable.length)push({bloc:"strugglers",kind:"terms",direction:"less",title:"Protect clubs fighting relegation",reason:vulnerable.length+" clubs in the survival bloc face financial distress or a difficult sporting outlook.",law:"homegrown",terms:{target:Math.max(.08,Math.round((current.target-.04)*100)/100),fine:current.fine},leader:G.blocMap.leader.strugglers});
 return demands;
}
/* Grievances outside the youth dossier, each grounded in observed state. */
function generalDemands(E,S,G){
 const out=[],cs=scope(S,G.country),pct=x=>Math.round(x*100)+"%";
 const lowerRed=cs.filter(c=>c.tier>=2&&c.tier<=4&&c.finance.cash<0);
 if(!G.laws.solidarity&&lowerRed.length>=3&&Object.keys(G.laws).length<3)out.push({bloc:"league",kind:"adopt",direction:"more",law:"solidarity",title:"Share the television money",reason:lowerRed.length+" clubs in divisions 2–4 are in the red: "+lowerRed.slice(0,3).map(c=>c.name).join(", ")+(lowerRed.length>3?"…":"")+".",leader:G.blocMap.leader.league});
 if(G.laws.closed)out.push({bloc:"league",kind:"repeal",direction:"less",law:"closed",title:"Reopen the top flight",reason:"No club has been promoted since "+G.laws.closed.since+". The second tier is losing crowds and hope.",leader:G.blocMap.leader.league});
 if(G.laws.extraplace){const l=topLeague(S,G.country),t=E.sortedTable(S,l.id).slice(-4).map(r=>S.clubs[r.id]);if(t.some(c=>G.blocMap.members.strugglers.includes(c.id)))out.push({bloc:"strugglers",kind:"repeal",direction:"less",law:"extraplace",title:"Scrap the extra relegation place",reason:t.map(c=>c.name).join(", ")+" are in the bottom four.",leader:G.blocMap.leader.strugglers});}
 const elite=G.blocMap.members.elite.map(id=>S.clubs[id]),heavy=Object.keys(G.laws).filter(id=>MONEY.has(id)&&!YOUTH_LAWS.has(id)).map(id=>{const net=netMap(plan(E,S,G,id,G.laws[id].deals,1));return {id,paid:sum(elite,c=>Math.max(0,-(net[c.id]||0)))};}).sort((a,b)=>b.paid-a.paid)[0];
 if(heavy&&heavy.paid>0){const burden=heavy.paid/Math.max(1,sum(elite,c=>c.finance.revenue));if(burden>.02||G.blocs.elite.mood<38)out.push({bloc:"elite",kind:"repeal",direction:"less",law:heavy.id,title:"Scrap the "+law(heavy.id).title.toLowerCase(),reason:"It costs the Elite "+money(heavy.paid)+" a season ("+pct(burden)+" of their revenue).",leader:G.blocMap.leader.elite});}
 return out;
}
function youthPosition(E,S,G,motion,bloc,clubId){
 if(!YOUTH_LAWS.has(motion.law))return 0;
 const terms=validTerms(motion.law,motion.terms),current=G.laws[motion.law]?.terms||defaultTerms(motion.law);
 const ids=bloc==="league"?G.blocMap.members.league:[clubId],clubs=ids.map(id=>S.clubs[id]).filter(Boolean);
 const total=sum(clubs,c=>c.commissionerMinutes?.total||0),young=sum(clubs,c=>c.commissionerMinutes?.youth||0);
 const observed=total?young/total:null,availability=sum(clubs,c=>c.players.filter(p=>p.age!=null&&p.age<=21).length)/Math.max(1,sum(clubs,c=>c.players.length));
 const vulnerability=clubs.filter(c=>c.finance.cash<0||c.expectedRank>=S.leagues[c.league].size-2).length/Math.max(1,clubs.length);
 const intensity=motion.law==="academy"?terms.rate/.08:(terms.target/.08)*(terms.fine/.03);
 let interest=bloc==="league"?1.8*intensity:motion.law==="homegrown"?clamp(((observed??availability*.6)-terms.target)*24,-3,3)-vulnerability*intensity:availability*4-intensity*(bloc==="elite"?1.4:.5);
 if(motion.amend){const prior=motion.law==="academy"?current.rate/.08:current.target/.08*current.fine/.03;interest*=Math.abs(intensity-prior);if(intensity<prior)interest=-interest;}
 if(motion.repeal)interest=-interest;
 return clamp(interest,-5,5);
}
function executiveRows(S,G,motion){
 const rows=[];if(G.fanSeat){const value=(G.fans-50)/12+(motion.repeal?-1:1)*(law(motion.law)?.fans||0)/3;rows.push({id:"fans",name:"Supporters' delegate",bloc:"fans",votes:1,value,redline:false,stance:value>=2?"support":value<-2?"oppose":"undecided"});}
 for(const id of Object.keys(G.executiveSeats||{})){const c=S.clubs[id];if(!c)continue;const value=(G.blocs.middle.mood-50)/8+(motion.repeal?-1:1)*(law(motion.law)?.interest.middle||0);rows.push({id:"exec:"+id,name:c.name+" · executive seat",bloc:"executive",votes:1,value,redline:false,stance:value>=2?"support":value<-2?"oppose":"undecided"});}
 return rows;
}


/* Mid-season bargaining: autonomous requests become enforceable promises.
   Ordinary annual Congress remains intact; emergency grants are separately budgeted. */
function politicalAgenda(E,S,G){
 if(G.ended||G.season.q>=4||S.phase==="complete")return null;
 if(G.agenda?.year===S.year&&G.agenda.status==="open")return G.agenda;
 const seen=G.season.agendaSeen||[],pending=new Set((G.promises||[]).filter(p=>p.status==="pending").map(p=>p.law));
 const fresh=x=>!seen.includes(x.bloc+":"+x.law)&&!pending.has(x.law);
 // Only material, observed grievances trigger an extraordinary negotiation.
 const youth=youthDemands(E,S,G).filter(x=>G.laws[x.law]&&fresh(x)).find(x=>x.bloc==="elite"||x.bloc==="league"&&G.youthReview?.changed<-.005||x.bloc==="strugglers"&&G.youthReview?.low>=Math.ceil((G.youthReview?.rows?.length||1)*.25));
 const d=youth||generalDemands(E,S,G).find(fresh);
 if(!d)return null;
 const current=G.laws[d.law]?validTerms(d.law,G.laws[d.law].terms):null;
 const id=S.year+":"+G.season.q+":"+d.bloc+":"+d.law;
 G.season.agendaSeen=[...seen,d.bloc+":"+d.law];
 G.agenda={...d,id,year:S.year,opened:S.week,deadline:CHECKPOINTS[G.season.q],status:"open",current};
 say(G,S,BLOC_INFO[d.bloc].name+" demand a response before week "+G.agenda.deadline+": "+d.title+".","info");
 return G.agenda;
}
function agendaOptions(E,S,G){
 const a=G.agenda;if(!a||a.status!=="open")return [];
 const current=validTerms(a.law,G.laws[a.law]?.terms);
 const targets=G.blocMap.members[a.bloc].filter(id=>S.clubs[id]&&!S.clubs[id].reserve);
 const amount=Math.round(G.annualDues*.12);
 return [
 {id:"pledge",label:a.kind==="adopt"?"Promise to pass it next summer":a.kind==="repeal"?"Promise to repeal it next summer":"Commit to their amendment next Congress",detail:"A public promise: next summer's Congress must deliver it, using your one motion. Break it and they will not forget.",disabled:!!(G.promises||[]).find(p=>p.status==="pending"&&p.law===a.law)},
 {id:"grant",label:"Offer temporary transition support",detail:money(amount)+" from the treasury, distributed to "+targets.length+" represented clubs. Existing law stays.",disabled:amount<=0||G.treasury<amount||!targets.length},
 {id:"reject",label:a.kind==="adopt"?"Refuse: the money stays where it is":"Stand firm",detail:"No cost. "+BLOC_INFO[a.bloc].name+" lose trust"+(opponents(a).length?"; "+opponents(a).map(b=>BLOC_INFO[b].name).join(" and ")+" back you.":".")}
 ];
}
/* Blocs whose interests run against the request reward a refusal. */
function opponents(a){const L=law(a.law);return BLOCS.filter(b=>b!==a.bloc&&(a.direction==="more"?L.interest[b]<0:L.interest[b]>0));}
function answerAgenda(E,S,G,choice){
 const a=G.agenda;if(!a||a.status!=="open"||a.year!==S.year||S.week>=a.deadline)throw Error("No open negotiation");
 const option=agendaOptions(E,S,G).find(x=>x.id===choice);if(!option||option.disabled)throw Error("Unavailable response");
 if(choice==="pledge"){
  (G.promises||(G.promises=[])).push({id:a.id,bloc:a.bloc,law:a.law,kind:a.kind||"terms",terms:{...(a.terms||{})},due:S.year+1,status:"pending"});
  G.blocs[a.bloc].mood=clamp(G.blocs[a.bloc].mood+5,0,100);
  say(G,S,"Public commitment: "+BLOC_INFO[a.bloc].name+" expect "+(a.kind==="adopt"?law(a.law).title+" to be adopted":a.kind==="repeal"?law(a.law).title+" to be repealed":"their amendment to pass")+" at next summer's Congress.","info");
 }else if(choice==="grant"){
  const amount=Math.round(G.annualDues*.12),targets=G.blocMap.members[a.bloc].filter(id=>S.clubs[id]&&!S.clubs[id].reserve);
  payFromTreasury(S,G,amount,targets.map(id=>({id,w:1})));
  G.blocs[a.bloc].mood=clamp(G.blocs[a.bloc].mood+3,0,100);
  say(G,S,"Transition support: "+money(amount)+" paid to "+targets.length+" clubs; the law remains unchanged.","info");
 }else{const allies=opponents(a);G.blocs[a.bloc].mood=clamp(G.blocs[a.bloc].mood-8,0,100);for(const b of allies)G.blocs[b].mood=clamp(G.blocs[b].mood+4,0,100);if(allies.length)G.confidence=clamp(G.confidence+2,0,100);say(G,S,"You turn down "+BLOC_INFO[a.bloc].name+"."+(allies.length?" "+allies.map(b=>BLOC_INFO[b].name).join(" and ")+" applaud your firmness.":""),allies.length?"info":"bad");}
 a.status="answered";a.choice=choice;
 (G.agendaHistory||(G.agendaHistory=[])).unshift({...a});
}
function expireAgenda(S,G){
 const a=G.agenda;if(!a||a.status!=="open"||a.year!==S.year||S.week<a.deadline)return;
 a.status="expired";G.blocs[a.bloc].mood=clamp(G.blocs[a.bloc].mood-12,0,100);G.confidence=clamp(G.confidence-4,0,100);
 (G.agendaHistory||(G.agendaHistory=[])).unshift({...a});say(G,S,"Deadline missed: "+BLOC_INFO[a.bloc].name+" feel ignored and withdraw their cooperation.","bad");
}
function settlePromises(S,G){
 for(const p of G.promises||[]){
  if(p.status!=="pending"||p.due>S.year)continue;
  const current=G.laws[p.law]?.terms,kind=p.kind||"terms";
  const fulfilled=kind==="adopt"?!!G.laws[p.law]:kind==="repeal"?!G.laws[p.law]:!!current&&Object.entries(p.terms).every(([k,v])=>Math.abs((current[k]??-1)-v)<1e-8);
  p.status=fulfilled?"fulfilled":"broken";p.resolved=S.year;
  G.blocs[p.bloc].mood=clamp(G.blocs[p.bloc].mood+(fulfilled?8:-18),0,100);
  G.confidence=clamp(G.confidence+(fulfilled?3:-8),0,100);
  say(G,S,(fulfilled?"Promise kept: ":"Promise broken: ")+BLOC_INFO[p.bloc].name+" "+(fulfilled?"got what you promised them.":"did not get what you promised them."),fulfilled?"good":"bad");
 }
}

/* ---------- Five pillars: what "good football" means, from engine data ---------- */
const PILLARS=[
 {id:"competition",name:"Competition",about:"How close the top flight is. Measured as the strength gap between the best and weakest squad."},
 {id:"finance",name:"Financial health",about:"How much cash the clubs in divisions 2–4 hold, relative to their revenue."},
 {id:"talent",name:"Talent",about:"How much young players (21 or younger) play in the top flight."},
 {id:"europe",name:"Europe",about:"How many of your clubs play in European competition."},
 {id:"fans",name:"Supporters",about:"How full the top-flight grounds are."}
];
const BIG6=["ENG","NLD","ESP","FRA","DEU","ITA"];
/* Expected direction of each law per pillar, shown before the vote. */
const LAW_EFFECTS={solidarity:{finance:1,europe:-1},balance:{competition:1,europe:-1},academy:{talent:1,finance:1},wagecap:{finance:1,competition:1,europe:-1},homegrown:{talent:1,europe:-1},extraplace:{competition:1,fans:1,finance:-1},closed:{finance:1,competition:-1,fans:-2}};
function pillarRaw(E,S,country){
 const cs=scope(S,country),top=cs.filter(c=>c.tier===1),low=cs.filter(c=>c.tier>=2&&c.tier<=4),st=top.map(c=>E.strength(c));
 const mins=sum(top,c=>c.commissionerMinutes?.total||0);
 const squad=top.map(c=>c.players.slice().sort((a,b)=>b.rating-a.rating).slice(0,18)).flat();
 const talent=mins>0?sum(top,c=>c.commissionerMinutes?.youth||0)/mins:squad.filter(p=>p.age!=null&&p.age<=21).length/Math.max(1,squad.length);
 const europe=sum(Object.values(S.europe?.competitions||{}),e=>e.ids.filter(id=>S.clubs[id]?.country===country).length);
 const occ=c=>c.fans?.seatsOffered?c.fans.attendance/c.fans.seatsOffered:Math.min(1,(c.supporters||0)/Math.max(1,c.capacity||1));
 return {competition:Math.max(...st)-Math.min(...st),finance:median(low.map(c=>c.finance.cash/Math.max(1,c.finance.revenue))),talent,europe,fans:median(top.map(occ))};
}
function pillarFormat(id,v){if(v==null)return "—";return id==="competition"?v.toFixed(1)+" gap":id==="finance"?Math.round(v*100)+"% cash buffer":id==="talent"?(v*100).toFixed(1)+"% under-21":id==="europe"?v+" club"+(v===1?"":"s")+" in Europe":Math.round(v*100)+"% full";}
/* Change in "good" units (1 ≈ a clear, noticeable improvement). */
function pillarGood(id,now,start){if(now==null||start==null)return null;return id==="competition"?(start-now)*.6:id==="finance"?(now-start)*10:id==="talent"?(now-start)*100*.6:id==="europe"?(now-start)*.7:(now-start)*100*.15;}
function pillarStatus(g){return g==null?"unmeasured":g>=.3?"improved":g<=-.3?"declined":"flat";}
function briefing(E,S,country){
 const raw=Object.fromEntries(BIG6.filter(k=>topLeague(S,k)).map(k=>[k,pillarRaw(E,S,k)]));
 const cs=scope(S,country),top=cs.filter(c=>c.tier===1),t2=cs.filter(c=>c.tier===2),me=raw[country];
 const cliff=k=>{const a=scope(S,k);return median(a.filter(c=>c.tier===2).map(c=>c.finance.revenue))/Math.max(1,median(a.filter(c=>c.tier===1).map(c=>c.finance.revenue)));};
 const better={competition:(a,b)=>a-b,finance:(a,b)=>b-a,talent:(a,b)=>b-a,europe:(a,b)=>b-a,fans:(a,b)=>b-a};
 const ranks={};for(const p of PILLARS){const order=Object.keys(raw).sort((a,b)=>better[p.id](raw[a][p.id],raw[b][p.id])||(p.id==="finance"?cliff(b)-cliff(a):0)||a.localeCompare(b));ranks[p.id]=order.indexOf(country)+1;}
 const byStr=top.slice().sort((a,b)=>E.strength(b)-E.strength(a)),squadU21=c=>c.players.slice().sort((a,b)=>b.rating-a.rating).slice(0,18).filter(p=>p.age!=null&&p.age<=21).length;
 const noYouth=top.filter(c=>!squadU21(c)),occ=c=>Math.min(1,(c.supporters||0)/Math.max(1,c.capacity||1)),empty=top.slice().sort((a,b)=>occ(a)-occ(b))[0];
 const lines={
  competition:byStr[0].name+" and "+byStr.at(-1).name+" are "+me.competition.toFixed(1)+" rating points apart.",
  finance:"Clubs in divisions 2–4 hold cash worth "+Math.round(me.finance*100)+"% of a year's revenue, and a second-tier club earns "+Math.round(cliff(country)*100)+"% of what a top-flight club earns.",
  talent:noYouth.length+" of "+top.length+" top-flight clubs have no under-21 player among their best eighteen.",
  europe:me.europe+" club"+(me.europe===1?"":"s")+" from "+COUNTRIES[country]+" in European competition this season.",
  fans:empty.name+" fill only "+Math.round(occ(empty)*100)+"% of their ground; the league average is "+Math.round(me.fans*100)+"%."
 };
 const weakest=PILLARS.map(p=>p.id).sort((a,b)=>ranks[b]-ranks[a]||a.localeCompare(b)).slice(0,2);
 return {ranks,of:Object.keys(raw).length,weakest,lines,raw:me};
}
function platformStatus(E,S,G){
 const now=pillarRaw(E,S,G.country),start=(G.mandateBase||G.base).pillars||{};
 return Object.fromEntries(PILLARS.map(p=>{const g=(G.seasonsDone||G.season.q)?pillarGood(p.id,now[p.id],start[p.id]):null;return [p.id,{now:now[p.id],start:start[p.id],good:g,status:pillarStatus(g),platform:G.platform.includes(p.id)}];}));
}

/* ---------- Blocs ---------- */
function assignBlocs(E,S,country){
 const top=scope(S,country).filter(c=>c.tier===1),n=top.length,k=Math.max(3,Math.round(n/4));
 const byRevenue=top.slice().sort((a,b)=>b.finance.revenue-a.finance.revenue||a.id.localeCompare(b.id));
 const elite=byRevenue.slice(0,k).map(c=>c.id),rest=top.filter(c=>!elite.includes(c.id)).sort((a,b)=>strengthOf(E,a)-strengthOf(E,b)||a.id.localeCompare(b.id));
 const strugglers=rest.slice(0,k).map(c=>c.id),middle=rest.slice(k).map(c=>c.id);
 const lower=scope(S,country).filter(c=>c.tier>1).sort((a,b)=>a.tier-b.tier||b.finance.revenue-a.finance.revenue);
 const leader={elite:elite[0],middle:middle[Math.floor(middle.length/2)],strugglers:strugglers[0],league:lower[0]?.id};
 return {members:{elite,middle,strugglers,league:lower.map(c=>c.id)},leader,leagueVotes:Math.round(n*.4)};
}
function blocOf(G,id){for(const b of BLOCS)if(G.blocMap.members[b].includes(id))return b;return null;}

/* ---------- Money flows ---------- */
function pyramidWeights(S,country){
 const lower=scope(S,country).filter(c=>c.tier>1),tiers=[...new Set(lower.map(c=>c.tier))].sort((a,b)=>a-b);
 const share={2:.5,3:.25,4:.15},rawTier=t=>share[t]??.1/Math.max(1,tiers.filter(x=>x>4).length),total=sum(tiers,rawTier);
 const count={};for(const c of lower)count[c.tier]=(count[c.tier]||0)+1;
 return lower.map(c=>({id:c.id,w:rawTier(c.tier)/total/count[c.tier]}));
}
function youthWeights(S,country,forecast=false){return scope(S,country).filter(c=>c.tier<=4).map(c=>({id:c.id,w:forecast?Math.max(1,c.commissionerMinutes?.youth||youthExposure(c)):c.commissionerMinutes?.youth||0})).filter(x=>x.w>0);}
function distribute(pool,weights){
 const total=sum(weights,x=>x.w)||1;let left=pool;
 return weights.map((x,i)=>{const amount=i===weights.length-1?left:Math.floor(pool*x.w/total);left-=amount;return {id:x.id,amount};});
}
/* Levies/fines for one law over `period` (0.25 = one quarter). Returns {levies, grants, pool}. */
function plan(E,S,G,lawId,deals=[],period=.25,settings=null){
 const terms=settings||G.laws[lawId]?.terms||{};
 const cs=scope(S,G.country),top=cs.filter(c=>c.tier===1),elite=new Set(G.blocMap.members.elite);
 const capped=deals.includes("cap"),withheld=G.withhold&&G.withhold.year===S.year&&G.withhold.q===G.season.q;
 const charge=(c,base)=>{let x=base*period;if(elite.has(c.id)){if(capped)x*=.5;if(withheld)x=0;}return Math.max(0,Math.min(Math.round(x),Math.floor(Math.max(0,c.finance.cash)*.25)));};
 let donors=[],weights=[];
 if(lawId==="solidarity"){donors=top.map(c=>({id:c.id,amount:charge(c,(c.finance.media||0)*.10)}));weights=pyramidWeights(S,G.country);}
 else if(lawId==="balance"){const r=top.slice().sort((a,b)=>b.finance.cash-a.finance.cash||a.id.localeCompare(b.id)),h=Math.floor(r.length/2);donors=r.slice(0,h).map(c=>({id:c.id,amount:charge(c,(c.finance.media||0)*.10)}));weights=r.slice(h).map(c=>({id:c.id,w:1}));}
 else if(lawId==="academy"){donors=top.map(c=>({id:c.id,amount:charge(c,(c.finance.media||0)*(terms.rate??.08))}));weights=youthWeights(S,G.country,period===1);}
 else if(lawId==="wagecap"){donors=cs.filter(c=>c.tier<=2).map(c=>({id:c.id,amount:charge(c,Math.max(0,E.payroll(c)*52-c.finance.revenue*.7)*.2)})).filter(x=>x.amount>0);weights=pyramidWeights(S,G.country);}
 else if(lawId==="homegrown"){donors=top.filter(c=>{const all=c.commissionerMinutes?.total||0;return all>0&&(c.commissionerMinutes?.youth||0)/all<(terms.target??.08);}).map(c=>({id:c.id,amount:charge(c,c.finance.revenue*(terms.fine??.03))}));weights=youthWeights(S,G.country,period===1);}
 else return {levies:[],grants:[],pool:0};
 if(!weights.length)return {levies:[],grants:[],pool:0};
 const pool=sum(donors,x=>x.amount);
 return {levies:donors,grants:pool?distribute(pool,weights):[],pool};
}
function netMap(p){const net={};for(const x of p.levies)net[x.id]=(net[x.id]||0)-x.amount;for(const x of p.grants)net[x.id]=(net[x.id]||0)+x.amount;return net;}
function dues(S,G){return Math.round(sum(scope(S,G.country).filter(c=>c.tier===1),c=>(c.finance.media||0)*.01));}
function grassrootsCost(G){return Math.round(G.annualDues*.15);}
function parachuteCost(G){return Math.round(G.annualDues*.25);}

/* ---------- Votes ---------- */
function econScore(E,S,G,lawId,deals,bloc,clubId,terms=null){
 if(!MONEY.has(lawId))return 0;
 const net=netMap(plan(E,S,G,lawId,deals,1,terms));
 if(bloc==="league"){const lower=G.blocMap.members.league.map(id=>S.clubs[id]);return clamp(sum(lower,c=>net[c.id]||0)/Math.max(1,sum(lower,c=>c.finance.revenue))*100*.6,-8,8);}
 const c=S.clubs[clubId],pct=(net[clubId]||0)/Math.max(1,c.finance.revenue)*100;
 return clamp(pct*.6*(pct<0&&c.finance.cash<0?2:1),-8,8);
}
function score(E,S,G,motion,bloc,clubId){
 const L=law(motion.law),sign=motion.repeal?-1:1,deals=motion.deals||[];
 const deal=DEALS[bloc];
 if(!motion.repeal&&L.redline===bloc&&!(deal.lifts&&deals.includes(deal.id)))return {value:-99,redline:true};
 let financial=econScore(E,S,G,motion.law,deals,bloc,clubId,motion.terms);
 if(motion.amend)financial-=econScore(E,S,G,motion.law,G.laws[motion.law].deals,bloc,clubId,G.laws[motion.law].terms);
 let v=sign*financial+(motion.amend?0:sign*L.interest[bloc])+(G.blocs[bloc].mood-50)/8+youthPosition(E,S,G,motion,bloc,clubId);
 if(deals.includes(deal.id))v+=deal.bonus;
 return {value:v,redline:false};
}
function noise(G,motion,id){return (hash01(G.country+G.season.year+motion.law+(motion.repeal?"r":"")+id)-.5)*4;}
function forecast(E,S,G,motion){
 const rows=[];
 for(const b of ["elite","middle","strugglers"])for(const id of G.blocMap.members[b]){const s=score(E,S,G,motion,b,id);rows.push({id,name:S.clubs[id].name,bloc:b,votes:1,value:s.value,redline:s.redline,stance:s.value>=2?"support":s.value<-2?"oppose":"undecided"});}
 const ls=score(E,S,G,motion,"league","league");
 rows.push({id:"league",name:"Football League delegates",bloc:"league",votes:G.blocMap.leagueVotes,value:ls.value,redline:ls.redline,stance:ls.value>=2?"support":ls.value<-2?"oppose":"undecided"});
 rows.push(...executiveRows(S,G,motion));
 const total=sum(rows,r=>r.votes),needed=Math.ceil(total*.6),count=st=>sum(rows.filter(r=>r.stance===st),r=>r.votes);
 const blocs={};for(const b of BLOCS){const r=rows.filter(x=>x.bloc===b),v=sum(r,x=>x.votes);blocs[b]={support:sum(r.filter(x=>x.stance==="support"),x=>x.votes),oppose:sum(r.filter(x=>x.stance==="oppose"),x=>x.votes),votes:v,redline:r.some(x=>x.redline),avg:sum(r,x=>x.redline?-10:x.value)/Math.max(1,r.length)};}
 return {rows,total,needed,support:count("support"),oppose:count("oppose"),undecided:count("undecided"),blocs};
}

/* ---------- Game state ---------- */
function snapshot(E,S,country){
 const clubs=scope(S,country),top=clubs.filter(c=>c.tier===1),low=clubs.filter(c=>c.tier>1&&c.tier<=4),st=top.map(c=>E.strength(c)),l=topLeague(S,country),table=l?E.sortedTable(S,l.id):[];
 const topMin=sum(top,c=>c.commissionerMinutes?.total||0);
 const coef=Object.entries(S.associationCoefficients||{}).sort((a,b)=>b[1]-a[1]).findIndex(x=>x[0]===country);
 return {pillars:pillarRaw(E,S,country),year:S.year,distressed:clubs.filter(c=>c.tier<=4&&c.finance.cash<0).length,gap:Math.max(...st)-Math.min(...st),lowerCash:median(low.map(c=>c.finance.cash)),youthShare:topMin?sum(top,c=>c.commissionerMinutes?.youth||0)/topMin:null,youthPro:(()=>{const pro=clubs.filter(c=>c.tier<=4),t=sum(pro,c=>c.commissionerMinutes?.total||0);return t?sum(pro,c=>c.commissionerMinutes?.youth||0)/t:null;})(),youthPyramid:(()=>{const pyr=clubs.filter(c=>c.tier>=2&&c.tier<=4),t=sum(pyr,c=>c.commissionerMinutes?.total||0);return t?sum(pyr,c=>c.commissionerMinutes?.youth||0)/t:null;})(),coefRank:coef<0?null:coef+1,champion:table[0]?S.clubs[table[0].id].name:"—"};
}
const LEGACY_GOAL={youth:["talent","fans"],pyramid:["finance","competition"],balance:["competition","europe"]};
function newGame(E,S,country,platform){
 if(typeof platform==="string")platform=LEGACY_GOAL[platform]||["finance","competition"];
 platform=[...new Set((platform||[]).filter(id=>PILLARS.some(p=>p.id===id)))].slice(0,2);if(platform.length<2)throw Error("Choose two pillars");
 const goal=platform.includes("talent")?"youth":platform.includes("finance")?"pyramid":"balance";
 S.commissionerCountry=country;
 const G={v:5,desk:[],followups:[],loans:[],country,goal,platform,started:true,influence:4,confidence:60,fans:55,treasury:0,blocs:{},laws:{},news:[],history:[],mandate:1,seasonsDone:0,crisis:null,ended:null,revealed:{},withhold:null,base:snapshot(E,S,country)};
 for(const b of BLOCS)G.blocs[b]={mood:50};
 G.blocMap=assignBlocs(E,S,country);G.annualDues=dues(S,G);G.treasury=Math.round(G.annualDues*1.2);
 G.season=freshSeason(S);
 say(G,S,"You take office as president of the "+COUNTRIES[country]+" football federation. Congress meets before the first ball is kicked.","info");
 return G;
}
function freshSeason(S){return {year:S.year,q:0,moved:{},ledger:{},congress:null,bailed:[],coefStart:null,scanned:-1,stop:0,acted:-1};}
function say(G,S,text,tone="info"){text=text.replace(/\.\.(?=\s|$)/g,".");G.news.unshift({year:S.year,week:S.week,text,tone});G.news=G.news.slice(0,120);}
function congressOpen(S,G){return !G.ended&&S.phase==="summer"&&G.season.q===0&&!G.season.congress?.voted&&!G.crisis;}
function motionOptions(G){
 const active=Object.keys(G.laws),promo=active.some(id=>law(id).group==="promotion"),full=active.length>=3;
 return LAWS.map(L=>({law:L,repeal:!!G.laws[L.id],blocked:G.laws[L.id]?null:full?"Three laws already stand. Repeal one first.":promo&&L.group==="promotion"?"Only one promotion law can stand at a time.":null}));
}
function propose(G,lawId,mode="default",terms=null){const option=motionOptions(G).find(x=>x.law.id===lawId);if(!option||option.blocked)throw Error(option?.blocked||"Unknown law");if(mode==="amend"&&(!G.laws[lawId]||!YOUTH_LAWS.has(lawId)))throw Error("Cannot amend this law");if(!G.season.congress)G.season.congress={};const c=G.season.congress;if(c.voted)throw Error("Congress has voted");refundDeals(G);const amend=mode==="amend",existing=G.laws[lawId];c.motion={law:lawId,repeal:!!existing&&!amend,amend,deals:amend?existing.deals.slice():[],paidDeals:[],terms:validTerms(lawId,terms||existing?.terms)};return c.motion;}
function refundDeals(G){const m=G.season.congress?.motion;if(m)for(const d of (m.paidDeals||m.deals)){const b=BLOCS.find(x=>DEALS[x].id===d);G.influence+=DEALS[b].influence;}}
function withdraw(G){refundDeals(G);if(G.season.congress)G.season.congress.motion=null;}
function meet(S,G,bloc){
 if(G.influence<1)throw Error("No influence left");
 if(G.revealed[bloc]===S.year)throw Error("Already met this season");
 G.influence--;G.revealed[bloc]=S.year;G.blocs[bloc].mood=clamp(G.blocs[bloc].mood+6,0,100);
 return true;
}
function offerDeal(G,bloc){
 const m=G.season.congress?.motion,d=DEALS[bloc];if(!m||m.repeal)throw Error("No motion to attach a deal to");
 if(m.deals.includes(d.id))return;if(G.influence<d.influence)throw Error("Not enough influence");
 G.influence-=d.influence;m.deals.push(d.id);(m.paidDeals||(m.paidDeals=[])).push(d.id);
}
function callVote(E,S,G){
 const c=G.season.congress,m=c?.motion;if(!m)throw Error("No motion");
 if(m.amend&&JSON.stringify(validTerms(m.law,m.terms))===JSON.stringify(validTerms(m.law,G.laws[m.law].terms))&&m.deals.length===G.laws[m.law].deals.length)throw Error("Change the terms or attach a new concession before voting.");
 const f=forecast(E,S,G,m);let yes=0;const ballots=f.rows.map(r=>{const y=!r.redline&&r.value+noise(G,m,r.id)>=0;if(y)yes+=r.votes;return {...r,yes};});
 const passed=yes>=f.needed,L=law(m.law);
 c.voted=true;c.result={law:m.law,repeal:m.repeal,amend:m.amend,terms:m.terms,deals:m.deals,yes,total:f.total,needed:f.needed,passed,ballots};
 if(passed){
  if(m.repeal){delete G.laws[m.law];say(G,S,"Congress repeals "+L.title+" ("+yes+"–"+(f.total-yes)+").","good");}
  else{G.laws[m.law]={since:m.amend?G.laws[m.law].since:S.year,deals:m.deals.slice(),terms:validTerms(m.law,m.terms)};if(m.deals.includes("seat")&&!G.executiveSeats){G.executiveSeats=Object.fromEntries(G.blocMap.members.middle.slice(0,2).map(id=>[id,S.year]));}say(G,S,(m.amend?"Congress amends ":"Congress adopts ")+L.title+" ("+yes+"–"+(f.total-yes)+")"+(m.deals.length?" after a deal with "+m.deals.map(d=>BLOC_INFO[BLOCS.find(b=>DEALS[b].id===d)].name).join(" and "):"")+".","good");}
  G.confidence=clamp(G.confidence+6,0,100);G.influence=Math.min(6,G.influence+1);
 }else{
  say(G,S,"Defeat at Congress: "+L.title+(m.repeal?" repeal":"")+" falls with "+yes+" of "+f.needed+" votes needed.","bad");
  G.confidence=clamp(G.confidence-10,0,100);
 }
 for(const b of BLOCS){const r=ballots.filter(x=>x.bloc===b);if(!r.length)continue;const won=r.filter(x=>x.yes).length/r.length>=.5;G.blocs[b].mood=clamp(G.blocs[b].mood+(won===passed?3:-4),0,100);}
 if(passed&&G.rival&&!G.rival.done&&G.rival.manifesto.law===m.law&&((G.rival.manifesto.kind==="repeal")===!!m.repeal)){G.rival.done=true;G.rival.appeal=Math.max(0,G.rival.appeal-1);say(G,S,"You take the wind out of "+G.rival.name+"'s sails: their flagship promise is now your law.","good");}
 c.motion=null;settlePromises(S,G);youthResponse(E,S,G);return c.result;
}
function skipCongress(S,G){withdraw(G);settlePromises(S,G);G.season.congress={voted:true,result:null,skipped:true};say(G,S,"You table no motion this year. Congress adjourns early.","info");}

/* ---------- Season checkpoints ---------- */
function nextCheckpoint(G){return CHECKPOINTS[G.season.q];}
function settleLaw(E,S,G,lawId){
 const L=G.laws[lawId],p=plan(E,S,G,lawId,L.deals,.25);
 for(const x of p.levies){const f=S.clubs[x.id].finance;f.cash-=x.amount;f.expenses+=x.amount;G.season.ledger[x.id]=(G.season.ledger[x.id]||0)-x.amount;}
 for(const x of p.grants){const f=S.clubs[x.id].finance;f.cash+=x.amount;f.income+=x.amount;G.season.ledger[x.id]=(G.season.ledger[x.id]||0)+x.amount;}
 G.season.moved[lawId]=(G.season.moved[lawId]||0)+p.pool;
 if(YOUTH_LAWS.has(lawId)){const ledger=G.season.youthLedger||(G.season.youthLedger={});for(const [id,x] of Object.entries(netMap(p)))ledger[id]=(ledger[id]||0)+x;G.season.youthGross=(G.season.youthGross||0)+p.pool;}
 return p;
}
function payFromTreasury(S,G,amount,weights,ledger=true){
 const pay=Math.min(amount,G.treasury);G.treasury-=pay;
 for(const x of distribute(pay,weights)){const f=S.clubs[x.id].finance;f.cash+=x.amount;f.income+=x.amount;if(ledger)G.season.ledger[x.id]=(G.season.ledger[x.id]||0)+x.amount;}
 return pay;
}
function brokenPromise(S,G,bloc,what){G.blocs[bloc].mood=clamp(G.blocs[bloc].mood-15,0,100);G.confidence=clamp(G.confidence-8,0,100);say(G,S,"Broken promise: the treasury cannot fund the "+what+". "+BLOC_INFO[bloc].name+" feel betrayed.","bad");}

function checkpoint(E,S,G){
 expireAgenda(S,G);
 const q=G.season.q,last=q===3,cs=scope(S,G.country),before=new Map(cs.map(c=>[c.id,c.finance.cash]));
 const blocNet0={};for(const b of BLOCS)blocNet0[b]=sum(G.blocMap.members[b],id=>G.season.ledger[id]||0);
 // Federation dues and money laws.
 for(const c of cs.filter(c=>c.tier===1)){const x=Math.min(Math.round((c.finance.media||0)*.0025),Math.max(0,Math.floor(c.finance.cash*.25)));c.finance.cash-=x;c.finance.expenses+=x;G.treasury+=x;}
 const flows={};for(const id of Object.keys(G.laws))if(MONEY.has(id))flows[id]=settleLaw(E,S,G,id);
 if(G.withhold&&G.withhold.year===S.year&&G.withhold.q===q){say(G,S,"The Elite withhold their levy payments this quarter.","bad");G.withhold=null;}
 for(const [id,L] of Object.entries(G.laws))if(L.deals.includes("grassroots")){const need=grassrootsCost(G);if(G.treasury<need)brokenPromise(S,G,"league","grassroots fund");else payFromTreasury(S,G,need,pyramidWeights(S,G.country));}
 // Stories from actual money movement.
 const lawName=id=>law(id).title;
 for(const [id,p] of Object.entries(flows)){
  if(!p.pool)continue;
  const big=p.grants.slice().sort((a,b)=>b.amount-a.amount)[0],payer=p.levies.slice().sort((a,b)=>b.amount-a.amount)[0];
  if(q===0||last)say(G,S,lawName(id)+": "+money(p.pool)+" moved this quarter. "+S.clubs[payer.id].name+" paid most ("+money(payer.amount)+"), "+S.clubs[big.id].name+" received most ("+money(big.amount)+").","info");
 }
 const rescued=cs.filter(c=>before.get(c.id)<0&&c.finance.cash>=0&&(G.season.ledger[c.id]||0)>0);
 for(const c of rescued.slice(0,2))say(G,S,c.name+" are back in the black thanks to federation money.","good");
 if(rescued.length>2)say(G,S,(rescued.length-2)+" more clubs out of the red after this quarter's payments.","good");
 const l=topLeague(S,G.country),table=E.sortedTable(S,l.id);
 if(!last&&table.length>1){const gap=table[0].pts-table[1].pts;say(G,S,S.clubs[table[0].id].name+" lead the "+l.name+(gap?" by "+gap+" point"+(gap>1?"s":""):" on goal difference")+"; "+S.clubs[table.at(-1).id].name+" are bottom.","info");}
 // Mood, supporters and confidence.
 const snap=snapshot(E,S,G.country);
 G.season.lastFlows=flows;youthReview(E,S,G);youthResponse(E,S,G);
 for(const b of BLOCS){
  const ids=G.blocMap.members[b],rev=sum(ids,id=>S.clubs[id].finance.revenue)/4,net=sum(ids,id=>G.season.ledger[id]||0)-blocNet0[b];
  let target=50+clamp(net/Math.max(1,rev)*100*2,-15,15);
  for(const [id,L] of Object.entries(G.laws)){target+=law(id).interest[b]*3;const d=DEALS[b];if(L.deals.includes(d.id))target+=d.bonus*2;}
  G.blocs[b].mood=clamp(G.blocs[b].mood+(target-G.blocs[b].mood)*.3,0,100);
 }
 let fanTarget=55+sum(Object.keys(G.laws),id=>law(id).fans);if(table.length>1&&table[0].pts-table[1].pts<=3)fanTarget+=4;
 G.fans=clamp(G.fans+(fanTarget-G.fans)*.3,0,100);
 const ps=Object.values(platformStatus(E,S,G)).filter(x=>x.platform&&x.status!=="unmeasured"),goalOk=ps.length?ps.filter(x=>x.status==="improved").length-ps.filter(x=>x.status==="declined").length:null,voteW={elite:G.blocMap.members.elite.length,middle:G.blocMap.members.middle.length,strugglers:G.blocMap.members.strugglers.length,league:G.blocMap.leagueVotes};
 const blocAvg=sum(BLOCS,b=>G.blocs[b].mood*voteW[b])/sum(BLOCS,b=>voteW[b]);
 const confTarget=blocAvg*.75+G.fans*.25+(goalOk==null?0:goalOk*2.5);
 G.confidence=clamp(G.confidence+(confTarget-G.confidence)*.35,0,100);
 if(G.confidence>=40)G.influence=Math.min(6,G.influence+1);
 if(G.fans<35&&Object.keys(G.laws).some(id=>law(id).fans<0))say(G,S,"Supporters march on federation headquarters: “Clubs belong to the fans, not to a closed shop.”","bad");
 for(const b of BLOCS)if(G.blocs[b].mood<30)say(G,S,quote(G,S,b,"angry"),"bad");
 if(last)seasonEnd(E,S,G,snap);
 G.season.q++;
 if(!G.ended)noConfidence(E,S,G);
 if(!G.ended&&!G.crisis)G.crisis=pickCrisis(E,S,G);
 if(!G.ended)politicalAgenda(E,S,G);
 if(!G.ended){repayLoans(S,G);deskStop(E,S,G);}
}

function eligiblePromotion(c){return !c.reserve&&!/^Jong\s/i.test(c.name)&&!/(?:\bB\b|\bII\b|reserve|reserves|U23|U-23|Next Gen|Castilla)\s*(?:FC|CF|F\.C\.|C\.F\.)?$/i.test(c.name||c.id);}
/* Edit S.history[0].movements (built by the engine's finish()) before nextSeason applies them. */
function applyPromotionLaws(E,S,G){
 const h=S.history[0];if(!h||h.year!==S.year)return null;
 const top=topLeague(S,G.country),idx=h.movements.findIndex(m=>m.country===G.country&&(m.tier===1||m.tier==null));if(idx<0)return null;
 const m=h.movements[idx],orig={promoted:m.promoted.slice(),relegated:m.relegated.slice()};
 if(G.laws.closed){h.movements.splice(idx,1);return {kind:"closed",saved:orig.relegated,denied:orig.promoted};}
 if(G.laws.extraplace){
  const t1=h.leagues.find(l=>l.id===top.id).table,t2league=h.leagues.find(l=>l.country===G.country&&l.tier===2);if(!t2league)return null;
  const up=t2league.table.map(r=>r.id).find(id=>!m.promoted.includes(id)&&eligiblePromotion(S.clubs[id])&&S.clubs[id].league===t2league.id);
  const down=t1.map(r=>r.id).reverse().find(id=>!m.relegated.includes(id));
  if(!up||!down)return null;
  m.promoted.push(up);m.relegated.push(down);
  if(m.moves){m.moves.push({id:up,from:t2league.id,to:top.id});m.moves.push({id:down,from:top.id,to:t2league.id});}
  return {kind:"extra",up,down};
 }
 return null;
}
function seasonEnd(E,S,G,snap){
 const h=S.history[0],promo=applyPromotionLaws(E,S,G);
 if(promo?.kind==="closed")say(G,S,"Closed league: "+promo.saved.map(id=>S.clubs[id].name).join(", ")+" survive despite finishing bottom. "+promo.denied.map(id=>S.clubs[id].name).join(", ")+" are denied promotion.",promo.denied.length?"bad":"info");
 if(promo?.kind==="extra")say(G,S,"Extra promotion place: "+S.clubs[promo.up].name+" go up; "+S.clubs[promo.down].name+" go down with them.","good");
 if(promo?.kind==="closed"&&promo.denied.length){G.blocs.league.mood=clamp(G.blocs.league.mood-8,0,100);G.fans=clamp(G.fans-6,0,100);}
 const mv=h?.movements.find(m=>m.country===G.country&&(m.tier===1||m.tier==null));
 const relegated=mv?mv.relegated:[];
 if(relegated.length)for(const [id,L] of Object.entries(G.laws))if(L.deals.includes("parachute")){const need=parachuteCost(G)*relegated.length;if(G.treasury<need)brokenPromise(S,G,"strugglers","parachute payments");else{for(const r of relegated)payFromTreasury(S,G,parachuteCost(G),[{id:r,w:1}]);say(G,S,"Parachute payments of "+money(parachuteCost(G))+" each to "+relegated.map(r=>S.clubs[r].name).join(", ")+".","info");}}
 const coef=snapshot(E,S,G.country).coefRank;
 const lastRank=G.history.length?G.history[0].after.coefRank:G.base.coefRank;
 const eliteCost=sum(G.blocMap.members.elite,id=>Math.min(0,G.season.ledger[id]||0));
 if(coef){
  if(lastRank&&coef>lastRank&&eliteCost<0){G.blocs.elite.mood=clamp(G.blocs.elite.mood-6,0,100);say(G,S,COUNTRIES[G.country]+" slip to #"+coef+" in the European coefficient. "+quote(G,S,"elite","europe"),"bad");}
  else say(G,S,COUNTRIES[G.country]+" rank #"+coef+" in the European coefficient"+(lastRank&&coef<lastRank?", up from #"+lastRank:"")+".",lastRank&&coef<lastRank?"good":"info");
 }
 const after=snapshot(E,S,G.country);
 G.history.unshift({year:S.year,champion:after.champion,after,grassroots:Object.values(G.laws).some(L=>L.deals.includes("grassroots")),youth:G.youthReview?{...G.youthReview}:null,youthLedger:{...G.season.youthLedger},laws:Object.keys(G.laws),moved:{...G.season.moved},promo,relegated:relegated.map(id=>S.clubs[id].name),confidence:Math.round(G.confidence)});
 for(const [id,x] of Object.entries(G.season.ledger))G.career=G.career||{},G.career[id]=(G.career[id]||0)+x;
 say(G,S,after.champion+" are champions of the "+topLeague(S,G.country).name+".","info");
 G.seasonsDone++;
 if(G.seasonsDone%3===0)election(E,S,G);
}
/* Each top-flight club and the League bloc vote on mood and on what your laws did to their finances. */

/* Mandate review: your two platform pillars, from mandate start to the latest season.
   Credit requires a law in force whose expected effect on that pillar is positive. */
function mandateReview(G){
 const term=G.history.slice(0,3),latest=term[0];
 if(term.length<3)return {status:"unmeasured",score:0,reason:"Fewer than three completed seasons in this mandate.",pillars:[]};
 const start=(G.mandateBase||G.base).pillars||{},end=latest.after.pillars||{};
 const rows=G.platform.map(id=>{const g=pillarGood(id,end[id],start[id]),acted=term.some(x=>x.laws.some(l=>(LAW_EFFECTS[l]?.[id]||0)>0))||(id==="finance"&&term.some(x=>x.grassroots));return {id,name:PILLARS.find(p=>p.id===id).name,start:start[id],end:end[id],good:g,status:pillarStatus(g),acted};});
 const score=clamp(sum(rows,r=>r.acted?clamp(r.good??0,-2,1.5):-.4),-3,3);
 const status=score>=.4?"improved":score<=-.4?"declined":"flat";
 const reason=rows.map(r=>r.name+": "+pillarFormat(r.id,r.start)+" → "+pillarFormat(r.id,r.end)+" ("+r.status+(r.acted?"":"; no credit: none of your laws aimed at it")+")").join(". ")+".";
 return {status,score,reason,pillars:rows};
}

/* In the final season of each mandate the unhappiest bloc fields a candidate with a programme. */
function makeRival(E,S,G){
 const bloc=BLOCS.slice().sort((a,b)=>G.blocs[a].mood-G.blocs[b].mood)[0],leader=G.blocMap.leader[bloc];if(!leader)return null;
 const active=Object.keys(G.laws).filter(id=>law(id).interest[bloc]<0).sort((a,b)=>law(a).interest[bloc]-law(b).interest[bloc]);
 const open=motionOptions(G).filter(o=>!o.repeal&&!o.blocked&&o.law.interest[bloc]>0).sort((a,b)=>b.law.interest[bloc]-a.law.interest[bloc]);
 const manifesto=active.length?{kind:"repeal",law:active[0]}:open.length?{kind:"adopt",law:open[0].law.id}:{kind:"none",law:null};
 return {bloc,leader,name:person(leader),club:S.clubs[leader].name,manifesto,appeal:2,year:S.year,debated:false,done:false};
}
function manifestoText(r){return r.manifesto.kind==="repeal"?"repeal “"+law(r.manifesto.law).title+"”":r.manifesto.kind==="adopt"?"adopt “"+law(r.manifesto.law).title+"”":"a change of leadership";}
function campaignOptions(E,S,G){
 const r=G.rival;if(!r||G.ended||G.season.campaigned===G.season.q)return [];
 const opts=BLOCS.filter(b=>b!==r.bloc).map(b=>({id:"court:"+b,label:"Court "+BLOC_INFO[b].name+" (1 influence)",detail:"Private dinners and promises of attention: their mood improves.",disabled:G.influence<1}));
 if(!r.debated)opts.push({id:"debate",label:"Debate "+r.name+" in public",detail:"Your record on your platform decides who wins the room."});
 return opts;
}
function campaign(E,S,G,id){
 const r=G.rival,opt=campaignOptions(E,S,G).find(o=>o.id===id);if(!opt||opt.disabled)throw Error("Unavailable campaign action");
 G.season.campaigned=G.season.q;
 if(id.startsWith("court:")){const b=id.slice(6);G.influence--;G.blocs[b].mood=clamp(G.blocs[b].mood+6,0,100);say(G,S,"Campaign trail: you court "+BLOC_INFO[b].name+".","info");return;}
 r.debated=true;const ps=Object.values(platformStatus(E,S,G)).filter(x=>x.platform),net=ps.filter(x=>x.status==="improved").length-ps.filter(x=>x.status==="declined").length;
 if(net>0){r.appeal=Math.max(0,r.appeal-1);G.confidence=clamp(G.confidence+5,0,100);say(G,S,"Debate: your record carries the room. "+r.name+" struggles to answer.","good");}
 else if(net<0){r.appeal+=1;G.confidence=clamp(G.confidence-5,0,100);say(G,S,"Debate: "+r.name+" hammers your record on your own promises.","bad");}
 else say(G,S,"Debate: an even contest between you and "+r.name+".","info");
}
function rivalPull(G,bloc){
 const r=G.rival;if(!r)return 0;let pull=bloc===r.bloc?r.appeal:0;
 if(!r.done&&r.manifesto.law){const i=law(r.manifesto.law).interest[bloc]*(r.manifesto.kind==="repeal"?-1:1);pull+=clamp(i*.3,-1.5,1.5);}
 return pull;
}
function personalVotes(E,S,G,salt){
 const rows=[],career=G.career||{},standing=(G.confidence-50)/10+(salt.startsWith("election")?mandateReview(G).score:0);
 for(const b of ["elite","middle","strugglers"])for(const id of G.blocMap.members[b]){const c=S.clubs[id],fin=clamp((career[id]||0)/Math.max(1,c.finance.revenue)*30,-3,3);const v=(G.blocs[b].mood-50)/8+fin+standing-(salt.startsWith("election")?rivalPull(G,b):0)+(hash01(salt+id)-.5)*3;rows.push({id,name:c.name,bloc:b,votes:1,yes:v>=0});}
 const lower=G.blocMap.members.league.map(id=>S.clubs[id]),fin=clamp(sum(lower,c=>career[c.id]||0)/Math.max(1,sum(lower,c=>c.finance.revenue))*30,-3,3);
 rows.push({id:"league",name:"Football League delegates",bloc:"league",votes:G.blocMap.leagueVotes,yes:(G.blocs.league.mood-50)/8+fin+standing-(salt.startsWith("election")?rivalPull(G,"league"):0)+(hash01(salt+"league")-.5)*3>=0});
 if(G.fanSeat)rows.push({id:"fans",name:"Supporters delegate",bloc:"fans",votes:1,yes:G.fans>=50});for(const id of Object.keys(G.executiveSeats||{})){if(S.clubs[id])rows.push({id:"exec:"+id,name:S.clubs[id].name+" · executive seat",bloc:"executive",votes:1,yes:G.blocs.middle.mood>=45});}
 const total=sum(rows,r=>r.votes),yes=sum(rows.filter(r=>r.yes),r=>r.votes);return {rows,total,yes};
}
function election(E,S,G){
 const v=personalVotes(E,S,G,"election"+S.year),needed=Math.floor(v.total/2)+1,won=v.yes>=needed;
 const review=mandateReview(G);G.election={year:S.year,yes:v.yes,total:v.total,needed,won,rows:v.rows,review};G.lastMandateReview=review;
 if(review.status!=="unmeasured")say(G,S,"Mandate review — "+review.status+": "+review.reason,review.status==="improved"?"good":review.status==="declined"?"bad":"info");
 const rv=G.rival;G.election.rival=rv?{name:rv.name,club:rv.club,bloc:rv.bloc,manifesto:manifestoText(rv)}:null;G.rival=null;
 if(won){G.mandateBase={...G.history[0].after};G.mandate++;G.confidence=clamp(G.confidence+10,0,100);say(G,S,"Re-elected! Congress backs you "+v.yes+"–"+(v.total-v.yes)+(rv?" over "+rv.name:"")+" for mandate "+G.mandate+".","good");}
 else{G.ended={reason:"election",year:S.year,yes:v.yes,total:v.total,needed,rival:G.election.rival};say(G,S,"Voted out. "+(rv?rv.name+" ("+rv.club+") wins the presidency, "+(v.total-v.yes)+"–"+v.yes+", promising to "+manifestoText(rv)+".":"Congress rejects your re-election "+v.yes+"–"+(v.total-v.yes)+"."),"bad");}
}
function noConfidence(E,S,G){
 if(G.confidence>=30)return;
 const v=personalVotes(E,S,G,"motion"+S.year+":"+G.season.q),against=v.total-v.yes,removed=against>v.total/2;
 if(removed){G.ended={reason:"motion",year:S.year,yes:v.yes,total:v.total};say(G,S,"Motion of no confidence carried "+against+"–"+v.yes+". Your presidency is over.","bad");}
 else{G.confidence=40;say(G,S,"You survive a motion of no confidence, "+v.yes+"–"+against+". The knives stay out.","bad");}
}

/* ---------- The president's desk ----------
   Between the checkpoints the game stops at fixed weeks and reads what the world actually did:
   red cards, transfers abroad, clubs in the red, cup upsets, European exits. Each becomes a case
   with a named club, options with a price and real consequences. Unanswered cases are settled by
   the federation's commissions on the standard route; the chance to shape them is gone. */
const STOPS=[6,12,18,24,30,35,40,46];
function nextStop(S){return STOPS.find(x=>x>S.week)??46;}
function blocOf(G,id){return BLOCS.find(b=>G.blocMap.members[b].includes(id))||null;}
function shift(G,b,d){if(b&&G.blocs[b])G.blocs[b].mood=clamp(G.blocs[b].mood+d,0,100);}
function deskOpen(G){return (G.desk||[]).length>0;}
function clubRank(E,S,id){const c=S.clubs[id],t=E.sortedTable(S,c.league);return t.findIndex(r=>r.id===id)+1;}
function tierOf(S,id){return S.leagues[S.clubs[id].league]?.tier||9;}
function findPlayer(S,clubId,pid){return S.clubs[clubId]?.players.find(p=>p.id===pid)||null;}
function openCase(S,G,c){
 G.desk=G.desk||[];if(G.desk.length>=2)return false;
 c.id=S.year+":"+S.week+":"+c.type+":"+(c.club||c.pid||"");if(G.desk.some(x=>x.id===c.id))return false;
 c.opened=S.week;c.deadline=nextStop(S);c.year=S.year;G.desk.push(c);
 say(G,S,"On your desk: "+caseTitle(S,c)+".","info");return true;
}
function caseTitle(S,c){
 const cn=id=>S.clubs[id]?.name||"a club";
 return {discipline:"Red card for "+c.player+" ("+cn(c.club)+")",appeal:cn(c.club)+" appeal "+c.player+"'s ban",exodus:c.player+" ("+c.age+") leaves for "+cn(c.to),licence:cn(c.club)+(c.second?": licensing breach, second offence":": licensing review"),upset:cn(c.club)+" knock "+cn(c.loser)+" out of the cup",europe:c.alive+" of "+c.total+" clubs survive the European league phase"}[c.type]||c.type;
}
/* Scan the engine's records since the last stop and open at most two cases. */
const CASE_CAP={discipline:2,exodus:2,licence:2,upset:1,europe:1,appeal:9},CASE_RANK=["appeal","europe","upset","licence","exodus","discipline"];
function scanWorld(E,S,G){
 const from=G.season.scanned??-1,to=S.week,l=topLeague(S,G.country),cs=scope(S,G.country);
 G.season.scanned=to;G.seen=G.seen||{};const seen=k=>{if(G.seen[k])return true;G.seen[k]=S.year;return false;};
 const out=[];
 // Follow-ups first: continuity of earlier decisions.
 for(const f of (G.followups||[]).filter(f=>f.due<=to&&f.year===S.year))out.push(f);
 G.followups=(G.followups||[]).filter(f=>!(f.due<=to&&f.year===S.year));
 // Discipline: a red card for a key player of a top-half club.
 const reds=(S.results||[]).filter(r=>r.league===l?.id&&r.week>from&&r.week<=to).flatMap(r=>(r.events||[]).filter(e=>e.type==="red").map(e=>({...e,r})));
 const red=reds.map(e=>{const p=findPlayer(S,e.club,e.id),squad=S.clubs[e.club].players.slice().sort((a,b)=>b.rating-a.rating);return {e,p,key:p?squad.indexOf(p)<6:false,rank:clubRank(E,S,e.club)};}).filter(x=>x.p&&(x.key&&x.rank<=8||x.rank<=4)).sort((a,b)=>a.rank-b.rank)[0];
 if(red&&!seen("red:"+S.year+":"+red.e.id+":"+red.e.r.week)){const opp=red.e.r.h===red.e.club?red.e.r.a:red.e.r.h;out.push({type:"discipline",club:red.e.club,pid:red.p.id,player:red.p.name,minute:red.e.minute,opp,rank:red.rank});}
 // Talent leaving: a young player sold abroad.
 const ex=(S.transferLog||[]).filter(t=>t.year===S.year&&S.clubs[t.from]?.country===G.country&&S.clubs[t.to]&&S.clubs[t.to].country!==G.country&&t.age!=null&&t.age<=21&&!G.seen["tx:"+S.year+":"+t.id]).sort((a,b)=>b.fee-a.fee)[0];
 if(ex&&ex.fee>=1e6&&!seen("tx:"+S.year+":"+ex.id))out.push({type:"exodus",club:ex.from,to:ex.to,pid:ex.id,player:ex.player,age:ex.age,fee:ex.fee});
 // Licensing: a club in divisions 1-4 in the red at two consecutive stops (collapse is a crisis, not a case).
 G.redWatch=G.redWatch||{};
 for(const c of cs.filter(c=>c.tier<=4)){if(c.finance.cash<0)G.redWatch[c.id]=(G.redWatch[c.id]||0)+1;else delete G.redWatch[c.id];}
 const lic=cs.filter(c=>c.tier<=4&&(G.redWatch[c.id]||0)>=2&&c.finance.cash>-.08*c.finance.revenue&&!(G.licence?.[c.id]?.year===S.year&&G.licence[c.id].stop===G.season.stop)).sort((a,b)=>a.finance.cash/a.finance.revenue-b.finance.cash/b.finance.revenue)[0];
 if(lic&&!seen("lic:"+S.year+":"+lic.id+":"+(G.licence?.[lic.id]?.count||0)))out.push({type:"licence",club:lic.id,second:!!G.licence?.[lic.id]?.warned,deficit:-lic.finance.cash});
 // Cup upset: a club at least two divisions lower knocks out a bigger one.
 const cup=S.cups?.[G.country];
 const up=(cup?.results||[]).filter(r=>r.week>from&&r.week<=to).map(r=>{const loser=r.winner===r.h?r.a:r.h;return {r,loser,gap:tierOf(S,r.winner)-tierOf(S,loser)};}).filter(x=>x.gap>=(G.country==="ENG"?2:1)).sort((a,b)=>b.gap-a.gap)[0];
 if(up&&!seen("cup:"+S.year+":"+up.r.winner+":"+up.r.week))out.push({type:"upset",club:up.r.winner,loser:up.loser,score:up.r.winner===up.r.h?up.r.hg+"–"+up.r.ag:up.r.ag+"–"+up.r.hg,gap:up.gap});
 // Europe: after the league phase, count our survivors.
 if(S.europe&&to>=27&&from<27&&!seen("eu:"+S.year)){
  const comps=Object.values(S.europe.competitions||{}),ours=comps.flatMap(e=>e.ids.filter(id=>S.clubs[id]?.country===G.country).map(id=>({id,e})));
  const alive=ours.filter(({id,e})=>{const t=S.tables[e.id]?E.sortedTable(S,e.id).map(r=>r.id):[];return t.indexOf(id)>=0&&t.indexOf(id)<24;});
  if(ours.length-alive.length>=2)out.push({type:"europe",alive:alive.length,total:ours.length,ids:alive.map(x=>x.id),out:ours.filter(x=>!alive.includes(x)).map(x=>x.id)});
  else if(ours.length)say(G,S,alive.length+" of "+ours.length+" clubs from "+COUNTRIES[G.country]+" survive the European league phase.",alive.length>ours.length/2?"good":"info");
 }
 const cnt=G.season.cases||(G.season.cases={}),last=G.season.lastType||(G.season.lastType={});
 const pool=out.filter(c=>c.type==="appeal"||((cnt[c.type]||0)<(CASE_CAP[c.type]||1)&&last[c.type]!==G.season.stop-1)).sort((a,b)=>(cnt[a.type]||0)-(cnt[b.type]||0)||CASE_RANK.indexOf(a.type)-CASE_RANK.indexOf(b.type));
 let n=0;for(const c of pool){if(n>=2)break;if(openCase(S,G,c)){cnt[c.type]=(cnt[c.type]||0)+1;last[c.type]=G.season.stop;n++;}}
 return n;
}
function pendingYouth(G){return (G.promises||[]).some(p=>p.status==="pending"&&YOUTH_LAWS.has(p.law))||YOUTH_LAWS.has(G.agenda?.law)&&G.agenda?.status==="open";}
function caseView(E,S,G,c){const v=caseViewRaw(E,S,G,c);v.text=v.text.replace(/\.\.(?=\s|$)/g,".");return v;}
function caseViewRaw(E,S,G,c){
 const cn=id=>S.clubs[id]?.name||"a club",b=blocOf(G,c.club),Bn=b?BLOC_INFO[b].name:"The Football League",bn=Bn.replace(/^The /,"the "),inf=G.influence;
 const T=G.treasury;
 if(c.type==="discipline"){const p=findPlayer(S,c.club,c.pid);return {title:caseTitle(S,c),text:c.player+" was sent off in minute "+c.minute+" against "+cn(c.opp)+". "+cn(c.club)+" are "+c.rank+(c.rank===1?"st":c.rank===2?"nd":c.rank===3?"rd":"th")+" in the table"+(p?.ban>0?" and he is banned for the next "+p.ban+" match"+(p.ban>1?"es":""):"")+". The disciplinary committee waits for your line.",
  auto:"standard",options:[
  {id:"standard",label:"Standard ban",detail:"Two matches, by the book. Nobody can complain about the rules."},
  {id:"example",label:"Make an example: four matches",detail:"Two extra matches. Supporters and smaller clubs approve; "+bn+" will not forget, and the club may appeal."},
  {id:"lenient",label:"Reduce the ban to one match",detail:Bn+" are grateful. Everyone else talks about two-tier justice."}]};}
 if(c.type==="appeal")return {title:caseTitle(S,c),text:cn(c.club)+" take your four-match ban to the sports tribunal. Their lawyers argue it was a normal red card, punished like no other.",auto:"settle",options:[
  {id:"fight",label:"Fight the appeal (1 influence)",detail:"If you hold the line, your authority grows. "+Bn+" sulk.",disabled:inf<1},
  {id:"settle",label:"Settle: three matches",detail:"One match back. A quiet climbdown; the press notices."}]};
 if(c.type==="exodus"){const levy=Math.round(c.fee*.05);return {title:caseTitle(S,c),text:cn(c.club)+" sell the "+c.age+"-year-old to "+cn(c.to)+" ("+(COUNTRIES[S.clubs[c.to]?.country]||"abroad")+") for "+money(c.fee)+". Another talent who will develop abroad. The Football League asks what the federation will do.",auto:"market",options:[
  {id:"levy",label:"Claim a 5% training levy ("+money(levy)+")",detail:cn(c.club)+" pay "+money(levy)+" to the youth academies of divisions 1–4. Sellers are angry, the pyramid cheers."},
  {id:"pledge",label:"Promise action on youth at Congress",detail:pendingYouth(G)?"You already promised a youth law; another promise would ring hollow.":"Supporters and the Football League hear you. A pending promise: adopt a youth law at the next Congress.",disabled:!!pendingYouth(G)},
  {id:"market",label:"Let the market work",detail:"Selling clubs stay happy; the Football League sees a federation that shrugs."}]};}
 if(c.type==="licence"){const club=S.clubs[c.club],loan=Math.round(Math.min(c.deficit+club.finance.revenue*.03,T*.5));return {title:caseTitle(S,c),text:cn(c.club)+" have been in the red at consecutive reviews: "+money(-club.finance.cash)+" short, on revenue of "+money(club.finance.revenue)+"."+(c.second?" They were already warned this season.":"")+" The licensing committee asks for your instruction.",auto:c.second?"points":"warn",options:[
  {id:"warn",label:"Formal warning",detail:"No penalty now. If they are still in the red at the next reviews, the case returns as a second offence.",disabled:c.second},
  {id:"loan",label:"Supervised recovery loan ("+money(loan)+")",detail:"The treasury bridges the gap; the club repays from next season. Risky if they never recover.",disabled:loan<1e5},
  {id:"points",label:"Deduct three points",detail:"The rules apply to everyone. "+(b==="elite"?"Punishing a giant: the Elite are furious, supporters impressed.":"Authority grows; "+bn+" protest.")}]};}
 if(c.type==="upset"){const bonus=Math.round(Math.min(T*.1,Math.max(2e5,S.clubs[c.club].finance.revenue*.08)));return {title:caseTitle(S,c),text:cn(c.club)+", "+c.gap+" division"+(c.gap>1?"s":"")+" lower, beat "+cn(c.loser)+" "+c.score+". The town is celebrating; the national press loves it.",auto:"honour",options:[
  {id:"bonus",label:"Federation bonus of "+money(bonus)+" for their academy",detail:"From the treasury. The Football League and supporters see a federation that rewards the pyramid.",disabled:bonus<5e4||T<bonus},
  {id:"honour",label:"Honour them at the federation dinner",detail:"A gesture, no money. A small boost with supporters."}]};}
 if(c.type==="europe"){const fund=Math.round(Math.min(T*.3,Math.max(5e5,T*.15)));return {title:caseTitle(S,c),text:c.alive+" of "+c.total+" clubs got through; "+c.out.map(cn).slice(0,3).join(", ")+" are out. The coefficient, and next season's European places, are at risk. "+(G.blocMap.leader.elite?person(G.blocMap.leader.elite)+" ("+cn(G.blocMap.leader.elite)+")":"The Elite")+" demands a European preparation fund.",auto:"refuse",options:[
  {id:"fund",label:"European fund of "+money(fund)+" for the survivors",detail:"From the treasury to the clubs still in Europe. The Elite are pleased; the Football League asks why the rich get more.",disabled:!c.ids.length||T<fund||fund<1e5},
  {id:"coaching",label:"Invest "+money(fund)+" in coaching at the academies",detail:"The long road: money to youth development in divisions 1–4. The Elite are unimpressed.",disabled:T<fund||fund<1e5},
  {id:"refuse",label:"Refuse: Europe is the clubs' own business",detail:"No money. The Elite feel abandoned."}]};}
 return {title:c.type,text:"",auto:null,options:[]};
}
function resolveCase(E,S,G,caseId,opt,auto=false){
 const i=(G.desk||[]).findIndex(x=>x.id===caseId);if(i<0)throw Error("No such case");
 const c=G.desk[i],v=caseView(E,S,G,c),o=v.options.find(x=>x.id===opt);if(!o||(o.disabled&&!auto))throw Error("Option unavailable");
 G.desk.splice(i,1);const cn=id=>S.clubs[id]?.name||"a club",b=blocOf(G,c.club)||"league",pre=auto?"No instruction from the president. ":"";
 const tone=(x)=>auto?"info":x;
 if(c.type==="discipline"){const p=findPlayer(S,c.club,c.pid);
  if(opt==="standard"){G.confidence=clamp(G.confidence+1,0,100);say(G,S,pre+c.player+" serves the standard ban.","info");}
  if(opt==="example"){if(p)p.ban=(p.ban||0)+2;shift(G,b,-5);for(const x of BLOCS)if(x!==b)shift(G,x,1);G.fans=clamp(G.fans+3,0,100);G.confidence=clamp(G.confidence+2,0,100);say(G,S,c.player+" banned for four matches. "+cn(c.club)+" will play without him"+(c.rank<=3?" in the title race":"")+".","good");
   if(b!=="league")(G.followups=G.followups||[]).push({type:"appeal",club:c.club,pid:c.pid,player:c.player,due:nextStop({week:nextStop(S)}),year:S.year});}
  if(opt==="lenient"){if(p)p.ban=Math.max(0,(p.ban||0)-1);shift(G,b,4);for(const x of BLOCS)if(x!==b)shift(G,x,-1);G.fans=clamp(G.fans-3,0,100);G.confidence=clamp(G.confidence-2,0,100);say(G,S,c.player+"'s ban cut to one match. Rivals of "+cn(c.club)+" speak of two-tier justice.","bad");}
 }
 if(c.type==="appeal"){const p=findPlayer(S,c.club,c.pid);
  if(opt==="fight"){G.influence--;G.confidence=clamp(G.confidence+3,0,100);shift(G,b,-2);say(G,S,"The tribunal upholds the federation: "+c.player+" serves all four matches.","good");}
  else{if(p&&p.ban>0)p.ban--;G.confidence=clamp(G.confidence-2,0,100);shift(G,b,2);say(G,S,pre+"The federation settles with "+cn(c.club)+": "+c.player+"'s ban is cut to three matches.",tone("bad"));}
 }
 if(c.type==="exodus"){
  if(opt==="levy"){const club=S.clubs[c.club],levy=Math.min(Math.round(c.fee*.05),Math.max(0,club.finance.cash));club.finance.cash-=levy;club.finance.expenses+=levy;G.season.ledger[club.id]=(G.season.ledger[club.id]||0)-levy;
   const w=youthWeights(S,G.country,true).filter(x=>x.id!==club.id);for(const x of distribute(levy,w)){const f=S.clubs[x.id].finance;f.cash+=x.amount;f.income+=x.amount;G.season.ledger[x.id]=(G.season.ledger[x.id]||0)+x.amount;}
   shift(G,b,-4);shift(G,"league",4);G.fans=clamp(G.fans+1,0,100);say(G,S,cn(c.club)+" pay a "+money(levy)+" training levy on "+c.player+". The money goes to youth academies across the pyramid.","good");}
  if(opt==="pledge"){shift(G,"league",4);G.fans=clamp(G.fans+2,0,100);shift(G,"elite",-1);const lawId=G.laws.academy?"homegrown":"academy";if(!G.laws[lawId]){(G.promises=G.promises||[]).push({id:"p"+S.year+"-"+S.week+"-"+lawId,bloc:"league",kind:"adopt",law:lawId,due:S.year+1,status:"pending",made:S.year});}
   say(G,S,"After "+c.player+"'s move abroad you promise the Football League a youth law at the next Congress.","info");}
  if(opt==="market"){shift(G,"elite",2);shift(G,"league",-3);say(G,S,pre+c.player+" leaves for "+cn(c.to)+". The federation does not intervene.",tone("bad"));}
 }
 if(c.type==="licence"){const club=S.clubs[c.club];G.licence=G.licence||{};const L=G.licence[club.id]=G.licence[club.id]||{count:0};L.count++;L.year=S.year;L.stop=G.season.stop;G.redWatch[club.id]=0;
  if(opt==="warn"){L.warned=true;say(G,S,pre+cn(c.club)+" receive a formal licensing warning.","info");}
  if(opt==="loan"){const amount=Math.round(Math.min(c.deficit+club.finance.revenue*.03,G.treasury*.5));G.treasury-=amount;club.finance.cash+=amount;club.finance.income+=amount;(G.loans=G.loans||[]).push({club:club.id,amount,left:amount,year:S.year});shift(G,b,2);shift(G,"league",1);L.warned=false;say(G,S,cn(c.club)+" receive a supervised recovery loan of "+money(amount)+". Repayments start next season.","good");}
  if(opt==="points"){const row=S.tables[club.league]?.[club.id];if(row)row.pts-=3;L.warned=false;if(b==="elite"){shift(G,"elite",-7);G.fans=clamp(G.fans+4,0,100);G.confidence=clamp(G.confidence+4,0,100);}else{shift(G,b,-4);G.confidence=clamp(G.confidence+2,0,100);}say(G,S,pre+cn(c.club)+" are docked three points for breaching licensing rules.",tone(b==="elite"?"good":"info"));}
 }
 if(c.type==="upset"){
  if(opt==="bonus"){const bonus=Math.round(Math.min(G.treasury*.1,Math.max(2e5,S.clubs[c.club].finance.revenue*.08)));payFromTreasury(S,G,bonus,[{id:c.club,w:1}]);shift(G,"league",3);G.fans=clamp(G.fans+3,0,100);say(G,S,cn(c.club)+" receive a federation bonus of "+money(bonus)+" for their academy after the win over "+cn(c.loser)+".","good");}
  else{G.fans=clamp(G.fans+1,0,100);shift(G,"league",1);say(G,S,pre+cn(c.club)+" are honoured at the federation dinner.","info");}
 }
 if(c.type==="europe"){const fund=Math.round(Math.min(G.treasury*.3,Math.max(5e5,G.treasury*.15)));
  if(opt==="fund"){payFromTreasury(S,G,fund,c.ids.map(id=>({id,w:1})));shift(G,"elite",6);shift(G,"league",-3);say(G,S,"European fund: "+money(fund)+" shared by "+c.ids.map(cn).join(", ")+".","info");}
  if(opt==="coaching"){payFromTreasury(S,G,fund,youthWeights(S,G.country,true));shift(G,"elite",-3);shift(G,"league",3);say(G,S,money(fund)+" goes to coaching at youth academies instead of the European clubs.","info");}
  if(opt==="refuse"){shift(G,"elite",-5);say(G,S,pre+"No European fund. The Elite feel abandoned.",tone("bad"));}
 }
 return o;
}
/* Unanswered cases are settled by the commissions on the standard route. */
function expireDesk(E,S,G){for(const c of (G.desk||[]).slice())if(c.deadline<=S.week||S.year!==c.year){const v=caseView(E,S,G,c);resolveCase(E,S,G,c.id,v.auto,true);}}
function repayLoans(S,G){
 for(const L of (G.loans||[]).filter(L=>L.left>0&&L.year<S.year)){const c=S.clubs[L.club];if(!c)continue;const pay=Math.min(L.left,Math.max(0,Math.floor(c.finance.cash*.2)));if(!pay)continue;c.finance.cash-=pay;c.finance.expenses+=pay;G.treasury+=pay;L.left-=pay;if(!L.left)say(G,S,c.name+" have repaid their recovery loan in full.","good");}
}
/* Proactive powers, one per stop, paid with influence or treasury. */
function deskActions(E,S,G){
 if(G.ended||G.crisis||S.phase==="complete"||G.season.acted===G.season.stop)return [];
 const lower=scope(S,G.country).filter(c=>c.tier>=2&&c.tier<=4),fund=Math.round(Math.min(G.treasury,sum(lower,c=>c.finance.revenue)*.01));
 const worst=scope(S,G.country).filter(c=>c.tier<=4&&!(G.desk||[]).some(x=>x.club===c.id)).sort((a,b)=>a.finance.cash/a.finance.revenue-b.finance.cash/b.finance.revenue)[0];
 return [
  {id:"inquiry",label:"Open a financial inquiry (1 influence)",detail:worst?"The licensing committee examines the shakiest books: "+worst.name+" ("+money(worst.finance.cash)+" cash).":"No club to examine.",disabled:G.influence<1||!worst||worst.finance.cash>=0||(G.desk||[]).length>=2},
  {id:"fund",label:"Emergency fund for divisions 2–4 ("+money(fund)+")",detail:"From the treasury, weighted to the second tier. The Football League remembers.",disabled:fund<2e5},
  {id:"address",label:"Address the supporters (1 influence)",detail:"A televised speech on what football should be. Supporters and your standing in Congress rise.",disabled:G.influence<1}
 ];
}
function deskAct(E,S,G,id){
 const o=deskActions(E,S,G).find(x=>x.id===id);if(!o||o.disabled)throw Error("Unavailable action");G.season.acted=G.season.stop;
 if(id==="inquiry"){G.influence--;const worst=scope(S,G.country).filter(c=>c.tier<=4&&!(G.desk||[]).some(x=>x.club===c.id)).sort((a,b)=>a.finance.cash/a.finance.revenue-b.finance.cash/b.finance.revenue)[0];say(G,S,"You order a financial inquiry into "+worst.name+".","info");openCase(S,G,{type:"licence",club:worst.id,second:!!G.licence?.[worst.id]?.warned,deficit:-worst.finance.cash});}
 if(id==="fund"){const lower=scope(S,G.country).filter(c=>c.tier>=2&&c.tier<=4),fund=Math.round(Math.min(G.treasury,sum(lower,c=>c.finance.revenue)*.01));payFromTreasury(S,G,fund,pyramidWeights(S,G.country).filter(x=>S.clubs[x.id].tier<=4));shift(G,"league",5);say(G,S,"Emergency fund: "+money(fund)+" for the clubs of divisions 2–4.","good");}
 if(id==="address"){G.influence--;G.fans=clamp(G.fans+5,0,100);G.confidence=clamp(G.confidence+2,0,100);say(G,S,"Your televised address on the future of the game lands well with supporters.","good");}
}
/* A stop between checkpoints: settle expired cases, read the world, open new ones. */
function deskStop(E,S,G){
 if(G.ended)return 0;expireDesk(E,S,G);G.season.stop=(G.season.stop||0)+1;if(S.phase==="complete"){G.season.scanned=S.week;return 0;}return scanWorld(E,S,G);
}

/* ---------- Crises ---------- */
function pickCrisis(E,S,G){
 if(S.phase==="complete"&&G.season.q>3)return null;
 const ailing=scope(S,G.country).filter(c=>c.tier>=2&&c.tier<=5&&c.finance.cash<-.08*c.finance.revenue&&!G.season.bailed.includes(c.id)).sort((a,b)=>a.finance.cash/a.finance.revenue-b.finance.cash/b.finance.revenue)[0];
 if(ailing)return {type:"collapse",club:ailing.id,debt:-ailing.finance.cash};
 const eliteBill=Object.keys(G.laws).some(id=>MONEY.has(id)&&!G.laws[id].deals.includes("cap"));
 if(G.blocs.elite.mood<30&&eliteBill)return {type:"breakaway",leader:G.blocMap.leader.elite};
 if(G.fans<30)return {type:"protest"};
 return null;
}
function crisisView(E,S,G){
 const c=G.crisis;if(!c)return null;
 if(c.type==="collapse"){const club=S.clubs[c.club],bail=Math.min(G.treasury,c.debt);return {title:club.name+" on the brink",text:club.name+" ("+S.leagues[club.league].name+") owe "+money(c.debt)+" they cannot pay. The administrators are at the door.",options:[
  {id:"bailout",label:"Emergency rescue from the treasury",detail:"Pay "+money(bail)+" (treasury "+money(G.treasury)+"). The League will remember.",disabled:bail<=0},
  {id:"administration",label:"Administration: debts written off, −10 points",detail:"The club survives on the pitch with a points deduction. Supporters are angry."},
  {id:"ignore",label:"It is a matter for the club",detail:"No federation money. The lower divisions feel abandoned."}]};}
 if(c.type==="breakaway"){const lead=S.clubs[c.leader];return {title:"The Elite threaten to walk out",text:person(c.leader)+", chair of "+lead.name+": “We are paying for everybody else and falling behind in Europe. Change course or we stop paying — and start talking to the other leagues.”",options:[
  {id:"concede",label:"Concede: cap the big clubs' bill",detail:"Elite pay half under every law. The rest of Congress sees weakness."},
  {id:"bluff",label:"Call their bluff",detail:"Works if Congress is behind you (confidence "+Math.round(G.confidence)+"). If not, they withhold next quarter's payments."},
  {id:"fans",label:"Take it to the supporters (2 influence)",detail:"A public campaign: fans rally, the Elite back off.",disabled:G.influence<2}]};}
 return {title:"Supporters' protest",text:"Thousands of supporters march on federation headquarters. Their trusts demand a say in how the game is run.",options:[
  {id:"meet",label:"Meet the supporters' trusts (1 influence)",detail:"Listen and promise consultation.",disabled:G.influence<1},
  {id:"seat",label:"Offer a fans' seat on Congress (2 influence)",detail:"A historic concession. The Elite hate it.",disabled:G.influence<2},
  {id:"ignore",label:"Stand firm",detail:"No concession. Congress notices the noise."}]};
}
function resolveCrisis(E,S,G,option){
 const c=G.crisis;if(!c)throw Error("No crisis");const opt=crisisView(E,S,G).options.find(o=>o.id===option);if(!opt||opt.disabled)throw Error("Unavailable option");
 const mood=(b,d)=>G.blocs[b].mood=clamp(G.blocs[b].mood+d,0,100);
 if(c.type==="collapse"){const club=S.clubs[c.club];G.season.bailed.push(c.club);
  if(option==="bailout"){const paid=payFromTreasury(S,G,Math.min(G.treasury,c.debt),[{id:c.club,w:1}]);mood("league",8);say(G,S,"Federation rescue: "+money(paid)+" saves "+club.name+".","good");}
  else if(option==="administration"){const row=S.tables[club.league]?.[club.id];if(row)row.pts-=10;club.finance.cash=0;G.fans=clamp(G.fans-6,0,100);mood("league",-3);say(G,S,club.name+" enter administration: debts written off, ten points deducted.","bad");}
  else{mood("league",-7);G.fans=clamp(G.fans-3,0,100);say(G,S,"The federation refuses to step in for "+club.name+". “Left to die,” say their supporters.","bad");}}
 else if(c.type==="breakaway"){
  if(option==="concede"){for(const L of Object.values(G.laws))if(!L.deals.includes("cap"))L.deals.push("cap");mood("elite",20);mood("league",-8);mood("strugglers",-4);G.fans=clamp(G.fans-5,0,100);G.confidence=clamp(G.confidence-4,0,100);say(G,S,"You give in to the Elite: their contributions are halved.","bad");}
  else if(option==="bluff"){if(G.confidence+hash01(G.country+S.year+"bluff"+G.season.q)*20>=62){mood("elite",6);G.confidence=clamp(G.confidence+6,0,100);say(G,S,"The Elite blink. No walk-out, payments continue. Your authority grows.","good");}
   else{G.withhold={year:S.year,q:G.season.q};G.confidence=clamp(G.confidence-10,0,100);say(G,S,"The Elite call your bluff: they will withhold next quarter's levy payments.","bad");}}
  else{G.influence-=2;G.fans=clamp(G.fans+10,0,100);mood("elite",10);say(G,S,"Your campaign lands: supporters rally behind the federation and the Elite climb down.","good");}}
 else{
  if(option==="meet"){G.influence-=1;G.fans=clamp(G.fans+12,0,100);say(G,S,"You meet the supporters' trusts. The tone cools.","good");}
  else if(option==="seat"){G.influence-=2;G.fanSeat=true;G.fans=clamp(G.fans+20,0,100);mood("elite",-5);say(G,S,"Historic: supporters get a seat on Congress.","good");}
  else{G.confidence=clamp(G.confidence-6,0,100);say(G,S,"You ignore the protest. It does not go away.","bad");}}
 G.crisis=null;
}

function beginSeason(E,S,G){
 G.blocMap=assignBlocs(E,S,G.country);G.annualDues=dues(S,G);G.season=freshSeason(S);G.agenda=null;G.election=null;S.commissionerCountry=G.country;youthResponse(E,S,G);
  if(G.seasonsDone%3===2&&!G.ended){G.rival=makeRival(E,S,G);if(G.rival)say(G,S,G.rival.name+", chair of "+G.rival.club+", will stand against you at the end of this season. Their programme: "+manifestoText(G.rival)+".","bad");}
 say(G,S,"Summer "+S.year+": Congress convenes. "+(Object.keys(G.laws).length?Object.keys(G.laws).length+" law"+(Object.keys(G.laws).length>1?"s":"")+" in force.":"No laws in force yet."),"info");
}

/* ---------- Voices ---------- */
function quote(G,S,bloc,kind,lawId){
 const id=G.blocMap.leader[bloc],who=id?person(id)+" ("+S.clubs[id].name+")":BLOC_INFO[bloc].name;
 const L=lawId?law(lawId):null;
 const lines={
  elite:{support:"“We can live with this. Sensible governance.”",oppose:"“You are taxing success. Our competitors abroad will laugh.”",undecided:"“Show us what we get in return.”",redline:"“Not a cent under this scheme. That is our red line.”",angry:"“The federation is bleeding the clubs that people pay to watch.”",europe:"“This is what happens when you tax the clubs that compete abroad.”"},
  middle:{support:"“Good for the middle of the table. We are in.”",oppose:"“We do not see what is in it for us.”",undecided:"“We will listen. Make it worth our while.”",redline:"“Impossible.”",angry:"“Nobody in this federation listens to the middle.”"},
  strugglers:{support:"“Anything that keeps us alive gets our vote.”",oppose:"“This puts our survival at risk. No.”",undecided:"“Guarantee our future and we will talk.”",redline:"“More relegation? Over our dead bodies — unless there is a safety net.”",angry:"“We are fighting for our lives and the federation does nothing.”"},
  league:{support:"“The pyramid will remember this.”",oppose:"“The top flight is pulling up the ladder again.”",undecided:"“What does this do for the clubs below?”",redline:"“Closing the top flight kills the dream of every club below. Never.”",angry:"“The lower divisions are being left to rot.”"}
 };
 return who+": "+(lines[bloc][kind]||"");
}
function money(x){const a=Math.abs(x),s=x<0?"−":"";return a>=1e6?s+"€"+(a/1e6).toFixed(1)+"m":s+"€"+Math.round(a/1e3)+"k";}

return {STOPS,nextStop,deskOpen,caseView,resolveCase,deskActions,deskAct,deskStop,caseTitle,PILLARS,LAW_EFFECTS,pillarRaw,pillarFormat,briefing,platformStatus,campaignOptions,campaign,manifestoText,generalDemands,politicalAgenda,agendaOptions,answerAgenda,expireAgenda,settlePromises,mandateReview,YOUTH_LAWS,defaultTerms,configureMotion,youthDemands,executiveRows,youthDossier,youthResponse,youthReview,CHECKPOINTS,COUNTRIES,BLOCS,BLOC_INFO,LAWS,DEALS,MONEY,law,person,money,scope,snapshot,plan,assignBlocs,blocOf,newGame,beginSeason,congressOpen,motionOptions,propose,withdraw,meet,offerDeal,forecast,callVote,skipCongress,nextCheckpoint,checkpoint,applyPromotionLaws,crisisView,resolveCrisis,quote,grassrootsCost,parachuteCost};
});
