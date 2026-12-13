"use strict";
// Transitional boundary: existing engine stays unchanged. No UI owns football state.
const E = require("../../playtest/football-simulator/engine.js");
const clone = value => JSON.parse(JSON.stringify(value));
const roles = ["technical","infrastructure","finance","commercial"];
const schema = 1;
function start(data, clubId, seed=17) {
  const world = E.create(data,seed);
  E.takeClub(world,clubId);
  for (const role of roles) E.setDepartmentAuthority(world,role,"delegate");
  return {schema, world, sequence:0, history:[]};
}
function validate(game) {
  if(game?.schema!==schema || !Number.isInteger(game.sequence) || !Array.isArray(game.history) || !game.world?.owner) throw Error("Invalid Front Office save");
  const result=E.integrity(game.world);
  if(!result.ok) throw Error(result.issues.join("; "));
  return game;
}
function view(game) {
  // Existing read methods sometimes initialize state. Never pass the live object to them.
  const s=clone(game.world), c=s.clubs[s.owner.club], l=s.leagues[c.league];
  const groups=E.stakeholders(s), departments=E.departmentStatus(s);
  return {year:s.year,week:s.week,phase:s.phase,club:{id:c.id,name:c.name,cash:c.finance.cash,league:l.name,rank:E.ownerRank(s),capacity:c.capacity},
    table:E.sortedTable(s,c.league).map(row=>({...row,name:s.clubs[row.id].name})),
    forecast:E.clubBudget(s), policy:s.owner.recruitmentPolicy||"balanced",
    groups:{fans:groups.fans,staff:groups.staff,board:groups.board,lastVote:groups.lastVote},
    staff:roles.map(role=>({role,name:departments[role].person?.name,authority:departments[role].authority})),
    ended:s.owner.ended||null,last:clone(game.history.at(-1)||null)};
}
function prependDiff(oldRows,newRows) {
  // Logs are newest-first, bounded by upstream. Match the overlapping suffix.
  for(let n=0;n<=newRows.length;n++){
    const overlap=newRows.slice(n);
    if(overlap.length && JSON.stringify(overlap)===JSON.stringify(oldRows.slice(0,overlap.length))) return newRows.slice(0,n);
  }
  return newRows.slice();
}
function advance(game) {
  validate(game);
  if(game.world.owner.ended)throw Error("Tenure ended");
  if(game.world.phase==="complete")throw Error("Season finished; use newSeason");
  const next=clone(game), s=next.world, c=s.clubs[s.owner.club], beforeCash=c.finance.cash,
    beforeLog=clone(s.owner.log||[]), beforeMood=clone(s.owner.moodLog||[]);
  const result=E.step(s);
  const matches=(result.type==="week"||result.type==="complete")?(s.lastRound||[]).filter(m=>m.h===c.id||m.a===c.id).map(m=>clone(m)):[];
  const record={id:++next.sequence,type:result.type,year:s.year,week:s.week,phase:s.phase,result:clone(result),matches,
    cash:{before:beforeCash,after:c.finance.cash,delta:c.finance.cash-beforeCash},
    clubReports:prependDiff(beforeLog,s.owner.log||[]),stakeholderReports:prependDiff(beforeMood,s.owner.moodLog||[]),
    vote:result.type==="complete"?clone(s.owner.lastVote||null):null};
  next.history.push(record);
  return validate(next);
}
function newSeason(game){
  validate(game);
  if(game.world.owner.ended||game.world.phase!=="complete")throw Error("Cannot start next season");
  const next=clone(game);
  E.nextSeason(next.world);
  next.history.push({id:++next.sequence,type:"new-season",year:next.world.year,week:next.world.week});
  return validate(next);
}
function setRecruitmentDirection(game,policy){
  validate(game);
  if(!Object.hasOwn(E.RECRUITMENT_POLICIES,policy))throw Error("Invalid recruitment direction");
  if(game.world.owner.ended)throw Error("Tenure ended");
  if((game.world.owner.recruitmentPolicy||"balanced")===policy)return clone(game);
  const next=clone(game);
  const previous=next.world.owner.recruitmentPolicy||"balanced";
  E.setRecruitmentPolicy(next.world,policy);
  next.history.push({id:++next.sequence,type:"mandate",year:next.world.year,week:next.world.week,previous,policy});
  return validate(next);
}
function load(serialized){return validate(JSON.parse(serialized));}
module.exports={start,view,advance,newSeason,setRecruitmentDirection,load,validate};
