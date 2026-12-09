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
/* The rulebook: five chapters, nineteen rules. Most rules have three levels; the level sets both the
   size of the effect and how hard the blocs push back. There is no cap on the number of rules in force;
   Congress decides at most three motions a summer. */
const CHAPTERS=[
 {id:"money",name:"Television & money",about:"Where the broadcast money goes once it reaches the clubs."},
 {id:"competition",name:"Competition format",about:"Who goes up and who goes down. One format rule at a time."},
 {id:"regulation",name:"Financial regulation",about:"What clubs may spend, and what happens when they cannot pay."},
 {id:"talent",name:"Talent & national team",about:"How players are developed, selected and prepared for the national side."},
 {id:"fans",name:"Supporters",about:"Prices, access and a voice for the people who pay to watch."}
];
const LAWS=[
 {id:"solidarity",chapter:"money",title:"Share the television wealth",desc:"A share of top-flight media income flows down the pyramid, weighted towards the second tier.",levels:["5%","10%","15%"],rates:[.05,.10,.15],fans:6,interest:{elite:-1,middle:-1,strugglers:0,league:4}},
 {id:"balance",chapter:"money",title:"Competitive balance fund",desc:"The richest half of the top flight hands a share of its media income to the poorest half.",levels:["5%","10%","15%"],rates:[.05,.10,.15],fans:4,interest:{elite:-2,middle:1,strugglers:3,league:0},redline:"elite"},
 {id:"europe",chapter:"money",title:"European performance pool",desc:"A share of the media income of top-flight clubs outside Europe goes to the clubs that play in European competition.",levels:["4%","8%","12%"],rates:[.04,.08,.12],fans:-2,interest:{elite:5,middle:-1,strugglers:-2,league:-2}},
 {id:"parachute",chapter:"money",title:"Parachute fund",desc:"A levy on top-flight media income cushions the clubs relegated from the top flight last season.",levels:["2%","4%","6%"],rates:[.02,.04,.06],fans:1,interest:{elite:-1,middle:1,strugglers:4,league:-1}},
 {id:"grassroots",chapter:"money",title:"Grassroots levy",desc:"A levy on top-flight media income, shared equally between the clubs of the third division and below.",levels:["1%","2%","3%"],rates:[.01,.02,.03],fans:4,interest:{elite:-1,middle:-1,strugglers:-1,league:3}},
 {id:"transferlevy",chapter:"money",title:"Transfer levy",desc:"Clubs pay a levy on every player they sell abroad; the money goes to the clubs that play young players.",levels:["3%","6%","9%"],rates:[.03,.06,.09],fans:2,interest:{elite:-1,middle:-1,strugglers:0,league:2}},
 {id:"extraplace",chapter:"competition",title:"Extra promotion place",desc:"One more club goes up and one more comes down between the top two divisions every season.",group:"promotion",fans:8,interest:{elite:0,middle:-2,strugglers:-5,league:6},redline:"strugglers"},
 {id:"protected",chapter:"competition",title:"Relegation protection",desc:"One fewer club goes down from the top flight, and one fewer comes up.",group:"promotion",fans:-6,interest:{elite:1,middle:2,strugglers:5,league:-5}},
 {id:"closed",chapter:"competition",title:"Close the top flight",desc:"No relegation from, and no promotion into, the top division.",group:"promotion",fans:-25,interest:{elite:4,middle:3,strugglers:7,league:-9},redline:"league"},
 {id:"licensing",chapter:"regulation",title:"Financial licensing",desc:"Clubs in divisions 1–4 below the licensing line lose a point at every quarterly review. The licensing committee enforces it.",levels:["−10% of revenue","−5% of revenue","Break-even"],rates:[-.10,-.05,0],fans:3,interest:{elite:1,middle:1,strugglers:-3,league:-2}},
 {id:"wagecap",chapter:"regulation",title:"Wage control",desc:"Top-two-division clubs whose wage bill exceeds the limit pay 20% of the excess into the pyramid fund.",levels:["80% of revenue","70% of revenue","60% of revenue"],rates:[.8,.7,.6],fans:4,interest:{elite:-3,middle:0,strugglers:1,league:2},redline:"elite"},
 {id:"spending",chapter:"regulation",title:"Transfer spending rule",desc:"Top-two-division clubs whose net transfer spending this season exceeds the limit pay a quarter of the excess into the pyramid fund.",levels:["50% of revenue","35% of revenue","20% of revenue"],rates:[.5,.35,.2],fans:2,interest:{elite:-3,middle:1,strugglers:1,league:1}},
 {id:"academy",chapter:"talent",title:"Academy solidarity",desc:"A levy on top-flight media income, paid to professional clubs (divisions 1–4) in proportion to the minutes they give under-21 players.",rate:.08,fans:5,interest:{elite:0,middle:0,strugglers:0,league:2}},
 {id:"homegrown",chapter:"talent",title:"Homegrown quota",desc:"Top-flight clubs giving under-21s too few league minutes are fined a share of revenue; the fines reward clubs that play youth.",fans:5,interest:{elite:-1,middle:0,strugglers:-1,league:2}},
 {id:"foreignlimit",chapter:"talent",title:"Foreign player limit",desc:"Top-flight clubs may field only a limited number of players from other nations in their starting eleven.",levels:["8 of 11","6 of 11","4 of 11"],rates:[8,6,4],fans:2,interest:{elite:-3,middle:-1,strugglers:0,league:1}},
 {id:"coaching",chapter:"talent",title:"National coaching programme",desc:"The federation funds coach education and academy places. Young domestic players develop faster and academies take more boys in. Paid from the treasury every quarter.",levels:["Basic","Full","Elite"],rates:[.10,.20,.30],fans:3,interest:{elite:0,middle:1,strugglers:1,league:2}},
 {id:"priority",chapter:"talent",title:"International priority",desc:"Clubs release national-team players for extra camps. The national team prepares better; club players come back more tired.",levels:["Release","Camps","Full priority"],rates:[1,2,3],fans:2,interest:{elite:-2,middle:-1,strugglers:0,league:0}},
 {id:"ticketcap",chapter:"fans",title:"Ticket price cap",desc:"Clubs in divisions 1–4 must sell tickets below their standard price. Fuller grounds, less gate income.",levels:["−10%","−20%","−30%"],rates:[.9,.8,.7],fans:7,interest:{elite:-2,middle:-1,strugglers:-1,league:-1}},
 {id:"fanseat",chapter:"fans",title:"Supporters on Congress",desc:"An elected supporters' delegate votes at Congress.",fans:8,interest:{elite:-2,middle:0,strugglers:0,league:1}}
];
const MONEY=new Set(["solidarity","balance","academy","wagecap","homegrown","europe","parachute","grassroots","transferlevy","spending"]);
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

/* An executive, time-limited experiment, funded from the federation's own treasury.
   Payments are for additional recorded league minutes over the club's pre-pilot share.
   The baseline is a benchmark, not proof that the programme caused the minutes. */
