/* ============ the world (sample data) ============ */
const ME={name:'Little Harrow Town',short:'LHA',col:['#1f7a4a','#ffffff'],pat:'stripes',id:'LHA'};
const CLUBS=[['LHA','Little Harrow Town','#1f7a4a','#fff','stripes'],['HRV','Harrow Rovers','#b3202a','#fff','hoops'],['RED','Redmire Villa','#2a4fa8','#fff','stripes'],['ASH','Ashby Colliery','#222','#e8c547','halves'],['MIL','Millbrook','#6b2d8c','#fff','sash'],['STW','Stowe Wanderers','#e07b1f','#111','plain'],['KNT','Kingsnorth','#0f6c8c','#fff','hoops'],['BRC','Brackley Athletic','#8a1c3a','#9ad','halves'],['WEL','Wellsby Town','#2f2f8a','#e33','sash'],['FEN','Fenmoor United','#355e3b','#ff0','stripes'],['OAK','Oakhurst','#7a5a2a','#fff','plain'],['DUN','Dunford Albion','#c62','#fff','halves'],['CRO','Crossley','#555','#e33','stripes'],['TUR','Turnbridge','#1a8a8a','#000','hoops'],['PEL','Pelham Sports','#9c2','#000','plain'],['WHI','Whitcombe','#eee','#222','sash']];
const C={};CLUBS.forEach(([id,name,a,b,pat])=>C[id]={id,name,short:id,col:[a,b],pat});
const RIVAL='HRV';
// table after 5 games: [id,w,d,l,gf,ga]
let TAB=[['ASH',4,0,1,11,4],['MIL',3,2,0,9,4],['HRV',3,2,0,8,4],['LHA',3,1,1,9,5],['KNT',3,0,2,8,6],['STW',2,2,1,7,6],['BRC',2,2,1,6,5],['FEN',2,1,2,7,7],['WEL',2,1,2,5,6],['OAK',2,0,3,6,8],['DUN',1,3,1,5,6],['TUR',1,2,2,4,6],['CRO',1,2,2,5,8],['PEL',1,1,3,4,9],['WHI',0,3,2,3,7],['RED',0,2,3,3,9]].map(([id,w,d,l,gf,ga])=>({id,w,d,l,gf,ga}));
const FIX=[[1,'OAK','H','2–0'],[2,'BRC','A','1–1'],[3,'WEL','H','3–1'],[4,'ASH','A','0–2'],[5,'TUR','H','3–1'],[6,'RED','H'],[7,'HRV','A'],[8,'KNT','H'],[9,'PEL','A'],[10,'CUP','A'],[11,'MIL','H'],[12,'FEN','A'],[13,'STW','H'],[14,'DUN','A']];
const PEOPLE={
 joe:{id:'joe',n:'Joe Ward',role:'Manager',age:44,belief:'Experience wins leagues.',rel:62,shirt:'#1f7a4a',wants:'A left-back and to pick his own team.'},
 lars:{id:'lars',n:'Lars Hill',role:'Head of Academy',age:38,belief:'Fast-track graduates.',rel:70,shirt:'#1f7a4a',wants:'A real youth facility and minutes for his boys.'},
 meg:{id:'meg',n:'Margaret Pike',role:'Treasurer (volunteer)',age:61,f:1,belief:'Never spend money we have not got.',rel:58,shirt:'#555',wants:'Two profitable seasons in a row.'},
 cyril:{id:'cyril',n:'Cyril Dunn',role:'Director, 15%',age:67,belief:'The club belongs to the town.',rel:55,shirt:'#2c3e66',wants:'No debt, no big risks.'},
 ann:{id:'ann',n:'Ann Booth',role:'Director, 15%',age:52,f:1,belief:'Ambition or nothing.',rel:64,shirt:'#2c3e66',wants:'Promotion within three seasons.'},
 nicola:{id:'nicola',n:'Nicola Shaw',role:"Supporters' Trust",age:35,f:1,belief:'Cheap tickets, local lads.',rel:57,shirt:'#1f7a4a',wants:'Local players in the side and a covered terrace.'},
 george:{id:'george',n:'George Pratt',role:'Mayor of Little Harrow',age:59,belief:'Whatever wins votes.',rel:50,shirt:'#444',wants:'A club the town can be proud of before the May election.'},
 jimmy:{id:'jimmy',n:'Jimmy Cole',role:'Editor, the Gazette',age:47,belief:'A good story beats a true one.',rel:52,shirt:'#5a4a3a',wants:'Scoops.'},
 howard:{id:'howard',n:'Howard Bright',role:'Chairman, Redmire Villa',age:56,belief:'Everything has a price.',rel:40,shirt:'#2a4fa8',wants:'Your striker, cheaply.'},
 vic:{id:'vic',n:'Vic Rowe',role:'Chairman, Harrow Rovers',age:63,belief:'There is only one club in Harrow.',rel:22,shirt:'#b3202a',wants:'To see you fail.'},
 laura:{id:'laura',n:'Laura Marsh',role:'Your partner',age:41,f:1,belief:'Family first.',rel:78,shirt:'#7a5a8a',wants:'Sundays without football talk.'},
 frank:{id:'frank',n:'Frank Marsh',role:'Your son, 12',age:12,belief:'Wants to play for the club.',rel:80,shirt:'#1f7a4a',wants:'A trial with the under-13s.'},
 joanne:{id:'joanne',n:'Joanne Marsh',role:'Your daughter, 9',age:9,f:1,belief:'Thinks football is boring.',rel:75,shirt:'#c84',wants:'A pony.'},
 you:{id:'you',n:'Edward Marsh',role:'Chairman, 70%',age:43,belief:'Haulage owner, local boy.',rel:100,shirt:'#2c3e66'}
};
const SQUAD=[['GK','Alan Fry',29,52],['GK','Sam Price',21,41],['DF','Ray Hargreaves',31,55],['DF','Peter Clarke',19,50,'acad'],['DF','Neil Booth',26,51],['DF','Colin Webb',28,49],['DF','Gary Moss',23,46],['MF','Dean Lyle',25,56],['MF','Kevin Ashe',30,53],['MF','Lee Tranter',22,50],['MF','Mark Healy',27,48],['MF','Tony Ruddock',33,47],['FW','Tommy Briggs',27,58,'top'],['FW','Stuart Kerr',24,50],['FW','Paul Dacey',20,44],['FW','Ian Gould',29,45]].map(([p,n,a,ab,f])=>({pos:p,n,age:a,ab,f,ln:n.split(' ')[1]}));
const RED_XI=['Barker','Hollis','Grant','Platt','Fenwick','Doyle','Marsh','Quinn','Sutton','Rigby','Hale'];
const HRV_XI=['Crane','Lomax','Pugh','Starling','Birch','Riley','Wade','Coates','Mullen','Vance','Kirby'];
const OWNER={
 bank:{who:'meg',title:'The bank\'s offer is on the table: £15,000 at 8%, about £110 a week for three years.',why:'You asked for it. Borrowing is the owner\'s call; then the board votes, because the articles say so.',opts:[['Put it to the board',()=>{st.bank='board';return 'Proposal sent. The board votes on Wednesday. Cyril is against; you could talk to him first.';}],['Turn it down',()=>{st.bank='none';return 'Declined. The facility needs another route: your own money, or a sponsor.';}]]},
 investor:{who:'gordon',title:'Gordon Lyle, a local builder, offers £20,000 for 20% of the club.',why:'Shares are yours to sell, nobody else\'s. He wants a board seat; your stake would fall to 56%.',opts:[['Negotiate: 10% for £12,000',()=>{st.investor='yes';st.share=63;st.cash+=12000;PEOPLE.gordon.rel+=4;return 'Gordon takes 10% and a board seat. You keep 63%. Cyril eyes the newcomer warily.';}],['Accept 20% for £20,000',()=>{st.investor='yes';st.share=56;st.cash+=20000;st.board+=4;return 'Gordon joins the board with 20%. You are at 56%: still in control, for now.';}],['Not for sale',()=>{st.investor='no';PEOPLE.gordon.rel-=6;return 'Gordon shrugs. He will try Harrow Rovers next.';}]]}
};
const ROOMS={first:{n:'First Team',where:'Training ground'},rec:{n:'Recruitment',where:'Offices'},acad:{n:'Academy',where:'Academy hut',head:'lars'},med:{n:'Medical',where:'Training ground'},com:{n:'Commercial',where:'Main stand'},fin:{n:'Finance',where:'Clubhouse',head:'meg'},ops:{n:'Grounds & Ops',where:'Main stand'},comm:{n:'Community',where:'Clubhouse'},board:{n:'Boardroom',where:'Clubhouse',head:'cyril'}};
const ROOMDATA={
 first:()=>({now:st.clarkeStarts?'Clarke in the side; set pieces for Saturday.':'Hargreaves at the back; set pieces for Saturday.',next:st.briggs?'Wants a left-back.':'Wants a striker, urgently.',
  mand:['Win now','Balance','Develop youth'],mk:'first',mdesc:{'Win now':'The manager picks his strongest side every week.','Balance':'Results first, youth when it fits.','Develop youth':'Academy players get minutes, even at a cost in results.'},
  budget:[['Player wages','£380 / £420 per week'],['Manager',mgr().n+(st.manager==='joe'?' · belief: experience':st.manager==='rita'?' · belief: youth':' · caretaker')]],
  cands:st.manager==='rita'?null:[['rita','Rita Blake','Young players deserve a chance.',6,'£85/wk'],['bob','Bob Kettle','Results first, always.',8,'£110/wk']],vac:st.manager==='lars'?'Manager':null,replace:st.manager==='joe'}),
 acad:()=>({now:st.facility==='open'?'Coaching the first registered boys.':'Watching local schools. 3 prospects identified.',next:st.facility==='none'?'Cannot register anyone without a youth facility.':st.facility==='building'?'Registration opens with the facility.':'Wants an under-16 coach (£30/wk).',block:st.facility==='none'?'The youth facility (£18k) is missing. The money is the chairman\'s problem: Finance has the options.':null,
  mand:['Fast-track','Local roots','Sell on'],mk:'acad',mdesc:{'Fast-track':'Push the best boys to the first team early.','Local roots':'Only Harrow boys; slower, loved by the town.','Sell on':'Develop and sell for profit.'},budget:[['Budget','£40 / £60 per week'],['Facility',st.facility==='open'?'Level 1':'None']],commit:['Season objective: 3 graduates with 5+ games']}),
 fin:()=>({now:'Weekly books. Gate receipts average £410.',next:'Budget review at week 18.',
  moves:st.facility==='none'?[['Ask the bank for a loan',st.bank!=='none'?'In hand.':'Margaret meets the bank; the offer comes to you next week.','bank'],['Put in £6,500 of my own money','Personal money, not the club\'s. Construction could start Monday.','own'],['Ask Margaret to find a sponsor','Slow without a Commercial department: a few weeks, no promises.','spon']]:null,
  mand:['Prudent','Balanced','Ambitious'],mk:'fin',mdesc:{'Prudent':'Margaret refuses spending that risks cash.','Balanced':'Spends when the case is sound.','Ambitious':'Will run a deficit for growth.'},
  budget:[['Cash',money(st.cash)],['Weekly',money(st.net)],['Loans',st.bank==='loan'?'£15k · £110/wk':'None'],['Your own wealth',money(st.wealth)+' (separate)']],spark:true,commit:['Profitable seasons: 0/2 (three-year plan)']}),
 board:()=>({now:'Confidence '+st.board+'%. Cyril fears debt; Ann wants promotion.',next:st.bank==='board'?'Votes on your loan Wednesday.':'Quarterly review week 18.',budget:[['You',st.share+'%'],['Cyril Dunn','15%'],['Ann Booth','15%']],commit:['AGM week 31: plan and objectives reviewed']}),
 rec:()=>({vac:'Director of Football',cands:[['bill','Bill Cotter','Proven pros, quick results.',7,'£70/wk'],['sandra','Sandra Leigh','Young players with sell-on value.',6,'£60/wk']],now:'The manager scouts part-time. No shortlist.',next:st.week<=6?'Window closes Friday.':'Window reopens week 24.',
  mand:['Keep the core','Balanced','Sell for profit'],mk:'rec',mdesc:{'Keep the core':'Refuse bids for key players.','Balanced':'Sell only at a good price.','Sell for profit':'Accept fair offers; money first.'}}),
 med:()=>({vac:'Head of Medical',vol:'A volunteer physio comes on Saturdays. Injuries take longer to heal.',cost:'£60/wk',now:'—',next:'—'}),
 com:()=>({vac:'Commercial Director',vol:'Margaret handles the shirt deal herself. Nobody looks for new sponsors.',cost:'£50/wk',now:'Harrow Motors shirt deal: £2,500/season, ends week 20.',next:'Renewal from week 16.'}),
 ops:()=>({vac:'Operations Manager',vol:'Groundsman Alf (volunteer) keeps the pitch.',cost:'£45/wk',now:st.facility==='building'?`Building the youth facility: ${st.facilityWeeks} weeks left.`:'Pitch 78%, capacity 800.',next:'The Trust wants a covered terrace.',build:true}),
 comm:()=>({vac:'Community Officer',vol:'Nobody. School visits stopped.',cost:'£35/wk',now:'—',next:'—'})
};

