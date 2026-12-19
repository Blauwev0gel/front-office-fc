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
const version=1;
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
  news(s,{title:"You are chairman of "+c.name,text:"Elected by the members. The club is theirs; the direction is yours. Matches are played by the engine; everything around them is your club.",kind:"welcome"});
  return game;
}
function newGame(data,clubId,seed=17,options={}){return init(W.start(data,clubId,seed,{calendar:true,daily:true}),options);}

// ---------------------------------------------------------------- feed
function news(s,{title,text="",chain=null,kind="news",pause=false,choices=null,expires=null,data=null}){
  const o=s.ops,item={id:o.nextId++,day:o.day,date:o.date,title,text,chain,kind,pause};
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
function hasStaff(s,k){return !!s.ops.staff[k];}
function needs(s,att){
  const bar=Math.max(1,Math.ceil(att/120)-(hasStaff(s,"barManager")?2:0)),kiosk=Math.ceil(att/180),shop=s.ops.assets.shop.level?1:0,
    gates=level(s,"turnstiles").gates,stewards=Math.ceil(att/100);
  return {bar,kiosk,shop,gates,stewards,total:bar+kiosk+shop+gates+stewards};
}
function available(s){return Math.round(s.ops.volunteers.count*(.55+s.ops.volunteers.morale*.003));}
function priceFactor(s){return {low:.88,normal:1,high:1.1}[s.ops.policies.bar];}
function volumeFactor(s){return {low:1.08,normal:1,high:.86}[s.ops.policies.bar];}
function upkeepFactor(s){return {patch:.6,normal:1,full:1.5}[s.ops.policies.upkeep];}
function decayFactor(s){return ({patch:1.8,normal:1,full:.45}[s.ops.policies.upkeep])*(hasStaff(s,"groundsman")?.6:1);}

// What a crowd of `att` brings in around the gate, with today's ground, people and prices.
// Used by the matchday itself and by every preview, so a preview is the same sum.
function takings(s,att){
  const need=needs(s,att),have=available(s),staffing=clamp(have/need.total,0,1);
  const bar=level(s,"bar"),kiosk=level(s,"kiosk"),shop=level(s,"shop");
  const barServe=Math.min(att,bar.serves*(worn(s,"bar")?.75:1))*staffing,kioskServe=Math.min(att,kiosk.serves*(worn(s,"kiosk")?.75:1))*staffing;
  const pf=priceFactor(s),vf=volumeFactor(s),mgr=hasStaff(s,"barManager")?1.1:1;
  const barTake=barServe*bar.spend*pf*vf*mgr*.55,kioskTake=kioskServe*kiosk.spend*.5,shopTake=att*shop.spend*staffing*.45;
  const lostBar=(att-barServe)*bar.spend*pf*vf*mgr*.55,lostKiosk=(att-kioskServe)*kiosk.spend*.5;
  const gates=level(s,"turnstiles").gates,queue=att>gates*260;
  const programme=att*.35,costs=att*.42+90,net=barTake+kioskTake+shopTake+programme-costs;
  const service=clamp((barServe+kioskServe)/(2*Math.max(1,att))*(queue?.9:1),0,1);
  return {att,need,have,staffing,bar,kiosk,shop,barServe,kioskServe,barTake,kioskTake,shopTake,lostBar,lostKiosk,lost:lostBar+lostKiosk,gates,queue,programme,costs,net,service};
}
// One home match: the engine settled the gate; this settles the rest of the day.
function matchday(s,record){
  const o=s.ops,c=own(s),f=c.fans.last;if(!f)return null;
  const att=f.attendance,line=(label,value,note)=>({label,value:round(value),note});
  const t=takings(s,att),{need,have,staffing,bar,kiosk,shop,barServe,kioskServe,barTake,kioskTake,shopTake,gates,queue,programme,costs}=t;
  const lines=[line("Gate (tickets, engine)",f.gate,att+" of "+f.capacity+" places"),line("Bar",barTake,round(barServe)+" served"),line("Food kiosk",kioskTake,round(kioskServe)+" served")];
  if(shop.spend)lines.push(line("Shop",shopTake));
  lines.push(line("Programmes",programme),line("Matchday costs",-costs,"referee, officials, cleaning, stock"));
  const net=t.net,lost=t.lost,service=t.service;
  c.finance.cash+=net;c.finance.income+=Math.max(0,net);
  o.month.service.push(service);o.season.matches++;o.season.attendance+=att;o.season.income+=net+f.gate;
  // Volunteers: overload wears them down, a well-staffed day lifts them.
  const load=need.total/Math.max(1,have),v=o.volunteers;
  if(load>1.05){v.morale=clamp(v.morale-(load-1)*9,0,100);v.overloaded++;}else{v.morale=clamp(v.morale+1.2,0,100);v.overloaded=0;}
  const opponent=s.clubs[f.opponent]?.name||"visitors",m=record.matches.find(x=>x.h===c.id);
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
    choices:[{key:"evening",label:"Volunteers' evening",impact:[{text:"−€600",good:false},{text:"Morale +15",good:true}]},{key:"barManager",label:"Hire a bar manager",impact:[{text:"−€330 a week",good:false},{text:"2 fewer bar jobs, +10% bar spend",good:true}]},{key:"carry",label:"Carry on",impact:[{text:"Morale −3",good:false},{text:"Tired volunteers leave",good:false}]}]});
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
  return {hours:round(hours),rentWeek:round(rentDay*7),rentDay,community,communityWeek:round(community),wear};
}
function upkeepDay(s){let u=0;for(const k of Object.keys(ASSETS))u+=ASSETS[k].levels[s.ops.assets[k].level].upkeep;return u*upkeepFactor(s)*(1-level(s,"solar").saving*.4);}
function eveningDay(s,dow){return level(s,"bar").evening*(1+s.ops.members.count/4000)*priceFactor(s)*volumeFactor(s)*(dow===5||dow===2?1.4:.8)/7*2;}
function wagesDay(s){return Object.keys(s.ops.staff).reduce((n,k)=>n+STAFF[k].wage/7,0);}
// The expected week between matches (the same sums as day(), without the dice).
function weekly(s){
  const o=s.ops,pu=pitchUse(s),hall=level(s,"hall");
  let evening=0;for(let d=0;d<7;d++)evening+=eveningDay(s,d);
  const bookings=hall.bookings?hall.bookings*hall.fee*(1+o.members.count/6000):0;
  const upkeep=upkeepDay(s)*7,wages=wagesDay(s)*7;
  return {rent:round(pu.rentWeek),hall:round(bookings),evening:round(evening),upkeep:round(upkeep),wages:round(wages),net:round(pu.rentWeek+bookings+evening-upkeep-wages),community:pu.communityWeek,hours:pu.hours};
}
// The days between matches: rentals, bookings, evenings, upkeep, wages, builds.
function day(s){
  const o=s.ops,c=own(s),w=o.week,pu=pitchUse(s),rent=pu.rentDay,community=pu.community,use=pu.wear;
  const hall=level(s,"hall"),booking=hall.bookings&&hash01(s.seed+":hall:"+o.day)<hall.bookings/7?hall.fee*(1+o.members.count/6000):0;
  const evening=eveningDay(s,o.day%7);
  for(const k of Object.keys(ASSETS)){const a=o.assets[k];a.condition=clamp(a.condition-(.028+(k==="pitch"?use:0))*decayFactor(s)*(k==="pitch"&&s.phase==="winter"?1.5:1),0,100);}
  const upkeep=upkeepDay(s),wages=wagesDay(s);
  const net=rent+booking+evening-upkeep-wages;
  c.finance.cash+=net;if(net>0)c.finance.income+=net;else c.finance.expenses-=net;
  w.days++;w.rent+=rent;w.hall+=booking;w.evening+=evening;w.upkeep+=upkeep;w.wages+=wages;
  o.season.income+=rent+booking+evening;o.season.costs+=upkeep+wages;
  o.month.community=(o.month.community||0)+community;
  // Volunteers and members change slowly, from what the club is doing.
  const v=o.volunteers,coordinator=hasStaff(s,"coordinator");
  v.acc+=(o.members.count/9000+community/80+(coordinator?.12:0))*(v.morale>45?1:.4)/7;
  if(v.morale<40)v.acc-=(40-v.morale)/300;
  if(v.acc>=1){v.count++;v.acc-=1;}if(v.acc<=-1){v.count=Math.max(4,v.count-1);v.acc+=1;if(o.firsts.lostVolunteer==null){o.firsts.lostVolunteer={day:o.day};news(s,{title:"A volunteer has stopped",text:"Morale "+round(v.morale)+"/100. When people are overworked, they leave.",kind:"volunteers"});}}
  v.morale=clamp(v.morale+(55-v.morale)*(coordinator?.012:.004),0,100);
  const fans=E.supporterOverview(c,s.year);
  o.members.acc+=((fans.attendance||400)/15000+community/60-(s.owner.confidence<35?.05:0))/7;
  if(o.members.acc>=1){const n=Math.floor(o.members.acc);o.members.count+=n;o.members.acc-=n;}
  if(o.members.acc<=-1){o.members.count--;o.members.acc+=1;}
  builds(s);grants(s);shares(s);
  if(o.day%7===6)weekClose(s);
  if(o.day>0&&o.day%28===0)judgement(s);
  events(s);
}
function weekClose(s){
  const o=s.ops,c=own(s);let paid=0;
  for(const L of o.loans){if(L.balance<=0)continue;const interest=L.balance*L.rate/52,principal=Math.min(L.balance,L.principal/(52*L.years));L.balance-=principal;paid+=interest+principal;}
  o.loans=o.loans.filter(L=>L.balance>0.5);
  c.finance.cash-=paid;c.finance.expenses+=paid;o.season.costs+=paid;o.week.loans=paid;
  const w=o.week;o.ledger.unshift({day:o.day,date:o.date,week:true,lines:[{label:"Pitch rental",value:round(w.rent)},{label:"Function room",value:round(w.hall)},{label:"Bar on weekday evenings",value:round(w.evening)},{label:"Upkeep of the ground",value:-round(w.upkeep)},{label:"Paid staff",value:-round(w.wages)},{label:"Loan repayments",value:-round(paid)}],net:round(w.rent+w.hall+w.evening-w.upkeep-w.wages-paid)});
  o.ledger=o.ledger.slice(0,40);
  o.week={days:0,rent:0,hall:0,evening:0,upkeep:0,wages:0,loans:0,builds:0};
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
  const d=clamp(parts.reduce((n,p)=>n+p[0],0),-5,5),chain=parts.filter(p=>p[1]).map(p=>(p[0]>0?"+":p[0]<0?"−":"·")+" "+p[1]);
  o.month={n:m.n+1,service:[],opened:[],reasons:[]};
  news(s,{title:"Members' view: "+(d>0?"more trust":d<0?"less trust":"unchanged")+" ("+(d>0?"+":"")+Math.round(d*10)/10+")",text:"What members said at the bar, online and at the members' forum this month.",chain,kind:"members"});
  const top=parts.filter(p=>p[1]&&p[0]).sort((a,b)=>Math.abs(b[0])-Math.abs(a[0])).slice(0,2).map(p=>p[1].charAt(0).toLowerCase()+p[1].slice(1));
  trustShift(s,Math.round(d*10)/10,"Members' month: "+(top.join("; ")||"nothing stood out"));
}