function youthPilotOffer(E,S,G){
 if(G.ended||G.youthPilot?.active||G.youthPilot?.year===S.year||S.phase==="complete"||S.week>40)return null;
 const y=youthDossier(E,S,G),eligible=y.rows.filter(x=>x.share!=null&&x.share<y.target&&x.available>0).sort((a,b)=>a.share-b.share||a.id.localeCompare(b.id)).slice(0,3);
 if(eligible.length<2)return null;
 const budget=Math.min(300000,Math.floor(Math.max(0,G.treasury)*.1/1000)*1000);if(budget<30000)return null;
 const cap=Math.floor(budget/eligible.length),rate=Math.max(1,Math.floor(cap/(6*90)));
 return {year:S.year,start:S.week,end:S.week+6,budget:cap*eligible.length,cap,rate,clubs:eligible.map(x=>({id:x.id,name:x.name,baseline:x.share,lastTotal:x.minutes,lastYoung:x.young,paid:0,extra:0,total:0,young:0}))};
}
function applyYouthPilot(E,S,G){
 const p=G.youthPilot;if(!p?.active)return;
 for(const row of p.clubs){const c=S.clubs[row.id];if(!c||row.paid>=p.cap||p.remaining<=0)continue;
  const bonus=clamp((p.cap-row.paid)/Math.max(1,c.finance.revenue)*120,0,4);
  const prev=c.commissionerYouth||{selection:0,recruitment:0,expectedGrant:0,penalty:0,year:S.year};
  c.commissionerYouth={...prev,selection:Math.min(4,prev.selection+bonus),pilot:bonus};
 }
}
function startYouthPilot(E,S,G){
 const offer=youthPilotOffer(E,S,G);if(!offer)throw Error("No affordable pilot available today.");
 G.treasury-=offer.budget;G.youthPilot={...offer,remaining:offer.budget,active:true,paid:0,reviews:[]};youthResponse(E,S,G);return G.youthPilot;
}
function finishYouthPilot(E,S,G){
 const p=G.youthPilot;if(!p?.active)return;G.treasury+=p.remaining;p.refund=p.remaining;p.remaining=0;p.active=false;p.closedWeek=S.week;youthResponse(E,S,G);
}
function settleYouthPilot(E,S,G){
 const p=G.youthPilot;if(!p?.active)return null;
 const payments=[];for(const row of p.clubs){const c=S.clubs[row.id];if(!c)continue;const m=c.commissionerMinutes||{total:0,youth:0},total=Math.max(0,m.total-row.lastTotal),young=Math.max(0,m.youth-row.lastYoung);row.lastTotal=m.total;row.lastYoung=m.youth;row.total+=total;row.young+=young;
 const extra=Math.max(0,Math.floor(row.young-row.total*row.baseline));row.extra=extra;
 const amount=Math.max(0,Math.min(p.cap-row.paid,p.remaining,extra*p.rate-row.paid));if(!amount)continue;
 c.finance.cash+=amount;c.finance.income=(c.finance.income||0)+amount;row.paid+=amount;p.paid+=amount;p.remaining-=amount;G.season.ledger[c.id]=(G.season.ledger[c.id]||0)+amount;payments.push({id:c.id,amount});}
 const report={year:S.year,week:S.week,payments,paid:p.paid,remaining:p.remaining};if(payments.length)p.reviews.push(report);
 if(S.year!==p.year||S.week>=p.end||S.phase==="complete"||G.ended)finishYouthPilot(E,S,G);else youthResponse(E,S,G);return report;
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
 applyYouthPilot(E,S,G);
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
const leveled=id=>!!law(id)?.levels;
const defaultTerms=id=>id==="academy"?{rate:.08}:id==="homegrown"?{target:.08,fine:.03}:leveled(id)?{level:2}:{};
const amendable=id=>YOUTH_LAWS.has(id)||leveled(id);
const levelOf=(id,terms)=>leveled(id)?([1,2,3].includes(terms?.level)?terms.level:2):2;
const rateOf=(id,terms)=>law(id).rates[levelOf(id,terms)-1];
/* How hard a rule bites, relative to its middle level: scales bloc interest and supporter reaction. */
function intensity(id,terms){
 if(id==="academy")return (validTerms(id,terms).rate)/.08;
 if(id==="homegrown"){const t=validTerms(id,terms);return t.target/.08*t.fine/.03;}
 return leveled(id)?[.6,1,1.4][levelOf(id,terms)-1]:1;
}
function termsLabel(id,terms){
 if(id==="academy")return Math.round(validTerms(id,terms).rate*100)+"% levy";
 if(id==="homegrown"){const t=validTerms(id,terms);return Math.round(t.target*100)+"% target · "+(t.fine*100).toFixed(1).replace(".0","")+"% fine";}
 return leveled(id)?law(id).levels[levelOf(id,terms)-1]:"";
}
function validTerms(id,terms){
 const base=defaultTerms(id),out={...base};
 if(leveled(id))out.level=levelOf(id,terms);
 if(id==="academy"&&[.04,.08,.12].includes(terms?.rate))out.rate=terms.rate;
 if(id==="homegrown"){if([.08,.12,.16].includes(terms?.target))out.target=terms.target;if([.015,.03,.045].includes(terms?.fine))out.fine=terms.fine;}
 return out;
}
function configureMotion(G,field,value){
 const m=G.season.congress?.motion;if(!m||m.repeal||!amendable(m.law))throw Error("No motion to configure");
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
 if(!G.laws.solidarity&&lowerRed.length>=3)out.push({bloc:"league",kind:"adopt",direction:"more",law:"solidarity",title:"Share the television money",reason:lowerRed.length+" clubs in divisions 2–4 are in the red: "+lowerRed.slice(0,3).map(c=>c.name).join(", ")+(lowerRed.length>3?" and "+(lowerRed.length-3)+" more":"")+".",leader:G.blocMap.leader.league});
 if(G.laws.closed)out.push({bloc:"league",kind:"repeal",direction:"less",law:"closed",title:"Reopen the top flight",reason:"No club has been promoted since "+G.laws.closed.since+". The second tier is losing crowds and hope.",leader:G.blocMap.leader.league});
 if(G.laws.extraplace){const l=topLeague(S,G.country),t=E.sortedTable(S,l.id).slice(-4).map(r=>S.clubs[r.id]);if(t.some(c=>G.blocMap.members.strugglers.includes(c.id)))out.push({bloc:"strugglers",kind:"repeal",direction:"less",law:"extraplace",title:"Scrap the extra relegation place",reason:t.map(c=>c.name).join(", ")+" are in the bottom four.",leader:G.blocMap.leader.strugglers});}
 const elite=G.blocMap.members.elite.map(id=>S.clubs[id]),heavy=Object.keys(G.laws).filter(id=>MONEY.has(id)&&!YOUTH_LAWS.has(id)).map(id=>{const net=netMap(plan(E,S,G,id,G.laws[id].deals,1));return {id,paid:sum(elite,c=>Math.max(0,-(net[c.id]||0)))};}).sort((a,b)=>b.paid-a.paid)[0];
 if(heavy&&heavy.paid>0){const burden=heavy.paid/Math.max(1,sum(elite,c=>c.finance.revenue));const lv=leveled(heavy.id)?levelOf(heavy.id,G.laws[heavy.id].terms):0;if(burden>.02||G.blocs.elite.mood<38)out.push(lv>1?{bloc:"elite",kind:"terms",direction:"less",law:heavy.id,terms:{level:lv-1},title:"Cut “"+law(heavy.id).title+"” to "+law(heavy.id).levels[lv-2],reason:"It costs the Elite "+money(heavy.paid)+" a season ("+pct(burden)+" of their revenue). They will live with it at a lower level.",leader:G.blocMap.leader.elite}:{bloc:"elite",kind:"repeal",direction:"less",law:heavy.id,title:"Scrap “"+law(heavy.id).title+"”",reason:"It costs the Elite "+money(heavy.paid)+" a season ("+pct(burden)+" of their revenue).",leader:G.blocMap.leader.elite});}
 // Trend-driven policy questions: each grounded in what the world did this season.
 const t=trendState(E,S,G),full=false,lead=id=>G.blocMap.leader[id];
 if(!G.laws.europe&&!full&&S.week>=27&&t.out.length>=2)out.push({bloc:"elite",kind:"adopt",direction:"more",law:"europe",title:"Reward the clubs that carry us in Europe",reason:t.out.length+" of "+t.ours+" clubs went out in the European league phase ("+t.out.slice(0,2).map(id=>S.clubs[id].name).join(", ")+"). Fewer points mean fewer European places. The Elite want the media money to follow European football.",leader:lead("elite")});
 if(!G.laws.licensing&&!full&&t.red.length>=5&&S.week>=12)out.push({bloc:"middle",kind:"adopt",direction:"more",law:"licensing",title:"Stop clubs spending money they do not have",reason:t.red.length+" clubs in divisions 1–4 are in the red, among them "+t.red.slice().sort((a,b)=>a.finance.cash-b.finance.cash).slice(0,2).map(c=>c.name+" ("+money(c.finance.cash)+")").join(" and ")+". Clubs that balance their books say overspenders buy their results.",leader:lead("middle")});
 const youthLaw=["academy","transferlevy","homegrown"].filter(id=>!G.laws[id]).sort((a,b)=>hash01(S.year+a)-hash01(S.year+b))[0]||null;
 if(youthLaw&&!full&&t.abroad.length>=3){const fee=sum(t.abroad,x=>x.fee),star=t.abroad.slice().sort((a,b)=>b.fee-a.fee)[0];out.push({bloc:"league",kind:"adopt",direction:"more",law:youthLaw,title:"Keep our talent at home",reason:t.abroad.length+" players aged 21 or under have been sold abroad this season for "+money(fee)+", "+star.player+" ("+S.clubs[star.from].name+" to "+S.clubs[star.to].name+") the most expensive. The clubs that train them want youth to pay.",leader:lead("league")});}
 if(!G.laws.balance&&!full&&S.week>=18&&t.lead>=8)out.push({bloc:"strugglers",kind:"adopt",direction:"more",law:"balance",title:"The title race is over before spring",reason:S.clubs[t.leader].name+" lead by "+t.lead+" points after "+S.week+" weeks. Clubs at the bottom say the money gap decides the league before a ball is kicked.",leader:lead("strugglers")});
 if(!G.laws.wagecap&&!full&&t.wage>.72)out.push({bloc:"league",kind:"adopt",direction:"more",law:"wagecap",title:"Wages are eating the game",reason:"Top-flight clubs spend a median "+Math.round(t.wage*100)+"% of revenue on wages. The lower divisions cannot compete for players and want the excess taxed.",leader:lead("league")});
 // Rules in force that the world says are too weak: raise the level.
 const up=(id,bloc,why)=>{const L=G.laws[id];if(!L||!leveled(id))return;const lv=levelOf(id,L.terms);if(lv<3)out.push({bloc,kind:"terms",direction:"more",law:id,terms:{level:lv+1},title:"Raise “"+law(id).title+"” to "+law(id).levels[lv],reason:why,leader:lead(bloc)});};
 if(lowerRed.length>=4)up("solidarity","league",lowerRed.length+" clubs in divisions 2–4 are still in the red with the levy at "+termsLabel("solidarity",G.laws.solidarity?.terms)+".");
 if(t.lead>=10&&S.week>=20)up("balance","strugglers",S.clubs[t.leader].name+" lead by "+t.lead+" points even with the balance fund in place.");
 if(t.red.length>=6)up("licensing","middle",t.red.length+" clubs are still in the red. The licensing line is too soft.");
 if(t.wage>.75)up("wagecap","league","Median top-flight wages are still "+Math.round(t.wage*100)+"% of revenue.");
 // New questions from the state of the pyramid.
 const down=(G.relegatedLast||[]).map(id=>S.clubs[id]).filter(c=>c&&c.country===G.country&&c.tier===2);
 if(!G.laws.parachute&&down.some(c=>c.finance.cash<0))out.push({bloc:"strugglers",kind:"adopt",direction:"more",law:"parachute",title:"Catch the clubs that fall",reason:down.filter(c=>c.finance.cash<0).map(c=>c.name+" ("+money(c.finance.cash)+")").join(", ")+" went down last season and are already in the red. The Strugglers fear they are next.",leader:lead("strugglers")});
 const deep=cs.filter(c=>c.tier>=3&&c.finance.cash<0);
 if(!G.laws.grassroots&&deep.length>=6)out.push({bloc:"league",kind:"adopt",direction:"more",law:"grassroots",title:"Save the clubs in the third division and below",reason:deep.length+" clubs from the third division down are in the red. Their delegates say the television money never reaches them.",leader:lead("league")});
 const spenders=cs.filter(c=>c.tier<=2&&(c.finance.feesOut||0)-(c.finance.feesIn||0)>c.finance.revenue*.4);
 if(!G.laws.spending&&spenders.length>=2)out.push({bloc:"middle",kind:"adopt",direction:"more",law:"spending",title:"Stop the transfer arms race",reason:spenders.slice(0,3).map(c=>c.name).join(", ")+" have spent more than 40% of their revenue net on transfers this season. The Middle cannot keep up.",leader:lead("middle")});
 const nat=G.national?.verdict;
 if(nat&&nat.year>=S.year-1&&nat.score<0){
  const share=nationalSnapshot(E,S,G.country)?.domestic??1;
  if(!G.laws.foreignlimit&&share<.6)out.push({bloc:"league",kind:"adopt",direction:"more",law:"foreignlimit",title:"Give our own players a game",reason:"After "+nat.text+", the Football League points out that only "+Math.round(share*100)+"% of the national squad plays in our own league.",leader:lead("league")});
  else if(!G.laws.coaching)out.push({bloc:"middle",kind:"adopt",direction:"more",law:"coaching",title:"Invest in coaching, not excuses",reason:"After "+nat.text+", the Middle want the federation to fund coach education and academy places.",leader:lead("middle")});
 }
 if(G.laws.priority&&G.national?.tired>=3)out.push({bloc:"elite",kind:G.laws.priority&&levelOf("priority",G.laws.priority.terms)>1?"terms":"repeal",direction:"less",law:"priority",terms:{level:Math.max(1,levelOf("priority",G.laws.priority.terms)-1)},title:"Our players come back exhausted",reason:G.national.tired+" Elite players have returned from national-team duty tired this season. Their clubs pay the wages.",leader:lead("elite")});
 if(G.laws.foreignlimit&&t.out.length>=2)out.push({bloc:"elite",kind:"repeal",direction:"less",law:"foreignlimit",title:"Let us pick our best eleven in Europe",reason:t.out.length+" of our clubs went out early in Europe. The Elite blame the foreign player limit.",leader:lead("elite")});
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
 if(G.agenda?.year===S.year&&S.week-(G.agenda.opened??0)<3)return null;
 const seen=G.season.agendaSeen||[],pending=new Set((G.promises||[]).filter(p=>p.status==="pending").map(p=>p.law));
 const fresh=x=>!seen.includes(x.bloc+":"+x.law)&&!pending.has(x.law);
 // Only material, observed grievances trigger an extraordinary negotiation.
 const youth=youthDemands(E,S,G).filter(x=>G.laws[x.law]&&fresh(x)).find(x=>x.bloc==="elite"||x.bloc==="league"&&G.youthReview?.changed<-.005||x.bloc==="strugglers"&&G.youthReview?.low>=Math.ceil((G.youthReview?.rows?.length||1)*.25));
 const raised=G.raised||(G.raised={}),d=youth||generalDemands(E,S,G).filter(fresh).sort((x,y)=>(raised[x.bloc+":"+x.law]||0)-(raised[y.bloc+":"+y.law]||0))[0];
 if(!d)return null;
 const current=G.laws[d.law]?validTerms(d.law,G.laws[d.law].terms):null;
 const id=S.year+":"+G.season.q+":"+d.bloc+":"+d.law;
 G.season.agendaSeen=[...seen,d.bloc+":"+d.law];raised[d.bloc+":"+d.law]=(raised[d.bloc+":"+d.law]||0)+1;
 escalateFor(S,G,d.law,1,"demand");G.agenda={...d,id,year:S.year,opened:S.week,deadline:Math.min(46,Math.max(S.week+3,CHECKPOINTS[G.season.q]??46)),status:"open",current};
 say(G,S,BLOC_INFO[d.bloc].name+" demand a response before week "+G.agenda.deadline+": "+d.title+".","info");
 return G.agenda;
}
function agendaOptions(E,S,G){
 const a=G.agenda;if(!a||a.status!=="open")return [];
 const current=validTerms(a.law,G.laws[a.law]?.terms);
 const targets=G.blocMap.members[a.bloc].filter(id=>S.clubs[id]&&!S.clubs[id].reserve);
 const amount=Math.round(G.annualDues*.12);
 return [
 {id:"pledge",label:a.kind==="adopt"?"Promise to pass it next summer":a.kind==="repeal"?"Promise to repeal it next summer":"Commit to their amendment next Congress",detail:"A public promise: next summer's Congress must deliver it, using one of your three motions. Break it and they will not forget."+((G.promises||[]).filter(p=>p.status==="pending").length>=2?" You already owe Congress two promises.":""),disabled:!!(G.promises||[]).find(p=>p.status==="pending"&&p.law===a.law)||(G.promises||[]).filter(p=>p.status==="pending").length>=2},
 {id:"extra",label:"Table it now at an extraordinary congress (2 influence)",detail:"Congress meets mid-season for this motion. You still need 60%; a defeat costs extra confidence.",disabled:G.influence<2||S.phase==="summer"||!!G.season.extra||!(a.kind==="adopt"&&!G.laws[a.law]&&!motionOptions(G).find(x=>x.law.id===a.law)?.blocked||a.kind==="repeal"&&G.laws[a.law]||a.kind==="terms"&&G.laws[a.law])},
 {id:"grant",label:"Offer temporary transition support",detail:money(amount)+" from the treasury, distributed to "+(a.bloc==="league"?"the clubs of divisions 2–4":targets.length+" represented clubs")+". Existing law stays.",disabled:amount<=0||G.treasury<amount||!targets.length},
 {id:"reject",label:a.kind==="adopt"?"Refuse: the money stays where it is":"Stand firm",detail:"No cost now. "+BLOC_INFO[a.bloc].name+" lose trust"+(a.kind==="adopt"||a.kind==="repeal"?" and will table their own motion next summer":"")+(opponents(a).length?"; "+opponents(a).map(b=>BLOC_INFO[b].name).join(" and ")+" back you.":".")}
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
 }else if(choice==="extra"){
  callExtra(S,G);if(a.kind==="terms")propose(G,a.law,"amend",a.terms);else propose(G,a.law);G.blocs[a.bloc].mood=clamp(G.blocs[a.bloc].mood+4,0,100);say(G,S,"You table "+BLOC_INFO[a.bloc].name+"' demand at the extraordinary congress.","info");
 }else if(choice==="grant"){
  const amount=Math.round(G.annualDues*.12),targets=G.blocMap.members[a.bloc].filter(id=>S.clubs[id]&&!S.clubs[id].reserve);
  payFromTreasury(S,G,amount,a.bloc==="league"?pyramidWeights(S,G.country).filter(x=>S.clubs[x.id].tier<=4):targets.map(id=>({id,w:1})));
  G.blocs[a.bloc].mood=clamp(G.blocs[a.bloc].mood+3,0,100);
  say(G,S,"Transition support: "+money(amount)+" paid to "+(a.bloc==="league"?"the clubs of divisions 2–4":targets.length+" clubs")+"; the law remains unchanged.","info");
 }else{const allies=opponents(a);G.blocs[a.bloc].mood=clamp(G.blocs[a.bloc].mood-8,0,100);for(const b of allies)G.blocs[b].mood=clamp(G.blocs[b].mood+4,0,100);if(allies.length)G.confidence=clamp(G.confidence+2,0,100);say(G,S,"You turn down "+BLOC_INFO[a.bloc].name+"."+(allies.length?" "+allies.map(b=>BLOC_INFO[b].name).join(" and ")+" applaud your firmness.":""),allies.length?"info":"bad");}
 if(choice==="reject")tableBlocMotion(S,G,a);
 a.status="answered";a.choice=choice;
 (G.agendaHistory||(G.agendaHistory=[])).unshift({...a});
}
function expireAgenda(S,G){
 const a=G.agenda;if(!a||a.status!=="open"||a.year!==S.year||S.week<a.deadline)return;
 a.status="expired";G.blocs[a.bloc].mood=clamp(G.blocs[a.bloc].mood-8,0,100);G.confidence=clamp(G.confidence-2,0,100);
 tableBlocMotion(S,G,a);(G.agendaHistory||(G.agendaHistory=[])).unshift({...a});say(G,S,"Deadline missed: "+BLOC_INFO[a.bloc].name+" feel ignored and withdraw their cooperation.","bad");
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
 {id:"fans",name:"Supporters",about:"How full the top-flight grounds are."},
 {id:"national",name:"National team",about:"How strong the national team's best eleven is, against the other football nations."}
];
const BIG6=["ENG","NLD","ESP","FRA","DEU","ITA"];
/* Expected direction of each law per pillar, shown before the vote. */
const LAW_EFFECTS={solidarity:{finance:1,europe:-1},balance:{competition:1,europe:-1},academy:{talent:1,finance:1},wagecap:{finance:1,competition:1,europe:-1},homegrown:{talent:1,europe:-1},extraplace:{competition:1,fans:1,finance:-1},closed:{finance:1,competition:-1,fans:-2},europe:{europe:1,competition:-1},licensing:{finance:1},parachute:{finance:1,competition:-1},grassroots:{finance:1,fans:1},transferlevy:{talent:1,finance:1},protected:{competition:-1,fans:-1},spending:{finance:1,competition:1,europe:-1},foreignlimit:{national:1,talent:1,europe:-1},coaching:{national:1,talent:1},priority:{national:1,europe:-1},ticketcap:{fans:1,finance:-1},fanseat:{fans:1}};
function pillarRaw(E,S,country){
 const cs=scope(S,country),top=cs.filter(c=>c.tier===1),low=cs.filter(c=>c.tier>=2&&c.tier<=4),st=top.map(c=>E.strength(c));
 const mins=sum(top,c=>c.commissionerMinutes?.total||0);
 const squad=top.map(c=>c.players.slice().sort((a,b)=>b.rating-a.rating).slice(0,18)).flat();
 const talent=mins>0?sum(top,c=>c.commissionerMinutes?.youth||0)/mins:squad.filter(p=>p.age!=null&&p.age<=21).length/Math.max(1,squad.length);
 const europe=sum(Object.values(S.europe?.competitions||{}),e=>e.ids.filter(id=>S.clubs[id]?.country===country).length);
 const occ=c=>c.fans?.seatsOffered?c.fans.attendance/c.fans.seatsOffered:Math.min(1,(c.supporters||0)/Math.max(1,c.capacity||1));
 return {competition:Math.max(...st)-Math.min(...st),finance:median(low.map(c=>c.finance.cash/Math.max(1,c.finance.revenue))),talent,europe,fans:median(top.map(occ)),national:nationalSnapshot(E,S,country)?.top11??null};
}
function pillarFormat(id,v){if(v==null)return "—";return id==="competition"?v.toFixed(1)+" gap":id==="finance"?Math.round(v*100)+"% cash buffer":id==="talent"?(v*100).toFixed(1)+"% under-21":id==="europe"?v+" club"+(v===1?"":"s")+" in Europe":id==="national"?v.toFixed(1)+" best-XI rating":Math.round(v*100)+"% full";}
/* Change in "good" units (1 ≈ a clear, noticeable improvement). */
function pillarGood(id,now,start){if(now==null||start==null)return null;return id==="competition"?(start-now)*.6:id==="finance"?(now-start)*10:id==="talent"?(now-start)*100*.6:id==="europe"?(now-start)*.7:id==="national"?(now-start)*.8:(now-start)*100*.15;}
function pillarStatus(g){return g==null?"unmeasured":g>=.3?"improved":g<=-.3?"declined":"flat";}
function briefing(E,S,country){
 const raw=Object.fromEntries(BIG6.filter(k=>topLeague(S,k)).map(k=>[k,pillarRaw(E,S,k)]));
 const cs=scope(S,country),top=cs.filter(c=>c.tier===1),t2=cs.filter(c=>c.tier===2),me=raw[country];
 const cliff=k=>{const a=scope(S,k);return median(a.filter(c=>c.tier===2).map(c=>c.finance.revenue))/Math.max(1,median(a.filter(c=>c.tier===1).map(c=>c.finance.revenue)));};
 const better={competition:(a,b)=>a-b,finance:(a,b)=>b-a,talent:(a,b)=>b-a,europe:(a,b)=>b-a,fans:(a,b)=>b-a,national:(a,b)=>(b??0)-(a??0)};
 const ranks={},orders={};for(const p of PILLARS){const order=Object.keys(raw).sort((a,b)=>better[p.id](raw[a][p.id],raw[b][p.id])||(p.id==="finance"?cliff(b)-cliff(a):0)||a.localeCompare(b));ranks[p.id]=order.indexOf(country)+1;orders[p.id]=order.map(k=>({code:k,value:raw[k][p.id]}));}
 const byStr=top.slice().sort((a,b)=>E.strength(b)-E.strength(a)),squadU21=c=>c.players.slice().sort((a,b)=>b.rating-a.rating).slice(0,18).filter(p=>p.age!=null&&p.age<=21).length;
 const noYouth=top.filter(c=>!squadU21(c)),occ=c=>Math.min(1,(c.supporters||0)/Math.max(1,c.capacity||1)),empty=top.slice().sort((a,b)=>occ(a)-occ(b))[0];
 const lines={
  competition:byStr[0].name+" and "+byStr.at(-1).name+" are "+me.competition.toFixed(1)+" rating points apart.",
  finance:"Clubs in divisions 2–4 hold cash worth "+Math.round(me.finance*100)+"% of a year's revenue, and a second-tier club earns "+Math.round(cliff(country)*100)+"% of what a top-flight club earns.",
  talent:noYouth.length+" of "+top.length+" top-flight clubs have no under-21 player among their best eighteen.",
  europe:me.europe+" club"+(me.europe===1?"":"s")+" from "+COUNTRIES[country]+" in European competition this season.",
  fans:empty.name+" fill only "+Math.round(occ(empty)*100)+"% of their ground; the league average is "+Math.round(me.fans*100)+"%.",
  national:(()=>{const n=nationalSnapshot(E,S,country);return n?"The national team's best eleven averages "+n.top11.toFixed(1)+", #"+n.rank+" of "+n.of+" nations; "+n.squad.filter(p=>p.abroad).length+" of "+n.squad.length+" squad players play abroad.":"No national squad could be selected.";})()
 };
 const weakest=PILLARS.map(p=>p.id).sort((a,b)=>ranks[b]-ranks[a]||a.localeCompare(b)).slice(0,2);
 return {ranks,orders,of:Object.keys(raw).length,weakest,lines,raw:me};
}
/* The value a pillar must reach to count as "improved" (pillarGood ≥ 0.3). */
function pillarTarget(id,start){if(start==null)return null;return id==="competition"?start-.5:id==="finance"?start+.03:id==="talent"?start+.005:id==="europe"?start+1:id==="national"?start+.4:start+.02;}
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
 const rate=leveled(lawId)?rateOf(lawId,terms):0;
 if(lawId==="solidarity"){donors=top.map(c=>({id:c.id,amount:charge(c,(c.finance.media||0)*rate)}));weights=pyramidWeights(S,G.country);}
 else if(lawId==="balance"){const r=top.slice().sort((a,b)=>b.finance.cash-a.finance.cash||a.id.localeCompare(b.id)),h=Math.floor(r.length/2);donors=r.slice(0,h).map(c=>({id:c.id,amount:charge(c,(c.finance.media||0)*rate)}));weights=r.slice(h).map(c=>({id:c.id,w:1}));}
 else if(lawId==="academy"){donors=top.map(c=>({id:c.id,amount:charge(c,(c.finance.media||0)*(terms.rate??.08))}));weights=youthWeights(S,G.country,period===1);}
 else if(lawId==="wagecap"){donors=cs.filter(c=>c.tier<=2).map(c=>({id:c.id,amount:charge(c,Math.max(0,E.payroll(c)*52-c.finance.revenue*rate)*.2)})).filter(x=>x.amount>0);weights=pyramidWeights(S,G.country);}
 else if(lawId==="homegrown"){donors=top.filter(c=>{const all=c.commissionerMinutes?.total||0;return all>0&&(c.commissionerMinutes?.youth||0)/all<(terms.target??.08);}).map(c=>({id:c.id,amount:charge(c,c.finance.revenue*(terms.fine??.03))}));weights=youthWeights(S,G.country,period===1);}
 else if(lawId==="europe"){const eu=new Set(Object.values(S.europe?.competitions||{}).flatMap(e=>e.ids).filter(id=>S.clubs[id]?.country===G.country));donors=top.filter(c=>!eu.has(c.id)).map(c=>({id:c.id,amount:charge(c,(c.finance.media||0)*rate)}));weights=[...eu].map(id=>({id,w:1}));}
 else if(lawId==="parachute"){const down=(G.relegatedLast||[]).filter(id=>S.clubs[id]&&S.clubs[id].country===G.country&&S.clubs[id].tier>1);donors=top.map(c=>({id:c.id,amount:charge(c,(c.finance.media||0)*rate)}));weights=down.map(id=>({id,w:1}));}
 else if(lawId==="grassroots"){donors=top.map(c=>({id:c.id,amount:charge(c,(c.finance.media||0)*rate)}));weights=cs.filter(c=>c.tier>=3).map(c=>({id:c.id,w:1}));}
 else if(lawId==="spending"){donors=cs.filter(c=>c.tier<=2).map(c=>({id:c.id,amount:Math.max(0,Math.min(Math.round(Math.max(0,(c.finance.feesOut||0)-(c.finance.feesIn||0)-c.finance.revenue*rate)*.25*(period===1?1:.25)),Math.floor(Math.max(0,c.finance.cash)*.25)))})).filter(x=>x.amount>0);weights=pyramidWeights(S,G.country);}
 else if(lawId==="transferlevy"){
  // Sales abroad: in a forecast the last twelve months, at a review only sales not yet levied.
  const sales=levySales(S,G,period===1);
  const by={};for(const t of sales)by[t.from]=(by[t.from]||0)+t.fee*rate;
  donors=Object.entries(by).map(([id,x])=>({id,amount:Math.max(0,Math.min(Math.round(x),Math.floor(Math.max(0,S.clubs[id].finance.cash)*.25)))})).filter(x=>x.amount>0);
  weights=youthWeights(S,G.country,period===1);
 }
 else return {levies:[],grants:[],pool:0};
 if(!weights.length)return {levies:[],grants:[],pool:0};
 const pool=sum(donors,x=>x.amount);
 return {levies:donors,grants:pool?distribute(pool,weights):[],pool};
}
function levySales(S,G,forecast){return (S.transferLog||[]).filter(t=>t.fee>0&&S.clubs[t.from]?.country===G.country&&S.clubs[t.to]&&S.clubs[t.to].country!==G.country&&(forecast?(t.year===S.year||t.year===S.year-1&&t.week>=S.week):!t.fedLevy&&t.year>=(G.laws.transferlevy?.since??S.year)));}
function netMap(p){const net={};for(const x of p.levies)net[x.id]=(net[x.id]||0)-x.amount;for(const x of p.grants)net[x.id]=(net[x.id]||0)+x.amount;return net;}
function dues(S,G){return Math.round(sum(scope(S,G.country).filter(c=>c.tier===1),c=>(c.finance.media||0)*.01));}
function grassrootsCost(G){return Math.round(G.annualDues*.15);}
function parachuteCost(G){return Math.round(G.annualDues*.25);}


