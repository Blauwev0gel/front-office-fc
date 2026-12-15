"use strict";
const {chromium}=require("playwright"),assert=require("node:assert/strict"),path=require("node:path"),{pathToFileURL}=require("node:url");
(async()=>{
 const browser=await chromium.launch({executablePath:"/usr/bin/google-chrome",headless:true,args:["--no-sandbox"]});
 try{
 const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1});page.setDefaultTimeout(45000);
 const errors=[];page.on("pageerror",e=>{errors.push(e.message);console.log("Page error:",e.message)});
 await page.goto(pathToFileURL(path.resolve("preview-build/Front-Office-FC.html")).href);
 await page.locator("#load").click();
 await page.locator("#pick button").first().waitFor();
 console.log("Selected club: "+await page.locator("#pick button").first().innerText());
 await page.locator("#pick button").first().click();
 await page.locator("[data-match-preview]").waitFor();
 assert.equal(await page.locator(".office-room").count(),0,"Forced opening meeting");
 await page.screenshot({path:"preview-build/inbox.png",fullPage:true});
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,"Horizontal overflow");
 await page.locator('[data-inbox="football-conference"]').click();
 await page.locator("[data-opt]").first().click();
 await page.locator("[data-boardtab=plan]").first().click();
 await page.getByText("SPORTING DIRECTOR · FOUR-WEEK PLAN").waitFor();
 assert.equal(await page.getByText("No demonstrated shortage.",{exact:false}).count(),0);
 await page.screenshot({path:"preview-build/football-plan.png",fullPage:true});
 await page.locator("[data-boardtab=team]").first().click();
 await page.getByText("Observed league performance",{exact:true}).waitFor();
 await page.screenshot({path:"preview-build/quality-analysis.png",fullPage:true});
 await page.locator("[data-boardtab=agreement]").first().click();
 await page.locator("[data-agree]").click();
 await page.locator("[data-match-preview]").waitFor();
 assert.equal(await page.locator(".err").count(),0);
 await page.locator("[data-match-preview]").click();
 await page.locator("#one").click();
 await page.locator('.primary-action[data-go="desk"]').waitFor();
 await page.locator('.primary-action[data-go="desk"]').click();
 for(let i=0;i<5;i++){
  await page.locator("[data-match-preview]").click();await page.locator("#one").click();
  await page.locator('.primary-action[data-go="desk"]').waitFor();
  console.log("After step: "+await page.locator("main .section-title").first().innerText());if(await page.locator(".result-hero").count()){await page.screenshot({path:"preview-build/matchday.png",fullPage:true});break;}
  await page.locator('.primary-action[data-go="desk"]').click();
 }
 assert.equal(await page.locator(".result-hero").count(),1,"No football result");
 await page.locator('.primary-action[data-go="desk"]').click();
 await page.locator('#tabs a[href="#club"]').click();
 await page.locator('[data-room="technical"]').click();
 await page.locator("[data-room-back]").waitFor();
 assert.equal(await page.locator('[data-room]').count(),0,"All department details rendered together");
 await page.screenshot({path:"preview-build/department.png",fullPage:true});
 assert.equal(await page.locator(".err").count(),0);assert.deepEqual(errors,[]);
 console.log("Browser smoke passed: 390px, inbox, board mandate, transfer window, matchday, return, department detail.");
 }catch(e){console.error(e);process.exitCode=1;}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
