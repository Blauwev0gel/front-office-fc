"use strict";
const {chromium}=require("playwright"),assert=require("node:assert/strict"),path=require("node:path"),{pathToFileURL}=require("node:url");
(async()=>{const browser=await chromium.launch({executablePath:"/usr/bin/google-chrome",headless:true,args:["--no-sandbox"]});try{
 const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1});page.setDefaultTimeout(60000);
 const errors=[];page.on("pageerror",e=>{errors.push(e.message);console.log("Page error:",e.message)});
 await page.goto(pathToFileURL(path.resolve("preview-build/Front-Office-FC.html")).href);
 await page.locator("#load").click();await page.locator("#pick button").first().click();await page.locator("[data-match-preview]").waitFor();
 await page.locator('[data-inbox="football-conference"]').click();await page.locator("[data-opt]").first().click();
 await page.locator(".football-pitch").waitFor();assert.equal(await page.locator("[data-pitchplayer]").count()>=11,true);
 await page.locator(".pitch-player").first().click();await page.locator(".skill-chips").waitFor();
 await page.screenshot({path:"preview-build/squad-planner.png",fullPage:true});
 assert.equal(await page.evaluate(()=>document.querySelector(".office-room").scrollWidth>innerWidth),false,"Football office horizontal overflow");
 await page.locator('[data-boardtab="discussion"]').click();await page.locator(".route-option").first().click();
 await page.screenshot({path:"preview-build/td-meeting.png",fullPage:true});
 await page.locator('[data-boardtab="plan"]').click();await page.locator('[data-boardtab="agreement"]').click();
 await page.locator("[data-advanced]").click();await page.locator("[data-advanced]").click();
 await page.screenshot({path:"preview-build/mandate.png",fullPage:true});
 await page.locator("[data-agree]").click();await page.locator("[data-match-preview]").waitFor();
 await page.locator("[data-match-preview]").click();await page.locator("#one").click();await page.locator('.primary-action[data-go="desk"]').click();
 for(let i=0;i<4;i++){await page.locator("[data-match-preview]").click();await page.locator("#one").click();await page.locator('.primary-action[data-go="desk"]').click();}
 await page.locator('#tabs a[href="#club"]').click();await page.locator("[data-board]").first().click();
 await page.locator('[data-boardtab="delivery"]').click();await page.locator(".pipeline").waitFor();await page.locator("[data-dossier]").first().click();
 if(await page.locator("[data-candidate]").count())await page.locator("[data-candidate]").first().click();
 await page.screenshot({path:"preview-build/recruitment.png",fullPage:true});
 assert.deepEqual(errors,[]);assert.equal(await page.locator(".err").count(),0);
 console.log("Football office browser loop passed: pitch, player skills, meeting, route choice, mandate, five events, recruitment.");
 }finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