/* Chronicle only: club-level political memory. Money is measured, priorities are explicit
   model assumptions, not inferred real-world statements. No mood or cash is fabricated. */
function politicalMemory(G){return G.chroniclePolitics||(G.chroniclePolitics={clubs:{},reviews:[],ballots:[]});}
function politicalClub(E,S,G,c){const m=G.chroniclePolitics?.clubs?.[c.id],rev=Math.max(1,c.finance.revenue),ratio=c.finance.cash/rev,total=c.commissionerMinutes?.total||0,share=total?(c.commissionerMinutes?.youth||0)/total:null;
 const table=c.tier===1?E.sortedTable(S,c.league):[],rank=table.findIndex(x=>x.id===c.id)+1,zone=rank>0&&rank>Math.max(1,table.length-3)&&S.week>=8;
 return {id:c.id,name:c.name,net:m?.net||0,recent:m?.recent||0,ratio,share,rank,zone,priority:ratio<0?"solvency":zone?"survival":share!=null&&share>=.12?"youth":c.tier>=2?"pyramid":"competition",rev};}
function politicalAdjustment(E,S,G,motion,bloc,clubId){
 const ids=bloc==="league"?G.blocMap.members.league:[clubId],cs=ids.map(id=>S.clubs[id]).filter(Boolean);if(!cs.length)return {value:0,reasons:[]};
 const L=law(motion.law),sign=motion.repeal?-1:1,active=G.laws[motion.law],deals=motion.deals||[];
 const future=MONEY.has(motion.law)?netMap(plan(E,S,G,motion.law,deals,1,motion.terms)):{},past=active&&MONEY.has(motion.law)?netMap(plan(E,S,G,motion.law,active.deals,1,active.terms)):{};
 let total=0,weight=0;const reasons=[];
 for(const c of cs){const x=politicalClub(E,S,G,c),rev=x.rev,delta=motion.repeal?-(past[c.id]||0):(future[c.id]||0)-(past[c.id]||0);let value=0;const why=[];
 // Recent direct receipts or charges affect willingness to back the same federation on a new financial measure.
 const memory=clamp(x.recent/Math.max(1,rev)*100*.75,-2.5,2.5);
 if(MONEY.has(motion.law)&&Math.abs(memory)>=.15){value+=memory;why.push((x.recent>0?"Recent federation net receipts ":"Recent federation net charges ")+money(Math.abs(x.recent)));}
 if(x.priority==="solvency"&&delta!==0){const v=clamp(delta/rev*100*.6,-2,2);value+=v;if(Math.abs(v)>=.15)why.push("Negative cash balance makes "+(delta>0?"additional funding especially valuable":"another charge harder to accept"));}
 if(x.zone&&["extraplace","protected","closed"].includes(motion.law)){value+=sign*(motion.law==="extraplace"?-2:2);why.push("Current relegation-zone position");}
 if(x.share!=null&&YOUTH_LAWS.has(motion.law)){const gap=x.share-(motion.terms?.target??.08);const v=sign*clamp(gap*10,-1.5,1.5);value+=v;if(Math.abs(v)>=.15)why.push(Math.round(x.share*100)+"% current U21 league minutes");}
 const w=bloc==="league"?rev:1;total+=clamp(value,-4,4)*w;weight+=w;if(why.length)reasons.push({id:c.id,name:c.name,value,why});
 }
 return {value:clamp(total/Math.max(1,weight),-4,4),reasons:reasons.sort((a,b)=>Math.abs(b.value)-Math.abs(a.value)).slice(0,3)};
}
function recordPoliticalQuarter(E,S,G,flows){const m=politicalMemory(G),key=S.year+":"+G.season.q;if(m.reviews.some(r=>r.key===key))return null;const nets={},byLaw={};
 for(const [id,f] of Object.entries(flows||{})){const n=netMap(f);byLaw[id]=n;for(const [cid,v] of Object.entries(n))nets[cid]=(nets[cid]||0)+v;}
 const changes=[];for(const c of scope(S,G.country)){const x=politicalClub(E,S,G,c),prev=m.clubs[c.id]||{net:0,recent:0,priority:x.priority};const net=nets[c.id]||0,recent=Math.round(prev.recent*.7+net);m.clubs[c.id]={net:prev.net+net,recent,last:net,priority:x.priority,year:S.year,week:S.week};if(prev.priority!==x.priority)changes.push({id:c.id,name:c.name,from:prev.priority,to:x.priority,cash:c.finance.cash,rank:x.rank,share:x.share});}
 const report={key,year:S.year,week:S.week,nets,byLaw,changes};m.reviews.push(report);if(m.reviews.length>24)m.reviews.shift();return report;}
