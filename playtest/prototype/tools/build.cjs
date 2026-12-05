#!/usr/bin/env node
/* Build the single-file game from its modules.
   src/template.html + src/css/*.css + src/js/*.js (order in src/modules.json) -> week.html
   Usage: node tools/build.cjs [--check]   (--check: fail if week.html is out of date) */
const fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'..'),src=path.join(root,'src');
const mods=JSON.parse(fs.readFileSync(path.join(src,'modules.json'),'utf8'));
const read=f=>fs.readFileSync(path.join(src,f),'utf8');
const css=mods.css.map(f=>'/* ==== '+f+' ==== */\n'+read(f)).join('\n');
const js=mods.js.map(f=>'/* ==== '+f+' ==== */\n'+read(f)).join('\n');
const tpl=read('template.html');
if(!tpl.includes('/*@CSS*/')||!tpl.includes('/*@JS*/'))throw new Error('template.html lacks /*@CSS*/ or /*@JS*/');
const out=tpl.replace('/*@CSS*/',()=>css).replace('/*@JS*/',()=>js);
const target=path.join(root,'week.html');
if(process.argv.includes('--check')){const cur=fs.existsSync(target)?fs.readFileSync(target,'utf8'):'';if(cur!==out){console.error('week.html is out of date: run node playtest/prototype/tools/build.cjs');process.exit(1);}console.log('week.html is up to date');process.exit(0);}
fs.writeFileSync(target,out);console.log('built week.html',(out.length/1024).toFixed(0)+'KB from',mods.js.length,'modules');
