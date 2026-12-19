const assert=require('node:assert/strict'),{loadGame}=require(process.env.FH_HARNESS||'../../../tests/vm-harness.cjs'),path=require('node:path'),fs=require('node:fs'),os=require('node:os');
(async()=>{
 const h=await loadGame(process.argv[2]||path.join(__dirname,'../index.html')),{F,choose,press,pointer,dialog,elements}=h,S=()=>F.state;
 const menu=m=>assert.equal(S().menu,m);
 const select=l=>{let i=F.menu().items.findIndex(a=>a[0].includes(l));assert(i>=0,l);let n=0;while(S().sel!==i&&n++<30)press('ArrowDown',1);assert.equal(S().sel,i);elements.a.onclick()};
 const output=process.env.FH_UX_OUTPUT||fs.mkdtempSync(path.join(os.tmpdir(),'fh-ux-'));fs.mkdirSync(output,{recursive:true});const B=()=>elements.b.onclick(),snap=n=>h.snap(path.join(output,n+'-native.png'));
 press('c',1);menu('status');snap('captain');
 select('Cargo');menu('cargoUX');select('Accounts');menu('accountsG2');select('Recorded prices');menu('quotesG2');
 B();menu('accountsG2');B();menu('cargoUX');B();menu('status');B();menu(null);
 press('m',1);menu('chart');snap('chart');elements.status.onclick();menu('status');B();menu('chart');B();menu(null);
 elements.reset.onclick();menu('systemUX');select('Save voyage');menu(null);press('v',1);select('Load voyage');menu('loadUX');B();menu('systemUX');B();menu(null);
 // Real service via the doorway and walking to the counter.
 F.changeScene('town',233,129);elements.a.onclick();assert.equal(S().scene,'marketroom');
 for(let j=0;j<25&&!F.nearCounter();j++)press('ArrowUp',10);assert(F.nearCounter());elements.a.onclick();dialog();menu('market');snap('market');
 select('Accounts');menu('accountsG2');B();menu('market');assert(F.menu().items[S().sel][0].includes('Accounts'));
 select('Buy');select('Wine');menu('tradeQtyG2');snap('number');
 const before=[S().gold,S().wine,S().minute];pointer('0,-1',1);assert.equal(S().tradeOrder.n,2);
 elements.chart.onclick();menu('tradeQtyG2');elements.status.onclick();menu('tradeQtyG2');B();menu('buy');assert.deepEqual([S().gold,S().wine,S().minute],before);
 select('Wine');press('ArrowUp',1);elements.a.onclick();menu('buy');assert.equal(S().wine,2);assert(S().gold<before[0]);
 B();menu('market');B();menu(null);
 // Harbour confirmation and positional multi-digit editing.
 F.changeScene('harbour',126,100);elements.a.onclick();dialog();menu('dock');snap('harbor');
 select('Stores');menu('supplyG1');snap('supply');select('Supply all');menu('supplyAllG1');const gold=S().gold;B();menu('supplyG1');assert.equal(S().gold,gold);
 select('Caravel');menu('supplyShipG1');S().capacity=40;select('Water');menu('qtyG1');
 press('ArrowLeft',1);press('ArrowUp',1);assert.equal(S().qty.n,10);press('ArrowRight',1);press('ArrowUp',1);assert.equal(S().qty.n,11);snap('supplyqty');
 press('ArrowRight',1);assert.equal(S().qty.n,0);press('ArrowLeft',1);press('ArrowLeft',1);assert(S().qty.n>20);B();menu('supplyShipG1');B();menu('supplyG1');B();menu('dock');
 select('Depart');menu('departG1');select('Route');menu('knownG1');select('Porto');menu('passage');snap('passage');B();menu('knownG1');B();menu('departG1');B();menu('dock');B();menu(null);
 // In town chart provides knowledge only, not teleport/captain bypass.
 F.changeScene('town',76,150);elements.chart.onclick();select('Known harbours');select('Porto');menu('portUX');B();menu('knownG1');B();menu('chart');B();menu(null);B();menu(null);
 assert.equal(h.canvas.width,256);assert.equal(h.canvas.height,224);
 console.log('PASS UX: controller shortcuts, nested parent restoration incl. selected row, physical shop context, numeric techniques max/min and position, cancel no mutation, confirmation, no transaction shortcut, known-port inspection, chart and save/load hierarchy.');
})().catch(e=>{console.error(e);process.exit(1)})