function rememberPoliticalVote(G,result){const m=politicalMemory(G);m.ballots.push({year:G.season.year,law:result.law,passed:result.passed,terms:{...result.terms},deals:[...(result.deals||[])],repeal:result.repeal,rows:result.ballots.map(r=>({id:r.id,name:r.name,yes:r.yes,value:r.value}))});if(m.ballots.length>40)m.ballots.shift();}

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
 const lean=YOUTH_LAWS.has(motion.law)?(motion.amend?0:sign*L.interest[bloc]):motion.amend?L.interest[bloc]*(intensity(motion.law,motion.terms)-intensity(motion.law,G.laws[motion.law].terms)):sign*L.interest[bloc]*intensity(motion.law,motion.terms);
 let v=sign*financial+lean+(G.blocs[bloc].mood-50)/8+youthPosition(E,S,G,motion,bloc,clubId)+groundwork(G,motion);
 if(deals.includes(deal.id))v+=deal.bonus;
 const p=politicalAdjustment(E,S,G,motion,bloc,clubId);v+=p.value;return {value:v,redline:false,politics:p};
}
/* Groundwork done during the season: a drafted bill and a public case made for its pillar. */
function groundwork(G,motion){
 if(!motion.player)return 0;
 const draft=motion.repeal?0:Math.min(3,G.drafts?.[motion.law]||0)*.5;
 const sign=motion.repeal?-1:1,fx=LAW_EFFECTS[motion.law]||{},fr=G.season.framing||{};
 const frame=sum(Object.keys(fr),p=>Math.min(3,fr[p])*.35*Math.sign(fx[p]||0)*sign);
 return draft+frame;
}
function noise(G,motion,id){return (hash01(G.country+G.season.year+motion.law+(motion.repeal?"r":"")+id)-.5)*4;}
function forecast(E,S,G,motion){
 const rows=[];
 for(const b of ["elite","middle","strugglers"])for(const id of G.blocMap.members[b]){const s=score(E,S,G,motion,b,id);rows.push({id,name:S.clubs[id].name,bloc:b,votes:1,value:s.value,redline:s.redline,politics:s.politics||null,stance:s.value>=2?"support":s.value<-2?"oppose":"undecided"});}
 const ls=score(E,S,G,motion,"league","league");
 rows.push({id:"league",name:"Football League delegates",bloc:"league",votes:G.blocMap.leagueVotes,value:ls.value,redline:ls.redline,politics:ls.politics||null,stance:ls.value>=2?"support":ls.value<-2?"oppose":"undecided"});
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
 const G={v:7,desk:[],blocMotions:[],drafts:{},cool:{},country,goal,platform,started:true,influence:5,confidence:60,fans:55,treasury:0,blocs:{},laws:{},news:[],history:[],mandate:1,seasonsDone:0,crisis:null,ended:null,revealed:{},withhold:null,base:snapshot(E,S,country)};
 for(const b of BLOCS)G.blocs[b]={mood:50};
 G.blocMap=assignBlocs(E,S,country);G.annualDues=dues(S,G);G.treasury=Math.round(G.annualDues*1.2);
 G.season=freshSeason(S);
 G.national={coach:{...makeCoach(G,"incumbent",true),since:S.year-1},staff:1,results:[],seen:{},done:{},tournaments:[],tired:0,camp:null,verdict:null};applyRuleHooks(E,S,G);
 say(G,S,"You take office as president of the "+COUNTRIES[country]+" football federation. Congress meets before the first ball is kicked.","info");
 return G;
}
function freshSeason(S){return {year:S.year,q:0,moved:{},ledger:{},framing:{},external:0,congress:null,bailed:[],coefStart:null,scanned:-1,stop:0,acted:-1};}
function say(G,S,text,tone="info"){text=text.replace(/\.\.(?=\s|$)/g,".");G.news.unshift({year:S.year,week:S.week,text,tone});G.news=G.news.slice(0,120);}
function congressOpen(S,G){return !G.ended&&!G.crisis&&(S.phase==="summer"&&G.season.q===0&&!G.season.extra&&!G.season.congress?.voted||G.season.extra==="open"&&!G.season.congress?.voted);}
function motionOptions(G){
 const active=Object.keys(G.laws),promo=active.find(id=>law(id).group==="promotion"),done=(G.season.congress?.results||[]).map(r=>r.law);
 return LAWS.map(L=>({law:L,repeal:!!G.laws[L.id],amendable:!!G.laws[L.id]&&amendable(L.id),blocked:done.includes(L.id)?"Congress has already voted on this rule this year.":G.laws[L.id]?null:promo&&L.group==="promotion"?"Only one competition format can stand at a time. Repeal “"+law(promo).title+"” first.":null}));
}
function propose(G,lawId,mode="default",terms=null){const option=motionOptions(G).find(x=>x.law.id===lawId);if(!option||option.blocked)throw Error(option?.blocked||"Unknown law");if(mode==="amend"&&(!G.laws[lawId]||!amendable(lawId)))throw Error("Cannot amend this law");if(!G.season.congress)G.season.congress={};const c=G.season.congress;if(c.voted)throw Error("Congress has closed");if((c.results||[]).length>=motionLimit(G))throw Error("No motions left at this congress");refundDeals(G);const amend=mode==="amend",existing=G.laws[lawId];c.motion={law:lawId,repeal:!!existing&&!amend,amend,player:true,deals:amend?existing.deals.slice():[],paidDeals:[],terms:validTerms(lawId,terms||existing?.terms)};return c.motion;}
function motionLimit(G){return G.season.extra==="open"?1:3;}
function motionsLeft(G){return Math.max(0,motionLimit(G)-(G.season.congress?.results||[]).length);}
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
 const f=forecast(E,S,G,m);let yes=0;const ballots=f.rows.map(r=>{const y=!r.redline&&r.value+noise(G,m,r.id)>=0;if(y)yes+=r.votes;return {...r,yes:y};});
 const passed=yes>=f.needed,L=law(m.law);
 c.result={extra:G.season.extra==="open",law:m.law,repeal:m.repeal,amend:m.amend,terms:m.terms,deals:m.deals,yes,total:f.total,needed:f.needed,passed,ballots};
 (c.results||(c.results=[])).push(c.result);if(G.drafts)delete G.drafts[m.law];
 if(passed){
  if(m.repeal){delete G.laws[m.law];say(G,S,"Congress repeals "+L.title+" ("+yes+"–"+(f.total-yes)+").","good");}
  else{G.laws[m.law]={since:m.amend?G.laws[m.law].since:S.year,deals:m.deals.slice(),terms:validTerms(m.law,m.terms)};if(m.deals.includes("seat")&&!G.executiveSeats){G.executiveSeats=Object.fromEntries(G.blocMap.members.middle.slice(0,2).map(id=>[id,S.year]));}say(G,S,(m.amend?"Congress amends ":"Congress adopts ")+L.title+(leveled(m.law)?" at "+termsLabel(m.law,m.terms):"")+" ("+yes+"–"+(f.total-yes)+")"+(m.deals.length?" after a deal with "+m.deals.map(d=>BLOC_INFO[BLOCS.find(b=>DEALS[b].id===d)].name).join(" and "):"")+".","good");}
  G.confidence=clamp(G.confidence+4,0,100);G.influence=Math.min(6,G.influence+1);
 }else{
  // Each further defeat in the same congress hurts more: a president who keeps losing looks weak.
  const lost=(c.results||[]).filter(r=>!r.passed).length;
  say(G,S,"Defeat at Congress: "+L.title+(m.repeal?" repeal":"")+" falls with "+yes+" of "+f.needed+" votes needed.","bad");
  G.confidence=clamp(G.confidence-(2+lost*2),0,100);
 }
 for(const b of BLOCS){const r=ballots.filter(x=>x.bloc===b);if(!r.length)continue;const won=r.filter(x=>x.yes).length/r.length>=.5;G.blocs[b].mood=clamp(G.blocs[b].mood+(won===passed?3:-4),0,100);}
 if(passed&&G.rival&&!G.rival.done&&G.rival.manifesto.law===m.law&&((G.rival.manifesto.kind==="repeal")===!!m.repeal)){G.rival.done=true;G.rival.appeal=Math.max(0,G.rival.appeal-1);say(G,S,"You take the wind out of "+G.rival.name+"'s sails: their flagship promise is now your law.","good");}
 c.motion=null;if(G.season.extra==="open"){c.voted=true;G.season.extra="done";if(!passed)G.confidence=clamp(G.confidence-5,0,100);}else if(c.results.length>=motionLimit(G))closeCongress(E,S,G);
 applyRuleHooks(E,S,G);youthResponse(E,S,G);rememberPoliticalVote(G,c.result);return c.result;
}
/* The summer congress closes: promises fall due and the blocs' own motions are voted. */
function closeCongress(E,S,G){const c=G.season.congress||(G.season.congress={});c.voted=true;settlePromises(S,G);if(E)voteBlocMotions(E,S,G);if(E)applyRuleHooks(E,S,G);say(G,S,(c.results||[]).length?"Congress closes after "+c.results.length+" motion"+(c.results.length>1?"s":"")+" from the president.":"You table no motion this year. Congress adjourns early.","info");}
function skipCongress(S,G,E){withdraw(G);if(G.season.extra==="open"){G.season.extra="done";const c=G.season.congress||(G.season.congress={});c.voted=true;if(!c.results?.length){c.skipped=true;say(G,S,"The extraordinary congress closes without a vote.","info");}return;}const c=G.season.congress||(G.season.congress={});if(!c.results?.length)c.skipped=true;closeCongress(E,S,G);}

/* ---------- Season checkpoints ---------- */
function nextCheckpoint(G){return CHECKPOINTS[G.season.q];}
function settleLaw(E,S,G,lawId){
 const L=G.laws[lawId],p=plan(E,S,G,lawId,L.deals,.25);
 if(lawId==="transferlevy")for(const t of levySales(S,G,false))t.fedLevy=true;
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
 const tv=payTv(S,G);G.season.tvPaid=(G.season.tvPaid||0)+tv;G.season.external=(G.season.external||0)+tv;enforceLicensing(S,G);payNational(S,G);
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
 G.season.lastFlows=flows;recordPoliticalQuarter(E,S,G,flows);youthReview(E,S,G);youthResponse(E,S,G);
 for(const b of BLOCS){
  const ids=G.blocMap.members[b],rev=sum(ids,id=>S.clubs[id].finance.revenue)/4,net=sum(ids,id=>G.season.ledger[id]||0)-blocNet0[b];
  let target=50+clamp(net/Math.max(1,rev)*100*2,-15,15);
  for(const [id,L] of Object.entries(G.laws)){target+=law(id).interest[b]*3*intensity(id,L.terms);const d=DEALS[b];if(L.deals.includes(d.id))target+=d.bonus*2;}
  G.blocs[b].mood=clamp(G.blocs[b].mood+(target-G.blocs[b].mood)*.3,0,100);
 }
 let fanTarget=55+sum(Object.keys(G.laws),id=>law(id).fans*intensity(id,G.laws[id].terms))+nationalMood(G)+(tvActive(S,G)&&S.year>=G.tv.from?G.tv.fans:0);if(table.length>1&&table[0].pts-table[1].pts<=3)fanTarget+=4;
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
 if(!G.ended&&!G.crisis){G.crisis=pickCrisis(E,S,G);if(G.crisis){const t={collapse:"solidarity",protest:"ticketcap",breakaway:"europe"}[G.crisis.type];escalateFor(S,G,t,2,"crisis");}}
 scanDossiers(E,S,G,true);
 if(!G.ended)deskStop(E,S,G);
}