/* ============ notes (Dutch design reasoning) ============ */
const NOTES={
 week:[['Geen goedkeuringen','De maandag vraagt je niets goed te keuren. <b>Wat de club deed</b> laat zien wat je mensen zelf besloten binnen hun mandaat en overtuiging (Joe kiest het team, transfers lopen via het Recruitment-mandaat), en wie het er niet mee eens is.'],['Jouw zetten','Wil je dat iets anders gaat, dan verander je de <b>structuur</b>: mandaat, persoon, budget, faciliteit. De link onder een melding brengt je naar de plek waar dat kan. Je eigen projecten (bank, bouw) zie je vorderen.'],['Voor jou','Alleen zaken die echt van de eigenaar zijn: een lening die jij aanvroeg, aandelen, een investeerder die jou benadert. Meestal is dit blok leeg.'],['Engine','Staf-autonomie, Work-streams, mandates, dofWork en het bestaande proposal-model voeren uit; Home toont het resultaat. Seizoensbalk = SCHED/inWindow/cup.']],
 match:[['Waarom','De zaterdag is de hartslag. De voorzitter coacht niet, maar <b>beleeft</b> de wedstrijd en kiest waar hij zelf is: bestuurskamer, tribune, of met zijn zoon. In de rust een moment met een persoon.'],['Engine','simMatch levert events, opstelling, xG, toeschouwers en recette.']],
 sun:[['Waarom','Uitkomst eerst voelen (krant, stand, reacties), dan begrijpen: "Because of you" koppelt uitslagen aan jouw <b>structurele</b> keuzes (mandaat, aanstelling, financiering), niet aan losse goedkeuringen.'],['Engine','makeNewspaper + recap + sourceRef-attributie.']],
 team:[['Waarom','Elftal en competitie op één plek. De manager kiest het team, de transfers zijn stafwerk onder jouw mandaat.']],
 club:[['Waarom','De club is een plek: een plattegrond met ruimtes. Elke ruimte: hoofd + overtuiging, NOW/NEXT, mandaat, middelen, aanstellen. Een lampje betekent een structureel probleem (vacature, blokkade), geen taak om af te vinken.']],
 town:[['Waarom','De mensen en machten buiten de club, met gezichten. Geen limiet op gesprekken: relaties groeien door wat je doet, niet door wekelijks klikken.']],
 fam:[['Waarom','Je gezin leeft zijn eigen leven en raakt de club. Vermogen is gescheiden van clubgeld.']]
};

