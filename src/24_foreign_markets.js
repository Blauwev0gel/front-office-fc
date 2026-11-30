
/* Persistent lightweight foreign football markets. Independent competition IDs. */
(function(){
 const countries=[['DE','Germany',['Berlin','Hamburg','Munich','Cologne','Bremen','Leipzig','Dresden','Essen','Bonn','Kiel','Mainz','Augsburg','Ulm','Erfurt','Rostock','Potsdam','Lübeck','Trier']],['FR','France',['Paris','Lyon','Marseille','Lille','Nantes','Nice','Rennes','Bordeaux','Lens','Metz','Dijon','Tours','Rouen','Brest','Caen','Reims','Nancy','Toulon']],['ES','Spain',['Madrid','Barcelona','Valencia','Seville','Bilbao','Malaga','Granada','Vigo','Oviedo','Murcia','Cadiz','Girona','Toledo','Leon','Burgos','Huelva','Almeria','Cordoba']],['IT','Italy',['Rome','Milan','Turin','Naples','Genoa','Florence','Bologna','Bari','Parma','Pisa','Modena','Verona','Padua','Siena','Lecce','Como','Perugia','Ancona']],['NL','Netherlands',['Amsterdam','Rotterdam','Utrecht','Eindhoven','Groningen','Tilburg','Breda','Arnhem','Nijmegen','Leiden','Delft','Zwolle','Alkmaar','Haarlem','Venlo','Emmen','Gouda','Assen']]];
 function init(){
   if(S.foreign)return;
   const F=S.foreign={clubs:{},leagues:[],history:[],cups:{},year:S.year};
   for(const [code,name,towns] of countries)for(let tier=0;tier<4;tier++){
     const L={id:code+'-'+tier,country:code,name:name+' Division '+(tier+1),tier,clubs:[]};F.leagues.push(L);
     for(let i=0;i<18;i++){const id=L.id+'-'+i, strength=72-tier*11+ri(-5,5),town=towns[i];F.clubs[id]={id,name:town+' '+['Union','Athletic','Sporting','Racing'][tier],country:code,tier,rep:strength,cash:Math.round((4-tier)*250000),strength,squad:Array.from({length:18},()=>({id:uid('fp'),ab:clamp(strength+ri(-8,8),12,95),age:ri(18,32)}))};L.clubs.push(id);}
   }
   reset();
 }
 function reset(){
   const F=S.foreign;F.year=S.year;
   for(const L of F.leagues){L.fix=roundRobin(L.clubs);L.res=[];L.tab={};for(const id of L.clubs)L.tab[id]={p:0,w:0,d:0,l:0,gf:0,ga:0,pts:0};}
   for(const [code] of countries)F.cups[code]={alive:shuffle(Object.values(F.clubs).filter(c=>c.country===code).map(c=>c.id)),winner:null};
 }
 function match(h,a){const H=S.foreign.clubs[h],A=S.foreign.clubs[a];return [poisson(clamp(1.4*Math.exp((H.strength-A.strength+2.5)*.045),.2,4.5)),poisson(clamp(1.3*Math.exp((A.strength-H.strength)*.045),.2,4.5))];}
 function table(L){return L.clubs.slice().sort((a,b)=>L.tab[b].pts-L.tab[a].pts||(L.tab[b].gf-L.tab[b].ga)-(L.tab[a].gf-L.tab[a].ga)||L.tab[b].gf-L.tab[a].gf);}
 function tick(){
   init();const F=S.foreign,w=S.week;
   if(w>=6&&w<=39){for(const L of F.leagues)for(const [h,a] of L.fix[w-6]){const [x,y]=match(h,a);(L.res||(L.res=[]))[w-6] ||= [];L.res[w-6].push({h,a,hg:x,ag:y});for(const [id,gf,ga] of [[h,x,y],[a,y,x]]){const t=L.tab[id];t.p++;t.gf+=gf;t.ga+=ga;t.pts+=gf>ga?3:gf===ga?1:0;t.w+=gf>ga?1:0;t.d+=gf===ga?1:0;t.l+=gf<ga?1:0;}}}
   if([8,13,18,23,28,33,40].includes(w))for(const [code] of countries){const C=F.cups[code];if(C.winner)continue;const a=shuffle(C.alive.slice()),out=[];for(let i=0;i<a.length;i+=2){if(!a[i+1]){out.push(a[i]);continue;}const [x,y]=match(a[i],a[i+1]);out.push(x>y||x===y&&chance(.5)?a[i]:a[i+1]);}C.alive=out;if(out.length===1){C.winner=out[0];F.clubs[out[0]].cash+=100000;wire(1,F.clubs[out[0]].name+' win the '+code+' cup','International football news.');}}
   for(const c of Object.values(F.clubs)){const income=(4-c.tier)*3500+c.rep*120,cost=sum(c.squad,p=>Math.round(10*Math.pow(1.075,p.ab)));c.cash+=income-cost;}
   if(w===5||w===25)for(const [code] of countries){const cs=Object.values(F.clubs).filter(c=>c.country===code);for(const buyer of shuffle(cs.slice()).slice(0,8)){const seller=pick(cs.filter(c=>c!==buyer&&c.squad.length>16));if(!seller||buyer.squad.length>=22)continue;const p=seller.squad.slice().sort((a,b)=>b.ab-a.ab)[0],fee=Math.round(p.ab*p.ab*12);if(buyer.cash<fee+50000||p.ab<buyer.strength-3)continue;seller.squad.splice(seller.squad.indexOf(p),1);buyer.squad.push(p);buyer.cash-=fee;seller.cash+=fee;}}
 }
 function close(){
   if(!S.foreign)return;const F=S.foreign, moves=[];
   for(const L of F.leagues){const t=table(L);F.history.push({year:S.year,league:L.id,winner:t[0],cup:L.tier===0?F.cups[L.country].winner:null});if(L.tier>0)for(const id of t.slice(0,3))moves.push([id,L.tier-1]);if(L.tier<3)for(const id of t.slice(-3))moves.push([id,L.tier+1]);}
   for(const [id,t] of moves)F.clubs[id].tier=t;
   for(const c of Object.values(F.clubs)){for(const p of c.squad){p.age++;p.ab=clamp(p.ab+(p.age<24?ri(0,2):p.age>30?-ri(0,3):0),12,95);}c.squad=c.squad.filter(p=>p.age<36);while(c.squad.length<18)c.squad.push({id:uid('fp'),ab:clamp(c.strength-8+ri(-5,5),12,95),age:18});c.strength=avg(c.squad,p=>p.ab);c.rep=clamp(c.rep+(c.strength-c.rep)*.15,5,99);}
   for(const L of F.leagues)L.clubs=Object.values(F.clubs).filter(c=>c.country===L.country&&c.tier===L.tier).map(c=>c.id);
 }
 const oldSetup=setupSeason;setupSeason=function(){oldSetup();init();};
 const wf=weeklyFinance;weeklyFinance=function(){wf();tick();};
 const se=seasonEnd;seasonEnd=function(){close();se();if(S.foreign)reset();};
})();