function eligiblePromotion(c){return !c.reserve&&!/^Jong\s/i.test(c.name)&&!/(?:\bB\b|\bII\b|reserve|reserves|U23|U-23|Next Gen|Castilla)\s*(?:FC|CF|F\.C\.|C\.F\.)?$/i.test(c.name||c.id);}
/* Edit S.history[0].movements (built by the engine's finish()) before nextSeason applies them. */
function applyPromotionLaws(E,S,G){
 const h=S.history[0];if(!h||h.year!==S.year)return null;
 const top=topLeague(S,G.country),idx=h.movements.findIndex(m=>m.country===G.country&&(m.tier===1||m.tier==null));if(idx<0)return null;
 const m=h.movements[idx],orig={promoted:m.promoted.slice(),relegated:m.relegated.slice()};
 if(G.laws.closed){h.movements.splice(idx,1);return {kind:"closed",saved:orig.relegated,denied:orig.promoted};}
 if(G.laws.protected){
  if(m.relegated.length<1||m.promoted.length<1)return null;
  const t1=h.leagues.find(l=>l.id===top.id).table.map(r=>r.id),saved=m.relegated.slice().sort((a,b)=>t1.indexOf(a)-t1.indexOf(b))[0],denied=m.promoted.at(-1);
  m.relegated=m.relegated.filter(id=>id!==saved);m.promoted=m.promoted.filter(id=>id!==denied);
  if(m.moves)m.moves=m.moves.filter(x=>x.id!==saved&&x.id!==denied);
  return {kind:"protected",saved:[saved],denied:[denied]};
 }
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
 if(promo?.kind==="protected")say(G,S,"Relegation protection: "+S.clubs[promo.saved[0]].name+" stay up; "+S.clubs[promo.denied[0]].name+" are denied promotion.","info");
 if(promo?.kind==="extra")say(G,S,"Extra promotion place: "+S.clubs[promo.up].name+" go up; "+S.clubs[promo.down].name+" go down with them.","good");
 if(promo?.kind==="closed"&&promo.denied.length){G.blocs.league.mood=clamp(G.blocs.league.mood-8,0,100);G.fans=clamp(G.fans-6,0,100);}
 const mv=h?.movements.find(m=>m.country===G.country&&(m.tier===1||m.tier==null));
 const relegated=mv?mv.relegated:[];G.relegatedLast=relegated.slice();
 if(relegated.length)for(const [id,L] of Object.entries(G.laws))if(L.deals.includes("parachute")){const need=parachuteCost(G)*relegated.length;if(G.treasury<need)brokenPromise(S,G,"strugglers","parachute payments");else{for(const r of relegated)payFromTreasury(S,G,parachuteCost(G),[{id:r,w:1}]);say(G,S,"Parachute payments of "+money(parachuteCost(G))+" each to "+relegated.map(r=>S.clubs[r].name).join(", ")+".","info");}}
 const coef=snapshot(E,S,G.country).coefRank;
 const lastRank=G.history.length?G.history[0].after.coefRank:G.base.coefRank;
 const eliteCost=sum(G.blocMap.members.elite,id=>Math.min(0,G.season.ledger[id]||0));
 if(coef){
  if(lastRank&&coef>lastRank&&eliteCost<0){G.blocs.elite.mood=clamp(G.blocs.elite.mood-6,0,100);say(G,S,COUNTRIES[G.country]+" slip to #"+coef+" in the European coefficient. "+quote(G,S,"elite","europe"),"bad");}
  else say(G,S,COUNTRIES[G.country]+" rank #"+coef+" in the European coefficient"+(lastRank&&coef<lastRank?", up from #"+lastRank:"")+".",lastRank&&coef<lastRank?"good":"info");
 }
 const after=snapshot(E,S,G.country);
 G.history.unshift({year:S.year,champion:after.champion,after,grassroots:Object.values(G.laws).some(L=>L.deals.includes("grassroots")),youth:G.youthReview?{...G.youthReview}:null,youthLedger:{...G.season.youthLedger},laws:Object.keys(G.laws),levels:Object.fromEntries(Object.entries(G.laws).map(([k,L])=>[k,termsLabel(k,L.terms)])),dossiers:dossierRecord(G,S.year),nationalAct:!!(G.national&&(G.national.staff>=2||G.national.hired>=S.year-2)),national:G.national?.verdict?.year>=S.year-1?{...G.national.verdict}:null,moved:{...G.season.moved},promo,relegated:relegated.map(id=>S.clubs[id].name),confidence:Math.round(G.confidence)});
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
 const rows=G.platform.map(id=>{const g=pillarGood(id,end[id],start[id]),acted=term.some(x=>x.laws.some(l=>(LAW_EFFECTS[l]?.[id]||0)>0))||(id==="finance"&&term.some(x=>x.grassroots))||(id==="national"&&term.some(x=>x.nationalAct));return {id,name:PILLARS.find(p=>p.id===id).name,start:start[id],end:end[id],good:g,status:pillarStatus(g),acted};});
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
 const nat=G.national?.verdict&&G.national.verdict.year>=S.year-2?clamp(G.national.verdict.score*.4,-1.2,1.2):0;
 // Your record on the problems of the mandate: solved, failed, and those still on the desk without an answer.
 const rec=dossierRecord(G,S.year-2),idle=openDossiers(G).filter(d=>!routeTaken(G,d).length&&d.openedAt<absWeek(S)-20).length,dos=clamp((rec.solved-rec.failed*1.5-idle*.75-(rec.solved?0:2))*.4,-2,1.5);
 const rows=[],career=G.career||{},standing=(G.confidence-50)/10+(salt.startsWith("election")?mandateReview(G).score+nat+dos:0);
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

/* ---------- The season between congresses ----------
   The game stops at fixed weeks. The commissions execute the rules on their own (licensing points,
   levies); the president's desk only holds decisions that belong to the president: the TV contract
   once per mandate, and an extraordinary congress when a policy question cannot wait for summer.
   Policy questions themselves arrive as bloc demands (politicalAgenda), grounded in trends. */
const STOPS=[6,12,18,24,30,35,40,46];
function nextStop(S){return STOPS.find(x=>x>S.week)??46;}
function deskOpen(G){return (G.desk||[]).length>0;}
function tvActive(S,G){return G.tv&&G.tv.until>S.year?G.tv:null;}
function openCase(S,G,c){
 G.desk=G.desk||[];c.id=S.year+":"+S.week+":"+c.type;if(G.desk.some(x=>x.id===c.id))return false;
 c.opened=S.week;c.deadline=STOPS.filter(x=>x>S.week)[1]??46;c.year=S.year;G.desk.push(c);
 say(G,S,"On your desk: "+caseTitle(S,c)+".","info");return true;
}
function caseTitle(S,c){return {tv:"The television contract "+(S.year+1)+"–"+(S.year+3)+" is up for negotiation"}[c.type]||c.type;}
/* Trends the blocs argue from, measured at every stop. */
function trendState(E,S,G){
 const cs=scope(S,G.country),l=topLeague(S,G.country),table=l?E.sortedTable(S,l.id):[],top=cs.filter(c=>c.tier===1);
 const abroad=(S.transferLog||[]).filter(t=>t.year===S.year&&S.clubs[t.from]?.country===G.country&&S.clubs[t.to]&&S.clubs[t.to].country!==G.country&&t.age!=null&&t.age<=21);
 const comps=Object.values(S.europe?.competitions||{}),ours=comps.flatMap(e=>e.ids.filter(id=>S.clubs[id]?.country===G.country).map(id=>({id,e})));
 const alive=S.week>=27?ours.filter(({id,e})=>{const t=S.tables[e.id]?E.sortedTable(S,e.id).map(r=>r.id):[];return t.indexOf(id)>=0&&t.indexOf(id)<24;}):ours;
 const wage=median(top.map(c=>E.payroll(c)*52/Math.max(1,c.finance.revenue)));
 return {red:cs.filter(c=>c.tier<=4&&c.finance.cash<0),abroad,ours:ours.length,alive:alive.length,out:ours.filter(x=>!alive.includes(x)).map(x=>x.id),lead:table.length>1?table[0].pts-table[1].pts:0,leader:table[0]?.id,wage,week:S.week};
}
function deskStop(E,S,G){
 if(G.ended)return 0;G.season.stop=(G.season.stop||0)+1;
 for(const c of (G.desk||[]).slice())if(c.deadline<=S.week||c.year!==S.year)resolveCase(E,S,G,c.id,caseView(E,S,G,c).auto,true);
 const t=trendState(E,S,G),prev=G.trend||{};G.trend={red:t.red.length,abroad:t.abroad.length,week:S.week,year:S.year};
 if(S.europe&&S.week>=27&&!(G.season.euroReported)&&t.ours){G.season.euroReported=true;say(G,S,t.alive+" of "+t.ours+" clubs from "+COUNTRIES[G.country]+" survive the European league phase."+(t.out.length?" Out: "+t.out.map(id=>S.clubs[id].name).slice(0,3).join(", ")+".":""),t.alive>t.ours/2?"good":"bad");}
 if(prev.year===S.year&&t.red.length>=prev.red+2)say(G,S,t.red.length+" clubs in divisions 1–4 are now in the red, up from "+prev.red+".","bad");
 // Once per mandate, mid-term: the TV contract.
 if(G.seasonsDone%3===1&&S.week>=24&&!G.season.tvOffered&&S.phase!=="complete"){G.season.tvOffered=true;openCase(S,G,{type:"tv"});}
 if(S.phase!=="complete")politicalAgenda(E,S,G);
 return 1;
}
function tvTerms(G){const base=Math.round(sum(Object.values(G.blocMap?.members||{}).flat(),()=>0));return {pay:{top:.2,second:.1,fans:-5,label:"Exclusive pay-TV deal"},free:{top:-.1,second:-.05,fans:5,label:"Free-to-air package"},renew:{top:0,second:0,fans:0,label:"Renew on current terms"}};}
function caseView(E,S,G,c){
 if(c.type==="tv"){const cs=scope(S,G.country),media=t=>sum(cs.filter(c=>c.tier===t),c=>c.finance.media||0),T=tvTerms(G),d=k=>money(media(1)*T[k].top+media(2)*T[k].second)+" a season";
  return {title:caseTitle(S,c),text:"Broadcasters have bid for the rights to the next three seasons. Top-flight clubs now earn "+money(media(1))+" a season from television, the second tier "+money(media(2))+". A pay-TV channel offers much more money for exclusive rights; the public broadcaster offers less money but every match on free television.",auto:"renew",options:[
  {id:"pay",label:"Exclusive pay-TV deal (+"+d("pay")+")",detail:"Top flight +20%, second tier +10% media income. Fewer people can watch: supporters turn against it. The Elite are delighted."},
  {id:"free",label:"Free-to-air package ("+d("free")+")",detail:"Top flight −10%, second tier −5%. Football on free television grows the audience; supporters love it, the Elite and the Middle object."},
  {id:"renew",label:"Renew on current terms",detail:"No change in money. Nobody cheers, nobody marches."}]};}
 return {title:c.type,text:"",auto:null,options:[]};
}
function resolveCase(E,S,G,caseId,opt,auto=false){
 const i=(G.desk||[]).findIndex(x=>x.id===caseId);if(i<0)throw Error("No such case");
 const c=G.desk[i],v=caseView(E,S,G,c),o=v.options.find(x=>x.id===opt);if(!o||(o.disabled&&!auto))throw Error("Option unavailable");
 G.desk.splice(i,1);
 if(c.type==="tv"){const T=tvTerms(G)[opt];
  if(opt==="renew"){G.tv=null;say(G,S,(auto?"No instruction from the president: ":"")+"the television contract is renewed on current terms.","info");}
  else{G.tv={kind:opt,top:T.top,second:T.second,fans:T.fans,from:S.year+1,until:S.year+4};G.fans=clamp(G.fans+T.fans,0,100);
   if(opt==="pay"){G.blocs.elite.mood=clamp(G.blocs.elite.mood+6,0,100);G.blocs.middle.mood=clamp(G.blocs.middle.mood+3,0,100);say(G,S,"You sign an exclusive pay-TV deal from "+(S.year+1)+": far more money, fewer viewers. Supporters' groups call it a betrayal.","info");}
   else{G.blocs.elite.mood=clamp(G.blocs.elite.mood-6,0,100);G.blocs.middle.mood=clamp(G.blocs.middle.mood-3,0,100);say(G,S,"Football goes free-to-air from "+(S.year+1)+". Less money, a bigger audience; the Elite complain loudly.","info");}}
 }
 return o;
}
/* Television money from the contract, paid by the broadcaster at every checkpoint (external money). */
function payTv(S,G){
 const tv=G.tv;if(!tv||S.year<tv.from||S.year>=tv.until)return 0;let paid=0;
 for(const c of scope(S,G.country).filter(c=>c.tier<=2)){const x=Math.round((c.finance.media||0)*(c.tier===1?tv.top:tv.second)*.25);if(x<0){const y=Math.min(-x,Math.max(0,c.finance.cash));c.finance.cash-=y;c.finance.expenses+=y;paid-=y;}else{c.finance.cash+=x;c.finance.income+=x;paid+=x;}}
 return paid;
}
/* Licensing rules, executed by the licensing committee at every checkpoint while the law stands. */
function enforceLicensing(S,G){
 if(!G.laws.licensing)return [];
 const hit=scope(S,G.country).filter(c=>c.tier<=4&&c.finance.cash<-.05*c.finance.revenue);
 for(const c of hit){const row=S.tables[c.league]?.[c.id];if(row)row.pts-=1;}
 if(hit.length)say(G,S,"Licensing committee: "+hit.slice(0,3).map(c=>c.name).join(", ")+(hit.length>3?" and "+(hit.length-3)+" more":"")+" lose a point for staying deep in the red.","info");
 return hit;
}
/* Proactive powers, one per stop. */
function extraOpen(G){return G.season.extra==="open";}
function deskActions(E,S,G){return weekActions(E,S,G).filter(x=>x.group==="powers").map(x=>({...x,disabled:!!x.disabled,why:x.disabled}));}
function callExtra(S,G){G.influence-=2;G.season.extra="open";G.season.congress={};say(G,S,"You convene an extraordinary congress.","info");}
function deskAct(E,S,G,id){return weekAct(E,S,G,id);}
/* Bloc motions: a bloc you turned down tables its own motion at the next summer Congress. */
function tableBlocMotion(S,G,a){
 if(a.kind!=="adopt"&&a.kind!=="repeal")return;
 G.blocMotions=G.blocMotions||[];if(G.blocMotions.some(m=>m.law===a.law&&!m.done))return;
 G.blocMotions.push({id:"bm"+S.year+"-"+a.bloc+"-"+a.law,bloc:a.bloc,law:a.law,kind:a.kind,year:S.year+1,whip:0,backed:false,done:false});
 say(G,S,BLOC_INFO[a.bloc].name+" will table their own motion at next summer's Congress: "+(a.kind==="adopt"?"adopt ":"repeal ")+law(a.law).title+".","bad");
}
function blocMotionsDue(S,G){return (G.blocMotions||[]).filter(m=>!m.done&&m.year<=S.year);}
function blocMotionView(E,S,G,m){
 const motion={law:m.law,repeal:m.kind==="repeal",deals:[]},f=forecast(E,S,G,motion),adj=(m.backed?2:0)-m.whip*1.5;
 const support=sum(f.rows.filter(r=>!r.redline&&r.value+adj>=0),r=>r.votes);
 return {motion,total:f.total,needed:f.needed,support,blocked:m.kind==="adopt"&&!G.laws[m.law]&&motionOptions(G).find(x=>x.law.id===m.law)?.blocked};
}
function whipBlocMotion(G,id,side){
 const m=(G.blocMotions||[]).find(x=>x.id===id&&!x.done);if(!m)throw Error("No such motion");
 if(side==="against"){if(G.influence<1)throw Error("No influence left");G.influence--;m.whip++;}
 else{if(m.backed)return;if(G.influence<1)throw Error("No influence left");G.influence--;m.backed=true;G.blocs[m.bloc].mood=clamp(G.blocs[m.bloc].mood+3,0,100);}
}
function voteBlocMotions(E,S,G){
 const due=blocMotionsDue(S,G).map(m=>({m,v:blocMotionView(E,S,G,m).support})).sort((a,b)=>b.v-a.v);
 for(const {m} of due.slice(2)){m.done=true;m.withdrawn=true;say(G,S,BLOC_INFO[m.bloc].name+" withdraw their motion on "+law(m.law).title+" for lack of support.","info");}
 for(const {m} of due.slice(0,2)){
  m.done=true;const L=law(m.law);
  if(m.kind==="adopt"&&G.laws[m.law]||m.kind==="repeal"&&!G.laws[m.law]){say(G,S,BLOC_INFO[m.bloc].name+" withdraw their motion: "+L.title+" is already "+(m.kind==="adopt"?"law":"gone")+".","info");continue;}
  const v=blocMotionView(E,S,G,m);if(v.blocked){say(G,S,BLOC_INFO[m.bloc].name+"' motion on "+L.title+" is ruled out of order: "+v.blocked,"info");continue;}
  const adj=(m.backed?2:0)-m.whip*1.5,f=forecast(E,S,G,v.motion);let yes=0;for(const r of f.rows)if(!r.redline&&r.value+adj+noise(G,v.motion,r.id+"bm")>=0)yes+=r.votes;
  const passed=yes>=f.needed;m.result={yes,total:f.total,needed:f.needed,passed};
  if(passed){if(m.kind==="adopt")G.laws[m.law]={since:S.year,deals:[],terms:validTerms(m.law,null),by:m.bloc};else delete G.laws[m.law];
   G.blocs[m.bloc].mood=clamp(G.blocs[m.bloc].mood+8,0,100);if(!m.backed)G.confidence=clamp(G.confidence-(m.whip?6:3),0,100);
   say(G,S,"Congress passes the "+BLOC_INFO[m.bloc].name+" motion "+yes+"–"+(f.total-yes)+": "+(m.kind==="adopt"?L.title+" becomes law":L.title+" is repealed")+(m.backed?", with your support.":m.whip?", despite your campaign against it.":"."),m.backed?"good":"bad");}
  else{G.blocs[m.bloc].mood=clamp(G.blocs[m.bloc].mood-3,0,100);if(m.whip)G.confidence=clamp(G.confidence+3,0,100);say(G,S,"Congress rejects the "+BLOC_INFO[m.bloc].name+" motion on "+L.title+" ("+yes+" of "+f.needed+" needed).",m.whip?"good":"info");}
 }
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
  else if(option==="seat"){G.influence-=2;G.fanSeat=true;G.fanSeatGranted=true;G.fans=clamp(G.fans+20,0,100);mood("elite",-5);say(G,S,"Historic: supporters get a seat on Congress.","good");}
  else{G.confidence=clamp(G.confidence-6,0,100);say(G,S,"You ignore the protest. It does not go away.","bad");}}
 G.crisis=null;
}

function beginSeason(E,S,G){
 G.blocMap=assignBlocs(E,S,G.country);G.annualDues=dues(S,G);G.season=freshSeason(S);G.agenda=null;G.election=null;S.commissionerCountry=G.country;youthResponse(E,S,G);if(G.national){G.national.tired=0;G.national.camp=null;}
  if(G.seasonsDone%3===2&&!G.ended){G.rival=makeRival(E,S,G);if(G.rival)say(G,S,G.rival.name+", chair of "+G.rival.club+", will stand against you at the end of this season. Their programme: "+manifestoText(G.rival)+".","bad");}
 say(G,S,"Summer "+S.year+": Congress convenes. "+(Object.keys(G.laws).length?Object.keys(G.laws).length+" rule"+(Object.keys(G.laws).length>1?"s":"")+" in force. Up to three motions this summer.":"No rules in force yet. Up to three motions this summer."),"info");
}

/* ---------- Rules that reach into the football itself ----------
   Executed by the federation's committees whenever the rulebook or the season changes. */
function applyRuleHooks(E,S,G){
 if(!G||G.ended)return;
 const cs=scope(S,G.country),fl=G.laws.foreignlimit?rateOf("foreignlimit",G.laws.foreignlimit.terms):null,tc=G.laws.ticketcap?rateOf("ticketcap",G.laws.ticketcap.terms):null;
 for(const c of cs){
  if(fl&&c.tier===1)c.commissionerForeign={nation:G.country,max:fl};else delete c.commissionerForeign;
  if(tc&&c.tier<=4){const prev=c.ticketing?.policy==="federation cap"?c.ticketing.prev:(c.ticketing?.factor??null);c.ticketing={...(c.ticketing||{}),factor:tc,policy:"federation cap",prev};}
  else if(c.ticketing?.policy==="federation cap"){if(c.ticketing.prev!=null)c.ticketing={...c.ticketing,factor:c.ticketing.prev,policy:null,prev:null};else delete c.ticketing;}
 }
 if(G.laws.coaching){const lv=levelOf("coaching",G.laws.coaching.terms);S.commissionerDev={country:G.country,bonus:[.25,.5,.75][lv-1],academy:lv};}else delete S.commissionerDev;
 G.fanSeat=!!G.laws.fanseat||!!G.fanSeatGranted;
 syncNational(S,G);
}

/* ---------- The national team ----------
   The engine selects the best players by nationality and plays the internationals on its own.
   The federation appoints the head coach, funds the staff and sets the rules clubs must follow. */
