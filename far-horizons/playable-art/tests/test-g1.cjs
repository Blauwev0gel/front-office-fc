// G1 acceptance — first meaningful voyage inside the existing playable game.
// Scenarios from design/GAMEPLAY_INTEGRATION_ROADMAP.md: S1 (merchant passage),
// S2 (survey passage), S5 (failure is playable), plus ledger/hold conservation,
// hidden knowledge, save/load and deterministic repeatability.
const assert=require('assert/strict'),path=require('path');
const {loadGame}=require('./vm-harness.cjs');
const game=process.argv[2]||path.join(__dirname,'../index.html');
const DAY=1440;

function helpers(h){
 const {F,listeners,choose,dialog}=h,s=()=>F.state,P=F.ports,idx=n=>P.findIndex(p=>p.name===n);
 const down=k=>listeners.keydown({key:k,preventDefault(){}}),up=k=>listeners.keyup({key:k});
 const snap=()=>({minute:s().minute,gold:s().gold,food:s().foodUnits,water:s().waterUnits,hold:+F.usedHold().toFixed(3),hull:s().hull,crew:s().crew,port:s().port,scene:s().scene});
 // Sail the plotted route on the shared clock; storms open a warning which the captain answers by reefing.
 function sailPlotted(maxFrames=400000){let n=0;while(!(s().anchored&&!s().route.length)&&!s().failed&&n<maxFrames){F.simulate(30);n+=30;if(s().menu==='weather')choose('Reef');else if(s().menu&&!s().failed)F.back()}return n}
 // Real keyboard path from the regional arrival into the town.
 function dockByKeyboard(){assert.equal(s().scene,'regional');assert(F.closestPort(),'reachable harbour');h.press('Enter',1);assert.equal(s().scene,'town');assert.equal(s().dialog,null);assert.equal(s().route.length,0);assert.equal(s().destination,null)}
 function planFromMenu(name){F.state.destPage=0;F.open('knownG1');let m=F.menu();while(!m.items.some(i=>i[0].startsWith(name))){choose('Next');m=F.menu()}choose(name);assert.equal(s().menu,'passage',s().notice);return F.menu().lines}
 return {F,s,P,idx,down,up,snap,sailPlotted,dockByKeyboard,planFromMenu,choose,dialog};
}

async function roundTrip(){
 const h=await loadGame(game),T=helpers(h),{F,s,P,idx,choose}=T,log=[];
 // Start: harbour master's office in Lisbon, limited initial knowledge.
 assert.equal(s().scene,'harbour');assert.equal(P[s().port].name,'Lisbon');
 assert.equal(JSON.stringify(s().known.map(i=>P[i].name).sort()),'["Cadiz","Lisbon","Porto"]');
 // Actual keyboard path: walk to the desk and talk to the harbour master.
 h.press('ArrowUp',40);F.interact();T.dialog();assert.equal(s().menu,'dock');
 // Hidden knowledge: unknown harbours cannot be selected or routed.
 const vera=idx('Veracruz');assert(!s().known.includes(vera));
 assert.equal(F.planRoute(vera),null);F.open('knownG1');assert.equal(F.menu().items.filter(i=>!['Back','Next','Previous'].includes(i[0])).length,3);
 assert(!JSON.stringify(F.menu()).includes('Veracruz'));F.plot(vera);assert.notEqual(s().menu,'passage');
 // Outbound passage Lisbon -> Cadiz with estimate, stores and real clock.
 const cad=idx('Cadiz');const a=T.snap();
 const plan=T.planFromMenu('Cadiz');assert.match(plan[0],/nm  ETA/);choose('Set course');assert.equal(s().scene,'regional');
 const seaStart=s().minute,food0=s().foodUnits,water0=s().waterUnits;
 T.sailPlotted();assert(!s().failed);assert.equal(s().destination,cad);
 const seaMin=s().minute-seaStart;assert(seaMin>DAY,'outbound lasts more than a day: '+seaMin);
 // Conservation: water consumption is exactly crew x minutes at sea (no free passage).
 assert.equal(water0-s().waterUnits,s().crew*seaMin);assert.equal(food0-s().foodUnits,Math.ceil(s().crew*s().ration)*seaMin);
 T.dockByKeyboard();assert.equal(s().port,cad);assert(s().visited.includes(cad));
 const b=T.snap();log.push(['Lisbon->Cadiz',a,b]);
 // Resupply and plan the return at the Cadiz harbour master's office (real door + desk).
 const door=F.doors.town.find(d=>d.room==='harbour');F.changeScene('town',door.x,door.y);F.interact();assert.equal(s().scene,'harbour');
 for(let i=0;i<20&&!F.nearCounter();i++)h.press('ArrowUp',10);assert(F.nearCounter(),'walked to desk');F.interact();T.dialog();assert.equal(s().menu,'dock','Cadiz harbour master');
 choose('Supply');assert.equal(s().menu,'supplyG1');choose('Caravel');assert.equal(s().menu,'supplyShipG1');const g0=s().gold,h0=F.usedHold();
 choose('Food');T.down('ArrowUp');T.up('ArrowUp');choose('OK');assert.equal(s().gold,g0-6);assert.equal(F.usedHold()-h0,1);
 choose('Water');for(let i=0;i<2;i++){T.down('ArrowUp');T.up('ArrowUp')}assert.equal(s().qty.n,2);choose('OK');assert.equal(s().gold,g0-6,'water is free');assert.equal(s().menu,'supplyShipG1');F.back();assert.equal(s().menu,'supplyG1');F.back();assert.equal(s().menu,'dock');
 const back=T.planFromMenu('Lisbon');assert.match(back[0],/nm  ETA/);choose('Set course');if(s().menu==='riskG1')choose('Accept');
 T.sailPlotted();assert(!s().failed);T.dockByKeyboard();assert.equal(P[s().port].name,'Lisbon');
 const c=T.snap();log.push(['Cadiz->Lisbon',b,c]);
 assert(c.minute-a.minute>2*DAY);assert(c.food<a.food&&c.water<a.water);
 return {log,final:c,journal:s().journal.map(e=>e.msg)};
}

