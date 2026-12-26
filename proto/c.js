// C · The board room: your heads are people. Back them, press them, replace them; settle their fights.
boot(v=>{const G=C.govView(game),D=C.DEPTS,feed=C.inbox(game).feed;
 const heads=Object.entries(G.heads).map(([k,h])=>({k,h,name:D[k].name,last:feed.find(f=>f.dept===k&&!/payroll/i.test(f.title))}));
 return topBar(v)+`${needList()}<h3>Your people</h3>${heads.map(({k,h,name,last})=>`<div class="card head"><div class="hrow"><span class="av">${esc(name[0])}</span><div><b>${esc(name)}</b><small class="soft">trust ${Math.round(h.trust)} · ${esc(h.agenda||"")}</small></div><span class="dot" style="background:${h.kpi?.state==="red"?"#c8402f":h.kpi?.state==="amber"?"#e0a21a":"#2e9b57"}"></span></div>
 ${h.kpi?`<small>${esc(h.kpi.label)}: <b>${h.kpi.value??"—"}</b> (target ${h.kpi.target??"—"})</small>`:""}${last?`<small class="soft">Latest: ${esc(last.title)}</small>`:""}
 <div class="btns"><button onclick='act({type:"back",dept:"${k}"})'>Back him</button><button onclick='act({type:"warn",dept:"${k}"})'>Press him</button>${["technical","firstteam"].includes(k)?"":`<button onclick='act({type:"replace-head",dept:"${k}"})'>Replace</button>`}</div></div>`).join("")}`;});
