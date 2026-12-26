"use strict";
// Club operations: the chairman's club-building layer (pillar 1).
// It is not a second football simulation. It works on the same world state as the
// engine (game.world, under world.ops), drives the engine's own clock through
// world.cjs, and writes money into the club's one cash balance.
// The football (matches, attendance, gate, stands, facilities, confidence, the AGM)
// stays in engine.js. This layer adds what the engine does not model: the bar,
// kiosk, shop, turnstiles, floodlights, pitch, function room, volunteers, members,
// grants and loans, and the daily days between matches.
(function(root,factory){
  if(typeof module==="object"&&module.exports)module.exports=factory(require("./engine.js"),require("./world.cjs"));
  else root.FrontOfficeClub=factory(root.FootballSim,root.FrontOfficeWorld);
})(typeof globalThis==="object"?globalThis:this,function(E,W){
const version=2;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const round=x=>Math.round(x);
function hash01(key){let h=2166136261;for(let i=0;i<key.length;i++){h^=key.charCodeAt(i);h=Math.imul(h,16777619);}return ((h>>>0)%100000)/100000;}
function addDays(iso,n){const d=new Date(iso+"T12:00:00Z");d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);}
const own=s=>s.clubs[s.owner.club];

// ---------------------------------------------------------------- assets
// Each asset supplies a service. Levels are steps in that service, not scores.
// cost: euros (the engine's currency); days: build time; staff: volunteers needed.
const ASSETS={
  bar:{name:"Clubhouse bar",tag:"commercial",levels:[
    {name:"Trestle bar",serves:250,spend:2.2,evening:0,upkeep:4},
    {name:"Clubhouse bar",serves:350,spend:2.6,evening:35,upkeep:9,cost:9000,days:28},
    {name:"Refitted bar with cellar",serves:600,spend:3.0,evening:70,upkeep:15,cost:26000,days:42},
    {name:"Two-counter bar and terrace",serves:1000,spend:3.3,evening:110,upkeep:24,cost:60000,days:56}]},
  kiosk:{name:"Food kiosk",tag:"community",levels:[
    {name:"Burger van (hired)",serves:300,spend:1.3,upkeep:3},
    {name:"Own food kiosk",serves:450,spend:1.8,upkeep:6,cost:7000,days:21},
    {name:"Two kiosks",serves:900,spend:2.1,upkeep:11,cost:18000,days:28}]},
  shop:{name:"Club shop",tag:"commercial",levels:[
    {name:"No shop",spend:0,upkeep:0},
    {name:"Pop-up stall",spend:.45,upkeep:2,cost:2500,days:10},
    {name:"Container shop",spend:.85,upkeep:5,cost:9000,days:21},
    {name:"Shop and webshop",spend:1.25,upkeep:9,cost:22000,days:35}]},
  turnstiles:{name:"Turnstiles",tag:"football",levels:[
    {name:"Two turnstiles",gates:2,upkeep:2},
    {name:"Three turnstiles",gates:3,upkeep:3,cost:8000,days:21},
    {name:"Five turnstiles and ticket scanners",gates:5,upkeep:5,cost:21000,days:28}]},
  floodlights:{name:"Floodlights",tag:"football",levels:[
    {name:"Old floodlights",lux:120,upkeep:14},
    {name:"LED floodlights",lux:250,upkeep:6,cost:38000,days:28},
    {name:"LED floodlights, broadcast grade",lux:500,upkeep:9,cost:85000,days:35}]},
  pitch:{name:"Pitch",tag:"football",levels:[
    {name:"Grass pitch",hours:8,rent:0,upkeep:10},
    {name:"Drained grass pitch",hours:12,rent:0,upkeep:12,cost:24000,days:35},
    {name:"3G artificial pitch",hours:60,rent:1,upkeep:16,cost:420000,days:63,grant:390000}]},
  hall:{name:"Function room",tag:"commercial",levels:[
    {name:"No function room",bookings:0,upkeep:0},
    {name:"Clubhouse function room",bookings:2,fee:180,upkeep:5,cost:15000,days:35},
    {name:"Events venue",bookings:4,fee:260,upkeep:12,cost:55000,days:49}]},
  solar:{name:"Solar roof",tag:"prudence",levels:[
    {name:"No solar panels",saving:0,upkeep:0},
    {name:"Solar panels on the clubhouse",saving:.25,upkeep:1,cost:16000,days:14}]}
};
// Engine facilities the chairman can start from the ground (they change the football).
const FACILITIES={training:"football",medical:"football",recovery:"football",analysis:"football",academy:"football",community:"community",commercial:"commercial",hospitality:"commercial"};
const POLICIES={
  pitch:{label:"Who uses the pitch",options:{community:"Community club: youth and women's teams first",rental:"Rent it out first",firstteam:"First team first"}},
  bar:{label:"Bar prices",options:{low:"Low prices",normal:"Normal prices",high:"High prices"}},
  upkeep:{label:"Maintenance",options:{patch:"Patch and mend",normal:"Normal maintenance",full:"Full maintenance"}}
};
const STAFF={
  barManager:{name:"Bar manager",wage:330,does:"Runs the bar; two fewer volunteers needed at the bar, 10% more spend"},
  coordinator:{name:"Volunteer coordinator",wage:180,does:"Recruits and looks after volunteers"},
  groundsman:{name:"Groundsman",wage:240,does:"Keeps the pitch and the ground in condition"}
};
const KIND_DEPT={transfer:"technical",meeting:"club",match:"firstteam",volunteers:"volunteers","grant-offer":"ground",grant:"ground",benefactor:"finance",build:"ground",open:"ground",wear:"ground",members:"members",shares:"finance",policy:"club",women:"women",first:"club",season:"club"};
const IDENTITY={community:"The town's club",commercial:"The business club",football:"The football club",prudence:"The careful club",benefactor:"The backer's club"};

// ---------------------------------------------------------------- setup
function init(game,{members=950,volunteers=26}={}){
  const s=game.world;if(s.ops)return game;const c=own(s);
  s.ops={version,day:0,dow:0,date:E.calendarNow(s),seasonYear:s.year,
    assets:Object.fromEntries(Object.keys(ASSETS).map(k=>[k,{level:0,condition:k==="pitch"?78:k==="floodlights"?64:72}])),
    projects:[],loans:[],grants:[],staff:{},policies:{pitch:"community",bar:"normal",upkeep:"normal"},
    volunteers:{count:volunteers,morale:70,acc:0,overloaded:0},members:{count:members,acc:0},
    identity:{community:0,commercial:0,football:0,prudence:0,benefactor:0},lastIdentity:null,
    ledger:[],week:{days:0,rent:0,hall:0,evening:0,upkeep:0,wages:0,loans:0,builds:0},
    month:{n:0,service:[],opened:[],reasons:[]},season:{income:0,costs:0,matches:0,attendance:0,startCash:c.finance.cash},
    firsts:{},news:[],pending:[],nextId:1,benefactor:null,grantOffered:false,trustLog:[],ended:null};
  // The chairman decides building; the head of buildings proposes and waits.
  E.setDepartmentAuthority(s,"infrastructure","ask");
  initDepts(s);directorSeason(game);development(game);
  news(s,{title:"You are chairman of "+c.name,text:"Elected by the members. The club is theirs; the direction is yours. Matches are played by the engine; everything around them is your club.",kind:"welcome"});
  return game;
}
function newGame(data,clubId,seed=17,options={}){return init(W.start(data,clubId,seed,{calendar:true,daily:true}),options);}

// ---------------------------------------------------------------- feed
function news(s,{title,text="",chain=null,kind="news",pause=false,choices=null,expires=null,data=null,dept=null,lines=null,from=null}){
  const o=s.ops,item={id:o.nextId++,day:o.day,date:o.date,title,text,chain,kind,pause,dept:dept||KIND_DEPT[kind]||null,from};if(lines)item.lines=lines;
  if(choices){item.choices=choices;item.expires=o.day+(expires||7);item.data=data;o.pending.push(item);}
  o.news.unshift(item);o.news=o.news.slice(0,120);return item;
}
function first(s,key,title,text,trust=0){
  const o=s.ops;if(o.firsts[key])return false;o.firsts[key]={day:o.day,date:o.date};
  news(s,{title:"First: "+title,text,kind:"first",chain:trust?["Members' trust +"+trust]:null});
  if(trust)trustShift(s,trust,title);
  return true;
}
function trustShift(s,d,reason){
  if(!d||s.owner.ended)return;const before=s.owner.confidence;E.shiftConfidence(s,d,reason);
  // At a members' club, losing all trust means an extraordinary meeting votes you out.
  if(s.owner.ended)s.owner.ended.reason="Voted out at an extraordinary members' meeting ("+reason+")";
  s.ops.trustLog.unshift({day:s.ops.day,date:s.ops.date,delta:Math.round((s.owner.confidence-before)*10)/10,reason});s.ops.trustLog=s.ops.trustLog.slice(0,60);
}
function tag(s,key,n=1){s.ops.identity[key]=(s.ops.identity[key]||0)+n;}
function identity(s){
  const t=s.ops.identity,total=Object.values(t).reduce((a,b)=>a+b,0);
  if(total<4)return {key:null,label:"Not yet known",share:0,total,tallies:{...t}};
  const [key,n]=Object.entries(t).sort((a,b)=>b[1]-a[1])[0];
  return {key,label:IDENTITY[key],share:round(n/total*100),total,tallies:{...t}};
}

// ---------------------------------------------------------------- services
function level(s,k){return ASSETS[k].levels[s.ops.assets[k].level];}
function worn(s,k){return s.ops.assets[k].condition<45;}
// v2 staff roles now live in the departments: bar manager = commercial staffing 1+,
// volunteer coordinator = volunteers staffing 1+, groundsman = ground staffing 1+.
function hasStaff(s,k){const d=s.ops.depts;if(!d)return !!s.ops.staff[k];return k==="barManager"?d.commercial.level>=1:k==="coordinator"?d.volunteers.level>=1:k==="groundsman"?d.ground.level>=1:false;}
function needs(s,att){
  const bar=Math.max(1,Math.ceil(att/120)-(hasStaff(s,"barManager")?2:0)),kiosk=Math.ceil(att/180),shop=s.ops.assets.shop.level?1:0,
    gates=level(s,"turnstiles").gates,stewards=Math.ceil(att/100),crew=dlv(s,"volunteers")>=3?4:0;
  return {bar,kiosk,shop,gates,stewards,crew,total:Math.max(2,bar+kiosk+shop+gates+stewards-crew)};
}
function available(s){return Math.round(s.ops.volunteers.count*(.55+s.ops.volunteers.morale*.003));}
function priceFactor(s){return {low:.88,normal:1,high:1.1}[s.ops.policies.bar];}
function volumeFactor(s){return {low:1.08,normal:1,high:.86}[s.ops.policies.bar];}
function upkeepFactor(s){return {patch:.6,normal:1,full:1.5}[s.ops.policies.upkeep];}
function decayFactor(s){return ({patch:1.8,normal:1,full:.45}[s.ops.policies.upkeep])*[1,.6,.45,.4][dlv(s,"ground")];}
function dlv(s,k){return s.ops.depts?.[k]?.level||0;}

// What a crowd of `att` brings in around the gate, with today's ground, people and prices.
// Used by the matchday itself and by every preview, so a preview is the same sum.
const groundGroups={kiosk:"families",bar:"business",turnstiles:"oldguard"};
function pledgeQuote(game,asset,target){
  const s=game.world,o=s.ops,plan=o.groundPlan;
  if(!Object.hasOwn(groundGroups,asset)||plan&&(!plan.done||plan.year===s.year))return null;
  const q=quote(s,asset,target);
  if(!q?.days||q.active)return null;
  const att=Math.max(1,crowd(s)),cap=x=>x.gates?x.gates*260:x.serves;
  const assets={...o.assets,[asset]:{...o.assets[asset],level:q.level,condition:100}};
  const projected=takings({...s,ops:{...o,assets}},att);
  const served=pledgeServed(asset,projected);
  return {...q,group:FACTIONS[groundGroups[asset]].name,before:cap(level(s,asset)),after:cap(ASSETS[asset].levels[q.level]),
    served,att,required:Math.ceil(att*.9),short:Math.max(0,projected.need.total-projected.have)};
}
function pledgeServed(asset,t){
  return Math.floor(asset==="turnstiles"?Math.min(t.att,t.gates*260)*t.staffing:asset==="bar"?t.barServe:t.kioskServe);
}
function groundPlan(game){
  const s=game.world,o=s.ops,c=own(s),plan=o.groundPlan,att=Math.max(1,crowd(s)),t=takings(s,att);
  const choices=Object.keys(groundGroups).map(asset=>pledgeQuote(game,asset)).filter(Boolean);
  return {att,short:Math.max(0,t.need.total-available(s)),cash:c.finance.cash,floor:floorOf(s),choices,plan,
    build:o.projects.find(x=>x.id===plan?.id)};
}
function launchGround(game,a){
  const s=game.world,q=pledgeQuote(game,a.asset,a.level);
  if(!q||q.cost!==a.cost||(a.level!=null&&q.level!==a.level))throw Error("Review the latest quote");
  const p=startProject(s,{asset:q.asset,level:q.level,funding:a.funding==="loan"?"loan":"cash"});
  s.ops.groundPlan={id:p.id,asset:q.asset,name:p.name,group:q.group,year:s.year,results:[],crew:false};
  news(s,{kind:"chair",title:q.group+" back "+p.name,text:"After opening, serve at least 90% at two of the first three home games."});
}
function judgeGround(s,t,paid){
  const o=s.ops,p=o.groundPlan;
  if(!p||!p.open||p.done||!t.att)return;
  const served=pledgeServed(p.asset,t);
  const ok=Math.floor(served)>=.9*t.att;
  p.results.push({date:o.date,att:t.att,served:Math.floor(served),ok,paid});
  if(p.results.length===3){
    p.done=true;p.year=s.year;p.met=p.results.filter(x=>x.ok).length>=2;
    const group=factionState(s)[groundGroups[p.asset]];
    group.mood=clamp(group.mood+(p.met?6:-6),0,100);
    news(s,{kind:"chair",title:p.group+(p.met?" applaud ":" question ")+p.name,text:p.met?"The matchday pledge was kept.":"We paid for the work. The queues are still here."});
  }
}
function takings(s,att,extra=0){
  const need=needs(s,att),have=available(s)+extra,staffing=clamp(have/need.total,0,1);
  const bar=level(s,"bar"),kiosk=level(s,"kiosk"),shop=level(s,"shop");
  const barServe=Math.min(att,bar.serves*(worn(s,"bar")?.75:1))*staffing,kioskServe=Math.min(att,kiosk.serves*(worn(s,"kiosk")?.75:1))*staffing;
  const pf=priceFactor(s),vf=volumeFactor(s),mgr=hasStaff(s,"barManager")?1.1:1;
  const shopBoost=1+(dlv(s,"commercial")>=2?.1:0)+(s.ops.media?Math.min(.2,s.ops.media.reach/40000):0);
  const dm=1+.05*trait(s,"dealmaker"),barTake=barServe*bar.spend*pf*vf*mgr*.55*dm,kioskTake=kioskServe*kiosk.spend*.5*dm,shopTake=att*shop.spend*staffing*.45*shopBoost*dm;
  const lostBar=(att-barServe)*bar.spend*pf*vf*mgr*.55,lostKiosk=(att-kioskServe)*kiosk.spend*.5;
  const gates=level(s,"turnstiles").gates,queue=att>gates*260;
  const programme=att*.35,costs=att*.42+90,net=barTake+kioskTake+shopTake+programme-costs;
  const service=clamp((barServe+kioskServe)/(2*Math.max(1,att))*(queue?.9:1),0,1);
  return {att,need,have,staffing,bar,kiosk,shop,barServe,kioskServe,barTake,kioskTake,shopTake,lostBar,lostKiosk,lost:lostBar+lostKiosk,gates,queue,programme,costs,net,service};
}
// One home match: the engine settled the gate; this settles the rest of the day.
// Matchday service is independent of prices and spending per customer.
// Preview admission using a private copy of the club and its decision records.
// No clock tick, sale or change to live sentiment occurs until confirmation.
function ticketDesk(game){
 const s=game.world,c=own(s),f=forecast(game),current=c.ticketing?.policy||"balanced";
 const rows=E.ticketingOptions(s).map(t=>{
   let trial=s;
   if(t.key!==current&&s.phase!=="complete"&&!s.owner.ended){
     trial={...s,owner:structuredClone(s.owner),clubs:{...s.clubs,[c.id]:structuredClone(c)}};
     E.decideTicketing(trial,t.key);
   }
   const chosen=E.ticketingOptions(trial).find(x=>x.key===t.key);
   const a=takings(trial,chosen.crowd),after=trial===s?f:forecast({world:trial});
   const gate=after.weeks.reduce((n,w)=>n+w.gate,0),trade=after.weeks.reduce((n,w)=>n+w.matchday,0);
   return {...chosen,sentimentChange:t.sentimentChange,gate,trade,cover:outletCover(a),short:Math.max(0,a.need.total-a.have),estimate:after.end,delta:after.end-f.end};
 });
 return {rows,current,home:f.homeLeft,end:f.end,pledge:promiseState(s)?.kind==="prices",
   locked:(s.ops.gov.locks?.["commercial.tickets"]||0)>s.ops.day||s.phase==="complete"};
}
function outletCover(t){
  return Math.floor(100*Math.floor(Math.min(t.barServe,t.kioskServe))/Math.max(1,t.att));
}
function retailReview(s,name,wait){
  const o=s.ops,att=crowd(s),t=takings(s,att);
  const reviews=o.retailReviews??=[];
  reviews.unshift({name,wait,date:o.date,base:outletCover(t),att,results:[]});
  if(reviews.length>12){const i=reviews.findLastIndex(x=>x.done);if(i>=0)reviews.splice(i,1);}
}
function settleRetail(s,t,opponent){
  if(!t.att)return;
  const o=s.ops;
  for(const r of o.retailReviews||[]){
    if(r.done||r.wait||r.results.at(-1)?.day===o.day)continue;
    const cover=outletCover(t);
    r.results.push({day:o.day,date:o.date,opponent,att:t.att,cover,sales:round(t.barTake+t.kioskTake)});
    if(r.results.length===3){
      r.done=true;
      r.hits=r.results.filter(x=>x.cover>=90).length;
      news(s,{dept:"commercial",kind:"chair",title:r.name+" · "+r.hits+"/3 service targets met",
        text:"Bar and kiosk served at least 90% each on "+r.hits+" of three league home dates. Review crowds and takings in Commercial."});
    }
  }
}
function commercialDesk(game){
  const s=game.world,o=s.ops,att=crowd(s),t=takings(s,att);
  const short=Math.max(0,t.need.total-t.have),cover=outletCover(t);
  const options=["bar","kiosk"].map(asset=>{
    const q=quote(s,asset),served=Math.floor(asset==="bar"?t.barServe:t.kioskServe);
    const work=o.projects.find(p=>p.asset===asset);
    if(!q||q.max||work)return {asset,served,work:work?.name};
    const after=trial(s,x=>{x.assets[asset].level=q.level;x.assets[asset].condition=100;},()=>takings(s,att));
    return {asset,served,cost:q.cost,days:q.days,delta:round(after.net-t.net),
      gain:Math.floor(asset==="bar"?after.barServe:after.kioskServe)-served};
  }).sort((a,b)=>a.served-b.served);
  const next=dlv(s,"commercial")+1;
  const hire=next<=3?trial(s,x=>{x.depts.commercial.level=next;},()=>takings(s,att)):null;
  const reviews=o.retailReviews||[];
  return {att,short,cover,options,reviews,sales:round(t.barTake+t.kioskTake),
    hire:hire&&{delta:round(hire.net-t.net),cover:outletCover(hire),extra:DEPTS.commercial.wages[next]-DEPTS.commercial.wages[next-1]},
    advice:short?"Fill "+short+" vacant matchday jobs first. Empty counters limit both outlets.":
      cover>=90?"Both outlets meet the service target. Protect the cash reserve.":
      "The "+(options[0].asset==="bar"?"bar":"food kiosk")+" is the bottleneck. Compare capacity with the wage cost before recruiting."};
}
// One check for direct appointments, director proposals and delegated adverts.
function hiringGap(s,wage){
  if(!wage)return 0;
  const held=s.ops.hiring.reduce((sum,h)=>sum+4*DEPTS[h.dept].wages[h.level],0);
  return Math.max(0,Math.ceil(floorOf(s)+held+6*wage-own(s).finance.cash));
}
function checkHire(s,k,lv){
  const o=s.ops,wage=DEPTS[k].wages[lv];
  if(o.hiring.some(h=>h.dept===k))throw Error("Recruitment already in progress");
  if(k==="commercial"&&o.retailReviews?.some(r=>r.observe&&!r.done))throw Error("Resume commercial hiring in At work first");
  if(o.gov.hiringRules?.[k]?.until>o.day)throw Error("Resume hiring in the department first");
  if(hiringGap(s,wage))throw Error("Protect the reserve, recruitment fee and four weeks of pay");
}
function extensionCase(s,index,q){
 const c=own(s),est=E.estateSummary(c),copy={...c,capacity:c.capacity+q.seats,estate:{...c.estate,stands:est.stands.map((x,i)=>i===index?{...x,seats:x.seats+q.seats,condition:Math.max(x.condition,85)}:{...x})}};
 const upkeep=E.estateSummary(copy).upkeep-est.upkeep,homes=s.leagues[c.league].size-1;
 const price=E.ticketingStatus(s).price;
 return {upkeep,net:q.income-upkeep,needed:Math.max(0,Math.ceil((q.cost/10+upkeep)/Math.max(1,homes*price)))};
}
function recordExtension(s,index,q){
 const c=own(s),before=c.estate.stands[index].seats;
 (s.ops.extensions||=[]).unshift({name:q.name,index,before,seats:q.seats,capacity:c.capacity,date:s.ops.date,cost:q.cost,forecast:q.income,games:[]});
}
function reviewExtensions(s,m){
 for(const x of s.ops.extensions||[]){
   if(x.games.length>=3||own(s).estate.stands[x.index].seats<x.before+x.seats||m.capacity<=x.capacity)continue;
   const extra=Math.min(x.seats,Math.max(0,m.attendance-x.capacity));
   x.games.push({date:s.ops.date,extra,attendance:m.attendance,gate:m.gate});
   if(x.games.length===3)news(s,{kind:"build",dept:"ground",title:x.name+" · three home games",text:x.games.reduce((n,r)=>n+r.extra,0)+" admissions above the old capacity. Open the stand to review."});
 }
}
function matchday(s,record,m){
  reviewExtensions(s,m);
  const o=s.ops,c=own(s),f={...m,opponent:m.a};
  const att=f.attendance,line=(label,value,note)=>({label,value:round(value),note});
  const plan=o.groundPlan,extra=plan?.open&&!plan.done&&plan.crew&&att?Math.min(4,Math.max(0,needs(s,att).total-available(s))):0;
  const t=takings(s,att,extra),{need,have,staffing,bar,kiosk,shop,barServe,kioskServe,shopTake,gates,queue,programme,costs,barTake,kioskTake}=t;
  judgeGround(s,t,extra*75);
  const lines=[line("Gate (tickets, engine)",f.gate,att+" of "+f.capacity+" places"),line("Bar",barTake,round(barServe)+" served"),line("Food kiosk",kioskTake,round(kioskServe)+" served")];
  if(shop.spend)lines.push(line("Shop",shopTake));
  lines.push(line("Programmes",programme),line("Matchday costs",-costs,"referee, officials, cleaning, stock"));
  const net=t.net-extra*75,lost=t.lost,service=t.service;
  if(extra)lines.push(line("Matchday relief crew",-extra*75));
  c.finance.cash+=net;c.finance.income+=Math.max(0,net);
  o.month.service.push(service);o.season.matches++;o.season.attendance+=att;o.season.income+=net+f.gate;
  // Volunteers: overload wears them down, a well-staffed day lifts them.
  const load=need.total/Math.max(1,have),v=o.volunteers;
  if(load>1.05){v.morale=clamp(v.morale-(load-1)*9,0,100);v.overloaded++;}else{v.morale=clamp(v.morale+1.2,0,100);v.overloaded=0;}
  const opponent=s.clubs[f.opponent]?.name||"visitors";
  settleRetail(s,t,opponent);
  settleAudience(s,m,service);
  const score=m?m.hg+"–"+m.ag:"";
  const entry={day:o.day,date:o.date,opponent,score,home:true,goals:m?.goals||[],hg:m?.hg,ag:m?.ag,attendance:att,capacity:f.capacity,gate:f.gate,lines,extra:round(net),net:round(net)+f.gate,lost:round(lost),lostBar:round(t.lostBar),lostKiosk:round(t.lostKiosk),queue,service:round(service*100),served:{bar:round(barServe),kiosk:round(kioskServe)},volunteers:{need:need.total,have,need_:need}};
  o.ledger.unshift(entry);o.ledger=o.ledger.slice(0,40);
  const chain=[];
  if(lost>150){
    const why=staffing<.95?have+" volunteers for "+need.total+" jobs":barServe<att?"the bar serves "+bar.serves+" at most":"the kiosk serves "+kiosk.serves+" at most";
    chain.push(round(att-Math.min(barServe,kioskServe))+" people went without a drink or food","because "+why,"€"+round(lost)+" not taken");
  }
  if(queue)chain.push("Queues at the turnstiles: "+gates+" gates for "+att+" people");
  news(s,{title:"Home: "+c.name+" "+score+" "+opponent,text:att+" spectators · matchday €"+round(net+f.gate).toLocaleString("en-GB")+" (gate €"+f.gate.toLocaleString("en-GB")+")",chain:chain.length?chain:null,kind:"match"});
  if(v.overloaded===2&&!o.pending.some(p=>p.kind==="volunteers"))news(s,{title:"Volunteer coordinator: we can't keep this up",text:"Two matchdays in a row with too few hands. People are tired.",chain:[have+" volunteers available for "+need.total+" jobs","morale "+round(v.morale)+"/100"],kind:"volunteers",pause:true,expires:10,
    choices:[{key:"evening",label:"Volunteers' evening",impact:[{text:"−€600",good:false},{text:"Morale boost",good:true}]},...(!dlv(s,"commercial")&&!o.hiring.some(h=>h.dept==="commercial")?[{key:"barManager",label:"Fund a part-time bar manager",impact:[{text:"€110 now · €55/wk limit or higher · starts in 10 days",good:false},{text:"Up to 2 fewer bar jobs, +10% bar spend",good:true}]}]:[]),{key:"carry",label:"Carry on",impact:[{text:"Morale −3",good:false},{text:"Tired volunteers leave",good:false}]}]});
  if(att>=1000)first(s,"crowd1000","1,000 spectators",att+" people at a home match.",2);
  if(att>=f.capacity)first(s,"sellout","sold out","Every place taken against "+opponent+".",2);
  if(m&&m.hg>m.ag)first(s,"homewin","home win as chairman",c.name+" "+score+" "+opponent+".",1);
  return entry;
}

// How the pitch is used in a week: hours, rental income, community football, wear.
// LED floodlights add evening hours on an artificial pitch (grass cannot take them).
function pitchUse(s){
  const o=s.ops,p=level(s,"pitch"),pol=o.policies.pitch,lit=p.rent&&level(s,"floodlights").lux>=250?20:0;
  const hours=(p.hours+lit)*(worn(s,"pitch")?.6:1);
  let rentDay=0,community=0;
  if(p.rent){rentDay=(pol==="rental"?hours*.75:pol==="community"?hours*.35:hours*.5)*48/7;community=pol==="community"?hours*.5:hours*.2;}
  else{rentDay=pol==="rental"?hours*.6*30/7:0;community=pol==="community"?hours*.6:pol==="rental"?0:hours*.2;}
  const wear=p.rent?.02:(pol==="rental"?.12:pol==="community"?.1:.04);
  const sch=o.gov?.school||0;if(sch){community+=sch;rentDay=Math.max(0,rentDay-sch*(p.rent?48:30)*.5/7);}
  const rest=o.gov?.pitchRest&&o.gov.pitchRest.until>o.day?o.gov.pitchRest.f:1;
  return {hours:round(hours),rentWeek:round(rentDay*7),rentDay,community,communityWeek:round(community),wear:wear*rest};
}
function upkeepDay(s){let u=0;for(const k of Object.keys(ASSETS))u+=ASSETS[k].levels[s.ops.assets[k].level].upkeep;return u*upkeepFactor(s)*(1-level(s,"solar").saving*.4);}
function eveningDay(s,dow){return level(s,"bar").evening*(1+s.ops.members.count/4000)*priceFactor(s)*volumeFactor(s)*(dow===5||dow===2?1.4:.8)/7*2*(dlv(s,"commercial")>=3?1.2:1);}
function hallBookings(s){const h=level(s,"hall");return h.bookings?h.bookings+(dlv(s,"commercial")>=2?1:0)+(dlv(s,"commercial")>=3?1:0):0;}
function wagesDay(s){if(!s.ops.depts)return Object.keys(s.ops.staff).reduce((n,k)=>n+STAFF[k].wage/7,0);return Object.keys(DEPTS).reduce((n,k)=>n+DEPTS[k].wages[dlv(s,k)]/7,0);}
// The expected week between matches (the same sums as day(), without the dice).
function weekly(s){
  const o=s.ops,pu=pitchUse(s),hall=level(s,"hall"),wf=womenWeek(s);
  let evening=0;for(let d=0;d<7;d++)evening+=eveningDay(s,d);
  const bookings=hall.bookings?hallBookings(s)*hall.fee*(1+o.members.count/6000):0;
  const upkeep=upkeepDay(s)*7,wages=wagesDay(s)*7;
  return {rent:round(pu.rentWeek),hall:round(bookings),evening:round(evening),fees:round(wf.fees),pitchHire:round(wf.hire),upkeep:round(upkeep),wages:round(wages),net:round(pu.rentWeek+bookings+evening+wf.fees-wf.hire-upkeep-wages),community:pu.communityWeek,hours:pu.hours};
}
// The days between matches: rentals, bookings, evenings, upkeep, wages, builds.
function day(s){
  const o=s.ops,c=own(s),w=o.week,pu=pitchUse(s),rent=pu.rentDay,community=pu.community,use=pu.wear;
  const hall=level(s,"hall"),booking=hall.bookings&&hash01(s.seed+":hall:"+o.day)<hallBookings(s)/7?hall.fee*(1+o.members.count/6000):0;
  const evening=eveningDay(s,o.day%7);
  for(const k of Object.keys(ASSETS)){const a=o.assets[k];a.condition=clamp(a.condition-(.028+(k==="pitch"?use:0))*decayFactor(s)*(k==="pitch"&&s.phase==="winter"?1.5:1),0,100);}
  const upkeep=upkeepDay(s),wages=wagesDay(s),wf=womenWeek(s),fees=wf.fees/7,hire=wf.hire/7;
  const net=rent+booking+evening+fees-hire-upkeep-wages;w.fees=(w.fees||0)+fees;w.pitchHire=(w.pitchHire||0)+hire;
  c.finance.cash+=net;if(net>0)c.finance.income+=net;else c.finance.expenses-=net;
  w.days++;w.rent+=rent;w.hall+=booking;w.evening+=evening;w.upkeep+=upkeep;w.wages+=wages;
  o.season.income+=rent+booking+evening+fees;o.season.costs+=upkeep+wages+hire;
  o.month.community=(o.month.community||0)+community;
  // Volunteers and members change slowly, from what the club is doing.
  const v=o.volunteers,coordinator=hasStaff(s,"coordinator");
  v.acc+=(o.members.count/9000*townFactor(s)+community/80+[0,.12,.2,.28][dlv(s,"volunteers")]+womenTeams(s)*.01)*(v.morale>45?1:.4)/7;
  if(v.morale<40)v.acc-=(40-v.morale)/300;
  if(v.acc>=1){v.count++;v.acc-=1;}if(v.acc<=-1){v.count=Math.max(4,v.count-1);v.acc+=1;if(o.firsts.lostVolunteer==null){o.firsts.lostVolunteer={day:o.day};news(s,{title:"A volunteer has stopped",text:"Morale "+round(v.morale)+"/100. When people are overworked, they leave.",kind:"volunteers"});}}
  v.morale=clamp(v.morale+(55-v.morale)*[.004,.012,.018,.022][dlv(s,"volunteers")],0,100);
  const fans=E.supporterOverview(c,s.year);
  const reach=o.media?.reach||0,teams=womenTeams(s);
  o.members.acc+=(((fans.attendance||400)/15000+community/60+reach/30000+teams*.012)*(1+.35*dlv(s,"members"))*townFactor(s)*(1+.2*trait(s,"networker"))-(s.owner.confidence<35?.05:0))/7;
  townDay(s,community,reach,fans.attendance||400);betsDay(s);
  if(o.members.acc>=1){const n=Math.floor(o.members.acc);o.members.count+=n;o.members.acc-=n;}
  if(o.members.acc<=-1){o.members.count--;o.members.acc+=1;}
  builds(s);grants(s);shares(s);hires(s);
  if(o.day%7===6)weekClose(s);
  if(o.day>0&&o.day%28===0)judgement(s);
  events(s);
}
function weekClose(s){
  const o=s.ops,c=own(s);let paid=0;
  for(const L of o.loans){if(L.balance<=0)continue;const interest=L.balance*L.rate/52,principal=Math.min(L.balance,L.principal/(52*L.years));L.balance-=principal;paid+=interest+principal;}
  o.loans=o.loans.filter(L=>L.balance>0.5);
  c.finance.cash-=paid;c.finance.expenses+=paid;o.season.costs+=paid;o.week.loans=paid;
  const w=o.week;o.ledger.unshift({day:o.day,date:o.date,week:true,lines:[{label:"Pitch rental",value:round(w.rent)},{label:"Function room",value:round(w.hall)},{label:"Bar on weekday evenings",value:round(w.evening)},{label:"Girls' and women's subs",value:round(w.fees||0)},{label:"Council pitches hired",value:-round(w.pitchHire||0)},{label:"Upkeep of the ground",value:-round(w.upkeep)},{label:"Department staff",value:-round(w.wages)},{label:"Loan repayments",value:-round(paid)}],net:round(w.rent+w.hall+w.evening+(w.fees||0)-(w.pitchHire||0)-w.upkeep-w.wages-paid)});
  o.ledger=o.ledger.slice(0,40);
  o.week={days:0,rent:0,hall:0,evening:0,fees:0,pitchHire:0,upkeep:0,wages:0,loans:0,builds:0};
  mediaWeek(s);womenGrow(s);
}
// Once every four weeks the members form a view. It moves the engine's confidence,
// which is the same number the AGM and the engine's own verdicts use.
// The standing reasons members like or dislike the club this month. judgement() uses them
// with the month's real matchdays; previews use them with an expected matchday.
function moodParts(s,svc,comm){
  const o=s.ops,c=own(s),parts=[];
  if(svc!=null)parts.push(svc>=.8?[1.5,"Good matchdays: nearly everyone got served"]:svc>=.4?[0,""]:[-1.5,"Queues and empty counters on matchdays"]);
  if(o.policies.bar==="high")parts.push([-.5,"Members grumble about bar prices"]);
  const cond=Object.values(o.assets).reduce((n,a)=>n+a.condition,0)/Object.keys(o.assets).length;
  if(cond<50)parts.push([-1,"The ground looks shabby"]);
  if(o.benefactor?.status==="accepted")parts.push([-.5,"The backer decides, not the members"]);
  parts.push(comm>=300?[1.5,"Youth and women's teams use the ground all week"]:comm>=100?[.3,"Some community use of the pitch"]:comm<40?[-1,"The community is kept off the pitch"]:[0,""]);
  const v=o.volunteers.morale;parts.push(v>=65?[.5,"Volunteers are happy"]:v<40?[-1.5,"Volunteers are worn out"]:[0,""]);
  if(o.women){const wf=womenWeek(s);if(wf.teams)parts.push(wf.short>0?[-.4,"Girls' teams train on council pitches"]:[.4,"Girls' and women's teams have a home at the club"]);}
  if(dlv(s,"members"))parts.push([.25*dlv(s,"members"),"Members feel listened to"]);
  const cash=c.finance.cash,debt=debtTotal(s);
  parts.push(cash<0?[-2,"The club is overdrawn"]:cash>E.strategyReserve(s,c)?[.5,"The books are in order"]:[0,""]);
  if(debt>Math.max(20000,(c.finance.revenue||100000)*.5))parts.push([-1,"Members worry about the club's debt"]);
  return parts;
}
function judgement(s){
  const o=s.ops,c=own(s),m=o.month;
  const svc=m.service.length?m.service.reduce((a,b)=>a+b,0)/m.service.length:null;
  const parts=moodParts(s,svc,m.community||0);
  const busy=o.projects.length+(c.projects||[]).length,opened=m.opened.length;
  if(o.day>56&&!busy&&!opened)parts.push([-1,"Nothing changes at the ground"]);
  else if(busy)parts.push([.5,"Work is going on at the ground"]);
  if(opened)parts.push([Math.min(3,opened*1.5),"New at the ground: "+m.opened.join(", ")]);
  const id=identity(s);
  if(id.key&&id.share>=45&&id.total>=6)parts.push([.8,"Members recognise the club: "+id.label.toLowerCase()]);
  const settled=id.key&&id.share>=45&&id.total>=6;
  if(settled&&o.lastIdentity&&o.lastIdentity!==id.key)parts.push([-1,"Members ask what the club stands for now"]);
  if(settled)o.lastIdentity=id.key;
  // A club that explains itself is forgiven more: media staff soften the bad news.
  const gm=o.gov?.mandates||{};if(gm.members?.consult==="consult")parts.push([.3,"Members are consulted on big decisions"]);
  const soft=clamp(1-.1*dlv(s,"media")+(gm.media?.voice==="open"?.1:gm.media?.voice==="closed"?-.1:0)-(gm.members?.consult==="consult"?.1:0),.5,1.1);for(const p of parts)if(p[0]<0)p[0]*=soft;
  const d=clamp(parts.reduce((n,p)=>n+p[0],0),-5,5),chain=parts.filter(p=>p[1]).map(p=>(p[0]>0?"+":p[0]<0?"−":"·")+" "+p[1]);
  o.month={n:m.n+1,service:[],opened:[],reasons:[]};
  news(s,{title:"Members' view: "+(d>0?"more trust":d<0?"less trust":"unchanged")+" ("+(d>0?"+":"")+Math.round(d*10)/10+")",text:"What members said at the bar, online and at the members' forum this month.",chain,kind:"members"});
  const top=parts.filter(p=>p[1]&&p[0]).sort((a,b)=>Math.abs(b[0])-Math.abs(a[0])).slice(0,2).map(p=>p[1].charAt(0).toLowerCase()+p[1].slice(1));
  trustShift(s,Math.round(d*10)/10,"Members' month: "+(top.join("; ")||"nothing stood out"));
  digest(s);
}

// ---------------------------------------------------------------- building
// A club can go straight to a higher level (grass to 3G) without building the steps between.
function quote(s,asset,to){
  const a=ASSETS[asset];if(!a)return null;const lv=s.ops.assets[asset].level,target=to??lv+1,next=a.levels[target];
  if(!next||target<=lv)return {asset,name:a.name,max:!a.levels[lv+1]};
  const active=s.ops.projects.find(p=>p.asset===asset);
  const bt=1-.07*trait(s,"builder");return {asset,name:next.name,level:target,cost:round(next.cost*bt),days:Math.ceil(bt*next.days*(dlv(s,"ground")>=3?.85:1)*(1-(own(s).departmentLeaders?.infrastructure?.skills?.delivery||0)/1000))+(s.ops.gov?.mandates?.members?.consult==="consult"?14:0),grant:next.grant||0,active:!!active};
}
function options(s,asset){const a=ASSETS[asset],lv=s.ops.assets[asset].level;return a.levels.map((_,i)=>i).filter(i=>i>lv).map(i=>quote(s,asset,i));}
function refurbQuote(s,asset){const a=ASSETS[asset],lv=s.ops.assets[asset].level,cond=s.ops.assets[asset].condition;const base=(a.levels[lv].cost||a.levels[1]?.cost||6000)*.22;return {asset,name:a.name+" overhaul",cost:Math.max(800,round(base*(1-cond/120)*(dlv(s,"ground")>=3?.8:1))),days:10,refurb:true};}
function startProject(s,{asset,refurb=false,funding="cash",level:to}){
  const o=s.ops,c=own(s);if(funding==="grant"&&to==null)to=ASSETS[asset]?.levels.findIndex(x=>x.grant);
  const q=refurb?refurbQuote(s,asset):quote(s,asset,to);
  if(!q||q.max||!q.days)throw Error("Review the latest building quote");
  if(o.projects.some(p=>p.asset===asset))throw Error(ASSETS[asset].name+" already has work underway");
  const p={id:o.nextId++,asset,refurb,name:q.name,level:q.level,cost:q.cost,days:q.days,left:q.days,paid:0,funding,status:"building",started:o.day};
  if(funding==="loan"){const L=bankDecision(s,q.cost);if(!L.ok)throw Error(L.reason);o.loans.push({name:"Bank loan: "+q.name,principal:q.cost,balance:q.cost,rate:.075,years:8});c.finance.cash+=q.cost;c.finance.borrowed=(c.finance.borrowed||0)+q.cost;}
  if(funding==="grant"){
    if(!q.grant)throw Error("No grant scheme for this");
    p.status="awaiting-grant";o.grants.push({id:p.id,project:p.id,amount:q.grant,decision:o.day+28,status:"pending",name:"Football Foundation grant: "+q.name});
  }
  if(!refurb&&["bar","kiosk"].includes(asset))retailReview(s,q.name,p.id);
  if(!refurb&&o.gov?.cases)o.gov.cases=o.gov.cases.filter(x=>x.kind!=="bottleneck"||x.data.asset!==asset);
  o.projects.push(p);betBuild(s,p);
  tag(s,ASSETS[asset].tag,refurb?.5:1);
  news(s,{title:(funding==="grant"?"Grant application: ":"Started: ")+q.name,text:"€"+q.cost.toLocaleString("en-GB")+(funding==="grant"?" · the grant body decides in four weeks; the club pays the rest":" · "+q.days+" days")+(funding==="loan"?" · bank loan at 7.5% over 8 years":""),kind:"build"});
  return p;
}
function bankDecision(s,amount){
  const c=own(s),weekly=(c.finance.revenue||100000)/52,service=s.ops.loans.reduce((n,L)=>n+L.balance*L.rate/52+L.principal/(52*L.years),0)+amount*.075/52+amount/(52*8);
  const line=[.18,.22,.25,.25][dlv(s,"finance")];
  const dm=s.ops.gov?.mandates?.finance?.debt,turn=c.finance.revenue||100000;
  if(dm==="none")return {ok:false,reason:"Your finance mandate says no borrowing"};
  if(dm&&debtTotal(s)+amount>turn*(dm==="modest"?.25:.5))return {ok:false,reason:"Above the borrowing ceiling in your finance mandate"};
  if(service>weekly*line)return {ok:false,reason:"The bank says no: repayments would take "+round(service/weekly*100)+"% of weekly income (their line is "+round(line*100)+"%)"};
  return {ok:true};
}
// A conditional order reserves room for one quote, never a second cash account.
// Actual construction, operating effects and payments stay in the football engine.
function strategyDesk(game){
  const s=game.world,c=own(s),current=E.strategyStatus(s);
  const choices=Object.entries(E.CLUB_STRATEGIES).map(([key,x])=>({
    key,...x,preferred:E.RECRUITMENT_POLICIES[x.recruitment].name,
    wageLimit:Math.floor(c.finance.revenue*x.wages/52),
    reserve:E.strategyReserve({...s,owner:{...s.owner,strategy:{key}}},c),
    fit:c.coach?.style===x.coach
  }));
  return {current,choices,archives:s.owner.strategyArchive||[]};
}
function adoptStrategy(game,key){
 const s=game.world,d=E.CLUB_STRATEGIES[key],cur=s.owner.strategy;
 if(!Object.hasOwn(E.CLUB_STRATEGIES,key)||s.phase==="complete")throw Error("Review after the annual meeting");
 if(cur&&!cur.completed&&cur.key===key)throw Error("Already in force");
 if((s.ops.gov.locks?.["technical.profile"]||0)>s.ops.day&&s.owner.recruitmentPolicy!==d.recruitment)throw Error("Members locked the current recruitment profile");
 if(s.owner.sportingMeeting?.current?.status==="pending")throw Error("Resolve the sporting disagreement first");
 if(s.owner.boardMandate&&s.owner.boardMandate.year===s.year)throw Error("The board has set this season’s transfer mandate");
 W.apply(game,{type:"strategy",key});
 news(s,{kind:"chair",dept:"technical",title:"Three-season plan · "+d.name,text:d.goal});
}

// Each constituency weighs only its most recent review for twelve weeks.
// This is an observed outcome, never a claim that the project caused it.
const scrutiny={
  academy:["families","youth","One academy prospect improves or reaches the first team"],
  community:["families","members","Membership grows"],
  commercial:["business","commercial","Annual sponsorship grows"],
  hospitality:["business","commercial","Average home league gate receipts rise"],
  training:["young","firstteam","At least 1.5 points per league game"],
  analysis:["young","firstteam","At least 1.5 points per league game"],
  recovery:["oldguard","medical","Fewer players injured at review"],
  medical:["oldguard","medical","Fewer players injured at review"]
};
function evaluateOrder(s,x){
 const [group,dept,goal]=scrutiny[x.key],a=x.opened,b=x.review;
 let met=null,evidence="";
 if(x.key==="academy"){
   const cohort=reviewChange(a,b),advanced=cohort.improved+cohort.through;
   if(a.cohort.length){met=advanced>0;evidence=advanced+" of "+a.cohort.length+" progressed";}
 }else if(x.key==="community"){
   met=b.members>a.members;evidence=a.members+" → "+b.members+" members";
 }else if(x.key==="commercial"){
   met=b.sponsor>a.sponsor;evidence=eur(a.sponsor)+" → "+eur(b.sponsor)+" / year";
 }else if(x.key==="hospitality"){
   if(a.gate!=null&&x.homes>=2){
     const now=round(x.gate/x.homes);met=now>a.gate;evidence=eur(a.gate)+" → "+eur(now)+" per home game";
   }
 }else if(dept==="medical"){
   if(a.injured||b.injured){met=b.injured<a.injured;evidence=a.injured+" → "+b.injured+" injured";}
 }else if(x.games>=3){
   met=x.points>=1.5*x.games;evidence=x.points+" points in "+x.games+" league games";
 }
 const reaction=met==null?0:met?4:-4;
 if(reaction&&x.head===personOf(s,dept).name)govMemory(s,dept,reaction,x.name+" review · "+evidence);
 return {group,goal,met,evidence:evidence||"Insufficient evidence",reaction};
}

function developmentSnapshot(s){
  const c=own(s),o=s.ops;
  const home=o.ledger.filter(x=>x.home).slice(0,4);
  return {date:o.date,day:o.day,cash:round(c.finance.cash),vote:factionVote(s).yes,
    injured:c.players.filter(x=>x.injury>0).length,gate:home.length>=2?round(home.reduce((n,x)=>n+x.gate,0)/home.length):null,
    payroll:E.payroll(c),sponsor:E.commercialStatus(s).annual,fans:E.supporterOverview(c,s.year).fanbase,
    members:o.members.count,seats:c.capacity,rank:E.ownerRank(s),year:s.year,
    cohort:(c.academyProgramme?.players||[]).map(p=>({id:p.id,name:p.name,rating:p.rating})),
    levels:{...c.facilities},players:c.players.map(p=>p.id)};
}
function development(game){
  const s=game.world,o=s.ops;
  return o.development||={start:developmentSnapshot(s),orders:[],seasons:[]};
}
function reviewChange(a,b){
  const group=a.cohort.map(x=>{const p=b.cohort.find(y=>y.id===x.id);return {...x,delta:p?p.rating-x.rating:null,senior:b.players.includes(x.id)}});
  return {group,improved:group.filter(p=>p.delta>0).length,through:group.filter(p=>p.senior).length,
    joined:b.players.filter(id=>!a.players.includes(id)).length,left:a.players.filter(id=>!b.players.includes(id)).length};
}
// Project rights are separate from shirt sponsorship. Only signed money
// enters the accounts. A bonus never underwrites an order or a loan.
function projectBids(s,q,d,headroom,f){
 const c=own(s),bank=Math.floor(q.cost/2),check=bankDecision(s,bank);
 const audience=E.supporterOverview(c,s.year).fanbase||0;
 const rate=Math.min(.3,.12+.025*dlv(s,"commercial")+Math.min(.07,audience/25000)+.01*(c.facilities.commercial||0));
 const fixed=round(Math.min(q.cost*rate,c.finance.revenue*.035));
 const taken=d.orders.find(x=>x.finance?.partner&&x.finance.year===s.year);
 const blocked=taken?"Rights committed to "+taken.name:fixed<1?"No sponsor bid":"";
 const bids=[
   {id:"fixed",partner:"Weaver Mutual",advance:fixed,bonus:0,reason:blocked},
   {id:"target",partner:"Saltworks Group",advance:round(fixed*.4),bonus:round(fixed*1.3),reason:blocked},
   {id:"counter",partner:"Saltworks Group",advance:round(fixed*.8),bonus:round(fixed*.55),reason:blocked},
   {id:"bank",advance:bank,bonus:0,reason:check.reason||""}
 ];
 return bids.map(b=>{
   const loan=b.id==="bank"?{principal:bank,balance:bank,rate:.075,years:8}:null;
   const service=loan?debtSchedule([loan],416):[];
   const due=service.slice(0,f.weeks.length).reduce((n,x)=>n+x,0);
   const net=q.cost-b.advance;
   const gap=Math.max(0,Math.ceil(net+due-headroom));
   return {...b,year:s.year,net,gap,loan,service:Math.ceil(due),repay:round(service.reduce((n,x)=>n+x,0)),first:round(service[0]||0),
     end:round(f.end-net-due),reason:b.reason||(gap?eur(gap)+" more needed to protect reserves":"")};
 });
}
function projectReceipt(s,x,amount){
 const c=own(s);
 c.finance.cash+=amount;c.finance.income+=amount;s.ops.season.income+=amount;
 x.finance.received=(x.finance.received||0)+amount;
 news(s,{kind:"build",dept:"commercial",title:x.finance.partner+" paid "+eur(amount),text:x.name+" · one-off project rights"});
}
function debtSchedule(loans,weeks){
 const rows=loans.map(l=>({...l}));
 return Array.from({length:weeks},()=>rows.reduce((sum,l)=>{
   if(l.balance<=.5)return sum;
   const payment=l.balance*l.rate/52+Math.min(l.balance,l.principal/(52*l.years));
   l.balance-=Math.min(l.balance,l.principal/(52*l.years));
   return sum+payment;
 },0));
}
function developmentPlan(game,detail=false,onlyOrder=false){
  const s=game.world,c=own(s),d=development(game),b=E.clubBudget(s),f=forecast(game);
  const headroom=Math.floor(Math.min(b.minimumCash-b.reserve-b.worksReserve-b.clubService,f.low.cash-Math.max(b.reserve,f.floor)));
  const room=Math.max(0,headroom);
  const offers=(onlyOrder?[d.order.key]:Object.keys(FACILITIES)).map(key=>{
    const q=E.projectQuote(c,key,Infinity),fx=E.projectEffect(s,c,key);
    const [group,dept,goal]=scrutiny[key];
    return {...q,key,fx,goal,bids:!onlyOrder&&q.available&&!d.order&&s.phase!=="complete"?projectBids(s,q,d,headroom,f):[],group:FACTIONS[group].name,head:onlyOrder?d.order.head:personOf(s,dept).name,gap:Math.max(0,q.cost-headroom),reason:q.prerequisite||(q.level>=5?"Maximum level":q.active?"Under construction":"")};
  });
  const r=d.order,q=r&&offers.find(x=>x.key===r.key);
  const blocker=!r?"":q.level!==r.level?"Level changed":q.cost>r.limit?"Quote above limit":q.reason||
    (s.phase==="complete"?"Season review":q.gap?eur(q.gap)+" short of safe funding":"Ready for next review");
  const now=detail?developmentSnapshot(s):null;
  const payments=debtSchedule(s.ops.loans,f.weeks.length+104);
  const debt=[0,1,2].map(i=>round(payments.slice(f.weeks.length,f.weeks.length+i*52).reduce((n,x)=>n+x,0)));
  return {d,room,offers,debt,ready:!!q&&q.level===r.level&&q.cost<=r.limit&&q.available&&s.phase!=="complete"&&!q.gap,blocker,low:f.low,end:f.end,floor:Math.max(b.reserve,f.floor),available:b.available,
    now,change:detail?reviewChange(d.start,now):null,active:d.orders.filter(x=>!x.review&&!x.cancelled),
    annual:b.annualOperating+52*weekly(s).net};
}
function investmentOrder(game,a){
  const s=game.world,d=development(game);
  if(a.cancel){
    if(!d.order||d.order.id!==a.id)throw Error("Check the project status");
    d.orders.find(x=>x.id===a.id).cancelled=s.ops.date;
    news(s,{kind:"decision",dept:"finance",title:"Released the reserve for "+d.order.name});
    d.order=null;return;
  }
  const q=developmentPlan(game).offers.find(x=>x.key===a.key);
  if(d.order||!q?.available||q.cost!==a.limit||q.level!==a.level||s.phase==="complete")throw Error("Check the latest quote");
  const x={id:s.ops.nextId++,name:q.name,key:q.key,level:q.level,limit:q.cost,weeks:q.weeks,head:q.head,goal:q.goal,group:q.group,upkeep:q.fx.upkeep,before:developmentSnapshot(s)};
  if(a.bid){
    const bid=q.bids.find(b=>b.id===a.bid);
    if(!bid||bid.reason||bid.advance!==a.advance||bid.bonus!==a.bonus||bid.year!==a.year)throw Error("Review the latest funding terms");
    // Credit only during approval. Restore cash if the engine vetoes the start.
    const c=own(s),cash=c.finance.cash;
    c.finance.cash+=bid.advance;
    try{startFacility(game,x.key);}catch(e){c.finance.cash=cash;throw e;}
    c.finance.cash-=bid.advance;
    x.started=s.ops.date;x.paid=q.cost;x.finance={...bid};
    if(bid.loan){
      s.ops.loans.push({...bid.loan,name:"Facility loan · "+x.name,projectId:x.id});
      c.finance.cash+=bid.advance;c.finance.borrowed=(c.finance.borrowed||0)+bid.advance;
    }else projectReceipt(s,x,bid.advance);
    d.orders.unshift(x);return;
  }
  d.orders.unshift(x);d.order=x;
  news(s,{kind:"decision",dept:"finance",title:"Protected up to "+eur(q.cost)+" for "+q.name,text:"Finance checks the forecast before releasing payment."});
  serviceDevelopment(game);
}
function serviceDevelopment(game){
  const s=game.world,d=development(game),o=s.ops,c=own(s);
  // JSON saves can restore the current order as a separate object.
  if(d.order){
    const x=d.orders.find(a=>a.id===d.order.id);
    d.order=x||null;
    if(x){
      const p=c.projects.find(p=>p.type===x.key);
      if(p||c.facilities[x.key]>x.level){
        x.started=o.date;x.paid=p?.cost??null;d.order=null;
      }else if(developmentPlan(game,false,true).ready){
        d.order=null;
        try{startFacility(game,x.key);}
        catch(e){d.order=x;throw e;}
        x.started=o.date;x.paid=c.projects.at(-1).cost;
      }
    }
  }
  for(const x of d.orders){
    if(!x.started||x.review||x.cancelled)continue;
    if(!x.opened&&c.facilities[x.key]>x.level){
      x.opened=developmentSnapshot(s);x.games=0;x.points=0;x.gate=0;x.homes=0;
      news(s,{kind:"build",dept:"ground",title:x.name+" opened",text:"Review after eight weeks of operation."});
    }
    if(x.opened&&o.day-x.opened.day>=56){
      x.review=developmentSnapshot(s);x.change=reviewChange(x.before,x.review);x.verdict=evaluateOrder(s,x);
      if(x.finance?.bonus&&x.verdict.met===true)projectReceipt(s,x,x.finance.bonus);
      news(s,{kind:"chair",dept:"finance",title:x.name+" · eight-week review",text:x.group+" · "+x.verdict.evidence+". See the investment record."});
    }
  }
}

function capital(game){
  const s=game.world,b=E.clubBudget(s);
  const rows=s.ops.projects.filter(p=>p.status!=="awaiting-grant").map(p=>{
    const daily=(p.cost-(p.grantAmount||0))/p.days,remaining=Math.max(0,p.cost-(p.grantAmount||0)-p.paid);
    const mode=p.status==="held"?"hold":p.protectedFunds?"protect":"daily";
    return {id:p.id,name:p.name,remaining,daily,left:p.left,mode,paused:p.status==="paused"};
  });
  return {rows,available:b.available,protected:b.worksReserve||0,minimum:b.minimumCash,reserve:b.reserve};
}
function setCapital(s,a){
  const p=s.ops.projects.find(x=>x.id===a.id);
  if(!p||p.status==="awaiting-grant"||!["hold","daily","protect"].includes(a.mode))throw Error("Check the project again");
  if(a.mode==="hold")p.status="held";
  else if(p.status==="held")p.status="building";
  p.protectedFunds=a.mode==="protect";
}
function builds(s){
  const o=s.ops,c=own(s);
  for(const p of [...o.projects].sort((a,b)=>Number(!!b.protectedFunds)-Number(!!a.protectedFunds))){
    if(p.status==="awaiting-grant"||p.status==="held")continue;
    const daily=(p.cost-(p.grantAmount||0))/p.days,from=p.restricted||0;
    if(p.status==="paused"){if(c.finance.cash>daily*7){p.status="building";news(s,{title:"Work resumes: "+p.name,kind:"build"});}else continue;}
    let pay=daily;if(from>0){const r=Math.min(from,(p.grantAmount||0)/p.days);p.restricted-=r;}
    if(c.finance.cash<pay&&p.funding!=="loan"){p.status="paused";news(s,{title:"Work stopped: "+p.name,text:"The contractor downs tools until the club can pay.",chain:["cash €"+round(c.finance.cash).toLocaleString("en-GB"),"needs €"+round(pay)+" a day"],kind:"build",pause:true});continue;}
    c.finance.cash-=pay;c.finance.expenses+=pay;p.paid+=pay;p.left--;o.season.costs+=pay;
  }
  for(const p of o.projects.filter(p=>p.left<=0)){
    const a=o.assets[p.asset];if(!p.refurb)a.level=p.level;a.condition=100;
    for(const r of o.retailReviews||[])if(r.wait===p.id)r.wait=null;
    if(o.groundPlan?.id===p.id)o.groundPlan.open=o.date;
    o.projects=o.projects.filter(x=>x!==p);o.month.opened.push(p.name);
    news(s,{title:"Opened: "+p.name,text:p.refurb?"As good as new.":ASSETS[p.asset].name+" now: "+ASSETS[p.asset].levels[a.level].name+".",kind:"open",chain:["Members' trust +1.5"]});
    trustShift(s,1.5,"Opened: "+p.name);
    first(s,"project","finished project",p.name+" is done.",1);
    if(p.asset==="pitch"&&a.level===2)first(s,"3g","3G pitch","Seven days a week of football at the club.",2);
  }
}
function grants(s){
  const o=s.ops;
  for(const g of o.grants){
    if(g.status!=="pending"||o.day<g.decision)continue;
    const p=o.projects.find(x=>x.id===g.project);
    const chance=(o.policies.pitch==="community"?.55:.1)+Math.min(.3,o.members.count/6000)+(o.month.community>30?.1:0)+[0,0,.05,.1][dlv(s,"finance")]+Math.min(.1,womenTeams(s)*.03)+(own(s).departmentLeaders?.finance?.skills?.funding||0)/1000;
    const yes=hash01(s.seed+":grant:"+g.id)<chance;
    g.status=yes?"approved":"refused";
    if(!p)continue;
    if(yes){p.status="building";p.grantAmount=g.amount;p.restricted=g.amount;tag(s,"community",1);
      news(s,{title:"Grant approved: €"+g.amount.toLocaleString("en-GB"),text:"Restricted money: it can only be spent on "+p.name+". Condition: community use of the pitch.",chain:["pitch policy: "+POLICIES.pitch.options[o.policies.pitch],"members "+o.members.count],kind:"grant",pause:true});}
    else{o.retailReviews=o.retailReviews?.filter(r=>r.wait!==p.id);o.projects=o.projects.filter(x=>x!==p);
      news(s,{title:"Grant refused",text:"The grant body wants to see the pitch used by the community.",chain:["pitch policy: "+POLICIES.pitch.options[o.policies.pitch]],kind:"grant",pause:true});}
  }
}

// ---------------------------------------------------------------- people who address you
function events(s){
  const o=s.ops,c=own(s);
  // Expired questions resolve the quiet way.
  for(const p of o.pending.slice())if(o.day>=p.expires)answer(s,p.id,p.choices[p.choices.length-1].key,true);
  if(!o.grantOffered&&o.day>=24&&o.assets.pitch.level<2){o.grantOffered=true;
    news(s,{title:"The county FA calls about a 3G pitch",text:"The Football Foundation funds artificial pitches for clubs that open them to the community. Typical grant €390,000 of €420,000; the club finds the rest.",chain:["needs: community use of the pitch","the club pays the rest"],kind:"grant-offer",pause:true,expires:14,
      choices:[{key:"apply",label:"Apply for the grant",impact:[{text:"€390,000 grant if approved",good:true},{text:"Club pays €30,000 over 9 weeks",good:false},{text:"Pitch must serve the community",good:null}]},{key:"later",label:"Not now",impact:[{text:"Nothing happens",good:null}]}]});}
  if(!o.benefactor&&(o.day>=150||(c.finance.cash<2500&&o.day>40))){o.benefactor={offered:o.day,status:"offered"};
    news(s,{title:"A local businessman wants to invest €150,000",text:"He offers the money for a majority stake. That means turning the members' society into a company. Members must vote on it at an extraordinary meeting.",chain:["cash now €"+round(c.finance.cash).toLocaleString("en-GB"),"members' trust "+round(s.owner.confidence)+"/100","a vote needs majority support"],kind:"benefactor",pause:true,expires:14,
      choices:[{key:"put",label:"Put it to the members",impact:[{text:"+€150,000 if 75% vote yes",good:true},{text:"Members −12%, trust −8 if it passes",good:false},{text:"Trust −15 if it fails",good:false}]},{key:"decline",label:"Decline politely",impact:[{text:"Trust +3",good:true},{text:"The club stays the members'",good:true}]}]});}
  // The engine's own questions (stakeholder events, department proposals, signings)
  // reach the chairman through inbox() from the engine's desk; they are not copied here.
  for(const k of Object.keys(ASSETS)){const a=o.assets[k];if(a.condition<45&&!a.warned){a.warned=true;news(s,{title:ASSETS[k].name+" is worn",text:"Condition "+round(a.condition)+"/100: it now delivers less.",chain:["maintenance: "+POLICIES.upkeep.options[o.policies.upkeep]],kind:"wear"});}if(a.condition>=60)a.warned=false;}
}
function answer(s,id,key,automatic=false){
  const o=s.ops,p=o.pending.find(x=>x.id===id);if(!p)throw Error("Nothing to answer");
  if(!p.choices.some(x=>x.key===key))throw Error("Unknown answer");
  if(p.kind==="volunteers"&&key==="barManager"&&!dlv(s,"commercial")&&!o.hiring.some(h=>h.dept==="commercial")){
    checkHire(s,"commercial",1);
    o.gov.budgets.commercial=Math.max(DEPTS.commercial.wages[1],o.gov.budgets.commercial||0);
    setStaffing(s,"commercial",1);
  }
  o.pending=o.pending.filter(x=>x!==p);p.answered={key,day:o.day,automatic};
  const c=own(s);
  if(p.kind==="volunteers"){
    if(key==="evening")thanks(s);
    if(key==="carry")o.volunteers.morale=clamp(o.volunteers.morale-3,0,100);
  }
  if(p.kind==="grant-offer"&&key==="apply"){try{startProject(s,{asset:"pitch",funding:"grant"});}catch(e){news(s,{title:"Could not apply",text:e.message});}}
  if(p.kind==="benefactor"){
    if(key==="decline"&&automatic){o.benefactor.status="lapsed";news(s,{title:"The offer lapsed",text:"You never answered. He takes his money elsewhere.",kind:"benefactor"});}
    else if(key==="decline"){o.benefactor.status="declined";tag(s,"community",1.5);trustShift(s,3,"You kept the club in the members' hands");news(s,{title:"Offer declined",text:"Members hear about it. It goes down well.",kind:"benefactor"});}
    else{
      const turnout=round(o.members.count*(.25+s.owner.confidence/400)),yes=clamp(s.owner.confidence/100*.9+.08,0,1),pass=yes>=.75*.85;
      o.benefactor.status=pass?"accepted":"rejected";o.benefactor.vote={turnout,yes:round(yes*100)};
      if(pass){c.finance.cash+=150000;c.finance.income+=150000;tag(s,"benefactor",4);o.members.count=round(o.members.count*.88);trustShift(s,-8,"The club now has a majority owner");
        news(s,{title:"Members vote yes: €150,000 comes in",text:turnout+" members voted; "+round(yes*100)+"% in favour (75% needed). Some members cancel their membership.",chain:["cash +€150,000","members −12%","the backer now has a say"],kind:"benefactor",pause:true});}
      else{trustShift(s,-15,"You tried to sell the members' club");
        news(s,{title:"Members vote no",text:turnout+" members voted; "+round(yes*100)+"% in favour (75% needed). Many are angry that it was proposed at all.",chain:["members' trust −15"],kind:"benefactor",pause:true});
        if(s.owner.confidence<25&&!s.owner.ended)E.endTenure(s,"Voted out at an extraordinary meeting after the sale vote");}
    }
  }
  if(p.kind==="engine-event"){try{W.apply({schema:1,world:s,sequence:0,history:[]},{type:"event",key});}catch(e){}}
  if(p.kind==="proposal"){try{E.decideInfrastructure(s,key);if(key==="approve")tag(s,"football",.5);}catch(e){news(s,{title:"Proposal could not go ahead",text:e.message});}}
  return p;
}

// ---------------------------------------------------------------- chairman's verbs
// Community shares: members put money in; it is not repaid. Each issue in the
// same season raises less, because the same people are asked again.
function shareTarget(s){const o=s.ops,n=(o.shareIssues||[]).filter(x=>x.year===s.year).length,boost=(1+Math.min(.5,(o.media?.reach||0)/20000))*(dlv(s,"finance")>=3?1.3:1);return round(o.members.count*clamp(s.owner.confidence,5,100)/100*42*boost/(1+n*1.5)/100)*100;}
function shareIssue(s){
  const o=s.ops,c=own(s),n=(o.shareIssues||[]).filter(x=>x.year===s.year).length;
  const target=shareTarget(s);
  o.shareIssues=o.shareIssues||[];const issue={id:o.nextId++,year:s.year,start:o.day,end:o.day+28,target,raised:0};o.shareIssues.push(issue);
  tag(s,"community",1.5);
  news(s,{title:"Community share issue opens",text:"Members and townspeople can buy shares for four weeks. Expected about €"+target.toLocaleString("en-GB")+".",chain:[o.members.count+" members","trust "+round(s.owner.confidence)+"/100",n?"asked "+n+" time(s) already this season":"first issue this season"],kind:"shares"});
  return issue;
}
function shares(s){
  const o=s.ops,c=own(s);
  for(const x of o.shareIssues||[]){if(x.done)continue;const part=x.target/28*(.6+s.owner.confidence/125);x.raised+=part;c.finance.cash+=part;c.finance.income+=part;
    if(o.day>=x.end){x.done=true;news(s,{title:"Share issue closed: €"+round(x.raised).toLocaleString("en-GB")+" raised",text:"Equity, not a loan: nothing to repay.",kind:"shares"});first(s,"shares","community share issue","Members invested in their own club.",1);}}
}
function fire(s,role){const o=s.ops;if(!o.staff[role])throw Error("Not employed");delete o.staff[role];news(s,{title:STAFF[role].name+" let go",kind:"staff"});}
// Binding members' motions hold on every route: chairman, mandate, case, alliance or head.
const POLICY_LOCK={pitch:"ground.pitch",bar:"commercial.bar"};
function bound(s,lock){return (s.ops.gov?.locks?.[lock]||0)>s.ops.day;}
function guardPolicy(s,key,value){const L=POLICY_LOCK[key];if(L&&bound(s,L)&&s.ops.policies[key]!==value)throw Error("The members bound this for the season");}
function guardTickets(s,value){if(bound(s,"commercial.tickets")&&(own(s).ticketing?.policy||"balanced")!==value)throw Error("The members bound ticket prices for the season");}
function setTickets(s,value){guardTickets(s,value);E.decideTicketing(s,value);}
function setPolicy(s,key,value){
  const o=s.ops;if(!POLICIES[key]?.options[value])throw Error("Unknown policy");if(o.policies[key]===value)return;guardPolicy(s,key,value);
  const from=o.policies[key];o.policies[key]=value;
  const tags={pitch:{community:"community",rental:"commercial",firstteam:"football"},bar:{low:"community",normal:null,high:"commercial"},upkeep:{patch:"prudence",normal:null,full:"football"}}[key][value];
  if(tags)tag(s,tags,1);
  const effects={pitch:{community:"More youth and women's teams, more members and volunteers; little rental income; more wear on grass",rental:"Rental income; community teams have to go elsewhere",firstteam:"The pitch stays in top condition; little income or community use"},bar:{low:"More people buy, less margin; members like it",normal:"",high:"More per pint, fewer pints"},upkeep:{patch:"Cheaper now, the ground wears much faster",normal:"",full:"Costs more, the ground stays like new"}}[key][value];
  if(alliance(s)?.stage==="trial")allianceDay(s);
  news(s,{title:POLICIES[key].label+": "+POLICIES[key].options[value],text:effects,chain:["was: "+POLICIES[key].options[from]],kind:"policy"});
  // The grant condition: a 3G pitch funded for the community must stay open to it.
  if(key==="pitch"&&value!=="community"&&o.grants.some(g=>g.status==="approved"))trustShift(s,-3,"The grant pitch is closed to the community");
}
const ROLE_DEPT={barManager:"commercial",coordinator:"volunteers",groundsman:"ground"};
function act(game,a){
  const s=game.world;if(s.owner.ended)throw Error("Tenure ended");if(!s.ops)init(game);initDepts(s);
  let r=null;
  switch(a.type){
    case "strategy":return adoptStrategy(game,a.key);
    case "wage-horizon":{
      const d=development(game);
      if(![1,3].includes(a.years))throw Error("Choose a valid period");
      d.through=s.year+a.years-1;
      news(s,{kind:"decision",dept:"technical",title:"Carry squad wage policy through "+d.through+"/"+String(d.through+1).slice(-2)});
      break;
    }
    case "investment":investmentOrder(game,a);break;
    case "retail-watch":{
      if(s.ops.retailReviews?.some(r=>!r.done))throw Error("A review is already running");
      retailReview(s,"Current operation",null);s.ops.retailReviews[0].observe=true;
      news(s,{kind:"chair",dept:"commercial",title:"Hold spending for review",text:"New commercial hiring paused until three league home games have been reviewed."});return null;
    }
    case "retail-resume":{
      const watch=s.ops.retailReviews?.find(r=>r.observe&&!r.done);
      if(!watch)throw Error("Review closed");
      watch.observe=false;
      news(s,{kind:"chair",dept:"commercial",title:"Commercial hiring restored",text:"The three-game review continues."});break;
    }
    case "head-order":return headOrder(game,a);
    case "budget":case "budget-plan":case "mandate":case "back":case "warn":case "replace-head":case "collide":case "request":case "board-talk":case "board-portfolio":case "egm-now":case "mandate-plan":return govAct(game,a);
    case "meeting-defer":{const m=s.ops.meeting;if(m&&!m.deferred.includes(a.dept))m.deferred.push(a.dept);news(s,{title:"Request put off at the monthly meeting",text:(DEPTS[a.dept]?.name||"")+": not this month.",kind:"meeting",dept:a.dept});return null;}
    case "case":caseResolve(game,a.id,a.choice);break;
    case "perf-fix":{const dg=diagnose(s,a.dept);if(!dg.fix)throw Error("Nothing to fix");act(game,dg.fix.act);govMemory(s,a.dept,8,"You fixed what held me back");news(s,{title:"You back "+personOf(s,a.dept).name+" and fix the cause",text:dg.fix.label+".",kind:"staff",dept:a.dept});return null;}
    case "meeting-close":{if(s.ops.meeting)s.ops.meeting.closed=true;news(s,{title:"Monthly meeting closed",kind:"meeting",dept:"club"});return null;}
    case "build":r=startProject(s,a);break;
    case "facility":return startFacility(game,a.key);
    case "stand":r=E.buildEstate(s,a.kind,a.index||0,!!a.finance);if(a.kind==="expand")recordExtension(s,a.index||0,r);tag(s,a.kind==="expand"?"football":"community",1);news(s,{title:"Started: "+E.estateQuote(s,own(s),a.kind,a.index||0)?.name,kind:"build"});break;
    case "policy":setPolicy(s,a.key,a.value);break;
    case "ticketing":setTickets(s,a.key);tag(s,a.key==="accessible"?"community":a.key==="premium"?"commercial":"prudence",1);news(s,{title:"Ticket prices: "+a.key,kind:"policy"});break;
    case "hire":r=setStaffing(s,ROLE_DEPT[a.role],Math.max(1,dlv(s,ROLE_DEPT[a.role])));break;
    case "fire":setStaffing(s,ROLE_DEPT[a.role],0);break;
    case "staffing":r=setStaffing(s,a.dept,a.level);break;
    case "team":addTeam(s,a.team);break;
    case "outreach":launchOutreach(game,a);placeBet(s,{key:"camp:"+s.ops.day,kind:"campaign",name:"Supporter outreach",cost:0,base:{members:s.ops.members.count,reach:round(s.ops.media?.reach||0)}});break;
    case "trait":buyTrait(s,a.key);break;
    case "shares":r=shareIssue(s);break;
    case "youth-priority":{
      const c=own(s),academy=c.academyProgramme;
      if(!academy||(s.phase!=="summer"&&E.WEEKS-s.week<8)||s.phase==="complete"||academy.priority?.left>0)throw Error("No new coaching block available");
      if(!academy.players.some(p=>p.pos===a.pos))throw Error("No players on that line");
      academy.priority={pos:a.pos,left:8,ratings:Object.fromEntries(academy.players.map(p=>[p.id,p.rating]))};
      news(s,{kind:"decision",dept:"youth",title:"U18 coaching priority · "+a.pos,text:"Eight training weeks. The last completed group gets first consideration for senior places."});
      break;
    }
    case "fund-assistant":case "director-course":startOfficeWork(game,a);break;
    case "watch-player":{
      const o=s.ops;if(!own(s).players.some(p=>p.id===a.id)&&!own(s).academyProgramme?.players.some(p=>p.id===a.id))throw Error("Player has moved");
      const ids=new Set(o.watchPlayers||[]);
      if(ids.has(a.id))ids.delete(a.id);else ids.add(a.id);
      o.watchPlayers=[...ids];break;
    }
    case "capital":setCapital(s,a);break;
    case "ground-plan":r=launchGround(game,a);break;
    case "ground-crew":{
      const p=s.ops.groundPlan;if(!p||p.done||p.id!==a.id)throw Error("Project closed");
      p.crew=!!a.on;break;
    }
    case "thanks":thanks(s);break;
    case "answer":r=answer(s,a.id,a.key);break;
    default:throw Error("Unknown action "+a.type);
  }
  game.history.push({id:++game.sequence,type:"club",year:s.year,day:s.ops.day,action:JSON.parse(JSON.stringify(a))});
  return r;
}
function startFacility(game,key){
  const s=game.world,c=own(s);if(!FACILITIES[key])throw Error("Unknown facility");
  if(s.ops.development?.order?.key===key)throw Error("Release the investment order first");
  E.invest(s,key);tag(s,FACILITIES[key],1);
  const p=c.projects[c.projects.length-1];
  news(s,{title:"Started: "+E.PROJECTS[key].name,text:"€"+p.cost.toLocaleString("en-GB")+" · "+p.total+" weeks (engine facility: it changes the football)",kind:"build"});
  game.history.push({id:++game.sequence,type:"club",year:s.year,day:s.ops.day,action:{type:"facility",key}});
}

// ---------------------------------------------------------------- the clock
// One tick is one day. In the daily summer the engine steps every day; in the
// season it steps once a week, on the seventh day: that is matchday.
function seasonStart(s){
  const o=s.ops,c=own(s);
  if(o.audienceStart?.year!==s.year)o.audienceStart={year:s.year,fans:E.supporterOverview(c,s.year).fanbase,members:o.members.count,reach:o.media.reach};
  if(o.baseline?.year!==s.year){
    const commercial=E.commercialStatus(s);
    o.baseline={year:s.year,date:o.date,cash:c.finance.cash,members:o.members.count,
      annual:commercial.annual,players:{},buildings:{...c.facilities}};
  }
  for(const p of [...c.players,...(c.academyProgramme?.players||[])])if(!o.baseline.players[p.id])
    o.baseline.players[p.id]={date:o.date,rating:p.rating,value:p.value,skills:{...p.skills}};
  return o.baseline;
}
function academyRead(game){
  const s=game.world,c=own(s),a=c.academyProgramme;
  if(!a)return null;
  const base=seasonStart(s),plan=E.squadPlan(s);
  const players=a.players.map(p=>{
    const x=base.players[p.id],stats=p.clubSeason?.[c.id+":U18"]||{};
    return {id:p.id,name:p.name,pos:p.pos,age:p.age,nation:p.nation,rating:p.rating,injury:p.injury,
      skills:p.skills,start:x,minutes:stats.observedMinutes||0,goals:stats.goals||0,
      history:(p.academyHistory||[]).filter(x=>x.type==="match").slice(0,4)};
  });
  const lines=plan.positions.map(n=>{
    const list=players.filter(p=>p.pos===n.pos&&p.age>=17).sort((a,b)=>b.rating-a.rating);
    const preview={players,priority:{pos:n.pos,left:8}};
    return {pos:n.pos,need:n.gap,successors:n.succession,target:n.target,projected:n.projected,
      pool:list.length,closest:list[0],boost:round(100*(E.youthLoad(preview,n.pos)-1)),
      cost:round(100*(1-E.youthLoad(preview,"other")))};
  });
  return {players,lines,timeLeft:s.phase==="summer"||E.WEEKS-s.week>=8,td:plan.td,level:E.facility(c,"academy"),block:a.priority,priority:a.intakePriority,
    intake:a.lastIntake,history:a.intakeHistory||[],senior:c.players.filter(p=>p.academyClub===c.id).map(p=>({id:p.id,name:p.name,minutes:p.clubSeason?.[c.id]?.observedMinutes||0}))};
}
function seasonRoom(game){
  const s=game.world,o=s.ops,c=own(s);
  initDepts(s);
  const base=seasonStart(s),paths=E.pathwayStatus(s),partners=E.commercialStatus(s);
  const heads=Object.keys(DEPTS).map(k=>{
    const h=o.gov.heads[k],x=kpiOf(s,k);
    return {key:k,name:personOf(s,k).name,department:DEPTS[k].name,trust:round(h.trust),
      last:h.memory[0]?.text,red:h.red,state:kpiState(x),measure:x?.label||"No current target"};
  }).sort((a,b)=>Number(b.state==="red")-Number(a.state==="red")||a.trust-b.trust);
  return {base,heads,paths,partners,cash:c.finance.cash,members:o.members.count,year:s.year,
    reviews:s.owner.developmentReviews||{},watch:o.watchPlayers||[],backing:o.gov.board.filter(b=>b.support>=50).length};
}
function tick(game){
  const s=game.world;if(!s.ops)init(game);const o=s.ops;initDepts(s);
  directorSeason(game);seasonStart(s);youthCredit(game);
  if(s.owner.ended)return {ended:s.owner.ended};
  const before=o.nextId,records=[];
  reviewHeads(s);
  let record=null;
  if(s.phase==="complete"){seasonEnd(game);return {season:true,pause:true,news:o.news.filter(n=>n.id>=before)};}
  const daily=E.dailySummerActive(s);
  if(daily){W.step(game,{check:false});record=game.history[game.history.length-1];o.date=E.calendarNow(s);}
  else{
    // Follow the engine's own calendar: step whenever its next date has come.
    // Winter and window steps take no calendar time, so a day can hold several.
    o.date=addDays(o.date,1);
    for(let n=0;n<4&&s.phase!=="complete"&&!s.owner.ended&&E.calendarDate(s.year,E.calendarTick(s)+1)<=o.date;n++){W.step(game,{check:false});records.push(game.history[game.history.length-1]);}
  }
  const block=own(s).academyProgramme?.priority;
  if(block?.results&&!block.reported){
    block.reported=true;
    news(s,{kind:"staff",dept:"youth",title:"U18 review · "+block.pos+" first in line this summer",
      text:block.results.map(x=>x.name+" "+(x.delta>=0?"+":"")+x.delta).join(" · ")});
  }
  courseDay(s);
  if(record)records.push(record);
  o.day++;
  for(const record of records){
    const c=own(s);
    for(const m of record.matches){if(m.h===c.id&&m.league===c.league&&m.gate!=null&&!m.friendly&&!daily)matchday(s,record,m);
      else if(m.a===c.id||daily){const opp=s.clubs[m.h===c.id?m.a:m.h]?.name||"";news(s,{title:(m.h===c.id?"Home":"Away")+": "+s.clubs[m.h]?.name+" "+m.hg+"–"+m.ag+" "+s.clubs[m.a]?.name,text:daily?"Pre-season friendly":"League",kind:"match"});}}
    for(const r of (record.clubReports||[]).slice(0,3)){const t=typeof r==="string"?r:(r.text||r.message||JSON.stringify(r));news(s,{title:t.replace(/\s*Confidence -?\d+\/100\.?/g,""),kind:"engine",dept:engineDept(t)});}
  }
  if(records.some(r=>(r.matches||[]).some(m=>m.league===own(s).league&&(m.h===own(s).id||m.a===own(s).id)))&&s.phase!=="summer"){const tb=E.sortedTable(s,own(s).league);o.rankLog=(o.rankLog||[]).concat([{date:o.date,rank:tb.findIndex(r=>r.id===own(s).id)+1}]).slice(-60);}
  if(s.phase!=="summer")for(const r of records)for(const m of r.matches||[])if((m.h===own(s).id||m.a===own(s).id)&&m.league===own(s).league)storyMatch(game,r,m);
  if(o.development)for(const x of o.development.orders.filter(x=>x.opened&&!x.review))
    for(const rec of records)for(const m of rec.matches||[]){
      const c=own(s);if(m.league!==c.league||m.friendly||(m.h!==c.id&&m.a!==c.id))continue;
      if(m.h===c.id&&Number.isFinite(m.gate)){x.homes=(x.homes||0)+1;x.gate=(x.gate||0)+m.gate;}
      const diff=(m.hg-m.ag)*(m.h===c.id?1:-1);x.games++;x.points+=diff>0?3:diff===0?1:0;
    }
  moves(s);
  day(s);
  if(!s.owner.ended&&o.development)serviceDevelopment(game);
  if(s.owner.ended&&s.phase==="complete"&&!o.seasons?.some(x=>x.year===s.year))seasonEnd(game);
  if(o.gov.football?.year!==s.year)directorSeason(game);
  trackTalks(s);govDay(game);directorMonth(game);govCases(game);govEgm(s);politicsDay(game);if(!s.owner.ended)allianceDay(s);
  const fresh=o.news.filter(n=>n.id>=before);
  return {record:records.length>0,matchday:fresh.some(n=>n.kind==="match"),pause:fresh.some(n=>n.pause),news:fresh,ended:s.owner.ended||null};
}
// The members' AGM: the chair stands for re-election every year. Turnout and the
// vote follow trust; a simple majority keeps you in office.
function reelection(s){
  const a=alliance(s);
  if(a&&!a.closed){
    const pending=s.ops.gov.cases.find(x=>x.kind==="alliance");
    if(pending){signDeal(s,null);s.ops.gov.cases=s.ops.gov.cases.filter(x=>x!==pending);}
    a.closed=true;
    dispatch(s,a,"AGM · "+a.names,a.pair.map(k=>FACTIONS[k].short+" "+(a.delta[k]>0?"+":"")+(a.delta[k]||0)+" pts").join(", ")+(a.stage==="trial"?". Six weeks not completed.":"."));
  }
  const o=s.ops,t=s.owner.confidence,turnout=round(o.members.count*clamp(.18+Math.abs(t-50)/180,.15,.5)),fv=factionVote(s),yes=fv.yes;
  const r={year:s.year,turnout,yes,elected:yes>=50,factions:fv.rows};o.elections=o.elections||[];o.elections.unshift(r);
  if(!r.elected&&!s.owner.ended)E.endTenure(s,"Not re-elected at the AGM: "+yes+"% of "+turnout+" voting members");
  return r;
}
function seasonEnd(game){
  const s=game.world,o=s.ops,c=own(s),rank=E.ownerRank(s),vote=s.owner.lastVote,verdict=promiseVerdict(s),tierBefore=c.tier,target=s.owner.objective?.target;
  const market=E.audienceMarket(s);
  o.audienceYears=[{year:s.year,fans:E.supporterOverview(c,s.year).fanbase,members:o.members.count,reach:market.reach,label:market.label},...(o.audienceYears||[])].slice(0,10);
  const election=s.owner.ended?null:reelection(s);
  if(target&&rank<=target)xp(s,50,"Beat the board's target: "+ord(rank)+" (target "+ord(target)+")");
  if(election?.elected)xp(s,election.yes>=70?50:30,"Re-elected with "+election.yes+"%");
  const R_=storyState(s).records,sc=c.players.slice().sort((x,y)=>(seasonOf(s,y).goals||0)-(seasonOf(s,x).goals||0))[0];
  const sum={scorer:sc&&seasonOf(s,sc).goals?{name:sc.name,goals:seasonOf(s,sc).goals}:null,year:s.year,election,rank,league:s.leagues[c.league].name,attendance:o.season.matches?round(o.season.attendance/o.season.matches):0,cash:round(c.finance.cash),members:o.members.count,volunteers:o.volunteers.count,trust:round(s.owner.confidence),identity:identity(s).label,vote};
  development(game).seasons.unshift(developmentSnapshot(s));
  o.seasons=(o.seasons||[]);o.seasons.unshift(sum);
  news(s,{title:"Season "+s.year+"/"+String(s.year+1).slice(2)+" over: #"+rank+" in the "+sum.league,text:"Average crowd "+sum.attendance+" · cash €"+sum.cash.toLocaleString("en-GB")+" · "+sum.members+" members · "+sum.identity,
    chain:vote?[verdict?(verdict.met?"Promise kept: ":"Promise broken: ")+verdict.text+" ("+verdict.now+")":"",election?"Re-election: "+election.yes+"% for, "+election.turnout+" members voted"+(election.elected?" (elected)":" (not elected)")+" · "+election.factions.map(f=>f.name.replace("The ","")+" "+f.yes+"%"+(f.swing?" ("+(f.swing>0?"+":"")+f.swing+" deal)":"")).join(", "):"","AGM: "+vote.result+(vote.against.length?" (against: "+vote.against.join(", ")+")":""),"fans "+vote.fans+" · staff "+vote.staff+" · board/members "+vote.board]:null,kind:"season",pause:true});
  if(s.owner.ended)return;
  const oldRep=E.reputation(c),profile=E.footballRecord(c),year=s.year;
  W.rollover(game);
  const rep=E.reputation(own(s));
  o.repHistory=[{year,oldRep,rep,profile,rank,tierBefore},...(o.repHistory||[])].slice(0,10);
  news(s,{kind:"season",dept:"technical",title:"Reputation "+oldRep+" → "+rep+" · "+profile.label,text:"League finish "+ord(rank)+" · "+profile.home+"% academy minutes over "+profile.games+" recorded league games."});
  const intake=own(s).academyProgramme?.lastIntake;
  if(intake?.decisions.length){
    const signed=intake.decisions.filter(x=>!x.reason);
    news(s,{kind:"staff",dept:"youth",title:"Academy · "+signed.length+" senior deals from "+intake.decisions.length+" leavers",
      text:signed.length?signed.map(x=>x.name+" · "+x.pos+" · "+eur(x.wage)+"/wk").join(" / "):"See the academy for the reasons behind each release."});
  }
  if(own(s).tier<tierBefore)xp(s,200,"Promoted to the "+s.leagues[own(s).league].name);
  if(o.gov)o.gov.planSet=false;
  directorSeason(game);
  o.season={income:0,costs:0,matches:0,attendance:0,startCash:c.finance.cash};o.date=E.calendarNow(s);o.dow=0;
  news(s,{title:"New season: "+s.leagues[own(s).league].name,text:s.owner.objective?.text||"",kind:"season"});
}


// ---------------------------------------------------------------- previews and advice
// A preview is the same arithmetic as the game, run on a temporary change and undone.
function crowd(s){const c=own(s),cur=(c.ticketing?.policy)||"balanced",o=E.ticketingOptions(s).find(x=>x.key===cur);return round(c.fans?.homeGames?c.fans.attendance/c.fans.homeGames:o?.crowd||500);}
function measure(s,A){const t=takings(s,A),w=weekly(s),mood=moodParts(s,t.service,28*pitchUse(s).community).reduce((n,p)=>n+p[0],0);
  return {match:t.net,served:t.barServe+t.kioskServe,need:t.need.total,have:t.have,lost:t.lost,queue:t.queue,income:w.rent+w.hall+w.evening,upkeep:w.upkeep,wages:w.wages,community:w.community,hours:w.hours,mood};}
function trial(s,change,fn){
  const o=s.ops,keep=JSON.stringify({assets:o.assets,policies:o.policies,staff:o.staff,volunteers:o.volunteers,depts:o.depts,women:o.women,media:o.media});
  try{change(o);return fn();}finally{const k=JSON.parse(keep);o.assets=k.assets;o.policies=k.policies;o.staff=k.staff;o.volunteers=k.volunteers;o.depts=k.depts;o.women=k.women;o.media=k.media;}
}
const eur=n=>(n<0?"−€":"€")+Math.abs(round(n)).toLocaleString("en-GB");
function chipsFrom(a,b,A){
  const ch=[],d=(x,y)=>y-x,add=(text,good)=>ch.push({text,good});
  const m=d(a.match,b.match);if(Math.abs(m)>=5)add((m>0?"+":"−")+eur(Math.abs(m)).replace("−","")+" per home match",m>0);
  const sv=d(a.served,b.served);if(Math.abs(sv)>=10)add((sv>0?"+":"")+round(sv)+" fans served (crowd "+A+")",sv>0);
  if(a.queue&&!b.queue)add("No more queues at the gates",true);
  const inc=d(a.income,b.income);if(Math.abs(inc)>=5)add((inc>0?"+":"−")+eur(Math.abs(inc)).replace("−","")+" a week between matches",inc>0);
  const up=d(a.upkeep,b.upkeep);if(Math.abs(up)>=2)add((up>0?"+":"−")+eur(Math.abs(up)).replace("−","")+" upkeep a week",up<0);
  const wg=d(a.wages,b.wages);if(Math.abs(wg)>=2)add((wg>0?"+":"−")+eur(Math.abs(wg)).replace("−","")+" wages a week",wg<0);
  const nd=d(a.need,b.need);if(nd)add((nd>0?"+":"")+nd+" volunteer jobs per match",nd<0);
  const hv=d(a.have,b.have);if(hv)add((hv>0?"+":"")+hv+" volunteers turning up",hv>0);
  const cm=d(a.community,b.community);if(Math.abs(cm)>=1)add((cm>0?"+":"")+round(cm)+" hours of community football a week",cm>0);
  const md=Math.round(d(a.mood,b.mood)*10)/10;if(md)add("Members: "+(md>0?"+":"")+md+" trust a month",md>0);
  const season=m*21+(inc-up-wg)*52;
  return {chips:ch,season:round(season)};
}
function preview(s,opt){
  const o=s.ops,c=own(s),A=crowd(s),base=measure(s,A);let r={chips:[],season:0},cost=0,time="",note="";
  const tagChip=k=>({text:"Feels like: "+IDENTITY[k].toLowerCase(),good:null});
  if(opt.type==="build"){
    const a=ASSETS[opt.asset];
    if(opt.refurb){const q=refurbQuote(s,opt.asset);cost=q.cost;time=q.days+" days";r=chipsFrom(base,trial(s,x=>{x.assets[opt.asset].condition=100;},()=>measure(s,A)),A);r.chips.unshift({text:"Condition "+round(o.assets[opt.asset].condition)+" → 100",good:true});}
    else{const q=quote(s,opt.asset,opt.level);if(!q||q.max)return null;cost=q.cost;time=q.days+" days";
      r=chipsFrom(base,trial(s,x=>{x.assets[opt.asset].level=q.level;x.assets[opt.asset].condition=100;},()=>measure(s,A)),A);
      r.chips.unshift({text:serviceText(s,opt.asset)+" → "+trial(s,x=>{x.assets[opt.asset].level=q.level;},()=>serviceText(s,opt.asset)),good:true});
      if(opt.asset==="floodlights")r.chips.push({text:level(s,"pitch").rent?"Evening hire on the 3G pitch":"Adds evening hours once you have a 3G pitch",good:level(s,"pitch").rent?true:null});
      if(opt.asset==="pitch"&&q.grant)r.chips.push({text:"Grant possible: "+eur(q.grant)+" if the pitch serves the community",good:true});
      r.chips.push({text:"Members' trust +1.5 when it opens",good:true},tagChip(a.tag));}
  }
  else if(opt.type==="policy"){r=chipsFrom(base,trial(s,x=>{x.policies[opt.key]=opt.value;},()=>measure(s,A)),A);
    if(opt.key==="upkeep")r.chips.push({text:{patch:"The ground wears 80% faster",normal:"Normal wear",full:"The ground wears 55% slower"}[opt.value],good:opt.value==="full"?true:opt.value==="patch"?false:null});
    if(opt.key==="pitch")r.chips.push({text:"Pitch wear: "+{community:"high on grass",rental:"highest on grass",firstteam:"low"}[opt.value],good:opt.value==="firstteam"?true:level(s,"pitch").rent?null:false});}
  else if(opt.type==="hire"||opt.type==="fire"){return preview(s,{type:"staffing",dept:ROLE_DEPT[opt.role],level:opt.type==="hire"?Math.max(1,dlv(s,ROLE_DEPT[opt.role])):0});}
  else if(opt.type==="staffing"){const def=DEPTS[opt.dept],cur=dlv(s,opt.dept),lv=opt.level;
    r=chipsFrom(base,trial(s,x=>{x.depts[opt.dept].level=lv;},()=>measure(s,A)),A);
    if(lv>cur){cost=def.wages[lv]*2;time="starts in 10 days";}
    r.chips.unshift({text:def.effects[lv]==="—"?"Back to "+def.staff[lv].toLowerCase():def.effects[lv],good:lv>cur?true:lv<cur?false:null});
    const c_=own(s);for(const [role,per] of Object.entries(def.engineStaff||{})){const now=c_.staff[role],to=now+per*(lv-cur);r.chips.push({text:{assistant:"Coaching quality",recruitment:"Scouting quality",medical:"Medical quality"}[role]+" "+now+" → "+to,good:to>now});}
    if(opt.dept==="youth"&&lv>=1&&cur<1)r.chips.push({text:"Academy: one extra individual session a week",good:true});
    if(opt.dept==="media")r.chips.push({text:"Reach grows about "+(6+lv*22)+" a week before results and crowds",good:lv>cur});
    if(opt.dept==="members")r.chips.push({text:"Members join "+(35*lv)+"% faster than with volunteers",good:lv>cur});
    if(opt.dept==="women")r.chips.push({text:"Can run "+TEAM_CAP[lv]+" teams",good:lv>cur});
    if(opt.dept==="finance")r.chips.push({text:"Bank line "+[18,22,25,25][lv]+"% of income",good:lv>cur});}
  else if(opt.type==="team"){const before=womenWeek(s),after=trial(s,x=>{if(opt.team==="women"){x.women.women=true;x.women.players+=8;}else{x.women.girls++;x.women.players+=6;}},()=>womenWeek(s));cost=opt.team==="women"?2500:400;
    r={chips:[{text:"+"+(after.demand-before.demand)+" pitch hours a week needed",good:null},after.short>before.short?{text:"Council pitch hire +€"+round(after.hire-before.hire)+" a week",good:false}:{text:"Fits on our own pitch",good:true},{text:"+€"+round(after.fees-before.fees)+" subs a week",good:true},{text:"About +"+(opt.team==="women"?12:12)+" members over the season",good:true},{text:"One volunteer becomes the coach",good:false},tagChip("community")],season:round((after.fees-before.fees-(after.hire-before.hire))*52)};}

  else if(opt.type==="thanks"){cost=600;const n=thanksThisMonth(s);r=chipsFrom(base,trial(s,x=>{x.volunteers.morale=clamp(x.volunteers.morale+15/(1+n),0,100);},()=>measure(s,A)),A);r.chips.unshift({text:"Volunteer morale +"+round(15/(1+n)),good:true});}
  else if(opt.type==="shares"){const t=shareTarget(s);r={chips:[{text:"Raises about "+eur(t)+" over four weeks",good:true},{text:"Equity: nothing to repay",good:true},tagChip("community")],season:0};time="4 weeks";}
  else if(opt.type==="ticketing"){const opts=E.ticketingOptions(s),cur=opts.find(x=>x.key===((c.ticketing?.policy)||"balanced")),n=opts.find(x=>x.key===opt.key);if(!n)return null;
    const t0=takings(s,cur.crowd).net,t1=takings(s,n.crowd).net;
    r={chips:[{text:"Ticket €"+cur.price+" → €"+n.price,good:null},{text:"Expected crowd "+cur.crowd+" → "+n.crowd,good:n.crowd>=cur.crowd},{text:(t1>=t0?"+":"−")+eur(Math.abs(t1-t0)).replace("−","")+" at the bar and kiosk per match",good:t1>=t0}],season:0};
    if(n.sentimentChange)r.chips.push({text:"Supporters' mood "+(n.sentimentChange>0?"+":"")+n.sentimentChange,good:n.sentimentChange>0});}
  else if(opt.type==="facility"){const q=E.projectQuote(c,opt.key,Infinity),fx=E.projectEffect(s,c,opt.key);cost=q.cost;time=q.weeks+" weeks";
    r={chips:[{text:fx.text,good:true},{text:"+"+eur(fx.upkeep)+" upkeep a season",good:false}],season:round((fx.income||0)-fx.upkeep)};if(fx.income)r.chips.push({text:"+"+eur(fx.income)+" income a season",good:true});r.chips.push(tagChip(FACILITIES[opt.key]));if(q.prerequisite)note=q.prerequisite;}
  else if(opt.type==="stand"){const q=E.estateQuote(s,c,opt.kind,opt.index||0);if(!q)return null;cost=q.cost;time=q.weeks+" weeks";const st=E.estateSummary(c).stands[opt.index||0];
    r={chips:[],season:0};
    if(opt.kind==="expand"){
      const e=extensionCase(s,opt.index||0,q);
      r.season=e.net;
      r.chips.push({text:eur(q.income)+" forecast extra gate per season · upkeep change "+eur(e.upkeep),good:e.net>0},
        {text:e.needed+" extra full-price admissions per home match for ten-year payback before interest",good:e.needed<=q.seats?null:false});
    }
    if(opt.kind==="expand")r.chips.push({text:"+"+q.seats+" places (capacity "+c.capacity+" → "+(c.capacity+q.seats)+")",good:true},{text:"More seats only fill when you sell out; average crowd "+A,good:A>c.capacity*.85?true:null});
    if(opt.kind==="roof")r.chips.push({text:"Covered stand: counts for ground grading",good:true});
    if(opt.kind==="renovate")r.chips.push({text:"Condition "+st.condition+" → 100",good:true},{text:st.condition<45?"Reopens the quarter the safety officer closed":"Below 45 a quarter of the stand closes",good:st.condition<45?true:null});
    if(q.closure)r.chips.push({text:q.closure+" places closed while building",good:false});
    if(q.reason)note=q.reason;r.chips.push({text:"Members' trust +1.5 when it opens",good:true});}
  return {cost,time,note,chips:r.chips,season:r.season,payback:cost&&r.season>0?Math.round(cost/r.season*10)/10:null,crowd:A};
}
function thanksThisMonth(s){return (s.ops.thanks||[]).filter(d=>s.ops.day-d<28).length;}
function thanks(s){
  const o=s.ops,c=own(s),n=thanksThisMonth(s),gain=15/(1+n);
  c.finance.cash-=600;c.finance.expenses+=600;o.volunteers.morale=clamp(o.volunteers.morale+gain,0,100);(o.thanks=o.thanks||[]).push(o.day);tag(s,"community",.5);
  news(s,{title:"Volunteers' evening",text:"Curry, a quiz and a thank-you speech. Morale "+round(o.volunteers.morale)+"/100.",chain:n?["the "+(n+1)+"th this month: it means less each time"]:null,kind:"volunteers"});
}
// The things that most need the chairman now, each with one way to act on it.
function advice(s){
  const o=s.ops,c=own(s),A=crowd(s),t=takings(s,A),last=o.ledger.find(x=>!x.week),out=[],m=money(s);
  const up=k=>{const q=quote(s,k);return q&&!q.max&&!q.active?{type:"build",asset:k,level:q.level}:null;};
  if(t.staffing<.95)out.push({key:"volunteers",bad:true,icon:"people",title:"Too few volunteers",text:t.have+" turn up for "+t.need.total+" matchday jobs. Counters stay empty.",act:{type:"thanks"},label:"Volunteers' evening · €600"});
  else if(t.barServe<A*.8&&up("bar")&&!o.projects.some(p=>p.asset==="bar"))out.push({key:"bar",bad:true,icon:"bar",title:"The bar is too small",text:round(A-t.barServe)+" of "+A+" fans go without a drink · "+eur(t.lostBar)+" a match missed",act:up("bar"),label:"Upgrade the bar",sel:"bar"});
  else if(t.kioskServe<A*.8&&up("kiosk")&&!o.projects.some(p=>p.asset==="kiosk"))out.push({key:"kiosk",bad:true,icon:"kiosk",title:"The food runs short",text:round(A-t.kioskServe)+" fans go without food · "+eur(t.lostKiosk)+" a match missed",act:up("kiosk"),label:"Upgrade the kiosk",sel:"kiosk"});
  if(t.queue&&up("turnstiles")&&!o.projects.some(p=>p.asset==="turnstiles"))out.push({key:"gates",bad:true,icon:"gate",title:"Queues at the turnstiles",text:t.gates+" gates for "+A+" people",act:up("turnstiles"),label:"More turnstiles",sel:"turnstiles"});
  const worst=Object.entries(o.assets).filter(([k,a])=>a.condition<50&&!o.projects.some(p=>p.asset===k)).sort((a,b)=>a[1].condition-b[1].condition)[0];
  if(worst)out.push({key:"wear",bad:true,icon:"wrench",title:ASSETS[worst[0]].name+" is worn ("+round(worst[1].condition)+"%)",text:"Worn things deliver less and members notice.",act:{type:"build",asset:worst[0],refurb:true},label:"Overhaul · "+eur(refurbQuote(s,worst[0]).cost),sel:worst[0]});
  const stands=E.estateSummary(c).stands.map((x,i)=>({...x,i})).filter(x=>x.condition<50&&!(c.projects||[]).some(p=>p.estateKind&&p.stand===x.i));
  if(stands[0])out.push({key:"stand",bad:true,icon:"stand",title:stands[0].name+" stand is crumbling ("+stands[0].condition+"%)",text:"Below 45 the safety officer closes a quarter of it.",act:{type:"stand",kind:"renovate",index:stands[0].i},label:"Renovate",sel:"stand"+stands[0].i});
  if(m.cash<m.reserve)out.push({key:"cash",bad:m.cash<0,icon:"coin",title:m.cash<0?"The club is overdrawn":"Money is tight",text:"Cash "+eur(m.cash)+". Members can invest through a share issue.",act:{type:"shares"},label:"Open a share issue"});
  if(o.policies.pitch!=="community"&&pitchUse(s).community<2)out.push({key:"community",bad:false,icon:"ball",title:"No youth football at the ground",text:"Members want the pitch to serve the town.",act:{type:"policy",key:"pitch",value:"community"},label:"Open the pitch to the community"});
  const busy=o.projects.length+(c.projects||[]).length;
  if(!busy&&o.day>14){const opts=Object.keys(ASSETS).map(k=>({k,q:quote(s,k)})).filter(x=>x.q&&!x.q.max&&x.q.cost<=Math.max(0,m.free-m.reserve)).map(x=>({...x,p:preview(s,{type:"build",asset:x.k,level:x.q.level})})).filter(x=>x.p&&x.p.season>0).sort((a,b)=>a.p.payback-b.p.payback);
    const b=opts[0];out.push({key:"idle",bad:false,icon:"hammer",title:"Nothing is being built",text:"Members notice when nothing changes."+(b?" Best value now: "+b.q.name+" (pays back in "+b.p.payback+" seasons).":""),act:b?{type:"build",asset:b.k,level:b.q.level}:null,label:b?"Build "+b.q.name+" · "+eur(b.q.cost):null,sel:b?.k});}
  if(last&&last.attendance>=last.capacity*.95)out.push({key:"full",bad:false,icon:"stand",title:"The ground is full",text:last.attendance+" in a "+last.capacity+" ground. More places mean more gate money.",act:null,label:null,sel:"stand0"});
  const injured=c.players.filter(p=>p.injury>0).length;
  if(injured>=3&&dlv(s,"medical")<3&&!o.hiring.some(h=>h.dept==="medical"))out.push({key:"injuries",bad:true,icon:"cross",title:injured+" players injured",text:"A physio means fewer injuries and faster returns.",act:{type:"staffing",dept:"medical",level:dlv(s,"medical")+1},label:DEPTS.medical.staff[dlv(s,"medical")+1]+" · €"+DEPTS.medical.wages[dlv(s,"medical")+1]+"/wk"});
  const wf=womenWeek(s);if(wf.short>=2)out.push({key:"pitchhours",bad:false,icon:"star",title:"Girls' teams play on council pitches",text:wf.short+" hours a week hired at €35. Open our pitch to the community or build a 3G pitch.",act:o.policies.pitch!=="community"?{type:"policy",key:"pitch",value:"community"}:null,label:o.policies.pitch!=="community"?"Open the pitch to the community":null});
  return out.slice(0,5);
}
function nextMatch(s){
  if(E.dailySummerActive(s)){
    const f=s.summerSchedule?.find(x=>x.round*7>s.summerDay);
    if(f){const days=f.round*7-s.summerDay;return {home:f.home,opponent:s.clubs[f.opponent].name,oppId:f.opponent,date:addDays(s.ops.date,days),days,oppRank:null,friendly:true};}
  }
  const c=own(s),L=c.league,round_=s.playedRounds?.[L]||0,sch=s.schedules?.[L]?.[round_];if(!sch)return null;
  let due=s.week+1;while(due<=E.WEEKS&&E.roundTarget(s,s.schedules[L],due)<=round_)due++;
  if(due>E.WEEKS)return null;
  const pair=sch.find(p=>p[0]===c.id||p[1]===c.id);if(!pair)return null;
  const home=pair[0]===c.id,opp=s.clubs[home?pair[1]:pair[0]],date=E.calendarDate(s.year,E.SUMMER_ROUNDS+due);
  const days=Math.max(0,Math.round((new Date(date+"T12:00:00Z")-new Date(s.ops.date+"T12:00:00Z"))/864e5));
  const row=E.sortedTable(s,L),pos=row.findIndex(r=>r.id===opp.id)+1;
  return {home,opponent:opp.name,oppId:opp.id,date,days,oppRank:pos,friendly:false};
}

// ---------------------------------------------------------------- departments
// Twelve departments, all present from day one, small and mostly volunteer-run.
// Seven are the engine's own people (technical director, head coach, scouts, youth coach,
// medical, commercial, infrastructure, finance); women and girls, media, members and
// volunteers are new state kept here in world.ops. Every department has a head and a
// staffing level: volunteers, part-time, full-time, head with staff. Staffing costs
// wages every day and does something the world can measure:
//  - first team, technical, scouting and medical staff raise the engine's own staff
//    qualities (training, scouting confidence, injuries and recovery);
//  - youth part-time staff is the engine's academy specialist; more raises the youth coach;
//  - the others change the club layer's sums (matchday jobs, bar, bookings, wear, the bank,
//    grants, members, reach, teams).
const LEVEL_NAMES=["Volunteers","Part-time","Full-time","Head and staff"];
const DEPTS={
  technical:{name:"Technical",group:"football",icon:"plan",engine:"technical",head:"Technical director",
    does:"Makes the squad plan and coordinates first team, scouting, youth and medical.",
    staff:["The technical director alone","Part-time performance analyst","Full-time analyst","Analysis and planning team"],wages:[0,35,120,260],
    effects:["—","Scouting reports +2 sharper","+4 sharper","+6 sharper"],engineStaff:{recruitment:2}},
  firstteam:{name:"First team",group:"football",icon:"whistle",head:"Head coach",
    does:"Trains the players, picks the team and decides tactics. Nobody else does.",
    staff:["Manager and a volunteer assistant","Part-time goalkeeper and fitness coach","Full-time assistant coach","Full coaching staff"],wages:[0,55,160,340],
    effects:["—","Training +4 (team strength)","Training +8","Training +12"],engineStaff:{assistant:4}},
  scouting:{name:"Scouting",group:"football",icon:"eye",head:"Head of recruitment",
    does:"Watches players and writes dated reports for the technical director.",
    staff:["Volunteer scouts","Part-time head scout","Full-time head of recruitment","Recruitment team with data"],wages:[0,35,120,260],
    effects:["—","Reports +4 sharper","+8 sharper","+12 sharper"],engineStaff:{recruitment:4}},
  youth:{name:"Youth",group:"football",icon:"sprout",head:"Lead youth coach",
    does:"Runs the under-18s: training, matches and plans for young players.",
    staff:["Volunteer youth coaches","Part-time individual coach (paid from the academy budget)","Full-time academy manager","Academy staff and a college partner"],wages:[0,0,110,240],
    effects:["—","One extra individual session a week","Youth coaching +5","Youth coaching +10"]},
  medical:{name:"Medical",group:"football",icon:"cross",head:"Head of medical",
    does:"Treats injuries and manages the players' fitness.",
    staff:["A first-aid volunteer","Part-time physio","Full-time physio","Physio, doctor and sports scientist"],wages:[0,45,140,300],
    effects:["—","Fewer injuries, faster recovery (+5)","+10","+15"],engineStaff:{medical:5}},
  women:{name:"Women and girls",group:"football",icon:"star",head:"Women's and girls' organiser",
    does:"Runs girls' teams and, when started, a women's first team. They need pitch time and coaches.",
    staff:["A volunteer organiser","Part-time girls' coordinator","Full-time women's and girls' officer","Head of women's football with coaches"],wages:[0,35,120,260],
    effects:["Up to 2 teams","Up to 4 teams, players join faster","Up to 6 teams","Up to 9 teams"]},
  commercial:{name:"Commercial",group:"club",icon:"coin",engine:"commercial",head:"Commercial director",
    does:"Sponsors, ticket prices, the bar, the kiosk, the shop and room hire.",
    staff:["Volunteers behind the bar","Part-time bar manager","Full-time commercial manager","Commercial and events team"],wages:[0,55,170,360],
    effects:["—","Bar: 2 fewer volunteer jobs, +10% spend","Also +1 room booking a week, shop +10%","Also +1 booking, weekday bar +20%"]},
  media:{name:"Media",group:"club",icon:"mega",head:"Media officer",
    does:"Match reports, social media and the club's voice. Reach brings members and buyers.",
    staff:["A volunteer posts on social media","Part-time media officer","Full-time communications","Head of media with video"],wages:[0,35,120,260],
    effects:["Reach grows slowly","Reach grows faster; bad news softened 10%","Faster; softened 20%","Fastest; softened 30%"]},
  ground:{name:"Ground and matchday",group:"club",icon:"stadium",engine:"infrastructure",head:"Head of infrastructure",
    does:"The pitch, stands, turnstiles, floodlights, safety and the matchday itself.",
    staff:["A volunteer groundsman","Part-time groundsman","Full-time groundsman","Grounds and facilities team"],wages:[0,45,150,320],
    effects:["—","Wear 40% slower","Wear 55% slower","Wear 60% slower; overhauls −20%, builds −15% time"]},
  members:{name:"Members and town",group:"club",icon:"people",head:"Club secretary",
    does:"Members, the town, schools and local partners. The people who vote for you.",
    staff:["The volunteer secretary","Part-time community officer","Full-time community manager","Community team with schools programme"],wages:[0,35,120,260],
    effects:["—","Members join 35% faster; trust +0.25 a month","70% faster; +0.5","105% faster; +0.75"]},
  volunteers:{name:"Volunteers and people",group:"club",icon:"hand",head:"Volunteer coordinator",
    does:"Finds, deploys and keeps the volunteers and staff who run the club.",
    staff:["The secretary asks around","Part-time volunteer coordinator","Full-time people manager","People team with a paid matchday crew"],wages:[0,35,120,300],
    effects:["—","More recruits; morale recovers","Faster","Faster; paid crew does 4 matchday jobs"]},
  finance:{name:"Finance",group:"club",icon:"bank",engine:"finance",head:"Finance director",
    does:"One ledger: forecasts, the bank, grants and fundraising.",
    staff:["A volunteer treasurer","Part-time bookkeeper","Finance manager","Finance manager and fundraiser"],wages:[0,35,120,260],
    effects:["Bank lends up to 18% of income in repayments","22%","25%, grant bids +5%","25%, grant bids +10%, share issues +30%"]}
};
const ENGINE_KEY={technical:"technical",firstteam:"coach",scouting:"scouting",youth:"youth",medical:"medical",commercial:"commercial",ground:"infrastructure",finance:"finance"};
// Which ground assets, engine facilities and stands each department looks after.
const DEPT_ASSETS={commercial:["bar","kiosk","shop","hall"],ground:["turnstiles","floodlights","pitch","solar"]};
const DEPT_FACILITIES={firstteam:["training","analysis"],medical:["medical","recovery"],youth:["academy"],commercial:["commercial","hospitality"],members:["community"]};

function initDepts(s){
  const o=s.ops;if(o.depts){initGov(s);return;}
  o.depts=Object.fromEntries(Object.keys(DEPTS).map(k=>[k,{level:0,applied:{},head:null}]));
  // v2 saves: the bar manager, coordinator and groundsman become department staffing.
  if(o.staff?.barManager)o.depts.commercial.level=1;if(o.staff?.coordinator)o.depts.volunteers.level=1;if(o.staff?.groundsman)o.depts.ground.level=1;o.staff={};
  for(const k of ["members","volunteers","media","women"])o.depts[k].head=newHead(s,k,0);
  o.women={girls:1,women:false,players:14,acc:0};
  o.media={reach:1400,lastReach:1400,campaigns:[]};
  o.hiring=[];o.inboxSeen=o.inboxSeen||0;o.digests=[];
  // The chairman sets the squad need and signs the deals: the technical director asks first.
  try{E.setDepartmentAuthority(s,"technical","ask");}catch(e){}
  initGov(s);
}
function newHead(s,k,lv){const id="ops:"+s.owner.club+":"+k+":"+lv+":"+(s.ops.nextId++);return {name:E.personName(id,"ENG"),employment:LEVEL_NAMES[lv],since:s.ops.date};}
// Staffing on the engine side: add the difference between the new and the applied bonus.
function engineStaff(s,k){
  const c=own(s),d=s.ops.depts[k],def=DEPTS[k],lv=d.level;
  for(const [role,per] of Object.entries(def.engineStaff||{})){const want=per*lv,had=d.applied[role]||0;if(want!==had){c.staff[role]=clamp((c.staff[role]||40)+want-had,20,99);d.applied[role]=want;}}
  if(k==="youth"&&c.academyProgramme){const want=lv>=3?10:lv>=2?5:0,had=d.applied.coach||0;if(want!==had){c.academyProgramme.coach.quality=clamp(c.academyProgramme.coach.quality+want-had,20,99);d.applied.coach=want;}}
}
function setStaffing(s,k,lv){
  const o=s.ops,d=o.depts[k],def=DEPTS[k];if(!def)throw Error("Unknown department");
  if(!Number.isInteger(lv)||lv<0||lv>3)throw Error("Unknown staffing level");
  if(lv===d.level)return null;
  if(lv>d.level){
    checkHire(s,k,lv);
    if(def.wages[lv]>(o.gov.budgets[k]||0))throw Error("Raise the department limit first");
    {let kp=null;try{kp=kpiOf(s,k).value;}catch(e){}placeBet(s,{key:"staff:"+k+":"+lv+":"+s.year,kind:"staff",dept:k,name:DEPTS[k].name+": "+def.staff[lv],cost:0,wage:def.wages[lv]-def.wages[d.level],base:{kpi:kp}});}
    if(k==="commercial")retailReview(s,def.staff[lv],"hire");
  }else if(k==="commercial")o.retailReviews=o.retailReviews?.filter(r=>r.wait!=="hire");
  o.hiring=o.hiring.filter(h=>h.dept!==k);
  if(lv<d.level){
    if(k==="youth"&&d.level>=1&&lv<1){const a=own(s).academyProgramme;if(a)a.specialist=null;}
    d.level=lv;engineStaff(s,k);
    news(s,{title:def.name+": back to "+def.staff[lv].toLowerCase(),text:"Saves €"+(def.wages[d.level+1]||0)+" a week at most.",kind:"staff",dept:k});
    return null;
  }
  // Up: an advert, interviews and a start date. Two weeks' wages go on recruitment.
  const fee=def.wages[lv]*2,c=own(s);c.finance.cash-=fee;c.finance.expenses+=fee;
  const h={dept:k,level:lv,starts:o.day+10,head:newHead(s,k,lv),fee};o.hiring.push(h);
  news(s,{title:def.name+": advert out for "+def.staff[lv].toLowerCase(),text:"Interviews this week; starts in 10 days at €"+def.wages[lv]+" a week.",kind:"staff",dept:k});
  return h;
}
function hires(s){
  const o=s.ops;
  for(const h of o.hiring.slice()){if(o.day<h.starts)continue;o.hiring=o.hiring.filter(x=>x!==h);const d=o.depts[h.dept],def=DEPTS[h.dept];
    if(def.wages[h.level]>(o.gov.budgets[h.dept]||0)){
      if(h.dept==="commercial")o.retailReviews=o.retailReviews?.filter(r=>r.wait!=="hire");
      news(s,{dept:h.dept,kind:"staff",title:def.name+" appointment cancelled",text:"Pay no longer fits the limit. The recruitment fee was already spent."});continue;
    }
    if(h.dept==="commercial")for(const r of o.retailReviews||[])if(r.wait==="hire")r.wait=null;
    if(h.dept==="youth"&&h.level>=1&&!own(s).academyProgramme?.specialist){try{E.academySpecialist(s);}catch(e){news(s,{title:"Youth: the academy budget cannot fund an individual coach",text:e.message,kind:"staff",dept:"youth"});if(h.level<2)continue;}}
    d.level=h.level;if(!def.engine&&!ENGINE_KEY[h.dept]&&!d.head)d.head=h.head;else d.staffName=h.head.name;engineStaff(s,h.dept);
    news(s,{title:h.head.name+" starts: "+def.staff[h.level],text:def.effects[h.level],kind:"staff",dept:h.dept});
    first(s,"staff"+h.level,LEVEL_NAMES[h.level].toLowerCase()+" staff member",def.name+" now has "+def.staff[h.level].toLowerCase()+".",h.level>=2?1:0);
  }
}

// Women and girls: teams need pitch hours (2 a girls' team, 4 the women's team). What the
// club's own pitch cannot give, the club hires from the council at €35 an hour.
const TEAM_CAP=[2,4,6,9];
function womenTeams(s){const w=s.ops.women;return w?w.girls+(w.women?1:0):0;}
function womenWeek(s){
  const w=s.ops.women;if(!w)return {teams:0,fees:0,hire:0,demand:0,supply:0,short:0};
  const teams=womenTeams(s),demand=w.girls*2+(w.women?4:0),pu=pitchUse(s),supply=Math.min(demand,round(pu.community*.6));
  const short=Math.max(0,demand-supply),fees=w.players*250/52;
  return {teams,fees,hire:short*35,demand,supply,short,players:w.players};
}
function womenGrow(s){
  const w=s.ops.women;if(!w)return;const lv=dlv(s,"women"),room=(w.girls*16+(w.women?20:0))-w.players;
  w.acc+=room>0?(.6+lv*.5)*(1+(s.ops.media?.reach||0)/20000):-.3;
  while(w.acc>=1&&w.players<w.girls*16+(w.women?20:0)){w.players++;w.acc-=1;}
  if(w.acc<=-1){w.players=Math.max(0,w.players-1);w.acc+=1;}
}
function addTeam(s,kind){
  const o=s.ops,w=o.women,c=own(s),cap=TEAM_CAP[dlv(s,"women")];
  if(womenTeams(s)>=cap)throw Error("The organiser can run "+cap+" teams; more staff first");
  if(kind==="women"){if(w.women)throw Error("There is already a women's team");c.finance.cash-=2500;c.finance.expenses+=2500;w.women=true;w.players+=8;tag(s,"community",1.5);
    news(s,{title:"A women's first team is founded",text:"League entry, kit and a coach: €2,500. Needs 4 pitch hours a week.",kind:"women",dept:"women"});first(s,"women","women's team","1874 Northwich women play their first season.",2);}
  else{c.finance.cash-=400;c.finance.expenses+=400;w.girls++;w.players+=6;tag(s,"community",1);
    news(s,{title:"New girls' team",text:"Kit and FA registration €400. Needs 2 pitch hours a week and a volunteer coach.",kind:"women",dept:"women"});}
  o.volunteers.count=Math.max(4,o.volunteers.count-1);
}
// Media: reach is followers and readers. It grows with staff, wins, crowds and firsts.
function mediaWeek(s){
  const m=s.ops.media;if(!m)return;const c=own(s),lv=dlv(s,"media"),form=(c.form||[]).slice(-1)[0];
  const last=s.ops.ledger.find(x=>!x.week&&s.ops.day-x.day<7);
  const growth=6+lv*22+(form==="W"?25:0)+(last?last.attendance/60:0)+s.ops.media.campaigns.filter(d=>s.ops.day-d<7).length*90;
  const voice=s.ops.gov?.mandates?.media?.voice;m.reach=round(m.reach*.995+growth*(voice==="open"?1.25:voice==="closed"?.75:1));
}
function audiencePlan(game){
 const s=game.world,o=s.ops,c=own(s),fans=E.supporterOverview(c,s.year),market=E.audienceMarket(s);
 const base=Math.max(24,Math.min(180,Math.round(market.reach/55)))+dlv(s,"media")*6;
 const price=E.ticketPrice(c,s.leagues[c.league]);
 const recent=(o.outreachHistory||[]).slice(0,2);
 const options=[
  {key:"schools",name:"Schools and families",invites:base+20+10*(c.facilities?.community||0),priceShare:.5,cost:300+base*4},
  {key:"regional",name:"Regional coach service",invites:Math.min(100,base+10),priceShare:1,cost:500+base*4},
  {key:"members",name:"Membership desk",invites:0,priceShare:0,cost:240}
 ].map(x=>{
   const repeat=recent.filter(y=>y.key===x.key).length;
   const factor=1/(1+repeat*.5);
   const cash=Math.min(c.finance.cash-floorOf(s),E.clubBudget(s).available);
   return {...x,invites:round(x.invites*factor),factor,repeat,short:Math.max(0,Math.ceil(x.cost-cash))};
 });
 const next=(s.schedules[c.league]||[]).slice(s.playedRounds?.[c.league]||0).flatMap(r=>r.filter(([h])=>h===c.id).map(([,a])=>s.clubs[a].name)).slice(0,3);
 const spare=E.usableCapacity(c)-(E.ticketingOptions(s).find(t=>t.key===(c.ticketing?.policy||"balanced"))?.crowd??crowd(s));
 return {fans,market,price,spare,options,next,active:o.outreach,history:o.outreachHistory||[],members:o.members.count,
   first:o.audienceStart||{fans:fans.fanbase,members:o.members.count,reach:market.reach},archives:o.audienceYears||[]};
}
function launchOutreach(game,a){
 const s=game.world,c=own(s),o=s.ops;
 if(o.outreach||s.phase==="complete")throw Error("Wait until this programme finishes");
 const x=audiencePlan(game).options.find(x=>x.key===a.key);
 if(!x||x.cost!==a.cost)throw Error("Review the current proposal");
 if(x.short)throw Error("Insufficient cash after reserves");
 c.finance.cash-=x.cost;c.finance.expenses+=x.cost;o.season.costs+=x.cost;
 o.outreach={...x,id:o.nextId++,started:o.date,results:[]};
 o.media.campaigns.push(o.day);
 news(s,{title:x.name+" · three home league games",text:eur(x.cost)+" paid. The first results follow the next home league match.",kind:"decision",dept:"members"});
}
function audienceResult(plan,gate,att,service,sentiment,staff){
 const quality=clamp(service,0,1)*(.55+sentiment/200);
 const desk=plan.key==="members";
 const retained=desk?0:Math.round(gate.added*quality*(plan.key==="schools"?.25:.14));
 const prospects=desk?Math.min(att,200+staff*75)*plan.factor:gate.added;
 const joined=Math.round(prospects*quality*(desk?.085:.045)*(1+staff*.15));
 return {...gate,retained,joined,service:round(service*100)};
}
function settleAudience(s,m,service){
 const o=s.ops,c=own(s),plan=o.outreach,g=m.outreach;
 const before=E.audienceMarket(s);
 const eligible=g&&plan&&g.id===plan.id&&plan.results.length<3;
 o.audienceGates=[{regional:eligible&&plan.key==="regional"?g.added:0},...(o.audienceGates||[])].slice(0,12);
 if(eligible){
   const fans=E.supporterOverview(c,s.year);
   const x={...audienceResult(plan,g,m.attendance,service,fans.sentiment,dlv(s,"members")),opponent:s.clubs[m.a].name,date:o.date};
   plan.results.push(x);m.audienceResult=x;
   c.supporters=fans.fanbase+x.retained;o.members.count+=x.joined;
   o.media.reach+=x.added*(plan.key==="regional"?5:2)+x.joined;
   if(plan.results.length===3){
     const sum=k=>plan.results.reduce((n,r)=>n+r[k],0);
     o.outreachHistory=[plan,...(o.outreachHistory||[])].slice(0,12);
     delete o.outreach;
     news(s,{title:plan.name+" · final report",text:sum("retained")+" new supporters · "+sum("joined")+" new members · "+eur(sum("gate")-plan.cost)+" ticket income after programme costs.",kind:"staff",dept:"members"});
   }
 }
 const after=E.audienceMarket(s);
 if(before.label!==after.label)news(s,{title:after.label+" shirt sponsor market",text:"Future shirt bids reflect the current audience. Existing contracts stay fixed.",kind:"staff",dept:"commercial"});
}

// The monthly digest: one message in which each head says what the department did.
function digest(s){
  const o=s.ops,c=own(s),lines=[],prev=o.digestBase||{};
  const now={members:o.members.count,volunteers:o.volunteers.count,reach:o.media?.reach||0,players:o.women?.players||0,cash:round(c.finance.cash),injured:c.players.filter(p=>p.injury>0).length,rank:E.ownerRank(s)};
  const delta=(k,label)=>prev[k]!=null&&now[k]!==prev[k]?label+" "+(now[k]>prev[k]?"+":"")+(now[k]-prev[k]):null;
  lines.push(["members",[delta("members","Members"),now.members+" members"].filter(Boolean).join(" · ")]);
  lines.push(["volunteers",[delta("volunteers","Volunteers"),"morale "+round(o.volunteers.morale)].filter(Boolean).join(" · ")]);
  lines.push(["media","Reach "+now.reach.toLocaleString("en-GB")+(prev.reach!=null?" ("+(now.reach>=prev.reach?"+":"")+(now.reach-prev.reach)+")":"")]);
  lines.push(["women",womenTeams(s)+(womenTeams(s)===1?" team, ":" teams, ")+now.players+" players"+(womenWeek(s).short?" · "+womenWeek(s).short+" pitch hours hired from the council":"")]);
  lines.push(["medical",now.injured?now.injured+" injured":"Nobody injured"]);
  lines.push(["firstteam","League position "+now.rank+" · form "+((c.form||[]).slice(-5).join(" ")||"—")]);
  lines.push(["finance","Cash €"+now.cash.toLocaleString("en-GB")+(prev.cash!=null?" ("+(now.cash>=prev.cash?"+":"−")+"€"+Math.abs(now.cash-prev.cash).toLocaleString("en-GB")+" this month)":"")]);
  {const b=E.recruitmentDesk(s).brief;lines.unshift(["technical",b?"Transfer hunt "+b.pos+": "+b.status+(b.blocker?" ("+b.blocker+")":""):"Squad plan settled; no hunt running"]);}
  lines.push(["scouting",Object.keys(s.owner.scouting||{}).length+" players watched"]);
  lines.push(["youth",(c.academyProgramme?.sessions||0)+" U18 sessions this season · focus "+(c.academyProgramme?.focus||"balanced")]);
  {const m=o.ledger.find(x=>!x.week);lines.push(["commercial",m?"Last home match: bar "+eur(m.lines.find(l=>l.label==="Bar")?.value||0)+", kiosk "+eur(m.lines.find(l=>l.label==="Food kiosk")?.value||0):"No home match this month"]);}
  {const w=Object.entries(o.assets).sort((a,b)=>a[1].condition-b[1].condition)[0];lines.push(["ground",o.projects.length?o.projects.length+" building job"+(o.projects.length>1?"s":"")+" running":"No building work"+(w?" · weakest: "+ASSETS[w[0]].name+" "+round(w[1].condition)+"%":"")]);}
  govMonth(s);
  o.meeting={id:o.nextId,date:o.date,month:o.date.slice(0,7),reports:lines.slice(),deferred:[],closed:false};
  o.digestBase=now;o.digests=o.digests||[];o.digests.unshift({date:o.date,lines});o.digests=o.digests.slice(0,12);
  news(s,{title:"Monthly meeting: the heads of department report",text:"",kind:"digest",dept:"club",lines});
}

// ---------------------------------------------------------------- reading departments
function engineDept(text){
  const t=String(text);
  if(/Scouting report|assigned to|Report due|Scouting assessment/.test(t))return "scouting";
  if(/Academy|academy|development plan|youth|U18|loan/i.test(t))return "youth";
  if(/\(TD\)|Recruitment|TD |contract|Sporting|signed|squad/i.test(t))return "technical";
  if(/injur|physio|medical/i.test(t))return "medical";
  if(/Infrastructure|Construction|stand|Stadium|completed/i.test(t))return "ground";
  if(/Commercial|sponsor|ticket|Sold out/i.test(t))return "commercial";
  if(/Finance|overdrawn|savings|capital/i.test(t))return "finance";
  if(/coach|Appointed/i.test(t))return "firstteam";
  return "club";
}
const ord=n=>n+(n%100>=11&&n%100<=13?"th":["th","st","nd","rd"][n%10]||"th");
const QWORD=q=>q==null?"unknown":q<40?"weak":q<55?"modest":q<70?"capable":q<85?"strong":"outstanding";
// The engine's own read model of its eight departments, live on the one world state.
function engineView(game){return W.president(game,{live:true});}
function departments(game,pres=engineView(game)){
  const s=game.world,o=s.ops,c=own(s),A=crowd(s),t=takings(s,A),wk=weekly(s),wf=womenWeek(s),adv=advice(s);
  const byKey=Object.fromEntries(pres.departments.map(d=>[d.key,d]));
  const auth=pres.authorities||{};
  return Object.entries(DEPTS).map(([k,def])=>{
    const d=o.depts[k],ed=byKey[ENGINE_KEY[k]],hiring=o.hiring.find(h=>h.dept===k)||null;
    let head,doing,facts=[],status="ok",levers=[];
    if(ed){head={name:ed.lead.name||"Vacant",role:ed.lead.role,note:ed.lead.note,quality:ed.lead.quality};doing=ed.doing;facts=ed.facts.slice(0,5);}
    else{head={name:d.head?.name||"—",role:def.head,note:d.head?.employment||LEVEL_NAMES[d.level],quality:null};}
    if(k==="technical"){levers.push({kind:"authority",role:"technical",value:auth.technical},{kind:"need"},{kind:"direction",value:s.owner.recruitmentPolicy||"balanced"},{kind:"appoint",role:"technical"});}
    if(k==="firstteam"){levers.push({kind:"coach"});const r=E.ownerRank(s),target=s.owner.objective?.target;status=target&&r>target+3?"bad":target&&r>target?"warn":"ok";}
    if(k==="scouting"){}
    if(k==="youth"){levers.push({kind:"curriculum",value:c.academyProgramme?.focus||"balanced"});}
    if(k==="medical"){const n=c.players.filter(p=>p.injury>0).length;status=n>=4?"bad":n>=2?"warn":"ok";}
    if(k==="commercial"){levers.push({kind:"authority",role:"commercial",value:auth.commercial},{kind:"tickets"},{kind:"policy",key:"bar"},{kind:"appoint",role:"commercial"});
      facts=[["Bar and kiosk last home match",o.ledger.find(x=>!x.week)?eur((o.ledger.find(x=>!x.week).lines.find(l=>l.label==="Bar")?.value||0)+(o.ledger.find(x=>!x.week).lines.find(l=>l.label==="Food kiosk")?.value||0)):"no home match yet"],...facts.slice(0,4)];
      if(outletCover(t)<90)status="warn";}
    if(k==="ground"){levers.push({kind:"authority",role:"infrastructure",value:auth.infrastructure},{kind:"policy",key:"pitch"},{kind:"policy",key:"upkeep"},{kind:"appoint",role:"infrastructure"});
      if(t.queue||Object.values(o.assets).some(a=>a.condition<45))status="warn";}
    if(k==="finance"){levers.push({kind:"authority",role:"finance",value:auth.finance},{kind:"shares"},{kind:"appoint",role:"finance"});const m=money(s);status=m.cash<0?"bad":m.cash<m.reserve?"warn":"ok";}
    if(k==="women"){doing=wf.teams+(wf.teams===1?" team (":" teams (")+o.women.girls+" girls'"+(o.women.women?", women's first team":"")+"), "+wf.players+" players.";
      facts=[["Pitch hours needed a week",String(wf.demand)],["From our own pitch",String(wf.supply)],["Hired from the council",wf.short?wf.short+" h · −€"+round(wf.hire)+" a week":"none"],["Subs from players","€"+round(wf.fees)+" a week"],["Teams the organiser can run",String(TEAM_CAP[d.level])]];
      levers.push({kind:"team",team:"girls"},{kind:"team",team:"women"});if(wf.short)status="warn";}
    if(k==="media"){const r=o.media.reach;doing="Reach "+r.toLocaleString("en-GB")+" people.";facts=[["Reach",r.toLocaleString("en-GB")],["Members it brings","about "+Math.max(0,round(r/30000*28))+" a month"],["Shop sales from reach","+"+round(Math.min(.2,r/40000)*100)+"%"],["Bad news softened",d.level*10+"%"]];levers.push({kind:"campaign"});}
    if(k==="members"){const g=pres.club;doing=o.members.count+" members; re-election needs half of those who vote.";facts=[["Members",String(o.members.count)],["Members' trust",round(s.owner.confidence)+"/100"],["Re-election now",factionVote(s).yes+"% yes"],["Community football",wk.community+" hours a week"],["The club is becoming",identity(s).label]];
      levers.push({kind:"shares"});const y=factionVote(s).yes;status=y<50?"bad":y<60?"warn":"ok";}
    if(k==="volunteers"){doing=t.have+" volunteers turn up for "+t.need.total+" matchday jobs.";facts=[["Volunteers",String(o.volunteers.count)],["Morale",round(o.volunteers.morale)+"/100"],["Turn up on matchday",String(t.have)],["Jobs on a matchday",String(t.need.total)]];
      levers.push({kind:"thanks"});status=t.staffing<.95?"bad":o.volunteers.morale<45?"warn":"ok";}
    const own_=adv.filter(a=>ADVICE_DEPT[a.key]===k);if(own_.some(a=>a.bad))status=status==="bad"?"bad":"warn";
    return {key:k,name:def.name,group:def.group,icon:def.icon,does:def.does,head,doing:doing||"",facts,status,levers,
      level:d.level,levels:def.staff.map((label,i)=>({level:i,label,name:LEVEL_NAMES[i],wage:def.wages[i],effect:def.effects[i]})),hiring:hiring?{level:hiring.level,starts:hiring.starts-o.day,name:hiring.head.name}:null,
      staffName:d.staffName||null,assets:DEPT_ASSETS[k]||[],facilities:DEPT_FACILITIES[k]||[],stands:k==="ground",advice:own_,recent:(ed?.recent||[]).slice(0,3)};
  });
}
const ADVICE_DEPT={injuries:"medical",pitchhours:"women",volunteers:"volunteers",bar:"commercial",kiosk:"commercial",gates:"ground",wear:"ground",stand:"ground",cash:"finance",community:"members",idle:"ground",full:"ground"};

// The growth loop: results bring crowds, crowds bring money, money pays people, people
// run facilities, facilities make players, players bring results. Each link, measured.
function growthLoop(s){
  const o=s.ops,c=own(s),table=E.sortedTable(s,c.league),rank=table.findIndex(x=>x.id===c.id)+1,target=s.owner.objective?.target||Math.ceil(table.length/2);
  const strengths=table.map(r=>({id:r.id,v:E.strength(s.clubs[r.id])})).sort((a,b)=>b.v-a.v),srank=strengths.findIndex(x=>x.id===c.id)+1;
  const A=crowd(s),cap=E.estateSummary(c).capacity,w=weekly(s),m=money(s);
  const staff=Object.values(o.depts).reduce((n,d)=>n+d.level,0);
  const cond=Object.values(o.assets).reduce((n,a)=>n+a.condition,0)/Object.keys(o.assets).length,levels=Object.values(o.assets).reduce((n,a)=>n+a.level,0)+Object.values(c.facilities||{}).reduce((n,x)=>n+x,0);
  const nodes=[
    (()=>{const played=(s.tables[c.league]?.[c.id]?.p)||0;return played?{key:"results",label:"Results",value:ord(rank)+" of "+table.length,note:"target: top "+target,score:clamp(1-(rank-1)/(table.length-1),0,1)+(rank<=target?.2:-.2)}:{key:"results",label:"Results",value:"—",note:"target: top "+target,score:.6};})(),
    {key:"crowd",label:"Crowd",value:A+" a match",note:round(A/Math.max(1,cap)*100)+"% of "+cap,score:A/Math.max(1,cap)},
    {key:"money",label:"Money",value:(w.net>=0?"+":"−")+"€"+Math.abs(w.net)+"/wk",note:"cash "+eur(m.cash),score:m.cash<0?0:m.cash<m.reserve?.3:.7},
    {key:"people",label:"People",value:staff?staff+" paid staff":"all volunteers",note:o.volunteers.count+" volunteers, morale "+round(o.volunteers.morale),score:clamp(staff/10,0,.5)+(o.volunteers.morale-40)/80+(takings(s,A).staffing>=1?.15:0)},
    {key:"facilities",label:"Facilities",value:levels+" upgrades",note:"condition "+round(cond)+"%",score:clamp(levels/12,0,.6)+(cond-40)/80},
    {key:"players",label:"Players",value:ord(srank)+" strongest",note:"squad of "+c.players.length,score:clamp(1-(srank-1)/(table.length-1),0,1)}];
  for(const n of nodes)n.state=n.score<.35?"bad":n.score<.55?"warn":"ok";
  const weakest=nodes.slice().sort((a,b)=>a.score-b.score)[0];
  const tip={results:"Results lag: back the first team (coaching staff, the squad need, the head coach).",crowd:"The crowd is small: media reach, ticket prices and results bring people.",money:"Money is short: commercial income, a share issue or fewer paid staff.",people:"Too few hands: volunteers and part-time staff in the busiest departments.",facilities:"The facilities hold you back: build what the departments ask for.",players:"The squad is weak for this league: scouting and the technical director."}[weakest.key];
  return {nodes,weakest:weakest.key,tip};
}

// Extra detail for one department's page: candidates, the squad by position, the youth players.
const ROLE_OF={technical:"technical",commercial:"commercial",ground:"infrastructure",finance:"finance"};
function deptDetail(game,key,pres=engineView(game)){
  const s=game.world,c=own(s),out={};
  const role=ROLE_OF[key];
  if(role){try{out.candidates=E.departmentMarket(s,role).map(p=>{let q={};try{q=E.departmentContractQuote(s,role,p.id);}catch(e){}return {id:p.id,name:p.name,employment:p.employment,quality:QWORD(p.quality),q:p.quality,wage:p.wage||0,philosophy:p.philosophy,previous:p.previousRole,skills:p.skills,reason:p.reason,specialist:p.specialist,delta:q.weeklyChange,compensation:q.compensation,willing:p.willing,fee:q.fee||0,affordable:!!q.affordable};});}catch(e){out.candidates=[];}}
  if(key==="firstteam"){try{out.coaches=E.coachMarket(s).map(p=>({id:p.id,name:p.name,style:p.style,quality:QWORD(p.quality),q:p.quality,wage:p.wage||0}));}catch(e){out.coaches=[];}out.coach={name:c.coach?.name,style:c.coach?.style,quality:QWORD(c.coach?.quality),q:c.coach?.quality};
    out.injured=c.players.filter(p=>p.injury>0).map(p=>({name:p.name,weeks:p.injury}));out.form=(c.form||[]).slice(-5);}
  if(key==="technical"){out.positions=(pres.sporting?.positions||[]);out.priority=pres.sporting?.priority||null;out.review=pres.sporting?.review||null;out.brief=pres.sporting?.brief||null;
    out.policies=Object.entries(E.RECRUITMENT_POLICIES).map(([k,x])=>({key:k,name:x.name,text:x.text||x.description||""}));out.policy=s.owner.recruitmentPolicy||"balanced";}
  if(key==="youth"){out.players=(pres.academy?.players||[]).map(p=>({name:p.name,age:p.age,pos:p.pos,minutes:p.minutes,goals:p.goals}));out.focus=c.academyProgramme?.focus||"balanced";out.focuses=[["balanced","Balanced: passing, defending, finishing, stamina"],["technical","Technical: passing, dribbling, finishing"],["physical","Physical: pace, strength, stamina"]];
    out.table=(pres.academy?.table||[]).slice(0,6);out.specialist=pres.academy?.specialist||null;}
  if(key==="scouting"){out.scouts=E.scoutNetwork(c).map(x=>({name:x.name,region:x.region,specialty:x.specialty,quality:QWORD(x.quality)}));
    out.reports=s.ops.news.filter(n=>n.kind==="engine"&&/Scouting report|Scouting assessment/.test(n.title)).slice(0,8).map(n=>({date:n.date,text:n.title}));}
  if(key==="commercial"){const cs=E.commercialStatus(s);out.sponsors=cs.contracts.map(x=>({name:x.name,slot:x.slot,annual:x.annual,end:x.end}));out.ticketing={current:c.ticketing?.policy||"balanced",options:E.ticketingOptions(s)};}
  if(key==="members"){out.elections=s.ops.elections||[];out.seasons=s.ops.seasons||[];out.trustLog=s.ops.trustLog.slice(0,12);out.identity=identity(s);out.grading=grading(s);}
  if(key==="finance"){out.money=money(s);out.weekly=weekly(s);out.loans=s.ops.loans.map(L=>({name:L.name,balance:round(L.balance)}));out.grants=s.ops.grants.slice();}
  return out;
}

// One room per department: the figures each room shows, read from the world state.
// The UI draws them; nothing here is invented for display.
const QW=q=>q>=75?"excellent":q>=60?"good":q>=45?"decent":q>=30?"weak":"poor";
function personOf(s,key){
  const c=own(s),o=s.ops,role=ROLE_OF[key];
  if(role){const p=E.departmentStatus(s)[role]?.person;if(p)return {name:p.name,age:p.age,role:DEPTS[key].head,quality:QW(p.quality),q:p.quality,skills:p.skills||null,employment:p.employment||"Volunteer",philosophy:p.philosophy||null,wage:p.wage||0};}
  if(key==="firstteam"&&c.coach)return {name:c.coach.name,age:c.coach.age,role:"Head coach",quality:QW(c.coach.quality),q:c.coach.quality,skills:{coaching:c.coach.quality,training:c.staff.assistant},philosophy:c.coach.style+" style",employment:LEVEL_NAMES[o.depts.firstteam.level]};
  if(key==="youth"&&c.academyProgramme?.coach){const y=c.academyProgramme.coach;return {name:y.name,age:y.age,role:y.role,quality:QW(y.quality),q:y.quality,skills:{coaching:y.quality},philosophy:(c.academyProgramme.focus||"balanced")+" curriculum",employment:y.wage?"Paid":"Volunteer"};}
  const SP={scouting:"recruitment",medical:"medical"}[key];if(SP&&c.staffPeople?.[SP]){const p=c.staffPeople[SP],q=c.staff[SP];return {name:p.name,age:p.age,role:DEPTS[key].head,quality:QW(q),q,skills:{quality:q},philosophy:null,employment:LEVEL_NAMES[o.depts[key].level]};}
  const d=o.depts[key];return {name:d.head?.name||"—",role:DEPTS[key].head,quality:null,q:null,skills:null,employment:d.head?.employment||LEVEL_NAMES[d.level],philosophy:null};
}
function playerIndex(s){const m=new Map();for(const cl of Object.values(s.clubs))for(const p of cl.players||[])m.set(p.id,{p,club:cl});return m;}
function deptRoom(game,key,pres=engineView(game)){
  const s=game.world,o=s.ops,c=own(s),out={key,person:personOf(s,key),level:o.depts[key].level,board:workBoard(s,key,pres)};
  const table=E.sortedTable(s,c.league),rank=table.findIndex(r=>r.id===c.id)+1;
  if(key==="firstteam"){
    out.form=(c.form||[]).slice(-6);out.next=nextMatch(s);out.rank=rank;out.clubs=table.length;out.target=s.owner.objective?.target||null;
    out.table=table.map((r,i)=>({pos:i+1,name:s.clubs[r.id]?.name||r.id,p:r.p,w:r.w,d:r.d,l:r.l,gd:r.gf-r.ga,pts:r.pts,us:r.id===c.id}));
    const str=table.map(r=>({id:r.id,v:E.strength(s.clubs[r.id])})).sort((a,b)=>b.v-a.v);out.strengthRank=str.findIndex(x=>x.id===c.id)+1;out.strength=Math.round(E.strength(c)*10)/10;
    out.scorers=c.players.map(p=>({id:p.id,name:p.name,pos:p.pos,goals:p.clubSeason?.[c.id]?.goals||0,apps:p.clubSeason?.[c.id]?.apps||0})).filter(p=>p.apps).sort((a,b)=>b.goals-a.goals||b.apps-a.apps).slice(0,5);
    out.training=c.staff.assistant;out.style=c.coach?.style;
  }
  if(key==="scouting"){
    out.quality=c.staff.recruitment;const idx=playerIndex(s);
    out.scouts=E.scoutNetwork(c).map(x=>({name:x.name,region:x.region,specialty:x.specialty,q:x.quality,quality:QW(x.quality)}));
    out.watch=Object.entries(s.owner.scouting||{}).map(([id,r])=>{const hit=idx.get(id),rep=r.reports?.at(-1);if(!hit)return null;const p=hit.p;
      return {id,name:p.name,pos:p.pos,age:p.age,club:hit.club.name,ours:hit.club.id===c.id,observations:r.observations||0,scout:rep?.scout||r.name||null,confidence:rep?.confidence??null,outlook:rep?.outlook||null,quality:rep?.quality??null,watching:r.due!=null&&!rep};}).filter(Boolean)
      .sort((a,b)=>(b.confidence??-1)-(a.confidence??-1)).slice(0,24);
  }
  if(key==="youth"){
    const a=pres.academy||{};out.players=(a.players||[]).map(p=>({id:p.id,name:p.name,age:p.age,pos:p.pos,minutes:p.minutes,goals:p.goals,injured:p.injured,hours:p.training?.hours||0}));
    out.table=(a.table||[]).map((r,i)=>({pos:i+1,name:r.name,p:r.p,pts:r.pts,gd:r.gd,us:!!r.ours}));out.results=(a.results||[]).slice(-5).reverse().map(r=>({home:r.home,away:r.away,hg:r.hg,ag:r.ag}));
    out.stories=(a.stories||[]).slice(0,5).map(x=>({title:x.title,detail:x.detail}));out.focus=c.academyProgramme?.focus||"balanced";out.specialist=a.specialist||null;out.sessions=c.academyProgramme?.sessions||0;
  }
  if(key==="medical"){
    out.quality=c.staff.medical;const xi=new Set(E.lineup(c).map(p=>p.id));
    out.injured=c.players.filter(p=>p.injury>0).map(p=>({id:p.id,name:p.name,pos:p.pos,weeks:p.injury,rating:p.rating,starter:xi.has(p.id)})).sort((a,b)=>b.weeks-a.weeks);
    out.squad=c.players.length;out.fit=out.squad-out.injured.length;out.season={injuries:c.seasonInjuries||0,weeks:c.seasonInjuryWeeks||0};
  }
  if(key==="women"){const w=womenWeek(s);out.week=w;out.girls=o.women.girls;out.women=o.women.women;out.players=o.women.players;out.cap=TEAM_CAP[o.depts.women.level];}
  if(key==="commercial"){
    const m=o.ledger.find(x=>!x.week);out.match=m?{opponent:m.opponent,date:m.date,lines:m.lines}:null;
    const A=crowd(s),t=takings(s,A);out.lost=round(t.lost);out.queue=t.queue;out.service=round(t.service*100);
    const cs=E.commercialStatus(s);out.sponsors=cs.contracts.map(x=>({slot:x.slot,name:x.name,annual:x.annual,end:x.end,renewal:x.renewal?{name:x.renewal.name,annual:x.renewal.annual,end:x.renewal.end}:null}));out.annual=cs.annual;
    out.fans=E.supporterOverview(c,s.year);
  }
  if(key==="media"){
    out.reach=o.media.reach;out.campaigns=o.media.campaigns||[];out.fans=E.supporterOverview(c,s.year);
    out.headlines=o.news.filter(n=>!n.choices&&n.kind!=="digest").slice(0,8).map(n=>({date:n.date,title:n.title,kind:n.kind}));
  }
  if(key==="members"){out.count=o.members.count;out.trust=round(s.owner.confidence);out.vote=factionVote(s).yes;out.log=o.trustLog.slice(0,10);out.identity=identity(s);out.seasons=o.seasons||[];}
  if(key==="volunteers"){const A=crowd(s),t=takings(s,A);out.need=t.need;out.have=t.have;out.count=o.volunteers.count;out.morale=round(o.volunteers.morale);out.staffing=round(t.staffing*100);out.crowd=A;}
  if(key==="finance"){out.money=money(s);out.weekly=weekly(s);out.loans=o.loans.map(L=>({name:L.name,balance:round(L.balance)}));out.grants=o.grants.slice();
    out.history=o.ledger.slice(0,16).reverse().map(x=>({date:x.date,net:x.net??(x.lines||[]).reduce((n,l)=>n+l.value,0),match:!x.week,label:x.week?"week":"v "+(x.opponent||"")}));}
  if(key==="ground"){out.assets=Object.entries(ASSETS).map(([k,a])=>({key:k,name:a.name,condition:round(o.assets[k].condition),level:o.assets[k].level}));out.grading=grading(s);}
  return out;
}

// Transfers in and out: every move the engine records that touches our club becomes news,
// and so does a player who leaves at the end of his contract.
function moves(s){
  const o=s.ops,c=own(s),log=s.transferLog||[];
  if(o.tlSeen==null){o.tlSeen=log.length;o.relSeen=(s.freeAgents||[]).filter(p=>p.previousClub===c.id).map(p=>p.id);return;}
  const fresh=log.slice(0,Math.max(0,log.length-o.tlSeen));o.tlSeen=log.length;
  for(const t of fresh.reverse()){if(t.to!==c.id&&t.from!==c.id)continue;const into=t.to===c.id,other=s.clubs[into?t.from:t.to]?.name||(into?"no club":"another club");
    news(s,{title:(into?"Signed: ":"Sold: ")+t.player+(into?" from ":" to ")+other,text:(t.fee?"€"+t.fee.toLocaleString("en-GB"):"Free transfer")+" · rated "+t.rating+", age "+t.age+(into?" · €"+t.wage+" a week":""),kind:"transfer",dept:"technical"});}
  const seen=new Set(o.relSeen||[]);
  for(const p of (s.freeAgents||[]).filter(p=>p.previousClub===c.id&&!seen.has(p.id))){seen.add(p.id);news(s,{title:"Left the club: "+p.name,text:"Contract ended · rated "+p.rating+", age "+(p.age??"")+". He is now a free agent.",kind:"transfer",dept:"technical"});}
  o.relSeen=[...seen].slice(-200);
}
function transferBoard(s){
  const c=own(s),log=s.transferLog||[],name=id=>s.clubs[id]?.name||"no club";
  const row=t=>({id:t.id,player:t.player,from:name(t.from),to:name(t.to),fee:t.fee||0,free:!t.fee,rating:t.rating,age:t.age,wage:t.wage||null,date:t.date||null,year:t.year});
  const ours=log.filter(t=>t.to===c.id||t.from===c.id);
  const ins=ours.filter(t=>t.to===c.id).map(row),outs=ours.filter(t=>t.from===c.id).map(row);
  const left=(s.freeAgents||[]).filter(p=>p.previousClub===c.id).map(p=>({id:p.id,player:p.name,pos:p.pos,age:p.age,rating:p.rating,since:p.freeSince}));
  const league=new Set(Object.values(s.clubs).filter(x=>x.league===c.league).map(x=>x.id));
  const ticker=log.filter(t=>(league.has(t.to)||league.has(t.from))&&t.to!==c.id&&t.from!==c.id).slice(0,20).map(row);
  const yr=log.filter(t=>t.year===s.year);
  return {ins,outs,left,ticker,spent:ins.filter(t=>t.year===s.year).reduce((n,t)=>n+t.fee,0),received:outs.filter(t=>t.year===s.year).reduce((n,t)=>n+t.fee,0),window:E.windowOpen?E.windowOpen(s):null,leagueMoves:yr.filter(t=>league.has(t.to)||league.has(t.from)).length};
}

// The work board: what each department is busy with right now, with progress where there is any.
function workBoard(s,key,pres){
  const o=s.ops,c=own(s),out=[],add=(title,detail,p=null,state="busy")=>out.push({title,detail,progress:p,state});
  const h=o.hiring.find(x=>x.dept===key);if(h)add("Hiring: "+DEPTS[key].staff[h.level],h.head.name+" starts in "+Math.max(0,h.starts-o.day)+" days",1-Math.max(0,h.starts-o.day)/10);
  if(key==="technical"){const h=huntState(s);if(h)add(h.title,h.detail,h.progress,h.state);
    const risks=E.contractPlan(s).entries.filter(x=>x.expiring&&x.important&&["budget","market"].includes(x.decision));if(risks.length)add("Retention risks",risks.length+" expiring deals under director review",null,"stuck");}
  if(key==="firstteam"){const n=nextMatch(s);if(n)add("Preparing: "+(n.home?"home to ":"away at ")+n.opponent,n.days===0?"today":"in "+n.days+" days",Math.max(0,1-n.days/7));
    const inj=c.players.filter(p=>p.injury>0).length;if(inj)add("Working around injuries",inj+" unavailable · the medical team treats them",null,"busy");}
  if(key==="finance"){try{const f=forecast({world:s});add(f.below?"Forecast: below the floor from "+f.below.date:"Forecast: cash holds",(f.below?"":"lowest "+eur(f.low.cash)+" · ")+"season end "+eur(f.end)+" · "+f.homeLeft+" home matches to come",null,f.below?"stuck":"busy");}catch(e){}}
  if(key==="scouting"&&!Object.values(s.owner.scouting||{}).some(r=>r.due!=null)){const h=huntState(s);add("Nothing to watch",h?h.scoutNote:"No transfer hunt is running. Scouts watch the players the technical director asks about.",null,"idle");}
  if(key==="scouting")for(const [id,r] of Object.entries(s.owner.scouting||{}).filter(([,r])=>r.due!=null).slice(0,5)){const rep=r.reports?.at(-1);let nm=null;for(const cl of Object.values(s.clubs)){const p=cl.players.find(x=>x.id===id);if(p){nm=p.name+" ("+cl.name+")";break;}}if(!nm){const fa=(s.freeAgents||[]).find(x=>x.id===id);if(fa)nm=fa.name+" (free agent)";}if(!nm){const opening=String(id).match(/allocation:[^:]+:([^:]+)/);nm=opening?"a player at "+opening[1]:r.name||"a target";}
    add("Watching "+nm,(s.ops.scoutWhy?.[id]||(E.recruitmentDesk(s).brief?.targets?.some(t=>t.id===id)?"Transfer hunt":"Assignment"))+" · "+(r.observations||0)+" times seen"+(rep?" · "+rep.confidence+"% sure":""),rep?rep.confidence/100:Math.min(1,(r.observations||0)/3));}
  if(key==="youth"){const a=pres.academy||{};add("Training the under-18s",(c.academyProgramme?.sessions||0)+" sessions this season · focus "+(c.academyProgramme?.focus||"balanced"));const f=(a.fixtures||[])[0];if(f)add("Next U18 match",(f.home||"")+" v "+(f.away||""));}
  if(key==="medical")for(const p of c.players.filter(p=>p.injury>0))add("Treating "+p.name,p.injury+" week"+(p.injury>1?"s":"")+" to go",Math.max(.05,1-p.injury/8));
  if(key==="women"){const w=womenWeek(s);add("Running "+womenTeams(s)+" team"+(womenTeams(s)===1?"":"s"),w.players+" players");if(w.short)add("Short of pitch time",w.short+" hours hired from the council",null,"stuck");}
  if(key==="commercial"){for(const x of E.commercialStatus(s).contracts.filter(x=>x.end<=s.year))add("Sponsor renewal: "+x.name,x.renewal?"agreed with "+x.renewal.name:"negotiating",x.renewal?1:.4);
    const t=takings(s,crowd(s));if(t.lost>150)add("Losing sales at the bar and kiosk","€"+round(t.lost)+" a match not served",null,"stuck");}
  if(key==="media"){for(const d0 of (o.media.campaigns||[]).filter(d0=>o.day-d0<7))add("Supporter outreach",(7-(o.day-d0))+" days of the push left",(o.day-d0)/7);add("Growing reach",o.media.reach.toLocaleString("en-GB")+" people");}
  if(key==="ground"){for(const p of o.projects)add("Building: "+p.name,p.status==="awaiting-grant"?"waiting for the grant":p.status==="held"?"on hold by chairman":p.status==="paused"?"stopped: no cash":p.left+" of "+p.days+" days to go",p.days?1-p.left/p.days:null,p.status==="paused"?"stuck":"busy");
    for(const p of (c.projects||[]))add("Works: "+(p.name||p.key||"project"),(p.remaining!=null?p.remaining+" weeks to go":"under way"),p.weeks&&p.remaining!=null?1-p.remaining/p.weeks:null);
    const worst=Object.entries(o.assets).sort((a,b)=>a[1].condition-b[1].condition)[0];if(worst&&worst[1].condition<55)add("Worn: "+ASSETS[worst[0]].name,round(worst[1].condition)+"% condition",null,"stuck");}
  if(key==="members"){add("Keeping "+o.members.count+" members on side","trust "+round(s.owner.confidence)+"/100");}
  if(key==="volunteers"){const t=takings(s,crowd(s));add("Matchday rota",t.have+" of "+t.need.total+" jobs covered",Math.min(1,t.have/Math.max(1,t.need.total)),t.have<t.need.total?"stuck":"busy");}
  if(key==="finance"){for(const L of o.loans)add("Repaying "+L.name,"€"+round(L.balance).toLocaleString("en-GB")+" left");for(const g of o.grants.filter(g=>g.status==="pending"))add("Grant application",g.name||"waiting for the county FA",null,"busy");}
  return out;
}

// The monthly meeting: every head reports one line; the agenda is what is on the table today.
function meetingView(game,pres=engineView(game)){
  const s=game.world,o=s.ops,m=o.meeting;if(!m)return null;const g=o.gov,c=own(s);
  const depts=departments(game,pres),ib=inbox(game,pres),gv=govView(game,pres),settled=new Set(m.settled||[]);
  const name=k=>personOf(s,k).name;
  const reports=m.reports.map(([k,line])=>{const d=depts.find(x=>x.key===k),h=gv.heads[k];return {dept:k,name:DEPTS[k]?.name||k,head:d?.head?.name||"",role:d?.head?.role||DEPTS[k]?.head||"",line,status:d?.status||"ok",kpi:h?.kpi||null,signal:h?.signal||null,trust:h?.trust??null,fix:h?.kpi?.state==="red"?(()=>{try{return diagnose(s,k).fix||null;}catch(e){return null;}})():null};});
  const agenda=[];
  // Collisions between heads: both sides' case, you choose.
  const w=womenWeek(s);
  if(w.short&&o.policies.pitch!=="community"&&!settled.has("pitch"))agenda.push({id:"col:pitch",dept:"women",from:name("women")+" and "+name("ground"),title:"Pitch time: girls' teams or rental income",text:"The girls' teams hire "+w.short+" hours a week from the council (€"+round(w.hire)+"). The ground wants to keep renting the pitch out.",views:["Women and girls: \"Our teams should play at their own club.\"","Ground: \"Rental pays for the upkeep.\""],source:"collision",
    options:[{label:"Community first",run:{club:{type:"collide",id:"pitch",issue:"pitch time",winner:"women",loser:"ground",apply:{type:"policy",key:"pitch",value:"community"}}}},{label:"Keep renting",run:{club:{type:"collide",id:"pitch",issue:"pitch time",winner:"ground",loser:"women"}}}]});
  const spend=budgetUse(s);
  if(c.finance.cash<floorOf(s)&&spend>0&&!settled.has("money")){const top=Object.keys(DEPTS).filter(k=>o.depts[k].level>0).sort((a,b)=>DEPTS[b].wages[o.depts[b].level]-DEPTS[a].wages[o.depts[a].level])[0];
    agenda.push({id:"col:money",dept:"finance",from:name("finance")+" and "+name(top),title:"Cash is below the floor: cut "+DEPTS[top].name.toLowerCase()+"?",text:"Cash €"+round(c.finance.cash).toLocaleString("en-GB")+" against a floor of €"+round(floorOf(s)).toLocaleString("en-GB")+". Staff cost €"+spend+" a week.",views:["Finance: \"We cannot keep paying this.\"",DEPTS[top].name+": \"Cut us and it shows on the pitch.\""],source:"collision",
      options:[{label:"Cut "+DEPTS[top].name.toLowerCase()+" a step",run:{club:{type:"collide",id:"money",issue:"the budget",winner:"finance",loser:top,apply:{type:"budget",dept:top,amount:DEPTS[top].wages[Math.max(0,o.depts[top].level-1)]}}}},{label:"Keep the budget",run:{club:{type:"collide",id:"money",issue:"the budget",winner:top,loser:"finance"}}}]});}
  // Accountability: a head who misses his number twice.
  for(const k of Object.keys(DEPTS)){const h=g.heads[k];if(h.assessment||h.red<2||settled.has("perf:"+k))continue;
    const dz=perfDossier(game,k,gv);agenda.push({id:dz.id,dept:k,from:dz.from,title:dz.title,text:dz.summary,views:[],dossier:dz,options:dz.options.map(op=>({label:op.label,run:op.run}))});
    if(agenda.length>6)break;}
  // A head asks for more money once a season quarter, with his argument.
  for(const k of Object.keys(DEPTS)){const h=g.heads[k],x=gv.heads[k],lv=o.depts[k].level,next=DEPTS[k].wages[lv+1];
    if(c.finance.cash<floorOf(s)||x.kpi.state!=="red"||lv>=3||next==null||next<=x.budget||o.day-h.asked<84||settled.has("req:"+k))continue;
    agenda.push({id:"req:"+k,dept:k,from:name(k)+", "+(personOf(s,k).role||DEPTS[k].head).toLowerCase(),title:"Asks for a budget of €"+next+" a week",text:"\""+x.kpi.label+" is "+fmtK(x.kpi,x.kpi.value)+"; the target is "+fmtK(x.kpi,x.kpi.target)+". With "+DEPTS[k].staff[lv+1].toLowerCase()+" I can change that.\"",views:[DEPTS[k].effects[lv+1]],source:"request",
      options:[{label:"Approve €"+next+" a week",run:{club:{type:"request",dept:k,yes:true,amount:next}}},{label:"No",run:{club:{type:"request",dept:k,yes:false}}}]});
    if(agenda.filter(a=>a.source==="request").length>=2)break;}
  // Reserved matters waiting anyway.
  for(const n of ib.needs.filter(n=>!n.id.startsWith("meeting")).slice(0,3))agenda.push({...n,source:"inbox"});
  return {id:m.id,date:m.date,month:m.month,closed:!!m.closed,reports,agenda,board:{backing:gv.backing,members:gv.board,egm:gv.egm}};
}
function fmtK(x,v){if(v==null)return "—";return x.fmt==="ord"?ord(v):x.fmt==="eur"?eur(v):x.fmt==="pct"?v+"%":String(v);}

// ---------------------------------------------------------------- cases: people and politics
// Situations that grow from the state, each a dossier: the situation, who thinks what,
// the options and what each changes, and how it came to this. Not about money.
const OUTSIDE_COL="#556";
function caseCool(g,key,days,day){const last=g.caseLog[key];return last==null||day-last>=days;}
function headCard(s,k,quote,want){const p=personOf(s,k),h=s.ops.gov?.heads[k];return {key:k,name:p.name,role:p.role||DEPTS[k].head,trust:h?round(h.trust):null,quote,want};}
function boardCard(b,quote,want){return {key:"board",name:b.name,role:"Board member · "+(STANCES[b.stance]||"").split(":")[0].toLowerCase(),trust:round(b.support),quote,want};}
function openCase(s,kind,dept,data,days=10){const o=s.ops,g=o.gov;const id="case:"+kind+":"+o.nextId++;g.cases.push({id,kind,dept,created:o.day,due:o.day+days,data});g.caseLog[kind]=o.day;if(data.key)g.caseLog[kind+":"+data.key]=o.day;
  news(s,{title:caseTitle(s,{kind,data}),text:"A dossier is waiting for you.",kind:"meeting",dept});return id;}
function caseTitle(s,x){const d=x.data;return ({alliance:d.title,motion:"Members' motion: "+d.title,council:"The schools ask for pitch time",clash:d.title,storm:"After "+d.what+": the town talks",dissent:d.name+" questions your direction",poach:d.club+" want "+d.name,youth:d.name+" is not getting minutes",bottleneck:d.asset==="bar"?"The bar is too small for the crowd":"Queues at the turnstiles",runway:"Cash falls below the floor in "+(d.week?d.week+(d.week===1?" week":" weeks"):"a few weeks"),promise:"The season promise",stuck:d.title})[x.kind]||"A matter for you";}
const MOTIONS={
  prices:{title:"cap ticket prices",dept:"commercial",check:(s,c)=>(c.ticketing?.policy||"balanced")!=="accessible"&&E.supporterOverview(c,s.year).sentiment<62,apply:s=>{E.decideTicketing(s,"accessible");},lock:"commercial.tickets",text:"Ticket prices are the members' price of belonging. We move that the club keeps them at the accessible level this season."},
  pitch:{title:"girls' teams first on our pitch",dept:"women",check:(s)=>womenWeek(s).short>0,apply:s=>setPolicy(s,"pitch","community"),lock:"ground.pitch",text:"Our girls train on council pitches while ours is rented out. We move that our own teams come first."},
  bar:{title:"lower bar prices",dept:"commercial",check:(s)=>s.ops.policies.bar==="high",apply:s=>setPolicy(s,"bar","low"),lock:"commercial.bar",text:"A pint at our club should not cost more than in town. We move that bar prices come down."},
  consult:{title:"consult the members on big projects",dept:"members",check:(s)=>s.ops.gov.mandates.members?.consult!=="consult"&&s.owner.confidence<58,apply:s=>{s.ops.gov.mandates.members.consult="consult";},lock:"members.consult",text:"Decisions are taken over our heads. We move that the board consults the members before any big project."}};
function govCases(game){
  const s=game.world,o=s.ops,g=o.gov,c=own(s),d=o.day;if(!g||s.owner.ended)return;
  g.cases=g.cases||[];g.caseLog=g.caseLog||{};if(g.council==null)g.council=50;
  // Expired cases: the last option happens by default.
  for(const x of g.cases.slice())if(d>=x.due){const dz=caseDossier(game,x);if(dz){const op=dz.options[dz.options.length-1];try{caseResolve(game,x.id,dz.options.length-1,true);}catch(e){g.cases=g.cases.filter(y=>y!==x);}}else g.cases=g.cases.filter(y=>y!==x);}
  if(g.cases.length>=3)return;
  const form=(c.form||[]).slice(-5),last3=form.slice(-3);
  // A losing run: the media head, the coach and the members all want something different.
  if((last3.length===3&&last3.every(f=>f==="L")||form.filter(f=>f==="L").length>=4)&&caseCool(g,"storm",35,d))openCase(s,"storm","media",{what:last3.every(f=>f==="L")?"three defeats in a row":"four defeats in five",form:form.join(" ")},7);
  // The season promise: in the summer, before the league starts.
  if(s.phase==="summer"&&!promiseState(s)&&!g.cases.some(x=>x.kind==="promise")&&d>=3)return void openCase(s,"promise","members",{year:s.year},21);
  // A department is stuck: its head comes to you with ways out instead of only reporting it.
  {const k=stuckNow(game);if(k&&!g.cases.some(x=>x.kind==="stuck"&&x.data.key===k.key)&&caseCool(g,"stuck:"+k.key,21,d))return void openCase(s,"stuck",k.dept,k,10);}
  if(d%7!==3)return;
  // A matchday bottleneck: what the crowd cannot get, and what fixing it pays back.
  if(caseCool(g,"bottleneck",42,d)){const b=bottleneck(s);if(b&&b.lost>=250)return void openCase(s,"bottleneck",b.asset==="bar"?"commercial":"ground",{key:b.asset,asset:b.asset},14);}
  // Money running out: the finance director comes with the runway.
  if(caseCool(g,"runway",56,d)){let f=null;try{f=forecast(game);}catch(e){}if(f?.below&&f.below.i<=12)return void openCase(s,"runway","finance",{trend:cashTrend(s)||0,week:f.below.i},10);}
  // A members' motion, from what the members actually experience.
  if(d>21&&caseCool(g,"motion",84,d)){const k=Object.keys(MOTIONS).find(m=>MOTIONS[m].check(s,c)&&!bound(s,MOTIONS[m].lock));if(k)return void openCase(s,"motion",MOTIONS[k].dept,{key:k,title:MOTIONS[k].title,mover:E.personName("motion:"+k+":"+d,"ENG")},14);}
  // The schools ask for pitch time when the club gives the town little.
  if(d>14&&caseCool(g,"council",150,d)&&weekly(s).community<120&&!g.school)return void openCase(s,"council","members",{officer:E.personName("council:"+d,"ENG"),hours:4},12);
  // A clash between volunteers and paid staff, or between the ground and the girls.
  if(caseCool(g,"clash",120,d)){
    if(o.depts.commercial.level>=1&&o.volunteers.morale<62)return void openCase(s,"clash","volunteers",{key:"bar",title:"Bar volunteers clash with the paid bar manager",a:"volunteers",b:"commercial",volunteer:E.personName("vol:"+d,"ENG")},10);
    if(womenTeams(s)>=2&&o.assets.pitch.condition<62)return void openCase(s,"clash","ground",{key:"pitch",title:"The groundsman wants the girls off the pitch",a:"ground",b:"women"},10);}
  // A board member loses faith.
  const doubter=g.board.find(b=>!b.ally&&b.support<45&&caseCool(g,"dissent:"+b.id,60,d));if(doubter)return void openCase(s,"dissent","members",{key:doubter.id,id:doubter.id,name:doubter.name},10);
  // A bigger club wants your coach when things go well.
  const wins=form.filter(f=>f==="W").length;
  if(c.coach&&wins>=3&&caseCool(g,"poach",180,d)&&hashN(s,"poach:"+d)<.35){const higher=Object.values(s.clubs).filter(x=>s.leagues[x.league]&&s.leagues[x.league].tier<s.leagues[c.league].tier&&s.leagues[x.league].tier>=s.leagues[c.league].tier-2);const cl=higher[Math.floor(hashN(s,"pc:"+d)*higher.length)];
    if(cl)return void openCase(s,"poach","firstteam",{club:cl.name,name:c.coach.name},8);}
  // A young player behind on his development plan.
  if(caseCool(g,"youth",56,d)){try{const pl=E.pathwayStatus(s).plans.find(p=>p.status==="Behind target");const active=Object.values(s.owner.developmentReviews||{}).some(r=>r.status==="active");if(pl&&!active)openCase(s,"youth","youth",{key:pl.id,id:pl.id,name:pl.name||own(s).players.find(q=>q.id===pl.id)?.name||"A young player",minutes:pl.minutes,expected:pl.expected},10);}catch(e){}}
}
const T_=(t,good)=>({text:t,good});
// ================================================================ the game layer
// What turns the club into a game (docs/proposals/MAKING_IT_A_GAME.md §3 and §6, the owner's own words):
// bets that pay back where you can see it, a town that grows with the club, and a chairman who grows
// through traits earned from outcomes. Everything is read from, or feeds, the one world state.

// ---- bets: every investment is a bet with a tracker
function betsState(s){return s.ops.bets||(s.ops.bets=[]);}
function homeLines(s,n=3){return s.ops.ledger.filter(x=>x.home&&!x.week).slice(0,n);}
const BET_LINE={bar:"Bar",kiosk:"Food kiosk",shop:"Shop"};
function lineOf(e,label){return (e.lines||[]).find(l=>l.label===label)?.value||0;}
function placeBet(s,b){const L=betsState(s);if(L.some(x=>x.key===b.key))return;L.unshift({id:s.ops.nextId++,date:s.ops.date,day:s.ops.day,...b});if(L.length>30)L.length=30;}
function betBuild(s,p){const label=BET_LINE[p.asset],H=homeLines(s);
  placeBet(s,{key:"build:"+p.id,kind:"build",asset:p.asset,level:p.level,refurb:!!p.refurb,name:p.name,cost:p.cost,
    base:{per:label&&H.length?round(H.reduce((n,e)=>n+lineOf(e,label),0)/H.length):null,lost:H.length?round(H.reduce((n,e)=>n+(p.asset==="kiosk"?e.lostKiosk||0:e.lostBar||0),0)/H.length):null,queue:H.length?H.filter(e=>e.queue).length/H.length:null,condition:round(s.ops.assets[p.asset]?.condition||0),members:s.ops.members.count}});}
function betsDay(s){const o=s.ops,c=own(s),L=betsState(s);
  for(const t of (s.transferLog||[]).filter(t=>t.to===c.id&&t.year===s.year).slice(0,8))placeBet(s,{key:"sign:"+t.id+":"+t.year,kind:"signing",pid:t.id,name:t.player,cost:t.fee||0,wage:t.wage||0,base:{rating:t.rating}});
  for(const b of L)if(b.kind==="build"&&!b.opened&&!o.projects.some(p=>p.id===+b.key.split(":")[1])){b.opened=o.date;b.openedDay=o.day;if(!b.refurb)news(s,{title:b.name+" is open",text:"The bet starts paying from the next home match. Follow it on Office.",kind:"build"});}}
function weeksSince(s,day){return Math.max(0,(s.ops.day-day)/7);}
function betStatus(s,b){const o=s.ops,c=own(s);
  const out={id:b.id,kind:b.kind,name:b.name,date:b.date,cost:round(b.cost||0),spent:round(b.cost||0),returned:null,lines:[],state:"open"};
  if(b.kind==="build"){
    if(!b.opened){const p=o.projects.find(p=>p.id===+b.key.split(":")[1]);out.state="building";out.lines.push(p?(p.status==="paused"?"Work stopped: no cash":p.status==="awaiting-grant"?"Waiting for the grant":p.left+" days to go"):"Under way");return out;}
    const H=o.ledger.filter(e=>e.home&&!e.week&&e.day>=b.openedDay),label=BET_LINE[b.asset];
    if(b.refurb){out.lines.push("Condition "+b.base.condition+"% → "+round(o.assets[b.asset]?.condition||0)+"%");return out;}
    if(label&&b.base.per!=null){const got=H.reduce((n,e)=>n+lineOf(e,label)-b.base.per,0);out.returned=round(got);
      out.lines.push(H.length?eur(round(got/H.length))+" more per home match · "+H.length+" match"+(H.length===1?"":"es"):"No home match since it opened");
      if(H.length&&b.base.lost!=null){const now=round(H.reduce((n,e)=>n+(b.asset==="kiosk"?e.lostKiosk:e.lostBar)||0,0)/H.length);out.lines.push("Missed sales "+eur(b.base.lost)+" → "+eur(now)+" a match");}}
    else if(b.asset==="turnstiles"&&H.length){out.lines.push("Queues "+Math.round((b.base.queue||0)*100)+"% → "+Math.round(H.filter(e=>e.queue).length/H.length*100)+"% of home matches");}
    else if(b.asset==="hall"){const W=o.ledger.filter(e=>e.week&&e.day>=b.openedDay);const got=W.reduce((n,e)=>n+((e.lines||[]).find(l=>l.label==="Function room")?.value||0),0);out.returned=round(got);out.lines.push(eur(round(got))+" in bookings since it opened");}
    else out.lines.push("Open since "+b.opened+" · members "+b.base.members+" → "+o.members.count);
    out.state=out.returned==null?"open":out.returned>=out.cost?"paid":out.returned>0?"paying":"not yet";return out;}
  if(b.kind==="signing"){const p=c.players.find(x=>x.id===b.pid),wk=weeksSince(s,b.day);out.spent=round((b.cost||0)+(b.wage||0)*wk);
    if(!p){out.state="gone";out.lines.push("No longer at the club");return out;}
    const st=p.clubSeason?.[c.id]||{};out.lines.push((st.apps||0)+" games · "+(st.goals||0)+" goals · "+(st.observedMinutes||0)+" minutes");out.lines.push("Rating "+b.base.rating+" → "+p.rating+" · €"+(b.wage||p.wage)+"/wk");
    out.state=(st.apps||0)>=5?"paying":(st.apps||0)?"open":"not yet";return out;}
  if(b.kind==="staff"){const wk=weeksSince(s,b.day);out.spent=round((b.wage||0)*wk);let now=null;try{now=kpiOf(s,b.dept).value;}catch(e){}
    out.lines.push(DEPTS[b.dept]?.name+": "+(b.base.kpi??"—")+" → "+(now??"—")+" · €"+b.wage+"/wk");out.state=now!=null&&b.base.kpi!=null&&now!==b.base.kpi?"paying":"not yet";return out;}
  if(b.kind==="campaign"){out.lines.push("Members "+b.base.members+" → "+o.members.count+" · reach "+b.base.reach+" → "+round(o.media?.reach||0));out.state=o.members.count>b.base.members?"paying":"not yet";return out;}
  return out;}
function betsView(game){const s=game.world;return betsState(s).map(b=>betStatus(s,b));}

// ---- the town: from village to city, grown by what the club does
const TOWN_STAGES=[["Village",0],["Large village",8000],["Town",15000],["Large town",30000],["City",60000]];
function townState(s){const o=s.ops;if(!o.town)o.town={pop:6200,stage:0,hist:[]};return o.town;}
function townStage(pop){let i=0;for(let k=0;k<TOWN_STAGES.length;k++)if(pop>=TOWN_STAGES[k][1])i=k;return i;}
function townFactor(s){return Math.sqrt(townState(s).pop/6200);}
function townDay(s,community,reach,att){const T=townState(s),c=own(s);
  const rank=(()=>{try{return E.ownerRank?E.ownerRank(s):null;}catch(e){return null;}})(),size=s.leagues[c.league]?.size||20;
  const success=rank?(.5-rank/size)*.0006:0,promoted=(s.ops.seasons||[]).filter(x=>x.promoted).length*.0003;
  const g=(.00025+community/220000+reach/9e7+att/4e6+success+promoted)*(1+.2*trait(s,"networker"));
  T.exact=(T.exact||T.pop)*(1+g);T.pop=Math.round(T.exact);
  const st=townStage(T.pop);if(st>T.stage){T.stage=st;T.hist.unshift({date:s.ops.date,stage:st,pop:T.pop});news(s,{title:"The town grows: "+TOWN_STAGES[st][0],text:"Population "+T.pop.toLocaleString("en-GB")+". More people to draw on: members, volunteers, a busier bar and local businesses.",kind:"chair",dept:"members"});xp(s,60,"The town became a "+TOWN_STAGES[st][0].toLowerCase());}
  if(s.ops.day%7===0){T.week=(T.week||[]);T.week.unshift(T.pop);T.week=T.week.slice(0,52);}}
function townView(game){const s=game.world,T=townState(s),st=T.stage,next=TOWN_STAGES[st+1];return {pop:T.pop,stage:st,name:TOWN_STAGES[st][0],next:next?{name:next[0],at:next[1]}:null,from:TOWN_STAGES[st][1],trend:T.week&&T.week.length>4?T.pop-T.week[4]:null,hist:T.hist.slice(0,6),factor:Math.round(townFactor(s)*100)/100};}

// ---- the chairman: traits bought with points earned from outcomes
const TRAITS={
  builder:{name:"Builder",text:"Buildings cost 7% less and finish 7% sooner, per level"},
  dealmaker:{name:"Dealmaker",text:"Bar, food and shop take 5% more, per level"},
  networker:{name:"Networker",text:"Town and membership grow 20% faster, per level"},
  orator:{name:"Orator",text:"+2% of the AGM vote, per level"},
  leader:{name:"Leader",text:"Heads' trust rises 25% faster and falls 15% slower, per level"}};
function trait(s,k){return s.ops?.chair?.traits?.[k]||0;}
function traitPoints(s){const ch=chairState(s);return CHAIR_LEVEL(ch.xp)-1-Object.values(ch.traits||{}).reduce((a,b)=>a+b,0);}
function buyTrait(s,k){if(!TRAITS[k])throw Error("Unknown trait");const ch=chairState(s);ch.traits=ch.traits||{};if(traitPoints(s)<1)throw Error("No trait point to spend: earn XP from results, promises and growth");if((ch.traits[k]||0)>=3)throw Error("Already at the top level");ch.traits[k]=(ch.traits[k]||0)+1;news(s,{title:TRAITS[k].name+" level "+ch.traits[k],text:TRAITS[k].text,kind:"chair",dept:"members"});}
function traitsView(game){const s=game.world;return {points:traitPoints(s),list:Object.entries(TRAITS).map(([k,t])=>({key:k,...t,level:trait(s,k)}))};}
// ---------------------------------------------------------------- stuck departments
// When a head cannot do the job (no affordable signing, building stopped for cash), it becomes a dossier
// that he brings to the chairman with concrete ways out. Each way out is a real action on the world.
function stuckNow(game){
  const s=game.world,o=s.ops,c=own(s);let desk=null;try{desk=E.recruitmentDesk(s);}catch(e){}
  const b=desk?.brief;
  if(b&&b.status==="blocked"&&/affordable|budget|cash|capacity|reserve/i.test(b.blocker||""))return {key:"recruit:"+b.pos,dept:"technical",pos:b.pos,title:"No affordable "+posName(b.pos).toLowerCase()+": the search is stuck",blocker:b.blocker};
  if(b&&["blocked","expired","monitoring"].includes(b.status)&&/No eligible target/i.test(b.blocker||""))return {key:"market:"+b.pos,dept:"technical",pos:b.pos,title:"No "+posName(b.pos).toLowerCase()+" on the market fits our profile",blocker:b.blocker};
  const hire=Object.entries(o.gov?.headReview||{}).find(([k,r])=>r?.action==="Hiring blocked by the cash reserve"&&r.date===o.date);
  if(hire)return {key:"hire:"+hire[0],dept:hire[0],title:DEPTS[hire[0]].name+": the hire is blocked by the cash reserve"};
  let infra=null;try{infra=E.departmentDesk?E.departmentDesk(s).infrastructure?.proposal:s.owner.departments?.infrastructure?.proposal;}catch(e){}
  if(infra?.status==="blocked")return {key:"infra:"+infra.name,dept:"ground",name:infra.name,cost:infra.cost||0,title:"No money for "+infra.name};
  const p=(o.projects||[]).find(p=>p.status==="paused");
  if(p)return {key:"build:"+p.id,dept:"ground",id:p.id,name:p.name,title:"Work stopped on "+p.name+": no cash to pay the builders"};
  return null;
}
function posName(p){return ({GK:"Goalkeeper",DF:"Defender",MF:"Midfielder",FW:"Forward"})[p]||p;}
function stuckDossier(game,x,base){
  const s=game.world,o=s.ops,c=own(s),d=x.data,g=o.gov;
  if(d.key.startsWith("recruit:")){
    const room=round(tdPlanRoom(game)),pay=g.mandates.technical?.payroll||"half",prof=s.owner.recruitmentPolicy||"balanced",locked=(g.locks?.["technical.profile"]||0)>o.day;
    let plan=null;try{plan=E.squadPlan(s);}catch(e){}
    const other=(plan?.positions||[]).filter(x=>x.pos!==d.pos&&x.pos!=="GK").sort((a,b)=>(a.depth-a.target)-(b.depth-b.target))[0];
    const opts=[];
    if(pay!=="full")opts.push({label:"Give him the full wage room",effects:[T_("More wage room for signings",true),T_("Higher wage bill",false)],next:"He looks again with the bigger budget.",act:{type:"mandate",dept:"technical",key:"payroll",value:"full"}});
    if(prof!=="youth"&&!locked)opts.push({label:"Look for younger, cheaper players",effects:[T_("Cheaper targets",true),T_("Less ready to play now",false)],next:"Recruitment switches to talent development.",act:{type:"mandate",dept:"technical",key:"profile",value:"youth"}});
    if(other)opts.push({label:"Strengthen "+posName(other.pos).toLowerCase()+"s instead",effects:[T_("A line where money goes further",true),T_(posName(d.pos)+" stays as it is",false)],next:"He reviews the "+posName(other.pos).toLowerCase()+" line.",review:other.pos});
    opts.push({label:"Leave it: we play with what we have",effects:[T_("No extra cost",true),T_("The weak line stays",false)],next:"He stops looking until the next window."});
    return {...base,from:headLabel(s,"technical"),summary:"He has looked at every "+posName(d.pos).toLowerCase()+" on the market who would improve us. None fits our cash or wage budget.",
      situation:{text:"Wage bill "+eur(E.payroll(c))+" a week, room for "+eur(room)+" more. He needs either more room, a cheaper profile or another line where the money goes further.",kpis:[["Wage room",eur(room)+"/wk",""],["Wage policy",({flat:"Hold payroll",half:"Half the room",full:"All the room"})[pay]||pay,""],["Who we sign",E.RECRUITMENT_POLICIES[prof]?.name||prof,locked?"locked by the members":""]]},
      people:[headCard(s,"technical","\"I can't buy a better "+posName(d.pos).toLowerCase()+" with what I have. Tell me what you want me to do.\"",opts[0].label),headCard(s,"finance","\"Every euro on wages is a euro the reserve does not have.\"","Leave it")],
      options:opts};}
  const prices={label:"Raise bar and ticket prices",effects:[T_("More money every home match",true),T_("Members' trust down",false)],next:"Prices go up from the next home match.",prices:true};
  const lean={label:"Lean budgets until it is paid for",effects:[T_("Cash freed every week",true),T_("Heads with staff lose trust",false)],next:"Department wages go; the money builds up.",plan:"lean"};
  if(d.key.startsWith("market:")){
    const prof=s.owner.recruitmentPolicy||"balanced",locked=(g.locks?.["technical.profile"]||0)>o.day;let plan=null;try{plan=E.squadPlan(s);}catch(e){}
    const other=(plan?.positions||[]).filter(x=>x.pos!==d.pos&&x.pos!=="GK").sort((a,b)=>(a.depth-a.target)-(b.depth-b.target))[0];
    const opts=[];
    if(!locked)for(const k of ["balanced","experience","youth"].filter(k=>k!==prof).slice(0,2))opts.push({label:"Widen the search: "+E.RECRUITMENT_POLICIES[k].name.toLowerCase(),effects:[T_("More players qualify",true),T_("A different kind of player",false)],next:"He searches again with the new profile.",act:{type:"mandate",dept:"technical",key:"profile",value:k}});
    if(other)opts.push({label:"Strengthen "+posName(other.pos).toLowerCase()+"s instead",effects:[T_("A line with more choice",true),T_(posName(d.pos)+" stays as it is",false)],next:"He reviews the "+posName(other.pos).toLowerCase()+" line.",review:other.pos});
    opts.push({label:"Leave it: keep looking quietly",effects:[T_("No change",true),T_("The weak line stays",false)],next:"He keeps an eye on the market."});
    return {...base,from:headLabel(s,"technical"),summary:"Nobody on the market we can reach is both an improvement and the kind of player you told him to sign.",
      situation:{text:"Your recruitment profile is "+(E.RECRUITMENT_POLICIES[prof]?.name||prof).toLowerCase()+(locked?", locked by the members.":". A wider profile brings more names; another line may have more choice."),kpis:[["Who we sign",E.RECRUITMENT_POLICIES[prof]?.name||prof,locked?"locked":""],["Line",posName(d.pos),""]]},
      people:[headCard(s,"technical","\"The profile you gave me rules out everyone I could get. Loosen it, or let me look elsewhere.\"",opts[0].label)],options:opts};}
  if(d.key.startsWith("hire:")){const k=d.key.slice(5),pl=executivePlans(game).find(x=>x.key===k);
    return {...base,from:headLabel(s,k),summary:"He has found someone to hire, but paying the wage would take cash below the reserve.",
      situation:{text:"The club keeps a reserve plus four weeks of pay for every new hire. "+(pl?.gap?"He is "+eur(pl.gap)+" short.":"Cash is too close to the reserve."),kpis:[["Cash now",eur(c.finance.cash),""],["Short by",eur(pl?.gap||0),""],["Wage",eur(pl?.wage||0)+"/wk",""]]},
      people:[headCard(s,k,"\"I have the person. I do not have the money. What do you want?\"",prices.label),headCard(s,"finance","\"The reserve is there for a reason.\"","Pause the hire")],
      options:[prices,{label:"Pause the hire for four weeks",effects:[T_("Cash stays safe",true),T_("The department stays short",false)],next:"He asks again in four weeks.",hold:k,stamp:pl?.stamp},
        {label:"Leave it: he waits for the cash",effects:[T_("No change",true),T_("He keeps asking",false)],next:"He hires once cash allows."}]};}
  if(d.key.startsWith("infra:"))return {...base,from:headLabel(s,"ground"),summary:"His plan for "+d.name+" is ready, but the club cannot pay for it now.",
      situation:{text:"The plan costs "+eur(d.cost)+". He can start as soon as the budget allows it.",kpis:[["Cost",eur(d.cost),""],["Cash now",eur(c.finance.cash),""]]},
      people:[headCard(s,"ground","\"The plan is ready. Find me the money or tell me to wait.\"",lean.label),headCard(s,"finance","\"Not from the reserve.\"","Wait")],
      options:[lean,prices,{label:"Wait until the money is there",effects:[T_("No change",true),T_("Nothing gets built yet",false)],next:"He starts once the budget allows it."}]};
  if(d.key.startsWith("build:")){
    const p=(o.projects||[]).find(p=>p.id===d.id);
    return {...base,from:headLabel(s,"ground"),summary:"The contractor stopped work on "+d.name+" because the club could not pay this week.",
      situation:{text:"Work restarts by itself once cash covers a week of building. You can free money now or put the project on hold.",kpis:[["Cash now",eur(c.finance.cash),""],["Work left",(p?.left??"?")+" days",""]]},
      people:[headCard(s,"ground","\"Every week the site stands still costs us. Find the money or tell me to stop.\"","Lean budgets"),headCard(s,"finance","\"We cannot pay builders and wages from the same empty account.\"","Hold the project")],
      options:[{label:"Lean budgets to pay the builders",effects:[T_("Cash freed every week",true),T_("Heads with staff lose trust",false)],next:"Department wages go; the builders return when the cash is there.",plan:"lean"},
        {label:"Put the project on hold",effects:[T_("No more building cost",true),T_("Nothing gets finished",false)],next:"You can restart it from the ground screen.",hold:d.id},
        {label:"Wait until the money comes in",effects:[T_("Work restarts by itself",true),T_("Weeks lost",false)],next:"Work resumes once cash covers a week."}]};}
  return null;
}
function tdPlanRoom(game){try{return E.squadPlan(game.world).wageRoom||0;}catch(e){return 0;}}
function caseDossier(game,x){
  const s=game.world,o=s.ops,g=o.gov,c=own(s),d=x.data;
  const base={id:x.id,kind:x.kind,dept:x.dept,title:caseTitle(s,x),days:Math.max(0,x.due-o.day),chain:[]};
  if(x.kind==="alliance")return allianceDossier(s,base);
  if(x.kind==="stuck")return stuckDossier(game,x,base);
  if(x.kind==="motion"){const M=MOTIONS[d.key],vote=clamp(round(30+(60-s.owner.confidence)*.9+(M.dept==="women"?8:0)),5,95);const h=g.heads[M.dept];
    return {...base,from:d.mover+", member",summary:M.text,situation:{text:M.text,kpis:[["Members",String(o.members.count),""],["Expected support",vote+"%","if it goes to a vote"],["Members' trust",round(s.owner.confidence)+"/100",""]]},
      people:[{key:"outside",name:d.mover,role:"Member, mover of the motion",quote:"\""+M.text+"\"",want:"Accept"},headCard(s,M.dept,M.dept==="commercial"?"\"Bind my hands and I cannot run the bar or the gate.\"":"\"This is what we have been asking for.\"",M.dept==="commercial"?"Oppose":"Accept"),...g.board.filter(b=>b.stance==="community"||b.stance==="prudent").slice(0,2).map(b=>boardCard(b,b.stance==="community"?"\"The members are right.\"":"\"Every promise has a price.\"",b.stance==="community"?"Accept":"Oppose"))],
      options:[{label:"Accept the motion",effects:[T_("Bound for a season",null),T_("Members' trust +2",true),T_(DEPTS[M.dept].name+" "+(M.dept==="commercial"?"−4":"+4")+" trust",M.dept!=="commercial"),T_("Community board members +4",true)],next:"The policy changes now and cannot be changed until next season."},
        {label:"Oppose it at the meeting",effects:[T_("Vote: about "+vote+"% for",null),T_(vote>=50?"Likely passes anyway: trust −2":"Likely fails: trust −1",false),T_("Community board members −3",false)],next:"The members vote tonight."},
        {label:"Promise to look at it",effects:[T_("Members' trust −0.5",false),T_("It comes back if nothing changes",false)],next:"Nothing changes for now."}]};}
  if(x.kind==="council"){const wk=weekly(s);return {...base,from:d.officer+", schools sport officer",summary:"Four primary schools have no grass pitch. They ask for "+d.hours+" hours a week on ours.",
      situation:{text:"Four primary schools in Northwich have no grass pitch. The council asks if the club can give "+d.hours+" hours a week after school.",kpis:[["Community hours now",wk.community+"/wk",""],["Rental income",eur(wk.rent)+"/wk","would drop a little"],["Council relationship",g.council+"/100","helps with grants"]]},
      people:[{key:"outside",name:d.officer,role:"Council schools sport officer",quote:"\"The children would play at the town's club. That means something.\"",want:"Yes"},headCard(s,"ground","\"Four hours less rental and more wear on the pitch.\"","No"),headCard(s,"members","\"This is how a town falls in love with a club.\"","Yes"),headCard(s,"women","\"Girls from those schools become our players.\"","Yes")],
      options:[{label:"Yes, "+d.hours+" hours a week",effects:[T_("Council +15",true),T_("Members' trust +1",true),T_("Rental income down",false),T_("Ground −3 trust",false)],next:"The schools start next week; the community hours go up."},
        {label:"Offer the function room instead",effects:[T_("Council +5",true),T_("No pitch hours",null)],next:"The schools use the room for indoor sessions."},
        {label:"No",effects:[T_("Council −10",false),T_("Secretary −2 trust",false)],next:"The council remembers when the club asks for a grant."}]};}
  if(x.kind==="clash"){const bar=d.key==="bar",A=d.a,B=d.b;
    return {...base,from:headLabel(s,A),summary:bar?"Volunteers who ran the bar for years feel pushed aside by the paid manager.":"The groundsman says the girls' training is ruining the pitch.",
      situation:{text:bar?"The bar manager changed the rota and the till. Long-serving volunteers say they are treated like staff without pay.":"The pitch is at "+round(o.assets.pitch.condition)+"%. The groundsman wants the girls on council pitches until it recovers.",kpis:bar?[["Volunteer morale",round(o.volunteers.morale)+"/100",""],["Volunteers",String(o.volunteers.count),""]]:[["Pitch condition",round(o.assets.pitch.condition)+"%",""],["Girls' and women's teams",String(womenTeams(s)),""]]},
      people:bar?[{key:"outside",name:d.volunteer,role:"Bar volunteer for nine years",quote:"\"We built this bar. Now we take orders from a man who has been here three months.\"",want:"Side with volunteers"},headCard(s,"volunteers","\"If they walk out, matchdays stop.\"","Side with volunteers"),headCard(s,"commercial","\"The bar finally makes money. Someone has to run it.\"","Side with the manager")]
        :[headCard(s,"ground","\"Give the grass six weeks or we lose it for the season.\"","Side with the groundsman"),headCard(s,"women","\"Our girls are the club too. Send the men's training away for once.\"","Side with the girls")],
      options:bar?[{label:"Side with the volunteers",effects:[T_("Volunteer morale +8",true),T_("Commercial −5 trust",false)],next:"The old rota comes back."},{label:"Side with the manager",effects:[T_("Volunteer morale −8",false),T_("Two volunteers stop",false),T_("Commercial +4 trust",true),T_("Volunteers −4 trust",false)],next:"The new way of working stays."},{label:"Chair a talk yourself",effects:[T_("Morale +3",true),T_("Both +2 trust",true)],next:"A compromise rota."}]
        :[{label:"Side with the groundsman",effects:[T_("Pitch wear −30% for six weeks",true),T_("Girls hire council pitches",false),T_("Women and girls −5 trust",false)],next:"The pitch rests."},{label:"Side with the girls",effects:[T_("The pitch keeps wearing",false),T_("Ground −4 trust",false),T_("Women and girls +4 trust",true)],next:"Nothing changes on the pitch."},{label:"Split the week",effects:[T_("Pitch wear −15%",true),T_("Both +1 trust",true)],next:"Girls train on Tuesdays only."}]};}
  if(x.kind==="storm"){const media=g.mandates.media?.voice;
    return {...base,from:headLabel(s,"media"),summary:"Form "+d.form+". The local paper asks whether the coach is the right man.",
      situation:{text:"Form: "+d.form+". The Northwich Guardian asks for a word from the chairman. The fans' forum is busy.",kpis:[["League position",ord(E.ownerRank(s)),""],["Members' trust",round(s.owner.confidence)+"/100",""],["How the club speaks",media||"open",""]]},
      people:[headCard(s,"media","\"Say something, or they write it for us.\"","Back the coach"),headCard(s,"firstteam","\"I need the chairman behind me now.\"","Back the coach"),...g.board.filter(b=>b.stance==="ambitious").slice(0,1).map(b=>boardCard(b,"\"Results are not good enough. Say so.\"","Demand improvement"))],
      options:[{label:"Back the coach publicly",effects:[T_("Coach +6 trust",true),T_("Media +2 trust",true),T_("Members' trust −0.5",false)],next:"If results stay bad, it is your judgement on the line."},
        {label:"Demand improvement publicly",effects:[T_("Coach −8 trust",false),T_("Members' trust +1",true),T_("Ambitious board members +3",true)],next:"The coach knows his job is at stake."},
        {label:"Say nothing",effects:[T_(media==="open"?"Media −4 trust":"Media −1 trust",false),T_("The paper writes its own story",false)],next:"Silence."}]};}
  if(x.kind==="dissent"){const b=g.board.find(y=>y.id===d.id);if(!b)return null;const port={prudent:"finance",ambitious:"firstteam",community:"women",traditional:"volunteers"}[b.stance]||"members";
    return {...base,from:b.name+", board member",summary:STANCES[b.stance]+". His support has fallen to "+round(b.support)+".",
      situation:{text:b.name+" told the last board meeting the club is heading the wrong way.",kpis:[["His support",round(b.support)+"/100",""],["Board backing you",g.board.filter(y=>y.support>=50).length+" of 5",""],["His stance",b.stance,""]]},
      people:[boardCard(b,{prudent:"\"We spend money we do not have.\"",ambitious:"\"This club stands still.\"",community:"\"We are losing touch with the town.\"",traditional:"\"This is not the club we founded.\""}[b.stance],"Change course"),...g.board.filter(y=>y.ally).map(y=>boardCard(y,"\"Talk to him. We need his vote.\"","Meet him"))],
      options:[{label:"Meet him privately",effects:[T_("His support +6",true)],next:"He feels heard, for now."},
        {label:"Give him the "+DEPTS[port].name.toLowerCase()+" portfolio",effects:[T_("His support +10",true),T_(DEPTS[port].name+" −4 trust",false)],next:"He looks over the head of department's shoulder."},
        {label:"Confront him openly",effects:[T_("His support −12",false),T_("Board members with another view +2",true)],next:"The board sees who leads."},
        {label:"Ignore it",effects:[T_("His support −3",false),T_("Below 30 he resigns from the board",false)],next:"He keeps talking."}]};}
  if(x.kind==="poach"){const h=g.heads.firstteam;
    return {...base,from:headLabel(s,"firstteam"),summary:d.club+" asked permission to talk to "+d.name+".",
      situation:{text:d.club+", a league or two above us, want "+d.name+" as their coach. He is flattered.",kpis:[["Form",(c.form||[]).slice(-5).join(" "),""],["His trust in you",round(h.trust)+"/100",">= 60 and he may stay"],["League position",ord(E.ownerRank(s)),""]]},
      people:[headCard(s,"firstteam","\"I am happy here. But a man has to think about his career.\"","A bigger role"),headCard(s,"technical","\"Promise him the world and I am the one who pays for it.\"","Let him go")],
      options:[{label:"Promise him a bigger role",effects:[T_("He stays",true),T_("Coach +8 trust",true),T_("Technical director −5 trust",false)],next:"He stays. Signings stay with the technical director, who feels passed over."},
        {label:"Tell him he is wanted",effects:[T_(h.trust>=60?"He stays (trust "+round(h.trust)+")":"He probably leaves (trust "+round(h.trust)+")",h.trust>=60)],next:"It depends on what he thinks of you."},
        {label:"Let him go",effects:[T_("He leaves",false),T_("A new coach from the market",null),T_("Members' trust −0.5",false)],next:"You need a new coach today."}]};}
  if(x.kind==="bottleneck"){const b=bottleneck(s);if(!b||b.asset!==d.asset)return null;const cash=round(c.finance.cash),bar=b.asset==="bar",lv=o.assets[b.asset].level,att=b.att,t=takings(s,att);
    const levels=ASSETS[b.asset].levels.map((L,i)=>({L,i})).filter(x=>x.i>lv).slice(0,2).map(({L,i})=>{const q=quote(s,b.asset,i);let back;
      if(bar){const extra=Math.min(att,L.serves)-Math.min(att,t.bar.serves);back=t.lostBar*Math.min(1,extra/Math.max(1,att-t.barServe))+Math.min(att,L.serves)*Math.max(0,L.spend-t.bar.spend)*.55;}else back=b.back*(L.gates-t.gates)/2;
      return {q,back:round(back),pay:Math.ceil(q.cost/Math.max(1,back)),serves:L.serves,gates:L.gates};});
    const best=levels.slice().sort((a,b)=>a.pay-b.pay)[0],bank=bankDecision(s,best.q.cost);
    const opts=levels.map(x=>({label:"Build: "+x.q.name+" ("+eur(x.q.cost)+")",effects:[T_((bar?"Serves "+x.serves:x.gates+" gates")+" · about "+eur(x.back)+" more a match",true),T_("Pays back in about "+x.pay+" home matches",x===best?true:null),T_(cash-floorOf(s)>=x.q.cost?"Cash −"+eur(x.q.cost)+" over "+x.q.days+" days":"Takes cash below the floor",false)],next:"Work starts now; paid as it goes.",act:{type:"build",asset:b.asset,level:x.q.level}}));
    if(bank.ok)opts.push({label:"Build "+best.q.name+" with a bank loan",effects:[T_("No cash now",true),T_("7.5% over 8 years",false)],next:"Work starts now; repayments every week.",act:{type:"build",asset:b.asset,level:best.q.level,funding:"loan"}});
    for(const opt of opts)opt.label+=" · no pledge";
    for(const option of levels){
      const commitment=pledgeQuote(game,b.asset,option.q.level);
      if(!commitment)continue;
      for(const funding of ["cash","loan"]){
      if(funding==="loan"&&!bankDecision(s,commitment.cost).ok)continue;
      opts.push({label:commitment.name+" · public pledge · "+(funding==="loan"?"loan":"cash"),
        effects:[T_(eur(commitment.cost)+" · "+commitment.days+" days",false),T_(commitment.served+" expected · "+commitment.required+" required by "+commitment.group,commitment.served>=commitment.required)],
        next:"Serve 90% at two of three games to gain support. Failure costs support.",
        act:{type:"ground-plan",asset:b.asset,level:commitment.level,cost:commitment.cost,funding}});
      }
    }
    opts.push({label:"Not now",effects:[T_(eur(b.lost)+" lost every home match",false),T_((bar?"Commercial":"Ground")+" −3 trust",false)],next:"It comes back in six weeks if nothing changes.",act:null});
    return {...base,from:headLabel(s,bar?"commercial":"ground"),summary:bar?(att-round(t.barServe))+" of "+att+" fans go without a drink: "+eur(b.lost)+" a match.":t.gates+" gates for "+att+" fans: people miss kick-off.",
      situation:{text:bar?"The "+ASSETS.bar.levels[lv].name.toLowerCase()+" serves "+b.cap+" people a match. "+att+" come. Not a staffing problem: the counter is too small.":"Each gate lets about 260 people through before kick-off. The queue costs sales and goodwill.",
        kpis:[["Fans a match",String(att),""],[bar?"Served":"Gates",bar?String(round(t.barServe)):String(t.gates),""],["Lost a match",eur(b.lost),bar?"at the bar":"in sales"],["Best value",best.q.name,"pays back in "+best.pay+" matches"],["Cash",eur(cash),"floor "+eur(floorOf(s))]],
        bars:levels.map(x=>[x.q.name+": payback",x.pay,Math.max(...levels.map(y=>y.pay))]),verdict:"Not in his hands"},
      people:[headCard(s,bar?"commercial":"ground",bar?"\"Every match I watch "+(att-round(t.barServe))+" people walk away from the counter. The "+best.q.name.toLowerCase()+" pays for itself fastest.\"":"\"People miss the first ten minutes. They do not come back.\"","Build"),headCard(s,"finance",cash-floorOf(s)>=best.q.cost?"\"We can pay it from cash and stay above the floor.\"":"\"Not from cash. A loan, or wait.\"",cash-floorOf(s)>=best.q.cost?"Build":"Wait"),headCard(s,"volunteers",bar?"\"A bigger bar needs more hands on matchday.\"":"\"More gates, more stewards.\"",null)],
      options:opts};}
  if(x.kind==="promise"){const P=politics(game),opts=promiseOptions(s);
    return {...base,from:personOf(s,"members").name+", club secretary",summary:"Before the season starts, the members expect the chairman to promise something. It is judged at the AGM: kept, the factions you promised gain a lot of trust and you earn XP; broken, they turn against you.",
      situation:{text:"Each faction has a share of the AGM vote. What you promise tells them who you are working for.",kpis:P.factions.map(f=>[f.short,f.mood+"/100",f.share+"% of the vote"])},
      people:P.factions.map(f=>({key:"outside",name:f.name,role:f.share+"% of the vote · wants "+f.wants.toLowerCase(),trust:f.mood,quote:"\""+({oldguard:"Keep it affordable and keep it ours.",families:"Something for our kids, at a price we can pay.",young:"Go for it. We want to go up.",business:"A club that can pay its bills is a club we can sponsor."})[f.key]+"\"",want:opts.filter(o=>o.to[0]===f.key).map(o=>o.text)[0]||""})),
      options:[...opts.map(p=>({label:p.text,groups:p.to,effects:[...p.to.map(k=>T_(FACTIONS[k].short+" +6 now, +15 if kept, −20 if broken",true)),T_("Others −2 now",false),T_("+100 XP if kept",true)],next:"Judged at the AGM.",key:p.key})),
        {label:"Promise nothing",effects:[T_("All factions −4",false)],next:"Nobody can hold you to anything, and nobody feels addressed.",key:"none"}]};}
  if(x.kind==="runway"){const f=forecast(game),tr=cashTrend(s)??d.trend,spend=budgetUse(s),weeks=f.below?f.below.i:null;
    return {...base,from:headLabel(s,"finance"),summary:weeks!=null?"On the forecast cash falls below the floor in "+weeks+" weeks (lowest "+eur(f.low.cash)+").":"The forecast recovers; the dip is "+eur(f.low.cash)+".",
      situation:{text:"The forecast to the end of the season counts every home match still to play, wages, upkeep, loans and building. "+(weeks!=null?"Around "+f.below.date+" cash goes below the floor of "+eur(f.floor)+".":""),kpis:[["Cash now",eur(f.cash),""],["Lowest point",eur(f.low.cash),f.low.date],["Season end",eur(f.end),f.homeLeft+" home matches to come"],["Department budgets",eur(spend)+"/wk",""]],forecast:f},
      people:[headCard(s,"finance","\""+(weeks!=null?"On these numbers we are under the floor in "+weeks+" weeks. Then the bank and the league ask questions.":"We recover, but the dip is deep.")+"\"","Lean budgets"),headCard(s,"commercial","\"Raise prices and the money is there. The members will notice.\"","Raise prices"),headCard(s,"firstteam","\"Cut my staff and results go.\"","Leave it")],
      options:[{label:"Lean budgets: volunteers run everything",effects:[T_("Department wages to €0",true),T_("Heads with staff lose trust",false)],next:"Paid staff go; the heads cut back within a week."},
        {label:"Raise bar and ticket prices",effects:[T_("More per fan",true),T_("Members' trust down",false)],next:"Prices go up from the next home match."},
        {label:"Accept it for now",effects:[T_("Cash keeps falling",false)],next:"The finance director comes back in eight weeks."}]};}
  if(x.kind==="youth"){return {...base,from:headLabel(s,"youth"),summary:d.name+" has "+d.minutes+" minutes against a plan of "+d.expected+".",
      situation:{text:d.name+" is on a development plan with a target for first-team minutes, and is behind on it.",bars:[["Minutes played",d.minutes||0,Math.max(1,d.expected||1)],["Minutes planned",d.expected||0,Math.max(1,d.expected||1)]]},
      people:[headCard(s,"youth","\"If he does not play now, we lose him.\"","Ask for a review"),headCard(s,"firstteam","\"I pick the team that wins on Saturday.\"","Leave it to the coach")],
      options:[{label:"Ask for a development review",effects:[T_("The coach decides within four weeks",null),T_("Youth +4 trust",true),T_("Coach −3 trust",false)],next:"The engine's development review: the coach can accept or decline."},
        {label:"Leave it to the coach",effects:[T_("Youth −4 trust",false),T_("Coach +2 trust",true)],next:"He keeps training."}]};}
  return null;
}
function caseResolve(game,id,choice,auto=false){
  const s=game.world,o=s.ops,g=o.gov,x=g.cases.find(y=>y.id===id);if(!x)throw Error("This matter is closed");const dz=caseDossier(game,x),op=dz?.options[choice];if(!op)throw Error("Unknown choice");
  const d=x.data,mem=(k,n,t)=>govMemory(s,k,n,t),board=(f,n)=>{for(const b of g.board)if(f(b))b.support=clamp(b.support+n,0,100);};
  if(x.kind==="alliance")signDeal(s,op.key);
  const lockUntil=o.day+180;
  if(x.kind==="motion"){const M=MOTIONS[d.key],vote=clamp(round(30+(60-s.owner.confidence)*.9+(M.dept==="women"?8:0)),5,95);
    if(choice===0){M.apply(s);(g.locks=g.locks||{})[M.lock]=lockUntil;trustShift(s,2,"Accepted the members' motion: "+d.title);mem(M.dept,M.dept==="commercial"?-4:4,"You accepted the motion to "+d.title);board(b=>b.stance==="community",4);}
    if(choice===1){board(b=>b.stance==="community",-3);if(vote>=50){M.apply(s);(g.locks=g.locks||{})[M.lock]=lockUntil;trustShift(s,-2,"The members passed a motion you opposed: "+d.title);}else trustShift(s,-1,"You opposed a members' motion: "+d.title);
      news(s,{title:"Motion to "+d.title+": "+(vote>=50?"passed":"defeated")+" ("+vote+"% for)",kind:"members",dept:"members"});}
    if(choice===2)trustShift(s,-.5,"No answer to the members' motion");}
  if(x.kind==="council"){if(choice===0){g.school=d.hours;g.council=clamp(g.council+15,0,100);trustShift(s,1,"School football on the club's pitch");tag(s,"community",2);mem("ground",-3,"You gave the schools pitch hours");mem("members",3,"You said yes to the schools");}
    if(choice===1){g.council=clamp(g.council+5,0,100);}
    if(choice===2){g.council=clamp(g.council-10,0,100);mem("members",-2,"You turned the schools down");}}
  if(x.kind==="clash"){if(d.key==="bar"){if(choice===0){o.volunteers.morale=clamp(o.volunteers.morale+8,0,100);mem("commercial",-5,"You sided with the volunteers against my bar manager");mem("volunteers",3,"You stood up for the volunteers");}
      if(choice===1){o.volunteers.morale=clamp(o.volunteers.morale-8,0,100);o.volunteers.count=Math.max(4,o.volunteers.count-2);mem("commercial",4,"You backed my bar manager");mem("volunteers",-4,"You let the volunteers down");}
      if(choice===2){o.volunteers.morale=clamp(o.volunteers.morale+3,0,100);mem("commercial",2,"You chaired the talk");mem("volunteers",2,"You chaired the talk");}}
    else{if(choice===0){g.pitchRest={until:o.day+42,f:.7};mem("women",-5,"You sent the girls off the pitch");mem("ground",3,"You let the pitch rest");}
      if(choice===1){mem("ground",-4,"You let the girls ruin the pitch");mem("women",4,"You kept the girls on the pitch");}
      if(choice===2){g.pitchRest={until:o.day+42,f:.85};mem("ground",1,"A compromise on the pitch");mem("women",1,"A compromise on the pitch");}}}
  if(x.kind==="storm"){if(choice===0){mem("firstteam",6,"You backed me publicly");mem("media",2,"You spoke for the club");trustShift(s,-.5,"Backed the coach after a losing run");}
    if(choice===1){mem("firstteam",-8,"You questioned me in public");trustShift(s,1,"Demanded improvement from the coach");board(b=>b.stance==="ambitious",3);}
    if(choice===2){mem("media",g.mandates.media?.voice==="open"?-4:-1,"You left me without a word to say");}}
  if(x.kind==="dissent"){const b=g.board.find(y=>y.id===d.id);if(b){const port={prudent:"finance",ambitious:"firstteam",community:"women",traditional:"volunteers"}[b.stance]||"members";
    if(choice===0)b.support=clamp(b.support+6,0,100);
    if(choice===1){b.portfolio=port;b.support=clamp(b.support+10,0,100);mem(port,-4,b.name+" from the board now looks over my shoulder");}
    if(choice===2){b.support=clamp(b.support-12,0,100);board(y=>y.stance!==b.stance&&!y.ally,2);}
    if(choice===3){b.support=clamp(b.support-3,0,100);if(b.support<30){const nb={...b,id:b.id+":"+o.day,name:E.personName("board:"+o.day,"ENG"),support:50,talked:-999};g.board[g.board.indexOf(b)]=nb;news(s,{title:b.name+" resigns from the board",text:nb.name+" is co-opted until the AGM.",kind:"members",dept:"members"});trustShift(s,-1,"A board member resigned");}}}}
  if(x.kind==="poach"){const h=g.heads.firstteam,c=own(s);
    const leave=()=>{let ok=false;for(const cand of E.coachMarket(s).sort((a,b)=>(a.wage||0)-(b.wage||0))){try{E.hireCoach(s,cand.id);ok=true;break;}catch(e){}}
      if(!ok){mem("firstteam",-6,"You let me go, but the club could not pay a successor, so I stay");news(s,{title:d.name+" stays: no successor the club can afford",text:"He wanted to go. He is still here, and he knows you tried to let him.",kind:"staff",dept:"firstteam"});return;}g.heads.firstteam={...h,trust:55,red:0,memory:[{date:o.date,d:0,text:"Took over after "+d.name+" left for "+d.club}]};trustShift(s,-.5,d.name+" left for "+d.club);news(s,{title:d.name+" leaves for "+d.club,text:(c.coach?.name||"A new coach")+" takes over.",kind:"staff",dept:"firstteam"});};
    if(choice===0){mem("firstteam",8,"You promised me a bigger role");mem("technical",-5,"You courted the coach over my head");}
    if(choice===1){if(h.trust>=60)mem("firstteam",3,"You told me I am wanted");else leave();}
    if(choice===2)leave();}
  if(x.kind==="bottleneck"){if(op.act)act(game,op.act);else mem(d.asset==="bar"?"commercial":"ground",-3,"You left the "+(d.asset==="bar"?"bar":"gates")+" as they are");}
  if(x.kind==="promise"){promiseMake(s,op.key);}
  if(x.kind==="stuck"){
    if(op.act)govAct(game,op.act);
    if(op.review){try{W.apply(game,{type:"sporting-review",pos:op.review});}catch(e){news(s,{title:"The review could not start",text:e.message,kind:"staff",dept:"technical"});}}
    if(op.plan)govAct(game,{type:"budget-plan",plan:op.plan});
    if(op.hold&&x.data.key.startsWith("build:"))setCapital(s,{id:op.hold,mode:"hold"});
    if(op.hold&&x.data.key.startsWith("hire:")){try{headOrder(game,{dept:op.hold,order:"hold",stamp:op.stamp});}catch(e){}}
    if(op.prices){try{setPolicy(s,"bar","high");}catch(e){}try{setTickets(s,"premium");}catch(e){}trustShift(s,-1,"Prices raised to pay for the club's plans");}
    if(!op.act&&!op.review&&!op.plan&&!op.hold&&!op.prices)mem(x.dept,-2,"You left me stuck");else mem(x.dept,3,"You gave me a way out");}
  if(x.kind==="runway"){if(choice===0)govAct(game,{type:"budget-plan",plan:"lean"});if(choice===1){try{setPolicy(s,"bar","high");}catch(e){}try{setTickets(s,"premium");}catch(e){}trustShift(s,-1,"Prices raised to stop the losses");}}
  if(x.kind==="youth"){if(choice===0){let ok=true;try{W.apply(game,{type:"development-review",id:d.id});}catch(e){ok=false;news(s,{title:"The review could not start",text:e.message,kind:"staff",dept:"youth"});}if(ok){mem("youth",4,"You asked for a review of "+d.name);mem("firstteam",-3,"You asked me to play "+d.name);}}
    if(choice===1){mem("youth",-4,"You left "+d.name+" on the bench");mem("firstteam",2,"You left selection to me");}}
  g.cases=g.cases.filter(y=>y!==x);
  news(s,{title:(auto?"No answer: ":"Decided: ")+dz.title,text:op.label+". "+(op.next||""),kind:"meeting",dept:x.dept});
  return null;
}
// Why a head misses his target, and whether it is in his hands.
function diagnose(s,k){
  const o=s.ops,c=own(s);
  if(k==="commercial"){const t=takings(s,crowd(s));if(t.bar.serves<t.att)return {cause:"The bar serves "+t.bar.serves+" a match; "+t.att+" come. More staff will not fix that: the bar needs to be bigger.",own:false,fix:{label:"Approve a bigger bar",act:{type:"build",asset:"bar"}}};return {cause:"The bar is big enough; service is the problem.",own:true};}
  if(k==="ground"&&o.policies.upkeep==="patch")return {cause:"Your maintenance mandate says patch and mend.",own:false,fix:{label:"Normal maintenance",act:{type:"mandate",dept:"ground",key:"upkeep",value:"normal"}}};
  if(k==="firstteam"){const x=kpiOf(s,"technical");return x.value>(s.owner.objective?.target||8)?{cause:"The squad is the "+ord(x.value)+" strongest. Results follow the squad: that is the technical director's work.",own:false}:{cause:"The squad is good enough for the target.",own:true};}
  if(k==="volunteers"){const t=takings(s,crowd(s));return {cause:t.have+" turn up for "+t.need.total+" jobs; morale "+round(o.volunteers.morale)+".",own:o.volunteers.morale<55};}
  if(k==="scouting"&&E.recruitmentDesk(s).brief?.status!=="scouting")return {cause:"No transfer hunt is running. Scouts write reports on what the technical director asks for; with no hunt there is nothing to report on.",own:false};
  if(k==="finance")return {cause:"Spending is set by budgets and building; the finance director only warns.",own:false};
  return {cause:"",own:true};
}

// The dossier for a head who keeps missing his number: is it him, or the club?
function perfDossier(game,k,gv){
  const s=game.world,o=s.ops,x=gv.heads[k],dg=diagnose(s,k),p=personOf(s,k),fair=dg.own!==false;
  const people=[headCard(s,k,fair?"\"Give me time. I know what has to change.\"":"\""+dg.cause+"\"",fair?"Back me":"Fix the cause")];
  if(k==="commercial")people.push(headCard(s,"ground","\"The bar was built for a smaller crowd.\"","Build"));
  if(k==="firstteam")people.push(headCard(s,"technical","\"The squad is what the budget buys.\"","Back the coach"));
  if(k==="scouting")people.push(headCard(s,"technical","\"I have not asked for reports: there is no position to fill.\"","Leave it"));
  const warnCost=fair?-4:-9;
  const options=[];
  if(dg.fix)options.push({label:dg.fix.label+" and back him",effects:[T_("Removes the cause",true),T_(p.name+" +8 trust",true)],next:"The fix goes ahead; he gets a fair chance.",run:{club:{type:"perf-fix",dept:k}}});
  if(!o.gov.heads[k].assessment)options.push({label:"Back him",effects:[T_(p.name+" +6 trust",true),T_(fair?"Nothing changes on the pitch":"The cause stays",null)],next:"He keeps his job and knows it.",run:{club:{type:"back",dept:k}}});
  if(!o.gov.heads[k].assessment)options.push({label:"Warn him",effects:[T_(p.name+" "+warnCost+" trust",false),...(fair?[T_("He uses every euro of his budget",true)]:[T_("Unfair: the cause is not his",false)])],next:fair?"He has a month.":"He knows it was not his fault, and so do the others.",run:{club:{type:"warn",dept:k}}});
  if(x.canReplace)options.push({label:"Replace him",effects:[T_("A new head with fresh trust",null),T_(fair?"Members' trust ±0":"Members' trust −1: the cause stays",fair?null:false)],next:"The successor starts next week.",run:{club:{type:"replace-head",dept:k}}});
  const kp=x.kpi,mx=Math.max(1,kp.value||0,kp.target||0);
  return {id:"perf:"+k,kind:"perf",dept:k,title:p.name+" missed his target "+(o.gov.heads[k].red>2?o.gov.heads[k].red+" months running":"twice"),from:"You, to "+p.name,
    summary:(fair?"":"Not his fault: ")+kp.label+" "+fmtK(kp,kp.value)+" against "+fmtK(kp,kp.target)+".",
    situation:{text:dg.cause||kp.label+" has been off target for two months.",bars:[[kp.label+" now",kp.value||0,mx,kp.low],["Target",kp.target||0,mx,kp.low]],verdict:fair?"In his hands":"Not in his hands"},
    people,options,chain:x.memory.slice(0,4).map(m=>m.date+": "+m.text)};
}


// Every matter for the chairman gets a dossier, also the engine's own questions.
const DESK_ICON=t=>/^Signing|Sign /.test(t)?"desk-sign":/grant|Grant/.test(t)?"desk-grant":/target/.test(t)?"desk-target":/money|budget/i.test(t)?"desk-money":"desk";
function deskDossier(s,n){
  const people=[],chain=[];
  const k=DEPTS[n.dept]?n.dept:"members";
  people.push(headCard(s,k,n.text?"\""+n.text.replace(/^"|"$/g,"")+"\"":"",null));
  for(const v of n.views||[]){const m=String(v).match(/^([A-Z][\w ]*?) \(([^)]+)\): (.*)$/);
    if(m){const dk=Object.keys(DEPTS).find(x=>DEPTS[x].name.toLowerCase().startsWith(m[1].toLowerCase().split(" ")[0]))||"finance";people.push({key:dk,name:m[2],role:m[1],trust:s.ops.gov?.heads[dk]?round(s.ops.gov.heads[dk].trust):null,quote:"\""+m[3]+"\""});}
    else chain.push(String(v));}
  const options=n.options.map(o=>({label:o.label,effects:(o.impact||[]).concat(o.detail?String(o.detail).split(" · ").map(t=>({text:t,good:/insufficient|unsure/.test(t)?false:null})):[]),run:o.run}));
  const sign=n.options.filter(o=>/^(Sign |Approve talks · )/.test(o.label));
  let bars=null;
  if(sign.length){const pct=o=>{const m=String(o.detail||"").match(/(\d+)% sure/);return m?+m[1]:0;};bars=sign.map(o=>["Scout: "+o.label.replace(/^(Sign |Approve talks · )/, ""),pct(o),100]);}
  if(n.days!=null&&!options.some(o=>/^(None|Not now|Refuse|No)/.test(o.label)))options.push({label:"Leave it",effects:[{text:"Nothing happens now",good:null}],run:null});
  let kpis=null;
  if(people[0].quote===("\""+(n.text||"")+"\""))people[0].quote="\"This one is yours to decide.\"";
  if(/season's target/i.test(n.title)&&E.ambitionOptions){const amb=E.ambitionOptions(s),tech=kpiOf(s,"technical");
    kpis=[["Squad strength",ord(tech.value),"in the league"],["Board's target","top "+(s.owner.objective?.base??s.owner.objective?.target),""],["Members' trust",round(s.owner.confidence)+"/100",""]];
    people[0].quote="\"Our squad is the "+ord(tech.value)+" strongest. The board asks for the top "+(s.owner.objective?.base??s.owner.objective?.target)+". Set the bar and we will be judged on it in May.\"";
    const tdk="technical";people.push(headCard(s,tdk,tech.value<=(s.owner.objective?.base||9)?"\"The squad can do it.\"":"\"On paper we are not good enough for that.\"",tech.value<=6?"Go for it":tech.value<=12?"The board's target":"Play it safe"));
    options.forEach(op=>{const a=amb.find(x=>op.label.startsWith(x.name));if(!a)return;op.effects=[{text:"Target: top "+a.target,good:null},...(a.now?[{text:"Members' trust "+(a.now>0?"+":"")+a.now+" now",good:a.now>0}]:[]),{text:"Reward ×"+a.reward+" if met",good:a.reward>1?true:a.reward<1?false:null},{text:"Penalty ×"+a.penalty+" if missed",good:a.penalty>1?false:null}];op.next=a.text;});}
  return {id:n.id,kind:DESK_ICON(n.title),dept:n.dept,title:n.title,from:n.from,summary:n.text||"",days:n.days,
    situation:{text:n.text||"",bars,kpis},people,options,chain};
}


// The transfer hunt in plain words: what the TD is doing, and what holds it up.
const POS_NAME={GK:"Goalkeeper",DF:"Defence",MF:"Midfield",FW:"Attack"};
function huntState(s){
  const b=E.recruitmentDesk(s).brief;if(!b)return null;const c=own(s),pos=POS_NAME[b.pos]||b.pos,t=b.targets.find(x=>x.id===(b.approved||b.recommendation));
  const avail=round(c.finance.cash-E.strategyReserve(s,c)),win=E.windowOpen(s);
  if(b.status==="scouting"){const n=Object.values(s.owner.scouting||{}).filter(r=>r.due!=null).length;return {title:"Transfer hunt: "+pos,detail:"Scouts watching "+b.targets.length+" candidates"+(n?" ("+n+" assignments)":""),progress:.3,state:"busy",scoutNote:""};}
  if(b.status==="ready"||b.status==="approved"){
    const fee=t?.fee||0,short=fee>avail||avail<0;
    const why=short?(fee>0?"waiting for money: needs "+eur(fee)+", "+(avail>0?"only "+eur(avail):"nothing")+" above the cash floor":"waiting for money: cash is "+eur(-avail)+" below the floor"):!win?"waiting for the transfer window":b.status==="ready"?"director reviewing the shortlist":"director negotiating terms";
    return {title:"Transfer hunt: "+pos+(t?" · chose "+t.name:""),detail:(t?t.club+" · fee "+eur(fee)+" · €"+t.wage+"/wk · ":"")+why,progress:.8,state:short||!win?"stuck":"busy",
      scoutNote:"The hunt for "+pos.toLowerCase()+" is done: the technical director chose "+(t?.name||"a player")+(short?" but the club cannot pay ("+(avail>=0?"only "+eur(avail)+" above the floor":"cash is "+eur(-avail)+" below the floor")+")":"")+". Scouts wait for the next hunt."};}
  if(b.status==="blocked")return {title:"Transfer hunt: "+pos,detail:"Stopped: "+(b.blocker||"no room"),progress:null,state:"stuck",scoutNote:"No hunt: "+(b.blocker||"").toLowerCase()+". Scouts have nothing to watch."};
  if(b.status==="monitoring")return {title:"Transfer hunt: "+pos,detail:b.blocker||"Looking for a clear upgrade",progress:.4,state:"busy",scoutNote:"Watching for a clear upgrade at "+pos.toLowerCase()+"."};
  if(b.status==="signed")return {title:"Signed for "+pos,detail:(b.transfer?.name||t?.name||"")+"",progress:1,state:"busy",scoutNote:"The last hunt ended with a signing. The next one starts when the squad plan asks for it."};
  return null;
}

// The cash forecast to the end of the season: the engine's own projection (player wages,
// sponsors, overheads, gate money per home match, its loans) week by week, plus the club
// layer's flows on the same weeks (bar and kiosk on home days, rent, hall, evenings,
// department wages, upkeep, club loans and building still to pay).
function forecast(game){
  const s=game.world,o=s.ops,c=own(s),b=E.clubBudget(s),w=weekly(s),t=takings(s,E.ticketingOptions(s).find(x=>x.key===(c.ticketing?.policy||"balanced")).crowd),floor=floorOf(s);
  const service=debtSchedule(o.loans,b.series.length);
  const builds=o.projects.filter(p=>p.status==="building").map(p=>({left:Math.max(0,p.cost-(p.grantAmount||0)-p.paid),perWeek:(p.cost-(p.grantAmount||0))/Math.max(1,p.days)*7}));
  let extra=0;const start=new Date(o.date+"T00:00:00Z");
  const weeks=b.series.map((x,i)=>{let build=0;for(const p of builds){const pay=Math.min(p.left,p.perWeek);p.left-=pay;build+=pay;}
    const loanWeek=service[i],matchday=x.home*t.net,club=w.net-loanWeek-build+matchday;extra+=club;
    const d=new Date(start.getTime()+(i+1)*7*864e5);
    return {i:i+1,date:d.toISOString().slice(0,10),home:x.home,cash:round(x.cash+extra),engine:x.cash,gate:round(x.home*b.perGate),matchday:round(matchday),club:round(w.net),build:round(build),loans:round(loanWeek)};});
  const low=weeks.reduce((m,x)=>x.cash<m.cash?x:m,{cash:round(c.finance.cash),i:0,date:o.date});
  const below=weeks.find(x=>x.cash<floor)||null;
  const homeLeft=weeks.reduce((n,x)=>n+x.home,0),n=Math.max(1,weeks.length);
  const lines=[
    ["Gate money",round(homeLeft*b.perGate),homeLeft+" home matches × "+eur(b.perGate)],
    ["Bar, kiosk, shop, programmes",round(homeLeft*t.net),homeLeft+" × "+eur(t.net)+" a match"],
    ["Sponsors and other club income",round(b.weeklyIncome*n),eur(b.weeklyIncome)+" a week"],
    ["Rent, function room, evenings, girls' fees",round((w.rent+w.hall+w.evening+w.fees)*n),eur(w.rent+w.hall+w.evening+w.fees)+" a week"],
    ["Player wages and football costs",-round(b.weeklyExpense*n),eur(b.weeklyExpense)+" a week"],
    ["Department staff",-round(w.wages*n),eur(w.wages)+" a week"],
    ["Upkeep and pitch hire",-round((w.upkeep+w.pitchHire)*n),eur(w.upkeep+w.pitchHire)+" a week"],
    ["Loans",-round(service.reduce((n,x)=>n+x,0)+Math.max(0,b.remainingCosts-(b.weeklyExpense*n))),""],
    ["Building still to pay",-round(weeks.reduce((m,x)=>m+x.build,0)),o.projects.filter(p=>p.status==="building").map(p=>p.name).join(", ")]].filter(x=>x[1]);
  return {cash:round(c.finance.cash),floor,weeks,end:weeks.length?weeks[weeks.length-1].cash:round(c.finance.cash),low,below,lines,homeLeft};
}

// Scouting never stops: idle scouts watch the next needs, free agents and young talent.
// The TD's own hunt keeps first call on scouts (one is always left free for it).
function scoutAlwaysOn(s){
  const o=s.ops,c=own(s);if(s.owner.boardMandate)return;let net;try{net=E.scoutNetwork(c);}catch(e){return;}
  const sc=s.owner.scouting=s.owner.scouting||{},busy=()=>Object.values(sc).filter(q=>q.due!=null).length;
  const why=o.scoutWhy=o.scoutWhy||{},brief=E.recruitmentDesk(s).brief,cap=Math.min(3,net.length);
  const free=()=>Math.min(net.length,cap)-busy();
  // The TD's hunt comes first: if it has candidates nobody watches, hand a scout back.
  if(brief?.status==="scouting"&&brief.targets.some(t=>!sc[t.id]||sc[t.id].due==null&&(sc[t.id].observations||0)<1)&&free()<=0){const mineQ=Object.entries(sc).find(([id,q])=>q.due!=null&&why[id]);if(mineQ){delete mineQ[1].due;delete why[mineQ[0]];}}
  if(free()<=0)return;
  if(brief?.status==="scouting"&&free()<=1)return;
  let needs=[];try{needs=E.squadPlan(s).positions.map(x=>x.pos);}catch(e){}
  if(brief&&brief.status==="scouting")needs=needs.filter(p=>p!==brief.pos);
  const mine=new Set(c.players.map(p=>p.id)),weakest=pos=>Math.min(...c.players.filter(p=>p.pos===pos).map(p=>p.rating).concat([99]));
  const fresh=id=>!mine.has(id)&&(sc[id]?.observations||0)<3&&sc[id]?.due==null;
  const pick=[];
  for(const pos of needs.slice(0,2)){const bar=weakest(pos);let best=null;
    for(const x of E.allPlayers(s)){const p=x.p;if(x.c===c||x.c.reserve||p.pos!==pos||Math.abs((x.c.tier||9)-(c.tier||9))>1||p.rating<bar||!fresh(p.id))continue;const age=p.age||25;if(age>31)continue;const sco=p.rating-age*.3;if(!best||sco>best.sco)best={id:p.id,sco,reason:"Next need: "+(POS_NAME[pos]||pos).toLowerCase()};}
    if(best)pick.push(best);}
  for(const p of (s.freeAgents||[])){if(needs.slice(0,3).includes(p.pos)&&fresh(p.id)&&p.rating>=weakest(p.pos)-2){pick.push({id:p.id,reason:"Free agent: "+(POS_NAME[p.pos]||p.pos).toLowerCase()});break;}}
  if(o.day%14<7){let best=null;for(const x of E.allPlayers(s)){const p=x.p;if(x.c===c||x.c.reserve||Math.abs((x.c.tier||9)-(c.tier||9))>1||!fresh(p.id))continue;const age=p.age||25;if(age>20)continue;if(!best||p.rating>best.r)best={id:p.id,r:p.rating,reason:"Young talent"};}if(best)pick.push(best);}
  for(const x of pick){if(free()<=0||brief?.status==="scouting"&&free()<=1)break;try{E.requestScout(s,x.id,null,true);why[x.id]=x.reason;}catch(e){}}
}

// ---------------------------------------------------------------- people: who is who
// Every line comes from the engine's player state and match history.
const POS_WORD={GK:"Goalkeeper",DF:"Defender",MF:"Midfielder",FW:"Forward"};
function seasonOf(s,p){const c=own(s);return p.season?.[c.league]||{};}
function playerInfo(s,p,ctx){
  const c=own(s),st=seasonOf(s,p),age=p.age,goals=st.goals||0,apps=st.apps||0;
  let role;
  if(p.injury>0)role="Injured · back in "+p.injury+" week"+(p.injury===1?"":"s");
  else if(ctx&&ctx.top===p.id&&goals>0)role="Top scorer · "+goals+" goal"+(goals===1?"":"s");
  else if(goals>=3)role=goals+" goals this season";
  else if(ctx&&ctx.newIds.has(p.id))role="New signing";
  else if(age<=19)role=(p.stint==="academy"||p.academy?"Academy · ":"Youngster · ")+age;
  else if(p.contractEnd<=s.year)role="Contract ends this summer";
  else if(age>=33)role="Veteran · "+age;
  else if(apps&&ctx&&apps>=ctx.played&&ctx.played>=3)role="Ever-present";
  else role=POS_WORD[p.pos]+" · "+age;
  return {id:p.id,name:p.name,short:p.name.split(" ").slice(-1)[0],first:p.name.split(" ")[0],number:p.number,pos:p.pos,age,nation:p.nation,rating:p.rating,potential:p.potential||p.rating,
    role,injury:p.injury||0,goals,assists:st.assists||0,apps,starts:st.starts||0,minutes:st.minutes||0,end:p.contractEnd,wage:p.wage};
}
function squadCtx(s){const c=own(s),top=c.players.slice().sort((a,b)=>(seasonOf(s,b).goals||0)-(seasonOf(s,a).goals||0))[0];
  const newIds=new Set((s.transferLog||[]).filter(t=>t.to===c.id&&t.year===s.year).map(t=>t.id));return {top:top?.id,newIds,played:(s.tables[c.league]?.[c.id]?.p)||0};}
function squadWall(game){const s=game.world,c=own(s),ctx=squadCtx(s),xi=new Set(E.lineup(c).map(p=>p.id)),ord={GK:0,DF:1,MF:2,FW:3};
  return c.players.map(p=>({...playerInfo(s,p,ctx),starter:xi.has(p.id)})).sort((a,b)=>ord[a.pos]-ord[b.pos]||(b.starter-a.starter)||a.number-b.number);}
// A player's season, told from the match history: every goal, assist and injury.
function playerStory(game,id){
  const s=game.world,c=own(s),p=c.players.find(x=>x.id===id);if(!p)return null;const ctx=squadCtx(s),info=playerInfo(s,p,ctx),items=[];
  for(const h of game.history){for(const m of h.matches||[]){if(m.h!==c.id&&m.a!==c.id)continue;const lg=m.league===c.league&&h.phase!=="summer",opp=s.clubs[m.h===c.id?m.a:m.h]?.name||"",where=m.h===c.id?"v":"at",res=(m.h===c.id?m.hg:m.ag)+"–"+(m.h===c.id?m.ag:m.hg);
    for(const g of m.goals||[]){if(g.id===id)items.push({date:h.date,kind:"goal",text:"Scored "+(lg?"":"(friendly) ")+g.minute+"′ "+where+" "+opp+" ("+res+")"});if(g.assistId===id)items.push({date:h.date,kind:"assist",text:"Set up "+g.player+" "+where+" "+opp});}
    for(const x of m.injuries||[])if(x.id===id)items.push({date:h.date,kind:"injury",text:"Injured "+where+" "+opp+" · out "+x.weeks+" weeks"});
    const side=m.h===c.id?"home":"away",pl=m.matchStats?.[side]?.players||[];if(pl.some(x=>x.id===id)&&!items.some(i=>i.kind==="debut")&&lg)items.push({date:h.date,kind:"debut",text:"First league match of the season "+where+" "+opp});}}
  const tr=(s.transferLog||[]).find(t=>t.id===id&&t.to===c.id);if(tr)items.push({date:tr.date||null,kind:"signed",text:"Joined from "+(s.clubs[tr.from]?.name||"elsewhere")+(tr.fee?" for "+eur(tr.fee):" on a free")});
  items.sort((a,b)=>String(b.date).localeCompare(String(a.date)));
  return {...info,skills:p.skills||{},value:p.value,foot:p.foot,items:items.slice(0,20),career:p.careerSim||null};
}

// ---------------------------------------------------------------- the match week
// Aftermath, build-up and the eleven, from the engine's match history and squads.
// The match mark is the club layer's reading of the engine's events: 6, plus goals,
// assists, a clean sheet for keepers and defenders, and the result.
function ourMatches(game,n=1){const s=game.world,c=own(s),out=[];
  for(let i=game.history.length-1;i>=0&&out.length<n;i--){const h=game.history[i];for(const m of h.matches||[])if(m.h===c.id||m.a===c.id)out.push({h,m});}
  return out;}
function matchReport(game,h,m){
  const s=game.world,c=own(s),home=m.h===c.id,us=home?m.hg:m.ag,them=home?m.ag:m.hg,oppId=home?m.a:m.h,opp=s.clubs[oppId];
  const res=us>them?"W":us<them?"L":"D",side=home?"home":"away",players=(m.matchStats?.[side]?.players||[]).filter(x=>x.minutes>0);
  const idx=new Map(c.players.map(p=>[p.id,p]));
  const marks=players.map(x=>{const g=(m.goals||[]).filter(q=>q.id===x.id).length,a=(m.goals||[]).filter(q=>q.assistId===x.id).length,p=idx.get(x.id);
    let k=6+g*1.2+a*.7+(them===0&&(x.pos==="GK"||x.pos==="DF")&&x.minutes>=60?.6:0)+(res==="W"?.3:res==="L"?-.3:0)+(x.minutes<30?-.3:0)+(x.pos==="GK"?-.15*Math.max(0,them-1):0);
    k=Math.round(Math.max(4,Math.min(10,k))*2)/2;return {id:x.id,name:x.name,pos:x.pos,minutes:x.minutes,goals:g,assists:a,mark:k,age:p?.age,number:p?.number,nation:p?.nation,here:!!p};});
  const motm=marks.slice().sort((a,b)=>b.mark-a.mark||b.goals-a.goals||b.minutes-a.minutes)[0]||null;
  const ledger=home?s.ops.ledger.find(x=>!x.week&&x.date===h.date)||null:null;
  const lg=m.league===c.league&&h.phase!=="summer",log=s.ops.rankLog||[],li=log.findIndex(x=>x.date>=h.date);
  return {audienceResult:m.audienceResult,date:h.date,home,league:lg,opp:opp?.name||"",oppId,us,them,res,attendance:m.attendance||null,gate:m.gate||null,
    goals:(m.goals||[]).map(g=>({minute:g.minute,player:g.player,id:g.id,assist:g.assist,ours:g.club===c.id})).sort((a,b)=>a.minute-b.minute),
    injuries:(m.injuries||[]).filter(x=>x.club===c.id).map(x=>({player:x.player,id:x.id,weeks:x.weeks})),
    stats:{us:m.matchStats?.[side]||null,them:m.matchStats?.[home?"away":"home"]||null},marks,motm,
    takings:ledger?{bar:ledger.lines?.find(l=>l.label==="Bar")?.value||0,extra:ledger.extra,lost:ledger.lost}:null,
    rank:lg&&li>=0?log[li].rank:null,rankBefore:lg&&li>0?log[li-1].rank:null};
}
function matchWeek(game){
  const s=game.world,c=own(s),last=ourMatches(game,1)[0],nm=nextMatch(s);
  let next=null;
  if(nm){const opp=s.clubs[nm.oppId],ctx=squadCtx(s);
    const danger=opp.players.slice().sort((a,b)=>(seasonOf(s,b).goals||0)-(seasonOf(s,a).goals||0)||b.rating-a.rating)[0];
    const recent=ourMatches(game,3),scored=new Map();for(const {m} of recent)for(const g of m.goals||[])if(g.club===c.id)scored.set(g.id,(scored.get(g.id)||0)+1);
    const inform=[...scored.entries()].sort((a,b)=>b[1]-a[1]).slice(0,3).map(([id,n])=>{const p=c.players.find(x=>x.id===id);return p?{...playerInfo(s,p,ctx),recent:n}:null;}).filter(Boolean);
    const out=c.players.filter(p=>p.injury>0).map(p=>playerInfo(s,p,ctx));
    const cap=E.estateSummary(c).capacity;
    next={...nm,oppForm:(opp.form||[]).slice(-5),ourForm:(c.form||[]).slice(-5),ourRank:E.ownerRank(s),
      danger:danger?{id:danger.id,name:danger.name,age:danger.age,nation:danger.nation,number:danger.number,pos:danger.pos,goals:seasonOf(s,danger).goals||0,rating:danger.rating}:null,
      inform,out,crowd:nm.home?crowd(s):null,capacity:cap,xi:E.lineup(c).map(p=>playerInfo(s,p,ctx))};}
  return {last:last?matchReport(game,last.h,last.m):null,next};
}
// ---------------------------------------------------------------- stories, the paper and the honours board
// After each of our league matches the club layer reads the match record and keeps
// threads that continue: droughts, debuts, runs, the scoring race, comebacks, long
// servants, new men, records. Each thread has beats; the week's strongest beat leads
// the local paper. Club records and seasons collect on the honours board.
const PAPER="The Weaver Chronicle";
function storyState(s){const o=s.ops;o.stories=o.stories||[];o.paper=o.paper||[];o.records=o.records||{apps:{},goals:{},names:{},win:null,loss:null,crowd:null,unbeaten:0,run:{type:null,n:0}};return o;}
function thread(o,key,init){let t=o.stories.find(x=>x.key===key&&x.open);if(!t){t={id:"st"+(o.stories.length+1)+"-"+o.day,key,open:true,beats:[],...init};o.stories.unshift(t);if(o.stories.length>40){const i=o.stories.findLastIndex(x=>x.kind!=="politics"||!x.open);o.stories.splice(i,1);}}return t;}
function beat(t,date,text,weight,extra){t.beats.push({date,text,weight,...(extra||{})});t.last=date;t.weight=weight;return t;}
function storyMatch(game,h,m){
  const s=game.world,c=own(s),o=storyState(s),R=o.records,rep=matchReport(game,h,m);if(!rep.league)return;
  if(!m.friendly){
    creditMinutes(youthCredit(game),rep);
    const prior=E.footballRecord(c);
    E.recordLeagueProfile(c,rep.marks);
    const current=E.footballRecord(c);
    if(current.fit&&current.fit!==prior.fit&&E.departmentMarket(s,"technical").some(x=>x.specialist)&&(!o.lastProfileAlert||o.day-o.lastProfileAlert>=28)){
      o.lastProfileAlert=o.day;
      news(s,{kind:"staff",dept:"technical",title:current.label+" · new director candidate",
        text:"After "+current.games+" league games, a "+current.fit.toLowerCase()+" specialist is on the technical shortlist. Check analyst cover and club reputation before offering terms."});
    }
  }
  const d=rep.date,opp=rep.opp,score=rep.us+"–"+rep.them,where=rep.home?"v":"at",ours=rep.goals.filter(g=>g.ours),beats=[];
  const P=id=>c.players.find(p=>p.id===id),pl=(m.matchStats?.[rep.home?"home":"away"]?.players||[]).filter(x=>x.minutes>0);
  const add=(t,text,w,extra)=>{beat(t,d,text,w,extra);beats.push(t);};
  // appearances and goals for the club, counted from this layer's first match
  for(const x of pl){const first=!R.apps[x.id];R.apps[x.id]=(R.apps[x.id]||0)+1;R.names[x.id]=x.name;const p=P(x.id);
    if(first&&p&&p.age<=19)add(thread(o,"debut:"+x.id,{kind:"debut",player:x.id,title:x.name+", "+p.age,sub:"A kid in the first team"}),"League debut at "+p.age+" "+where+" "+opp+" ("+score+")",6);
    const n=R.apps[x.id];if(n===50||n===100||n===150||n===200)add(thread(o,"servant:"+x.id,{kind:"servant",player:x.id,title:x.name+": "+n+" games",sub:"A club servant"}),n+" league games for the club",5);}
  for(const g of ours){if(!g.id)continue;const before=R.goals[g.id]||0;R.goals[g.id]=before+1;R.names[g.id]=g.player;const p=P(g.id);
    if(before===0&&p&&p.age<=19)add(thread(o,"debut:"+g.id,{kind:"debut",player:g.id,title:g.player+", "+p.age,sub:"A kid in the first team"}),"First goal for the club, "+g.minute+"′ "+where+" "+opp,8);
    const signed=(s.transferLog||[]).some(t=>t.id===g.id&&t.to===c.id&&t.year===s.year);
    if(before===0&&signed)add(thread(o,"newman:"+g.id,{kind:"newman",player:g.id,title:g.player+" off the mark",sub:"The new man"}),"First goal since signing, "+where+" "+opp,6);
    const dr=o.stories.find(t=>t.key==="drought:"+g.id&&t.open);if(dr){add(dr,"Drought over: scores "+g.minute+"′ "+where+" "+opp,9);dr.open=false;dr.title=g.player+" ends the drought";}
    const cb=o.stories.find(t=>t.key==="injury:"+g.id&&t.open);if(cb){add(cb,"Back from injury and scores "+where+" "+opp,8);cb.open=false;cb.title=g.player+"'s comeback";}}
  // droughts: a scorer (3+ goals) who has now played five league games without one
  for(const p of c.players){const st=seasonOf(s,p),played=pl.some(x=>x.id===p.id);if(!played||(st.goals||0)<3)continue;
    const dry=R.dry=R.dry||{};if(ours.some(g=>g.id===p.id)){dry[p.id]=0;continue;}dry[p.id]=(dry[p.id]||0)+1;
    if(dry[p.id]===5)add(thread(o,"drought:"+p.id,{kind:"drought",player:p.id,title:p.name+"'s drought",sub:"The goals have dried up"}),"Five games without a goal ("+(st.goals||0)+" this season)",6);
    else if(dry[p.id]>5){const t=o.stories.find(x=>x.key==="drought:"+p.id&&x.open);if(t)add(t,dry[p.id]+" games without a goal",4);}}
  // injuries open a comeback thread
  for(const x of rep.injuries)if(x.weeks>=3)add(thread(o,"injury:"+x.id,{kind:"injury",player:x.id,title:x.player+" injured",sub:"Out for "+x.weeks+" weeks"}),"Injured "+where+" "+opp+": out "+x.weeks+" weeks",5);
  // runs
  const type=rep.res==="L"?"winless":rep.res==="W"?"unbeaten":"both";
  const run=R.run;const unb=rep.res!=="L",wl=rep.res!=="W";
  run.unb=unb?(run.unb||0)+1:0;run.wl=wl?(run.wl||0)+1:0;R.unbeaten=Math.max(R.unbeaten||0,run.unb);
  const ru=o.stories.find(t=>t.key==="run:unbeaten"&&t.open),rw=o.stories.find(t=>t.key==="run:winless"&&t.open);
  if(run.unb>=4)add(thread(o,"run:unbeaten",{kind:"run",title:"Unbeaten in "+run.unb,sub:"The run goes on"}),"Unbeaten in "+run.unb+" after "+score+" "+where+" "+opp,run.unb>=6?7:5);
  else if(ru){add(ru,"The run ends at "+(ru.beats.length+3)+": "+score+" "+where+" "+opp,7);ru.open=false;ru.title="The run is over";}
  if(run.wl>=4)add(thread(o,"run:winless",{kind:"slump",title:"Without a win in "+run.wl,sub:"Pressure is building"}),run.wl+" without a win after "+score+" "+where+" "+opp,run.wl>=6?8:6);
  else if(rw){add(rw,"The wait is over: "+score+" "+where+" "+opp,8);rw.open=false;rw.title="At last, a win";}
  for(const t of [ru,rw])if(t&&t.open)t.title=t.key==="run:unbeaten"?"Unbeaten in "+run.unb:"Without a win in "+run.wl;
  // records
  const margin=rep.us-rep.them;
  if(margin>=3&&(!R.win||margin>R.win.margin))add(thread(o,"rec:win:"+d,{kind:"record",title:"Record win",sub:score+" "+where+" "+opp}),"The club's biggest win on our watch: "+score+" "+where+" "+opp,7);
  if(margin>0&&(!R.win||margin>R.win.margin))R.win={margin,score,opp,where,date:d};
  if(margin<0&&(!R.loss||-margin>R.loss.margin))R.loss={margin:-margin,score,opp,where,date:d};
  if(rep.home&&rep.attendance){if(R.crowd&&rep.attendance>R.crowd.n)add(thread(o,"rec:crowd:"+d,{kind:"record",title:"Record crowd",sub:rep.attendance+" v "+opp}),"Record crowd of "+rep.attendance+" v "+opp,7);if(!R.crowd||rep.attendance>R.crowd.n)R.crowd={n:rep.attendance,opp,date:d};}
  // the scoring race: our man among the league's top three
  const all=Object.values(s.clubs).filter(x=>x.league===c.league).flatMap(x=>x.players.map(p=>({id:p.id,name:p.name,club:x.id,g:seasonOf(s,p).goals||0}))).sort((a,b)=>b.g-a.g).slice(0,3);
  const mine=all.find(x=>x.club===c.id&&x.g>=4);if(mine&&ours.some(g=>g.id===mine.id)){const lead=all[0];add(thread(o,"race:"+s.year,{kind:"race",player:mine.id,title:"The scoring race",sub:"Our man among the league's best"}),mine.name+" on "+mine.g+(lead.id===mine.id?", top of the league's scorers":", "+(lead.g-mine.g)+" behind "+lead.name),6);}
  politicsMatch(s,rep,beats.filter(t=>t.kind==="debut"&&/League debut/.test(t.beats[t.beats.length-1].text)).map(t=>R.names[t.player]||"A youngster"));
  if((s.ops.seasons||[]).length&&beats.some(t=>t.key.startsWith("rec:crowd")))xp(s,10,"Record crowd: "+rep.attendance);
  // the front page: the strongest beat, else the match itself
  const top=beats.sort((a,b)=>b.weight-a.weight)[0];
  const motm=rep.motm,nm_=c.name.replace(/^\d+\s*/,""),mood=rep.res==="W"?[nm_+" win "+where+" "+opp,"Three points "+where+" "+opp]:rep.res==="L"?["Beaten "+where+" "+opp,"No way through "+where+" "+opp]:["Honours even "+where+" "+opp,"A point "+where+" "+opp];
  const lead=top&&top.weight>=6?{headline:top.title,sub:top.beats[top.beats.length-1].text,player:top.player||null,kind:top.kind,thread:top.id}
    :{headline:mood[(o.paper.length)%2]+", "+score,sub:motm?motm.name+" the pick of the side ("+motm.mark+")":"",player:motm?.here?motm.id:null,kind:"match",thread:null};
  const others=beats.filter(t=>t!==top).slice(0,3).map(t=>({title:t.title,text:t.beats[t.beats.length-1].text,player:t.player||null}));
  if(o.pledgeBrief){others.unshift(o.pledgeBrief);others.length=Math.min(3,others.length);delete o.pledgeBrief;}
  if(o.pressBrief){others.unshift(o.pressBrief);others.length=Math.min(3,others.length);delete o.pressBrief;}
  o.paper.unshift({date:d,no:(o.paper[0]?.no||0)+1,...lead,score,opp,home:rep.home,res:rep.res,rank:rep.rank,rankBefore:rep.rankBefore,motm:motm?{id:motm.id,name:motm.name,mark:motm.mark}:null,others});
  if(o.paper.length>30)o.paper.length=30;
}
function paper(game){const o=storyState(game.world);return {name:PAPER,latest:o.paper[0]||null,back:o.paper.slice(1,8)};}
function stories(game){const o=storyState(game.world);return o.stories.slice(0,16).map(t=>({...t,beats:t.beats.slice(-6).reverse()}));}
function honours(game){const s=game.world,o=storyState(s),R=o.records,c=own(s);
  const top=(m,n=5)=>Object.entries(m).sort((a,b)=>b[1]-a[1]).slice(0,n).map(([id,v])=>({id,name:R.names[id]||"?",n:v,here:c.players.some(p=>p.id===id)}));
  return {seasons:(o.seasons||[]).map(x=>({year:x.year,league:x.league,rank:x.rank,crowd:x.attendance,members:x.members,identity:x.identity,scorer:x.scorer||null,moved:x.moved||null})),
    scorers:top(R.goals),apps:top(R.apps),win:R.win,loss:R.loss,crowd:R.crowd,unbeaten:R.unbeaten||0,identity:identity(s)};}
// ---------------------------------------------------------------- the following, the promise and the chairman
// See docs/proposals/MAKING_IT_A_GAME.md §6.3, §6.5 and §6.7 step 1. The members and
// supporters split into four factions. Each has a share of the vote and a mood that
// drifts weekly toward what the club actually does (prices, results, money, community,
// signings, the ground). In the summer you make one season promise to some of them; at
// the end of the season it is judged, and each faction votes at the AGM. The chairman
// earns XP from outcomes only: promises kept, promotion, the board's target, re-election,
// a faction won over, a kid's league debut, a record crowd.
const FACTIONS={
  oldguard:{name:"The Old Guard",short:"Old Guard",age:66,wants:"Tradition, the ground, fair prices, no debt",id:"prudence"},
  families:{name:"The Families",short:"Families",age:38,wants:"Fair prices, girls' and boys' football, the town",id:"community"},
  young:{name:"The Young Fans",short:"Young Fans",age:21,wants:"Ambition, wins, signings, a full ground",id:"football"},
  business:{name:"Town Business",short:"Business",age:52,wants:"A sound club, sponsors, the bar and function room",id:"commercial"}};
const CHAIR_LEVEL=xp=>{let L=1;while(xp>=50*L*(L+1))L++;return L;};
function chairState(s){const o=s.ops;if(!o.chair)o.chair={xp:0,log:[],won:{}};return o.chair;}
function xp(s,n,text){const ch=chairState(s),before=CHAIR_LEVEL(ch.xp);ch.xp+=n;ch.log.unshift({date:s.ops.date,xp:n,text});ch.log=ch.log.slice(0,40);const after=CHAIR_LEVEL(ch.xp);
  if(after>before)news(s,{title:"Chairman level "+after,text:text+". You earn a trait point.",kind:"chair",dept:"members"});}
function factionState(s){const o=s.ops;if(!o.factions){const t=s.owner.confidence;o.factions=Object.fromEntries(Object.keys(FACTIONS).map(k=>[k,{mood:t,why:[]}]));}return o.factions;}
function factionShares(s){const t=s.ops.identity||{},base={oldguard:.32,families:.24,young:.24,business:.2},w={};
  for(const k in base)w[k]=base[k]*(1+.06*(t[FACTIONS[k].id]||0));const sum=Object.values(w).reduce((a,b)=>a+b,0);return Object.fromEntries(Object.entries(w).map(([k,v])=>[k,v/sum]));}
// What each faction sees in the club right now: named reasons, each worth points of mood.
function factionWhy(s){
  const o=s.ops,c=own(s),pol=c.ticketing?.policy||"balanced",form=(c.form||[]).slice(-5),w=form.filter(x=>x==="W").length,l=form.filter(x=>x==="L").length;
  const target=s.owner.objective?.target||10,played=(s.tables[c.league]?.[c.id]?.p)||0,rank=E.ownerRank(s),cash=c.finance.cash,floor=floorOf(s),debt=debtTotal(s);
  const signed=(s.transferLog||[]).filter(t=>t.to===c.id&&t.year===s.year).length,wk=weekly(s),girls=womenTeams(s),cl=o.depts.commercial?.level||0;
  const full=c.fans?.homeGames?crowd(s)/Math.max(1,E.estateSummary(c).capacity):null,pitch=o.assets.pitch?.condition??70;
  const P=pol==="accessible"?["Tickets at the supporter price",8]:pol==="premium"?["Tickets at the revenue price",-10]:null;
  const R=played>=3?(rank<=target?["Above the board's target ("+ord(rank)+")",rank<=Math.max(1,target-4)?10:5]:["Below the board's target ("+ord(rank)+")",-Math.min(12,(rank-target)*2)]):null;
  const F=form.length>=3?(w>=3?["Winning ("+form.join("")+")",6]:l>=3?["Losing ("+form.join("")+")",-7]:null):null;
  const M=cash<floor?["Cash below the floor",-10]:debt>0?["The club owes "+eur(debt),-5]:["Money in order",4];
  const out={
    oldguard:[P&&[P[0],P[1]*.8],M,pitch<55?["The pitch is in poor shape",-5]:pitch>=75?["A good pitch",3]:null,F&&[F[0],F[1]*.5]],
    families:[P&&[P[0],P[1]*1.2],wk.community>=200?["Lots of community football ("+wk.community+" h)",7]:wk.community<80?["Little for the town's children",-5]:null,girls>=2?["Girls' teams ("+girls+")",6]:girls===0?["No girls' football",-4]:null],
    young:[R,F,signed>=2?["New signings ("+signed+")",6]:s.phase!=="summer"&&signed===0?["No new signings",-4]:null,full!=null?(full>=.8?["A full ground",5]:full<.4?["Half-empty terraces",-4]:null):null],
    business:[M&&[M[0],M[1]*1.3],cl>=2?["A professional commercial side",5]:cl===0?["Volunteers run the commercial side",-3]:null,R&&[R[0],R[1]*.4],P&&P[1]<0?["Sensible prices",4]:null]};
  const gp=o.groundPlan;
  if(gp?.done&&gp.year===s.year)out[groundGroups[gp.asset]].push([gp.name+(gp.met?" delivered":" missed its service target"),gp.met?7:-7]);
  const judged=new Set();
  for(const x of (o.development?.orders||[]).filter(x=>x.verdict&&o.day-x.review.day<84).sort((a,b)=>b.review.day-a.review.day)){
    const {group,reaction,evidence}=x.verdict;
    if(judged.has(group)||!reaction)continue;
    judged.add(group);out[group].push([x.name+" · "+evidence,reaction]);
  }
  for(const k in out)out[k]=out[k].filter(Boolean).map(([t,n])=>({text:t,n:Math.round(n)}));return out;}
function promiseState(s){const o=s.ops;return o.promise&&o.promise.year===s.year?o.promise:null;}
function promiseOptions(s){
  const c=own(s),L=ladder(s),target=s.owner.objective?.target||10,top=L.playoff?L.playoff[1]:Math.max(1,target-4),members=s.ops.members.count;
  return [
    {key:"top",text:L.playoff?"Reach the play-offs ("+ord(top)+" or better)":"Finish "+ord(top)+" or better",to:["young","business"],n:top,kind:"rank"},
    {key:"prices",text:"Keep tickets at the supporter price all season",to:["oldguard","families"],kind:"prices"},
    {key:"members",text:"Grow the membership to "+round(members*1.2),to:["families","oldguard"],n:round(members*1.2),kind:"members"},
    {key:"cash",text:"End the season with more cash than now ("+eur(c.finance.cash)+")",to:["business","oldguard"],n:round(c.finance.cash),kind:"cash"},
    {key:"kids",text:"Give "+kidsTarget(s)+" players aged 19 or under league minutes this season",to:["families","young"],n:kidsTarget(s),kind:"kids"}];}
function kidsTarget(s){const xi=E.lineup(own(s)).filter(p=>p.age<=19).length;return Math.min(6,xi+2);}
function youthCredit(game){
  const s=game.world,c=own(s),o=s.ops;
  if(o.youthCredit?.year===s.year&&o.youthCredit.club===c.id)return o.youthCredit.rows;
  const rows=[];
  o.youthCredit={year:s.year,club:c.id,rows};
  // Older saves only have reliable ages for players still at the club.
  for(const h of game.history||[])if(h.year===s.year&&h.phase!=="summer")
    for(const m of h.matches||[])if(m.league===c.league&&!m.friendly&&(m.h===c.id||m.a===c.id))
      creditMinutes(rows,matchReport(game,h,m));
  return rows;
}
function creditMinutes(rows,rep){
  for(const x of rep.marks)if(x.age!=null&&x.age<=19&&x.minutes>0&&!rows.some(r=>r.id===x.id))
    rows.push({id:x.id,name:x.name,date:rep.date,opp:rep.opp,minutes:x.minutes});
}
function promiseProgress(s,p){const c=own(s);if(!p)return null;
  if(p.kind==="rank"){const r=E.ownerRank(s),pl=(s.tables[c.league]?.[c.id]?.p)||0;return {now:pl?ord(r):"—",ok:pl>0&&r<=p.n,pct:pl?Math.max(5,Math.min(100,100-(r-p.n)*12)):0};}
  if(p.kind==="prices"){const ok=!p.broken&&(c.ticketing?.policy||"balanced")==="accessible";return {now:p.broken?"Broken on "+p.broken:ok?"Kept so far":"Not at the supporter price",ok,pct:ok?100:0};}
  if(p.kind==="members"){const m=s.ops.members.count;return {now:m+" of "+p.n,ok:m>=p.n,pct:Math.min(100,m/p.n*100)};}
  if(p.kind==="cash"){const x=c.finance.cash;return {now:eur(x)+" (need "+eur(p.n)+")",ok:x>=p.n,pct:Math.max(0,Math.min(100,x/Math.max(1,p.n)*100))};}
  if(p.kind==="kids"){const rows=s.ops.youthCredit?.year===s.year?s.ops.youthCredit.rows:[],k=rows.length;return {rows,now:k+" of "+p.n,ok:k>=p.n,pct:Math.min(100,k/p.n*100)};}
  return null;}
function promiseMake(s,key){const o=s.ops,F=factionState(s);if(promiseState(s))throw Error("You have already made this season's promise");
  if(key==="none"){o.promise={year:s.year,key:"none",text:"No promise",to:[]};for(const k in F)F[k].mood=clamp(F[k].mood-4,0,100);return;}
  const p=promiseOptions(s).find(x=>x.key===key);if(!p)throw Error("Unknown promise");
  o.promise={...p,year:s.year,made:o.date};if(p.kind==="prices")try{setTickets(s,"accessible");}catch(e){}
  for(const k in F)F[k].mood=clamp(F[k].mood+(p.to.includes(k)?6:-2),0,100);
  news(s,{title:"The chairman's promise: "+p.text,text:"Made to "+p.to.map(k=>FACTIONS[k].name).join(" and ")+". Judged at the AGM.",kind:"chair",dept:"members"});}
function pledgeStory(s,p,final=false){
  if(!p?.kind)return;
  const o=storyState(s),pr=promiseProgress(s,p);
  const lost=p.kind==="prices"&&p.broken;
  if(!final&&p.column!=null){
    if(lost&&p.column==="broken")return;
    if(!lost&&(o.day-p.lastColumn<42||p.column===pr.ok))return;
  }
  const audience=p.to.map(k=>FACTIONS[k].short).join(" & ");
  const t=thread(o,"pledge:"+p.year,{kind:"politics",sub:audience});
  const headline=final?(pr.ok?"Pledge honoured":"Pledge missed"):lost?"Supporter price abandoned":p.column==null?"The chairman goes on record":pr.ok?"Back on target":"Pledge in doubt";
  t.title=headline+" · "+audience;t.open=!final;
  const text=p.text+" — "+pr.now+(final?(pr.ok?". Both groups gain 15 mood points.":". Both groups lose 20 mood points."):"");
  beat(t,o.date,text,7);
  o.stories.splice(o.stories.indexOf(t),1);o.stories.unshift(t);
  o.pledgeBrief={title:t.title,text};p.column=lost?"broken":pr.ok;p.lastColumn=o.day;
}
function politicsDay(game){const s=game.world,o=s.ops;if(s.owner.ended)return;const F=factionState(s),ch=chairState(s);
  const p=promiseState(s);if(p?.kind==="prices"&&!p.broken&&(own(s).ticketing?.policy||"balanced")!=="accessible"){p.broken=o.date;for(const k of p.to)F[k].mood=clamp(F[k].mood-10,0,100);news(s,{title:"Promise broken: ticket prices went up",text:FACTIONS[p.to[0]].name+" and "+FACTIONS[p.to[1]].name+" will remember it at the AGM.",kind:"chair",dept:"members",pause:true});}
  if(!p?.judged)pledgeStory(s,p);
  if(o.day%7!==0)return;const why=factionWhy(s),key="y"+s.year;
  for(const k in F){const sum=why[k].reduce((a,b)=>a+b.n,0),target=clamp(50+sum*1.6,5,95),before=F[k].mood;F[k].mood=Math.round((before+(target-before)*.15)*10)/10;F[k].why=why[k];
    if(before<70&&F[k].mood>=70&&!ch.won[key+k]){ch.won[key+k]=1;xp(s,25,FACTIONS[k].name+" are behind you");}}}
function politicsMatch(s,rep,debut){const F=factionState(s),d=rep.res==="W"?1:rep.res==="L"?-1:0;
  F.young.mood=clamp(F.young.mood+d*2,0,100);F.oldguard.mood=clamp(F.oldguard.mood+d,0,100);
  for(const name of debut)xp(s,15,name+"'s league debut");}
// Season end: the promise is judged, then each faction votes.
function promiseVerdict(s){const o=s.ops,p=promiseState(s),F=factionState(s);if(!p||p.key==="none"||p.judged)return null;
  const pr=promiseProgress(s,p),met=!!pr?.ok;p.judged=true;p.met=met;pledgeStory(s,p,true);
  for(const k in F)F[k].mood=clamp(F[k].mood+(p.to.includes(k)?(met?15:-20):(met?5:-8)),0,100);
  if(met)xp(s,100,"Promise kept: "+p.text);
  (o.promises=o.promises||[]).unshift({year:s.year,text:p.text,met,to:p.to});
  return {text:p.text,met,now:pr?.now};}
// One summer alliance. Its endorsement survives weekly mood changes until the ballot.
const DEMANDS={
  oldguard:["bar","low","Keep the clubhouse affordable","We built that bar with Saturday shifts. Half the lads drink elsewhere now.","Less margin per pint"],
  families:["pitch","community","Give junior teams first use","We cannot keep sending parents across town for training while our own pitch is hired out.","Less rental income and more wear"],
  young:["pitch","firstteam","Reserve the pitch for the first team","The coach needs decent grass in November. Give him first call on the ground.","Junior teams lose priority"],
  business:["pitch","rental","Sell the best pitch slots","We can bring in paying teams, but we need dates we can guarantee.","Community teams lose priority"]
};
function alliance(s){return s.ops.alliance?.year===s.year?s.ops.alliance:null;}
function dispatch(s,a,title,text){
  const o=storyState(s),t=thread(o,"alliance:"+a.year,{kind:"politics",sub:a.names});
  t.title=title;t.open=!a.closed;beat(t,o.date,text,8);
  o.stories.splice(o.stories.indexOf(t),1);o.stories.unshift(t);
  o.pressBrief={title,text};
  a.headline=title;a.detail=text;
  news(s,{title,text,kind:"chair",dept:"members"});
}
function allianceDay(s){
  const o=s.ops,g=o.gov,p=promiseState(s),a=alliance(s);
  if(!a){
    if(!p||p.judged||s.phase==="complete")return;
    if(o.promiseSeen!==s.year){o.promiseSeen=s.year;o.hearing=o.day+10;}
    if(o.day<o.hearing||g.cases.length>=3)return;
    const F=factionState(s),pair=Object.keys(F).filter(k=>!p.to.includes(k)).sort((x,y)=>F[x].mood-F[y].mood).slice(0,2);
    const names=pair.map(k=>FACTIONS[k].short).join(" & ");
    const next=o.alliance={year:s.year,pair,names,origin:p.text,delta:{},stage:"petition"};
    dispatch(s,next,names+" sign a joint letter",p.key==="none"?"After you declined to make a pledge, the two least satisfied groups demand a public commitment.":"Left out of your pledge “"+p.text+"”, both groups want a say in club policy.");
    openCase(s,"alliance","members",{title:"Joint letter · "+names},10);
    return;
  }
  if(a.closed||a.stage!=="trial")return;
  const [key,value,label]=DEMANDS[a.backer];
  if(o.policies[key]!==value){
    a.stage="breach";a.delta[a.backer]=-16;
    dispatch(s,a,"The letter is back on the table",label+" lasted "+(o.day-a.start)+" days. "+FACTIONS[a.backer].short+" withdraw their support. Current policy: "+POLICIES[key].options[o.policies[key]]+".");
    if(a.repaired){a.stage="opposed";a.delta=Object.fromEntries(a.pair.map(k=>[k,-16]));dispatch(s,a,"Both signatories walk out","A second reversal ends negotiations. Both groups campaign against you.");return;}
    openCase(s,"alliance","members",{title:"Can the deal be saved?"},7);
  }else if(o.day>=a.until){
    a.stage="kept";a.delta[a.backer]=a.repaired?5:12;
    dispatch(s,a,FACTIONS[a.backer].short+" back the chair",label+" held for six weeks. The other signatory still opposes you.");
  }
}
function allianceDossier(s,base){
  const a=alliance(s),repair=a.stage==="breach",F=factionState(s),shares=factionShares(s);
  const options=a.pair.map(k=>{
    const [key,value,label,,cost]=DEMANDS[k],other=FACTIONS[a.pair.find(x=>x!==k)].short;
    const bound=s.ops.gov.locks?.[key==="pitch"?"ground.pitch":"commercial.bar"]>s.ops.day&&s.ops.policies[key]!==value;
    return {key:k,label:(repair?(k===a.backer?"Restore: ":"Switch sides: "):"")+label,
      effects:[T_(FACTIONS[k].short+" +"+(repair?5:12)+" pts after 42 days",true),T_(other+" "+(repair?"−16":"−6")+" pts",false),T_(cost,false)],
      next:repair?"Apply now. Another reversal ends talks. Both groups −16.":"Apply now. A breach costs 16 points in that group’s AGM vote.",bound};
  }).filter(op=>!op.bound);
  options.push({label:repair?"End negotiations":"Keep the board's hands free",effects:[T_(repair?"Original partner −16, other −6":"Both groups −8 pts at the AGM",false)],next:"No policy commitment. This also happens if you let the deadline pass."});
  return {...base,from:a.names,summary:a.detail,situation:{text:"Each group wants its own deal. Only one gets your signature. Points affect the yes vote within that group. A binding members’ motion takes priority.",
    kpis:a.pair.map(k=>[FACTIONS[k].short,round(shares[k]*100)+"% of votes",F[k].mood+"/100 mood"])},
    people:a.pair.map(k=>({key:"outside",name:FACTIONS[k].name,role:"Co-signatory",trust:F[k].mood,quote:DEMANDS[k][3],want:DEMANDS[k][2]})),options};
}
function signDeal(s,k){
  const a=alliance(s),o=s.ops;
  if(!k){
    if(!a.backer)a.delta=Object.fromEntries(a.pair.map(x=>[x,-8]));
    a.stage="opposed";
    dispatch(s,a,"Talks break down",a.names+" will campaign against you at the AGM. The board retains control of policy.");
    return;
  }
  const [key,value,label]=DEMANDS[k],other=a.pair.find(x=>x!==k);
  setPolicy(s,key,value);
  a.repaired=!!a.backer;a.backer=k;a.start=o.day;a.until=o.day+42;
  a.delta={[other]:a.repaired?-16:-6};a.stage="trial";
  dispatch(s,a,FACTIONS[k].short+" strike a deal",label+" for six weeks. "+FACTIONS[other].short+" will vote against the deal.");
}

function factionVote(s){const F=factionState(s),sh=factionShares(s),t=s.owner.confidence;
  const rows=Object.keys(FACTIONS).map(k=>({key:k,name:FACTIONS[k].name,share:Math.round(sh[k]*100),swing:alliance(s)?.delta[k]||0,yes:clamp(round(18+(t*.5+F[k].mood*.5)*.8)+(alliance(s)?.delta[k]||0),0,100)}));
  return {rows,yes:clamp(round(rows.reduce((a,r)=>a+r.yes*sh[r.key],0))+2*trait(s,"orator"),0,100)};}
function politics(game){youthCredit(game);const s=game.world,F=factionState(s),sh=factionShares(s),ch=chairState(s),L=CHAIR_LEVEL(ch.xp),p=promiseState(s);
  return {factions:Object.keys(FACTIONS).map(k=>({key:k,...FACTIONS[k],share:Math.round(sh[k]*100),mood:Math.round(F[k].mood),why:(F[k].why||[]).slice().sort((a,b)=>Math.abs(b.n)-Math.abs(a.n)),promised:!!p?.to?.includes(k)})),
    alliance:alliance(s),vote:factionVote(s),promise:p?{...p,progress:promiseProgress(s,p),to:p.to.map(k=>({key:k,name:FACTIONS[k].name}))}:null,history:s.ops.promises||[],
    chair:{xp:ch.xp,level:L,from:50*(L-1)*L,to:50*L*(L+1),points:L-1,log:ch.log.slice(0,20)},pyramid:pyramid(s)};}
// The pyramid above and just below us, from the engine's leagues.
function pyramid(s){const c=own(s),me=s.leagues[c.league],word=me.name.split(" ")[0],L=ladder(s),rows=[];
  const byTier={};for(const l of Object.values(s.leagues))if(l.country===me.country)(byTier[l.tier]=byTier[l.tier]||[]).push(l.name);
  const tiers=Object.keys(byTier).map(Number).sort((a,b)=>a-b),pick=t=>t===me.tier?me.name:(byTier[t].find(n=>n.split(" ")[0]===word)||byTier[t][0]);
  const pro=tiers.filter(t=>t<=4);if(pro.length)rows.push({tier:pro[0]+"–"+pro[pro.length-1],name:"The Football League",league:true});
  for(const t of tiers)if(t>4&&t<=me.tier+1)rows.push({tier:t,name:t>me.tier?byTier[t].length+" regional leagues":pick(t),me:t===me.tier,below:t>me.tier,count:byTier[t].length});
  return {rows,ladder:L,step:me.tier};}
// ---------------------------------------------------------------- bottlenecks, money and the ladder
function cashTrend(s){const L=s.ops.gov?.cashLog||[];if(L.length<3)return null;const a=L[0],b=L[L.length-1];return round((b.c-a.c)/Math.max(1,(b.d-a.d)/7));}
function bottleneck(s){
  const o=s.ops,c=own(s);if(!c.fans?.homeGames)return null;const att=crowd(s),t=takings(s,att);
  const out=[];
  const barNext=ASSETS.bar.levels[o.assets.bar.level+1];
  if(barNext&&att>t.bar.serves&&t.lostBar>150&&!o.projects.some(p=>p.asset==="bar")){const extra=Math.min(att,barNext.serves)-Math.min(att,t.bar.serves);const back=t.lostBar*Math.min(1,extra/Math.max(1,att-t.barServe));out.push({asset:"bar",lost:round(t.lostBar),served:round(t.barServe),att,cap:t.bar.serves,next:barNext,back:round(back),what:"go without a drink"});}
  const gNext=ASSETS.turnstiles.levels[o.assets.turnstiles.level+1];
  if(gNext&&t.queue&&!o.projects.some(p=>p.asset==="turnstiles"))out.push({asset:"turnstiles",lost:round(t.lost*.1),att,cap:t.gates*260,next:gNext,back:round(t.lost*.1+att*.05),what:"queue at the gates"});
  return out.sort((a,b)=>b.lost-a.lost)[0]||null;
}
function leagueZones(s,leagueId){
  const l=s.leagues[leagueId],size=E.sortedTable(s,leagueId).length,sameTier=Object.values(s.leagues).filter(x=>x.country===l.country&&x.tier===l.tier),below=Object.values(s.leagues).filter(x=>x.country===l.country&&x.tier===l.tier+1);
  const hasAbove=Object.values(s.leagues).some(x=>x.country===l.country&&x.tier===l.tier-1);
  let direct=0,play=0;if(hasAbove){if(l.country==="NLD"){direct=2;}else if(l.country==="ENG"){direct=l.tier<=3?(l.tier===3?3:2):1;play=4;}else{direct=2;play=4;}}
  let down=0;if(below.length){const lowDirect=l.country==="NLD"?2:l.tier+1<=3?(l.tier+1===3?3:2):1,lowPlay=l.country==="NLD"?0:1;down=Math.round(below.length*(lowDirect+lowPlay)/Math.max(1,sameTier.length));}
  return {direct,playoff:play?[direct+1,direct+play]:null,down,size,tier:l.tier};
}
function ladder(s){const c=own(s),z=leagueZones(s,c.league),tb=E.sortedTable(s,c.league),i=tb.findIndex(r=>r.id===c.id),me=tb[i];
  const ptsAt=pos=>tb[pos-1]?.pts??0,line=z.playoff?z.playoff[1]:z.direct;
  return {...z,rank:i+1,played:me?.p||0,toPromotion:z.direct?Math.max(0,ptsAt(z.direct)-me.pts):null,toPlayoff:line?Math.max(0,ptsAt(line)-me.pts):null,aboveDrop:z.down?me.pts-ptsAt(z.size-z.down+1):null,leagueName:s.leagues[c.league].name};}
// ---------------------------------------------------------------- running the club
// The chairman sets who leads, with how much money, within which frame. Heads run their
// departments themselves within that; they come to you at a seam, and account monthly.
// See docs/proposals/RUNNING_THE_CLUB.md.
const LEADER_ROLE={technical:"technical",commercial:"commercial",ground:"infrastructure",finance:"finance"};
const AGENDAS={
  technical:["wants a clear profile and the freedom to sign within it","wants to build for resale","wants experience to win now"],
  firstteam:["wants a stronger squad, now","wants time to build a team","wants better training staff"],
  scouting:["wants more eyes at matches","wants the technical director to trust his reports"],
  youth:["wants first-team minutes for the best under-18s","wants a proper academy budget"],
  medical:["wants players protected, even if it costs results","wants a paid physio"],
  women:["wants a team in every age group","wants equal pitch time"],
  commercial:["wants market prices and bigger sponsors","wants a busier bar on weekdays"],
  media:["wants the club to speak openly","wants to grow reach before anything else"],
  ground:["wants the ground kept properly, not patched","wants the grading done first"],
  members:["wants the members consulted","wants the club rooted in the town"],
  volunteers:["wants volunteers thanked and not overworked","wants paid help on matchdays"],
  finance:["wants a safe cash floor","wants no borrowing","wants budgets kept tight"]};
const STANCES={ambitious:"Ambitious: wants promotion and investment",prudent:"Prudent: wants the books safe",community:"Community: wants the club open to the town",traditional:"Traditional: wants the club to stay what it is"};
const MANDATES={
  technical:[{key:"profile",label:"Who we sign",src:"direction"},
    {key:"payroll",label:"Squad wage growth",src:"club",options:[["flat","Hold opening payroll"],["half","Use half the opening room"],["full","Use available room"]]},
    {key:"contracts",label:"Retention",src:"club",options:[["balanced","Protect the core and promising players"],["hard","Prioritise starters, maximum 25% raise"],["soft","Keep affordable depth"]]}],
  youth:[{key:"focus",label:"What the under-18s train",src:"academy",options:[["balanced","Balanced"],["technical","Technical"],["physical","Physical"]]}],
  women:[{key:"growth",label:"Growth",src:"club",options:[["grow","Add a girls' team when there is room and pitch time"],["steady","No new teams unless I say"]]}],
  commercial:[{key:"tickets",label:"Ticket prices",src:"ticketing"},{key:"bar",label:"Bar prices",src:"policy",options:Object.entries(POLICIES.bar.options)},
    {key:"deals",label:"Sponsor deals",src:"authority",role:"commercial",options:[["ask","Bring offers to me"],["delegate","Sign them yourself"]]}],
  media:[{key:"voice",label:"How the club speaks",src:"club",options:[["open","Open: speak after every result, good or bad"],["closed","Closed: say little, explain nothing"]]}],
  ground:[{key:"upkeep",label:"Maintenance standard",src:"policy",options:Object.entries(POLICIES.upkeep.options)},{key:"pitch",label:"Who uses the pitch",src:"policy",options:Object.entries(POLICIES.pitch.options)},
    {key:"projects",label:"Building projects",src:"authority",role:"infrastructure",options:[["ask","Bring proposals to me"],["delegate","Start them within the budget"]]}],
  members:[{key:"consult",label:"Big decisions",src:"club",options:[["consult","Consult the members first (projects take two weeks longer)"],["lead","Lead, and explain afterwards"]]}],
  volunteers:[{key:"care",label:"Looking after volunteers",src:"club",options:[["care","Hold a volunteers' evening when morale drops (€600)"],["ask","Only when I say"]]}],
  finance:[{key:"reserve",label:"Cash floor",src:"club",options:[["low","Thin: €5,000"],["normal","Normal"],["high","Safe: half as much again"]]},
    {key:"debt",label:"Borrowing",src:"club",options:[["none","No borrowing"],["modest","Up to a quarter of turnover"],["open","Up to half of turnover"]]},
    {key:"authority",label:"Savings when cash is short",src:"authority",role:"finance",options:[["ask","Ask me first"],["delegate","Act yourself"]]}]};
const CLUB_MANDATE_DEFAULT={technical:{contracts:"balanced",payroll:"full"},women:{growth:"steady"},media:{voice:"open"},members:{consult:"lead"},volunteers:{care:"ask"},finance:{reserve:"normal",debt:"modest"}};
const PLANS={
  lean:{label:"Lean: volunteers run everything",budgets:{}},
  balanced:{label:"Balanced: part-time help where it pays",budgets:{firstteam:55,medical:45,commercial:55,ground:45,volunteers:35}},
  ambitious:{label:"Ambitious: build a professional club",budgets:{technical:35,firstteam:160,scouting:35,medical:45,commercial:55,media:35,ground:45,members:35,volunteers:35,women:35}}};
const hashN=(s,key)=>hash01(s.seed+":gov:"+key);
function initGov(s){
  const o=s.ops;if(o.gov)return;
  for(const k of Object.keys(DEPTS))if(!ENGINE_KEY[k]&&!o.depts[k].head)o.depts[k].head=newHead(s,k,o.depts[k].level);
  const heads={},budgets={};
  for(const k of Object.keys(DEPTS)){budgets[k]=DEPTS[k].wages[o.depts[k].level]||0;
    const ag=AGENDAS[k]||["wants to be left to do the job"],prefs={};
    for(const m of MANDATES[k]||[]){const opts=mandateOptions(s,k,m);if(opts.length)prefs[m.key]=opts[Math.floor(hashN(s,k+":"+m.key)*opts.length)][0];}
    heads[k]={trust:55+Math.round(hashN(s,k+":t")*15),agenda:ag[Math.floor(hashN(s,k+":a")*ag.length)],prefs,memory:[],red:0,asked:-999,backed:-999,pushed:-999};}
  const st=Object.keys(STANCES),port=["finance","commercial","members","ground","firstteam"];
  const board=[0,1,2,3,4].map(i=>{const id="board:"+s.owner.club+":"+i;return {id,name:E.personName(id,"ENG"),stance:i===0?"community":st[Math.floor(hashN(s,"b"+i)*st.length)],portfolio:port[i],support:i===0?75:50+Math.round(hashN(s,"bs"+i)*20),talked:-999,ally:i===0};});
  try{if(!s.owner.boardMandate)E.setDepartmentAuthority(s,"technical","delegate");}catch(e){}
  o.gov={budgets,mandates:JSON.parse(JSON.stringify(CLUB_MANDATE_DEFAULT)),heads,board,planSet:false,baseReserve:s.owner.reserve||10000,noMajority:0,egm:null,resigned:[],kpiLast:{}};
}
function mandateOptions(s,k,m){
  if(m.options)return m.options;
  if(m.src==="direction")return Object.entries(E.RECRUITMENT_POLICIES).map(([key,x])=>[key,x.name]);
  if(m.src==="ticketing"){try{return E.ticketingOptions(s).map(x=>[x.key,x.name+" · €"+x.price]);}catch(e){return [];}}
  return [];
}
function mandateValue(s,k,m){
  const c=own(s),o=s.ops;
  if(m.src==="direction")return s.owner.recruitmentPolicy||"balanced";
  if(m.src==="authority"){try{return E.departmentStatus(s)[m.role]?.authority||s.owner.authorities?.[m.role]||"delegate";}catch(e){return "delegate";}}
  if(m.src==="academy")return c.academyProgramme?.focus||"balanced";
  if(m.src==="ticketing")return c.ticketing?.policy||"balanced";
  if(m.src==="policy")return o.policies[m.key];
  return o.gov.mandates[k]?.[m.key];
}
const COURSE={
 technical:["development","Senior prospects benefit from better coaching alongside the head coach."],
 commercial:["sales","Stronger sales improve the next sponsor quote. Signed deals stay fixed."],
 ground:["delivery","Better delivery shortens new local building projects. Existing dates stay fixed."],
 finance:["funding","Better applications improve the chances of a pitch grant."]
};
function lead(s,k){return E.departmentStatus(s)[LEADER_ROLE[k]].person;}
function officeDevelopment(game,k){
 const s=game.world,c=own(s),o=s.ops,g=o.gov;
 if(!Object.hasOwn(COURSE,k))return null;
 const h=lead(s,k),[skill,effect]=COURSE[k],lv=dlv(s,k),value=h.skills[skill];
 const fee=Math.max(150,round((h.wage||0)*5+DEPTS[k].wages[1]*4)),course=g.course;
 const pay=DEPTS[k].wages[1],hire=o.hiring.find(x=>x.dept===k);
 const reason=course?"Training place taken by "+course.name:h.courseYear===s.year?"Already trained this season":value>=99?"Skill at maximum":!lv?"Needs paid support in post":
   c.finance.cash-fee<floorOf(s)||fee>E.clubBudget(s).available?"Insufficient headroom":"";
 return {skill,value,effect,fee,reason,course,lv,pay,hire,skills:h.skills,name:h.name,id:h.id,wage:h.wage||0,rep:E.reputation(c),label:E.reputationLabel(c),profile:E.footballRecord(c),
   team:DEPTS[k].staff[lv],next:DEPTS[k].staff[1],gain:Math.min(99-value,4+lv*2),previous:o.repHistory?.[0]};
}
function startOfficeWork(game,a){
 const s=game.world,o=s.ops,g=o.gov,c=own(s),k=a.dept,x=officeDevelopment(game,k);
 if(!x||x.id!==a.id||s.phase==="complete")throw Error("Review the current office");
 if(a.type==="fund-assistant"){
   if(x.lv||x.hire)throw Error("Staff already in place or recruiting");
   checkHire(s,k,1);
   g.budgets[k]=Math.max(g.budgets[k]||0,x.pay);
   setStaffing(s,k,1);return;
 }
 if(x.reason)throw Error(x.reason);
 c.finance.cash-=x.fee;c.finance.expenses+=x.fee;o.season.costs+=x.fee;
 g.course={dept:k,id:x.id,name:x.name,skill:x.skill,gain:x.gain,left:42};
 news(s,{kind:"staff",dept:k,title:x.name+" starts professional training",text:eur(x.fee)+" paid. Six weeks of support cover required."});
}
function courseDay(s,advance=true){
 const g=s.ops.gov,x=g?.course;if(!x)return;
 const h=lead(s,x.dept);
 if(h.id!==x.id){
   delete g.course;
   news(s,{kind:"staff",dept:x.dept,title:x.name+" leaves the course",text:"The enrolment fee cannot be recovered."});return;
 }
 if(!advance||dlv(s,x.dept)<1||--x.left>0)return;
 h.skills[x.skill]=Math.min(99,h.skills[x.skill]+x.gain);
 h.courseYear=s.year;delete g.course;
 govMemory(s,x.dept,4,"The club invested in my development");
 news(s,{kind:"staff",dept:x.dept,title:x.name+" completes training",text:x.skill+" +"+x.gain+" · "+COURSE[x.dept][1]});
}
function govMemory(s,k,d,text){
  const o=s.ops,h=o.gov.heads[k];if(!h)return;d=d>0?d*(1+.25*trait(s,"leader")):d*(1-.15*trait(s,"leader"));h.trust=clamp(h.trust+d,0,100);h.memory.unshift({date:o.date,d,text});h.memory=h.memory.slice(0,12);
  if(h.trust<=8)resignHead(s,k);
}
function freshHead(s,k){const o=s.ops,c=own(s),SP={scouting:"recruitment",medical:"medical"}[k];
  if(SP&&c.staffPeople?.[SP]){c.staffPeople[SP]={...c.staffPeople[SP],name:E.personName("ops:"+k+":"+o.nextId++,"ENG")};return true;}
  if(k==="youth"&&c.academyProgramme?.coach){c.academyProgramme.coach={...c.academyProgramme.coach,name:E.personName("ops:youth:"+o.nextId++,"ENG")};return true;}
  o.depts[k].head=newHead(s,k,o.depts[k].level);return true;}
function headLabel(s,k){const p=personOf(s,k);return p.name+" ("+(p.role||DEPTS[k].head).toLowerCase()+")";}
function resignHead(s,k){
  const o=s.ops,h=o.gov.heads[k],who=personOf(s,k),why=h.memory.filter(m=>m.d<0).slice(0,3).map(m=>m.text);
  news(s,{title:who.name+" resigns as "+(who.role||DEPTS[k].head).toLowerCase(),text:"\"I could not do the job the way the chairman runs this club.\"",chain:why,kind:"staff",dept:k});
  const role=LEADER_ROLE[k];let done=false;
  if(role){try{const cand=E.departmentMarket(s,role).find(p=>p.willing!==false&&!(p.wage>0));if(cand){E.appointDepartmentLeader(s,role,cand.id);done=true;}}catch(e){}}
  if(k==="firstteam"){try{const cand=E.coachMarket(s).sort((a,b)=>(a.wage||0)-(b.wage||0))[0];if(cand){E.hireCoach(s,cand.id);done=true;}}catch(e){}}
  if(!role&&k!=="firstteam")done=freshHead(s,k);
  o.gov.resigned.push({date:o.date,dept:k,name:who.name});
  const ag=AGENDAS[k]||["wants to be left to do the job"];
  o.gov.heads[k]={...h,assessment:null,backed:-999,pushed:-999,trust:55,memory:[{date:o.date,d:0,text:done?"Took over after "+who.name+" resigned":"Caretaker after "+who.name+" resigned"}],red:0,agenda:ag[Math.floor(hashN(s,k+":a"+o.day)*ag.length)]};
  for(const b of o.gov.board)b.support=clamp(b.support-4,0,100);
  trustShift(s,-1.5,who.name+" resigned");
}
// What each head is judged on, against a target. Higher is better unless low:true.
function kpiOf(s,k){
  const o=s.ops,c=own(s),target=s.owner.objective?.target||8;
  const t=()=>takings(s,crowd(s));
  switch(k){
    case "technical":{const tb=E.sortedTable(s,c.league),str=tb.map(r=>({id:r.id,v:E.strength(s.clubs[r.id])})).sort((a,b)=>b.v-a.v);return {label:"Squad strength rank",value:str.findIndex(x=>x.id===c.id)+1,target,low:true,fmt:"ord"};}
    case "firstteam":{const played=(s.tables[c.league]?.[c.id]?.p)||0;return played?{label:"League position",value:E.ownerRank(s),target,low:true,fmt:"ord"}:{label:"League position",value:null,target,low:true,fmt:"ord"};}
    case "scouting":return {label:"Players with a report",value:Object.values(s.owner.scouting||{}).filter(r=>r.reports?.length).length,target:3};
    case "youth":return {label:"U18 sessions this season",value:c.academyProgramme?.sessions||0,target:Math.max(4,Math.round(o.day/7*.8))};
    case "medical":return {label:"Players injured",value:c.players.filter(p=>p.injury>0).length,target:2,low:true};
    case "women":return {label:"Players",value:o.women.players,target:Math.max(14,womenTeams(s)*14)};
    case "commercial":return {label:"Worst outlet coverage",value:outletCover(t()),target:90,fmt:"pct"};
    case "media":return {label:"Reach",value:o.media.reach,target:Math.round((o.gov.kpiLast.media||o.media.reach)*1.04)};
    case "ground":return {label:"Weakest building",value:round(Math.min(...Object.values(o.assets).map(a=>a.condition))),target:55,fmt:"pct"};
    case "members":return {label:"Re-election today",value:factionVote(s).yes,target:55,fmt:"pct"};
    case "volunteers":{const x=t();return {label:"Matchday jobs covered",value:round(Math.min(1,x.have/Math.max(1,x.need.total))*100),target:100,fmt:"pct"};}
    case "finance":return {label:"Cash against the floor",value:round(c.finance.cash),target:round(s.owner.reserve||0),fmt:"eur"};
  }
  return null;
}
function kpiState(x){if(!x||x.value==null)return "none";const ok=x.low?x.value<=x.target:x.value>=x.target;if(ok)return "green";const gap=x.low?(x.value-x.target)/Math.max(1,x.target):(x.target-x.value)/Math.max(1,Math.abs(x.target));return gap<=.15?"amber":"red";}
// One early warning per head, read from the state.
function signalOf(s,k,pres){
  const o=s.ops,c=own(s);
  switch(k){
    case "technical":{const n=c.players.filter(p=>p.contractEnd<=s.year).length;return n?n+" contracts end this season":null;}
    case "firstteam":{const f=(c.form||[]).slice(-3);return f.length===3&&f.every(x=>x==="L")?"Three defeats in a row: the dressing room is quiet":null;}
    case "scouting":{const b=E.recruitmentDesk(s).brief;return b?.blocker?"The hunt is stuck: "+b.blocker:null;}
    case "youth":{const n=(pres?.academy?.players||[]).filter(p=>p.age>=18).length;return n?n+" under-18s age out this summer":null;}
    case "medical":{const long=c.players.filter(p=>p.injury>=4).length;return long?long+" long-term injur"+(long>1?"ies":"y"):null;}
    case "women":{const w=womenWeek(s);return w.short?"Short of "+w.short+" pitch hours a week":null;}
    case "commercial":{const x=E.commercialStatus(s).contracts.filter(x=>x.end<=s.year&&!x.renewal);return x.length?x.length+" sponsor deal"+(x.length>1?"s":"")+" end this season":null;}
    case "media":return o.media.reach<(o.gov.kpiLast.media||0)?"Reach fell this month":null;
    case "ground":{const w=Object.entries(o.assets).filter(([,a])=>a.condition<50);return w.length?w.map(([kk])=>ASSETS[kk].name).join(", ")+" below 50%":null;}
    case "members":return s.owner.confidence<45?"Members talk about the AGM already":null;
    case "volunteers":return o.volunteers.morale<45?"Morale "+round(o.volunteers.morale)+": people will start to stop":null;
    case "finance":{const burn=-(weekly(s).net||0);return burn>0&&c.finance.cash>0?"At this rate cash lasts "+Math.round(c.finance.cash/burn)+" weeks between matches":c.finance.cash<0?"Overdrawn":null;}
  }
  return null;
}
function budgetUse(s){return Object.keys(DEPTS).reduce((n,k)=>n+(DEPTS[k].wages[s.ops.depts[k].level]||0),0);}
function floorOf(s){return s.owner.reserve||0;}
// Daily: heads act within their budget and mandate. Needs the game for engine decisions.
function executivePlans(game,pres=engineView(game),rows=departments(game,pres)){
  const s=game.world,o=s.ops,g=o.gov;
  return rows.map(d=>{
    const k=d.key,def=DEPTS[k],level=o.depts[k].level,h=g.heads[k],budget=g.budgets[k]||0;
    const rule=g.hiringRules?.[k]||{},pending=o.hiring.find(x=>x.dept===k);
    const metric=kpiOf(s,k),last=g.headReview?.[k],alert=signalOf(s,k,pres);
    const next=pending?.level??Math.min(3,level+1),wage=def.wages[next],fee=2*wage;
    const days=Math.max(0,(rule.until||0)-o.day),ask=!!rule.ask;
    const observing=k==="commercial"&&o.retailReviews?.some(r=>!r.done&&r.observe);
    const queueOnly=k==="ground"&&d.status==="warn"&&!alert;
    const wants=(d.status!=="ok"&&!queueOnly)||o.day-h.pushed<28||/paid|budget|training staff|eyes/.test(h.agenda);
    const gap=hiringGap(s,wage);
    const state=def.wages[level]>budget?"cut":pending?"hiring":days?"hold":
      observing||level===3||(k==="commercial"&&level>0&&o.day-h.pushed>=28)||!wants||(!alert&&d.status==="ok"&&wage>budget)?"monitor":
      gap?"reserve":wage>budget||ask?"request":"ready";
    const stamp=[o.day,level,budget,state,rule.rev||0,d.head.name].join("/");
    return {key:k,name:def.name,head:d.head.name,state,stamp,ask,days,budget,
      reason:queueOnly?"Queues expected. Check turnstile capacity before adding staff.":k==="commercial"&&d.status==="warn"?"The weaker outlet serves "+fmtK(metric,metric.value)+" of the expected crowd.":alert||d.doing,agenda:h.agenda,post:def.staff[next],effect:def.effects[next],
      wage,fee,gap,starts:pending?pending.starts-o.day:null,priority:{bad:0,warn:1,ok:2}[d.status],
      metric:metric.label,now:fmtK(metric,metric.value),goal:fmtK(metric,metric.target),
      previous:last?.date===o.date?last.previous:last?.now,review:last?.date,action:last?.action};
  }).sort((a,b)=>a.priority-b.priority);
}
function headOrder(game,a){
  const s=game.world,g=s.ops.gov,k=a.dept,p=executivePlans(game).find(x=>x.key===k);
  if(!p||a.stamp!==p.stamp)throw Error("Plan changed. Reopen the department.");
  const rule={...g.hiringRules?.[k]},active=["ready","request","reserve"].includes(p.state);
  let title;
  if(a.order==="approve"&&active&&!p.gap){
    checkHire(s,k,s.ops.depts[k].level+1);
    if(p.budget<p.wage)govAct(game,{type:"budget",dept:k,amount:p.wage});
    setStaffing(s,k,s.ops.depts[k].level+1);
  }else if(a.order==="hold"&&active){rule.until=s.ops.day+28;title="Hiring paused for four weeks";}
  else if(a.order==="resume"&&p.days){rule.until=0;title="Hiring pause lifted";}
  else if(a.order==="ask"||a.order==="delegate"){rule.ask=a.order==="ask";title=rule.ask?"New hires need your approval":"Hiring delegated within budget";}
  else throw Error("This order is unavailable.");
  rule.rev=(rule.rev||0)+1;
  (g.hiringRules??={})[k]=rule;
  if(title)news(s,{title:p.name+" · "+title,text:p.head,kind:"staff",dept:k});
}
function reviewStaffPlans(game){
  const s=game.world,o=s.ops,g=o.gov;
  if(g.lastHeadDay===o.day)return;
  const reports=g.headReview??={};
  for(const p of executivePlans(game)){
    const k=p.key,def=DEPTS[k],level=o.depts[k].level;
    let action;
    if(p.state==="cut"){
      let target=level;
      while(target>0&&def.wages[target]>p.budget)target--;
      setStaffing(s,k,target);
      action="Reduced staffing to "+def.staff[target];
    }else if(p.state==="ready"){
      if(!hiringGap(s,p.wage)){
        setStaffing(s,k,level+1);
        action="Advert placed for "+p.post+" · €"+p.fee;
      }else action="Hiring blocked by the cash reserve";
    }
    reports[k]={date:o.date,previous:reports[k]?.now,now:p.now,action};
  }
  g.lastHeadDay=o.day;
}
// The chairman sets payroll growth once. The financial ceiling can still tighten.
function directorSeason(game){
  const s=game.world,o=s.ops,c=own(s);
  if(s.owner.ended)return;
  initDepts(s);
  const g=o.gov,m=g.mandates.technical;
  if(!s.owner.boardMandate&&(!s.owner.delegate||s.owner.recruitmentDesk?.brief?.status==="ready"))E.setDepartmentAuthority(s,"technical","delegate");
  if(!m.contracts||m.contracts==="ask")m.contracts="balanced";
  if(g.heads.technical.prefs.contracts==="ask")g.heads.technical.prefs.contracts="balanced";
  if(g.football?.year===s.year)return;
  const payroll=E.payroll(c),room=E.squadPlan(s).wageRoom;
  g.football={year:s.year,start:o.day,payroll,room,roster:c.players.map(p=>p.id),reports:[]};
  if(!(o.development?.through>=s.year&&m.payroll))m.payroll="full";
}
function directorReport(game){
  const s=game.world,o=s.ops,g=o.gov,c=own(s),f=g.football;
  const contracts=E.contractPlan(s),room=E.squadPlan(s).wageRoom;
  const risks=contracts.entries.filter(x=>x.expiring&&x.important&&["budget","market"].includes(x.decision));
  const lines=[...new Set(risks.map(x=>x.pos))].map(pos=>pos+" × "+risks.filter(x=>x.pos===pos).length);
  const joined=c.players.filter(x=>!f.roster.includes(x.id)),left=f.roster.filter(id=>!c.players.some(x=>x.id===id));
  const retained=contracts.records.filter(x=>x.year===s.year&&x.status==="renewed").length;
  const amount=E.payroll(c),caps={flat:f.payroll,half:f.payroll+Math.floor(f.room/2),full:null};
  return {mode:g.mandates.technical.payroll,caps,room,amount,change:amount-f.payroll,joined:joined.length,left:left.length,retained,
    lines,risk:risks.length,blocked:risks.filter(x=>x.decision==="budget").length,last:f.reports[0]};
}
function directorMonth(game){
  const o=game.world.ops,f=o.gov.football;
  if(!f||o.day-(f.reports[0]?.day??f.start)<28)return;
  const r=directorReport(game);
  const text="Season so far · "+r.joined+" in · "+r.left+" out · "+r.retained+" renewed · "+eur(r.change)+"/wk payroll change"+
    (r.risk?". Expiring contracts at risk in "+r.lines.join(", "):". No key contracts at risk.");
  f.reports.unshift({date:o.date,day:o.day,text});f.reports.length=Math.min(f.reports.length,13);
  news(game.world,{title:"Squad review · "+eur(r.room)+"/wk available",text,kind:"meeting",dept:"technical"});
}
function govDay(game){
  const s=game.world,o=s.ops;if(!o.gov||s.owner.ended)return;const c=own(s),g=o.gov;
  if(o.day%7!==3)return;
  g.cashLog=(g.cashLog||[]).concat([{d:o.day,c:round(c.finance.cash)}]).slice(-9);
  try{scoutAlwaysOn(s);}catch(e){}
  reviewStaffPlans(game);
  // Women's growth and volunteer care, when mandated.
  if(g.mandates.women?.growth==="grow"&&womenTeams(s)<TEAM_CAP[o.depts.women.level]&&!womenWeek(s).short&&c.finance.cash>floorOf(s)+400&&o.women.players>=womenTeams(s)*12){try{addTeam(s,"girls");news(s,{title:personOf(s,"women").name+" registers another girls' team",text:"Under your growth mandate.",kind:"women",dept:"women"});}catch(e){}}
  if(g.mandates.volunteers?.care==="care"&&o.volunteers.morale<45&&o.day-(g.lastThanks||-99)>=28&&c.finance.cash>floorOf(s)+600){try{thanks(s);g.lastThanks=o.day;}catch(e){}}
}
// Monthly: KPI streaks, trust drift, leaks, the board. Runs with the digest.
function govMonth(s){
  const o=s.ops,g=o.gov;if(!g)return;const c=own(s);
  const k_={};for(const k of Object.keys(DEPTS)){const x=kpiOf(s,k),stt=kpiState(x);k_[k]={...x,state:stt};const h=g.heads[k];h.red=stt==="red"&&diagnose(s,k).own!==false?h.red+1:0;
    if(stt==="green"&&(g.budgets[k]||0)>=(DEPTS[k].wages[o.depts[k].level]||0))h.trust=clamp(h.trust+1,0,100);
    if(h.trust<22&&hashN(s,"leak:"+k+":"+o.day)<.5){news(s,{title:personOf(s,k).name+" talks to the Northwich Guardian",text:"\"Nobody at the top listens.\" The paper runs it on the back page.",kind:"members",dept:k});trustShift(s,-1,"A head of department complained in the paper");}}
  g.kpi=k_;g.kpiLast.media=o.media.reach;
  // The board: five volunteers, each judging by their own stance.
  const target=s.owner.objective?.target||8,rank=E.ownerRank(s),cash=c.finance.cash,floor=floorOf(s),comm=o.month?.community||0,resigned=g.resigned.filter(r=>r.date>=addDays(o.date,-28)).length;
  const settled=identity(s);
  for(const b of g.board){let d=0;
    if(b.stance==="ambitious")d+=(rank<=target?2:-2)+(o.projects.length?1:0);
    if(b.stance==="prudent")d+=(cash>=floor?1.5:-2.5)+(debtTotal(s)>(c.finance.revenue||100000)*.25?-2:0)+(budgetUse(s)*1>weekly(s).rent+weekly(s).hall+weekly(s).evening+600?-1:0);
    if(b.stance==="community")d+=(womenTeams(s)>=2?1:0)+(o.policies.pitch==="community"?1:-1)+((c.ticketing?.policy)==="accessible"?1:0);
    if(b.stance==="traditional")d+=(o.volunteers.morale>=55?1:-1)+(o.benefactor?.status==="accepted"?-3:0)+(settled.key&&settled.share>=45?1:0);
    d+=s.owner.confidence>60?.5:s.owner.confidence<40?-1.5:0;d-=resigned*3;
    b.support=clamp(Math.round((b.support+d+(55-b.support)*.04)*10)/10,0,100);}
  const backing=g.board.filter(b=>b.support>=50).length;g.noMajority=backing>=3?0:g.noMajority+1;
  if(g.noMajority>=2&&!g.egm){g.egm={called:o.date,due:o.day+14};news(s,{title:"The board calls an extraordinary members' meeting",text:"Only "+backing+" of 5 board members still back the chairman. The members vote in 14 days.",kind:"members",dept:"members"});}
}
function govEgm(s){
  const o=s.ops,g=o.gov;if(!g?.egm||o.day<g.egm.due)return;
  const yes=clamp(round(18+round(s.owner.confidence)*.8),0,100);g.egm=null;g.noMajority=0;
  if(yes<50){E.endTenure(s,"Removed at an extraordinary members' meeting called by the board: "+yes+"% backed you");return;}
  for(const b of g.board)b.support=Math.max(b.support,52);
  news(s,{title:"The members back you: "+yes+"%",text:"The board accepts the vote. For now.",kind:"members",dept:"members"});trustShift(s,1,"Survived an extraordinary meeting");
}
// The chairman's verbs.
function reviewHeads(s){
  const o=s.ops,g=o.gov;
  for(const [k,h] of Object.entries(g.heads)){
    const r=h.assessment;if(!r||o.day<r.due)continue;
    delete h.assessment;
    if(r.name!==personOf(s,k).name)continue;
    const x=kpiOf(s,k);
    if(!x||x.label!==r.label||kpiState(x)==="none")continue;
    const improved=x.low?x.value<r.start:x.value>r.start;
    const met=kpiState(x)==="green",fair=diagnose(s,k).own!==false;
    const result=met?"target met":improved?"improving":fair?"target missed":"blocked elsewhere";
    const note=r.label+" · "+round(r.start)+" → "+round(x.value)+" · "+result;
    const change=met?4:improved?2:fair?-4:0;
    if(r.action==="back"&&r.wasRed&&(met||(!improved&&fair)))trustShift(s,met?1:-1,"Backed "+r.name+" · "+result);
    govMemory(s,k,change,note);
    news(s,{kind:"staff",dept:k,title:r.name+" · "+result,text:note});
  }
}
function govAct(game,a){
  const s=game.world,o=s.ops,g=o.gov,c=own(s);
  if(a.type==="budget"){const k=a.dept,old=g.budgets[k]||0,amt=Math.max(0,Math.round(a.amount));if(!DEPTS[k])throw Error("Unknown department");g.budgets[k]=amt;
    const spend=DEPTS[k].wages[o.depts[k].level]||0;
    govMemory(s,k,amt>old?4:amt<spend?-6:amt<old?-2:0,amt>old?"You raised my budget to €"+amt+" a week":amt<old?"You cut my budget to €"+amt+" a week":"Budget unchanged");
    news(s,{title:DEPTS[k].name+": budget €"+amt+" a week",text:personOf(s,k).name+(amt>spend?" can now take on staff when he needs them.":amt<spend?" has to cut staff.":" keeps what he has."),kind:"policy",dept:k});return null;}
  if(a.type==="budget-plan"){const P=a.budgets?{label:"your own plan",budgets:a.budgets}:PLANS[a.plan];if(!P)throw Error("Unknown plan");
    const adv=a.budgets?Object.fromEntries(budgetPlanner(game).rows.map(r=>[r.key,r.rec])):null;
    for(const k of Object.keys(DEPTS)){const amt=Math.max(0,Math.round(P.budgets[k]||0)),old=g.budgets[k]||0,spend=DEPTS[k].wages[o.depts[k].level]||0;g.budgets[k]=amt;
      if(adv&&adv[k]>0)govMemory(s,k,amt>=adv[k]?3:amt<spend?-6:-2,amt>=adv[k]?"The season plan gives me what I asked (€"+amt+" a week)":"The season plan gives me less than I asked (€"+amt+" of €"+adv[k]+")");
      else if(amt!==old)govMemory(s,k,amt>old?3:-3,"Season plan: €"+amt+" a week");}
    g.planSet=true;news(s,{title:"Season budget plan: "+P.label,text:"Department budgets total €"+Object.values(g.budgets).reduce((n,x)=>n+x,0)+" a week. Heads staff up within them when they need to.",kind:"policy",dept:"finance"});return null;}
  if(a.type==="mandate"){const m=(MANDATES[a.dept]||[]).find(x=>x.key===a.key);if(!m)throw Error("Unknown mandate");if(a.dept==="technical"&&!mandateOptions(s,a.dept,m).some(([v])=>v===a.value))throw Error("Invalid football policy");if((g.locks||{})[a.dept+"."+a.key]>o.day)throw Error("The members bound this for the season");
    if(a.dept==="technical"&&["payroll","contracts"].includes(a.key)){
      const desk=s.owner.contractDesk;
      if(desk)desk.next=0;
      const hunt=s.owner.recruitmentDesk;
      if(hunt?.brief?.status==="blocked")hunt.next=0;
    }
    if(m.src==="direction")W.apply(game,{type:"direction",policy:a.value});
    else if(m.src==="authority")W.apply(game,{type:"authority",role:m.role,authority:a.value});
    else if(m.src==="academy")W.apply(game,{type:"academy-policy",focus:a.value});
    else if(m.src==="ticketing"){setTickets(s,a.value);tag(s,a.value==="accessible"?"community":a.value==="premium"?"commercial":"prudence",1);}
    else if(m.src==="policy")setPolicy(s,a.key,a.value);
    else{g.mandates[a.dept]=g.mandates[a.dept]||{};g.mandates[a.dept][a.key]=a.value;
      if(a.dept==="finance"&&a.key==="reserve")s.owner.reserve=round(a.value==="low"?5000:a.value==="high"?g.baseReserve*1.5:g.baseReserve);}
    const h=g.heads[a.dept],pref=h?.prefs?.[a.key],label=(mandateOptions(s,a.dept,m).find(x=>x[0]===a.value)||[a.value,a.value])[1];
    if(pref)govMemory(s,a.dept,pref===a.value?3:-3,(pref===a.value?"You agreed: ":"You overruled me: ")+m.label.toLowerCase()+" is now \""+label+"\"");
    news(s,{title:DEPTS[a.dept].name+" mandate: "+m.label.toLowerCase(),text:label,kind:"policy",dept:a.dept});return null;}
  if(a.type==="back"||a.type==="warn"){
    const h=g.heads[a.dept],x=kpiOf(s,a.dept);
    if(h.assessment)throw Error("A four-week review is already underway");
    h.assessment={name:personOf(s,a.dept).name,due:o.day+28,action:a.type,label:x?.label,start:x?.value,wasRed:kpiState(x)==="red"};
  }
  if(a.type==="back"){const h=g.heads[a.dept];h.backed=o.day;govMemory(s,a.dept,6,"You backed me for four weeks");news(s,{title:"You back "+personOf(s,a.dept).name,kind:"staff",dept:a.dept});return null;}
  if(a.type==="warn"){const h=g.heads[a.dept],fair=diagnose(s,a.dept).own!==false;h.pushed=o.day;govMemory(s,a.dept,fair?-4:-9,fair?"You warned me":"You warned me for something that was not my fault");news(s,{title:"You warn "+personOf(s,a.dept).name,text:"He will use every euro of his budget to turn it round.",kind:"staff",dept:a.dept});return null;}
  if(a.type==="replace-head"){const k=a.dept;if(LEADER_ROLE[k]||k==="firstteam")throw Error("Appoint a successor from the candidates");const old=personOf(s,k).name,unfair=diagnose(s,k).own===false;freshHead(s,k);if(unfair)trustShift(s,-1,"Replaced "+old+" for something outside his control");
    const ag=AGENDAS[k]||["wants to be left to do the job"];g.heads[k]={...g.heads[k],trust:55,red:0,memory:[{date:o.date,d:0,text:"Appointed after you replaced "+old}],agenda:ag[Math.floor(hashN(s,k+":a"+o.day)*ag.length)]};
    for(const kk of Object.keys(DEPTS))if(kk!==k)g.heads[kk].trust=clamp(g.heads[kk].trust-1,0,100);
    news(s,{title:old+" replaced",text:personOf(s,k).name+" takes over. The other heads take note.",kind:"staff",dept:k});return null;}
  if(a.type==="collide"){const W_=a.winner,L_=a.loser;if(a.apply)act(game,a.apply);govMemory(s,W_,4,"You sided with me: "+a.issue);govMemory(s,L_,-5,"You sided against me: "+a.issue);if(o.meeting)(o.meeting.settled=o.meeting.settled||[]).push(a.id);news(s,{title:"Settled: "+a.issue,text:DEPTS[W_].name+" gets its way.",kind:"meeting",dept:W_});return null;}
  if(a.type==="request"){const h=g.heads[a.dept];h.asked=o.day;if(a.yes)return govAct(game,{type:"budget",dept:a.dept,amount:a.amount});govMemory(s,a.dept,-3,"You turned down my budget request");news(s,{title:"Budget request turned down",text:DEPTS[a.dept].name,kind:"meeting",dept:a.dept});return null;}
  if(a.type==="board-talk"){const b=g.board.find(x=>x.id===a.id);if(!b)throw Error("Unknown board member");const fresh=o.day-b.talked>=28;b.talked=o.day;b.support=clamp(b.support+(fresh?5:1),0,100);news(s,{title:"You talk with "+b.name,text:fresh?"He listens.":"He has heard it before.",kind:"members",dept:"members"});return null;}
  if(a.type==="board-portfolio"){const b=g.board.find(x=>x.id===a.id);if(!b||!DEPTS[a.dept])throw Error("Unknown");b.portfolio=a.dept;b.support=clamp(b.support+8,0,100);govMemory(s,a.dept,-4,b.name+" from the board now looks over my shoulder");news(s,{title:b.name+" takes the "+DEPTS[a.dept].name.toLowerCase()+" portfolio",text:"He backs you more; the head of department likes it less.",kind:"members",dept:a.dept});return null;}
  if(a.type==="mandate-plan"){let n=0;
    // Validate the whole plan before changing anything: one bad change leaves all mandates as they were.
    for(const ch of a.changes||[]){const m=(MANDATES[ch.dept]||[]).find(x=>x.key===ch.key);if(!m)throw Error("Unknown mandate");if(mandateValue(s,ch.dept,m)===ch.value)continue;
      if(!mandateOptions(s,ch.dept,m).some(([v])=>v===ch.value))throw Error("Invalid choice for "+ch.dept+"."+ch.key);
      if((g.locks||{})[ch.dept+"."+ch.key]>o.day)throw Error("The members bound "+ch.dept+"."+ch.key+" for the season");
      if(m.src==="policy")guardPolicy(s,ch.key,ch.value);if(m.src==="ticketing")guardTickets(s,ch.value);}
    for(const ch of a.changes||[]){const m=(MANDATES[ch.dept]||[]).find(x=>x.key===ch.key);if(!m||mandateValue(s,ch.dept,m)===ch.value)continue;govAct(game,{type:"mandate",dept:ch.dept,key:ch.key,value:ch.value});n++;}
    g.mandatesSet=true;news(s,{title:"Mandates set for the season",text:n+" change"+(n===1?"":"s")+". Heads act within them from now on.",kind:"policy",dept:"club"});return null;}
  if(a.type==="egm-now"){if(g.egm)g.egm.due=o.day;govEgm(s);return null;}
  throw Error("Unknown action");
}
// What the chairman sees: per head and for the board.
function govView(game,pres=engineView(game)){
  const s=game.world,o=s.ops;if(!o.gov&&o.depts)initGov(s);const g=o.gov;if(!g)return null;
  const heads=Object.fromEntries(Object.keys(DEPTS).map(k=>{const h=g.heads[k],x=kpiOf(s,k);return [k,{trust:round(h.trust),assessment:h.assessment,agenda:h.agenda,memory:h.memory,red:h.red,prefs:h.prefs,kpi:{...x,state:kpiState(x)},signal:signalOf(s,k,pres),budget:g.budgets[k]||0,spend:DEPTS[k].wages[o.depts[k].level]||0,
    mandates:(MANDATES[k]||[]).map(m=>({key:m.key,label:m.label,value:mandateValue(s,k,m),pref:h.prefs[m.key]||null,options:mandateOptions(s,k,m)})),
    steps:DEPTS[k].wages.map((w,i)=>({amount:w,label:DEPTS[k].staff[i]})).filter((x,i,a)=>i===0||x.amount!==a[i-1].amount),canReplace:!LEADER_ROLE[k]&&k!=="firstteam"}];}));
  const backing=g.board.filter(b=>b.support>=50).length;
  return {heads,board:g.board.map(b=>({...b,stanceText:STANCES[b.stance],support:round(b.support)})),backing,egm:g.egm?{due:g.egm.due-o.day}:null,planSet:g.planSet,plans:Object.entries(PLANS).map(([k,p])=>({key:k,label:p.label,total:Object.values(p.budgets).reduce((n,x)=>n+x,0)})),
    totalBudget:Object.values(g.budgets).reduce((n,x)=>n+x,0),spend:budgetUse(s),floor:floorOf(s)};
}

// The budget planner: per department what each step buys, what it costs, and what the head advises.
const STEP_CONS={technical:"The TD plans alone: slower, rougher reports",firstteam:"Training stays volunteer-led: the team improves slowly",scouting:"Volunteer scouts see few matches",youth:"Youth runs on volunteers' evenings",medical:"A first-aider: injuries last longer",women:"One volunteer can run only two teams",commercial:"Volunteers behind the bar: queues and lost sales",media:"Reach grows slowly; bad news hits harder",ground:"A volunteer groundsman: the ground wears faster",members:"Members join slowly; fewer feel heard",volunteers:"Nobody recruits or looks after volunteers",finance:"Fewer savings, a tighter bank line"};
function budgetPlanner(game,pres=engineView(game)){
  const s=game.world,o=s.ops,c=own(s),g=o.gov,gv=govView(game,pres),depts=departments(game,pres);
  const players=E.payroll?E.payroll(c):c.players.reduce((n,p)=>n+(p.wage||0),0),wk=weekly(s),income=round((c.finance.revenue||100000)/52);
  const free=round(income-players-wk.upkeep);
  const rows=Object.keys(DEPTS).map(k=>{const def=DEPTS[k],d=depts.find(x=>x.key===k),h=gv.heads[k],lv=o.depts[k].level;
    let rec=lv,why="";
    if(d.status==="bad"){rec=Math.min(3,lv+1);why=d.advice[0]?.text||h.signal||"The department is struggling";}
    else if(d.status==="warn"){rec=Math.min(3,lv+1);why=h.signal||d.advice[0]?.text||"Close to the limit";}
    else if(h.kpi.state==="red"){rec=Math.min(3,lv+1);why=h.kpi.label+" "+fmtK(h.kpi,h.kpi.value)+", target "+fmtK(h.kpi,h.kpi.target);}
    else if(/paid|budget|training staff|eyes|professional/.test(h.agenda)&&lv<1){rec=1;why="He "+h.agenda;}
    else why=lv?"What we have works":"Volunteers manage for now";
    if(k==="firstteam"&&rec<1){rec=1;why="Training is the cheapest way to a stronger team";}
    const steps=def.wages.map((w,i)=>({level:i,amount:w,label:def.staff[i],pro:i?def.effects[i]:"No wages",con:i?"€"+(w*52).toLocaleString("en-GB")+" a year":STEP_CONS[k]}));
    return {key:k,name:def.name,group:def.group,head:d.head.name,role:d.head.role,trust:h.trust,agenda:h.agenda,level:lv,budget:g.budgets[k]||0,spend:def.wages[lv]||0,rec:def.wages[rec],recLevel:rec,why,steps,status:d.status,kpi:h.kpi};});
  const recPlan=Object.fromEntries(rows.map(r=>[r.key,r.rec]));
  return {rows,money:{cash:round(c.finance.cash),floor:floorOf(s),income,players,upkeep:wk.upkeep,free},presets:{...Object.fromEntries(Object.entries(PLANS).map(([k,p])=>[k,{label:p.label,budgets:Object.fromEntries(Object.keys(DEPTS).map(d=>[d,p.budgets[d]||0]))}])),advice:{label:"What the heads advise",budgets:recPlan}}};
}

// The mandate planner: per head, per frame choice, what each option does and costs.
const MANDATE_INFO={
  "technical.payroll.flat":["Recycle wages freed by departures","No net payroll growth"],
  "technical.payroll.half":["Preserve half the initial headroom","Fewer affordable targets"],
  "technical.payroll.full":["Use the live finance limit","Less flexibility for later deals"],
  "technical.contracts.balanced":["Keep starters, cover and young players","Fringe players can leave"],
  "technical.contracts.hard":["Hold the wage structure","Even a starter may walk"],
  "technical.contracts.soft":["Keep willing players within budget","Less room for new signings"],
  "youth.focus.balanced":["Rounded players for every position","No player stands out"],
  "youth.focus.technical":["Passing, dribbling, finishing","Less pace and strength"],
  "youth.focus.physical":["Pace, strength, stamina","Rougher on the ball"],
  "women.growth.grow":["The organiser adds girls' teams himself: more players, more members","€400 a team, two pitch hours a week each"],
  "women.growth.steady":["No new costs or pitch hours","Girls who want to play go elsewhere"],
  "commercial.bar.low":["More drinks sold, members happy","Less per pint"],
  "commercial.bar.normal":["A fair middle","—"],
  "commercial.bar.high":["More per pint","Fewer sold; members grumble about prices"],
  "commercial.deals.ask":["You see every sponsor offer","Offers wait for you and can lapse"],
  "commercial.deals.delegate":["The director signs partners himself","A sponsor you would not choose can appear"],
  "media.voice.open":["Reach grows 25% faster","Bad news is softened 10% less"],
  "media.voice.closed":["Bad news is softened 10% more","Reach grows 25% slower"],
  "ground.upkeep.patch":["Upkeep costs 40% less","Buildings wear down; members notice a shabby ground"],
  "ground.upkeep.normal":["Steady condition at normal cost","—"],
  "ground.upkeep.full":["Buildings stay in top condition","Upkeep costs 50% more"],
  "ground.pitch.community":["Youth and women's teams use the pitch: trust and members grow","Less rental income; more wear"],
  "ground.pitch.rental":["The most rental income","The community is kept off the pitch"],
  "ground.pitch.firstteam":["The best pitch for the first team","Little rental and little community use"],
  "ground.projects.ask":["Every building project passes you","Proposals wait for you"],
  "ground.projects.delegate":["Projects start within the budget","You can be surprised by a bill"],
  "members.consult.consult":["Members feel heard: a small trust bonus, bad news softened","Every building project takes two weeks longer"],
  "members.consult.lead":["Fast decisions","No consultation bonus"],
  "volunteers.care.care":["Morale is caught before people quit","€600 each evening, without asking you"],
  "volunteers.care.ask":["No spending without you","Morale can slide while you look elsewhere"],
  "finance.reserve.low":["More money to spend now","A thin cushion: one bad month and you are below it"],
  "finance.reserve.normal":["The engine's normal reserve","—"],
  "finance.reserve.high":["A safe cushion","Signings and hiring stop sooner"],
  "finance.debt.none":["No debt, no interest","No bank loans for building"],
  "finance.debt.modest":["Loans for building, within reason","Repayments every week"],
  "finance.debt.open":["Big projects can be financed","Debt worries members and the board"],
  "finance.authority.ask":["You decide every saving","Problems wait for you"],
  "finance.authority.delegate":["The finance director acts when cash runs short","He may sell or cut without asking"]};
function mandateInfo(s,k,key,val){
  const x=MANDATE_INFO[k+"."+key+"."+val];if(x)return {pro:x[0],con:x[1]};
  if(k==="technical"&&key==="profile"){const p=E.RECRUITMENT_POLICIES[val];return {pro:p?.description||p?.text||p?.name||val,con:{youth:"Short-term depth suffers",promotion:"Little resale value",experience:"An older squad, little resale",trading:"Players leave when they peak",balanced:"No clear identity"}[val]||"—"};}
  if(k==="commercial"&&key==="tickets"){try{const o=E.ticketingOptions(s).find(x=>x.key===val);if(o)return {pro:"Crowd about "+o.crowd,con:"€"+o.price+" a ticket"};}catch(e){}}
  return {pro:"—",con:"—"};
}
function mandatePlanner(game,pres=engineView(game)){
  const s=game.world,gv=govView(game,pres),depts=departments(game,pres);
  return Object.keys(DEPTS).filter(k=>(MANDATES[k]||[]).length).map(k=>{const h=gv.heads[k],d=depts.find(x=>x.key===k);
    return {key:k,name:DEPTS[k].name,group:DEPTS[k].group,head:d.head.name,trust:h.trust,agenda:h.agenda,
      items:h.mandates.map(m=>({key:m.key,label:m.label,value:m.value,pref:m.pref,options:m.options.map(([val,label])=>({value:val,label,...mandateInfo(s,k,m.key,val)}))}))};});
}

// The technical director's room: the squad on a pitch, the transfer hunt, contracts.
// Every figure is the engine's: ratings, skills, lineup, squad plan, recruitment brief,
// scout reports and contract quotes.
const LINES=[["GK","Goalkeeper"],["DF","Defence"],["MF","Midfield"],["FW","Attack"]];
function technicalRoom(game,pres=engineView(game)){
  const s=game.world,c=own(s),xi=E.lineup(c),xiIds=new Set(xi.map(p=>p.id)),plan=E.squadPlan(s),desk=E.recruitmentDesk(s),td=E.departmentStatus(s).technical.person;
  const mean=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0;
  const league=Object.values(s.clubs).filter(x=>x.league===c.league);
  const lineAvg=(club,pos)=>mean(E.lineup(club).filter(p=>p.pos===pos).map(p=>p.rating));
  const entries=new Map(E.contractPlan(s).entries.map(x=>[x.id,x]));
  const card=p=>{const st=p.clubSeason?.[c.id]||{},e=entries.get(p.id);return {id:p.id,name:p.name,short:p.name.split(" ").slice(-1)[0],number:p.number,pos:p.pos,age:p.age,rating:p.rating,potential:p.potential||p.rating,
    skills:p.skills||{},value:round(p.value||0),wage:p.wage,end:p.contractEnd,injured:p.injury||0,starter:xiIds.has(p.id),apps:st.apps||0,goals:st.goals||0,minutes:st.observedMinutes||0,
    expiring:p.contractEnd<=s.year+1,contract:e?{reason:e.reason,requested:e.requested,decision:e.decision,core:e.core}:null,academy:p.academyClub===c.id};};
  const lines=LINES.map(([pos,name])=>{
    const all=c.players.filter(p=>p.pos===pos).sort((a,b)=>b.rating-a.rating),starters=xi.filter(p=>p.pos===pos);
    const avg=mean(starters.map(p=>p.rating)),others=league.map(x=>lineAvg(x,pos)).sort((a,b)=>a-b),med=others[Math.floor(others.length/2)]||avg,rank=others.filter(v=>v>avg).length+1;
    const pl=plan.positions.find(x=>x.pos===pos)||{},sp=(pres.sporting?.positions||[]).find(x=>x.pos===pos)||{};
    return {pos,name,starters:starters.map(card),bench:all.filter(p=>!xiIds.has(p.id)).map(card),avg:Math.round(avg*10)/10,median:Math.round(med*10)/10,rank,clubs:league.length,
      depth:pl.depth,target:pl.target,succession:pl.succession||0,concern:sp.concern||pl.coachConcern||"",roles:(pl.quality?.roles||[]).map(r=>({role:r.role,pct:r.percentile,target:r.targetPercentile,concern:r.concern})),
      priority:plan.priority===pos};
  });
  const b=desk.brief,scoutOf=id=>{const r=s.owner.scouting?.[id];const rep=r?.reports?.at(-1);return rep?{confidence:rep.confidence,outlook:rep.outlook,observations:rep.observations,scout:rep.scout}:r?.due!=null?{watching:true,observations:r.observations||0}:null;};
  const brief=b?{pos:b.pos,name:(LINES.find(l=>l[0]===b.pos)||[])[1],status:b.status,reason:b.reason,blocker:b.blocker||null,recommendation:b.recommendation||null,approved:b.approved||null,
    targets:(b.targets||[]).map(t=>({id:t.id,name:t.name,club:t.club,age:t.age,fee:t.fee,wage:t.wage,annual:t.annualCost,gain:t.gain,replace:t.replace,free:!!t.free,reason:t.ageReason,
      rating:(()=>{const f=(s.freeAgents||[]).find(p=>p.id===t.id)||E.allPlayers(s).find(x=>x.p.id===t.id)?.p;return f?f.rating:null;})(),scout:scoutOf(t.id)}))}:null;
  const years={};for(const p of c.players){const y=p.contractEnd||s.year;(years[y]=years[y]||[]).push(card(p));}
  const timeline=Object.keys(years).map(Number).sort((a,b)=>a-b).map(y=>({year:y,players:years[y].sort((a,b)=>b.rating-a.rating)}));
  const pending=E.contractPlan(s).entries.filter(x=>x.important&&x.expiring&&["market","budget"].includes(x.decision)).map(x=>({id:x.id,name:x.name,pos:x.pos,age:x.age,wage:x.wage,requested:x.requested,end:x.end,reason:x.reason,core:x.core,budget:x.decision==="budget"}));
  return {td:{name:td.name,philosophy:td.philosophy,quality:QWORD(td.quality),q:td.quality,skills:td.skills||{},employment:td.employment,wage:td.wage||0,age:td.age,end:td.contractEnd||null},
    coach:{name:c.coach?.name,style:c.coach?.style||"balanced",quality:QWORD(c.coach?.quality),q:c.coach?.quality},
    authority:s.owner.delegate?"delegate":"ask",policy:s.owner.recruitmentPolicy||"balanced",policies:Object.entries(E.RECRUITMENT_POLICIES).map(([k,x])=>({key:k,name:x.name,text:x.description})),
    lines,brief,review:desk.review&&desk.review.year===s.year?{pos:desk.review.pos,accepted:desk.review.accepted,reason:desk.review.reason}:null,
    timeline,pending,wages:{bill:round(E.payroll(c)),room:round(plan.wageRoom||0)},year:s.year,window:E.windowOpen(s),squad:c.players.length,strength:Math.round(E.strength(c)*10)/10};
}

// ---------------------------------------------------------------- the inbox
// Two kinds of message: matters that need the chairman (the engine's desk: signings,
// sponsors, proposals, stakeholder questions; and the club layer's own questions) and
// reports (matches, openings, monthly digests, the engine's department reports).
const SKIP_DESK=new Set(["football-conference","board-perimeter"]);
function inbox(game,pres=engineView(game)){
  const s=game.world,o=s.ops,c=own(s),deps=Object.fromEntries(Object.entries(DEPTS).map(([k])=>[k,k]));
  const headName=k=>{const ed=pres.departments.find(d=>d.key===ENGINE_KEY[k]);return ed?ed.lead.name:o.depts[k]?.head?.name||DEPTS[k]?.head||"";};
  const DESK_DEPT={infrastructure:"ground",commercial:"commercial",finance:"finance",technical:"technical",youth:"youth",coach:"firstteam",club:"members"};
  const needs=[];
  const ev=s.owner.event?.status==="pending"?E.stakeholders(s).event:null,EV_DEPT={raise:"technical",budget:"technical",coach:"firstteam",protest:"commercial",community:"members"};
  const EV_TEXT={raise:"A player asks for a pay rise.",budget:"The football side wants more money than the budget allows.",coach:"Results are poor and people ask whether the head coach should go.",protest:"Supporters protest about ticket prices.",community:"Supporters ask the club to host a community day."};
  for(const x of pres.desk||[]){if(SKIP_DESK.has(x.id)||/^(contract|loan):/.test(x.id)||x.id==="recruitment")continue;
    if(x.id==="event"&&ev){const k=EV_DEPT[ev.kind]||"members";
      needs.push({id:"desk:event:"+(ev.id||ev.title),dept:k,from:headName(k)+", "+(DEPTS[k].head.toLowerCase()),title:x.title,text:EV_TEXT[ev.kind]||"",views:[],days:x.weeks!=null?x.weeks*7:null,
        options:ev.options.filter(op=>!op.disabled).map(op=>({label:op.label,impact:Object.entries(op.effects||{}).map(([kk,n])=>({text:({fans:"Supporters",staff:"Staff",board:"Members' trust"}[kk]||kk)+" "+(n>0?"+":"")+n,good:n>0})).concat(op.cost?[{text:"−€"+round(op.cost).toLocaleString("en-GB"),good:false}]:[]),run:{engine:{type:"event",key:op.key}}}))});continue;}
    needs.push({id:"desk:"+x.id,dept:DESK_DEPT[x.dept]||"members",from:x.from||"The club",title:x.title,text:x.why||"",views:x.views||[],days:x.weeks!=null?x.weeks*7:null,
      options:[...(x.candidates||[]).map(cn=>({label:"Approve talks · "+cn.name,detail:cn.detail,run:{engine:cn.action}})),...(x.options||[]).filter(op=>op.action).map(op=>({label:op.label,run:{engine:op.action}}))]});}
  if(o.gov&&!o.gov.planSet)needs.unshift({id:"gov:plan",dept:"finance",from:headName("finance")+", finance director",title:"Budget plan for the season",text:"Give every department a budget. Heads take on staff within it themselves when they need to; you will not be asked again. You can change any budget later in the department's office.",views:Object.entries(PLANS).map(([k,p])=>p.label+": €"+Object.values(p.budgets).reduce((n,x)=>n+x,0)+" a week at most"),days:null,planner:true,options:[]});
  if(o.gov&&o.gov.planSet&&!o.gov.mandatesSet)needs.unshift({id:"gov:mandates",dept:"club",from:"Your heads of department",title:"Mandates for the season",text:"",views:[],days:null,mandates:true,options:[]});
  if(o.gov?.egm)needs.unshift({id:"gov:egm",dept:"members",from:"The board",title:"Extraordinary members' meeting in "+Math.max(0,o.gov.egm.due-o.day)+" days",text:"The board no longer backs you. The members decide. Win board members back before the vote, or face it now.",views:[],days:Math.max(0,o.gov.egm.due-o.day),options:[{label:"Face the members now",run:{club:{type:"egm-now"}}}]});
  for(const x of (o.gov?.cases||[])){const dz=caseDossier(game,x);if(dz)needs.unshift({id:x.id,dept:x.dept,from:dz.from,title:dz.title,text:dz.summary,views:[],days:dz.days,dossier:dz,options:dz.options.map((op,i)=>({label:op.label,run:{club:{type:"case",id:x.id,choice:i}}}))});}
  if(o.meeting&&!o.meeting.closed)needs.unshift({id:"meeting:"+o.meeting.month,dept:"club",from:"Your heads of department",title:"Monthly meeting",text:"Every head reports, then you decide what is on the table.",views:[],days:null,meeting:true,options:[]});
  for(const p of o.pending){const k=p.dept||KIND_DEPT[p.kind]||"members";
    const from={volunteers:headName("volunteers")+", volunteer coordinator","grant-offer":"The county FA",benefactor:"A local businessman"}[p.kind]||headName(k);
    needs.push({id:"ops:"+p.id,dept:k,from,title:p.title,text:p.text,views:p.chain||[],days:Math.max(0,p.expires-o.day),pause:p.pause,
      options:p.choices.map(ch=>({label:ch.label,impact:ch.impact||[],run:{club:{type:"answer",id:p.id,key:ch.key}}}))});}
  for(const n of needs)if(!n.dossier&&!n.meeting&&!n.planner&&!n.mandates&&n.options?.length)n.dossier=deskDossier(s,n);
  const feed=o.news.filter(n=>!n.choices).slice(0,80).map(n=>({id:n.id,date:n.date,dept:n.dept||(n.kind==="engine"?engineDept(n.title):"members"),from:n.from||(n.kind==="digest"?"Heads of department":n.kind==="match"?"Match report":n.kind==="engine"?headName(n.dept||engineDept(n.title))||"The club":headName(n.dept||KIND_DEPT[n.kind]||"members")||"The club"),title:n.title,text:n.text,chain:n.chain,lines:n.lines||null,kind:n.kind,unread:n.id>(o.inboxSeen||0)}));
  return {needs,feed,unread:feed.filter(f=>f.unread).length+needs.length};
}
// One entry point for every answer the inbox offers.
function respond(game,run){
  if(run.engine?.type==="recruitment"&&run.engine.decision==="approve"){const br=E.recruitmentDesk(game.world).brief;
    if(!br||!(br.targets||[]).some(t=>t.id===run.engine.id))throw Error("Unknown candidate");
    W.apply(game,run.engine);
    if(br.recommendation&&run.engine.id!==br.recommendation)govMemory(game.world,"technical",-5,"You chose a different player than I recommended");
    news(game.world,{title:"Decision recorded",text:describe(run.engine),kind:"decision",dept:"club"});return;}
  if(run.engine?.type==="ticketing")guardTickets(game.world,run.engine.key);
  if(run.engine?.type==="appoint"){
    const a=run.engine,k=Object.keys(LEADER_ROLE).find(key=>LEADER_ROLE[key]===a.role);
    if(k){
      const s=game.world;initDepts(s);
      const old=lead(s,k).name;
      W.apply(game,a);
      const o=game.world.ops,newHead=lead(game.world,k),h=o.gov.heads[k],ag=AGENDAS[k]||["wants autonomy"];
      Object.assign(h,{trust:55,memory:[{date:o.date,d:0,text:"Took over from "+old}],red:0,assessment:null,backed:-999,pushed:-999,asked:-999,
        agenda:ag[Math.floor(hashN(game.world,newHead.id+":agenda")*ag.length)],prefs:{}});
      for(const m of MANDATES[k]||[]){
        const opts=mandateOptions(game.world,k,m);if(opts.length)h.prefs[m.key]=opts[Math.floor(hashN(game.world,newHead.id+m.key)*opts.length)][0];
      }
      courseDay(game.world,false);
      news(game.world,{title:newHead.name+" replaces "+old,kind:"staff",dept:k,text:newHead.philosophy+" · "+eur(newHead.wage||0)+"/wk"});
      return;
    }
  }
  if(run.engine){W.apply(game,run.engine);news(game.world,{title:"Decision recorded",text:describe(run.engine),kind:"decision",dept:"club"});return;}
  if(run.club)return act(game,run.club);
  throw Error("Nothing to do");
}
function describe(a){return ({infrastructure:"Infrastructure proposal: "+a.decision,commercial:"Sponsor offer: "+a.decision,ticketing:"Ticket policy changed",finance:"Finance proposal: "+a.decision,recruitment:a.decision==="approve"?"Signing approved; the technical director negotiates":"Proposal rejected",loan:"Loan: "+a.decision,meeting:"You backed: "+a.choice,review:"Kept for eight weeks",renew:"Contract renewal offered",decline:"Player released at contract end",event:"Answered",ambition:"Season target set",agm:"Direction for the annual meeting",authority:a.role+": "+(a.authority==="delegate"?"may decide alone":"asks you first"),appoint:"New head appointed",coach:"New head coach",direction:"Recruitment direction changed","sporting-review":"Squad need set","academy-policy":"Youth curriculum changed"}[a.type]||a.type);}
function markRead(game){const o=game.world.ops;o.inboxSeen=o.nextId-1;}

// ---------------------------------------------------------------- reading
function debtTotal(s){const c=own(s);return round(s.ops.loans.reduce((n,L)=>n+L.balance,0)+(c.estate?.loans||[]).reduce((n,L)=>n+L.balance,0));}
function money(s){
  const o=s.ops,c=own(s);
  const committed=o.projects.reduce((n,p)=>n+(p.status==="awaiting-grant"?0:Math.max(0,p.cost-(p.grantAmount||0)-p.paid)),0)+(c.projects||[]).reduce((n,p)=>n+0,0);
  const contingent=o.grants.filter(g=>g.status==="pending").reduce((n,g)=>n+g.amount,0);
  const restricted=o.projects.reduce((n,p)=>n+(p.restricted||0),0);
  const profit=round(c.finance.cash-(o.season.startCash??c.finance.startCash));
  return {cash:round(c.finance.cash),committed:round(committed),contingent:round(contingent),restricted:round(restricted),debt:debtTotal(s),profit,free:round(c.finance.cash-committed),reserve:round(E.strategyReserve(s,c))};
}
function view(game){
  const s=game.world,o=s.ops,c=own(s),l=s.leagues[c.league],table=E.sortedTable(s,c.league),rank=table.findIndex(x=>x.id===c.id)+1;
  const est=E.estateSummary(c),st=E.stakeholders(s),last=o.ledger.find(x=>!x.week);
  const assets=Object.entries(ASSETS).map(([k,a])=>{const st_=o.assets[k],L=a.levels[st_.level];return {key:k,name:a.name,level:st_.level,max:a.levels.length-1,now:L.name,condition:round(st_.condition),next:quote(s,k),options:options(s,k),refurb:refurbQuote(s,k),project:o.projects.find(p=>p.asset===k)||null,service:serviceText(s,k,last)};});
  const facilities=Object.keys(FACILITIES).map(k=>{const q=E.projectQuote(c,k,Infinity);return {key:k,name:E.PROJECTS[k].name,level:c.facilities?.[k]||0,quote:q,active:(c.projects||[]).find(p=>p.type===k)||null};});
  const stands=est.stands.map((x,i)=>({...x,index:i,extensions:(o.extensions||[]).filter(r=>r.index===i),renovate:E.estateQuote(s,c,"renovate",i),expand:E.estateQuote(s,c,"expand",i),roofQuote:x.roof?null:E.estateQuote(s,c,"roof",i),project:(c.projects||[]).find(p=>p.estateKind&&p.estateKind!=="land"&&p.stand===i)||null}));
  return {agmYes:factionVote(s).yes,ladder:ladder(s),cashTrend:cashTrend(s),date:o.date,day:o.day,phase:s.phase,year:s.year,week:s.week,club:c.name,league:l.name,tier:c.tier,rank,size:table.length,
    table:table.map((r,i)=>({pos:i+1,name:s.clubs[r.id].name,p:r.p,pts:r.pts,gd:r.gf-r.ga,me:r.id===c.id})),
    trust:round(s.owner.confidence),objective:s.owner.objective?.text||"",stakeholders:{fans:st.fans,staff:st.staff,board:st.board},lastVote:s.owner.lastVote||null,warned:s.owner.agmWarned||null,
    estate:{land:est.land,used:est.used,committed:est.committed,quote:E.estateQuote(s,c,"land",-1),
      purchase:(c.projects||[]).find(p=>p.estateKind==="land")||null,
      cashRoom:c.finance.cash-E.strategyReserve(s,c),forecastRoom:s.owner.strategy?E.clubBudget(s).available:null},
    money:money(s),capacity:est.capacity,usable:est.usable,stands,assets,facilities,policies:{...o.policies},policyOptions:POLICIES,staff:Object.entries(STAFF).map(([k,x])=>({key:k,...x,hired:!!o.staff[k]})),
    ticketing:{current:c.ticketing?.policy||"balanced",options:E.ticketingOptions(s)},
    volunteers:{count:o.volunteers.count,morale:round(o.volunteers.morale),available:available(s),need:needs(s,last?.attendance||c.fans?.last?.attendance||500).total},
    members:o.members.count,identity:identity(s),ledger:o.ledger.slice(0,12),news:o.news.slice(0,60),pending:o.pending.slice(),trustLog:o.trustLog.slice(0,20),
    loans:o.loans.map(L=>({...L,balance:round(L.balance)})),grants:o.grants.slice(),firsts:o.firsts,seasons:o.seasons||[],ended:s.owner.ended||null,
    grading:grading(s),fans:E.supporterOverview(c,s.year),advice:advice(s),next:nextMatch(s),weekly:weekly(s),crowd:crowd(s),colors:c.colors||null,form:(c.form||[]).slice(-5),
    lastMatch:o.ledger.find(x=>!x.week)||null,season:{...o.season},seasonNo:(o.seasons||[]).length+1};
}
function serviceText(s,k,last){
  const L=level(s,k),att=last?.attendance||own(s).fans?.last?.attendance||500;
  if(k==="bar"||k==="kiosk")return "Serves up to "+L.serves+" per match";
  if(k==="turnstiles")return L.gates+" gates · comfortable up to "+L.gates*260+" people";
  if(k==="pitch")return L.hours+" hours of use a week"+(L.rent?" · rentable all week":"");
  if(k==="floodlights")return L.lux+" lux";
  if(k==="shop")return L.spend?"About €"+L.spend.toFixed(2)+" per spectator":"No merchandise sold";
  if(k==="hall")return L.bookings?"About "+L.bookings+" bookings a week":"No bookings";
  if(k==="solar")return L.saving?"Cuts energy costs":"Full energy bill";
  return "";
}
// The league's ground requirements for the next step up (simplified, informational:
// the engine does not refuse promotion on grading yet).
function grading(s){
  const c=own(s),est=E.estateSummary(c),o=s.ops;
  return [{label:"Covered accommodation (at least one roofed stand)",ok:est.stands.some(x=>x.roof)},{label:"At least three turnstiles",ok:level(s,"turnstiles").gates>=3},{label:"Floodlights of 180 lux or more",ok:level(s,"floodlights").lux>=180},{label:"Capacity of 1,300 or more",ok:est.capacity>=1300}];
}
// The chairman calendar is a cursor over the existing daily simulation.
function weekState(game){
  const s=game.world,o=s.ops;
  return o.chairWeek||(o.chairWeek={number:1,phase:"home",start:o.day,date:o.date,cash:own(s).finance.cash,
    vote:factionVote(s).yes,log:[],queue:[],scores:[],seen:[],roster:own(s).players.map(p=>p.id)});
}
function minuteNote(game,text){
  const w=weekState(game),s=game.world;
  w.log.unshift({date:s.ops.date,text,week:w.number});w.log.length=Math.min(32,w.log.length);
  news(s,{title:"Football meeting · week "+w.number,text,dept:"technical",kind:"meeting"});
}
function weekReport(game){
  const s=game.world,w=weekState(game),T=technicalRoom(game),b=T.brief;
  const m=s.owner.sportingMeeting?.current;
  const line=T.lines.find(l=>l.pos===(b?.pos||m?.tdAsk?.pos))||T.lines.find(l=>l.priority)||T.lines.slice().sort((a,b)=>b.rank-a.rank)[0];
  const lead=b?.targets.find(x=>x.id===b.recommendation)||b?.targets[0];
  const change=[b?.pos,b?.status,b?.blocker,lead?.id,lead?.scout?.confidence,lead?.scout?.observations].join("|");
  const update=b?[b.name||b.pos,b.status,b.blocker||b.reason,lead&&lead.name,
    lead?.scout?.confidence!=null?lead.scout.confidence+"% scout confidence":lead?.scout?.watching?"Under observation":""].filter(Boolean).join(" · "):"No live shortlist";
  return {T,m,line,lead,change,update};
}
function trackTalks(s){
  const o=s.ops,files=o.dealFiles||(o.dealFiles=[]);
  if(s.phase!=="summer"&&s.summerDay!==42)return;
  for(const n of Object.values(s.summerTalks||{})){
    const key=[s.year,n.id,n.opened].join("/");
    let f=files.find(x=>x.key===key);
    if(f?.stage===n.stage)continue;
    if(!f){
      const b=s.owner.recruitmentDesk?.brief;
      f={key,id:n.id,name:n.name,pos:n.pos,club:n.club,why:b?.targets?.some(x=>x.id===n.id)?b.reason:"",history:[]};
      files.unshift(f);
    }
    f.stage=n.stage;f.wage=n.wage;f.fee=n.fee;
    const text=n.reason||({contact:n.free?"Free agent · discussing wages":"Opening bid "+eur(n.bid),counter:"Seller wants "+eur(n.counter),"club terms":n.free?"No fee · wages next":"Fee agreed "+eur(n.fee),"personal terms":"Wage agreed "+eur(n.wage)+"/wk · registration pending"})[n.stage]||n.stage;
    f.history.unshift({date:o.date,text});
    if(n.stage==="closed"||n.stage==="signed")news(s,{title:n.name+" · "+n.stage,text,kind:"meeting",dept:"technical"});
  }
  files.length=Math.min(files.length,24);
}
function recordWeek(game){
  const w=weekState(game),s=game.world,c=own(s),r=weekReport(game);
  if(r.change!==w.change&&(r.T.brief||w.change))minuteNote(game,r.update);
  w.change=r.change;
  w.arrivals=w.arrivals||[];
  for(const p of c.players)if(!w.roster.includes(p.id)){
    const transfer=s.transferLog?.find(t=>t.id===p.id&&t.to===c.id);
    const note=p.name+" joins the squad · "+p.pos+" · "+eur(p.wage)+"/wk";
    minuteNote(game,note);
    if(transfer){
      w.arrivals.unshift({id:p.id,since:s.ops.day,apps:0,minutes:0,goals:0});
      w.arrivals.length=Math.min(24,w.arrivals.length);
      beat(thread(storyState(s),"arrival:"+p.id+":"+s.year,{kind:"newman",player:p.id,title:p.name+" · first four games",sub:r.T.td.name+" · "+eur(transfer.fee||0)}),s.ops.date,note,6);
    }
  }
  for(const id of w.roster)if(!c.players.some(p=>p.id===id)){
    const t=s.transferLog?.find(t=>t.id===id&&t.from===c.id);
    if(t)minuteNote(game,t.player+" leaves for "+(s.clubs[t.to]?.name||"another club")+" · "+eur(t.fee||0));
  }
  for(const a of w.arrivals){
    const p=c.players.find(p=>p.id===a.id);
    if(!p||a.checked||a.apps>=4||a.since==null||s.ops.day-a.since<28)continue;
    a.checked=true;
    const note=p.name+" after four weeks · "+a.minutes+" minutes. "+(p.injury?"Injured. Review availability before seeking cover.":a.minutes===0?"No appearances. Discuss the role with the coach.":"Check his role against the original brief.");
    minuteNote(game,note);
    const t=s.ops.stories?.find(x=>x.key==="arrival:"+a.id+":"+s.year);
    if(t)beat(t,s.ops.date,note,7);
  }
  w.roster=c.players.map(p=>p.id);
}
function calendarStop(game){
  const s=game.world,o=s.ops,w=weekState(game);
  const urgent=[...(o.gov?.cases||[]).filter(x=>x.kind!=="bottleneck"||bottleneck(s)?.asset===x.data.asset).map(x=>({id:x.id,due:x.due})),
    ...o.pending.map(x=>({id:"ops:"+x.id,due:x.expires}))].filter(x=>x.due<=o.day+1&&!w.seen.includes(x.id)).sort((a,b)=>a.due-b.due||a.id.localeCompare(b.id))[0];
  if(urgent)return urgent;
  const m=s.owner.sportingMeeting?.current;
  if(m?.status==="pending"||E.agmStatus(s)?.pending){
    const needs=inbox(game).needs;
    for(const id of ["desk:agm","desk:meeting"])if(needs.some(n=>n.id===id))return {id,required:true};
  }
  return null;
}
function sundayIn(s){return 7-new Date(s.ops.date+"T12:00:00Z").getUTCDay();}
function publishWeek(game){
  const w=weekState(game),s=game.world,o=s.ops;
  if(w.lastEdition===o.date)return;
  const recent=o.news.filter(n=>n.day>w.start);
  const works=recent.filter(n=>n.kind==="build"&&/^Work (stopped|resumes):/.test(n.title))
    .map(n=>n.title+(n.chain?.length?" · "+n.chain.join(" · "):""));
  const stories=works.concat(recent.filter(n=>["chair","staff","decision","season","meeting"].includes(n.kind)).map(n=>n.title)).slice(0,4);
  const edition={day:o.date,scores:[...w.scores],cash:own(s).finance.cash-w.cash,vote:factionVote(s).yes-w.vote,stories};
  w.editions=[edition,...(w.editions||[])].slice(0,12);
  Object.assign(w,{lastEdition:o.date,number:w.number+1,start:o.day,date:o.date,cash:own(s).finance.cash,vote:factionVote(s).yes,scores:[],phase:"home"});
  w.seen=w.seen.filter(id=>o.gov.cases.some(x=>x.id===id)||o.pending.some(x=>"ops:"+x.id===id));
}
function chairStep(game,command,value){
  const w=weekState(game),s=game.world,o=s.ops;
  if(s.owner.ended)throw Error("Tenure ended");
  if(w.phase==="match"){
    if(command!=="fulltime")throw Error("Finish the match first");
    const {m}=w.queue.shift();
    w.debrief=[];
    const report=matchReport(game,{date:o.date,phase:s.phase},m);
    for(const a of w.arrivals||[]){
      const p=report.marks.find(x=>x.id===a.id);
      if(!p||a.apps>=4)continue;
      a.apps++;a.minutes+=p.minutes;a.goals+=p.goals;
      const line=p.name+" vs "+report.opp+" · "+p.minutes+" min · "+p.mark+"/10 · "+a.goals+" goals in "+a.apps+" games";
      w.debrief.push(line);
      const file=s.ops.dealFiles?.find(x=>x.id===p.id&&x.stage==="signed");
      if(file)file.history.unshift({date:o.date,text:line});
      const t=o.stories?.find(x=>x.key==="arrival:"+p.id+":"+s.year);
      if(t){beat(t,o.date,line,6);if(a.apps===4)t.open=false;}
      if(a.apps===1||a.apps===4)minuteNote(game,line);
    }
    w.scores.push(s.clubs[m.h].name+" "+m.hg+"–"+m.ag+" "+s.clubs[m.a].name);
    w.phase=w.queue.length?"match":"reaction";if(!w.queue.length&&sundayIn(s)===7){publishWeek(game);w.phase="reaction";}return;
  }
  if(command==="meet"){
    const {T,m,line}=weekReport(game);
    if(m?.status==="pending")throw Error("Settle the coach and director disagreement first");
    if(value==="review"){
      respond(game,{engine:{type:"sporting-review",pos:line.pos}});
      const r=technicalRoom(game).review;
      minuteNote(game,T.td.name+" · "+line.name+" review · "+r.reason);
    }else{
      const policy=T.policies.find(p=>p.key===value);
      if(!policy)throw Error("Choose a recruitment direction");
      if(value!==T.policy)respond(game,{engine:{type:"direction",policy:value}});
      if(value!==T.policy||w.policy!==value||w.focus!==line.pos)minuteNote(game,T.td.name+" · "+policy.name+" · "+line.name+" ranked "+line.rank+"/"+line.clubs);
      w.policy=value;
    }
    w.focus=line.pos;recordWeek(game);return;
  }
  if(command==="review"){
    if(w.phase!=="reaction"||w.editions?.[0]?.day!==o.date||calendarStop(game))throw Error("Review unavailable");
    w.phase="home";return;
  }
  if(command==="defer"){
    const pending=calendarStop(game);
    if(!pending||pending.required||pending.id!==value)throw Error("Review the current deadline");
    w.seen.push(value);return;
  }
  if(command!=="continue")throw Error("This meeting has closed");
  const kick=w.phase==="preview";
  const stop=calendarStop(game);
  if(stop){
    if(stop.required||value!==stop.id)throw Error("Review the pending decision first");
    w.seen.push(stop.id);
    if(calendarStop(game)||w.phase==="preview")return;
  }
  const days=sundayIn(s);
  w.phase="home";
  for(let i=0;i<days;i++){
    const next=nextMatch(s);
    if(!(kick&&i===0)&&next&&next.days<=1&&s.phase!=="complete"){w.phase="preview";break;}
    const n=game.history.length,season=s.year;
    const tickResult=tick(game);
    for(const h of game.history.slice(n))for(const m of h.matches||[]){
      if(m.h===s.owner.club||m.a===s.owner.club)w.queue.push({m,friendly:!!m.friendly||m.league==="FRIENDLY"});
    }
    if(w.queue.length){w.phase="match";break;}
    if(s.owner.ended||s.year!==season||tickResult.season)break;
    if(i===days-1||calendarStop(game))break;
  }
  if(!s.owner.ended){
    recordWeek(game);
    if(w.phase!=="match"&&sundayIn(s)===7)publishWeek(game);
  }
}

return {betsView,townView,traitsView,TOWN_STAGES,pledgeQuote,commercialDesk,ticketDesk,developmentPlan,strategyDesk,directorSeason,directorReport,executivePlans,audiencePlan,audienceResult,officeDevelopment,academyRead,seasonRoom,capital,groundPlan,calendarStop,sundayIn,chairStep,weekState,weekReport,minuteNote,politics,FACTIONS,paper,stories,honours,matchWeek,matchReport,squadWall,playerStory,forecast,cases:g=>(g.world.ops?.gov?.cases||[]).map(x=>caseDossier(g,x)).filter(Boolean),DEPTS,LEVEL_NAMES,departments,deptDetail,technicalRoom,deptRoom,meetingView,govView,budgetPlanner,mandatePlanner,MANDATES,PLANS,transfers:g=>transferBoard(g.world),workBoard:(g,k,pres)=>workBoard(g.world,k,pres||engineView(g)),growthLoop:g=>growthLoop(g.world),inbox,respond,markRead,engineView,womenWeek:g=>womenWeek(g.world),preview:(g,opt)=>preview(g.world,opt),advice:g=>advice(g.world),version,ASSETS,FACILITIES,POLICIES,STAFF,IDENTITY,init,newGame,tick,act,startFacility,answer:(game,id,key)=>act(game,{type:"answer",id,key}),view,money:g=>money(g.world),identity:g=>identity(g.world),needs:(g,att)=>needs(g.world,att),bankDecision:(g,n)=>bankDecision(g.world,n),quote:(g,k,to)=>quote(g.world,k,to)};
});
