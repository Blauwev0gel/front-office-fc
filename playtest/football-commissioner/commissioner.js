/* Commissioner adapter: no changes to shared engine; all policy transfers are double-entry. */
(function(root,factory){const api=factory();if(typeof module==="object"&&module.exports)module.exports=api;else root.Commissioner=api;})(globalThis,function(){
"use strict";
const policies=[
{id:"solidarity",title:"Share the television wealth",description:"Redistribute 15% of top-flight media income to lower divisions. Keep the total money in the football system unchanged.",rate:.15,kind:"pyramid"},
{id:"equal",title:"Competitive balance fund",description:"Transfer 10% of media income from the richest half of top-flight clubs to the poorest half.",rate:.10,kind:"balance"},
{id:"youth",title:"Academy solidarity",description:"Levy 8% of top-flight media income; distribute it to clubs in the country proportional to actual under-21 match minutes.",rate:.08,kind:"youth"}
];
const sum=(a,f)=>a.reduce((n,x)=>n+f(x),0);
const median=a=>{a=a.slice().sort((x,y)=>x-y);return a.length?(a[(a.length-1)>>1]+a[a.length>>1])/2:0};
function scope(s,country){return Object.values(s.clubs).filter(c=>c.country===country&&!c.reserve);}
function snapshot(E,s,country){const clubs=scope(s,country),top=clubs.filter(c=>c.tier===1),low=clubs.filter(c=>c.tier>1),strength=top.map(E.strength),l=Object.values(s.leagues).find(l=>l.country===country&&l.tier===1),table=l?E.sortedTable(s,l.id):[];
return {year:s.year,clubs:clubs.length,top:top.length,lower:low.length,cash:sum(clubs,c=>c.finance.cash),distressed:clubs.filter(c=>c.finance.cash<0).length,gap:Math.max(...strength)-Math.min(...strength),lowerCash:median(low.map(c=>c.finance.cash)),youthMinutes:sum(clubs,c=>sum(c.players.filter(p=>p.age<=21),p=>sum(Object.values(p.season||{}),x=>x.minutes||0))),champion:table[0]?s.clubs[table[0].id].name:"—",table:table.map(r=>({name:s.clubs[r.id].name,pts:r.pts,p:r.p}))};}
function plan(s,country,id){const p=policies.find(x=>x.id===id);if(!p)throw Error("Unknown reform");const cs=scope(s,country),top=cs.filter(c=>c.tier===1).sort((a,b)=>b.finance.cash-a.finance.cash||a.id.localeCompare(b.id)),low=cs.filter(c=>c.tier>1);const half=Math.floor(top.length/2),donors=p.kind==="balance"?top.slice(0,half):top,recipients=p.kind==="balance"?top.slice(half):p.kind==="pyramid"?low:cs;
const weights=recipients.map(c=>p.kind==="youth"?sum(c.players.filter(x=>x.age<=21),x=>sum(Object.values(x.season||{}),v=>v.minutes||0))+1:1),totalWeight=sum(weights,x=>x),levies=recipients.length?donors.map(c=>({id:c.id,amount:Math.max(0,Math.min(Math.round((c.finance.media||0)*p.rate),Math.floor(Math.max(0,c.finance.cash)*.25)))})):[],pool=sum(levies,x=>x.amount);
let left=pool;const grants=recipients.map((c,i)=>{const amount=i===recipients.length-1?left:Math.floor(pool*weights[i]/totalWeight);left-=amount;return {id:c.id,amount};});
return {levies,grants,pool};}
function vote(s,country,id,concession=false){const p=plan(s,country,id),cs=scope(s,country).filter(c=>c.tier===1),net={};for(const x of p.levies)net[x.id]=(net[x.id]||0)-x.amount;for(const x of p.grants)net[x.id]=(net[x.id]||0)+x.amount;
const votes=cs.map(c=>{const impact=(net[c.id]||0)*(concession?.5:1)/Math.max(1,c.finance.revenue),tolerance=c.finance.cash<0?.015:c.finance.cash>c.finance.revenue*.5?.085:.055,yes=impact>=-tolerance;return {name:c.name,yes,impact};});return {votes,yes:votes.filter(x=>x.yes).length,needed:Math.ceil(votes.length*.6),pool:p.pool};}
function settle(s,country,id,concession=false){const p=plan(s,country,id),factor=concession?.5:1;let pool=0;for(const x of p.levies){const amount=Math.floor(x.amount*factor),f=s.clubs[x.id].finance;f.cash-=amount;f.expenses+=amount;pool+=amount;}let left=pool;for(const [i,x] of p.grants.entries()){const amount=i===p.grants.length-1?left:Math.floor(pool*x.amount/Math.max(1,p.pool));const f=s.clubs[x.id].finance;f.cash+=amount;f.income+=amount;left-=amount;}return pool;}
return {policies,scope,snapshot,plan,vote,settle};
});