/* V2: persistent prototype, independent of main game */
const KEY='northmarch-prototype-v2';
const base=FIX.filter(f=>f[1]!=='CUP').map(f=>[f[1],f[2]]);
for(const id of Object.keys(C))if(id!=='LHA'&&!base.some(f=>f[0]===id))base.push([id,'H']);
const PROJECTS={training:['Training ground',9000,6,'Better first-team preparation'],terrace:['Covered terrace',30000,12,'600 extra places and extra gate receipts']};
const STAFF={med:['Ellen Shaw',60,'Recovery and injury prevention'],com:['Martin Holt',50,'Sponsor acquisition'],ops:['Alf Mercer',45,'Construction and ground upkeep'],comm:['Jean Taylor',35,'Local support'],rec:['Director of Football',60,'Scout and sign players']};
const PLANS={academy:['Academy club','Develop three graduates'],promotion:['Promotion push','Finish in the top two'],community:['People’s club','Reach 80% supporter confidence'],balanced:['Stable club','Finish with more cash']};
const OPT={
 coach:[['results','Back the manager: results first'],['youth','Stand behind the academy'],['talk','Bring Joe and Lars together'],['wait','Leave selection to the manager']],
 sponsor:[['meet','Meet the sponsor personally'],['delegate','Let Margaret negotiate'],['reject','Decline the approach']],
 family:[['promise','Protect next Sunday for the family'],['invite','Invite them to the next home match'],['work','The club needs my time']],
 council:[['prepare','Commission a £500 planning proposal'],['wait','Keep the option open']],
 fans:[['local','Commit to a local youth pathway'],['listen','Meet the supporters’ trust'],['no','Make no promises']],
 finance:[['freeze','Set a prudent finance mandate'],['cash','Inject £2,000 personal capital'],['risk','Continue with the current budget']],
 board:[['review','Meet the board and review the plan'],['hold','Stand by the current strategy']],
 rival:[['meet','Open talks with the rival chairman'],['ignore','Keep our distance']],
 recruit:[['brief','Ask for a recruitment report'],['no','Keep current recruitment arrangements']]
};
const DEV={
 clubhouse:{n:'Clubhouse & matchday kiosk',cost:2400,weeks:3,upkeep:12,benefit:'Matchday refreshments: income depends on attendance.',requires:()=>true},
 lights:{n:'Floodlights',cost:4800,weeks:5,upkeep:18,benefit:'More usable training time and improved preparation.',requires:()=>true},
 gym:{n:'Recovery room',cost:3800,weeks:4,upkeep:15,benefit:'Improved recovery when medical staff are in place.',requires:()=>!!st.staff.med},
 shop:{n:'Club shop',cost:6500,weeks:6,upkeep:25,benefit:'Merchandise income grows with the supporter base.',requires:()=>st.supporterBase>=550},
 pitch:{n:'Pitch renovation',cost:3200,weeks:4,upkeep:8,benefit:'Better playing surface and modest home advantage.',requires:()=>true},
 stand:{n:'Main stand extension',cost:42000,weeks:14,upkeep:55,benefit:'1,000 additional seats; useful only with sufficient demand.',requires:()=>st.projects.terrace?.state==='open'&&st.terracePermit}
};
const UPG={
 rec:{n:'Full-time scouting team',cost:1200,wage:65,benefit:'Broader recruitment coverage and better player identification.'},
 med:{n:'Full-time medical team',cost:800,wage:45,benefit:'Additional recovery capacity.'},
 com:{n:'Commercial office',cost:1000,wage:50,benefit:'Stronger sponsor income and faster searches.'},
 ops:{n:'Professional grounds team',cost:900,wage:40,benefit:'Faster construction and improved matchday operation.'},
 comm:{n:'Community outreach team',cost:700,wage:35,benefit:'Builds the long-term supporter base.'}
};
const YN=['Adam Fletcher','Ben Clarke','Callum Reid','Daniel Holt','Elliot Mason','Finlay Webb','George Shaw','Harry Mills','Isaac Ford','Jack Bell','Kyle Green','Liam Nash','Matthew Cook','Nathan Dale','Oliver West','Peter Stone','Ryan Fox','Samuel Lane','Thomas Wood','William Cole','Aaron Pike','Charlie Reed','Dylan Hart','Edward King','Freddie Marsh','Hugo Ward','Jacob Wells','Lewis Dunn','Max Booth','Noah Hill','Oscar Price','Patrick Fry','Reuben Moss','Toby Grant','Victor Scott','Zachary Hunt'];

