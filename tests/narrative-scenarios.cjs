// Targeted Narrative Director scenarios: node tests/narrative-scenarios.cjs [html]
// Forces each mechanism and checks real state effects. Lightweight; no browser.
const fs=require('node:fs');
const html=fs.readFileSync(process.argv[2]||'playtest/chatgpt.html','utf8');
const js=html.slice(html.indexOf('<script>')+8,html.lastIndexOf('</script>'));
const body=`
const results=[];const ok=(name,cond,info)=>results.push({name,pass:!!cond,info:cond?undefined:info});
const errs=[];console.error=(...a)=>errs.push(String(a[0]&&a[0].message||a[0]));
function boot(seed){newWorld(seed);foundClub({town:0,name:'Test FC',short:'TFC',col:['#fff','#000'],pat:'plain',bg:'industrialist',prio:'academy',fn:'Test',ln:'Owner'});setupSeason();for(const r of ROLES)appointStaff(r,S.setupCands[r][0]);migrate();for(let i=0;i<4;i++)advance();}
const later=(k,f)=>{const t=S.t;S.t+=k;try{return f();}finally{S.t=t;}};
boot(12531);const n=narr();

// 1. Honest error handling
EV.__boom={make:()=>({title:'Boom',body:'test',choices:[{t:'Go'}],def:0}),fx:()=>{throw Error('boom');}};
let m=queueEvent('__boom',{});resolveMsg(m.id,0);
ok('error is logged, not fictionalised',m.failed&&/could not be carried out/.test(m.result)&&narr().stats.errors===1,m.result);

// 2. One case per rivalry: govDispute, clash and situation share the recruitment case
S.my.govRelations=S.my.govRelations||{};S.my.govRelations.recruitment={score:-15,trend:0,last:0,heads:[staff('dof').id,staff('manager').id]};
m=queueEvent('govDispute',{link:'recruitment'});ok('govDispute delivered',!!m);resolveMsg(m.id,3);
ok('clash on same pair suppressed within gap',queueEvent('clash',{})===null);
ok('unchanged dispute is gated after the minimum gap',later(9,()=>queueEvent('govDispute',{link:'recruitment'}))===null);
S.my.govRelations.recruitment.score=-45;
const r2=later(9,()=>queueEvent('govDispute',{link:'recruitment'}));
ok('later decision carries a recall line',r2&&/Last time .* you chose “Leave to the departments”/.test(r2.recall||''),r2&&r2.recall);
if(r2)resolveMsg(r2.id,3);
const r3=later(12,()=>queueEvent('govDispute',{link:'recruitment'}));
ok('third decision inside escalated gap is suppressed',r3===null,r3&&r3.title);

// 3. Silence is a branch
const mgr=staff('manager'),dof=staff('dof');
const silenceKey='tpl:kidFootball';
m=later(30,()=>queueEvent('clashYouth',{}));
ok('clashYouth delivered',!!m);
if(m){m.exp=S.t;inboxExpire();}
const yh=staff('youth');
ok('silence leaves a memory',yh.mem.some(x=>/never answered/.test(x.t))&&mgr.mem.some(x=>/never answered/.test(x.t)));
ok('silence produces a follow-up beat',S.my.inbox.some(x=>/^No reply: /.test(x.title)));

// 4. Arc A: manager's standing
narrBackManager(mgr.id,'test');let cs=narr().cases['mgr:'+mgr.id];
cs.flags.backed.pos=leaguePos(myClub().id)+4;cs.flags.backed.t=S.t-7;S.wire=[];
narrManagerTick();
ok('backing repaid when results improve',cs.flags.backedOutcome==='repaid'&&mgr.mem.some(x=>x.perm&&/stood by me/.test(x.t))&&S.wire.some(w=>/Faith rewarded/.test(w.h)),cs.flags);
narrBackManager(mgr.id,'test2');cs.flags.backed.pos=Math.max(1,leaguePos(myClub().id)-3);cs.flags.backed.t=S.t-7;myClub().form=['L','L','L','D','L'];
narrManagerTick();
ok('backing tested when results worsen',cs.flags.backedOutcome==='tested',cs.flags);
const nm=nextMatch();const c=myClub();const opp=S.C[nm.h===c.id?nm.a:nm.h];
sackStaff('manager');
ok('dismissal recorded as an exile',!!narr().exiles[mgr.id]);
opp.mgr=mgr.id;
const lines=stakesFor(nm).map(x=>x.t).join(' | ');
ok('pre-match stakes recall the sacking',/You sacked /.test(lines),lines);
S.lastMatch={h:nm.h,a:nm.a,hg:nm.h===c.id?0:2,ag:nm.h===c.id?2:0,ev:[]};S.wire=[];narr().lastTick=-1;narrTick();
ok('revenge reaches the Gazette and fallout',S.wire.some(w=>/revenge/.test(w.h))&&narr().falloutExtra.length>0,S.wire.map(w=>w.h));
S.lastMatch=null;

// 5. Arc B: a bloc leaks to the press
const holders=[...new Set([...Object.keys(S.my.shares),...S.my.board])].filter(id=>id!==S.my.owner&&S.P[id]?.alive);
let q=intrigueRecords().find(x=>x.status==='active'&&x.kind==='board'&&x.goal==='profit')||null;
if(!q&&holders.length>=2){q=intrigueOpen({key:'board:test',kind:'board',goal:'profit',actors:holders.slice(0,2),title:'Test bloc'});}
ok('test bloc opened',!!q,holders.length);
if(q){q.phase='opposition';q.known=true;q.pressure=80;q.last=S.t-3;const p=S.P[q.actors[0]];if(!p.traits.includes('Schemer'))p.traits.push('Schemer');
 for(let i=0;i<40&&!q.leaked;i++)narrLeakTick();
 const leak=S.my.inbox.find(x=>x.tpl==='narrLeak'&&!x.done);
 ok('leak happens and asks for a response',q.leaked!=null&&!!leak);
 if(leak){const before=q.pressure;resolveMsg(leak.id,2);ok('saying nothing emboldens the bloc',q.pressure===Math.min(100,before+10),[before,q.pressure]);}}

// 6. Arc C: heritage → loyalty
const kid=genPlayer(divLevel(myClub().div)-10,'MF',{age:18,yth:true,loc:true});kid.wage=60;kid.con=3;addToClub(kid,myClub());kid.pers='Steady';kid.ca=0;kid.cg=0;
narr().lastHer=-99;narrHeritageTick();
ok('heritage entry initialised without a beat',!!narr().her[kid.id]&&!S.my.inbox.some(x=>x.tpl==='narrHeritage'&&x.ctx.pid===kid.id));
kid.ca=1;narrHeritageTick();
const hb=S.my.inbox.find(x=>x.tpl==='narrHeritage'&&x.ctx.pid===kid.id);
ok('debut produces a heritage decision',!!hb,narr().stats);
if(hb){resolveMsg(hb.id,0);ok('private letter creates a bond',narr().her[kid.id].bond===2);}
const big=Object.values(S.C).find(x=>!x.mine&&x.div===0);
const beforeWage=kid.wage;S.my.budget.wage=playerWages(myClub());
const denied=EV.wonderkidBid.fx(2,{pid:kid.id,club:big.id,fee:500000});
ok('heritage does not bypass financial clearance',kid.wage===beforeWage&&/Finance cannot approve/.test(denied),denied);
const oldSponsor=S.my.sponsor;S.my.cash=1000000;S.my.budget.wage=playerWages(myClub())+10000;S.my.sponsor={name:'Test sponsor',wk:20000,until:S.year+1};
const res=EV.wonderkidBid.fx(2,{pid:kid.id,club:big.id,fee:500000});S.my.sponsor=oldSponsor;
ok('bonded academy graduate stays out of loyalty',kid.club===S.my.club&&/looked after my family/.test(res),res);

// 6b. Department Desk financial gate and stale offer
const ac=acadPlayers().find(p=>age(p)>=17);if(ac){S.my.budget.wage=playerWages(myClub());const before=myClub().sq.length;const deny=EV.deskAsk.fx(0,{kind:'promote',pid:ac.id});ok('desk promotion respects wage budget',myClub().sq.length===before&&/Finance withheld/.test(deny),deny);}
const oldBudget=S.my.budget.wage;const stale=EV.deskAsk.fx(0,{kind:'unblock',opts:['budget'],A:9999,year:S.year-1});ok('stale desk request cannot change budget',S.my.budget.wage===oldBudget&&/changed/.test(stale),stale);
// 7. Review gating
const sfake={id:'sitX',kind:'results',actors:[staff('dof').id],dept:'dof',title:'X'};
const a1=situationNote(sfake,'Review: X','same evidence','Follow-up'),a2=situationNote(sfake,'Review: X','same evidence','Follow-up');
ok('unchanged review is gated',!!a1&&a2===null);

// 8. Bulletin
narr().inAdvance=true;inform('finance','Note A','body a');inform('ops','Note B','body b');narr().inAdvance=false;narrFlushBulletin();
const bl=S.my.inbox[0];ok('low-priority notes are bundled',bl&&bl.lines&&bl.lines.length===2,bl&&bl.title);

// 9. Message view shows recall
let shown='';const om=openModal,rr=render;render=()=>{};openModal=h=>{shown=h;};
if(r2){r2.read=false;shown=ibReader(r2);}openModal=om;render=rr;
ok('recall is rendered in the message view',/class="recall ib-rec"/.test(shown)&&shown.includes(esc(r2.recall)));

// 10. Save round-trip and legacy migration
S=JSON.parse(JSON.stringify(S));for(let i=0;i<3;i++)advance();
ok('JSON round trip keeps cases',Object.keys(narr().cases).length>0);
delete S.my.narr;migrate();for(let i=0;i<3;i++)advance();
ok('legacy save without narrative state migrates',!!S.my.narr&&Number.isFinite(S.my.cash));
ok('no unexpected console errors',errs.filter(e=>!/boom/.test(e)).length===0,errs.slice(0,5));
return results;`;
const run=new Function('document','window','localStorage',js+'\n'+body);
const doc={addEventListener(){},getElementById(){return null},querySelector(){return null},querySelectorAll(){return []},body:{}};
const res=run(doc,{addEventListener(){}},{setItem(){},getItem(){return null},removeItem(){}});
let fail=0;for(const r of res){if(!r.pass)fail++;console.log((r.pass?'PASS ':'FAIL ')+r.name+(r.pass?'':' :: '+JSON.stringify(r.info)));}
console.log(fail?fail+' failed':'all '+res.length+' passed');process.exit(fail?1:0);
