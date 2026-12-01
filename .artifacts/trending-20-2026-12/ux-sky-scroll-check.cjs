'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url'),{fingerprint}=require('./ux-audit.cjs');
const {chromium}=require('C:/Users/86137/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const folder=path.join(__dirname,'ux-scroll-probes');fs.mkdirSync(folder,{recursive:true});
(async()=>{const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true}),results=[],hash=fingerprint('sky-traffic');
try{for(const lang of ['zh-CN','de'])for(const viewport of [{width:320,height:568},{width:568,height:320},{width:1280,height:720}]){
 const context=await browser.newContext({viewport,hasTouch:true}),page=await context.newPage();await page.goto(pathToFileURL(path.resolve(__dirname,'../../games/sky-traffic/index.html')).href+'?lang='+lang);
 const point=async selector=>page.locator(selector).evaluate(e=>{const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2,hit=document.elementFromPoint(x,y);return{x,y,rect:{x:r.x,y:r.y,w:r.width,h:r.height},inside:r.left>=-1&&r.top>=-1&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1,hit:!!hit&&(hit===e||e.contains(hit))};});
 const tap=async selector=>{const p=await point(selector);assert.ok(p.inside&&p.hit,selector+' reachable');if(viewport.width<700)await page.touchscreen.tap(p.x,p.y);else await page.mouse.click(p.x,p.y);await page.waitForTimeout(100);};
 await tap('#primary');await tap('#help');const initialRestart=await point('#restart');assert.equal(initialRestart.inside&&initialRestart.hit,false);
 for(const selector of ['#primary','.dialog-actions a']){const p=await point(selector);assert.ok(p.inside&&p.hit,'fixed help action '+selector);}
 let gestures=0;
 while(gestures<12){const p=await point('#restart');if(p.inside&&p.hit)break;const b=await page.locator('#dialog-body').boundingBox();
  if(viewport.width>=700){await page.mouse.move(b.x+b.width/2,b.y+b.height/2);await page.mouse.wheel(0,1000);}
  else{const c=await context.newCDPSession(page);const x=b.x+b.width/2,y=b.y+b.height*.8,end=b.y+b.height*.2;try{await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:1}]});for(let i=1;i<=8;i++){await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y+(end-y)*i/8,id:1}]});await page.waitForTimeout(20);}await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}finally{await c.detach();}}
  gestures++;await page.waitForTimeout(130);
 }
 const scrolledRestart=await point('#restart'),scrollTop=await page.locator('#dialog-body').evaluate(e=>e.scrollTop);assert.ok(scrollTop>0&&scrolledRestart.inside&&scrolledRestart.hit);
 const screenshot=path.join(folder,`sky-traffic-${lang}-${viewport.width}x${viewport.height}-restart-visible.png`);await page.screenshot({path:screenshot});await tap('#restart');await tap('#secondary');await tap('#primary');assert.equal(await page.locator('#overlay').isVisible(),false);
 results.push({lang,viewport,initialRestart,scrolledRestart,scrollTop,gestures,confirmedRestartDialogOpenedAndCancelled:true,screenshot:path.relative(path.resolve(__dirname,'../..'),screenshot).replaceAll('\\','/')});await context.close();
}}
finally{await browser.close();}
assert.equal(fingerprint('sky-traffic'),hash,'source stable during focused check');
fs.writeFileSync(path.join(__dirname,'ux-sky-scroll-check.json'),JSON.stringify({checkedAt:new Date().toISOString(),sourceFingerprint:hash,passed:results.length,failed:0,results,conclusion:'Restart is a reachable secondary action in the help panel. Main close and lobby actions remain fixed and visible; real touch swipes or mouse-wheel scrolling expose restart, and its confirmation can be cancelled.'},null,2)+'\n');console.log(JSON.stringify({passed:results.length,failed:0}));
})().catch(e=>{console.error(e);process.exitCode=1});
