const {chromium,devices}=require('playwright');
(async()=>{const url=process.argv[2],out=process.argv[3];const b=await chromium.launch();
const ctx=await b.newContext({...devices['iPhone 13']});const q=await ctx.newPage();const errs=[];q.on('pageerror',e=>errs.push(e.message));
const open=async()=>{await q.goto(url);if(await q.locator('text=Open the page').count())await q.click('text=Open the page');await q.waitForFunction(()=>window.FH&&document.getElementById('loading').hidden)};
await open();await q.evaluate(()=>localStorage.clear());await open();
await q.evaluate(()=>{FH.open('dock')});const it=await q.evaluate(()=>FH.menu().items.map(i=>i[0]));
await q.evaluate(()=>{FH.state.sel=FH.menu().items.findIndex(i=>i[0].includes('Set sail'));});await q.tap('#a');await q.waitForTimeout(150);
await q.evaluate(()=>{FH.state.sel=FH.menu().items.findIndex(i=>i[0].includes('compass'));});await q.tap('#a');await q.waitForTimeout(150);
if(await q.evaluate(()=>FH.state.menu))await q.tap('#a');
await q.evaluate(()=>{FH.state.weather='Fair';FH.state.weatherUntil=FH.state.minute+7200});
const st=()=>q.evaluate(()=>({scene:FH.state.scene,x:+FH.state.x.toFixed(2),y:+FH.state.y.toFixed(2),helm:FH.state.helm,min:FH.state.minute,kn:+FH.state.lastSpeed.toFixed(1),notice:FH.state.notice}));
console.log('at sea',await st());
await q.tap('[data-dir="-1,0"]');const a=await st(),t=Date.now();
for(let i=0;i<6;i++){await q.waitForTimeout(250);await q.locator('canvas').screenshot({path:out+'/sail-'+i+'.png'})}
const c=await st();console.log('after tap, released, 1.5s+:',c,'px/s',(Math.abs(c.x-a.x)*4/((Date.now()-t)/1000)).toFixed(0),'game h/s',((c.min-a.min)/60/((Date.now()-t)/1000)).toFixed(1));
await q.tap('#b');await q.waitForTimeout(400);const d=await st();await q.waitForTimeout(500);const e=await st();console.log('B stop',d.helm,d.notice,'still',d.x===e.x&&d.min===e.min);
await q.screenshot({path:out+'/iphone-sea.png'});console.log('errors',errs);await b.close()})();
