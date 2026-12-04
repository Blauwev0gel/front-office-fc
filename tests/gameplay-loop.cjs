// Gameplay orchestration: node tests/gameplay-loop.cjs playtest/chatgpt.html
const fs=require('node:fs');
const html=fs.readFileSync(process.argv[2]||'playtest/chatgpt.html','utf8');
const js=html.slice(html.indexOf('<script>')+8,html.lastIndexOf('</script>'));
const body=`
openModal=()=>{};closeModal=()=>{};render=()=>{};autosave=()=>{};toast=()=>{};
newWorld(12531);foundClub({town:0,name:'Test FC',short:'TFC',col:['#fff','#000'],pat:'plain',bg:'industrialist',prio:'academy',fn:'Test',ln:'Owner'});setupSeason();for(const role of ROLES)appointStaff(role,S.setupCands[role][0]);migrate();
const w=cw();w.req=[];
const rr=cwRequest('finance','cash',{},'Cash decision','Review cash',[['Accept','accept'],['Freeze','freeze']],'accept',true);
const mm=S.my.inbox.find(m=>m.cwLink?.request===rr.id);
w.meet={t:S.t,open:true,name:'Test',agenda:[{k:'req',rid:rr.id,opts:rr.opts},{k:'gap',title:'Squad',opts:[['Wait','wait']]}],decided:{}};
const checks={home:officeDeskHTML().includes(rr.id),fullHome:vHome().includes(rr.id),dept:officeDepartmentsHTML().includes('data-a="dept"'),link:officeWorkLink(mm).includes(rr.id),dedup:officeItems().filter(x=>x.id===rr.id).length===1,meeting:officeItems().some(x=>x.kind==='cwOfficeMeeting')};
cwResolve(rr.id,'invalid');checks.invalid=w.req.includes(rr)&&!w.meet.decided[0];
cwResolve(rr.id,'freeze');checks.closed=!officeItems().some(x=>x.id===rr.id)&&w.meet.decided[0]==='freeze'&&officeWorkLink(mm).includes('closed');
checks.freeze=w.freeze===S.t+12;
cwResolve(rr.id,'accept');checks.noReplay=w.meet.decided[0]==='freeze';
S=JSON.parse(JSON.stringify(S));migrate();checks.roundtrip=officeItems().some(x=>x.kind==='cwOfficeMeeting')&&!officeItems().some(x=>x.id===rr.id);
delete S.my.work;migrate();checks.oldSave=typeof vHome()==='string'&&Array.isArray(officeItems());
return checks;`;
const doc={addEventListener(){},getElementById(){return null},querySelector(){return null},querySelectorAll(){return[]},body:{}};
const checks=new Function('document','window','localStorage',js+'\\n'+body)(doc,{addEventListener(){},__NM_TEST:1},{setItem(){},getItem(){return null},removeItem(){}});
for(const [k,v] of Object.entries(checks))console.log((v?'PASS ':'FAIL ')+k);
process.exit(Object.values(checks).every(Boolean)?0:1);
