// G2 playable acceptance, using the same real game harness as G1.
const assert=require('assert/strict'),path=require('path');
const {loadGame}=require(process.env.FH_HARNESS||'../../../tests/vm-harness.cjs');
const game=process.argv[2]||path.join(__dirname,'../index.html');
async function run(){
 const h=await loadGame(game),{F,choose,dialog,press,pointer}=h,S=()=>F.state;
 const p=n=>F.ports.findIndex(x=>x.name===n);
 function enter(room){const d=F.doors.town.find(x=>x.room===room)||F.doors.district.find(x=>x.room===room);assert(d,room);
 const scene=F.doors.town.includes(d)?'town':'district';F.changeScene(scene,d.x,d.y);F.interact();assert.equal(S().scene,room);
 for(let i=0;i<24&&!F.nearCounter();i++)press('ArrowUp',10);assert(F.nearCounter(),room+' counter');F.interact();dialog()}
 function sail(name){F.plot(p(name));assert.equal(S().menu,'passage');choose('Set course');if(F.state.menu==='castOffCX')choose('Depart');if(S().menu==='riskG1')choose('Accept');
 let n=0;while(!(S().anchored&&!S().route.length)&&!S().failed&&n<100000){F.simulate(30);n+=30;if(S().menu==='weather')choose('Reef');else if(S().menu&&!S().failed)F.back()}
 assert(!S().failed);assert(S().anchored);assert(F.closestPort());h.elements.a.onclick();assert.equal(S().scene,'town');assert.equal(S().dialog,null);assert.equal(F.ports[S().port].name,name)}
 // Physical guild entry, signed contract, cancel a purchase without mutation.
 enter('guildroom');choose('Freight');choose('Accept commission');choose('Sign commission');assert.equal(S().tradeJob.to,'Porto');
 enter('marketroom');assert.equal(S().menu,'market');assert.deepEqual(Object.keys(S().quotes),['Lisbon']);
 const stock=S().markets.Lisbon.stock[0],quote=S().quotes.Lisbon.rates[0][0],gold=S().gold;
 choose('Buy');choose('Wine');pointer('0,-1',1);assert.equal(S().tradeOrder.n,2);F.back();assert.equal(S().gold,gold);assert.equal(S().wine,0);
 choose('Wine');for(let i=0;i<3;i++)press('ArrowUp',1);assert.equal(S().tradeOrder.n,4);h.snap('/tmp/fh-g2-order.png');choose('Confirm order');
 assert.equal(S().wine,4);assert.equal(S().markets.Lisbon.stock[0],stock-4);assert(S().quotes.Lisbon.rates[0][0]>quote);
 const cost=gold-S().gold;assert(cost>4*quote-1);assert.equal(S().accounts.net.Trade,-cost);assert.equal(F.usedHold(),17);
 F.open('market');h.snap('/tmp/fh-g2-market.png');enter('harbour');const before=S().minute;F.plot(p('Porto'));assert.match(F.menu().lines[0],/ETA/);sail('Porto');
 assert(S().minute>before+1440);assert(S().foodUnits<6*17280);assert(S().waterUnits<6*17280);
 enter('guildroom');h.snap('/tmp/fh-g2-guild.png');const g=S().gold;choose('Freight');choose('Deliver wine');assert.equal(S().gold,g+120);assert.equal(S().wine,0);assert.equal(S().fame,10);assert.equal(S().tradeJob,null);assert.equal(S().jobHistory.length,1);assert(!F.menu().items.some(x=>x[0]==='Deliver wine'));
 assert.equal(S().accounts.net.Freight,120);assert.equal(S().accounts.net.Trade+S().accounts.net.Freight,120-cost);
 enter('marketroom');assert.deepEqual(Object.keys(S().quotes).sort(),['Lisbon','Porto']);assert(S().quotes.Porto.minute>S().quotes.Lisbon.minute);
 const saved=JSON.stringify({quotes:S().quotes,markets:S().markets,accounts:S().accounts,history:S().jobHistory});F.saveG1();assert(F.loadG1());assert.equal(JSON.stringify({quotes:S().quotes,markets:S().markets,accounts:S().accounts,history:S().jobHistory}),saved);
 console.log('PASS physical Lisbon-Porto freight:',{days:(S().minute-before)/1440,cost,reward:120,net:120-cost,stores:Math.round(S().foodUnits/1728)/10});
 const f=await loadGame(game),A=()=>f.F.state;
 f.F.open('guild');f.choose('Freight');f.choose('Accept commission');f.choose('Sign commission');A().fame=10;f.F.advanceMinutes(8*1440+1,false);assert.equal(A().tradeJob,null);assert.equal(A().fame,7);assert.equal(A().gold,1200);assert.equal(A().jobHistory[0].ok,false);
 f.F.open('market');const gg=A().gold;f.choose('Buy');f.choose('Wine');f.choose('Confirm order');f.F.open('market');f.choose('Sell');f.choose('Wine');f.choose('Confirm order');assert(A().gold<gg,'buy/sell loop cannot mint gold');
 f.F.open('market');f.choose('Buy');A().markets.Lisbon.stock[0]=0;const cash=A().gold;f.choose('Wine');assert.equal(A().gold,cash);assert.equal(A().menu,'buy');f.F.advanceMinutes(1440,false);f.F.open('market');assert(A().markets.Lisbon.stock[0]>0);
 console.log('PASS deadline, failure penalty, no replay, no same-port arbitrage, depletion/replenishment, dated quotes, persistent accounting, touch and keyboard quantity.');
}
run().catch(e=>{console.error(e);process.exit(1)});
