'use strict';
const fs=require('node:fs');
const html=fs.readFileSync(process.argv[2]||'playtest/chatgpt.html','utf8'),js=html.slice(html.indexOf('<script>')+8,html.lastIndexOf('</script>'));
const doc={addEventListener(){},getElementById(){return null},querySelector(){return null},querySelectorAll(){return[]},body:{}};
const body=
`
openModal=()=>{};closeModal=()=>{};render=()=>{};showPaper=()=>{};autosave=()=>{};toast=()=>{};
const out=[],ok=(n,v)=>out.push({n,pass:!!v});
Date.now=()=>321;Math.random=()=>0.1234;
startWizard();wizardAct({x:'quick'});const base=JSON.stringify(S);
ok('opening before the first week advances',S.week===1&&cw().meet?.name==='Transfer summer');
ok('one opening invitation',S.my.inbox.filter(m=>m.title==='Transfer summer — planning table').length===1);
ok('opening on Needs you',officeDeskHTML().includes('Transfer summer'));
ok('selection, finance and table visible in generated markup',/SQUAD DEPTH/.test(cwMeetingHTML())&&/Finance clears/.test(cwMeetingHTML())&&/AT THE TABLE/.test(cwMeetingHTML()));
ok('no phantom DoF',!staff('dof')&&!tsViews(squadNeeds(myClub())[0]).some(v=>v.role==='Director of Football'));
const m=cw().meet,ix=m.agenda.findIndex(a=>a.type==='priority'),p=m.agenda[ix]?.opts[0][1];
cwDecideItem(ix,p);ok('priority changes authoritative desk and creates commitment',desk().priority?.pos===p.slice(4)&&cw().commits.some(c=>c.effect==='priority'));
const count=cw().commits.length;cwDecideItem(ix,p);ok('no repeated commitment',cw().commits.length===count);
const fi=m.agenda.findIndex(a=>a.type==='focus');if(fi>=0){cwDecideItem(fi,'focus:bargain');ok('focus uses existing mandate',S.my.man.dof.focus==='bargain');}
const realLock=boardLocked;boardLocked=(k,key)=>k==='dof'&&key==='focus'||realLock(k,key);
ok('locked focus not offered',!tsAgenda().some(a=>a.type==='focus'));boardLocked=realLock;
const cash=S.my.cash,wage=S.my.budget.wage;const block=m.agenda.findIndex(a=>a.type==='unblock');if(block>=0){cwDecideItem(block,'none');ok('keep limits does not spend or increase wages',cash===S.my.cash&&wage===S.my.budget.wage);}
ok('finance figures match the existing policy',tsViews(squadNeeds(myClub())[0]).find(v=>/Finance|books/.test(v.role)).txt.includes(money(recruitmentPolicy().room)));
ACT.cwMeetStaff();ok('delegation closes meeting',!cw().meet.open);
advance();ok('no duplicate opening notices',!S.my.inbox.some(x=>x.title==='Transfer window open'||x.title.startsWith('Season briefing')||x.tpl==='deskAsk'&&['summer','unblock','scout'].includes(x.ctx?.kind)));
advance();ok('week 2 has no duplicate gap meeting',!cw().meet.open||!cw().meet.agenda.some(x=>x.k==='gap'));
S=JSON.parse(base);advance();S=JSON.parse(JSON.stringify(S));migrate();ok('mid-window save loads and preserves meeting',cw().meet?.transfer&&desk().win.start===1);
delete S.my.desk.win.transferMeeting;delete cw().meet.transfer;migrate();ok('legacy mid-window state preserved',!cw().meet.transfer&&desk().win.start===1);
S=JSON.parse(base);S.week=26;S.t=25;cw().meet=null;desk().win=null;const sn=squadNeeds;squadNeeds=()=>[];tsOpen();ok('winter no need creates no meeting',!cw().meet?.open);squadNeeds=sn;
return out;
`;
const run=new Function('document','window','localStorage',js+'\n'+body);
const result=run(doc,{addEventListener(){},__NM_TEST:1},{getItem(){return null},setItem(){},removeItem(){}});
for(const x of result)console.log((x.pass?'PASS ':'FAIL ')+x.n);
console.log(result.filter(x=>x.pass).length+'/'+result.length+' passed');if(result.some(x=>!x.pass))process.exitCode=1;
