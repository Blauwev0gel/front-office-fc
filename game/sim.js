// One live career, driven by commands. Runs inside a Web Worker, or on the page
// when workers are unavailable. Needs FootballSim (engine.js) and FrontOfficeWorld (world.js).
(function(root){
"use strict";
const W=root.FrontOfficeWorld;
const DB="front-office-fc",STORE="careers",KEY="current";
let data=null,game=null;

function idb(){return new Promise((ok,fail)=>{if(!root.indexedDB)return fail(Error("no storage"));const r=root.indexedDB.open(DB,1);r.onupgradeneeded=()=>r.result.createObjectStore(STORE);r.onsuccess=()=>ok(r.result);r.onerror=()=>fail(r.error);});}
async function save(){try{const db=await idb();await new Promise((ok,fail)=>{const t=db.transaction(STORE,"readwrite");t.objectStore(STORE).put(JSON.stringify(game),KEY);t.oncomplete=ok;t.onerror=()=>fail(t.error);});db.close();return true;}catch(e){return false;}}
async function read(){try{const db=await idb();const v=await new Promise((ok,fail)=>{const r=db.transaction(STORE).objectStore(STORE).get(KEY);r.onsuccess=()=>ok(r.result||null);r.onerror=()=>fail(r.error);});db.close();return v;}catch(e){return null;}}
async function exists(){try{const db=await idb();const n=await new Promise((ok,fail)=>{const r=db.transaction(STORE).objectStore(STORE).count(KEY);r.onsuccess=()=>ok(r.result);r.onerror=()=>fail(r.error);});db.close();return n>0;}catch(e){return false;}}
async function drop(){try{const db=await idb();await new Promise(ok=>{const t=db.transaction(STORE,"readwrite");t.objectStore(STORE).delete(KEY);t.oncomplete=ok;t.onerror=ok;});db.close();}catch(e){}}

async function loadData(url,progress){
  if(data)return data;
  const res=await fetch(url);if(!res.ok)throw Error("Could not load the football world ("+res.status+")");
  const reader=res.body&&res.body.getReader?res.body.getReader():null;
  if(!reader){data=await res.json();return data;}
  const chunks=[];let got=0;
  for(;;){const {done,value}=await reader.read();if(done)break;chunks.push(value);got+=value.length;progress&&progress(got);}
  const all=new Uint8Array(got);let at=0;for(const c of chunks){all.set(c,at);at+=c.length;}
  data=JSON.parse(new TextDecoder().decode(all));return data;
}
const view=since=>W.president(game,{live:true,since});
const deskIds=()=>new Set(W.president(game,{live:true}).desk.map(x=>x.id));

async function handle(msg,progress){
  const m=msg||{};
  switch(m.cmd){
    case "boot":return {saved:await exists()};
    case "clubs":{await loadData(m.url,progress);return W.clubs(data);}
    case "start":{await loadData(m.url,progress);game=W.start(data,m.club,m.seed||Date.now()%100000,{calendar:true,daily:true});await save();return {view:view(game.sequence)};}
    case "resume":{const saved=await read();if(!saved)throw Error("No saved career");game=W.load(saved);return {view:view(m.since??game.sequence)};}
    case "view":return {view:view(m.since)};
    case "squad":return W.squad(game,{live:true});
    case "market":return W.market(game,m.role,{live:true});
    case "decide":{W.apply(game,m.action);await save();return {view:view(m.since)};}
    case "advance":{
      // Advance week by week; stop early when something new reaches the desk, the season ends or the tenure ends.
      const daily=game.world.dailySummer&&game.world.phase==="summer",before=m.untilDesk?deskIds():new Set(),limit=daily?(m.dayOnly?1:7):(m.weeks||1);let n=0;const storyIds=()=>new Set((game.world.clubs[game.world.owner.club].academyProgramme?.events||[]).filter(r=>r.key!=="fixture"&&r.key!=="youth-exposure").map(r=>r.id));const oldStories=storyIds();
      while(n<limit&&game.world.phase!=="complete"&&!game.world.owner.ended){
        W.step(game,{check:false});n++;progress&&progress(n);
        if(daily&&(game.world.phase!=="summer"||game.history.at(-1).result.notable))break;
        if(m.untilDesk){const now=deskIds();if([...now].some(id=>!before.has(id))||[...storyIds()].some(id=>!oldStories.has(id)))break;}
      }
      W.validate(game);await save();return {view:view(m.since),weeks:n};
    }
    case "rollover":{W.rollover(game);await save();return {view:view(game.sequence)};}
    case "abandon":{game=null;await drop();return {};}
    default:throw Error("Unknown command "+m.cmd);
  }
}
root.FrontOfficeSim={handle};
})(typeof self!=="undefined"?self:this);
