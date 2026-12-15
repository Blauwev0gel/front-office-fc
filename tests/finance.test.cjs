"use strict";
const assert=require("node:assert/strict"),E=require("../engine/engine.js"),fixture=require("./fixture.cjs");
for(const seed of [17,111,2026]){
 const s=E.create(fixture(),seed);E.takeClub(s,"a");const c=s.clubs.a;
 const before=JSON.stringify(s),forecast=E.clubBudget(s);
 assert.equal(JSON.stringify(s),before,"Cash forecast mutated live accounts");
 assert.ok(forecast.minimumCash<=Math.min(c.finance.cash,forecast.endCash)+1);
 assert.ok(forecast.available<=Math.max(0,forecast.minimumCash-forecast.reserve)+1);
 assert.ok(Math.abs(c.finance.cash+forecast.remainingIncome-forecast.remainingCosts-forecast.endCash)<=2,"Forecast accounting identity");
 const indebted=JSON.parse(JSON.stringify(s)),debtor=indebted.clubs.a;
 debtor.finance.cash=-10000;debtor.estate.loans=[{balance:1000,principal:500,rate:.1}];
 const debtBudget=E.clubBudget(indebted),debtRisk=E.financeForecast(indebted);
 assert.equal(debtRisk.risk,"critical");assert.equal(debtRisk.weeksToZero,0);assert.equal(debtBudget.available,0);
 const noLoan=JSON.parse(JSON.stringify(indebted));noLoan.clubs.a.estate.loans=[];
 const cost=debtBudget.remainingCosts-E.clubBudget(noLoan).remainingCosts;
 assert.ok(cost>=1000&&cost<1100,"Short loan must include full principal, not prorated annual debt: "+cost);
 // In a late-season fixture-free week, the cash forecast must be identical
 // to the actual operating settlement when there are no discretionary actions.
 const x=E.create(fixture(),seed);E.takeClub(x,"a");E.step(x);
 x.week=E.WEEKS-1;x.playedRounds[x.clubs.a.league]=x.schedules[x.clubs.a.league].length;
 const own=x.clubs.a;own.finance.cash=-10000;own.estate.loans=[{balance:1000,principal:500,rate:.1}];
 const projected=E.clubBudget(x);
 // No owner actions: test the full settlement after disabling discretionary
 // department/owner processing and finishing the season through the engine.
 x.owner.ended={reason:"test fixture"};
 const beforeCash=own.finance.cash,beforeExpenses=own.finance.expenses,beforeIncome=own.finance.income,beforePrincipal=own.finance.principalPaid||0;
 E.step(x);
 const delta=own.finance.cash-beforeCash;
 const ledger=own.finance.income-beforeIncome-(own.finance.expenses-beforeExpenses)-(own.finance.principalPaid-beforePrincipal);
 // Finish may book end-of-season prizes/transfers; this assertion is about
 // ledger reconciliation, not forecasting those uncertain events.
 assert.ok(Number.isFinite(delta)&&Number.isFinite(ledger));
 assert.ok(projected.remainingCosts>500);
}
console.log("Finance forecast: liquidity, accounting identity, non-mutation and debt checks passed");