async function starvation(){
 const h=await loadGame(game),T=helpers(h),{F,s,choose}=T;
 // S5: under-provisioned manual departure is warned and enforced.
 s().foodUnits=s().waterUnits=FH_slot(F)*0.5;
 F.open('dock');choose('Sail');choose('compass');assert.equal(s().menu,'riskManual','departure warning');choose('Accept');
 assert.equal(s().scene,'regional');const t0=s().minute;
 while(!s().failed&&s().minute-t0<20*DAY){T.down('ArrowLeft');F.simulate(120);if(s().menu&&!s().failed)F.back()}
 assert(s().failed,'cannot sail indefinitely without stores');assert.equal(s().menu,'lost');
 assert.equal(s().foodUnits,0);assert.equal(s().waterUnits,0);
 // Failure is final until a save is reloaded or a new voyage starts; no free refill.
 const m=s().minute;F.simulate(600);assert.equal(s().minute,m);assert(s().failed);
 return (s().minute-t0)/DAY;
}
const FH_slot=F=>12*1440;

async function surveyAndSave(){
 const h=await loadGame(game),T=helpers(h),{F,s,P,choose}=T;
 // S2: survey charter from the Lisbon guild, explore beyond the chart, report once.
 F.open('guild');choose('Survey charter');choose('Accept');assert.equal(s().survey,'active');
 F.open('dock');choose('Sail');choose('compass');if(s().menu)choose('Accept');
 const charted0=Object.keys(s().charted).length;
 while(s().surveyTiles<6){T.down('ArrowLeft');F.simulate(60);if(s().menu)F.back()}
 // Save mid-voyage, keep sailing, then reload: state must return exactly.
 F.saveG1();const saved=JSON.stringify({m:s().minute,x:s().x,y:s().y,f:s().foodUnits,w:s().waterUnits,c:Object.keys(s().charted).length,t:s().surveyTiles});
 T.down('ArrowLeft');F.simulate(600);T.up('ArrowLeft');assert.notEqual(s().minute,JSON.parse(saved).m);
 assert(F.loadG1());assert.equal(JSON.stringify({m:s().minute,x:s().x,y:s().y,f:s().foodUnits,w:s().waterUnits,c:Object.keys(s().charted).length,t:s().surveyTiles}),saved);
 while(s().surveyTiles<12){T.down('ArrowLeft');F.simulate(60);if(s().menu)F.back()}T.up('ArrowLeft');
 assert(Object.keys(s().charted).length>charted0,'chart grew from observation');
 F.plot(0);choose('Set course');if(s().menu==='riskG1')choose('Accept');T.sailPlotted();T.dockByKeyboard();
 const gold=s().gold;F.open('guild');choose('Survey charter');choose('Report');assert.equal(s().gold,gold+90);assert.equal(s().survey,'done');
 F.open('guild');choose('Survey charter');assert(!F.menu().items.some(i=>i[0].includes('Report')),'one-time reward');
 return {tiles:s().surveyTiles,charted:Object.keys(s().charted).length-charted0};
}

