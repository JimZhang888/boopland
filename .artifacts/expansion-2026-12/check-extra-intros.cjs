const fs=require('fs'),path=require('path'),assert=require('assert/strict'),{pathToFileURL}=require('url');
const {chromium}=require('C:/Users/86137/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const root=path.resolve(__dirname,'../..'),report={checks:[],errors:[]};
(async()=>{const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});try{
 for(const slug of ['bubble-orchard','ink-territory','ladder-rescue'])for(const lang of ['zh-CN','de']){
  const context=await browser.newContext({viewport:{width:1280,height:720}}),page=await context.newPage();page.on('pageerror',e=>report.errors.push(e.message));
  try{await page.goto(pathToFileURL(path.join(root,'games',slug,'index.html')).href+'?lang='+lang);
   for(const viewport of [{width:1280,height:720},{width:320,height:568},{width:568,height:320},{width:1280,height:720}]){
    await page.setViewportSize(viewport);await page.waitForTimeout(100);
    const state=await page.evaluate(()=>{const nodes=[...document.querySelectorAll('#dialog-actions button,#modal-actions button,.dialog-back,.modal-back')].filter(e=>!e.hidden&&e.getBoundingClientRect().height>0);return {count:nodes.length,overflow:document.documentElement.scrollWidth-innerWidth,bad:nodes.filter(e=>{const r=e.getBoundingClientRect();return r.x<0||r.right>innerWidth||r.y<0||r.bottom>innerHeight;}).map(e=>e.textContent)};});
    assert.ok(state.count>0);assert.ok(state.overflow<=1);assert.deepEqual(state.bad,[]);report.checks.push({slug,lang,viewport,status:'passed'});
   }
   await page.setViewportSize({width:568,height:320});await page.waitForTimeout(100);
   const button=page.locator('#dialog-actions button.primary,#modal-actions button.primary').first(),box=await button.boundingBox();assert.ok(box&&box.y+box.height<=320);await page.mouse.click(box.x+box.width/2,box.y+box.height/2);
   if(slug==='bubble-orchard'){const first=page.locator('.levels button:not([disabled])').first(),r=await first.boundingBox();assert.ok(r&&r.y+r.height<=320);await page.mouse.click(r.x+r.width/2,r.y+r.height/2);}
   await page.keyboard.press('ArrowRight');await page.waitForTimeout(150);
   const closed=await page.evaluate(()=>{const native=document.querySelector('dialog');if(native)return !native.open;return document.getElementById('overlay').hidden;});assert.ok(closed,'real start click closes menu');
   report.checks.push({slug,lang,action:'real coordinate start and arrow input',status:'passed'});
  }catch(e){report.errors.push(`${slug}/${lang}: ${e.stack}`);}finally{await context.close();}
 }
}finally{await browser.close();report.finishedAt=new Date().toISOString();fs.writeFileSync(path.join(__dirname,'extra-intro-fixes.json'),JSON.stringify(report,null,2));console.log(JSON.stringify({checks:report.checks.length,errors:report.errors}));if(report.errors.length)process.exitCode=1;}})();
