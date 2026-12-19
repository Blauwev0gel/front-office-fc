const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const {loadGame}=require(process.env.FH_HARNESS||'../../tests/vm-harness.cjs');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
(async()=>{
 const h=await loadGame(path.join(__dirname,'index.html')),{F,choose,dialog,press,pointer,elements}=h,S=()=>F.state;
 const snap=n=>h.snap(path.join(__dirname,n+'-native.png'));
 const menu=m=>assert.equal(S().menu,m);
 const state=()=>[S().scene,S().minute,S().gold,S().foodUnits,S().waterUnits,S().crew,S().hull];
 const select=label=>{let i=F.menu().items.findIndex(a=>a[0]===label);assert(i>=0,label);let count=0;while(S().sel!==i&&count++<20)press('ArrowDown',1);assert.equal(S().sel,i);elements.a.onclick()};
 const enter=room=>{let d=F.doors.town.find(x=>x.room===room)||F.doors.district.find(x=>x.room===room);F.changeScene(F.doors.town.includes(d)?'town':'district',d.x,d.y);F.interact();for(let i=0;i<24&&!F.nearCounter();i++)press('ArrowUp',10);assert(F.nearCounter());F.interact();dialog()};
 // Real room interaction and visual separation. Compare actor pixel region, not generated mock.
 let before=state();F.draw();const actor=h.canvas.getContext('2d').getImageData(112,90,32,32).data;
 F.interact();assert.equal(S().dialog.presentation,'speech');assert.equal(S().dialog.pages.length,1);snap('01-greeting');assert.deepEqual(h.canvas.getContext('2d').getImageData(112,90,32,32).data,actor);
 elements.a.onclick();menu('dock');assert.deepEqual(Array.from(F.menu().items,x=>x[0]),['Depart','Stores','Crew','Promise']);assert.equal(F.menu().lines.length,0);snap('02-actions');assert.deepEqual(state(),before);
 select('Depart');menu('departG1');snap('03-depart');select('Compass');menu('castOffCX');assert.equal(S().sel,1);assert.equal(F.menu().lines[0],Math.min(F.reserve('food'),F.reserve('water')).toFixed(1)+' days of stores.');snap('04-confirm');assert.deepEqual(state(),before);
 elements.status.onclick();menu('castOffCX');press('ArrowLeft',1);assert.equal(S().sel,0);pointer('1,0',1);assert.equal(S().sel,1);elements.a.onclick();menu('departG1');assert.equal(F.menu().items[S().sel][0],'Compass');assert.deepEqual(state(),before);
 select('Compass');elements.b.onclick();menu('departG1');elements.b.onclick();menu('dock');assert.equal(F.menu().items[S().sel][0],'Depart');
 select('Stores');menu('supplyG1');snap('05-stores');choose('Supply all');menu('supplyAllG1');elements.b.onclick();assert.deepEqual(state(),before);menu('supplyG1');elements.b.onclick();menu('dock');
 select('Crew');menu('crewCX');assert(F.menu().items.some(x=>x[0].startsWith('Hire')));elements.b.onclick();menu('dock');
 select('Promise');assert.equal(S().dialog.presentation,'portrait');dialog();menu('storyF0');choose('Start with freight');assert.equal(S().story.route,'freight');assert.deepEqual(state(),before);
 enter('guildroom');menu('guild');select('Freight');menu('freightDeskCX');choose('Accept commission');choose('Sign commission');assert(S().tradeJob);
 enter('marketroom');menu('market');snap('06-market');assert(!F.menu().lines.length);select('Stock');menu('marketLedgerCX');choose('More goods');assert(F.menu().lines.some(l=>l.startsWith('Salt')));elements.b.onclick();menu('market');
 select('Buy');choose('Wine');for(let n=1;n<4;n++)press('ArrowUp',1);choose('Confirm order');assert.equal(S().wine,4);
 enter('harbour');select('Depart');select('Route');choose('Porto');menu('passage');choose('Set course');menu('castOffCX');let plannedBefore=state();snap('07-route-confirm');elements.b.onclick();menu('passage');assert.deepEqual(state(),plannedBefore);choose('Set course');press('ArrowLeft',1);elements.a.onclick();if(S().menu==='riskG1')choose('Accept');assert.equal(S().scene,'regional');
 let n=0;while(!(S().anchored&&!S().route.length)&&!S().failed&&n<100000){F.simulate(30);n+=30;if(S().menu==='weather')choose('Reef');else if(S().menu&&!S().failed)F.back()}assert(!S().failed);F.interact();assert.equal(S().scene,'town');assert.equal(F.ports[S().port].name,'Porto');enter('guildroom');select('Freight');choose('Deliver wine');assert(S().jobHistory.some(x=>x.ok));
 enter('tavern');select('Coast');assert(S().leads[S().port+':survey']);enter('guildroom');select('Survey');choose('Survey commission');choose('Sign survey charter');assert(S().field);
 F.saveG1();let saved=JSON.stringify(S().field);assert(F.loadG1());assert.equal(JSON.stringify(S().field),saved);
 const b=await loadGame(path.join(__dirname,'index.html'));b.F.interact();b.dialog();b.choose('Depart');b.choose('Compass');b.F.state.foodUnits=.1;b.F.state.sel=0;b.F.interact();assert.equal(b.F.state.menu,'riskManual');b.F.back();assert.equal(b.F.state.scene,'harbour');
 for(let f of fs.readdirSync(__dirname).filter(x=>x.endsWith('-native.png'))){let im=await loadImage(path.join(__dirname,f)),c=createCanvas(1024,896),g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(im,0,0,1024,896);fs.writeFileSync(path.join(__dirname,f.replace('-native','-4x')),c.toBuffer('image/png'))}
 console.log('PASS greeting/actor preservation, menu hierarchy, keyboard/touch, separate dynamic departure confirmation, no effects on cancel, risk, stock/market, real freight route and direct town arrival, survey charter, save.');
})().catch(e=>{console.error(e);process.exit(1)})
