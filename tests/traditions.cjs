// Regression: The Club's Way — traditions form from tested behaviour, open opportunities, break and fade.
// node tests/traditions.cjs [playtest/chatgpt.html]
const fs=require('node:fs');
const html=fs.readFileSync(process.argv[2]||'playtest/chatgpt.html','utf8');
const js=html.slice(html.indexOf('<script>')+8,html.lastIndexOf('</script>'));
const el=()=>({addEventListener(){},querySelector(){return null},querySelectorAll(){return[]},classList:{add(){},remove(){},toggle(){}},style:{}});
const doc={addEventListener(){},getElementById(){return null},querySelector(){return null},querySelectorAll(){return[]},createElement:el,body:el()};
const body=`
openModal=()=>{};closeModal=()=>{};render=()=>{};showPaper=()=>{};autosave=()=>{};toast=()=>{};
const out=[];const ok=(n,c,i)=>out.push({n,pass:!!c,info:c?undefined:i});
Math.random=(()=>{let x=99;return()=>((x=(x*16807)%2147483647)/2147483647);})();
startWizard();wizardAct({x:'quick'});
const st=tradS(), c=myClub();
// 1. untested seasons do not count: patience needs a bad season
const pos=leaguePos; leaguePos=()=>1; for(let i=0;i<4;i++){ st.flags={}; tradSeason(); }
ok('a good season does not build Patience',!tradOn('patience')&&!(st.streak.patience>0),st.streak);
leaguePos=()=>99; for(let i=0;i<3;i++) tradSeason();
ok('three bad seasons without a sacking form Patience',tradOn('patience'));
// 2. opening: an extra, stronger manager candidate applies
S.my.cands=null; const ids=hireCandidates('manager');
ok('patience brings an extra applicant',ids.length===5&&S.P[ids[0]].why);
// 3. breaking by an act
const f0=S.my.sh.fans; staff('manager')&&sackStaff('manager');
ok('a sacking breaks Patience and costs supporters',!tradOn('patience')&&st.past[0].how==='broken'&&S.my.sh.fans<f0);
leaguePos=pos;
// 4. Open doors forms from affordable prices, and premium prices break it at once
S.my.man.commercial.tix='affordable'; for(let i=0;i<3;i++){ st.flags={}; tradSeason(); }
ok('Open doors forms after three affordable seasons',tradOn('doors'));
ACT.tradProclaim({x:'doors'}); ok('proclaiming marks it',st.est.doors.proclaimed);
const f1=S.my.sh.fans; S.my.man.commercial.tix='premium'; tradWeekly();
ok('premium prices break a proclaimed tradition hard',!tradOn('doors')&&f1-S.my.sh.fans>=8,f1-S.my.sh.fans);
S.my.man.commercial.tix='balanced';
// 5. rival: only refused rival bids build it; selling to the rival breaks it
const rv=S.C[c.rival]; ok('a rival exists',!!rv);
if(rv){ for(let i=0;i<2;i++){ st.flags={rivalNo:1}; tradSeason(); } ok('two seasons of refused rival bids form the tradition',tradOn('rival'));
  const p=squadPlayers(c)[0]; transferPlayer(p,c,rv,1000); ok('selling to the rival breaks it',!tradOn('rival')&&st.past[0].k==='rival'); }
// 6. fading is quieter than breaking
st.est.own={since:S.year-3,origin:'test',proclaimed:false}; st.flags={signed:1}; const f2=S.my.sh.fans; tradSeason();
ok('Our own fades when the side is no longer local',!tradOn('own')&&st.past[0].how==='faded'&&f2-S.my.sh.fans<=1);
// 7. a successor inherits
st.est.books={since:S.year-6,origin:'test',proclaimed:false}; st.owner='someone-else'; tradSeason();
ok('a new chairman is told what they inherit',S.my.inbox.some(m=>m.title==='What you inherit'));
// 8. effects: local players more willing
st.est.own={since:S.year-5,origin:'test',proclaimed:false};
const loc=Object.values(S.PL).find(p=>p.loc&&!p.acad&&p.ab>clubAppeal(c)+15&&p.ab<=clubAppeal(c)+18);
ok('local players more willing to join',!loc||willingToJoin(loc,c));
// 9. retire and save round trip, panel renders
ACT.tradRetire({x:'own'}); ok('retiring records it',st.past[0].how==='retired');
const snap=JSON.parse(JSON.stringify(S)); ok('traditions survive JSON round trip',snap.my.trad&&snap.my.trad.past.length===st.past.length);
let h=''; try{ h=vGrowth(); }catch(e){ h='ERR '+e.message; } ok('identity screen shows The Club\\'s Way',/THE CLUB'S WAY/.test(h),h.slice(0,80));
console.log(JSON.stringify(out.filter(x=>!x.pass),null,1));const f=out.filter(x=>!x.pass);console.log(out.length+' checks, '+(f.length?f.length+' failed':'all passed'));if(f.length)process.exitCode=1;
`;
new Function('document','window','localStorage',js+'\n'+body)(doc,{addEventListener(){},__NM_TEST:1},{setItem(){},getItem(){return null},removeItem(){}});
