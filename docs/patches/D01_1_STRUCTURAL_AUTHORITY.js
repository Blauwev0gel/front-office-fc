/* D01 pilot: structural spending authority. */
(function(){
 const previousLevel=setDeptLevel;
 function available(){return Math.max(0,Math.min(S.my.cash,projLeft())-S.my.inbox.filter(m=>!m.done&&m.tpl==='plan'&&!m.ctx.budgetBlocked).reduce((n,m)=>n+Math.max(0,Number(m.ctx.cost)||0),0));}
 setDeptLevel=function(k,lvl){
   const d=OD(k); if(!d||!Number.isInteger(lvl)||lvl<0||lvl>4)return 'Invalid department level.';
   if(lvl<=d.lvl)return previousLevel(k,lvl);
   if(lvl!==d.lvl+1)return 'Upgrade one department level at a time.';
   const cost=ORGSETUP[lvl];
   if(!Number.isFinite(cost)||cost<0||cost>available())return 'Insufficient uncommitted project budget or cash.';
   const old=d.lvl; const result=previousLevel(k,lvl);
   if(d.lvl>old)spendProj(cost);
   return result;
 };
 const priorQueue=queueEvent;
 queueEvent=function(tpl,ctx){const m=priorQueue(tpl,ctx);if(m&&(tpl==='deptRequest'||tpl==='facilityFail')){m.def=1;m.body+=' Explicit owner approval required; silence defers expenditure.';}return m;};
 const priorResolve=resolveMsg;
 resolveMsg=function(id,idx){
   const m=S.my.inbox.find(x=>x.id===id);
   if(m&&!m.done&&(m.tpl==='deptRequest'||m.tpl==='facilityFail')){
     m.def=1;
     if(idx===0){
       const d=m.tpl==='deptRequest'?OD(m.ctx.k):null;
       const cost=m.tpl==='deptRequest'?(d&&d.lvl<4?ORGSETUP[d.lvl+1]:Infinity):m.ctx.cost;
       if(!Number.isFinite(cost)||cost<0||cost>available()||(d&&S.my.tier<ORGTIER[d.lvl+1])){m.result='Approval blocked: insufficient funds or department eligibility.';return;}
       const before=S.my.cash;
       const result=priorResolve(id,idx);
       if(m.tpl==='facilityFail'&&m.done&&before-S.my.cash===cost)spendProj(cost);
       return result;
     }
   }
   return priorResolve(id,idx);
 };
 const priorExpire=inboxExpire;
 inboxExpire=function(){for(const m of S.my.inbox)if(!m.done&&(m.tpl==='deptRequest'||m.tpl==='facilityFail'))m.def=1;return priorExpire();};
})();
