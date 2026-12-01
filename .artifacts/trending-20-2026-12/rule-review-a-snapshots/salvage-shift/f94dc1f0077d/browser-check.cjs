/* Uses the supplied local Playwright runtime; never installs dependencies. */
const { chromium } = require('C:/Users/86137/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const http = require('node:http');
const E = require('./engine.js');
const { solveCampaign } = require('./simulator.cjs');
const KEY = 'boopland-salvage-shift-v1';
const base = pathToFileURL(path.join(__dirname, 'index.html')).href;
const artifacts = path.join(os.tmpdir(), 'salvage-shift-qa');
fs.mkdirSync(artifacts, { recursive: true });
let passed = 0;
const errors = [];
const external = [];
const summaries = [];
async function bounds(page, selector) {
  const b = await page.locator(selector).boundingBox(), vp = page.viewportSize();
  assert.ok(b && b.width > 0 && b.height > 0, `${selector} visible`);
  assert.ok(b.x >= -.5 && b.y >= -.5 && b.x + b.width <= vp.width + .5 && b.y + b.height <= vp.height + .5, `${selector} within viewport: ${JSON.stringify(b)}`);
}
async function layout(page, modal) {
  const overflow = await page.evaluate(() => ({ w: document.documentElement.scrollWidth - innerWidth, h: document.documentElement.scrollHeight - innerHeight }));
  assert.ok(overflow.w <= 1 && overflow.h <= 1, 'page has no overflow ' + JSON.stringify(overflow));
  await bounds(page, '.back'); await bounds(page, '.dashboard'); await bounds(page, '#world');
  if(modal) { await bounds(page, '.paper-modal'); await bounds(page, '#modal-actions'); await bounds(page, '#modal-actions button:last-child'); }
  else for(const id of ['#interact','#brake','#pulse','#drop','#extract','#pause','#map']) await bounds(page,id);
}
async function open(browser, size, lang, raw, url = base) {
  const context=await browser.newContext({viewport:{width:size[0],height:size[1]},deviceScaleFactor:1,hasTouch:size[0]<900});
  const page=await context.newPage();
  page.on('pageerror',e=>errors.push('pageerror: '+e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push('console: '+m.text());});
  page.on('requestfailed',r=>errors.push('request: '+r.url()+' '+r.failure()?.errorText));
  page.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith('http://127.0.0.1:'))external.push(r.url());});
  await page.addInitScript(({key,raw})=>{localStorage.removeItem(key);if(raw!==undefined)localStorage.setItem(key,raw);},{key:KEY,raw});
  await page.goto(url+'?lang='+lang);
  await page.waitForFunction(()=>window.SalvageGame && document.querySelector('#modal-actions button'));
  return {page,context};
}
(async()=>{
  const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
  try {
    for(const size of [[320,568],[568,320],[1280,720],[768,1024]])for(const lang of ['zh-CN','de']){
      const {page,context}=await open(browser,size,lang);
      await layout(page,true);
      assert.ok((await page.locator('.back').getAttribute('href')).includes('lang='+lang));
      assert.equal(await page.evaluate(()=>document.documentElement.lang),lang);
      await page.screenshot({path:path.join(artifacts,`${size.join('x')}-${lang}-welcome.png`)});
      await page.locator('#modal-actions .primary').click();
      await page.waitForFunction(()=>SalvageGame.snapshot().status==='active');
      await layout(page,false);
      const before=await page.evaluate(()=>SalvageGame.snapshot().player);
      if(size[0]<900){const b=await page.locator('[data-move="1,0"]').boundingBox();await page.mouse.move(b.x+b.width/2,b.y+b.height/2);await page.mouse.down();await page.waitForTimeout(650);await page.mouse.up();}
      else {await page.keyboard.down('ArrowRight');await page.waitForTimeout(650);await page.keyboard.up('ArrowRight');}
      const moved=await page.evaluate(()=>SalvageGame.snapshot().player);
      assert.ok(moved.x-before.x>15,'direction input moves actual player');
      await page.locator('#brake').click();assert.equal(await page.evaluate(()=>SalvageGame.snapshot().cautious),false);
      await page.locator('#brake').click();assert.equal(await page.evaluate(()=>SalvageGame.snapshot().cautious),true);
      await page.locator('#pause').click();await layout(page,true);
      const frozen=await page.evaluate(()=>SalvageGame.snapshot());await page.waitForTimeout(250);
      assert.deepEqual(await page.evaluate(()=>SalvageGame.snapshot()),frozen,'pause stops the whole engine');
      await page.locator('#modal-actions .primary').click();
      assert.equal(await page.evaluate(()=>SalvageGame.snapshot().status),'active');
      if(size[0]===320&&lang==='de'){
        const target=await page.evaluate(()=>{const s=SalvageGame.snapshot();return {x:Math.floor(s.player.x/48)*48+72,y:Math.floor(s.player.y/48)*48+24};});
        await page.locator('#map').tap();await page.waitForTimeout(80);
        const point=await page.evaluate(p=>SalvageGame.worldToScreen(p.x,p.y),target),box=await page.locator('#world').boundingBox();
        await page.touchscreen.tap(box.x+point.x,box.y+point.y);
        await page.waitForFunction(p=>{const s=SalvageGame.snapshot();return Math.hypot(s.player.x-p.x,s.player.y-p.y)<15;},target,{timeout:7000});
        assert.equal(await page.locator('#map').textContent(),'Karte');passed++;
      }
      await page.screenshot({path:path.join(artifacts,`${size.join('x')}-${lang}-active.png`)});
      passed++;summaries.push(`${size.join('x')} ${lang}: welcome, controls, pause/resume, layout`);await context.close();
    }
    const {page,context}=await open(browser,[1280,720],'en',E.serialize(E.create(7)));
    await page.locator('#modal-actions .primary').click();
    // Use only map taps and visible controls to recover, set down, reload and sell a real object.
    const target=await page.evaluate(()=>{const s=SalvageGame.snapshot(),m=SalvageEngine.create(s.seed);return s.items.filter(i=>i.status==='loose').sort((a,b)=>SalvageEngine.path(m,s.player,a).length-SalvageEngine.path(m,s.player,b).length)[0];});
    async function tapWorld(target){await page.locator('#map').click();await page.waitForTimeout(80);const p=await page.evaluate(p=>SalvageGame.worldToScreen(p.x,p.y),target);const b=await page.locator('#world').boundingBox();await page.mouse.click(b.x+p.x,b.y+p.y);}
    await tapWorld(target);
    await page.waitForFunction(target=>{const s=SalvageGame.snapshot();return Math.hypot(s.player.x-target.x,s.player.y-target.y)<15&&Math.hypot(s.cart.x-target.x,s.cart.y-target.y)<45;},target,{timeout:30000});
    await page.locator('#interact').click();assert.ok((await page.evaluate(()=>SalvageGame.snapshot().items.filter(i=>i.status==='loaded'))).length===1);
    await page.locator('#drop').click();assert.equal(await page.evaluate(()=>SalvageGame.snapshot().items.filter(i=>i.status==='loaded').length),0);
    await page.locator('#interact').click();assert.equal(await page.evaluate(()=>SalvageGame.snapshot().items.filter(i=>i.status==='loaded').length),1);
    const dock=E.create(7).dock;await tapWorld(dock);
    await page.waitForFunction(d=>{const s=SalvageGame.snapshot();return Math.hypot(s.player.x-d.x,s.player.y-d.y)<45&&Math.hypot(s.cart.x-d.x,s.cart.y-d.y)<80;},dock,{timeout:30000});
    await page.locator('#interact').click();const delivered=await page.evaluate(()=>SalvageGame.snapshot().delivered);assert.ok(delivered>0);
    await page.locator('#interact').click();assert.equal(await page.evaluate(()=>SalvageGame.snapshot().delivered),delivered);
    assert.equal(await page.locator('#quota-value').textContent(),`${delivered} / ${E.create(7).quota}`);
    await page.locator('#pause').click();await page.locator('#modal-actions .primary').click();
    const savedRaw=await page.evaluate(key=>localStorage.getItem(key),KEY);assert.ok(E.restore(savedRaw));
    const beforeLanguage=await page.evaluate(()=>SalvageGame.snapshot());
    await page.evaluate(()=>BooplandI18n.setLanguage('ja'));
    assert.equal(await page.title(),'夜の回収便 · Boopland');assert.equal(await page.evaluate(()=>SalvageGame.snapshot().seed),beforeLanguage.seed);assert.equal(await page.evaluate(()=>SalvageGame.snapshot().delivered),delivered);passed++;
    await page.close();const actualReload=await context.newPage();await actualReload.goto(base+'?lang=en');
    assert.equal(await actualReload.evaluate(()=>SalvageGame.snapshot().status),'paused');assert.equal(await actualReload.evaluate(()=>SalvageGame.snapshot().delivered),delivered);await actualReload.close();
    // A new page loads that saved real play session, which must be safely paused.
    await context.close();
    const reload=await open(browser,[320,568],'de',savedRaw);assert.equal(await reload.page.evaluate(()=>SalvageGame.snapshot().status),'paused');assert.equal(await reload.page.evaluate(()=>SalvageGame.snapshot().delivered),delivered);
    await reload.page.locator('#modal-actions button:first-child').click();await layout(reload.page,true);await reload.page.locator('#modal-actions .primary').click();assert.equal(await reload.page.evaluate(()=>SalvageGame.snapshot().delivered),0);await reload.context.close();
    passed++;summaries.push('Real browser map travel, load/drop/reload, dock delivery, no double credit, saved resume and restart');
    const solved=solveCampaign(7);
    for(const [index,raw]of [[0,solved.log.checkpoints[0]],[4,solved.log.checkpoints[4]]])for(const size of [[320,568],[568,320]]){
      const v=await open(browser,size,'de',raw);await layout(v.page,true);
      if(index===0){const before=await v.page.evaluate(()=>SalvageGame.snapshot().bank);await v.page.locator('.upgrade-row button:not(:disabled)').first().click();assert.ok((await v.page.evaluate(()=>SalvageGame.snapshot().bank))<before);await v.page.locator('#modal-actions .primary').click();assert.equal(await v.page.evaluate(()=>SalvageGame.snapshot().night),1);}
      else {assert.equal(await v.page.evaluate(()=>SalvageGame.snapshot().status),'complete');await v.page.locator('#modal-actions .primary').click();assert.equal(await v.page.evaluate(()=>SalvageGame.snapshot().night),0);}
      await v.context.close();passed++;
    }
    const failed=E.create(7);E.start(failed);while(failed.status==='active')E.tick(failed,{},.05);
    const failure=await open(browser,[568,320],'de',E.serialize(failed));await layout(failure.page,true);await failure.page.locator('#modal-actions .primary').click();assert.equal(await failure.page.evaluate(()=>SalvageGame.snapshot().status),'active');await failure.context.close();passed++;
    const broken=await open(browser,[320,568],'zh-CN','{"version":1,"items":"corrupt"}');assert.ok((await broken.page.locator('#modal-content').textContent()).includes('损坏'));await broken.page.locator('#modal-actions .primary').click();assert.equal(await broken.page.evaluate(()=>SalvageGame.snapshot().status),'active');await broken.context.close();passed++;
    for(const [field,value]of [['type',-1],['weight',-100],['value',1e9]]){
      const seed=E.create(9127),raw=JSON.parse(E.serialize(seed));raw.items[0].status='loaded';raw.items[0][field]=value;
      const v=await open(browser,[320,568],'zh-CN',JSON.stringify(raw));await layout(v.page,true);
      await v.page.locator('#modal-actions .primary').click();
      assert.equal(await v.page.locator('#cargo-value').textContent(),`${seed.items[0].weight}/8 kg`);
      await v.page.locator('#interact').click();assert.equal(await v.page.evaluate(()=>SalvageGame.snapshot().delivered),seed.items[0].value);
      await v.page.locator('#interact').click();assert.equal(await v.page.evaluate(()=>SalvageGame.snapshot().delivered),seed.items[0].value);
      await v.page.locator('#pause').click();
      const normalized=await v.page.evaluate(key=>localStorage.getItem(key),KEY);assert.ok(E.restore(normalized));
      assert.equal(Object.hasOwn(JSON.parse(normalized).items[0],field),false,'extra item definition is not re-saved');
      await v.context.close();passed++;
    }
    const guardRaw=JSON.parse(E.serialize(E.create(9127)));
    guardRaw.guards[0]={...guardRaw.guards[0],...JSON.parse('{"route":[{"x":"bad","y":null}],"rethink":1000000000,"__proto__":{"tainted":true}}')};
    const guardSave=await open(browser,[568,320],'de',JSON.stringify(guardRaw));await guardSave.page.locator('#modal-actions .primary').click();
    await guardSave.page.waitForFunction(()=>SalvageGame.snapshot().elapsed>.4);
    const guardState=await guardSave.page.evaluate(()=>SalvageGame.snapshot());assert.ok(guardState.guards.every(g=>Number.isFinite(g.x)&&Number.isFinite(g.y)));
    assert.ok(E.restore(JSON.stringify(guardState)));await guardSave.context.close();passed++;
    summaries.push('Corrupt item type/weight/value and guard runtime extensions are ignored; real UI unloads only seeded value and re-saves cleanly');
    for(const lang of ['en','ja','ko','fr','es','pt-BR']){const v=await open(browser,[568,320],lang);await layout(v.page,true);await v.page.locator('#modal-actions .primary').click();await layout(v.page,false);assert.ok(!(await v.page.locator('body').innerText()).includes('salvage.'));await v.context.close();passed++;}
    const deniedContext=await browser.newContext({viewport:{width:320,height:568}}),denied=await deniedContext.newPage();
    denied.on('pageerror',e=>errors.push(e.message));await denied.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw new DOMException('Storage blocked','SecurityError');}}));
    await denied.goto(base+'?lang=en');assert.ok((await denied.locator('#modal-content').textContent()).includes('Storage is unavailable'));await denied.locator('#modal-actions .primary').click();assert.equal(await denied.evaluate(()=>SalvageGame.snapshot().status),'active');await deniedContext.close();passed++;
    const root=path.resolve(__dirname,'../..');const server=http.createServer((req,res)=>{
      const file=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));
      if(!file.startsWith(root+path.sep)){res.writeHead(403);res.end();return;}
      fs.readFile(file,(error,data)=>{if(error){res.writeHead(404);res.end();return;}res.setHeader('Content-Type',file.endsWith('.js')?'text/javascript':file.endsWith('.css')?'text/css':file.endsWith('.svg')?'image/svg+xml':'text/html');res.end(data);});
    });
    await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
    try{const v=await open(browser,[1280,720],'de',undefined,`http://127.0.0.1:${server.address().port}/games/salvage-shift/index.html`);await v.page.locator('#modal-actions .primary').click();assert.equal(await v.page.evaluate(()=>SalvageGame.snapshot().status),'active');assert.ok((await v.page.locator('.back').getAttribute('href')).endsWith('games.html?lang=de'));await v.context.close();passed++;}finally{await new Promise(resolve=>server.close(resolve));}
    const cover=await browser.newPage({viewport:{width:660,height:400}});await cover.goto(pathToFileURL(path.join(__dirname,'cover.svg')).href);await cover.screenshot({path:path.join(artifacts,'cover.png')});await cover.close();
    assert.deepEqual(errors,[],'no browser console, page or resource failures');
    assert.deepEqual(external,[],'file and loopback play make no remote requests');
    console.log(JSON.stringify({passed,failed:0,browser:'Chrome headless',artifacts,summaries,errors},null,2));
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
