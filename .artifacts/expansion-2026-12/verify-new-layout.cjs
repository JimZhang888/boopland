const fs=require('node:fs'),assert=require('node:assert/strict');
const {chromium}=require('C:/Users/86137/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const sizes={portrait:{width:320,height:568},landscape:{width:568,height:320},desktop:{width:1280,height:720}};
const report={startedAt:new Date().toISOString(),browser:'Headless Chrome via Playwright',languages:['zh-CN','de'],viewports:Object.values(sizes),before:JSON.parse(fs.readFileSync(`${__dirname}/new-layout-before.json`,'utf8')),cases:[],fixes:[
 {slug:'chess',change:'Wrap dynamic dialog notes/settings in a scrollable body; preserve the fixed header and primary/cancel row inside the existing modal-content selector.',files:['games/chess/game.js','games/chess/style.css']},
 {slug:'mancala',change:'Wrap menu, rules and result notes in independently scrollable bodies; keep title/close and action/lobby rows visible.',files:['games/mancala/index.html','games/mancala/style.css']},
 {slug:'tent-camp',change:'Wrap dynamic instructions/results/level choices in a scrollable body; preserve fixed title/close and begin/cancel/next row. Update two existing browser assertions to use the new scroll container.',files:['games/tent-camp/app.js','games/tent-camp/style.css','games/tent-camp/browser-test.cjs']}
],limitations:['Mouse/touch emulation in Chrome, not physical-device testing.','First visit, rotation and core modal workflows are verified here; engine and full gameplay regressions are recorded separately.']};
const save=()=>fs.writeFileSync(`${__dirname}/new-layout-fixes.json`,JSON.stringify(report,null,2));
(async()=>{const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try{for(const slug of ['chess','mancala','tent-camp'])for(const lang of report.languages)for(const sequence of [['desktop','portrait','landscape','desktop'],['portrait','desktop','landscape','portrait']]){
 const c=await browser.newContext({viewport:sizes[sequence[0]],hasTouch:true}),p=await c.newPage(),r={slug,lang,rotation:sequence,phases:[],errors:[]};p.on('pageerror',e=>r.errors.push(e.message));
 const modal=slug==='chess'?'#modal':slug==='mancala'?'#menu-dialog':'#notebook-dialog';
 const primary=slug==='chess'?'#modal-content .primary':slug==='mancala'?'#start':'#dialog-content .primary';
 const back=slug==='tent-camp'?'.back-link':'.back';
 async function check(phase,selector='dialog[open] .dialog-actions button,dialog[open] .dialog-actions a,dialog[open] .dialog-head button,dialog[open] .dialog-top button'){
  const controls=await p.locator(selector).evaluateAll(nodes=>nodes.filter(e=>{const r=e.getBoundingClientRect();return r.width&&r.height&&getComputedStyle(e).visibility!=='hidden';}).map(e=>{
   const r=e.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
   return {id:e.id||e.className,text:(e.innerText||e.ariaLabel||'').slice(0,60),x:r.x,y:r.y,width:r.width,height:r.height,inside:r.x>=-1&&r.y>=-1&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1,hit:!!hit&&(hit===e||e.contains(hit))};
  }));assert(controls.length,'visible controls');for(const b of controls){assert(b.inside,`${phase}: ${b.id||b.text} outside`);assert(b.hit,`${phase}: ${b.id||b.text} covered`);}
  const dimensions=await p.evaluate(()=>({width:innerWidth,height:innerHeight,scrollWidth:document.documentElement.scrollWidth,scrollHeight:document.documentElement.scrollHeight}));assert(dimensions.scrollWidth<=dimensions.width+1&&dimensions.scrollHeight<=dimensions.height+1,phase+' page overflow');r.phases.push({phase,controls,dimensions});
 }
 async function click(sel){const b=await p.locator(sel).first().boundingBox();assert(b,sel+' exists');await p.mouse.click(b.x+b.width/2,b.y+b.height/2);await p.waitForTimeout(50);}
 try{
  await p.goto(`file:///D:/boopland/boopland/games/${slug}/index.html?lang=${lang}`);assert(await p.locator(modal).evaluate(e=>e.open),'first visit has modal');
  for(const name of sequence){await p.setViewportSize(sizes[name]);await p.waitForTimeout(80);await check('first visit '+name);if(name==='landscape'&&lang==='de'&&sequence[0]==='desktop')await p.screenshot({path:`${__dirname}/${slug}-first-visit-after.png`});}
  await click(primary);assert.equal(await p.locator(modal).evaluate(e=>e.open),false,'primary button starts via actual pointer click');
  await check('playing',slug==='chess'?'.back,#new,#resign,#help':slug==='mancala'?'.back,#menu,#help,#hint':'.back-link,#rules-button,#restart-button,#hint-button');
  if(slug==='chess'){
   await click('[data-square="e2"]');await click('[data-square="e4"]');await p.waitForFunction(()=>JSON.parse(localStorage.getItem('paper-chess-v1'))?.game.moves.length>=2,null,{timeout:20000});
   await click('#new');await check('new match');await p.setViewportSize(sizes.landscape);await p.waitForTimeout(80);await check('new match short landscape');await click('#modal-content .dialog-actions button:first-child');assert.equal(await p.locator(modal).evaluate(e=>e.open),false);
   await click('#help');await check('rules action');await click('#modal-content .primary');
  }else if(slug==='mancala'){
   await click('#human-pits button:not([disabled])');await click('#menu');await check('progress menu');await p.setViewportSize(sizes.landscape);await p.waitForTimeout(80);await check('progress menu short landscape');
   await click('#restart-round');await check('restart confirm');await click('#cancel');await check('restart cancelled');await click('#restart-round');await click('#confirm');assert.equal(await p.locator('#confirm-dialog').evaluate(e=>e.open),false);
   await click('#help');await check('rules action');await click('#help-dialog .dialog-actions .close-dialog');
  }else{
   await click('.cell:not([data-state="tree"])');await click('#restart-button');await check('restart confirm');await p.setViewportSize(sizes.landscape);await p.waitForTimeout(80);await check('restart short landscape');
   await click('#dialog-content .dialog-actions button:first-child');await click('#restart-button');await click('#dialog-content .primary');assert.equal(await p.locator(modal).evaluate(e=>e.open),false);
   await click('#rules-button');await check('rules action');await click('#dialog-content .primary');
  }
  await check('returned to playing',back);await click(back);await p.waitForURL(/games\.html/);assert.equal(new URL(p.url()).searchParams.get('lang'),lang);r.phases.push({phase:'lobby return preserves language'});assert.equal(r.errors.length,0);r.passed=true;
 }catch(e){r.passed=false;r.failure=e.message;}finally{await c.close();report.cases.push(r);save();console.log(JSON.stringify({slug,lang,rotation:sequence,passed:r.passed,failure:r.failure}));}
}}finally{await browser.close();report.finishedAt=new Date().toISOString();report.summary={passed:report.cases.filter(c=>c.passed).length,failed:report.cases.filter(c=>!c.passed).length,phaseChecks:report.cases.reduce((n,c)=>n+c.phases.length,0),firstVisitViewportChecks:report.cases.reduce((n,c)=>n+c.phases.filter(p=>p.phase.startsWith('first visit')).length,0)};save();}
if(report.summary.failed)process.exitCode=1;
})().catch(e=>{report.error=e.stack;save();console.error(e);process.exitCode=1;});
