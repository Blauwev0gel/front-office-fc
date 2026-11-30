
/* World browser: existing league components and styles only. */
(function(){
 const names={NM:'Northmarch',DE:'Germany',FR:'France',ES:'Spain',IT:'Italy',NL:'Netherlands'};
 const oldLeague=vLeague,oldStats=vStats;
 vStats=function(){return oldStats().replace(/<div class="chips">[\s\S]*?<\/div>/, '<div class="chips">'+S.L.map((_,i)=>'<button class="'+((UI.div??myClub().div)===i?'on':'')+'" data-a="div" data-x="'+i+'">'+esc(DIVN[i])+'</button>').join('')+'</div>');};
 ACT.worldCountry=d=>{UI.worldCountry=d.x;UI.worldTier=0;UI.worldClub=null;render();};
 ACT.worldTier=d=>{UI.worldTier=Number(d.x);UI.worldClub=null;render();};
 ACT.worldClub=d=>{UI.worldClub=d.x;render();};
 vLeague=function(){
 const country=UI.worldCountry||'NM',F=S.foreign;
 let h='<div class="chips">'+Object.entries(names).map(([id,n])=>'<button class="'+(country===id?'on':'')+'" data-a="worldCountry" data-x="'+id+'">'+n+'</button>').join('')+'</div>';
 if(country==='NM')return h+oldLeague();
 if(!F)return h+sec('WORLD FOOTBALL','Foreign leagues initialise when the season begins.');
 const leagues=F.leagues.filter(l=>l.country===country),L=leagues[UI.worldTier||0]||leagues[0];
 h+='<div class="chips">'+leagues.map((l,i)=>'<button class="'+(L===l?'on':'')+'" data-a="worldTier" data-x="'+i+'">Div '+(i+1)+'</button>').join('')+'</div>';
 h+=subtabs('league',[['table','Tables'],['fix','Fixtures'],['cup','Cup'],['stats','Stats'],['wire','Wire']]);
 const tab=UI.sub.league,cs=F.clubs;
 if(tab==='table'){const ids=L.clubs.slice().sort((a,b)=>L.tab[b].pts-L.tab[a].pts||(L.tab[b].gf-L.tab[b].ga)-(L.tab[a].gf-L.tab[a].ga)||L.tab[b].gf-L.tab[a].gf);
 h+=sec(esc(L.name)+' '+seasonLabel(S.year),'<table class="tbl lg"><tr><th>#</th><th>Club</th><th>P</th><th>W</th><th>D</th><th>L</th><th>GD</th><th>Pts</th></tr>'+ids.map((id,i)=>{const t=L.tab[id];return '<tr class="click '+(L.tier>0&&i<3?'up':L.tier<3&&i>=15?'dn':'')+'" data-a="worldClub" data-x="'+id+'"><td>'+(i+1)+'</td><td class="cn">'+esc(cs[id].name)+'</td><td>'+t.p+'</td><td>'+t.w+'</td><td>'+t.d+'</td><td>'+t.l+'</td><td>'+sign(t.gf-t.ga)+'</td><td><b>'+t.pts+'</b></td></tr>';}).join('')+'</table>');}
 else if(tab==='fix'){const rounds=L.fix.map((rd,i)=>{const res=L.res?.[i]||[];return '<div class="small dim">Round '+(i+1)+'</div><table class="tbl">'+rd.map(([a,b])=>{const m=res.find(x=>x.h===a&&x.a===b);return '<tr><td>'+esc(cs[a].name)+'</td><td><b>'+(m?m.hg+'–'+m.ag:'–')+'</b></td><td>'+esc(cs[b].name)+'</td></tr>';}).join('')+'</table>';});h+=sec('FIXTURES & RESULTS',rounds.join(''));}
 else if(tab==='cup'){const C=F.cups[country];h+=sec(names[country].toUpperCase()+' CUP',C.winner?'Winner: '+esc(cs[C.winner].name):C.alive.map(id=>'<div>'+esc(cs[id].name)+'</div>').join(''));}
 else if(tab==='stats'){h+=sec('CLUB REPUTATION',L.clubs.slice().sort((a,b)=>cs[b].rep-cs[a].rep).map(id=>'<div class="click" data-a="worldClub" data-x="'+id+'">'+esc(cs[id].name)+' · '+Math.round(cs[id].rep)+'</div>').join(''));}
 else h+=vWire();
 if(UI.worldClub&&cs[UI.worldClub]){const c=cs[UI.worldClub];h+=sec(esc(c.name),'<div class="kv"><span>Reputation</span><b>'+Math.round(c.rep)+'</b><span>Cash</span><b>'+money(c.cash)+'</b></div><table class="tbl"><tr><th>Player</th><th>Age</th><th>Ability</th></tr>'+c.squad.map(p=>'<tr><td>'+esc(p.name||p.id)+'</td><td>'+p.age+'</td><td>'+p.ab+'</td></tr>').join('')+'</table>');}
 h+=sec('COMPETITION HISTORY',F.history.filter(x=>x.league===L.id).slice(-20).reverse().map(x=>'<div>'+x.year+' · '+esc(cs[x.winner].name)+'</div>').join('')||'<div class="dim">No completed seasons yet.</div>');
 return h;
 };
})();
