const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {chromium}=require('C:/Users/86137/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const {finalSnapshot,saveEvidence,base}=require('./review-a-helpers.cjs');
(async()=>{
 const game=finalSnapshot('backpack-frontier'),E=game.engine;
 const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 const results=[];
 try{
  for(const kind of ['offer','stash']){
   const state=E.newGame('INDEPENDENT-CORRUPT');
   if(kind==='offer')state.shop[0].type='toString';else state.items.push({uid:state.nextId++,type:'toString',x:null,y:null,rot:0});
   const restored=E.restore(JSON.stringify(state),99),errors=[];
   const context=await browser.newContext({viewport:{width:1280,height:720}});
   await context.addInitScript(raw=>localStorage.setItem('boopland-backpack-frontier-v1',raw),JSON.stringify(state));
   const page=await context.newPage();page.on('pageerror',error=>errors.push(error.message));
   await page.goto(pathToFileURL(path.join(game.source,'index.html')).href+'?lang=en');
   await page.locator('#startButton').click();
   if(kind==='offer')await page.locator('[data-offer="0"]').click();
   else if(!restored.recovered){await page.locator('[data-stash="5"]').click();await page.locator('#sell').click();}
   const after=await page.evaluate(()=>FrontierApp.snapshot());
   const screenshot=path.join(base,`backpack-corrupt-${kind}-a.png`);await page.screenshot({path:screenshot});
   assert.equal(restored.recovered,true,'invalid inherited ID must trigger save recovery');
   assert.equal(errors.length,0);assert.ok(Number.isFinite(after.gold));
   results.push({kind,invalidType:'toString',accepted:!restored.recovered,pageErrors:errors,goldAfter:after.gold,recoveredUI:true,screenshot});
   await context.close();
  }
 }finally{await browser.close();}
 const report={slug:game.slug,revision:game.revision,sourceUnchanged:game.unchanged(),results};
 saveEvidence('backpack-corruption-a.json',report);console.log(JSON.stringify(report,null,2));
})().catch(error=>{console.error(error);process.exitCode=1;});
