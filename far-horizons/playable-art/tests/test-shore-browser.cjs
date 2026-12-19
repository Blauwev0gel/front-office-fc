const {chromium}=require('playwright');
(async()=>{const url=process.argv[2],out=process.argv[3];const b=await chromium.launch();const p=await b.newPage({viewport:{width:600,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(url);if(await p.locator('text=Open the page').count())await p.click('text=Open the page');await p.waitForFunction(()=>window.FH&&document.getElementById('loading').hidden);await p.evaluate(()=>localStorage.clear());
const sel=async l=>{await p.evaluate(l=>{FH.state.sel=FH.menu().items.findIndex(i=>i[0].startsWith(l))},l);await p.keyboard.press('z');await p.waitForTimeout(120)};
await p.evaluate(()=>FH.open('dock'));await sel('Set sail');await sel('Sail by compass');if(await p.evaluate(()=>FH.state.menu))await p.keyboard.press('z');
// sail south along the coast by keyboard for ~2 s
await p.keyboard.press('ArrowDown');await p.waitForTimeout(2500);await p.keyboard.press('x');await p.waitForTimeout(200);
await p.locator('canvas').screenshot({path:out+'/1-hud-days.png'});
const st=await p.evaluate(()=>({x:FH.state.x,y:FH.state.y,shore:FH.nearShore(),days:FH.daysAtSea(),notice:FH.state.notice}));console.log(JSON.stringify(st));
if(!st.shore){await p.keyboard.press('ArrowRight');await p.waitForTimeout(2500);console.log('after east',JSON.stringify(await p.evaluate(()=>({x:FH.state.x,y:FH.state.y,helm:FH.state.helm,shore:FH.nearShore(),cp:FH.closestPort(),notice:FH.state.notice,menu:FH.state.menu}))))}
await p.keyboard.press('z');await p.waitForTimeout(200);await p.locator('canvas').screenshot({path:out+'/2-navigation.png'});
console.log(await p.evaluate(()=>FH.menu().items.map(i=>i[0])));
await sel('Go ashore');await p.locator('canvas').screenshot({path:out+'/3-shore-party.png'});
await sel('Search for water');await p.waitForTimeout(200);await p.locator('canvas').screenshot({path:out+'/4-after-search.png'});
console.log(await p.evaluate(()=>FH.state.notice),'errors',errs);await b.close()})();