/* V3.5 — amateur foundation and connected player profiles */
const VOL={rec:['Ron Bennett','Volunteer scout','Local contacts and free agents.'],med:['Ellen Shaw','Volunteer physio','Basic injury assessment and recovery.'],com:['Martin Holt','Volunteer commercial lead','Local businesses and sponsor contacts.'],ops:['Alf Mercer','Volunteer groundsman','Pitch upkeep and match preparation.'],comm:['Jean Taylor','Volunteer community organiser','School visits and supporter relations.']};
ROOMDATA.acad=()=>({now:academyActive()?'Registered youth coaching and fixtures.':'Volunteer coaches run local youth football.',next:academyActive()?'Develop and promote the strongest prospects.':'Improve coaching and facilities when affordable.',mand:['Fast-track','Local roots','Sell on'],mk:'acad',mdesc:{'Fast-track':'Push the best prospects towards senior football.','Local roots':'Focus on the Harrow community.','Sell on':'Develop talent for the future.'},budget:[['Coaching','Volunteer-led'],['Facility',academyActive()?'Dedicated academy':'Shared community pitches']]});
const LEVELS=['Volunteer','Part-time','Full-time','Specialised team','Elite institution'];
const TRAITS=['Loyal','Ambitious','Professional','Community-minded','Restless','Competitive'];
const JOBS={rec:['Regional scout','Youth scout','Recruitment analyst'],med:['Physiotherapist','Rehabilitation coach','Sports scientist'],com:['Partnership officer','Sales executive','Commercial analyst'],ops:['Groundskeeper','Facilities officer','Project supervisor'],comm:['Community coach','Supporter liaison','Outreach coordinator']};
const STAFF_NAMES=['David Price','Helen West','Andrew Shaw','Sarah Ford','Michael Green','Rebecca Hill','James Nash','Susan Bell','Richard Lane','Emma Cole','Robert Dunn','Claire Moss','Stephen Webb','Jane Cook','Mark Wells','Lucy Grant'];


