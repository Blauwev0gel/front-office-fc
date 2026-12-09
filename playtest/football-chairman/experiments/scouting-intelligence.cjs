/* Isolated scouting intelligence study; no live imports. */
const ids=Array.from({length:12},(_,i)=>"c"+i),targets=ids.slice(1).map(id=>id+"p3"),mean=a=>a.length?a.reduce((s,x)=>s+x,0)/a.length:0;
function run(E,n=32,offset=100){
 const rows=[];
 for(const style of ["results","youth"])for(const market of ["mixed","sparse"])for(let i=0;i<n;i++){
 const l={id:"ENG-X",name:"Test",country:"ENG",tier:7,size:12,clubs:ids},clubs=ids.map((id,j)=>({id,name:id,league:l.id,country:"ENG",tier:7,rating:50,capacity:1800,players:Array.from({length:22},(_,k)=>({id:id+"p"+k,name:id+"p"+k,age:25,pos:k<3?"GK":k<10?"DF":k<17?"MF":"FW",rating:k===3?55:k===4?54:50,value:5000,wage:30,contractEnd:2029,real:false}))}));
 const s=E.create({meta:{clubCount:12},clubs,leagues:[l]},2026);E.takeClub(s,"c0");s.rng=(987654321+Math.imul(i+1+offset,1597334677))>>>0;
 for(const [j,id] of ids.entries()){const c=s.clubs[id];c.coach.style=j===0?style:market==="mixed"&&j%2===0?"youth":"results";for(const p of c.players){if(p.pos==="DF")Object.assign(p.skills,{pace:55,passing:55,defending:55,physical:55,stamina:55});if(p.pos==="FW"||p.pos==="MF")p.skills.pace=65;}if(j){const p=c.players.find(p=>p.id===id+"p3");[p.skills.pace,p.skills.passing]=[[30,80],[80,30],[55,55]][(j+i)%3];}}
 const kind=style==="results"?"build":"recovery",relevant=a=>a.kind===kind&&(kind==="build"?a.pressure>=.65:a.exposure>=.8);
 const methods=["equal","targeted"].map(name=>({name,visits:0,records:Object.fromEntries(targets.map(id=>[id,{n:0,ok:0,visits:0}]))}));
 const truth=Object.fromEntries(targets.map(id=>[id,{n:0,ok:0}]));
 for(let w=0;w<22;w++){s.week=w+1;E.labRecover(s);const fixtures=s.schedules[l.id][w];const watches=methods.map(m=>targets.slice().sort((a,b)=>{const priority=id=>{const r=m.records[id],club=id.split("p")[0],f=fixtures.find(f=>f.includes(club)),opp=f.find(x=>x!==club),context=kind==="build"?s.clubs[opp].coach.style==="youth":s.clubs[club].coach.style==="youth";return m.name==="equal"?-r.visits:(context?4:0)-r.n*.45-r.visits*.2;};return priority(b)-priority(a)||a.localeCompare(b)}).slice(0,2));
 const games=fixtures.map(([h,a])=>E.labMatch(s,h,a,l.id));
 for(const g of games)for(const a of g.labActions.filter(relevant)){if(truth[a.player]&&w>=11){truth[a.player].n++;truth[a.player].ok+=+a.success;}}
 if(w<11)for(const [j,m] of methods.entries())for(const id of watches[j]){const r=m.records[id];r.visits++;m.visits++;for(const g of games)for(const a of g.labActions.filter(a=>a.player===id&&relevant(a))){r.n++;r.ok+=+a.success;}}
 }
 for(const m of methods){const ranked=targets.filter(id=>m.records[id].n>=4).sort((a,b)=>(m.records[b].ok+2)/(m.records[b].n+4)-(m.records[a].ok+2)/(m.records[a].n+4));const pick=ranked[0],actual=pick?truth[pick]:null;rows.push({style,market,method:m.name,visits:m.visits,observations:Object.values(m.records).reduce((s,r)=>s+r.n,0),qualified:ranked.length,pick:!!pick,verified:!!actual&&actual.n>=4,holdout:actual&&actual.n>=4?actual.ok/actual.n:null});}
 }
 return {n,offset,matches:n*4*132,summary:["results","youth"].flatMap(style=>["mixed","sparse"].flatMap(market=>["equal","targeted"].map(method=>{const a=rows.filter(r=>r.style===style&&r.market===market&&r.method===method);return {style,market,method,visits:mean(a.map(r=>r.visits)),observations:mean(a.map(r=>r.observations)),qualified:mean(a.map(r=>r.qualified)),recommendations:a.filter(r=>r.pick).length,verified:a.filter(r=>r.verified).length,holdout:mean(a.filter(r=>r.verified).map(r=>r.holdout))};})))};
}
module.exports={run};
if(require.main===module){const fs=require("node:fs"),p=require("node:path"),base=p.join(__dirname,".."),source=require(p.join(base,"build-engine.cjs"))(fs.readFileSync(p.join(base,"../football-simulator/engine.js"),"utf8"));console.log(JSON.stringify(run(require("./recruitment-calendar.cjs").buildLab(source,require("./defender-context.cjs"))),null,2));}
