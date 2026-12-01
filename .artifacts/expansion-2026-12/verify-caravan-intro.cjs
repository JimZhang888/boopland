const fs=require('node:fs'),assert=require('node:assert/strict');
const {chromium}=require('C:/Users/86137/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const sizes={portrait:{width:320,height:568},landscape:{width:568,height:320},desktop:{width:1280,height:720}};
const languages=['zh-CN','en','ja','ko','fr','de','es','pt-BR'];
const report={startedAt:new Date().toISOString(),browser:'Isolated headless Chrome via Playwright',languages,viewports:Object.values(sizes),before:JSON.parse(fs.readFileSync(`${__dirname}/caravan-intro-before.json`,'utf8')),cases:[],fix:{file:'games/caravan-trader/style.css',change:'Keep setup actions sticky at the bottom of the existing modal scroll area. Prevent introductory content and mode choices from flex shrinking. Preserve the fixed title/footer, all existing IDs and selectors.'},limitations:['Desktop Chromium with emulated touch capability; no physical device or Safari/Firefox test.','This check verifies the real start, purchase, travel, restart and cancellation paths; the author browser suite covers additional gameplay states.']};
const save=()=>fs.writeFileSync(`${__dirname}/caravan-intro-fixes.json`,JSON.stringify(report,null,2)+'\n');
const scenarios=languages.flatMap(lang=>Object.keys(sizes).map(size=>({lang,rotation:[size]})));
for(const lang of ['zh-CN','de'])for(const rotation of [['desktop','portrait','landscape','desktop'],['portrait','desktop','landscape','portrait']])scenarios.push({lang,rotation});
(async()=>{const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try{for(const scenario of scenarios){
 const {lang,rotation}=scenario,context=await browser.newContext({viewport:sizes[rotation[0]],hasTouch:true}),page=await context.newPage(),r={...scenario,phases:[],errors:[]};
 page.on('pageerror',e=>r.errors.push(e.message));
 async function check(phase,selector='dialog[open] .modal-head button,dialog[open] .modal-buttons button,dialog[open] .modal-footer button,dialog[open] .modal-footer a'){
  const controls=await page.locator(selector).evaluateAll(nodes=>nodes.filter(e=>{const r=e.getBoundingClientRect();return r.width&&r.height&&getComputedStyle(e).visibility!=='hidden';}).map(e=>{const r=e.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return {id:e.id||e.className,text:(e.innerText||e.ariaLabel||'').slice(0,60),x:r.x,y:r.y,w:r.width,h:r.height,inside:r.x>=-1&&r.y>=-1&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1,hit:!!hit&&(hit===e||e.contains(hit))};}));
  assert(controls.length,'visible primary controls');for(const b of controls){assert(b.inside,`${phase}: ${b.id||b.text} outside`);assert(b.hit,`${phase}: ${b.id||b.text} covered`);}
  const dimensions=await page.evaluate(()=>({width:innerWidth,height:innerHeight,scrollWidth:document.documentElement.scrollWidth,scrollHeight:document.documentElement.scrollHeight}));assert(dimensions.scrollWidth<=dimensions.width+1&&dimensions.scrollHeight<=dimensions.height+1,phase+' page overflow');r.phases.push({phase,controls,dimensions});
 }
 async function click(selector){const b=await page.locator(selector).first().boundingBox();assert(b,selector+' exists');const hits=await page.locator(selector).first().evaluate(e=>{const r=e.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return !!hit&&(hit===e||e.contains(hit));});assert(hits,selector+' center is reachable without scrolling');await page.mouse.click(b.x+b.width/2,b.y+b.height/2);await page.waitForTimeout(50);}
 const state=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('boopland-caravan-trader-v1')).state);
 try{
  await page.goto(`file:///D:/boopland/boopland/games/caravan-trader/index.html?lang=${lang}`);assert(await page.locator('#dialog').evaluate(e=>e.open));
  for(const name of rotation){await page.setViewportSize(sizes[name]);await page.waitForTimeout(80);await check('first visit '+name);}
  if(lang==='de'&&rotation.length===1)await page.screenshot({path:`${__dirname}/caravan-intro-${rotation[0]}-after.png`});
  await click('.modal-buttons .primary');assert.equal(await page.locator('#dialog').evaluate(e=>e.open),false,'pointer starts the game');const first=await state();assert.equal(first.cash,1200);assert.equal(first.turn,0);await check('playing','.back,#help,#new,[data-view],#buy,#sell');
  await click('#buy');const bought=await state();assert.equal(bought.cargo[2],5);assert(bought.cash<first.cash);assert.equal(bought.turn,0);
  await click('[data-view="map"]');await check('travel controls','.back,#travel,#risk');await click('#travel');const travelled=await state();assert.equal(travelled.city,1);assert.equal(travelled.turn,1);r.interaction='Actual coordinate clicks started a game, bought five salt, and travelled to city 1 for exactly one turn.';
  await click('#new');await check('restart setup');
  const scrollBox=await page.locator('.modal-body').boundingBox();await page.mouse.move(scrollBox.x+scrollBox.width/2,scrollBox.y+Math.min(45,scrollBox.height/3));await page.mouse.wheel(0,1200);await page.waitForTimeout(120);await check('restart scrolled choices');
  await click('[data-mode="free"]');assert.equal(await page.locator('[data-mode="free"]').getAttribute('aria-pressed'),'true');await check('selected final mode');await click('#dialog-back');assert.deepEqual(await state(),travelled,'cancel keeps current progress');
  await click('#new');await check('restart reopened');await click('.modal-buttons button:nth-child(2)');const restarted=await state();assert.equal(restarted.seed,travelled.seed);assert.equal(restarted.cash,1200);assert.equal(restarted.turn,0);
  await check('restarted','.back,#help,#new,#buy');await click('.back');await page.waitForURL(/games\.html/);assert.equal(new URL(page.url()).searchParams.get('lang'),lang);r.phases.push({phase:'lobby language retained'});assert.deepEqual(r.errors,[]);r.passed=true;
 }catch(e){r.passed=false;r.failure=e.message;}finally{await context.close();report.cases.push(r);save();console.log(JSON.stringify({lang,rotation,passed:r.passed,failure:r.failure}));}
}}finally{await browser.close();report.finishedAt=new Date().toISOString();report.summary={passed:report.cases.filter(c=>c.passed).length,failed:report.cases.filter(c=>!c.passed).length,phaseChecks:report.cases.reduce((n,c)=>n+c.phases.length,0),firstVisitViewportChecks:report.cases.reduce((n,c)=>n+c.phases.filter(p=>p.phase.startsWith('first visit')).length,0)};save();}
if(report.summary.failed)process.exitCode=1;
})().catch(e=>{report.error=e.stack;save();console.error(e);process.exitCode=1;});
