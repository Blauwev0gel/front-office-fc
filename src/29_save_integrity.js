
/* Transactional career loading and deferred weekly persistence. */
(function(){
 const rawLoad=loadState, rawAdvance=advance, rawSave=autosave;
 let ticking=false, pendingSave=false;
 autosave=function(){if(ticking){pendingSave=true;return;}return rawSave();};
 advance=function(){if(ticking)throw Error('Nested simulation tick');ticking=true;pendingSave=false;let ok=false;try{const result=rawAdvance();ok=true;return result;}finally{ticking=false;if(ok&&pendingSave)rawSave();pendingSave=false;}};
 function validate(s){if(!s||!s.my||!s.C||!s.PL||!s.P||!Array.isArray(s.L)||!s.C[s.my.club]||!s.P[s.my.owner])throw Error('Invalid career structure');if(!Number.isFinite(s.my.cash)||!Number.isFinite(s.my.wealth)||!Number.isInteger(s.week)||s.week<1||s.week>SEASON_WEEKS||!Number.isInteger(s.year))throw Error('Invalid career values');const clubs=new Set(),players=new Set();for(const [d,L] of s.L.entries()){if(!Array.isArray(L.clubs)||!L.tab)throw Error('Invalid league');for(const id of L.clubs){const c=s.C[id];if(!c||clubs.has(id)||c.div!==d||!L.tab[id]||!Array.isArray(c.sq))throw Error('Invalid club membership');clubs.add(id);for(const pid of c.sq){const p=s.PL[pid];if(!p||p.club!==id||players.has(pid)||!Number.isFinite(p.wage)||!Number.isFinite(p.ab))throw Error('Invalid squad membership');players.add(pid);}}}for(const id of Object.values(s.my.staff||{}))if(id&&!s.P[id])throw Error('Invalid staff reference');}
 loadState=function(obj){const previous=S,tab=UI.tab,div=UI.div;const candidate=JSON.parse(JSON.stringify(obj));validate(candidate);try{S=candidate;delete S.label;S.opt=S.opt||{speed:3,quick:false};migrate();validate(S);UI.tab='office';UI.div=null;render();}catch(e){S=previous;UI.tab=tab;UI.div=div;throw e;}};
})();
