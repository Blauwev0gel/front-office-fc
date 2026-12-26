"use strict";
// node proto0/build.cjs → proto0/dist/{index,a,b,c}.html. Self-contained, no engine.
const fs=require("fs"),path=require("path"),d=__dirname,out=path.join(d,"dist"),read=f=>fs.readFileSync(path.join(d,f),"utf8");fs.mkdirSync(out,{recursive:true});
const V={a:["The Desk","One call a week. Keep fans, money, squad and board alive."],b:["Build it up","Spend on the team, the ground and the town. Watch the crowd grow."],c:["Your manager","Pick the man, back him or not, sack him when it's time."]};
const head=t=>`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${t}</title><meta name="claude:search" content="A minimal football chairman game prototype. Found your own club and lead it through a fictional league pyramid, week by week.">`;
for(const k in V)fs.writeFileSync(path.join(out,k+".html"),head(V[k][0])+`</head><body><div id="app"></div><div id="sheet" hidden></div><script>${read("core.js")}\n${read(k+".js")}</script></body></html>`);
fs.writeFileSync(path.join(out,"index.html"),head("Front Office FC · three games")+`</head><body><div id="app"></div><script>${read("core.js")}</script><div class="start"><h1>Three games</h1><p>Built from zero. Each is a different idea of what being chairman is. Play each one for ten minutes.</p>${Object.entries(V).map(([k,[t,x]])=>`<a class="btn" style="text-decoration:none" href="${k}.html"><b>${t}</b><small style="display:block;font-weight:400">${x}</small></a>`).join("")}</div></body></html>`);
console.log("built");