const natCache=new WeakMap();
function squadCache(E,S){
 // Squads only change with the transfer windows and the summer development pass.
 const k=S.year+":"+(S.phase==="summer"?"s":S.winterDone&&S.phase!=="winter"?"w":"a");let c=natCache.get(S);
 if(!c||c.k!==k){const teams=E.nationalSquads(S),clubOf={};for(const cl of Object.values(S.clubs))for(const p of cl.players)clubOf[p.id]=cl;
  const top11=Object.fromEntries(Object.entries(teams).map(([id,t])=>[id,t.slice().sort((a,b)=>b.rating-a.rating).slice(0,11).reduce((n,p)=>n+p.rating,0)/Math.min(11,t.length)]));
  c={k,teams,clubOf,top11};natCache.set(S,c);}
 return c;
}
function nationalSnapshot(E,S,code){
 const c=squadCache(E,S),t=c.teams[code];if(!t)return null;
 const order=Object.keys(c.top11).sort((a,b)=>c.top11[b]-c.top11[a]),big=BIG6.filter(k=>c.top11[k]!=null).sort((a,b)=>c.top11[b]-c.top11[a]);
 const squad=t.slice().sort((a,b)=>b.rating-a.rating).map(p=>{const cl=c.clubOf[p.id];return {id:p.id,name:p.name,pos:p.pos,age:p.age,rating:p.rating,fitness:p.fitness,club:cl?.name||"—",clubId:cl?.id,abroad:!cl||cl.country!==code,elite:false};});
 return {code,top11:c.top11[code],rank:order.indexOf(code)+1,of:order.length,bigRank:big.indexOf(code)+1,squad,domestic:squad.filter(p=>!p.abroad).length/Math.max(1,squad.length),u23:squad.filter(p=>p.age!=null&&p.age<=23).length,avgAge:squad.reduce((n,p)=>n+(p.age||0),0)/Math.max(1,squad.length)};
}
const COACH_STYLES={balanced:"Balanced",youth:"Trusts young players",attacking:"Attacking",defensive:"Defensive"};
function makeCoach(G,seed,incumbent=false){
 const h=hash01(G.country+":"+seed),q=Math.round(incumbent?66+h*6:58+h*28),styles=Object.keys(COACH_STYLES);
 return {id:seed,name:person("coach:"+G.country+":"+seed),quality:q,style:styles[Math.floor(hash01(seed+":style")*styles.length)],salary:Math.round(Math.max(1,G.annualDues)*(q-50)/160),since:null,age:44+Math.floor(hash01(seed+":age")*20)};
}
function coachMarket(E,S,G){
 const n=G.national;if(!n.market||n.market.year!==S.year||n.market.round!==(n.marketRound||0))n.market={year:S.year,round:n.marketRound||0,list:[0,1,2,3].map(i=>makeCoach(G,S.year+":"+(n.marketRound||0)+":"+i))};
 const snap=nationalSnapshot(E,S,G.country);
 return n.market.list.filter(c=>c.id!==n.coach?.id).map(c=>({...c,refuses:c.quality>=80&&(snap?.rank||99)>10&&!G.laws.coaching?"Will not take the job without a national coaching programme behind it.":c.quality>=76&&G.confidence<45?"Waits to see whether you survive your next vote.":c.salary>G.treasury?"The treasury cannot cover a year's salary.":null}));
}
function hireCoach(E,S,G,id){
 const n=G.national,c=coachMarket(E,S,G).find(x=>x.id===id);if(!c)throw Error("No such candidate");if(c.refuses)throw Error(c.refuses);
 const mid=S.phase!=="summer",comp=n.coach?Math.round(n.coach.salary*.5):0;
 if(mid&&G.influence<1)throw Error("Sacking a coach mid-season costs 1 influence");if(G.treasury<comp)throw Error("The treasury cannot pay the compensation");
 if(mid)G.influence--;G.treasury-=comp;G.season.external=(G.season.external||0)-comp;
 for(const d of openDossiers(G))if(d.type==="national"&&!d.acted.includes("new coach"))d.acted.push("new coach");
 const old=n.coach;n.coach={...c,since:S.year};delete n.coach.refuses;n.hired=S.year;n.marketRound=(n.marketRound||0)+1;
 say(G,S,(old?old.name+" is dismissed"+(comp?" ("+money(comp)+" compensation)":"")+". ":"")+c.name+" is the new head coach of "+COUNTRIES[G.country]+" (quality "+c.quality+", "+COACH_STYLES[c.style].toLowerCase()+").","info");
 G.confidence=clamp(G.confidence+(c.quality-(old?.quality||70))*.15,0,100);syncNational(S,G);
}
const STAFF=[{label:"Basic",staff:65,cost:0},{label:"Professional",staff:75,cost:.04},{label:"World-class",staff:85,cost:.08}];
function setStaff(S,G,level){if(![1,2,3].includes(level))throw Error("Bad level");if(level>G.national.staff)for(const d of openDossiers(G))if(d.type==="national"&&!d.acted.includes("better staff"))d.acted.push("better staff");G.national.staff=level;say(G,S,"National-team staff set to "+STAFF[level-1].label.toLowerCase()+(STAFF[level-1].cost?" ("+money(Math.round(G.annualDues*STAFF[level-1].cost))+" a quarter)":"")+".","info");syncNational(S,G);}
function nationalCosts(G){const n=G.national;return {coach:Math.round((n.coach?.salary||0)/4),staff:Math.round(G.annualDues*STAFF[n.staff-1].cost),coaching:G.laws.coaching?Math.round(G.annualDues*rateOf("coaching",G.laws.coaching.terms)/4):0};}
function payNational(S,G){
 const c=nationalCosts(G);let paid=0;
 const pay=x=>{const y=Math.min(x,G.treasury);G.treasury-=y;paid+=y;return y>=x;};
 if(!pay(c.coach))say(G,S,"The treasury cannot pay the national coach in full. "+G.national.coach.name+" is unsettled.","bad");
 if(c.staff&&!pay(c.staff)){G.national.staff=1;say(G,S,"Budget cuts: the national team's specialist staff are let go.","bad");}
 if(c.coaching&&!pay(c.coaching)){const L=G.laws.coaching,lv=levelOf("coaching",L.terms);if(lv>1){L.terms={level:lv-1};say(G,S,"The treasury cannot fund the coaching programme: it is scaled back to "+law("coaching").levels[lv-2]+".","bad");}else say(G,S,"The coaching programme runs on fumes: the treasury is empty.","bad");}
 G.season.external=(G.season.external||0)-paid;return paid;
}
function syncNational(S,G){
 const n=G.national;if(!n)return;
 const prio=G.laws.priority?levelOf("priority",G.laws.priority.terms):0,camp=n.camp&&n.camp.year===S.year&&n.camp.week>=S.week?4:0;
 S.commissionerNational={country:G.country,coach:n.coach?.quality||62,staff:STAFF[n.staff-1].staff+prio*3+camp,style:n.coach?.style==="youth"?"youth":"balanced"};
}
const INTL_WEEKS=[4,12,24,28,32,36,41,45],QUAL_WEEKS=[7,19,30];
function nationalFixtures(S,G){
 const code=G.country,out=[],t=S.international,q=S.qualifiers;
 if(t&&t.table?.[code]&&!t.champion){const alive=!t.remaining||t.remaining.includes(code);
  if(alive){for(const w of INTL_WEEKS.slice(t.round,3))if(w>S.week)out.push({week:w,comp:t.type,stage:"Group phase"});
   const left=t.remaining?Math.ceil(Math.log2(Math.max(2,t.remaining.length))):Math.ceil(Math.log2(Math.max(2,t.groups.length*2)));
   const ko=INTL_WEEKS.slice(3).filter(w=>w>S.week).slice(0,left);ko.forEach((w,i)=>out.push({week:w,comp:t.type,stage:t.remaining?(i===0?"Knockout":"Knockout, if we go through"):"Knockout, if we qualify"}));}}
 if(q&&q.table?.[code]&&q.round<3)for(const w of QUAL_WEEKS.slice(q.round))if(w>S.week)out.push({week:w,comp:q.type,stage:"Qualifier"});
 return out.sort((a,b)=>a.week-b.week);
}
function nationalScan(E,S,G){
 const n=G.national,code=G.country,out=[];if(!n)return out;
 const snap=squadCache(E,S),ours=snap.top11[code]||70,label=E.nationLabel||(x=>x);
 for(const t of [S.international,S.qualifiers]){
  if(!t)continue;const key=t.type+":"+t.year,seen=n.seen[key]||{r:0,k:0},weight=/Nations League/.test(t.type)?.5:/Qualifiers/.test(t.type)?.7:1;
  const take=(r,ko)=>{if(r.h!==code&&r.a!==code)return;const home=r.h===code,opp=home?r.a:r.h,gf=home?r.hg:r.ag,ga=home?r.ag:r.hg,won=ko?r.winner===code:gf>ga,pts=ko?(won?3:0):gf>ga?3:gf===ga?1:0;
   const exp=clamp(1.5+(ours-(snap.top11[opp]||70))*.22,.3,2.7),surprise=(pts-exp)*weight;
   const rec={year:S.year,week:r.week??S.week,comp:t.type,stage:ko?r.stage:/Qualifiers/.test(t.type)?"Qualifier":"Group",opp,oppName:label(opp),gf,ga,pens:!!(ko&&r.penalties),won,pts,exp,home};
   n.results.unshift(rec);n.results=n.results.slice(0,40);out.push(rec);
   G.fans=clamp(G.fans+surprise*1.2,0,100);G.confidence=clamp(G.confidence+surprise*.5,0,100);
   say(G,S,COUNTRIES[code]+" "+gf+"–"+ga+" "+label(opp)+(rec.pens?" ("+(won?"won":"lost")+" on penalties)":"")+" · "+t.type+(ko?", "+r.stage:"")+".",pts===3?"good":pts===0?"bad":"info");};
  for(const r of t.results.slice(seen.r))take(r,false);
  for(const r of (t.knockout||[]).slice(seen.k))take(r,true);
  n.seen[key]={r:t.results.length,k:(t.knockout||[]).length};
  if(t===S.international&&t.table?.[code]&&!n.done?.[key])tournamentVerdict(E,S,G,t,key,weight);
  if(t===S.qualifiers&&t.table?.[code]&&t.round>=3&&!n.done?.[key])qualifierVerdict(E,S,G,t,key);
 }
 // International priority: club players return tired from the window.
 if(out.length&&G.laws.priority){const lv=levelOf("priority",G.laws.priority.terms),ids=new Set((snap.teams[code]||[]).map(p=>p.id)),elite=new Set(G.blocMap.members.elite);
  for(const p of snap.teams[code]||[]){p.fitness=Math.max(55,(p.fitness??100)-4*lv);const cl=snap.clubOf[p.id];if(cl&&elite.has(cl.id))n.tired=(n.tired||0)+1;}void ids;}
 if(n.camp&&n.camp.week<S.week)n.camp=null;
 return out;
}
function tournamentVerdict(E,S,G,t,key,weight){
 const code=G.country,n=G.national,ko=(t.knockout||[]).filter(r=>r.h===code||r.a===code),lost=ko.find(r=>r.winner!==code),started=(t.knockout||[]).length>0;
 if(!(t.champion===code||lost||started&&!ko.length))return;
 const first=t.knockout.length?t.knockout.filter(r=>r.stage===t.knockout[0].stage).length*2:16,rounds=Math.round(Math.log2(Math.max(2,first)));
 const depth=t.champion===code?rounds+1:ko.length?ko.length:0;
 const part=Object.keys(t.table),c=squadCache(E,S),order=part.slice().sort((a,b)=>(c.top11[b]||0)-(c.top11[a]||0)),r=order.indexOf(code)+1;
 const expected=Math.round((rounds+1)*Math.max(0,1-(r-1)/(part.length/2))*.8*10)/10;
 const stageName=t.champion===code?"winning the "+t.type:depth===0?"a group-stage exit at the "+t.type:(lost?.stage==="Final"?"defeat in the final of the ":"elimination in the "+stageLabel(lost?.stage)+" of the ")+t.type;
 const score=clamp(depth-expected,-3,3)*weight;
 n.done=n.done||{};n.done[key]=true;
 const prize=Math.round(G.annualDues*(.1+depth*.06+(t.champion===code?.3:0))*weight);G.treasury+=prize;G.season.external=(G.season.external||0)+prize;
 n.verdict={year:S.year,type:t.type,depth,expected,rank:r,score,text:stageName};(n.tournaments||(n.tournaments=[])).unshift({...n.verdict,coach:n.coach?.name});
 G.fans=clamp(G.fans+score*4,0,100);G.confidence=clamp(G.confidence+score*2.5,0,100);
 say(G,S,COUNTRIES[code]+": "+stageName+". With the #"+r+" squad of "+part.length+" the country expected "+(expected<1?"at least to get out of the group":"to win "+expected.toFixed(1)+" knockout rounds")+". Prize money "+money(prize)+" to the federation.",score>.5?"good":score<-.5?"bad":"info");
 if(score<=-1.5&&n.coach)say(G,S,"The press turns on "+n.coach.name+": “The federation must act.”","bad");
}
function stageLabel(st){return st==="Round of 8"?"quarter-finals":st==="Round of 4"?"semi-finals":st?st.toLowerCase().replace("round of","round of"):"knockouts";}
function qualifierVerdict(E,S,G,q,key){
 const code=G.country,n=G.national,rows=Object.values(q.table).sort((a,b)=>b.pts-a.pts||(b.gf-b.ga)-(a.gf-a.ga)||b.gf-a.gf),pos=rows.findIndex(r=>r.id===code);
 const limit=q.target==="World Cup"?48:24,count=Math.floor(Math.min(limit,rows.length)/4)*4,ok=pos>=0&&pos<count;
 n.done=n.done||{};n.done[key]=true;
 if(ok)say(G,S,COUNTRIES[code]+" qualify for the "+(S.year+1)+" "+q.target+" ("+(pos+1)+" of "+rows.length+" in the qualifying ranking).","good");
 else{n.verdict={year:S.year,type:q.target,depth:-1,expected:0,rank:pos+1,score:-2,text:"failing to qualify for the "+q.target};(n.tournaments||(n.tournaments=[])).unshift({...n.verdict,coach:n.coach?.name});G.fans=clamp(G.fans-8,0,100);G.confidence=clamp(G.confidence-5,0,100);say(G,S,"Disaster: "+COUNTRIES[code]+" fail to qualify for the "+(S.year+1)+" "+q.target+".","bad");}
}
function nationalMood(G){const v=G.national?.verdict;return v&&v.year>=(G.season?.year??0)-1?clamp(v.score*2,-6,6):0;}

/* ---------- The week ----------
   One week at a time. The world plays on; the president has two appointments a week. */
