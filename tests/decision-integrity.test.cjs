// The four failures reproduced in design/CHAIRMAN_FUNCTIONAL_AUDIT_2026-12-25.md, on a day-zero fixture.
// A failed action must leave policies, mandates, memory and trust unchanged; a binding vote holds on every route.
const C=require('../engine/club.cjs'),assert=require('node:assert/strict'),fixture=require('./fixture.cjs');
const fresh=()=>{const data=fixture();const g=C.newGame(data,data.clubs[0].id);C.govView(g);return g;};
const snap=g=>JSON.stringify({p:g.world.ops.policies,m:g.world.ops.gov.mandates,h:Object.fromEntries(Object.entries(g.world.ops.gov.heads).map(([k,h])=>[k,[h.trust,h.memory.length]])),a:g.world.owner.authority,cash:g.world.clubs[g.world.owner.club].finance.cash});

// 1. A binding vote on bar prices holds through the policy route as well as the mandate route.
{const g=fresh(),o=g.world.ops;o.gov.locks={"commercial.bar":o.day+180};o.policies.bar="low";
 assert.throws(()=>C.act(g,{type:"mandate",dept:"commercial",key:"bar",value:"high"}));
 assert.throws(()=>C.act(g,{type:"policy",key:"bar",value:"high"}),/bound/);
 assert.equal(o.policies.bar,"low");
 o.gov.locks["commercial.bar"]=o.day-1;C.act(g,{type:"policy",key:"bar",value:"high"});assert.equal(o.policies.bar,"high","an expired lock no longer binds");}

// 2. A mandate plan with one locked change commits nothing.
{const g=fresh(),o=g.world.ops;o.gov.locks={"commercial.bar":o.day+180};o.policies.bar="low";const before=snap(g);
 assert.throws(()=>C.act(g,{type:"mandate-plan",changes:[{dept:"technical",key:"signings",value:"ask"},{dept:"commercial",key:"bar",value:"high"}]}));
 assert.equal(snap(g),before,"no partial commit");}

// 3. Approving an unknown candidate throws and costs no trust.
{const g=fresh(),before=snap(g);
 assert.throws(()=>C.respond(g,{engine:{type:"recruitment",decision:"approve",id:"nobody"}}),/Unknown candidate/);
 assert.equal(snap(g),before,"rejected command changes nothing");}

// 4. The coach option promises what it does: no recruitment right is offered.
{const src=require('fs').readFileSync(__dirname+'/../engine/club.cjs','utf8');assert.ok(!/Give him a say in signings/.test(src));}
console.log("decision integrity: 4 checks passed");
