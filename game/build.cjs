"use strict";
// Builds game/dist: the page, the unchanged engine, the boundary and the English pyramid.
// Usage: node game/build.cjs [data/world.json] [--out dir]   (default game/dist; play/ is the committed playable copy)
const fs=require("fs"),path=require("path");
const root=path.join(__dirname,".."),args=process.argv.slice(2),o=args.indexOf("--out");
const out=o>=0?path.resolve(args[o+1]):path.join(__dirname,"dist");
const source=args.find((a,i)=>!a.startsWith("--")&&i!==o+1)||path.join(root,"data","world.json");
if(!fs.existsSync(source))throw Error("Build data/world.json first (see data/README.md)");
const world=JSON.parse(fs.readFileSync(source,"utf8"));
const leagues=world.leagues.filter(l=>l.country==="ENG"),clubs=world.clubs.filter(c=>c.country==="ENG");
fs.mkdirSync(out,{recursive:true});
fs.writeFileSync(path.join(out,"england.json"),JSON.stringify({meta:{...world.meta,clubCount:clubs.length,subset:"England"},leagues,clubs}));
for(const f of ["index.html","app.js","sim.js","sim-worker.js"])fs.copyFileSync(path.join(__dirname,f),path.join(out,f));
fs.copyFileSync(path.join(root,"engine","engine.js"),path.join(out,"engine.js"));
fs.copyFileSync(path.join(root,"engine","world.cjs"),path.join(out,"world.js"));
console.log("Built",out,clubs.length,"clubs");