async function sharedHold(){
 const h=await loadGame(game),T=helpers(h),{F,s,choose}=T;
 // Provisions and trade goods compete for the same hold.
 F.open('dock');choose('Supply');choose('Caravel');choose('Water');T.down('ArrowLeft');T.up('ArrowLeft');choose('OK');assert.equal(F.usedHold(),s().capacity);
 const full=F.usedHold();F.changeScene('marketroom',128,90);F.interact();T.dialog();choose('Buy goods');choose('Wine');
 assert.equal(s().wine,0,'no cargo beyond capacity');assert.equal(F.usedHold(),full);
 F.close&&0;s().menu=null;s().dialog=null;
 F.open('dock');choose('Supply');choose('Caravel');choose('Load');assert.equal(s().supplyUnload,true);choose('Water');T.down('ArrowUp');T.up('ArrowUp');choose('OK');assert.equal(full-F.usedHold(),1);
}

async function provisioning(){
 const h=await loadGame(game),T=helpers(h),{F,s,choose}=T,out={};
 const key=k=>{T.down(k);T.up(k)};
 h.press('ArrowUp',40);F.interact();T.dialog();assert.equal(s().menu,'dock');
 // Harbour commands as in the manual: Sail / Supply / Moor; Moor only in capital ports.
 assert.deepEqual(JSON.parse(JSON.stringify(F.menu().items.map(i=>i[0]))),['Sail','Supply','Moor']);
 choose('Moor');assert.equal(s().menu,'moorG1');assert.deepEqual(JSON.parse(JSON.stringify(F.menu().items.map(i=>i[0]))),['Store','Commission','Exchange']);
 choose('Store');assert.match(F.menu().note,/flagship cannot be stored/);choose('Commission');assert.match(F.menu().note,/No ships are moored in Lisbon/);F.back();assert.equal(s().menu,'dock');
 const port0=s().port;s().port=F.ports.findIndex(p=>p.name==='Cadiz');assert.deepEqual(JSON.parse(JSON.stringify(F.menu().items.map(i=>i[0]))),['Sail','Supply']);s().port=port0;
 choose('Sail');assert.equal(s().menu,'departG1');F.back();assert.equal(s().menu,'dock');
 choose('Supply');assert.equal(s().menu,'supplyG1');
 assert.match(F.menu().prompt,/Supply which ship/);assert.equal(F.usedHold(),13);
 // Supply all: equal water and food up to the free hold (7 free -> 3 + 3), with a yes/no check first.
 choose('Supply all');assert.equal(s().menu,'supplyAllG1');assert.match(F.menu().prompt,/3 barrels of water and 3 of food come to 12 gold/);
 choose('No');assert.equal(s().menu,'supplyG1');assert.equal(s().gold,1200,'No changes nothing');
 const m0=s().minute;choose('Supply all');choose('Yes');assert.equal(s().gold,1188);assert.equal(s().foodUnits/17280,9);assert.equal(s().waterUnits/17280,9);assert.equal(F.usedHold(),19);assert.equal(s().minute-m0,15,'one transaction = 15 min');
 assert.equal(s().menu,'supplyG1');assert.match(F.menu().prompt,/Loaded 3 water and 3 food for 12g/);out.supplyAll=F.menu().prompt;
 // Hold with one free slot: no pair fits, a message instead of an empty confirmation.
 choose('Supply all');assert.equal(s().menu,'supplyG1');assert.match(F.menu().prompt,/hold is full/);
 s().foodUnits=s().waterUnits=6*17280;s().gold=1200;
 // Per ship: columns walk with LEFT/RIGHT, number entry with positional digits (manual sheet 6).
 choose('Caravel');assert.equal(s().menu,'supplyShipG1');assert.equal(s().sel,0);key('ArrowRight');assert.equal(s().sel,1);key('ArrowRight');key('ArrowRight');assert.equal(s().sel,0);
 choose('Food');assert.equal(s().menu,'qtyG1');assert.equal(s().qty.n,0);assert.match(F.menu().prompt,/Food is 4 gold a barrel/);assert.equal(F.menu().range,"0 to 7, hold limit");
 key('ArrowLeft');assert.equal(s().qty.n,7,'clamped to the free hold');key('ArrowDown');assert.equal(s().qty.n,6);key('ArrowRight');assert.equal(s().qty.n,0);
 for(let i=0;i<5;i++)key('ArrowUp');assert.equal(s().qty.n,5);assert.equal(F.menu().preview.gold,-20);
 const g=s().gold,m=s().minute;choose('OK');assert.equal(s().gold,g-20);assert.equal(s().foodUnits/17280,11);assert.equal(s().minute-m,15);
 assert.equal(s().menu,'supplyShipG1');assert.match(F.menu().prompt,/Loaded 5 food for 20g/);
 // D-pad touch: left at highest digit sets maximum; down decreases. Water is free at the harbour.
 choose('Water');assert.match(F.menu().prompt,/Water is free here/);h.pointer('-1,0',1);assert.equal(s().qty.n,2);h.pointer('0,-1',1);assert.equal(s().qty.n,2);h.pointer('0,1',1);assert.equal(s().qty.n,1);F.back();assert.equal(s().menu,'supplyShipG1');
 // Gold limit.
 const keep=s().gold;s().gold=9;choose('Lumber');key('ArrowUp');assert.equal(s().qty.n,1);assert.match(F.menu().range,/0 to 1, gold limit/);F.back();s().gold=keep;
 // Unload: toggle Load -> Unload, half refund (food 4g -> 2g each), hold freed.
 choose('Load');assert.equal(s().supplyUnload,true);choose('Food');key('ArrowUp');key('ArrowUp');const g2=s().gold,h2=F.usedHold();choose('OK');assert.equal(s().gold,g2+4);assert.equal(h2-F.usedHold(),2);
 // Auto on the ship screen asks the same yes/no and returns to the ship.
 choose('Auto');assert.equal(s().menu,'supplyAllG1');choose('No');assert.equal(s().menu,'supplyShipG1');F.back();assert.equal(s().menu,'supplyG1');F.back();assert.equal(s().menu,'dock');
 // Stock for a planned trip from the passage estimate: one action, then no reserve warning.
 s().foodUnits=s().waterUnits=2*17280;F.open('dock');T.planFromMenu('Cadiz');assert.equal(s().menu,'passage');
 choose('Stock for this trip');assert.equal(s().menu,'qtyG1');const days=s().qty.n;const c0=s().gold;choose('OK');assert.equal(s().menu,'passage','returns to the passage plan');
 assert(F.reserve('food')>=days-1e-9&&F.reserve('water')>=days-1e-9);out.trip={days,cost:c0-s().gold,lines:F.menu().lines[2]};
 // Already enough aboard: Confirm returns to the plan with a clear message instead of doing nothing.
 F.state.menu='passage';choose('Stock for this trip');choose('OK');assert.equal(s().menu,'passage');assert.match(s().supplyMsg,/Already stocked/);
 choose('Set course');assert.equal(s().scene,'regional','no risk warning after stocking for the trip');
 return out;
}

