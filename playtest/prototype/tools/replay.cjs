#!/usr/bin/env node
/* Deterministic replay of the prototype: same seed + same bot = same game.
   Usage: node tools/replay.cjs <html> [weeks=40] [seed=7] [out.json]
          node tools/replay.cjs --compare a.json b.json
   Records, per week, the saved game state and the text of every main screen. */
const fs=require('fs'),path=require('path'),crypto=require('crypto');
if(process.argv[2]==='--compare'){
 const a=JSON.parse(fs.readFileSync(process.argv[3])),b=JSON.parse(fs.readFileSync(process.argv[4]));
 const n=Math.max(a.length,b.length);
 for(let i=0;i<n;i++){const x=a[i],y=b[i];if(!x||!y){console.log('Length differs at step',i);process.exit(1);}
  for(const k of Object.keys({...x,...y})){if(JSON.stringify(x[k])!==JSON.stringify(y[k])){console.log('DIVERGE step',i,'('+x.label+') field',k);
   const s1=String(x[k]),s2=String(y[k]);let j=0;while(j<s1.length&&s1[j]===s2[j])j++;console.log(' A:',s1.slice(Math.max(0,j-120),j+200));console.log(' B:',s2.slice(Math.max(0,j-120),j+200));process.exit(1);}}}
 console.log('IDENTICAL',n,'steps');process.exit(0);
}
const {chromium}=require('playwright');
const file=path.resolve(process.argv[2]),weeks=+(process.argv[3]||40),seed=+(process.argv[4]||7),out=process.argv[5]||'replay.json';
(async()=>{
 const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:844}});
 await ctx.addInitScript(s=>{let a=s>>>0;Math.random=function(){a=a+0x6D2B79F5>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};},seed);
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+file);await p.waitForTimeout(300);
 // V8/V9: a fresh save opens on the arrival; the bot skips it (that also runs the first staff week).
 {const sk=await p.$('[data-a="arrskip7"]');if(sk){await sk.click();await p.waitForTimeout(100);}}
 const rec=[];const T=s=>p.evaluate(s=>document.querySelector(s)?.innerText||'',s);
 const click=async s=>{const e=await p.$(s);if(!e)return false;await e.click();await p.waitForTimeout(30);return true;};
 const save=()=>p.evaluate(()=>{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(/northmarch/.test(k))return localStorage.getItem(k);}return '';});
 const snap=async label=>{const s=await save();rec.push({label,top:await T('#top'),bar:await T('#bar'),main:await T('#main'),state:crypto.createHash('sha1').update(s).digest('hex'),stateRaw:s});};
 const tour=async w=>{for(const t of ['team','club','town','fam']){await click(`#nav [data-x="${t}"]`);rec.push({label:'w'+w+':'+t,main:await T('#main')});}
  for(const k of ['first','rec','acad','med','com','fin','ops','comm','board']){await click('#nav [data-x="club"]');await click('[data-a="room"][data-x=""]');if(!await click(`[data-a="room"][data-x="${k}"]`))continue;
   for(const y of ['overview','work','people','policy']){if(await click(`[data-a="depttab48"][data-x="${k}"][data-y="${y}"]`))rec.push({label:'w'+w+':'+k+':'+y,main:await T('#main')});}}
  await click('[data-a="room"][data-x=""]');await click('#nav [data-x="week"]');};
 for(let w=0;w<weeks;w++){
  await snap('mon'+w);
  if(w%6===0)await tour(w);
  // answer the first open owner matter with its first option (covers the decision paths)
  if(await click('[data-a="openmail48"]')){const r=await p.$('[data-a="mailreply"]');if(r){await r.click();await p.waitForTimeout(30);}rec.push({label:'w'+w+':office',main:await T('#main')});await click('#nav [data-x="week"]');}
  if(await click('[data-a="matchday"]')){await click('#mscreen [data-a="pre"]');
   for(let i=0;i<80;i++){const bs=await p.$$eval('#mscreen button',es=>es.filter(e=>e.offsetParent).map(e=>({a:e.dataset.a,x:e.dataset.x||''})));
    if(bs.some(q=>q.a==='sunday')){rec.push({label:'w'+w+':ft',main:await T('#mscreen')});await click('#mscreen [data-a="sunday"]');break;}
    const q=bs.find(q=>q.a==='skip')||bs.find(q=>q.a!=='speed');if(!q){await p.waitForTimeout(50);continue;}
    await click(`#mscreen button[data-a="${q.a}"]${q.x?`[data-x="${q.x}"]`:''}`);}
   await snap('sun'+w);}
  await click('[data-a="nextweek"]');
  if(await p.$('[data-a="agmstart56"]')){rec.push({label:'agm'+w,main:await T('#main')});const opts=await p.$$eval('[data-a="agmpick56"]',e=>e.map(x=>x.dataset.x));await click(`[data-a="agmpick56"][data-x="${opts[w%opts.length]}"]`);await click('[data-a="agmstart56"]');}
 }
 rec.push({label:'errors',errs});
 fs.writeFileSync(out,JSON.stringify(rec));console.log('steps',rec.length,'errors',errs.length,errs.slice(0,3));await b.close();
})();
