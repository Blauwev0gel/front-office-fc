"use strict";
// node proto/build.cjs → proto/dist/{world.js,a.html,b.html,c.html,index.html}. world.js carries engine, data and club layer once.
const fs=require("fs"),path=require("path"),root=path.join(__dirname,".."),out=path.join(__dirname,"dist"),read=f=>fs.readFileSync(path.join(root,f),"utf8");
fs.mkdirSync(out,{recursive:true});
const data=read("play/england.json");
fs.writeFileSync(path.join(out,"world.js"),'document.write(\'<script type="application/json" id="world-data">\'+'+JSON.stringify(data.replace(/<\//g,"<\\/"))+'+"<\\/script>");\n'+["engine/engine.js","engine/world.cjs","engine/club.cjs"].map(read).join("\n;\n"));
const css=read("proto/proto.css"),shell=read("proto/shell.js");
const page=(title,body)=>`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><style>${css}</style></head><body><div id="app"><p style="padding:30px">Loading the football world…</p></div><div id="sheet" hidden></div><div id="toast" hidden></div><script src="world.js"></script>${body}<p style="text-align:center;font-size:11px;opacity:.6">OpenFootballBase (CC BY-SA / CC0) · prototype</p></body></html>`;
const V={a:["A · The election","Your season is a campaign. Four factions, one promise; the AGM decides."],b:["B · Club and town","Build the ground, watch the town grow, follow what every bet pays back."],c:["C · The board room","Your heads are people. Back them, press them, replace them; settle their fights."]};
for(const k of Object.keys(V))fs.writeFileSync(path.join(out,k+".html"),page(V[k][0],"<script>"+shell+"\n"+read("proto/"+k+".js")+"</script>"));
fs.writeFileSync(path.join(out,"index.html"),`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Front Office FC · prototypes</title><style>${css}</style></head><body><div class="pick"><h1>Three minimal games</h1><p>Same club, same engine, same football. Each puts a different thing at the centre. Play each for ten minutes.</p>${Object.entries(V).map(([k,[t,d]])=>`<a href="${k}.html"><b>${t}</b><br><small>${d}</small></a>`).join("")}</div></body></html>`);
console.log("built",fs.readdirSync(out).join(" "));
