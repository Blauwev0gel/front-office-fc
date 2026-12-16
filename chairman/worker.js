importScripts("../play/engine.js","../play/world.js","chronicle.js");
let career=null,data=null;
const DB="front-office-chairman-26",KEY="career";
function db(){return new Promise((resolve,reject)=>{const q=indexedDB.open(DB,1);q.onupgradeneeded=()=>q.result.createObjectStore("saves");q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error);});}
async function storage(mode,value){let d;try{d=await db();return await new Promise((resolve,reject)=>{const t=d.transaction("saves",mode==="read"?"readonly":"readwrite"),s=t.objectStore("saves");const q=mode==="read"?s.get(KEY):mode==="delete"?s.delete(KEY):s.put(value,KEY);t.oncomplete=()=>resolve(mode==="read"?q.result:true);t.onerror=()=>reject(t.error);});}catch(e){return mode==="read"?null:false;}finally{d?.close();}}
async function world(){if(data)return data;if(globalThis.CHAIRMAN_DATA){data=JSON.parse(globalThis.CHAIRMAN_DATA);return data;}const r=await fetch("../play/england.json");if(!r.ok)throw Error("World unavailable ("+r.status+")");return data=await r.json();}
async function dispatch(m){switch(m.cmd){
case "boot":return {saved:!!await storage("read")};
case "clubs":return Chronicle.clubs(await world());
case "start":career=Chronicle.start(await world(),m.club,m.seed||17);break;
case "resume":{const saved=await storage("read");if(!saved)throw Error("No saved career");career=Chronicle.load(saved);break;}
case "advance":Chronicle.advance(career,m.mode);break;
case "action":Chronicle.act(career,m.action);break;
case "market":return Chronicle.market(career,m.role);
case "export":return JSON.stringify(career);
case "import":career=Chronicle.load(m.value);break;
case "delete":career=null;await storage("delete");return {saved:false};
default:throw Error("Unknown action");
}
const saved=await storage("write",JSON.stringify(career));return {view:Chronicle.view(career),saved};
}
self.onmessage=async e=>{const {id,msg}=e.data;try{self.postMessage({id,result:await dispatch(msg)});}catch(err){self.postMessage({id,error:String(err.message||err)});}};