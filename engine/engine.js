/* European Football Simulator v1 — deterministic autonomous world.
   Real starting entities imported separately; all future events and model values are simulated.
   No browser dependencies: this module is also used by the headless validation. */
(function(root,factory){const e=factory();if(typeof module==="object"&&module.exports)module.exports=e;else root.FootballSim=e;})(typeof globalThis==="object"?globalThis:this,function(){
"use strict";
const WEEKS=46, POS=["GK","DF","MF","FW"], MIN={GK:2,DF:5,MF:5,FW:3,UNK:0};
// Calendar dates project the simulation's existing phase and tick. New browser
// careers have six summer checkpoints followed by the existing 46 league ticks.
const SUMMER_ROUNDS=6;
function calendarDate(year,tick){const d=new Date(Date.UTC(year,6,1));d.setUTCDate(d.getUTCDate()+(6-d.getUTCDay()+7)%7+7*tick);return d.toISOString().slice(0,10);}
function calendarTick(s){return s.phase==="summer"?(s.summerRound||0):SUMMER_ROUNDS+s.week;}
function summerDate(year,day){const d=new Date(calendarDate(year,0)+"T00:00:00Z");d.setUTCDate(d.getUTCDate()+day);return d.toISOString().slice(0,10);}
function calendarNow(s){return s.dailySummer&&s.phase==="summer"?summerDate(s.year,s.summerDay||0):calendarDate(s.year,calendarTick(s));}
function dailySummerActive(s){return !!s.dailySummer&&s.phase==="summer";}
function summerRemaining(s){return dailySummerActive(s)?SUMMER_ROUNDS-(s.summerRound||0):0;}
function financePeriods(s){return s.dailySummer?WEEKS+SUMMER_ROUNDS:WEEKS;}
function wageWeeks(s){return s.dailySummer?Math.max(1,WEEKS-s.week+summerRemaining(s)):Math.max(1,WEEKS-s.week)*52/WEEKS;}
function calendarReviewDue(s,x){return x.reviewDate?calendarNow(s)>=x.reviewDate:x.reviewTick!=null?calendarTick(s)>=x.reviewTick:s.week>=x.reviewWeek;}
function summerFixtures(s){if(s.summerSchedule)return s.summerSchedule;if(!s.owner)return [];const c=own(s),candidates=Object.values(s.clubs).filter(x=>x.id!==c.id&&!x.reserve&&x.country===c.country&&Math.abs(x.tier-c.tier)<=1&&x.players.length>=11).sort((a,b)=>Math.abs(a.tier-c.tier)-Math.abs(b.tier-c.tier)||a.id.localeCompare(b.id));return [2,4,5].slice(0,candidates.length).map((round,i)=>({round,opponent:candidates[i].id,home:i!==1}));}
function prepareSummer(s){if(s.dailySummer&&s.year===2026&&!s.summerDay)seedOpeningFreeMarket(s);if(s.calendarMode&&!s.summerSchedule)s.summerSchedule=summerFixtures(s);if(s.dailySummer&&s.owner&&!s.summerBaseline){const c=own(s);s.summerBaseline={date:calendarNow(s),cash:c.finance.cash,income:c.finance.income||0,expenses:c.finance.expenses||0,payroll:payroll(c),players:c.players.map(p=>({id:p.id,name:p.name,pos:p.pos,age:p.age,end:p.contractEnd})),plan:squadPlan(s).positions.map(p=>({pos:p.pos,depth:p.depth,projected:p.projected,target:p.target,quality:copy(p.quality)}))};}}
function playSummerFriendly(s,h,a){
 const home=copy(h),away=copy(a),observed=boardObserveStart(s,h,a,h.league).concat(h.league===a.league?[]:boardObserveStart(s,h,a,a.league));
 if(dailySummerActive(s)){for(const side of [home,away]){const round=s.summerRound;const bonuses={...(side.pathwaySelection?.bonuses||{})};for(const pos of POS){const pool=side.players.filter(p=>p.pos===pos&&p.injury<=0&&p.ban<=0).sort((a,b)=>coachRoleQuality(side,b)-coachRoleQuality(side,a)||a.id.localeCompare(b.id));if(round===4&&pool.length>FORMATION[pos])for(const p of pool.slice(FORMATION[pos],FORMATION[pos]*2))bonuses[p.id]=(bonuses[p.id]||0)+12;}side.pathwaySelection={...side.pathwaySelection,bonuses};}}
 const r=match(s,h.id,a.id,"FRIENDLY",true,false,false,{home,away});
 for(const {q,p,c,before} of observed){
  const simulated=(c.id===h.id?home:away).players.find(x=>x.id===p.id),after=simulated&&performance(simulated),minutes=(after?.observedMinutes||0)-before.observedMinutes;
  if(minutes<=0){q.misses=(q.misses||0)+1;delete q.due;continue;}
  const scout=scoutNetwork(own(s)).find(x=>x.id===q.scoutId);if(!scout)continue;
  const stats=Object.fromEntries(["goals","assists","shots","xg","passes","completedPasses","tackles","interceptions","saves","goalsAgainst"].map(k=>[k,after[k]-before[k]]));
  q.reports=(q.reports||[]).filter(x=>x.fixture);q.reports.push({kind:"friendly",fixture:{year:s.year,week:s.week,date:calendarNow(s),kind:"friendly",home:r.h,away:r.a,hg:r.hg,ag:r.ag},club:c.id,minutes,stats,scout:scout.name,observations:q.reports.length+1,confidence:Math.min(65,25+q.reports.length*10),outlook:"Observed pre-season friendly",asOf:calendarNow(s)});
  q.observations=q.reports.length;q.misses=0;delete q.due;logOwner(s,"Scouting report: "+p.name+" — "+minutes+" friendly minutes observed.");
 }
 // Competitive stats and bans are deliberately not carried forward.
 for(const [actual,played] of [[h,home],[a,away]]){for(const p of actual.players){const q=played.players.find(x=>x.id===p.id);if(q){p.fitness=q.fitness;p.injury=q.injury;p.seasonInjuryWeeks=q.seasonInjuryWeeks||0;}}actual.seasonInjuries=played.seasonInjuries||0;actual.seasonInjuryWeeks=played.seasonInjuryWeeks||0;}
 return {...r,friendly:true,date:calendarNow(s),attendance:0};
}
function summerFriendly(s,round){
 if(![2,4,5].includes(round))return null;
 const f=summerFixtures(s).find(x=>x.round===round),c=own(s),used=new Set([c.id]);let ownerMatch=null;
 if(f){const opp=s.clubs[f.opponent];used.add(opp.id);ownerMatch=playSummerFriendly(s,f.home?c:opp,f.home?opp:c);}
 // The rest of the pyramid has preparation fixtures too, independent of
 // who the president scouts. Pair from each seeded schedule; never double-book.
 const index=[2,4,5].indexOf(round);
 if(dailySummerActive(s)){for(const l of Object.values(s.leagues)){const pool=l.clubs.filter(id=>!used.has(id)&&s.clubs[id].players.length>=11);if(pool.length>1){const offset=index%pool.length;pool.push(...pool.splice(0,offset));for(let i=0;i+1<pool.length;i+=2){used.add(pool[i]);used.add(pool[i+1]);playSummerFriendly(s,s.clubs[pool[i]],s.clubs[pool[i+1]]);}}}return ownerMatch;}
 for(const l of Object.values(s.leagues)){const rounds=s.schedules[l.id]||[],pairs=rounds[index%Math.max(1,rounds.length)]||[];
  for(const [h,a] of pairs){if(used.has(h)||used.has(a))continue;const home=s.clubs[h],away=s.clubs[a];if(home.players.length<11||away.players.length<11)continue;used.add(h);used.add(a);playSummerFriendly(s,home,away);}
 }
 return ownerMatch;
}
const FORMATION={GK:1,DF:4,MF:4,FW:2};
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const copy=x=>JSON.parse(JSON.stringify(x));
const cash=n=>Math.round(n/1000)*1000;
const lowTier=c=>c.country==="ENG"&&c.tier>=5;
const reserveFor=c=>Math.max(c.country==="ENG"&&c.tier>=3?5000:600000,Math.round(c.finance.revenue*.065));
const tierFloor=c=>lowTier(c)?10:300;
const salaryFloor=c=>lowTier(c)?20:1000;
const initialDemand=c=>Math.round((c.capacity||12000)*(lowTier(c)?.48:clamp(.45+((c.rating||65)-55)/65,.4,.94)));
const capacityAdd=c=>lowTier(c)?Math.max(100,Math.round((c.capacity||500)*.20/50)*50):1500;
const investmentCost=(c,type,level)=>Math.max(1000,cash(Math.max(lowTier(c)?3000:250000,c.finance.revenue*.045)*(1+level*.45)*(type==="stadium"?2:1)));
const age=p=>p.age==null?25:p.age;
const stats=()=>({apps:0,starts:0,minutes:0,goals:0,assists:0,yellow:0,red:0});
const tableRow=id=>({id,p:0,w:0,d:0,l:0,gf:0,ga:0,pts:0});
const mean=a=>a.length?a.reduce((s,x)=>s+x,0)/a.length:0;
const cmp=(a,b)=>b.pts-a.pts||(b.gf-b.ga)-(a.gf-a.ga)||b.gf-a.gf||a.id.localeCompare(b.id);

// Deterministic fictional identities. Never consume the match RNG for names or profiles.
const NAME_BANK={
 ENG:["Oliver Jack Harry Charlie Alfie George Jacob Thomas Henry Oscar Theo Arthur Freddie Max Isaac Lucas Ethan Noah Liam Mason Archie Finley Lewis Adam Samuel Ben Callum Ryan Josh Elliot Dylan Reuben Ellis Jude Toby Alex","Smith Jones Taylor Brown Williams Wilson Davies Evans Thomas Johnson Walker Wright Robinson Thompson White Hughes Green Hall Lewis Clarke Turner Hill Cooper Ward Baker Harris Morgan King Young Allen Scott Price Wood Carter Mitchell Bell Kelly Brooks Foster Bennett Shaw Cook Reed Palmer Russell"],
 NLD:["Daan Bram Sem Finn Luuk Mees Jesse Thijs Niels Lars Tijn Gijs Stijn Sven Wout Joris Jens Jelle Milan Ruben Teun Siem Koen Bas Pepijn Sander Floris Jip Mats Joost","de Jong Jansen|van Dijk|Bakker|Visser|Smit|Meijer|de Boer|Mulder|de Groot|Bos|Vos|Peters|Hendriks|van Leeuwen|van den Berg|Dekker|van der Meer|van Vliet|van der Linden|Verhoeven|Dijkstra|van Dam|Hoekstra|van der Horst|Koster|Prins|Schouten|Kuiper|van Beek|van der Heijden|Willems|Vink|van Loon|de Graaf|van der Wal"],
 DEU:["Lukas Leon Finn Paul Elias Felix Julian Jonas Noah Emil Anton Ben Luis Erik Niklas Jan Moritz David Mats Tim Luca Jannis Tobias Simon Maximilian Oskar Anton Kilian","Müller Schmidt Schneider Fischer Weber Meyer Wagner Becker Schulz Hoffmann Koch Richter Wolf Klein Schröder Neumann Schwarz Zimmermann Braun Krüger Hartmann Lange Werner Schmitz Krause Lehmann Vogt Keller Bergmann"],
 FRA:["Louis Gabriel Jules Arthur Raphaël Hugo Léo Nathan Adam Maxime Antoine Théo Mathis Noé Émile Lucas Enzo Romain Baptiste Yanis Clément Victor Paul Alexis Adrien Rémi","Martin Bernard Thomas Petit Robert Richard Durand Dubois Moreau Laurent Simon Michel Lefèvre Leroy Roux David Bertrand Morel Fournier Girard André Mercier Dupont Lambert Bonnet Faure Fontaine Chevalier Gauthier"],
 ESP:["Alejandro Daniel Pablo Hugo Álvaro Diego Adrián Marcos Mateo Sergio David Mario Javier Iker Martín Lucas Jorge Miguel Carlos Nico Raúl Bruno Héctor Rubén Víctor Marc","García Rodríguez González Fernández López Martínez Sánchez Pérez Gómez Martín Jiménez Ruiz Hernández Díaz Moreno Muñoz Álvarez Romero Alonso Gutiérrez Navarro Torres Domínguez Ramos Gil Serrano Molina Morales Ortega"],
 ITA:["Lorenzo Matteo Leonardo Luca Alessandro Andrea Marco Gabriele Riccardo Tommaso Francesco Federico Davide Simone Filippo Niccolò Pietro Mattia Edoardo Giulio Antonio Elia Stefano Samuele","Rossi Russo Ferrari Esposito Bianchi Romano Colombo Ricci Marino Greco Bruno Gallo Conti De Luca|Mancini|Costa|Giordano|Rizzo|Lombardi|Moretti|Barbieri|Fontana|Santoro|Mariani|Rinaldi|Caruso|Ferrara|Monti|Villa"],
 BEL:["Mathis Louis Arthur Victor Jules Noah Elias Milan Lucas Liam Theo Lars Daan Robbe Wout Senne Jelle Tuur Seppe Arne","Peeters|Janssens|Maes|Jacobs|Mertens|Willems|Claes|Goossens|Wouters|De Smet|Van den Broeck|Vermeulen|Van Damme|De Clercq|Hermans|Dumont|Leclercq|Dubois|Lambert|De Vos"],
 SCO:["Callum Finlay Ross Ewan Angus Fraser Hamish Lewis Rory Scott Jamie Alasdair Cameron Liam Logan Dylan Connor Aaron Gregor","Campbell Stewart Robertson Anderson MacDonald Scott Murray Reid Clark Ross Morrison Paterson Graham Fraser MacLeod McKenzie Davidson Henderson Ferguson Cameron"],
 WAL:["Rhys Owain Dylan Gethin Iwan Morgan Tomos Harri Cai Elis Evan Ioan Lloyd Osian Gruffydd Jac Dafydd","Jones Williams Davies Evans Thomas Roberts Hughes Lewis Morgan Griffiths Edwards Owen Jenkins Price Phillips Rees Lloyd Powell Parry"],
 IRL:["Sean Cian Conor Oisin Liam Eoin Finn Ronan Darragh Fionn Patrick Cillian Tadhg Niall James Aidan Declan","Murphy Kelly|O'Sullivan|Walsh|Smith|O'Brien|Byrne|Ryan|O'Connor|O'Neill|Doyle|McCarthy|Gallagher|Doherty|Kennedy|Quinn|Murray|Lynch|Duffy"],
 PRT:["João Tiago Diogo Miguel André Pedro Gonçalo Luís Rodrigo Francisco Afonso Tomás Rafael Nuno Bruno Duarte","Silva Santos Ferreira Pereira Oliveira Costa Rodrigues Martins Jesus Sousa Fernandes Gonçalves Gomes Lopes Marques Alves Almeida Ribeiro Pinto Carvalho"],
 BRA:["Lucas Gabriel Pedro Matheus João Felipe Rafael Vinícius Bruno Thiago Gustavo Arthur Enzo Leonardo Daniel Caio","Silva Santos Oliveira Souza Pereira Lima Costa Ferreira Rodrigues Almeida Gomes Ribeiro Carvalho Martins Rocha Alves Barbosa Teixeira"],
 ARG:["Mateo Santiago Bautista Benjamín Joaquín Thiago Lautaro Nicolás Agustín Tomás Facundo Lucas Ignacio Valentín Emiliano","González Rodríguez Gómez Fernández López Díaz Martínez Pérez García Sánchez Romero Sosa Álvarez Torres Ruiz Acosta Benítez Medina"],
 MAR:["Youssef Hamza Amine Adam Bilal Ilyas Mehdi Anas Zakaria Omar Ayoub Ismail Rayan Sami Karim","El Amrani|Bennani|Alaoui|El Idrissi|Berrada|Chafai|Mansouri|Ziani|Bouzidi|El Fassi|Tazi|Haddad|Bouchta|Amrabat|Hajji|Benkirane"],
 TUR:["Emir Kerem Arda Yusuf Eren Mert Can Kaan Deniz Baran Ali Mehmet Ömer Burak Emre","Yılmaz Kaya Demir Çelik Şahin Yıldız Yıldırım Öztürk Aydın Özdemir Arslan Doğan Kılıç Aslan Koç Kurt"],
 POL:["Jakub Kacper Mateusz Jan Michał Adam Piotr Tomasz Filip Szymon Antoni Dawid Patryk Bartosz","Nowak Kowalski Wiśniewski Wójcik Kowalczyk Kamiński Lewandowski Zieliński Szymański Woźniak Dąbrowski Kozłowski Jankowski Mazur"],
 DEN:["Mads Emil Magnus Oliver Frederik Christian Mathias Victor Tobias Oscar Lucas Andreas Rasmus Nikolaj","Jensen Nielsen Hansen Pedersen Andersen Christensen Larsen Sørensen Rasmussen Jørgensen Petersen Madsen Kristensen Olsen"],
 SWE:["Lucas Elias Oscar William Hugo Liam Noah Emil Viktor Alexander Axel Filip Anton Erik Gustav","Andersson Johansson Karlsson Nilsson Eriksson Larsson Olsson Persson Svensson Gustafsson Pettersson Jonsson Lindberg"],
 NOR:["Magnus Emil Oliver Jakob Lukas Filip Henrik Sander Elias Mathias Jonas Tobias Martin","Hansen Johansen Olsen Larsen Andersen Pedersen Nilsen Kristiansen Jensen Karlsen Johnsen Berg Eriksen"],
 NGA:["Chinedu Emeka Chukwuemeka Ifeanyi Samuel David Emmanuel Daniel Victor Tobi Chima Obinna","Okafor Okeke Eze Nwosu Okoro Adeyemi Balogun Ogunleye Ojo Obi Uche Nnamani Onyekachi"],
 GHA:["Kwame Kofi Kojo Kwesi Yaw Kwaku Emmanuel Joseph Samuel Daniel Isaac Michael","Mensah Owusu Asante Boateng Osei Appiah Addo Frimpong Agyeman Darko Adjei Badu"],
 SEN:["Mamadou Moussa Cheikh Ibrahima Abdoulaye Ousmane Pape Saliou Amadou Babacar","Diop Ndiaye Fall Faye Sow Ba Diallo Seck Gueye Sarr Cissé Thiam"],
 JPN:["Haruto Yuto Sota Ren Kaito Riku Yuki Daiki Takumi Shota Hiroto","Sato Suzuki Takahashi Tanaka Watanabe Ito Yamamoto Nakamura Kobayashi Kato Yoshida"],
 USA:["Ethan Mason Noah Liam Jackson Logan Aiden Jacob Caleb Owen Luke Miles Julian","Johnson Williams Brown Jones Miller Davis Wilson Anderson Thomas Moore Jackson White Harris Martin"],
 CRO:["Luka Ivan Mateo Josip Marko Nikola Filip Ante Marin Petar Karlo","Horvat Kovačević Babić Marić Novak Jurić Kovačić Vuković Knežević Marković"],
 SRB:["Luka Nikola Stefan Marko Aleksandar Filip Miloš Nemanja Petar Jovan","Jovanović Petrović Nikolić Marković Đorđević Stojanović Ilić Pavlović Savić"],
 AUT:["Lukas Leon Felix David Julian Paul Maximilian Simon Tobias Elias","Gruber Huber Bauer Wagner Müller Pichler Steiner Moser Mayer Hofer"],
 SUI:["Luca Noah Leon Elias Matteo Nico Julian Yann Gabriel Louis","Müller Meier Schmid Keller Weber Huber Meyer Steiner Fischer Dubois"]
};
const NATION_LABEL={ENG:"England",NLD:"Netherlands",DEU:"Germany",FRA:"France",ESP:"Spain",ITA:"Italy",BEL:"Belgium",SCO:"Scotland",WAL:"Wales",IRL:"Ireland",PRT:"Portugal",BRA:"Brazil",ARG:"Argentina",MAR:"Morocco",TUR:"Türkiye",POL:"Poland",DEN:"Denmark",SWE:"Sweden",NOR:"Norway",NGA:"Nigeria",GHA:"Ghana",SEN:"Senegal",JPN:"Japan",USA:"United States",CRO:"Croatia",SRB:"Serbia",AUT:"Austria",SUI:"Switzerland"};
// Preserve multi-word surnames; mixed rows use explicit pipe-separated entries.
NAME_BANK.NLD[1]="de Jong|Jansen|van Dijk|"+NAME_BANK.NLD[1].split("|").slice(1).join("|");
NAME_BANK.ITA[1]="Rossi|Russo|Ferrari|Esposito|Bianchi|Romano|Colombo|Ricci|Marino|Greco|Bruno|Gallo|Conti|De Luca|"+NAME_BANK.ITA[1].split("|").slice(1).join("|");
NAME_BANK.IRL[1]="Murphy|Kelly|"+NAME_BANK.IRL[1].split("|").slice(1).join("|");
const BANK=Object.fromEntries(Object.entries(NAME_BANK).map(([k,[first,last]])=>[k,[first.split(" "),last.includes("|")?last.split("|"):last.split(" ")]]));
const LOCAL_ORIGINS={ENG:["ENG","ENG","ENG","ENG","SCO","WAL","IRL","NGA","GHA","POL"],NLD:["NLD","NLD","NLD","NLD","BEL","MAR","TUR","DEU","SEN"],DEU:["DEU","DEU","DEU","DEU","TUR","POL","AUT","CRO"],FRA:["FRA","FRA","FRA","FRA","MAR","SEN","BEL","GHA"],ESP:["ESP","ESP","ESP","ESP","ARG","BRA","PRT","MAR"],ITA:["ITA","ITA","ITA","ITA","CRO","SRB","ARG","BRA"]};
function hash01(str){let h=2166136261;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619);}h^=h>>>16;h=Math.imul(h,0x85ebca6b);h^=h>>>13;return (h>>>0)/4294967296;}
const skillNames=["pace","finishing","passing","dribbling","defending","physical","goalkeeping","stamina"];
const skillOffsets={GK:[-16,-27,-3,-14,-8,3,13,0],DF:[0,-15,0,-6,9,7,-27,4],MF:[1,-3,10,7,0,-1,-27,6],FW:[7,10,-3,6,-14,2,-27,3],UNK:[0,0,0,0,0,0,-15,0]};
function nationLabel(n){return NATION_LABEL[n]||n||"Unknown";}
function potentialFor(p){
 const a=age(p),r=p.rating||45,key=String(p.id),roll=hash01(key+":potential-tier"),growth=hash01(key+":growth");
 const cap=roll<.0005?99:roll<.005?94:89;
 const room=a<=23?2+Math.round(13*growth*growth)+(roll<.005?12:0):a<=27?Math.round(5*growth):0;
 const exceptional=a<=21&&r>=60&&roll<.005?(roll<.0005?95+Math.floor(growth*5):90+Math.floor(growth*5)):0;
 return Math.max(r,exceptional,Math.min(cap,r+room));
}
// Public analysis uses observed performance only. Hidden development capacity is never
// used by scout reports or recruitment ranking.
function performance(p){
 const totals={minutes:0,apps:0,goals:0,assists:0,shots:0,xg:0,onTarget:0,passes:0,completedPasses:0,tackles:0,interceptions:0,saves:0,goalsAgainst:0,observedMinutes:0};
 for(const row of Object.values(p.season||{}))for(const k of Object.keys(totals))totals[k]+=(["goals","assists","shots","xg","onTarget"].includes(k)?row["observed_"+k]:row[k])||0;
 const n=totals.observedMinutes,per=k=>n>=90?totals[k]*90/n:null;
 return {...totals,goals90:per("goals"),assists90:per("assists"),xg90:per("xg"),shots90:per("shots"),tackles90:per("tackles"),interceptions90:per("interceptions"),saves90:per("saves"),passPct:totals.passes?100*totals.completedPasses/totals.passes:null,savePct:totals.saves+totals.goalsAgainst?100*totals.saves/(totals.saves+totals.goalsAgainst):null};
}
function evidenceScore(p){
 const d=performance(p),w=clamp(d.observedMinutes/900,0,1);
 const raw=p.pos==="FW"?(d.xg90||0)*12+(d.assists90||0)*8:p.pos==="MF"?(d.assists90||0)*10+(d.passPct||0)*.07+(d.interceptions90||0)*.6:p.pos==="DF"?(d.tackles90||0)*1.2+(d.interceptions90||0)*1.2:p.pos==="GK"?(d.savePct||0)*.10:0;
 return raw*w;
}
// Position-specific benchmarks use only observed match data with sufficient minutes.
const ROLE_METRICS={FW:{Finisher:["xg90","goals90"],Creator:["assists90","xg90"]},MF:{Playmaker:["assists90","passPct"],"Ball winner":["tackles90","interceptions90"]},DF:{Stopper:["tackles90","interceptions90"],"Ball-playing defender":["passPct","interceptions90"]},GK:{"Shot stopper":["savePct","saves90"]}};
function benchmarkIndex(s){
 const groups=new Map(),data=new Map();
 for(const {p,c} of allPlayers(s)){
  const d=performance(p);data.set(p.id,d);
  for(const league of Object.keys(p.season||{})){
   const sample=performance({...p,season:{[league]:p.season[league]}});
   if(sample.observedMinutes<900)continue;
   const key=league+":"+p.pos;if(!groups.has(key))groups.set(key,[]);groups.get(key).push(sample);
  }
 }
 const sorted=new Map();
 for(const [key,rows] of groups){const metrics=new Map();for(const k of Object.keys(rows[0])){const a=rows.map(d=>d[k]).filter(Number.isFinite).sort((a,b)=>a-b);metrics.set(k,a);}sorted.set(key,{count:rows.length,metrics});}
 const strengthByLeague={};for(const l of Object.values(s.leagues))strengthByLeague[l.id]=mean(l.clubs.map(id=>strength(s.clubs[id])));
 return {data,sorted,strengthByLeague};
}
function percentile(a,v){if(!a||a.length<8||!Number.isFinite(v))return null;let lo=0,hi=a.length;while(lo<hi){const m=(lo+hi)>>1;if(a[m]<v)lo=m+1;else hi=m;}const lower=lo;hi=a.length;while(lo<hi){const m=(lo+hi)>>1;if(a[m]<=v)lo=m+1;else hi=m;}return Math.round(100*(lower+(lo-lower)/2)/a.length);}
function moneyballProfile(s,p,c,target=c,index=benchmarkIndex(s)){
 const d=index.data.get(p.id)||performance(p),entries=Object.entries(p.season||{}).sort((a,b)=>(b[1].observedMinutes||0)-(a[1].observedMinutes||0)),league=entries[0]?.[0]||c.league;
 const sample=entries.length?performance({...p,season:{[league]:entries[0][1]}}):d;
 const group=index.sorted.get(league+":"+p.pos),metrics={};
 if(sample.observedMinutes>=900&&group)for(const k of ["goals90","xg90","assists90","shots90","passPct","tackles90","interceptions90","savePct","saves90"])metrics[k]=percentile(group.metrics.get(k),sample[k]);
 const roles=Object.entries(ROLE_METRICS[p.pos]||{}).map(([name,keys])=>({name,score:keys.every(k=>Number.isFinite(metrics[k]))?Math.round(mean(keys.map(k=>metrics[k]))):null})).sort((a,b)=>(b.score??-1)-(a.score??-1));
 const best=roles[0]?.score??null,level=index.strengthByLeague[league],targetLevel=index.strengthByLeague[target.league],adjustment=Number.isFinite(level)&&Number.isFinite(targetLevel)?clamp((level-targetLevel)*1.4,-35,15):0;
 const adjusted=best===null?null:Math.round(clamp(best+adjustment,0,100));
 const annualCost=p.value/3+signingWage(p,target)*52;
 const valueScore=adjusted===null?null:Math.round(adjusted/Math.max(.1,annualCost/1e6)*10)/10;
 return {league,minutes:sample.observedMinutes,cohort:group?.count||0,metrics,roles,adjusted,adjustment,valueScore,annualCost,level,targetLevel};
}
function scoutNetwork(c){
 if(!c.scoutNetwork){ensureClubPeople(c);const q=c.staff.recruitment,foreign=["ENG","NLD","FRA","ESP","DEU","ITA"].filter(x=>x!==c.country);c.scoutNetwork=[{id:c.id+":lead",name:c.staffPeople.recruitment.name,quality:q,region:c.country,specialty:"All positions"},{id:c.id+":youth",name:personName(c.id+":youth-scout",c.country),quality:clamp(q-5,25,95),region:c.country,specialty:"Youth"},{id:c.id+":external",name:personName(c.id+":external-scout",foreign[0]),quality:clamp(q-8,25,95),region:foreign[Math.floor(hash01(c.id+":scout-region")*foreign.length)],specialty:"Defence"}];}
 return c.scoutNetwork;
}
function scoutReport(s,p,source,viewer,observations=0,scout=null){
 const d=performance(p),ageYears=age(p),quality=clamp((scout?.quality||viewer?.staff?.recruitment||35)+(scout?.region===source?.country?8:0)+(scout?.specialty==="Youth"&&ageYears<=23?6:scout?.specialty==="Defence"&&["DF","GK"].includes(p.pos)?6:0),25,99);
 const observed=source?.id===viewer?.id?Math.max(3,observations):observations;
 const confidence=clamp(Math.round(15+quality*.28+Math.min(25,d.observedMinutes/72)+Math.min(30,observed*10)),10,95);
 const error=(hash01(String(scout?.id||viewer?.id)+":"+p.id+":"+s.year+":scout")-.5)*2*(100-confidence)/9;
 const trend=p.development?.lastChange||0;
 const keys=p.pos==="FW"?["finishing","pace"]:p.pos==="MF"?["passing","dribbling"]:p.pos==="DF"?["defending","physical"]:["goalkeeping"];const skillSignal=mean(keys.map(k=>p.skills?.[k]??p.rating))-p.rating;
 const upside=(ageYears<=21?3:ageYears<=25?1:ageYears>=31?-3:0)+clamp(trend,-3,3)+clamp(evidenceScore(p)/5,0,2)+clamp(skillSignal/8,-1,2)+error;
 const outlook=confidence<40?"Insufficient evidence":upside>=4?"Strong development signals":upside>=1.5?"Room to develop":upside<=-2?"Decline risk":"Established / uncertain";
 return {confidence,outlook,observations:observed,quality,minutes:d.observedMinutes,trend:observed>=1?trend:null,asOf:s.year+":"+s.week,scout:scout?.name||"Recruitment desk"};
}
function scoutStatus(s,p,source){
 const viewer=s.owner?s.clubs[s.owner.club]:null,record=s.owner?.scouting?.[p.id];
 return record?.reports?.at(-1)||scoutReport(s,p,source,viewer,record?.observations||0);
}
function requestScout(s,id,scoutId,automatic=false){
 live(s);const c=own(s),free=(s.freeAgents||[]).find(p=>p.id===id),found=allPlayers(s).find(x=>x.p.id===id)||(free?{p:free,c:s.clubs[free.previousClub]||c}:null);if(!found)throw Error("Player unavailable");
 s.owner.scouting=s.owner.scouting||{};const q=s.owner.scouting[id]||{observations:0};
 if(q.due!=null)throw Error("Already assigned");if(q.observations>=3)throw Error("Three reports completed; review the evidence");
 if(Object.values(s.owner.scouting).filter(x=>x.due!=null).length>=3)throw Error("All three scouting assignments are occupied");
 const network=scoutNetwork(c),busy=new Set(Object.values(s.owner.scouting).filter(x=>x.due!=null).map(x=>x.scoutId));const scout=scoutId?network.find(x=>x.id===scoutId):network.find(x=>!busy.has(x.id));if(!scout)throw Error("Scout unavailable");if(busy.has(scout.id)){const pending=Object.values(s.owner.scouting).find(x=>x.due!=null&&x.scoutId===scout.id);if(automatic||!pending?.automatic)throw Error("Scout unavailable");delete pending.due;}q.automatic=automatic;q.scoutId=scout.id;q.due=2;q.name=found.p.name;s.owner.scouting[id]=q;logOwner(s,scout.name+" assigned to "+q.name+". Report due in two playing weeks.");
}
function advanceScouting(s,summerDesk=false){
 if(!s.owner?.scouting)return;
 for(const [id,q] of Object.entries(s.owner.scouting))if(q.boardTask){if(q.due==null)continue;if(dailySummerActive(s)&&!!(q.freeTask||q.deskTask)!==summerDesk)continue;if(q.deskTask){if(--q.due<=0){delete q.due;delete q.deskTask;const source=s.clubs[q.sourceClub],p=source?.players.find(p=>p.id===id),scout=scoutNetwork(own(s)).find(x=>x.id===q.scoutId);if(p&&scout){const reports=q.reports||(q.reports=[]);reports.push({...scoutReport(s,p,source,own(s),1,scout),kind:"preliminary-review",year:s.year,date:calendarNow(s),minutes:0});logOwner(s,"Scouting report: "+p.name+" — preliminary assessment; live observation still required.");}}continue;}if(q.freeTask){
 const p=(s.freeAgents||[]).find(p=>p.id===id);if(!p){delete q.due;continue;}
 if(--q.due<=0){delete q.due;const scout=scoutNetwork(own(s)).find(x=>x.id===q.scoutId);if(!scout)continue;
 const previous=s.clubs[p.previousClub]||own(s),reports=q.reports||(q.reports=[]),n=reports.filter(x=>x.kind==="free-review"&&x.year===s.year).length+1;
 const report=scoutReport(s,p,previous,own(s),n,scout);
 reports.push({...report,kind:"free-review",year:s.year,week:s.week,...(s.calendarMode?{date:calendarNow(s)}:{}),minutes:0,publicMinutes:performance(p).observedMinutes,outlook:"Unattached player assessment: "+report.outlook});
 q.observations=reports.length;logOwner(s,"Scouting assessment: "+p.name+" — unattached; no live match observed.");}
 }else if(!s.clubs[q.sourceClub]?.players.some(p=>p.id===id)||recruitmentClock(s)-q.assigned>5)delete q.due;}else if(!summerDesk&&q.due!=null&&--q.due<=0){
  delete q.due;const free=(s.freeAgents||[]).find(p=>p.id===id),f=allPlayers(s).find(x=>x.p.id===id)||(free?{p:free,c:s.clubs[free.previousClub]||own(s)}:null);if(!f)continue;q.observations++;const viewer=own(s),scout=scoutNetwork(viewer).find(x=>x.id===q.scoutId);q.reports=q.reports||[];q.reports.push(scoutReport(s,f.p,f.c,viewer,q.observations,scout));logOwner(s,"Scouting report: "+f.p.name+" — "+scoutStatus(s,f.p,f.c).outlook+".");
 }
}
function playerProfile(p,c){
 const key=String(p.id),base=p.rating||45,position=p.pos in skillOffsets?p.pos:"UNK",offs=skillOffsets[position];
 if(!p.real&&!p.identityVersion){
  const origin=p.nation in BANK?p.nation:c.country,bank=LOCAL_ORIGINS[origin]||[origin in BANK?origin:"ENG"];
  const nation=hash01(key+":local")<.82?(origin in BANK?origin:"ENG"):bank[Math.floor(hash01(key+":origin")*bank.length)];
  const names=BANK[nation]||BANK.ENG;
  p.nation=nation;p.name=names[0][Math.floor(hash01(key+":first")*names[0].length)]+" "+names[1][Math.floor(hash01(key+":last")*names[1].length)];
  p.identityVersion=1;
 }
 if(!p.skills){
  p.skills=Object.fromEntries(skillNames.map((k,i)=>[k,clamp(Math.round(base+offs[i]+(hash01(key+":"+k)-.5)*22),1,99)]));
  p.potential=potentialFor(p);
  p.foot=hash01(key+":foot")<.24?"Left":hash01(key+":both")<.06?"Both":"Right";
 }
 return p;
}

// Reputation is deliberately independent of current squad rating and cash.
function tierReputation(c){const t=c.tier||1;return c.country==="ENG"?([0,77,59,48,41,33,28,24,20,16,12][t]||10):c.country==="NLD"?(t===1?61:43):c.country==="FRA"?(t===1?70:49):(t===1?75:55);}
function initialReputation(c){const t=c.tier||1,typical=[0,73,65,60,55,50,46,42,38,34,31][t]||31;return clamp(Math.round(tierReputation(c)+((c.rating||typical)-typical)*.85+clamp(Math.log2(Math.max(200,c.capacity||1000)/(t===1?20000:t===2?10000:1000))*2,-7,7)),5,98);}
function reputation(c){return c.reputation??initialReputation(c);}
function reputationLabel(c){const r=reputation(c);return r>=88?"World elite":r>=76?"International":r>=64?"Established top-flight":r>=49?"National":r>=32?"Professional":r>=19?"Regional":"Local";}
function reputationYear(c,oldRep,rank,size,previousTier){
 const performance=1-(rank-1)/Math.max(1,size-1),delta=performance>.75?3:performance>.45?1:performance<.20?-2:0;
 const transition=c.tier<previousTier?5:c.tier>previousTier?-5:0;
 const target=tierReputation(c)+(performance-.5)*12+clamp(c.sportingPrestige||0,-5,9);
 return clamp(Math.round(oldRep+delta+transition+clamp((target-oldRep)*.08,-2,2)),5,98);
}
function playerPrestige(p){return Math.max(p.rating||30,p.peakReputation||0);}
// Smooth career-status curve; do not treat a new season as lack of playing time.
function careerFloor(p){
 const a=age(p),prestige=playerPrestige(p),minutes=Object.values(p.season||{}).reduce((n,x)=>n+(x.minutes||0),0);
 const known=minutes>0?minutes:p.lastSeasonMinutes;
 const easing=(a>=34?10:a>=31?6:a<=22?4:0)+(Number.isFinite(known)&&known<450?2:0);
 const gap=clamp(28-(prestige-40)*.42,11,30);
 const ambition=a<=26?Math.max(0,prestige-72)*.35:0;
 return Math.max(0,prestige-gap+ambition-easing-Math.min(5,p.unattachedYears||0));
}

function careerPreference(p){const x=hash01(p.id+":career-priority");return x<.3?"minutes":x<.55?"ambition":x<.78?"earnings":"stability";}
function recruitmentIdentity(c){const x=hash01(c.id+":recruitment-identity");return c.recruitmentIdentity|| (x<.3?"development":x<.55?"trading":x<.8?"balanced":"immediate");}
function careerFit(p,seller,buyer){
 const peers=buyer.players.filter(q=>q.pos===p.pos).sort((a,b)=>b.rating-a.rating),cut=peers[(FORMATION[p.pos]||1)-1]?.rating||strength(buyer)-5;
 const minutes=clamp((p.rating-cut+5)/10,0,1),prestige=clamp((reputation(buyer)-reputation(seller))/20,-1,1);
 const pay=clamp((signingWage(p,buyer)/Math.max(1,p.wage)-1),0,1),europe=buyer.europeAccess?1:0;
 const preference=careerPreference(p),fit=preference==="minutes"?minutes*5+prestige:preference==="ambition"?prestige*4+europe*2+minutes:preference==="earnings"?pay*4+minutes:minutes*2+prestige+(seller.country===buyer.country?2:0);
 return fit;
}
function recruitmentFit(c,p){const a=age(p),id=recruitmentIdentity(c);return (id==="development"?(a<=23?4-(a-18)*.3:-Math.max(0,a-24)*.6):id==="trading"?(a<=25?3:-Math.max(0,a-25)*.7):id==="immediate"?(a>=24&&a<=29?2:-1):0)+(a<=21?(c.commissionerYouth?.recruitment||0):0);}

function playerInterest(p,seller,buyer){
 const target=reputation(buyer),origin=reputation(seller),a=age(p),prestige=playerPrestige(p);
 const easing=a>=34?10:a>=31?6:a<=22?5:0;
 if(target<careerFloor(p))return {ok:false,reason:"Player considers this club below his career level (needs reputation "+Math.ceil(careerFloor(p))+")."};
 if(origin-target>14+easing&&prestige>target+12)return {ok:false,reason:"Player prefers a club with a stronger reputation."};
 return {ok:true,reason:"Open to joining",preference:careerPreference(p)};
}
function personName(id,nation){const names=BANK[nation]||BANK.ENG;return names[0][Math.floor(hash01(id+":staff:first")*names[0].length)]+" "+names[1][Math.floor(hash01(id+":staff:last")*names[1].length)];}
function staffIdentity(p,c,role){
 if(p.real)return p;
 const id=String(p.id||("staff:"+c.id+":"+role));p.id=id;
 if(!p.personVersion){p.nation=p.nation||c.country;p.name=personName(id,p.nation);p.age=34+Math.floor(hash01(id+":staff:age")*25);p.personVersion=1;}
 return p;
}
function ensureClubPeople(c){
 c.staffPeople=c.staffPeople||{};
 for(const role of ["assistant","recruitment","medical"]){if(!c.staffPeople[role])c.staffPeople[role]=staffIdentity({id:"staff:"+c.id+":"+role,real:false},c,role);}
 if(!c.coach)c.coach=staffIdentity({id:"staff:"+c.id+":head",quality:coachQuality(c),style:"balanced",real:false},c,"head");
 else staffIdentity(c.coach,c,"head");
}
function migrateClubIdentity(s,data){
 if(s.clubIdentityVersion===1)return;
 const original=new Map((data?.clubs||[]).map(c=>[c.id,c]));
 const past=(s.history||[]).slice().reverse();
 for(const c of Object.values(s.clubs)){
  ensureClubPeople(c);
  if(!Number.isFinite(c.reputation)){
   const start=original.get(c.id)||c;let rep=initialReputation(start),lastTier=start.tier;
   for(const h of past){const l=(h.leagues||[]).find(x=>x.table.some(row=>row.id===c.id));if(!l)continue;const rank=l.table.findIndex(row=>row.id===c.id)+1;rep=reputationYear({...c,tier:l.tier},rep,rank,l.table.length,lastTier);lastTier=l.tier;}
   if(lastTier!==c.tier)rep=clamp(rep+(c.tier<lastTier?5:-5),5,98);
   c.reputation=rep;
  }
  for(const p of c.players)p.peakReputation=Math.max(p.peakReputation||0,p.rating);
 }
 for(const p of s.freeCoaches||[])staffIdentity(p,{id:"free",country:p.nation||"ENG"},"head");
 s.clubIdentityVersion=1;
}

function migratePlayers(s,data,fresh=false){
 migrateClubIdentity(s,data);migrateDevelopment(s);
 if(s.playerProfileVersion===1){migrateCareerEconomy(s,fresh);return s;}
 const names=new Map(),legacy=new Map();
 for(const c of Object.values(s.clubs))for(const p of c.players){
  const before=p.name;playerProfile(p,c);names.set(p.id,p.name);
  if(before!==p.name&&/^Academy prospect /.test(before))legacy.set(before,p.name);
 }
 for(const p of s.retired||[]){if(!p.real&&!p.identityVersion){const before=p.name;playerProfile(p,s.clubs[p.club]||{country:"ENG"});if(/^Academy prospect /.test(before))legacy.set(before,p.name);}names.set(p.id,p.name);}
 const fixName=(name,id)=>names.get(id)||legacy.get(name)||name;
 for(const t of s.transferLog||[])t.player=fixName(t.player,t.id);
 for(const t of s.owner?.recruitment?.transfers||[])t.player=fixName(t.player,t.id);
 for(const h of s.history||[])for(const l of h.leagues||[])for(const p of l.top||[])p.name=fixName(p.name,p.id);
 for(const m of [...(s.results||[]),...(s.playoffResults||[]),...(s.history||[]).flatMap(h=>h.playoffs||[])]){for(const g of m.goals||[]){g.player=fixName(g.player,g.id);g.assist=fixName(g.assist);}for(const i of m.injuries||[])i.player=fixName(i.player,i.id);}
 for(const l of s.owner?.log||[])l.text=l.text.replace(/Academy prospect \d+-\d+/g,n=>legacy.get(n)||n);
 s.playerProfileVersion=1;migrateCareerEconomy(s,fresh);return s;
}
function developSkills(p,oldRating){if(!p.skills)return;const d=p.rating-oldRating;for(const k of skillNames){const factor=.65+hash01(p.id+":"+k+":learning")*.7;p.skills[k]=clamp(Math.round(p.skills[k]+d*factor),1,99);}p.potential=Math.max(p.rating,p.potential||p.rating);}

function rand(s){let t=s.rng=(s.rng+0x6D2B79F5)>>>0;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296;}
function shuffle(s,a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rand(s)*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function pick(s,a){return a[Math.floor(rand(s)*a.length)];}
function weighted(s,a,weight){if(!a.length)return null;const ws=a.map(x=>Math.max(0,weight(x))),total=ws.reduce((x,y)=>x+y,0);if(!total)return pick(s,a);let v=rand(s)*total;for(let i=0;i<a.length;i++){v-=ws[i];if(v<=0)return a[i];}return a[a.length-1];}
function poisson(s,l){l=clamp(l,.08,5.5);let p=1,n=0,L=Math.exp(-l);do{n++;p*=rand(s);}while(p>L&&n<15);return n-1;}
function club(s,id){return s.clubs[id];}
function sortedTable(s,id){return Object.values(s.tables[id]||{}).sort(cmp);}
function allPlayers(s){return Object.values(s.clubs).flatMap(c=>c.players.map(p=>({p,c})));}
function payroll(c){return c.players.reduce((v,p)=>v+p.wage,0)+Object.values(c.loanWages||{}).reduce((v,w)=>v+w,0);}
function marketWage(p,c){
 const r=p.rating||45,low=lowTier(c),market=low?clamp(.12+(10-c.tier)*.13,.12,.8):c.country==="ENG"&&c.tier===1?1.25:c.tier===1?1:.8;
 const factor=r>=78?1:market+(1-market)*clamp((r-65)/13,0,1);
 const raw=700*Math.exp((r-55)/6.7)*factor*(age(p)<20?.8:age(p)>=34?.85:1);
 return Math.max(tierFloor(c),Math.round(clamp(raw,low?10:300,450000)/(low?5:100))*(low?5:100));
}
function signingWage(p,c){return Math.max(marketWage(p,c),Math.round((p.wage||0)*(age(p)>=31?.7:.9)));}
function modelValue(p,c){
 const low=c&&lowTier(c),scale=low?clamp(.2+(10-c.tier)*.14,.2,1):1;
 if(low&&p.rating<=60)return Math.round(clamp(210000*Math.exp((p.rating-55)/7.8)*clamp(1.25-(age(p)-23)*.04,.28,1.5)*scale,500,190000000));
 const talent=age(p)<=25?1+clamp((25-age(p))*.025+evidenceScore(p)*.012,0,.4):1;
 const ageFactor=clamp(1.25-(age(p)-23)*.065,.16,1.5);
 const levelScale=scale+(1-scale)*clamp((p.rating-60)/18,0,1);
 return Math.round(clamp(300000*Math.exp((p.rating-55)/6.8)*ageFactor*talent*levelScale,low?500:25000,230000000));
}
function migrateCareerEconomy(s,fresh=false){
 s.freeAgents=s.freeAgents||[];
 if(s.careerEconomyVersion===1)return;
 for(const c of Object.values(s.clubs))for(const p of c.players){
  p.potential=Math.max(p.rating,Math.min(p.potential||p.rating,potentialFor(p)));
  if(!fresh||!lowTier(c))p.value=modelValue(p,c);
  if(fresh&&!lowTier(c))p.wage=Math.max(p.wage,Math.round(marketWage(p,c)*.75/100)*100);
  if(!Number.isFinite(p.contractEnd))p.contractEnd=s.year+1;
 }
 s.careerEconomyVersion=1;
 if(!fresh&&s.owner&&!s.owner.ended&&windowOpen(s))refreshCareerInterest(s);
}
function contractQuote(s,c,p){
 const gap=careerFloor(p)-reputation(c),market=marketWage(p,c),homegrown=p.joined<=s.year-3&&age(p)<=25?2:0;
 const willing=gap<=6+homegrown,premium=gap>0?1+Math.min(.5,gap*.065):1;
 const wage=Math.max(p.wage,Math.ceil(market*premium/(lowTier(c)?5:100))*(lowTier(c)?5:100));
 const underpaid=market>Math.max(p.wage*1.6,p.wage+(lowTier(c)?20:1000));
 const due=p.contractEnd<=s.year+1||underpaid||gap>3;
 const affordable=wage<=p.wage||payroll(c)*52+(wage-p.wage)*52<=c.finance.revenue*.78;
 return {id:p.id,wage,market,willing,affordable,due,gap,underpaid,years:age(p)>=32?1:3,reason:!willing?"Wants a bigger club":!affordable?"Wage budget insufficient":gap>0?"Needs a premium to stay":underpaid?"Wants a market-rate contract":p.contractEnd<=s.year+1?"Contract expiring":"Contract settled"};
}
function contractPlan(s){
 const c=own(s),d=s.owner.contractDesk||(s.owner.contractDesk={records:{},next:0});
 const entries=careerAlerts(s,c).map(({p,q})=>{
 const peers=c.players.filter(x=>x.pos===p.pos).sort((a,b)=>coachRoleQuality(c,b)-coachRoleQuality(c,a)||a.id.localeCompare(b.id)),rank=peers.findIndex(x=>x.id===p.id),core=rank<(FORMATION[p.pos]||1),depth=rank<(FORMATION[p.pos]||1)+1,young=age(p)<=23,expiring=p.contractEnd<=s.year+1;
 const important=core||depth||young,delta=Math.max(0,q.wage-p.wage),budget=clubBudget(s),remaining=Math.max(0,WEEKS-s.week)*52/WEEKS;
 const affordable=q.affordable&&(delta===0||(delta<=strategyWageRoom(s,c)&&delta*remaining<=budget.available));
 const old=d.records[p.id],settled=p.contractEnd>s.year+1&&!q.underpaid&&old?.status==="renewed";
 const retention=s.ops?.gov?.mandates?.technical?.contracts;
 const release=retention==="hard"?(!core||q.wage>p.wage*1.25):retention!=="soft"&&!important;
 const decision=settled?"monitor":release&&retention==="hard"&&!expiring?"monitor":release&&expiring?"release":!q.willing?"market":!affordable?"budget":!important&&!expiring?"monitor":"renew";
 const routine=delta<=Math.max(lowTier(c)?5:100,p.wage*.15)&&q.gap<=0;
 const requiresOwner=!s.ops?.gov?.football&&((decision==="renew"&&!routine&&!s.owner.delegate)||(decision==="budget"&&important&&expiring));
 return {id:p.id,name:p.name,pos:p.pos,age:age(p),rating:p.rating,end:p.contractEnd,wage:p.wage,requested:q.wage,delta,core,important,expiring,decision,routine,requiresOwner,reason:decision==="release"?"Surplus to squad plan; let contract expire":decision==="budget"?"Finance limit prevents renewal":decision==="market"?"Player wants a bigger club; seek transfer if possible":decision==="monitor"?"Monitor career expectations":q.reason};
 }).sort((a,b)=>Number(b.expiring)-Number(a.expiring)||Number(b.core)-Number(a.core)||Number(b.important)-Number(a.important)||b.rating-a.rating);
 return {entries,records:Object.values(d.records).sort((a,b)=>b.year-a.year||b.week-a.week),pending:entries.filter(x=>x.requiresOwner&&!((d.records[x.id]?.status==="declined")&&d.records[x.id]?.end===x.end)),next:d.next};
}
function recordContract(s,p,status,detail,delta=0){
 const d=s.owner.contractDesk||(s.owner.contractDesk={records:{},next:0}),old=d.records[p.id];
 if(old?.status===status&&old.end===p.contractEnd&&old.detail===detail)return;
 d.records[p.id]={id:p.id,name:p.name,status,detail,delta,end:p.contractEnd,year:s.year,week:s.week};
 departmentEvent(s,"technical","contract-"+status,p.name+" · "+detail,delta);
}
function updateContracts(s,force=false){
 if(!s.owner||s.owner.ended||s.phase==="complete")return;
 const c=own(s),d=s.owner.contractDesk||(s.owner.contractDesk={records:{},next:0}),now=recruitmentClock(s);
 if(!force&&now<d.next)return;d.next=now+(ensureDepartmentLeaders(c).technical.quality>=65?2:4);
 let renewed=0,wageChange=0,released=0;
 for(const entry of contractPlan(s).entries){
 const p=c.players.find(x=>x.id===entry.id);if(!p)continue;
 const x=contractPlan(s).entries.find(v=>v.id===p.id);if(!x)continue;
 if(d.records[p.id]?.status==="declined"&&d.records[p.id]?.end===p.contractEnd)continue;
 if(x.decision==="renew"&&(s.owner.delegate||x.routine)){
 const before=p.wage,oldEnd=p.contractEnd;const q=contractQuote(s,c,p);
 if(q.wage===before&&Math.max(oldEnd,s.year+q.years)===oldEnd)continue;
 renewContract(s,p.id,true);renewed++;wageChange+=p.wage-before;
 }else if(x.decision==="release"&&s.owner.delegate){const old=d.records[p.id];recordContract(s,p,"release",x.reason);if(old?.status!=="release")released++;}
 else if(x.decision==="budget"||x.decision==="market"){recordContract(s,p,"blocked",x.reason);}
 }
 if(renewed||released)logOwner(s,"TD contract update: "+renewed+" renewed; "+released+" planned departures; weekly wage change "+euro(wageChange)+".");
}
function declineContract(s,id){live(s);const p=own(s).players.find(x=>x.id===id);if(!p)throw Error("Player not found");recordContract(s,p,"declined","Owner declined renewal");}
function renewContract(s,id,automatic=false){
 live(s);const c=own(s),p=c.players.find(x=>x.id===id);if(!p)throw Error("Player not found");
 const q=contractQuote(s,c,p);if(!q.willing||!q.affordable)throw Error(q.reason);
 if(!q.due)throw Error("Contract already settled");
 const oldWage=p.wage,oldEnd=p.contractEnd,entry=contractPlan(s).entries.find(x=>x.id===id);
 if(entry?.decision==="budget")throw Error("Finance limit prevents renewal. Adjust the budget or reduce other wages first.");
 if(q.wage===oldWage&&Math.max(oldEnd,s.year+q.years)===oldEnd)throw Error("No improved contract terms available");
 p.wage=q.wage;p.contractEnd=Math.max(p.contractEnd,s.year+q.years);
 recordContract(s,p,"renewed","Until "+p.contractEnd+" at "+euro(p.wage)+"/week",p.wage-oldWage);
 if(!automatic)logOwner(s,p.name+" renewed until "+p.contractEnd+" at €"+p.wage.toLocaleString("en-GB")+"/week.");return q;
}
function careerAlerts(s,c){
 return c.players.map(p=>({p,q:contractQuote(s,c,p)})).filter(x=>x.q.due).sort((a,b)=>Number(b.p.contractEnd<=s.year+1)-Number(a.p.contractEnd<=s.year+1)||b.q.gap-a.q.gap||b.p.rating-a.p.rating);
}
function refreshCareerInterest(s){
 if(!s.owner)return;const c=own(s);s.owner.careerInterest=[];
 for(const {p,q} of careerAlerts(s,c).filter(x=>x.q.gap>3||(!x.q.willing&&x.p.contractEnd<=s.year+1)).slice(0,4)){
  const offers=saleOffers(s,p.id);if(!offers.length)continue;
  const best=offers[0];s.owner.careerInterest.push({id:p.id,club:best.club,fee:best.fee});
  logOwner(s,s.clubs[best.club].name+" is interested in "+p.name+" (estimated offer €"+best.fee.toLocaleString("en-GB")+").");
 }
}
function expireContracts(s,c){
 for(const p of c.players.slice().sort((a,b)=>b.rating-a.rating)){
  if(p.contractEnd>s.year)continue;
  const q=contractQuote(s,c,p),manual=s.owner?.club===c.id&&!s.owner.delegate;
  const routine=q.wage<=p.wage*1.15&&q.gap<=0;
  const owned=s.owner?.club===c.id,record=owned?s.owner.contractDesk?.records?.[p.id]:null;
  const declined=record?.end===p.contractEnd&&record.status==="declined";
  const planned=declined||(owned&&s.ops?.gov?.football?contractPlan(s).entries.find(x=>x.id===p.id)?.decision==="release":record?.end===p.contractEnd&&record.status==="release");
  const delta=Math.max(0,q.wage-p.wage),withinBudget=!owned||delta===0||(delta<=strategyWageRoom(s,c)&&delta*52<=Math.max(0,c.finance.cash-strategyReserve(s,c)));
  if(!planned&&q.willing&&q.affordable&&withinBudget&&(!manual||routine)){
   p.wage=q.wage;p.contractEnd=s.year+q.years;
   if(s.owner?.club===c.id)logOwner(s,p.name+" renewed at €"+p.wage.toLocaleString("en-GB")+"/week.");
  }else{
   c.players=c.players.filter(x=>x.id!==p.id);p.previousClub=c.id;p.freeSince=s.year;p.stint="free_agent";p.unattachedYears=0;s.freeAgents.push(p);
   if(s.owner?.club===c.id)logOwner(s,p.name+" left on a free: "+(planned?"planned contract departure":!q.willing||!q.affordable?q.reason:"contract not agreed")+".");
  }
 }
}
// Opening-world labour supply, independent of owner and recruitment needs.
// Synthetic players with no invented match records or duplicated squad members.
function seedOpeningFreeMarket(s){
 if(s.openingFreeMarketVersion||s.year!==2026)return;
 s.openingFreeMarketVersion=1;s.freeAgents=s.freeAgents||[];
 for(const c of Object.values(s.clubs)){
  if(c.reserve||c.country!=="ENG"||c.tier<5||c.tier>9)continue;
  const count=2+Math.floor(hash01(c.id+":opening-release-count")*3);
  for(let i=0;i<count;i++){
   const id="opening-free:"+c.id+":"+i,pos=POS[Math.floor(hash01(id+":position")*POS.length)],pool=c.players.filter(p=>p.pos===pos);
   const level=pool.length?mean(pool.map(p=>p.rating)):c.rating;
   const rating=clamp(Math.round(level-3+hash01(id+":level")*8),30,99),a=18+Math.floor(hash01(id+":age")*17);
   const p={id,name:"Former player",pos,age:a,rating,real:false,nation:c.country,contractEnd:s.year,previousClub:c.id,freeSince:s.year,stint:"free_agent",unattachedYears:0,fitness:100,injury:0,ban:0,cards:0,season:{},clubSeason:{},careerSim:{apps:0,goals:0}};
   playerProfile(p,c);p.wage=marketWage(p,c);p.value=modelValue(p,c);s.freeAgents.push(p);
  }
 }
}
function freeAgentOffers(s,c){
 const level=strength(c);
 return (s.freeAgents||[]).filter(p=>age(p)<=37&&p.rating>=level-12&&playerInterest(p,s.clubs[p.previousClub]||c,c).ok)
  .map(p=>({p,wage:signingWage(p,c)})).filter(x=>affordable(c,0,x.wage)).sort((a,b)=>b.p.rating-a.p.rating||a.wage-b.wage||a.p.id.localeCompare(b.p.id));
}
function joinFreeAgent(s,c,p){
 const wage=signingWage(p,c);
 if(c.players.length>=34||(s.owner?.club===c.id&&c.finance.cash<s.owner.reserve)||!affordable(c,0,wage)||!playerInterest(p,s.clubs[p.previousClub]||c,c).ok)throw Error("Player unavailable or wage budget insufficient");
 const i=s.freeAgents.findIndex(x=>x.id===p.id);if(i<0)throw Error("Player no longer available");
 s.freeAgents.splice(i,1);c.players.push(p);p.wage=wage;p.acquisitionFee=0;p.contractEnd=s.year+(age(p)>=32?1:3);p.joined=s.year;p.stint="free_transfer";delete p.unattachedYears;
 p.season={};p.clubSeason={};p.fitness=100;p.injury=0;p.ban=0;p.cards=0;
 const from=p.previousClub;const record={year:s.year,week:s.week,date:s.calendarMode?calendarNow(s):undefined,window:s.phase,id:p.id,player:p.name,from,to:c.id,fromLeague:s.clubs[from]?.league,toLeague:c.league,fee:0,rating:p.rating,age:p.age,real:p.real,wage,free:true};
 s.transferLog.unshift(record);s.seasonTransfers++;
 if(s.owner?.club===c.id)logOwner(s,"Signed free agent "+p.name+" at €"+wage.toLocaleString("en-GB")+"/week.");
 return record;
}
function signFreeAgent(s,id){live(s);requireWindow(s);const p=(s.freeAgents||[]).find(x=>x.id===id),c=own(s);if(!p)throw Error("Free agent unavailable");if(s.owner.boardMandate)throw Error("Recruitment is delegated under the board agreement; review its perimeter instead.");if((s.owner.strategy||s.owner.capitalPriority)&&(!strategyCanSign(s,c,0,signingWage(p,c))||c.finance.cash<strategyReserve(s,c)))throw Error("Strategic wage or cash reserve limit");return joinFreeAgent(s,c,p);}
function strength(c){return mean(c.players.slice().sort((a,b)=>b.rating-a.rating).slice(0,11).map(p=>p.rating))||45;}
function coachQuality(c){return c.coach?c.coach.quality:Math.max(25,(c.rating||55)-5);}
function staff(c){ensureClubPeople(c);ensureDepartmentLeaders(c);return [
 {...c.departmentLeaders.technical,role:"Technical Director"},
 {...c.departmentLeaders.infrastructure,role:"Head of Infrastructure"},
 {...c.departmentLeaders.finance,role:"Finance Director"},
 {...c.departmentLeaders.commercial,role:"Commercial Director"},
 {...c.coach,role:"Head coach",quality:coachQuality(c)},
 {...c.staffPeople.assistant,role:"Assistant coach",quality:c.staff.assistant},
 {...c.staffPeople.recruitment,role:"Head of recruitment",quality:c.staff.recruitment},
 {...c.staffPeople.medical,role:"Head of medical",quality:c.staff.medical}
];}

// Matchday income is collected only for home league fixtures. Season ticket
// income is recognised and paid in equal matchday instalments, not twice.
function standardTicketPrice(c,l){return c.country==="ENG"&&c.tier>=3?([0,0,0,23,19,15,12,10,8,7,5][c.tier]||5):l.tier===1?32:17;}
function ticketPrice(c,l){return Math.max(1,Math.round(standardTicketPrice(c,l)*(c.ticketing?.factor||1)*100)/100);}
function ticketDemandFactor(c,factor=c.ticketing?.factor||1){return clamp(Math.pow(factor,-1.35),.55,1.6);}
function seasonTicketCount(c,factor=c.ticketing?.factor||1,discount=c.ticketing?.discount??.22){
 const base=Math.min(c.capacity||12000,matchDemand(c)*ticketDemandFactor(c,factor));
 return Math.floor(base*clamp(.38+reputation(c)*.002+supporterState(c).sentiment*.001+(discount-.22)*.65,.25,.8));
}
function seasonTicketUnit(c,l){return c.fans?.seasonTicketUnit??ticketPrice(c,l)*.78;}
function fanDemand(c){return Math.max(50,Math.round(c.supporters||initialDemand(c)));}
// Modelled estate, not a claim about the club's real land or stadium ownership.
const STANDS=["North","East","South","West"];
function ensureEstate(c){
 if(c.estate)return c.estate;
 const capacity=c.capacity||12000,unit=Math.floor(capacity/4);c.capacity=capacity;
 c.estate={stands:STANDS.map((name,i)=>({name,seats:i===3?capacity-unit*3:unit,condition:80+Math.floor(hash01(c.id+":stand:"+i)*16),roof:false})),land:Math.max(8,Math.ceil(capacity/1000)+8+Object.keys(c.facilities||{}).filter(k=>k!=="stadium").reduce((n,k)=>n+(c.facilities[k]||0),0)),extraLand:0,loans:[],capital:0};
 return c.estate;
}
function landUsed(c){ensureEstate(c);return Math.ceil(c.capacity/1000)+Object.keys(PROJECTS).filter(k=>k!=="stadium").reduce((n,k)=>n+facility(c,k),0);}
function landCommitted(c){return landUsed(c)+(c.projects||[]).reduce((n,p)=>n+(p.estateKind==="expand"||p.type==="stadium"?Math.ceil((p.seats||0)/1000):!p.estateKind?1:0),0);}
function stadiumCondition(c){const e=ensureEstate(c);return e.stands.reduce((n,x)=>n+x.condition*x.seats,0)/Math.max(1,c.capacity);}
function stadiumUpkeep(c){return Math.round(c.capacity*(lowTier(c)?3:12)*(1+Math.max(0,75-stadiumCondition(c))*.018));}
function usableCapacity(c){const e=ensureEstate(c);return Math.max(1,e.stands.reduce((n,x)=>n+Math.floor(x.seats*(x.condition<45?.75:1)),0)-(c.projects||[]).reduce((n,p)=>n+(p.closure||0),0));}
function estateSummary(c){const e=ensureEstate(c);return {stands:e.stands,land:e.land+e.extraLand,used:landUsed(c),committed:landCommitted(c),capacity:c.capacity,usable:usableCapacity(c),condition:Math.round(stadiumCondition(c)),upkeep:stadiumUpkeep(c),debt:e.loans.reduce((n,x)=>n+x.balance,0),annualDebt:e.loans.reduce((n,x)=>n+Math.min(x.balance,x.principal*WEEKS)+x.balance*x.rate,0)};}
function estateQuote(s,c,kind,index=0){
 // The chairman is not limited to two projects; AI clubs and staff proposals are.
 const e=ensureEstate(c),stand=e.stands[index],low=lowTier(c),l=s.leagues[c.league],available=c.id===s.owner?.club||(c.projects||[]).length<2;
 let cost,weeks,seats=0,closure=0,reason="",name,land=0;
 if(kind==="land"){name="Acquire adjacent land";cost=Math.max(1000,cash((low?12000:350000)*(1+e.extraLand/8)));weeks=10;land=4;}
 else if(!stand)return null;
 else if(kind==="expand"){name=stand.name+" stand extension";seats=low?Math.max(100,Math.round(stand.seats*.35/50)*50):Math.max(500,Math.round(stand.seats*.30/100)*100);cost=Math.max(1000,cash(seats*(low?110:1900)));weeks=low?12:24;closure=Math.floor(stand.seats*.45);if(landCommitted(c)+Math.ceil(seats/1000)>e.land+e.extraLand)reason="Not enough land";}
 else if(kind==="renovate"){name=stand.name+" stand renovation";cost=Math.max(1000,cash(stand.seats*(low?18:180)*(1-stand.condition/150)));weeks=8;closure=Math.floor(stand.seats*.25);if(stand.condition>=95)reason="Stand already in excellent condition";}
 else if(kind==="roof"){name=stand.name+" stand roof";cost=Math.max(1000,cash(stand.seats*(low?35:300)));weeks=10;closure=Math.floor(stand.seats*.2);if(stand.roof)reason="Roof already installed";}
 else return null;
 if((c.projects||[]).some(p=>p.type==="stadium"||(p.estateKind&&((kind==="land"&&p.estateKind==="land")||(kind!=="land"&&p.stand===index)))))reason="Conflicting construction";
 if(!available)reason="Construction slots full";
 const debt=estateSummary(c),maxLoan=Math.max(0,Math.min(cost*.6,c.finance.revenue*.35-debt.debt)),rate=.065;
 const loan=Math.floor(maxLoan/1000)*1000,principal=loan/(5*WEEKS),annual=loan/5+loan*rate;
 const loanAllowed=loan>0&&debt.annualDebt+annual<c.finance.revenue*.08;
 const extra=Math.max(0,Math.min(seats,fanDemand(c)-c.capacity));
 return {kind,index,name,cost,weeks,seats,closure,land,reason,available:!reason,loan:loanAllowed?loan:0,rate,annualDebt:loanAllowed?annual:0,income:Math.round(extra*ticketPrice(c,l)*(l.size-1))};
}
function buildEstate(s,kind,index=0,finance=false){
 live(s);if(s.phase==="complete")throw Error("Start next season first");
 const c=own(s),e=ensureEstate(c),q=estateQuote(s,c,kind,index);
 if(!q||!q.available)throw Error(q?.reason||"Unknown project");
 const loan=finance?q.loan:0;if(finance&&!loan)throw Error("Financing unavailable");
 if(c.finance.cash+loan-q.cost<strategyReserve(s,c)||(s.owner.strategy&&q.cost-loan+q.annualDebt>clubBudget(s).available))throw Error("Investment would breach cash reserve");
 if(loan){c.finance.cash+=loan;c.finance.borrowed=(c.finance.borrowed||0)+loan;e.loans.push({balance:loan,principal:loan/(5*WEEKS),rate:q.rate});}
 c.finance.cash-=q.cost;c.finance.expenses+=q.cost;e.capital+=q.cost;
 c.projects.push({type:"estate",estateKind:kind,stand:index,name:q.name,level:1,cost:q.cost,total:q.weeks,remaining:q.weeks,seats:q.seats,closure:q.closure,land:q.land,startYear:s.year,startWeek:s.week});
 logOwner(s,q.name+" approved for "+euro(q.cost)+(loan?" with "+euro(loan)+" financing":"")+".");return q;
}
function serviceEstate(c,periods=WEEKS){
 const e=ensureEstate(c);let interest=0,principal=0;
 for(const x of e.loans){interest+=x.balance*x.rate/periods;const p=Math.min(x.balance,x.principal*WEEKS/periods);x.balance-=p;principal+=p;}
 e.loans=e.loans.filter(x=>x.balance>.01);
 c.finance.cash-=principal;c.finance.principalPaid=(c.finance.principalPaid||0)+principal;
 c.finance.interestPaid=(c.finance.interestPaid||0)+interest;
 return interest;
}
function ensureDevelopment(c,l){
 c.supporters=fanDemand(c);c.facilities=c.facilities||{};c.projects=c.projects||[];c.completedProjects=c.completedProjects||[];ensureEstate(c);
 if(!c.fans)c.fans={seasonTickets:Math.floor(Math.min(c.capacity||12000,c.supporters)*.48),homeGames:0,attendance:0,seatsOffered:0,gate:0,sellouts:0,last:null};
}
function supporterState(c){
 if(!c.supporterState)c.supporterState={sentiment:55,season:null,last:null};
 return c.supporterState;
}
function matchDemand(c){return Math.max(50,Math.round(fanDemand(c)*(.72+supporterState(c).sentiment*.005)));}
function supporterSeason(c,year){const f=supporterState(c);if(f.season?.year!==year)f.season={year,start:fanDemand(c),startSentiment:f.sentiment,wins:0,draws:0,losses:0,matchChange:0};return f.season;}
function supporterMatch(c,year,won,lost){
 const f=supporterState(c),a=supporterSeason(c,year);
 f.sentiment=clamp(Math.round((f.sentiment+(55-f.sentiment)*.045+(won?3.5:lost?-2.8:.4))*10)/10,0,100);
 if(won)a.wins++;else if(lost)a.losses++;else a.draws++;
}
function settleSupporters(s,leagues,movements){
 const promoted=new Set(),relegated=new Set();
 for(const m of movements){if(m.moves){for(const x of m.moves){const from=s.leagues[x.from],to=s.leagues[x.to];if(to.tier<from.tier)promoted.add(x.id);if(to.tier>from.tier)relegated.add(x.id);}}else{for(const id of m.promoted||[])promoted.add(id);for(const id of m.relegated||[])relegated.add(id);}}
 for(const l of leagues)for(let i=0;i<l.table.length;i++){
 const c=s.clubs[l.table[i].id],f=supporterState(c);if(f.last?.year===s.year)continue;
 const a=supporterSeason(c,s.year),before=fanDemand(c),rank=i+1,expected=c.expectedRank||Math.ceil(l.table.length/2);
 const components=[{label:"League performance vs expectation",rate:clamp((expected-rank)*.006,-.06,.06)},{label:"Promotion / relegation",rate:promoted.has(c.id)?.10:relegated.has(c.id)?-.045:0},{label:"Community facilities",rate:communityGrowth(c)},{label:"Supporter sentiment",rate:clamp((f.sentiment-55)*.0007,-.035,.03)},{label:"Reputation and organic reach",rate:clamp((reputation(c)-45)*.0004,-.012,.022)}];
 let total=0;for(const x of components){x.change=Math.round(before*x.rate);total+=x.change;}
 c.supporters=Math.max(50,before+total);if(c.supporters!==before+total)components.push({label:"Minimum fanbase adjustment",change:c.supporters-before-total});
 f.last={year:s.year,start:a.start,beforeSettlement:before,end:c.supporters,startSentiment:a.startSentiment,sentiment:f.sentiment,wins:a.wins,draws:a.draws,losses:a.losses,components};
 }
}
function supporterOverview(c,year){
 const f=supporterState(c),a=f.season?.year===year?f.season:null,last=f.last?.year===year?f.last:null;
 return {fanbase:fanDemand(c),sentiment:f.sentiment,demand:matchDemand(c),seasonTickets:c.fans?.seasonTickets||0,reputation:reputation(c),attendance:c.fans?.homeGames?Math.round(c.fans.attendance/c.fans.homeGames):0,settlement:last?copy(last):null,season:a?copy(a):null};
}
function resetFans(c,l){ensureDevelopment(c,l);c.fans={seasonTickets:seasonTicketCount(c),seasonTicketUnit:ticketPrice(c,l)*(1-(c.ticketing?.discount??.22)),homeGames:0,attendance:0,seatsOffered:0,gate:0,sellouts:0,last:null};}
function gateForecast(c,l){
 const cap=c.estate?usableCapacity(c):c.capacity||12000,tickets=Math.min(cap,c.fans?.seasonTickets??Math.floor(Math.min(cap,matchDemand(c))*.48)),expected=Math.min(cap,Math.max(tickets,matchDemand(c)*ticketDemandFactor(c)));
 return Math.round((tickets*seasonTicketUnit(c,l)+(expected-tickets)*ticketPrice(c,l))*(l.size-1));
}
function migrateDevelopment(s){
 if(s.developmentVersion===1){for(const c of Object.values(s.clubs))ensureEstate(c);return;}
 for(const c of Object.values(s.clubs)){ensureDevelopment(c,s.leagues[c.league]);}
 // Historical finances were already settled under the old model. Do not collect
 // past gates again. Attendance counters start at the first new fixture.
 s.developmentVersion=1;
}
// Seats for outreach are sold only after normal demand and season tickets.
function outreachGate(plan,capacity,base,price,interest=1){
 if(!plan||plan.results.length>=3)return null;
 const demand=Math.max(0,Math.round(plan.invites*interest));
 const added=Math.max(0,Math.min(capacity-base,demand));
 return {id:plan.id,added,turnedAway:demand-added,gate:Math.round(added*price*plan.priceShare)};
}
function audienceMarket(s){
 const c=own(s),rep=reputation(c),reach=s.ops?.media?.reach||0;
 const visits=(s.ops?.audienceGates||[]).reduce((n,g)=>n+g.regional,0);
 const regional=visits>=100&&reach>=2000;
 const national=regional&&visits>=300&&reach>=10000&&rep>=49;
 return {rep,reach,visits,label:national?"National":regional?"Regional":"Local",premium:national?8:regional?4:0};
}
function matchday(s,h,a,league,home,away){
 const l=s.leagues[league];ensureDevelopment(h,l);
 const f=h.fans,capacity=usableCapacity(h),tickets=Math.min(capacity,f.seasonTickets);
 const form=h.form||[],wins=form.filter(x=>x==="W").length,losses=form.filter(x=>x==="L").length;
 const interest=clamp(1+(wins-losses)*.035+(reputation(a)-reputation(h))*.002+(hash01(h.id+":"+a.id+":"+s.year+":"+s.week)-.5)*.16,.65,1.35);
 const base=Math.min(capacity,Math.max(tickets,Math.round(matchDemand(h)*ticketDemandFactor(h)*interest)));
 const outreach=s.owner?.club===h.id&&league===h.league?outreachGate(s.ops?.outreach,capacity,base,ticketPrice(h,l),interest):null;
 const crowd=base+(outreach?.added||0);
 const gate=Math.round(tickets*seasonTicketUnit(h,l)+(base-tickets)*ticketPrice(h,l))+(outreach?.gate||0);
 f.homeGames++;f.attendance+=crowd;f.seatsOffered+=capacity;f.gate+=gate;
 if(crowd>=capacity)f.sellouts++;
 f.last={week:s.week,opponent:a.id,attendance:crowd,capacity,gate};
 h.finance.cash+=gate;h.finance.income+=gate;
 // Individual matches change sentiment, not the structural fanbase.
 supporterMatch(h,s.year,home>away,home<away);supporterMatch(a,s.year,away>home,away<home);
 if(s.owner?.club===h.id&&crowd===capacity&&(f.sellouts===1||f.sellouts%5===0))logOwner(s,"Sold out: "+crowd.toLocaleString("en-GB")+" supporters vs "+a.name+" ("+f.sellouts+" sell-outs this season).");
 return {attendance:crowd,gate,capacity,...(outreach?{outreach}:{})};
}
const PROJECTS={training:{name:"Training facilities",weeks:8,group:"Football",upkeep:3000},academy:{name:"Youth academy",weeks:12,group:"Football",upkeep:2000},medical:{name:"Medical facilities",weeks:6,group:"Football",upkeep:1500},stadium:{name:"Stadium expansion",weeks:16,group:"Stadium",upkeep:0},commercial:{name:"Commercial facilities",weeks:5,group:"Business",upkeep:1500},recovery:{name:"Recovery centre",weeks:9,group:"Football",upkeep:1200,factor:.8},analysis:{name:"Performance analysis lab",weeks:7,group:"Football",upkeep:1000,factor:.65},community:{name:"Community football hub",weeks:6,group:"Business",upkeep:750,factor:.45},hospitality:{name:"Hospitality suites",weeks:12,group:"Stadium",upkeep:1800,factor:1.4}};
function facility(c,type){return c.facilities?.[type]||0;}
function weeklyUpkeep(c){return Object.keys(PROJECTS).reduce((n,k)=>n+upkeepPerSeason(c,k,facility(c,k))/WEEKS,0);}
function hospitalityBoost(c,l){return facility(c,"hospitality")*Math.min(c.capacity||12000,fanDemand(c))*standardTicketPrice(c,l)*.65;}
function communityGrowth(c){return facility(c,"community")*.012;}
function recoveryBonus(c){return facility(c,"recovery")*1.8;}
function analysisBonus(c){return facility(c,"analysis")*.30;}
function infrastructureSummary(c){return {levels:Object.keys(PROJECTS).reduce((n,k)=>n+facility(c,k),0),annualUpkeep:Math.round(weeklyUpkeep(c)*WEEKS),invested:[...(c.completedProjects||[]),...(c.projects||[])].reduce((n,p)=>n+p.cost,0),active:(c.projects||[]).length};}

function projectQuote(c,type,limit=2){
 const def=PROJECTS[type];if(!def)return null;
 const level=c.facilities?.[type]||0,active=(c.projects||[]).find(p=>p.type===type||(type==="stadium"&&p.estateKind));
 const weeks=def.weeks+level*2;
 const cost=Math.max(1000,cash(investmentCost(c,type,level)*(def.factor||1)));
 const seats=type==="stadium"?capacityAdd(c):0;
 const prerequisite=landCommitted(c)+(type==="stadium"?Math.ceil(seats/1000):1)>ensureEstate(c).land+ensureEstate(c).extraLand?"Not enough land":type==="hospitality"&&facility(c,"commercial")<1?"Requires Commercial facilities level 1":type==="analysis"&&facility(c,"training")<1?"Requires Training facilities level 1":type==="recovery"&&facility(c,"medical")<1?"Requires Medical facilities level 1":null;
 return {type,name:def.name,level,cost,weeks,seats,active:active||null,prerequisite,available:level<5&&!active&&!prerequisite&&(c.projects||[]).length<limit};
}
const TRAINING_BONUS=.55;
const euro=v=>{const a=Math.abs(v);return (v<0?"-":"")+"€"+(a>=1e6?(a/1e6).toFixed(1)+"m":a>=1e3?Math.round(a/1e3)+"k":Math.round(a));};
function matchStrength(c){return strength(c)+(c.facilities?.training||0)*TRAINING_BONUS+analysisBonus(c);}
function upkeepPerSeason(c,type,level){const w=PROJECTS[type]?.upkeep||0;return Math.round(w*level*WEEKS*(lowTier(c)?Math.min(.2,(c.finance.revenue||0)/2e7):1));}
function intakePreview(c,level){return {count:1+level,rating:Math.round(strength(c)-14+4.5+level*2)};}
// What one more level would change, in the terms the player sees on matchday.
function projectEffect(s,c,type){
 const l=s.leagues[c.league],q=projectQuote(c,type);if(!q)return null;const lvl=q.level,next=Math.min(5,lvl+1),fans=fanDemand(c),cap=c.capacity||12000,ticket=ticketPrice(c,l),homes=l.size-1;
 const upkeep=upkeepPerSeason(c,type,1);let income=0,text="";
 if(type==="training")text="Matchday strength +"+TRAINING_BONUS.toFixed(2)+" (total +"+(next*TRAINING_BONUS).toFixed(2)+")";
 else if(type==="commercial"){income=Math.round(fans*ticket*1.5);text="Shop and hospitality: about "+euro(income)+" more per season at "+fans.toLocaleString("en-GB")+" supporters";}
 else if(type==="stadium"){const extra=Math.max(0,Math.min(q.seats,Math.round(fans*1.12)-cap));income=Math.round(extra*ticket*homes);const full=c.fans?.seatsOffered?Math.round(100*c.fans.attendance/c.fans.seatsOffered):Math.round(100*Math.min(1,fans/cap));
  text="+"+q.seats.toLocaleString("en-GB")+" seats · ground "+full+"% full · "+(income>0?"about "+euro(income)+" more gate income per season":"no extra income until demand outgrows your seats");}
 else if(type==="medical")text="Injury risk −8% (total −"+next*8+"%)"+(next%2===0?", lay-offs one week shorter":"")+" · this season: "+(c.seasonInjuries||0)+" injuries, "+(c.seasonInjuryWeeks||0)+" weeks lost";
 else if(type==="recovery")text="Fitness recovery +1.8 per week (total +"+(next*1.8).toFixed(1)+")";
 else if(type==="analysis")text="Matchday strength +0.30 (total +"+(next*.3).toFixed(2)+")";
 else if(type==="community")text="Annual supporter growth +1.2 percentage points (total +"+(next*1.2).toFixed(1)+")";
 else if(type==="hospitality"){income=Math.round(Math.min(cap,fans)*ticket*.65);text="Premium hospitality: about "+euro(income)+" additional annual revenue at current demand";}
 else if(type==="academy"&&c.academyProgramme)text="U18 training efficiency +"+(lvl*5)+"% → +"+(next*5)+"%. Intake replaces departing players. Senior places depend on readiness and budget.";
 else if(type==="academy"){const now=intakePreview(c,lvl),then=intakePreview(c,next);text="Yearly intake "+now.count+" → "+then.count+" prospects, around rating "+then.rating+"; under-25s develop faster";}
 const net=income-upkeep;return {type,level:lvl,text,income,upkeep,net,payback:net>0?Math.round(q.cost/net*10)/10:null};
}
function completedEffect(s,c,type){
 const l=s.leagues[c.league],lvl=c.facilities?.[type]||0;
 if(type==="training")return "matchday strength now +"+(lvl*TRAINING_BONUS).toFixed(2)+" ("+matchStrength(c).toFixed(1)+" on the pitch).";
 if(type==="stadium")return (c.capacity||0).toLocaleString("en-GB")+" seats.";
 if(type==="commercial")return "commercial income now about "+euro(commercialBoost(c,l))+" a season above base.";
 if(type==="medical")return "injury risk now −"+lvl*8+"%.";
 if(type==="recovery")return "weekly fitness recovery +"+recoveryBonus(c).toFixed(1)+".";
 if(type==="analysis")return "matchday strength +"+analysisBonus(c).toFixed(2)+".";
 if(type==="community")return "annual supporter growth +"+(communityGrowth(c)*100).toFixed(1)+" percentage points.";
 if(type==="hospitality")return "annual hospitality revenue estimate "+euro(hospitalityBoost(c,l))+".";
 if(type==="academy"&&c.academyProgramme)return "U18 training efficiency now +"+(lvl*5)+"%. Youth registrations are reviewed each summer.";
 if(type==="academy")return "next summer "+intakePreview(c,lvl).count+" prospects join, around rating "+intakePreview(c,lvl).rating+".";
 return "level "+lvl+" operational.";
}
function advanceProjects(s){
 for(const c of Object.values(s.clubs)){
  if(!c.projects?.length)continue;
  for(const p of c.projects)p.remaining--;
  const finished=c.projects.filter(p=>p.remaining<=0);
  c.projects=c.projects.filter(p=>p.remaining>0);
  for(const p of finished){
   if(p.estateKind){const e=ensureEstate(c),stand=e.stands[p.stand];if(p.estateKind==="land")e.extraLand+=p.land;else if(p.estateKind==="expand"){stand.seats+=p.seats;c.capacity+=p.seats;stand.condition=Math.max(stand.condition,85);}else if(p.estateKind==="renovate")stand.condition=100;else if(p.estateKind==="roof")stand.roof=true;}
   else c.facilities[p.type]=p.level;
   if(p.type==="medical")c.staff.medical=clamp(c.staff.medical+5,35,99);
   if(p.type==="stadium"){const e=ensureEstate(c);e.stands.slice().sort((a,b)=>a.seats-b.seats)[0].seats+=p.seats;c.capacity=(c.capacity||12000)+p.seats;}
   c.completedProjects.unshift({...p,completedYear:s.year,completedWeek:s.week});c.completedProjects=c.completedProjects.slice(0,30);
   const base=newFinance(c,s.leagues[c.league]);c.finance.revenue=base.revenue;c.finance.gateEstimate=base.gateEstimate;c.finance.commercial=base.commercial;
   if(s.owner?.club===c.id){departmentEvent(s,"infrastructure","completed",p.name,p.cost);logOwner(s,p.name+" completed: "+(p.estateKind?"Stadium estate updated.":completedEffect(s,c,p.type)));}
  }
 }
}

// Clubs spend what they earn: at the start of each season every club budgets its
// non-wage operating costs so that it plans for a thin margin (about 7% of revenue).
// Results, crowds and transfers decide whether it ends up in profit or loss.
// The owner's club keeps the budget it had at takeover: from then on the
// chairman's wage bill, growth and relegation change the bottom line.
function overheadRate(c,l){const base=newFinance(c,l),r=base.revenue;if(!(r>0))return .23;
 // Allocate overhead after explicitly budgeted staff, academy and facilities,
 // rather than paying those costs on top of the planned operating margin.
 const direct=(payroll(c)+departmentPayroll(c)+(c.coach?.wage||Math.max(salaryFloor(c),r*.015/52)))*52+(weeklyUpkeep(c)+academyCost(c))*WEEKS+stadiumUpkeep(c);
 return clamp(.93-direct/r,.23,.72);
}
// Shop, hospitality and sponsorship facilities monetise the supporter base:
// each level earns about 1.5 match tickets per supporter per season.
function commercialBoost(c,l){return (c.facilities?.commercial||0)*fanDemand(c)*standardTicketPrice(c,l)*1.5+hospitalityBoost(c,l);}
// Existing commercial estimates include implicit sponsorship. Once activated,
 // replace only that component; retail and hospitality remain separate.
function sponsorBase(c,l){
 const gate=gateForecast(c,l);
 if(l.country==="ENG"&&l.tier>=3){const media=[0,0,0,1600000,850000,160000,65000,22000,9000,3000,1000][l.tier]||1000;return Math.round(Math.max(10000,media*.18+gate*.32)*.45);}
 const r=clamp(c.rating||65,45,91);return Math.round(Math.max(.4,Math.exp((r-59)/10))*1.6e6*(l.tier===1?1:.31)*.45);
}
function sponsorAdjustment(c,l){return c.sponsorship?Object.values(c.sponsorship.contracts).reduce((n,x)=>n+x.annual,0)-sponsorBase(c,l):0;}
function newFinance(c,l){
 if(l.country==="ENG"&&l.tier>=3){
  const t=l.tier,media=[0,0,0,1600000,850000,160000,65000,22000,9000,3000,1000][t]||1000;
  const cap=c.capacity||500,demand=c.supporters||initialDemand(c),ticket=[0,0,0,23,19,15,12,10,8,7,5][t]||5;
  const gate=gateForecast(c,l),commercial=Math.max(10000,media*.18+gate*.32)+commercialBoost(c,l)+sponsorAdjustment(c,l);
  const revenue=media+gate+commercial;return {cash:Math.round(Math.max(10000,revenue*.18)),revenue,media,commercial,gateEstimate:gate,income:0,expenses:0,feesIn:0,feesOut:0,startCash:0};
 }
 const r=clamp(c.rating||65,45,91),top=l.tier===1,scale=top?1:.31;
 const media=(l.country==="ENG"?45:l.country==="ESP"?30:l.country==="DEU"?28:l.country==="ITA"?27:l.country==="NLD"?12:({PRT:8,BEL:7,SCO:5,TUR:9,AUT:4,SUI:4}[l.country]||20))*1e6*scale;
 const commercial=Math.max(.4,Math.exp((r-59)/10))*1.6e6*scale*(1+clamp((c.sportingPrestige||0)*.025,-.12,.22))+commercialBoost(c,l)+sponsorAdjustment(c,l);
 const gate=gateForecast(c,l);
 const revenue=Math.max(2e6,media+commercial+gate);
 return {cash:cash(Math.max(1.2e6,revenue*.32)),revenue:cash(revenue),media:cash(media),commercial:cash(commercial),gateEstimate:cash(gate),income:0,expenses:0,feesIn:0,feesOut:0,startCash:0};
}
function fixtures(s,ids){
 // Alternate the fixed team's venue by round, and the rotating slots by
 // slot parity only. Adding round parity to rotating slots cancels their
 // natural alternation and creates season-long home/away streaks.
 // With an odd league, anchor the bye instead of rotating it.
 const a=shuffle(s,ids);if(a.length%2)a.unshift(null);const n=a.length,first=[];
 for(let r=0;r<n-1;r++){
  const round=[];
  for(let i=0;i<n/2;i++){let h=a[i],v=a[n-1-i];if((i===0?r:i)%2)[h,v]=[v,h];if(h!==null&&v!==null)round.push([h,v]);}
  first.push(round);
  a.splice(1,0,a.pop());
 }
 return first.concat(first.map(r=>r.map(([a,b])=>[b,a])));
}


 // Continental access model: championship places plus coefficient-ranked access.
 // All three league phases use 36 clubs when enough associations are available.
 const EURO_BASE={ENG:100,ESP:95,ITA:92,DEU:90,FRA:78,NLD:67,PRT:65,BEL:55,TUR:48,SCO:40,AUT:38,SUI:35};
 function euroCredit(s,c,n){c.finance.cash+=n;c.finance.income+=n;c.europeIncome=(c.europeIncome||0)+n;}
 function euroFirst(s,e,ids,stage){
 e.stage=stage;e.pending=[];for(let i=0;i<Math.floor(ids.length/2);i++){const h=ids[i],a=ids[ids.length-1-i],first=match(s,h,a,e.id,true,true);e.knockout.push({...first,stage,leg:1});e.pending.push({h,a,hg:first.hg,ag:first.ag,index:e.knockout.length-1});}
 e.byes=ids.length%2?[ids[Math.floor(ids.length/2)]]:[];
 }
 function euroSecond(s,e){
 const winners=[...(e.byes||[])];for(const t of e.pending||[]){const r=match(s,t.a,t.h,e.id,true,true),hg=t.hg+r.ag,ag=t.ag+r.hg,winner=hg===ag?(rand(s)<.5?t.h:t.a):hg>ag?t.h:t.a;Object.assign(e.knockout[t.index],{winner,aggregate:[hg,ag]});e.knockout.push({...r,stage:e.stage,leg:2,winner,aggregate:[ag,hg],penalties:hg===ag});winners.push(winner);euroCredit(s,s.clubs[winner],e.id==="UCL"?2500000:e.id==="UEL"?1000000:400000);}
 e.pending=[];e.byes=[];return winners;
 }
 function euroFinal(s,e,ids){
 if(ids.length===1)return ids[0];if(ids.length!==2)return null;
 e.stage="Final";const [h,a]=ids,r=match(s,h,a,e.id,true,true,true),winner=r.hg===r.ag?(rand(s)<.5?h:a):r.hg>r.ag?h:a;e.knockout.push({...r,stage:e.stage,winner,penalties:r.hg===r.ag});euroCredit(s,s.clubs[winner],e.id==="UCL"?5000000:e.id==="UEL"?2000000:800000);return winner;
 }
 function initEurope(s){
 const previous=s.history[0]?.leagues||[],pools=[[],[],[]],used=new Set();
 if(Object.values(s.leagues).filter(l=>l.tier===1).length<6){s.europe=null;return;}
 const leagues=Object.values(s.leagues).filter(l=>l.tier===1).sort((a,b)=>(s.associationCoefficients?.[b.country]??EURO_BASE[b.country]??20)-(s.associationCoefficients?.[a.country]??EURO_BASE[a.country]??20));
 const ranks=leagues.map(l=>{const old=previous.find(x=>x.id===l.id);return {l,ids:old?old.table.map(x=>x.id):l.clubs.slice().sort((a,b)=>strength(s.clubs[b])-strength(s.clubs[a]))};});
 const add=(pool,id)=>{if(id&&!used.has(id)&&pool.length<44){pool.push(id);used.add(id);}};
 for(const x of ranks)add(pools[0],x.ids[0]);
 for(const x of ranks.slice(0,6))for(let k=1;k<=4;k++)add(pools[0],x.ids[k]);
 for(const x of ranks)for(const id of x.ids)if(pools[0].length<44)add(pools[0],id);
 // Spread remaining places across associations, favoring highest domestic finish.
 for(const pool of pools.slice(1))for(let k=0;k<20&&pool.length<44;k++)for(const x of ranks)add(pool,x.ids[k]);
 s.europe={year:s.year,competitions:{},associationPoints:{}};
 for(const c of Object.values(s.clubs)){c.europeIncome=0;c.europeAccess=null;}
 for(const [i,name] of ["Champions League","Europa League","Conference League"].entries()){
 const candidates=pools[i].slice(0,pools[i].length-pools[i].length%2),id=["UCL","UEL","UECL"][i];if(candidates.length<4)continue;
 const n=Math.max(0,candidates.length-36),direct=candidates.slice(0,candidates.length-2*n),qualifiers=candidates.slice(direct.length);
 const e=s.europe.competitions[id]={id,name,ids:direct.slice(),candidates,qualifiers,rounds:[],played:0,results:[],knockout:[],champion:null,stage:n?"Qualifying":"League phase"};
 if(!n)startEuroLeague(s,e);

 }
 }
 function euroRounds(s,ids,n){
 // An even directed cycle splits into two rounds: one home and one away per club.
 // Search deterministic draws to minimize same-association pairings.
 if(ids.length!==36)return fixtures(s,ids).slice(0,Math.min(n,ids.length-1));
 let best=null,score=Infinity;for(let attempt=0;attempt<24;attempt++){
 const order=shuffle(s,ids),rounds=[];for(const k of [1,2,3,5].slice(0,n/2)){
 const seen=new Set(),a=[],b=[];for(let i=0;i<36;i++){if(seen.has(i))continue;let j=i,t=0;do{seen.add(j);const next=(j+k)%36;(t++%2?b:a).push([order[j],order[next]]);j=next;}while(j!==i);}
 rounds.push(a,b);
 }
 const cost=rounds.flat().filter(([h,a])=>s.clubs[h].country===s.clubs[a].country).length;if(cost<score){best=rounds;score=cost;}if(!cost)break;
 }return best;
 }
 function startEuroLeague(s,e){
 e.stage="League phase";e.rounds=euroRounds(s,e.ids,e.id==="UECL"?6:8);
 s.tables[e.id]=Object.fromEntries(e.ids.map(x=>[x,tableRow(x)]));
 for(const x of e.ids)s.clubs[x].europeAccess=e.id;
 for(const x of e.ids)euroCredit(s,s.clubs[x],e.id==="UCL"?12000000:e.id==="UEL"?4000000:1500000);
 }
 function europeWeek(s){
 if(!s.europe||s.europe.year!==s.year)return;
 for(const e of Object.values(s.europe.competitions)){
 if(s.week===1&&e.stage==="Qualifying")euroFirst(s,e,e.qualifiers,"Qualifying");
 if(s.week===3&&e.stage==="Qualifying"){e.ids.push(...euroSecond(s,e));startEuroLeague(s,e);}
 if([5,8,11,14,17,20,23,26].includes(s.week)&&e.played<e.rounds.length){
 for(const [h,a] of e.rounds[e.played++]){const r=match(s,h,a,e.id,false,true);e.results.push(r);
 for(const [id,g,o] of [[h,r.hg,r.ag],[a,r.ag,r.hg]]){const c=s.clubs[id],pts=g>o?2:g===o?1:0;c.europeCoefficient=(c.europeCoefficient||0)+pts;s.europe.associationPoints[c.country]=(s.europe.associationPoints[c.country]||0)+pts;euroCredit(s,c,Math.round((g>o?1:g===o?.33:0)*(e.id==="UCL"?1800000:e.id==="UEL"?600000:250000)));}}
 }
 if(e.played!==e.rounds.length||e.champion)continue;
 const table=sortedTable(s,e.id).map(x=>x.id);
 if(s.week===27){e.remaining=table.slice(0,8);euroFirst(s,e,table.slice(8,24),"Knockout play-offs");}
 if(s.week===29)e.remaining.push(...euroSecond(s,e));
 if([31,34,37].includes(s.week)){const ids=e.remaining||table.slice(0,8);if(ids.length>2)euroFirst(s,e,ids,ids.length===16?"Round of 16":ids.length===8?"Quarter-finals":"Semi-finals");}
 if([33,35,39].includes(s.week)&&e.pending?.length)e.remaining=euroSecond(s,e);
 if(s.week===44){e.champion=euroFinal(s,e,e.remaining||table.slice(0,2));if(e.champion){const c=s.clubs[e.champion];c.reputation=clamp(reputation(c)+2,5,98);}}
 }
 if(s.week===46){s.associationCoefficients=s.associationCoefficients||{};for(const [country,points] of Object.entries(s.europe.associationPoints)){const n=Object.values(s.europe.competitions).flatMap(e=>e.ids).filter(id=>s.clubs[id].country===country).length;s.associationCoefficients[country]=(s.associationCoefficients[country]??EURO_BASE[country]??20)*.8+points/Math.max(1,n)*2;}}
 }
 // National teams borrow existing player objects, never create duplicate identities.
 function nationalCode(p){const n=String(p.nation||"").trim();return Object.keys(NATION_LABEL).find(k=>k===n.toUpperCase()||NATION_LABEL[k].toLowerCase()===n.toLowerCase())||({GER:"DEU",NED:"NLD",POR:"PRT",SUI:"SUI",HOL:"NLD",TUR:"TUR"}[n.toUpperCase()])||n.toUpperCase();}
 function nationalSquads(s){
 const pools={};for(const {p} of allPlayers(s)){const code=nationalCode(p);if(!code||p.pos==="UNK")continue;(pools[code]??=[]).push(p);}
 const teams={};for(const [code,ps] of Object.entries(pools)){const selected=[];for(const [pos,count] of [["GK",3],["DF",8],["MF",8],["FW",6]])selected.push(...ps.filter(p=>p.pos===pos).sort((a,b)=>(b.rating+clamp(evidenceScore(b),0,10)*.15)-(a.rating+clamp(evidenceScore(a),0,10)*.15)).slice(0,count));if(selected.length>=18&&selected.filter(p=>p.pos==="GK").length>=2)teams[code]=selected;}
 return teams;
 }
 function initInternational(s){
 if(Object.values(s.leagues).filter(l=>l.tier===1).length<6){s.international=null;return;}
 const teams=nationalSquads(s),europe=new Set([...Object.keys(EURO_BASE),"WAL","IRL","POL","DEN","SWE","NOR","CRO","SRB","CZE","GRE","UKR","HUN","ROU","SVK","FIN","ISL","SVN"]);
 const type=s.year%4===1?"World Cup":s.year%4===3?"European Championship":"Nations League",limit=type==="World Cup"?48:24;
 const prior=s.history.find(h=>h.year===s.year-1&&h.qualifiers?.target===type)?.qualifiers;const qualified=prior?Object.values(prior.table).sort(cmp).map(x=>x.id):[];
 const ids=Object.keys(teams).filter(k=>type==="World Cup"||europe.has(k)).sort((a,b)=>mean(teams[b].slice().sort((x,y)=>y.rating-x.rating).slice(0,11).map(p=>p.rating))-mean(teams[a].slice().sort((x,y)=>y.rating-x.rating).slice(0,11).map(p=>p.rating)));
 if(qualified.length)ids.sort((a,b)=>(qualified.includes(a)?qualified.indexOf(a):999)-(qualified.includes(b)?qualified.indexOf(b):999));
 const count=Math.floor(Math.min(limit,ids.length)/4)*4,groups=[];for(let k=0;k<count/4;k++)groups.push([]);
 for(let k=0;k<count;k++)groups[k%groups.length].push(ids[k]);
 s.international={year:s.year,type,groups,table:Object.fromEntries(ids.slice(0,count).map(id=>[id,tableRow(id)])),results:[],knockout:[],champion:null,round:0,stage:"Group phase"};
 s.qualifiers=null;if(s.year%2===0){const target=s.year%4===0?"World Cup":"European Championship",qids=Object.keys(teams).filter(k=>target==="World Cup"||europe.has(k));const n=Math.floor(qids.length/4)*4,qgroups=[];for(let i=0;i<n/4;i++)qgroups.push([]);for(let i=0;i<n;i++)qgroups[i%qgroups.length].push(qids[i]);s.qualifiers={year:s.year,target,type:target+" Qualifiers",groups:qgroups,table:Object.fromEntries(qids.slice(0,n).map(id=>[id,tableRow(id)])),results:[],round:0};}
 }
 function nationalMatch(s,t,h,a,teams,knockout=false){
 if(!teams[h]||!teams[a])return null;
 const fed=s.commissionerNational,make=(id)=>({id:"NT:"+id,name:nationLabel(id),rating:mean(teams[id].map(p=>p.rating)),players:teams[id],staff:fed?.country===id?{assistant:fed.staff,medical:fed.staff}:{assistant:65,medical:65},coach:fed?.country===id?{quality:fed.coach,style:fed.style}:{quality:70},facilities:{},country:id,tier:1});
 const H=make(h),A=make(a);
 // Temporary match context; national bookings must not serve club suspensions.
 const saved=[...H.players,...A.players].map(p=>[p,p.ban,p.cards]);for(const [p] of saved){p.ban=p.nationalBan||0;p.cards=p.nationalCards||0;}
 s.clubs[H.id]=H;s.clubs[A.id]=A;let r;
 try{r=match(s,H.id,A.id,"INT:"+t.type,true,true,true);}finally{delete s.clubs[H.id];delete s.clubs[A.id];for(const [p,ban,cards] of saved){p.nationalBan=p.ban;p.nationalCards=p.cards;p.ban=ban;p.cards=cards;}}
 r.h=h;r.a=a;const winner=r.hg===r.ag?(knockout?(rand(s)<.5?h:a):null):r.hg>r.ag?h:a;
 if(knockout)t.knockout.push({...r,winner,stage:t.stage,penalties:r.hg===r.ag});else{t.results.push(r);for(const [id,g,o] of [[h,r.hg,r.ag],[a,r.ag,r.hg]]){const x=t.table[id];x.p++;x.gf+=g;x.ga+=o;if(g>o){x.w++;x.pts+=3;}else if(g===o){x.d++;x.pts++;}else x.l++;}}
 return winner;
 }
 function internationalWeek(s){
 const q=s.qualifiers;if(q&&[7,19,30].includes(s.week)&&q.round<3){const teams=nationalSquads(s),pairs=[[[0,3],[1,2]],[[0,2],[3,1]],[[0,1],[2,3]]][q.round++];for(const g of q.groups)for(const [i,j] of pairs)nationalMatch(s,q,g[i],g[j],teams);}
 const t=s.international;if(!t||t.champion||!t.groups.length||![4,12,24,28,32,36,41,45].includes(s.week))return;
 const teams=nationalSquads(s);
 if(t.round<3){const pairs=[[[0,3],[1,2]],[[0,2],[3,1]],[[0,1],[2,3]]][t.round++];for(const g of t.groups)for(const [i,j] of pairs)nationalMatch(s,t,g[i],g[j],teams);return;}
 if(!t.remaining){const ranked=t.groups.map(g=>g.map(x=>t.table[x]).sort(cmp));let ids=ranked.flatMap(g=>g.slice(0,2)),target=2**Math.ceil(Math.log2(ids.length));const thirds=ranked.map(g=>g[2]).sort(cmp);if(target>ids.length+thirds.length)target/=2;if(ids.length>target)ids=ranked.map(g=>g[0]).concat(ranked.map(g=>g[1]).sort(cmp)).slice(0,target);else ids=ids.concat(thirds.slice(0,target-ids.length));t.remaining=ids.map(x=>x.id);}
 const ids=t.remaining;if(ids.length<2){t.champion=ids[0]||null;return;}t.stage=ids.length===2?"Final":"Round of "+ids.length;const next=[];for(let i=0;i<ids.length/2;i++){const h=ids[i],a=ids[ids.length-1-i];next.push(nationalMatch(s,t,h,a,teams,true)||h);}t.remaining=next;if(next.length===1)t.champion=next[0];
 }

 // National cups: single-elimination, shared match engine, independent of league tables.
 function initCups(s){
 s.cups={};if(Object.values(s.leagues).filter(l=>l.tier===1).length<6)return;
 for(const country of new Set(Object.values(s.leagues).map(l=>l.country))){
 const ids=Object.values(s.clubs).filter(c=>c.country===country&&!c.reserve&&c.tier<=4).map(c=>c.id);
 if(ids.length<2)continue;s.cups[country]={country,remaining:shuffle(s,ids),results:[],champion:null};
 }
 }
 function cupWeek(s){
 if(![6,10,15,21,25,38,43,46].includes(s.week))return;
 for(const cup of Object.values(s.cups||{})){
 if(cup.champion)continue;const ids=cup.remaining,next=[];if(ids.length%2)next.push(ids.at(-1));
 for(let k=0;k+1<ids.length;k+=2){const h=ids[k],a=ids[k+1],r=match(s,h,a,"CUP:"+cup.country,true,true,ids.length===2);
 const winner=r.hg===r.ag?(rand(s)<.5?h:a):r.hg>r.ag?h:a;cup.results.push({week:s.week,h,a,hg:r.hg,ag:r.ag,winner,round:ids.length,penalties:r.hg===r.ag});next.push(winner);}
 cup.remaining=shuffle(s,next);if(next.length===1){cup.champion=next[0];const c=s.clubs[next[0]];const prize=Math.round(c.finance.revenue*.015);c.finance.cash+=prize;c.finance.income+=prize;c.sportingPrestige=clamp((c.sportingPrestige||0)+.7,-5,9);}
 }
 }

function initSeason(s){
 s.week=0;s.phase="summer";s.summerRound=0;s.summerDay=0;delete s.summerTalks;delete s.summerBaseline;delete s.summerReviews;delete s.summerFriendlyMinutes;delete s.summerMarket;delete s.summerSchedule;s.winterDone=false;s.lastWindow=null;s.results=[];s.playoffResults=[];s.tables={};s.schedules={};s.playedRounds={};s.lastRound=[];s.seasonTransfers=0;
 for(const l of Object.values(s.leagues)){
  if(l.clubs.length!==l.size)throw Error("Wrong number of clubs in "+l.name);
  s.tables[l.id]=Object.fromEntries(l.clubs.map(id=>[id,tableRow(id)]));s.schedules[l.id]=fixtures(s,l.clubs);s.playedRounds[l.id]=0;
 }
 for(const c of Object.values(s.clubs)){
  resetFans(c,s.leagues[c.league]);supporterSeason(c,s.year);c.form=[];c.finance.startCash=c.finance.cash;c.finance.income=0;c.finance.expenses=0;c.finance.feesIn=0;c.finance.feesOut=0;c.finance.borrowed=0;c.finance.principalPaid=0;c.finance.interestPaid=0;
  delete c.pathwaySelection;delete c.commissionerMinutes;c.expectedRank=0;c.managerAtStart=c.coach?.name||null;c.seasonInjuries=0;c.seasonInjuryWeeks=0;
  if(!c.finance.overheadLocked)c.finance.overheadRate=overheadRate(c,s.leagues[c.league]);
  for(const p of c.players){p.season={};p.clubSeason={};p.fitness=100;p.injury=0;p.ban=0;p.cards=0;}
 }
 for(const l of Object.values(s.leagues)){
  l.clubs.slice().sort((a,b)=>strength(club(s,b))-strength(club(s,a))).forEach((id,i)=>club(s,id).expectedRank=i+1);
 }
}
function create(data,seed=2026){
 if(!data?.meta||!Array.isArray(data.clubs)||!Array.isArray(data.leagues))throw Error("Invalid world database");
 const s={version:1,meta:copy(data.meta),year:2026,seed:Number(seed)>>>0,rng:Number(seed)>>>0,clubs:{},leagues:{},history:[],transferLog:[],staffLog:[],retired:[],freeCoaches:[],nextYouth:0,week:0,phase:"summer"};
 for(const l of data.leagues)s.leagues[l.id]=copy(l);
 const identities=new Set();
 for(const input of data.clubs){
  const c=copy(input),l=s.leagues[c.league];
  if(!l||s.clubs[c.id])throw Error("Invalid club or league: "+c.id);
  for(const p of c.players){
   if(identities.has(p.id))throw Error("Duplicate player: "+p.id);
   identities.add(p.id);p.wage=Math.max(tierFloor(c),p.wage||0);p.value=Math.max(lowTier(c)?500:25000,p.value||modelValue(p,c));p.rating=clamp(p.rating||55,30,99);p.careerSim={apps:0,goals:0};p.joined=2026;
  }
  c.finance=newFinance(c,l);c.staff={assistant:clamp(c.rating-5+Math.round(rand(s)*10),35,93),recruitment:clamp(c.rating-7+Math.round(rand(s)*14),35,93),medical:clamp(c.rating-7+Math.round(rand(s)*14),35,93)};
  if(c.coach)c.coach.quality=clamp(c.rating-6+Math.round(rand(s)*12),40,95);
  c.trust=65;s.clubs[c.id]=c;
 }
 initSeason(s);migratePlayers(s,data,true);initEurope(s);initInternational(s);initCups(s);return s;
}
function recover(s){
 for(const c of Object.values(s.clubs))for(const p of c.players){
  p.fitness=clamp(p.fitness+10+c.staff.medical*.055+recoveryBonus(c),0,100);
  if(p.injury>0)p.injury--;
 }
}
// Development targets use observed ability, age and available minutes, never hidden potential.
function pathwayMinutes(c,p){return p.clubSeason?.[c.id]?.observedMinutes||0;}
function loanDesk(s){
 const o=s.owner;return o.loanDesk||(o.loanDesk={proposals:{},history:[],next:0});
}
function activeLoans(s,c=own(s)){
 if(!Object.keys(c.loanWages||{}).length)return [];
 return Object.values(s.clubs).flatMap(host=>host.players.filter(p=>p.loan?.parent===c.id).map(p=>({id:p.id,name:p.name,pos:p.pos,age:age(p),rating:p.rating,host:host.id,club:host.name,minutes:pathwayMinutes(host,p)-p.loan.startMinutes,originalWage:p.loan.originalWage,hostWage:p.wage,parentWage:p.loan.originalWage-p.wage,year:p.loan.year,week:p.loan.week,returnYear:p.loan.year+1,startRating:p.loan.startRating})));
}
function loanStatus(s){
 const d=loanDesk(s);return {active:activeLoans(s),proposals:Object.values(d.proposals).filter(x=>x.year===s.year),history:d.history.slice(0,30)};
}
function loanDestination(s,p){
 const c=own(s);
 const choices=Object.values(s.clubs).filter(h=>h.id!==c.id&&!h.reserve&&h.country===c.country&&h.tier>=c.tier&&h.tier<=c.tier+3&&h.players.length<28).map(h=>{
 const peers=h.players.filter(q=>q.pos===p.pos).sort((a,b)=>b.rating-a.rating),cut=peers[(FORMATION[p.pos]||1)-1]?.rating??strength(h)-5;
 const gain=p.rating-cut,share=Math.floor(p.wage*.5),room=wageRoom(h);
 if(gain<1||p.rating>strength(h)+12||room<share||h.finance.cash<reserveFor(h)||!playerInterest(p,c,h).ok)return null;
 return {host:h.id,club:h.name,hostWage:share,gain,score:gain*2+coachQuality(h)*.08+facility(h,"training")*.6-(h.tier-c.tier)*2};
 }).filter(Boolean).sort((a,b)=>b.score-a.score||a.host.localeCompare(b.host));return choices[0]||null;
}
function canLoan(c,p){return !!p&&!p.loan&&age(p)>=18&&age(p)<=23&&c.players.length>22&&c.players.filter(q=>q.pos===p.pos).length>Math.max(MIN[p.pos]||0,(FORMATION[p.pos]||1)+1)&&c.players.filter(q=>q.pos===p.pos&&q.rating>p.rating).length>=(FORMATION[p.pos]||1);}
function updateLoans(s,force=false){
 if(!s.owner||s.owner.ended||s.phase==="complete")return;
 const c=own(s),d=loanDesk(s),now=recruitmentClock(s);if(!force&&now<d.next)return;d.next=now+4;
 for(const x of pathwayStatus(s).plans){
 const p=c.players.find(p=>p.id===x.id),old=d.proposals[x.id];if(!canLoan(c,p)||p.contractEnd<=s.year+1||p.injury>0||x.route==="First-team regular"){if(old?.year===s.year&&["ready","approved"].includes(old.status)){old.status="blocked";old.reason="Player no longer eligible or needed in first team";}continue;}
 if(!(x.status==="Behind target"||(s.phase==="summer"&&x.route==="Development prospect"))){if(old?.year===s.year&&["ready","approved"].includes(old.status)&&old.authority!=="owner"){old.status="blocked";old.reason="Playing time has recovered";}continue;}
 if(old?.year===s.year&&["approved","declined","loaned"].includes(old.status))continue;
 const target=loanDestination(s,p);
 if(!target){if(old?.status!=="blocked"||old.year!==s.year){d.proposals[p.id]={id:p.id,name:p.name,year:s.year,status:"blocked",reason:"No suitable club with first-team opportunity and wage capacity"};departmentEvent(s,"technical","loan-blocked",p.name+" · no suitable club");}continue;}
 d.proposals[p.id]={id:p.id,name:p.name,year:s.year,week:s.week,...target,status:s.owner.delegate?"approved":"ready",reason:"Insufficient first-team minutes; projected starting opportunity"};
 if(!old||old.year!==s.year||old.host!==target.host||old.status!==d.proposals[p.id].status){departmentEvent(s,"technical","loan-proposal",p.name+" → "+target.club);logOwner(s,"TD loan plan: "+p.name+" to "+target.club+" in the next transfer window.");}
 }
}
function decideLoan(s,id,decision){
 live(s);const x=loanDesk(s).proposals[id];if(!x||x.year!==s.year||!["ready","approved"].includes(x.status))throw Error("No active loan proposal");
 if(decision==="approve"){x.status="approved";x.authority="owner";}else if(decision==="decline"){x.status="declined";}else throw Error("Unknown loan decision");
}
function executeLoans(s,moved){
 if(!s.owner||s.owner.ended)return;const c=own(s),d=loanDesk(s);updateLoans(s,true);
 for(const x of Object.values(d.proposals)){
 if(x.year!==s.year||!(x.status==="approved"&&(s.owner.delegate||x.authority==="owner")||x.status==="ready"&&s.owner.delegate))continue;
 const p=c.players.find(p=>p.id===x.id),target=p&&loanDestination(s,p),h=target&&s.clubs[target.host];
 if(!canLoan(c,p)||footballKeep(s,p)||!target||!h||p.contractEnd<=s.year+1||p.injury>0||moved.has(p.id)||target.host!==x.host||target.hostWage<x.hostWage){x.status="blocked";x.reason="Squad needs or receiving club terms changed";continue;}
 const originalWage=p.wage;p.loan={parent:c.id,host:h.id,year:s.year,week:s.week,originalWage,stint:p.stint,startRating:p.rating,startMinutes:pathwayMinutes(h,p)};
 c.loanWages=c.loanWages||{};c.loanWages[p.id]=originalWage-target.hostWage;
 c.players=c.players.filter(q=>q.id!==p.id);h.players.push(p);p.wage=target.hostWage;p.stint="loan_in";moved.add(p.id);x.status="loaned";
 departmentEvent(s,"technical","loan-start",p.name+" → "+h.name,target.hostWage);logOwner(s,"TD loan: "+p.name+" joins "+h.name+" until season end.");
 }
}
function returnLoans(s){
 for(const h of Object.values(s.clubs))for(const p of h.players.slice()){
 const x=p.loan;if(!x||x.year>=s.year)continue;const parent=s.clubs[x.parent];if(!parent)throw Error("Loan parent missing");
 const record={id:p.id,name:p.name,club:h.name,year:x.year,minutes:Math.max(0,pathwayMinutes(h,p)-x.startMinutes),startRating:x.startRating,rating:p.rating,change:p.rating-x.startRating,hostWage:p.wage};
 h.players=h.players.filter(q=>q.id!==p.id);parent.players.push(p);p.wage=x.originalWage;p.stint=x.stint||"generated";delete p.loan;if(parent.loanWages)delete parent.loanWages[p.id];
 if(s.owner?.club===parent.id){const d=loanDesk(s);d.history.unshift(record);d.history=d.history.slice(0,120);if(d.proposals[p.id])d.proposals[p.id].status="returned";logOwner(s,p.name+" returned from "+h.name+" · "+record.minutes+" minutes · rating "+record.startRating+" → "+record.rating);}
 }
}
function pathwayStatus(s){
 const c=own(s),d=s.owner.pathways,played=s.tables[c.league]?.[c.id]?.p||0;
 const loans=new Map(activeLoans(s,c).map(x=>[x.id,x]));
 const plans=Object.values(d?.year===s.year?d.plans:{}).filter(x=>c.players.some(p=>p.id===x.id)||loans.has(x.id)).map(x=>{
 const loan=loans.get(x.id),p=c.players.find(p=>p.id===x.id)||(loan&&s.clubs[loan.host].players.find(p=>p.id===x.id)),minutes=Math.max(0,pathwayMinutes(c,p)-x.startMinutes)+(loan?.minutes||0),expected=Math.round(x.target*Math.max(0,played-x.startGames)/Math.max(1,x.games));
 const status=p.injury>0?"Injured":expected>90&&minutes<expected*.65?"Behind target":minutes>=x.target?"Target achieved":"On track";
 return {...x,minutes,expected,status,loan:loan||null,rating:p.rating,change:p.rating-x.startRating,value:p.value,age:age(p)};
 });
 return {year:s.year,coach:c.coach?.name||"Vacant",plans,training:facility(c,"training"),academy:facility(c,"academy"),review:d?.year===s.year?d.review:null};
}
function updatePathways(s,force=false){
 if(!s.owner||s.owner.ended||s.phase==="complete")return;
 const c=own(s),o=s.owner,now=recruitmentClock(s),played=s.tables[c.league]?.[c.id]?.p||0,total=s.leagues[c.league].size*2-2;
 if(o.pathways?.year!==s.year)o.pathways={year:s.year,plans:{},next:0,review:null};
 const d=o.pathways;if(!force&&now<d.next)return;d.next=now+4;
 const existing=new Set([...c.players.map(p=>p.id),...activeLoans(s,c).map(p=>p.id)]);for(const id of Object.keys(d.plans))if(!existing.has(id))delete d.plans[id];
 const style=c.coach?.style||"balanced",td=ensureDepartmentLeaders(c).technical,policy=o.recruitmentPolicy||"balanced",limit=style==="youth"||policy==="youth"?6:4;
 const candidates=c.players.filter(p=>age(p)<=23&&age(p)>=16&&FORMATION[p.pos]).map(p=>{
 const peers=c.players.filter(q=>q.pos===p.pos).sort((a,b)=>b.rating-a.rating||a.id.localeCompare(b.id)),cut=peers[FORMATION[p.pos]-1]?.rating||p.rating,gap=cut-p.rating;
 return {p,gap,priority:(footballKeep(s,p)&&footballItem(s,p.pos)?.route==="internal"?100:0)+(gap<=0?5:gap<=4?9:gap<=8?5:0)+(p.academyClub===c.id?3:0)+(24-age(p))*.5+Math.min(2,evidenceScore(p)/4)};
 }).sort((a,b)=>b.priority-a.priority||a.p.id.localeCompare(b.p.id));
 let added=0;
 for(const {p,gap} of candidates){
 if(d.plans[p.id]||Object.keys(d.plans).length>=limit||played>=total-2)continue;
 const route=gap<=0?"First-team regular":gap<=5?"Rotation prospect":"Development prospect",share=route==="First-team regular"?.60:route==="Rotation prospect"?.30:.12;
 const focus={GK:["goalkeeping","passing"],DF:["defending","physical"],MF:["passing","dribbling"],FW:["finishing","pace"]}[p.pos];
 const skill=focus.slice().sort((a,b)=>(p.skills?.[a]??p.rating)-(p.skills?.[b]??p.rating))[0];
 d.plans[p.id]={id:p.id,name:p.name,pos:p.pos,route,skill,target:Math.max(30,Math.round((total-played)*90*share)),games:Math.max(1,total-played),startGames:played,startMinutes:pathwayMinutes(c,p),startRating:p.rating,startValue:p.value,startWeek:s.week,academy:p.academyClub===c.id,trainingWeeks:0,qualityWeeks:0,reviewWeek:s.week,bonus:0};added++;
 }
 const status=pathwayStatus(s);let behind=0,achieved=0;
 for(const x of status.plans){const p=c.players.find(p=>p.id===x.id),plan=d.plans[x.id];if(x.status==="Behind target")behind++;if(x.status==="Target achieved")achieved++;if(!p){plan.bonus=0;continue;}
 // Small selection preference only for comparable, fit prospects; results coaches remain conservative.
 const comparable=c.players.filter(q=>q.pos===p.pos).sort((a,b)=>b.rating-a.rating)[FORMATION[p.pos]-1]?.rating??p.rating;
 plan.bonus=p.injury>0||p.rating<comparable-5?0:clamp((style==="youth"?2.5:style==="results"?.7:1.5)+(x.status==="Behind target"?1:0),0,3.5);
 const agreement=o.sportingMeeting?.current;if(agreement?.year===s.year&&agreement.status==="agreed"&&agreement.kind==="develop"&&agreement.player===p.id&&recruitmentClock(s)<agreement.expires&&p.injury<=0&&p.rating>=comparable-4)plan.bonus=Math.max(plan.bonus,2.5);
 plan.reviewWeek=s.week;
 }
 const signature=added+":"+behind+":"+achieved+":"+status.plans.length;
 if(added||d.review?.behind!==behind||d.review?.achieved!==achieved){
 const message=status.plans.length+" development plans · "+behind+" behind minutes target · "+achieved+" achieved";
 departmentEvent(s,"technical","development-review",message);logOwner(s,"Coach development review: "+message+".");
 }
 d.review={week:s.week,behind,achieved,added,signature};
 c.pathwaySelection={year:s.year,bonuses:Object.fromEntries(Object.values(d.plans).map(x=>[x.id,x.bonus]))};
}
function trainPathways(s){
 if(!s.owner||s.owner.ended)return;const c=own(s),d=s.owner.pathways;if(d?.year!==s.year)return;
 const quality=clamp((coachQuality(c)+ensureDepartmentLeaders(c).technical.skills.development)/200,0,1),training=facility(c,"training");
 for(const x of Object.values(d.plans)){const p=c.players.find(p=>p.id===x.id);if(!p||p.injury>0||p.fitness<65)continue;x.trainingWeeks++;x.qualityWeeks+=quality*(.65+training*.12);independentPractice(p,[x.skill],quality*100,1+training*.25,s.year,s.week);}
}
// A president can commission a pathway review; the coach decides whether a
// limited selection trial is justified. It never overrides availability or selection.
function developmentReview(s,id){
 live(s);if(s.phase==="complete")throw Error("Season finished");
 const c=own(s),o=s.owner,plan=pathwayStatus(s).plans.find(x=>x.id===id),p=c.players.find(x=>x.id===id);
 if(!p||!plan)throw Error("No current senior development plan");
 const reviews=o.developmentReviews||(o.developmentReviews={});
 if(Object.values(reviews).some(x=>x.status==="active"))throw Error("A development review is already active");
 if(reviews[id]?.year===s.year&&s.week-reviews[id].week<4)throw Error("Allow four weeks before another review");
 const peers=c.players.filter(q=>q.pos===p.pos).sort((a,b)=>b.rating-a.rating);
 const cut=peers[(FORMATION[p.pos]||1)-1]?.rating??p.rating;
 const meeting=o.sportingMeeting?.current;
 const conflict=meeting?.year===s.year&&meeting.status==="pending";
 const accepted=plan.status==="Behind target"&&p.injury<=0&&p.ban<=0&&p.fitness>=75&&p.rating>=cut-4&&!conflict;
 const r={id,name:p.name,year:s.year,week:s.week,endWeek:s.week+4,status:accepted?"active":"declined",baseline:plan.minutes,minutes:plan.minutes,expected:plan.expected,
 reason:accepted?"Coach agrees to consider this prospect when selecting comparable available players for four weeks.":conflict?"Resolve the existing sporting disagreement first.":plan.status!=="Behind target"?"Current minutes do not justify an additional selection trial.":p.injury>0||p.ban>0||p.fitness<75?"Player is not currently available for a trial.":"Coach judges the current first-team alternatives materially stronger.",
 contracts:c.players.filter(q=>q.pos===p.pos&&q.id!==id&&q.contractEnd<=s.year+1).map(q=>({id:q.id,name:q.name,end:q.contractEnd,wage:q.wage}))};
 reviews[id]=r;if(accepted)c.developmentTrial={id,year:s.year,endWeek:r.endWeek};
 logOwner(s,"Development review: "+p.name+" · "+r.reason);return r;
}
function updateDevelopmentReviews(s,finish=false){
 if(!s.owner)return;const c=own(s);
 for(const r of Object.values(s.owner.developmentReviews||{})){
  if(r.status!=="active")continue;
  const p=c.players.find(q=>q.id===r.id),plan=p&&pathwayStatus(s).plans.find(x=>x.id===r.id);
  if(plan)r.minutes=plan.minutes;
  if(finish||s.year!==r.year||s.week>=r.endWeek||!p||!plan||s.owner.ended){
   r.status="completed";r.closedWeek=s.week;r.outcome=Math.max(0,r.minutes-r.baseline)+" additional observed senior minutes during the review"+(!p?"; player no longer in senior squad":"")+". This does not establish that the review caused selection.";
   if(c.developmentTrial?.id===r.id)delete c.developmentTrial;
   logOwner(s,"Development review: "+r.name+" · "+r.outcome);
  }
 }
}
// Coaches prioritise the football skills used by the relevant unit, with
// a general ability component and the existing fitness/youth rules.
function coachRoleQuality(c,p){
 const roles=UNIT_ROLES[p.pos],keys=RENEWAL_SKILLS[p.pos];if(!roles||!keys)return p.rating;
 const skill=ks=>mean(ks.map(k=>p.skills?.[k]??p.rating)),style=c.coach?.style||"balanced",weight=style==="results"&&p.pos==="DF"?.7:style==="youth"&&p.pos==="MF"?.4:.55;
 const a=skill(roles[0][1]),b=roles[1]?skill(roles[1][1]):a;
 return .35*p.rating+.65*(.8*(weight*a+(1-weight)*b)+.2*skill(keys));
}
function lineup(c){
 const trialBonus=p=>{if(c.developmentTrial?.id!==p.id||p.fitness<75||p.injury>0||p.ban>0)return 0;const peers=c.players.filter(q=>q.pos===p.pos).sort((a,b)=>b.rating-a.rating);const cut=peers[(FORMATION[p.pos]||1)-1]?.rating??p.rating;return p.rating>=cut-4?(c.coach?.style==="results"?2:3.5):0;};
 const score=p=>coachRoleQuality(c,p)+(p.fitness-100)*.13+(c.coach?.style==="youth"&&age(p)<=23?3:0)+Math.max(c.pathwaySelection?.bonuses?.[p.id]||0,trialBonus(p))+(age(p)<=21?(c.commissionerYouth?.selection||0):0);
 const sort=a=>a.slice().sort((x,y)=>score(y)-score(x)||x.id.localeCompare(y.id));
 const eligible=c.players.filter(p=>p.injury<=0&&p.ban<=0);
 const used=new Set(),xi=[];
 for(const pos of POS){const a=sort(eligible.filter(p=>p.pos===pos));for(const p of a.slice(0,FORMATION[pos])){xi.push(p);used.add(p.id);}}
 for(const p of sort(eligible.filter(p=>!used.has(p.id)))){if(xi.length>=11)break;xi.push(p);used.add(p.id);}
 const lim=c.commissionerForeign;
 if(lim){const foreign=p=>nationalCode(p)!==lim.nation;let guard=0;
  while(xi.filter(foreign).length>lim.max&&guard++<11){const out=sort(xi.filter(foreign)).at(-1),inn=sort(eligible.filter(p=>!used.has(p.id)&&!foreign(p)&&(p.pos===out.pos||p.pos!=="GK"&&out.pos!=="GK")))[0];if(!inn)break;xi[xi.indexOf(out)]=inn;used.delete(out.id);used.add(inn.id);}}
 return xi;
}
function sideStrength(c,xi){
 const rating=xi.length?mean(xi.map(p=>{const a=p.skills||{};const relevant=p.pos==="GK"?a.goalkeeping:p.pos==="DF"?mean([a.defending??p.rating,a.physical??p.rating]):p.pos==="MF"?mean([a.passing??p.rating,a.dribbling??p.rating]):mean([a.finishing??p.rating,a.pace??p.rating]);return p.rating+((relevant??p.rating)-p.rating)*.14+(p.fitness-100)*.12;})):35;
 const shortage=(11-xi.length)*3.2;
 const keeper=xi.some(p=>p.pos==="GK")?0:8;
 const cohesion=mean(xi.map(p=>clamp((p.clubTenureYears||0)/3,0,1)));const morale=(c.form||[]).slice(-5).reduce((n,x)=>n+(x==='W'?1:x==='L'?-1:0),0)*.20;
 return rating-shortage-keeper+cohesion*1.1+morale+(coachQuality(c)-65)*.19+(c.staff.assistant-65)*.065+(c.facilities?.training||0)*.55+analysisBonus(c);
}
function recordFor(p,c,l){
 return [p.season[l]||(p.season[l]=stats()),p.clubSeason[c]||(p.clubSeason[c]=stats())];
}
function addStat(p,c,l,k,v=1){if(c.startsWith("NT:")){const x=p.internationalCareer||(p.internationalCareer={apps:0,goals:0});if(k==="apps"||k==="goals")x[k]+=v;return;}for(const x of recordFor(p,c,l)){x[k]=(x[k]||0)+v;if(["goals","assists","shots","xg","onTarget"].includes(k))x["observed_"+k]=(x["observed_"+k]||0)+v;}if(k==="apps"||k==="goals")p.careerSim[k]+=v;}
// Shared event-driven engine for all clubs and competitions. Six 15-minute
// phases keep the full football pyramid fast; events occur within each phase.
function tacticalPlan(c,opponent){
 const style=c.coach?.style||"balanced",gap=strength(c)-strength(opponent);
 return gap<-12?"counter":style==="results"?"compact":style==="youth"?"press":gap>12?"attack":"balanced";
}
function lineProfile(xi){
 const avg=(pos,keys)=>{const ps=xi.filter(p=>p.pos===pos);return ps.length?mean(ps.map(p=>mean(keys.map(k=>p.skills?.[k]??p.rating)))):Math.max(20,mean(xi.map(p=>p.rating))-12);};
 return {attack:avg("FW",["finishing","pace"]),midfield:avg("MF",["passing","dribbling"]),defence:avg("DF",["defending","physical"]),keeper:avg("GK",["goalkeeping"])};
}
function phaseRates(h,a,minute=0,neutral=false){
 const hr=sideStrength(h.c,h.xi),ar=sideStrength(a.c,a.xi);
 const hp=lineProfile(h.xi),ap=lineProfile(a.xi);
 const plans={balanced:[1,1,1],attack:[1.16,1.13,1.05],counter:[.91,.89,.92],compact:[.86,.83,.96],press:[1.10,1.08,1.12]};
 const plan=t=>{if(minute>=60){const diff=t.goals-(t===h?a.goals:h.goals);if(diff<0)return "attack";if(diff>0)return "compact";}return t.plan;};
 const ph=plans[plan(h)],pa=plans[plan(a)];
 const diff=clamp((hr-ar+(h.red||0)*-1.7+(a.red||0)*1.7)/18,-1.7,1.7);
 const tactical=(x,y,p,q)=>clamp(Math.exp(((x.attack-y.defence)*.35+(x.midfield-y.midfield)*.22-(y.keeper-y.defence)*.20)/70)*p[0]*q[1],.65,1.6);
 const homeCounter=h.lastPlan==='counter'&&a.lastPlan==='attack'?1.09:1,awayCounter=a.lastPlan==='counter'&&h.lastPlan==='attack'?1.09:1;
 const targetH=clamp((neutral?1.27:1.43)*Math.exp(diff)*tactical(hp,ap,ph,pa)*homeCounter,.08,5.5);
 const targetA=clamp((neutral?1.27:1.12)*Math.exp(-diff)*tactical(ap,hp,pa,ph)*awayCounter,.08,5.5);
 const possession=clamp(Math.round(50+(hr-ar)*.62+(hp.midfield-ap.midfield)*.22+(ph[2]-pa[2])*35),25,75);
 return {home:targetH,away:targetA,possession};
}
function match(s,hid,aid,league,playoff=false,continental=false,neutral=false,youthSides=null){
 const h=youthSides?.home||club(s,hid),a=youthSides?.away||club(s,aid),goals=[],injuries=[],events=[];
 const boardObservations=!youthSides&&!continental&&!playoff?boardObserveStart(s,h,a,league):[];
 function side(c,opponent){
  const xi=lineup(c),eligible=c.players.filter(p=>p.injury<=0&&p.ban<=0),ids=new Set(xi.map(p=>p.id));
  for(const p of c.players)if(p.ban>0)p.ban--;
  const t={c,xi:xi.slice(),bench:eligible.filter(p=>!ids.has(p.id)),booked:new Set(),plan:tacticalPlan(c,opponent),goals:0,shots:0,onTarget:0,xg:0,possession:0,subs:0,red:0,yellow:0,minutes:new Map(),starting:xi.map(p=>({id:p.id,name:p.name,pos:p.pos,rating:p.rating})),lastPlan:null};
  for(const p of xi){addStat(p,c.id,league,"apps");addStat(p,c.id,league,"starts");t.minutes.set(p,0);}
  return t;
 }
 const H=side(h,a),A=side(a,h),detailed=!!youthSides||s.owner?.club===hid||s.owner?.club===aid;
 function event(t,type,minute,p,extra={}){if(detailed||type==="red"||type==="goal"||type==="yellow"||type==="injury")events.push({minute,type,club:t.c.id,id:p?.id,player:p?.name,...extra});}
 function sub(t,p,minute,reason){
  if(t.subs>=5)return false;
  const same=t.bench.filter(q=>q.pos===p.pos),pool=same.length?same:p.pos==="GK"?[]:t.bench.filter(q=>q.pos!=="GK");
  const bonus=q=>reason==="Fresh legs"?(t.c.pathwaySelection?.bonuses?.[q.id]||0):0;
  const q=pool.slice().sort((x,y)=>(y.rating+y.fitness*.12+bonus(y))-(x.rating+x.fitness*.12+bonus(x))||x.id.localeCompare(y.id))[0];if(!q)return false;
  t.bench=t.bench.filter(x=>x!==q);t.xi=t.xi.map(x=>x===p?q:x);t.subs++;t.minutes.set(q,0);addStat(q,t.c.id,league,"apps");event(t,"sub",minute,q,{out:p.name,outId:p.id,reason});return true;
 }
 function prepare(t,other,minute){
  const plan=minute>=60?t.goals<other.goals?"attack":t.goals>other.goals?"compact":t.plan:t.plan;
  if(t.lastPlan!==plan){if(t.lastPlan)event(t,"tactic",minute,null,{plan});t.lastPlan=plan;}
  if(minute>=60&&t.subs<5){
   const tired=t.xi.filter(p=>p.pos!=="GK"&&t.bench.some(q=>q.pos===p.pos)&&(p.fitness<88||minute===75)).sort((p,q)=>p.fitness-q.fitness||p.rating-q.rating);
   const desired=minute===75?2:1;
   for(const p of tired.slice(0,desired))sub(t,p,minute,"Fresh legs");
  }
 }
 function chance(t,other,minute,rate){
  if(!t.xi.length)return;
  // Sample chance count, then resolve individual shots. Expected goals are the
  // sum of the shot conversion probabilities, not a second score prediction.
  const n=poisson(s,clamp(rate/.115/6,.08,5.5));
  for(let i=0;i<n;i++){
   const scorer=weighted(s,t.xi,p=>(p.pos==="FW"?5:p.pos==="MF"?2.2:p.pos==="DF"?.7:.02)*Math.pow((p.skills?.finishing??p.rating)/65,2));
   const keeper=other.xi.find(p=>p.pos==="GK"),fin=scorer.skills?.finishing??scorer.rating,gk=keeper?(keeper.skills?.goalkeeping??keeper.rating):35;
   const quality=clamp((.025+Math.pow(rand(s),2.6)*.30)*Math.exp((fin-gk+8)/135),.015,.65);
   const at=minute+1+Math.floor(rand(s)*15);t.shots++;t.xg+=quality;addStat(scorer,t.c.id,league,"shots");addStat(scorer,t.c.id,league,"xg",quality);
   const goal=rand(s)<quality;
   if(goal||rand(s)<clamp(.29+quality*.75,.25,.8)){t.onTarget++;addStat(scorer,t.c.id,league,"onTarget");if(keeper)addStat(keeper,other.c.id,league,goal?"goalsAgainst":"saves");}
   if(!goal)continue;
   t.goals++;addStat(scorer,t.c.id,league,"goals");let assist=null;
   if(rand(s)<.72){assist=weighted(s,t.xi.filter(p=>p!==scorer),p=>(p.pos==="MF"?4:p.pos==="FW"?2:p.pos==="DF"?1:.05)*Math.pow((p.skills?.passing??p.rating)/65,1.6));if(assist)addStat(assist,t.c.id,league,"assists");}
   goals.push({minute:at,club:t.c.id,player:scorer.name,id:scorer.id,assist:assist?.name||null,assistId:assist?.id||null});event(t,"goal",at,scorer,{assist:assist?.name||null});
  }
 }
 function discipline(t,minute){
  for(const p of t.xi.slice()){
   t.minutes.set(p,t.minutes.get(p)+15);addStat(p,t.c.id,league,"observedMinutes",15);
   const drain=(2.2+rand(s)*.85)*(t.lastPlan==="press"?1.12:1)*clamp(1-((p.skills?.stamina??p.rating)-p.rating)*.006,.8,1.2);
   p.fitness=clamp(p.fitness-drain,0,100);
   const risk=(.015+Math.max(0,70-p.fitness)*.0015)*(1-(t.c.staff.medical-35)*.005)*(1-(t.c.facilities?.medical||0)*.08)/6;
   if(rand(s)<risk){
    p.injury=Math.max(1,1+Math.floor(rand(s)*5)-Math.floor((t.c.facilities?.medical||0)/2));t.c.seasonInjuries=(t.c.seasonInjuries||0)+1;t.c.seasonInjuryWeeks=(t.c.seasonInjuryWeeks||0)+p.injury;p.seasonInjuryWeeks=(p.seasonInjuryWeeks||0)+p.injury;
    injuries.push({club:t.c.id,player:p.name,id:p.id,weeks:p.injury,minute});event(t,"injury",minute,p,{weeks:p.injury});
    if(minute<90&&sub(t,p,minute,"Injury"))continue;t.xi=t.xi.filter(q=>q!==p);continue;
   }
   if(p.pos!=="GK"&&rand(s)<(t.booked.has(p.id)?.009:.026)){addStat(p,t.c.id,league,"yellow");p.cards++;t.yellow++;if(p.cards%5===0)p.ban=1;event(t,"yellow",minute,p);if(t.booked.has(p.id)){addStat(p,t.c.id,league,"red");p.ban=Math.max(p.ban,1);t.red++;t.xi=t.xi.filter(q=>q!==p);event(t,"red",minute,p,{reason:"Second yellow"});continue;}t.booked.add(p.id);}
   if(rand(s)<.00065){addStat(p,t.c.id,league,"red");p.ban=Math.max(p.ban,2);t.red++;t.xi=t.xi.filter(q=>q!==p);event(t,"red",minute,p);}
  }
 }
 for(let minute=0;minute<90;minute+=15){
  prepare(H,A,minute);prepare(A,H,minute);
  const rates=phaseRates(H,A,minute,neutral);
  for(const [t,other,possession] of [[H,A,rates.possession],[A,H,100-rates.possession]]){const oppositionMidfield=lineProfile(other.xi).midfield;for(const p of t.xi){const pass=p.skills?.passing??p.rating,def=p.skills?.defending??p.rating;const attempts=Math.round((p.pos==="MF"?9:p.pos==="DF"?7:p.pos==="FW"?4:3)*possession/50*(.75+rand(s)*.5));const accuracy=clamp(.74+(pass-65)*.004-(oppositionMidfield-65)*.002,.45,.94);const completed=clamp(Math.round(attempts*accuracy+(rand(s)-.5)*Math.sqrt(attempts)),0,attempts);addStat(p,t.c.id,league,"passes",attempts);addStat(p,t.c.id,league,"completedPasses",completed);if(p.pos!=="GK"){const pressure=(100-possession)/50,role=p.pos==="DF"?1:p.pos==="MF"?.7:.25;if(rand(s)<clamp(.28*pressure*role*(def/65),0,.8))addStat(p,t.c.id,league,"tackles");if(rand(s)<clamp(.24*pressure*role*(def/65),0,.8))addStat(p,t.c.id,league,"interceptions");}}}H.possession+=rates.possession;A.possession+=100-rates.possession;
  chance(H,A,minute,rates.home);chance(A,H,minute,rates.away);
  discipline(H,minute+15);discipline(A,minute+15);
 }
 for(const t of [H,A])for(const [p,min] of t.minutes){addStat(p,t.c.id,league,"minutes",min);if(s.commissionerCountry===t.c.country&&league===t.c.league&&!continental&&!playoff){const m=t.c.commissionerMinutes||(t.c.commissionerMinutes={total:0,youth:0});m.total+=min;if(age(p)<=21)m.youth+=min;}}
 const home=H.goals,away=A.goals;
 goals.sort((x,y)=>x.minute-y.minute);events.sort((x,y)=>x.minute-y.minute);
 function summary(t){return {shots:t.shots,onTarget:t.onTarget,xg:Math.round(t.xg*100)/100,possession:Math.round(t.possession/6),red:t.red,yellow:t.yellow,subs:t.subs,plan:t.plan,...(detailed?{lineup:t.starting,players:[...t.minutes].map(([p,min])=>({id:p.id,name:p.name,pos:p.pos,minutes:min}))}:{})};}
 const matchStats={home:summary(H),away:summary(A)};matchStats.away.possession=100-matchStats.home.possession;
 const gate=playoff||continental||youthSides?null:matchday(s,h,a,league,home,away);
 const r={week:s.week,league,h:hid,a:aid,hg:home,ag:away,goals,injuries,events,matchStats,playoff,...(gate||{})};
 boardObserveFinish(s,boardObservations,r);
 if(youthSides)return r;
 if(!playoff){
  const H=s.tables[league][hid],A=s.tables[league][aid];
  H.p++;A.p++;H.gf+=home;H.ga+=away;A.gf+=away;A.ga+=home;
  if(home>away){H.w++;A.l++;H.pts+=3;}else if(home<away){A.w++;H.l++;A.pts+=3;}else{H.d++;A.d++;H.pts++;A.pts++;}
  h.form.push(home>away?"W":home===away?"D":"L");a.form.push(home<away?"W":home===away?"D":"L");
  h.form=h.form.slice(-5);a.form=a.form.slice(-5);
  if(!continental)s.results.push(r);
 }else if(!continental)s.playoffResults.push(r);
 return r;
}
function operatingRate(c){return Math.max(.23,(c.finance.overheadRate??.23)-(c.finance.efficiency||0));}
function financeForecast(s){
 const c=own(s),b=clubBudget(s),f=c.finance,remaining=Math.max(0,WEEKS-s.week),weekly=remaining?(b.endCash-f.cash)/remaining:0;
 const weeks=b.firstNegativeWeek===null?null:Math.max(0,b.firstNegativeWeek-s.week);
 return {...b,cash:f.cash,weekly:Math.round(weekly),weeksToZero:weeks,gap:Math.max(0,b.reserve-b.minimumCash),risk:b.minimumCash<0?"critical":b.minimumCash<b.reserve?"warning":"stable"};
}
function financeActions(s){
 const c=own(s),f=c.finance,b=financeForecast(s),leader=ensureDepartmentLeaders(c).finance,actions=[],remaining=Math.max(0,WEEKS-s.week);
 const room=Math.max(0,(f.overheadRate??.23)-.23-(f.efficiency||0));
 const reduction=Math.min(room,Math.max(0,.10-(f.efficiency||0)),.012+leader.skills["cost control"]*.00025);
 const annual=Math.round(b.revenue*reduction),cost=Math.round(annual*.10),benefit=Math.round(annual*remaining/WEEKS-cost);
 if(reduction>.002&&benefit>0&&f.cash-cost>=Math.max(0,Math.min(b.reserve,f.cash*.8)))actions.push({kind:"efficiency",name:"Operating cost review",cost,annual,benefit,reduction,reason:"Reduce recurring non-football overhead; no cuts to player contracts or facility maintenance"});
 if(b.gap>0){
 const candidates=c.players.filter(p=>saleAllowed(c,p)&&c.players.filter(x=>x.pos===p.pos&&x.rating>p.rating).length>=FORMATION[p.pos]).sort((a,b)=>b.wage-a.wage);
 for(const p of candidates){const offer=saleOffers(s,p.id)[0];if(offer){actions.push({kind:"sale",name:"Market "+p.name,cost:0,annual:p.wage*52,benefit:offer.fee+Math.round(p.wage*52*remaining/WEEKS),id:p.id,reason:"Surplus player; release cash and wage capacity"});break;}}
 if(s.owner.personal>0)actions.push({kind:"capital",name:"Request owner capital",cost:0,amount:Math.min(s.owner.personal,Math.ceil(b.gap)),benefit:Math.min(s.owner.personal,Math.ceil(b.gap)),reason:"Restore forecast cash reserve; requires owner consent"});
 }
 return actions.sort((a,b)=>{const rank=x=>x.kind==="efficiency"?3:x.kind==="sale"?2:1;return rank(b)-rank(a)||b.benefit-a.benefit;});
}
function decideFinance(s,decision){
 live(s);const c=own(s),d=departmentDesk(s).finance,p=d.proposal;if(p?.status!=="ready")throw Error("No pending finance proposal");
 if(decision==="reject"){p.status="rejected";d.next=recruitmentClock(s)+6;departmentEvent(s,"finance","declined",p.name);return;}
 if(decision!=="approve")throw Error("Unknown finance decision");
 const q=financeActions(s).find(x=>x.kind===p.kind&&x.id===p.id);
 if(!q){p.status="blocked";p.reason="Terms or financial need changed";return;}
 if(q.kind==="efficiency"){if(q.cost>p.cost){p.status="blocked";return;}c.finance.cash-=q.cost;c.finance.expenses+=q.cost;c.finance.efficiency=(c.finance.efficiency||0)+q.reduction;p.status="implemented";departmentEvent(s,"finance","saving",q.name,q.annual);logOwner(s,"Finance: operating savings "+euro(q.annual)+"/year.");}
 else if(q.kind==="capital"){inject(s,Math.min(q.amount,p.amount));p.status="implemented";departmentEvent(s,"finance","capital",q.name,Math.min(q.amount,p.amount));}
 else {d.saleMandate={id:q.id,created:recruitmentClock(s),status:"pending",approved:true};p.status="mandated";departmentEvent(s,"finance","sale mandate",q.name);}
 d.next=recruitmentClock(s)+4;
}
function updateFinance(s){
 if(!s.owner||s.owner.ended)return;const d=departmentDesk(s).finance,now=recruitmentClock(s),b=financeForecast(s),leader=ensureDepartmentLeaders(own(s)).finance;
 if(d.proposal?.status==="ready"){
  if(d.proposal.kind==="capital"&&now-d.proposal.created>=4){d.proposal.status="expired";}
  else if(!financeActions(s).some(x=>x.kind===d.proposal.kind&&x.id===d.proposal.id)){d.proposal.status="expired";}
  else {if(d.authority==="delegate"&&d.proposal.kind!=="capital")decideFinance(s,"approve");return;}
 }
 if(now<(d.next||0))return;d.next=now+(leader.quality>=65?2:4);
 d.last={year:s.year,week:s.week,forecast:b,report:"Forecast cash "+euro(b.endCash)+" · "+b.risk+(b.gap?" · Reserve gap "+euro(b.gap):"")};
 departmentEvent(s,"finance","review",d.last.report);
 if(d.proposal){d.history.unshift(d.proposal);d.history=d.history.slice(0,20);}
 const q=financeActions(s).find(x=>x.kind!=="sale"||!d.saleMandate||d.saleMandate.status!=="pending");
 d.proposal=q?{...q,status:"ready",created:now}:null;
 if(b.gap&&(!q||q.kind==="capital"))departmentBlocker(s,"finance","Reserve gap "+euro(b.gap)+(q?"; owner decision required":"; no viable recovery action"));
 if(d.authority==="delegate"&&q&&q.kind!=="capital")decideFinance(s,"approve");
}
function financeWindow(s,kind,moved,sales,result){
 const c=own(s),d=departmentDesk(s).finance,m=d.saleMandate;if(m?.status!=="pending")return;
 const p=c.players.find(x=>x.id===m.id),offer=p&&saleOffers(s,p.id)[0];
 if(!p||!offer||!saleAllowed(c,p)||boardProtected(s,c,p)||footballKeep(s,p)||c.players.filter(x=>x.pos===p.pos&&x.rating>p.rating).length<FORMATION[p.pos]){m.status="blocked";departmentBlocker(s,"finance","Mandated sale unavailable or would weaken starting XI");return;}
 const wage=p.wage,t=move(s,p,c,s.clubs[offer.club],offer.fee,kind);result.push(t);moved.add(p.id);sales[c.id]=(sales[c.id]||0)+1;m.status="sold";departmentEvent(s,"finance","sale",p.name,offer.fee);departmentEvent(s,"finance","saving","Wages released by "+p.name,wage*52);logOwner(s,"Finance recovery sale: "+p.name);
}
const SPONSOR_SLOTS={shirt:{label:"Main shirt partner",share:.65},local:{label:"Official club partner",share:.35}};
function ensureSponsorship(s,c){
 if(c.sponsorship)return c.sponsorship;
 const base=sponsorBase(c,s.leagues[c.league]);
 c.sponsorship={contracts:{shirt:{slot:"shirt",name:"Existing main partner",annual:Math.round(base*.65),end:s.year+1,start:s.year,legacy:true},local:{slot:"local",name:"Existing club partner",annual:base-Math.round(base*.65),end:s.year+1,start:s.year,legacy:true}},history:[],received:0,receivedYear:s.year};
 return c.sponsorship;
}
function ticketingOptions(s){
 const c=own(s),l=s.leagues[c.league],cap=usableCapacity(c),base=standardTicketPrice(c,l),remaining=Math.max(0,l.size-1-(c.fans?.homeGames||0)),early=s.phase==="summer"&&!(c.fans?.homeGames);
 const current=c.ticketing||{factor:1,discount:.22},existing=c.fans?.seasonTickets||0;
 return [{key:"accessible",name:"Supporter first",factor:.85,discount:.28},{key:"balanced",name:"Balanced",factor:1,discount:.22},{key:"premium",name:"Revenue first",factor:1.15,discount:.18}].map(x=>{
 const tickets=Math.min(cap,early?seasonTicketCount(c,x.factor,x.discount):existing),price=Math.round(base*x.factor*100)/100,unit=early?price*(1-x.discount):seasonTicketUnit(c,l),crowd=Math.min(cap,Math.max(tickets,Math.round(matchDemand(c)*ticketDemandFactor(c,x.factor))));
 const sentimentChange=clamp(Math.round((current.factor-x.factor)*35+(early?(x.discount-current.discount)*15:0)),-8,8);
 return {...x,price,tickets,crowd,occupancy:Math.round(crowd/cap*100),remainingGate:Math.round((tickets*unit+(crowd-tickets)*price)*remaining),sentimentChange,early,discount:early?x.discount:current.discount};
 });
}
function ticketingStatus(s){
 const c=own(s),l=s.leagues[c.league],d=departmentDesk(s).commercial,f=c.fans||{},t=c.ticketing||{factor:1,discount:.22,policy:"balanced"};
 return {policy:t.policy,price:ticketPrice(c,l),seasonPrice:Math.round(seasonTicketUnit(c,l)*(l.size-1)*100)/100,discount:t.discount,tickets:f.seasonTickets||0,attendance:f.homeGames?Math.round(f.attendance/f.homeGames):0,occupancy:f.seatsOffered?Math.round(f.attendance/f.seatsOffered*100):0,gate:f.gate||0,forecast:gateForecast(c,l),proposal:d.ticketProposal?.year===s.year?d.ticketProposal:null,options:ticketingOptions(s),history:(t.history||[]).slice(0,12)};
}
function decideTicketing(s,key){
 live(s);if(s.phase==="complete")throw Error("Season has ended");
 const c=own(s),d=departmentDesk(s).commercial,options=ticketingOptions(s),x=options.find(o=>o.key===key);
 if(!x)throw Error("Unknown ticketing policy");
 const old=c.ticketing||{factor:1,discount:.22,policy:"balanced",history:[]};
 if(old.factor===x.factor&&old.discount===x.discount&&old.policy===key){if(d.ticketProposal)d.ticketProposal.status="retained";d.ticketNext=recruitmentClock(s)+8;return;}
 // Existing season ticket holders keep their agreed per-match price and allocation.
 if(c.fans&&c.fans.homeGames>0&&c.fans.seasonTicketUnit==null)c.fans.seasonTicketUnit=seasonTicketUnit(c,s.leagues[c.league]);
 c.ticketing={...old,policy:key,factor:x.factor,discount:x.discount,history:[{year:s.year,week:s.week,policy:key,price:x.price,sentimentChange:x.sentimentChange},...(old.history||[])].slice(0,30)};
 const f=supporterState(c);f.sentiment=clamp(f.sentiment+x.sentimentChange,0,100);
 if(x.early)resetFans(c,s.leagues[c.league]);
 if(d.ticketProposal)d.ticketProposal.status="accepted";d.ticketNext=recruitmentClock(s)+8;
 departmentEvent(s,"commercial","ticketing",x.name+" · "+euro(x.price)+" per match");logOwner(s,"Commercial ticketing: "+x.name+" · "+x.price+" per match.");
}
function updateTicketing(s,opening=false){
 if(!s.owner||s.owner.ended||s.phase==="complete")return;
 const c=own(s),d=departmentDesk(s).commercial,now=recruitmentClock(s),leader=ensureDepartmentLeaders(c).commercial;
 if(!opening&&now<(d.ticketNext||0))return;
 if(d.ticketProposal?.status==="ready"&&d.ticketProposal.year===s.year&&now<d.ticketProposal.expires)return;
 d.ticketNext=now+8;
 const options=ticketingOptions(s),current=c.ticketing?.policy||"balanced",sentiment=supporterState(c).sentiment,occupancy=c.fans?.seatsOffered?c.fans.attendance/c.fans.seatsOffered:Math.min(1,matchDemand(c)/usableCapacity(c));
 const key=sentiment<40||occupancy<.65||leader.philosophy==="Community"?"accessible":occupancy>.90&&sentiment>=60&&leader.philosophy==="Growth"?"premium":current;
 if(key===current){d.ticketProposal=null;return;}
 const x=options.find(o=>o.key===key);
 d.ticketProposal={...x,year:s.year,week:s.week,status:"ready",expires:now+8,reason:key==="accessible"?"Improve access and attendance":key==="premium"?"Strong demand supports higher prices":"Restore balanced pricing"};
 if(d.authority==="delegate"&&x.sentimentChange>=0&&x.factor<=(c.ticketing?.factor||1)&&x.remainingGate>=options.find(o=>o.key===current).remainingGate*.90)decideTicketing(s,key);
 else {departmentEvent(s,"commercial","ticket-proposal",d.ticketProposal.reason);logOwner(s,"Commercial proposes "+x.name+" ticket policy.");}
}
// Multi-year inventory is priced from delivered facilities and participation.
function partnerTerms(s,c,p,old){
 const ops=s.ops,local=p.slot==="local";
 const building=local?(ops?.assets?.hall?.level||0)*3:(c.facilities?.commercial||0)*2;
 const community=Math.min(5,Math.floor((ops?.members?.count||0)/250));
 const youth=ops?.youthCredit;
 const minutes=local&&youth?.year===s.year&&youth.club===c.id?Math.min(5,youth.rows.length):0;
 const pct=Math.min(15,building+community+minutes),start=Math.max(s.year,old?.end||s.year);
 return {start,years:p.exclusive?3:2,building,community,minutes,pct,annual:Math.round(p.annual*(100+pct)/100)};
}
function commercialStatus(s){
 const c=own(s),d=departmentDesk(s).commercial,sp=c.sponsorship,base=sponsorBase(c,s.leagues[c.league]);
 return {terms:d.proposal?.status==="ready"?partnerTerms(s,c,d.proposal,sp?.contracts[d.proposal.slot]):null,director:ensureDepartmentLeaders(c).commercial.name,authority:d.authority,contracts:sp?Object.values(sp.contracts):[],annual:sp?Object.values(sp.contracts).reduce((n,x)=>n+x.annual,0):base,baseline:base,received:sp?.receivedYear===s.year?sp.received:0,proposal:d.proposal||null,last:d.last||null,history:(sp?.history||[]).slice(0,20)};
}
function updateCommercial(s){
 if(!s.owner||s.owner.ended||s.phase==="complete")return;
 const c=own(s),sp=ensureSponsorship(s,c),d=departmentDesk(s).commercial,leader=ensureDepartmentLeaders(c).commercial,now=recruitmentClock(s);
 if(d.proposal?.status==="ready"&&(now>d.proposal.expires||d.proposal.year!==s.year)){d.proposal.status="expired";d.next=now+4;}
 if(d.proposal?.status==="ready"){if(d.authority==="delegate"&&!d.proposal.exclusive&&d.proposal.annual>=d.proposal.oldAnnual)decideCommercial(s,"approve");return;}
 if(now<(d.next||0))return;
 const slots=Object.keys(SPONSOR_SLOTS),slot=slots.find(k=>!sp.contracts[k]||sp.contracts[k].end<=s.year+1&&!sp.contracts[k].renewal);
 if(!slot){d.next=now+4;return;}
 const old=sp.contracts[slot],market=sponsorBase(c,s.leagues[c.league])*SPONSOR_SLOTS[slot].share;
 if(!d.search||d.search.slot!==slot||d.search.year!==s.year){d.search={slot,year:s.year,started:now};d.last={report:"Researching "+SPONSOR_SLOTS[slot].label+" opportunities",week:s.week};d.next=now+(leader.quality>=65?2:4);departmentEvent(s,"commercial","sponsor-search",d.last.report);return;}
 const skill=(leader.skills.sales+leader.skills.negotiation+leader.skills.relationships)/300,fit=leader.philosophy==="Community"&&slot==="local"?.08:leader.philosophy==="Partnerships"?.06:0;
 const audience=audienceMarket(s);
 const premium=slot==="shirt"?audience.premium:0;
 const annual=Math.max(1,Math.round(market*(.85+skill*.55+fit+(hash01(c.id+":"+slot+":"+s.year)-.5)*.12)*(1+premium/100)));
 const names=slot==="shirt"?["Northbridge Industries","Meridian Services","Fieldstone Group"]:["Oakfield Trade","Local Works Cooperative","Harbour Community Business"];
 const name=names[Math.floor(hash01(c.id+slot+s.year)*names.length)],exclusive=slot==="shirt"&&leader.philosophy==="Growth";
 d.proposal={slot,name,annual,audiencePremium:premium,end:s.year+(exclusive?3:2),exclusive,status:"ready",year:s.year,expires:now+6,oldAnnual:old?.annual||0};
 delete d.search;d.last={week:s.week,report:"Offer from "+name+" · "+euro(annual)+"/year"};departmentEvent(s,"commercial","sponsor-offer",d.last.report);logOwner(s,leader.name+" (Commercial): "+d.last.report);
 if(d.authority==="delegate"&&!exclusive&&annual>=d.proposal.oldAnnual)decideCommercial(s,"approve");
}
function decideCommercial(s,decision){
 live(s);const c=own(s),sp=ensureSponsorship(s,c),d=departmentDesk(s).commercial,p=d.proposal,now=recruitmentClock(s);
 if(!p||p.year!==s.year||p.status!=="ready"||now>p.expires)throw Error("No active sponsor offer");
 if(decision==="decline"){p.status="declined";d.next=now+8;departmentEvent(s,"commercial","sponsor-declined",p.name);return;}
 if(!["approve","partner"].includes(decision))throw Error("Unknown decision");
 const old=sp.contracts[p.slot];if(old&&!old.legacy&&old.end>s.year+1)throw Error("Slot already contracted");
 // Renewal starts after incumbent term, not by booking overlapping income.
 const terms=partnerTerms(s,c,p,old),extended=decision==="partner";
 if(extended&&!terms.pct)throw Error("No premium available");
 const start=terms.start,contract={slot:p.slot,name:p.name,annual:extended?terms.annual:p.annual,start,end:start+terms.years+Number(extended),exclusive:p.exclusive};
 if(extended){p.originalAnnual=p.annual;p.annual=contract.annual;p.partnerPremium=terms.pct;}
 if(old&&old.end>s.year){old.renewal=contract;}else sp.contracts[p.slot]=contract;
 p.status="signed";p.start=start;p.end=contract.end;d.next=now+2;sp.history.unshift({...contract,signedYear:s.year,signedWeek:s.week});
 departmentEvent(s,"commercial","sponsor-signed",p.name+" · "+euro(p.annual)+"/year",p.annual);logOwner(s,"Commercial signed "+p.name+" from "+start+" · "+euro(p.annual)+"/year.");
}
function rollSponsorship(s,c){
 const sp=c.sponsorship;if(!sp)return;
 for(const [slot,x] of Object.entries(sp.contracts))if(x.end<=s.year){if(x.renewal)sp.contracts[slot]=x.renewal;else delete sp.contracts[slot];}
 sp.received=0;sp.receivedYear=s.year;
}
// Cash is neither a score nor an unlimited transfer budget. Reinvest genuine
// surplus through existing infrastructure, and charge interest on operating deficits.
function operatingInterest(c,periods=WEEKS){return Math.max(0,-c.finance.cash)*.065/periods;}
function weeklyOperating(c,base,periods=WEEKS){
 const round=lowTier(c)?Math.round:cash;
 return {income:round((base.media+base.commercial)/periods),expense:round((payroll(c)+departmentPayroll(c)+(c.coach?.wage||Math.max(salaryFloor(c),round(base.revenue*.015/52))))*52/periods+base.revenue*operatingRate(c)/periods+weeklyUpkeep(c)*WEEKS/periods+stadiumUpkeep(c)/periods)};
}
function financeWeek(s){
 for(const c of Object.values(s.clubs)){
  const f=c.finance,l=s.leagues[c.league],base=newFinance(c,l),round=lowTier(c)?Math.round:cash,periods=financePeriods(s),weekly=weeklyOperating(c,base,periods),income=weekly.income;
  const deficitInterest=operatingInterest(c,periods),interest=serviceEstate(c,periods)+deficitInterest;f.interestPaid=(f.interestPaid||0)+deficitInterest;
  const expense=weekly.expense+interest;
  if(c.sponsorship){const sp=c.sponsorship;if(sp.receivedYear!==s.year){sp.receivedYear=s.year;sp.received=0;}sp.received+=round(Object.values(sp.contracts).reduce((n,x)=>n+x.annual,0)/periods);}
  f.revenue=base.revenue;f.media=base.media;f.commercial=base.commercial;f.gateEstimate=base.gateEstimate;f.income+=income;f.expenses+=expense;f.cash+=income-expense;
 }
}
function squadNeeds(c){
 const n=c.players.length,targets={GK:3,DF:7,MF:7,FW:5};
 return POS.map(pos=>{const ps=c.players.filter(p=>p.pos===pos).sort((a,b)=>b.rating-a.rating);
  const starters=FORMATION[pos],weak=ps[Math.max(0,starters-1)]?.rating||strength(c)-10;
  return {pos,depth:ps.length,weak,score:(targets[pos]-ps.length)*4+(strength(c)-weak)*.6+(n<22?2:0)};
 }).sort((a,b)=>b.score-a.score);
}
function affordable(c,fee,wage){
 const reserve=reserveFor(c);
 return c.finance.cash-fee>=reserve&&payroll(c)*52+wage*52<=c.finance.revenue*.78;
}
function move(s,p,from,to,fee,kind){
 if(p.loan)throw Error("Loan players cannot be transferred permanently during their loan");
 if(s.phase!=="summer"&&s.phase!=="winter")throw Error("Transfer outside window");
 const interest=playerInterest(p,from,to);if(!interest.ok)throw Error(interest.reason);
 const wage=signingWage(p,to);if(!affordable(to,fee,wage))throw Error("Insufficient transfer cash or wage capacity");
 const i=from.players.findIndex(x=>x.id===p.id);if(i<0||to.players.some(x=>x.id===p.id))throw Error("Bad transfer identity");
 from.players.splice(i,1);to.players.push(p);from.finance.cash+=fee;to.finance.cash-=fee;from.finance.feesIn+=fee;to.finance.feesOut+=fee;
 p.joined=s.year;p.clubTenureYears=0;p.acquisitionFee=fee;p.contractEnd=s.year+2+Math.floor(rand(s)*3);p.stint="simulated_transfer";p.wage=wage;
 const r={year:s.year,week:s.week,date:s.calendarMode?calendarNow(s):undefined,window:kind,id:p.id,player:p.name,from:from.id,to:to.id,fromLeague:from.league,toLeague:to.league,fee,rating:p.rating,age:p.age,real:p.real,wage:p.wage};
 s.transferLog.unshift(r);s.seasonTransfers++;if(s.owner&&(from.id===s.owner.club||to.id===s.owner.club)&&s.owner.delegate)logOwner(s,(to.id===s.owner.club?"Recruitment signed ":"Recruitment sold ")+p.name+" for €"+fee.toLocaleString("en-GB"));return r;
}
function managerWindow(s,kind){
 const pool=s.freeCoaches;
 const order=shuffle(s,Object.values(s.clubs));
 for(const c of order){
  if(s.owner?.club===c.id)continue;
  const l=s.leagues[c.league],row=sortedTable(s,l.id),rank=row.findIndex(x=>x.id===c.id)+1;
  const previous=s.history[0]?.leagues?.find(x=>x.id===l.id)?.table?.findIndex(x=>x.id===c.id);
  let under=kind==="winter"&&s.week>10?rank-c.expectedRank:kind==="summer"&&s.year>2026&&previous>=0?previous+1-c.expectedRank:0;
  if(!c.coach&&pool.length){under=10;}
  if(under<5||rand(s)>.42)continue;
  const before=c.coach?.name||"Unverified vacancy";
  if(c.coach){pool.push(c.coach);c.coach=null;}
  const eligible=pool.filter(x=>x.name!==before&&Math.abs(x.quality-strength(c))<=14&&x.quality<=reputation(c)+22).sort((a,b)=>b.quality-a.quality);
  if(eligible.length){const target=pick(s,eligible.slice(0,Math.min(4,eligible.length)));pool.splice(pool.indexOf(target),1);c.coach={...target,since:"Simulated "+s.year+"/"+String(s.year+1).slice(-2)};}
  else c.coach=staffIdentity({id:"interim:"+c.id+":"+s.year+":"+kind,real:false,quality:clamp(strength(c)-3+Math.round(rand(s)*6),25,88),since:String(s.year)},c,"head");
  s.staffLog.unshift({year:s.year,week:s.week,window:kind,club:c.id,before,after:c.coach.name});
 }
 s.staffLog=s.staffLog.slice(0,300);
}
function recruitmentDesk(s){if(!s.owner)return null;return s.owner.recruitmentDesk||(s.owner.recruitmentDesk={brief:null,archive:[],next:0});}
function recruitmentClock(s){return s.calendarMode?(s.year-2026)*(WEEKS+SUMMER_ROUNDS+1)+calendarTick(s):(s.year-2026)*(WEEKS+1)+s.week;}
const RECRUITMENT_POLICIES={
 balanced:{name:"Balanced",description:"Young core with selective experienced upgrades.",gain:2,performance:.10,value:.30,cost:6,wage:3},
 youth:{name:"Talent development",description:"Recruit under-24 players; accept modest short-term depth signings.",gain:1.4,performance:.10,value:.35,cost:6,wage:3},
 promotion:{name:"Immediate results",description:"Prioritize starting XI improvements and proven performance.",gain:3.5,performance:.20,value:.12,cost:4,wage:2},
 experience:{name:"Experienced core",description:"Favor established players, not declining veterans without a role.",gain:2.5,performance:.18,value:.12,cost:5,wage:3},
 trading:{name:"Transfer profits",description:"Favor young, affordable players with strong observed value.",gain:1.2,performance:.12,value:.85,cost:10,wage:5}
};
function recruitmentPolicy(s){return RECRUITMENT_POLICIES[s.owner?.recruitmentPolicy]||RECRUITMENT_POLICIES.balanced;}
function setRecruitmentPolicy(s,key){
 live(s);if(!Object.hasOwn(RECRUITMENT_POLICIES,key))throw Error("Unknown recruitment policy");
 if((s.owner.recruitmentPolicy||"balanced")===key)return;
 s.owner.recruitmentPolicy=key;const d=recruitmentDesk(s),b=d.brief;delete d.secondary;
 if(b&&["scouting","ready","approved"].includes(b.status)&&b.authority!=="owner"){b.status="expired";b.blocker="Recruitment policy changed";delete b.approved;delete b.authority;for(const t of b.targets||[]){const q=s.owner.scouting?.[t.id];if(q?.automatic&&q.due!=null)delete q.due;}}
 d.next=0;logOwner(s,"Recruitment policy: "+RECRUITMENT_POLICIES[key].name+".");
 if(!b||b.status!=="approved")updateRecruitment(s,windowOpen(s)&&s.week===0);
}
function recruitmentAgePolicy(c,p,fit,key="balanced"){
 const a=age(p),keeper=p.pos==="GK",older=keeper?32:29,limit=keeper?35:32;
 const seniors=c.players.filter(q=>age(q)>=(q.pos==="GK"?32:29)).length;
 const exception=a>=older;
 const allowed=a<=limit&&(!exception||(fit.gain>=4&&seniors<Math.ceil(c.players.length*.25)));
 const base=a<=23?8+(23-a)*.5:a<=26?5:a<older?1:-(a-older+1)*4;
 if(key==="youth"||key==="trading"){const max=key==="youth"?23:25;return {allowed:a>=18&&a<=max,exception:false,score:base+(max-a)*1.5,reason:key==="youth"?"Under-24 development mandate":"Resale horizon and acquisition value"};}
 if(key==="promotion"||key==="experience"){const cap=keeper?35:32,seniorCap=Math.ceil(c.players.length*(key==="experience"?.40:.33)),experienced=a>=older;
 return {allowed:a<=cap&&(!experienced||(fit.gain>= (key==="experience"?2:3)&&seniors<seniorCap)),exception:experienced,score:key==="promotion"?(a>=24&&a<=29?5:a<24?2:-2*(a-29)):a>=26&&a<=31?10:a>=23?3:-5,reason:experienced?"Experienced upgrade; limited resale horizon":key==="promotion"?"Immediate first-team contribution":"Established first-team experience"};}
 return {allowed,exception,score:base,reason:exception?"Experienced immediate upgrade; limited resale horizon":"Development and resale horizon"};
}
// A shared succession plan uses only observable age, contracts, availability and performance.
// Position-level staff assessment, distinct from observed match analytics.
// Only use broad roles the match engine actually supports. Estimates are
// deliberately uncertain and never expose hidden player ratings in the UI.
const UNIT_ROLES={GK:[["Shot stopping",["goalkeeping"]]],DF:[["Defensive security",["defending","physical"]],["Distribution",["passing"]]],MF:[["Possession",["passing","dribbling"]],["Ball recovery",["defending","physical"]]],FW:[["Goal threat",["finishing","pace"]],["Chance creation",["passing","dribbling"]]]};
function estimatedRole(s,p,viewer,keys,observed=0){
 const quality=viewer.staff?.recruitment||40,ownPlayer=viewer.players.some(x=>x.id===p.id),uncertainty=Math.max(2,(ownPlayer?5:9)-quality*.035-Math.min(4,observed));
 return mean(keys.map(k=>p.skills?.[k]??p.rating))+(hash01(viewer.id+":"+p.id+":"+keys.join(":")+":"+s.year)-.5)*2*uncertainty;
}
// Observed league output is a separate source of evidence. Rates are per
 // 90 player-minutes, not team totals. Require an actual sample on both sides.
const UNIT_METRICS={GK:[["Save rate","savePct","%"]],DF:[["Tackles","tackles90","/90"],["Interceptions","interceptions90","/90"],["Pass completion","passPct","%"]],MF:[["Pass completion","passPct","%"],["Assists","assists90","/90"],["Interceptions","interceptions90","/90"]],FW:[["Goals","goals90","/90"],["Expected goals","xg90","/90"],["Assists","assists90","/90"]]};
function unitObserved(c,pos,league){
 const rows=c.players.filter(p=>p.pos===pos).map(p=>p.season?.[league]).filter(Boolean),sum=k=>rows.reduce((n,r)=>n+(r[k]||0),0),minutes=sum("observedMinutes");
 const per=k=>minutes?90*sum(k)/minutes:null;
 return {minutes,goals90:per("observed_goals"),xg90:per("observed_xg"),assists90:per("observed_assists"),tackles90:per("tackles"),interceptions90:per("interceptions"),passPct:sum("passes")?100*sum("completedPasses")/sum("passes"):null,savePct:sum("saves")+sum("goalsAgainst")?100*sum("saves")/(sum("saves")+sum("goalsAgainst")):null};
}
// Rolling squad renewal: assess individuals in the football roles that the
// engine supports, not by age, headcount or a public overall rating alone.
const RENEWAL_SKILLS={GK:["goalkeeping","passing","physical","stamina"],DF:["defending","physical","passing","pace","stamina"],MF:["passing","dribbling","defending","physical","stamina"],FW:["finishing","pace","dribbling","passing","stamina"]};
function renewalScore(s,c,p,observations=0){
 const keys=RENEWAL_SKILLS[p.pos]||["passing"],main=UNIT_ROLES[p.pos]||[["General",keys]],style=c.coach?.style||"balanced";
 const weight=style==="results"&&p.pos==="DF"?.7:style==="youth"&&p.pos==="MF"?.4:.55;
 const a=estimatedRole(s,p,c,main[0][1],observations),b=main[1]?estimatedRole(s,p,c,main[1][1],observations):a;
 return .8*(weight*a+(1-weight)*b)+.2*estimatedRole(s,p,c,keys,observations);
}
function renewalUnit(s,c,pos,includeProfiles=true){
 const slots=FORMATION[pos],players=c.players.filter(p=>p.pos===pos),xi=new Set(lineup(c).map(p=>p.id)),score=p=>renewalScore(s,c,p,3);
 const ordered=players.slice().sort((a,b)=>score(b)-score(a)||a.id.localeCompare(b.id));
 const starters=ordered.filter(p=>xi.has(p.id)),weak=starters.at(-1)||ordered[Math.min(slots,ordered.length)-1],bench=ordered.filter(p=>!xi.has(p.id)&&!p.injury&&!p.ban);
 const internal=weak?bench.find(p=>age(p)<=25&&score(p)>=score(weak)+2):null;
 const reserve=bench.filter(p=>age(p)>23||!(p.development?.lastChange>0)).at(-1);
 const keys=RENEWAL_SKILLS[pos]||[],skillLabels={goalkeeping:"Goalkeeping",passing:"Passing",physical:"Physical",stamina:"Stamina",defending:"Defending",pace:"Pace",dribbling:"Dribbling",finishing:"Finishing"};
 const references=Object.fromEntries(keys.map(k=>[k,mean((starters.length?starters:ordered).map(x=>estimatedRole(s,x,c,[k],3)))]));
 const profiles=includeProfiles?ordered.map((p,i)=>{
  const skills=keys.map(k=>{const reference=references[k],gap=estimatedRole(s,p,c,[k],3)-reference;return {skill:skillLabels[k]||k,assessment:gap>=3?"Strength":gap<=-3?"Below XI level":"Comparable"};});
  const role=xi.has(p.id)?p===weak?"Review starter":"First team":p===internal?"Internal challenger":p===reserve?"Review squad place":age(p)<=23?"Development":"Depth";
  return {id:p.id,name:p.name,rank:i+1,role,skills,age:age(p),wage:p.wage,end:p.contractEnd,trend:p.development?.lastChange>0?"Improving":p.development?.lastChange<0?"Declining":"No measured change"};
 }):[];
 return {weak,internal,reserve,profiles,depth:players.length,desired:slots+1+(pos==="GK"?0:1)};
}
function publicRenewal(s,c,pos){const u=renewalUnit(s,c,pos);return {starter:u.weak?.name||null,internal:u.internal?.name||null,reserve:u.reserve?.name||null,profiles:u.profiles,review:"Continuously compare the weakest current starter and squad places with internal challengers and the market."};}
// Compare the projected starting unit before and after a candidate, not just
// the nominal weakest player. Maintain the other skills and a conservative
// margin for unattached players without historical match evidence.
function unitUpgradeOffer(s,c,b,p,evidence,context=null){
 const role=context?.role||unitQuality(s,c,b.pos).priority,roles=UNIT_ROLES[b.pos],slots=FORMATION[b.pos],n=evidence.reports.length;
 const current=c.players.filter(x=>x.pos===b.pos).sort((a,b)=>coachRoleQuality(c,b)-coachRoleQuality(c,a)||a.id.localeCompare(b.id)).slice(0,slots);
 const estimated=(x,keys)=>estimatedRole(s,x,c,keys,x===p?n:3);
 const aggregate=(xs,keys)=>mean(xs.map(x=>estimated(x,keys)));
 const next=[...current,p].sort((a,b)=>coachRoleQuality(c,b)-coachRoleQuality(c,a)||a.id.localeCompare(b.id)).slice(0,slots),out=current.find(x=>!next.includes(x));
 const choices=out?[{out,roleGain:aggregate(next,role.keys)-aggregate(current,role.keys),other:Math.min(...roles.map(([,keys])=>aggregate(next,keys)-aggregate(current,keys))),overall:(renewalScore(s,c,p,n)-renewalScore(s,c,out,3))/slots}]:[];
 const best=choices[0],depth=c.players.filter(x=>x.pos===b.pos).length,depthOK=depth<=slots+3&&c.players.length<28;
 const internal=c.players.filter(x=>x.pos===b.pos&&!current.includes(x)&&!x.injury&&!x.ban).reduce((max,x)=>Math.max(max,...current.map(out=>{const next=current.map(y=>y===out?x:y);return roles.every(([,keys])=>aggregate(next,keys)-aggregate(current,keys)>=-1.5)?aggregate(next,role.keys)-aggregate(current,role.keys):0;})),0);
 const margin=p.stint==="free_agent"&&performance(p).observedMinutes<450?1.75:1.25,eligible=!!best&&depthOK&&best.roleGain>=margin&&best.other>=-1.5&&best.overall>=-.5&&best.roleGain>=internal+.5;
 return {eligible,overall:best?.roleGain||0,roleGain:best?.roleGain||0,replaces:best?.out.id,name:best?.out.name,reason:!depthOK?"Squad renewal needs an exit first":eligible?"Estimated "+role.role+" improvement across the unit":internal+.5>(best?.roleGain||0)?"Comparable internal solution":"Insufficient unit improvement or trade-off in other skills"};
}
function renewalOffer(s,c,b,p,evidence,context=null){
 const u=context?.unit||renewalUnit(s,c,b.pos,false),incumbent=u.weak;if(!incumbent)return null;
 if(b.qualityOnly&&dailySummerActive(s)&&lowTier(c))return unitUpgradeOffer(s,c,b,p,evidence,context);
 const n=evidence.reports.length,role=context?.role||unitQuality(s,c,b.pos).priority,overall=renewalScore(s,c,p,n)-renewalScore(s,c,incumbent,3);
 const roleGain=role?estimatedRole(s,p,c,role.keys,n)-estimatedRole(s,incumbent,c,role.keys,3):overall;
 const youth=age(p)<=23&&age(incumbent)>=29,free=p.stint==="free_agent",threshold=b.qualityOnly?3:5;
 const internalGain=u.internal?renewalScore(s,c,u.internal,3)-renewalScore(s,c,incumbent,3):0;
 const clear=overall>=threshold&&roleGain>=-2&&overall>=internalGain+2&&(!b.qualityOnly||roleGain>=2)&&(!free||performance(p).observedMinutes>=450&&overall>=threshold+2||lowTier(c)&&n>=2&&overall>=threshold+3&&roleGain>=3);
 // No stockpiling: do not expand an already oversized unit on speculation.
 const depthOK=u.depth<=u.desired+1&&c.players.length<28;
 return {eligible:clear&&depthOK,overall,roleGain,replaces:incumbent.id,name:incumbent.name,internal:u.internal?.name||null,reason:!depthOK?"Squad renewal needs an exit first":internalGain+2>overall?"Internal challenger offers a comparable route":!clear?"Not a clear football improvement":"Clear estimated football improvement",youth};
}
function unitQuality(s,c,pos){
 const slots=FORMATION[pos],roles=UNIT_ROLES[pos],league=s.leagues[c.league],target=s.owner?.objective?.target||Math.ceil(league.size/2);
 const aim=clamp(100*(1-target/league.size),50,85);
 const selected=x=>x.players.filter(p=>p.pos===pos).sort((a,b)=>coachRoleQuality(x,b)-coachRoleQuality(x,a)||a.id.localeCompare(b.id)).slice(0,slots);
 const own=selected(c),peers=league.clubs.map(id=>s.clubs[id]).filter(x=>x&&x.id!==c.id&&selected(x).length===slots);
 const assessments=roles.map(([role,keys])=>{
  const scores=peers.map(x=>mean(selected(x).map(p=>estimatedRole(s,p,c,keys)))).sort((a,b)=>a-b);
  const ownScore=mean(own.map(p=>estimatedRole(s,p,c,keys))),reference=scores[Math.min(scores.length-1,Math.floor(scores.length*aim/100))]??ownScore;
  const rank=scores.length?Math.round(100*scores.filter(v=>v<=ownScore).length/scores.length):null;
  const weakest=own.slice().sort((a,b)=>estimatedRole(s,a,c,keys)-estimatedRole(s,b,c,keys))[0];
  const standout=own.length>1&&weakest&&mean(own.filter(p=>p!==weakest).map(p=>estimatedRole(s,p,c,keys)))-estimatedRole(s,weakest,c,keys)>=8;const gap=reference-ownScore,concern=scores.length>=3&&own.length===slots&&gap>=3&&rank<aim-10;
  return {role,keys,percentile:rank,targetPercentile:Math.round(aim),peerClubs:scores.length,concern,estimatedGap:Math.round(gap),weakest:standout?weakest.name:null,weakestId:standout?weakest.id:null,reference,ownScore};
 });
 const ownData=unitObserved(c,pos,c.league),minMinutes=450*slots,peerData=peers.map(x=>unitObserved(x,pos,c.league)).filter(d=>d.minutes>=minMinutes);
 const observed=UNIT_METRICS[pos].map(([label,key,unit])=>{
  const cohort=peerData.map(x=>x[key]).filter(Number.isFinite).sort((a,b)=>a-b);
  const value=ownData[key],enough=ownData.minutes>=minMinutes&&Number.isFinite(value)&&cohort.length>=3,round=x=>Number.isFinite(x)?Math.round(x*100)/100:null;
  return {label,unit,own:enough?round(value):null,median:enough?round(cohort[Math.floor(cohort.length/2)]):null,percentile:enough?Math.round(100*cohort.filter(x=>x<=value).length/cohort.length):null,peerClubs:cohort.length};
 });
 // Match output is a diagnostic signal, not proof of ability. Only strengthen
 // a recruitment diagnosis when staff estimates support the same role.
 const signals={"Shot stopping":["Save rate"],"Defensive security":["Tackles","Interceptions"],"Distribution":["Pass completion"],"Possession":["Pass completion","Assists"],"Ball recovery":["Interceptions"],"Goal threat":["Goals","Expected goals"],"Chance creation":["Assists"]};
 for(const a of assessments){
  const poor=observed.filter(x=>(signals[a.role]||[]).includes(x.label)&&x.percentile!=null&&x.percentile<=25&&x.own<x.median);
  a.dataSignals=poor.map(x=>x.label);a.dataReview=poor.length>0;
  if(a.dataReview&&a.estimatedGap>=2&&a.percentile<a.targetPercentile-10)a.concern=true;
 }
 const priority=assessments.slice().sort((a,b)=>Number(b.concern)-Number(a.concern)||Number(b.dataReview)-Number(a.dataReview)||b.estimatedGap-a.estimatedGap)[0];
 return {roles:assessments,priority,concern:!!priority?.concern,dataReview:assessments.some(x=>x.dataReview),observed:{minutes:ownData.minutes,minimumMinutes:minMinutes,metrics:observed}};
}
function publicUnitQuality(q){return {concern:q.concern,dataReview:q.dataReview,priority:q.priority?.role,observed:q.observed,roles:q.roles.map(({reference,ownScore,keys,weakestId,estimatedGap,...r})=>({...r,gap:estimatedGap>0?"Below target benchmark": "At or above target benchmark"}))};}
function squadPlan(s){
 const c=own(s),policy=s.owner.recruitmentPolicy||"balanced",td=ensureDepartmentLeaders(c).technical,style=c.coach?.style||"balanced",contracts=new Map(contractPlan(s).entries.map(x=>[x.id,x]));
 const positions=POS.map(pos=>{
 const slots=FORMATION[pos],players=c.players.filter(p=>p.pos===pos).sort((a,b)=>coachRoleQuality(c,b)-coachRoleQuality(c,a)||a.id.localeCompare(b.id));
 const current=players.slice(0,slots),risk=players.filter(p=>{const x=contracts.get(p.id);return p.contractEnd<=s.year+1&&x&&["release","market","budget"].includes(x.decision)||age(p)>=35;});
 const returning=activeLoans(s,c).filter(x=>x.pos===pos).map(x=>s.clubs[x.host].players.find(p=>p.id===x.id));
 const future=players.filter(p=>!risk.includes(p)).concat(returning),coreRisk=current.filter(p=>risk.includes(p)||age(p)>=32);
 const successors=future.filter(p=>!current.includes(p)&&age(p)<=25&&p.rating>=(current.at(-1)?.rating||strength(c))-4);
 const unavailable=players.filter(p=>p.injury>0||p.ban>0).length;
 const desired=slots+1+(pos==="GK"?0:1),gap=Math.max(0,desired-future.length),quality=current.at(-1)?.rating??Math.max(30,strength(c)-10);
 const succession=Math.max(0,coreRisk.length-successors.length);
 const coachConcern=unavailable>0&&players.length-unavailable<slots+1?"Availability":style==="youth"&&succession>0?"Youth pathway":style==="results"&&quality<strength(c)-2?"Immediate quality":"Stable";
 const unit=unitQuality(s,c,pos);
 const baseline=squadNeeds(c).find(n=>n.pos===pos)?.score||0;
 const priority=baseline+Math.max(0,players.length-future.length)*5+succession*4+(coachConcern==="Availability"?3:coachConcern==="Immediate quality"?2:0)+(unit.concern?4+Math.min(8,unit.priority.estimatedGap):0);
 return {pos,slots,depth:players.length,projected:future.length,target:desired,weak:quality,gap,succession,unavailable,coachConcern:unit.concern&&coachConcern==="Stable"?"Immediate quality":coachConcern,quality:publicUnitQuality(unit),score:priority,core:current.map(p=>({id:p.id,name:p.name,age:age(p),rating:p.rating})),risk:risk.map(p=>({id:p.id,name:p.name,age:age(p),reason:age(p)>=35?"Age / retirement exposure":contracts.get(p.id)?.reason})),successors:successors.map(p=>({id:p.id,name:p.name,age:age(p),rating:p.rating}))};
 }).sort((a,b)=>Number(b.depth<b.slots+1)-Number(a.depth<a.slots+1)||Number(b.gap>0)-Number(a.gap>0)||b.score-a.score);
 return {year:s.year,week:s.week,policy,coach:c.coach?.name||"Vacant",style,td:td.name,positions,priority:positions[0]?.pos,projectedSquad:positions.reduce((n,p)=>n+p.projected,0),wageRoom:strategyWageRoom(s,c)};
}
// One operational agreement per meeting, with measurable execution and explicit escalation.
function sportingMeetingStatus(s){
 const c=own(s),d=s.owner.sportingMeeting,active=d?.current;
 return {current:!s.owner.boardMandate&&active?.year===s.year?active:null,history:(d?.history||[]).slice(0,12),td:ensureDepartmentLeaders(c).technical.name,coach:c.coach?.name||"Vacant"};
}
function meetingCandidate(s){
 const c=own(s),plan=squadPlan(s),budget=clubBudget(s),style=c.coach?.style||"balanced",td=ensureDepartmentLeaders(c).technical,policy=s.owner.recruitmentPolicy||"balanced",paths=pathwayStatus(s).plans;
 const line=plan.positions.map(x=>({...x,available:c.players.filter(p=>p.pos===x.pos&&p.injury<=0&&p.ban<=0).length})).sort((a,b)=>Math.max(0,b.slots-b.available)-Math.max(0,a.slots-a.available)||a.weak-b.weak);
 const coach=line[0],long=plan.positions[0],prospect=paths.filter(x=>!x.loan&&x.status==="Behind target").map(x=>({x,p:c.players.find(p=>p.id===x.id)})).filter(({p,x})=>p&&p.injury<=0&&p.ban<=0&&p.fitness>=75&&p.rating>=(plan.positions.find(n=>n.pos===p.pos)?.weak||p.rating)-4).sort((a,b)=>b.x.expected-b.x.minutes-(a.x.expected-a.x.minutes))[0];
 const shortage=coach.available<coach.slots,qualityGap=strength(c)-coach.weak;
 const immediate=shortage||(style==="results"&&qualityGap>=3&&s.week>=6);
 const future=long.succession>0||long.gap>0;
 const affordable=budget.available>0&&budget.wageRoom>0;
 const coachAsk=immediate?{kind:"recruit",pos:coach.pos,reason:shortage?"Insufficient available starters":"First-team quality below squad average"}:prospect?{kind:"develop",id:prospect.x.id,pos:prospect.x.pos,reason:prospect.x.name+" needs playing time"}:{kind:"maintain",pos:long.pos,reason:"No immediate first-team intervention"};
 const tdAsk=future?{kind:"recruit",pos:long.pos,reason:"Projected depth or succession gap"}:prospect?{kind:"develop",id:prospect.x.id,pos:prospect.x.pos,reason:"Protect an internal development pathway"}:{kind:"maintain",pos:long.pos,reason:"Preserve flexibility and wage budget"};
 let kind="maintain",pos=long.pos,player=null,reason="Continue existing plans; no additional intervention",conflict=false;
 if(immediate&&affordable){kind="recruit";pos=coach.pos;reason="Prioritize first-team cover within existing transfer policy";}
 else if(prospect){kind="develop";pos=prospect.x.pos;player=prospect.x.id;reason="Use existing squad and give a comparable prospect more opportunities";}
 else if(future&&affordable){kind="recruit";pos=long.pos;reason="Prepare succession within the approved budget";}
 else if(shortage&&!affordable){kind="budget";pos=coach.pos;reason="Unavailable starters and no affordable recruitment capacity";conflict=true;}
 // A genuine strategic disagreement: urgent, affordable first-team need competes with a different future priority.
 if(immediate&&affordable&&future&&coach.pos!==long.pos&&(policy==="youth"||policy==="trading"||td.philosophy==="Development")){
 const severity=coach.slots-coach.available;
 if(severity>=2&&long.succession>=2){kind="priority";pos=coach.pos;reason="Immediate shortage competes with a different succession need";conflict=true;}
 }
 return {coachAsk,tdAsk,kind,pos,player,reason,conflict,available:budget.available,wageRoom:budget.wageRoom,coachName:c.coach?.name||"Vacant",tdName:td.name};
}
function applySportingAgreement(s,m,choice){
 const c=own(s),desk=recruitmentDesk(s);
 m.status="agreed";m.choice=choice;m.appliedWeek=s.week;
 if(choice==="coach"||choice==="td"){m.kind="recruit";m.pos=choice==="coach"?m.coachAsk.pos:m.tdAsk.pos;}
 if(choice==="internal"){m.kind="maintain";m.reason="Use existing resources until the next review";}
 if(m.kind==="recruit"){
 const b=desk.brief;
 if(b&&b.pos!==m.pos&&b.authority!=="owner"&&["ready","approved","scouting"].includes(b.status)){b.status="expired";b.blocker="Sporting meeting reprioritized recruitment";desk.next=0;}
 if(desk.secondary&&desk.secondary.pos!==m.pos&&desk.secondary.authority!=="owner")delete desk.secondary;
 
 }
 if(m.kind==="develop"){const p=s.owner.pathways?.plans?.[m.player];if(p){m.baselineMinutes=pathwayMinutes(c,c.players.find(x=>x.id===m.player));p.bonus=Math.max(p.bonus||0,2.5);c.pathwaySelection=c.pathwaySelection||{year:s.year,bonuses:{}};c.pathwaySelection.bonuses[m.player]=p.bonus;}}
 departmentEvent(s,"technical","meeting-agreement",m.kind+" · "+m.pos+" · "+m.reason);
}
function updateSportingMeeting(s,force=false){
 if(!s.owner||s.owner.ended||s.phase==="complete"||s.owner.boardMandate)return;
 const c=own(s),d=s.owner.sportingMeeting||(s.owner.sportingMeeting={current:null,history:[],next:0}),now=recruitmentClock(s);
 const old=d.current,valid=old?.year===s.year&&old.coachName===(c.coach?.name||"Vacant")&&old.tdName===ensureDepartmentLeaders(c).technical.name;
 if(valid&&old.status==="pending"){
 const candidate=meetingCandidate(s);if(candidate.conflict&&candidate.kind===old.kind&&candidate.pos===old.pos&&now<old.expires)return;
 }
 if(valid&&!force&&now<d.next&&old.status!=="pending")return;
 if(valid&&old.week===s.week)return;
 const x=meetingCandidate(s);
 if(old){const archived=copy(old);if(old.kind==="develop"){const p=c.players.find(p=>p.id===old.player);archived.outcome=p?Math.max(0,pathwayMinutes(c,p)-(old.baselineMinutes||0))+" additional minutes":"Player no longer in squad";}else if(old.kind==="recruit"){const ids=new Set(c.players.filter(p=>p.pos===old.pos).map(p=>p.id));archived.outcome=(s.transferLog||[]).filter(t=>t.year===old.year&&t.to===c.id&&t.week>=old.week&&ids.has(t.id)).length+" arrivals in agreed position still at club";}else archived.outcome=old.status==="pending"?"Unresolved at review":"Existing resources retained";d.history.unshift(archived);d.history=d.history.slice(0,24);}
 const m={...x,year:s.year,week:s.week,expires:now+8,status:x.conflict?"pending":"agreed"};d.current=m;d.next=now+4;
 if(!x.conflict)applySportingAgreement(s,m,"staff");
 else {departmentEvent(s,"technical","meeting-conflict",m.reason);if(!valid||old.status!=="pending"||old.kind!==m.kind||old.pos!==m.pos)logOwner(s,"Sporting meeting needs owner input: "+m.reason+".");}
}
function decideSportingMeeting(s,choice){
 live(s);const d=s.owner.sportingMeeting,m=d?.current;if(!m||m.year!==s.year||m.status!=="pending")throw Error("No pending sporting meeting");
 if(!["coach","td","internal"].includes(choice))throw Error("Unknown meeting decision");
 if(m.kind==="budget"&&choice!=="internal")throw Error("Review club finances before committing recruitment");
 if(choice!=="internal"&&(clubBudget(s).available<=0||strategyWageRoom(s,own(s))<=0))throw Error("No budget for recruitment");
 applySportingAgreement(s,m,choice);d.next=recruitmentClock(s)+4;logOwner(s,"Sporting meeting decision: "+m.reason+".");
}
function sportingRecruitmentHold(s,pos){const m=s.owner?.sportingMeeting?.current;return m?.year===s.year&&m.status==="pending"&&m.kind==="priority"&&recruitmentClock(s)<m.expires&&[m.coachAsk.pos,m.tdAsk.pos].includes(pos);}
function requestSportingReview(s,pos){
 live(s);if(!POS.includes(pos))throw Error('Unknown position');
 const d=recruitmentDesk(s),now=recruitmentClock(s),plan=squadPlan(s),n=plan.positions.find(x=>x.pos===pos),b=d.brief;
 if(d.review?.year===s.year&&now<d.review.until)throw Error('A squad review is already active');
 const supported=n.gap>0||n.succession>0||n.coachConcern==='Availability'||n.coachConcern==='Immediate quality';
 const competing=sportingPriority(s),protectedBrief=b&&['ready','approved','scouting'].includes(b.status)&&(b.authority==='owner'||b.pos!==pos);
 const accepted=supported&&(!competing||competing===pos)&&!protectedBrief;
 d.review={year:s.year,pos,until:now+4,accepted,reason:!supported?'Current squad assessment does not justify a change':competing&&competing!==pos?'Existing sporting agreement takes priority':protectedBrief?'Existing recruitment work takes priority':'TD agrees to review this position within existing resources'};
 if(accepted){d.next=0;updateRecruitment(s,windowOpen(s)&&s.week===0);}
 logOwner(s,'TD review: '+pos+' · '+d.review.reason);return d.review;
}
function sportingPriority(s){
 const m=s.owner?.sportingMeeting?.current;const r=s.owner?.recruitmentDesk?.review;return m?.year===s.year&&m.status==="agreed"&&m.kind==="recruit"&&recruitmentClock(s)<m.expires?m.pos:r?.year===s.year&&r.accepted&&recruitmentClock(s)<r.until?r.pos:null;
}
function updateSquadPlan(s,force=false){
 if(!s.owner||s.owner.ended)return;const d=departmentDesk(s).technical,now=recruitmentClock(s);
 if(!force&&d.squadPlan&&d.planNext>now)return;
 const plan=squadPlan(s),previous=d.squadPlan,signature=p=>p.positions.map(x=>x.pos+":"+x.gap+":"+x.succession+":"+x.coachConcern).join("|");
 d.squadPlan=plan;d.planNext=now+4;
 if(!previous||previous.year!==s.year||signature(previous)!==signature(plan)){
 const x=plan.positions[0];departmentEvent(s,"technical","squad-plan",x.pos+" · "+x.projected+"/"+x.target+" projected depth · "+x.succession+" succession gaps");
 logOwner(s,"TD & coach review: "+x.pos+" priority for next season; "+x.projected+" projected players, "+x.succession+" succession gaps.");
 // Refresh automatic shortlists when the leading need changes; preserve explicit owner approvals.
 const desk=recruitmentDesk(s),b=desk.brief;
 if(!s.owner.boardMandate&&previous&&previous.priority!==plan.priority&&b&&b.authority!=="owner"&&["ready","approved","scouting"].includes(b.status)){b.status="expired";desk.next=0;delete desk.secondary;}
 }
}

/* Executive board: one shared club ledger, calendar and football world.
   The owner agrees resources and remit; the technical staff choose players. */

/* Football conference: team assessment, plan and subsequent work on the same calendar. */
function footballConference(s){
 const c=own(s),plan=squadPlan(s),budget=clubBudget(s),td=ensureDepartmentLeaders(c).technical,xi=new Set(lineup(c).map(x=>x.id)),contracts=new Map(contractPlan(s).entries.map(x=>[x.id,x])),paths=new Map(pathwayStatus(s).plans.map(x=>[x.id,x])),loans=activeLoans(s,c),previous=s.owner.footballPlan,brief=s.owner.recruitmentDesk?.brief;
 const names={GK:"Goalkeepers",DF:"Defence",MF:"Midfield",FW:"Attack"};
 const rows=plan.positions.map(n=>{
 const brief=s.owner.recruitmentDesk?.boardBriefs?.[n.pos]||(s.owner.recruitmentDesk?.brief?.pos===n.pos?s.owner.recruitmentDesk.brief:null);
 const players=c.players.filter(x=>x.pos===n.pos).map(x=>{const q=contractQuote(s,c,x),d=x.clubSeason?.[c.id]||{},ce=contracts.get(x.id),path=paths.get(x.id);return {id:x.id,name:x.name,age:age(x),starter:xi.has(x.id),wage:x.wage,end:x.contractEnd,minutes:d.observedMinutes||0,friendlyMinutes:s.summerFriendlyMinutes?.[x.id]||0,goals:d.goals||0,injury:x.injury||0,ban:x.ban||0,contract:ce?.reason||"Contract settled",risk:n.risk.some(r=>r.id===x.id),renewal:q.due&&q.willing&&q.affordable?{wage:q.wage,delta:Math.max(0,q.wage-x.wage),years:q.years}:null,path:path?{route:path.route,minutes:path.minutes,target:path.target,status:path.status}:null};}).sort((a,b)=>Number(b.starter)-Number(a.starter)||b.minutes-a.minutes||a.name.localeCompare(b.name));
 const youth=(c.academyProgramme?.players||[]).filter(x=>x.pos===n.pos).map(x=>({id:x.id,name:x.name,age:age(x),minutes:x.clubSeason?.[c.id+":U18"]?.observedMinutes||0,injury:x.injury||0})).sort((a,b)=>b.minutes-a.minutes||b.age-a.age||a.name.localeCompare(b.name));
 const returning=loans.filter(x=>x.pos===n.pos).map(x=>({id:x.id,name:x.name,club:x.club,minutes:x.minutes,returnYear:x.returnYear}));
 const fit=players.filter(x=>!x.injury&&!x.ban).length,urgent=fit<n.slots,need=!!(n.gap||n.succession||urgent||n.coachConcern==="Immediate quality"),risk=players.filter(x=>x.risk),senior=players.filter(x=>x.age<=23&&!x.injury&&!x.ban&&!x.risk&&!x.starter).sort((a,b)=>Number(!!b.path)-Number(!!a.path)||b.minutes-a.minutes||b.age-a.age)[0];
 const quality=n.quality,qualityNeed=quality.concern,renewal=publicRenewal(s,c,n.pos),renewalById=new Map(renewal.profiles.map(p=>[p.id,p]));
 for(const p of players)p.assessment=renewalById.get(p.id)||null;
 const renew=risk.filter(x=>x.renewal&&x.renewal.delta<=budget.wageRoom&&x.renewal.delta*wageWeeks(s)<=budget.available).sort((a,b)=>Number(b.starter)-Number(a.starter)||a.renewal.delta-b.renewal.delta)[0];
 const challenger=players.find(p=>p.name===renewal.internal),prospect=challenger||senior||youth.find(x=>!x.injury)||returning[0],options=[];
 if(need)options.push({key:"external",label:urgent?"Find immediate cover":qualityNeed?"Improve "+quality.priority.toLowerCase():"Prepare an external successor",detail:urgent?"The coach needs cover now. TD to investigate the market.":qualityNeed?"Scout players who can improve "+quality.priority.toLowerCase()+" across the unit. Compare the improvement in the line, estimated suitability and total cost; do not buy a sideways replacement.":"Recruitment prepares a succession shortlist, observes matches and checks terms. TD chooses the candidate."});
 if(need&&renew)options.push({key:"retain",label:"Explore keeping "+renew.name,detail:"TD to seek a "+renew.renewal.years+"-year extension at "+euro(renew.renewal.wage)+"/wk (+"+euro(renew.renewal.delta)+"/wk).",person:renew.id,name:renew.name});
 if((need||challenger)&&!urgent&&prospect)options.push({key:"internal",label:"Test the internal route first",detail:"Staff follow "+prospect.name+" for four weeks; pause this position's acquisitions while evidence develops. Coach retains selection rights.",person:prospect.id,name:prospect.name,senior:!!(challenger||senior)});
 if(!urgent)options.push({key:"monitor",label:need?"Maintain the current group for now":quality.dataReview?"Investigate performance with the coach":"Maintain and benchmark",detail:qualityNeed?"Accept the current quality gap for four weeks; scouts maintain the market watch and staff review the evidence.":need?"Preserve funds; staff continue monitoring the identified risks.":quality.dataReview?"Review "+quality.roles.flatMap(x=>x.dataSignals||[]).filter((x,i,a)=>a.indexOf(x)===i).join(", ").toLowerCase()+" against the league. Current evidence does not establish that buying a player will solve the issue.":"No urgent vacancy. Keep comparing "+(renewal.starter||"the current XI")+" with better external and internal options; review "+(renewal.reserve||"the depth players")+" for a potential exit only if cover is secure."});
 const recommended=urgent?"external":!need?challenger?"internal":"monitor":qualityNeed&&!n.gap&&!n.succession?"external":renew&&renew.renewal.delta===0?"retain":prospect&&(td.philosophy==="Development"||budget.available===0)?"internal":"external",recommendation=options.find(o=>o.key===recommended)||options[0],active=previous?.year===s.year?previous.items.find(x=>x.pos===n.pos):null;
 const missing=players.filter(x=>x.injury||x.ban).map(x=>x.name);const unitSummary={averageAge:Math.round(mean(players.map(p=>p.age))*10)/10,young:players.filter(p=>p.age<=23).length,older:players.filter(p=>p.age>=32).length,contractRisk:risk.length,weeklyWages:players.reduce((n,p)=>n+p.wage,0),exceptions:[...new Set(quality.roles.filter(q=>q.concern&&q.weakest).map(q=>q.weakest))]};
 return {pos:n.pos,name:names[n.pos],quality,unitSummary,renewal,depth:n.depth,projected:n.projected,target:n.target,slots:n.slots,fit,need,urgent,succession:n.succession,players,youth,returning,options,recommended:recommendation.key,active:active?{...active}:null,voices:[
 {role:"Head coach",name:c.coach?.name||"Vacant",text:fit+" of "+players.length+" available; "+n.slots+" required in the XI."+(missing.length?" "+missing.length+" unavailable.":"")+(urgent?" We cannot fill the line normally.":n.coachConcern==="Immediate quality"?" I want an immediate quality improvement.":" We can play with this group now.")},
 {role:"Technical director",name:td.name,text:n.projected+" projected against "+n.target+" needed."+(risk.length?" Contract or age exposure: "+risk.length+" players at risk.":" No immediate exit identified.")+" "+(qualityNeed?"Against our league objective, "+quality.priority.toLowerCase()+" is below benchmark.":"Estimated unit quality meets the current benchmark.")+" My recommendation: "+recommendation.label+"."},
 {role:"Academy / development",name:c.academyProgramme?.coach.name||"Youth lead",text:(senior?senior.name+" is already in the senior squad, "+senior.minutes+" observed minutes"+(senior.path?"; "+senior.path.route+" ("+senior.path.status+")":"; no individual pathway yet")+". ":"")+(youth.length?youth.length+" U18s here; "+youth.slice(0,3).map(x=>x.name+" ("+x.minutes+" min)").join(", ")+". Exposure is not proof of readiness.":"No U18 in this position.")+(returning.length?" Returning loans: "+returning.map(x=>x.name+" ("+x.minutes+" min at "+x.club+")").join(", ")+".":"")},
 {role:"Recruitment",name:scoutNetwork(c)[0]?.name||"Recruitment lead",text:brief?.board&&brief.pos===n.pos?brief.targets.length+" names monitored; "+brief.targets.reduce((sum,t)=>sum+(t.reports||0),0)+" reports. "+(brief.blocker||brief.reason)+".":"No active external brief here. If the plan requires one, the TD will allocate scouts."},
 {role:"Finance",name:ensureDepartmentLeaders(c).finance.name,text:(renew?"Keeping "+renew.name+" adds "+euro(renew.renewal.delta)+"/wk. ":"")+"Available club funding "+euro(budget.available)+", wage room "+euro(budget.wageRoom)+"/wk. External commitment depends on actual terms."}]};
 });
 return {year:s.year,week:s.week,priority:plan.priority,coach:c.coach?.name||"Vacant",td:td.name,rows,agreement:previous?.year===s.year?{...previous}:null,history:(s.owner.footballMinutes||[]).slice(0,8)};
}
function footballPlanValidate(s,choices){return footballConference(s).rows.map(r=>{const key=choices?.[r.pos]||r.recommended,option=r.options.find(x=>x.key===key);if(!option)throw Error("The "+r.name+" proposal is no longer supported.");const person=option.person||null,p=r.players.find(x=>x.id===person)||r.youth.find(x=>x.id===person)||r.returning.find(x=>x.id===person);return {pos:r.pos,route:key,person,name:option.name||null,senior:!!option.senior,year:s.year,week:s.week,reviewWeek:Math.min(WEEKS,s.week+4),...(s.calendarMode?{reviewTick:Math.min(SUMMER_ROUNDS+WEEKS,calendarTick(s)+4),...(s.dailySummer?{reviewDate:summerDate(s.year,Math.min(364,(dailySummerActive(s)?s.summerDay:calendarTick(s)*7)+28))}:{}),date:calendarNow(s)}:{}),baseline:p?.minutes||0,baselineFriendly:p?.friendlyMinutes||0,baselineEnd:p?.end??null,baselineQuality:!!r.quality?.concern,projected:r.projected,target:r.target,detail:option.detail,status:"active",outcome:null};});}
function footballItem(s,pos){const a=s.owner?.footballPlan;return a?.year===s.year?a.items.find(x=>x.pos===pos):null;}
function footballHold(s,pos){const x=footballItem(s,pos);return !!x&&x.status==="active"&&["retain","internal"].includes(x.route)&&!calendarReviewDue(s,x);}
function footballKeep(s,p){if(!p)return false;const x=footballItem(s,p.pos);return x?.person===p.id&&footballHold(s,p.pos);}
function footballPlanRecord(s,items){const o=s.owner,old=o.footballPlan;if(old){o.footballMinutes=o.footballMinutes||[];o.footballMinutes.unshift(JSON.parse(JSON.stringify(old)));o.footballMinutes=o.footballMinutes.slice(0,12);}
 o.footballPlan={year:s.year,week:s.week,reviewWeek:Math.min(WEEKS,s.week+4),...(s.calendarMode?{reviewTick:Math.min(SUMMER_ROUNDS+WEEKS,calendarTick(s)+4),...(s.dailySummer?{reviewDate:summerDate(s.year,Math.min(364,(dailySummerActive(s)?s.summerDay:calendarTick(s)*7)+28))}:{}),date:calendarNow(s)}:{}),items};
 updatePathways(s,true);footballPlanTick(s);logOwner(s,"Football conference: "+items.map(x=>x.pos+" "+x.route+(x.name?" ("+x.name+")":"")).join("; ")+". Review in four weeks.");}
function footballPlanAction(s,choices){live(s);if(!boardCurrent(s)||s.phase==="complete")throw Error("A current board mandate is required");footballPlanRecord(s,footballPlanValidate(s,choices));boardRecruitment(s);monthlyResponse(s,"football-plan");}
function footballPlanTick(s){const a=s.owner?.footballPlan;if(!a||a.year!==s.year||!boardCurrent(s)||s.phase==="complete")return;const c=own(s),plan=squadPlan(s);
 for(const item of a.items){if(item.status!=="active")continue;const n=plan.positions.find(x=>x.pos===item.pos),p=c.players.find(x=>x.id===item.person),y=c.academyProgramme?.players.find(x=>x.id===item.person),loan=activeLoans(s,c).find(x=>x.id===item.person);
 if(item.route==="retain"){if(!p){item.status="failed";item.outcome=item.name+" has left.";continue;}if(p.contractEnd>item.baselineEnd){item.status="completed";item.outcome=p.name+" retained until "+p.contractEnd+" at "+euro(p.wage)+"/wk.";continue;}
 const q=contractQuote(s,c,p),delta=Math.max(0,q.wage-p.wage);if(q.willing&&q.affordable&&q.due&&delta<=strategyWageRoom(s,c)&&delta*wageWeeks(s)<=clubBudget(s).available){try{renewContract(s,p.id,true);item.status="completed";item.outcome=p.name+" renewed until "+p.contractEnd+" at "+euro(p.wage)+"/wk.";logOwner(s,"TD football plan: "+item.outcome);}catch(err){item.outcome="Retention pending: "+err.message;}}else item.outcome="Retention not yet agreed: "+q.reason+".";}
 if(item.route==="internal"){const minutes=p?p.clubSeason?.[c.id]?.observedMinutes||0:y?y.clubSeason?.[c.id+":U18"]?.observedMinutes||0:loan?.minutes||0;item.outcome=item.name+": "+Math.max(0,minutes-item.baseline)+" additional "+(p?"senior":y?"U18":"loan")+" competitive minutes"+(p&&s.dailySummer?" and "+Math.max(0,(s.summerFriendlyMinutes?.[p.id]||0)-(item.baselineFriendly||0))+" friendly minutes":"")+"; "+(p?pathwayStatus(s).plans.find(x=>x.id===p.id)?.route||"no individual pathway capacity":"senior readiness not established")+".";if(!p&&!y&&!loan){item.status="failed";item.outcome=item.name+" no longer available.";}}
 const shortage=c.players.filter(x=>x.pos===item.pos&&!x.injury&&!x.ban).length<n.slots;
 if(["retain","internal"].includes(item.route)&&item.status==="active"&&(shortage||calendarReviewDue(s,item))){item.status="review";item.outcome=(item.outcome||"No completed internal solution.")+(shortage?" Immediate availability shortage; reopen market.":" Review point reached; reopen market if gap persists.");logOwner(s,"TD football plan: "+item.pos+" · "+item.outcome);}
 if(item.route==="external"){const signed=s.transferLog.find(t=>t.to===c.id&&t.year===item.year&&t.week>=item.week&&(!item.date||!t.date||t.date>=item.date)&&c.players.some(x=>x.id===t.id&&x.pos===item.pos));if(signed){item.status="completed";item.outcome="TD signed "+signed.player+" at "+euro(signed.fee)+"; coach will assess integration.";}else{const b=s.owner.recruitmentDesk?.boardBriefs?.[item.pos]||s.owner.recruitmentDesk?.brief;item.outcome=b?.board&&b.pos===item.pos?(b.blocker||b.reason):"Awaiting recruitment capacity.";}}
 if(item.route==="monitor"&&(shortage||n.quality?.concern&&(!item.baselineQuality||calendarReviewDue(s,item)))){item.status="review";item.outcome=shortage?"Availability changed; TD must revisit this position.":"Quality remains below the target benchmark; TD can reopen the market search.";}
 }}

function boardCurrent(s){const m=s.owner?.boardMandate;return m?.year===s.year?m:null;}
function boardFees(s){return s.transferLog.filter(t=>t.year===s.year&&t.to===s.owner.club).reduce((n,t)=>n+(t.fee||0),0);}
function boardWageRoom(s,c){if(!s.owner?.boardMandate||c.id!==s.owner.club)return Infinity;const m=boardCurrent(s);return m?Math.max(0,m.basePayroll+m.wage-payroll(c)):0;}
function boardProtected(s,c,p){if(!s.owner?.boardMandate||!p||c.id!==s.owner.club)return false;const m=boardCurrent(s);return (m?.protect??true)&&lineup(c).some(x=>x.id===p.id);}
function boardPaidScouts(c){return scoutNetwork(c).filter(p=>p.boardHire);}
function boardFinancialRoom(s){const c=own(s),b=clubBudget(s);return Math.max(0,Math.floor(b.minimumCash-strategyReserve(s,c)));}
function boardWithin(s,fee,wage,individual=true){const c=own(s),m=boardCurrent(s);if(!m)return false;const b=clubBudget(s),rem=wageWeeks(s);return fee>=0&&wage>=0&&boardFees(s)+fee<=m.fee&&(!individual||fee<=m.cap)&&wage<=strategyWageRoom(s,c)&&fee+wage*rem<=b.available&&c.finance.cash-fee>=strategyReserve(s,c);}
function boardAgreement(s,p){
 live(s);if(s.phase==="complete")throw Error("Agree the next budget after season rollover");
 const c=own(s),old=boardCurrent(s),previous=s.owner.boardMandate,b=clubBudget(s),spent=boardFees(s),paid=boardPaidScouts(c).length,hasSpecialist=!!c.academyProgramme?.specialist;
 const n=(k,min,max)=>{const x=p[k];if(!Number.isSafeInteger(x)||x<min||x>max)throw Error("Invalid "+k);return x;};
 const fee=n("fee",spent,1000000000),cap=n("cap",0,fee),wage=n("wage",0,10000000),extraReserve=n("reserve",0,1000000000),scouts=n("scouts",paid,Math.max(3,paid)),academy=!!p.academy||hasSpecialist;
 const priority=p.priority===undefined?old?.priority??null:p.priority;if(priority!==null&&!POS.includes(priority))throw Error("Invalid board unit priority");
 const focus=p.focus;if(!["balanced","results","youth"].includes(focus))throw Error("Invalid football direction");
 const basePayroll=old?.basePayroll??payroll(c),weeks=Math.max(1,WEEKS-s.week+summerRemaining(s)),ratio=wageWeeks(s),additionalWage=Math.max(0,basePayroll+wage-payroll(c)),specialistCost=academy&&!hasSpecialist?30+academyCoach(c,"Individual development coach",true).wage:0;
 const cost=(fee-spent)+additionalWage*ratio+(scouts-paid)*35*ratio+specialistCost*weeks+extraReserve;
 const oldReserve=previous?.extraReserve||0,headroom=Math.max(0,Math.floor(b.minimumCash-(strategyReserve(s,c)-oldReserve)));
 if(cost>headroom)throw Error("Finance cannot fund this agreement. Reduce remaining fees, wages, staffing or reserve by "+euro(Math.ceil(cost-headroom))+".");
 if(basePayroll+wage<payroll(c))throw Error("Existing player contracts exceed this wage perimeter.");
 const footballItems=p.football?footballPlanValidate(s,p.football):null;
 const m={year:s.year,week:s.week,fee,cap,wage,basePayroll,extraReserve,scouts,academy,focus,priority,protect:p.protect!==false,reviewWeek:Math.min(WEEKS,s.week+4),director:ensureDepartmentLeaders(c).technical.name,headroom,commitment:Math.ceil(cost)};
 // Existing employment survives a revised agreement. Additional contracts are actual weekly payroll.
 for(let i=paid;i<scouts;i++){const id=c.id+":board-scout:"+i;scoutNetwork(c).push({id,name:personName(id,c.country),quality:clamp(c.staff.recruitment+3,25,95),region:c.country,specialty:i===1?"Youth":"All positions",boardHire:true,wage:35,employment:"Part-time",startYear:s.year});}
 if(academy&&!hasSpecialist){initAcademy(s);const ac=c.academyProgramme;if(!ac)throw Error("Academy programme unavailable");ac.specialist=academyCoach(c,"Individual development coach",true);academyEvent(s,c,"staff","Individual coaching expanded",ac.specialist.name+" joins the development team.",null,{additional:specialistCost});}
 if(!previous){for(const q of Object.values(s.owner.scouting||{}))if(!q.boardTask)delete q.due;const d=recruitmentDesk(s);if(d.brief){d.archive.unshift(d.brief);d.brief=null;}delete d.secondary;d.next=0;}
 s.owner.boardMandate=m;s.owner.boardMinutes=s.owner.boardMinutes||[];s.owner.boardMinutes.unshift({...m});s.owner.boardMinutes=s.owner.boardMinutes.slice(0,30);
 s.owner.delegate=true;departmentDesk(s).technical.authority="delegate";
 const policy=focus==="results"?"promotion":focus==="youth"?"youth":"balanced";
 if(footballItems)footballPlanRecord(s,footballItems);
 if(s.owner.recruitmentPolicy!==policy)setRecruitmentPolicy(s,policy);
 boardRecruitment(s);monthlyResponse(s,"financial-perimeter");logOwner(s,"Board agreement: "+euro(fee)+" season fees, "+euro(cap)+" per deal, "+euro(wage)+"/week added player wages; "+scouts+" funded local scouts.");
 return m;
}
function boardReports(s,p,c){return (s.owner?.scouting?.[p.id]?.reports||[]).filter(r=>r.fixture&&r.club===c.id&&((s.year-r.fixture.year)*WEEKS+s.week-r.fixture.week)<=24&&r.fixture.year<=s.year);}
function boardEvidence(s,p,c){const reports=boardReports(s,p,c),minutes=reports.reduce((n,r)=>n+r.minutes,0),sum=k=>reports.reduce((n,r)=>n+(r.stats[k]||0),0),per=k=>minutes?90*sum(k)/minutes:0;
 const score=p.pos==="MF"?(sum("passes")?5*sum("completedPasses")/sum("passes"):0)+per("assists")*5+per("interceptions"):p.pos==="DF"?per("tackles")+per("interceptions"):p.pos==="FW"?per("xg")*10+per("assists")*6:sum("saves")+sum("goalsAgainst")?8*sum("saves")/(sum("saves")+sum("goalsAgainst")):0;
 return {reports,minutes,score:score*Math.min(1,minutes/360)*(reports.some(r=>r.kind==="friendly")?.8:1),eligible:reports.length>=2&&minutes>=90};}
function recruitmentEvidence(s,t,f){
 if(!t.free)return boardEvidence(s,f.p,f.c);
 const reports=(s.owner?.scouting?.[t.id]?.reports||[]).filter(r=>r.kind==="free-review"&&r.year===s.year);
 // No fabricated fixtures: two completed desk assessments are required.
 // Recorded match performance, if any, is discounted for inactivity.
 return {reports,minutes:0,score:evidenceScore(f.p)*.45,eligible:reports.length>=2};
}
function boardAssign(s,t,f){const o=s.owner,c=own(s),records=o.scouting||(o.scouting={}),q=records[t.id]||(records[t.id]={reports:[],observations:0});if(q.due!=null)return;
 const busy=new Set(Object.values(records).filter(x=>x.due!=null).map(x=>x.scoutId)),network=scoutNetwork(c).filter(x=>x.region===f.c.country&&!busy.has(x.id)).sort((a,b)=>Number(b.specialty==="Youth"&&age(f.p)<=23)-Number(a.specialty==="Youth"&&age(f.p)<=23)||b.quality-a.quality);
 const scout=network[0];if(!scout)return;if(q.misses>=3)q.misses=0;Object.assign(q,{boardTask:true,freeTask:!!t.free,automatic:true,sourceClub:f.c.id,scoutId:scout.id,name:f.p.name,due:t.free?(dailySummerActive(s)?3:2):1,assigned:recruitmentClock(s)});if(dailySummerActive(s)&&c.tier>=5&&!t.free&&!q.reports.length){q.deskTask=true;q.due=2;}}
function boardObserveStart(s,h,a,league){const list=[];if(!s.owner?.boardMandate)return list;
 for(const [id,q] of Object.entries(s.owner.scouting||{})){if(!q.boardTask||q.freeTask||q.deskTask||q.due==null)continue;const c=q.sourceClub===h.id?h:q.sourceClub===a.id?a:null,p=c?.players.find(x=>x.id===id);if(p&&c.league===league)list.push({q,p,c,before:performance(p)});}return list;}
function boardObserveFinish(s,list,r){for(const {q,p,c,before} of list){const d=performance(p),minutes=d.observedMinutes-before.observedMinutes;if(minutes<=0){q.misses=(q.misses||0)+1;delete q.due;continue;}q.misses=0;const scout=scoutNetwork(own(s)).find(x=>x.id===q.scoutId);if(!scout)continue;
 const stats=Object.fromEntries(["goals","assists","shots","xg","passes","completedPasses","tackles","interceptions","saves","goalsAgainst"].map(k=>[k,d[k]-before[k]]));q.reports=(q.reports||[]).filter(x=>x.fixture);
 q.reports.push({fixture:{year:s.year,week:s.week,home:r.h,away:r.a,hg:r.hg,ag:r.ag},club:c.id,minutes,stats,scout:scout.name,observations:q.reports.length+1,confidence:Math.min(75,30+q.reports.length*10),outlook:"Observed match evidence",asOf:s.year+":"+s.week});
 q.observations=q.reports.length;delete q.due;logOwner(s,"Scouting report: "+p.name+" — "+minutes+" observed minutes.");}}
function boardRecruitment(s){
 if(!s.owner||s.owner.ended||s.phase==="complete")return;
 const m=boardCurrent(s),c=own(s),d=recruitmentDesk(s),now=recruitmentClock(s);
 if(!d.boardBriefs)d.boardBriefs=d.brief?.board?{[d.brief.pos]:d.brief}:{};
 // JSON saves do not preserve object aliases. The position map is canonical.
 const briefs=d.boardBriefs;
 if(!m){for(const b of Object.values(briefs))b.blocker="New season board perimeter required";for(const q of Object.values(s.owner.scouting||{}))if(q.boardTask)delete q.due;return;}
 footballPlanTick(s);
 const plan=squadPlan(s),waiting=n=>{const x=footballItem(s,n.pos);return x?.route==="monitor"&&x.status==="active"&&x.baselineQuality&&!calendarReviewDue(s,x)&&!n.gap&&!n.succession&&n.coachConcern!=="Availability";},needs=plan.positions.filter(n=>!footballHold(s,n.pos)&&!waiting(n)&&(n.gap||n.succession||n.quality?.concern||n.coachConcern==="Availability"||n.coachConcern==="Immediate quality"||(footballItem(s,n.pos)?.route==="external"&&footballItem(s,n.pos)?.status==="active"))).sort((a,b)=>Number(footballItem(s,b.pos)?.route==="external"&&footballItem(s,b.pos)?.status==="active")-Number(footballItem(s,a.pos)?.route==="external"&&footballItem(s,a.pos)?.status==="active"));
 // Maintain a standing market watch even with a complete squad. Monitoring
 // generates knowledge, not authority to buy; live shortages are prioritised.
 const active=new Set(needs.map(n=>n.pos)),watch=plan.positions.filter(n=>!active.has(n.pos)&&!footballHold(s,n.pos)),positions=needs.concat(watch);
 const wanted=new Set(positions.map(n=>n.pos)),policy=s.owner.recruitmentPolicy||"balanced";
 const close=(b,reason)=>{if(b.status!=="signed"){b.status="expired";b.blocker=reason;}d.archive.unshift(b);d.archive=d.archive.slice(0,20);for(const t of b.targets||[]){const q=s.owner.scouting?.[t.id];if(q?.boardTask)delete q.due;}delete briefs[b.pos];};
 for(const b of Object.values(briefs)){if(!wanted.has(b.pos)||b.policy!==policy||["signed","rejected","expired"].includes(b.status))close(b,!wanted.has(b.pos)?"Squad need resolved or internal solution agreed":"Mandate or dossier changed");}
 const vacancy=n=>!!(n.gap||n.depth-n.unavailable<n.slots);
 const newVacancy=needs.some(n=>vacancy(n)&&!briefs[n.pos]?.vacancy);
 if(newVacancy)for(const b of Object.values(briefs))if(!b.vacancy)for(const t of b.targets){const q=s.owner.scouting?.[t.id];if(q?.boardTask)delete q.due;}
 const queues=[];
 for(const n of positions){
  let b=briefs[n.pos];if(!b){b=briefs[n.pos]={board:true,year:s.year,policyVersion:2,policy,created:now,pos:n.pos,depth:n.depth,status:"scouting",targets:[],reason:n.succession?"Succession planning":n.gap?"Projected squad shortage":active.has(n.pos)?n.coachConcern:"Standing market watch"};logOwner(s,"TD opened recruitment dossier: "+b.pos+" — "+b.reason+".");}
  // A newly urgent vacancy needs a fresh shortlist. Keep all completed
  // scout evidence but release watch-only assignments competing for capacity.
  if(!b.vacancy&&active.has(n.pos)&&vacancy(n)){for(const t of b.targets){const q=s.owner.scouting?.[t.id];if(q?.boardTask)delete q.due;}b.targets=[];}
  b.year=s.year;b.depth=n.depth;b.vacancy=vacancy(n);b.waiting=waiting(n);b.standing=!active.has(n.pos);b.opportunity=false;b.qualityOnly=!!n.quality?.concern&&!n.gap&&!n.succession&&n.coachConcern!=="Availability";b.qualityRole=n.quality?.priority||null;b.monitor=!active.has(n.pos);b.reason=b.monitor?"Standing market watch":n.succession?"Succession planning":n.gap?"Projected squad shortage":n.quality?.concern?"Quality improvement: "+n.quality.priority:n.coachConcern;queues.push({b,pending:refreshBoardBrief(s,b,c,m)});
 }
 // Allocate one assignment per position per pass. Rotate the first position
 // across weeks so a scarce scout cannot permanently monopolise a dossier.
 const rotate=q=>{const offset=q.length?Math.max(0,now)%q.length:0;return q.slice(offset).concat(q.slice(0,offset));};
 // Vacancies take precedence, but discretionary quality and market work
 // share the remaining scouts in a single rotating queue. This prevents
 // permanent starvation of a complete unit's renewal watch.
 const focusQueue=q=>{const list=rotate(q);return m.priority&&now%3!==2?list.sort((a,b)=>Number(b.b.pos===m.priority)-Number(a.b.pos===m.priority)):list;};
 const ordered=rotate(queues.filter(x=>x.b.vacancy)).concat(focusQueue(queues.filter(x=>!x.b.vacancy&&!x.b.monitor)),focusQueue(queues.filter(x=>x.b.monitor)));
 for(let pass=0;pass<6;pass++)for(const {pending} of ordered){const x=pending[pass];if(x)boardAssign(s,x.t,x.f);}
 d.brief=needs.length?briefs[needs[0].pos]:positions.length?briefs[positions[0].pos]:null;
}
function refreshBoardBrief(s,b,c,m){
 b.targets=b.targets.filter(t=>{const exists=t.free?(s.freeAgents||[]).some(p=>p.id===t.id):s.clubs[t.clubId]?.players.some(p=>p.id===t.id);if(!exists){const q=s.owner.scouting?.[t.id];if(q?.boardTask)delete q.due;const archive=b.assessed||(b.assessed=[]);archive.push({id:t.id,name:t.name,date:calendarNow(s),reports:q?.reports?.length||0,reason:"No longer on the market"});if(archive.length>50)archive.shift();}return exists;});
 const slots=b.monitor?2:Math.min(6,scoutNetwork(c).filter(x=>x.region===c.country).length+1);
 const renewalContext=(b.qualityOnly||b.standing)?{unit:renewalUnit(s,c,b.pos,false),role:unitQuality(s,c,b.pos).priority}:null;
 // A coarse preliminary skills assessment is scouting triage, not a match
 // report or permission to sign. It also works before the first fixture.
 const preliminary=p=>{if(!renewalContext?.unit.weak)return 0;if(b.qualityOnly&&dailySummerActive(s)&&lowTier(c)){const u=unitUpgradeOffer(s,c,b,p,{reports:[]},renewalContext);return (u.eligible?10:0)+u.roleGain;}return renewalScore(s,c,p,0)-renewalScore(s,c,renewalContext.unit.weak,3);};
 const projectedLineups=new Map();const likelyMinutes=(p,x)=>{if(!dailySummerActive(s))return 0;if(!projectedLineups.has(x.id))projectedLineups.set(x.id,new Set(lineup(x).map(y=>y.id)));return projectedLineups.get(x.id).has(p.id)?1:0;};
 const budget=clubBudget(s),spent=boardFees(s),remaining=wageWeeks(s);
 const constraint=(fee,wage,individual=false)=>fee<0||wage<0?"Invalid terms":spent+fee>m.fee?"Season transfer ceiling":individual&&fee>m.cap?"Individual transfer ceiling":wage>budget.wageRoom?"Weekly wage ceiling":fee+wage*remaining>budget.available?"Projected liquidity and reserve":c.finance.cash-fee<budget.reserve?"Current cash reserve":null;
 const within=(fee,wage,individual=false)=>!constraint(fee,wage,individual);
 // Drop stale or repeatedly unobservable candidates to let the market refresh.
 b.targets=b.targets.filter(t=>{const q=s.owner.scouting?.[t.id],f=recruitmentLookup(s,t),offer=f&&recruitmentQuote(s,t,f);const reviewed=f&&recruitmentEvidence(s,t,f).eligible,staleBudget=!b.monitor&&reviewed&&offer&&constraint(offer.asking,offer.wage)&&(dailySummerActive(s)?s.summerDay%7===0:s.week%4===0)&&t.budgetReview!==recruitmentClock(s);
 if(staleBudget)t.budgetReview=recruitmentClock(s);
 if(!offer?.available||q?.misses>=3&&q.due==null||staleBudget||t.recycle){const archive=b.assessed||(b.assessed=[]);archive.push({id:t.id,name:t.name,date:calendarNow(s),reports:q?.reports?.length||0,reason:!offer?.available?"Unavailable":staleBudget?constraint(offer.asking,offer.wage):t.recycle?(t.upgrade||"No clear upgrade"):"Insufficient match access"});if(archive.length>50)archive.shift();if(q?.boardTask)delete q.due;(b.excluded||(b.excluded={}))[t.id]=recruitmentClock(s)+6;return false;}return true;});
 if(b.targets.length>slots){for(const t of b.targets.slice(slots)){const q=s.owner.scouting?.[t.id];if(q?.boardTask)delete q.due;}b.targets=b.targets.slice(0,slots);}
 // Standing shortlist. Public contract/appearance information, not true attributes, drives discovery.
 if(b.targets.length<slots){
 const ids=new Set(b.targets.map(t=>t.id)),clubs=new Set(b.targets.map(t=>t.clubId)),list=[];
 for(const f of allPlayers(s)){const p=f.p,x=f.c,a=age(p);if(x===c||x.reserve||x.country!==c.country||Math.abs(x.tier-c.tier)>1||p.pos!==b.pos||a<18||a>(m.focus==="youth"?23:32)||ids.has(p.id)||clubs.has(x.id)||(b.excluded?.[p.id]||0)>recruitmentClock(s))continue;
 const pub=performance(p);if(!renewalContext&&!(s.calendarMode&&s.phase==="summer")&&(s.week===0||pub.observedMinutes<45))continue;const q=quote(s,p.id,f);if(!q?.available)continue;const affordable=within(q.asking,q.wage);list.push({id:p.id,name:p.name,club:x.name,clubId:x.id,pos:p.pos,age:a,fee:q.asking,wage:q.wage,contract:p.contractEnd,minutes:0,publicMinutes:pub.observedMinutes,affordable,local:x.league===c.league,likelyMinutes:likelyMinutes(p,x),preliminaryFit:preliminary(p),publicSignal:evidenceScore(p)});}
 for(const p of s.freeAgents||[]){const x=s.clubs[p.previousClub]||c,a=age(p);if(p.pos!==b.pos||a<18||a>(m.focus==="youth"?23:32)||ids.has(p.id)||(b.excluded?.[p.id]||0)>recruitmentClock(s)||x.country!==c.country||!playerInterest(p,x,c).ok)continue;
 const wage=signingWage(p,c),affordable=within(0,wage);list.push({id:p.id,name:p.name,club:"Free agent",clubId:"free:"+p.id,free:true,pos:p.pos,age:a,fee:0,wage,contract:null,minutes:0,publicMinutes:performance(p).observedMinutes,affordable,local:true,preliminaryFit:preliminary(p),publicSignal:evidenceScore(p)});}
 list.sort((a,b)=>Number(b.affordable)-Number(a.affordable)||(dailySummerActive(s)&&lowTier(c)?Number(!!b.free)-Number(!!a.free):0)||Number(b.local)-Number(a.local)||(m.focus==="youth"?a.age-b.age:0)||Number(!!a.free)-Number(!!b.free)||(dailySummerActive(s)?(b.likelyMinutes||0)-(a.likelyMinutes||0):0)||(renewalContext?(b.preliminaryFit||0)-(a.preliminaryFit||0):0)||(b.publicSignal||0)-(a.publicSignal||0)||Math.min(900,b.publicMinutes)-Math.min(900,a.publicMinutes)||a.fee-b.fee||a.id.localeCompare(b.id));
 for(const t of list){if(clubs.has(t.clubId))continue;b.targets.push(t);clubs.add(t.clubId);if(b.targets.length>=slots)break;}
 }
 const pending=[];

 const viable=[];
 for(const t of b.targets){const f=recruitmentLookup(s,t);if(!f||(!t.free&&f.c.id!==t.clubId))continue;const ev=recruitmentEvidence(s,t,f),q=recruitmentQuote(s,t,f);t.minutes=ev.minutes;t.scout=ev.reports.at(-1)||null;t.reports=ev.reports.length;t.preliminaryReports=(s.owner.scouting?.[t.id]?.reports||[]).filter(r=>r.kind==="preliminary-review"&&r.year===s.year).length;t.score=ev.score;t.fee=q?.asking??t.fee;t.wage=q?.wage??t.wage;t.constraint=q?.available?constraint(t.fee,t.wage):"Player or seller unavailable";t.affordable=!t.constraint;
 if(!ev.eligible){pending.push({t,f});continue;}
 t.upgrade=null;
 const renewal=renewalContext&&!b.waiting?renewalOffer(s,c,b,f.p,ev,renewalContext):null;
 t.renewal=renewal?{eligible:renewal.eligible,replaces:renewal.name,reason:renewal.reason}:null;
 if(renewal){t.upgrade=renewal.reason;t.renewalGain=renewal.overall;}
 if(t.affordable&&(!b.qualityOnly&&!b.standing||renewal?.eligible))viable.push(t);
 else if((b.qualityOnly||b.standing)&&t.affordable&&renewal&&!renewal.eligible&&(dailySummerActive(s)?s.summerDay%7===0:s.week%4===0)){(b.excluded||(b.excluded={}))[t.id]=recruitmentClock(s)+8;t.recycle=true;}
 }
 const prior=b.status;b.status="scouting";delete b.approved;delete b.authority;delete b.recommendation;
 const constraints=[...new Set(b.targets.filter(t=>t.reports>=2&&t.constraint).map(t=>t.constraint))];
 b.blocker=!b.targets.length?"No eligible target found in the accessible market":constraints.length?"Reviewed targets blocked: "+constraints.join("; "):"Scouts gathering match evidence or unattached-player assessments";
 if(b.standing&&!b.waiting&&viable.length){b.opportunity=true;b.monitor=false;b.reason="Proactive squad renewal";} 
 if(viable.length&&!b.monitor){viable.sort((a,b)=>((a.renewal||b.renewal)?((b.renewalGain||0)/(1+(b.fee+52*b.wage)/Math.max(1,budget.available)))-((a.renewalGain||0)/(1+(a.fee+52*a.wage)/Math.max(1,budget.available))):0)||b.score-a.score||a.fee-b.fee||a.id.localeCompare(b.id));const authorised=viable.find(t=>within(t.fee,t.wage,true)),t=authorised||viable[0];b.recommendation=t.id;if(authorised&&s.owner.delegate){b.status="approved";b.approved=t.id;b.authority="delegated";delete b.blocker;}else{b.status="ready";b.blocker=authorised?"Delegation paused; board must restore the mandate":"Individual fee perimeter would be exceeded: "+euro(t.fee)+" vs "+euro(m.cap)+". Review at board level.";}if(prior!==b.status)logOwner(s,"TD: "+(b.blocker||"Evidence-backed signing planned within mandate.")+" "+t.name+".");}
 if(b.qualityOnly&&!viable.length&&b.targets.some(t=>t.renewal&&!t.renewal.eligible)&&!constraints.length)b.blocker="Observed candidates do not clearly improve the targeted role; continue searching";
 if(b.monitor){b.status="monitoring";b.blocker=b.waiting?"Board agreed to wait for the review":"Looking for a clear upgrade over the current XI; no purchase for headcount alone";}
 pending.sort((a,b)=>Number(b.t.affordable)-Number(a.t.affordable)||(b.t.reports||0)-(a.t.reports||0)||(b.t.preliminaryFit||0)-(a.t.preliminaryFit||0)||a.t.id.localeCompare(b.t.id));
 return pending;
}
// Sell only after an upgrade is registered, with a genuine buyer and depth
// protected. If the coach still selects the incumbent, keep him for now.
function renewalExits(s,kind,moved,sales,result){
 const c=own(s),d=recruitmentDesk(s);if(!s.owner.delegate||!boardCurrent(s))return;
 for(const x of d.renewalMoves||[]){
  if(x.status==="exit completed"||x.status==="no surplus"||x.status==="closed")continue;
  const incoming=c.players.find(p=>p.id===x.incoming);if(!incoming){x.status="closed";continue;}
  const u=renewalUnit(s,c,x.pos,false),current=new Set(lineup(c).map(p=>p.id));
  if(u.depth<=u.desired){x.status="no surplus";continue;}
  const p=c.players.find(p=>p.id===x.replaces),eligible=q=>q&&q.pos===x.pos&&q.id!==incoming.id&&!current.has(q.id)&&!moved.has(q.id)&&!footballKeep(s,q)&&saleAllowed(c,q)&&!(age(q)<=23&&q.development?.lastChange>0);
  const candidates=[p,u.reserve].filter((q,i,a)=>eligible(q)&&a.indexOf(q)===i);
  let sold=false;for(const q of candidates){const offer=saleOffers(s,q.id)[0];if(!offer)continue;
   const tr=move(s,q,c,s.clubs[offer.club],offer.fee,kind);result.push(tr);moved.add(q.id);sales[c.id]=(sales[c.id]||0)+1;
   x.status="exit completed";x.outgoing=q.name;x.received=tr.fee;departmentEvent(s,"technical","sold",q.name+" · squad renewal",tr.fee);logOwner(s,"TD completed squad renewal: "+incoming.name+" arrived; "+q.name+" sold for "+euro(tr.fee)+".");sold=true;break;}
  if(!sold)x.status=candidates.length?"Waiting for a genuine buyer":"Coach retains current players; review at next window";
 }
}
function boardWindow(s,kind,moved,sales,result){
 const c=own(s),d=recruitmentDesk(s);financeWindow(s,kind,moved,sales,result);recruitmentSales(s,kind,moved,sales,result);boardRecruitment(s);
 const briefs=Object.values(d.boardBriefs||{}).sort((a,b)=>Number(!!a.opportunity)-Number(!!b.opportunity)),m=boardCurrent(s),signed=[];
 // Re-evaluate the shared financial perimeter after every registration.
 if(m&&!dailySummerActive(s))for(const b of briefs){if(b.status!=="approved"||b.authority!=="delegated")continue;const before=result.length;executeRecruitment(s,kind,moved,sales,result,b);if(result.length>before)signed.push(b);}
 renewalExits(s,kind,moved,sales,result);
 if(signed.length)d.brief=signed[0];
 return {year:s.year,week:s.week,window:kind,buys:signed.length,sales:result.filter(t=>t.from===c.id).length,spent:signed.reduce((n,b)=>n+(b.transfer?.fee||0),0),received:result.filter(t=>t.from===c.id).reduce((n,t)=>n+t.fee,0),examined:briefs.reduce((n,b)=>n+b.targets.length,0),priorities:briefs.map(b=>b.pos),reason:signed.length?signed.length+" evidence-backed signings under the board mandate":briefs.map(b=>b.pos+": "+(b.blocker||b.reason)).join("; ")||"No authorised evidence-backed signing"};
}
function boardStatus(s){
 const c=own(s),b=clubBudget(s),m=boardCurrent(s),last=s.owner.boardMandate,plan=squadPlan(s),priority=plan.positions[0],paid=boardPaidScouts(c),scouts=scoutNetwork(c),brief=s.owner.recruitmentDesk?.brief,actual=s.transferLog.filter(t=>t.year===s.year&&t.to===c.id),spent=boardFees(s),base=last?.extraReserve||0;
 const max=Math.max(0,Math.floor(b.minimumCash-(strategyReserve(s,c)-base))),specialist=!!c.academyProgramme?.specialist,specialistCost=30+academyCoach(c,"Individual development coach",true).wage,ratio=wageWeeks(s),initialFee=lowTier(c)&&dailySummerActive(s)?0:Math.floor(max*.35),initialWage=Math.max(0,Math.min(wageRoom(c),Math.floor((max-initialFee)*(lowTier(c)&&dailySummerActive(s)?.85:.65)/ratio)));
 const draft=m?{fee:m.fee,cap:m.cap,wage:m.wage,reserve:m.extraReserve,scouts:m.scouts,academy:m.academy,focus:m.focus,priority:m.priority??null,protect:m.protect}:{fee:spent+initialFee,cap:initialFee,wage:initialWage,reserve:0,scouts:paid.length,academy:specialist,focus:last?.focus||"balanced",priority:null,protect:true};
 const reports=Object.entries(s.owner.scouting||{}).flatMap(([id,q])=>(q.reports||[]).filter(r=>r.fixture?.year===s.year||r.year===s.year).map(r=>({id,name:q.name,scout:r.scout,kind:r.kind||"fixture",date:r.date||r.fixture?.date,minutes:r.minutes,fixture:r.fixture?{...r.fixture,home:s.clubs[r.fixture.home]?.name,away:s.clubs[r.fixture.away]?.name}:null,stats:r.stats,outlook:r.outlook})));
 return {active:!!m,expired:!!last&&!m,mandate:m?{...m}:null,draft,headroom:max,available:b.available,endCash:b.endCash,cash:c.finance.cash,reserve:strategyReserve(s,c),basePayroll:m?.basePayroll??payroll(c),payroll:payroll(c),spent,remainingWeeks:Math.max(1,WEEKS-s.week+summerRemaining(s)),wageRatio:ratio,scoutCost:35,paidScouts:paid.length,specialist,specialistCost,localScouts:scouts.filter(x=>x.region===c.country).length,scouts:scouts.map(x=>({name:x.name,region:x.region,specialty:x.specialty,wage:x.wage||0})),assignments:Object.values(s.owner.scouting||{}).filter(q=>q.boardTask&&q.due!=null).map(q=>({name:q.name,scout:scouts.find(x=>x.id===q.scoutId)?.name})),reports:reports.slice(-30),reportCount:reports.length,matchReportCount:reports.filter(r=>r.fixture).length,deskReportCount:reports.filter(r=>!r.fixture).length,freeMarket:POS.map(pos=>{const pool=(s.freeAgents||[]).filter(p=>p.pos===pos&&(s.clubs[p.previousClub]?.country||c.country)===c.country&&playerInterest(p,s.clubs[p.previousClub]||c,c).ok);return {pos,available:pool.length,affordable:pool.filter(p=>signingWage(p,c)<=b.wageRoom&&signingWage(p,c)*wageWeeks(s)<=b.available).length};}),priority:priority?.pos,agenda:brief?.board?brief.blocker||brief.reason:null,reviewDue:!!m&&s.week>=m.reviewWeek,history:(s.owner.boardMinutes||[]).slice(0,8),arrivals:actual.map(t=>({name:t.player,fee:t.fee,wage:t.wage,week:t.week})),youth:(c.academyProgramme?.players||[]).filter(p=>p.pos===priority?.pos).map(p=>({name:p.name,age:age(p),minutes:p.clubSeason?.[c.id+":U18"]?.observedMinutes||0})),staff:{td:ensureDepartmentLeaders(c).technical.name,finance:ensureDepartmentLeaders(c).finance.name,recruitment:scouts[0]?.name,academy:c.academyProgramme?.coach.name},renewals:copy(s.owner.recruitmentDesk?.renewalMoves||[]),briefs:Object.values(s.owner.recruitmentDesk?.boardBriefs||{}).map(b=>({pos:b.pos,created:b.created,status:b.status,reason:b.reason,monitor:!!b.monitor,blocker:b.blocker,assessed:copy(b.assessed||[]),targets:b.targets.map(t=>({id:t.id,name:t.name,club:t.club,free:!!t.free,age:t.age,fee:t.fee,wage:t.wage,minutes:t.minutes,reports:t.reports||0,preliminaryReports:t.preliminaryReports||0,affordable:t.affordable,constraint:t.constraint||null,upgrade:t.upgrade||null,renewal:t.renewal||null}))})),targets:brief?.board?brief.targets.map(t=>({name:t.name,club:t.club,free:!!t.free,age:t.age,fee:t.fee,wage:t.wage,minutes:t.minutes,reports:t.reports||0,preliminaryReports:t.preliminaryReports||0,affordable:t.affordable,constraint:t.constraint||null,upgrade:t.upgrade||null,renewal:t.renewal||null})):[]};
}

function updateRecruitment(s,opening=false){
 if(s.owner?.boardMandate)return boardRecruitment(s);
 if(!s.owner||s.owner.ended)return;const d=recruitmentDesk(s),c=own(s),now=recruitmentClock(s);
 let b=d.brief;const key=s.owner.recruitmentPolicy||"balanced",strategy=recruitmentPolicy(s);
 if(b&&b.policyVersion!==2&&["scouting","ready","approved"].includes(b.status)&&b.authority!=="owner"){b.status="expired";d.next=0;}
 if(b?.status==="approved"&&b.authority==="delegated"&&!s.owner.delegate){b.status="ready";delete b.approved;delete b.authority;}
 if(b?.status==="ready"&&s.owner.delegate){b.status="approved";b.approved=b.recommendation;b.authority="delegated";}
 if(b&&["ready","approved"].includes(b.status)){if(now-b.created<=14||b.status==="approved"){if(!opening&&!d.excludePositions?.length)prepareSecondaryRecruitment(s,b);return;}b.status="expired";}
 if(!b||!["scouting","ready","approved"].includes(b.status)){
  if(now<d.next&&!opening)return;if(b){d.archive.unshift(b);d.archive=d.archive.slice(0,12);}
  const excluded=new Set(d.excludePositions||[]),allNeeds=squadPlan(s).positions.sort((a,b)=>Number(b.pos===sportingPriority(s))-Number(a.pos===sportingPriority(s))),needs=allNeeds.filter(n=>!excluded.has(n.pos)&&!sportingRecruitmentHold(s,n.pos)),need=needs[0]||allNeeds[0],cash=s.owner.strategy?clubBudget(s).available:Math.max(0,c.finance.cash-Math.max(s.owner.reserve,reserveFor(c))),room=strategyWageRoom(s,c);
  b=d.brief={policyVersion:2,policy:key,created:now,pos:need.pos,depth:need.depth,weak:need.weak,status:"scouting",targets:[],reason:need.succession?"Succession planning":need.gap?"Projected squad shortage":"Weakest starting position"};d.next=now+6;
  if(!needs.length||c.players.length>=34||cash<0||room<=0){b.status="blocked";b.blocker=!needs.length?"All priority positions reviewed":c.players.length>=34?"Squad full":cash<=0?"No cash above reserve":"Wage capacity exhausted";logOwner(s,"Recruitment: "+b.blocker);return;}
  const index=benchmarkIndex(s),level=strength(c),list=[];
  for(const x of allPlayers(s)){const p=x.p;if(x.c===c||x.c.reserve||excluded.has(p.pos)||!FORMATION[p.pos]||age(p)<18||age(p)>33||Math.abs(x.c.tier-c.tier)>2||p.rating<level-12)continue;
   const q=quote(s,p.id,x),fit=fitFor(c,p),policy=recruitmentAgePolicy(c,p,fit,key);if(!policy.allowed||!q?.available||q.asking>cash||q.wage>room||!strategyCanSign(s,c,q.asking,q.wage)||fit.gain<(key==="youth"||key==="trading"?-2:1)&&fit.depth>=FORMATION[p.pos]+2)continue;
   const td=ensureDepartmentLeaders(c).technical,m=moneyballProfile(s,p,x.c,c,index),styleBonus=td.philosophy==="Development"&&age(p)<=23?3:td.philosophy==="Results"?fit.gain*.3:td.philosophy==="Trading"?Math.min(5,m.valueScore||0):0,score=styleBonus+policy.score+fit.gain*strategy.gain+(m.adjusted??50)*strategy.performance+Math.min(25,m.valueScore||0)*strategy.value-q.asking/Math.max(1,cash)*strategy.cost-q.wage/room*strategy.wage+(needs.find(n=>n.pos===p.pos)?.score||0)*.8;
   list.push({id:p.id,name:p.name,club:x.c.name,clubId:x.c.id,pos:p.pos,age:age(p),gain:fit.gain,replace:fit.replaces?.name,fee:q.asking,wage:q.wage,annualCost:Math.round(q.asking/3+q.wage*52),minutes:m.minutes,adjusted:m.adjusted,value:m.valueScore,ageReason:policy.reason,score});
  }
  for(const p of s.freeAgents||[]){const from=s.clubs[p.previousClub]||c;if(excluded.has(p.pos)||!FORMATION[p.pos]||age(p)>37||!playerInterest(p,from,c).ok)continue;const fit=fitFor(c,p),wage=signingWage(p,c),policy=recruitmentAgePolicy(c,p,fit,key);if(!policy.allowed||wage>room||!strategyCanSign(s,c,0,wage)||fit.gain<(key==="youth"||key==="trading"?-2:1)&&fit.depth>=FORMATION[p.pos]+2)continue;list.push({id:p.id,name:p.name,club:"Free agent",clubId:"free:"+p.id,pos:p.pos,age:age(p),gain:fit.gain,replace:fit.replaces?.name,fee:0,wage,annualCost:wage*52,minutes:0,adjusted:null,value:null,free:true,ageReason:policy.reason,score:policy.score+fit.gain*strategy.gain+1+(needs.find(n=>n.pos===p.pos)?.score||0)*.8-wage/room*strategy.wage});}
 if(d.declined?.until>now)for(let i=list.length-1;i>=0;i--)if(d.declined.ids.includes(list[i].id))list.splice(i,1);
 list.sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id));const selected=needs.find(n=>list.some(t=>t.pos===n.pos));if(selected){b.pos=selected.pos;b.depth=selected.depth;b.weak=selected.weak;b.reason=selected.succession?"Succession planning":selected.gap?"Projected squad shortage":"Best available starting-squad improvement";}for(const t of list){if(t.pos!==b.pos)continue;if(!b.targets.some(x=>x.clubId===t.clubId))b.targets.push(t);if(b.targets.length===3)break;}
  if(!b.targets.length){b.status="blocked";b.blocker="No affordable available improvement within cash or wage budget";departmentBlocker(s,"technical",b.blocker+" at "+need.pos);logOwner(s,"Recruitment: "+b.blocker+" at "+need.pos);return;}
  departmentEvent(s,"technical","research",b.pos+": "+b.targets.length+" candidates");departmentSeason(s).lastStatus.technical=null;logOwner(s,"Recruitment researching "+b.targets.length+" candidates for "+b.pos+".");
 }
 if(b.status!=="scouting")return;
 // Opening window has no playing weeks: use a clearly identified preliminary desk review, not invented live observations.
 if(opening){for(const t of b.targets){const f=recruitmentLookup(s,t);if(!f)continue;t.scout=scoutStatus(s,f.p,f.c);t.preliminary=true;}b.targets=b.targets.filter(t=>t.scout);if(!b.targets.length){b.status="blocked";b.blocker="Targets unavailable";return;}b.status="ready";b.recommendation=b.targets[0].id;if(s.owner.delegate){b.status="approved";b.approved=b.recommendation;b.authority="delegated";}return;}
 for(const t of b.targets){const rec=s.owner.scouting?.[t.id];if(rec?.observations||rec?.due!=null)continue;const f=recruitmentLookup(s,t);if(!f||f.c===c&&!t.free)continue;
  const busy=new Set(Object.values(s.owner.scouting||{}).filter(x=>x.due!=null).map(x=>x.scoutId));
  if(Object.values(s.owner.scouting||{}).filter(x=>x.due!=null).length>=2)break;
  const scout=scoutNetwork(c).filter(x=>!busy.has(x.id)).sort((a,b)=>(b.quality+(b.region===f.c.country?8:0))-(a.quality+(a.region===f.c.country?8:0)))[0];if(scout)requestScout(s,t.id,scout.id,true);
 }
 if(now-b.created<2)return;
 if(b.targets.some(t=>!s.owner.scouting?.[t.id]?.observations)&&now-b.created<6)return;
 b.targets=b.targets.filter(t=>{const f=recruitmentLookup(s,t),q=f&&recruitmentQuote(s,t,f);if(!q?.available||q.asking>(s.owner.strategy?clubBudget(s).available:Math.max(0,c.finance.cash-Math.max(s.owner.reserve,reserveFor(c))))||q.wage>strategyWageRoom(s,c)||!s.owner.scouting?.[t.id]?.observations)return false;Object.assign(t,{fee:q.asking,wage:q.wage,annualCost:Math.round(q.asking/3+q.wage*52),scout:scoutStatus(s,f.p,f.c)});return true;});
 if(!b.targets.length){b.status="blocked";b.blocker="No scouted target remains affordable";departmentBlocker(s,"technical",b.blocker);logOwner(s,"Recruitment: "+b.blocker);return;}
 b.status="ready";b.recommendation=b.targets[0].id;departmentEvent(s,"technical","proposal",b.pos+" · "+b.targets[0].name);logOwner(s,"Recruitment proposal ready: "+b.targets[0].name+" ("+b.pos+").");
 if(s.owner.delegate){b.status="approved";b.approved=b.recommendation;b.authority="delegated";}
}
function prepareSecondaryRecruitment(s,primary){
 const d=recruitmentDesk(s),now=recruitmentClock(s);
 if(d.secondary?.policy!==(s.owner.recruitmentPolicy||"balanced")||d.secondary?.pos===primary.pos)d.secondary=null;
 if(d.secondary&&["ready","approved"].includes(d.secondary.status)&&now-d.secondary.created<14)return;
 if(d.secondaryNext>now&&!d.secondary)return;
 const saved=d.brief,next=d.next,archive=d.archive,exclude=d.excludePositions;
 d.brief=d.secondary||null;d.next=0;d.archive=[];d.excludePositions=[primary.pos];
 try{updateRecruitment(s,false);d.secondary=d.brief;d.secondaryNext=now+4;}finally{d.brief=saved;d.next=next;d.archive=archive;d.excludePositions=exclude;}
}
function recruitmentLookup(s,t){if(t.free){const p=(s.freeAgents||[]).find(p=>p.id===t.id);return p?{p,c:s.clubs[p.previousClub]||own(s)}:null;}return allPlayers(s).find(x=>x.p.id===t.id);}
function recruitmentQuote(s,t,f){if(!t.free)return quote(s,t.id,f);const c=own(s);return {available:playerInterest(f.p,f.c,c).ok,asking:0,wage:signingWage(f.p,c)};}
function setRecruitmentAuthority(s,delegate){live(s);s.owner.delegate=!!delegate;if(!delegate&&s.owner.loanDesk)for(const x of Object.values(s.owner.loanDesk.proposals))if(x.status==="approved"&&x.authority!=="owner")x.status="ready";const desk=recruitmentDesk(s);if(!delegate&&desk.secondary?.authority==="delegated"){desk.secondary.status="ready";delete desk.secondary.approved;delete desk.secondary.authority;}const b=desk.brief;if(b?.status==="approved"&&b.authority==="delegated"&&!delegate){b.status="ready";delete b.approved;delete b.authority;}if(b?.status==="ready"&&delegate){b.status="approved";b.approved=b.recommendation;b.authority="delegated";}return s.owner.delegate;}
function decideRecruitment(s,decision,id){live(s);if(s.owner.boardMandate)throw Error("Recruitment is delegated under the board agreement; review its perimeter instead.");const d=recruitmentDesk(s),b=d.brief;if(!b||!["ready","approved"].includes(b.status))throw Error("No active proposal");if(decision==="reject"){d.declined={ids:b.targets.map(t=>t.id),until:recruitmentClock(s)+8};b.status="rejected";d.next=recruitmentClock(s)+4;delete b.approved;delete b.authority;logOwner(s,"Recruitment proposal rejected; review in four weeks.");return;}if(!b.targets.some(t=>t.id===id))throw Error("Unknown candidate");b.status="approved";b.approved=id;b.authority="owner";logOwner(s,"Recruitment proposal approved.");}
function executeRecruitment(s,kind,moved,sales,result,b=recruitmentDesk(s)?.brief,negotiatedFee=null){if(b?.status!=="approved")return;const c=own(s),t=b.targets.find(x=>x.id===b.approved),f=t&&recruitmentLookup(s,t),q=f&&recruitmentQuote(s,t,f);
 const fee=negotiatedFee??q?.asking;
 const qualityCheck=()=>{if(!b.qualityOnly&&!b.opportunity)return true;if(!f||b.waiting)return false;return !!renewalOffer(s,c,b,f.p,recruitmentEvidence(s,t,f))?.eligible;};
 const board=!!b.board,boardAllowed=!board||(!b.monitor&&!!boardCurrent(s)&&s.owner.delegate&&!footballHold(s,b.pos)&&!!f&&!!q&&recruitmentEvidence(s,t,f).eligible&&qualityCheck()&&Number.isFinite(fee)&&fee>=0&&fee>=(q.minimum||0)&&boardWithin(s,fee,q.wage,true));
 if(!boardAllowed){b.status="blocked";b.blocker="Mandate, evidence or funding changed before registration";return;}
 if(!board&&b.authority==="delegated"&&sportingRecruitmentHold(s,b.pos)){b.status="blocked";b.blocker="Awaiting owner decision on sporting priority";return;}
 if(!t||!q?.available||(!board&&b.authority==="delegated"&&fitFor(c,f.p).gain<( ["youth","trading"].includes(s.owner.recruitmentPolicy)?-2:1)&&fitFor(c,f.p).depth>=FORMATION[f.p.pos]+2)||(!board&&b.authority==="delegated"&&!recruitmentAgePolicy(c,f.p,fitFor(c,f.p),s.owner.recruitmentPolicy||"balanced").allowed)||moved.has(t.id)||c.players.length>=34||q.asking>t.fee||q.wage>t.wage||c.finance.cash-fee<strategyReserve(s,c)||q.wage>strategyWageRoom(s,c)||!strategyCanSign(s,c,fee,q.wage)||!affordable(c,fee,q.wage)){b.status="blocked";b.blocker="Approved terms no longer available";departmentBlocker(s,"technical",b.blocker);logOwner(s,"Recruitment: "+b.blocker);return;}
 const replacement=board&&(b.qualityOnly||b.opportunity)?renewalOffer(s,c,b,f.p,recruitmentEvidence(s,t,f)):null;
 const tr=t.free?joinFreeAgent(s,c,f.p):move(s,f.p,f.c,c,fee,kind);
 if(replacement?.eligible){const d=recruitmentDesk(s),records=d.renewalMoves||(d.renewalMoves=[]);records.unshift({year:s.year,week:s.week,pos:b.pos,incoming:tr.id,name:tr.player,replaces:replacement.replaces,replacedName:replacement.name,fee:tr.fee,wage:tr.wage,status:"signed; review squad exit",reason:replacement.reason});d.renewalMoves=records.slice(0,40);}
 result.push(tr);moved.add(t.id);if(!t.free)sales[tr.from]=(sales[tr.from]||0)+1;b.status="signed";b.transfer=tr;departmentEvent(s,"technical","signed",t.name+" · "+t.pos,fee);logOwner(s,"Recruitment signed "+t.name+".");
}
// Outgoing decisions use the same department authority and are recorded as
// explicit window actions. AI clubs cannot silently buy the owner's players.
function recruitmentSales(s,kind,moved,sales,result){
 const c=own(s),d=recruitmentDesk(s),targets={GK:3,DF:7,MF:7,FW:5};
 const risk=careerAlerts(s,c).find(({p,q})=>p.contractEnd<=s.year+1&&!q.willing&&saleAllowed(c,p));
 const planned=contractPlan(s).entries.find(x=>x.decision==="release"&&saleAllowed(c,c.players.find(p=>p.id===x.id)));
 const surplus=c.players.filter(p=>saleAllowed(c,p)&&c.players.filter(q=>q.pos===p.pos).length>(targets[p.pos]||1)&&c.players.filter(q=>q.pos===p.pos&&q.rating>p.rating).length>=(FORMATION[p.pos]||1)).sort((a,b)=>b.wage-a.wage||a.rating-b.rating);
 const pressure=c.players.length>=27||strategyWageRoom(s,c)<=0||budget(s)<(lowTier(c)?1500:50000);
 const trading=s.owner.strategy?.key==="talent"||s.owner.strategy?.key==="sustainable";const profitable=trading?surplus.find(p=>age(p)>=23&&p.acquisitionFee!=null&&p.value>p.acquisitionFee*1.35):null;
 const p=risk?.p||(s.owner.delegate&&planned?c.players.find(p=>p.id===planned.id):null)||(pressure?surplus[0]:profitable);
 if(!p){delete d.outgoing;return;}
 const offer=saleOffers(s,p.id).find(x=>!moved.has(p.id)&&(!profitable||p!==profitable||x.fee>p.acquisitionFee*1.35));if(!offer)return;
 const action={id:p.id,name:p.name,kind:"sale",fee:offer.fee,buyer:offer.club,reason:risk?"Contract flight risk":profitable===p?"Realize value on surplus player":"Surplus / financial capacity",status:"ready"};
 d.outgoing=action;
 if(boardProtected(s,c,p)||footballKeep(s,p)){action.status="blocked";action.reason="Agreed football plan prevents sale";return;}
 if(!s.owner.delegate)return;
 const tr=move(s,p,c,s.clubs[offer.club],offer.fee,kind);result.push(tr);moved.add(p.id);sales[c.id]=(sales[c.id]||0)+1;action.status="sold";action.transfer=tr;departmentEvent(s,"technical","sold",p.name,offer.fee);logOwner(s,"Recruitment sold "+p.name+": "+action.reason);
}
function processRecruitmentWindow(s,kind,moved,sales,result){
 if(s.owner?.boardMandate)return boardWindow(s,kind,moved,sales,result);
 const d=recruitmentDesk(s),c=own(s);
 financeWindow(s,kind,moved,sales,result);
 recruitmentSales(s,kind,moved,sales,result);
 // Existing approvals are executed once; never bypass a rejected or failed proposal.
 if(d.brief&&d.brief.policyVersion!==2&&d.brief.authority!=="owner"&&["ready","approved","scouting"].includes(d.brief.status)){d.brief.status="expired";d.next=0;}
 const initial=d.brief,priorities=[],signed=[],completed=[];
 // Honour existing approvals first, then let delegated staff review other needs
 // with a labelled desk assessment using the same policy and budget checks.
 const run=()=>{const before=result.length;executeRecruitment(s,kind,moved,sales,result);if(result.length>before){signed.push(result[result.length-1]);completed.push(d.brief);priorities.push(d.brief.pos);return true;}return false;};
 if(initial?.status==="approved"){if(initial.authority==="delegated"&&!s.owner.delegate)setRecruitmentAuthority(s,false);else run();}
 else if(s.owner.delegate&&initial?.status==="ready"){setRecruitmentAuthority(s,true);run();}
 else if(!initial||initial.status==="expired"){d.next=0;updateRecruitment(s,true);if(s.owner.delegate)run();}
 if(s.owner.delegate&&initial?.status!=="rejected"){
  const secondary=d.secondary;delete d.secondary;
  if(secondary&&secondary.policy===(s.owner.recruitmentPolicy||"balanced")&&!priorities.includes(secondary.pos)&&["approved","ready"].includes(secondary.status)){if(d.brief)d.archive.unshift(d.brief);d.brief=secondary;setRecruitmentAuthority(s,true);run();}
  while(c.players.length<34){
   if(c.players.length>=34||strategyWageRoom(s,c)<=0)break;
   if(d.brief?.status==="scouting"){updateRecruitment(s,true);}
   else {d.excludePositions=[];if(d.brief&&["ready","approved"].includes(d.brief.status))break;d.next=0;updateRecruitment(s,true);}
   if(d.brief?.status!=="approved"||!run())break;
  }
 }
 delete d.excludePositions;
 if(completed.length&&d.brief?.status!=="signed"){const failed=d.brief;d.archive.unshift(failed);d.brief=completed[completed.length-1];d.archive=d.archive.filter(x=>x!==d.brief).slice(0,12);}
 if(!s.owner.delegate&&(!d.brief||["signed","blocked","expired"].includes(d.brief.status)))updateRecruitment(s,false);
 const brief=d.brief;
 return {year:s.year,week:s.week,window:kind,buys:0,sales:0,spent:0,received:0,examined:completed.reduce((n,b)=>n+b.targets.length,0)||(brief?.targets?.length||0),priorities:priorities.length?priorities:[brief?.pos].filter(Boolean),reason:signed.length?signed.length+" approved recruitment proposals completed":brief?.blocker|| (brief?.status==="scouting"?"Scouting in progress; no unapproved signing":brief?.status==="ready"?"Awaiting owner approval":brief?.status==="rejected"?"Proposal rejected":"No approved recruitment proposal")};
}
function transferWindow(s,kind,stage=0){
 if(kind!=="summer"&&kind!=="winter")throw Error("Invalid transfer window");
 if(s.phase!==kind)throw Error("Wrong phase for transfer window");
 const market=stage?(s.summerMarket||(s.summerMarket={moved:[],sales:{},buys:{}})):null;
 const moved=new Set(market?.moved||[]),sales=market?.sales||{},buys=market?.buys||{},result=[];
 if(s.owner&&!s.owner.ended){departmentPlan(s);if(!stage||boardCurrent(s))executeLoans(s,moved);}
 const ownerReport=s.owner&&!s.owner.ended&&(!stage||boardCurrent(s))?processRecruitmentWindow(s,kind,moved,sales,result):null;
 const order=shuffle(s,Object.values(s.clubs));
 if(s.freeAgents?.length)for(const buyer of order){
  if(buyer.reserve||buyer.players.length>=26||s.owner?.club===buyer.id||wageRoom(buyer)<=0)continue;
  const need=squadNeeds(buyer)[0],level=strength(buyer);
  const candidates=s.freeAgents.filter(p=>p.pos===need.pos&&age(p)<=37&&p.rating>=need.weak&&p.rating>=level-8&&p.rating<=level+12&&playerInterest(p,s.clubs[p.previousClub]||buyer,buyer).ok&&affordable(buyer,0,signingWage(p,buyer)));
  candidates.sort((a,b)=>b.rating-a.rating||a.id.localeCompare(b.id));
  if(candidates.length){const t=joinFreeAgent(s,buyer,candidates[0]);result.push(t);moved.add(t.id);}
 }
 for(let pass=0;pass<(stage?1:kind==="summer"?3:2);pass++){
  for(const buyer of order){
   if(s.owner?.club===buyer.id)continue;
   const budget=buyer.finance.cash-reserveFor(buyer);
   if(budget<(lowTier(buyer)?500:25000)||buyer.players.length>=34||(pass>0&&rand(s)>.62))continue;
   const need=squadNeeds(buyer)[0],buyerStrength=strength(buyer),buyerPayroll=payroll(buyer);if(!need)continue;
   const candidates=[];
   const pool=Object.values(s.clubs).filter(x=>lowTier(buyer)?x.country===buyer.country&&Math.abs(x.tier-buyer.tier)<=2:!lowTier(x)||x.tier<=6);
   for(const seller of shuffle(s,pool).slice(0,lowTier(buyer)?90:180)){
    if(seller===buyer||s.owner?.club===seller.id||seller.players.length<=19||(sales[seller.id]||0)>=4)continue;
    const group=seller.players.filter(p=>p.pos===need.pos);
    if(group.length<=MIN[need.pos])continue;
    const ranked=group.slice().sort((a,b)=>b.rating-a.rating);
    for(const p of group){
     if(moved.has(p.id)||p.stint==="loan_in"||age(p)>33||age(p)<18)continue;
     const starter=ranked.indexOf(p)<FORMATION[need.pos],up=p.rating-need.weak;
     if(up<1&&need.depth>=FORMATION[need.pos]+2)continue;
     if(p.rating<buyerStrength-13)continue;
     if(p.rating>buyerStrength+12&&buyer.tier>=2)continue;
     const fee=Math.max(lowTier(seller)?500:1000,cash(p.value*(starter?1.38:.88)*(seller.finance.cash<0?.85:1)*(p.contractEnd<=s.year+1?.75:1)));
     if(fee>budget||buyerPayroll*52+signingWage(p,buyer)*52>buyer.finance.revenue*.78)continue;
     if(starter&&seller.rating>buyer.rating+6&&seller.finance.cash>0)continue;
     if(!playerInterest(p,seller,buyer).ok)continue;
     const fit=up*1.6+(need.depth<FORMATION[need.pos]+1?9:0)+(seller.country===buyer.country?2:0)+(25-age(p))*.14+careerFit(p,seller,buyer)+recruitmentFit(buyer,p)-(fee/Math.max(budget,1))*5+rand(s)*2;
     candidates.push({p,seller,fee,fit});
    }
   }
   candidates.sort((a,b)=>b.fit-a.fit);
   if(!candidates.length)continue;
   const x=pick(s,candidates.slice(0,Math.min(4,candidates.length)));
   result.push(move(s,x.p,x.seller,buyer,x.fee,kind));moved.add(x.p.id);sales[x.seller.id]=(sales[x.seller.id]||0)+1;buys[buyer.id]=(buys[buyer.id]||0)+1;
  }
 }
 if(!stage||stage===SUMMER_ROUNDS)managerWindow(s,kind);
 if(market)market.moved=[...moved];
 if(ownerReport){
  const id=s.owner.club,incoming=result.filter(x=>x.to===id),outgoing=result.filter(x=>x.from===id&&!x.free);
  ownerReport.buys=incoming.length;ownerReport.sales=outgoing.length;ownerReport.spent=incoming.reduce((n,x)=>n+x.fee,0);ownerReport.received=outgoing.reduce((n,x)=>n+x.fee,0);
  ownerReport.transfers=incoming.concat(outgoing).map(x=>({...x}));s.owner.recruitment=ownerReport;
  logOwner(s,(kind==="summer"?"Summer":"January")+" recruitment: "+incoming.length+" signed, "+outgoing.length+" sold. "+ownerReport.reason);
 }
 s.lastWindow={year:s.year,window:kind,count:result.length,fees:result.reduce((a,x)=>a+x.fee,0)};
 s.transferLog=s.transferLog.filter((t,i)=>i<2400||s.owner&&(t.to===s.owner.club||t.from===s.owner.club&&!t.free));return result;
}
function eligiblePromotion(c){
 // Reserve teams may not play in the same division as their first team.
 return !c.reserve&&!/^Jong\s/i.test(c.name)&&!/(?:\bB\b|\bII\b|reserve|reserves|U23|U-23|Next Gen|Castilla)\s*(?:FC|CF|F\.C\.|C\.F\.)?$/i.test(c.name||c.id);
}
function playoffTie(s,a,b,league,two=true){
 const one=match(s,b,a,league,true);let ag=one.ag,bg=one.hg;
 if(two){const twoR=match(s,a,b,league,true);ag+=twoR.hg;bg+=twoR.ag;}
 if(ag===bg){const pa=sideStrength(club(s,a),lineup(club(s,a))),pb=sideStrength(club(s,b),lineup(club(s,b)));return rand(s)<1/(1+Math.exp((pb-pa)/12))?a:b;}
 return ag>bg?a:b;
}
function exchange(s,top,lower,down,up){
 if(down.length!==up.length||new Set(down).size!==down.length||new Set(up).size!==up.length)throw Error("Invalid promotion exchange");
 top.clubs=top.clubs.filter(x=>!down.includes(x)).concat(up);lower.clubs=lower.clubs.filter(x=>!up.includes(x)).concat(down);
 for(const id of up){const c=club(s,id);c.league=top.id;c.tier=1;c.finance.cash+=2000000;}
 for(const id of down){const c=club(s,id);c.league=lower.id;c.tier=2;}
 return {country:top.country,promoted:up,relegated:down};
}
function movement(s){
 const out=[];
 for(const country of new Set(Object.values(s.leagues).map(l=>l.country))){
  const top=Object.values(s.leagues).find(l=>l.country===country&&l.tier===1),low=Object.values(s.leagues).find(l=>l.country===country&&l.tier===2);
  if(!top||!low||country==="ENG"||country==="NLD")continue;
  const t=sortedTable(s,top.id),b=sortedTable(s,low.id).filter(r=>eligiblePromotion(club(s,r.id)));
  const up=b.slice(0,2).map(x=>x.id),down=t.slice(-2).map(x=>x.id);
  if(country==="DEU"){
   const danger=t[t.length-3].id,challenger=b[2].id,w=playoffTie(s,danger,challenger,top.id);
   if(w===challenger){down.push(danger);up.push(challenger);}
  }else if(country==="FRA"){
   const p4=playoffTie(s,b[3].id,b[4].id,low.id,false),p3=playoffTie(s,b[2].id,p4,low.id,false),danger=t[t.length-3].id;
   if(playoffTie(s,danger,p3,top.id)===p3){down.push(danger);up.push(p3);}
  }else if(country==="ITA"){
   // Simplified 3–8 promotion bracket; special real-world points-gap rules are not modelled.
   const a=playoffTie(s,b[4].id,b[7].id,low.id,false),z=playoffTie(s,b[5].id,b[6].id,low.id,false);
   const x=playoffTie(s,b[2].id,z,low.id),y=playoffTie(s,b[3].id,a,low.id);
   up.push(playoffTie(s,x,y,low.id));down.push(t[t.length-3].id);
  }else{
   const x=playoffTie(s,b[2].id,b[5].id,low.id),y=playoffTie(s,b[3].id,b[4].id,low.id);
   up.push(playoffTie(s,x,y,low.id,country!=="ENG"));down.push(t[t.length-3].id);
  }
  out.push({country:top.country,promoted:up,relegated:down});
 }
 // Promotion boundaries are evaluated on immutable final tables before any movement.
 // Regional placement matches league regions as a transparent approximation to FA lateral allocations.
 const regions={N:0,NE:1,NW:2,M:3,E:4,S:5,SE:6,SW:7,UK:3,NL:3};
 function distance(a,b){if(a===b)return 0;const g=[["N","NE","NW"],["M","E"],["S","SE","SW"]];const i=g.findIndex(x=>x.includes(a)),j=g.findIndex(x=>x.includes(b));return i<0||j<0?2:Math.abs(i-j)*3+1+Math.abs((regions[a]??3)-(regions[b]??3))*.1;}
 const byTier=(country,t)=>Object.values(s.leagues).filter(l=>l.country===country&&l.tier===t);
 function playoff(l,rows,start,count=4){const x=rows.slice(start,start+count);if(x.length<4)return x[0]?.id;const a=playoffTie(s,x[0].id,x[3].id,l.id,false),b=playoffTie(s,x[1].id,x[2].id,l.id,false);return playoffTie(s,a,b,l.id,false);}
 for(const country of ["ENG","NLD"]){
  const maxTier=Math.max(0,...Object.values(s.leagues).filter(l=>l.country===country).map(l=>l.tier));
  for(let tier=1;tier<maxTier;tier++){
   const upper=byTier(country,tier),lower=byTier(country,tier+1);if(!upper.length||!lower.length)continue;
   const winners=[];
   for(const l of lower){
    const rows=sortedTable(s,l.id).filter(r=>eligiblePromotion(club(s,r.id)));
    let direct=1,play=1;
    if(country==="NLD"){direct=2;play=0;}
    else if(tier===1||tier===2)direct=2;
    else if(tier===3)direct=3;
    for(const r of rows.slice(0,direct))winners.push({id:r.id,from:l.id,region:l.region||"UK"});
    if(play&&rows.length>direct){const w=playoff(l,rows,direct);if(w)winners.push({id:w,from:l.id,region:l.region||"UK"});}
   }
   if(country==="NLD"){
    const top=upper[0],low=lower[0],t=sortedTable(s,top.id),b=sortedTable(s,low.id).filter(r=>eligiblePromotion(club(s,r.id)));
    if(b.length>=6&&t.length>=3){const ch=playoff(low,b,2),danger=t[t.length-3].id;if(ch&&playoffTie(s,danger,ch,top.id)===ch)winners.push({id:ch,from:low.id,region:"NL"});}
   }
   const losers=[];
   const quota=Math.floor(winners.length/upper.length),extra=winners.length%upper.length;
   const priority=upper.slice().sort((a,b)=>{const ar=sortedTable(s,a.id).slice(-(quota+1))[0],br=sortedTable(s,b.id).slice(-(quota+1))[0];return ar.pts/Math.max(1,ar.p)-br.pts/Math.max(1,br.p)||a.id.localeCompare(b.id);});
   for(const l of upper){const n=quota+(priority.slice(0,extra).includes(l)?1:0);if(n)for(const r of sortedTable(s,l.id).slice(-n))losers.push({id:r.id,from:l.id,region:club(s,r.id).region||l.region||"UK"});}
   if(losers.length!==winners.length)throw Error("Unbalanced promotion boundary "+country+" "+tier);
   const vacancies=losers.slice(),lowerVacancies=winners.slice(),moves=[];
   function takeBest(pool,region){pool.sort((a,b)=>distance(region,a.region)-distance(region,b.region)||a.from.localeCompare(b.from)||a.id.localeCompare(b.id));return pool.shift();}
   for(const w of winners){const v=takeBest(vacancies,club(s,w.id).region||w.region);moves.push({id:w.id,from:w.from,to:v.from});}
   for(const l of losers){const v=takeBest(lowerVacancies,l.region);moves.push({id:l.id,from:l.from,to:v.from});}
   out.push({country,tier,promoted:winners.map(x=>x.id),relegated:losers.map(x=>x.id),moves});
  }
 }
 return out;
}
function leaderboard(s,league){
 return allPlayers(s).filter(({p})=>p.season[league]?.apps).map(({p,c})=>({id:p.id,name:p.name,club:c.id,goals:p.season[league].goals,assists:p.season[league].assists,apps:p.season[league].apps})).sort((a,b)=>b.goals-a.goals||b.assists-a.assists||a.name.localeCompare(b.name));
}
function finish(s){
 const leagues=Object.values(s.leagues).map(l=>({id:l.id,name:l.name,country:l.country,tier:l.tier,table:copy(sortedTable(s,l.id)),top:leaderboard(s,l.id).slice(0,5)}));
 const movements=movement(s);
 settleSupporters(s,leagues,movements);
 const brief=r=>({week:r.week,h:r.h,a:r.a,hg:r.hg,ag:r.ag,stage:r.stage,leg:r.leg,winner:r.winner,aggregate:r.aggregate,penalties:r.penalties});
 const europe=s.europe?{year:s.year,associationPoints:s.europe.associationPoints,competitions:Object.fromEntries(Object.values(s.europe.competitions).map(e=>[e.id,{name:e.name,ids:e.ids,champion:e.champion,table:sortedTable(s,e.id),results:e.results.map(brief),knockout:e.knockout.map(brief)}]))}:null;
 const international=t=>t?{year:t.year,type:t.type,target:t.target,groups:t.groups,table:t.table,champion:t.champion,results:t.results.map(brief),knockout:(t.knockout||[]).map(brief)}:null;
 s.history.unshift({year:s.year,leagues,movements,transfers:s.seasonTransfers,playoffs:copy(s.playoffResults),europe:copy(europe),international:copy(international(s.international)),qualifiers:copy(international(s.qualifiers)),cups:copy(s.cups||{})});
 if(s.owner){const c=own(s),g=growth(s),rank=sortedTable(s,c.league).findIndex(x=>x.id===c.id)+1;s.owner.seasons=s.owner.seasons||[];s.owner.seasons.unshift({year:s.year,rank,league:c.league,cash:c.finance.cash,value:g.value,supporters:g.supporters,attendance:g.attendance,occupancy:g.occupancy,seasonTickets:g.seasonTickets,gateIncome:g.gateIncome,strength:strength(c),income:c.finance.income,expenses:c.finance.expenses});logOwner(s,"Season finished: #"+rank+" in "+s.leagues[c.league].name+"; cash €"+c.finance.cash.toLocaleString("en-GB"));seasonVerdict(s,rank);reviewClubStrategy(s);annualDepartmentReport(s,true);}
 s.history=s.history.slice(0,30);s.phase="complete";
}
function youth(s,c,pos){
 const id="generated:"+s.year+":"+(++s.nextYouth),r=clamp(Math.round(Math.min(strength(c)-14,reputation(c)+6)+rand(s)*9),30,76);
 const p={id,name:"Academy prospect "+s.year+"-"+s.nextYouth,age:17+Math.floor(rand(s)*3),birth:null,pos,nation:c.country,number:null,real:false,rating:r,value:0,wage:500,contractEnd:s.year+3,appsReal:0,capsReal:0,source:null,stint:"generated",joined:s.year,careerSim:{apps:0,goals:0},season:{},clubSeason:{},fitness:100,injury:0,ban:0,cards:0};
 playerProfile(p,c);
 // Rare high-ceiling academy prospects; reputation influences access, not a guarantee.
 const talent=hash01(id+":academy-ceiling"),quality=clamp((reputation(c)-35)/55,0,1);
 if(talent<.002+.035*quality*quality){
  p.potential=Math.max(p.potential,90+Math.floor(hash01(id+":academy-peak")*10));
  const old=p.rating;p.rating=Math.min(p.potential,Math.max(old,Math.round(58+quality*13+hash01(id+":academy-ready")*8)));developSkills(p,old);
 }
 p.academyClub=c.academyProgramme?null:c.id;p.wage=marketWage(p,c);p.value=modelValue(p,c);p.peakReputation=p.rating;return p;
}
// A local development league uses the same event match function and player objects.
// Youth registrations are kept outside the senior market until graduation.
const ACADEMY_POS=["GK","GK","DF","DF","DF","DF","DF","DF","MF","MF","MF","MF","MF","MF","FW","FW","FW","FW"];
const ACADEMY_FOCUS={balanced:["passing","defending","finishing","stamina"],technical:["passing","dribbling","finishing"],physical:["pace","physical","stamina"]};
function academyPlayer(s,c,pos,years){
 const p=youth(s,c,pos);p.age=years;p.wage=0;p.contractEnd=null;p.stint="youth_registration";p.academyClub=c.id;
 p.rating=clamp(Math.round(strength(c)-18+hash01(p.id+":entry")*12),22,72);
 p.skills=Object.fromEntries(skillNames.map((k,j)=>[k,clamp(p.rating+skillOffsets[pos][j]+Math.round((hash01(p.id+":"+k+":entry")-.5)*16),1,99)]));
 p.potential=p.rating; // legacy compatibility only; not read by independent training
 p.independentDevelopment=true;p.academyHistory=[];p.youthSeason={};p.learningCarry={};p.careerSim={apps:0,goals:0};return p;
}
function academyCoach(c,role,paid=false){
 const id="academy-staff:"+c.id+":"+role;return staffIdentity({id,real:false,quality:clamp(Math.round((c.staff.assistant||40)+(hash01(id)-.5)*18+(paid?12:0)),25,90),hours:paid?6:6,wage:paid?Math.max(25,Math.round(c.finance.revenue*.025/52)):0,role,style:hash01(id+":style")<.5?"youth":"balanced"},c,role);
}
function academyCost(c){const a=c.academyProgramme;return a?75+(a.specialist?30+a.specialist.wage:0):0;}
function academyFixtures(s,ids){const rng={rng:Math.floor(hash01(s.owner.club+":academy:"+s.year)*4294967295)};return Array.from({length:3},()=>fixtures(rng,ids)).flat();}
function initAcademy(s){
 if(s.academyLeague||!s.owner)return;
 const c=own(s),peers=Object.values(s.clubs).filter(x=>x.id!==c.id&&!x.reserve&&x.country===c.country&&Math.abs(x.tier-c.tier)<=1).sort((a,b)=>Number(b.league===c.league)-Number(a.league===c.league)||Math.abs(a.tier-c.tier)-Math.abs(b.tier-c.tier)||a.id.localeCompare(b.id)).slice(0,3);
 if(peers.length<1)return;
 const ids=[c.id,...peers.map(x=>x.id)];
 for(const id of ids){const x=s.clubs[id];x.academyProgramme={players:ACADEMY_POS.map((pos,j)=>academyPlayer(s,x,pos,16+(j%2))),coach:academyCoach(x,"Lead youth coach"),specialist:null,focus:"balanced",sessions:0,paid:0,events:[],lastTraining:[],follows:[]};}
 s.academyLeague={ids,year:s.year,round:0,fixtures:academyFixtures(s,ids),table:Object.fromEntries(ids.map(id=>[id,tableRow(id)])),results:[]};
 logOwner(s,"A local U18 development programme is operating with a volunteer coach and rented training time. Budget allowance: €75 per week.");
}
function academyEvent(s,c,key,title,detail,player=null,evidence={}){
 const a=c.academyProgramme;const last=a.events.find(x=>x.key===key&&x.player===player);
 if(last&&last.year===s.year&&last.week===s.week&&last.detail===detail)return;
 a.events.unshift({id:c.id+":"+s.year+":"+s.week+":"+key+":"+String(player||"club"),key,title,detail,player,year:s.year,week:s.week,evidence});
 a.events=a.events.slice(0,100);
}
function academyPolicy(s,focus){
 live(s);if(s.phase==="complete")throw Error("Season finished");if(!Object.hasOwn(ACADEMY_FOCUS,focus))throw Error("Unknown curriculum");initAcademy(s);
 const c=own(s),a=c.academyProgramme;if(!a)throw Error("No regional programme");if(a.focus===focus)return;
 a.focus=focus;academyEvent(s,c,"curriculum","Curriculum adjusted","The youth coach will allocate future sessions to "+focus+" development.",null,{focus});logOwner(s,"Youth programme: "+focus+" curriculum.");
}
function academySpecialist(s){
 live(s);if(s.phase==="complete")throw Error("Season finished");initAcademy(s);const c=own(s),a=c.academyProgramme;if(!a||a.specialist)throw Error("Specialist unavailable");
 const candidate=academyCoach(c,"Individual development coach",true),additional=30+candidate.wage;
 if(clubBudget(s).available<additional*Math.max(1,WEEKS-s.week))throw Error("Finance cannot cover additional coaching and pitch hire this season");
 a.specialist=candidate;academyEvent(s,c,"staff","Individual coaching expanded",candidate.name+" joins for six hours a week; one additional individual session is funded.",null,{additional});logOwner(s,"Academy specialist appointed: "+candidate.name+".");
}
function independentPractice(p,focus,quality,hours,year,week){
 if(p.injury>0||hours<=0)return [];
 const changes=[];p.learningCarry=p.learningCarry||{};p.independentDevelopment=true;
 for(const k of focus){
  const ability=p.skills[k]??p.rating,learn=.65+hash01(p.id+":"+k+":response")*.8,room=Math.max(.1,1-ability/110);
  const delta=hours*.085*learn*room*(.6+quality/100)*(.75+hash01(p.id+":"+k+":"+year+":"+week)*.5);
  const progress=(p.learningCarry[k]||0)+delta,whole=Math.floor(progress);p.learningCarry[k]=progress-whole;
  if(whole&&ability<99){p.skills[k]=Math.min(99,ability+whole);changes.push({skill:k,change:p.skills[k]-ability});}
 }
 // Derive selection rating from role-relevant skills; no fixed ceiling.
 const weights={GK:["goalkeeping","passing","physical"],DF:["defending","physical","pace"],MF:["passing","dribbling","stamina"],FW:["finishing","pace","dribbling"]};
 const keys=weights[p.pos]||skillNames;
 if(p.developmentAnchor==null)p.developmentAnchor=p.rating-mean(keys.map(k=>p.skills[k]-(changes.find(x=>x.skill===k)?.change||0)));
 p.rating=clamp(Math.round(mean(keys.map(k=>p.skills[k]))+p.developmentAnchor),22,99);p.potential=Math.max(p.potential||0,p.rating);return changes;
}
function academySide(c){
 const a=c.academyProgramme;return {...c,id:c.id+":U18",league:"LOCAL-U18",players:a.players,coach:a.coach,staff:{assistant:a.coach.quality,medical:c.staff.medical,recruitment:c.staff.recruitment},form:[],pathwaySelection:null,developmentTrial:null,commissionerYouth:null,commissionerForeign:null};
}
function academyIntelligence(s,c){
 const a=c.academyProgramme;
 const check=(p,key,condition,title,detail,evidence)=>{
  p.storyFlags=p.storyFlags||{};const k=s.year+":"+key,old=p.storyFlags[k]||false;
  if(condition&&!old)academyEvent(s,c,key,title,detail,p.id,evidence);
  p.storyFlags[k]=condition;
 };
 for(const p of a.players){
  const d=p.clubSeason[c.id+":U18"]||{},min=d.observedMinutes||0;
  const goals=d.goals||0,passes=d.passes||0,accuracy=passes?Math.round((d.completedPasses||0)/passes*100):0;
  check(p,"passing-pattern",min>=270&&passes>=80&&accuracy>=75&&p.pos==="MF","Midfielder's passing stands out",p.name+" has completed "+accuracy+"% of "+passes+" passes over "+min+" observed minutes. The coach will monitor whether this persists against stronger opposition.",{minutes:min,passes,accuracy});
  check(p,"scoring-pattern",min>=270&&goals>=4&&goals*90/min>=.65,"Consistent goalscoring",p.name+" has scored "+goals+" goals in "+min+" minutes. The coach will assess whether the output persists.",{minutes:min,goals});
  const played=s.academyLeague.table[c.id].p;
  check(p,"youth-exposure",played>=4&&min<played*90*.2&&p.injury<=0,"Limited youth match exposure",p.name+" has "+min+" minutes across "+played+" team fixtures. Competition for places warrants review.",{minutes:min,teamFixtures:played});
 }
}
// Redistribute group coaching attention without adding hours or touching match selection.
function youthLoad(a,pos){
 const group=a.priority;
 if(!group||group.left<=0)return 1;
 const count=a.players.filter(p=>p.pos===group.pos).length,rest=a.players.length-count;
 if(!count||!rest)return 1;
 const extra=Math.min(.5,.25*rest/count);
 return pos===group.pos?1+extra:1-extra*count/rest;
}
function academyWeek(s){
 const l=s.academyLeague;if(!l||l.year!==s.year)return;
 const round=l.fixtures[l.round],matchWeek=!!round&&s.week>=2+l.round*Math.max(1,Math.floor((WEEKS-4)/Math.max(1,l.fixtures.length)));
 for(const id of l.ids){
  const c=s.clubs[id],a=c.academyProgramme;
  const focus=ACADEMY_FOCUS[a.focus];a.lastTraining=[];const plays=matchWeek&&round.some(pair=>pair.includes(id));a.work={teamHours:3,matchHours:plays?2:0,planningHours:1,individualHours:a.specialist?1.5:0};
  // 6 volunteer hours: two 90-minute sessions, prep and one match allocation.
  // Additional paid specialist provides a further 90-minute session.
  for(const p of a.players){p.fitness=Math.min(100,p.fitness+16);if(p.injury>0)p.injury--;const fit=p.injury<=0;
   if(!fit)continue;
   const individual=(p.pos==="GK"?["goalkeeping"]:p.pos==="DF"?["defending"]:p.pos==="MF"?["passing"]:["finishing"]);
   const efficiency=1+facility(c,"academy")*.05;
   const changes=independentPractice(p,[...new Set([...focus,...individual])],a.coach.quality,3*youthLoad(a,p.pos)*efficiency/Math.max(1,focus.length),s.year,s.week);
   if(a.specialist)changes.push(...independentPractice(p,individual,a.specialist.quality,1.5*efficiency,s.year,s.week));
   a.lastTraining.push({id:p.id,hours:3+(a.specialist?1.5:0),focus:[...new Set([...focus,...individual])],changes});
   if(s.week%4===0){p.academyHistory.unshift({year:s.year,week:s.week,type:"training",hours:3+(a.specialist?1.5:0),focus:[...new Set([...focus,...individual])]});p.academyHistory=p.academyHistory.slice(0,60);}
  }
  if(a.priority?.left>0){
   const b=a.priority;b.left--;
   if(!b.left){
    a.intakePriority=b.pos;
    b.results=a.players.filter(p=>p.pos===b.pos).map(p=>({name:p.name,delta:p.rating-b.ratings[p.id]}));
    academyEvent(s,c,"training-review","Eight-week review · "+b.pos,b.results.map(x=>x.name+" "+(x.delta>=0?"+":"")+x.delta).join(" · "));
   }
  }
  a.sessions+=2+(a.specialist?1:0);
  const charge=academyCost(c);c.finance.cash-=charge;c.finance.expenses+=charge;a.paid+=charge;
 }
 if(!matchWeek)return;
 for(const [hId,aId] of round){
  const hc=s.clubs[hId],ac=s.clubs[aId],h=academySide(hc),a=academySide(ac);
  // Independent random stream avoids altering unrelated senior match results.
  const ctx={rng:Math.floor(hash01(s.seed+":"+s.year+":"+s.week+":"+hId+":"+aId+":youth")*4294967295),week:s.week};
  const r=match(ctx,h.id,a.id,"LOCAL-U18",true,false,false,{home:h,away:a});
  const result={...r,h:hId,a:aId,year:s.year};l.results.push(result);
  const H=l.table[hId],A=l.table[aId];H.p++;A.p++;H.gf+=r.hg;H.ga+=r.ag;A.gf+=r.ag;A.ga+=r.hg;
  if(r.hg>r.ag){H.w++;A.l++;H.pts+=3;}else if(r.hg<r.ag){A.w++;H.l++;A.pts+=3;}else{H.d++;A.d++;H.pts++;A.pts++;}
  for(const [club,side,other] of [[hc,r.matchStats.home,ac],[ac,r.matchStats.away,hc]]){
   const prog=club.academyProgramme;
   for(const rec of side.players||[]){
    const p=prog.players.find(x=>x.id===rec.id);if(!p||!rec.minutes)continue;
    const key=p.pos==="GK"?"goalkeeping":p.pos==="DF"?"defending":p.pos==="MF"?"passing":"finishing";
    independentPractice(p,[key],prog.coach.quality,rec.minutes/60,s.year,s.week);
    p.academyHistory.unshift({type:"match",year:s.year,week:s.week,opponent:other.name,minutes:rec.minutes,goals:r.goals.filter(g=>g.id===p.id).length,score:r.hg+"–"+r.ag});p.academyHistory=p.academyHistory.slice(0,60);
    const d=p.clubSeason[club.id+":U18"]||{};
    if((d.observedMinutes||0)>=180&&r.goals.filter(g=>g.id===p.id).length>=2)academyEvent(s,club,"scoring","Two goals in a youth fixture",p.name+" scored "+r.goals.filter(g=>g.id===p.id).length+" against "+other.name+". Coach will continue assessing his performances.",p.id,{opponent:other.id,minutes:rec.minutes,goals:r.goals.filter(g=>g.id===p.id).length});
   }
   const ownGoals=r.goals.filter(g=>g.club===club.id+":U18");
   academyEvent(s,club,"fixture","U18 match report",hc.name+" "+r.hg+"–"+r.ag+" "+ac.name+" · "+(ownGoals.map(g=>g.player).join(", ")||"No goals scored"),null,{h:hId,a:aId,hg:r.hg,ag:r.ag});
  }
  academyIntelligence(s,hc);academyIntelligence(s,ac);
 }
 l.round++;
}
function academyRollover(s){
 const l=s.academyLeague;if(!l)return;
 for(const id of l.ids){
  const c=s.clubs[id],a=c.academyProgramme;const departing=[];
  for(const p of a.players){p.age++;if(p.age>=18)departing.push(p);}
  // Closest to first-team standard first within the prioritised line. Keep wage and readiness tests.
  if(a.intakePriority)departing.sort((x,y)=>Number(y.pos===a.intakePriority)-Number(x.pos===a.intakePriority)||(x.pos===a.intakePriority?y.rating-x.rating:0));
  if(a.lastIntake)a.intakeHistory=[a.lastIntake,...(a.intakeHistory||[])].slice(0,9);
  a.lastIntake={year:s.year,decisions:[],priority:a.intakePriority||null};
  for(const p of departing){
   const comparable=c.players.filter(q=>q.pos===p.pos).sort((a,b)=>b.rating-a.rating)[(FORMATION[p.pos]||1)-1]?.rating||strength(c);
   const wage=marketWage(p,c),room=wageRoom(c);
   const reason=p.rating<comparable-8?"Below senior standard":c.players.length>=28?"Squad full":room<wage?"Wage limit":c.finance.cash<reserveFor(c)+wage*26?"Cash reserve":null;
   const promote=!reason;
   a.lastIntake.decisions.push({id:p.id,name:p.name,pos:p.pos,reason,wage,minutes:p.clubSeason?.[c.id+":U18"]?.observedMinutes||0});
   p.season={};p.clubSeason={};p.fitness=100;p.injury=0;p.ban=0;p.cards=0;p.careerSim={apps:0,goals:0};
   if(promote){p.wage=wage;p.contractEnd=s.year+2;p.stint="academy_graduate";p.joined=s.year;p.value=modelValue(p,c);c.players.push(p);academyEvent(s,c,"graduate","Academy graduation",p.name+" joins the senior squad on a two-year agreement.",p.id,{wage});}
   else{p.wage=marketWage(p,c);p.contractEnd=s.year;p.stint="free_agent";p.previousClub=c.id;p.freeSince=s.year;p.unattachedYears=0;p.value=modelValue(p,c);s.freeAgents.push(p);academyEvent(s,c,"release","Youth registration ends",p.name+" leaves the programme; no senior place was agreed.",p.id);}
  }
  a.players=a.players.filter(p=>p.age<18);
  for(const pos of ACADEMY_POS){const wanted=ACADEMY_POS.filter(x=>x===pos).length;if(a.players.filter(p=>p.pos===pos).length<wanted)a.players.push(academyPlayer(s,c,pos,16));}
  for(const p of a.players){p.season={};p.clubSeason={};p.fitness=100;p.injury=0;p.ban=0;p.cards=0;}
  a.priority=null;a.intakePriority=null;a.sessions=0;a.paid=0;a.lastTraining=[];
 }
 l.year=s.year;l.round=0;l.fixtures=academyFixtures(s,l.ids);l.table=Object.fromEntries(l.ids.map(id=>[id,tableRow(id)]));l.results=[];
}
function offseasonSnapshot(c){
 return {league:c.league,tier:c.tier,cash:c.finance.cash,strength:strength(c),value:c.players.reduce((n,p)=>n+p.value,0),reputation:reputation(c),supporters:fanDemand(c),condition:estateSummary(c).condition,wages:payroll(c),players:c.players.map(p=>({id:p.id,name:p.name,pos:p.pos,rating:p.rating,age:age(p),academy:p.academyClub===c.id}))};
}
function agmStatus(s){
 if(!s.owner)return null;const o=s.owner,c=own(s),b=clubBudget(s),a=o.agm;
 return {pending:s.phase==="summer"&&a?.year===s.year&&!a.approved,year:s.year,meeting:a||null,budget:b,technical:departmentStatus(s).technical.person,infrastructure:departmentStatus(s).infrastructure.person,objective:o.objective};
}
function approveAGM(s,options={}){
 live(s);const o=s.owner,a=o.agm,c=own(s);
 if(s.phase!=="summer"||a?.year!==s.year||a.approved)throw Error("No pending annual meeting");
 const mode=options.mode||"balanced";
 if(!["balanced","football","infrastructure","recovery"].includes(mode))throw Error("Unknown capital priority");
 const reserve=Number(options.reserve??o.reserve);
 if(!Number.isFinite(reserve)||reserve<reserveFor(c)||reserve>Math.max(reserveFor(c),c.finance.cash))throw Error("Invalid cash reserve");
 o.reserve=reserve;o.capitalPriority=mode;
 if(options.strategy&&options.strategy!==o.strategy?.key)setClubStrategy(s,options.strategy);
 if(typeof options.technical==="boolean")setDepartmentAuthority(s,"technical",options.technical?"delegate":"ask");
 if(typeof options.finance==="boolean")setDepartmentAuthority(s,"finance",options.finance?"delegate":"ask");
 if(typeof options.commercial==="boolean")setDepartmentAuthority(s,"commercial",options.commercial?"delegate":"ask");
 if(typeof options.infrastructure==="boolean")setDepartmentAuthority(s,"infrastructure",options.infrastructure?"delegate":"ask");
 a.approved=true;a.decisions={mode,reserve,technical:o.delegate,infrastructure:departmentStatus(s).infrastructure.authority,finance:departmentStatus(s).finance.authority,commercial:departmentStatus(s).commercial.authority,strategy:o.strategy?.key||null};a.budget=clubBudget(s);
 o.agmArchive=o.agmArchive||[];o.agmArchive.unshift(copy(a));logOwner(s,"AGM approved: "+mode+" capital priority; reserve "+euro(reserve));return a;
}

// Private developmental profiles are deterministic per identity, never recruitment inputs.
function developmentProfile(p){
 const x=hash01(p.id+":development-tempo"),y=hash01(p.id+":development-longevity");
 return {type:x<.22?"early":x>.78?"late":"standard",peakAge:(p.pos==="GK"?29:26)+(x<.22?-2:x>.78?2:0),longevity:.8+y*.4,learning:.75+hash01(p.id+":development-learning")*.5};
}
function developmentDelta(p,c,year,minutes,path=null){
 const a=age(p),profile=developmentProfile(p),headroom=clamp(((p.potential||p.rating)-p.rating)/8,0,1),exposure=clamp(minutes/1800,0,1);
 const support=clamp((coachQuality(c)-55)/40,-.4,.8)+(c.facilities?.training||0)*.12;
 const training=clamp(1+support*.25,.8,1.35),injuryBurden=clamp((p.seasonInjuryWeeks||0)/40,0,.6);
 const played=Object.values(p.season||{}).reduce((n,x)=>n+(x.apps||0),0),shift=profile.type==="early"?-1:profile.type==="late"?1:0;
 const developmentAge=a-shift,declineAge=a-shift-(p.pos==="GK"?2:0);
 const evidence=developmentAge<=27?clamp(evidenceScore(p)/8,0,1)*exposure*headroom:0;
 const base=developmentAge<=22?(played>12?1.4:.35)*headroom:developmentAge<=25?.5*headroom:0;
 const elite=developmentAge<=25&&p.potential>=90&&played>12?Math.min(3,Math.max(0,(p.potential-p.rating)/5)):0;
 const academy=developmentAge<=24?headroom*((c.facilities?.academy||0)*.16+(c.coach?.style==="youth"&&played>12?.4:0)):0;
 const pathBonus=path&&developmentAge<=25?Math.min(.85,(path.qualityWeeks||0)/WEEKS*headroom*(.35+exposure*.8)):0;
 const growth=(base+elite+academy+evidence+pathBonus+(developmentAge<=27?headroom*exposure*support:0))*profile.learning*(1-injuryBurden);
 const decline=(declineAge>=34?2:declineAge>=31?.9:0)/profile.longevity*(1+injuryBurden*.35);
 const chance=hash01(p.id+":"+year+":development")-.5;
 const adjustment=a<=25?(exposure>.65&&evidence>.25&&support>0?1:exposure<.15&&a>=21?-1:0):0;
 return {profile:profile.type,training,exposure,injuryBurden,potentialAdjustment:adjustment,change:clamp(growth-decline+chance*2,-5,7)};
}

function nextSeason(s){
 updateDevelopmentReviews(s,true);
 if(s.phase!=="complete")throw Error("Season still active");
 if(s.owner?.ended)throw Error("Your tenure has ended. Start a new career.");
 const ownerTier=s.owner?s.clubs[s.owner.club].tier:null, before=s.owner?offseasonSnapshot(own(s)):null;
 const regional=s.history[0].movements.flatMap(x=>x.moves||[]);
 const seen=new Set();for(const m of regional){if(seen.has(m.id)||s.clubs[m.id].league!==m.from)throw Error("Invalid simultaneous pyramid movement");seen.add(m.id);s.leagues[m.from].clubs=s.leagues[m.from].clubs.filter(x=>x!==m.id);}
 for(const m of regional){const c=s.clubs[m.id],to=s.leagues[m.to],old=c.tier;to.clubs.push(m.id);c.league=to.id;c.tier=to.tier;if(c.tier<old){c.finance.cash+=Math.round(newFinance(c,to).revenue*.045);if(s.owner?.club===c.id)logOwner(s,"Promoted to "+to.name);}else if(s.owner?.club===c.id)logOwner(s,"Relegated to "+to.name);}
 for(const move of s.history[0].movements.filter(x=>!x.moves)){const top=Object.values(s.leagues).find(l=>l.country===move.country&&l.tier===1),low=Object.values(s.leagues).find(l=>l.country===move.country&&l.tier===2);exchange(s,top,low,move.relegated,move.promoted);}
 s.year++;
 for(const c of Object.values(s.clubs))rollSponsorship(s,c);
 for(const c of Object.values(s.clubs))for(const stand of ensureEstate(c).stands)stand.condition=Math.max(25,stand.condition-(stand.roof?2:4));
 s.freeAgents=s.freeAgents||[];
 for(const p of s.freeAgents){p.unattachedYears=(p.unattachedYears||0)+1;if(p.age!==null)p.age++;if(age(p)>=31){const old=p.rating;p.rating=Math.max(30,p.rating-1);developSkills(p,old);}}
 const retiredFree=s.freeAgents.filter(p=>age(p)>=40);
 for(const p of retiredFree)s.retired.unshift({year:s.year,name:p.name,id:p.id,club:p.previousClub,age:p.age,real:p.real,nation:p.nation,pos:p.pos,rating:p.rating,skills:p.skills,potential:p.potential,foot:p.foot,identityVersion:p.identityVersion,careerSim:p.careerSim});
 s.freeAgents=s.freeAgents.filter(p=>age(p)<40);
 for(const c of Object.values(s.clubs)){
  const past=s.history[0].leagues.find(l=>l.table.some(x=>x.id===c.id));const idx=past?.table.findIndex(x=>x.id===c.id)??-1;if(past){const finish=1-idx/Math.max(1,past.table.length-1);c.sportingPrestige=clamp((c.sportingPrestige||0)*.82+(finish-.5)*2+(c.europeAccess?1:0),-5,9);c.reputation=reputationYear(c,reputation(c),idx+1,past.table.length,past.tier);}
  // Fanbase settlement was already included in the completed season report.
  for(const p of c.players){
   p.performanceHistory=[{year:s.year-1,league:past?.id||c.league,club:c.name,rating:p.rating,skills:{...p.skills},...performance(p)},...(p.performanceHistory||[])].slice(0,5);
   const played=Object.values(p.season).reduce((a,x)=>a+x.apps,0);p.lastSeasonMinutes=Object.values(p.season).reduce((a,x)=>a+(x.minutes||0),0);
   if(p.age!==null)p.age++;p.clubTenureYears=(p.clubTenureYears||0)+1;
   const path=(s.owner?.club===c.id||s.owner?.club===p.loan?.parent)&&s.owner?.pathways?.year===s.year-1?s.owner.pathways.plans[p.id]:null;
   const oldRating=p.rating,minutes=p.lastSeasonMinutes,delta=developmentDelta(p,c,s.year,minutes,path);
   const a=age(p);p.potential=clamp((p.potential||oldRating)+delta.potentialAdjustment,oldRating,99);const ceiling=Math.max(oldRating,p.potential);
   const dev=s.commissionerDev&&c.country===s.commissionerDev.country&&a<=23&&nationalCode(p)===s.commissionerDev.country?s.commissionerDev.bonus:0;
   if(!p.independentDevelopment||a>25){p.rating=clamp(Math.round(oldRating+delta.change+dev),30,Math.max(ceiling,dev>0?Math.min(99,oldRating+1):ceiling));if(a>25){p.independentDevelopment=false;delete p.developmentAnchor;}}
   p.development={lastChange:p.rating-oldRating,previousRating:oldRating,year:s.year,minutes,profile:delta.profile,training:delta.training,exposure:delta.exposure,injuryBurden:delta.injuryBurden};
   if(!p.independentDevelopment)developSkills(p,oldRating);
   if(!p.independentDevelopment&&path&&a<=28&&path.qualityWeeks>=8&&p.potential>p.rating&&p.skills?.[path.skill]!=null){const increase=Math.min(2,Math.floor(path.qualityWeeks/8));p.skills[path.skill]=clamp(p.skills[path.skill]+increase,1,Math.min(99,Math.max(p.skills[path.skill],p.potential+5)));}
   p.seasonInjuryWeeks=0;
   p.peakReputation=Math.max(p.rating,p.peakReputation||0);p.value=modelValue(p,c);
   
  }
 }
 returnLoans(s);
 for(const c of Object.values(s.clubs)){
  const gone=c.players.filter(p=>p.age!==null&&p.age>=35&&(p.age>=41||rand(s)<(p.age-34)*.065));
  c.players=c.players.filter(p=>!gone.includes(p));for(const p of gone)s.retired.unshift({year:s.year,name:p.name,id:p.id,club:c.id,age:p.age,real:p.real,nation:p.nation,pos:p.pos,rating:p.rating,skills:p.skills,potential:p.potential,foot:p.foot,identityVersion:p.identityVersion,careerSim:p.careerSim});
  expireContracts(s,c);
  for(const pos of POS){while(c.players.filter(p=>p.pos===pos).length<MIN[pos])c.players.push(youth(s,c,pos));}
  while(c.players.length<22){const need=squadNeeds(c)[0];c.players.push(youth(s,c,need.pos));}
  // A continuous academy pipeline, rather than intake only when veterans retire.
  // Limit first-team additions and leave owner-specific academy decisions intact.
  if(s.owner?.club!==c.id&&!c.academyProgramme){
   const target=c.tier<=2?5:4+(s.commissionerDev?.country===c.country&&c.tier<=4?s.commissionerDev.academy||0:0);
   const young=c.players.filter(p=>age(p)<=21).length;
   const intake=Math.min(2,Math.max(0,target-young),Math.max(0,27-c.players.length));
   for(let k=0;k<intake;k++)c.players.push(youth(s,c,squadNeeds(c)[0].pos));
  }
  if(s.owner?.club===c.id&&!c.academyProgramme){for(let k=0;k<Math.min(1+(c.facilities?.academy||0),Math.max(0,30-c.players.length));k++){const p=youth(s,c,squadNeeds(c)[0].pos);const old=p.rating;p.rating=clamp(p.rating+(c.facilities?.academy||0)*2,old,Math.max(old,Math.min(82,reputation(c)+10,p.potential)));developSkills(p,old);p.wage=marketWage(p,c);p.value=modelValue(p,c);c.players.push(p);logOwner(s,"Academy graduate: "+p.name+" ("+p.pos+", "+p.rating+")");}}
  c.rating=Math.round(strength(c));const f=newFinance(c,s.leagues[c.league]);c.finance.revenue=f.revenue;c.finance.media=f.media;c.finance.commercial=f.commercial;c.finance.gateEstimate=f.gateEstimate;
 }
 academyRollover(s);s.retired=s.retired.slice(0,1500);initSeason(s);initEurope(s);initInternational(s);initCups(s);if(s.owner){
 const c=own(s),after=offseasonSnapshot(c),old=new Map(before.players.map(p=>[p.id,p])),fresh=new Map(after.players.map(p=>[p.id,p]));
 const transition={from:s.year-1,to:s.year,before:{...before,players:undefined},after:{...after,players:undefined},arrivals:after.players.filter(p=>!old.has(p.id)),departures:before.players.filter(p=>!fresh.has(p.id)),development:after.players.filter(p=>old.has(p.id)&&p.rating!==old.get(p.id).rating).map(p=>({...p,previous:old.get(p.id).rating})).sort((a,b)=>Math.abs(b.rating-b.previous)-Math.abs(a.rating-a.previous))};
 s.owner.reserve=Math.max(s.owner.reserve||0,reserveFor(c));ownerNewSeason(s,ownerTier);
 s.owner.agm={year:s.year,approved:false,transition,previousReportYear:s.year-1};s.owner.seasonTransitions=s.owner.seasonTransitions||[];s.owner.seasonTransitions.unshift(copy(transition));
 if(!s.owner.ended)refreshCareerInterest(s);
 }return s;
}
function roundTarget(s,rounds,week){
 const breaks=s.international?.groups.length?[4,12,24,28,32,36,41,45,...(s.qualifiers?[7,19,30]:[])]:[],elapsed=week-breaks.filter(w=>w<=week).length;
 return Math.min(rounds.length,Math.ceil(elapsed*rounds.length/(WEEKS-breaks.length)));
}
// Negotiations are driven by actual shortlists, evidence, quotes and authority.
function summerNegotiations(s){
 if(!s.owner||s.owner.ended)return 0;
 const o=s.owner,c=own(s),day=s.summerDay,desk=recruitmentDesk(s),talks=s.summerTalks||(s.summerTalks={}),market=s.summerMarket||(s.summerMarket={moved:[],sales:{},buys:{}}),moved=new Set(market.moved),result=[];
 const clubRoute=!!s.ops&&!o.boardMandate;
 if(clubRoute&&day<=37){
  const b=desk.brief;
  if(!b||b.status==="scouting"||b.status==="ready"||b.status==="approved"||
     (day>= (desk.retryDay||0)&&day%7===1&&(b.status!=="rejected"||recruitmentClock(s)>=desk.next)))updateRecruitment(s,true);
 }
 const allowed=b=>b?.status==="approved"&&(clubRoute?(b.authority==="owner"||b.authority==="delegated"&&o.delegate):!!boardCurrent(s)&&o.delegate&&b.authority==="delegated");
 const within=(b,t,fee,wage)=>clubRoute?fee<=t.fee&&wage<=t.wage&&strategyCanSign(s,c,fee,wage)&&affordable(c,fee,wage):boardWithin(s,fee,wage,true);
 function reconsider(b,reason){
  if(!clubRoute||!b)return;
  const left=b.targets.filter(t=>t.id!==b.approved&&!moved.has(t.id)&&!talks[t.id]);
  b.blocker=reason;delete b.approved;delete b.authority;
  if(!left.length||day>37){b.status="blocked";desk.retryDay=day+4;return;}
  b.targets=left;b.recommendation=left[0].id;b.status="ready";
  if(o.delegate){b.approved=b.recommendation;b.authority="delegated";b.status="approved";}
 }
 const focus=boardCurrent(s)?.priority,priorityRank=pos=>desk.boardBriefs?.[pos]?.vacancy?0:pos===focus?1:2,order=(arr)=>focus?arr.sort((a,b)=>priorityRank(a.pos)-priorityRank(b.pos)):arr;
 const close=(n,reason)=>{n.stage="closed";n.reason=reason;n.closed=day;if(clubRoute&&desk.brief?.approved===n.id)reconsider(desk.brief,reason);logOwner(s,"TD: "+n.name+" — "+reason+".");};
 for(const n of order(Object.values(talks))){
  if(["closed","signed"].includes(n.stage))continue;
  const b=clubRoute?desk.brief:desk.boardBriefs?.[n.pos],t=b?.targets.find(x=>x.id===n.id),f=t&&recruitmentLookup(s,t),q=f&&recruitmentQuote(s,t,f);
  if(!t||!q?.available||!allowed(b)||footballHold(s,n.pos)||b.monitor||b.approved!==n.id||!within(b,t,q.asking,q.wage)||moved.has(n.id)){close(n,"Opportunity no longer available within the mandate");continue;}
  if(q.asking>n.asking||q.wage>n.wage){close(n,"Selling club or player changed the terms");continue;}
  if(day<n.due)continue;
  if(n.stage==="contact"){if(!t.free&&n.bid<(q.minimum||q.asking)){n.stage="counter";n.due=day+1;n.counter=q.asking;logOwner(s,"TD: "+n.name+" — seller rejected "+euro(n.bid)+", countered at "+euro(n.counter)+".");}else{n.stage="club terms";n.due=day+2;n.fee=t.free?0:n.bid;logOwner(s,"TD: "+n.name+" — "+(t.free?"unattached, no transfer fee":"seller accepted "+euro(n.fee))+". Personal terms next.");}}
  else if(n.stage==="counter"){if(!within(b,t,n.counter,q.wage)){close(n,"Counteroffer exceeds mandate");continue;}n.stage="club terms";n.fee=n.counter;n.due=day+1;logOwner(s,"TD: "+n.name+" — counteroffer "+euro(n.fee)+" accepted within the mandate.");}
  else if(n.stage==="club terms"){n.stage="personal terms";n.due=day+1;n.wage=q.wage;logOwner(s,"TD: "+n.name+" — player willing at "+euro(q.wage)+"/wk. Registration checks pending.");}
  else if(n.stage==="personal terms"){
   const before=result.length;executeRecruitment(s,"summer",moved,market.sales,result,b,n.fee);
   if(result.length>before){n.stage="signed";n.closed=day;n.reason="Registered in first-team squad";n.fee=result.at(-1).fee;n.wage=result.at(-1).wage;}
   else close(n,b.blocker||"Registration failed");
  }
 }
 for(const b of order(clubRoute?[desk.brief].filter(Boolean):Object.values(desk.boardBriefs||{}))){
  if(!allowed(b)||day>37)continue;
  const t=b.targets.find(x=>x.id===b.approved);if(!t||moved.has(t.id)){reconsider(b,"Target already moved");continue;}
  const old=talks[t.id];if(old&&(!["closed","signed"].includes(old.stage)||old.stage==="signed"||day-old.closed<3))continue;
  if(Object.values(talks).some(x=>x.pos===b.pos&&!["closed","signed"].includes(x.stage)))continue;
  const f=recruitmentLookup(s,t),q=f&&recruitmentQuote(s,t,f);if(!q?.available||!within(b,t,q.asking,q.wage)){reconsider(b,"Price, wages or availability changed");continue;}
  talks[t.id]={id:t.id,name:t.name,pos:b.pos,club:t.club,free:!!t.free,stage:"contact",opened:day,due:day+2,asking:q.asking,bid:t.free?0:Math.max(1,Math.floor(q.asking*.85)),fee:q.asking,wage:q.wage};
  logOwner(s,"TD opened talks for "+t.name+" ("+b.pos+"): "+euro(talks[t.id].bid)+" opening bid, "+euro(q.wage)+"/wk indicative terms.");
 }
 market.moved=[...moved];if(result.length&&!clubRoute){footballPlanTick(s);boardRecruitment(s);}return result.length;
}
function recordSummerReview(s){const c=own(s),base=s.summerBaseline,plan=squadPlan(s),b=clubBudget(s);const reviews=s.summerReviews||(s.summerReviews=[]);reviews.push({date:calendarNow(s),day:s.summerDay,cash:c.finance.cash,openingCash:base?.cash??c.finance.cash,income:(c.finance.income||0)-(base?.income||0),expenses:(c.finance.expenses||0)-(base?.expenses||0),payroll:payroll(c),openingPayroll:base?.payroll??payroll(c),available:b.available,priority:boardCurrent(s)?.priority??null,positions:plan.positions.map(n=>({pos:n.pos,before:base?.plan.find(x=>x.pos===n.pos)?.depth??n.depth,depth:n.depth,projected:n.projected,target:n.target,concern:n.coachConcern,quality:n.quality?.concern||false,benchmarks:copy(n.quality?.roles||[]),beforeBenchmarks:copy(base?.plan.find(x=>x.pos===n.pos)?.quality?.roles||[])})),agreements:copy(s.owner.footballPlan?.items||[]),talks:copy(Object.values(s.summerTalks||{}))});}
function dailySummerStep(s){
 prepareSummer(s);const day=++s.summerDay,round=Math.floor(day/7),weekly=day%7===0;
 s.summerRound=round;s.lastRound=[];const o=s.owner,c=o&&!o.ended?own(s):null,prior=o?.log?.[0],priorReports=Object.values(o?.scouting||{}).reduce((n,q)=>n+(q.reports||[]).length,0);
 let friendly=null,count=0,activity=[];
 if(weekly){recover(s);advanceScouting(s);financeWeek(s);if(c){academyWeek(s);trainPathways(s);advanceProjects(s);logOwner(s,"Finance: scheduled payroll and operating settlement; club cash "+euro(c.finance.cash)+".");}activity.push("payroll");}
 if(c){
  advanceScouting(s,true);
  const reports=Object.values(o.scouting||{}).reduce((n,q)=>n+(q.reports||[]).length,0);
  if(day%7===3||day===1){updateContracts(s,day===1);updateSquadPlan(s,day===1);updatePathways(s,day===1);updateDepartments(s);activity.push("staff");}
  if(day===1)updateTicketing(s,true);
  if(weekly){friendly=summerFriendly(s,round);if(friendly){s.lastRound=[friendly];const minutes=s.summerFriendlyMinutes||(s.summerFriendlyMinutes={});for(const p of (friendly.h===c.id?friendly.matchStats.home.players:friendly.matchStats.away.players)||[])minutes[p.id]=(minutes[p.id]||0)+p.minutes;activity.push("friendly");logOwner(s,"Head coach: friendly "+s.clubs[friendly.h].name+" "+friendly.hg+"–"+friendly.ag+" "+s.clubs[friendly.a].name+".");}}
  if(boardCurrent(s)&&(weekly||day%7===3||day===1||reports!==priorReports))boardRecruitment(s);
  count+=summerNegotiations(s);
 }
 if(weekly&&round%2===0){count+=transferWindow(s,"summer",round).length;activity.push("market");if(c&&boardCurrent(s))boardRecruitment(s);}
 if(c&&weekly&&boardCurrent(s)){for(const b of Object.values(recruitmentDesk(s).boardBriefs||{}).filter(x=>!x.monitor)){const reviewed=b.targets.filter(t=>t.reports>0),past=b.assessed||[];logOwner(s,"TD weekly "+b.pos+": "+reviewed.length+" current candidates assessed, "+past.length+" archived; "+(b.blocker||"Recommendation ready")+". "+reviewed.map(t=>t.name+" ("+t.reports+" reports; "+(t.constraint||t.upgrade||"further evidence needed")+")").join("; "));}}
 if(c&&day===28){footballPlanTick(s);recordSummerReview(s);activity.push("review");logOwner(s,"TD: summer progress review — compare our agreed squad plan, recruitment work and actual costs.");}
 if(day===42){if(c){for(const n of Object.values(s.summerTalks||{}))if(!["closed","signed"].includes(n.stage)){n.stage="closed";n.closed=day;n.reason="Pre-season registration period ended";logOwner(s,"TD: "+n.name+" — "+n.reason+".");}footballPlanTick(s);recordSummerReview(s);logOwner(s,"TD: summer review — assess the squad before the opening league fixture.");}activity.push("review");}
 const date=calendarNow(s),changed=!!o&&o.log?.[0]!==prior;
 if(day===42){s.phase="league";for(const x of Object.values(s.clubs))if(!x.finance.overheadLocked)x.finance.overheadRate=overheadRate(x,s.leagues[x.league]);}
 return {type:"preseason",round,day,date,count,friendly:!!friendly,registration:weekly&&round%2===0,activity,notable:activity.length>0||changed||count>0};
}
function step(s){
 if(s.owner&&s.phase!=="complete")monthlyBaseline(s);
 if(s.owner?.agm?.year===s.year&&!s.owner.agm.approved&&s.phase==="summer"&&!s.owner.ended)approveAGM(s,{mode:s.owner.capitalPriority||"balanced",reserve:Math.max(reserveFor(own(s)),Math.min(s.owner.reserve,own(s).finance.cash))});
 if(s.phase==="complete")return {type:"complete"};
 if(dailySummerActive(s))return dailySummerStep(s);
 if(s.phase==="summer"&&s.calendarMode){
  prepareSummer(s);const round=++s.summerRound;s.lastRound=[];recover(s);advanceScouting(s);
  if(s.owner&&!s.owner.ended){if(round===1)updateTicketing(s,true);updateContracts(s,round===1);updateSquadPlan(s,round===1);updatePathways(s,round===1);if(boardCurrent(s))boardRecruitment(s);}
  const friendly=s.owner&&!s.owner.ended?summerFriendly(s,round):null;
  if(friendly)s.lastRound=[friendly];
  const transfers=round%2===0?transferWindow(s,"summer",round):[];
  if(s.owner&&!s.owner.ended&&boardCurrent(s)){boardRecruitment(s);footballPlanTick(s);}
  const date=calendarNow(s);
  if(round===SUMMER_ROUNDS){s.phase="league";for(const c of Object.values(s.clubs))if(!c.finance.overheadLocked)c.finance.overheadRate=overheadRate(c,s.leagues[c.league]);}
  return {type:"preseason",round,date,count:transfers.length,friendly:!!friendly,registration:round%2===0};
 }
 if(s.phase==="summer"||s.phase==="winter"){
  const phase=s.phase;if(s.owner&&!s.owner.ended){if(phase==="summer")updateTicketing(s,true);updateContracts(s,true);updateSquadPlan(s,true);}const result=transferWindow(s,phase);if(s.owner&&!s.owner.ended)updatePathways(s,true);if(phase==="winter")s.winterDone=true;s.phase="league";
  // The season budget is set once the summer squad is known.
  if(phase==="summer")for(const c of Object.values(s.clubs))if(!c.finance.overheadLocked)c.finance.overheadRate=overheadRate(c,s.leagues[c.league]);
  return {type:"window",window:phase,count:result.length};
 }
 if(s.week===23&&!s.winterDone){s.phase="winter";refreshCareerInterest(s);return {type:"winter"};}
 initAcademy(s);s.week++;advanceScouting(s);if([1,16,32].includes(s.week))autonomousConstruction(s);recover(s);s.lastRound=[];
 for(const l of Object.values(s.leagues)){
  const rounds=s.schedules[l.id],target=roundTarget(s,rounds,s.week);
  while(s.playedRounds[l.id]<target){const index=s.playedRounds[l.id]++;for(const [h,a] of rounds[index])s.lastRound.push(match(s,h,a,l.id));}
 }
 europeWeek(s);internationalWeek(s);cupWeek(s);financeWeek(s);advanceProjects(s);trainPathways(s);ownerWeek(s);updateDepartments(s);updateRecruitment(s);
 academyWeek(s);updateDevelopmentReviews(s,s.week>=WEEKS);if(s.week>=WEEKS)finish(s);if(s.owner)monthlyTick(s);
 return {type:s.phase==="complete"?"complete":"week",week:s.week,matches:s.lastRound.length};
}
function simulateSeason(s){let n=0;while(s.phase!=="complete"&&n++<WEEKS+SUMMER_ROUNDS*7+8)step(s);if(s.phase!=="complete")throw Error("Season did not finish");return s;}
function integrity(s){
 const issues=[],clubs=new Set(),players=new Set();
 for(const l of Object.values(s.leagues)){if(l.clubs.length!==l.size)issues.push("Wrong size "+l.id);for(const id of l.clubs){if(clubs.has(id))issues.push("Duplicate club "+id);clubs.add(id);if(!s.clubs[id]||s.clubs[id].league!==l.id)issues.push("League membership mismatch "+id);}}
 for(const c of Object.values(s.clubs)){if(!clubs.has(c.id))issues.push("Unassigned club "+c.id);if(c.players.length<11)issues.push("Small squad "+c.id);if(!Number.isFinite(c.finance.cash))issues.push("Invalid cash "+c.id);if(c.estate&&(c.estate.stands.reduce((n,x)=>n+x.seats,0)!==c.capacity||c.estate.loans.some(x=>!Number.isFinite(x.balance)||x.balance<0)))issues.push("Invalid stadium estate "+c.id);for(const p of c.players){if(players.has(p.id))issues.push("Duplicate player "+p.id);players.add(p.id);if(!Number.isFinite(p.rating)||!Number.isFinite(p.wage))issues.push("Invalid player "+p.name);if(p.loan&&(p.loan.host!==c.id||!s.clubs[p.loan.parent]||s.clubs[p.loan.parent].loanWages?.[p.id]!==p.loan.originalWage-p.wage))issues.push("Invalid loan "+p.id);}}
 for(const [id,t] of Object.entries(s.tables)){
  const rows=Object.values(t);
  if(rows.some(r=>r.p!==r.w+r.d+r.l||r.pts!==3*r.w+r.d))issues.push("Table arithmetic "+id);
  if(rows.reduce((a,r)=>a+r.gf-r.ga,0)!==0)issues.push("Goal balance "+id);
  if(rows.reduce((a,r)=>a+r.w-r.l,0)!==0)issues.push("Win/loss balance "+id);
 }
 for(const c of Object.values(s.clubs))for(const p of c.academyProgramme?.players||[]){if(players.has(p.id))issues.push('Duplicate youth player '+p.id);players.add(p.id);if(!Number.isFinite(p.rating)||p.age>=18||p.wage!==0)issues.push('Invalid youth registration '+p.id);}
 for(const p of s.freeAgents||[]){if(players.has(p.id))issues.push("Duplicate free agent "+p.id);players.add(p.id);if(!Number.isFinite(p.rating)||!Number.isFinite(p.wage))issues.push("Invalid free agent "+p.name);}
 return {ok:issues.length===0,issues,clubs:clubs.size,players:players.size};
}

// Owner mode: choices directly change the shared world, not a parallel score.
function own(s){const c=s.clubs[s.owner?.club];if(!c)throw Error("Choose a club first");return c;}
function logOwner(s,text){s.owner.log.unshift({year:s.year,week:s.week,...(s.calendarMode?{date:calendarNow(s)}:{}),text});s.owner.log=s.owner.log.slice(0,120);}
function takeClub(s,id){
 if(s.owner||!s.clubs[id]||s.clubs[id].reserve)throw Error("Choose an independent club once per career");
 const c=s.clubs[id];s.owner={club:id,delegate:false,log:[],initialCash:c.finance.cash,initialStrength:strength(c),initialValue:c.players.reduce((n,p)=>n+p.value,0),reserve:reserveFor(c),personal:lowTier(c)?Math.max(10000,Math.round(c.finance.revenue*.25)):c.country==="ENG"&&c.tier>=3?Math.round(c.finance.revenue*.35):10000000};
 s.owner.confidence=60;s.owner.trend=0;s.owner.warned=0;s.owner.objective=objectiveFor(s,c);
 departmentPlan(s);sportingMandate(s);initAcademy(s);c.finance.overheadRate=overheadRate(c,s.leagues[c.league]);c.finance.overheadLocked=true;monthlyBaseline(s);logOwner(s,"Took control of "+c.name);logOwner(s,"Objective: "+s.owner.objective.text+".");ensureDemands(s);if(windowOpen(s))refreshCareerInterest(s);return s.owner;
}
function windowOpen(s){return ["summer","winter"].includes(s.phase);}
function requireWindow(s){if(!windowOpen(s))throw Error("The transfer window is closed");}
function saleAllowed(c,p){return c.players.length>19&&c.players.filter(q=>q.pos===p.pos).length>(MIN[p.pos]||0)&&p.stint!=="loan_in";}
function quote(s,id,known=null){
 const buyer=own(s),found=known||allPlayers(s).find(x=>x.p.id===id);if(!found||found.c===buyer)return null;
 const {p,c}=found,starter=c.players.filter(q=>q.pos===p.pos).sort((a,b)=>b.rating-a.rating).slice(0,FORMATION[p.pos]||1).includes(p);
 const asking=cash(p.value*(starter?1.45:1.05)*(c.finance.cash<0?.85:1)*(p.contractEnd<=s.year+1?.75:1)),interest=playerInterest(p,c,buyer);
 const walk=clamp(.82+(c.finance.cash>reserveFor(c)?.06:-.02)+(starter?.06:0)+(hash01(id+":"+s.year+":"+c.id)-.5)*.08,.78,.98);
 return {id,asking:Math.max(lowTier(c)?500:25000,asking),minimum:Math.max(lowTier(c)?500:25000,cash(asking*walk)),interest:interest.ok,reason:interest.ok?"Selling club will not release this player":interest.reason,available:interest.ok&&saleAllowed(c,p)&&!(starter&&c.rating>buyer.rating+10&&c.finance.cash>0),wage:signingWage(p,buyer),club:c.id};
}
function talks(s){const key=s.year+":"+s.phase;if(!s.owner.talks||s.owner.talks.key!==key)s.owner.talks={key,players:{}};return s.owner.talks.players;}
function wageRoom(c){return Math.max(0,Math.floor(c.finance.revenue*.78/52-payroll(c)));}
function budget(s){const c=own(s);return s.owner.strategy?clubBudget(s).available:Math.max(0,c.finance.cash-s.owner.reserve);}
// What a target would mean for your team: does he start, and who does he replace?
function fitFor(c,p){
 if(!FORMATION[p.pos])return {starts:false,gain:0,replaces:null,depth:0,unknown:true};
 const same=c.players.filter(q=>q.pos===p.pos).sort((a,b)=>b.rating-a.rating),slots=FORMATION[p.pos]||1,weakest=same[slots-1];
 const gain=weakest?p.rating-weakest.rating:p.rating;return {starts:!weakest||gain>0,gain,replaces:weakest?{id:weakest.id,name:weakest.name,rating:weakest.rating}:null,depth:same.length};
}
function marketTargets(s,opts={}){
 const c=own(s),cash=budget(s),room=wageRoom(c),q=(opts.query||"").toLowerCase().trim(),pos=opts.pos||"fit";
 const list=[],index=opts.moneyball?benchmarkIndex(s):null;
 for(const x of allPlayers(s)){
  if(x.c.id===c.id||x.c.reserve)continue;
  if(q){if(![x.p.name,x.c.name,x.p.pos,nationLabel(x.p.nation)].some(v=>String(v).toLowerCase().includes(q)))continue;}
  else{if(!FORMATION[x.p.pos]||Math.abs(x.c.tier-c.tier)>2||(pos!=="fit"&&x.p.pos!==pos))continue;if(!playerInterest(x.p,x.c,c).ok)continue;}
  const quote_=quote(s,x.p.id,x);if(!quote_)continue;
  if(!q&&(!quote_.available||quote_.asking>cash||quote_.wage>room))continue;
  const fit=fitFor(c,x.p),a=age(x.p),youth=a<=23?(24-a)*.55:0,old=a>=31?(a-30)*1.5:0;
  const analysis=index?moneyballProfile(s,x.p,x.c,c,index):null;if(index&&!q&&analysis.adjusted===null)continue;
  const score=index?(analysis.adjusted??-50)*.55+Math.min(25,analysis.valueScore||0)*.6+fit.gain*.4-quote_.asking/Math.max(1,cash)*10:fit.gain*2+youth-old+Math.min(8,evidenceScore(x.p))*.35-quote_.asking/Math.max(1,cash)*3+(pos==="fit"&&!fit.starts?-8:0);
  list.push({p:x.p,from:x.c,quote:quote_,fit,score,analysis,affordable:quote_.asking<=cash&&quote_.wage<=room});
 }
 list.sort((a,b)=>b.score-a.score||a.quote.asking-b.quote.asking);
 // Recommendations show a spread of clubs: at most three targets per seller.
 const per={},out=[];for(const t of list){if(!q&&(per[t.from.id]=(per[t.from.id]||0)+1)>3)continue;out.push(t);if(out.length>=(opts.limit||40))break;}
 return out;
}
function releaseQuote(s,id){const c=own(s),p=c.players.find(x=>x.id===id);if(!p)return null;const weeks=Math.max(4,Math.min(26,((p.contractEnd||s.year+1)-s.year)*13));return {id,cost:cash(p.wage*weeks)||p.wage*weeks,weeks,allowed:saleAllowed(c,p)};}
// Release: the player leaves on a free to a club further down; you pay part of his contract.
function releasePlayer(s,id){
 live(s);requireWindow(s);const c=own(s),p=c.players.find(x=>x.id===id),q=releaseQuote(s,id);
 if(!p||!q.allowed)throw Error("You cannot release this player: the squad would be too thin");
 if(c.finance.cash-q.cost<0)throw Error("Not enough cash to pay off his contract");
 const dest=Object.values(s.clubs).filter(x=>x!==c&&!x.reserve&&x.country===c.country&&x.tier>c.tier&&x.players.length<30&&p.rating>=strength(x)-6&&playerInterest(p,c,x).ok&&affordable(x,0,signingWage(p,x))).sort((a,b)=>a.tier-b.tier||strength(b)-strength(a)||a.id.localeCompare(b.id))[0];
 if(!dest)throw Error("No club is willing to take him on a free right now");
 move(s,p,c,dest,0,s.phase);c.finance.cash-=q.cost;c.finance.expenses+=q.cost;
 logOwner(s,"Released "+p.name+" (paid €"+q.cost.toLocaleString("en-GB")+"); he joins "+dest.name+" on a free.");return {cost:q.cost,to:dest.id};
}
function buyPlayer(s,id,fee){
 live(s);requireWindow(s);if(s.owner.boardMandate)throw Error("Recruitment is delegated under the board agreement; review its perimeter instead.");const buyer=own(s),q=quote(s,id);if(buyer.players.length>=34)throw Error("Your squad is full (34 players). Sell or release someone first.");if(!q?.available)throw Error(q?.reason||"The selling club will not release this player");
 const talk=talks(s)[id];
 if(talk&&Number.isFinite(fee)&&fee<talk.counter)throw Error("Talks have hardened: "+s.clubs[q.club].name+" will only accept €"+talk.counter.toLocaleString("en-GB")+" this window.");
 if(!Number.isFinite(fee)||fee<q.minimum){talks(s)[id]={counter:q.asking};throw Error("Bid rejected. "+s.clubs[q.club].name+" counter at €"+q.asking.toLocaleString("en-GB")+" and will not go lower this window.");}
 if(fee<=0||buyer.finance.cash-fee<strategyReserve(s,buyer)||!affordable(buyer,fee,q.wage)||!strategyCanSign(s,buyer,fee,q.wage))throw Error("Insufficient cash reserve or wage capacity");
 const seller=s.clubs[q.club],p=seller.players.find(x=>x.id===id);if(buyer.players.length>=34)throw Error("Squad is full (34 players)");
 const r=move(s,p,seller,buyer,fee,s.phase);logOwner(s,"Signed "+p.name+" for €"+fee.toLocaleString("en-GB"));return r;
}
function saleOffers(s,id){
 const from=own(s),p=from.players.find(x=>x.id===id);if(!p||!saleAllowed(from,p))return [];
 return Object.values(s.clubs).filter(c=>c!==from&&c.players.length<34&&p.rating>=strength(c)-8&&p.rating<=strength(c)+10&&playerInterest(p,from,c).ok)
 .map(c=>{const need=squadNeeds(c).find(n=>n.pos===p.pos);const fee=cash(p.value*(.82+Math.max(0,Math.min(.45,(need?.score||0)*.018)))*(p.contractEnd<=s.year+1?.75:1));return {club:c.id,fee,fit:(need?.score||0)+p.rating-(need?.weak||p.rating)};})
 .filter(x=>x.fee>0&&x.fit>0&&affordable(s.clubs[x.club],x.fee,signingWage(p,s.clubs[x.club]))).sort((a,b)=>b.fee-a.fee||b.fit-a.fit||a.club.localeCompare(b.club)).slice(0,5);
}
function sellPlayer(s,id,to){
 live(s);requireWindow(s);const from=own(s),p=from.players.find(x=>x.id===id),offer=saleOffers(s,id).find(x=>x.club===to);if(!p||!offer)throw Error("Offer no longer available");
 const r=move(s,p,from,s.clubs[to],offer.fee,s.phase);logOwner(s,"Sold "+p.name+" for €"+offer.fee.toLocaleString("en-GB"));return r;
}
function coachMarket(s){
 const c=own(s),base=Math.round(strength(c));
 const fictional=[["youth",-1,.75],["results",5,1.5],["balanced",1,.9]].map(([style,d,m])=>staffIdentity({id:"candidate:"+c.id+":"+s.year+":"+style,style,quality:clamp(Math.min(base+d,reputation(c)+20),25,93),wage:Math.max(lowTier(c)?20:1200,Math.round(c.finance.revenue*.018/52*m)),real:false,source:"generated"},c,"head"));
 return s.freeCoaches.filter(p=>Math.abs(p.quality-base)<=14&&p.quality<=reputation(c)+22).map(p=>({...p,source:"free",style:p.style||"balanced",wage:p.wage||Math.max(salaryFloor(c),Math.round(c.finance.revenue*.02/52))})).concat(fictional).filter(p=>p.id!==c.coach?.id);
}
function hireCoach(s,id){
 live(s);if(s.phase==="complete")throw Error("Start the next season first");const c=own(s),p=coachMarket(s).find(x=>x.id===id);if(!p)throw Error("Candidate unavailable");
 const cost=(c.coach?.wage||Math.max(salaryFloor(c),Math.round(c.finance.revenue*.015/52)))*12+p.wage*8;
 if(c.finance.cash-cost<s.owner.reserve||(payroll(c)+p.wage)*52>Math.max(c.finance.revenue*.85,payroll(c)*52+500000))throw Error("Cannot afford compensation or salary");
 if(c.coach&&c.coach.real)s.freeCoaches.push(c.coach);
 if(p.source==="free")s.freeCoaches=s.freeCoaches.filter(q=>q.id!==id);
 const before=c.coach?.name||"Vacant";c.coach={...p,since:String(s.year)};c.finance.cash-=cost;c.finance.expenses+=cost;
 s.staffLog.unshift({year:s.year,week:s.week,window:s.phase,club:c.id,before,after:p.name});logOwner(s,"Appointed "+p.name+"; fees €"+cost.toLocaleString("en-GB"));sportingMandate(s);return cost;
}
function startProject(s,c,q){
 c.finance.cash-=q.cost;c.finance.expenses+=q.cost;
 c.projects.push({type:q.type,name:q.name,level:q.level+1,cost:q.cost,total:q.weeks,remaining:q.weeks,seats:q.seats,startYear:s.year,startWeek:s.week});
}
function autonomousConstruction(s){
 // Conservative annual capital decisions: never spend operating reserves.
 for(const c of Object.values(s.clubs)){
  if(c.id===s.owner?.club||c.reserve||c.projects.length||c.finance.cash<reserveFor(c)+c.finance.revenue*.18)continue;
  if(s.week!==1&&c.finance.cash<c.finance.revenue*.75)continue;
  const choices=Object.keys(PROJECTS).map(k=>projectQuote(c,k)).filter(q=>q.available&&q.cost<=c.finance.cash-reserveFor(c)-c.finance.revenue*.12&&upkeepPerSeason(c,q.type,1)<c.finance.revenue*.025);
  const ranked=choices.map(q=>{const f=projectEffect(s,c,q.type);return {q,priority:(f.net>0?f.net/q.cost*20:0)+(q.type==="training"||q.type==="academy"?2:0)+(q.type==="medical"&&c.seasonInjuries>5?1:0)-q.level*.8};}).sort((a,b)=>b.priority-a.priority||a.q.type.localeCompare(b.q.type));
  if(ranked.length&&ranked[0].priority>0)startProject(s,c,ranked[0].q);
 }
}
function invest(s,type){
 live(s);if(s.phase==="complete")throw Error("Start next season first");const c=own(s),q=projectQuote(c,type,Infinity);
 if(!q)throw Error("Unknown investment");
 if(!q.available)throw Error(q.active?"Project already under construction":q.level>=5?"Maximum level reached":q.prerequisite||"Two projects already underway");
 if(c.finance.cash-q.cost<strategyReserve(s,c)||(s.owner.strategy&&q.cost>clubBudget(s).available))throw Error("Investment would breach strategic cash reserve or forecast");
 startProject(s,c,q);
 logOwner(s,q.name+" approved for €"+q.cost.toLocaleString("en-GB")+"; "+q.weeks+" weeks to completion.");return q.cost;
}
function inject(s,amount){live(s);const c=own(s);if(!Number.isFinite(amount)||amount<=0||amount>s.owner.personal)throw Error("Insufficient personal funds");s.owner.personal-=amount;c.finance.cash+=amount;logOwner(s,"Injected €"+amount.toLocaleString("en-GB")+" personal capital");}

// Tenure: every season the club expects something that fits its squad. Meeting it
// builds confidence among supporters and sponsors; failing it, relegation or
// unpaid bills erode it. At zero the chairman is forced to sell: real failure.
function live(s){own(s);if(s.owner.ended)throw Error("Your tenure has ended");}
// One owner mandate, using existing recruitment, finance and infrastructure engines.
const CLUB_STRATEGIES={
 talent:{name:"Talent Factory",recruitment:"trading",reserve:.12,wages:.65,projects:["academy","training","analysis"],coach:"youth",goal:"Grow squad value through young players and profitable trading."},
 homegrown:{name:"Homegrown Club",recruitment:"youth",reserve:.10,wages:.68,projects:["academy","training","recovery"],coach:"youth",goal:"Develop academy graduates into regular first-team players."},
 powerhouse:{name:"Football Powerhouse",recruitment:"promotion",reserve:.07,wages:.78,projects:["training","analysis","medical"],coach:"results",goal:"Improve sporting performance without breaching the budget."},
 people:{name:"People's Club",recruitment:"balanced",reserve:.12,wages:.68,projects:["community","commercial","hospitality"],coach:"balanced",goal:"Grow the fanbase and matchday demand."},
 sustainable:{name:"Self-sustaining Club",recruitment:"trading",reserve:.20,wages:.55,projects:["commercial","hospitality","community"],coach:"balanced",goal:"Build liquidity and positive recurring operating cash flow."},
 modern:{name:"Modern Institution",recruitment:"balanced",reserve:.12,wages:.70,projects:["analysis","medical","recovery","training"],coach:"balanced",goal:"Improve specialist facilities and operational capacity."}
};
function strategyMetrics(s,c){
 const f=c.finance,players=c.players,minutes=p=>p.clubSeason?.[c.id]?.minutes||0,total=players.reduce((n,p)=>n+minutes(p),0);
 return {cash:f.cash,value:players.reduce((n,p)=>n+p.value,0),supporters:fanDemand(c),strength:strength(c),tier:c.tier,rank:ownerRank(s),academy:facility(c,"academy"),homegrownMinutes:players.filter(p=>p.academyClub===c.id).reduce((n,p)=>n+minutes(p),0),minutes:total,specialists:["analysis","medical","recovery","training"].reduce((n,k)=>n+facility(c,k),0),sales:f.feesIn||0,purchases:f.feesOut||0};
}
function clubStrategy(s){return s.owner?.strategy||null;}
// The base safety reserve the club never goes below; a strategy's extra cushion is a season-end target.
function baseReserve(s,c){return Math.max(s.owner?.reserve||0,reserveFor(c));}
function strategyReserve(s,c){const p=CLUB_STRATEGIES[s.owner?.strategy?.key];return Math.max(s.owner?.reserve||0,reserveFor(c),p?Math.round(c.finance.revenue*p.reserve):0)+(s.owner?.club===c.id?s.owner?.boardMandate?.extraReserve||0:0);}
function strategyWageRoom(s,c){
 const p=CLUB_STRATEGIES[s.owner?.strategy?.key],g=s.ops?.gov,f=g?.football,mode=g?.mandates?.technical?.payroll;
 const cap=f?.year===s.year&&c.id===s.owner?.club&&["flat","half"].includes(mode)
   ?f.payroll+(mode==="half"?Math.floor(f.room/2):0)-payroll(c):Infinity;
 return Math.max(0,Math.min(cap,wageRoom(c),p?Math.floor(c.finance.revenue*p.wages/52-payroll(c)):Infinity,boardWageRoom(s,c)));}
function capitalAllowance(s,c,role){const b=clubBudget(s),mode=s.owner.capitalPriority||"balanced";return Math.floor(b.available*(mode==="recovery"?.35:mode==="football"&&role==="infrastructure"?.30:mode==="infrastructure"&&role==="technical"?.35:1));}
function strategyCanSign(s,c,fee,wage){if(s.owner?.boardMandate&&c.id===s.owner.club&&!boardWithin(s,fee,wage,false))return false;if(!s.owner.strategy&&!s.owner.capitalPriority&&!s.ops?.development?.order)return true;const b=clubBudget(s),remaining=Math.max(0,WEEKS-s.week)+summerRemaining(s),share=capitalAllowance(s,c,"technical")/Math.max(1,b.available);return wage<=b.wageRoom&&fee+wage*b.troughWeeks<=b.troughRoom*Math.min(1,share)&&fee+wage*remaining<=b.endRoom*Math.min(1,share);}
function clubBudget(s){
 const c=own(s),f=c.finance,p=CLUB_STRATEGIES[s.owner.strategy?.key],l=s.leagues[c.league],base=newFinance(c,l),e=estateSummary(c),remaining=s.phase==="complete"?0:Math.max(0,WEEKS-s.week);
 // Forecast only actual outstanding home league fixtures; a saved calendar
 // may differ from the standard schedule, and attendance is not a schedule.
 const homeGames=s.phase==="complete"?0:(s.schedules[l.id]||[]).slice(s.playedRounds[l.id]||0).reduce((n,round)=>n+round.filter(([h])=>h===c.id).length,0),gate=base.gateEstimate/Math.max(1,l.size-1)*homeGames;
 const periods=financePeriods(s),summer=summerRemaining(s),weekly=weeklyOperating(c,base,periods),academy=academyCost(c),recurring=weekly.income*(remaining+summer)+gate,operating=(weekly.expense+academy)*(remaining+summer);
 // Project amortisation and overdraft interest week by week, without
 // touching the live accounts. Matchday receipts precede weekly settlement.
 const loans=(c.estate?.loans||[]).map(x=>({...x})),rounds=s.schedules[l.id]||[],perGate=base.gateEstimate/Math.max(1,l.size-1);
 let projected=f.cash,index=s.playedRounds[l.id]||0,debt=0,lowest=f.cash,firstNegative=f.cash<0?s.week:null;const series=[];
 for(let week=s.week+1-summer;week<=s.week+remaining;week++){
  const target=week<=s.week?index:roundTarget(s,rounds,week);let home=0;
  while(index<target){const n=rounds[index++].filter(([h])=>h===c.id).length;home+=n;projected+=n*perGate;}
  let charge=Math.max(0,-projected)*.065/periods;
  for(const loan of loans){const principal=Math.min(loan.balance,loan.principal*WEEKS/periods);charge+=principal+loan.balance*loan.rate/periods;loan.balance-=principal;}
  debt+=charge;projected+=weekly.income-weekly.expense-academy-charge;
  lowest=Math.min(lowest,projected);if(firstNegative===null&&projected<0)firstNegative=week;
  series.push({week,home,cash:Math.round(projected)});
 }
 const end=f.cash+recurring-operating-debt,reserve=strategyReserve(s,c),annualOperating=weekly.income*periods+base.gateEstimate-(weekly.expense+academy)*periods-e.annualDebt;
 // Only the unpaid club share competes with recruitment. No cash moves here.
 // Protect this season's scheduled club loan payments from the TD.
 // They are settled by the club calendar, never deducted here from cash.
 const clubService=Math.ceil((s.ops?.loans||[]).reduce((total,l)=>{
   const payment=l.principal/(52*l.years);
   let balance=l.balance;
   for(let i=0;i<series.length&&balance>.5;i++){
     const part=Math.min(balance,payment);
     total+=part+balance*l.rate/52;balance-=part;
   }
   return total;
 },0));
 const planReserve=(s.ops?.development?.order?.limit||0)+clubService;
 const worksReserve=Math.ceil((s.ops?.projects||[]).reduce((n,x)=>n+(x.protectedFunds&&x.status!=="awaiting-grant"&&x.status!=="held"?Math.max(0,x.cost-(x.grantAmount||0)-x.paid):0),0));
 return {clubService,worksReserve,series,perGate:Math.round(perGate),weeklyIncome:Math.round(weekly.income),weeklyExpense:Math.round(weekly.expense+academy),revenue:base.revenue,remainingIncome:Math.round(recurring),remainingCosts:Math.round(operating+debt),endCash:Math.round(end),minimumCash:Math.round(lowest),firstNegativeWeek:firstNegative,reserve,wageRoom:strategyWageRoom(s,c),available:Math.max(0,Math.floor(Math.min(lowest-baseReserve(s,c),end-reserve)-worksReserve-planReserve)),troughWeeks:Math.max(1,series.findIndex(x=>x.cash===Math.round(lowest))+1),endRoom:Math.floor(end-reserve-worksReserve-planReserve),troughRoom:Math.floor(lowest-baseReserve(s,c)-worksReserve-planReserve),annualOperating:Math.round(annualOperating),years:[0,1,2].map(i=>({year:s.year+i,cash:Math.round(end+i*annualOperating)})),wageTarget:p?.wages||.78};
}
function strategyStatus(s){
 const plan=clubStrategy(s);if(!plan)return null;const c=own(s),p=CLUB_STRATEGIES[plan.key],m=strategyMetrics(s,c),b=plan.baseline;
 const pct=(a,v)=>Math.round((a-v)/Math.max(1,v)*100),delta={value:pct(m.value,b.value),supporters:pct(m.supporters,b.supporters),strength:Math.round((m.strength-b.strength)*10)/10,cash:m.cash-b.cash,homegrown:m.minutes?Math.round(m.homegrownMinutes/m.minutes*100):0,specialists:m.specialists-b.specialists};
 const targets=plan.key==="talent"?[{label:"Squad value growth",actual:delta.value,target:20,unit:"%"},{label:"Net transfer receipts (plan)",actual:(plan.netTransfers||0)+(plan.history.some(h=>h.year===s.year)?0:m.sales-m.purchases-(plan.seasonStartNet||0)),target:0,unit:"€"}]:plan.key==="homegrown"?[{label:"Academy graduate minutes",actual:delta.homegrown,target:15,unit:"%"},{label:"Academy levels added",actual:m.academy-b.academy,target:Math.min(2,5-b.academy),unit:""}]:plan.key==="powerhouse"?[{label:"Squad strength gain",actual:delta.strength,target:3,unit:"pts"},{label:"League tier improvement",actual:b.tier-m.tier,target:b.tier>1?1:0,unit:""}]:plan.key==="people"?[{label:"Supporter growth",actual:delta.supporters,target:20,unit:"%"}]:plan.key==="sustainable"?[{label:"Cash reserve",actual:m.cash,target:strategyReserve(s,c),unit:"€"},{label:"Annual operating forecast",actual:clubBudget(s).annualOperating,target:0,unit:"€"}]:[{label:"Specialist facility levels added",actual:delta.specialists,target:Math.min(4,20-b.specialists),unit:""}];
 const budget=clubBudget(s),projects=p.projects.map(type=>{const q=projectQuote(c,type),fx=projectEffect(s,c,type);return {type,name:q.name,cost:q.cost,available:q.available&&q.cost<=budget.available,effect:fx.text};});
 return {key:plan.key,name:p.name,goal:p.goal,start:plan.start,end:plan.end,completed:!!plan.completed,targets:plan.completed?plan.history[0].targets:targets,projects,coachAligned:c.coach?.style===p.coach,preferredCoach:p.coach,recruitmentAligned:(s.owner.recruitmentPolicy||"balanced")===p.recruitment,preferredRecruitment:p.recruitment,budget,history:plan.history||[]};
}
function setClubStrategy(s,key){
 live(s);if(!Object.hasOwn(CLUB_STRATEGIES,key))throw Error("Unknown club strategy");
 const o=s.owner,c=own(s),old=o.strategy;
 if(old&&old.key===key&&s.year<=old.end)return old;
 if(old){o.strategyArchive=o.strategyArchive||[];o.strategyArchive.unshift({...old,closed:s.year});o.strategyArchive=o.strategyArchive.slice(0,8);}
 o.strategy={key,start:s.year,end:s.year+2,baseline:strategyMetrics(s,c),netTransfers:0,seasonStartNet:(c.finance.feesIn||0)-(c.finance.feesOut||0),history:[]};
 setRecruitmentPolicy(s,CLUB_STRATEGIES[key].recruitment);const annual=departmentSeason(s);annual.plans={};departmentPlan(s);departmentEvent(s,"club","strategy",CLUB_STRATEGIES[key].name);
 logOwner(s,"Three-season strategy: "+CLUB_STRATEGIES[key].name+".");return o.strategy;
}
function reviewClubStrategy(s){
 const plan=clubStrategy(s);if(!plan)return;
 if(plan.history.some(h=>h.year===s.year)||s.year>plan.end)return;const status=strategyStatus(s);plan.history.unshift({year:s.year,targets:status.targets,forecast:status.budget.endCash,coachAligned:status.coachAligned,recruitmentAligned:status.recruitmentAligned});plan.history=plan.history.slice(0,12);
 const c=own(s);plan.netTransfers+=(c.finance.feesIn||0)-(c.finance.feesOut||0)-(plan.seasonStartNet||0);plan.seasonStartNet=0;if(s.year>=plan.end)plan.completed=true;
 logOwner(s,"Strategy review: "+status.targets.filter(t=>t.actual>=t.target).length+"/"+status.targets.length+" targets reached"+(s.year>=plan.end?"; three-season plan complete":"")+".");
}
function objectiveFor(s,c){
 const l=s.leagues[c.league],size=l.size,paper=c.expectedRank||Math.ceil(size/2);
 // Expectations follow the club's standing, not this summer's squad: they are
 // anchored when you take over or change division. Improving the squad makes the
 // target easier to reach; letting it decline makes it harder.
 const o=s.owner;if(o&&(!o.baseline||o.baseline.league!==l.id))o.baseline={league:l.id,expected:paper};
 const expected=o?.baseline?.expected||paper;
 // Expectations ratchet: after a strong season supporters expect at least a
 // similar finish, even if the squad on paper says otherwise.
 const last=(s.owner?.history||[]).find(h=>h.league===l.id);
 const target=clamp(last?Math.min(expected,Math.round((expected+last.rank+3)/2)):expected,1,size-3);
 const text=target<=3?"Challenge at the top: finish in the top "+target:target>=size-3?"Survive: finish above the bottom three ("+target+"th or higher)":"Finish in the top "+target;
 return {year:s.year,league:l.id,target,expected,paper,size,text};
}
// Season ambition: before the first match the owner may aim lower or higher than
// the board's target. Aiming low disappoints supporters now and earns little;
// aiming high excites them now and pays more, but the bar is harder to clear.
const AMBITIONS={
 safe:{name:"Play it safe",shift:3,now:-5,reward:.5,penalty:1.25,text:"Supporters are disappointed by the modest aim."},
 board:{name:"The board's target",shift:0,now:0,reward:1,penalty:1,text:"You accept the board's target."},
 bold:{name:"Go for it",shift:-3,now:5,reward:1.75,penalty:1,text:"Supporters are excited by your ambition."}
};
function ambitionOptions(s){
 const o=s.owner,obj=o?.objective;if(!obj)return [];const base=obj.base??obj.target,size=obj.size||s.leagues[obj.league].size;
 return Object.entries(AMBITIONS).map(([key,a])=>({key,...a,target:clamp(base+a.shift,1,size-3)}));
}
function ambitionOpen(s){const o=s.owner,obj=o?.objective;return !!(obj&&!o.ended&&obj.year===s.year&&!obj.ambition&&s.phase==="summer"&&(s.playedRounds?.[obj.league]||0)===0);}
function setAmbition(s,key){
 live(s);if(!ambitionOpen(s))throw Error("Ambition can only be set before the season starts");
 const o=s.owner,obj=o.objective,x=ambitionOptions(s).find(a=>a.key===key);if(!x)throw Error("Unknown ambition");
 obj.base=obj.base??obj.target;obj.target=x.target;obj.ambition=key;obj.reward=x.reward;obj.penalty=x.penalty;
 const size=obj.size||s.leagues[obj.league].size;
 obj.text=x.target<=3?"Challenge at the top: finish in the top "+x.target:x.target>=size-3?"Survive: finish above the bottom three ("+x.target+"th or higher)":"Finish in the top "+x.target;
 if(x.now){shiftConfidence(s,x.now,x.name+": "+x.text);shiftStakeholder(s,"fans",x.now,x.name+": "+x.text);}
 logOwner(s,"Season ambition: "+x.name.toLowerCase()+". Target: "+obj.text+".");
 return obj;
}
// ---- Stakeholders: three groups the owner must keep on side to survive the annual meeting. ----
// Fans = supporter sentiment (it already drives attendance), board = confidence,
// staff = the department heads and coach. Each wants different things.
const STAKE_ROLES=["technical","infrastructure","finance","commercial"];
function staffMood(s){const o=s.owner;if(o.staffMood==null)o.staffMood=60;return o.staffMood;}
function shiftStakeholder(s,who,delta,reason){
 const o=s.owner;if(!o||o.ended||!delta)return;
 if(who==="board")shiftConfidence(s,delta,null);
 else if(who==="fans"){const st=supporterState(own(s));st.sentiment=clamp(Math.round((st.sentiment+delta)*10)/10,0,100);}
 else o.staffMood=clamp(Math.round((staffMood(s)+delta)*10)/10,0,100);
 if(reason){o.moodLog=o.moodLog||[];o.moodLog.unshift({year:s.year,week:s.week,who,delta:Math.round(delta*10)/10,reason});o.moodLog=o.moodLog.slice(0,80);}
}
function starPlayer(c){return c.players.slice().sort((a,b)=>b.rating-a.rating)[0];}
function demandsFor(s){
 const o=s.owner,c=own(s),star=starPlayer(c),d=departmentDesk(s),free=STAKE_ROLES.filter(r=>d[r]?.authority==="delegate").length;
 return {year:s.year,list:[
  {who:"fans",kind:"keep",id:star?.id,name:star?.name,text:"Keep "+(star?.name||"our best player")+" at the club"},
  free<2?{who:"staff",kind:"trust",n:2,text:"Let at least two departments decide for themselves"}:{who:"staff",kind:"backing",text:"Back our advice: say yes more often than no"},
  {who:"board",kind:"cash",start:Math.round(c.finance.cash),text:"Do not end the season with less money than you started with"}
 ]};
}
function ensureDemands(s){const o=s.owner;if(o&&!o.ended&&(!o.demands||o.demands.year!==s.year)&&s.phase!=="complete"){o.demands=demandsFor(s);o.backing={year:s.year,yes:0,no:0};o.eventsUsed=[];}return o?.demands;}
function demandStatus(s,x){
 const o=s.owner,c=own(s);
 if(x.kind==="keep")return c.players.some(p=>p.id===x.id);
 if(x.kind==="trust"){const d=departmentDesk(s);return STAKE_ROLES.filter(r=>d[r]?.authority==="delegate").length>=x.n;}
 if(x.kind==="backing"){const b=o.backing||{yes:0,no:0};return b.yes>=b.no;}
 if(x.kind==="cash")return c.finance.cash>=x.start;
 return false;
}
function backing(s,yes){const o=s.owner;if(!o.backing||o.backing.year!==s.year)o.backing={year:s.year,yes:0,no:0};o.backing[yes?"yes":"no"]++;}
// In-season choices: roughly every seven league weeks something comes up that
// pulls the three groups in different directions. Deterministic (no shared RNG).
const EVENT_KINDS=["raise","protest","coach","budget","community"];
function eventCandidates(s){
 const o=s.owner,c=own(s),star=starPlayer(c),t=c.ticketing||{policy:"balanced"},mine=s.results.filter(r=>r.h===c.id||r.a===c.id).slice(-5),lost=mine.filter(r=>(r.h===c.id?r.hg<r.ag:r.ag<r.hg)).length,rev=Math.max(20000,c.finance.revenue||0),used=o.eventsUsed||[];
 const out=[];
 if(!s.ops?.gov?.football&&star&&star.contractEnd>s.year)out.push({kind:"raise",player:star.id,name:star.name,wage:Math.round(star.wage*1.35/100)*100,old:star.wage});
 if(t.policy!=="accessible"&&supporterState(c).sentiment<58)out.push({kind:"protest",policy:t.policy});
 if(lost>=3&&c.coach){const cand=coachMarket(s).filter(x=>x.quality>=(c.coach.quality||50)).sort((a,b)=>b.quality-a.quality)[0];out.push({kind:"coach",coach:c.coach.name,candidate:cand?.id||null,candidateName:cand?.name||null});}
 out.push({kind:"budget",amount:Math.round(rev*.03/1000)*1000||5000});
 out.push({kind:"community",amount:Math.round(rev*.008/1000)*1000||2000});
 return out.filter(x=>!used.includes(x.kind));
}
function makeEvent(s){
 const o=s.owner,list=eventCandidates(s);if(!list.length)return;
 const x=list[(s.year*7+s.week)%list.length],now=recruitmentClock(s);
 o.event={...x,year:s.year,week:s.week,expires:now+3,status:"pending"};o.eventsUsed=(o.eventsUsed||[]).concat(x.kind);
 logOwner(s,eventTitle(o.event)+".");
}
function eventTitle(e){return {raise:e.name+" wants a pay rise",protest:"Supporters plan a protest about ticket prices",coach:"Pressure grows on coach "+e.coach,budget:"Your director of football asks for extra money",community:"Supporters ask for a community day"}[e.kind];}
// Each option: key, label and what it does. Effects are applied in decideEvent.
function eventOptions(s,e){
 const o=s.owner,c=own(s);
 if(e.kind==="raise")return [{key:"pay",label:"Pay him",effects:{fans:4,staff:2,board:-4}},{key:"refuse",label:"Refuse",effects:{fans:-5,staff:-2,board:2}}];
 if(e.kind==="protest")return [{key:"cut",label:"Cut prices",effects:{fans:7,board:-4}},{key:"hold",label:"Hold firm",effects:{fans:-7,board:3}}];
 if(e.kind==="coach")return [{key:"back",label:"Back the coach",effects:{staff:5,board:-6,fans:-2}},{key:"sack",label:e.candidateName?"Sack him, appoint "+e.candidateName:"Sack him",effects:{staff:-5,board:4,fans:3},disabled:!e.candidate}];
 if(e.kind==="budget")return [{key:"give",label:"Put in your own money",effects:{staff:6,board:2},cost:e.amount,disabled:o.personal<e.amount},{key:"refuse",label:"Refuse",effects:{staff:-5,board:1}}];
 if(e.kind==="community")return [{key:"host",label:"Host it",effects:{fans:6,board:-1},cost:e.amount,disabled:c.finance.cash<e.amount},{key:"skip",label:"Not this year",effects:{fans:-3}}];
 return [];
}
function decideEvent(s,key,automatic=false){
 live(s);const o=s.owner,c=own(s),e=o.event;if(!e||e.status!=="pending")throw Error("Nothing to decide");
 const opt=eventOptions(s,e).find(x=>x.key===key);if(!opt||opt.disabled&&!automatic)throw Error("That option is not available");
 if(e.kind==="raise"&&key==="pay"){const p=c.players.find(p=>p.id===e.player);if(p)p.wage=e.wage;}
 if(e.kind==="protest"&&key==="cut"&&ticketingOptions(s).some(x=>x.key==="accessible"))decideTicketing(s,"accessible");
 // An unanswered dilemma must not crash the season when its coach candidate has gone.
 if(e.kind==="coach"&&key==="sack"){try{hireCoach(s,e.candidate);}catch(err){if(!automatic)throw err;e.status="expired";logOwner(s,"No answer: "+eventTitle(e)+": the candidate is no longer available.");return e;}}
 if(e.kind==="budget"&&key==="give")inject(s,e.amount);
 if(e.kind==="community"&&key==="host"){c.finance.cash-=e.amount;c.finance.expenses+=e.amount;}
 const title=eventTitle(e);
 for(const [who,d] of Object.entries(opt.effects))shiftStakeholder(s,who,d,title+": "+opt.label.toLowerCase());
 if(automatic)for(const who of ["fans","staff","board"])shiftStakeholder(s,who,-2,"No answer from you: "+title);
 e.status="decided";e.choice=key;e.automatic=automatic;o.eventHistory=o.eventHistory||[];o.eventHistory.unshift({...e,label:opt.label});o.eventHistory=o.eventHistory.slice(0,30);
 logOwner(s,(automatic?"No answer: ":"")+title+": "+opt.label+".");
 return e;
}
function stakeholderWeek(s){
 const o=s.owner;if(!o||o.ended||s.phase!=="league")return;ensureDemands(s);
 const d=departmentDesk(s),free=STAKE_ROLES.filter(r=>d[r]?.authority==="delegate").length;
 o.staffMood=clamp(Math.round((staffMood(s)+(free-2)*.12)*10)/10,0,100);
 const e=o.event,now=recruitmentClock(s);
 if(e?.status==="pending"&&now>e.expires){const opts=eventOptions(s,e);decideEvent(s,opts[opts.length-1].key,true);}
 if(o.event?.status!=="pending"&&(s.playedRounds?.[own(s).league]||0)>=4&&now>=(o.nextEvent||0)){makeEvent(s);o.nextEvent=now+7;}
}
// Season end: each group judges its demand, then the annual meeting votes.
function agmVote(s){
 const o=s.owner;if(!o||o.ended)return;const dm=o.demands;
 const results=(dm?.year===s.year?dm.list:[]).map(x=>{const met=demandStatus(s,x);shiftStakeholder(s,x.who,met?10:-10,(met?"Demand met: ":"Demand missed: ")+x.text);return {...x,met};});
 const st=stakeholders(s),votes={fans:st.fans>=40,staff:st.staff>=40,board:st.board>=40},against=Object.entries(votes).filter(([,v])=>!v).map(([k])=>k);
 const result=against.length<2?"backed":o.agmWarned?"removed":"warning";
 o.lastVote={year:s.year,votes,against,result,demands:results,fans:st.fans,staff:st.staff,board:st.board};
 o.votes=(o.votes||[]);o.votes.unshift(o.lastVote);o.votes=o.votes.slice(0,20);
 if(result==="backed"){if(!against.length)o.agmWarned=null;logOwner(s,"Annual meeting vote: backed ("+(3-against.length)+" of 3 groups).");}
 else if(result==="warning"){o.agmWarned=s.year;shiftConfidence(s,-5,"Vote of no confidence: "+against.join(" and ")+" voted against you. A second defeat costs you the club");logOwner(s,"Vote of no confidence: "+against.join(" and ")+" voted against you. Final warning.");}
 else endTenure(s,"Voted out at the annual meeting by the "+against.join(" and "));
}
function stakeholders(s){
 const o=s.owner;if(!o)return null;const c=own(s);ensureDemands(s);
 const dm=o.demands?.list||[];
 return {fans:Math.round(supporterState(c).sentiment),staff:Math.round(staffMood(s)),board:Math.round(o.confidence),demands:dm.map(x=>({...x,met:demandStatus(s,x)})),event:o.event?.status==="pending"?{...o.event,title:eventTitle(o.event),options:eventOptions(s,o.event)}:null,warned:o.agmWarned||null,lastVote:o.lastVote||null,log:o.moodLog||[]};
}
function ownerRank(s){const c=own(s);return sortedTable(s,c.league).findIndex(x=>x.id===c.id)+1;}
function shiftConfidence(s,delta,reason){
 const o=s.owner,before=o.confidence;o.confidence=clamp(Math.round((o.confidence+delta)*10)/10,0,100);
 if(reason){o.verdicts=o.verdicts||[];o.verdicts.unshift({year:s.year,week:s.week,delta:Math.round(o.confidence-before),reason});o.verdicts=o.verdicts.slice(0,40);}
 if(o.confidence<=0&&!o.ended)endTenure(s,reason||"Supporters and sponsors lost all confidence");
 else if(o.confidence<20&&o.warned<2){o.warned=2;logOwner(s,"Crisis: supporters protest and sponsors threaten to walk away. Confidence "+Math.round(o.confidence)+"/100.");}
 else if(o.confidence<35&&o.warned<1){o.warned=1;logOwner(s,"Warning: confidence in your leadership is falling ("+Math.round(o.confidence)+"/100).");}
 else if(o.confidence>=45)o.warned=0;
}
// Department heads use the existing engines; no parallel recruitment or construction.
const LEADER_ROLES=["technical","infrastructure","finance","commercial"];
const LEADER_PROFILES={commercial:["Community","Partnerships","Growth","Balanced"],finance:["Liquidity","Growth","Efficiency","Balanced"],technical:["Development","Results","Trading","Balanced"],infrastructure:["Maintenance","Expansion","Efficiency","Balanced"]};
function leaderProfile(c,p,role){
 const id=p.id,q=p.quality,skill=k=>clamp(Math.round(q+(hash01(id+":"+k)-.5)*24),20,99);
 p.skills=p.skills||Object.fromEntries((role==="technical"?["planning","negotiation","development"]:role==="finance"?["forecasting","cost control","funding"]:role==="commercial"?["sales","negotiation","relationships"]:["engineering","finance","delivery"]).map(k=>[k,skill(k)]));
 p.philosophy=p.philosophy||LEADER_PROFILES[role][Math.floor(hash01(id+":philosophy")*4)];
 p.ambition=p.ambition??skill("ambition");p.loyalty=p.loyalty??skill("loyalty");p.risk=p.risk??skill("risk");
 p.experience=p.experience??Math.max(1,(p.age||40)-32);p.wage=p.wage??0;p.employment=p.employment||(p.wage?"Paid":"Volunteer");return p;
}
function departmentPayroll(c){return Object.values(c.departmentLeaders||{}).reduce((n,p)=>n+(p.wage||0),0)+(c.scoutNetwork||[]).filter(p=>p.boardHire).reduce((n,p)=>n+(p.wage||0),0);}
// Rolling league evidence, independent of the chairman's declared transfer policy.
function footballRecord(c){
 const rows=c.leagueProfile||[],sum=k=>rows.reduce((n,x)=>n+x[k],0),mins=sum("total");
 const pct=k=>mins?Math.round(100*sum(k)/mins):0;
 const youth=pct("youth"),home=pct("home"),senior=pct("senior");
 const known=rows.length>=6&&mins>0;
 const label=!known?"Taking shape":home>=20?"Academy pathway":youth>=35?"Young first team":senior>=60?"Experienced core":"Mixed squad";
 const fit=!known?null:home>=20||youth>=35?"Development":senior>=60?"Results":"Balanced";
 return {games:rows.length,youth,home,senior,label,fit};
}
function recordLeagueProfile(c,marks){
 const row={total:0,home:0,youth:0,senior:0};
 for(const x of marks){
   if(!(x.minutes>0))continue;
   row.total+=x.minutes;
   if(x.age!=null&&x.age<=23)row.youth+=x.minutes;
   if(x.age>=27)row.senior+=x.minutes;
   if(c.players.some(p=>p.id===x.id&&p.academyClub===c.id))row.home+=x.minutes;
 }
 if(row.total)c.leagueProfile=[...(c.leagueProfile||[]),row].slice(-12);
}
function departmentMarket(s,role){
 if(!LEADER_ROLES.includes(role))throw Error("Unknown role");const c=own(s),people=ensureDepartmentLeaders(c),base=people[role].quality,small=lowTier(c);
 const pool=LEADER_PROFILES[role].map((philosophy,i)=>{
 const id="leader:"+c.id+":"+role+":"+s.year+":"+i,q=clamp(Math.round(Math.min(reputation(c)+22,base+[-5,4,9,1][i])),20,95);
 const wage=small&&i===0?0:Math.max(small?10:300,Math.round(c.finance.revenue*(small?.008:.012)*[.65,.9,1.45,1][i]/52));
 const p=leaderProfile(c,staffIdentity({id,quality:q,philosophy,wage,employment:wage?(small?"Part-time":"Full-time"):"Volunteer",real:false},c,role),role);
 p.contractEnd=s.year+(i===2?3:2);p.previousRole=role==="technical"?["Youth coordinator","Assistant coach","Recruitment lead","Technical coordinator"][i]:role==="finance"?["Treasurer","Financial controller","Accountant","Finance manager"][i]:role==="commercial"?["Club volunteer","Account executive","Partnerships manager","Commercial coordinator"][i]:["Grounds coordinator","Facilities supervisor","Project manager","Operations coordinator"][i];
 p.willing=q<=reputation(c)+22&&!(p.ambition>85&&reputation(c)<30);return p;
 });
 // A proven first-team pathway attracts a specialist. The post needs funded analyst support.
 const style=role==="technical"&&footballRecord(c).fit;
 if(style&&s.ops?.depts?.technical){
   const id="specialist:"+c.id+":"+s.year+":"+style;
   const quality=clamp(tierReputation(c)+24,30,95);
   const wage=Math.max(small?30:500,Math.round(c.finance.revenue*.022/52));
   const p=leaderProfile(c,staffIdentity({id,quality,philosophy:style,wage,employment:small?"Part-time":"Full-time",real:false},c,role),role);
   const minRep=Math.max(5,quality-27);
   const reason=s.ops.depts.technical.level<1?"Needs an analyst in post":reputation(c)<minRep?"Needs reputation "+minRep:"";
   pool.push({...p,contractEnd:s.year+3,previousRole:"First-team planning lead",reason,willing:!reason,specialist:true});
 }
 return pool.filter(p=>p.id!==people[role].id);
}
function departmentContractQuote(s,role,id){
 const c=own(s),old=ensureDepartmentLeaders(c)[role];if(!old)throw Error("Unknown role");
 const p=id?departmentMarket(s,role).find(x=>x.id===id):null;
 if(id&&!p)throw Error("Candidate unavailable");
 const compensation=Math.round((old.wage||0)*Math.min(26,Math.max(0,((old.contractEnd??s.year)-s.year)*52)));
 const fee=compensation+(p?.wage||0)*4,delta=(p?.wage||0)-(old.wage||0),b=clubBudget(s),remaining=Math.max(0,WEEKS-s.week)*52/WEEKS;
 return {candidate:p,compensation,fee,weeklyChange:delta,affordable:fee<=b.available&&fee+Math.max(0,delta)*remaining<=b.available&&(!p||p.willing)};
}
function appointDepartmentLeader(s,role,id){
 live(s);if(s.phase==="complete")throw Error("Start next season first");const c=own(s),q=departmentContractQuote(s,role,id);if(!q.affordable)throw Error("Insufficient budget or candidate not interested");
 const old=ensureDepartmentLeaders(c)[role],p=q.candidate;
 c.finance.cash-=q.fee;c.finance.expenses+=q.fee;
 c.departmentLeaders[role]=p?{...p,appointed:s.year}:leaderProfile(c,staffIdentity({id:"interim:"+c.id+":"+role+":"+s.year+":"+s.week,quality:Math.max(20,old.quality-15),wage:0,employment:"Interim volunteer",real:false},c,role),role);
 const d=departmentDesk(s)[role];d.next=0;d.last=null;if(role==="commercial")delete d.search;
 if(role==="technical"){const b=recruitmentDesk(s).brief;if(b&&["ready","approved","scouting"].includes(b.status)&&b.authority!=="owner"){b.status="expired";recruitmentDesk(s).next=0;} }
 else if(d.proposal?.status==="ready")d.proposal.status="expired";
 s.staffLog.unshift({year:s.year,week:s.week,window:s.phase,club:c.id,role,before:old.name,after:c.departmentLeaders[role].name});
 logOwner(s,(p?"Appointed ":"Replaced with interim ")+c.departmentLeaders[role].name+" · "+role+" · "+euro(q.fee));if(role==="technical")sportingMandate(s);return q;
}
function ensureDepartmentLeaders(c){
 c.departmentLeaders=c.departmentLeaders||{};
 for(const role of LEADER_ROLES)if(!c.departmentLeaders[role]){
 const id="staff:"+c.id+":"+role,base=role==="technical"?(c.staff?.recruitment||40):Math.round((c.staff?.medical||40)*.6+(c.staff?.assistant||40)*.4);
 c.departmentLeaders[role]=staffIdentity({id,real:false,quality:clamp(Math.round(base+(hash01(id+":quality")-.5)*16),20,95)},c,role);
 }
 for(const role of LEADER_ROLES)leaderProfile(c,c.departmentLeaders[role],role);
 return c.departmentLeaders;
}
function departmentDesk(s){
 const c=own(s);ensureDepartmentLeaders(c);
 const d=s.owner.departments||(s.owner.departments={technical:{authority:"ask",last:null},infrastructure:{authority:"ask",last:null,proposal:null,history:[]}});d.finance=d.finance||{authority:"ask",last:null,proposal:null,history:[]};d.commercial=d.commercial||{authority:"ask",last:null,proposal:null,history:[]};return d;
}
function departmentStatus(s){
 const c=own(s),d=departmentDesk(s),leaders=ensureDepartmentLeaders(c);
 return {technical:{...d.technical,person:leaders.technical,authority:s.owner.delegate?"delegate":"ask"},infrastructure:{...d.infrastructure,person:leaders.infrastructure},finance:{...d.finance,person:leaders.finance},commercial:{...d.commercial,person:leaders.commercial}};
}
function setDepartmentAuthority(s,role,authority){
 live(s);if(!["ask","delegate"].includes(authority))throw Error("Unknown authority");
 const d=departmentDesk(s);if(role==="technical"){setRecruitmentAuthority(s,authority==="delegate");d.technical.authority=authority;}else if(role==="infrastructure"||role==="finance"||role==="commercial"){d[role].authority=authority;}else throw Error("Unknown department");
 logOwner(s,role+" authority: "+authority+".");
}
function infrastructureProposal(s){
 const c=own(s),e=estateSummary(c),plan=CLUB_STRATEGIES[s.owner.strategy?.key],budget=clubBudget(s),choices=[];
 const add=(q,kind,index,priority,reason)=>{
 if(!q||!q.available)return;
 const limit=capitalAllowance(s,c,"infrastructure"),financed=kind!=="facility"&&q.cost>limit&&q.loan>0&&q.cost-q.loan+q.annualDebt<=limit;
 choices.push({kind,index,type:q.type,name:q.name,cost:q.cost,weeks:q.weeks,priority,reason,finance:financed,loan:financed?q.loan:0,annualDebt:financed?q.annualDebt:0,affordable:q.cost<=limit||financed});
 };
 const landFor=(q,priority)=>{if(q&&(q.prerequisite==="Not enough land"||q.reason==="Not enough land"))add(estateQuote(s,c,"land"),"estate-land",0,priority,"Acquire land to unlock "+q.name);};
 for(let i=0;i<e.stands.length;i++){const st=e.stands[i];if(st.condition< (ensureDepartmentLeaders(c).infrastructure.philosophy==="Maintenance"?75:65))add(estateQuote(s,c,"renovate",i),"estate",i,100-st.condition,"Stand condition "+st.condition+"%; prevent deterioration");}
 if(fanDemand(c)>e.capacity*1.1){const i=e.stands.reduce((best,x,j)=>x.seats<e.stands[best].seats?j:best,0);const q=estateQuote(s,c,"expand",i);landFor(q,27);add(q,"estate-expand",i,25,"Supporter demand exceeds capacity");}
 const priorities=plan?.projects||["training","academy","medical","commercial"];
 for(let i=0;i<priorities.length;i++){const type=priorities[i],q=projectQuote(c,type);if(q?.prerequisite?.startsWith("Requires")){const pre={analysis:"training",recovery:"medical",hospitality:"commercial"}[type];if(pre){const prerequisite=projectQuote(c,pre);landFor(prerequisite,24-i);add(prerequisite,"facility",null,20-i,"Prerequisite for "+q.name);}}landFor(q,23-i);add(q,"facility",null,20-i-(q?.level||0)*3,"Club development priority");}
 const leader=ensureDepartmentLeaders(c).infrastructure;for(const x of choices){if(leader.philosophy==="Expansion"&&x.kind==="estate-expand")x.priority+=15;if(leader.philosophy==="Efficiency")x.priority-=x.cost/Math.max(1,budget.revenue)*30;if(x.kind==="estate")x.priority+=(leader.skills.engineering-50)*.1;}
 choices.sort((a,b)=>b.priority-a.priority||a.cost-b.cost);
 return choices.find(q=>q.affordable)||choices[0]||null;
}
function decideInfrastructure(s,decision){
 live(s);const d=departmentDesk(s).infrastructure,p=d.proposal,c=own(s);
 if(!p||p.status!=="ready")throw Error("No infrastructure proposal");
 if(decision==="reject"){p.status="rejected";departmentEvent(s,"infrastructure","declined",p.name);d.next=recruitmentClock(s)+6;logOwner(s,"Infrastructure proposal declined.");return;}
 if(decision!=="approve")throw Error("Unknown decision");
 const kind=p.kind==="estate"?"renovate":p.kind==="estate-land"?"land":"expand";const q=p.kind==="facility"?projectQuote(c,p.type):estateQuote(s,c,kind,p.index);
 if(!q?.available||q.cost>p.cost||(p.finance&&(!q.loan||q.loan<p.loan))||q.cost-(p.finance?q.loan:0)+(p.finance?q.annualDebt:0)>capitalAllowance(s,c,"infrastructure")){p.status="blocked";p.reason="Cost, construction slots or forecast changed";departmentBlocker(s,"infrastructure",p.reason+" · "+p.name);logOwner(s,"Infrastructure: "+p.reason);return;}
 if(p.kind==="facility")invest(s,p.type);else buildEstate(s,kind,p.index,!!p.finance);
 p.status="started";departmentEvent(s,"infrastructure","started",p.name,p.cost);d.next=recruitmentClock(s)+1;logOwner(s,"Head of Infrastructure started "+p.name+".");
}
function departmentSeason(s){
 const o=s.owner,c=own(s);if(!o.departmentSeason||o.departmentSeason.year!==s.year){
 const e=estateSummary(c),g=growth(s);
 o.departmentSeason={year:s.year,fromWeek:s.week,baseline:{cash:c.finance.cash,strength:strength(c),value:g.value,supporters:g.supporters,capacity:e.capacity,condition:e.condition,land:e.land,facilities:{...c.facilities},wages:payroll(c),squad:c.players.length},events:[],counts:{},blockers:{},plans:{},lastStatus:{}};
 }return o.departmentSeason;
}
function departmentEvent(s,role,kind,detail,amount=0){
 if(!s.owner)return;const a=departmentSeason(s),key=role+":"+kind;
 a.counts[key]=(a.counts[key]||0)+1;a.events.push({week:s.week,role,kind,detail,amount});
}
function departmentBlocker(s,role,detail){
 const a=departmentSeason(s),key=role+":"+detail;if(a.lastStatus[role]===detail)return;
 a.lastStatus[role]=detail;a.blockers[key]={role,detail,week:s.week};departmentEvent(s,role,"blocker",detail);
}
// Four playing-week reporting periods, plus a short season-end close.
// Snapshots are recorded by the simulation, never generated by opening a view.
function monthlySnapshot(s){
 const c=own(s),f=c.finance,a=departmentSeason(s),row=s.tables[c.league]?.[c.id]||{};
 return {week:s.week,cash:f.cash,income:f.income||0,expenses:f.expenses||0,feesIn:f.feesIn||0,feesOut:f.feesOut||0,borrowed:f.borrowed||0,principal:f.principalPaid||0,interest:f.interestPaid||0,gate:c.fans?.gate||0,homeGames:c.fans?.homeGames||0,attendance:c.fans?.attendance||0,games:row.p||0,points:row.pts||0,wins:row.w||0,draws:row.d||0,losses:row.l||0,injuries:c.seasonInjuries||0,lost:c.seasonInjuryWeeks||0,academyPaid:c.academyProgramme?.paid||0,academySessions:c.academyProgramme?.sessions||0,eventIndex:a.events.length};
}
function monthlyBaseline(s){
 const o=s.owner;if(o.monthly?.year===s.year)return o.monthly;
 const baseline=monthlySnapshot(s);o.monthly={year:s.year,baseline,next:Math.min(WEEKS,Math.floor(s.week/4)*4+4),partial:s.week!==0};return o.monthly;
}
function monthlyResponse(s,kind){
 const m=s.owner?.monthlyConferences?.[0];if(!m||m.year!==s.year||s.week<m.week||!m.ownerReview)return;
 (m.responses||(m.responses=[])).push({week:s.week,kind});m.status="board-responded";
 // A response is not proof of resolution. Next closed report measures it.
}
function monthlyStatus(s){
 const o=s.owner||{};return {latest:o.monthlyReports?.[0]||null,reports:copy((o.monthlyReports||[]).slice(0,24)),next:o.monthly?.year===s.year&&s.phase!=="complete"?o.monthly.next:null,conference:o.monthlyConferences?.[0]||null,conferences:copy((o.monthlyConferences||[]).slice(0,24))};
}
function monthlyTick(s){
 const o=s.owner,m=monthlyBaseline(s);if(s.week<m.next||m.closed)return;
 const c=own(s),a=departmentSeason(s),start=m.baseline,end=monthlySnapshot(s),budget=clubBudget(s),d=departmentStatus(s),plan=squadPlan(s),contracts=contractPlan(s),loans=loanStatus(s);
 const delta=k=>end[k]-start[k],events=a.events.slice(start.eventIndex),roles=["technical","finance","commercial","infrastructure"];
 const between=w=>w>start.week||start.week===0&&w===0;
 // Window actions at the same week boundary belong to the following period.
 const transfers=s.transferLog.filter(t=>t.year===s.year&&(t.week>start.week||t.week===start.week&&t.window)&&t.week<=s.week);
 const previousIds=new Set(o.monthlyTransferKeys||[]),key=t=>[t.year,t.week,t.id,t.from,t.to].join("|"),fresh=transfers.filter(t=>!previousIds.has(key(t))&&(t.to===c.id||t.from===c.id&&!t.free));
 o.monthlyTransferKeys=[...previousIds,...fresh.map(key)].slice(-2400);
 const briefs=Object.values(o.recruitmentDesk?.boardBriefs||{}),scouting=Object.entries(o.scouting||{}).flatMap(([id,q])=>(q.reports||[]).filter(r=>r.fixture?.year===s.year&&between(r.fixture.week)&&r.fixture.week<=s.week||r.kind==="free-review"&&r.year===s.year&&between(r.week)&&r.week<=s.week).map(r=>({id,name:q.name,kind:r.kind||"fixture",week:r.fixture?.week??r.week,minutes:r.minutes||0,scout:r.scout})));
 const report={id:s.year+":"+s.week,year:s.year,fromWeek:start.week,throughWeek:s.week,partial:m.partial,final:s.phase==="complete",
  finance:{opening:start.cash,closing:end.cash,change:delta("cash"),income:delta("income"),expenses:delta("expenses"),feesIn:delta("feesIn"),feesOut:delta("feesOut"),borrowed:delta("borrowed"),principal:delta("principal"),interest:delta("interest"),other:delta("cash")-delta("income")+delta("expenses")-delta("feesIn")+delta("feesOut")-delta("borrowed")+delta("principal"),forecast:budget.endCash,minimum:budget.minimumCash,reserve:budget.reserve,available:budget.available,wageRoom:budget.wageRoom},
  firstTeam:{coach:c.coach?.name||"Vacant",games:delta("games"),points:delta("points"),wins:delta("wins"),draws:delta("draws"),losses:delta("losses"),rank:ownerRank(s),target:o.objective?.target},
  technical:{leader:d.technical.person.name,positions:plan.positions.map(n=>({pos:n.pos,depth:n.depth,projected:n.projected,target:n.target,gap:n.gap,succession:n.succession,concern:n.coachConcern,quality:copy(n.quality)})),incoming:fresh.filter(t=>t.to===c.id).map(t=>({...t})),outgoing:fresh.filter(t=>t.from===c.id&&!t.free).map(t=>({...t})),contracts:contracts.entries.filter(x=>x.expiring).map(x=>({name:x.name,pos:x.pos,decision:x.decision,reason:x.reason,end:x.end})),loans:copy(loans.active)},
  scouting:{reports:scouting,assignments:Object.values(o.scouting||{}).filter(q=>q.due!=null).map(q=>({name:q.name,scout:q.scoutId})),briefs:briefs.map(b=>({pos:b.pos,status:b.status,reason:b.reason,blocker:b.blocker||null,targets:b.targets.map(t=>({name:t.name,fee:t.fee,wage:t.wage,reports:t.reports||0,free:!!t.free}))}))},
  youth:{sessions:delta("academySessions"),cost:delta("academyPaid"),players:c.academyProgramme?.players.length||0,plans:copy(pathwayStatus(s).plans)},
  medical:{injuries:delta("injuries"),weeksLost:delta("lost"),unavailable:c.players.filter(p=>p.injury||p.ban).map(p=>({name:p.name,injury:p.injury||0,ban:p.ban||0}))},
  commercial:{gate:delta("gate"),homeGames:delta("homeGames"),attendance:delta("attendance"),leader:d.commercial.person.name,contracts:copy(commercialStatus(s).contracts)},
  infrastructure:{leader:d.infrastructure.person.name,projects:copy(c.projects),completed:copy((c.completedProjects||[]).filter(p=>p.completedYear===s.year&&between(p.completedWeek)&&p.completedWeek<=s.week))},
  departments:Object.fromEntries(roles.map(role=>[role,{leader:d[role].person.name,events:copy(events.filter(e=>e.role===role)),proposal:copy(d[role].proposal||null)}]))};
 o.monthlyReports=[report,...(o.monthlyReports||[])].slice(0,36);
 // The staff convene from the same closed report. No artificial choice, no
 // new spending, and no replacement of an existing football plan.
 if(o.boardMandate){
  const agenda=[],add=(role,detail,action,owner=false)=>agenda.push({role,detail,action,owner});
  if(report.finance.minimum<report.finance.reserve)add("finance","Projected minimum cash "+euro(report.finance.minimum)+" below reserve "+euro(report.finance.reserve),"Review funding and existing commitments",true);
  if(!boardCurrent(s))add("finance","No current-season financial mandate","Review the season perimeter",true);
  for(const n of report.technical.positions){
   const b=report.scouting.briefs.find(x=>x.pos===n.pos),item=footballItem(s,n.pos);
   if(n.gap||n.succession||n.concern==="Availability"||n.concern==="Immediate quality"||item?.status==="review"){
    const detail=n.pos+": "+n.projected+"/"+n.target+" projected; "+(b?.blocker||b?.status||item?.outcome||n.concern);
    add("technical",detail,b?.status==="ready"?"Review delegation or financial perimeter":"TD to continue succession and scouting",b?.status==="ready"||item?.status==="review");
   }
  }
  for(const x of report.technical.contracts.filter(x=>x.decision==="budget"))add("technical",x.name+": "+x.reason,"Finance and TD review contract capacity",true);
  if(!agenda.length)add("technical","No material change requiring intervention","Continue existing football plan");
  const meeting={id:report.id,year:s.year,week:s.week,reportId:report.id,attendees:[report.firstTeam.coach,report.technical.leader,d.finance.person.name,scoutNetwork(c)[0]?.name,c.academyProgramme?.coach.name].filter(Boolean),agenda,ownerReview:agenda.some(x=>x.owner),plan:copy(o.footballPlan||null),status:agenda.some(x=>x.owner)?"board-review":"staff-agreed"};
  o.monthlyConferences=[meeting,...(o.monthlyConferences||[])].slice(0,36);
 }
 m.baseline=end;m.partial=false;m.closed=s.phase==="complete";m.next=Math.min(WEEKS,s.week+4);
 logOwner(s,"Monthly department report: weeks "+start.week+"–"+s.week+" · "+delta("games")+" league matches · cash "+euro(delta("cash"))+(o.monthlyConferences?.[0]?.id===report.id&&o.monthlyConferences[0].ownerReview?" · football conference requests board review":""));
}
function departmentPlan(s){
 const c=own(s),a=departmentSeason(s),p=CLUB_STRATEGIES[s.owner.strategy?.key],e=estateSummary(c),g=growth(s);
 if(!a.plans.technical)a.plans.technical={needs:squadNeeds(c).map(n=>({pos:n.pos,depth:n.depth,weak:n.weak})),policy:s.owner.recruitmentPolicy||"balanced",goal:p?.goal||"Improve squad depth and quality within available resources"};
 if(!a.plans.infrastructure)a.plans.infrastructure={priorities:p?.projects||["training","academy","medical","commercial"],capacity:e.capacity,demand:g.supporters,goal:"Resolve land and maintenance constraints; deliver affordable development"};
 return a;
}
// Reviews follow the actual tenure of each employee; a replacement never inherits the predecessor's results.
function sportingMandate(s){
 const c=own(s),o=s.owner,a=o.sporting||(o.sporting={roles:{},history:[]}),td=ensureDepartmentLeaders(c).technical,row=s.tables[c.league]?.[c.id],b=clubBudget(s);
 const ids={technical:td.id,coach:c.coach?.id||c.coach?.name||"vacant"};
 for(const role of ["technical","coach"]){
 const old=a.roles[role];if(old?.year===s.year&&old.id===ids[role])continue;
 if(old?.review)a.history.unshift(copy(old.review));
 a.roles[role]={id:ids[role],name:role==="technical"?td.name:c.coach?.name||"Vacant",year:s.year,week:s.week,games:row?.p||0,points:row?.pts||0,strength:strength(c),depth:squadNeeds(c).filter(x=>x.depth>=FORMATION[x.pos]+1).length,rankTarget:o.objective?.target||c.expectedRank||1,affordable:b.available>0&&b.wageRoom>0,review:null,poor:0,next:recruitmentClock(s)+8};
 }
 a.history=a.history.slice(0,80);return a;
}
function sportingReview(s,role){
 const c=own(s),m=sportingMandate(s).roles[role],row=s.tables[c.league]?.[c.id],games=(row?.p||0)-m.games,points=(row?.pts||0)-m.points,rank=ownerRank(s),b=clubBudget(s),paths=pathwayStatus(s).plans.filter(x=>x.startWeek>=m.week&&x.expected>=90),contracts=contractPlan(s).entries;
 const item=(label,actual,target,met,eligible=true)=>({label,actual,target:eligible?target:null,met:eligible?met:null});
 const depth=squadNeeds(c).filter(x=>x.depth>=FORMATION[x.pos]+1).length,change=Math.round((strength(c)-m.strength)*10)/10,core=contracts.filter(x=>x.core&&x.expiring&&x.decision==="renew"&&s.owner.delegate).length;
 const youth=paths.length?Math.round(100*paths.filter(x=>x.minutes>=x.expected*.65||x.status==="Injured").length/paths.length):0;
 const minimum=Math.min(4,Math.max(2,Math.ceil((s.leagues[c.league].size*2-2)/4))),enough=games>=minimum,full=games>=Math.min(8,minimum*2),resources=m.affordable&&b.available>0;
 const items=role==="technical"?[
 item("Squad depth",depth,Math.min(4,m.depth+1),depth>=Math.min(4,m.depth+1),resources&&full&&s.owner.delegate),
 item("Squad quality change",change,0,change>=0,resources&&full&&s.owner.delegate),
 item("Affordable core renewals outstanding",core,0,core===0,enough&&s.owner.delegate),
 item("Development pathways on track",youth,60,youth>=60,full&&paths.length>0)
 ]:[
 item("League position",rank,m.rankTarget,rank<=m.rankTarget,full&&m.games===0),
 item("Points per match",games?Math.round(points/games*100)/100:0,1,points>=games,enough&&m.rankTarget<=Math.ceil(s.leagues[c.league].size/2)),
 item("Development pathways on track",youth,60,youth>=60,full&&paths.length>0)
 ];
 const rated=items.filter(x=>x.target!==null),score=rated.length>=2?Math.round(100*rated.filter(x=>x.met).length/rated.length):null;
 return {role,id:m.id,name:m.name,year:s.year,week:s.week,games,items,score,poor:m.poor,resourcesLimited:!resources,authorityLimited:role==="technical"&&!s.owner.delegate,recommendation:score===null?"Insufficient evidence":score>=67?"Retain":score>=50?"Monitor":"Improvement required"};
}
function updateSportingReviews(s,final=false){
 if(!s.owner)return;const a=sportingMandate(s),now=recruitmentClock(s);
 for(const role of ["technical","coach"]){
 const m=a.roles[role];if(!final&&now<m.next)continue;if(m.review?.year===s.year&&(m.review.week===s.week||(!final&&m.review.games===(s.tables[own(s).league]?.[own(s).id]?.p||0)-m.games)))continue;
 const r=sportingReview(s,role);m.next=now+8;if(r.score===null){m.review=r;continue;}
 m.poor=r.score<50?m.poor+1:0;r.poor=m.poor;
 if(m.poor>=2)r.recommendation="Owner review required";else if(m.decision==="retain"&&m.decisionWeek+8>s.week)r.recommendation="Improvement period";
 m.review=r;departmentEvent(s,"technical","staff-review",r.name+" · "+r.score+"% · "+r.recommendation);
 if(r.recommendation==="Owner review required"&&m.poor===2)logOwner(s,"Sporting review: "+r.name+" has missed objectives in two reviews. Owner decision required.");
 }
}
function sportingStatus(s){const a=sportingMandate(s);return {reviews:["technical","coach"].map(role=>a.roles[role].review||sportingReview(s,role)),history:a.history.slice(0,12)};}
function decideSportingReview(s,role,decision){
 live(s);const m=sportingMandate(s).roles[role];if(!m?.review||m.review.recommendation!=="Owner review required")throw Error("No pending staff review");
 if(decision!=="retain")throw Error("Review replacement candidates in Staff");
 m.decision="retain";m.decisionWeek=s.week;m.poor=0;m.review.recommendation="Improvement period";m.review.poor=0;
 departmentEvent(s,"technical","staff-mandate",m.name+" retained; eight-week improvement period");logOwner(s,m.name+" retained on an improvement mandate.");
}
function departmentPerformance(s,report){
 const c=own(s),a=departmentSeason(s),d=departmentStatus(s),p=CLUB_STRATEGIES[s.owner.strategy?.key];
 const goals=(role,items)=>{const rated=items.filter(x=>x.target!=null),score=rated.length?Math.round(100*rated.filter(x=>x.met).length/rated.length):null;return {role,score,items};};
 const adequate=report.technical.needs.filter(n=>n.depth>=FORMATION[n.pos]+1).length;
 const oldAdequate=report.technical.plan.needs.filter(n=>n.depth>=FORMATION[n.pos]+1).length;
 const initial=report.baseline.strength,improvement=report.current.strength-initial;
 const technical=goals("technical",[{label:"Positional depth",actual:adequate,target:Math.min(4,oldAdequate+1),met:adequate>=Math.min(4,oldAdequate+1)},{label:"First-team strength",actual:Math.round(improvement*10)/10,target:1,met:improvement>=1},{label:"Coach aligned with strategy",actual:!p||c.coach?.style===p.coach?1:0,target:p?1:null,met:!p||c.coach?.style===p.coach}]);
 const upgraded=Object.keys(report.current.facilities).filter(k=>report.current.facilities[k]>(report.baseline.facilities[k]||0)).length;
 const infrastructure=goals("infrastructure",[{label:"Facility improvements",actual:upgraded,target:1,met:upgraded>=1},{label:"Preserve stadium condition",actual:report.current.condition,target:Math.min(75,report.baseline.condition),met:report.current.condition>=Math.min(75,report.baseline.condition)},{label:"Protect cash reserve",actual:report.current.cash,target:report.finance.reserve,met:report.current.cash>=report.finance.reserve}]);
 return {technical,infrastructure};
}
function annualDepartmentReport(s,final=false){
 const c=own(s),a=departmentPlan(s),g=growth(s),e=estateSummary(c),f=c.finance,d=departmentStatus(s),b=clubBudget(s);
 const transfers=(s.transferLog||[]).filter(t=>t.year===s.year&&t.week>=a.fromWeek&&(t.from===c.id||t.to===c.id)),incoming=transfers.filter(t=>t.to===c.id),outgoing=transfers.filter(t=>t.from===c.id);
 const completed=(c.completedProjects||[]).filter(p=>p.completedYear===s.year&&p.completedWeek>=a.fromWeek),started=[...completed,...c.projects].filter(p=>p.startYear===s.year&&p.startWeek>=a.fromWeek);
 const report={year:s.year,fromWeek:a.fromWeek,throughWeek:s.week,final,rank:ownerRank(s),target:s.owner.objective?.target,confidence:s.owner.confidence,baseline:{...a.baseline},current:{cash:f.cash,strength:strength(c),value:g.value,supporters:g.supporters,capacity:e.capacity,condition:e.condition,land:e.land,facilities:{...c.facilities},wages:payroll(c),squad:c.players.length},technical:{leader:d.technical.person.name,plan:a.plans.technical,incoming,outgoing,needs:squadNeeds(c),current:d.technical.last,blocker:recruitmentDesk(s).brief?.blocker},infrastructure:{leader:d.infrastructure.person.name,plan:a.plans.infrastructure,started,completed,ongoing:c.projects.map(p=>({...p})),current:d.infrastructure.last,blocker:d.infrastructure.proposal?.status==="blocked"?d.infrastructure.proposal.reason:null},finance:{income:f.income,expenses:f.expenses,feesIn:f.feesIn,feesOut:f.feesOut,forecast:b.endCash,reserve:b.reserve,debt:e.debt,available:b.available},strategy:strategyStatus(s)?.targets||[],counts:{...a.counts},blockers:Object.values(a.blockers),events:a.events.slice()};
 report.commercial=copy(commercialStatus(s));report.commercial.ticketing=copy(ticketingStatus(s));if(final)updateSportingReviews(s,true);report.technical.meetings=copy(sportingMeetingStatus(s));report.technical.staffReviews=copy(sportingStatus(s));report.technical.loans=copy(loanStatus(s));report.technical.pathways=copy(pathwayStatus(s));report.technical.squadPlan=copy(squadPlan(s));report.technical.contracts=copy(contractPlan(s));report.finance.director=departmentStatus(s).finance.person.name;report.finance.recovery=copy(departmentStatus(s).finance.last||null);report.finance.efficiency=c.finance.efficiency||0;report.finance.actions=a.events.filter(x=>x.role==="finance");report.supporters=supporterOverview(c,s.year);report.performance=departmentPerformance(s,report);report.issues=copy(a.issues||[]);
 if(final){report.finance.forecast=f.cash;s.owner.departmentReports=s.owner.departmentReports||[];s.owner.departmentReports=s.owner.departmentReports.filter(x=>x.year!==s.year);s.owner.departmentReports.unshift(copy(report));}
 return report;
}
function coordinateDepartments(s){
 const c=own(s),a=departmentSeason(s),d=departmentDesk(s),now=recruitmentClock(s);
 if(a.coordinationNext>now)return;a.coordinationNext=now+4;
 const budget=clubBudget(s),p=CLUB_STRATEGIES[s.owner.strategy?.key],need=squadNeeds(c)[0],proposal=d.infrastructure.proposal,desk=recruitmentDesk(s),briefs=s.owner.boardMandate?Object.values(desk.boardBriefs||{}):[desk.brief].filter(Boolean);
 const issues=[];
 if(p&&c.coach?.style!==p.coach)issues.push({key:"coach",role:"technical",detail:"Coach philosophy conflicts with "+p.name,action:"Review coaching candidates in Staff"});
 if(proposal?.status==="ready"){
 const commitments=briefs.filter(b=>["ready","approved"].includes(b.status)).map(b=>b.targets.find(t=>t.id===(b.approved||b.recommendation))).filter(Boolean).reduce((n,t)=>n+t.fee+t.wage*52*Math.max(0,WEEKS-s.week)/WEEKS,0);
 if(commitments>0&&proposal.cost-(proposal.loan||0)+commitments>budget.available){
 issues.push({key:"capital",role:"club",detail:"Recruitment and "+proposal.name+" compete for available cash",action:"Prioritize squad or construction"});
 }
 }
 if(need.depth<FORMATION[need.pos]&&budget.wageRoom<=0)issues.push({key:"wages",role:"technical",detail:"Insufficient "+need.pos+" depth and no wage capacity",action:"Review surplus players and contracts"});
 if(proposal?.status==="blocked")issues.push({key:"funding",role:"infrastructure",detail:"Funding unavailable for "+proposal.name,action:"Preserve reserve; review cheaper maintenance or next capital cycle"});
 const old=a.issues||[];a.issues=issues;
 for(const x of issues)if(!old.some(y=>y.key===x.key&&y.detail===x.detail))departmentEvent(s,x.role,"coordination",x.detail);
}
function updateDepartments(s){
 if(!s.owner||s.owner.ended)return;updateCommercial(s);updateTicketing(s);updateFinance(s);updateContracts(s);updatePathways(s);updateLoans(s);updateSquadPlan(s);updateSportingMeeting(s);updateSportingReviews(s);const c=own(s),d=departmentDesk(s),now=recruitmentClock(s),people=ensureDepartmentLeaders(c);departmentPlan(s);
 if(d.technical.next==null||now>=d.technical.next){
 const n=squadNeeds(c)[0],plan=CLUB_STRATEGIES[s.owner.strategy?.key],alignment=!plan||plan.coach===c.coach?.style,injured=c.players.filter(p=>p.injury>0).length;
 const gaps=squadNeeds(c).slice(0,3),desk=recruitmentDesk(s),active=desk.brief;d.technical.last={year:s.year,week:s.week,priority:n.pos,depth:n.depth,injured,coachAligned:alignment,priorities:gaps.map(x=>({pos:x.pos,depth:x.depth,weak:x.weak})),recruitmentStatus:active?.status||"review pending",report:"Priority: "+n.pos+" · "+n.depth+" players · "+injured+" injured"+(alignment?"":" · Coach philosophy differs from club strategy")};
 departmentEvent(s,"technical","review",d.technical.last.report);d.technical.next=now+(people.technical.quality>=65?2:3);logOwner(s,people.technical.name+" (TD): "+d.technical.last.report);
 }
 coordinateDepartments(s);
 const i=d.infrastructure;if(i.proposal?.status==="ready"&&now-i.proposal.created>8){i.proposal.status="expired";}
 if(i.proposal?.status==="ready"){if(i.authority==="delegate"&&!departmentSeason(s).issues?.some(x=>x.key==="capital"))decideInfrastructure(s,"approve");return;}
 if(now<(i.next||0))return;i.next=now+(people.infrastructure.quality>=65?2:3);
 if(i.proposal){i.history.unshift(i.proposal);i.history=i.history.slice(0,12);}
 const p=infrastructureProposal(s);i.last={year:s.year,week:s.week,condition:estateSummary(c).condition,projects:c.projects.length,report:p?(p.affordable?"Recommended: ":"Funding gap "+euro(Math.max(0,p.cost-clubBudget(s).available))+" for ")+p.name:c.projects.length?"Construction underway: "+c.projects.map(x=>x.name+" ("+x.remaining+"w)").join(", "):"No available construction priority"};
 i.proposal=p?{...p,created:now,status:p.affordable?"ready":"blocked"}:null;
 departmentEvent(s,"infrastructure","review",i.last.report);if(p&&!p.affordable)departmentBlocker(s,"infrastructure","Funding required for "+p.name);else if(p)departmentSeason(s).lastStatus.infrastructure=null;logOwner(s,people.infrastructure.name+" (Infrastructure): "+i.last.report);
 if(i.authority==="delegate"&&i.proposal?.status==="ready"){coordinateDepartments(s);if(!departmentSeason(s).issues?.some(x=>x.key==="capital"))decideInfrastructure(s,"approve");}
}
function ownerWeek(s){
 const o=s.owner;if(!o||o.ended||s.phase!=="league"&&s.phase!=="complete")return;
 const c=own(s),obj=o.objective;if(!obj)return;
 let d=0;
 if(s.week>=8){const gap=ownerRank(s)-obj.target;d+=gap<=0?.1:gap>=3?-clamp((gap-2)*.2,.2,.6):0;}
 if(c.finance.cash<0)d-=1;
 o.trend=Math.round(((o.trend||0)+d)*10)/10;shiftConfidence(s,d,null);
 if(c.finance.cash<0&&!o.debtWarned){o.debtWarned=true;logOwner(s,"The club is overdrawn. Every week in the red costs confidence.");}
 if(c.finance.cash>=0)o.debtWarned=false;
 stakeholderWeek(s);
}
function seasonVerdict(s,rank){
 const o=s.owner;if(o.ended||!o.objective)return;
 const obj=o.objective,gap=rank-obj.target;
 // One or two places short is a disappointment; far short is a failure.
 const raw=gap<=0?Math.min(20,8+2*-gap):gap<=2?-5*gap:-Math.min(40,10+5*(gap-2)),delta=Math.round(raw*(raw>0?obj.reward??1:obj.penalty??1));
 o.history=o.history||[];o.history.unshift({year:s.year,league:obj.league,target:obj.target,rank,met:gap<=0,confidence:null});
 shiftConfidence(s,delta,gap<=0?"Objective met: finished #"+rank+" (target top "+obj.target+")":"Objective missed: finished #"+rank+" (target top "+obj.target+")");
 o.history[0].confidence=Math.round(o.confidence);
 logOwner(s,(gap<=0?"Objective met":"Objective missed")+": #"+rank+" against a target of top "+obj.target+". Confidence "+Math.round(o.confidence)+"/100.");
 agmVote(s);
}
function ownerNewSeason(s,oldTier){
 const o=s.owner,c=own(s);if(o.ended)return;
 if(oldTier!=null&&c.tier<oldTier)shiftConfidence(s,20,"Promotion to "+s.leagues[c.league].name);
 if(oldTier!=null&&c.tier>oldTier)shiftConfidence(s,-20,"Relegation to "+s.leagues[c.league].name);
 const revenue=newFinance(c,s.leagues[c.league]).revenue;
 if(!o.ended&&c.finance.cash<-.25*revenue)endTenure(s,"Administration: debts of €"+Math.round(-c.finance.cash).toLocaleString("en-GB")+" could not be covered");
 if(o.ended)return;
 o.trend=0;o.objective=objectiveFor(s,c);departmentPlan(s);sportingMandate(s);logOwner(s,"New season objective: "+o.objective.text+".");
}
function endTenure(s,reason){
 const o=s.owner,c=own(s);o.ended={year:s.year,week:s.week,reason,club:c.id,league:c.league,seasons:(o.history||[]).length};o.delegate=false;
 logOwner(s,"Tenure ended: "+reason+". You are forced to sell the club.");
}
function ensureTenure(s){const o=s.owner;if(!o||o.confidence!=null)return s;const c=s.clubs[o.club];if(!c)return s;o.confidence=60;o.trend=0;o.warned=0;o.objective=objectiveFor(s,c);if(!c.finance.overheadLocked){c.finance.overheadRate=overheadRate(c,s.leagues[c.league]);c.finance.overheadLocked=true;}return s;}
function newCareer(s){if(!s.owner?.ended)throw Error("Your current tenure is still active");s.pastOwners=s.pastOwners||[];s.pastOwners.unshift({...s.owner.ended,history:s.owner.history||[]});s.pastOwners=s.pastOwners.slice(0,10);const c=s.clubs[s.owner.club];if(c)c.finance.overheadLocked=false;s.owner=null;return s;}
function growth(s){const c=own(s),supporters=c.supporters||initialDemand(c),value=c.players.reduce((n,p)=>n+p.value,0),base=newFinance(c,s.leagues[c.league]);const f=c.fans;return {supporters,capacity:c.capacity||12000,value,revenue:base.revenue,commercial:base.commercial,gate:base.gateEstimate,available:Math.max(0,c.finance.cash-s.owner.reserve),strength:strength(c),seasonTickets:f?.seasonTickets||0,attendance:f?.homeGames?Math.round(f.attendance/f.homeGames):0,occupancy:f?.seatsOffered?Math.round(100*f.attendance/f.seatsOffered):0,homeGames:f?.homeGames||0,sellouts:f?.sellouts||0,gateIncome:f?.gate||0,lastGate:f?.last||null};}
const api={roundTarget,shiftConfidence,endTenure,summerDate,dailySummerActive,summerRemaining,calendarDate,calendarTick,calendarNow,prepareSummer,summerFixtures,recruitmentClock,SUMMER_ROUNDS,monthlyStatus,footballConference,footballPlanAction,boardStatus,boardAgreement,initAcademy,youthLoad,academyCost,academyPolicy,academySpecialist,developmentReview,updateDevelopmentReviews,requestSportingReview,operatingInterest,careerPreference,careerFit,recruitmentIdentity,recruitmentFit,developmentDelta,developmentProfile,nationalSquads,nationLabel,AMBITIONS,ambitionOptions,ambitionOpen,setAmbition,ticketingStatus,ticketingOptions,decideTicketing,updateTicketing,ticketPrice,commercialStatus,updateCommercial,decideCommercial,sponsorBase,sportingMeetingStatus,updateSportingMeeting,decideSportingMeeting,sportingStatus,updateSportingReviews,decideSportingReview,loanStatus,updateLoans,decideLoan,activeLoans,pathwayStatus,updatePathways,trainPathways,squadPlan,updateSquadPlan,contractPlan,updateContracts,declineContract,financeForecast,financeActions,decideFinance,updateFinance,agmStatus,approveAGM,capitalAllowance,outreachGate,audienceMarket,supporterOverview,annualDepartmentReport,footballRecord,recordLeagueProfile,departmentMarket,departmentContractQuote,appointDepartmentLeader,departmentPayroll,departmentStatus,setDepartmentAuthority,decideInfrastructure,updateDepartments,CLUB_STRATEGIES,clubStrategy,clubBudget,strategyStatus,setClubStrategy,strategyReserve,strategyWageRoom,RECRUITMENT_POLICIES,recruitmentPolicy,setRecruitmentPolicy,recruitmentAgePolicy,recruitmentDesk,updateRecruitment,decideRecruitment,setRecruitmentAuthority,benchmarkIndex,moneyballProfile,scoutNetwork,performance,evidenceScore,scoutStatus,requestScout,estateSummary,estateQuote,buildEstate,usableCapacity,stadiumCondition,stadiumUpkeep,infrastructureSummary,weeklyUpkeep,facility,recoveryBonus,analysisBonus,communityGrowth,hospitalityBoost,tacticalPlan,phaseRates,lineProfile,marketWage,modelValue,signingWage,careerFloor,contractQuote,careerAlerts,renewContract,freeAgentOffers,signFreeAgent,marketTargets,fitFor,wageRoom,budget,releaseQuote,releasePlayer,projectEffect,matchStrength,TRAINING_BONUS,ensureTenure,newCareer,objectiveFor,ownerRank,overheadRate,projectQuote,PROJECTS,migratePlayers,playerProfile,nationLabel,skillNames,reputation,reputationLabel,playerInterest,growth,investmentCost,capacityAdd,reserveFor,create,step,nextSeason,simulateSeason,sortedTable,lineup,strength,staff,payroll,leaderboard,integrity,WEEKS,allPlayers,takeClub,quote,buyPlayer,saleOffers,sellPlayer,coachMarket,hireCoach,invest,inject,windowOpen,squadNeeds};
api.stakeholders=stakeholders;api.personName=personName;api.decideEvent=decideEvent;api.eventTitle=eventTitle;
// Owner decisions are judged by the people they affect.
const react=(name,fn)=>{const base=api[name];api[name]=(s,...a)=>{const pre=s.owner&&!s.owner.ended?fn.before?.(s,...a):null;const out=base(s,...a);if(s.owner&&!s.owner.ended)fn.after(s,pre,...a);return out;};};
const top3=(s,id)=>own(s).players.slice().sort((a,b)=>b.rating-a.rating).slice(0,3).some(p=>p.id===id);
react("decideFinance",{after:(s,_,d)=>{backing(s,d==="approve");if(d==="approve"){shiftStakeholder(s,"board",3,"You approved the cost review");shiftStakeholder(s,"staff",1,"You followed the finance director");}else{shiftStakeholder(s,"staff",-3,"You turned down the finance director");shiftStakeholder(s,"board",-2,"You rejected savings");}}});
react("decideInfrastructure",{after:(s,_,d)=>{backing(s,d==="approve");if(d==="approve"){shiftStakeholder(s,"staff",2,"You approved a building plan");shiftStakeholder(s,"fans",1,"The club is investing in its grounds");shiftStakeholder(s,"board",-1,"Big spending on buildings");}else shiftStakeholder(s,"staff",-3,"You turned down the head of buildings");}});
react("decideCommercial",{after:(s,_,d)=>{backing(s,d==="approve");if(d==="approve")shiftStakeholder(s,"board",3,"New sponsorship income");else{shiftStakeholder(s,"board",-2,"You declined sponsor money");shiftStakeholder(s,"staff",-2,"You turned down the commercial director");}}});
react("decideRecruitment",{after:(s,_,d)=>{backing(s,d==="approve");if(d==="approve")shiftStakeholder(s,"staff",2,"You backed the director's signing");else shiftStakeholder(s,"staff",-3,"You rejected the director's shortlist");}});
react("decideSportingMeeting",{after:(s,_,ch)=>{if(ch==="internal"){shiftStakeholder(s,"staff",-2,"You overruled both coach and director");shiftStakeholder(s,"board",1,"No extra spending");}else shiftStakeholder(s,"staff",-1,"You sided with the "+(ch==="coach"?"coach":"director"));}});
react("decideTicketing",{before:s=>own(s).ticketing?.factor||1,after:(s,pre)=>{const now=own(s).ticketing?.factor||1;if(now>pre){shiftStakeholder(s,"fans",-5,"You raised ticket prices");shiftStakeholder(s,"board",3,"Higher gate income");}else if(now<pre){shiftStakeholder(s,"fans",5,"You lowered ticket prices");shiftStakeholder(s,"board",-3,"Lower gate income");}}});
react("setDepartmentAuthority",{after:(s,_,role,a)=>{if(a==="delegate")shiftStakeholder(s,"staff",2,"You gave the "+role+" department more freedom");else shiftStakeholder(s,"staff",-3,"You took decisions back from the "+role+" department");}});
react("sellPlayer",{before:(s,id)=>{const p=own(s).players.find(x=>x.id===id);return p&&top3(s,id)?p.name:null;},after:(s,name)=>{if(name)shiftStakeholder(s,"fans",-6,"You sold "+name);}});
react("releasePlayer",{before:(s,id)=>{const p=own(s).players.find(x=>x.id===id);return p&&top3(s,id)?p.name:null;},after:(s,name)=>{if(name)shiftStakeholder(s,"fans",-5,"You let "+name+" go");}});
react("buyPlayer",{after:(s,_,id)=>{if(top3(s,id))shiftStakeholder(s,"fans",4,"An exciting new signing");if(departmentDesk(s).technical?.authority==="delegate")shiftStakeholder(s,"staff",-1,"You went over the director's head");}});
react("hireCoach",{after:s=>{shiftStakeholder(s,"staff",-3,"A new coach unsettles the staff");shiftStakeholder(s,"fans",2,"Fresh start with a new coach");}});
react("appointDepartmentLeader",{after:s=>shiftStakeholder(s,"staff",-2,"A department head was replaced")});
react("inject",{after:s=>{shiftStakeholder(s,"board",2,"You put your own money in");}});
react("renewContract",{before:(s,id)=>top3(s,id)?own(s).players.find(x=>x.id===id)?.name:null,after:(s,name)=>{backing(s,true);if(name)shiftStakeholder(s,"fans",2,name+" signs a new contract");}});
react("declineContract",{before:(s,id)=>top3(s,id)?own(s).players.find(x=>x.id===id)?.name:null,after:(s,name)=>{backing(s,false);if(name)shiftStakeholder(s,"fans",-3,name+" will leave");}});
return api;
});
