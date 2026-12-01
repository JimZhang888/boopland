const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
let chromium;try{({chromium}=require('playwright'));}catch{({chromium}=require('C:/Users/86137/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'));}
const root=path.resolve(__dirname,'../..');
const sizes=[{width:320,height:568},{width:568,height:320},{width:1280,height:720}];
const report={startedAt:new Date().toISOString(),games:['checkers','corner-polyomino'],languages:['zh-CN','de'],viewports:sizes,cases:[],errors:[],fixes:['Setup cards now have fixed header and primary action rows; optional setup content scrolls separately.','Checkers setup includes the existing common.back link in the fixed header.'],limitations:['Headless Chrome with browser touch emulation; no physical device test.','This is a targeted UI regression check, not a new rule-engine audit.']};
const out=path.join(__dirname,'board-intro-fixes.json');
const configs={checkers:{close:'#setup-close',resume:'#continue',menu:'#menu',back:'#setup-dialog .setup-back'},'corner-polyomino':{close:'#setup-dialog .close',resume:'#resume',menu:'#new',back:'#setup-dialog .dialog-nav a'}};
async function rect(page,selector){return page.locator(selector).evaluate(e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,bottom:r.bottom};});}
async function visibleClick(page,selector,touch=false){
 const r=await rect(page,selector),v=page.viewportSize();assert.ok(r.w>0&&r.h>0&&r.x>=-1&&r.y>=-1&&r.right<=v.width+1&&r.bottom<=v.height+1,`pointer target outside viewport: ${selector} ${JSON.stringify(r)}`);
 const point={x:r.x+r.w/2,y:r.y+r.h/2};
 assert.ok(await page.locator(selector).evaluate((e,p)=>e.contains(document.elementFromPoint(p.x,p.y)),point),`pointer target is clipped or covered: ${selector}`);
 if(touch)await page.touchscreen.tap(point.x,point.y);else await page.mouse.click(point.x,point.y);
}
async function inspect(page,slug,label){
 const c=configs[slug];
 const observation=await page.evaluate(({selectors,label})=>{
  const rect=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,bottom:r.bottom};};
  const shown=e=>e&&!e.hidden&&e.getBoundingClientRect().height>0;
  return {label,viewport:{width:innerWidth,height:innerHeight},dialogOpen:document.querySelector('#setup-dialog').open,overflowX:document.documentElement.scrollWidth-innerWidth,overflowY:document.documentElement.scrollHeight-innerHeight,dialog:rect(document.querySelector('#setup-dialog')),scroller:rect(document.querySelector('#setup-dialog .setup-scroll')),scrollTop:document.querySelector('#setup-dialog .setup-scroll').scrollTop,controls:selectors.map(selector=>({selector,e:document.querySelector(selector)})).filter(x=>shown(x.e)).map(({selector,e})=>({selector,...rect(e),hit:e.contains(document.elementFromPoint(e.getBoundingClientRect().x+e.getBoundingClientRect().width/2,e.getBoundingClientRect().y+e.getBoundingClientRect().height/2))}))};
 },{label,selectors:['#start',c.resume,c.close,c.back]});
 assert.ok(observation.dialogOpen,label+' dialog should open');assert.ok(observation.overflowX<=1&&observation.overflowY<=1,label+' page overflow');
 assert.ok(observation.scroller.h>30,label+' notes remain reachable');
 for(const r of observation.controls){assert.ok(r.x>=-1&&r.y>=-1&&r.right<=observation.viewport.width+1&&r.bottom<=observation.viewport.height+1,`${label}: ${r.selector} outside ${JSON.stringify(r)}`);assert.ok(r.hit,`${label}: ${r.selector} clipped`);}
 const href=await page.locator(c.back).getAttribute('href');assert.ok(href.includes('lang='),label+' lobby retains language');
 return observation;
}
async function playOne(page,slug){
 await visibleClick(page,'#start',true);await page.waitForFunction(()=>!document.querySelector('#setup-dialog').open);
 if(slug==='checkers'){
  await page.locator('#board .cell.available').first().waitFor();
  const source=page.locator('#board .cell.available').first();const r=await source.boundingBox();await page.touchscreen.tap(r.x+r.width/2,r.y+r.height/2);
  const dest=page.locator('#board .cell.destination').first();await dest.waitFor();const d=await dest.boundingBox();await page.touchscreen.tap(d.x+d.width/2,d.y+d.height/2);
  await page.waitForFunction(()=>document.querySelectorAll('#board .cell.last').length>0);
 }else{
  const before=await page.locator('#you-left').textContent();await visibleClick(page,'#hint');await page.waitForFunction(()=>!document.querySelector('#place').disabled);await visibleClick(page,'#place',true);
  await page.waitForFunction(before=>document.querySelector('#you-left').textContent!==before,before);
 }
}
(async()=>{
 const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
 try{
  for(const slug of report.games)for(const lang of report.languages)for(const size of sizes){
   const context=await browser.newContext({viewport:size,hasTouch:true,locale:lang}),page=await context.newPage(),row={slug,lang,initialSize:size,observations:[],pageErrors:[]};report.cases.push(row);page.on('pageerror',e=>row.pageErrors.push(e.message));
   try{
    await page.goto(pathToFileURL(path.join(root,'games',slug,'index.html')).href+'?lang='+lang,{waitUntil:'load'});await page.waitForTimeout(100);
    row.observations.push(await inspect(page,slug,'first visit'));
    await page.locator('#setup-dialog .setup-scroll').evaluate(e=>e.scrollTop=e.scrollHeight);row.observations.push(await inspect(page,slug,'notes scrolled'));
    await playOne(page,slug);row.playedMove=true;
    await visibleClick(page,configs[slug].menu);row.observations.push(await inspect(page,slug,'menu reopened'));
    if(size.width===1280){for(const next of sizes.slice(0,2)){await page.setViewportSize(next);await page.waitForTimeout(100);row.observations.push(await inspect(page,slug,'large to small rotation'));}}
    await visibleClick(page,configs[slug].resume,true);await page.waitForFunction(()=>!document.querySelector('#setup-dialog').open);
    await visibleClick(page,configs[slug].menu);await visibleClick(page,configs[slug].close);await page.waitForFunction(()=>!document.querySelector('#setup-dialog').open);
    row.resumeAndCloseWorked=true;
    if(size.width===568){await visibleClick(page,configs[slug].menu);await page.screenshot({path:path.join(__dirname,`${slug}-${lang}-intro-fixed.png`)});}
    assert.deepEqual(row.pageErrors,[]);row.passed=true;
   }catch(e){row.error=e.stack;report.errors.push({slug,lang,size,error:e.message});}
   finally{await context.close();fs.writeFileSync(out,JSON.stringify(report,null,2));}
   console.log(JSON.stringify({slug,lang,size,passed:row.passed,error:row.error?.split('\n')[0]}));
  }
 }finally{await browser.close();report.finishedAt=new Date().toISOString();report.passed=report.errors.length===0;fs.writeFileSync(out,JSON.stringify(report,null,2));}
 if(report.errors.length)process.exitCode=1;
})().catch(e=>{report.errors.push({error:e.stack});fs.writeFileSync(out,JSON.stringify(report,null,2));console.error(e);process.exitCode=1;});