const CUP_WEEKS=[6,10,15,21,25,38,43,46];
function weekKey(S){return S.year+":"+S.week+":"+S.phase;}
function absWeek(S){return S.year*60+S.week;}
function slotsLeft(S,G){return G.week?.key===weekKey(S)?Math.max(0,2-G.week.used):2;}
function useSlot(S,G){if(G.week?.key!==weekKey(S))G.week={key:weekKey(S),used:0};if(G.week.used>=2)throw Error("Your diary is full this week");G.week.used++;}
function cooldown(S,G,id,weeks){const t=(G.cool||{})[id];return t!=null&&absWeek(S)-t<weeks?weeks-(absWeek(S)-t):0;}
function weekActions(E,S,G){
 if(G.ended)return [];
 const free=slotsLeft(S,G),busy=free<=0?"Your diary is full this week.":null,out=[];
 for(const b of BLOCS){const lead=G.blocMap.leader[b],cd=cooldown(S,G,"lunch:"+b,4);out.push({id:"lunch:"+b,group:"people",label:"Lunch with "+(lead?person(lead):BLOC_INFO[b].name),detail:BLOC_INFO[b].name+(lead&&S.clubs[lead]?" · "+S.clubs[lead].name:"")+". Hear what they want; their mood improves a little.",disabled:busy||(cd?"Again in "+cd+" week"+(cd>1?"s":"")+".":null)});}
 for(const p of PILLARS){const cd=cooldown(S,G,"press:"+p.id,3),fr=(G.season.framing||{})[p.id]||0;out.push({id:"press:"+p.id,group:"press",label:"Press conference: "+p.name,detail:"Make the public case. Motions that help "+p.name.toLowerCase()+" gain support at Congress"+(fr?" (made "+fr+"× this season)":"")+".",disabled:busy||(fr>=3?"You have made this case three times this season.":cd?"Again in "+cd+" week"+(cd>1?"s":"")+".":null)});}
 const fx=nationalFixtures(S,G)[0];
 if(fx&&fx.week-S.week<=2)out.push({id:"camp",group:"national",label:"Visit the national team camp",detail:"Before "+fx.comp+" (week "+fx.week+"): the staff prepare better for the next match.",disabled:busy||(G.national.camp?.week===fx.week?"Already visited.":null)});
 const lower=scope(S,G.country).filter(c=>c.tier>=2&&c.tier<=4),fund=Math.round(Math.min(G.treasury,sum(lower,c=>c.finance.revenue)*.01)),cdf=cooldown(S,G,"fund",8),cda=cooldown(S,G,"address",6);
 out.push({id:"fund",group:"powers",label:"Emergency fund for divisions 2–4 ("+money(fund)+")",detail:"From the treasury, weighted to the second tier. The Football League remembers.",disabled:busy||(fund<2e5?"The treasury is too thin.":cdf?"Again in "+cdf+" weeks.":null)});
 out.push({id:"address",group:"powers",label:"Address the nation (1 influence)",detail:"A televised speech on what football should be. Supporters and your standing in Congress rise.",disabled:busy||(G.influence<1?"No influence left.":cda?"Again in "+cda+" weeks.":null)});
 out.push({id:"extra",group:"powers",label:"Call an extraordinary congress (2 influence)",detail:G.season.extra?"Already used this season.":"Congress meets this week for one motion. A defeat costs extra confidence.",disabled:busy||(G.influence<2?"Needs 2 influence.":S.phase==="summer"?"Congress meets this summer anyway.":G.season.extra?"Already used this season.":null)});
 return out;
}
function draftOptions(S,G){return LAWS.map(L=>({law:L.id,drafts:G.drafts?.[L.id]||0,disabled:slotsLeft(S,G)<=0?"Your diary is full this week.":(G.drafts?.[L.id]||0)>=3?"The bill is ready.":G.laws[L.id]&&!amendable(L.id)?"Already law.":null}));}
function draftBill(S,G,lawId){const o=draftOptions(S,G).find(x=>x.law===lawId);if(!o||o.disabled)throw Error(o?.disabled||"Unknown rule");useSlot(S,G);G.drafts=G.drafts||{};G.drafts[lawId]=(G.drafts[lawId]||0)+1;say(G,S,"Your staff work on a bill: "+law(lawId).title+" ("+G.drafts[lawId]+"/3). A prepared motion wins more votes at Congress.","info");}
function weekAct(E,S,G,id){
 const o=weekActions(E,S,G).find(x=>x.id===id);if(!o)throw Error("Unknown action");if(o.disabled)throw Error(o.disabled);
 useSlot(S,G);const cool=G.cool||(G.cool={});
 if(id.startsWith("lunch:")){const b=id.slice(6);cool[id]=absWeek(S);G.blocs[b].mood=clamp(G.blocs[b].mood+3,0,100);G.revealed[b]=S.year;
  say(G,S,"Lunch with "+(G.blocMap.leader[b]?person(G.blocMap.leader[b]):BLOC_INFO[b].name)+" ("+BLOC_INFO[b].name+"): "+lunchTalk(E,S,G,b),"info");}
 else if(id.startsWith("press:")){const p=id.slice(6);cool[id]=absWeek(S);G.season.framing=G.season.framing||{};G.season.framing[p]=(G.season.framing[p]||0)+1;G.fans=clamp(G.fans+1,0,100);if(G.platform.includes(p))G.confidence=clamp(G.confidence+1,0,100);say(G,S,"Press conference: you make the case for "+PILLARS.find(x=>x.id===p).name.toLowerCase()+". Motions that serve it will find more support.","info");}
 else if(id==="camp"){const fx=nationalFixtures(S,G)[0];G.national.camp={year:S.year,week:fx.week};syncNational(S,G);say(G,S,"You visit the national team camp. "+(G.national.coach?.name||"The coach")+" gets everything he asks for before "+fx.comp+".","info");}
 else if(id==="fund"){cool.fund=absWeek(S);const lower=scope(S,G.country).filter(c=>c.tier>=2&&c.tier<=4),fund=Math.round(Math.min(G.treasury,sum(lower,c=>c.finance.revenue)*.01));payFromTreasury(S,G,fund,pyramidWeights(S,G.country).filter(x=>S.clubs[x.id].tier<=4));G.blocs.league.mood=clamp(G.blocs.league.mood+5,0,100);say(G,S,"Emergency fund: "+money(fund)+" for the clubs of divisions 2–4.","good");}
 else if(id==="address"){cool.address=absWeek(S);G.influence--;G.fans=clamp(G.fans+5,0,100);G.confidence=clamp(G.confidence+2,0,100);say(G,S,"Your televised address on the future of the game lands well with supporters.","good");}
 else if(id==="extra")callExtra(S,G);
}
/* What a bloc leader tells you over lunch: a live grievance, otherwise the rule they most want or most hate. */
function lunchTalk(E,S,G,b){
 const heard=G.heard||(G.heard={}),want=generalDemands(E,S,G).filter(d=>d.bloc===b),fresh=want.find(d=>heard[b]!==d.law)||want[0];
 if(fresh&&heard[b]!==fresh.law){heard[b]=fresh.law;return "“"+fresh.title+".” "+fresh.reason;}
 const pass=LAWS.filter(L=>!G.laws[L.id]&&L.interest[b]>=2).sort((x,y)=>y.interest[b]-x.interest[b]||hash01(S.week+x.id)-hash01(S.week+y.id))[0];
 const hate=Object.keys(G.laws).filter(id=>law(id).interest[b]<=-2).sort((x,y)=>law(x).interest[b]-law(y).interest[b])[0];
 const pick=hash01(S.year+":"+S.week+b)<.5?pass&&{t:"pass",L:pass}:hate&&{t:"hate",L:law(hate)};const alt=pick||(pass?{t:"pass",L:pass}:hate?{t:"hate",L:law(hate)}:null);
 heard[b]=alt?.L.id||null;
 const mood=G.blocs[b].mood>=60?"They are warm towards you.":G.blocs[b].mood<40?"The mood is cold.":"They are keeping their options open.";
 if(!alt)return mood+" Nothing in the rulebook bothers them right now.";
 return mood+(alt.t==="pass"?" They would back “"+alt.L.title+"” if you brought it to Congress.":" They want “"+alt.L.title+"” gone, and will say so at Congress.");
}
/* What the week brought: league round, national team, and what is coming. */
function weekFeed(E,S,G,national){
 const l=topLeague(S,G.country),res=(S.lastRound||[]).filter(r=>r.league===l?.id).map(r=>({h:r.h,a:r.a,hg:r.hg,ag:r.ag}));
 G.lastWeek={year:S.year,week:S.week,phase:S.phase,results:res,national:national||[]};
}
function calendar(E,S,G,horizon=8){
 const out=[],w0=S.phase==="summer"?0:S.week,add=(week,kind,label)=>{if(week>w0&&week<=w0+horizon||S.phase==="summer"&&week===0)out.push({week,kind,label});};
 if(S.phase==="summer")add(0,"congress",congressOpen(S,G)?"Congress in session":"Summer transfer window");
 for(const w of CHECKPOINTS.slice(G.season.q))add(w,"review","Quarterly review: levies, licensing and television money");
 for(const f of nationalFixtures(S,G))add(f.week,"national",COUNTRIES[G.country]+" · "+f.comp+" ("+f.stage.toLowerCase()+")");
 const cup=S.cups?.[G.country];if(cup&&!cup.champion)for(const w of CUP_WEEKS)add(w,"cup","Cup round");
 add(23,"window","Winter transfer window");add(27,"europe","European league phase ends");add(44,"europe","European finals");
 if(G.agenda?.status==="open")add(G.agenda.deadline,"deadline","Deadline: "+BLOC_INFO[G.agenda.bloc].name+" — "+G.agenda.title);
 for(const c of G.desk||[])add(c.deadline,"deadline","Decision due: "+caseTitle(S,c));
 add(46,"season","Final day"+(G.seasonsDone%3===2?" · presidential election":""));
 return out.sort((a,b)=>a.week-b.week||a.kind.localeCompare(b.kind));
}
function weekly(E,S,G,national){
 if(G.ended)return;
 expireAgenda(S,G);applyRuleHooks(E,S,G);
 if(STOPS.includes(S.week)&&S.phase!=="summer"){deskStop(E,S,G);scanDossiers(E,S,G,false);}
 else if(S.phase!=="complete"&&S.phase!=="summer"&&!G.crisis)politicalAgenda(E,S,G);
}
/* One week of football and federation life. Returns what happened, so the player can stop on it. */
function advance(E,S,G,opts={}){
 if(G.ended)return {events:[{kind:"ended"}],stop:true};
 if(congressOpen(S,G))closeOrSkip(E,S,G);
 const mark={dossiers:(G.dossiers||[]).length,closed:(G.dossiers||[]).filter(d=>d.status!=="open").length,agenda:G.agenda?.status==="open"?G.agenda.id:null,crisis:!!G.crisis,desk:(G.desk||[]).length,q:G.season.q,news:G.news[0]};
 if(S.phase==="complete"){if(G.season.q<4){applyRuleHooks(E,S,G);checkpoint(E,S,G);}return {events:[{kind:"season"}],stop:true,seasonOver:true};}
 E.step(S);
 settleYouthPilot(E,S,G);applyRuleHooks(E,S,G);const nat=nationalScan(E,S,G);weekFeed(E,S,G,nat);
 const cp=nextCheckpoint(G);
 let audit=null;const total=()=>Object.values(S.clubs).reduce((n,c)=>n+c.finance.cash,0)+G.treasury;
 if(cp!=null&&(S.week>=cp||S.phase==="complete")){if(opts.audit)audit={before:total(),ext:G.season.external||0,year:S.year};checkpoint(E,S,G);if(audit){const ext=(G.season.year===audit.year?G.season.external||0:0)-audit.ext;audit.after=total();audit.drift=audit.after-audit.before-ext;}}else weekly(E,S,G,nat);
 const ev=[];
 if(nat.length)ev.push({kind:"national",text:nat.map(r=>COUNTRIES[G.country]+" "+r.gf+"–"+r.ga+" "+r.oppName).join(" · ")});
 for(const d of (G.dossiers||[]).slice(mark.dossiers))ev.push({kind:"dossier",text:"New dossier: "+DOSSIER_TYPES[d.type].title});
 if((G.dossiers||[]).filter(d=>d.status!=="open").length>mark.closed)ev.push({kind:"dossier",text:"A dossier has closed"});
 if(G.agenda?.status==="open"&&G.agenda.id!==mark.agenda)ev.push({kind:"agenda",text:BLOC_INFO[G.agenda.bloc].name+": "+G.agenda.title});
 if(G.crisis&&!mark.crisis)ev.push({kind:"crisis",text:crisisView(E,S,G).title});
 if((G.desk||[]).length>mark.desk)ev.push({kind:"desk",text:caseTitle(S,G.desk.at(-1))});
 if(G.season.q!==mark.q)ev.push({kind:"review",text:"Quarterly review"});
 if(congressOpen(S,G))ev.push({kind:"congress",text:"Extraordinary congress"});
 if(G.ended){finishYouthPilot(E,S,G);ev.push({kind:"ended"});}
 const seasonOver=S.phase==="complete"&&G.season.q>=4;if(seasonOver)ev.push({kind:"season"});
 return {events:ev,stop:ev.some(e=>e.kind!=="review")||seasonOver,seasonOver,audit};
}
function closeOrSkip(E,S,G){if(G.season.congress?.motion)withdraw(G);skipCongress(S,G,E);}
function newSeason(E,S,G){E.nextSeason(S);beginSeason(E,S,G);applyRuleHooks(E,S,G);}

/* ---------- Dossiers ----------
   The game is about problems the football world creates on its own. A dossier opens from engine data,
   escalates if left alone (a bloc demand, then a crisis), and closes when the numbers say so:
   solved (a route of yours was in force when it eased), faded (it eased on its own) or failed. */