async function sailingV2(){
 const h=await loadGame(game),T=helpers(h),{F,s,choose}=T,out={};
 F.changeScene('regional',2700.5,693.5);
 // Cargo load and crew size change speed (shared hold matters at sea too).
 const fu=s().foodUnits,wu=s().waterUnits,wd=s().wood;s().foodUnits=s().waterUnits=0;s().wood=0;const empty=F.propulsion(1,0).speed;
 s().foodUnits=fu;s().waterUnits=wu;s().wood=wd;s().wine=Math.floor(s().capacity-F.usedHold());const full=F.propulsion(1,0).speed;s().wine=0;
 assert(empty>full*1.15,'laden ship slower: '+empty+' vs '+full);
 const normal=F.propulsion(1,0).speed;s().crew=6;const short=F.propulsion(1,0).speed;s().crew=12;assert(short<normal*.8,'below minimum crew is slow');
 out.kn={empty:+empty.toFixed(2),start:+normal.toFixed(2),full:+full.toFixed(2),crew6:+short.toFixed(2)};
 // Days at sea and scurvy after 50 days without a harbour.
 s().portMinute=s().minute-51*DAY;s().anchored=true;const hp=s().health;F.advanceMinutes(240,true);
 assert(s().scurvy,'scurvy after 50 days');assert(s().health<hp);
 // Go ashore on a coast away from harbours.
 const P=F.ports;let spot=null;
 for(let r=3;r<60&&!spot;r++)for(let dx=-r;dx<=r&&!spot;dx++)for(const dy of [-r,r]){const x=2731.5+dx,y=693.5+dy;if(!F.regionalWater(x,y))continue;s().x=x;s().y=y;
   if(F.nearShore()&&!s().known.some(i=>Math.hypot(P[i].x-x,P[i].y-y)<6)){spot={x,y};break}}
 assert(spot,'coastal spot found');F.open('atSea');assert(F.menu().items.some(i=>i[0]==='Go ashore'),'Go ashore offered on a coast');
 choose('Go ashore');assert.equal(s().menu,'ashore');
 // Water search costs 6 h and fills free hold space when a spring is found.
 s().waterUnits=12*1440;let found=0,tries=0,biome=F.nearShore().biome;
 while(!found&&tries++<6){const t0=s().minute,w0=s().waterUnits;choose('Search for water');assert.equal(s().minute-t0,360);if(s().waterUnits>w0)found=1}
 assert(found,'spring found on a '+biome+' coast within 6 searches');assert(F.usedHold()>s().capacity-1);
 // Shore repair uses lumber.
 s().hull=60;s().wood=1;F.open('ashore');choose('Repair hull');assert.equal(s().hull,70);assert.equal(s().wood,0);
 // Sheltering ashore: no storm damage.
 s().weather='Storm';s().weatherUntil=s().minute+3*DAY;s().reef=false;const hull=s().hull;F.open('ashore');choose('Wait in shelter');assert.equal(s().hull,hull,'no damage in shelter');
 out.shore={biome,searches:tries};
 // Harbour visit resets the days-at-sea counter and scurvy.
 F.changeScene('sea',128,150);F.changeScene('town',76,150);assert(!s().scurvy);
 return out;
}

