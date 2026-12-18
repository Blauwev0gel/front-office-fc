const assert=require('assert/strict'),{loadGame}=require('../quality/vm-harness.cjs');
(async()=>{let a=await loadGame('landscape-craft/index.html'),b=await loadGame('ui-craft-v2/index.html');const norm=s=>s.replace(/[’‘]/g,"'").replace(/[–—]/g,'-').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ').trim();
for(const scene of Object.keys(a.F.rooms)){
 for(const h of [a,b]){let [x,y]=h.F.rooms[scene].counter;h.F.changeScene(scene,x,y);h.F.talk();}
 let x=a.F.state.dialog,y=b.F.state.dialog;
 assert.equal(y.who,x.who);assert.equal(norm(y.pages.join(' ')),norm(x.pages.join(' ')),scene);
 for(const p of y.pages){let lines=p.split('\n');assert(lines.length<=3);let cap=['Harbour Helper','Merchant','Navigator'].includes(y.who)?27:36;lines.forEach(s=>assert(s.length<=cap))}
 a.dialog();b.dialog();assert.equal(a.F.state.menu,b.F.state.menu);assert.equal(JSON.stringify(a.F.menu().items.map(i=>i[0])),JSON.stringify(b.F.menu().items.map(i=>i[0])));
}
console.log('PASS: all six service dialogue texts, page dimensions, callbacks and menu labels preserved.');
})().catch(e=>{console.error(e);process.exit(1)});