// ---------------------------------------------------------------- building
// A club can go straight to a higher level (grass to 3G) without building the steps between.
function quote(s,asset,to){
  const a=ASSETS[asset];if(!a)return null;const lv=s.ops.assets[asset].level,target=to??lv+1,next=a.levels[target];
  if(!next||target<=lv)return {asset,name:a.name,max:!a.levels[lv+1]};
  const active=s.ops.projects.find(p=>p.asset===asset);
  return {asset,name:next.name,level:target,cost:next.cost,days:next.days,grant:next.grant||0,active:!!active};
}
function options(s,asset){const a=ASSETS[asset],lv=s.ops.assets[asset].level;return a.levels.map((_,i)=>i).filter(i=>i>lv).map(i=>quote(s,asset,i));}
function refurbQuote(s,asset){const a=ASSETS[asset],lv=s.ops.assets[asset].level,cond=s.ops.assets[asset].condition;const base=(a.levels[lv].cost||a.levels[1]?.cost||6000)*.22;return {asset,name:a.name+" overhaul",cost:Math.max(800,round(base*(1-cond/120))),days:10,refurb:true};}
function startProject(s,{asset,refurb=false,funding="cash",level:to}){
  const o=s.ops,c=own(s);if(funding==="grant"&&to==null)to=ASSETS[asset]?.levels.findIndex(x=>x.grant);
  const q=refurb?refurbQuote(s,asset):quote(s,asset,to);
  if(!q||q.max)throw Error("Nothing further to build here");
  if(o.projects.some(p=>p.asset===asset))throw Error(ASSETS[asset].name+" already has work underway");
  const p={id:o.nextId++,asset,refurb,name:q.name,level:q.level,cost:q.cost,days:q.days,left:q.days,paid:0,funding,status:"building",started:o.day};
  if(funding==="loan"){const L=bankDecision(s,q.cost);if(!L.ok)throw Error(L.reason);o.loans.push({name:"Bank loan: "+q.name,principal:q.cost,balance:q.cost,rate:.075,years:8});c.finance.cash+=q.cost;c.finance.borrowed=(c.finance.borrowed||0)+q.cost;}
  if(funding==="grant"){
    if(!q.grant)throw Error("No grant scheme for this");
    p.status="awaiting-grant";o.grants.push({id:p.id,project:p.id,amount:q.grant,decision:o.day+28,status:"pending",name:"Football Foundation grant: "+q.name});
  }
  o.projects.push(p);
  tag(s,ASSETS[asset].tag,refurb?.5:1);
  news(s,{title:(funding==="grant"?"Grant application: ":"Started: ")+q.name,text:"€"+q.cost.toLocaleString("en-GB")+(funding==="grant"?" · the grant body decides in four weeks; the club pays the rest":" · "+q.days+" days")+(funding==="loan"?" · bank loan at 7.5% over 8 years":""),kind:"build"});
  return p;
}
function bankDecision(s,amount){
  const c=own(s),weekly=(c.finance.revenue||100000)/52,service=s.ops.loans.reduce((n,L)=>n+L.balance*L.rate/52+L.principal/(52*L.years),0)+amount*.075/52+amount/(52*8);
  if(service>weekly*.18)return {ok:false,reason:"The bank says no: repayments would take "+round(service/weekly*100)+"% of weekly income (their line is 18%)"};
  return {ok:true};
}
function builds(s){
  const o=s.ops,c=own(s);
  for(const p of o.projects){
    if(p.status==="awaiting-grant")continue;
    const daily=(p.cost-(p.grantAmount||0))/p.days,from=p.restricted||0;
    if(p.status==="paused"){if(c.finance.cash>daily*7){p.status="building";news(s,{title:"Work resumes: "+p.name,kind:"build"});}else continue;}
    let pay=daily;if(from>0){const r=Math.min(from,(p.grantAmount||0)/p.days);p.restricted-=r;}
    if(c.finance.cash<pay&&p.funding!=="loan"){p.status="paused";news(s,{title:"Work stopped: "+p.name,text:"The contractor downs tools until the club can pay.",chain:["cash €"+round(c.finance.cash).toLocaleString("en-GB"),"needs €"+round(pay)+" a day"],kind:"build",pause:true});continue;}
    c.finance.cash-=pay;c.finance.expenses+=pay;p.paid+=pay;p.left--;o.season.costs+=pay;
  }
  for(const p of o.projects.filter(p=>p.left<=0)){
    const a=o.assets[p.asset];if(!p.refurb)a.level=p.level;a.condition=100;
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
    const chance=(o.policies.pitch==="community"?.55:.1)+Math.min(.3,o.members.count/6000)+(o.month.community>30?.1:0);
    const yes=hash01(s.seed+":grant:"+g.id)<chance;
    g.status=yes?"approved":"refused";
    if(!p)continue;
    if(yes){p.status="building";p.grantAmount=g.amount;p.restricted=g.amount;tag(s,"community",1);
      news(s,{title:"Grant approved: €"+g.amount.toLocaleString("en-GB"),text:"Restricted money: it can only be spent on "+p.name+". Condition: community use of the pitch.",chain:["pitch policy: "+POLICIES.pitch.options[o.policies.pitch],"members "+o.members.count],kind:"grant",pause:true});}
    else{o.projects=o.projects.filter(x=>x!==p);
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
  // The engine's own stakeholder question, shown as someone addressing you.
  const ev=s.owner.event;
  if(ev?.status==="pending"&&!o.pending.some(p=>p.kind==="engine-event"&&p.data===ev.id)){
    const st=E.stakeholders(s).event;
    if(st)news(s,{title:st.title,text:"From the club's stakeholders.",kind:"engine-event",pause:true,expires:7,data:ev.id||st.title,choices:st.options.map(x=>({key:x.key,label:x.label||x.name||x.key,impact:Object.entries(x.effects||{}).map(([k,n])=>({text:({fans:"Supporters",staff:"Staff",board:"Members' trust"}[k]||k)+" "+(n>0?"+":"")+n,good:n>0})).concat(x.cost?[{text:"−€"+x.cost.toLocaleString("en-GB"),good:false}]:[])}))});
  }
  // The head of buildings has a proposal of their own.
  const prop=E.departmentStatus(s).infrastructure?.proposal;
  if(prop?.status==="ready"&&!o.pending.some(p=>p.kind==="proposal")&&o.lastProposal!==prop.name+prop.created){o.lastProposal=prop.name+prop.created;
    news(s,{title:"Head of buildings proposes: "+prop.name,text:"€"+round(prop.cost).toLocaleString("en-GB")+(prop.weeks?" · "+prop.weeks+" weeks":""),kind:"proposal",pause:false,expires:14,choices:[{key:"approve",label:"Approve",impact:[{text:"−€"+round(prop.cost).toLocaleString("en-GB"),good:false}]},{key:"decline",label:"Decline",impact:[{text:"Nothing is built",good:null}]}]});}
  for(const k of Object.keys(ASSETS)){const a=o.assets[k];if(a.condition<45&&!a.warned){a.warned=true;news(s,{title:ASSETS[k].name+" is worn",text:"Condition "+round(a.condition)+"/100: it now delivers less.",chain:["maintenance: "+POLICIES.upkeep.options[o.policies.upkeep]],kind:"wear"});}if(a.condition>=60)a.warned=false;}
}
function answer(s,id,key,automatic=false){
  const o=s.ops,p=o.pending.find(x=>x.id===id);if(!p)throw Error("Nothing to answer");
  if(!p.choices.some(x=>x.key===key))throw Error("Unknown answer");
  o.pending=o.pending.filter(x=>x!==p);p.answered={key,day:o.day,automatic};
  const c=own(s);
  if(p.kind==="volunteers"){
    if(key==="evening"){c.finance.cash-=600;c.finance.expenses+=600;o.volunteers.morale=clamp(o.volunteers.morale+15,0,100);tag(s,"community");news(s,{title:"Volunteers' evening",text:"Curry, a quiz, a thank-you speech. Morale "+round(o.volunteers.morale)+"/100.",kind:"volunteers"});}
    if(key==="barManager")hire(s,"barManager");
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
function shareTarget(s){const o=s.ops,n=(o.shareIssues||[]).filter(x=>x.year===s.year).length;return round(o.members.count*clamp(s.owner.confidence,5,100)/100*42/(1+n*1.5)/100)*100;}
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
function hire(s,role){const o=s.ops;if(!STAFF[role])throw Error("Unknown role");if(o.staff[role])throw Error("Already employed");o.staff[role]={since:o.day};tag(s,role==="barManager"?"commercial":"community",.5);news(s,{title:"Hired: "+STAFF[role].name,text:STAFF[role].does+" · €"+STAFF[role].wage+" a week",kind:"staff"});}
function fire(s,role){const o=s.ops;if(!o.staff[role])throw Error("Not employed");delete o.staff[role];news(s,{title:STAFF[role].name+" let go",kind:"staff"});}
function setPolicy(s,key,value){
  const o=s.ops;if(!POLICIES[key]?.options[value])throw Error("Unknown policy");if(o.policies[key]===value)return;
  const from=o.policies[key];o.policies[key]=value;
  const tags={pitch:{community:"community",rental:"commercial",firstteam:"football"},bar:{low:"community",normal:null,high:"commercial"},upkeep:{patch:"prudence",normal:null,full:"football"}}[key][value];
  if(tags)tag(s,tags,1);
  const effects={pitch:{community:"More youth and women's teams, more members and volunteers; little rental income; more wear on grass",rental:"Rental income; community teams have to go elsewhere",firstteam:"The pitch stays in top condition; little income or community use"},bar:{low:"More people buy, less margin; members like it",normal:"",high:"More per pint, fewer pints"},upkeep:{patch:"Cheaper now, the ground wears much faster",normal:"",full:"Costs more, the ground stays like new"}}[key][value];
  news(s,{title:POLICIES[key].label+": "+POLICIES[key].options[value],text:effects,chain:["was: "+POLICIES[key].options[from]],kind:"policy"});
  // The grant condition: a 3G pitch funded for the community must stay open to it.
  if(key==="pitch"&&value!=="community"&&o.grants.some(g=>g.status==="approved"))trustShift(s,-3,"The grant pitch is closed to the community");
}
function act(game,a){
  const s=game.world;if(s.owner.ended)throw Error("Tenure ended");if(!s.ops)init(game);
  let r=null;
  switch(a.type){
    case "build":r=startProject(s,a);break;
    case "facility":return startFacility(game,a.key);
    case "stand":r=E.buildEstate(s,a.kind,a.index||0,!!a.finance);tag(s,a.kind==="expand"?"football":"community",1);news(s,{title:"Started: "+E.estateQuote(s,own(s),a.kind,a.index||0)?.name,kind:"build"});break;
    case "policy":setPolicy(s,a.key,a.value);break;
    case "ticketing":E.decideTicketing(s,a.key);tag(s,a.key==="accessible"?"community":a.key==="premium"?"commercial":"prudence",1);news(s,{title:"Ticket prices: "+a.key,kind:"policy"});break;
    case "hire":hire(s,a.role);break;
    case "shares":r=shareIssue(s);break;
    case "thanks":thanks(s);break;
    case "fire":fire(s,a.role);break;
    case "answer":r=answer(s,a.id,a.key);break;
    default:throw Error("Unknown action "+a.type);
  }
  game.history.push({id:++game.sequence,type:"club",year:s.year,day:s.ops.day,action:JSON.parse(JSON.stringify(a))});
  return r;
}
function startFacility(game,key){
  const s=game.world,c=own(s);if(!FACILITIES[key])throw Error("Unknown facility");
  E.invest(s,key);tag(s,FACILITIES[key],1);
  const p=c.projects[c.projects.length-1];
  news(s,{title:"Started: "+E.PROJECTS[key].name,text:"€"+p.cost.toLocaleString("en-GB")+" · "+p.total+" weeks (engine facility: it changes the football)",kind:"build"});
  game.history.push({id:++game.sequence,type:"club",year:s.year,day:s.ops.day,action:{type:"facility",key}});
}

// ---------------------------------------------------------------- the clock
// One tick is one day. In the daily summer the engine steps every day; in the
// season it steps once a week, on the seventh day: that is matchday.
function tick(game){
  const s=game.world;if(!s.ops)init(game);const o=s.ops;
  if(s.owner.ended)return {ended:s.owner.ended};
  const before=o.nextId,records=[];let record=null;
  if(s.phase==="complete"){seasonEnd(game);return {season:true,pause:true,news:o.news.filter(n=>n.id>=before)};}
  const daily=E.dailySummerActive(s);
  if(daily){W.step(game,{check:false});record=game.history[game.history.length-1];o.date=E.calendarNow(s);}
  else{
    // Follow the engine's own calendar: step whenever its next date has come.
    // Winter and window steps take no calendar time, so a day can hold several.
    o.date=addDays(o.date,1);
    for(let n=0;n<4&&s.phase!=="complete"&&!s.owner.ended&&E.calendarDate(s.year,E.calendarTick(s)+1)<=o.date;n++){W.step(game,{check:false});records.push(game.history[game.history.length-1]);}
  }
  if(record)records.push(record);
  o.day++;
  for(const record of records){
    const c=own(s);
    for(const m of record.matches){if(m.h===c.id&&c.fans.last&&c.fans.last.week===s.week&&!daily)matchday(s,record);
      else if(m.a===c.id||daily){const opp=s.clubs[m.h===c.id?m.a:m.h]?.name||"";news(s,{title:(m.h===c.id?"Home":"Away")+": "+s.clubs[m.h]?.name+" "+m.hg+"–"+m.ag+" "+s.clubs[m.a]?.name,text:daily?"Pre-season friendly":"League",kind:"match"});}}
    for(const r of (record.clubReports||[]).slice(0,3))news(s,{title:typeof r==="string"?r:(r.text||r.message||JSON.stringify(r)),kind:"engine"});
  }
  day(s);
  const fresh=o.news.filter(n=>n.id>=before);
  return {record:records.length>0,matchday:fresh.some(n=>n.kind==="match"),pause:fresh.some(n=>n.pause),news:fresh,ended:s.owner.ended||null};
}
// The members' AGM: the chair stands for re-election every year. Turnout and the
// vote follow trust; a simple majority keeps you in office.
function reelection(s){
  const o=s.ops,t=s.owner.confidence,turnout=round(o.members.count*clamp(.18+Math.abs(t-50)/180,.15,.5)),yes=clamp(round(18+t*.8),0,100);
  const r={year:s.year,turnout,yes,elected:yes>=50};o.elections=o.elections||[];o.elections.unshift(r);
  if(!r.elected&&!s.owner.ended)E.endTenure(s,"Not re-elected at the AGM: "+yes+"% of "+turnout+" voting members");
  return r;
}
function seasonEnd(game){
  const s=game.world,o=s.ops,c=own(s),rank=E.ownerRank(s),vote=s.owner.lastVote,election=s.owner.ended?null:reelection(s);
  const sum={year:s.year,election,rank,league:s.leagues[c.league].name,attendance:o.season.matches?round(o.season.attendance/o.season.matches):0,cash:round(c.finance.cash),members:o.members.count,volunteers:o.volunteers.count,trust:round(s.owner.confidence),identity:identity(s).label,vote};
  o.seasons=(o.seasons||[]);o.seasons.unshift(sum);
  news(s,{title:"Season "+s.year+"/"+String(s.year+1).slice(2)+" over: #"+rank+" in the "+sum.league,text:"Average crowd "+sum.attendance+" · cash €"+sum.cash.toLocaleString("en-GB")+" · "+sum.members+" members · "+sum.identity,
    chain:vote?[election?"Re-election: "+election.yes+"% for, "+election.turnout+" members voted"+(election.elected?" (elected)":" (not elected)"):"","AGM: "+vote.result+(vote.against.length?" (against: "+vote.against.join(", ")+")":""),"fans "+vote.fans+" · staff "+vote.staff+" · board/members "+vote.board]:null,kind:"season",pause:true});
  if(s.owner.ended)return;
  W.rollover(game);
  o.season={income:0,costs:0,matches:0,attendance:0,startCash:c.finance.cash};o.date=E.calendarNow(s);o.dow=0;
  news(s,{title:"New season: "+s.leagues[own(s).league].name,text:s.owner.objective?.text||"",kind:"season"});
}


// ---------------------------------------------------------------- previews and advice
// A preview is the same arithmetic as the game, run on a temporary change and undone.
function crowd(s){const c=own(s),cur=(c.ticketing?.policy)||"balanced",o=E.ticketingOptions(s).find(x=>x.key===cur);return round(c.fans?.homeGames?c.fans.attendance/c.fans.homeGames:o?.crowd||500);}
function measure(s,A){const t=takings(s,A),w=weekly(s),mood=moodParts(s,t.service,28*pitchUse(s).community).reduce((n,p)=>n+p[0],0);
  return {match:t.net,served:t.barServe+t.kioskServe,need:t.need.total,have:t.have,lost:t.lost,queue:t.queue,income:w.rent+w.hall+w.evening,upkeep:w.upkeep,wages:w.wages,community:w.community,hours:w.hours,mood};}
function trial(s,change,fn){
  const o=s.ops,keep=JSON.stringify({assets:o.assets,policies:o.policies,staff:o.staff,volunteers:o.volunteers});
  try{change(o);return fn();}finally{const k=JSON.parse(keep);o.assets=k.assets;o.policies=k.policies;o.staff=k.staff;o.volunteers=k.volunteers;}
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
  else if(opt.type==="hire"){r=chipsFrom(base,trial(s,x=>{x.staff[opt.role]={since:0};},()=>measure(s,A)),A);
    if(opt.role==="coordinator")r.chips.push({text:"About 6 more volunteers a season; morale recovers faster",good:true});
    if(opt.role==="groundsman")r.chips.push({text:"Ground and pitch wear 40% slower",good:true});}
  else if(opt.type==="fire"){r=chipsFrom(base,trial(s,x=>{delete x.staff[opt.role];},()=>measure(s,A)),A);}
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
  return out.slice(0,4);
}
function nextMatch(s){
  const c=own(s),L=c.league,round_=s.playedRounds?.[L]||0,sch=s.schedules?.[L]?.[round_];if(!sch)return null;
  const pair=sch.find(p=>p[0]===c.id||p[1]===c.id);if(!pair)return null;
  const home=pair[0]===c.id,opp=s.clubs[home?pair[1]:pair[0]],date=E.calendarDate(s.year,E.calendarTick(s)+1);
  const days=Math.max(0,Math.round((new Date(date+"T12:00:00Z")-new Date(s.ops.date+"T12:00:00Z"))/864e5));
  const row=E.sortedTable(s,L),pos=row.findIndex(r=>r.id===opp.id)+1;
  return {home,opponent:opp.name,date,days,oppRank:pos,friendly:E.dailySummerActive(s)};
}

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
  const stands=est.stands.map((x,i)=>({...x,index:i,renovate:E.estateQuote(s,c,"renovate",i),expand:E.estateQuote(s,c,"expand",i),roofQuote:x.roof?null:E.estateQuote(s,c,"roof",i),project:(c.projects||[]).find(p=>p.estateKind&&p.stand===i)||null}));
  return {date:o.date,day:o.day,phase:s.phase,year:s.year,week:s.week,club:c.name,league:l.name,tier:c.tier,rank,size:table.length,
    table:table.map((r,i)=>({pos:i+1,name:s.clubs[r.id].name,p:r.p,pts:r.pts,gd:r.gf-r.ga,me:r.id===c.id})),
    trust:round(s.owner.confidence),objective:s.owner.objective?.text||"",stakeholders:{fans:st.fans,staff:st.staff,board:st.board},lastVote:s.owner.lastVote||null,warned:s.owner.agmWarned||null,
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
return {preview:(g,opt)=>preview(g.world,opt),advice:g=>advice(g.world),version,ASSETS,FACILITIES,POLICIES,STAFF,IDENTITY,init,newGame,tick,act,startFacility,answer:(game,id,key)=>act(game,{type:"answer",id,key}),view,money:g=>money(g.world),identity:g=>identity(g.world),needs:(g,att)=>needs(g.world,att),bankDecision:(g,n)=>bankDecision(g.world,n),quote:(g,k,to)=>quote(g.world,k,to)};
});
