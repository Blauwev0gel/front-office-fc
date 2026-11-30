#!/bin/sh
# Builds the single-file game: index.html = src/shell.html + src/NN_*.js (legacy modules are excluded)
cd "$(dirname "$0")"
node -e '
const fs=require("fs");
const js=fs.readdirSync("src").filter(f=>/^\d{2}_.*\.js$/.test(f)).sort().map(f=>fs.readFileSync("src/"+f,"utf8")).join("\n");
const shell=fs.readFileSync("src/shell.html","utf8");
fs.writeFileSync("index.html",shell.replace("/*JS*/",()=>js));
'
