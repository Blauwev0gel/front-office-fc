const {chromium,devices}=require('playwright');
(async()=>{const url=process.argv[2],out=process.argv[3];const b=await chromium.launch();
const p=await b.newPage({viewport:{width:600,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(url);if(await p.locator('text=Open the page').count())await p.click('text=Open the page');
await p.waitForFunction(()=>window.FH&&document.getElementById('loading').hidden);
await p.evaluate(()=>localStorage.clear());
const st=()=>p.evaluate(()=>({scene:FH.state.scene,menu:FH.state.menu,dialog:!!FH.state.dialog,min:FH.state.minute,food:+FH.reserve('food').toFixed(2),notice:FH.state.notice,dest:FH.state.destination,anch:FH.state.anchored,route:FH.state.route.length}));
const key=async(k,n=1)=>{for(let i=0;i<n;i++){await p.keyboard.press(k);await p.waitForTimeout(90)}};
const shot=n=>p.locator('canvas').screenshot({path:out+'/'+n+'.png'});
await p.keyboard.down('ArrowUp');await p.waitForTimeout(600);await p.keyboard.up('ArrowUp');
await key('z');while((await st()).dialog)await key('z');console.log('desk',await st());await shot('1-harbour-master');
await key('z');console.log('known list',await p.evaluate(()=>FH.menu().items.map(i=>i[0])));await shot('2-known-harbours');
// select Cadiz via arrow keys
let items=await p.evaluate(()=>FH.menu().items.map(i=>i[0]));let target=items.findIndex(x=>x.startsWith('Cadiz'));await key('ArrowDown',target);
let t=Date.now();await key('z');console.log('plan ms',Date.now()-t,await p.evaluate(()=>FH.menu().lines));await shot('3-passage-estimate');
await key('z');const t0=Date.now(),m0=(await st()).min;console.log('sailing',await st());
await p.waitForTimeout(6000);await shot('4-at-sea-hud');
await p.keyboard.press('Enter');await p.waitForTimeout(150);// atSea? only when no port near
console.log('atSea menu',await st());await shot('5-navigation');await key('Escape');
// save mid-voyage through STATUS button
await p.click('#status');await p.waitForTimeout(120);items=await p.evaluate(()=>FH.menu().items.map(i=>i[0]));await key('ArrowDown',items.indexOf('Save voyage'));await key('z');
const saved=await p.evaluate(()=>({m:FH.state.minute,x:FH.state.x,y:FH.state.y,f:FH.state.foodUnits}));console.log('saved',saved,(await st()).notice);
await key('Escape');await p.waitForTimeout(3000);
await p.reload();if(await p.locator('text=Open the page').count())await p.click('text=Open the page');await p.waitForFunction(()=>window.FH&&document.getElementById('loading').hidden);
const re=await p.evaluate(()=>({m:FH.state.minute,x:FH.state.x,y:FH.state.y,f:FH.state.foodUnits,scene:FH.state.scene,dest:FH.state.destination,route:FH.state.route.length,notice:FH.state.notice}));
console.log('reloaded',re,'match',re.m>=saved.m&&re.m-saved.m<120&&Math.abs(re.x-saved.x)<1);
// continue sailing at normal speed until anchored
while(!(await st()).anch){await p.waitForTimeout(1000);if((await st()).menu){await shot('6-popup-'+(await st()).menu);await key('z')}}
console.log('arrived real s',((Date.now()-t0)/1000).toFixed(0),await st());await shot('7-arrived');
await key('z');await p.keyboard.down('ArrowRight');await p.waitForTimeout(2600);await p.keyboard.up('ArrowRight');await p.waitForTimeout(200);
if(!(await st()).dialog){await p.keyboard.down('ArrowUp');await p.waitForTimeout(500);await p.keyboard.up('ArrowUp');if(!(await st()).dialog)await key('z')}
while((await st()).dialog)await key('z');console.log('docked',await st());await shot('8-cadiz-town');
await p.click('#chart');await p.waitForTimeout(200);await shot('9-chart');
// planning freeze on a larger charted area: Amsterdam omniscient timing in-browser
const ms=await p.evaluate(()=>{let i=FH.ports.findIndex(p=>p.name==='Amsterdam'),t=performance.now();FH.planRoute(i,FH.ports[0],true);return performance.now()-t});console.log('browser omniscient Amsterdam plan ms',ms.toFixed(0));
console.log('errors',errs);
// iPhone touch: harbour desk + manual departure by touch
const ctx=await b.newContext({...devices['iPhone 13']});const q=await ctx.newPage();await q.goto(url);if(await q.locator('text=Open the page').count())await q.click('text=Open the page');
await q.waitForFunction(()=>window.FH&&document.getElementById('loading').hidden);await q.evaluate(()=>localStorage.clear());await q.reload();if(await q.locator('text=Open the page').count())await q.click('text=Open the page');await q.waitForFunction(()=>window.FH&&document.getElementById('loading').hidden);
const up=q.locator('[data-dir="0,-1"]');const bb=await up.boundingBox();await q.mouse.move(bb.x+bb.width/2,bb.y+bb.height/2);await q.mouse.down();await q.waitForTimeout(600);await q.mouse.up();
for(let i=0;i<4;i++){await q.tap('#a');await q.waitForTimeout(150)}
console.log('touch menu',await q.evaluate(()=>({menu:FH.state.menu,scene:FH.state.scene,items:FH.state.menu?FH.menu().items.map(i=>i[0]):null})));
await q.screenshot({path:out+'/10-iphone.png'});
await b.close()})();
