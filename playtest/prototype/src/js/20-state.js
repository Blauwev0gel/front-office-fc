/* ============ game state ============ */
Object.assign(PEOPLE,{
 rita:{id:'rita',n:'Rita Blake',role:'Manager',age:39,f:1,belief:'Young players deserve a chance.',rel:60,shirt:'#1f7a4a',wants:'Time, and boys from the academy.'},
 bob:{id:'bob',n:'Bob Kettle',role:'Manager candidate',age:52,belief:'Results first, always.',rel:50,shirt:'#444',wants:'A bigger wage budget.'},
 gordon:{id:'gordon',n:'Gordon Lyle',role:'Builder, local investor',age:48,belief:'Every brick should pay rent.',rel:50,shirt:'#7a5a2a',wants:'A seat on the board.'}
});
const st={week:6,phase:'mon',cash:11500,net:-102,fans:57,board:62,wealth:42000,
 manager:'joe',joeMood:66,clarkeGames:2,clarkeStarts:false,briggs:true,bid:null,
 bank:'none',cyrilTalked:false,facility:'none',facilityWeeks:0,grads:1,frank:null,investor:null,
 mandate:{first:'Balance',rec:'Keep the core',acad:'Fast-track',fin:'Prudent'},legacy:null,
 log:[],owner:[],because:[],tab:'week',sub:{team:'squad',club:'map',town:'board',fam:'family'},room:null,last:null,cleared:{},
 inbox:[{t:'Ashby Colliery sign a striker from Wellsby',w:5},{t:'Vic Rowe: "Little Harrow are a hobby club."',w:5},{t:'County FA: cup draw in week 9',w:4},{t:'Pelham Sports in money trouble, says the Wire',w:4},{t:'League assembly votes on Sunday kick-offs in week 12',w:3}]};
function schedule(first){const games=[...base,...base.map(([id,ha])=>[id,ha==='H'?'A':'H'])].map(([id,ha],i)=>[i+1+(i>=9?1:0),id,ha]);games.splice(9,0,[10,'CUP','A']);if(first)for(const f of FIX.slice(0,5))games[f[0]-1][3]=f[3];FIX.splice(0,FIX.length,...games);}
schedule(true);
Object.assign(st,{year:1992,tier:0,history:[],staff:{},projects:{},sponsor:0,sponsorDue:0,sponsorWeeks:0,loanWeeks:0,financials:[],share:70,pressWeek:0,vote:null,memories:[],plan:'academy',seasonStartCash:11500});
function saveGame(){try{const {match,...state}=st;localStorage.setItem(KEY,JSON.stringify({state,table:TAB,fixtures:FIX,people:PEOPLE,squad:SQUAD}));return true;}catch(e){return false;}}
function loadGame(){try{const x=JSON.parse(localStorage.getItem(KEY));if(!x?.state||!x.fixtures||!x.table)return false;Object.assign(st,x.state);TAB=x.table;FIX.splice(0,FIX.length,...x.fixtures);Object.assign(PEOPLE,x.people);SQUAD.splice(0,SQUAD.length,...x.squad);return true;}catch(e){return false;}}ACT.savev2=()=>toast(saveGame()?'Game saved in this browser.':'Browser blocked storage.');

/* V3 — Chairman's office. Decisions are persistent, optional and context-driven. */
Object.assign(st,{mail:[],mailSeq:0,mailFlags:{},commitments:[],mailFilter:'open',mailSelected:null});
const clock=()=>st.year*31+st.week;

/* V3.1: contextual occasions, direct decisions, no duplicate confirmations. */
st.matchSeen={};st.familyVisit=false;st.terracePermit=!!st.terracePermit;

/* V3.2: follow consequences through the club, not through repeated approvals. */
Object.assign(st,{stories:{},form:[],lastOutcome:[],weekEffects:[],academyRegulars:{},commercialOffer:null,academyBonus:0});

/* V3.3: a club that physically and financially grows. */
Object.assign(st,{development:{},upgrades:{},incomeSources:{},investmentLog:[],supporterBase:420,peakTier:0,clubLedger:[],devBaseline:null});

/* V3.4: department outputs are real records, not decorative reports. */
Object.assign(st,{youth:null,scouting:null,trainingReports:[],medicalCases:[],departmentBudget:120,academyIntakeYear:0,transferLog:[],teamPlan:null});
function ensureProfiles35(){
 st.playerHistory=st.playerHistory||{};
 for(const p of allPlayers35()){
  const key=p.n;if(!st.playerHistory[key])st.playerHistory[key]={joined:p.joined||st.year,origin:p.origin||p.club||(p.f==='acad'||p.id?.toString().startsWith('y')?'Little Harrow youth':'Little Harrow Town'),seniorApps:p.seniorApps||0,seniorGoals:p.seniorGoals||0,ability:[{year:st.year,week:st.week,ab:p.ab}]};
 }
}

/* V3.6: autonomous careers and professional capacity, without individual approvals. */
Object.assign(st,{careerMarket:[],staffLevels:{},staffCareer:{},wageCeiling:55});

/* V3.7 — real department staff, staff mobility, and careers beyond Little Harrow. */
Object.assign(st,{departmentPeople:{},staffAlumni:[],staffSerial:0,seasonAudit:[],relationships:{},externalStats:{},staffOfferFlags:{}});

/* V3.8 — playability and balance, not new systems. */
st.weekExpanded=false;st.balanceVersion=38;st.lastMatchOdds=null;

/* V3.9: institutional workflow uses existing squad, scout, academy and cash records. */
st.institution=null;
function history50(k){const a=dept50().history[k]||[],legacy=support43().history.filter(e=>e.k===k);return '<h2>RESULTS <span>Latest club work</span></h2><div class="panel">'+(a.length?a.slice(0,3).map(e=>'<div class="mv-row"><small class="dim">'+e.year+' · W'+e.week+'</small><b>'+e.detail+'</b></div>').join(''):legacy.length?legacy.slice(0,3).map(e=>'<div class="mv-row"><small class="dim">W'+e.week+'</small><b>'+e.t+'</b></div>').join(''):'<div class="small dim">No new report filed yet. Existing work continues next week.</div>')+'</div>';}

/* V5.3: reconcile actual cash phases; persistent owner matters; event-based Gazette. */
function integrity53(){return st.integrity53||(st.integrity53={opening:null,entries:[],issues:{}});}
