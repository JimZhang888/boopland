const fs=require('node:fs'),assert=require('node:assert/strict');
const {chromium}=require('C:/Users/86137/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const sizes={portrait:{width:320,height:568},landscape:{width:568,height:320},desktop:{width:1280,height:720}};
const report={startedAt:new Date().toISOString(),browser:'Headless Chrome via Playwright',languages:['zh-CN','de'],viewports:Object.values(sizes),before:JSON.parse(fs.readFileSync(`${__dirname}/final-intro-before.json`,'utf8')),cases:[],fixes:[
 {slug:'mahjong-solitaire',change:'Keep the existing lobby/help navigation, title, resume and start/restart actions outside a bounded menu scroll area.',files:['games/mahjong-solitaire/index.html','games/mahjong-solitaire/style.css']},
 {slug:'dungeon-expedition',change:'Wrap generated notes/settings in a scrollable body and retain the fixed exit/close heading and action row. Update two scroll targets in the author browser check.',files:['games/dungeon-expedition/game.js','games/dungeon-expedition/style.css','games/dungeon-expedition/tests/browser-check.cjs']}
],limitations:['Mouse/keyboard tests and emulated touch capability in Chrome, not physical devices.','This first-visit check starts real sessions and selects/removes a pair or moves a dungeon step; full author gameplay suites are recorded separately.']};
const save=()=>fs.writeFileSync(`${__dirname}/final-intro-fixes.json`,JSON.stringify(report,null,2));
(async()=>{const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try{for(const slug of ['mahjong-solitaire','dungeon-expedition'])for(const lang of report.languages)for(const rotation of [['desktop','portrait','landscape','desktop'],['portrait','desktop','landscape','portrait']]){
 const context=await browser.newContext({viewport:sizes[rotation[0]],hasTouch:true}),page=await context.newPage(),r={slug,lang,rotation,phases:[],errors:[]};page.on('pageerror',e=>r.errors.push(e.message));
 const mahjong=slug==='mahjong-solitaire',modal=mahjong?'#menu-dialog':'#dialog',primary=mahjong?'#start':'#dialog-body .dialog-actions .primary',back=mahjong?'.back-link':'.back';
 async function check(phase,selector='dialog[open] .dialog-nav button,dialog[open] .dialog-nav a,dialog[open] .dialog-tools button,dialog[open] .dialog-tools a,dialog[open] .dialog-actions button,dialog[open] #resume'){
  const controls=await page.locator(selector).evaluateAll(nodes=>nodes.filter(e=>{const r=e.getBoundingClientRect();return r.width&&r.height&&getComputedStyle(e).visibility!=='hidden';}).map(e=>{const r=e.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return{id:e.id||e.className,text:(e.innerText||e.ariaLabel||'').slice(0,60),x:r.x,y:r.y,w:r.width,h:r.height,inside:r.x>=-1&&r.y>=-1&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1,hit:!!hit&&(hit===e||e.contains(hit))};}));
  assert(controls.length,'visible primary controls');for(const b of controls){assert(b.inside,`${phase}: ${b.id||b.text} outside`);assert(b.hit,`${phase}: ${b.id||b.text} covered`);}
  const dimensions=await page.evaluate(()=>({width:innerWidth,height:innerHeight,scrollWidth:document.documentElement.scrollWidth,scrollHeight:document.documentElement.scrollHeight}));assert(dimensions.scrollWidth<=dimensions.width+1&&dimensions.scrollHeight<=dimensions.height+1,phase+' page overflow');r.phases.push({phase,controls,dimensions});
 }
 async function click(selector){const b=await page.locator(selector).first().boundingBox();assert(b,selector+' exists');await page.mouse.click(b.x+b.width/2,b.y+b.height/2);await page.waitForTimeout(60);}
 try{
  await page.goto(`file:///D:/boopland/boopland/games/${slug}/index.html?lang=${lang}`);assert(await page.locator(modal).evaluate(e=>e.open));
  for(const name of rotation){await page.setViewportSize(sizes[name]);await page.waitForTimeout(80);await check('first visit '+name);if(name==='landscape'&&lang==='de'&&rotation[0]==='desktop')await page.screenshot({path:`${__dirname}/${slug}-intro-after.png`});}
  await click(primary);assert.equal(await page.locator(modal).evaluate(e=>e.open),false,'actual pointer starts');await check('playing',mahjong?'.back-link,#hint,#menu,#help':'.back,#menu,#help,.dpad button');
  if(mahjong){
   assert.equal(await page.locator('#remaining').innerText(),'144');await click('#hint');const ids=await page.locator('.is-hint').evaluateAll(nodes=>nodes.map(e=>e.dataset.id));assert.equal(ids.length,2);for(const id of ids)await click(`[data-id="${id}"]`);assert.equal(await page.locator('#remaining').innerText(),'142');r.interaction='Real hint and two tile clicks removed one valid pair';
   await click('#menu');await page.setViewportSize(sizes.landscape);await page.waitForTimeout(80);await check('in-game menu short landscape');await click('#resume');await click('#help');await check('help exits');await click('#close-help');
   await click('#menu');await check('restart menu');await click('#restart');assert.equal(await page.locator('#remaining').innerText(),'144');
  }else{
   const move=await page.evaluate(()=>{const s=DungeonEngine.deserialize(localStorage.getItem('boopland-dungeon-expedition-v1'));const d=DungeonEngine.DIRS.find(([dx,dy])=>DungeonEngine.walkable(s,s.player.x+dx,s.player.y+dy)&&!s.enemies.some(e=>e.x===s.player.x+dx&&e.y===s.player.y+dy));return {before:{x:s.player.x,y:s.player.y,turn:s.turn},d};});assert(move.d,'open neighboring cell');await click(`[data-move="${move.d.join(',')}"]`);
   const after=await page.evaluate(()=>{const s=DungeonEngine.deserialize(localStorage.getItem('boopland-dungeon-expedition-v1'));return{x:s.player.x,y:s.player.y,turn:s.turn};});assert.deepEqual(after,{x:move.before.x+move.d[0],y:move.before.y+move.d[1],turn:move.before.turn+1});r.interaction='Real direction-button click moved one tile and advanced exactly one turn';
   await click('#menu');await page.setViewportSize(sizes.landscape);await page.waitForTimeout(80);await check('in-game menu short landscape');await click('#dialog-body .primary');await click('#help');await check('help exits');await click('#dialog-body .primary');
   await click('#menu');await click('#dialog-body .dialog-actions button:nth-child(2)');await check('restart setup');await click('#dialog-body .dialog-actions button:last-child');await check('restart cancelled');await click('#dialog-body .primary');
  }
  await check('returned to playing',back);await click(back);await page.waitForURL(/games\.html/);assert.equal(new URL(page.url()).searchParams.get('lang'),lang);r.phases.push({phase:'lobby language retained'});assert.equal(r.errors.length,0);r.passed=true;
 }catch(e){r.passed=false;r.failure=e.message;}finally{await context.close();report.cases.push(r);save();console.log(JSON.stringify({slug,lang,rotation,passed:r.passed,failure:r.failure}));}
}}finally{await browser.close();report.finishedAt=new Date().toISOString();report.summary={passed:report.cases.filter(c=>c.passed).length,failed:report.cases.filter(c=>!c.passed).length,phaseChecks:report.cases.reduce((n,c)=>n+c.phases.length,0),firstVisitViewportChecks:report.cases.reduce((n,c)=>n+c.phases.filter(p=>p.phase.startsWith('first visit')).length,0)};save();}
if(report.summary.failed)process.exitCode=1;
})().catch(e=>{report.error=e.stack;save();console.error(e);process.exitCode=1;});
