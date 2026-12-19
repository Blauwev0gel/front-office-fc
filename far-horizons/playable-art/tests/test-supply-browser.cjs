// Browser walk-through of the harbour Supply screen with the real keyboard; writes screenshots.
const {chromium}=require('playwright');
(async()=>{const url=process.argv[2],out=process.argv[3];const b=await chromium.launch();const p=await b.newPage({viewport:{width:600,height:900},deviceScaleFactor:2});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(url);if(await p.locator('text=Open the page').count())await p.click('text=Open the page');await p.waitForFunction(()=>window.FH&&document.getElementById('loading').hidden);await p.evaluate(()=>localStorage.clear());
const shot=n=>p.locator('canvas').screenshot({path:out+'/'+n+'.png'});const key=async(k,n=1)=>{for(let i=0;i<n;i++){await p.keyboard.press(k);await p.waitForTimeout(90)}};
const st=()=>p.evaluate(()=>({menu:FH.state.menu,sel:FH.state.sel,gold:FH.state.gold,hold:FH.usedHold(),prompt:FH.menu().prompt}));
await p.keyboard.down('ArrowUp');await p.waitForTimeout(600);await p.keyboard.up('ArrowUp');for(let i=0;i<4;i++){await key('z');if(await p.evaluate(()=>FH.state.menu==='dock'))break}
await shot('0-harbour-menu');await key('ArrowDown',2);await key('z');await shot('0b-moor');await key('z');await shot('0c-moor-store');await key('x');let it=await p.evaluate(()=>FH.menu().items.map(i=>i[0]));await key('ArrowDown',it.indexOf('Supply'));await key('z');const log=[await st()];await shot('1-supply');
await key('z');log.push(await st());await shot('2-supply-all-confirm');await key('z');log.push(await st());await shot('3-supply-all-done');
await p.evaluate(()=>{FH.state.foodUnits=FH.state.waterUnits=6*17280});
await key('ArrowDown');await key('z');await key('ArrowRight');log.push(await st());await shot('4-ship-food-column');
await key('z');await key('ArrowRight',5);log.push(await st());await shot('5-load-food-5');await key('z');log.push(await st());await shot('6-loaded');
await key('ArrowDown',2);await key('z');await key('ArrowUp',3);await key('z');log.push(await st());await shot('7-unload-mode');
console.log(JSON.stringify(log,null,1),'errors',errs);await b.close()})();
