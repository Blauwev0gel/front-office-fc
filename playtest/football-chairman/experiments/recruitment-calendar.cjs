/* Isolated research experiment. Not imported by the live game.
 * node playtest/football-chairman/experiments/recruitment-calendar.cjs
 */
"use strict";
const mean=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0,copy=x=>JSON.parse(JSON.stringify(x));
const ids=Array.from({length:12},(_,i)=>"c"+i),candidates=["c1p3","c2p3","c3p3"];
const profiles=[[30,80],[80,30],[55,55]];
function buildLab(source,context){
 // Only the controlled club's own known players are considered for CB role selection.
 const anchor='const H=side(h,a),A=side(a,h),detailed=';
 if(source.split(anchor).length!==2)throw Error("Missing match anchor");
 const line='const xi=lineup(c),eligible=c.players.filter(p=>p.injury<=0&&p.ban<=0),ids=new Set(xi.map(p=>p.id));';
 if(source.split(line).length!==2)throw Error("Missing lineup anchor");
 source=source.replace(line, 'const xi=lineup(c),eligible=c.players.filter(p=>p.injury<=0&&p.ban<=0);if(c.labManagerNeed!=null){const w=c.labManagerNeed,score=p=>p.rating+(p.fitness-100)*.13+.22*(w*((p.skills?.passing??p.rating)-p.rating)+(1-w)*((p.skills?.pace??p.rating)-p.rating));const chosen=eligible.filter(p=>p.pos==="DF").sort((a,b)=>score(b)-score(a)||a.id.localeCompare(b.id)).slice(0,2);const slots=xi.map((p,i)=>p.pos==="DF"?i:-1).filter(i=>i>=0);if(slots.length>=2&&chosen.length===2){const others=xi.filter(p=>p.pos==="DF"&&!chosen.includes(p));for(let i=0;i<slots.length;i++)xi[slots[i]]=[...chosen,...others][i]||eligible.find(p=>p.pos==="DF"&&!xi.includes(p)&&!chosen.includes(p));}}const ids=new Set(xi.map(p=>p.id));');
 source=source.replace("const api={","const api={labRecover:recover,");
 return context.experiment(source);
}
function setup(E,seed,style){
 const l={id:"ENG-X",name:"Calendar league",country:"ENG",tier:7,size:ids.length,clubs:ids};
 const clubs=ids.map((id,i)=>({id,name:"Club "+id,league:l.id,country:"ENG",tier:7,rating:50,capacity:1800,players:Array.from({length:22},(_,j)=>({id:id+"p"+j,name:id+"p"+j,age:25,pos:j<3?"GK":j<10?"DF":j<17?"MF":"FW",rating:j===3?55:j===4?54:50,value:5000,wage:30,contractEnd:2029,real:false}))}));
 const s=E.create({meta:{clubCount:ids.length},clubs,leagues:[l]},2026);E.takeClub(s,"c0");s.rng=seed>>>0;s.phase="league";const own=s.clubs.c0;
 for(const c of Object.values(s.clubs)){c.reputation=62;c.finance.cash=1000000;c.finance.revenue=1000000;c.coach.style=c===own?style:(style==="results"?"youth":"results");for(const p of c.players){if(p.pos==="FW"||p.pos==="MF")p.skills.pace=style==="results"?45:80;if(p.pos==="DF")Object.assign(p.skills,{pace:55,passing:55,defending:55,physical:55,stamina:55});}}
 // Known roster fixture: c0's current pair balanced; three equal-rated external candidates.
 for(let i=0;i<candidates.length;i++){const p=s.clubs[ids[i+1]].players.find(p=>p.id===candidates[i]);[p.skills.pace,p.skills.passing]=profiles[i];p.value=5000;p.wage=30;}
 // Reserve and pricing use real engine checks; this is not financial balancing.
 return s;
}
function evidence(actions,id,club){const out={build:{n:0,ok:0,loss:0},recovery:{n:0,ok:0,loss:0}};for(const a of actions){if((id&&a.player!==id)||(club&&a.club!==club))continue;const r=out[a.kind];r.n++;r.ok+=+a.success;if(!a.success&&a.shotClub&&a.shotClub!==a.club)r.loss+=a.xg;}return out;}
function assessment(e){return Object.fromEntries(Object.entries(e).map(([k,x])=>[k,{...x,estimate:x.n>=4?(x.ok+2)/(x.n+4):null}]));}
function needFrom(actions){const r=evidence(actions,null,"c0"),n=r.build.n+r.recovery.n;if(n<12)return null;const failed=r.build.n-r.build.ok+r.recovery.n-r.recovery.ok;if(failed<4)return null;return {weight:r.build.n/n,kind:r.build.n-r.build.ok>=r.recovery.n-r.recovery.ok?"build":"recovery",evidence:r};}
function score(r,w){return r.build.estimate==null||r.recovery.estimate==null?null:w*r.build.estimate+(1-w)*r.recovery.estimate;}
function career(E,seed,style,mandate){
 const s=setup(E,seed,style),own=s.clubs.c0,rounds=s.schedules["ENG-X"],d={brief:null,reports:Object.fromEntries(candidates.map(id=>[id,{matches:[],actions:[]}])),history:[],reviews:[],transfers:[],decisions:[],blocked:[],scoutVisits:0,maxVisits:0,team:[],lastReview:0};
 const beforeCash=own.finance.cash;let before=null,after=null,plan=null,observedAtWindow=null,chosen=null,baseline=null,roundCount=0,used=new Set(),windowEvidence=null;
 function history(type,data={}){d.history.push({week:s.week,type,...data});}
 function review(team){const n=needFrom(team);if(!n)return;if(!d.brief){d.brief={id:"CB-"+s.week,created:s.week,status:"scouting",...n};history("manager_need",{kind:n.kind,weight:n.weight});}else if(d.brief.status==="scouting"){Object.assign(d.brief,n);}own.labManagerNeed=n.weight;}
 for(let i=0;i<rounds.length;i++){
  s.week=i+1;E.labRecover(s);s.phase="league";let visits=0;
  // Two scout visits per week, scheduled before games, targeting least-observed players.
  const watch=d.brief?candidates.filter(id=>!used.has(id)).slice().sort((a,b)=>d.reports[a].matches.length-d.reports[b].matches.length||a.localeCompare(b)).slice(0,2):[];
  const games=rounds[i].map(([h,a])=>E.labMatch(s,h,a,"ENG-X"));
  const match=games.find(m=>m.h==="c0"||m.a==="c0");if(!match)throw Error("Missing owner fixture");
  d.team.push(...match.labActions.filter(a=>a.club==="c0"));
  for(const id of watch){const f=E.allPlayers(s).find(x=>x.p.id===id);if(!f)continue;const m=games.find(m=>m.h===f.c.id||m.a===f.c.id);if(!m)continue;const r=d.reports[id];r.matches.push({week:s.week,club:f.c.id});r.actions.push(...m.labActions.filter(a=>a.player===id));visits++;d.scoutVisits++;}
  if(visits>2)throw Error("Scout capacity exceeded");d.maxVisits=Math.max(d.maxVisits,visits);roundCount++;
  if(i===3||i===7)review(d.team);
  if(i===10){before=evidence(d.team,null,"c0");review(d.team);if(d.brief){const b=d.brief,w=b.weight;baseline=score(assessment(before),w);plan={kind:b.kind,weight:w,baseline};
    const ranks=candidates.filter(id=>!used.has(id)).map(id=>{const report=assessment(evidence(d.reports[id].actions,id)),v=score(report,w);return {id,report,score:v,matches:d.reports[id].matches.length};}).filter(r=>r.score!=null).sort((a,b)=>b.score-a.score);
    observedAtWindow=ranks;windowEvidence=candidates.map(id=>{const actions=d.reports[id].actions,report=assessment(evidence(actions,id)),relevant=actions.filter(a=>a.kind===b.kind),comparable=relevant.filter(a=>b.kind==="build"?a.pressure>=.65:a.exposure>=.8);return {id,matches:d.reports[id].matches.length,build:report.build.n,recovery:report.recovery.n,relevant:relevant.length,comparable:comparable.length,score:score(report,w)};});
    const target=ranks.find(r=>r.score>=baseline+.025);
    if(!target){b.status="unresolved";history("no_evidence_or_upgrade");}
    else{chosen=target.id;s.phase="winter";const q=E.quote(s,target.id);const cap=mandate==="limited"?1000:100000;const allow=mandate!=="reject";
      if(!q?.available){b.status="blocked";d.blocked.push("unavailable");}
      else if(q.asking>cap){b.status="blocked";d.blocked.push("fee mandate");history("exception",{id:target.id,fee:q.asking,cap});}
      else if(!allow){b.status="blocked";d.decisions.push({id:target.id,decision:"reject",fee:q.asking});}
      else try{const pre=own.finance.cash,t=E.buyPlayer(s,target.id,q.asking);if(own.finance.cash!==pre-t.fee||!own.players.some(p=>p.id===target.id))throw Error("Transfer reconciliation");d.transfers.push(t);used.add(target.id);b.status="review";b.signed=target.id;b.report=target.report;history("signed",{id:target.id,fee:t.fee});}catch(err){b.status="blocked";d.blocked.push(String(err.message));}
      s.phase="league";
    }
   }}
  if(i===15||i===21){const window=d.team.filter(()=>true);const post=window.slice(d.lastReview||0);if(i===15){d.lastReview=window.length;continue;}after=evidence(d.team.slice(d.preCount||0),null,"c0");if(d.brief){const a=assessment(after),v=score(a,d.brief.weight);d.reviews.push({id:d.brief.id,baseline,after:v,status:v!=null&&v>=baseline+.025?"improved":"not demonstrated",signed:d.brief.signed||null});const n=needFrom(post);if(n&&(!d.brief.signed||v==null||v<baseline+.025)){const old=d.brief;d.brief={id:"CB-"+s.week,created:s.week,status:"scouting",...n};history("need_reopened",{previous:old.id,kind:n.kind});}else d.brief.status="reviewed";}}
  if(i===10)d.preCount=d.team.length;
 }
 if(!E.integrity(s).ok)throw Error("World integrity");
 return {seed,style,mandate,roundCount,plan,observedAtWindow,windowEvidence,chosen,transfer:d.transfers[0]||null,review:d.reviews[0]||null,reopened:d.history.some(x=>x.type==="need_reopened"),blocked:d.blocked,decisions:d.decisions,scoutVisits:d.scoutVisits,maxVisits:d.maxVisits,beforeCash,afterCash:own.finance.cash,after,history:d.history,reportVisits:Object.fromEntries(Object.entries(d.reports).map(([id,r])=>[id,r.matches.length])),signedStarts:d.transfers.length?s.results.filter(m=>m.week>11&&(m.h==="c0"||m.a==="c0")).filter(m=>m.matchStats[m.h==="c0"?"home":"away"].lineup?.some(p=>p.id===d.transfers[0].id)).length:0};
}
function run(E,n=24,offset=0){
 const rows=[];for(const style of ["results","youth"])for(let i=0;i<n;i++){const seed=(987654321+Math.imul(i+1+offset,1597334677))>>>0;for(const mandate of ["delegate","limited","reject"])rows.push(career(E,seed,style,mandate));}
 const summary=[];for(const style of ["results","youth"])for(const mandate of ["delegate","limited","reject"]){const a=rows.filter(r=>r.style===style&&r.mandate===mandate),signed=a.filter(r=>r.transfer),picks=Object.fromEntries(candidates.map(id=>[id,a.filter(r=>r.chosen===id).length]));summary.push({style,mandate,n:a.length,briefs:a.filter(r=>r.plan).length,picks,signed:signed.length,blocked:a.filter(r=>r.blocked.length||r.decisions.length).length,noRecommendation:a.filter(r=>!r.chosen).length,reopened:a.filter(r=>r.reopened).length,improved:signed.filter(r=>r.review?.status==="improved").length,meanReviewDelta:mean(signed.filter(r=>r.review?.after!=null).map(r=>r.review.after-r.review.baseline)),meanStarts:mean(signed.map(r=>r.signedStarts)),meanVisits:mean(a.map(r=>r.scoutVisits)),maxVisits:Math.max(...a.map(r=>r.maxVisits)),meanComparableByCandidate:Object.fromEntries(candidates.map(id=>[id,mean(a.map(r=>r.windowEvidence?.find(e=>e.id===id)?.comparable||0))])),noRecommendationReasons:{insufficient:a.filter(r=>!r.chosen&&!r.observedAtWindow?.length).length,noEstimatedUpgrade:a.filter(r=>!r.chosen&&r.observedAtWindow?.length).length}});}
 const pairs=rows.filter(r=>r.mandate==="delegate"&&r.transfer&&r.review?.after!=null).map(r=>{const x=rows.find(x=>x.style===r.style&&x.seed===r.seed&&x.mandate==="reject");return {style:r.style,d:r.review.after-(x.review?.after??r.review.after),id:r.transfer.id};});
 return {offset,careers:rows.length,matches:rows.reduce((a,r)=>a+r.roundCount*6,0),summary,paired:Object.fromEntries(["results","youth"].map(style=>{const a=pairs.filter(p=>p.style===style);return [style,{n:a.length,meanDelta:mean(a.map(p=>p.d)),positive:a.filter(p=>p.d>0).length}]})),examples:{success:rows.find(r=>r.transfer&&r.review?.status==="improved"),failure:rows.find(r=>r.transfer&&r.review?.status==="not demonstrated"),blocked:rows.find(r=>r.blocked.length),unresolved:rows.find(r=>!r.chosen)}};
}
module.exports={buildLab,career,run};
if(require.main===module){const fs=require("node:fs"),path=require("node:path"),base=path.join(__dirname,".."),build=require(path.join(base,"build-engine.cjs")),source=build(fs.readFileSync(path.join(base,"../football-simulator/engine.js"),"utf8"));console.log(JSON.stringify(run(buildLab(source,require("./defender-context.cjs")),Number(process.argv[2])||24,Number(process.argv[3])||0),null,2));}
