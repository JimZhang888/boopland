const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'C:/Users/86137/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const root=path.resolve(__dirname,'../..'),Pipe=require(path.join(root,'games/pipe-workshop/engine.js'));
const Traffic=require(path.join(root,'games/pocket-traffic/engine.js')),levels=require(path.join(root,'games/pocket-traffic/levels.js'));
const languages=['zh-CN','en','ja','ko','fr','de','es','pt-BR'];
const start=Date.now(),result={date:'2026-12-09',method:'Headless Chrome, real pointer/keyboard/touch events; reference solutions for sampled completions; desktop viewport simulation, not physical devices.',checks:[],layouts:[],errors:[]};
let browser;
async function fresh(slug,touch=false){
 const context=await browser.newContext({viewport:{width:1280,height:720},hasTouch:touch,reducedMotion:'reduce'}),page=await context.newPage();
 page.on('pageerror',e=>result.errors.push(e.message));
 await page.goto(pathToFileURL(path.join(root,`games/${slug}/index.html`)).href+'?lang=zh-CN');
 return {context,page};
}
async function save(page,slug){return page.evaluate(s=>JSON.parse(localStorage.getItem('boopland-'+s+'-v1')),slug);}
async function shot(page,name){await page.screenshot({path:path.join(__dirname,name+'.png')});}
async function layout(page,slug,lang,size,selectors){
 await page.setViewportSize({width:size[0],height:size[1]});
 await page.evaluate(lang=>BooplandI18n.setLanguage(lang),lang);
 await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
 const boxes=await page.evaluate(selectors=>({width:innerWidth,height:innerHeight,scrollW:document.documentElement.scrollWidth,scrollH:document.documentElement.scrollHeight,items:selectors.map(s=>{const r=document.querySelector(s).getBoundingClientRect();return {s,x:r.x,y:r.y,right:r.right,bottom:r.bottom,w:r.width,h:r.height};})}),selectors);
 assert.ok(boxes.scrollW<=size[0]+1&&boxes.scrollH<=size[1]+1,JSON.stringify({slug,lang,boxes}));
 for(const b of boxes.items)assert.ok(b.x>=-1&&b.y>=-1&&b.right<=size[0]+1&&b.bottom<=size[1]+1&&b.w>0&&b.h>0,JSON.stringify({slug,lang,boxes}));
 result.layouts.push({slug,lang,...boxes});
}
async function trafficMove(page,a,touch=false){
 const node=page.locator('#car-'+a.id);await node.focus();
 const key=a.dx?(a.dx>0?'ArrowRight':'ArrowLeft'):(a.dy>0?'ArrowDown':'ArrowUp');
 for(let i=0;i<Math.abs(a.dx||a.dy);i++)await page.keyboard.press(key);
 if(touch)await page.locator('#commit').tap();else await page.keyboard.press('Enter');
}
async function route(page){await page.locator('#route').click();await page.waitForFunction(()=>document.querySelector('#route-result').textContent!==BooplandI18n.t('pocketTraffic.thinking'));}
(async()=>{
 browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});result.browser=browser.version();
 try{
  const {context,page}=await fresh('pipe-workshop',true);
  await shot(page,'pipe-start');
  await page.locator('#check').click();await page.locator('[data-index="0"]').click();
  let s=(await save(page,'pipe-workshop')).state;
  assert.equal(await page.locator('.leak').count(),Pipe.report(s).leaks.length);
  assert.equal(await page.locator('#check').getAttribute('aria-pressed'),'true');
  await page.locator('#undo').click();assert.equal(await page.locator('.leak').count(),Pipe.report((await save(page,'pipe-workshop')).state).leaks.length);
  await page.locator('#check').click();assert.equal(await page.locator('.leak').count(),0);
  const before=(await save(page,'pipe-workshop')).state;
  await page.locator('[data-index="0"]').focus();await page.keyboard.press('h');
  s=(await save(page,'pipe-workshop')).state;
  assert.deepEqual(s.cells,before.cells);assert.equal(s.moves,before.moves);assert.equal(s.hints,0);
  assert.equal(await page.locator('.hinted').getAttribute('data-index'),await page.evaluate(()=>document.activeElement.dataset.index));
  await shot(page,'pipe-hint-preview');await page.keyboard.press('h');
  assert.equal((await save(page,'pipe-workshop')).state.hints,1);
  await page.locator('#undo').click();assert.deepEqual((await save(page,'pipe-workshop')).state.cells,before.cells);
  await page.locator('#reverse-mode').tap();await page.locator('[data-index="0"]').tap();
  assert.equal((await save(page,'pipe-workshop')).state.cells[0],Pipe.rotate(before.cells[0],-1));
  await page.locator('#reverse-mode').tap();
  result.checks.push('Pipe: persistent leak diagnosis follows rotate/undo; preview is read-only; H keeps board focus; second H applies once; undo restores; touch inverse rotation works.');
  // Sample the middle of the campaign through visible level controls.
  await page.locator('#levels').click();await page.locator('#chapter-select').selectOption('6');await page.locator('[data-level="49"]').click();
  for(let i=0;i<25;i++){
   s=(await save(page,'pipe-workshop')).state;
   for(let n=0;s.status!=='solved'&&s.cells[i]!==Pipe.puzzle(49).solution[i]&&n<3;n++){
    await page.locator(`[data-index="${i}"]`).click();s=(await save(page,'pipe-workshop')).state;
   }
  }
  assert.equal(s.status,'solved');await shot(page,'pipe-middle-win');await page.locator('#win-dialog .close').click();
  await page.locator('#levels').click();await page.locator('#chapter-select').selectOption('10');await page.locator('[data-level="98"]').click();
  await page.locator('#hint').click();
  for(const lang of languages)for(const size of [[320,568],[568,320],[768,1024],[1280,720]]){
   await layout(page,'pipe-workshop',lang,size,['#board','#status','#hint','#reverse-mode','#back']);
   assert.equal(await page.locator('#hint').textContent().then(x=>x.includes('pipeWorkshop.')),false);
  }
  await layout(page,'pipe-workshop','zh-CN',[320,568],['#board','#hint']);await shot(page,'pipe-phone-preview');
  await page.locator('#hint').tap();await page.locator('#check').tap();await shot(page,'pipe-phone-diagnosis');
  result.checks.push('Pipe: middle level 50 completed through real clicks, reference orientations used; maximum 7x7 hint preview checked across eight languages and four viewports.');
  await context.close();
  const traffic=await fresh('pocket-traffic',true),p=traffic.page;
  await shot(p,'traffic-start');await route(p);assert.match(await p.locator('#route-result').textContent(),/还需 3 步.*共 3 步.*3 星/);
  await p.locator('#save-checkpoint').click();await p.locator('#close-dialog').click();
  await trafficMove(p,levels[0].solution[0],true);
  await route(p);await p.locator('#save-checkpoint').click();await p.locator('#close-dialog').click();
  await trafficMove(p,levels[0].solution[1]);await route(p);
  assert.match(await p.locator('#route-result').textContent(),/还需 1 步.*共 3 步/);await shot(p,'traffic-route');
  await p.locator('#restore-checkpoint').click();assert.equal((await save(p,'pocket-traffic')).trail.length,1);
  await p.reload();await route(p);assert.equal(await p.locator('#restore-checkpoint').isEnabled(),true);
  await p.locator('#restore-checkpoint').click();await p.locator('#undo').click();assert.equal((await save(p,'pocket-traffic')).trail.length,0);
  // Deliberate detour, then a legal optimal finish: five total moves and two stars.
  const first=levels[0].solution[0];await trafficMove(p,first);await trafficMove(p,{id:first.id,dx:-first.dx,dy:-first.dy});
  await route(p);assert.match(await p.locator('#route-result').textContent(),/共 5 步.*2 星/);await p.locator('#close-dialog').click();
  for(const a of levels[0].solution)await trafficMove(p,a);
  await p.waitForSelector('#dialog[open] .win-stars');assert.equal(await p.locator('.win-stars').getAttribute('aria-label'),'获得 2 颗星，共 3 颗');await shot(p,'traffic-detour-win');
  await p.locator('#close-dialog').click();await p.locator('#open-levels').click();
  await p.locator('#level-filter').selectOption('improve');assert.equal(await p.locator('.level-button').count(),1);assert.equal(await p.locator('.level-button').getAttribute('data-level'),'0');
  await shot(p,'traffic-improve-filter');await p.locator('.level-button').click();assert.equal((await save(p,'pocket-traffic')).trail.length,5);
  await route(p);await p.locator('#restore-checkpoint').click();assert.equal((await save(p,'pocket-traffic')).records[levels[0].id],5);
  for(const a of levels[0].solution.slice(1))await trafficMove(p,a);
  assert.equal((await save(p,'pocket-traffic')).records[levels[0].id],3);
  await p.locator('#close-dialog').click();await p.locator('#open-levels').click();
  await p.locator('#level-filter').selectOption('improve');assert.equal(await p.locator('.level-button').count(),0);
  await p.locator('#level-filter').selectOption('all');await p.locator('[data-level="49"]').click();
  for(const a of levels[49].solution)await trafficMove(p,a);
  assert.equal((await save(p,'pocket-traffic')).records[levels[49].id],levels[49].optimal);
  await shot(p,'traffic-middle-win');await p.locator('#close-dialog').click();await p.locator('#open-levels').click();await p.locator('[data-level="98"]').click();
  await route(p);await p.locator('#save-checkpoint').click();
  for(const lang of languages)for(const size of [[320,568],[568,320],[768,1024],[1280,720]]){
   await layout(p,'pocket-traffic-route',lang,size,['#dialog','#close-dialog','.dialog-footer']);
   assert.equal(await p.locator('#route-result').textContent(),await p.evaluate(n=>BooplandI18n.t('pocketTraffic.routeResult',{remaining:n,total:n,stars:3}),levels[98].optimal));
  }
  await layout(p,'pocket-traffic-route','de',[568,320],['#dialog','.dialog-footer']);await shot(p,'traffic-route-landscape-de');
  await p.locator('#close-dialog').click();
  for(const lang of languages)for(const size of [[320,568],[568,320],[768,1024],[1280,720]])await layout(p,'pocket-traffic',lang,size,['#board-wrap','#route','#hint','.back','#status']);
  await layout(p,'pocket-traffic','zh-CN',[320,568],['#board-wrap','#route']);await shot(p,'traffic-phone');
  result.checks.push('Traffic: exact remaining-distance analysis for optimal and detour paths; checkpoint save/replace/reload/restore/undo; score preserved; two-star replay to three stars; filter only includes eligible completed puzzles; selecting current puzzle preserves progress; level 50 completed through real keyboard controls with reference solution.');
  await traffic.context.close();assert.deepEqual(result.errors,[]);result.durationSeconds=(Date.now()-start)/1000;result.success=true;
 }finally{result.durationSeconds=(Date.now()-start)/1000;fs.writeFileSync(path.join(__dirname,'review-results.json'),JSON.stringify(result,null,2));await browser?.close();}
 console.log(JSON.stringify({success:result.success,browser:result.browser,durationSeconds:result.durationSeconds,layouts:result.layouts.length,checks:result.checks,errors:result.errors},null,2));
})().catch(e=>{console.error(e);process.exitCode=1;});
