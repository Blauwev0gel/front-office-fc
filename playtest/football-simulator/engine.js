/* European Football Simulator v1 — deterministic autonomous world.
   Real starting entities imported separately; all future events and model values are simulated.
   No browser dependencies: this module is also used by the headless validation. */
(function(root,factory){const e=factory();if(typeof module==="object"&&module.exports)module.exports=e;else root.FootballSim=e;})(typeof globalThis==="object"?globalThis:this,function(){
"use strict";
const WEEKS=46, POS=["GK","DF","MF","FW"], MIN={GK:2,DF:5,MF:5,FW:3,UNK:0};
const FORMATION={GK:1,DF:4,MF:4,FW:2};
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const copy=x=>JSON.parse(JSON.stringify(x));
const cash=n=>Math.round(n/1000)*1000;
const age=p=>p.age==null?25:p.age;
const stats=()=>({apps:0,starts:0,minutes:0,goals:0,assists:0,yellow:0,red:0});
const tableRow=id=>({id,p:0,w:0,d:0,l:0,gf:0,ga:0,pts:0});
const mean=a=>a.length?a.reduce((s,x)=>s+x,0)/a.length:0;
const cmp=(a,b)=>b.pts-a.pts||(b.gf-b.ga)-(a.gf-a.ga)||b.gf-a.gf||a.id.localeCompare(b.id);
function rand(s){let t=s.rng=(s.rng+0x6D2B79F5)>>>0;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296;}
function shuffle(s,a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rand(s)*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function pick(s,a){return a[Math.floor(rand(s)*a.length)];}
function weighted(s,a,weight){if(!a.length)return null;const ws=a.map(x=>Math.max(0,weight(x))),total=ws.reduce((x,y)=>x+y,0);if(!total)return pick(s,a);let v=rand(s)*total;for(let i=0;i<a.length;i++){v-=ws[i];if(v<=0)return a[i];}return a[a.length-1];}
function poisson(s,l){l=clamp(l,.08,5.5);let p=1,n=0,L=Math.exp(-l);do{n++;p*=rand(s);}while(p>L&&n<15);return n-1;}
function club(s,id){return s.clubs[id];}
function sortedTable(s,id){return Object.values(s.tables[id]||{}).sort(cmp);}
function allPlayers(s){return Object.values(s.clubs).flatMap(c=>c.players.map(p=>({p,c})));}
function payroll(c){return c.players.reduce((v,p)=>v+p.wage,0);}
function modelValue(p){return cash(clamp(210000*Math.exp((p.rating-55)/7.8)*clamp(1.25-(age(p)-23)*.04,.28,1.5),25000,190000000));}
function strength(c){return mean(c.players.slice().sort((a,b)=>b.rating-a.rating).slice(0,11).map(p=>p.rating))||45;}
function coachQuality(c){return c.coach?c.coach.quality:50;}
function staff(c){return [
 {role:"Head coach",name:c.coach?.name||"Head coach not verified",quality:coachQuality(c),real:!!c.coach?.real,since:c.coach?.since||null},
 {role:"Assistant coaching",name:null,quality:c.staff.assistant,real:false},
 {role:"Recruitment",name:null,quality:c.staff.recruitment,real:false},
 {role:"Medical & fitness",name:null,quality:c.staff.medical,real:false}
];}
function newFinance(c,l){
 const r=clamp(c.rating||65,45,91),top=l.tier===1,scale=top?1:.31;
 const media=(l.country==="ENG"?45:l.country==="ESP"?30:l.country==="DEU"?28:l.country==="ITA"?27:l.country==="NLD"?12:20)*1e6*scale;
 const commercial=Math.max(.4,Math.exp((r-59)/10))*1.6e6*scale*(1+(c.facilities?.commercial||0)*.14);
 const gate=Math.min(c.capacity||12000, Math.round((c.supporters||((c.capacity||12000)*clamp(.45+(r-55)/65,.4,.94)))))*(top?32:17)*(l.size-1);
 const revenue=Math.max(2e6,media+commercial+gate);
 return {cash:cash(Math.max(1.2e6,revenue*.32)),revenue:cash(revenue),media:cash(media),commercial:cash(commercial),gateEstimate:cash(gate),income:0,expenses:0,feesIn:0,feesOut:0,startCash:0};
}
function fixtures(s,ids){
 if(ids.length%2)throw Error("Odd league size not supported");
 const a=shuffle(s,ids),n=a.length,first=[];
 for(let r=0;r<n-1;r++){
  const round=[];
  for(let i=0;i<n/2;i++){let h=a[i],v=a[n-1-i];if((i===0?r:r+i)%2)[h,v]=[v,h];round.push([h,v]);}
  first.push(round);
  a.splice(1,0,a.pop());
 }
 return first.concat(first.map(r=>r.map(([a,b])=>[b,a])));
}
function initSeason(s){
 s.week=0;s.phase="summer";s.winterDone=false;s.lastWindow=null;s.results=[];s.playoffResults=[];s.tables={};s.schedules={};s.playedRounds={};s.lastRound=[];s.seasonTransfers=0;
 for(const l of Object.values(s.leagues)){
  if(l.clubs.length!==l.size)throw Error("Wrong number of clubs in "+l.name);
  s.tables[l.id]=Object.fromEntries(l.clubs.map(id=>[id,tableRow(id)]));s.schedules[l.id]=fixtures(s,l.clubs);s.playedRounds[l.id]=0;
 }
 for(const c of Object.values(s.clubs)){
  c.form=[];c.finance.startCash=c.finance.cash;c.finance.income=0;c.finance.expenses=0;c.finance.feesIn=0;c.finance.feesOut=0;
  c.expectedRank=0;c.managerAtStart=c.coach?.name||null;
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
   identities.add(p.id);p.wage=Math.max(300,p.wage||0);p.value=Math.max(25000,p.value||modelValue(p));p.rating=clamp(p.rating||55,30,99);p.careerSim={apps:0,goals:0};p.joined=2026;
  }
  c.finance=newFinance(c,l);c.staff={assistant:clamp(c.rating-5+Math.round(rand(s)*10),35,93),recruitment:clamp(c.rating-7+Math.round(rand(s)*14),35,93),medical:clamp(c.rating-7+Math.round(rand(s)*14),35,93)};
  if(c.coach)c.coach.quality=clamp(c.rating-6+Math.round(rand(s)*12),40,95);
  c.trust=65;s.clubs[c.id]=c;
 }
 initSeason(s);return s;
}
function recover(s){
 for(const c of Object.values(s.clubs))for(const p of c.players){
  p.fitness=clamp(p.fitness+10+c.staff.medical*.055,0,100);
  if(p.injury>0)p.injury--;
 }
}
function lineup(c){
 const score=p=>p.rating+(p.fitness-100)*.13+(c.coach?.style==="youth"&&age(p)<=23?3:0);
 const sort=a=>a.slice().sort((x,y)=>score(y)-score(x)||x.id.localeCompare(y.id));
 const eligible=c.players.filter(p=>p.injury<=0&&p.ban<=0);
 const used=new Set(),xi=[];
 for(const pos of POS){const a=sort(eligible.filter(p=>p.pos===pos));for(const p of a.slice(0,FORMATION[pos])){xi.push(p);used.add(p.id);}}
 for(const p of sort(eligible.filter(p=>!used.has(p.id)))){if(xi.length>=11)break;xi.push(p);used.add(p.id);}
 return xi;
}
function sideStrength(c,xi){
 const rating=xi.length?mean(xi.map(p=>p.rating+(p.fitness-100)*.12)):35;
 const shortage=(11-xi.length)*3.2;
 const keeper=xi.some(p=>p.pos==="GK")?0:8;
 return rating-shortage-keeper+(coachQuality(c)-65)*.19+(c.staff.assistant-65)*.065+(c.facilities?.training||0)*.55;
}
function recordFor(p,c,l){
 return [p.season[l]||(p.season[l]=stats()),p.clubSeason[c]||(p.clubSeason[c]=stats())];
}
function addStat(p,c,l,k,v=1){for(const x of recordFor(p,c,l))x[k]+=v;if(k==="apps"||k==="goals")p.careerSim[k]+=v;}
function match(s,hid,aid,league,playoff=false){
 const h=club(s,hid),a=club(s,aid),hx=lineup(h),ax=lineup(a),hr=sideStrength(h,hx),ar=sideStrength(a,ax);
 const diff=clamp((hr-ar)/18,-1.7,1.7),home=poisson(s,1.43*Math.exp(diff)),away=poisson(s,1.12*Math.exp(-diff));
 const goals=[],injuries=[];
 function team(c,xi,g){
  // Serve an existing match ban only when the club actually plays.
  for(const p of c.players)if(p.ban>0)p.ban--;
  for(const p of xi){
   addStat(p,c.id,league,"apps");addStat(p,c.id,league,"starts");addStat(p,c.id,league,"minutes",90);
   p.fitness=clamp(p.fitness-(12+rand(s)*7),0,100);
   const injuryRisk=(.015+Math.max(0,70-p.fitness)*.0015)*(1-(c.staff.medical-35)*.005);
   if(rand(s)<injuryRisk){p.injury=1+Math.floor(rand(s)*5);injuries.push({club:c.id,player:p.name,weeks:p.injury});}
   if(rand(s)<.125&&p.pos!=="GK"){addStat(p,c.id,league,"yellow");p.cards++;if(p.cards%5===0)p.ban=1;}
   if(rand(s)<.006){addStat(p,c.id,league,"red");p.ban=Math.max(p.ban,2);}
  }
  for(let i=0;i<g;i++){
   const scorer=weighted(s,xi,p=>(p.pos==="FW"?5:p.pos==="MF"?2.2:p.pos==="DF"?.7:.02)*Math.pow(p.rating/65,2));
   if(!scorer)continue;
   addStat(scorer,c.id,league,"goals");let assist=null;
   if(rand(s)<.72){assist=weighted(s,xi.filter(p=>p!==scorer),p=>p.pos==="MF"?4:p.pos==="FW"?2:p.pos==="DF"?1:.05);if(assist)addStat(assist,c.id,league,"assists");}
   goals.push({club:c.id,player:scorer.name,id:scorer.id,assist:assist?.name||null});
  }
 }
 team(h,hx,home);team(a,ax,away);
 const r={week:s.week,league,h:hid,a:aid,hg:home,ag:away,goals,injuries,playoff};
 if(!playoff){
  const H=s.tables[league][hid],A=s.tables[league][aid];
  H.p++;A.p++;H.gf+=home;H.ga+=away;A.gf+=away;A.ga+=home;
  if(home>away){H.w++;A.l++;H.pts+=3;}else if(home<away){A.w++;H.l++;A.pts+=3;}else{H.d++;A.d++;H.pts++;A.pts++;}
  h.form.push(home>away?"W":home===away?"D":"L");a.form.push(home<away?"W":home===away?"D":"L");
  h.form=h.form.slice(-5);a.form=a.form.slice(-5);
  s.results.push(r);
 }else s.playoffResults.push(r);
 return r;
}
function financeWeek(s){
 for(const c of Object.values(s.clubs)){
  const f=c.finance,l=s.leagues[c.league],base=newFinance(c,l);
  const position=sortedTable(s,l.id).findIndex(t=>t.id===c.id)+1;
  const perf=clamp(1+(c.expectedRank-position)*.008,.78,1.18);
  const income=cash((base.media+base.commercial+base.gateEstimate*perf)/WEEKS);
  const expense=cash((payroll(c)+(c.coach?.wage||Math.max(1000,cash(base.revenue*.015/52))))*52/WEEKS+base.revenue*.23/WEEKS+(c.facilities?.training||0)*3000+(c.facilities?.academy||0)*2000+(c.facilities?.commercial||0)*1500+(c.facilities?.medical||0)*1500);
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
 const reserve=Math.max(600000,c.finance.revenue*.065);
 return c.finance.cash-fee>=reserve&&payroll(c)*52+wage*52<=Math.max(c.finance.revenue*.78,payroll(c)*52+100000);
}
function move(s,p,from,to,fee,kind){
 if(s.phase!=="summer"&&s.phase!=="winter")throw Error("Transfer outside window");
 const i=from.players.findIndex(x=>x.id===p.id);if(i<0||to.players.some(x=>x.id===p.id))throw Error("Bad transfer identity");
 from.players.splice(i,1);to.players.push(p);from.finance.cash+=fee;to.finance.cash-=fee;from.finance.feesIn+=fee;to.finance.feesOut+=fee;
 p.joined=s.year;p.contractEnd=s.year+2+Math.floor(rand(s)*3);p.stint="simulated_transfer";
 const r={year:s.year,week:s.week,window:kind,id:p.id,player:p.name,from:from.id,to:to.id,fromLeague:from.league,toLeague:to.league,fee,rating:p.rating,age:p.age,real:p.real};
 s.transferLog.unshift(r);s.seasonTransfers++;return r;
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
  const eligible=pool.filter(x=>x.name!==before).sort((a,b)=>b.quality-a.quality);
  if(eligible.length){const target=pick(s,eligible.slice(0,Math.min(4,eligible.length)));pool.splice(pool.indexOf(target),1);c.coach={...target,since:"Simulated "+s.year+"/"+String(s.year+1).slice(-2)};}
  else c.coach={id:"interim:"+c.id+":"+s.year+":"+kind,name:"Interim head coach (simulated)",real:false,quality:clamp(strength(c)-3+Math.round(rand(s)*6),40,88),since:"Simulated "+s.year};
  s.staffLog.unshift({year:s.year,week:s.week,window:kind,club:c.id,before,after:c.coach.name});
 }
 s.staffLog=s.staffLog.slice(0,300);
}
function transferWindow(s,kind){
 if(kind!=="summer"&&kind!=="winter")throw Error("Invalid transfer window");
 if(s.phase!==kind)throw Error("Wrong phase for transfer window");
 const moved=new Set(),sales={},buys={},result=[];
 const order=shuffle(s,Object.values(s.clubs));
 for(let pass=0;pass<(kind==="summer"?3:2);pass++){
  for(const buyer of order){
   if(s.owner?.club===buyer.id&&!s.owner.delegate)continue;
   const budget=buyer.finance.cash-Math.max(600000,buyer.finance.revenue*.065);
   if(budget<25000||buyer.players.length>=34||(pass>0&&rand(s)>.62))continue;
   const need=squadNeeds(buyer)[0],buyerStrength=strength(buyer),buyerPayroll=payroll(buyer);if(!need)continue;
   const candidates=[];
   for(const seller of Object.values(s.clubs)){
    if(seller===buyer||s.owner?.club===seller.id&&!s.owner.delegate||seller.players.length<=19||(sales[seller.id]||0)>=4)continue;
    const group=seller.players.filter(p=>p.pos===need.pos);
    if(group.length<=MIN[need.pos])continue;
    const ranked=group.slice().sort((a,b)=>b.rating-a.rating);
    for(const p of group){
     if(moved.has(p.id)||p.stint==="loan_in"||age(p)>33||age(p)<18)continue;
     const starter=ranked.indexOf(p)<FORMATION[need.pos],up=p.rating-need.weak;
     if(up<1&&need.depth>=FORMATION[need.pos]+2)continue;
     if(p.rating<buyerStrength-13)continue;
     if(p.rating>buyerStrength+12&&buyer.tier===2)continue;
     const fee=cash(p.value*(starter?1.38:.88)*(seller.finance.cash<0?.85:1));
     if(fee>budget||buyerPayroll*52+p.wage*52>Math.max(buyer.finance.revenue*.78,buyerPayroll*52+100000))continue;
     if(starter&&seller.rating>buyer.rating+6&&seller.finance.cash>0)continue;
     const fit=up*1.6+(need.depth<FORMATION[need.pos]+1?9:0)+(seller.country===buyer.country?2:0)+(25-age(p))*.14-(fee/Math.max(budget,1))*5+rand(s)*2;
     candidates.push({p,seller,fee,fit});
    }
   }
   candidates.sort((a,b)=>b.fit-a.fit);
   if(!candidates.length)continue;
   const x=pick(s,candidates.slice(0,Math.min(4,candidates.length)));
   result.push(move(s,x.p,x.seller,buyer,x.fee,kind));moved.add(x.p.id);sales[x.seller.id]=(sales[x.seller.id]||0)+1;buys[buyer.id]=(buys[buyer.id]||0)+1;
  }
 }
 managerWindow(s,kind);
 s.lastWindow={year:s.year,window:kind,count:result.length,fees:result.reduce((a,x)=>a+x.fee,0)};
 s.transferLog=s.transferLog.slice(0,2400);return result;
}
function eligiblePromotion(c){
 // Reserve teams may not play in the same division as their first team.
 return !/(?:\bB\b|\bII\b|reserve|reserves|U23|U-23|Next Gen|Castilla)\s*(?:FC|CF|F\.C\.|C\.F\.)?$/i.test(c.id);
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
  if(!top||!low)continue;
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
 return out;
}
function leaderboard(s,league){
 return allPlayers(s).filter(({p})=>p.season[league]?.apps).map(({p,c})=>({id:p.id,name:p.name,club:c.id,goals:p.season[league].goals,assists:p.season[league].assists,apps:p.season[league].apps})).sort((a,b)=>b.goals-a.goals||b.assists-a.assists||a.name.localeCompare(b.name));
}
function finish(s){
 const leagues=Object.values(s.leagues).map(l=>({id:l.id,name:l.name,country:l.country,tier:l.tier,table:copy(sortedTable(s,l.id)),top:leaderboard(s,l.id).slice(0,5)}));
 const movements=movement(s);
 s.history.unshift({year:s.year,leagues,movements,transfers:s.seasonTransfers,playoffs:copy(s.playoffResults)});
 if(s.owner){const c=own(s),g=growth(s),rank=sortedTable(s,c.league).findIndex(x=>x.id===c.id)+1;s.owner.seasons=s.owner.seasons||[];s.owner.seasons.unshift({year:s.year,rank,league:c.league,cash:c.finance.cash,value:g.value,supporters:g.supporters,strength:strength(c),income:c.finance.income,expenses:c.finance.expenses});logOwner(s,"Season finished: #"+rank+" in "+s.leagues[c.league].name+"; cash €"+c.finance.cash.toLocaleString("en-GB"));}
 s.history=s.history.slice(0,30);s.phase="complete";
}
function youth(s,c,pos){
 const id="generated:"+s.year+":"+(++s.nextYouth),r=clamp(Math.round(strength(c)-14+rand(s)*9),35,78);
 const p={id,name:"Academy prospect "+s.year+"-"+s.nextYouth,age:17+Math.floor(rand(s)*3),birth:null,pos,nation:c.country,number:null,real:false,rating:r,value:0,wage:500,contractEnd:s.year+3,appsReal:0,capsReal:0,source:null,stint:"generated",joined:s.year,careerSim:{apps:0,goals:0},season:{},clubSeason:{},fitness:100,injury:0,ban:0,cards:0};
 p.value=modelValue(p);return p;
}
function nextSeason(s){
 if(s.phase!=="complete")throw Error("Season still active");
 for(const move of s.history[0].movements){const top=Object.values(s.leagues).find(l=>l.country===move.country&&l.tier===1),low=Object.values(s.leagues).find(l=>l.country===move.country&&l.tier===2);exchange(s,top,low,move.relegated,move.promoted);}
 s.year++;
 for(const c of Object.values(s.clubs)){
  const past=s.history[0].leagues.find(l=>l.table.some(x=>x.id===c.id));const idx=past?.table.findIndex(x=>x.id===c.id)??-1;const demand=c.supporters||Math.round((c.capacity||12000)*clamp(.45+(c.rating-55)/65,.4,.94));c.supporters=Math.max(300,Math.round(demand*clamp(1+(idx>=0?(c.expectedRank-idx-1)*.014:0)+(c.tier===1&&past?.tier===2?.16:0),.78,1.25)));
  for(const p of c.players){
   const played=Object.values(p.season).reduce((a,x)=>a+x.apps,0);
   if(p.age!==null)p.age++;
   const a=age(p);let d=a<=22?(played>12?1.5:.6):a<=25?.45:a>=34?-2:a>=31?-.9:0;
   p.rating=clamp(Math.round(p.rating+d+(rand(s)-.5)*2+(a<=24?(c.facilities?.academy||0)*.22+(c.coach?.style==="youth"&&played>12?.7:0):0)),30,96);p.value=modelValue(p);
   if(p.contractEnd<=s.year)p.contractEnd=s.year+1+Math.floor(rand(s)*3);
  }
  const gone=c.players.filter(p=>p.age!==null&&p.age>=35&&(p.age>=41||rand(s)<(p.age-34)*.065));
  c.players=c.players.filter(p=>!gone.includes(p));for(const p of gone)s.retired.unshift({year:s.year,name:p.name,id:p.id,club:c.id,age:p.age,real:p.real,careerSim:p.careerSim});
  for(const pos of POS){while(c.players.filter(p=>p.pos===pos).length<MIN[pos])c.players.push(youth(s,c,pos));}
  while(c.players.length<22){const need=squadNeeds(c)[0];c.players.push(youth(s,c,need.pos));}
  if(s.owner?.club===c.id){for(let k=0;k<Math.min(1+(c.facilities?.academy||0),Math.max(0,30-c.players.length));k++){const p=youth(s,c,squadNeeds(c)[0].pos);p.rating=clamp(p.rating+(c.facilities?.academy||0)*2,35,88);p.value=modelValue(p);c.players.push(p);logOwner(s,"Academy graduate: "+p.name+" ("+p.pos+", "+p.rating+")");}}
  c.rating=Math.round(strength(c));const f=newFinance(c,s.leagues[c.league]);c.finance.revenue=f.revenue;c.finance.media=f.media;c.finance.commercial=f.commercial;c.finance.gateEstimate=f.gateEstimate;
 }
 s.retired=s.retired.slice(0,1500);initSeason(s);return s;
}
function step(s){
 if(s.phase==="complete")return {type:"complete"};
 if(s.phase==="summer"||s.phase==="winter"){
  const phase=s.phase,result=transferWindow(s,phase);if(phase==="winter")s.winterDone=true;s.phase="league";
  return {type:"window",window:phase,count:result.length};
 }
 if(s.week===23&&!s.winterDone){s.phase="winter";return {type:"winter"};}
 s.week++;recover(s);s.lastRound=[];
 for(const l of Object.values(s.leagues)){
  const rounds=s.schedules[l.id],target=Math.ceil(s.week*rounds.length/WEEKS);
  while(s.playedRounds[l.id]<target){const index=s.playedRounds[l.id]++;for(const [h,a] of rounds[index])s.lastRound.push(match(s,h,a,l.id));}
 }
 financeWeek(s);
 if(s.week>=WEEKS)finish(s);
 return {type:s.phase==="complete"?"complete":"week",week:s.week,matches:s.lastRound.length};
}
function simulateSeason(s){let n=0;while(s.phase!=="complete"&&n++<WEEKS+8)step(s);if(s.phase!=="complete")throw Error("Season did not finish");return s;}
function integrity(s){
 const issues=[],clubs=new Set(),players=new Set();
 for(const l of Object.values(s.leagues)){if(l.clubs.length!==l.size)issues.push("Wrong size "+l.id);for(const id of l.clubs){if(clubs.has(id))issues.push("Duplicate club "+id);clubs.add(id);if(!s.clubs[id]||s.clubs[id].league!==l.id)issues.push("League membership mismatch "+id);}}
 for(const c of Object.values(s.clubs)){if(!clubs.has(c.id))issues.push("Unassigned club "+c.id);if(c.players.length<11)issues.push("Small squad "+c.id);if(!Number.isFinite(c.finance.cash))issues.push("Invalid cash "+c.id);for(const p of c.players){if(players.has(p.id))issues.push("Duplicate player "+p.id);players.add(p.id);if(!Number.isFinite(p.rating)||!Number.isFinite(p.wage))issues.push("Invalid player "+p.name);}}
 for(const [id,t] of Object.entries(s.tables)){
  const rows=Object.values(t);
  if(rows.some(r=>r.p!==r.w+r.d+r.l||r.pts!==3*r.w+r.d))issues.push("Table arithmetic "+id);
  if(rows.reduce((a,r)=>a+r.gf-r.ga,0)!==0)issues.push("Goal balance "+id);
  if(rows.reduce((a,r)=>a+r.w-r.l,0)!==0)issues.push("Win/loss balance "+id);
 }
 return {ok:issues.length===0,issues,clubs:clubs.size,players:players.size};
}

// Owner mode: choices directly change the shared world, not a parallel score.
function own(s){const c=s.clubs[s.owner?.club];if(!c)throw Error("Choose a club first");return c;}
function logOwner(s,text){s.owner.log.unshift({year:s.year,week:s.week,text});s.owner.log=s.owner.log.slice(0,120);}
function takeClub(s,id){
 if(s.owner||!s.clubs[id])throw Error("Choose a valid club once per career");
 const c=s.clubs[id];s.owner={club:id,delegate:false,log:[],initialCash:c.finance.cash,initialStrength:strength(c),initialValue:c.players.reduce((n,p)=>n+p.value,0),reserve:Math.max(600000,Math.round(c.finance.revenue*.065)),personal:10000000};
 logOwner(s,"Took control of "+c.name);return s.owner;
}
function windowOpen(s){return ["summer","winter"].includes(s.phase);}
function requireWindow(s){if(!windowOpen(s))throw Error("The transfer window is closed");}
function saleAllowed(c,p){return c.players.length>19&&c.players.filter(q=>q.pos===p.pos).length>(MIN[p.pos]||0)&&p.stint!=="loan_in";}
function quote(s,id){
 const buyer=own(s),found=allPlayers(s).find(x=>x.p.id===id);if(!found||found.c===buyer)return null;
 const {p,c}=found,starter=c.players.filter(q=>q.pos===p.pos).sort((a,b)=>b.rating-a.rating).slice(0,FORMATION[p.pos]||1).includes(p);
 const asking=cash(p.value*(starter?1.45:1.05)*(c.finance.cash<0?.85:1));
 return {id,asking:Math.max(25000,asking),minimum:Math.max(25000,cash(asking*.9)),available:saleAllowed(c,p)&&!(starter&&c.rating>buyer.rating+10&&c.finance.cash>0),wage:p.wage,club:c.id};
}
function buyPlayer(s,id,fee){
 requireWindow(s);const buyer=own(s),q=quote(s,id);if(!q?.available)throw Error("The selling club will not release this player");
 if(!Number.isFinite(fee)||fee<q.minimum)throw Error("Bid rejected. The club counters at €"+q.asking.toLocaleString("en-GB"));
 if(fee<=0||buyer.finance.cash-fee<s.owner.reserve||!affordable(buyer,fee,q.wage))throw Error("Insufficient cash reserve or wage capacity");
 const seller=s.clubs[q.club],p=seller.players.find(x=>x.id===id);if(buyer.players.length>=34)throw Error("Squad is full (34 players)");
 const r=move(s,p,seller,buyer,fee,s.phase);logOwner(s,"Signed "+p.name+" for €"+fee.toLocaleString("en-GB"));return r;
}
function saleOffers(s,id){
 const from=own(s),p=from.players.find(x=>x.id===id);if(!p||!saleAllowed(from,p))return [];
 return Object.values(s.clubs).filter(c=>c!==from&&c.players.length<34&&p.rating>=strength(c)-8&&p.rating<=strength(c)+10)
 .map(c=>{const need=squadNeeds(c).find(n=>n.pos===p.pos);const fee=cash(p.value*(.82+Math.max(0,Math.min(.45,(need?.score||0)*.018))));return {club:c.id,fee,fit:(need?.score||0)+p.rating-(need?.weak||p.rating)};})
 .filter(x=>x.fee>0&&x.fit>0&&affordable(s.clubs[x.club],x.fee,p.wage)).sort((a,b)=>b.fee-a.fee||b.fit-a.fit||a.club.localeCompare(b.club)).slice(0,5);
}
function sellPlayer(s,id,to){
 requireWindow(s);const from=own(s),p=from.players.find(x=>x.id===id),offer=saleOffers(s,id).find(x=>x.club===to);if(!p||!offer)throw Error("Offer no longer available");
 const r=move(s,p,from,s.clubs[to],offer.fee,s.phase);logOwner(s,"Sold "+p.name+" for €"+offer.fee.toLocaleString("en-GB"));return r;
}
function coachMarket(s){
 const c=own(s),base=Math.round(strength(c));
 const fictional=[["youth","Academy specialist",-1,.75],["results","Experienced head coach",5,1.5],["balanced","Pragmatic organiser",1,.9]].map(([style,name,d,m])=>({id:"candidate:"+style,name:name+" (generated)",style,quality:clamp(base+d,40,93),wage:Math.max(1200,cash(c.finance.revenue*.018/52*m)),real:false,source:"generated"}));
 return s.freeCoaches.map(p=>({...p,source:"free",style:p.style||"balanced",wage:p.wage||Math.max(1000,cash(c.finance.revenue*.02/52))})).concat(fictional).filter(p=>p.id!==c.coach?.id);
}
function hireCoach(s,id){
 if(s.phase==="complete")throw Error("Start the next season first");const c=own(s),p=coachMarket(s).find(x=>x.id===id);if(!p)throw Error("Candidate unavailable");
 const cost=(c.coach?.wage||Math.max(1000,cash(c.finance.revenue*.015/52)))*12+p.wage*8;
 if(c.finance.cash-cost<s.owner.reserve||(payroll(c)+p.wage)*52>Math.max(c.finance.revenue*.85,payroll(c)*52+500000))throw Error("Cannot afford compensation or salary");
 if(c.coach&&c.coach.real)s.freeCoaches.push(c.coach);
 if(p.source==="free")s.freeCoaches=s.freeCoaches.filter(q=>q.id!==id);
 const before=c.coach?.name||"Vacant";c.coach={...p,since:"Simulated "+s.year};c.finance.cash-=cost;c.finance.expenses+=cost;
 s.staffLog.unshift({year:s.year,week:s.week,window:s.phase,club:c.id,before,after:p.name});logOwner(s,"Appointed "+p.name+"; fees €"+cost.toLocaleString("en-GB"));return cost;
}
function invest(s,type){
 if(s.phase==="complete")throw Error("Start next season first");const c=own(s);
 if(!["training","academy","medical","stadium","commercial"].includes(type))throw Error("Unknown investment");
 c.facilities=c.facilities||{};const level=c.facilities[type]||0;if(level>=5)throw Error("Maximum level reached");
 const cost=cash(Math.max(250000,c.finance.revenue*.045)*(1+level*.45)*(type==="stadium"?2:1));
 if(c.finance.cash-cost<s.owner.reserve)throw Error("Investment would breach cash reserve");
 c.finance.cash-=cost;c.finance.expenses+=cost;c.facilities[type]=level+1;
 if(type==="medical")c.staff.medical=clamp(c.staff.medical+5,35,99);
 if(type==="stadium"){c.supporters=growth(s).supporters;c.capacity=(c.capacity||12000)+1500;}
 const base=newFinance(c,s.leagues[c.league]);c.finance.revenue=base.revenue;c.finance.gateEstimate=base.gateEstimate;c.finance.commercial=base.commercial;
 logOwner(s,"Invested €"+cost.toLocaleString("en-GB")+" in "+type+" (level "+(level+1)+")");return cost;
}
function inject(s,amount){const c=own(s);if(!Number.isFinite(amount)||amount<=0||amount>s.owner.personal)throw Error("Insufficient personal funds");s.owner.personal-=amount;c.finance.cash+=amount;logOwner(s,"Injected €"+amount.toLocaleString("en-GB")+" personal capital");}
function growth(s){const c=own(s),supporters=c.supporters||Math.round((c.capacity||12000)*clamp(.45+(c.rating-55)/65,.4,.94)),value=c.players.reduce((n,p)=>n+p.value,0),base=newFinance(c,s.leagues[c.league]);return {supporters,capacity:c.capacity||12000,value,revenue:base.revenue,commercial:base.commercial,gate:base.gateEstimate,available:Math.max(0,c.finance.cash-s.owner.reserve),strength:strength(c)};}
return {growth,create,step,nextSeason,simulateSeason,sortedTable,lineup,strength,staff,payroll,leaderboard,integrity,WEEKS,allPlayers,takeClub,quote,buyPlayer,saleOffers,sellPlayer,coachMarket,hireCoach,invest,inject,windowOpen,squadNeeds};
});
