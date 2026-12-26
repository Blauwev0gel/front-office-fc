"use strict";
// The boundary the game talks to. The engine (engine.js) stays unchanged; this file
// only reads its state, calls its exported actions and records what happened.
// Works in Node (require) and in a browser or worker (after engine.js has loaded).
(function(root,factory){
  if(typeof module==="object"&&module.exports)module.exports=factory(require("./engine.js"));
  else root.FrontOfficeWorld=factory(root.FootballSim);
})(typeof globalThis==="object"?globalThis:this,function(E){
const clone = value => JSON.parse(JSON.stringify(value));
const roles = ["technical","infrastructure","finance","commercial"];
const schema = 1;

// ---------------------------------------------------------------- lifecycle
function start(data, clubId, seed=17, {calendar=false,daily=false}={}) {
  const world = E.create(data,seed);
  if(calendar||daily)world.calendarMode=true;if(daily)world.dailySummer=true;
  E.takeClub(world,clubId);
  if(calendar||daily)E.prepareSummer(world);
  for (const role of roles) E.setDepartmentAuthority(world,role,"delegate");
  return {schema, world, sequence:0, history:[]};
}
function validate(game) {
  if(game?.schema!==schema || !Number.isInteger(game.sequence) || !Array.isArray(game.history) || !game.world?.owner) throw Error("Invalid Front Office save");
  const result=E.integrity(game.world);
  if(!result.ok) throw Error(result.issues.join("; "));
  return game;
}
function load(serialized){return validate(JSON.parse(serialized));}
function prependDiff(oldRows,newRows) {
  // Logs are newest-first, bounded by upstream. Match the overlapping suffix.
  for(let n=0;n<=newRows.length;n++){
    const overlap=newRows.slice(n);
    if(overlap.length && JSON.stringify(overlap)===JSON.stringify(oldRows.slice(0,overlap.length))) return newRows.slice(0,n);
  }
  return newRows.slice();
}
// In place: the browser keeps one live game and cannot afford a full copy each week.
function step(game,{check=true}={}) {
  if(check)validate(game);
  if(game.world.owner.ended)throw Error("Tenure ended");
  if(game.world.phase==="complete")throw Error("Season finished; use newSeason");
  const s=game.world, c=s.clubs[s.owner.club], beforeCash=c.finance.cash,
    beforeLog=clone(s.owner.log||[]), beforeMood=clone(s.owner.moodLog||[]);
  const result=E.step(s);
  const matches=(result.type==="week"||result.type==="complete"||result.type==="preseason")?(s.lastRound||[]).filter(m=>m.h===c.id||m.a===c.id).map(m=>clone(m)):[];
  const record={id:++game.sequence,type:result.type,year:s.year,week:s.week,phase:s.phase,date:E.calendarNow(s),result:clone(result),matches,
    cash:{before:beforeCash,after:c.finance.cash,delta:c.finance.cash-beforeCash},
    clubReports:prependDiff(beforeLog,s.owner.log||[]),stakeholderReports:prependDiff(beforeMood,s.owner.moodLog||[]),
    vote:result.type==="complete"?clone(s.owner.lastVote||null):null};
  game.history.push(record);
  if(check)validate(game);
  return game;
}
function advance(game){validate(game);return step(clone(game));}
function rollover(game){
  validate(game);
  if(game.world.owner.ended||game.world.phase!=="complete")throw Error("Cannot start next season");
  E.nextSeason(game.world);
  if(game.world.calendarMode)E.prepareSummer(game.world);
  game.history.push({id:++game.sequence,type:"new-season",year:game.world.year,week:game.world.week});
  return validate(game);
}
function newSeason(game){validate(game);return rollover(clone(game));}

// ---------------------------------------------------------------- decisions
// Every decision goes through an exported engine action and is recorded.
function apply(game,action){
  validate(game);
  const s=game.world;if(s.owner.ended)throw Error("Tenure ended");
  const a=action||{},beforeLog=clone(s.owner.log||[]);
  switch(a.type){
    case "infrastructure": E.decideInfrastructure(s,a.decision);break;
    case "commercial": E.decideCommercial(s,a.decision);break;
    case "ticketing": E.decideTicketing(s,a.key);break;
    case "finance": E.decideFinance(s,a.decision);break;
    case "recruitment": E.decideRecruitment(s,a.decision,a.id);break;
    case "loan": E.decideLoan(s,a.id,a.decision);break;
    case "meeting": E.decideSportingMeeting(s,a.choice);break;
    case "review": E.decideSportingReview(s,a.role,"retain");break;
    case "renew": E.renewContract(s,a.id);break;
    case "decline": E.declineContract(s,a.id);break;
    case "event": E.decideEvent(s,a.key);break;
    case "authority": if(a.role==="technical"&&s.owner.boardMandate)throw Error("Use the board agreement");E.setDepartmentAuthority(s,a.role,a.authority);break;
    case "appoint": E.appointDepartmentLeader(s,a.role,a.id);break;
    case "coach": E.hireCoach(s,a.id);break;
    case "board-agreement": E.boardAgreement(s,a.plan||{});break;
    case "football-plan": E.footballPlanAction(s,a.choices||{});break;
    case "direction": if(s.owner.boardMandate)throw Error("Use the board agreement");E.setRecruitmentPolicy(s,a.policy);break;
    case "sporting-review": E.requestSportingReview(s,a.pos);break;
    case "development-review": E.developmentReview(s,a.id);break;
    case "academy-policy": E.academyPolicy(s,a.focus);break;
    case "academy-specialist": E.academySpecialist(s);break;
    case "follow-player": {const f=s.owner.followedPlayers||(s.owner.followedPlayers=[]);const exists=Object.values(s.clubs).some(c=>c.academyProgramme?.players.some(p=>p.id===a.id))||E.allPlayers(s).some(x=>x.p.id===a.id)||(s.freeAgents||[]).some(p=>p.id===a.id)||f.includes(a.id);if(!exists)throw Error("Unknown player");s.owner.followedPlayers=f.includes(a.id)?f.filter(id=>id!==a.id):[...f,a.id];break;}
    case "strategy": E.setClubStrategy(s,a.key);break;
    case "ambition": E.setAmbition(s,a.key);break;
    case "agm": E.approveAGM(s,a.options||{});break;
    default: throw Error("Unknown decision "+a.type);
  }
  game.history.push({id:++game.sequence,type:"decision",year:s.year,week:s.week,phase:s.phase,action:clone(a),clubReports:prependDiff(beforeLog,s.owner.log||[])});
  return validate(game);
}
function decide(game,action){validate(game);return apply(clone(game),action);}
function setRecruitmentDirection(game,policy){
  validate(game);
  if(!Object.hasOwn(E.RECRUITMENT_POLICIES,policy))throw Error("Invalid recruitment direction");
  if(game.world.owner.ended)throw Error("Tenure ended");
  if((game.world.owner.recruitmentPolicy||"balanced")===policy)return clone(game);
  const next=clone(game);
  const previous=next.world.owner.recruitmentPolicy||"balanced";
  E.setRecruitmentPolicy(next.world,policy);
  next.history.push({id:++next.sequence,type:"mandate",year:next.world.year,week:next.world.week,previous,policy});
  return validate(next);
}

// ---------------------------------------------------------------- reading
// Engine read methods sometimes initialise state. view() and president() read a copy
// unless the caller owns a live game it is allowed to change (the browser worker).
function view(game) {
  const s=clone(game.world), c=s.clubs[s.owner.club], l=s.leagues[c.league];
  const groups=E.stakeholders(s), departments=E.departmentStatus(s);
  return {year:s.year,week:s.week,phase:s.phase,club:{id:c.id,name:c.name,cash:c.finance.cash,league:l.name,rank:E.ownerRank(s),capacity:c.capacity},
    table:E.sortedTable(s,c.league).map(row=>({...row,name:s.clubs[row.id].name})),
    forecast:E.clubBudget(s), policy:s.owner.recruitmentPolicy||"balanced",
    groups:{fans:groups.fans,staff:groups.staff,board:groups.board,lastVote:groups.lastVote},
    staff:roles.map(role=>({role,name:departments[role].person?.name,authority:departments[role].authority})),
    ended:s.owner.ended||null,last:clone(game.history.at(-1)||null)};
}

const euro=v=>{const n=Math.round(v||0),a=Math.abs(n);return (n<0?"−":"")+"€"+(a>=1e6?(a/1e6).toFixed(1)+"m":a>=1e4?Math.round(a/1e3)+"k":a.toLocaleString("en-GB"));};
const word=q=>q==null?"unknown":q<40?"weak":q<55?"modest":q<70?"capable":q<85?"strong":"outstanding";
// The vision forbids showing counters: confidence figures in engine text are removed.
const tidy=t=>String(t).replace(/\s*Confidence -?\d+\/100\.?/g,"").replace(/\s*\(\d+\/100\)/g,"").trim();
const POS={GK:"Goalkeeper",DF:"Defence",MF:"Midfield",FW:"Attack"};
function department(text){
  const t=String(text);
  if(/Scouting report|assigned to|Report due/.test(t))return "scouting";
  if(/Academy graduate|development plan|Coach development|returned from|TD loan|loan/i.test(t))return "youth";
  if(/\(TD\)|Recruitment|TD |contract|Sporting|signed|squad/i.test(t))return "technical";
  if(/Infrastructure|completed|Construction|stand|Stadium/i.test(t))return "infrastructure";
  if(/Commercial|sponsor|ticket|Sold out/i.test(t))return "commercial";
  if(/Finance|overdrawn|savings|capital/i.test(t))return "finance";
  if(/coach|Appointed/i.test(t))return "coach";
  return "club";
}
function weeksLeft(s,expires){if(expires==null)return null;const now=E.recruitmentClock(s);return Math.max(0,expires-now);}

function president(game,{live=false,since=null}={}){
  const s=live?game.world:clone(game.world), o=s.owner, c=s.clubs[o.club], l=s.leagues[c.league];
  const deps=E.departmentStatus(s), budget=E.clubBudget(s), estate=E.estateSummary(c), people=E.staff(c);
  const head=role=>people.find(p=>p.role===role)||{};
  const fin=deps.finance.person, rank=E.ownerRank(s);
  const log=(o.log||[]).map(x=>({...x,text:tidy(x.text),dept:department(x.text)}));
  const recent=dept=>log.filter(x=>x.dept===dept).slice(0,4);
  const injured=c.players.filter(p=>p.injury>0).map(p=>p.name+" ("+p.injury+"w)");
  const plan=E.squadPlan(s), desk=E.recruitmentDesk(s), brief=desk.brief, commercial=E.commercialStatus(s), ticket=E.ticketingStatus(s);
  const paths=E.pathwayStatus(s), contracts=E.contractPlan(s), loans=E.loanStatus(s), meeting=E.sportingMeetingStatus(s).current, reviews=E.sportingStatus(s).reviews;
  const scouts=E.scoutNetwork(c), assignments=Object.entries(o.scouting||{}).filter(([,q])=>q.due!=null);
  const forecast=E.financeForecast(s), academy=E.facility(c,"academy"), medical=E.facility(c,"medical");
  const findPlayer=id=>{for(const x of Object.values(s.clubs)){const p=x.players.find(p=>p.id===id)||x.academyProgramme?.players.find(p=>p.id===id);if(p)return {p,c:x};}const p=(s.freeAgents||[]).find(p=>p.id===id);return p?{p,c:null}:null;};
  const coachReview=reviews.find(r=>r.role==="coach"), tdReview=reviews.find(r=>r.role==="technical");

  const departments=[
    {key:"coach",title:"First team",lead:{name:c.coach?.name||"Vacant",role:"Head coach",note:(c.coach?.style||"balanced")+" style",quality:word(c.coach?.quality)},
      authority:"Picks the team and decides tactics. Nobody else does.",
      doing:coachReview?.score==null?"Too early to judge the results.":coachReview.name+": "+coachReview.recommendation.toLowerCase()+" ("+coachReview.items.filter(i=>i.met).length+" of "+coachReview.items.filter(i=>i.target!=null).length+" goals met).",
      facts:[["League position",rank+" of "+l.size],["Form",(c.form||[]).join(" ")||"—"],["Injured",injured.join(", ")||"nobody"]],recent:recent("coach")},
    {key:"technical",title:"Squad building",lead:{name:deps.technical.person.name,role:"Technical director",note:deps.technical.person.philosophy,quality:word(deps.technical.person.quality)},
      authority:o.delegate?"Signs, renews and loans players within the budget without asking.":"Asks you before signings, renewals and loans.",
      doing:brief?({scouting:"Scouting "+brief.targets.length+" candidates for "+POS[brief.pos]+" ("+brief.reason.toLowerCase()+").",ready:"Has a proposal for "+POS[brief.pos]+".",approved:"Will sign "+(brief.targets.find(t=>t.id===brief.approved)?.name||"the chosen player")+" when the window allows.",signed:"Signed "+(brief.transfer?.name||brief.targets.find(t=>t.id===brief.approved)?.name||"a player")+".",blocked:"Stuck: "+(brief.blocker||"no affordable option")+".",rejected:"Proposal rejected; looks again soon.",expired:"Looking again."}[brief.status]||brief.status):"Reviewing the squad.",
      facts:[["Biggest need",POS[plan.priority]||"—"],["Club direction",(E.RECRUITMENT_POLICIES[o.recruitmentPolicy||"balanced"]||{}).name],["Wage room",euro(plan.wageRoom)+"/wk"],["Squad",c.players.length+" players"]],recent:recent("technical")},
    {key:"scouting",title:"Scouting",lead:{name:scouts[0]?.name,role:"Head of recruitment",note:scouts.length+" scouts",quality:word(scouts[0]?.quality)},
      authority:"Watches players the technical director asks about.",
      doing:assignments.length?assignments.map(([id,q])=>{const f=findPlayer(id);return (scouts.find(x=>x.id===q.scoutId)?.name||"A scout")+" watching "+(f?.p.name||"a player")+(f?.c?" ("+f.c.name+")":"")+", "+(q.freeTask&&E.dailySummerActive(s)?"assessment in "+q.due+" days":"awaiting match observation");}).join(" · "):"No assignments this week.",
      facts:scouts.map(x=>[x.name,x.specialty+" · "+x.region+" · "+word(x.quality)]),recent:recent("scouting")},
    {key:"youth",title:"Youth academy",lead:{name:c.academyProgramme?.coach.name||head("Assistant coach").name,role:c.academyProgramme?"Lead youth coach":"Development (assistant coach)",note:c.academyProgramme?"U18 development programme":"academy level "+academy,quality:word(c.academyProgramme?.coach.quality??head("Assistant coach").quality)},
      authority:"Plans playing time for young players; loans them out with the technical director.",
      doing:paths.plans.length?paths.plans.length+" young players on a plan: "+paths.plans.map(p=>p.name+" ("+p.status.toLowerCase()+")").slice(0,4).join(", ")+".":"No development plans this season.",
      facts:[["Academy",academy?("level "+academy):"none"],["Next intake",E.projectEffect(s,c,"academy")?.text||"—"],["Under-21s in squad",String(c.players.filter(p=>(p.age??99)<=21).length)],["On loan",String(loans.active.length)]],recent:recent("youth")},
    {key:"medical",title:"Medical",lead:{name:head("Head of medical").name,role:"Head of medical",note:"medical facilities level "+medical,quality:word(head("Head of medical").quality)},
      authority:"Treats injuries and manages fitness.",
      doing:injured.length?injured.length+" injured: "+injured.join(", ")+".":"Nobody injured.",
      facts:[["Injuries this season",String(c.seasonInjuries||0)],["Weeks lost",String(c.seasonInjuryWeeks||0)]],recent:[]},
    {key:"commercial",title:"Commercial",lead:{name:commercial.director,role:"Commercial director",note:deps.commercial.person.philosophy,quality:word(deps.commercial.person.quality)},
      authority:commercial.authority==="delegate"?"Signs sponsors that pay at least as much as before, and sets ticket prices when supporters gain.":"Asks you before every sponsor and ticket change.",
      doing:commercial.proposal?.status==="ready"?"Offer from "+commercial.proposal.name+" ("+euro(commercial.proposal.annual)+" a year).":commercial.last?.report||"Selling tickets and looking after the sponsors.",
      facts:[...commercial.contracts.map(x=>[x.slot==="shirt"?"Shirt sponsor":"Club partner",x.name+" · "+euro(x.annual)+"/yr to "+x.end]),["Ticket policy",(ticket.policy||"balanced")+" · "+euro(ticket.price)+" a match"],["Season tickets",String(ticket.tickets)],["Average crowd",ticket.attendance?ticket.attendance+" ("+ticket.occupancy+"% full)":"no home match yet"]],recent:recent("commercial")},
    {key:"infrastructure",title:"Ground and facilities",lead:{name:deps.infrastructure.person.name,role:"Head of infrastructure",note:deps.infrastructure.person.philosophy,quality:word(deps.infrastructure.person.quality)},
      authority:deps.infrastructure.authority==="delegate"?"Starts affordable projects without asking.":"Asks you before every project.",
      doing:c.projects.length?"Building: "+c.projects.map(p=>p.name+" ("+p.remaining+"w left)").join(", ")+".":(deps.infrastructure.last?.report||"Maintaining the ground."),
      facts:[["Capacity",estate.capacity+" ("+estate.usable+" usable)"],["Ground condition",estate.condition+"%"],...Object.keys(E.PROJECTS).filter(k=>E.facility(c,k)>0).map(k=>[E.PROJECTS[k].name,"level "+E.facility(c,k)]),["Upkeep",euro(estate.upkeep+E.weeklyUpkeep(c)*E.WEEKS)+"/yr"]],recent:recent("infrastructure")},
    {key:"finance",title:"Finance",lead:{name:fin.name,role:"Finance director",note:fin.philosophy,quality:word(fin.quality)},
      authority:deps.finance.authority==="delegate"?"Makes savings and sells surplus players when cash runs short.":"Asks you before savings or sales.",
      doing:deps.finance.last?.report||"Paying the bills.",
      facts:[["Cash now",euro(c.finance.cash)],["Forecast end of season",euro(budget.endCash)],["Kept in reserve",euro(budget.reserve)],["Available to spend",euro(budget.available)]],recent:recent("finance")}
  ];
  for(const d of departments)d.recent=d.recent.map(x=>({week:x.week,year:x.year,text:x.text}));

  // The desk: only what reaches the president at a seam.
  const items=[];
  const add=x=>items.push(x);
  const finLine="Finance ("+fin.name+"): "+euro(budget.available)+" available above the reserve of "+euro(budget.reserve)+".";
  const issues=(o.departmentSeason?.year===s.year?o.departmentSeason.issues:[])||[];
  const ip=deps.infrastructure.proposal;
  if(ip?.status==="ready")add({id:"infrastructure",dept:"infrastructure",from:deps.infrastructure.person.name+", head of infrastructure",title:ip.name+" · "+euro(ip.cost),why:ip.reason+(ip.weeks?". Takes "+ip.weeks+" weeks.":".")+(ip.finance?" Part paid by a loan of "+euro(ip.loan)+".":""),weeks:weeksLeft(s,ip.created+8),
    views:[finLine,...issues.filter(i=>i.key==="capital").map(i=>"Squad building: "+i.detail+".")],options:[{label:"Go ahead",action:{type:"infrastructure",decision:"approve"}},{label:"Not now",action:{type:"infrastructure",decision:"reject"}}]});
  const cp=commercial.proposal;
  if(cp?.status==="ready")add({id:"commercial",dept:"commercial",from:commercial.director+", commercial director",title:cp.name+" · "+euro(cp.annual)+" a year",why:(cp.slot==="shirt"?"Shirt sponsor":"Club partner")+" until "+cp.end+(cp.exclusive?". Exclusive: no other shirt offers until then":"")+". The current deal pays "+euro(cp.oldAnnual)+".",weeks:weeksLeft(s,cp.expires),
    views:[cp.exclusive?"The longer exclusive deal ties the shirt for three years.":null,finLine].filter(Boolean),options:[{label:"Sign",action:{type:"commercial",decision:"approve"}},{label:"Decline",action:{type:"commercial",decision:"decline"}}]});
  const tp=ticket.proposal;
  if(tp?.status==="ready"){const current=E.ticketingOptions(s).find(x=>x.key===(ticket.policy||"balanced"));
    add({id:"ticketing",dept:"commercial",from:commercial.director+", commercial director",title:"Ticket policy: "+tp.name+" · "+euro(tp.price)+" a match",why:tp.reason+".",weeks:weeksLeft(s,tp.expires),
    views:[tp.sentimentChange>0?"Supporters will welcome lower prices.":tp.sentimentChange<0?"Supporters will resent higher prices.":"Supporters will hardly notice.","Expected gate for the rest of the season: "+euro(tp.remainingGate)+(current?" against "+euro(current.remainingGate)+" now.":".")],
    options:[{label:"Change it",action:{type:"ticketing",key:tp.key}},{label:"Keep "+(current?.name||"current"),action:{type:"ticketing",key:ticket.policy||"balanced"}}]});}
  const fp=deps.finance.proposal;
  if(fp?.status==="ready")add({id:"finance",dept:"finance",from:fin.name+", finance director",title:fp.name,why:fp.reason+".",weeks:fp.kind==="capital"?weeksLeft(s,fp.created+4):null,
    views:["Forecast end of season: "+euro(budget.endCash)+"."],options:[{label:fp.kind==="capital"?"Put in "+euro(fp.amount):"Go ahead",action:{type:"finance",decision:"approve"}},{label:"No",action:{type:"finance",decision:"reject"}}]});
  if(!o.boardMandate||o.boardMandate.year!==s.year)add({id:"football-conference",dept:"technical",from:deps.technical.person.name+", technical director",title:"Season squad conference",why:"Review the first team, contract exposure, academy and succession before setting the football mandate.",views:["No player approvals required; discuss the plan."],options:[{label:"Meet the football staff",board:true}]});
  if(o.boardMandate&&Object.values(desk.boardBriefs||{}).some(b=>b.status==="ready"))add({id:"board-perimeter",dept:"technical",from:deps.technical.person.name+", technical director",title:"Football perimeter review",why:Object.values(desk.boardBriefs||{}).filter(b=>b.status==="ready").map(b=>POS[b.pos]+": "+(b.blocker||b.reason)).join("; "),views:[finLine],options:[{label:"Review the mandate",board:"agreement"}]});
  if(!o.boardMandate&&brief?.status==="ready")add({id:"recruitment",dept:"technical",from:deps.technical.person.name+", technical director",title:"Signing for "+POS[brief.pos],why:brief.reason+". Recommends "+(brief.targets.find(t=>t.id===brief.recommendation)?.name||"the first name")+".",weeks:weeksLeft(s,brief.created+14),
    views:[finLine,"Head coach "+(c.coach?.name||"")+" plays a "+(c.coach?.style||"balanced")+" style."],
    candidates:brief.targets.map(t=>({name:t.name,detail:t.age+" · "+t.club+" · fee "+euro(t.fee)+" · "+euro(t.wage)+"/wk"+(t.scout?" · scout: "+t.scout.outlook.toLowerCase()+" ("+t.scout.confidence+"% sure)":""),action:{type:"recruitment",decision:"approve",id:t.id}})),
    options:[{label:"None of them",action:{type:"recruitment",decision:"reject"}}]});
  for(const x of contracts.pending)add({id:"contract:"+x.id,dept:"technical",from:deps.technical.person.name+", technical director",title:"Contract: "+x.name+" ("+POS[x.pos]+", "+x.age+")",why:(x.expiring?"Contract ends "+x.end+". ":"")+"Asks "+euro(x.requested)+"/wk, now "+euro(x.wage)+"/wk. "+x.reason+".",weeks:null,
    views:[x.core?"A first-team regular.":"A squad player.","Wage room: "+euro(plan.wageRoom)+"/wk."+(x.decision==="budget"?" Finance cannot fund the rise: free wage room first, or let him go.":"")],
    options:x.decision==="budget"?[{label:"Let him go",action:{type:"decline",id:x.id}}]:[{label:"Renew",action:{type:"renew",id:x.id}},{label:"Let him go",action:{type:"decline",id:x.id}}]});
  for(const x of loans.proposals.filter(x=>x.status==="ready"))add({id:"loan:"+x.id,dept:"youth",from:deps.technical.person.name+", technical director",title:"Loan: "+x.name+" to "+x.club,why:x.reason+".",weeks:null,views:["The receiving club pays "+euro(x.hostWage)+"/wk of his wage."],
    options:[{label:"Agree",action:{type:"loan",id:x.id,decision:"approve"}},{label:"Keep him",action:{type:"loan",id:x.id,decision:"decline"}}]});
  if(!o.footballPlan&&meeting?.status==="pending")add({id:"meeting",dept:"technical",from:"Head coach and technical director",title:"They disagree: "+meeting.reason,why:"The coach and the technical director want different things"+(meeting.pos?" for "+POS[meeting.pos]:"")+".",weeks:weeksLeft(s,meeting.expires),
    views:[meeting.coachAsk?"Coach "+(c.coach?.name||"")+": "+(meeting.coachAsk.reason||meeting.coachAsk.kind)+".":null,meeting.tdAsk?"Technical director "+deps.technical.person.name+": "+(meeting.tdAsk.reason||meeting.tdAsk.kind)+".":null].filter(Boolean),
    options:[{label:"Back the coach",action:{type:"meeting",choice:"coach"}},{label:"Back the technical director",action:{type:"meeting",choice:"td"}},{label:"Solve it within the squad",action:{type:"meeting",choice:"internal"}}].filter(x=>meeting.kind!=="budget"||x.action.choice==="internal")});
  for(const r of reviews.filter(r=>r.recommendation==="Owner review required"))add({id:"review:"+r.role,dept:r.role==="coach"?"coach":"technical",from:"The board",title:r.name+" has missed his goals twice",why:r.items.filter(i=>i.met===false).map(i=>i.label.toLowerCase()).join(", ")+".",weeks:null,views:[],
    options:[{label:"Keep him for eight weeks",action:{type:"review",role:r.role}},{label:"Look for a replacement",open:r.role==="coach"?"coach":"technical"}]});
  const ev=E.stakeholders(s)?.event;
  if(ev)add({id:"event",dept:"club",from:"",title:ev.title,why:"",weeks:weeksLeft(s,ev.expires),views:[],options:ev.options.filter(x=>!x.disabled).map(x=>({label:x.label,action:{type:"event",key:x.key}}))});
  if(E.ambitionOpen(s)){const obj=o.objective;add({id:"ambition",dept:"club",from:"The board",title:"This season's target: "+obj.text,why:"Before the first match you can aim lower or higher than the board's target.",weeks:null,views:[],
    options:E.ambitionOptions(s).map(x=>({label:x.name+" (top "+x.target+")",action:{type:"ambition",key:x.key}}))});}
  const agm=E.agmStatus(s);
  if(agm?.pending)add({id:"agm",dept:"club",from:"The annual meeting",title:"Where does the money go in "+s.year+"?",
    why:"Before the season starts the annual meeting asks for the club's direction. "+euro(budget.available)+" is available above the reserve. If you say nothing, the meeting keeps last season's split.",weeks:null,
    views:[finLine,"Infrastructure ("+deps.infrastructure.person.name+") favours "+deps.infrastructure.person.philosophy.toLowerCase()+"; squad building ("+deps.technical.person.name+") favours "+deps.technical.person.philosophy.toLowerCase()+"."],
    agm:true,strategies:Object.entries(E.CLUB_STRATEGIES).map(([key,x])=>({key,name:x.name,goal:x.goal})),current:o.strategy?.key||null,
    options:[["football","Football first"],["balanced","Balanced"],["infrastructure","Ground and facilities first"],["recovery","Repair the finances"]].map(([mode,label])=>({label,action:{type:"agm",options:{mode}}}))});

  // The week: what happened since the player last looked.
  const fresh=since==null?game.history.slice(-1):game.history.filter(x=>x.id>since);
  const name=id=>s.clubs[id]?.name||id;
  const weekly={from:fresh[0]?.week??s.week,to:s.week,cash:fresh.reduce((n,x)=>n+(x.cash?.delta||0),0),
    matches:fresh.flatMap(x=>x.matches||[]).map(m=>({week:m.week,date:m.date||E.calendarDate(s.year,E.SUMMER_ROUNDS+m.week),friendly:!!m.friendly,home:name(m.h),away:name(m.a),hg:m.hg,ag:m.ag,ours:m.h===c.id?"home":"away",
      result:(m.h===c.id?m.hg-m.ag:m.ag-m.hg)>0?"W":m.hg===m.ag?"D":"L",attendance:m.attendance||null,gate:m.h===c.id?m.gate||null:null,
      scorers:(m.goals||[]).map(g=>({minute:g.minute,name:g.player||g.name||g.scorer,ours:g.club===c.id||g.team===c.id})).filter(g=>g.name)})),
    reports:fresh.flatMap(x=>x.clubReports||[]).map(x=>({week:x.week,date:x.date||null,text:tidy(x.text),dept:department(x.text)})),
    decisions:fresh.filter(x=>x.type==="decision").map(x=>x.action)};
  const table=E.sortedTable(s,c.league).map((r,i)=>({pos:i+1,id:r.id,name:s.clubs[r.id].name,p:r.p,pts:r.pts,gd:r.gf-r.ga,ours:r.id===c.id}));
  const rounds=s.schedules[c.league]||[],played=s.playedRounds[c.league]||0,fixtures=[];
  const breaks=s.international?.groups.length?[4,12,24,28,32,36,41,45,...(s.qualifiers?[7,19,30]:[])]:[];
  for(let i=played;i<rounds.length;i++){const pair=rounds[i].find(([h,a])=>h===c.id||a===c.id);if(!pair)continue;
    let week=s.week+1;while(week<E.WEEKS&&Math.ceil((week-breaks.filter(w=>w<=week).length)*rounds.length/(E.WEEKS-breaks.length))<=i)week++;
    const home=pair[0]===c.id,opp=home?pair[1]:pair[0];fixtures.push({week,date:E.calendarDate(s.year,E.SUMMER_ROUNDS+week),home:name(pair[0]),away:name(pair[1]),opponent:name(opp),venue:home?"Home":"Away",opponentRank:table.find(x=>x.id===opp)?.pos||null});
  }
  const matchHistory=game.history.filter(x=>x.year===s.year).flatMap(x=>(x.matches||[]).map(m=>({week:x.week,date:m.date||x.date||E.calendarDate(x.year,E.SUMMER_ROUNDS+x.week),friendly:!!m.friendly,home:name(m.h),away:name(m.a),hg:m.hg,ag:m.ag,result:(m.h===c.id?m.hg-m.ag:m.ag-m.hg)>0?"W":m.hg===m.ag?"D":"L",attendance:m.attendance||0,gate:m.h===c.id?m.gate||0:0,events:(m.events||[]).filter(e=>["goal","red","injury","sub"].includes(e.type)).map(e=>({minute:e.minute,type:e.type,player:e.player||"",out:e.out||null,side:e.club===m.h?"home":"away",weeks:e.weeks||0})),stats:m.matchStats?{home:{shots:m.matchStats.home.shots,onTarget:m.matchStats.home.onTarget,possession:m.matchStats.home.possession,xg:m.matchStats.home.xg},away:{shots:m.matchStats.away.shots,onTarget:m.matchStats.away.onTarget,possession:m.matchStats.away.possession,xg:m.matchStats.away.xg}}:null}))).slice(-12).reverse();
  const summerRows=game.history.filter(x=>x.year===s.year&&x.type==="preseason");
  const summerEvents=Array.from({length:E.SUMMER_ROUNDS},(_,i)=>{const round=i+1,f=E.summerFixtures(s).find(x=>x.round===round),played=summerRows.find(x=>x.result.round===round&&(!s.dailySummer||x.result.day===round*7));return {date:E.calendarDate(s.year,round),round,kind:"summer",title:s.dailySummer?(round===6?"Summer review & league preparation":round===4?"Football review & market activity":round===2?"Market activity & friendly":"Payroll & training"):round===6?"Final summer registration":round===4?"Football review & registration":round===2?"Registration & squad work":"Squad and recruitment work",friendly:f?{home:name(f.home?c.id:f.opponent),away:name(f.home?f.opponent:c.id),...(played?.matches[0]?.friendly?{hg:played.matches[0].hg,ag:played.matches[0].ag}:{})}:null,completed:!!played};});
  const seasonEvents=game.history.filter(x=>x.year===s.year).flatMap(x=>(x.matches||[]).filter(m=>!m.friendly).map(m=>({date:x.date||E.calendarDate(x.year,E.SUMMER_ROUNDS+x.week),kind:"result",title:name(m.h)+" "+m.hg+"–"+m.ag+" "+name(m.a),completed:true}))).concat(fixtures.map(f=>({date:f.date,kind:"fixture",title:f.home+" v "+f.away,fixture:f})));
  const talks=Object.values(s.summerTalks||{}).map(n=>({...n,openedDate:E.summerDate(s.year,n.opened),dueDate:E.summerDate(s.year,n.due),closedDate:n.closed!=null?E.summerDate(s.year,n.closed):null}));
  const dailyEvents=s.dailySummer?Array.from({length:42},(_,i)=>i+1).filter(day=>day===1||day%7===3).map(day=>({date:E.summerDate(s.year,day),kind:"staff",title:"Staff work & squad planning",completed:day<=(s.summerDay||0)})):[];
  const actualEvents=s.dailySummer?summerRows.flatMap(x=>x.clubReports.filter(r=>/Scouting report:|Scouting assessment:|TD opened talks|TD: .*terms|Recruitment signed|TD: .*available|Head coach: friendly/.test(r.text)).slice(0,5).map(r=>({date:x.date,kind:"activity",title:tidy(r.text),completed:true}))):[];
  const talkEvents=talks.filter(n=>!["closed","signed"].includes(n.stage)).map(n=>({date:n.dueDate,kind:"talk",title:n.name+" · "+(n.stage==="contact"?"Seller response":n.stage==="counter"?"Counteroffer response":n.stage==="club terms"?"Personal terms":"Registration checks"),completed:false}));
  const scoutEvents=s.dailySummer&&s.phase==="summer"?assignments.filter(([,q])=>q.freeTask).map(([,q])=>({date:E.summerDate(s.year,Math.min(42,(s.summerDay||0)+q.due)),kind:"scout",title:"Unattached-player assessment · "+q.name,completed:false})):[];
  const nextTick=s.phase==="summer"?(s.summerRound||0)+1:E.SUMMER_ROUNDS+Math.min(E.WEEKS,s.week+1);
  const planned=[...summerEvents,...dailyEvents,...talkEvents,...scoutEvents].filter(x=>!x.completed&&x.date>E.calendarNow(s)).sort((a,b)=>a.date.localeCompare(b.date));
  const nextDate=s.dailySummer&&s.phase==="summer"?(planned[0]?.date||E.summerDate(s.year,42)):E.calendarDate(s.year,nextTick);
  const calendar={enabled:!!s.calendarMode,daily:!!s.dailySummer,today:E.calendarNow(s),nextDate:s.phase==="complete"?null:s.phase==="winter"||s.week===23&&!s.winterDone?E.calendarNow(s):nextDate,
    events:[...(s.calendarMode?[{date:E.calendarDate(s.year,0),kind:"meeting",title:"Opening squad conference",completed:o.boardMandate?.year===s.year},...summerEvents,...dailyEvents,...actualEvents,...talkEvents,...scoutEvents]:[]),...seasonEvents].sort((a,b)=>a.date.localeCompare(b.date)),reviewDate:o.footballPlan?.year===s.year?(o.footballPlan.reviewDate||(o.footballPlan.reviewTick!=null?E.calendarDate(s.year,o.footballPlan.reviewTick):null)):null,summerRound:s.summerRound||0,summerTotal:E.SUMMER_ROUNDS,
    summer:{day:s.summerDay||0,days:42,cash:summerRows.reduce((n,x)=>n+(x.cash?.delta||0),0),completed:s.dailySummer?s.summerRound||0:summerRows.length,talks,reviews:clone(s.summerReviews||[]),baseline:clone(s.summerBaseline||null),activity:summerRows.slice().reverse().flatMap(x=>x.clubReports.map(r=>({date:x.date,dept:department(r.text),text:tidy(r.text)}))).slice(0,100),transfers:s.transferLog.filter(t=>t.year===s.year&&t.window==="summer"&&(t.to===c.id||t.from===c.id&&!t.free)).map(t=>({name:t.player,date:t.date||null,fee:t.fee,wage:t.wage,incoming:t.to===c.id})),reviewDue:!!s.calendarMode&&s.summerRound>=4,friendlies:summerRows.flatMap(x=>x.matches||[]).filter(m=>m.friendly).map(m=>({date:m.date,home:name(m.h),away:name(m.a),hg:m.hg,ag:m.ag}))}};
  const stakeholders=E.stakeholders(s),office={fixtures:fixtures.slice(0,8),lastMatch:matchHistory[0]||null,matchHistory,form:(c.form||[]).slice(-5),confidence:stakeholders.board,fans:stakeholders.fans,staff:stakeholders.staff,forecast:budget.minimumCash,available:budget.available,target:o.objective?.target||null,news:log.filter(x=>x.year===s.year&&!/assigned to|Report due|\(TD\): Priority|\(Infrastructure\):/.test(x.text)).slice(0,16)};

  // The club in numbers: the last finished season, with causes.
  const report=(o.departmentReports||[])[0]||null, transition=(o.seasonTransitions||[])[0]||null, sup=E.supporterOverview(c,report?report.year:s.year);
  const numbers=report?{year:report.year,rank:report.rank,league:l.name,
    base:[["Supporters",report.baseline.supporters,report.current.supporters],["Season tickets",null,report.commercial?.ticketing?.tickets],["Average crowd",null,report.commercial?.ticketing?.attendance],["Sponsors a year",null,report.commercial?.annual]],
    club:[["Capacity",report.baseline.capacity,report.current.capacity],["Ground condition %",report.baseline.condition,report.current.condition],["Squad",report.baseline.squad,report.current.squad],["Wages a week",report.baseline.wages,report.current.wages],...Object.keys(E.PROJECTS).filter(k=>(report.current.facilities[k]||0)||(report.baseline.facilities[k]||0)).map(k=>[E.PROJECTS[k].name,report.baseline.facilities[k]||0,report.current.facilities[k]||0])],
    money:[["Cash",report.baseline.cash,report.current.cash],["Income",null,report.finance.income],["Costs",null,report.finance.expenses]],
    causes:(sup.settlement?.components||[]).map(x=>({label:x.label,change:x.change})),
    arrivals:(transition?.arrivals||[]).map(p=>p.name+" ("+POS[p.pos]+(p.academy?", academy":"")+")"),departures:(transition?.departures||[]).map(p=>p.name),
    development:(transition?.development||[]).slice(0,6).map(p=>p.name+(p.rating>p.previous?" improved":" declined")),
    built:(report.infrastructure.completed||[]).map(p=>p.name),signed:(report.technical.incoming||[]).map(t=>t.name||t.player),sold:(report.technical.outgoing||[]).map(t=>t.name||t.player)}:null;

  const followed=o.followedPlayers||[], reviewRecords=Object.values(o.developmentReviews||{});
  const ids=new Set([...paths.plans.map(p=>p.id),...c.players.filter(p=>p.age>=16&&p.age<=23).map(p=>p.id),...followed.filter(id=>!c.academyProgramme?.players.some(p=>p.id===id)),...(c.academyProgramme?.events||[]).filter(r=>r.key==='graduate'||r.key==='release').slice(0,12).map(r=>r.player),...reviewRecords.map(r=>r.id)]);
  const development={coach:c.coach?.name||"Vacant",td:deps.technical.person.name,followed,
    reviews:reviewRecords.map(r=>({...r})),
    players:[...ids].map(id=>{
      const found=findPlayer(id),p=found?.p,x=paths.plans.find(q=>q.id===id),r=reviewRecords.find(q=>q.id===id);
      const record=(p&&found.c)?p.clubSeason?.[found.c.id]:null;
      const matchHistory=game.history.flatMap(h=>(h.matches||[]).map(m=>({m,year:h.year,week:h.week}))).filter(({m})=>(m.h===c.id?m.matchStats?.home?.players:m.matchStats?.away?.players)?.some(q=>q.id===id)).slice(-8).reverse().map(({m,year,week})=>({year,week,opponent:name(m.h===c.id?m.a:m.h),score:m.hg+"–"+m.ag,minutes:(m.h===c.id?m.matchStats.home.players:m.matchStats.away.players).find(q=>q.id===id).minutes}));
      return {id,name:p?.name||r?.name||"Former player",age:p?.age??null,pos:p?.pos||null,club:found?.c?.name||(p?"Free agent":"No current record"),own:found?.c?.id===c.id,academy:p?.academyClub===c.id,contract:p?.contractEnd??null,wage:p?.wage??null,apps:record?.apps||0,goals:record?.goals||0,observedMinutes:record?.observedMinutes||0,injured:!!p?.injury,
        academyHistory:(p?.academyHistory||[]).map(({changes,...h})=>h),plan:x?{route:x.route,status:x.status,minutes:x.minutes,expected:x.expected,target:x.target,reviewWeek:x.reviewWeek,loan:x.loan?{club:x.loan.club,minutes:x.loan.minutes}:null}:null,
        peers:p&&found?.c?.id===c.id?c.players.filter(q=>q.pos===p.pos&&q.id!==id).map(q=>({name:q.name,age:q.age,end:q.contractEnd,wage:q.wage,minutes:q.clubSeason?.[c.id]?.observedMinutes||0,contract:contracts.entries.find(v=>v.id===q.id)?.reason||"No current contract alert"})).sort((a,b)=>b.minutes-a.minutes):[],
        loan:loans.proposals.find(q=>q.id===id)?(({status,reason,club,hostWage})=>({status,reason,club,hostWage}))(loans.proposals.find(q=>q.id===id)):null,review:r||null,matchHistory};
    }),nextFixture:(()=>{const rounds=s.schedules[c.league]||[];const pair=rounds.slice(s.playedRounds[c.league]||0).flat().find(([h,a])=>h===c.id||a===c.id);return pair?{home:name(pair[0]),away:name(pair[1])}:null})()};
  const academyProgramme=c.academyProgramme,yl=s.academyLeague;
  const youthProgramme=academyProgramme&&yl?{focus:academyProgramme.focus,coach:{name:academyProgramme.coach.name,hours:academyProgramme.coach.hours},work:academyProgramme.work||null,specialist:academyProgramme.specialist?{name:academyProgramme.specialist.name,hours:academyProgramme.specialist.hours,wage:academyProgramme.specialist.wage}:null,weeklyCost:E.academyCost(c),spent:academyProgramme.paid,sessions:academyProgramme.sessions,
    players:academyProgramme.players.map(p=>({id:p.id,name:p.name,age:p.age,pos:p.pos,minutes:p.clubSeason?.[c.id+":U18"]?.observedMinutes||0,goals:p.clubSeason?.[c.id+":U18"]?.goals||0,injured:p.injury>0,history:(p.academyHistory||[]).map(({changes,...h})=>h),training:(()=>{const t=academyProgramme.lastTraining.find(x=>x.id===p.id);return t?{hours:t.hours,focus:t.focus}:null})()})),
    table:Object.values(yl.table).sort((a,b)=>b.pts-a.pts||(b.gf-b.ga)-(a.gf-a.ga)).map(r=>({name:name(r.id),ours:r.id===c.id,p:r.p,pts:r.pts,gd:r.gf-r.ga})),
    fixtures:yl.fixtures.slice(yl.round).flatMap((round,j)=>round.filter(([h,a])=>h===c.id||a===c.id).map(([h,a])=>({week:Math.max(s.week+1+j,2+(yl.round+j)*Math.max(1,Math.floor((E.WEEKS-4)/Math.max(1,yl.fixtures.length)))),home:name(h),away:name(a)}))),
    results:yl.results.filter(r=>r.h===c.id||r.a===c.id).map(r=>({week:r.week,home:name(r.h),away:name(r.a),hg:r.hg,ag:r.ag,goals:r.goals.map(g=>({name:g.player,minute:g.minute})),shots:[r.matchStats.home.shots,r.matchStats.away.shots],xg:[r.matchStats.home.xg,r.matchStats.away.xg]})).reverse(),
    stories:academyProgramme.events.filter(r=>r.key!=="fixture"||r.year===s.year).slice(0,20)}:null;
  const vote=o.lastVote?{result:o.lastVote.result,detail:o.lastVote.against?.length?"Against: "+o.lastVote.against.join(", "):"All groups backed you"}:null;
  return {year:s.year,week:s.week,weeks:E.WEEKS,phase:s.phase,ended:o.ended?{...o.ended,reason:tidy(o.ended.reason)}:null,sequence:game.sequence,
    club:{name:c.name,league:l.name,tier:c.tier,rank,size:l.size,cash:c.finance.cash,capacity:estate.capacity,objective:o.objective?.text||null},
    calendar,office,monthly:E.monthlyStatus(s),football:E.footballConference(s),board:E.boardStatus(s),academy:youthProgramme,development,sporting:{positions:plan.positions.map(p=>({pos:p.pos,name:POS[p.pos],depth:p.depth,projected:p.projected,target:p.target,unavailable:p.unavailable,succession:p.succession,concern:p.coachConcern,risk:p.risk.map(x=>({name:x.name,reason:x.reason}))})),priority:POS[plan.priority],review:desk.review?.year===s.year&&weeksLeft(s,desk.review.until)>0?desk.review:null,brief:brief?{pos:POS[brief.pos],status:brief.status,reason:brief.reason,blocker:brief.blocker,targets:brief.targets.map(t=>({name:t.name,club:t.club,fee:t.fee,wage:t.wage}))}:null,wageRoom:plan.wageRoom},departments,desk:items,recent:weekly,table,numbers,vote,
    authorities:{technical:o.delegate?"delegate":"ask",commercial:deps.commercial.authority,infrastructure:deps.infrastructure.authority,finance:deps.finance.authority}};
}

// People the president can appoint, from the engine's own markets.
function market(game,role,{live=false}={}){
  const s=live?game.world:clone(game.world);
  if(role==="coach")return E.coachMarket(s).map(p=>({id:p.id,name:p.name,detail:(p.style||"balanced")+" style · "+word(p.quality)+" · "+euro(p.wage)+"/wk"+(p.source==="free"?" · free agent":"")}));
  return E.departmentMarket(s,role).map(p=>{const q=E.departmentContractQuote(s,role,p.id);return {id:p.id,name:p.name,detail:p.philosophy+" · "+word(p.quality)+" · "+(p.wage?euro(p.wage)+"/wk":"volunteer")+" · was "+(p.previousRole||"").toLowerCase()+(q.affordable?"":" · not affordable or not interested"),available:q.affordable};});
}
function squad(game,{live=false}={}){
  const s=live?game.world:clone(game.world),c=s.clubs[s.owner.club];
  return c.players.slice().sort((a,b)=>"GKDFMFFW".indexOf(a.pos)-"GKDFMFFW".indexOf(b.pos)||(a.age??0)-(b.age??0)).map(p=>{const season=Object.values(p.season||{}).reduce((n,x)=>({apps:n.apps+(x.apps||0),goals:n.goals+(x.goals||0)}),{apps:0,goals:0});
    const scout=E.scoutStatus(s,p,c);
    return {name:p.name,pos:POS[p.pos],age:p.age,wage:p.wage,contract:p.contractEnd,apps:season.apps,goals:season.goals,injured:p.injury>0,academy:p.academyClub===c.id,loan:!!p.loan,outlook:scout.outlook};});
}
function clubs(data,{tiers=[7,8,9],country="ENG"}={}){
  const leagues=Object.fromEntries(data.leagues.map(l=>[l.id,l]));
  return data.clubs.filter(c=>c.country===country&&tiers.includes(leagues[c.league]?.tier)&&!c.reserve).map(c=>({id:c.id,name:c.name,league:leagues[c.league].name,tier:leagues[c.league].tier,capacity:c.capacity||null}));
}
return {start,view,advance,step,newSeason,rollover,setRecruitmentDirection,decide,apply,president,market,squad,clubs,load,validate};
});
