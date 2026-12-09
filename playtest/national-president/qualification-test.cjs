function testNationalEngine(E){
 const codes=["NLD","BEL","PRT","ESP","ENG","FRA","DEU","ITA","AUT","SUI","DEN","SWE","NOR","CRO","SRB","POL"];
 const groups=Array.from({length:4},(_,i)=>codes.slice(i*4,i*4+4));
 const row=(id,i)=>({id,p:3,pts:[9,6,3,0][i],gf:[7,4,2,1][i],ga:[1,3,4,6][i]});
 const q={target:"European Championship",groups,table:Object.fromEntries(groups.flatMap(g=>g.map((id,i)=>[id,row(id,i)])))};
 const expected=groups.flatMap(g=>g.slice(0,2)).sort();
 const eq=(a,b,msg)=>{if(JSON.stringify(a)!==JSON.stringify(b))throw Error(msg+": "+JSON.stringify(a)+" != "+JSON.stringify(b));};
 const state=()=>({year:2027,history:[{year:2026,qualifiers:JSON.parse(JSON.stringify(q))}],leagues:Object.fromEntries(codes.slice(0,6).map(id=>[id,{tier:1}])),clubs:Object.fromEntries(codes.map(id=>[id,{players:[...Array(3).fill("GK"),...Array(8).fill("DF"),...Array(8).fill("MF"),...Array(6).fill("FW")].map((pos,i)=>({id:id+i,nation:id,pos,rating:id==="PRT"?98:70,season:{}}))}]))});
 const a=state();E.nationalPresidentInitInternational(a);eq(Object.keys(a.international.table).sort(),expected,"actual finals must use qualifying places");if(a.international.table.PRT)throw Error("Strong third-place team leaked into finals");
 const c=state();c.history[0].qualifiers.table.PRT.pts=9;c.history[0].qualifiers.table.PRT.gf=10;E.nationalPresidentInitInternational(c);if(!c.international.table.PRT||c.international.table.BEL)throw Error("Changed results must change eligibility");
 const d=state();d.history[0].qualifiers.table.NLD.p=2;E.nationalPresidentInitInternational(d);eq(Object.keys(d.international.table),[],"Incomplete qualifying campaign cannot auto-admit teams");
 const e=state();e.history=[];E.nationalPresidentInitInternational(e);eq(Object.keys(e.international.table),[],"Missing qualifying campaign cannot auto-admit teams");
 const host=state();host.year=2029;host.history[0].year=2028;host.history[0].qualifiers.target="World Cup";host.presidentHost={year:2029,country:"PRT"};E.nationalPresidentInitInternational(host);if(!host.international.table.PRT||Object.keys(host.international.table).length!==expected.length)throw Error("Hosting must reserve a real finals place");
 return {passed:5,finalists:expected,paired:"PRT excluded despite rating 98; admitted after changing qualifying results"};
}
const fs=require('node:fs'),path=require('node:path'),Module=require('node:module');const src=require('./build-engine.cjs')(fs.readFileSync(path.join(__dirname,'../football-simulator/engine.js'),'utf8'));const m=new Module('president-engine');m._compile(src,'president-engine.js');console.log(testNationalEngine(m.exports));
