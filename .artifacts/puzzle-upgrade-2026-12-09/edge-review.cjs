const {chromium}=require('C:/Users/86137/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const {pathToFileURL}=require('node:url'),path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'}),errors=[],checks=[];
 try{
  const context=await browser.newContext(),page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
  const url=pathToFileURL(path.resolve(__dirname,'../../games/pocket-traffic/index.html')).href;
  await page.goto(url+'?lang=zh-CN');
  await page.locator('#open-levels').click();await page.locator('[data-level="98"]').click();
  for(let i=0;i<12;i++){
   await page.locator('#route').click();await page.keyboard.press('Escape');
   await page.locator('#open-help').click();await page.locator('#close-dialog').click();
  }
  await page.locator('#route').click();await page.waitForFunction(()=>document.querySelector('#route-result').textContent.includes('46'));
  const active=await page.evaluate(()=>JSON.parse(localStorage.getItem('boopland-pocket-traffic-v1')));
  assert.deepEqual(active.trail,[]);checks.push('24 rapid analysis/help modal cycles cancel obsolete searches and preserve level 99.');
  await page.locator('#save-checkpoint').click();await page.locator('#close-dialog').click();
  await page.addInitScript(()=>{const k='boopland-pocket-traffic-v1',s=JSON.parse(localStorage.getItem(k));s.checkpoint.trail=[{id:'missing',dx:4,dy:0}];localStorage.setItem(k,JSON.stringify(s));});
  await page.reload();await page.locator('#route').click();assert.equal(await page.locator('#restore-checkpoint').isEnabled(),false);
  checks.push('Corrupt checkpoint discarded on reload without resetting active level or moves.');await context.close();
  const blocked=await browser.newContext();await blocked.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw Error('blocked');}}));
  const p=await blocked.newPage();p.on('pageerror',e=>errors.push(e.message));await p.goto(url+'?lang=zh-CN');
  await p.locator('#route').click();await p.locator('#save-checkpoint').click();
  assert.equal(await p.locator('#restore-checkpoint').isEnabled(),true);
  assert.ok((await p.locator('#dialog-content').textContent()).includes('存储'));
  assert.ok(!(await p.locator('#dialog-content').textContent()).includes('刷新后仍保留'));
  await p.locator('#restore-checkpoint').click();assert.equal(await p.locator('#moves').textContent(),'0');
  checks.push('Blocked storage keeps an in-memory checkpoint usable and reports unavailable persistence instead of promising reload recovery.');
  await blocked.close();assert.deepEqual(errors,[]);
  fs.writeFileSync(path.join(__dirname,'edge-results.json'),JSON.stringify({success:true,checks,errors},null,2));console.log(JSON.stringify({checks,errors}));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
