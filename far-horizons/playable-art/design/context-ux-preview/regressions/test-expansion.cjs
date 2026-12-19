// G2 connected loop: guild, physical sailing, tavern, shore, return, report, and live market order.
const assert=require('assert/strict'),path=require('path');
const {loadGame}=require(process.env.FH_HARNESS||'../../../tests/vm-harness.cjs');
const game=process.argv[2]||path.join(__dirname,'../index.html');
(async()=>{const h=await loadGame(game),{F,choose,dialog,press,pointer}=h,S=()=>F.state;
 const p=n=>F.ports.findIndex(x=>x.name===n);
 function enter(room){const d=F.doors.town.find(x=>x.room===room)||F.doors.district.find(x=>x.room===room);assert(d,room);const scene=F.doors.town.includes(d)?'town':'district';F.changeScene(scene,d.x,d.y);F.interact();assert.equal(S().scene,room);for(let i=0;i<24&&!F.nearCounter();i++)press('ArrowUp',10);assert(F.nearCounter(),room);F.interact();dialog()}
 function sail(name){F.plot(p(name));assert.equal(S().menu,'passage');choose('Set course');if(F.state.menu==='castOffCX')choose('Depart');if(S().menu==='riskG1')choose('Accept');let n=0;while(!(S().anchored&&!S().route.length)&&!S().failed&&n<100000){F.simulate(30);n+=30;if(S().menu==='weather')choose('Reef');else if(S().menu&&!S().failed)F.back()}assert(!S().failed);assert(S().anchored&&F.closestPort());h.elements.a.onclick();assert.equal(S().scene,'town');assert.equal(F.ports[S().port].name,name)}
 function buy(k,n){enter('marketroom');choose('Buy');choose(k);for(let i=1;i<n;i++)press('ArrowUp',1);assert.equal(S().tradeOrder.n,n);const g=S().gold;choose('Confirm order');return g-S().gold}
 enter('guildroom');choose('Freight');choose('Accept commission');choose('Sign commission');const cost=buy('Wine',4);enter('harbour');sail('Porto');enter('guildroom');choose('Freight');choose('Deliver wine');assert.equal(S().accounts.net.Trade+S().accounts.net.Freight,120-cost);
 enter('tavern');choose('Coast');assert(S().leads[p('Porto')+':survey']);h.snap('/tmp/fh-g2-lead.png');
 enter('guildroom');choose('Survey');choose('Survey commission');h.snap('/tmp/fh-g2-charter.png');let g=S().gold;choose('Sign survey charter');assert.equal(S().gold,g-8);assert(S().field);
 enter('harbour');choose('Stores');choose('Supply all');choose('Yes');F.back();F.back(); // back to dock
 if(S().menu!=='dock')F.open('dock');
 choose('Depart');choose('Compass');choose('Depart');assert.equal(S().scene,'regional');
 let orig=S().minute,stationKeys=[];
 // Sail along coast, using directional controls. B stops the ship. A opens the local shore menu.
 for(let i=0;i<400&&stationKeys.length<2;i++){
  if(S().menu==='weather')choose('Reef');else if(S().menu)F.back();
  let sh=F.nearShore(),z=S().field.zone,dy=F.ports[z.i].y-(sh?.y??99999),key=sh?Math.floor(sh.y/4)*1440+Math.floor(sh.x/4):null;
  if(sh&&!F.closestPort()&&dy>=7&&dy<=23&&Math.abs(sh.x-F.ports[z.i].x)<=28&&!stationKeys.includes(key)&&S().weather!=='Storm'){
   F.back();F.interact();assert.equal(S().menu,'atSea');choose('Go ashore');choose('Record soundings');h.snap('/tmp/fh-g2-field.png');let start=S().minute,food=S().foodUnits;choose('Begin fieldwork');assert.equal(S().minute-start,240);assert(S().foodUnits<food);stationKeys.push(key);assert(!F.menu().items.some(x=>x[0]==='Record soundings'));F.back();F.back();continue;
  }
  if(i%20===0)console.log('coast',i,S().x.toFixed(2),S().y.toFixed(2),sh?.x,sh?.y,S().weather,stationKeys);
  if(S().y<F.ports[p('Porto')].y-24)break;
  if(S().y>647&&S().x>2736.8)press('ArrowLeft',5);else if(S().y>645.8)press('ArrowUp',5);else if(!sh&&S().x<2739)press('ArrowRight',3);else if(S().x>2737.2&&S().y>641&&stationKeys.length)press('ArrowLeft',3);else press('ArrowUp',4);
 }
 assert.equal(stationKeys.length,2,'two shore sites reached by sailing');assert(S().minute>orig+480);
 F.back();sail('Porto');enter('guildroom');choose('Survey');choose('Review report');h.snap('/tmp/fh-g2-report.png');g=S().gold;choose('Submit report');let gain=S().gold-g;assert(gain>0);assert.equal(S().field,null);assert.equal(Object.keys(S().reportedSites).length,2);assert(!F.menu().items.some(x=>x[0]==='Review report'));assert.equal(S().accounts.net.Survey,gain-8);
 F.back();choose('Freight');let list=F.menu().items.map(x=>x[0]);console.log('freight offers',list);let label=list.find(x=>x.startsWith('Freight:'));assert(label,'repeatable market-derived contract');choose(label);h.snap('/tmp/fh-g2-dynamic.png');assert(S().offer.dynamic);choose('Sign commission');let j={...S().tradeJob};assert(j.dynamic);let k=j.k[0].toUpperCase()+j.k.slice(1);if(k==='Oil')k='Oil';let tradeCost=buy(k,j.n);enter('harbour');
 // Save once at the actual departure desk, then compare direct vs extra supply stop.
 F.saveG1();const dep={minute:S().minute,gold:S().gold,food:S().foodUnits,water:S().waterUnits};
 sail(j.to);enter('guildroom');g=S().gold;choose('Freight');choose(j.k==='wine'?'Deliver wine':'Deliver cargo');assert.equal(S().gold-g,j.reward);assert(S().jobHistory.some(x=>x.id===j.id&&x.ok));
 let direct={days:(S().minute-dep.minute)/1440,net:S().gold-dep.gold-tradeCost,food:F.reserve('food'),hull:S().hull,ok:!S().tradeJob};
 assert(F.loadG1());assert.equal(S().minute,dep.minute);
 if(j.to!=='Lisbon'){
   sail('Lisbon');enter('harbour');choose('Stores');choose('Supply all');let supply=F.menu().preview.gold;choose('Yes');F.back();F.back();sail(j.to);enter('guildroom');if(S().tradeJob){choose('Freight');choose(j.k==='wine'?'Deliver wine':'Deliver cargo')};
   let diverted={days:(S().minute-dep.minute)/1440,net:S().gold-dep.gold-tradeCost,food:F.reserve('food'),hull:S().hull,ok:S().jobHistory.some(x=>x.id===j.id&&x.ok),supply};
   assert(diverted.days>direct.days);assert(diverted.supply<=0);assert.notDeepEqual(diverted,direct);console.log('PASS strategy comparison same initial save:',{direct,diverted});
 }else throw Error('expected Cadiz route for divergence fixture');
 let json=JSON.stringify([S().leads,S().fieldHistory,S().reportedSites,S().accounts,S().jobHistory]);F.saveG1();assert(F.loadG1());assert.equal(JSON.stringify([S().leads,S().fieldHistory,S().reportedSites,S().accounts,S().jobHistory]),json);
 console.log('PASS connected voyage', {tradeCost:firstCost(cost),fieldGain:gain,commission:j.id,repeatNet:j.reward-tradeCost,adventure:S().adventure,tradeFame:S().fame,ledger:S().accounts.net});function firstCost(x){return x}
 const f=await loadGame(game),A=()=>f.F.state;
 f.F.open('tavern');f.choose('Coast');f.F.open('fieldDeskG2');f.choose('Survey commission');f.choose('Sign survey charter');let feeGold=A().gold;
 f.F.advanceMinutes(10*1440,false);assert.equal(A().field,null);assert.equal(A().fieldHistory[0].reason,'expired');assert.equal(A().gold,feeGold);assert.equal(A().adventure,0);
 f.F.open('market');f.choose('Stock');f.choose('More goods');assert(F.menu);assert(f.F.menu().lines.some(l=>l.startsWith('Salt')));
 f.choose('Buy');f.choose('Salt');let old=A().gold;f.F.back();assert.equal(A().gold,old);assert.equal(A().cargo.salt,0);
 console.log('PASS expiry, field fee retained, secondary goods page and cancel without payment');
})().catch(e=>{console.error(e);process.exit(1)})
