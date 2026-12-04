const fs=require('node:fs');const html=fs.readFileSync('playtest/chatgpt.html','utf8');const js=html.slice(html.indexOf('<script>')+8,html.lastIndexOf('</script>'));
const names=[...new Set([...js.matchAll(/^function ([A-Za-z_$][\w$]*)\s*\(/gm)].map(m=>m[1]))];
const el=()=>({addEventListener(){},querySelector(){return null},querySelectorAll(){return[]},classList:{add(){},remove(){},toggle(){}},style:{}});
const doc={addEventListener(){},getElementById(){return null},querySelector(){return null},querySelectorAll(){return[]},createElement:el,body:el()};
const SEAS=+process.env.SEAS||3;
const body=`openModal=()=>{};closeModal=()=>{};render=()=>{};showPaper=()=>{};autosave=()=>{};toast=()=>{};
Math.random=(()=>{let x=${process.env.SEED||321};return()=>((x=(x*16807)%2147483647)/2147483647);})();
const CNT={}; let ON=false; const NAMES=${JSON.stringify(names)};
for(const n of NAMES){ try{ const f=eval(n); if(typeof f!=='function') continue; eval(n+'=function(){ if(ON) CNT["'+n+'"]=(CNT["'+n+'"]||0)+1; return f.apply(this,arguments); }'); }catch(e){} }
startWizard();wizardAct({x:'quick'}); ON=true;
const snap=()=>{ const m=S.my,c=myClub(); return {y:S.year,div:c.div,cash:Math.round(m.cash),tier:m.tier,depts:Object.fromEntries(Object.keys(DEPTS).map(k=>[k,(OD(k)?OD(k).lvl:'-')+(staff(k)?'H':'')+emps(k).length])),fac:{...c.fac},sq:squadPlayers(c).length,acad:(m.org.acad||[]).length,deals:(m.deals||[]).filter(d=>d.n&&d.until>S.t).length,proj:(m.projects||[]).length,agenda:(m.agenda||[]).length,man:JSON.stringify(m.man).length,fans:Math.round(m.sh.fans)}; };
const snaps=[snap()]; const inbox={}; const seenIds=new Set(); let errs=[]; let VAC=0, SQ=[], AM=0;
for(let i=0;i<46*${SEAS};i++){ const m=S.my; if(m.gameOver) break; try{ if(m.pending.includes('agm')){const b=agmBudgetSuggestion();finishAGM({t:b.t,w:b.w,obj:'survive',div:0});}
 for(const x of m.inbox){ if(!seenIds.has(x.id)){ seenIds.add(x.id); const k=(x.kind||'?')+'|'+(x.dept||x.from&&'person'||'-'); inbox[k]=(inbox[k]||0)+1; } if(x.kind==='dec'&&!x.done) resolveMsg(x.id,x.def); }
 if(!staff('manager')) VAC++; SQ.push(squadPlayers(myClub()).length); advance(); }catch(e){ errs.push(e.message); if(errs.length>5) break; } if(S.week===1) snaps.push(snap()); }
snaps.push(snap());
const never=NAMES.filter(n=>!CNT[n]);
return {snaps,inbox,never,errs,dec:(S.my.work&&S.my.work.dec||[]).length,req:(S.my.work&&S.my.work.req||[]).map(r=>r.k),over:S.my.gameOver||null,vacWeeks:VAC,squadMin:Math.min(...SQ),squadAvg:+(SQ.reduce((a,b)=>a+b,0)/SQ.length).toFixed(1),amateurs:squadPlayers(myClub()).filter(p=>p.amateur).length,fin:S.my.fin,wages:{players:playerWages(myClub()),org:orgWages()},hist:(S.my.finHist||[]).slice(-3)};`;
const r=new Function('document','window','localStorage',js+'\n'+body)(doc,{addEventListener(){},__NM_TEST:1},{setItem(){},getItem(){return null},removeItem(){}});
fs.writeFileSync(process.argv[2],JSON.stringify(r,null,1)); console.log('never',r.never.length,'errs',r.errs, 'over',r.over);
