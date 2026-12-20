"use strict";
// Builds one self-contained HTML file: page, engine, world boundary, club layer, data.
// Usage: node club/build.cjs [--out club/dist/Northwich-Chairman.html]
const fs=require("fs"),path=require("path");
const root=path.join(__dirname,".."),args=process.argv.slice(2),o=args.indexOf("--out");
const out=o>=0?path.resolve(args[o+1]):path.join(__dirname,"dist","Northwich-Chairman.html");
const read=f=>fs.readFileSync(path.join(root,f),"utf8");
const inline=src=>"<script>\n"+src.replace(/<\/script/gi,"<\\/script")+"\n</script>";
let html=read("club/index.html");
const data=read("play/england.json").replace(/<\//g,"<\\/");
const swap=(tag,src)=>{if(!html.includes(tag))throw Error("Missing "+tag);html=html.replace(tag,()=>src);};
swap('<script src="../engine/engine.js"></script>','<script type="application/json" id="world-data">'+data+"</script>\n"+inline(read("engine/engine.js")));
swap('<script src="../engine/world.cjs"></script>',inline(read("engine/world.cjs")));
swap('<script src="../engine/club.cjs"></script>',inline(read("engine/club.cjs")));
swap('<script src="people.js"></script>',inline(read("club/people.js")));
swap('<script src="app.js"></script>',inline(read("club/app.js")));
fs.mkdirSync(path.dirname(out),{recursive:true});fs.writeFileSync(out,html);
console.log("Built",out,(html.length/1e6).toFixed(1)+"MB");
