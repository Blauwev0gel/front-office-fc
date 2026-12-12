
const PS_WEEKS=['Back at the club','First friendly','Testing ourselves','Kit launch & inspection','Fixture list','Dress rehearsal'];
function psState(){return S.ps}
function psLog(c,title,detail,from='secretary'){note(c,title,detail);c.news[0].from=from;psState().log.unshift({week:psState().week,title,detail,from});}
function psInit(c){
 if(S.ps)return;
 if(!S.fs?.cap)fsInit();
 const F=fs(),P=S.ps={week:1,intro:false,done:false,played:false,log:[],reports:[],candidates:[],bid:null,bidCount:0,inspection:null,tickets:null,interview:null,free:null,interim:null,departed:[],coach:null,startingCash:c.cash,startingSquad:c.players.slice(),startingCapacity:c.capacity};
 const interim=makeStaff('coach',ri(43,58),c.id,ri(0,2));interim.name=pick(first)+' '+pick(names);interim.wage=1.1;interim.term=42;interim.interim=true;interim.ambition=ri(40,95);interim.support=ri(42,70);interim.career=['Northport youth coach'];interim.phil=interim.development>=53?'young':'ready';c.staff.coach=interim.id;P.interim=interim.id;
 const sq=squad(c),talent=sq.filter(p=>p.age<=23).sort((a,b)=>roleSkill(b)-roleSkill(a))[0]||sq.slice().sort((a,b)=>a.age-b.age)[0];P.talent=talent.id;
 const captain=player(F.cap);if(captain)captain.contract=ri(8,20);for(const p of sq){p.fitness=ri(55,91);p.coachBond=ri(30,95);if(p!==captain&&rng()<.15)p.contract=ri(7,18);if(rng()<.075)p.injury=ri(1,3);}
 const leave=sq.filter(p=>p.id!==F.cap&&p.ambition>=78&&p.coachBond>=80&&sq.filter(x=>x.pos===p.pos).length>2).sort((a,b)=>b.ambition-a.ambition)[0];
 if(leave&&rng()<.55){const buyer=S.clubs.filter(o=>o.id!==c.id&&o.tier<c.tier&&canSpend(o,marketValue(leave),leave.wage+.2)).sort((a,b)=>b.cash-a.cash)[0];if(buyer){let fee=marketValue(leave),old=person(buyer,'coach'),former=makeStaff('coach',ri(55,64),null,ri(0,2)),severance=old?Math.round(old.wage*4):0;former.career=['Previously Northport head coach'];if(canSpend(buyer,fee+severance+2,leave.wage+.2+former.wage-(old?.wage||0))){if(old){finance(buyer,'coach severance',-severance,old.name);old.club=null;delete buyer.staff.coach;}let e=hire(buyer,'coach',former.id);if(!e){sellPlayer(c,leave,buyer,fee,null);P.departed.push(leave.name+' followed '+former.name+' to '+buyer.name+' for '+money(fee));}else if(old){old.club=buyer.id;buyer.staff.coach=old.id;finance(buyer,'severance reversal',severance,old.name);}}}}
 P.groundCondition=ri(42,98);P.groundLoss=Math.round(standCaps(c).East*(100-P.groundCondition)/100/25)*25;P.groundCost=Math.round(8+P.groundLoss*.075);
 let peers=S.clubs.filter(o=>o.tier===c.tier&&o.id!==c.id).map(o=>o.id),take=()=>peers.splice(ri(0,peers.length-1),1)[0];P.opponents=[null,'amateur',take(),pick(S.clubs.filter(o=>o.tier===1)).id,take(),take()];
 rec(c).auth='me';psLog(c,'The caretaker takes training',interim.name+' wants the permanent job. The captain says roughly '+interim.support+'% of the dressing room favour him. No permanent appointment has been made.','coach');
 psLog(c,'Return to training',squad(c).map(p=>p).sort((a,b)=>a.fitness-b.fitness).slice(0,4).map(p=>p.name+' '+p.fitness+'%'+(p.injury?' (injured)':'')).join('; ')+'. The chief scout will compare the squad after the friendlies.','coach');
 for(const d of P.departed)psLog(c,'Summer departure',d,'scout');psMarket(c);save();
}
function psMarket(c){
 const P=psState(), interim=staff(P.interim);
 if(!P.candidates.length)P.candidates.push({id:interim.id,week:1,background:'Youth coach at Northport; first senior job',ask:Math.round((interim.wage+.5)*10)/10,budget:0,say:false,interview:false,ref:false,status:'available',patience:6});
 if(P.coach)return;
 const available=Object.values(S.staff).filter(st=>st.role==='coach'&&st.club===null&&!P.candidates.some(x=>x.id===st.id));
 if(P.week<=4&&available.length){let st=pick(available),background=pick(['Assistant seeking a first senior job','Former promotion-winning coach, recently out of contract','Dismissed after a disagreement over recruitment','Experienced lower-division coach seeking a rebuild']);st.career=[background];let budget=st.ability>=60?25:0,say=st.network>=55&&rng()<.65;P.candidates.push({id:st.id,week:P.week,background,ask:st.wage,budget,say,interview:false,ref:false,status:'available',patience:ri(2,4)});psLog(c,'Application: '+st.name,background+'. '+money(st.wage)+'/week indicative terms.','secretary');}
 for(const a of P.candidates.filter(x=>x.id!==P.interim&&x.status==='available'&&P.week-x.week>=x.patience)){
  const st=staff(a.id);if(!st||st.club!==null){a.status='gone';continue;}
  const rivals=S.clubs.filter(o=>o.id!==c.id&&o.tier>=1&&person(o,'coach')&&person(o,'coach').ability+5<st.ability&&canSpend(o,Math.round(person(o,'coach').wage*4+2),st.wage-person(o,'coach').wage)).sort((a,b)=>person(a,'coach').ability-person(b,'coach').ability);
  if(rivals.length&&rng()<.8){let o=rivals[0],old=person(o,'coach');finance(o,'coach severance',-Math.round(old.wage*4),old.name);old.club=null;delete o.staff.coach;let err=hire(o,'coach',st.id);if(!err){a.status='gone';psLog(c,'Candidate signs elsewhere',st.name+' accepted '+o.name+' after their board replaced '+old.name+'.','secretary');}else{old.club=o.id;o.staff.coach=old.id;finance(o,'severance reversal',Math.round(old.wage*4),old.name);}}
  if(a.status==='available'&&P.week-a.week>=a.patience+1){a.status='withdrawn';psLog(c,'Application withdrawn',st.name+' has withdrawn after waiting for an offer.','secretary');}
 }
}
function psBid(c){
 const P=psState();if(P.bid||P.bidCount>=2||P.week<2||P.week>5)return;
 let possible=[];
 for(const o of S.clubs.filter(o=>o.id!==c.id&&o.tier>=c.tier-1)){
  const shape=shapes[person(o,'coach')?.shape||'4-4-2'];
  for(const pos of R){let peers=squad(o).filter(p=>p.pos===pos&&!p.injury),need=shape[R.indexOf(pos)];let firstTeam=peers.slice().sort((a,b)=>roleSkill(b)-roleSkill(a)).slice(0,need),weak=peers.length<=need+1||avg(firstTeam.map(roleSkill))<norms(o)[pos]-3;
   if(!weak)continue;
   for(const p of squad(c).filter(p=>p.pos===pos&&!p.injury&&p.age<=29&&squad(c).filter(x=>x.pos===pos).length>need)){
    let fee=Math.round(marketValue(p)*(1+ri(0,22)/100));let floor=peers.length<=need+1?Math.max(42,avg(firstTeam.map(roleSkill))-4):avg(firstTeam.map(roleSkill))+3;if(roleSkill(p)<floor||!canSpend(o,fee,p.wage+.2))continue;
    possible.push({p,o,fee,reason:peers.length<=need+1?'only '+peers.length+' fit '+pos+' for '+need+' starting places':'their current '+pos+' group is below the division standard'});
   }
  }
 }
 if(!possible.length||rng()>.44)return;
 const z=pick(possible),p=z.p,o=z.o;P.bid={pid:p.id,buyer:o.id,fee:z.fee,reason:z.reason,week:P.week,due:Math.min(6,P.week+1),counter:false};P.bidCount++;p.morale=clamp(p.morale-(p.ambition>65?5:0),20,100);
 psLog(c,'Transfer offer: '+p.name,o.name+' offers '+money(z.fee)+' because '+z.reason+'. '+(p.ambition>65?'His agent wants the offer considered.':'He is willing to stay.'),'scout');
}
function psFree(c){const P=psState();if(P.week!==3||rng()>.65)return;let weak=squadPlan(c).sort((a,b)=>b.score-a.score)[0],p=makePlayer({id:null},weak.pos,ri(46,57),ri(26,33));p.freeSince=tick();P.free={id:p.id,wage:p.wage,expires:5};psLog(c,'Free agent: '+p.name,'An agent offers a '+p.age+'-year-old '+p.pos+' at '+money(p.wage)+'/week, no transfer fee. The scout has only an initial view.','scout');}
function psFriendly(c){
 const P=psState(),week=P.week,oid=P.opponents[week-1],original=S;
 if(week<2||P.played)return 'No friendly left this week.';
 let r,namesById,oppName,side,coach=person(c,'coach');
 // Run the actual match engine in an isolated world copy, then commit only physical and match-observation state.
 try{
  S=JSON.parse(JSON.stringify(original));const ours=club();let other;
  if(oid==='amateur'){other={...JSON.parse(JSON.stringify(ours)),id:S.clubs.length,name:'Northport Amateurs',short:'Amateurs',tier:2,players:[],staff:{},academy:{level:0,players:[]},news:[],cases:[],ledger:[],matches:[],cash:100,capacity:900,fans:350,points:0,gf:0,ga:0,w:0,d:0,l:0,form:[],project:null,projectReview:null,com:null,rec:null};S.clubs.push(other);for(let k=0;k<17;k++){let p=makePlayer(other,k<2?'GK':k<8?'DEF':k<13?'MID':'FWD',ri(32,43));other.players.push(p.id);}}
  else other=S.clubs[oid];
  let away=week===4||week===5;side=away?1:0;oppName=other.name;
  r=playFixture({id:'friendly-1996-'+week,home:away?other.id:ours.id,away:away?ours.id:other.id,played:false,friendly:true});
  namesById=Object.fromEntries(r.lineups[side].map(i=>[i,player(i).name]));
  const simulated=S;S=original;S.seed=simulated.seed;
  for(const i of c.players){let a=S.players[i],b=simulated.players[i];if(b){for(const k of ['fitness','injury','form','morale'])a[k]=b[k];}}
  if(oid!=='amateur')for(const i of S.clubs[oid].players){let a=S.players[i],b=simulated.players[i];if(b){for(const k of ['fitness','injury','form','morale'])a[k]=b[k];}}
 }finally{S=original;}
 const g=r.score[side],ag=r.score[1-side],ranked=r.lineups[side].slice().sort((a,b)=>(r.ratings[b]||0)-(r.ratings[a]||0));
 const recd={week,opponent:oppName,home:side===0,score:[g,ag],xg:[r.xg[side],r.xg[1-side]],lineup:r.lineups[side].map(i=>({id:i,name:namesById[i],rating:r.ratings[i],position:player(i)?.pos})),best:namesById[ranked[0]],worst:namesById[ranked.at(-1)],coach:coach?.name||'Caretaker',shape:r.shapes[side],style:r.styles[side],injuries:squad(c).filter(p=>p.injury).map(p=>p.name+' ('+p.injury+'w)')};
 P.reports.push(recd);P.played=true;
 if(coach?.id===P.interim&&coach.interim){coach.support=clamp(coach.support+(g>ag?6:g<ag?-5:1)+(recd.lineup.filter(x=>player(x.id)?.age<=22).length>=3?2:0),10,95);coach.trust=coach.support;}
 let gate=side===0?Math.round(Math.min(c.capacity,c.fans*(week===2?.18:.32))*6/100)/10:0;if(gate)finance(c,'friendly gate',gate,oppName);
 c.fans=clamp(c.fans+(g>ag?ri(5,25):g<ag?-ri(0,12):4),500,50000);
 psLog(c,'Friendly: '+g+'–'+ag+' vs '+oppName,`${recd.coach} used ${recd.shape} / ${recd.style}. ${recd.best||'No player'} stood out; ${recd.worst||'no player'} struggled. xG ${recd.xg.join('–')}. One friendly is a small sample.`,'coach');
 event('friendly',c.id,{week,opponent:oppName,score:[g,ag]});save();return '';
}
function psInstallCoach(c,a){
 const P=psState(),st=staff(a.id),old=person(c,'coach');if(P.coach||a.status!=='available'||!a.interview||!st||(st.club!==null&&st.id!==P.interim))return 'Candidate unavailable. Interview first.';
 let returns=old&&old.id!==st.id&&(old.ambition+(old.support||50)<148);let delta=a.ask-(returns?0:(old?.wage||0));if(!canSpend(c,2,delta)||c.cash-reserved(c)-finReserve(c)-2<a.budget)return 'The terms would breach the wage or cash reserve.';
 if(a.id!==P.interim&&st.ability>=65&&forecast(c).end<0&&!a.ref){a.status='withdrawn';psLog(c,'Offer refused',st.name+' declined because the financial plan is unconvincing.','secretary');return '';}
 if(old&&old.id!==st.id){let support=old.support||50,resent=old.ambition+support;delete c.staff.coach;if(resent>=148){old.club=null;old.interim=false;for(const p of squad(c))p.morale=clamp(p.morale-(support>=60?7:3),20,100);P.interimOutcome='left the club';}
 else {old.role='youth';old.interim=false;old.resentful=resent>=110;old.term=42;c.staff.youth=old.id;P.interimOutcome=old.resentful?'returned to youth coaching resentfully':'returned to youth coaching';if(old.resentful)for(const p of squad(c))p.morale=clamp(p.morale-3,20,100);}
 psLog(c,'Caretaker decision',old.name+' '+P.interimOutcome+'. Dressing-room support was '+support+'%.','coach');}
 if(st.id!==P.interim){let e=hire(c,'coach',st.id);if(e)return e;}else{finance(c,'coach appointment',-2,st.name);st.term=42;st.interim=false;st.trust=70;event('hire',c.id,{staff:st.id,role:'coach'});}
 st.wage=a.ask;st.transferSay=a.say;P.coach=st.id;a.status='appointed';P.candidates.filter(x=>x!==a&&x.status==='available').forEach(x=>x.status='closed');
 if(a.budget){rec(c).budget=Math.max(rec(c).budget,a.budget);psAgreement(c,'coach-budget',a.budget,'Transfer budget of '+money(a.budget)+' for '+st.name,'promo',st.id);}
 if(a.say){psAgreement(c,'coach-say',1,st.name+' has a say in recruitment','promo',st.id);psLog(c,'Recruitment mandate',person(c,'scout').name+' will identify candidates; '+st.name+' will assess positional fit before offers.','scout');}
 psLog(c,'Permanent coach: '+st.name,'Contract: 42 weeks at '+money(st.wage)+'/week.'+(a.budget?' Recruitment allowance '+money(a.budget)+'.':''),'secretary');return '';
}
function psAgreement(c,type,arg,label,bloc,actor){mmPolitical(c).pacts.push({k:'summer-'+type+'-'+S.uid,type,arg,label,bloc,actor,season:S.season,start:tick(),eventId:S.uid,status:'active',founding:true});}
function psBidAction(c,a){
 const P=psState(),b=P.bid,p=b&&player(b.pid),o=b&&S.clubs[b.buyer];if(!b||!p||p.club!==c.id||P.week>b.due)return 'Offer no longer available.';
 if(a==='counter'){if(b.counter)return 'The buyer has already answered.';let ask=Math.round(b.fee*1.2);b.counter=true;if(canSpend(o,ask,p.wage+.2)&&rng()<.65){b.fee=ask;psLog(c,'Improved offer',o.name+' agrees to '+money(ask)+'.','scout');}else{psLog(c,'Buyer walks away',o.name+' refuses '+money(ask)+'.','scout');P.bid=null;}return '';}
 if(a==='sell'){if(!canSpend(o,b.fee,p.wage+.2))return 'Buyer no longer has funds.';sellPlayer(c,p,o,b.fee,null);P.departed.push(p.name+' to '+o.name);if(player(fs().cap)&&p.origin==='local')player(fs().cap).morale=clamp(player(fs().cap).morale-4,20,100);psLog(c,'Transfer completed',p.name+' has joined '+o.name+'. The cash is in the account.','scout');}
 else if(a==='renew'){if(!canSpend(c,1,.3))return 'Not enough wage room for a renewal.';finance(c,'player renewal',-1,p.name);p.wage=Math.round((p.wage+.3)*10)/10;p.contract=42;p.morale=clamp(p.morale+8,20,100);psAgreement(c,'player-starts',Math.min(7,14),p.name+' promised seven league starts','next',p.id);psLog(c,'New contract',p.name+' stays for 42 weeks at '+money(p.wage)+'/week, with seven league starts promised.','coach');}
 else if(a==='refuse'){if(p.ambition>=65)p.morale=clamp(p.morale-8,20,100);psLog(c,'Offer rejected',p.name+(p.ambition>=65?' is unhappy the move was blocked.':' accepts the decision.'),'scout');}
 else return 'Unknown response.';P.bid=null;return '';
}
function psAgent(c,v){let P=psState(),a=P.agent,p=a&&player(a.id);if(!a||!p||p.club!==c.id||!['renew','wait'].includes(v))return 'Agent request no longer available.';if(v==='renew'){if(!canSpend(c,1,a.raise))return 'Not enough wage room.';finance(c,'player renewal',-1,p.name);p.contract=42;p.wage=Math.round((p.wage+a.raise)*10)/10;p.morale=clamp(p.morale+5,20,100);psLog(c,'Contract agreed',p.name+' signs for 42 weeks.','scout');}else{p.morale=clamp(p.morale-4,20,100);psLog(c,'Agent talks postponed',p.name+' remains on his existing contract.','scout');}P.agent=null;return '';}
function psGround(c,repair){
 const P=psState(),I=P.inspection;if(!I||I.status!=='conditional')return 'No unresolved inspection.';
 if(repair){if(!canSpend(c,I.cost))return 'Repairs would breach the cash reserve.';finance(c,'terrace safety repairs',-I.cost,'Council conditions');I.status='repaired';P.groundCondition=95;psLog(c,'Certificate granted','The council signs off after funded emergency works. Capacity remains '+c.capacity+'.');}
 else{c.stands=standCaps(c);c.stands.East=Math.max(0,c.stands.East-I.loss);c.capacity-=I.loss;I.status='restricted';mmShock(c,'terrace',-Math.min(12,Math.ceil(I.loss/50)),'terrace capacity cut');psLog(c,'Restricted safety certificate',I.loss+' standing places are closed. New capacity '+c.capacity+'.');}
 return '';
}
function psSponsor(c,v){let o=psState().sponsorOffer;if(!o?.open||!['safe','risk'].includes(v))return 'Sponsor offer no longer available.';let d=com(c).deal;if(v==='risk'){d.base=o.low;d.win=o.bonus;c.sponsor=o.low;}o.open=false;o.choice=v;psLog(c,'Shirt deal agreed',o.name+' · '+money(d.base)+'/week'+(d.win?' plus '+money(d.win)+' per league win':' guaranteed')+'.','secretary');return '';}
function psTickets(c,price){const P=psState();if(!P.tickets||P.tickets.sold||![11,12,13].includes(price))return 'Ticket proposal no longer open.';P.tickets.price=price;P.tickets.chosen=true;return '';}
function psPublic(c,k){const P=psState();if(P.interview!== 'open')return 'No interview pending.';const choices={promotion:{t:'top',arg:2,label:'Finish in the top two',bloc:'promo'},finances:{t:'black',arg:Math.round(finReserve(c)),label:'Finish with a cash reserve of '+money(Math.round(finReserve(c))),bloc:'treas'},youth:{t:'summer-youth',arg:14,label:'At least fourteen U22 league starts',bloc:'next'}};if(k!=='none'&&!choices[k])return 'Unknown statement.';if(k!=='none'){let M=mm(c);M.promises.push({...choices[k],status:'open',season:S.season});M.season=S.season;if(k==='promotion')c.mandate=S.mandate='push';if(k==='youth')c.mandate=S.mandate='youth';}
 P.interview=k;psLog(c,'Northport Gazette',k==='none'?'The president declined to set a public target.':choices[k].label+' — the members will judge this at the AGM.','press');return '';
}
function psWeekStart(c){
 const P=psState(),w=P.week;
 if(w>1){
  for(const o of S.clubs){for(const p of squad(o)){if(p.injury)p.injury--;p.fitness=clamp(p.fitness+ri(12,23)+o.training*2,0,100);if(o.id===c.id)p.contract=Math.max(1,p.contract-1);}}
  // External injury creates a real shortage, not a scripted offer.
  if(w===2||w===3){let o=pick(S.clubs.filter(x=>x.id!==c.id&&x.tier>=1)),pos=pick(['DEF','MID','FWD']);for(const p of squad(o).filter(p=>p.pos===pos).slice(0,ri(1,3)))p.injury=ri(2,5);}
  psMarket(c);psBid(c);psFree(c);if(w===3){let p=squad(c).filter(x=>x.contract<=16&&x.ambition>=65).sort((a,b)=>b.ambition-a.ambition)[0];if(p){P.agent={id:p.id,raise:.3,due:4};psLog(c,'Agent requests contract talks',p.name+' has '+p.contract+' weeks left. His agent wants a longer deal at an extra '+money(.3)+'/week.','scout');}}
 }
 if(w===4){sponsorTender(c);let deal=com(c).deal;P.sponsorOffer={name:deal.name,base:deal.base,low:Math.round(deal.base*.82*10)/10,bonus:Math.round(deal.base*.4*10)/10,open:true};psLog(c,'Kit launch',deal.name+' offers a guaranteed renewal at '+money(deal.base)+'/week, or a lower retainer plus a win bonus in return for sporting exposure. The secretary will renew on the guaranteed terms unless instructed otherwise.','secretary');P.tickets={price:12,sold:false};P.inspection={status:'inspected',cost:P.groundCost,loss:P.groundLoss};psLog(c,'Council visit','The terrace was examined today. The written certificate decision is due next week.');}
 if(w===5){let I=P.inspection;if(I){if(P.groundCondition>=68){I.status='approved';psLog(c,'Safety certificate approved','The council permits the existing '+c.capacity+' capacity.');}else{I.status='conditional';psLog(c,'Safety certificate conditional','Repair estimate '+money(I.cost)+' or close '+I.loss+' standing places. The treasurer warns this competes with recruitment.');}}
 let derby=S.fixtures.find(f=>f.tier===c.tier&&[f.home,f.away].includes(c.id)&&[f.home,f.away].includes(S.rival));if(derby&&derby.round!==1){let r=derby.round;for(const f of S.fixtures.filter(x=>x.tier===c.tier)){if(f.round===1)f.round=r;else if(f.round===r)f.round=1;}}
 psLog(c,'Fixtures published','Opening day: '+opponent(c).name+'. The full league programme is set.','secretary');}
 if(w===6){P.interview='open';psLog(c,'Gazette interview','The local paper asks what you will be judged on. You can set a measurable public expectation, or decline.','press');}
}
function psNext(c){
 const P=psState();if(!P.intro){P.intro=true;return '';}
 if(P.week>=2&&!P.played)return psFriendly(c);
 if(P.bid&&P.bid.due<=P.week){let p=player(P.bid.pid);psLog(c,'Offer expired',S.clubs[P.bid.buyer].name+' withdrew its offer for '+p.name+'.','scout');P.bid=null;}
 if(P.agent&&P.agent.due<=P.week){if(player(P.agent.id)?.club===c.id)psAgent(c,'wait');else P.agent=null;}if(P.free&&P.free.expires<=P.week){let p=player(P.free.id);if(p&&p.club==null){p.gone=true;psLog(c,'Free agent no longer available',p.name+' has moved on.','scout');}P.free=null;}
 if(P.week===5){if(P.inspection?.status==='conditional')psGround(c,false);if(P.tickets&&!P.tickets.sold){if(c.ticket!==P.tickets.price)mmTicket(c,P.tickets.price);if(P.tickets.chosen&&P.tickets.price===11)psAgreement(c,'ticket',11,'Season admission held at £11','terrace',null);seasonTickets(c,false);P.tickets.sold=true;psLog(c,'Season tickets sold',com(c).holders+' holders; '+money(com(c).stCash)+' received.');}}
 if(P.week===6&&P.interview==='open')psPublic(c,'none');
 finance(c,'pre-season wages & costs',-Math.round(weekCost(c)*10)/10,'Week '+P.week);
 if(P.week===4&&P.sponsorOffer?.open)psSponsor(c,'safe');if(P.week>=4)finance(c,'pre-season sponsor',c.sponsor,com(c).deal?.name||'Shirt sponsor');
 if(c.cash<0){S.phase='failed';ui.screen='failed';return '';}
 S.absolute++;
 if(P.week===6){P.done=true;P.closedAt=tick();if(!P.coach){let interim=person(c,'coach');if(interim){interim.interim=true;interim.term=Math.max(interim.term,12);psLog(c,'Caretaker continues',interim.name+' will lead the opening fixtures until a permanent appointment is made.','coach');}}
 c.seasonStart=clubSnapshot(c);S.phase='week';fs().start=true;ui.screen='week';ui.trail=[];note(c,'Opening day',`Five friendlies completed. ${person(c,'coach')?.name||'Caretaker'} leads the team; ${com(c).holders} season tickets sold. ${c.capacity} licensed places.`);if(!P.coach){let q=caseNew(c,'vacancy-coach','Permanent coaching vacancy','The caretaker remains in charge. The board has not appointed a permanent coach.','proposal');note(c,'Permanent coaching vacancy',q.detail,q.id);}return '';}
 P.week++;P.played=false;psWeekStart(c);return '';
}
function psText(title,detail){return '<div class="paper"><div class="eyebrow">'+esc(title)+'</div><p>'+esc(detail)+'</p></div>';}
function psChoice(label,a,v='',cls='secondary'){return B(label,'ps-'+a,v,cls);}
function psView(c){
 const P=psState(),F=fs(),co=person(c,'coach');
 if(!P.intro)return T('Summer 1996','Northport FC · election')+art(c)+psText('The election',`Ron Whitlock and the previous coach have left. You won ${F.votes[0]} votes to ${F.votes[1]} (${F.vote}%).`)+BK.map(b=>`<div class="line rule small"><span>${esc(BLOCS[b].name)}</span><b>${mmPolitical(c).bl[b].mood>=55?'Mostly for':mmPolitical(c).bl[b].mood>=48?'Split':'Mostly against'}</b></div>`).join('')+psText('Six weeks until opening day',co.name+' is already taking training. The squad and club will keep moving even if you make no decisions.');
 const title=T(PS_WEEKS[P.week-1],'Pre-season · week '+P.week+' of 6');
 if(ui.psPage==='reports'){let rr=P.reports.slice().reverse();return title+psChoice('Back to your desk','page','desk')+`<div class="eyebrow">Match reports · not league results</div>`+rr.map(r=>`<div class="paper"><h2>${r.score.join('–')} · ${esc(r.opponent)}</h2><p class="small">${esc(r.coach)} · ${r.shape} · ${esc(r.style)} · xG ${r.xg.join('–')}</p>${r.lineup.map(p=>`<div class="line small"><span>${esc(p.name)} · ${p.position}</span><b>${p.rating??'—'}</b></div>`).join('')}<p class="small">Injuries: ${esc(r.injuries.join(', ')||'none')}</p></div>`).join('')||title;}
 if(ui.psPage==='squad'){return title+psChoice('Back to your desk','page','desk')+`<div class="paper"><div class="eyebrow">Training report</div>${squad(c).sort((a,b)=>a.pos.localeCompare(b.pos)).map(p=>`<div class="line rule small"><span>${esc(p.name)} · ${p.pos} · ${p.age}</span><b>${p.fitness}%${p.injury?' · injured':''} · ${p.contract}w</b></div>`).join('')}</div>`;}
 if(ui.psPage==='coach'){return title+psChoice('Back to your desk','page','desk')+`<div class="paper"><h2>Head coach vacancy</h2><p>Wage room ${money(c.wageCap-weeklyWage(c))}/week. The caretaker is already employed.</p></div>`+P.candidates.map(a=>{let st=staff(a.id);return `<div class="paper"><h3>${esc(st.name)}${a.id===P.interim?' · caretaker':''}</h3><p class="small">${esc(a.background)} · ${esc(a.status)}</p>${a.id===P.interim?`<p class="small">Dressing-room support ${st.support}% · ambition ${st.ambition>=70?'high':'moderate'}</p>`:''}${a.status==='available'?`${a.interview?`<p>${esc(st.style)} · ${st.shape} · ${money(a.ask)}/w · ${a.budget?'requests '+money(a.budget)+' recruitment budget':'no budget guarantee'}${a.say?' · insists on recruitment input':''}</p>${a.ref?`<p class="small">References: coaching ability ${st.ability}, development ${st.development}. Estimates are imperfect.</p>`:psChoice('Ask for references','ref',a.id)}${psChoice('Offer the job on these terms','appoint',a.id,'gold')}`:psChoice('Interview','interview',a.id)}`:''}</div>`;}).join('');}
 let actions='';if(!P.coach)actions+=E('ps-page','coach',`<strong>Head coach vacancy</strong><small>${P.candidates.filter(a=>a.status==='available').length} candidates · ${esc(co.name)} is caretaker</small>`);
 if(P.bid){let b=P.bid,p=player(b.pid),o=S.clubs[b.buyer],cover=squad(c).filter(x=>x.pos===p.pos&&x.id!==p.id&&!x.injury).length;actions+=`<div class="paper"><div class="eyebrow">Transfer offer · expires week ${b.due}</div><h2>${esc(p.name)} · ${money(b.fee)}</h2><p>${esc(o.name)}: ${esc(b.reason)}.</p><p class="small">Captain: ${p.origin==='local'?'he is one of our own.':'we need continuity.'} Coach: ${lineUp(c).includes(p)?'he starts for us.':'he provides cover.'} ${cover} fit alternatives. Treasurer: bank ${money(c.cash)}, terrace estimate ${money(P.groundCost)}. Agent: ${p.ambition>=65?'wants a move.':'open to staying.'}</p><div class="opts">${psChoice('Sell','bid','sell','gold')}${!b.counter?psChoice('Ask for 20% more','bid','counter'):''}${psChoice('Reject','bid','refuse')}${psChoice('Renew + promise 7 starts','bid','renew')}</div></div>`;}
 if(P.agent){let a=P.agent,p=player(a.id);if(p?.club===c.id)actions+=`<div class="paper"><h3>${esc(p.name)} · agent</h3><p>${p.contract} weeks left, ${money(p.wage)}/week. Wants a new 42-week contract at +${money(a.raise)}/week. ${lineUp(c).includes(p)?'The coach currently starts him.':'The coach has alternatives.'}</p>${psChoice('Renew contract','agent','renew')}${psChoice('Leave talks to later','agent','wait')}</div>`;} if(P.free){let p=player(P.free.id);actions+=`<div class="paper"><h3>Agent: ${esc(p.name)}</h3><p>${p.age} · ${p.pos} · ${money(P.free.wage)}/w · no fee. Scout needs cover in this position; assessment is preliminary.</p>${psChoice('Offer a contract','free','sign')}${psChoice('Decline','free','decline')}</div>`;}
 if(P.inspection?.status==='conditional'){let I=P.inspection;actions+=`<div class="paper"><h3>Council safety certificate</h3><p>Repair ${money(I.cost)} now, or close ${I.loss} places. Estimated loss at a sold-out league game: ${money(I.loss*c.ticket/1000)}. Bank ${money(c.cash)}; reserve ${money(finReserve(c))}.</p>${psChoice('Fund repair','ground','repair','gold')}${psChoice('Accept capacity cut','ground','restrict')}</div>`;}
 if(P.sponsorOffer?.open){let o=P.sponsorOffer;actions+=`<div class="paper"><h3>${esc(o.name)} · shirt contract</h3><p>The secretary recommends the guaranteed ${money(o.base)}/week. The sponsor would prefer ${money(o.low)}/week plus ${money(o.bonus)} per league win. This shifts income risk onto the club.</p>${psChoice('Guaranteed renewal','sponsor','safe')}${psChoice('Performance terms','sponsor','risk')}</div>`;} if(P.tickets&&!P.tickets.sold){actions+=`<div class="paper"><h3>Season-ticket proposal</h3><p>Secretary recommends £12 per match equivalent. Terrace wants £11; treasurers prefer £13. Sales close week 5.</p><div class="opts">${[11,12,13].map(n=>psChoice('£'+n+(P.tickets.price===n?' ✓':''),'tickets',n,P.tickets.price===n?'gold':'secondary')).join('')}</div></div>`;}
 if(P.interview==='open')actions+=`<div class="paper"><h3>Northport Gazette</h3><p>What should the members judge you on this year?</p><div class="opts">${psChoice('Top two finish','public','promotion')}${psChoice('Protect the cash reserve','public','finances')}${psChoice('14 U22 league starts','public','youth')}${psChoice('No public promise','public','none')}</div></div>`;
 let r=P.reports.at(-1),oid=P.opponents[P.week-1],name=oid==='amateur'?'Northport Amateurs':S.clubs[oid]?.name;
 return title+`<div class="triple">${metric('Bank',money(c.cash))}${metric('Wage room',money(c.wageCap-weeklyWage(c)))}${metric('Capacity',c.capacity)}</div>`+(P.week>1?psText(P.played?'Full time':'Next friendly',P.played?`${r.score.join('–')} vs ${r.opponent}. ${r.best||'No player'} stood out. ${r.coach} picked the side.`:`${name} · ${P.week===4||P.week===5?'away':'home'} · ${co.name} selects the team.`):psText('Training has started','The caretaker is running fitness tests; the coaching market is open.'))+`<div class="eyebrow">On your desk</div>`+(actions||'<p class="small">No decision needs you today. Your people are working.</p>')+`<div class="opts">${psChoice('Squad & fitness','page','squad')}${psChoice('Friendly reports ('+P.reports.length+')','page','reports')}</div><div class="eyebrow">Club post · latest</div>`+P.log.slice(0,4).map(n=>psText('Week '+n.week+' · '+n.title,n.detail)).join('');
}
function psBar(){let P=psState();if(ui.psPage&&ui.psPage!=='desk')return psChoice('Return to desk','page','desk');return psChoice(!P.intro?'Take office ▸':P.week>=2&&!P.played?'Play friendly ▸':P.week===6?'Start the season ▸':'Next week ▸','next','','gold');}
function psHandle(a,v){
 let c=club(),P=psState();if(!P||P.done)return 'Pre-season is over.';if(!P.intro&&a!=='next')return 'Take office first.';
 switch(a){
 case 'page':ui.psPage=v;return '';
 case 'next':return psNext(c);
 case 'interview':case 'ref':{let z=P.candidates.find(x=>x.id===+v&&x.status==='available');if(!z)return 'Candidate unavailable.';if(a==='ref'&&!z.interview)return 'Interview first.';z[a==='ref'?'ref':'interview']=true;return '';}
 case 'appoint':{let z=P.candidates.find(x=>x.id===+v);if(!z)return 'Unknown candidate.';let e=psInstallCoach(c,z);if(!e)ui.psPage='desk';return e;}
 case 'bid':return psBidAction(c,v);case 'agent':return psAgent(c,v);
 case 'ground':return psGround(c,v==='repair');
 case 'tickets':return psTickets(c,+v);case 'sponsor':return psSponsor(c,v);
 case 'public':return psPublic(c,v);
 case 'free':{let f=P.free,p=f&&player(f.id);if(!p||p.club!=null||p.gone)return 'Free agent no longer available.';if(v==='sign'){if(!canSpend(c,1,f.wage)||c.players.length>=22)return 'No cash, wage room or squad place.';finance(c,'free agent signing',-1,p.name);p.club=c.id;p.contract=42;p.morale=75;c.players.push(p.id);p.seniorPath={week:tick(),kind:'transfer',debut:false};event('transfer',c.id,{player:p.id,from:null,fee:1});psLog(c,'Free agent signs',p.name+' joins on a 42-week contract.','scout');}else if(v!=='decline')return 'Unknown response.';P.free=null;return '';}
 default:return 'Unknown pre-season command.';
 }
}
const psOldNew=newGame;newGame=function(seed){let r=psOldNew(seed);psInit(club());return r;};
const psOldHandle=handle;handle=function(a,v){if(a==='ps-vacancy'&&S?.phase==='week'&&person(club(),'coach')?.interim){ui.role='coach';go('hire');return;}if(a==='ps-permanent'&&S?.phase==='week'&&person(club(),'coach')?.interim){let c=club(),p=S.ps.candidates.find(x=>x.id===S.ps.interim);p.interview=true;ui.notice=psInstallCoach(c,p)||'';if(!ui.notice){let q=active(c,'vacancy-coach');if(q)caseNote(q,'Caretaker appointed.','closed');ui.screen='staff';save();}return;}if(a==='resume'&&S?.phase==='setup'&&!S.ps)psInit(club());if(a==='new'||a==='resume'){ui.psPage='desk';return psOldHandle(a,v);}if(a.startsWith('ps-')){ui.notice=psHandle(a.slice(3),v)||'';save();return;}if(S?.phase==='setup'&&S.ps&&!S.ps.done&&a!=='title')return;return psOldHandle(a,v);};
const psOldSelection=selectionScore;selectionScore=function(p,c,co){return psOldSelection(p,c,co)+(S.ps&&!S.ps.done&&c.id===S.me&&co?.interim&&p.age<=22?co.development*.12:0);};
const psOldComplies=mmPactComplies;mmPactComplies=function(c,p){if(p.type==='coach-budget')return person(c,'coach')?.id===p.actor&&rec(c).budget>=p.arg;if(p.type==='coach-say')return person(c,'coach')?.id===p.actor&&!!person(c,'coach').transferSay;if(p.type==='player-starts')return player(p.actor)?.club===c.id;return psOldComplies(c,p);};
const psOldDelivered=mmPactDelivered;mmPactDelivered=function(c,p){if(p.type==='player-starts')return mmPactComplies(c,p)&&player(p.actor).seasonApps>=p.arg;return psOldDelivered(c,p);};
const psOldEnd=mmSettleEnd;mmSettleEnd=function(c){for(const p of mm(c).promises.filter(p=>p.t==='summer-youth'&&p.status==='open'))mmSettleOne(c,p,(c.seasonYouthStarts||0)>=p.arg);return psOldEnd(c);};
const psOldRisk=mmRisk;mmRisk=function(c,p){if(p.t==='summer-youth'&&p.status==='open')return (c.seasonYouthStarts||0)<p.arg*Math.max(0,S.round-1)/14;return psOldRisk(c,p);};
const psOldCmd=cmd;cmd=function(a,v,z){if(a==='recbid'&&person(club(),'coach')?.transferSay){let p=player(+String(v).split(':')[0]),plan=p&&squadPlan(club()).find(x=>x.pos===p.pos);if(plan&&plan.score<=0)return 'The coach vetoes this offer: no need at that position. Review the squad plan with the scout.';}return psOldCmd(a,v,z);};

const psOldHire=hire;hire=function(c,r,i){let P=S.ps,old=person(c,'coach');if(c.id===S.me&&r==='coach'&&P?.done&&!P.coach&&old?.interim){let st=staff(i);if(!st||st.club!==null||st.role!=='coach')return 'Candidate unavailable.';let a={id:st.id,week:P.week,background:'Interviewed after the summer',ask:st.wage,budget:0,say:false,interview:true,ref:true,status:'available'};P.candidates.push(a);let e=psInstallCoach(c,a);if(e)P.candidates.pop();return e;}return psOldHire(c,r,i);};