/* V4.4.1 — time, people, money and influence. Work competes for real weekly capacity. */
const INIT44={
 youth:{room:'acad',title:'After-school coaching programme',cost:0,hours:2,duration:6,desc:'Ask the youth coaches to prioritise an additional session using existing facilities.',risk:'Other development work may take longer.',people:'Academy'},
 business:{room:'com',title:'Meet a local business owner',cost:0,hours:2,duration:3,desc:'Introduce a local contact to the commercial lead.',risk:'No guaranteed sponsor agreement.',people:'Commercial'},
 squad:{room:'rec',title:'Review squad succession',cost:0,hours:2,duration:4,desc:'Prioritise a weak position or an upcoming contract expiry.',risk:'General scouting may be postponed. Transfers remain delegated.',people:'Recruitment · First Team'},
 local:{room:'comm',title:'Recruit local volunteers',cost:0,hours:2,duration:4,desc:'Ask the community team to organise introductions with existing local partners.',risk:'Turnout depends on local relationships.',people:'Community'},
 pitch:{room:'ops',title:'Restore the playing surface',cost:120,hours:2,duration:4,desc:'Purchase seed and materials; grounds staff carry out the restoration.',risk:'Other maintenance may be delayed.',people:'Operations'},
 recovery:{room:'med',title:'Prioritise rehabilitation',cost:0,hours:2,duration:4,desc:'Ask medical staff to concentrate on current recovery cases.',risk:'Recovery is not guaranteed.',people:'Medical'}
};

