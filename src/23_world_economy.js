
/* World economy v1 — persistent AI accounts; no UI changes. */
(function(){
 const clubs=()=>Object.values(S.C).filter(c=>!c.mine);
 const profile=c=>({glory:'ambitious',control:'ambitious',profit:'prudent',community:'academy'}[S.P[c.own]?.amb]||'balanced');
 function account(c){
   if(!c.eco) c.eco={cash:Math.round(TV[c.div]*12+playerWages(c)*8),income:0,cost:0,fees:0,history:[],project:null,crisis:false};
   return c.eco;
 }
 function estimate(c){
   const town=S.towns[c.town], cap=facCap(c);
   const crowd=Math.min(cap,(300+town.pop*120+0.6*Math.pow(c.rep,2.2))*DIVMULT[c.div]*(0.6+0.8*c.fan/100));
   const tv=TV[c.div]*tvDistMult(c.div)*(S.rules.tvMerit?1.35-leaguePos(c.id)*0.04:1);
   const income=tv+crowd*TIXBASE[c.div]*15/SEASON_WEEKS+Math.pow(c.rep,1.5)*(9+1.35*c.fac.shop);
   let upkeep=0;for(const k in FAC){for(let i=1;i<=c.fac[k];i++)upkeep+=(FAC[k].cost[i]||0)*0.0022;}
   const cost=playerWages(c)+(S.P[c.mgr]?.wage||0)+TV[c.div]*0.12+upkeep+cap*0.12;
   return {income:Math.round(income),cost:Math.round(cost),crowd};
 }
 function recovery(c,b){
   const e=account(c), stressed=e.cash<b.cost*4||b.cost>b.income*1.03;
   if(stressed&&!e.recovery){e.recovery=true;wire(1,c.name+' adopt recovery budget','Recruitment and capital spending restricted.');}
   if(e.recovery&&e.cash>b.cost*12&&b.cost<b.income*0.9)e.recovery=false;
   return e.recovery;
 }
 function tick(){
   for(const c of clubs()){
     const e=account(c), b=estimate(c), interest=Math.round(Math.max(0,-e.cash)*0.16/52);
     e.cash+=b.income-b.cost-interest;e.income+=b.income;e.cost+=b.cost+interest;
     if(e.project&&--e.project.left<=0){const k=e.project.k;c.fac[k]++;e.project=null;wire(1,c.name+' complete '+FAC[k].n.toLowerCase(),'The investment is now operational.');}
     const crisis=e.cash< -b.income*4;
     if(crisis&&!e.crisis)wire(2,'Financial pressure at '+c.name,'The club is running an overdraft and needs to reduce costs.');
     if(!crisis&&e.crisis)wire(1,c.name+' stabilise finances','The immediate cash crisis has eased.');
     e.crisis=crisis;recovery(c,b);
     // Administration: creditors take a recorded haircut; sporting and wage consequences persist.
     if(e.cash < -b.income*26 && (!e.adminAt || S.t-e.adminAt>=46)){
       const relief=-e.cash+b.cost*2;e.cash+=relief;e.relief=(e.relief||0)+relief;e.adminAt=S.t;
       c.rep=clamp(c.rep-5,5,99);c.coh=Math.max(20,c.coh-15);
       const table=S.L[c.div].tab[c.id];if(table)table.pts-=6;
       for(const p of squadPlayers(c))p.wage=Math.max(60,Math.round(p.wage*0.75/10)*10);
       wire(3,c.name+' enter administration','Creditors agree a restructuring; six points deducted and wages reduced.');
     }
     if(S.week%8!==0||e.project||crisis||e.recovery)continue;
     const p=profile(c), k=b.crowd>facCap(c)*0.9?'stadium':p==='academy'?'academy':p==='prudent'?'shop':'training';
     const price=FAC[k].cost[c.fac[k]+1];
     if(price>0&&e.cash-price>b.cost*(p==='ambitious'?10:20)&&b.income>b.cost){e.cash-=price;e.cost+=price;e.project={k,left:FAC[k].wk[c.fac[k]+1]};wire(1,c.name+' invest in '+FAC[k].n.toLowerCase(),money(price)+' committed.');}
   }
 }
 const oldFinance=weeklyFinance;weeklyFinance=function(){oldFinance();tick();};
 const oldTransfer=transferPlayer;transferPlayer=function(p,from,to,fee){
   const a=from&&!from.mine?account(from):null,b=to&&!to.mine?account(to):null;
   oldTransfer(p,from,to,fee);
   if(a){a.cash+=fee;a.fees+=fee;}if(b){b.cash-=fee;b.fees-=fee;}
 };
 aiTransfers=function(){
   const pool=Object.values(S.PL).filter(p=>!p.acad&&!p.loan);
   for(const c of shuffle(clubs())){
     const e=account(c), b=estimate(c), style=profile(c);
     if(recovery(c,b)){
       const surplus=squadPlayers(c).filter(p=>squadPlayers(c).filter(q=>q.pos===p.pos).length>({GK:2,DF:5,MF:5,FW:3}[p.pos])).sort((a,b)=>b.wage-a.wage);
       if(surplus.length&&c.sq.length>18){
         const p=surplus[0], fee=Math.round(valueFor(p)*0.65);
         const buyers=clubs().filter(q=>q!==c&&q.sq.length<24&&!account(q).recovery&&willingToJoin(p,q)).filter(q=>{const z=estimate(q);return account(q).cash>fee+z.cost*10&&z.cost+p.wage<z.income*0.95;});
         const buyer=buyers.sort((a,b)=>account(b).cash-account(a).cash)[0];
         if(buyer){transferPlayer(p,c,buyer,fee);wire(1,c.name+' sell '+p.ln,'Recovery budget: '+money(fee)+'.','transfer');}
       }
       continue;
     }
     if(c.sq.length>=25||!chance(0.45))continue;
     const target=clubTarget(c)+(style==='ambitious'?2:style==='academy'?-2:0);
     const needs=POS.map(pos=>{const ps=squadPlayers(c).filter(p=>p.pos===pos);return {pos,g:ps.length<({GK:2,DF:5,MF:5,FW:3}[pos])?20:target-avg(ps,p=>p.ab)};}).sort((a,b)=>b.g-a.g);
     const n=needs[0];if(n.g<2&&c.sq.length>=21)continue;
     const budget=Math.max(0,e.cash-b.cost*(style==='ambitious'?4:10));
     const candidates=[];
     for(const p of pool){
       if(p.pos!==n.pos||p.club===c.id||p.ab<target-12||!willingToJoin(p,c))continue;
       const seller=p.club?S.C[p.club]:null;
       if(seller&&(seller.mine||seller.sq.length<=19||squadPlayers(seller).filter(q=>q.pos===p.pos).length<=({GK:2,DF:5,MF:5,FW:3}[p.pos])))continue;
       const fee=seller?valueFor(p)*(account(seller).cash<0?0.65:1.1):0;
       const wage=wageFor(p.ab);
       if(fee>budget||b.cost+wage>b.income*(style==='ambitious'?1.05:0.95))continue;
       candidates.push({p,seller,fee:Math.round(fee),wage,score:p.ab+(style==='academy'?Math.max(0,24-age(p))*0.8:0)-fee/Math.max(10000,budget)*6});
     }
     candidates.sort((a,b)=>b.score-a.score);
     const x=candidates[0];if(!x)continue;
     transferPlayer(x.p,x.seller,c,x.fee);x.p.wage=x.wage;
     if(x.fee>50000)wire(1,c.name+' sign '+x.p.ln,'From '+(x.seller?x.seller.name:'free agency')+' for '+money(x.fee)+'.','transfer');
   }
 };
 const oldSeason=seasonEnd;seasonEnd=function(){
   for(const c of clubs()){const e=account(c),pos=leaguePos(c.id),prize=Math.round(PRIZE[c.div]*(17-pos)/136);e.cash+=prize;e.income+=prize;e.history.push({year:S.year,div:c.div,pos,cash:e.cash,income:e.income,cost:e.cost,fees:e.fees});e.income=e.cost=e.fees=0;}
   const before=new Map(clubs().map(c=>[c.id,c.div]));
   oldSeason();
   for(const c of clubs()){
     const e=account(c), relegated=c.div>before.get(c.id);
     if(relegated){for(const p of squadPlayers(c))p.wage=Math.max(60,Math.round(p.wage*0.7/10)*10);e.recovery=true;}
     const b=estimate(c);
     if(b.cost>b.income*0.98){
       // Close costly surplus facilities, retaining minimum operating infrastructure.
       for(const k of ['hospitality','shop','medical','training','academy','stadium']){
         const min=k==='stadium'?Math.max(1,4-c.div):k==='training'||k==='academy'?1:0;
         if(c.fac[k]>min&&estimate(c).cost>estimate(c).income*0.98&&(!e.project||e.project.k!==k))c.fac[k]--;
       }
       // Contract-expiry rebuild: replace costly surplus players with academy graduates.
       const floor={GK:2,DF:5,MF:5,FW:3};
       for(const p of squadPlayers(c).slice().sort((a,b)=>b.wage-a.wage)){
         const z=estimate(c);if(z.cost<=z.income*0.92)break;
         if(p.con>1||squadPlayers(c).filter(q=>q.pos===p.pos).length<=floor[p.pos])continue;
         transferPlayer(p,c,null,0);
       }
     }
   }
 };
 worldColour=function(){const c=pick(clubs()),e=account(c);if(e.crisis)wire(1,'Money worries at '+c.name,'The club remains under financial pressure.');else if(e.project)wire(1,c.name+' progress facility project',FAC[e.project.k].n+' is under construction.');else{const p=squadPlayers(c).sort((a,b)=>b.ab-a.ab)[0];if(p)wire(1,p.ln+' impresses at '+c.name,'The '+POSN[p.pos].toLowerCase()+' is among the club’s leading players.');}};
})();
