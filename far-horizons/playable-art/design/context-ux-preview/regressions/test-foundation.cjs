const assert=require('node:assert/strict'),path=require('path'),fs=require('fs');
const {loadGame}=require(process.env.FH_HARNESS||'../../../tests/vm-harness.cjs');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const root=__dirname;
(async()=>{
const h=await loadGame(path.join(root,'../index.html')), {F,choose,dialog,press}=h,S=()=>F.state;
const snap=n=>h.snap(path.join(root,n+'-native.png'));
const p=n=>F.ports.findIndex(x=>x.name===n);
const enter=room=>{let d=F.doors.town.find(x=>x.room===room)||F.doors.district.find(x=>x.room===room);F.changeScene(F.doors.town.includes(d)?'town':'district',d.x,d.y);F.interact();for(let i=0;i<24&&!F.nearCounter();i++)press('ArrowUp',10);assert(F.nearCounter());F.interact();dialog()};
let original=[S().gold,S().foodUnits,S().minute,S().known.length];
F.interact();assert.equal(S().dialog.who,'Rui Cordeiro');snap('01-opening');dialog();assert.equal(S().menu,'dock');
choose('Promise');dialog();snap('02-choice');
choose('Start with freight');assert.equal(S().story.route,'freight');assert.deepEqual([S().gold,S().foodUnits,S().minute,S().known.length],original);snap('03-objective');
F.back();F.back();enter('guildroom');choose('Freight');choose('Accept commission');choose('Sign commission');assert(S().tradeJob);
enter('marketroom');choose('Buy');choose('Wine');for(let n=1;n<4;n++)press('ArrowUp',1);choose('Confirm order');enter('harbour');
function sail(name){F.plot(p(name));choose('Set course');if(S().menu==='castOffCX')choose('Depart');if(S().menu==='riskG1')choose('Accept');let n=0;while(!(S().anchored&&!S().route.length)&&!S().failed&&n<100000){F.simulate(30);n+=30;if(S().menu==='weather')choose('Reef');else if(S().menu&&!S().failed)F.back()}assert(!S().failed);F.interact();assert.equal(S().scene,'town');assert.equal(S().port,p(name))}
sail('Porto');enter('guildroom');choose('Freight');choose('Deliver wine');assert(S().jobHistory.some(x=>x.ok));assert(!S().story.reviewed);
F.open('status');choose('Your coastal promise');assert(F.menu().lines.includes('Return to Rui in Lisbon.'));snap('04-return');
enter('harbour');choose('Stores');choose('Supply all');choose('Yes');F.back();F.back();sail('Lisbon');enter('harbour');assert.equal(S().story.reviewed.route,'freight');assert.equal(S().story.reviewed.id,'porto-wine');choose('Promise');snap('05-next');assert(F.menu().lines.includes('Next: two shore stations.'));F.saveG1();let j=JSON.stringify(S().story);assert(F.loadG1());assert.equal(JSON.stringify(S().story),j);
const b=await loadGame(path.join(root,'../index.html'));b.F.interact();b.dialog();b.choose('Promise');b.dialog();b.choose('Start with a survey');assert.equal(b.F.state.story.route,'survey');b.choose('Back');assert(!b.F.state.field);assert.equal(b.F.state.gold,1200);
b.F.open('tavern');b.choose('Coast');b.F.open('fieldDeskG2');b.choose('Survey commission');b.choose('Sign survey charter');assert(b.F.state.field);assert(!b.F.state.story.reviewed);
console.log('PASS original opening, branch selection, no free resources, real freight delivery and return, next objective, persistence, survey charter starts and remains uncompleted.');
for(let n of ['01-opening','02-choice','03-objective','04-return','05-next']){
 let im=await loadImage(path.join(root,n+'-native.png')),c=createCanvas(1024,896),g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(im,0,0,1024,896);fs.writeFileSync(path.join(root,n+'-4x.png'),c.toBuffer('image/png'));
}
})().catch(e=>{console.error(e);process.exit(1)})
