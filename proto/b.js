// B · Club and town: build the ground, watch the town grow, follow what every bet pays back.
boot(v=>{const T=C.townView(game),B=C.betsView(game).slice(0,4),L=v.lastMatch;
 const n=Math.min(70,Math.round(T.pop/300));let houses="";for(let i=0;i<n;i++){const r=((i*9301+49297)%233280)/233280,x=6+(i*41)%328,y=86-(i%3)*12,h=10+r*12;houses+=`<rect x="${x}" y="${y-h}" width="${12+r*6}" height="${h}" fill="${["#2f5d54","#3f7065","#567f74"][i%3]}"/>`;}
 const assets=v.assets.filter(a=>a.next&&!a.project);
 return topBar(v)+`<svg viewBox="0 0 340 100" class="town"><rect width="340" height="100" fill="#cfe3d8"/><rect y="88" width="340" height="12" fill="#7fa36a"/>${houses}<ellipse cx="170" cy="92" rx="${30+v.capacity/60}" ry="7" fill="#d6fc53"/></svg>
 <section class="card"><b>Northwich · ${esc(T.name)} · ${T.pop.toLocaleString("en-GB")} people</b><small class="soft">${T.next?"Next: "+T.next.name+" at "+T.next.at.toLocaleString("en-GB"):""}</small></section>
 ${L?`<section class="card"><h3>Last home match</h3><p>${L.attendance} fans · gate ${eur(L.gate)} · bar and food ${eur(L.extra||0)}${L.lost?" · missed "+eur(L.lost):""}</p></section>`:""}
 <h3>Your bets</h3>${B.length?B.map(b=>`<div class="card"><b>${esc(b.name)}</b> <small class="tag">${b.state}</small><small class="soft">Cost ${eur(b.spent)}${b.returned!=null?" · returned "+eur(b.returned):""}</small>${b.lines.map(l=>`<small>${esc(l)}</small>`).join("")}</div>`).join(""):`<p class="soft">Nothing built yet. Every build becomes a bet you can follow.</p>`}
 ${needList()}
 <h3>Build</h3>${assets.map(a=>`<button class="row" onclick='act({type:"build",asset:"${a.key}"})'><b>${esc(a.next.name)} · ${eur(a.next.cost)}</b><small>Now: ${esc(a.now)} · ${esc(a.service||"")} · ${a.next.days} days</small></button>`).join("")}`;});
