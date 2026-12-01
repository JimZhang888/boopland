const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const {chromium}=require(process.env.BOOPLAND_PLAYWRIGHT||'C:/Users/86137/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const report={startedAt:new Date().toISOString(),cases:[],errors:[]};
const configs=[{slug:'dungeon-expedition',control:'#seed-input',start:'#dialog .dialog-actions .primary'},{slug:'corner-polyomino',control:'#mode',start:'#start'},{slug:'pocket-civilization',control:'#setup-seed',start:'#start-game'}];
async function visibleAndHit(locator){return locator.evaluate(e=>{const r=e.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return r.left>=0&&r.top>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1&&(hit===e||e.contains(hit));});}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.BOOPLAND_CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{for(const config of configs)for(const language of ['zh-CN','de'])for(const viewport of [{width:320,height:568},{width:568,height:320}]){
  const page=await browser.newPage({viewport,hasTouch:true});page.on('pageerror',e=>report.errors.push(e.message));
  try{
   await page.goto(pathToFileURL(path.resolve(__dirname,'../../games',config.slug,'index.html')).href+'?lang='+language);
   const start=page.locator(config.start),back=page.locator('dialog[open] a[href*="/games.html"]').first(),control=page.locator(config.control);
   assert.ok(await visibleAndHit(start),'main start visible before scrolling');assert.ok(await visibleAndHit(back),'main return visible before scrolling');
   const scroller=await control.evaluate(e=>{for(let p=e.parentElement;p;p=p.parentElement){const s=getComputedStyle(p);if(/auto|scroll/.test(s.overflowY)&&p.scrollHeight>p.clientHeight)return {className:p.className,height:p.clientHeight,scrollHeight:p.scrollHeight};}return null;});
   await control.scrollIntoViewIfNeeded();assert.ok(await visibleAndHit(control),'secondary option reachable in its internal scroller');
   if(config.slug==='corner-polyomino'){await control.selectOption('1');assert.equal(await control.inputValue(),'1');}
   else {const seed=config.slug==='pocket-civilization'?'20261201':'scroll-review';await control.fill(seed);assert.equal(await control.inputValue(),seed);}
   assert.ok(await visibleAndHit(start),'main start still visible after option interaction');assert.ok(await visibleAndHit(back),'main return still visible after option interaction');
   assert.equal(await page.evaluate(()=>scrollY),0,'root page does not scroll');
   const b=await start.boundingBox();await page.touchscreen.tap(b.x+b.width/2,b.y+b.height/2);
   await page.waitForFunction(()=>!document.querySelector('dialog[open]'));
   report.cases.push({slug:config.slug,language,viewport,control:config.control,internalScroller:scroller,optionInteractive:true,startAndBackFixed:true,realTouchStart:true,rootScrollY:0});
  }finally{await page.close();}
 }}catch(e){report.errors.push(e.stack);process.exitCode=1;}finally{await browser.close();report.finishedAt=new Date().toISOString();fs.writeFileSync(path.join(__dirname,'new-scroll-review.json'),JSON.stringify(report,null,2));console.log(JSON.stringify({cases:report.cases.length,errors:report.errors}));}
})();
