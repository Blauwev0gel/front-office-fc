// Narrative metrics harness: node tests/narrative.cjs <html> [seasons] [seeds,comma] [policy] [reload]
// Measures inbox pacing, repetition and swallowed errors under default decisions.
const fs=require('node:fs');
const html=fs.readFileSync(process.argv[2]||'playtest/chatgpt.html','utf8');
const js=html.slice(html.indexOf('<script>')+8,html.lastIndexOf('</script>'));
const seasons=Number(process.argv[3]||3), seeds=(process.argv[4]||'12531,20441,7919').split(',').map(Number), policy=process.argv[5]||'default';
const harness=`
function narrRun(seed,seasons,policy,reload=false){
 render=()=>{};autosave=()=>{};toast=()=>{};openModal=()=>{};closeModal=()=>{};
 const errs=[];const ce=console.error;console.error=(...a)=>{errs.push(String(a[0]&&a[0].stack||a[0]).split('\\n').slice(0,2).join(' | '));};
 newWorld(seed);foundClub({town:0,name:'Test FC',short:'TFC',col:['#fff','#000'],pat:'plain',bg:'industrialist',prio:'academy',fn:'Test',ln:'Owner'});setupSeason();for(const r of ROLES)appointStaff(r,S.setupCands[r][0]);migrate();
 const seen=new Set(),log=[];let weeks=0,thrown=null,minCash=S.my.cash,minSq=99,short=0,prom=0,rel=0,last=null,reloads=0;const pairLast={};const repeats=[];let repeatPair=0,decisions=0,quiet=0,reviewRepeat=0;const lastEvidence={};
 for(let i=0;i<seasons*46;i++){
  if(S.my.gameOver)break;
  if(S.my.pending.includes('agm')){const b=agmBudgetSuggestion();finishAGM({t:b.t,w:b.w,obj:'survive',div:0});}
  if(policy==='first'){for(const m of S.my.inbox.filter(m=>!m.done&&m.kind==='dec'))try{resolveMsg(m.id,0);}catch(e){errs.push('resolve:'+e.message);}}
  const before=S.t;
  try{advance();}catch(e){thrown=String(e.stack).split(String.fromCharCode(10)).slice(0,16).join(" < ")+' @'+S.year+'w'+S.week;break;}
  weeks++;minCash=Math.min(minCash,S.my.cash);minSq=Math.min(minSq,myClub().sq.length);short+=+(myClub().sq.length<11);const q=S.my.divisionTransition;if(q&&q.start!==last){last=q.start;prom+=+(q.to<q.from);rel+=+(q.to>q.from);}if(reload&&S.week===1){loadState(JSON.parse(JSON.stringify(S)));reloads++;}let newDec=0,newMsg=0;
  for(const m of S.my.inbox){if(seen.has(m.id))continue;seen.add(m.id);newMsg++;
   const cat=m.category||(m.kind==='dec'?'Decision':'Report');log.push({t:before,tpl:m.tpl||'info',cat,title:m.title,lines:m.lines?m.lines.length:0});
   if(m.kind==='dec'){newDec++;decisions++;const actors=[m.from&&(m.from.id||m.from)].concat(m.ctx&&m.ctx.key?String(m.ctx.key).split(':').slice(1):[]).filter(Boolean).sort().join('|');
    if(actors){if(pairLast[actors]!=null&&before-pairLast[actors]<6){repeatPair++;repeats.push(m.tpl+':'+m.title);}pairLast[actors]=before;}}
   if(/^Review: /.test(m.title||'')){const k=m.situation;if(lastEvidence[k]===m.body)reviewRepeat++;lastEvidence[k]=m.body;}
  }
  if(!newDec)quiet++;
 }
 console.error=ce;
 const byTpl={},byCat={};for(const x of log){byTpl[x.tpl]=(byTpl[x.tpl]||0)+1;byCat[x.cat]=(byCat[x.cat]||0)+1;}
 const top=Object.entries(byTpl).sort((a,b)=>b[1]-a[1]).slice(0,14);
 const topicLast={};let repeatTopic=0;const topicRep={};for(const x of log){if(/^(Departure|Office bulletin)/.test(x.title))continue;const k=x.title.replace(/^(Again|Review|Follow-up): /,'').replace(/[0-9£,.%]+/g,'#');if(topicLast[k]!=null&&x.t-topicLast[k]<26){repeatTopic++;topicRep[k]=(topicRep[k]||0)+1;}topicLast[k]=x.t;}
 const titles={};for(const x of log){const k=x.title.replace(/[0-9£,.%]+/g,'#');titles[k]=(titles[k]||0)+1;}
 const repTitles=Object.entries(titles).filter(x=>x[1]>=4).sort((a,b)=>b[1]-a[1]).slice(0,10);
 const n=S.my.narr;
 return {seed,policy,weeks,minCash,minSq,short,prom,rel,reloads,gameOver:S.my.gameOver,thrown,errors:errs.length,errorSample:[...new Set(errs)].slice(0,4),messages:log.length,perWeek:+(log.length/Math.max(1,weeks)).toFixed(2),decisions,decPerWeek:+(decisions/Math.max(1,weeks)).toFixed(2),quietWeekShare:+(quiet/Math.max(1,weeks)).toFixed(2),repeatTopic,topicRep,repeatActorDecisions:repeatPair,repeatSample:repeats.slice(0,8),reviewRepeat,byCat,top,repTitles,cash:Math.round(S.my.cash),div:myClub().div,
  narr:n?{cases:Object.keys(n.cases||{}).length,suppressed:n.stats&&n.stats.suppressed,deferred:n.stats&&n.stats.deferred,silence:n.stats&&n.stats.silence,recalls:n.stats&&n.stats.recalls,beats:n.stats&&n.stats.beats,bulletinLines:n.stats&&n.stats.bulletin,leaks:n.stats&&n.stats.leaks}:null,lw:S.my.lw?lwReport():null};
}`;
const run=new Function('document','window','localStorage',js+'\n'+harness+'\nreturn narrRun;');
const narrRun=run({addEventListener(){},getElementById(){return null},querySelector(){return null}},{addEventListener(){}},{setItem(){},getItem(){return null},removeItem(){}});
const out=[];for(const s of seeds){const t=Date.now();const r=narrRun(s,seasons,policy,process.argv[6]==='reload');r.ms=Date.now()-t;out.push(r);}
console.log(JSON.stringify(out,null,1));
