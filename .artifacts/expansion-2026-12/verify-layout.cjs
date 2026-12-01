const fs=require('node:fs');
const assert=require('node:assert/strict');
const {chromium}=require('C:/Users/86137/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const games=['desk-drift','cat-stealth','corner-coffee','paper-metro'];
const sizes=[{width:320,height:568},{width:568,height:320},{width:1280,height:720}];
const report={startedAt:new Date().toISOString(),browser:'Headless Chrome via Playwright',languages:['zh-CN','de'],viewports:sizes,cases:[],limitations:['Browser mouse/keyboard and emulated touch capability, not a physical mobile device.','These checks cover start, pause, resume, restart and lobby return; they do not play all levels to victory.']};
const save=()=>fs.writeFileSync(`${__dirname}/layout-fixes.json`,JSON.stringify(report,null,2));
(async()=>{
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try{for(const slug of games)for(const lang of report.languages)for(const viewport of sizes){
 const c=await browser.newContext({viewport:{width:320,height:568},hasTouch:true}),p=await c.newPage();
 const r={slug,lang,viewport,phases:[],errors:[]};p.on('pageerror',e=>r.errors.push(e.message));
 async function check(phase,selector){
  const result=await p.locator(selector).evaluateAll(nodes=>nodes.filter(e=>{const r=e.getBoundingClientRect();return r.width&&r.height&&getComputedStyle(e).visibility!=='hidden';}).map(e=>{
   const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2,hit=document.elementFromPoint(x,y);
   return {id:e.id||e.className,text:(e.innerText||e.ariaLabel||'').slice(0,60),x:r.x,y:r.y,width:r.width,height:r.height,inside:r.x>=-1&&r.y>=-1&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1,hit:!!hit&&(hit===e||e.contains(hit))};
  }));
  assert(result.length,phase+' has visible controls');for(const item of result){assert(item.inside,`${phase}: ${item.id} outside viewport`);assert(item.hit,`${phase}: ${item.id} is covered`);}
  const overflow=await p.evaluate(()=>({x:document.documentElement.scrollWidth-innerWidth,y:document.documentElement.scrollHeight-innerHeight}));assert(overflow.x<=1&&overflow.y<=1,`${phase}: page overflow ${JSON.stringify(overflow)}`);
  r.phases.push({phase,controls:result,overflow});
 }
 async function click(selector){const b=await p.locator(selector).first().boundingBox();assert(b,selector+' visible');await p.mouse.click(b.x+b.width/2,b.y+b.height/2);await p.waitForTimeout(60);}
 try{
  await p.goto(`file:///D:/boopland/boopland/games/${slug}/index.html?lang=${lang}`);await p.setViewportSize(viewport);await p.waitForTimeout(100);
  const start=slug==='desk-drift'?'#primary':slug==='cat-stealth'?'#dialog-action':slug==='corner-coffee'?'#start':'#dialog-actions button:first-child';
  const modalControls=slug==='desk-drift'?'#primary':slug==='cat-stealth'?'#close-dialog,#dialog-action,#dialog-secondary':slug==='corner-coffee'?'#start,#close-day,#new-shop,.back':'#dialog-actions button,.dialog-back';
  const playControls=slug==='desk-drift'?'.back,#pause,#restart,.drive':slug==='cat-stealth'?'.back,#pause,#hide,#noise,.dpad button':slug==='corner-coffee'?'.back,#pause,#discard,#serve,#restock':'.back,#pause,#speed,#restart';
  await check('initial after resize',modalControls);
  if(viewport.width===568&&lang==='de')await p.screenshot({path:`${__dirname}/${slug}-layout-after.png`});
  await click(start);await p.waitForTimeout(100);await check('playing',playControls);
  if(slug==='paper-metro'){
   await click('#pause');assert.equal(await p.locator('#pause').getAttribute('aria-pressed'),'true');await check('paused',playControls);
   await click('#pause');assert.equal(await p.locator('#pause').getAttribute('aria-pressed'),'false');await check('resumed',playControls);
   await click('#restart');await check('restart confirmation',modalControls);await click('#dialog-actions .primary');
  }else{
   await click('#pause');await check('paused',modalControls);await click(start);await check('resumed',playControls);
   if(slug==='desk-drift')await click('#restart');
   else if(slug==='cat-stealth'){await click('#pause');await click('#dialog-secondary');}
   else{
    await click('#pause');await click('#new-shop');await check('restart confirmation','#confirm-cancel,#confirm-ok');await click('#confirm-ok');await check('restarted intro',modalControls);await click('#start');
   }
  }
  await check('restarted playing',playControls);
  if(slug==='corner-coffee'){
   await click('#pause');await click('#close-day');await check('close day confirmation','#confirm-cancel,#confirm-ok');await click('#confirm-ok');await check('day results',modalControls);await click('#start');await check('next day',playControls);
  }
  await click('.back');await p.waitForURL(/games\.html/);assert(new URL(p.url()).searchParams.get('lang')===lang);r.phases.push({phase:'returned to lobby with language'});
  assert.equal(r.errors.length,0,'no runtime errors');r.passed=true;
 }catch(e){r.passed=false;r.failure=e.message;}finally{await c.close();report.cases.push(r);save();console.log(JSON.stringify({slug,lang,viewport,passed:r.passed,failure:r.failure}));}
}}
finally{await browser.close();report.finishedAt=new Date().toISOString();report.summary={passed:report.cases.filter(c=>c.passed).length,failed:report.cases.filter(c=>!c.passed).length,phaseChecks:report.cases.reduce((n,c)=>n+c.phases.length,0)};save();}
if(report.summary.failed)process.exitCode=1;
})().catch(e=>{report.error=e.stack;save();console.error(e);process.exitCode=1;});
