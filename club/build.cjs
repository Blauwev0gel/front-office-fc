"use strict";
// Builds one self-contained HTML file: page, styles and art, engine, world boundary,
// club layer, portraits, client and the English data.
// Usage: node club/build.cjs [--out club/dist/Northwich-Chairman.html]
const {execSync}=require("node:child_process");
const BUILD=(()=>{try{return "build "+execSync("git rev-parse --short HEAD").toString().trim()+" · "+new Date().toISOString().slice(0,10);}catch(e){return "build "+new Date().toISOString().slice(0,10);}})();
const fs=require("fs"),path=require("path");
const root=path.join(__dirname,".."),args=process.argv.slice(2),o=args.indexOf("--out");
const out=o>=0?path.resolve(args[o+1]):path.join(__dirname,"dist","Northwich-Chairman.html");
const read=f=>fs.readFileSync(path.join(root,f),"utf8");
const inline=src=>"<script>\n"+src.replace(/<\/script/gi,"<\\/script")+"\n</script>";
let html=read("club/index.html");
const data=read("play/england.json").replace(/<\//g,"<\\/");
const css=read("club/chair.css").replace(/url\(([a-z]+)\.webp\)/g,(_,n)=>"url(data:image/webp;base64,"+fs.readFileSync(path.join(__dirname,n+".webp")).toString("base64")+")");
const swap=(tag,src)=>{if(!html.includes(tag))throw Error("Missing "+tag);html=html.replace(tag,()=>src);};
swap('<link rel="stylesheet" href="chair.css">',"<style>"+css+"</style>");
swap('<script src="../engine/engine.js"></script>','<script type="application/json" id="world-data">'+data+"</script>\n"+inline(read("engine/engine.js")));
swap('<script src="people.js"></script>',["engine/world.cjs","engine/club.cjs","club/people.js"].map(f=>inline(read(f))).join("\n"));
swap('<script src="app.js"></script>',inline(read("club/app.js")));
swap('<span id="buildTag">dev build</span>','<span id="buildTag">'+BUILD+'</span>');
fs.mkdirSync(path.dirname(out),{recursive:true});fs.writeFileSync(out,html);
console.log("Built",out,(html.length/1e6).toFixed(1)+"MB");