/* UX 4.6 — existing visual language, clearer hierarchy and navigation. */
const UX47={first:'Football',rec:'Scouting',acad:'Youth',fin:'Money',com:'Partners',ops:'Ground',med:'Fitness',comm:'Town',board:'Direction'};

/* UX 4.7: one department page, explicit destinations, no management dump. */
const DEPT48={
 first:[['work','Training'],['people','Staff'],['policy','Policy']],
 rec:[['work','Scouting'],['people','Staff'],['policy','Policy']],
 acad:[['work','Youth teams'],['people','Coaches'],['policy','Policy']],
 med:[['work','Treatment'],['people','Staff'],['policy','Resources']],
 com:[['work','Sponsors'],['people','Staff'],['policy','Policy']],
 ops:[['work','Facilities'],['people','Staff'],['policy','Resources']],
 comm:[['work','Partners'],['people','Staff'],['policy','Policy']],
 fin:[['work','Accounts'],['people','Staff'],['policy','Budgets']],
 board:[['work','Meetings'],['people','Board'],['policy','Direction']]
};
// Routine entries recede; staff calls (who plays, who is sold) stay visible with who disagrees.
const ROUTINE48=/Closed the weekly books|coached the registered|Volunteer coaches are running|Scouted candidates under|Contacted local businesses|Ran recovery sessions|Inspected ground|Organised school/i;

