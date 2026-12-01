const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
let chromium;try{({chromium}=require('playwright'));}catch{({chromium}=require('C:/Users/86137/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'));}
const root=path.resolve(__dirname,'../..'),sizes=[{width:320,height:568},{width:568,height:320}];
const output=path.join(__dirname,'civilization-intro-fixes.json');
const report={startedAt:new Date().toISOString(),changedFiles:['games/pocket-civilization/game.js','games/pocket-civilization/style.css'],fix:'The existing setup form keeps its submit/continue row fixed; artwork, notes and fields use a separate inner scroll area. Header navigation remains fixed. A hidden close button now respects its existing hidden attribute instead of being displayed by icon-button styles.',cases:[],errors:[],authorRegression:'Parent owns the final node --test run including the 37 engine tests and author browser regression; not duplicated here.',limitations:['Headless Chrome and touch emulation; no physical device, Safari or Firefox verification.']};
async function check(page,label){
 const row=await page.evaluate(label=>{
  const rect=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,bottom:r.bottom};};
  return {label,viewport:{width:innerWidth,height:innerHeight},dialogOpen:document.querySelector('#dialog').open,pageOverflow:[document.documentElement.scrollWidth-innerWidth,document.documentElement.scrollHeight-innerHeight],innerScroll:rect(document.querySelector('.intro-scroll')),controls:['#start-game','#continue-game','#dialog-close','.dialog-head a'].map(selector=>({selector,e:document.querySelector(selector)})).filter(({e})=>e&&!e.hidden&&e.getBoundingClientRect().height>0).map(({selector,e})=>{const r=rect(e);return{selector,...r,hit:e.contains(document.elementFromPoint(r.x+r.w/2,r.y+r.h/2))};})};
 },label);
 assert.ok(row.dialogOpen);assert.ok(row.pageOverflow.every(n=>n<=1),label+' page overflow');assert.ok(row.innerScroll.h>40,label+' fields remain reachable');
 for(const r of row.controls){assert.ok(r.x>=-1&&r.y>=-1&&r.right<=row.viewport.width+1&&r.bottom<=row.viewport.height+1,`${label} ${r.selector} outside viewport ${JSON.stringify(r)}`);assert.ok(r.hit,`${label} ${r.selector} is clipped or covered`);}
 const back=await page.locator('.dialog-head a').getAttribute('href');assert.ok(back.includes('lang='));return row;
}
async function click(page,selector){
 const r=await page.locator(selector).boundingBox(),size=page.viewportSize();assert.ok(r&&r.x>=-1&&r.y>=-1&&r.x+r.width<=size.width+1&&r.y+r.height<=size.height+1,selector+' pointer target outside viewport');
 const p={x:r.x+r.width/2,y:r.y+r.height/2};assert.ok(await page.locator(selector).evaluate((e,p)=>e.contains(document.elementFromPoint(p.x,p.y)),p));await page.touchscreen.tap(p.x,p.y);
}
(async()=>{
 const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{for(const lang of ['zh-CN','de'])for(const size of sizes){
  const context=await browser.newContext({viewport:size,hasTouch:true,locale:lang}),page=await context.newPage(),row={lang,initialSize:size,observations:[],pageErrors:[]};report.cases.push(row);page.on('pageerror',e=>row.pageErrors.push(e.message));
  try{
   await page.goto(pathToFileURL(path.join(root,'games/pocket-civilization/index.html')).href+'?lang='+lang,{waitUntil:'load'});await page.waitForTimeout(75);
   row.observations.push(await check(page,'first visit'));
   assert.equal(await page.locator('#dialog-close').isVisible(),false,'first visit cannot be closed before a game starts, so its close button must be hidden');
   if(lang==='de')await page.screenshot({path:path.join(__dirname,`civilization-de-${size.width}x${size.height}-intro-fixed.png`)});
   await page.locator('#setup-scenario').selectOption('orchard');await page.locator('#setup-difficulty').selectOption('bold');
   await page.locator('#setup-seed').fill('-1');await click(page,'#start-game');assert.equal(await page.locator('#setup-seed').evaluate(e=>e.validity.rangeUnderflow),true);row.observations.push(await check(page,'invalid seed stays in editable form'));
   await page.locator('#setup-seed').fill('20261209');row.observations.push(await check(page,'settings edited and focused'));
   await page.locator('.intro-scroll').evaluate(e=>e.scrollTop=e.scrollHeight);row.observations.push(await check(page,'notes scrolled'));
   await click(page,'#start-game');await page.waitForFunction(()=>!document.querySelector('#dialog').open);
   let state=await page.evaluate(()=>window.PocketCivGame.snapshot());assert.equal(state.seed,20261209);assert.equal(state.scenario,'orchard');assert.equal(state.difficulty,'bold');row.settingsApplied=true;
   await click(page,'#end-turn');await page.waitForFunction(()=>window.PocketCivGame.snapshot().turn===2);row.realTurnCompleted=true;
   await page.reload({waitUntil:'load'});await page.waitForTimeout(50);row.observations.push(await check(page,'reload with continue action'));
   await page.setViewportSize({width:1280,height:720});await page.waitForTimeout(40);row.observations.push(await check(page,'enlarged menu'));
   await page.setViewportSize(size);await page.waitForTimeout(40);row.observations.push(await check(page,'large to small rotation'));
   await click(page,'#continue-game');await page.waitForFunction(()=>!document.querySelector('#dialog').open);state=await page.evaluate(()=>window.PocketCivGame.snapshot());assert.equal(state.turn,2);assert.equal(state.seed,20261209);row.resumePreservedState=true;
   await click(page,'#menu');await page.locator('#menu-newGame').scrollIntoViewIfNeeded();await click(page,'#menu-newGame');row.observations.push(await check(page,'new-island menu reopened'));
   await click(page,'#dialog-close');await page.waitForFunction(()=>!document.querySelector('#dialog').open);assert.equal((await page.evaluate(()=>window.PocketCivGame.snapshot())).turn,2);row.closePreservedState=true;
   assert.deepEqual(row.pageErrors,[]);row.passed=true;
  }catch(e){row.error=e.stack;report.errors.push({lang,size,error:e.message});}
  finally{await context.close();fs.writeFileSync(output,JSON.stringify(report,null,2));}
  console.log(JSON.stringify({lang,size,passed:row.passed,error:row.error?.split('\n')[0]}));
 }}finally{await browser.close();report.finishedAt=new Date().toISOString();report.passed=report.errors.length===0;report.caseCount=report.cases.length;report.observationCount=report.cases.reduce((n,c)=>n+c.observations.length,0);fs.writeFileSync(output,JSON.stringify(report,null,2));}
 if(report.errors.length)process.exitCode=1;
})().catch(e=>{report.errors.push({error:e.stack});fs.writeFileSync(output,JSON.stringify(report,null,2));console.error(e);process.exitCode=1;});
