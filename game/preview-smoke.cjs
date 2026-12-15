"use strict";
const {chromium}=require("playwright"),assert=require("node:assert/strict"),path=require("node:path"),{pathToFileURL}=require("node:url");
(async()=>{
 const browser=await chromium.launch({executablePath:"/usr/bin/google-chrome",headless:true,args:["--no-sandbox"]});
 try{
 const page=await browser.newPage();page.setDefaultTimeout(180000);
 page.on("pageerror",e=>console.log("Page error:",e.message));
 await page.goto(pathToFileURL(path.resolve("preview-build/Front-Office-FC.html")).href);
 await page.locator("#load").click();
 await page.locator("#q").fill("Belstone");
 await page.locator("#pick button").first().click();
 await page.locator("[data-boardtab=agreement]").waitFor();
 assert.equal(await page.locator(".err").count(),0);
 await page.locator("[data-boardtab=agreement]").click();
 await page.locator("[data-agree]").click();
 await page.locator("[data-board]").first().waitFor();
 assert.equal(await page.locator(".err").count(),0);
 console.log("Full standalone browser smoke: club selected and football agreement recorded.");
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