/* V4.9 permanent recruitment desk: existing watchlist and transfer executor. */
const FOCUS49={'Balanced':'Cover every position and future contracts.','Youth potential':'Find younger players with development potential.','Immediate quality':'Find stronger senior players.','Local network':'Prioritise free local players.'};
DEPT48.rec=[['work','Scouting'],['squad49','Squad plan'],['people','Staff'],['policy','Direction']];

/* V5.0: standing direction, autonomous responsibilities, evidence on return. */
const DIR50={
 com:{'Balanced':'Maintain existing partners and develop new business.','Local relationships':'Prioritise local partners, longer relationships and renewals.','Revenue growth':'Pursue larger deals; negotiations take longer.'},
 comm:{'Balanced':'Develop schools and supporters together.','Volunteer network':'Prioritise recruitment and retention of volunteers.','Supporter growth':'Prioritise outreach that builds the crowd.'},
 ops:{'Balanced':'Maintain a safe, usable ground.','Ground quality':'Prioritise a higher pitch condition, within the materials budget.','Protect cash':'Maintain essential standards; defer nonessential work.'},
 med:{'Balanced':'Balance injury reviews and prevention.','Prevention':'Prioritise preventative work when no urgent injury needs care.','Recovery':'Prioritise rehabilitation of current injuries.'}
};

/* V5.6 — the season has an ending: final-day verdict, AGM and the next ambition (Ambition → … → Outcome → New ambition).
   No parallel engine: st.plan / PLANS / planMet / advanceSeason / board / fans / relationships are the existing state. */
const AMB56={
 academy:{who:'lars',pitch:'Give me three seasons and you will see local boys in the first team.',against:()=>st.manager==='lars'?null:st.manager,no:'I am judged on results, not on graduates.'},
 promotion:{who:'ann',pitch:'Ambition or nothing. Top two, and we stop being a village club.',against:()=>'cyril',no:'Promotion bought on credit is how clubs die.'},
 community:{who:'nicola',pitch:'Cheap tickets, local lads, a club that listens. Fill Mill Lane.',against:()=>'ann',no:'Lovely. Nobody remembers a friendly club in mid-table.'},
 balanced:{who:'meg',pitch:'Two seasons in the black and we can afford anything after that.',against:()=>'nicola',no:'Supporters did not come for a balance sheet.'}
};
// Noise recedes: routine department work, youth scores and small milestones stay in the department and inbox, not on Home.
const NOISE56=/ update$|^Recruitment: |^Under-1[58] against | reaches 10 appearances|^Progress on the training ground$/;
