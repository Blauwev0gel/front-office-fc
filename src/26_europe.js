
/* European competitions: persistent qualification, results and rolling coefficients. */
(function(){
 const codes=['NM','DE','FR','ES','IT','NL'], names=['Northmarch','Germany','France','Spain','Italy','Netherlands'];
 const club=id=>S.C[id]||S.foreign?.clubs[id], nation=id=>S.C[id]?'NM':club(id).country;
 const strength=id=>{const c=club(id);return c.strength??c.rep;};
 const title=id=>esc(club(id)?.name||id);
 function init(){return S.europe||(S.europe={history:[],coeff:[],cups:[],year:null,last:null});}
 function rankings(){return codes.slice().sort((a,b)=>score(b)-score(a));}
 function score(c){return sum(init().coeff.slice(-5),x=>x[c]||0);}
 function qualify(){const E=init(),used=new Set(), lists={},winners={};for(const c of codes){if(c==='NM'){lists[c]=sortedTable(0);winners[c]=S.cup.winner;}else{const L=S.foreign.leagues.find(l=>l.country===c&&l.tier===0);lists[c]=L.clubs.slice().sort((a,b)=>L.tab[b].pts-L.tab[a].pts||(L.tab[b].gf-L.tab[b].ga)-(L.tab[a].gf-L.tab[a].ga));winners[c]=S.foreign.cups[c].winner;}}
 const take=(c,id)=>{const x=id&&!used.has(id)?id:lists[c].find(x=>!used.has(x));if(x)used.add(x);return x;};
 const y=S.year+1,rank=rankings(),a=codes.map(c=>take(c));if(y>=1997)for(const c of rank.slice(0,2))a.push(take(c));
 const b=codes.map(c=>take(c,y<1999?winners[c]:null));const d=codes.map(c=>take(c));for(const c of rank.slice(0,2))d.push(take(c));
 E.next=[a,b,d];}
 function start(){const E=init();if(E.year===S.year)return;E.year=S.year;E.last=null;E.points={};E.entries={};E.cups=[];if(!E.next)return;
 const labels=['European Champions League',S.year<1999?'European Cup Winners’ Cup':S.year<2009?'UEFA Cup':'Europa League',S.year<1999?'UEFA Cup':S.year<2021?'European Challenge Cup':'Conference League'];
 E.cups=E.next.map((ids,i)=>({name:labels[i],ids,alive:ids.slice(),rounds:[],winner:null,tier:i}));for(const c of codes){E.points[c]=0;E.entries[c]=E.next.flat().filter(id=>nation(id)===c).length;} }
 function cash(id,n){const c=club(id);if(c.mine)book('europe',n);else if(S.foreign.clubs[id])c.cash+=n;}
 function points(id,n){const E=init();E.points[nation(id)]+=n;}
 function match(a,b){const delta=clamp((strength(a)-strength(b))*.045,-1,1);return [poisson(1.4*Math.exp(delta)),poisson(1.2*Math.exp(-delta))];}
 function tick(){start();const E=init(),w=S.week;if(E.last===w)return;E.last=w;if(![10,11,20,21,34].includes(w))return;
 for(const C of E.cups){if(C.winner)continue;const final=C.alive.length===2;let R=C.rounds[C.rounds.length-1];if(!R||R.done){if(w===11||w===21)continue;const ids=C.alive.slice().sort((a,b)=>strength(b)-strength(a));const pairs=[];while(ids.length>1)pairs.push({a:ids.shift(),b:ids.pop(),legs:[]});R={pairs,bye:ids,done:false,final};C.rounds.push(R);}
 for(const p of R.pairs){const second=p.legs.length===1,h=second?p.b:p.a,a=second?p.a:p.b;const [x,y]=match(h,a);p.legs.push({h,a,x,y,week:w});points(h,x>y?2:x===y?1:0);points(a,y>x?2:x===y?1:0);cash(h,18000*(3-C.tier));cash(a,-4000);for(const id of [h,a])if(club(id).mine)wire(2,C.name+': '+club(h).name+' '+x+'–'+y+' '+club(a).name,'European football');if(R.final||second){let A=p.legs[0].x+(second?y:0),B=p.legs[0].y+(second?x:0);if(A===B){p.penalties=chance(.5)?p.a:p.b;p.winner=p.penalties;}else p.winner=A>B?p.a:p.b;}}
 if(R.pairs.every(p=>p.winner)){R.done=true;C.alive=R.bye.concat(R.pairs.map(p=>p.winner));for(const id of C.alive){points(id,1);cash(id,25000*(3-C.tier));}if(C.alive.length===1){C.winner=C.alive[0];cash(C.winner,100000*(3-C.tier));E.history.push({year:S.year,name:C.name,winner:C.winner});wire(3,club(C.winner).name+' win the '+C.name,'European final');}}}}
 const wf=weeklyFinance;weeklyFinance=function(){wf();tick();};
 const se=seasonEnd;seasonEnd=function(){const E=init();qualify();if(E.points)E.coeff.push(Object.fromEntries(codes.map(c=>[c,(E.points[c]||0)/Math.max(1,E.entries[c]||0)])));se();start();};
 const old=vLeague;ACT.worldScope=d=>{UI.worldScope=d.x;render();};ACT.euroCup=d=>{UI.euroCup=+d.x;render();};
 vLeague=function(){const scope=UI.worldScope||'domestic';let h='<div class="chips">'+['domestic','world','europe'].map(x=>'<button class="'+(scope===x?'on':'')+'" data-a="worldScope" data-x="'+x+'">'+x.toUpperCase()+'</button>').join('')+'</div>';if(scope!=='europe'){if(scope==='domestic')UI.worldCountry='NM';else if(!UI.worldCountry||UI.worldCountry==='NM')UI.worldCountry='DE';let body=old();if(scope==='domestic')body=body.replace(/^<div class="chips">[\s\S]*?<\/div>/,'');else body=body.replace(/<button[^>]*data-x="NM"[^>]*>Northmarch<\/button>/,'');return h+body;}
 const E=init();if(!E.cups.length)return h+sec('EUROPEAN QUALIFICATION','The first European entrants are determined by this season’s domestic results.');
 const C=E.cups[UI.euroCup||0]||E.cups[0];h+='<div class="chips">'+E.cups.map((c,i)=>'<button class="'+(c===C?'on':'')+'" data-a="euroCup" data-x="'+i+'">'+esc(c.name)+'</button>').join('')+'</div>';
 h+=sec('QUALIFIED CLUBS',C.ids.map(id=>'<div>'+title(id)+'</div>').join(''));for(const [i,R] of C.rounds.entries())h+=sec(R.final?'FINAL':'ROUND '+(i+1),R.pairs.map(p=>'<div>'+title(p.a)+' — '+title(p.b)+p.legs.map(l=>'<div class="small">'+title(l.h)+' '+l.x+'–'+l.y+' '+title(l.a)+'</div>').join('')+(p.winner?'<div class="dim">Advances: '+title(p.winner)+'</div>':'')+'</div>').join(''));if(C.winner)h+=sec('WINNER',title(C.winner));h+=sec('COUNTRY COEFFICIENTS',rankings().map(c=>'<div>'+names[codes.indexOf(c)]+' · '+score(c).toFixed(2)+'</div>').join(''));h+=sec('HISTORY',E.history.filter(x=>x.name===C.name).slice(-20).reverse().map(x=>'<div>'+x.year+' · '+title(x.winner)+'</div>').join('')||'No completed seasons yet.');return h;};
})();
