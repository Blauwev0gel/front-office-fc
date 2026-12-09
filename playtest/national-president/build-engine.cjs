function patchNationalEngine(source){
 const old='const prior=s.history.find(h=>h.year===s.year-1&&h.qualifiers?.target===type)?.qualifiers;const qualified=prior?Object.values(prior.table).sort(cmp).map(x=>x.id):[];';
 const oldSort='if(qualified.length)ids.sort((a,b)=>(qualified.includes(a)?qualified.indexOf(a):999)-(qualified.includes(b)?qualified.indexOf(b):999));';
 const helper=`function qualifyingPlaces(prior,available,limit){
  const allowed=new Set(available),winners=[],runners=[],seen=new Set();
  if(!prior||!Array.isArray(prior.groups)||!prior.groups.length)return [];
  for(const group of prior.groups){
   if(!Array.isArray(group)||group.length!==4||group.some(id=>seen.has(id)||!prior.table?.[id]||prior.table[id].p!==3)||new Set(group).size!==4)return [];
   group.forEach(id=>seen.add(id));
   const ranked=group.map(id=>prior.table[id]).sort(cmp);
   winners.push(ranked[0]);runners.push(ranked[1]);
  }
  const candidates=[...winners.sort(cmp),...runners.sort(cmp)].filter(row=>allowed.has(row.id)).map(row=>row.id);
  return candidates.slice(0,Math.floor(Math.min(limit,candidates.length)/4)*4);
 }
 `;
 function replaceOnce(from,to){if(source.split(from).length!==2)throw Error("Engine source changed: "+from.slice(0,60));source=source.replace(from,()=>to);}
 replaceOnce("function initInternational(s){",helper+"function initInternational(s){");
 replaceOnce(old,'const prior=s.history.find(h=>h.year===s.year-1&&h.qualifiers?.target===type)?.qualifiers;');
 replaceOnce("const ids=Object.keys(teams).filter(k=>type===\"World Cup\"","let ids=Object.keys(teams).filter(k=>type===\"World Cup\"");
 replaceOnce(oldSort,'if(type!=="Nations League")ids=qualifyingPlaces(prior,ids,limit);');
 replaceOnce("return api;\n});","api.nationalPresidentQualification=qualifyingPlaces;api.nationalPresidentInitInternational=initInternational;api.nationalPresidentNation=nationalCode;api.nationalPresidentTrain=(p)=>{const old=p.rating;if(age(p)>23||old>=99||old>=(p.potential||old))return 0;p.rating++;developSkills(p,old);return p.rating-old;};\nreturn api;\n});");
 return source;
}
module.exports=patchNationalEngine;
if(require.main===module){const fs=require('node:fs');const path=require('node:path');const input=process.argv[2]||path.join(__dirname,'../football-simulator/engine.js');const out=process.argv[3]||path.join(__dirname,'president-engine.js');fs.writeFileSync(out,patchNationalEngine(fs.readFileSync(input,'utf8')));}
