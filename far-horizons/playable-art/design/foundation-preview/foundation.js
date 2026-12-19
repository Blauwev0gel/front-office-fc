// F0 story and readability proof. Original narrative, existing FH art and economy.
// Isolated storage: never overwrite the live G2 voyage.
FH_G1.saveKey='far-horizons-foundation-preview-v1';
const foundationInitial=initial;
initial=function(){let n=foundationInitial();n.story={route:null,briefed:false,reviewed:null,completed:null,met:{}};n.notice='Speak to Rui at the harbour desk.';return n};
s=initial();clockSync();
const story=()=>s.story??=( {route:null,briefed:false,reviewed:null,completed:null,met:{}} );
const firstFreight=()=>s.jobHistory.find(h=>h.ok&&h.id==='porto-wine')||s.jobHistory.find(h=>h.ok);
const firstSurvey=()=>s.fieldHistory.find(h=>h.ok&&h.sites>=2&&h.id.startsWith('coast-0-'))||s.fieldHistory.find(h=>h.ok&&h.sites>=2);
function storyEvidence(){return story().route==='freight'?firstFreight():story().route==='survey'?firstSurvey():null}
const cast={
 harbour:{name:'Rui Cordeiro',portrait:'merchantPortrait'},
 tavern:{name:'Ivo Martins',portrait:'navigatorPortrait'},
 guildroom:{name:'Beatriz Rocha'},
 marketroom:{name:'Leonor Vale'}
};
const storyPortraits={'Rui Cordeiro':'merchantPortrait','Ivo Martins':'navigatorPortrait','Harbour Helper':'merchantPortrait','Navigator':'navigatorPortrait','Merchant':'merchantPortrait'};
const priorStoryTalk=talk;
talk=function(){
 if(s.port!==0){
   if(s.scene==='guildroom'&&ports[s.port].name==='Porto'){
     speak('Mateus Faria',[s.tradeJob?.to==='Porto'?'Your cargo is expected. Let us inspect it.':'What can you carry for our merchants?'],()=>open('guild'));return;
   }
   if(s.scene==='guildroom'){speak('Guild clerk',[s.tradeJob?'Check your freight terms.':'Ask about contracts in this port.'],()=>open('guild'));return}
   if(s.scene==='tavern'){speak('Tavern keeper',['We hear news from passing ships. Ask about trade or the coast.'],()=>open('tavern'));return}
   if(s.scene==='harbour'){speak('Harbour officer',[ports[s.port].name+'. Check your stores before casting off.'],()=>open('dock'));return}
   return priorStoryTalk();
 }
 const t=story(),r=s.scene;t.met??={};
 if(r==='harbour'){
   if(!t.briefed){
     speak(cast.harbour.name,['Duarte Faro! Your mentor entrusted his caravel to you.','Small captains need a route they can trust.','Bring me proof, and I will vouch for you.','Freight or a coastal survey? The choice is yours.'],()=>{t.briefed=true;open('dock')});return
   }
   if(t.route&&storyEvidence()&&!t.reviewed){
     const route=t.route,e=storyEvidence();
     speak(cast.harbour.name,route==='freight'?['A delivery on time. Good. Now we need a safe coast.','Visit Ivo for a coastal lead. File your survey at the guild.']:['Two soundings filed. Good. Now prove the route pays.','Ask Beatriz about a freight contract at the guild.'],()=>{t.reviewed={route,id:e.id,minute:s.minute};logEntry('Rui reviewed '+route+' evidence.');open('dock')});return
   }
   if(t.reviewed&&!t.completed&&firstFreight()&&firstSurvey()){
     speak(cast.harbour.name,['A paying cargo and a useful chart. The coastal captains can judge this route for themselves.','You have earned my recommendation, Duarte.'],()=>{t.completed={minute:s.minute,freight:firstFreight().id,survey:firstSurvey().id};logEntry('Coastal promise fulfilled.');open('dock')});return
   }
   speak(cast.harbour.name,[t.reviewed?'Keep the crew safe, Duarte. The route depends on you.':t.route?'Good to see you, Duarte. Check the stores before you leave.':'Choose your first voyage at my desk.'],()=>open('dock'));return;
 }
 if(r==='guildroom'){
   speak(cast.guildroom.name,[s.tradeJob?'The ledger records your freight and its deadline.':s.field?'Your survey needs two distinct stations. Return here to file the chart.':t.route==='survey'?'Ivo may know the uncertain shallows. Bring me his report before we sign.':'The wine merchants in Porto need a reliable captain. Read the terms before signing.'],()=>open('guild'));return
 }
 if(r==='tavern'){
   speak(cast.tavern.name,t.met.ivo?['Reports grow old quickly. What do you need to know?']:['I lost a cargo on an unmarked shoal. I trade in reports now, not promises.','Ask me about local trade or the coast.'],()=>{t.met.ivo=true;open('tavern')});return
 }
 if(r==='marketroom'){
   speak(cast.marketroom.name,[s.tradeJob?'Your contract cargo must fit alongside the crew stores.':'Look at the prices and available stock before buying.'],()=>open('market'));return
 }
 return priorStoryTalk();
};
// Locals give local knowledge; they do not repeat a specific Lisbon rumour in every port.
const priorStoryPeople=npcPositions;
npcPositions=function(){return priorStoryPeople().map(p=>{
 if(s.port===0&&p.name==='Deckhand')return {...p,name:'Nuno Reis',lines:[reserve('food')<3||reserve('water')<3?'Captain, we have less than three days of stores.':'The crew is ready. Rui can provision us for the passage.']};
 if(p.name==='Market customer')return {...p,lines:[ports[s.port].name+' traders know their own prices. Ask at the market.']};
 if(p.name==='Traveller')return {...p,lines:['Passing sailors have news of nearby harbours. Ask the keeper.']};
 return p;
})};
// A separate story record, made of facts in the live freight and field histories.
function storyLines(){
 const t=story();if(!t.route)return ['Earn trust along the coast.','Choose your first proof.'];
 const e=storyEvidence(),other=t.route==='freight'?firstSurvey():firstFreight();
 if(t.completed)return ['Coastal promise fulfilled.','Freight and chart accepted.','Chapter two is not authored.'];
 if(t.reviewed&&other)return ['Both proofs recorded.','Return to Rui in Lisbon.'];
 if(t.reviewed)return ['First proof reviewed by Rui.',t.route==='freight'?'Next: two shore stations.':'Next: deliver guild freight.',t.route==='freight'?'Tavern > Guild cartography.':'Guild > read freight terms.'];
 if(e)return ['First proof recorded.','Return to Rui in Lisbon.'];
 if(t.route==='freight')return ['First proof: carry freight.',s.tradeJob?'Read your freight terms.':'Ask the guild for freight.'];
 return ['First proof: coastal survey.',s.field?'Two stations; file at guild.':'Tavern: ask about the coast.',s.field?'Return to commissioning port.':'Then visit guild cartography.'];
}
function chooseStory(route){let t=story();if(t.reviewed||storyEvidence()||s.tradeJob||s.field)return;t.route=route;logEntry('Duarte chose '+route+' as first proof.');open('storyF0')}
const priorStoryMenu=menu;
menu=function(){
 const t=story(),m=s.menu;
 if(m==='storyF0'||m==='storyChoiceF0'){
   let items=[];
   if(!t.reviewed&&!storyEvidence()&&!s.tradeJob&&!s.field)items=(!t.route||m==='storyChoiceF0')?[['Start with freight',()=>chooseStory('freight')],['Start with a survey',()=>chooseStory('survey')]]:[['Change first proof',()=>open('storyChoiceF0')]];
   return {title:'Duarte Faro',lines:m==='storyChoiceF0'?['Choose your first proof.']:storyLines(),items:[...items,['Back',back]],draw:drawStoryRecord};
 }
 const a=priorStoryMenu();
 if(m==='dock'&&s.port===0){a.items.unshift([t.route?'Your coastal promise':'Choose your first voyage',()=>open('storyF0')])}
 if(m==='status')a.items.unshift(['Your coastal promise',()=>open('storyF0')]);
 return a;
};
// Compact 8x8 bitmap cells, original 5x7 letterforms. Pixel placements, not browser fonts.
const f0Alphabet={
 A:'01110/10001/10001/11111/10001/10001/10001',B:'11110/10001/10001/11110/10001/10001/11110',C:'01111/10000/10000/10000/10000/10000/01111',D:'11110/10001/10001/10001/10001/10001/11110',E:'11111/10000/10000/11110/10000/10000/11111',F:'11111/10000/10000/11110/10000/10000/10000',G:'01111/10000/10000/10111/10001/10001/01111',H:'10001/10001/10001/11111/10001/10001/10001',I:'111/010/010/010/010/010/111',J:'00111/00010/00010/00010/10010/10010/01100',K:'10001/10010/10100/11000/10100/10010/10001',L:'10000/10000/10000/10000/10000/10000/11111',M:'10001/11011/10101/10101/10001/10001/10001',N:'10001/11001/10101/10011/10001/10001/10001',O:'01110/10001/10001/10001/10001/10001/01110',P:'11110/10001/10001/11110/10000/10000/10000',Q:'01110/10001/10001/10001/10101/10010/01101',R:'11110/10001/10001/11110/10100/10010/10001',S:'01111/10000/10000/01110/00001/00001/11110',T:'11111/00100/00100/00100/00100/00100/00100',U:'10001/10001/10001/10001/10001/10001/01110',V:'10001/10001/10001/10001/10001/01010/00100',W:'10001/10001/10001/10101/10101/11011/10001',X:'10001/10001/01010/00100/01010/10001/10001',Y:'10001/10001/01010/00100/00100/00100/00100',Z:'11111/00001/00010/00100/01000/10000/11111',
 a:'00000/00000/01110/00001/01111/10001/01111',b:'10000/10000/10110/11001/10001/10001/11110',c:'00000/00000/01111/10000/10000/10000/01111',d:'00001/00001/01101/10011/10001/10001/01111',e:'00000/00000/01110/10001/11111/10000/01111',f:'00110/01001/01000/11110/01000/01000/01000',g:'00000/00000/01111/10001/10001/01111/00001/01110',h:'10000/10000/10110/11001/10001/10001/10001',i:'010/000/110/010/010/010/111',j:'0010/0000/0110/0010/0010/0010/1010/0100',k:'10000/10000/10010/10100/11000/10100/10010',l:'110/010/010/010/010/010/111',m:'00000/00000/11010/10101/10101/10101/10101',n:'00000/00000/10110/11001/10001/10001/10001',o:'00000/00000/01110/10001/10001/10001/01110',p:'00000/00000/11110/10001/10001/11110/10000/10000',q:'00000/00000/01111/10001/10001/01111/00001/00001',r:'00000/00000/10110/11001/10000/10000/10000',s:'00000/00000/01111/10000/01110/00001/11110',t:'01000/01000/11110/01000/01000/01001/00110',u:'00000/00000/10001/10001/10001/10011/01101',v:'00000/00000/10001/10001/10001/01010/00100',w:'00000/00000/10001/10001/10101/10101/01010',x:'00000/00000/10001/01010/00100/01010/10001',y:'00000/00000/10001/10001/10001/01111/00001/01110',z:'00000/00000/11111/00010/00100/01000/11111',
 '0':'01110/10001/10011/10101/11001/10001/01110','1':'010/110/010/010/010/010/111','2':'01110/10001/00001/00010/00100/01000/11111','3':'11110/00001/00001/01110/00001/00001/11110','4':'00010/00110/01010/10010/11111/00010/00010','5':'11111/10000/10000/11110/00001/00001/11110','6':'01110/10000/10000/11110/10001/10001/01110','7':'11111/00001/00010/00100/01000/01000/01000','8':'01110/10001/10001/01110/10001/10001/01110','9':'01110/10001/10001/01111/00001/00001/01110',
 '.':'0/0/0/0/0/0/1',',':'0/0/0/0/0/1/1/1',':':'0/0/1/0/0/1/0','!':'1/1/1/1/1/0/1','?':'01110/10001/00010/00100/00100/00000/00100','-':'000/000/000/111','>':'100/010/001/010/100','/':'00001/00001/00010/00100/01000/10000/10000',"'":'1/1/1','&':'01100/10010/10100/01000/10101/10010/01101'
};
function f0Text(t,x,y,c='#291808'){for(let ch of String(t)){let pat=ch===' '?null:f0Alphabet[ch]||f0Alphabet[ch.toUpperCase()]||f0Alphabet['?'];if(pat)pat.split('/').forEach((row,j)=>[...row].forEach((v,i)=>{if(v==='1')fill(x+i,y+j,1,1,c)}));x+=8}}
// Four tones including transparent corners. Notched 8px edge segments; no dots or noisy body.
function f0Panel(x,y,w,h){
 const ink='#291808',paper='#e6d6ad',hi='#f7efe0';
 fill(x+2,y+h,w-2,2,ink);fill(x+w,y+2,2,h-2,ink);
 fill(x+2,y,w-4,h,ink);fill(x,y+2,w,h-4,ink);
 fill(x+2,y+2,w-4,h-4,hi);
 fill(x+4,y+4,w-8,h-8,ink);
 fill(x+5,y+5,w-10,h-10,paper);
}
function drawStoryRecord(m){
 let lines=m.lines.flatMap(t=>wrapText(t,28)),h=24+16*(lines.length+m.items.length),y=216-h;
 f0Panel(8,y,240,h);f0Text(m.title,16,y+8);
 let yy=y+24;for(let l of lines){f0Text(l,16,yy);yy+=16}
 m.items.forEach((a,i)=>{if(s.sel===i)fill(16,yy-2,224,12,'#f7efe0');f0Text((s.sel===i?'> ':'  ')+a[0],16,yy);yy+=16});
}
// Every page is split before rendering, never clipped. Existing portraits remain native 40x48.
const foundationSpeak=speak;
speak=function(who,pages,after){
 const cols=storyPortraits[who]?21:28;
 const out=[];for(let p of pages){let a=wrapText(p.replace(/[’‘]/g,"'").replace(/[–—]/g,'-'),cols);let remaining=a.length,offset=0;while(remaining){let n=Math.ceil(remaining/Math.ceil(remaining/3));out.push(a.slice(offset,offset+n).join('\n'));offset+=n;remaining-=n}}
 foundationSpeak(who,out,after)
};
dialoguePaper=function(d){
 let portrait=art[storyPortraits[d.who]],x=portrait?72:16,y=128;
 f0Panel(8,y,240,88);
 if(portrait){fill(16,y+16,42,50,'#291808');g.drawImage(portrait,17,y+17,40,48)}
 f0Text(d.who,x,y+8);
 let lines=d.pages[d.index].split('\n');lines.forEach((l,i)=>f0Text(l,x,y+24+i*16));
 f0Text(d.index+1<d.pages.length?'A >':'A',216,y+72);
};

const f0Draw=draw;draw=function(){f0Draw();if(!s.menu&&!s.dialog&&s.port===0&&cast[s.scene])$('tip').textContent='Approach '+cast[s.scene].name+' · A to talk · B to leave.';};
