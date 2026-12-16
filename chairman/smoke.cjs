"use strict";
const assert=require("node:assert/strict"),C=require("./chronicle.js"),data=require("../play/england.json"),W=require("../engine/world.cjs");
const id=data.clubs.find(c=>c.name==="1874 Northwich").id;
const c=C.start(data,id,17);let v=C.view(c);assert(v.board.active,"Opening delegated mandate");
const initial=c.events.length;for(let i=0;i<42&&c.game.world.phase==="summer";i++)C.advance(c,"day");
v=C.view(c);const t=v.events.filter(x=>x.kind==="transfer"&&x.incoming);assert(t.length>0,"A registered transfer must create a story");assert(t.every(e=>!e.read));assert(v.events.some(x=>x.kind==="match"));
const ids=c.events.map(x=>x.id);C.record(c);assert.equal(new Set(c.events.map(x=>x.id)).size,c.events.length);assert.deepEqual(c.events.map(x=>x.id),ids);
C.act(c,{type:"read",id:t[0].id});const reload=C.load(JSON.stringify(c));assert(reload.events.find(x=>x.id===t[0].id).read);assert(W.validate(reload.game));console.log("Actual transfer event, match event, deduplication, read state and save/reload:",JSON.stringify({transfer:t[0].title,events:c.events.length,initial,phase:v.phase,cash:v.club.cash}));