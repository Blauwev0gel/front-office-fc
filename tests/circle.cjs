// Regression: the Circle — wishes, conversations, favours, inaction, eras, follow-ups, save round trip.
// node tests/circle.cjs [playtest/chatgpt.html]
const fs=require('node:fs');
const html=fs.readFileSync(process.argv[2]||'playtest/chatgpt.html','utf8');
const js=html.slice(html.indexOf('<script>')+8,html.lastIndexOf('</script>'));
const el=()=>({addEventListener(){},querySelector(){return null},querySelectorAll(){return[]},classList:{add(){},remove(){},toggle(){}},style:{}});
const doc={addEventListener(){},getElementById(){return null},querySelector(){return null},querySelectorAll(){return[]},createElement:el,body:el()};
const body=`
openModal=()=>{};closeModal=()=>{};render=()=>{};showPaper=()=>{};autosave=()=>{};toast=()=>{};
const out=[];const ok=(n,c,i)=>out.push({n,pass:!!c,info:c?undefined:i});
Math.random=(()=>{let x=4242;return()=>((x=(x*16807)%2147483647)/2147483647);})();
startWizard();wizardAct({x:'quick'});
const c=cir();
ok('circle initialised with founders',c.founders.length>=4&&c.era==='kitchen');
ok('kitchen era gives three conversations',cirTalks()>=3);
// 1. a hidden wish is revealed by asking, and costs a conversation
const tr=S.P[S.my.town.trust]; tr.wish=null; tr.wishCd=0;
tr.wish={k:'tr_kids',d:WISH.tr_kids.setup(tr),t0:S.t,until:S.t+8,known:false,hinted:false};
const l0=cirTalksLeft(); ACT.cirAsk({x:tr.id});
ok('asking reveals the wish',tr.wish.known&&cirTalksLeft()===l0-1);
// 2. keeping it (personal option in kitchen era) uses a pursuit slot and leaves a favour
const ag0=S.my.agenda.length; ACT.cirOpt({x:tr.id,y:0});
ok('personal option takes a pursuit slot',S.my.agenda.length===ag0+1&&S.my.agenda.some(a=>a.k==='personal'));
ok('kept wish leaves a favour and a story',c.fav[tr.id]===1&&S.my.threads.some(t=>t.k==='cir:'+tr.id)&&!tr.wish);
// 3. calling in the favour changes real state
const f0=S.my.sh.fans; ACT.cirFavour({x:tr.id});
ok('favour spent raises supporter mood',c.fav[tr.id]===0&&S.my.sh.fans>f0);
// 4. ignoring a wish has consequences when the fuse runs out
const mg=staff('manager'); mg.wish={k:'st_course',d:{amt:500},t0:S.t,until:S.t,known:true,hinted:true};
const op0=opinion(mg); cirWeekly();
ok('expired wish resolves as ignored and hurts the relationship',!mg.wish&&opinion(mg)<op0&&c.log[0].o==='ignored');
// 5. era change: boardroom removes personal options and announces itself
myClub().div=4; cirWeekly();
ok('era moves to the boardroom',c.era==='boardroom'&&S.my.inbox.some(m=>/A new era/.test(m.title)));
ok('fewer conversations in the boardroom',cirTalks()<=3);
// 6. family business success: follow-up offer appears and pays
const kid=newPerson({age:30,ln:owner().ln}); kid.sk={biz:20,cha:10,cun:10,foot:5}; owner().kids.push(kid.id); kid.parents=[owner().id];
kid.venture={amt:10000,y:S.year-2}; const w0=S.my.wealth; const rr=rnd; rnd=()=>0.01; cirSeason(); rnd=rr;
ok('successful venture pays back and offers sponsorship',S.my.wealth>w0&&kid.wish&&kid.wish.k==='fam_sponsor');
const cash0=S.my.cash; ACT.cirOpt({x:kid.id,y:0});
ok('family sponsorship books income',S.my.cash>cash0&&kid.sponsor);
// 7. office cover favour reduces the chairman's workload
S.my.dormant=['dof','commercial','finance']; const L0=officeLoad().load; c.cover={pid:mg.id,until:S.t+10};
ok('cover lightens the office',officeLoad().load<L0||L0===0);
// 8. save round trip keeps the circle
const snap=JSON.parse(JSON.stringify(S)); ok('circle survives JSON round trip',snap.my.circle&&snap.my.circle.founders.length===c.founders.length);
// 9. rendering does not throw
let html=''; try{ html=cirCard(); cirModal(tr); }catch(e){ html='ERR '+e.message; } ok('home card renders',/Your people/.test(html),html.slice(0,80));
// 10. old save without circle initialises lazily
delete S.my.circle; cirWeekly(); ok('old save initialises circle lazily',!!S.my.circle);
console.log(JSON.stringify(out.filter(x=>!x.pass),null,1));const f=out.filter(x=>!x.pass);console.log(out.length+' checks, '+(f.length?f.length+' failed':'all passed'));if(f.length)process.exitCode=1;
`;
new Function('document','window','localStorage',js+'\n'+body)(doc,{addEventListener(){},__NM_TEST:1},{setItem(){},getItem(){return null},removeItem(){}});