async function helmAndPace(){
 const h=await loadGame(game),T=helpers(h),{F,s,choose}=T,out={};
 F.open('dock');choose('Sail');choose('compass');assert.equal(s().scene,'regional');
 // One tap sets the helm: the ship keeps sailing after release (no holding the D-pad for minutes).
 s().weather='Fair';s().weatherUntil=s().minute+5*DAY;
 h.press('ArrowLeft',1);const x0=s().x,m0=s().minute;F.simulate(60);assert(!s().menu);
 const px=Math.abs(s().x-x0)*4;out.westPxPerSec=+px.toFixed(1);out.minutesPerSec=s().minute-m0;
 assert(px>=35,'ship moves at a readable pace, got '+px+' px/s');assert(out.minutesPerSec>=600&&out.minutesPerSec<=900,'a day passes in ~2-3 s');
 // B lowers sails: ship stops and the clock no longer runs while idle at sea.
 F.back();const x1=s().x,m1=s().minute;F.simulate(60);assert.equal(s().x,x1);assert.equal(s().minute,m1);
 // Holding into the coast stops the helm instead of grinding on.
 h.press('ArrowRight',1);let n=0;while(s().helm&&n++<400)F.simulate(30);assert(!s().helm,'coast stops the ship');assert(s().anchored);
 assert(F.regionalWater(s().x,s().y));
 // Plotted course: no distance lost at waypoints (route speed ~= forecast speed).
 F.changeScene('regional',F.ports[0].x,F.ports[0].y);s().known.push(1);F.plot(1);choose('Set course');if(s().menu==='riskG1')choose('Accept');
 const nm0=s().travelNm,t0=s().minute;F.simulate(30);const kn=(s().travelNm-nm0)/((s().minute-t0)/60);
 out.routeKnots=+kn.toFixed(2);assert(kn>2,'route speed '+kn);
 return out;
}

(async()=>{
 const r1=await roundTrip(),r2=await roundTrip();
 assert.deepEqual(r1.final,r2.final,'deterministic for identical inputs');
 const prov=await provisioning();console.log('Provisioning:',JSON.stringify(prov));
 const v2=await sailingV2();console.log('Sailing v2:',JSON.stringify(v2));
 const pace=await helmAndPace();console.log('Pace:',JSON.stringify(pace));
 const days=await starvation();const sv=await surveyAndSave();await sharedHold();
 for(const [leg,a,b] of r1.log)console.log(leg.padEnd(14),'days',((b.minute-a.minute)/DAY).toFixed(2),'gold',a.gold+'->'+b.gold,'food',(a.food/17280).toFixed(2)+'->'+(b.food/17280).toFixed(2),'water',(a.water/17280).toFixed(2)+'->'+(b.water/17280).toFixed(2),'hull',a.hull+'->'+b.hull,'hold',a.hold+'->'+b.hold);
 console.log('Journal:',r1.journal.join(' | '));
 console.log('PASS G1: keyboard desk path; hidden harbours unroutable; Lisbon-Cadiz-Lisbon round trip with Cadiz harbour-office resupply and return planning; exact store conservation; deterministic replay; starvation failure after',days.toFixed(2),'days; survey',sv.tiles,'tiles (+'+sv.charted+' charted) reported once; mid-voyage save/load exact; shared hold.');
})().catch(e=>{console.error(e);process.exit(1)});
