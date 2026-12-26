// A stuck department brings the chairman a dossier with ways out; each way out is a real action. Day-zero fixture, no simulation.
const C=require('../engine/club.cjs'),assert=require('node:assert/strict'),fixture=require('./fixture.cjs');
const fresh=()=>{const data=fixture();const g=C.newGame(data,data.clubs[0].id);C.govView(g);return g;};
const open=(g,data)=>{const o=g.world.ops,id="case:stuck:"+o.nextId++;(o.gov.cases=o.gov.cases||[]).push({id,kind:"stuck",dept:data.dept,created:o.day,due:o.day+10,data});return id;};
const find=(g,id)=>C.inbox(g).needs.find(x=>x.id===id);
// 1. Recruitment stuck: the technical director offers more wage room, a cheaper profile, another line, or leave it.
{const g=fresh();g.world.ops.gov.mandates.technical.payroll="half";const id=open(g,{key:"recruit:DF",dept:"technical",pos:"DF",title:"No affordable defender: the search is stuck"});
 const n=find(g,id);assert.ok(n,"the dossier is in the inbox");assert.match(n.dossier.from,/technical/i);
 const labels=n.dossier.options.map(o=>o.label);assert.ok(labels.some(l=>/wage room/.test(l)),labels.join("|"));assert.match(labels.at(-1),/Leave it/);
 const i=labels.findIndex(l=>/wage room/.test(l));C.act(g,{type:"case",id,choice:i});
 assert.equal(g.world.ops.gov.mandates.technical.payroll,"full","choosing more wage room changes the mandate");
 assert.ok(!find(g,id),"the dossier closes");}
// 2. Building stopped: holding the project is a real hold.
{const g=fresh(),o=g.world.ops;o.projects.push({id:"p1",name:"Training pitch",status:"paused",left:20});
 const id=open(g,{key:"build:p1",dept:"ground",id:"p1",name:"Training pitch",title:"Work stopped on Training pitch"});
 const n=find(g,id),i=n.dossier.options.findIndex(o=>/hold/i.test(o.label));C.act(g,{type:"case",id,choice:i});
 assert.equal(o.projects[0].status,"held");}
// 3. No player on the market fits the profile: widening the profile is a real mandate change.
{const g=fresh(),id=open(g,{key:"market:MF",dept:"technical",pos:"MF",title:"No midfielder on the market fits our profile"});
 const n=find(g,id),i=n.dossier.options.findIndex(o=>/Widen/.test(o.label));assert.ok(i>=0,n.dossier.options.map(o=>o.label).join("|"));
 const before=g.world.owner.recruitmentPolicy;C.act(g,{type:"case",id,choice:i});assert.notEqual(g.world.owner.recruitmentPolicy,before);}
// 4. A funding gap and a blocked hire: every option renders and raising prices really raises them.
{const g=fresh();const id=open(g,{key:"infra:Training facilities",dept:"ground",name:"Training facilities",cost:5000,title:"No money for Training facilities"});
 const n=find(g,id);assert.equal(n.dossier.options.length,3);const i=n.dossier.options.findIndex(o=>/prices/.test(o.label));
 C.act(g,{type:"case",id,choice:i});assert.equal(g.world.ops.policies.bar,"high");
 const id2=open(g,{key:"hire:commercial",dept:"commercial",title:"Commercial: the hire is blocked"});assert.equal(find(g,id2).dossier.options.length,3);}
console.log("stuck dossier: 4 checks passed");
