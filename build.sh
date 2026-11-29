#!/bin/sh
# Builds the single-file game: index.html = src/shell.html + src/*.js
cd "$(dirname "$0")"
node -e '
const fs=require("fs");
const js=fs.readdirSync("src").filter(f=>f.endsWith(".js")).sort().map(f=>fs.readFileSync("src/"+f,"utf8")).join("\n");
const shell=fs.readFileSync("src/shell.html","utf8");
fs.writeFileSync("index.html",shell.replace("/*JS*/",()=>js));
'
