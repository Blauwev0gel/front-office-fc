/* One simulation, one career. This layer records the football world's actual outcomes. */
(function(root,factory){if(typeof module==="object"&&module.exports)module.exports=factory(require("../engine/world.cjs"),require("../engine/engine.js"));else root.Chronicle=factory(root.FrontOfficeWorld,root.FootballSim)})(globalThis,function(W,E){
"use strict";
const clean=x=>JSON.parse(JSON.stringify(x)), own=g=>g.world.clubs[g.world.owner.club], today=g=>E.calendarNow(g.world);
function add(c,e){if(c.events.some(x=>x.id===e.id))return;c.events.unshift({...e,read:false});}
function record(c){const g=c.game,s=g.world,club=own(g),h=g.history.at(-1),date=today(g),old=new Set(c.events.map(x=>x.id));const name=id=>s.clubs[id]?.name||"Unattached";
 for(const t of s.transferLog.filter(t=>t.to===club.id||t.from===club.id&&!t.free)){
  const id=["transfer",t.year,t.date||t.week,t.id,t.from,t.to,t.fee].join(":");if(old.has(id))continue;
  const incoming=t.to===club.id,p=incoming?club.players.find(p=>p.id===t.id):null;
  add(c,{id,date:t.date||date,kind:"transfer",major:true,title:incoming?club.name+" sign "+t.player:t.player+" leaves "+club.name,person:t.player,player:t.id,from:t.free?"Free agent":name(t.from),to:name(t.to),fee:t.fee,wage:t.wage,age:t.age,pos:p?.pos||null,incoming,source:"Transfer register",body:incoming?"The transfer is completed. "+t.player+" is registered with the club.":"The transfer is completed. "+t.player+" is no longer registered with the club."});
 }
 if(h){
 for(const [i,m] of (h.matches||[]).entries()){const id="match:"+h.id+":"+i;if(old.has(id))continue;const home=m.h===club.id,d=home?m.hg-m.ag:m.ag-m.hg;const goals=(m.events||[]).filter(e=>e.type==="goal").map(e=>({minute:e.minute,player:e.player||"Goal",side:e.club===m.h?"home":"away"}));add(c,{id,date:m.date||h.date||date,kind:"match",major:true,title:name(m.h)+" "+m.hg+" – "+m.ag+" "+name(m.a),home:name(m.h),away:name(m.a),hg:m.hg,ag:m.ag,result:d>0?"W":d===0?"D":"L",friendly:!!m.friendly,goals,attendance:m.attendance||null,gate:home?m.gate||null:null,stats:m.matchStats?{home:m.matchStats.home,away:m.matchStats.away}:null,source:"Match report",body:m.friendly?"Pre-season friendly · full time":"League match · full time"});}
 for(const [i,r] of (h.clubReports||[]).entries()){
  const t=r.text||"";if(/Recruitment signed|Recruitment sold|Signed free agent|Head coach: friendly/.test(t))continue;
  const kind=/Scouting report|Scouting assessment/.test(t)?"scout":/TD opened talks|TD: .*terms|TD: .*available|negotiat|talks|withdraw|rejected|collapsed/i.test(t)?"talk":/academy|youth|graduate/i.test(t)?"academy":/sponsor|ticket/i.test(t)?"commercial":/construction|stadium|infrastructure|facility|completed/i.test(t)?"ground":/finance|cash|budget/i.test(t)?"finance":"club";
  const important=/Scouting report|Scouting assessment|TD opened talks|terms rejected|talks.*closed|talks.*failed|withdraw|collapsed|academy specialist appointed|appointed|joins|promot|injur|contract.*renew|new sponsor|completed|finished|finance cannot/i.test(t);
  if(!important)continue;
  add(c,{id:"report:"+h.id+":"+i,date:r.date||h.date||date,kind,major:false,title:t,body:"Recorded club activity",source:"Club report"});
 }
 if(h.vote)add(c,{id:"vote:"+h.id,date,kind:"club",major:true,title:"The members have voted",body:h.vote.result||"Season-end decision",source:"Annual meeting"});
 }
 for(const x of c.events){if(x.kind==="transfer")x.major=true;}
}
function policy(c,values={}){const v=W.president(c.game,{live:true}),d=v.board.draft;const choices=Object.fromEntries(v.football.rows.map(r=>[r.pos,r.options.some(x=>x.key===r.active?.route)?r.active.route:r.recommended]));const p={...d,...values};if(!v.board.active)p.football=choices;W.apply(c.game,{type:"board-agreement",plan:p});record(c);}
function start(data,id,seed=17){const g=W.start(data,id,seed,{calendar:true,daily:true}),c={version:1,game:g,events:[],follow:[],startCash:own(g).finance.cash};let inherited=false;try{policy(c);inherited=true;}catch(e){c.openingIssue=e.message;}add(c,{id:"welcome:"+id,date:today(g),kind:"club",major:false,title:"A new chapter at "+own(g).name,body:inherited?"The football staff are operating under the opening financial mandate. It is yours to change.":"Football staff are in place; the financial mandate needs your attention.",source:"Chairman's office"});return c;}
function load(s){const c=JSON.parse(s);if(c.version!==1||!Array.isArray(c.events))throw Error("Invalid career");W.validate(c.game);return c;}
function advance(c,mode="event"){const g=c.game;let n=0;const max=g.world.phase==="summer"?(mode==="day"?1:7):1;const previous=new Set(c.events.map(x=>x.id));while(n<max&&!g.world.owner.ended&&g.world.phase!=="complete"){W.step(g,{check:false});record(c);n++;if(c.events.some(x=>x.major&&!previous.has(x.id)))break;if(g.world.phase!=="summer")break;}W.validate(g);return n;}
function act(c,a){if(a.type==="policy"){policy(c,a.values);return;}if(a.type==="read"){const e=c.events.find(e=>e.id===a.id);if(e)e.read=true;return;}if(a.type==="read-all"){c.events.forEach(e=>e.read=true);return;}if(a.type==="rollover"){W.rollover(c.game);try{policy(c);}catch(e){c.openingIssue=e.message;}record(c);return;}W.apply(c.game,a);record(c);}
function view(c){const g=c.game,s=g.world,club=own(g),v=W.president(g,{live:true});v.events=clean(c.events);v.startCash=c.startCash;v.openingIssue=c.openingIssue||null;v.ticketOptions=E.ticketingOptions(s);v.people=E.staff(club).map(p=>({id:p.id,name:p.name,role:p.role,philosophy:p.philosophy||p.style||null,wage:p.wage??null,employment:p.employment||null}));v.finance=E.financeForecast(s);v.ground=E.estateSummary(club);return v;}
return {start,load,advance,act,view,record,policy,clubs:W.clubs,market:(c,r)=>W.market(c.game,r,{live:true})};
});