const DOSSIER_TYPES={
 debt:{title:"Clubs living beyond their means",bloc:"middle",pillar:"finance",dir:1,routes:["licensing","wagecap","spending","solidarity"],fund:true,
  metric:(E,S,G)=>scope(S,G.country).filter(c=>c.tier<=4&&c.finance.cash<0).length,open:v=>v>=5,target:v=>Math.max(2,Math.floor(v*.6)),fmt:v=>v+" clubs in the red",
  evidence:(E,S,G)=>{const r=scope(S,G.country).filter(c=>c.tier<=4&&c.finance.cash<0).sort((a,b)=>a.finance.cash-b.finance.cash);return r.slice(0,3).map(c=>c.name+" ("+money(c.finance.cash)+")").join(", ")+(r.length>3?" and "+(r.length-3)+" more":"")+" cannot pay their way.";}},
 lower:{title:"The lower divisions are running dry",bloc:"league",pillar:"finance",dir:1,routes:["grassroots","solidarity"],fund:true,
  metric:(E,S,G)=>scope(S,G.country).filter(c=>c.tier>=3&&c.finance.cash<0).length,open:v=>v>=6,target:v=>Math.max(3,Math.floor(v*.6)),fmt:v=>v+" clubs below division 2 in the red",
  evidence:(E,S,G)=>{const r=scope(S,G.country).filter(c=>c.tier>=3&&c.finance.cash<0).sort((a,b)=>a.finance.cash-b.finance.cash);return r.slice(0,3).map(c=>c.name).join(", ")+" lead a list of "+r.length+" clubs from the third division down that are in the red.";}},
 drain:{title:"Our best young players are leaving",bloc:"league",pillar:"talent",dir:1,routes:["transferlevy","academy","homegrown","coaching"],
  metric:(E,S,G)=>(S.transferLog||[]).filter(t=>(t.year===S.year||t.year===S.year-1&&t.week>=S.week)&&S.clubs[t.from]?.country===G.country&&S.clubs[t.to]&&S.clubs[t.to].country!==G.country&&t.age!=null&&t.age<=21).length,open:v=>v>=4,target:v=>Math.max(1,Math.floor(v*.5)),fmt:v=>v+" under-21s sold abroad in a year",
  evidence:(E,S,G)=>{const a=(S.transferLog||[]).filter(t=>t.year>=S.year-1&&S.clubs[t.from]?.country===G.country&&S.clubs[t.to]&&S.clubs[t.to].country!==G.country&&t.age!=null&&t.age<=21).sort((x,y)=>y.fee-x.fee);return a.length?a.slice(0,2).map(t=>t.player+" ("+S.clubs[t.from].name+" to "+S.clubs[t.to].name+", "+money(t.fee)+")").join(" and ")+" lead the exodus.":"";}},
 youth:{title:"No room for young players",bloc:"league",pillar:"talent",dir:-1,routes:["homegrown","academy","coaching"],
  metric:(E,S,G)=>pillarRaw(E,S,G.country).talent,open:v=>v<.06,target:v=>v+.01,fmt:v=>(v*100).toFixed(1)+"% of top-flight minutes for under-21s",
  evidence:(E,S,G)=>{const top=scope(S,G.country).filter(c=>c.tier===1),none=top.filter(c=>!(c.commissionerMinutes?.youth));return none.length+" of "+top.length+" top-flight clubs have not played an under-21 this season"+(none[0]?", among them "+none.slice(0,2).map(c=>c.name).join(" and "):"")+".";}},
 gap:{title:"A two-speed league",bloc:"strugglers",pillar:"competition",dir:1,routes:["balance","extraplace","wagecap","solidarity"],
  metric:(E,S,G)=>pillarRaw(E,S,G.country).competition,open:(v,G)=>v>=(G.base?.pillars?.competition??99)-.01&&v>=18,target:v=>v-1.2,fmt:v=>v.toFixed(1)+" rating points between best and worst squad",
  evidence:(E,S,G)=>{const t=trendState(E,S,G),top=scope(S,G.country).filter(c=>c.tier===1).sort((a,b)=>E.strength(b)-E.strength(a));return top[0].name+" are "+(E.strength(top[0])-E.strength(top.at(-1))).toFixed(1)+" points stronger than "+top.at(-1).name+"."+(t.lead>=6?" "+S.clubs[t.leader].name+" lead the table by "+t.lead+".":"");}},
 europe:{title:"Falling behind in Europe",bloc:"elite",pillar:"europe",dir:1,routes:["europe","priority"],
  metric:(E,S,G)=>{const t=trendState(E,S,G);return t.ours?t.out.length:0;},open:(v,G,S)=>S.week>=27&&v>=2,target:v=>Math.max(0,v-2),fmt:v=>v+" clubs out in the European league phase",
  evidence:(E,S,G)=>{const t=trendState(E,S,G);return t.out.slice(0,3).map(id=>S.clubs[id].name).join(", ")+" went out early. Fewer points mean fewer European places for "+COUNTRIES[G.country]+".";}},
 seats:{title:"Empty seats in the top flight",bloc:"league",pillar:"fans",dir:-1,routes:["ticketcap","fanseat","extraplace"],
  metric:(E,S,G)=>pillarRaw(E,S,G.country).fans,open:v=>v<.8,target:v=>v+.03,fmt:v=>Math.round(v*100)+"% of seats filled",
  evidence:(E,S,G)=>{const top=scope(S,G.country).filter(c=>c.tier===1),occ=c=>c.fans?.seatsOffered?c.fans.attendance/c.fans.seatsOffered:(c.supporters||0)/Math.max(1,c.capacity||1),e=top.slice().sort((a,b)=>occ(a)-occ(b));return e.slice(0,2).map(c=>c.name+" ("+Math.round(occ(c)*100)+"%)").join(" and ")+" play in front of the emptiest grounds.";}},
 national:{title:"The national team is underperforming",bloc:"middle",pillar:"national",dir:1,routes:["coaching","foreignlimit","priority"],coach:true,
  metric:(E,S,G)=>nationalSnapshot(E,S,G.country)?.rank??20,open:(v,G,S)=>!!(G.national?.verdict&&G.national.verdict.year>=S.year-1&&G.national.verdict.score<=-.5),target:v=>Math.max(1,v-1),fmt:v=>"#"+v+" in the world by squad strength",
  evidence:(E,S,G)=>{const v=G.national?.verdict,n=nationalSnapshot(E,S,G.country);return (v?"After "+v.text+". ":"")+(n?Math.round((1-n.domestic)*100)+"% of the squad plays abroad; the best eleven averages "+n.top11.toFixed(1)+".":"");}},
 fallen:{title:"Relegation means ruin",bloc:"strugglers",pillar:"finance",dir:1,routes:["parachute","protected"],
  metric:(E,S,G)=>(G.relegatedLast||[]).map(id=>S.clubs[id]).filter(c=>c&&c.tier===2&&c.finance.cash<0).length,open:v=>v>=1,target:()=>0,fmt:v=>v+" relegated club"+(v===1?"":"s")+" in the red",
  evidence:(E,S,G)=>(G.relegatedLast||[]).map(id=>S.clubs[id]).filter(c=>c&&c.finance.cash<0).map(c=>c.name+" ("+money(c.finance.cash)+")").join(", ")+" went down last season and cannot cover their wages."},
 wages:{title:"Wages are eating the game",bloc:"league",pillar:"finance",dir:1,routes:["wagecap","spending"],
  metric:(E,S,G)=>trendState(E,S,G).wage,open:v=>v>.72,target:v=>v-.04,fmt:v=>Math.round(v*100)+"% of revenue spent on wages",
  evidence:(E,S,G)=>{const top=scope(S,G.country).filter(c=>c.tier===1).map(c=>({c,r:E.payroll(c)*52/Math.max(1,c.finance.revenue)})).sort((a,b)=>b.r-a.r);return top.slice(0,2).map(x=>x.c.name+" ("+Math.round(x.r*100)+"%)").join(" and ")+" spend the most of their revenue on wages.";}}
};
const STAGES=["Signal","Pressure","Crisis"];
function openDossiers(G){return (G.dossiers||[]).filter(d=>d.status==="open");}
function dossierOf(G,lawId){return openDossiers(G).find(d=>DOSSIER_TYPES[d.type].routes.includes(lawId));}
function dossierMet(T,v,target){return T.dir>0?v<=target:v>=target;}
function routeTaken(G,d){const T=DOSSIER_TYPES[d.type];return T.routes.filter(r=>G.laws[r]).concat(d.acted||[]);}
/* Scan the world: open new dossiers, record the trend, escalate and close. Runs at stops and reviews. */
function scanDossiers(E,S,G,review=false){
 if(G.ended||S.phase==="summer")return;
 const ds=G.dossiers||(G.dossiers=[]),aw=absWeek(S);
 for(const [type,T] of Object.entries(DOSSIER_TYPES)){
  if(ds.some(d=>d.type===type&&(d.status==="open"||d.closedAt!=null&&aw-d.closedAt<30)))continue;
  if(openDossiers(G).length>=5)break;
  let v;try{v=T.metric(E,S,G);}catch{continue;}
  if(v==null||!T.open(v,G,S))continue;
  const d={id:type+":"+S.year+":"+S.week,type,status:"open",stage:0,opened:{year:S.year,week:S.week},openedAt:aw,start:v,target:T.target(v),hist:[{y:S.year,w:S.week,v}],acted:[],evidence:T.evidence(E,S,G)};
  ds.push(d);say(G,S,"New dossier — "+T.title+": "+T.fmt(v)+". "+d.evidence,"info");
 }
 for(const d of openDossiers(G)){
  const T=DOSSIER_TYPES[d.type];let v;try{v=T.metric(E,S,G);}catch{continue;}
  const last=d.hist.at(-1);if(!last||last.y!==S.year||last.w!==S.week)d.hist.push({y:S.year,w:S.week,v});d.hist=d.hist.slice(-16);d.now=v;d.evidence=T.evidence(E,S,G)||d.evidence;
  const age=aw-d.openedAt,taken=routeTaken(G,d),worse=T.dir>0?v>d.start*1.4+.5:v<d.start*.9;
  if(d.stage<1&&(age>=14||worse))d.stage=1;
  if(d.stage<2&&worse&&age>=10)d.stage=2;
  if(!review)continue;
  if(dossierMet(T,v,d.target)){
   d.status=taken.length?"solved":"faded";d.closedAt=aw;d.closed={year:S.year,week:S.week};d.by=taken;
   if(d.status==="solved"){G.confidence=clamp(G.confidence+3,0,100);G.blocs[T.bloc].mood=clamp(G.blocs[T.bloc].mood+5,0,100);G.fans=clamp(G.fans+1,0,100);say(G,S,"Dossier solved — "+T.title+": "+T.fmt(d.start)+" → "+T.fmt(v)+", with "+taken.map(x=>law(x)?.title||x).join(" and ")+" in place. "+BLOC_INFO[T.bloc].name+" give you the credit.","good");}
   else say(G,S,"Dossier closed — "+T.title+" has eased on its own ("+T.fmt(v)+"). Nobody credits the federation.","info");
  }else if(age>=40&&d.opened.year<S.year&&!taken.length){
   // Only after a summer Congress has passed: the president had the chance to answer it.
   d.status="failed";d.closedAt=aw;d.closed={year:S.year,week:S.week};G.confidence=clamp(G.confidence-4,0,100);G.blocs[T.bloc].mood=clamp(G.blocs[T.bloc].mood-6,0,100);G.fans=clamp(G.fans-2,0,100);
   say(G,S,"Dossier failed — "+T.title+": after "+age+" weeks the federation has done nothing. "+T.fmt(v)+". "+quote(G,S,T.bloc,"angry"),"bad");
  }
 }
}
/* A bloc demand or a crisis escalates the dossier it belongs to. */
function escalateFor(S,G,lawId,stage,why){const d=lawId?dossierOf(G,lawId):null;if(d&&d.stage<stage){d.stage=stage;d.why=why;}return d;}
/* Working on a dossier this week: prepare one of its routes as a bill and make the public case. */
function dossierActions(E,S,G,d){
 const T=DOSSIER_TYPES[d.type],free=slotsLeft(S,G)>0,out=[];
 for(const r of T.routes){if(G.laws[r]&&!amendable(r))continue;const n=G.drafts?.[r]||0;out.push({id:"prep:"+d.id+":"+r,law:r,label:(G.laws[r]?"Prepare a stronger ":"Prepare a bill: ")+law(r).title,detail:(n?"Bill drafted "+n+"/3. ":"")+(G.laws[r]?"In force at "+termsLabel(r,G.laws[r].terms)+".":"Effects: "+Object.entries(LAW_EFFECTS[r]||{}).map(([k,x])=>(PILLARS.find(p=>p.id===k)?.name||k)+(x>0?" ▲":" ▼")).join(", ")),disabled:!free?"Your diary is full this week.":n>=3?"The bill is ready for Congress.":null});}
 if(T.fund)out.push({id:"fund:"+d.id,label:"Emergency money from the treasury",detail:"Quick relief for divisions 2–4. Counts as action on this dossier, but does not change the rules.",disabled:weekActions(E,S,G).find(a=>a.id==="fund")?.disabled||null});
 if(T.coach)out.push({id:"coach:"+d.id,label:"Review the coach and staff",detail:"Opens the national team. A new coach or better staff counts as action on this dossier.",disabled:null,tab:"national"});
 out.push({id:"lunch:"+d.id,label:"Hear "+BLOC_INFO[T.bloc].name,detail:"Lunch with "+(G.blocMap.leader[T.bloc]?person(G.blocMap.leader[T.bloc]):"their leader")+": they care most about this dossier.",disabled:weekActions(E,S,G).find(a=>a.id==="lunch:"+T.bloc)?.disabled||null});
 return out;
}
function dossierAct(E,S,G,actionId){
 const [kind,...rest]=actionId.split(":"),r=kind==="prep"?rest.pop():null,id=rest.join(":"),d=openDossiers(G).find(x=>x.id===id);if(!d)throw Error("No such dossier");
 const T=DOSSIER_TYPES[d.type];
 if(kind==="prep"){draftBill(S,G,r);G.season.framing=G.season.framing||{};G.season.framing[T.pillar]=Math.min(3,(G.season.framing[T.pillar]||0)+.5);d.worked=(d.worked||0)+1;}
 else if(kind==="fund"){weekAct(E,S,G,"fund");if(!d.acted.includes("emergency fund"))d.acted.push("emergency fund");}
 else if(kind==="lunch"){weekAct(E,S,G,"lunch:"+T.bloc);d.worked=(d.worked||0)+1;}
 else if(kind==="coach"){if(!d.acted.includes("national set-up"))d.acted.push("national set-up");}
}
/* Motions that answer an open dossier, for the Congress agenda. */
function dossierMotions(G){return openDossiers(G).map(d=>({dossier:d,type:DOSSIER_TYPES[d.type],routes:DOSSIER_TYPES[d.type].routes.map(r=>({law:r,option:motionOptions(G).find(o=>o.law.id===r),drafts:G.drafts?.[r]||0}))}));}
function dossierRecord(G,sinceYear){const ds=(G.dossiers||[]).filter(d=>d.closed&&d.closed.year>=sinceYear);return {solved:ds.filter(d=>d.status==="solved").length,failed:ds.filter(d=>d.status==="failed").length,faded:ds.filter(d=>d.status==="faded").length};}
/* What lower levels would do on the floor: likely votes at each level. */
function floorLevels(E,S,G,motion){
 if(motion.repeal||!leveled(motion.law))return [];
 return law(motion.law).levels.map((label,i)=>{const m={...motion,terms:{...motion.terms,level:i+1}},f=forecast(E,S,G,m);return {level:i+1,label,support:f.support,undecided:f.undecided,needed:f.needed,likely:f.support+Math.round(f.undecided/2)};});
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

return {youthPilotOffer,startYouthPilot,settleYouthPilot,finishYouthPilot,politicalMemory,politicalClub,politicalAdjustment,recordPoliticalQuarter,DOSSIER_TYPES,STAGES,openDossiers,scanDossiers,dossierActions,dossierAct,dossierMotions,dossierRecord,floorLevels,dossierOf,pillarTarget,pillarGood,CHAPTERS,leveled,amendable,levelOf,rateOf,intensity,termsLabel,validTerms,motionLimit,motionsLeft,closeCongress,applyRuleHooks,nationalSnapshot,coachMarket,hireCoach,setStaff,STAFF,nationalCosts,nationalFixtures,COACH_STYLES,weekActions,weekAct,slotsLeft,draftOptions,draftBill,calendar,advance,newSeason,weekly,groundwork,INTL_WEEKS,QUAL_WEEKS,STOPS,nextStop,deskOpen,caseView,resolveCase,deskActions,deskAct,deskStop,caseTitle,blocMotionsDue,blocMotionView,whipBlocMotion,voteBlocMotions,trendState,tvActive,extraOpen,PILLARS,LAW_EFFECTS,pillarRaw,pillarFormat,briefing,platformStatus,campaignOptions,campaign,manifestoText,generalDemands,politicalAgenda,agendaOptions,answerAgenda,expireAgenda,settlePromises,mandateReview,YOUTH_LAWS,defaultTerms,configureMotion,youthDemands,executiveRows,youthDossier,youthResponse,youthReview,CHECKPOINTS,COUNTRIES,BLOCS,BLOC_INFO,LAWS,DEALS,MONEY,law,person,money,scope,snapshot,plan,assignBlocs,blocOf,newGame,beginSeason,congressOpen,motionOptions,propose,withdraw,meet,offerDeal,forecast,callVote,skipCongress,nextCheckpoint,checkpoint,applyPromotionLaws,crisisView,resolveCrisis,quote,grassrootsCost,parachuteCost};
});
