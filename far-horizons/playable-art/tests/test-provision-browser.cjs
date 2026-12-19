const {chromium}=require('playwright');
(async()=>{const url=process.argv[2],out=process.argv[3];const b=await chromium.launch();const p=await b.newPage({viewport:{width:600,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(url);if(await p.locator('text=Open the page').count())await p.click('text=Open the page');await p.waitForFunction(()=>window.FH&&document.getElementById('loading').hidden);await p.evaluate(()=>{localStorage.clear();FH.state.foodUnits=FH.state.waterUnits=2*17280});
const shot=n=>p.locator('canvas').screenshot({path:out+'/'+n+'.png'});const key=async(k,n=1)=>{for(let i=0;i<n;i++){await p.keyboard.press(k);await p.waitForTimeout(90)}};
await p.keyboard.down('ArrowUp');await p.waitForTimeout(600);await p.keyboard.up('ArrowUp');for(let i=0;i<4;i++){await key('z');if(await p.evaluate(()=>FH.state.menu==='dock'))break}
await key('z');await key('z');await shot('a-passage-low');
let it=await p.evaluate(()=>FH.menu().items.map(i=>i[0]));await key('ArrowDown',it.indexOf('Stock for this trip'));await key('z');await shot('b-stock-trip');await key('z');await shot('c-passage-stocked');
console.log(await p.evaluate(()=>({menu:FH.state.menu,lines:FH.menu().lines})),'errors',errs);await b.close()})();
