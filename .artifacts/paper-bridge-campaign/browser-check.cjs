'use strict';
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'C:/Users/86137/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const { pathToFileURL } = require('node:url');
const root = path.resolve(__dirname, '../..');
const E = require(path.join(root, 'games/paper-bridge/engine.js'));
const key = 'boopland-paper-bridge-v1';
const errors = [], checks = [], layouts = [];
const record = name => { checks.push(name); console.log('PASS', name); };
const server = http.createServer((req,res) => {
  try {
    const file = path.resolve(root, '.' + decodeURIComponent(new URL(req.url, 'http://localhost').pathname));
    if (!file.startsWith(root + path.sep)) throw Error('Outside root');
    res.setHeader('Content-Type', ({'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2'})[path.extname(file)] || 'application/octet-stream');
    res.end(fs.readFileSync(file));
  } catch { res.writeHead(404); res.end(); }
});
const readSave = page => page.evaluate(key => JSON.parse(localStorage.getItem(key)), key);
let seedId=0;
async function seed(page, value) {
  await page.addInitScript(({key,value,marker}) => {
    if(location.protocol==='http:'&&!sessionStorage.getItem(marker)) {
      localStorage.setItem(key,JSON.stringify(value));sessionStorage.setItem(marker,'1');
    }
  }, {key,value,marker:`campaign-seed-${++seedId}`});
  await page.reload();
}
async function observe(page) {
  await page.evaluate(() => {
    const make = PaperBridge.createSimulation;
    PaperBridge.createSimulation = (...args) => window.trial = make(...args);
  });
}
async function finish(page) {
  for(let i=0;i<12;i++) {
    if(await page.locator('#dialog').evaluate(el=>el.open)) return;
    await page.clock.runFor(4000);
  }
  throw Error('Trial did not finish');
}
async function layout(page,width,height,lang,mode,testing=false) {
  await page.setViewportSize({width,height});
  await page.goto(base+`?lang=${lang}`);
  if((await readSave(page)).mode!==mode)await page.locator('#build-mode').click();
  if(testing)await page.locator('#test').click();
  const issues=await page.evaluate(()=>{
    const issues=[];
    if(document.documentElement.scrollWidth>innerWidth+1||document.documentElement.scrollHeight>innerHeight+1)issues.push('page overflow');
    for(const el of document.querySelectorAll('.back,#help,#levels,#game,#mission,[data-tool],#undo,#move,#erase,#clear,#build-mode,#test,#pause,#speed,#test-hud')){
      if(!el.getClientRects().length||getComputedStyle(el).visibility==='hidden')continue;
      const r=el.getBoundingClientRect();
      if(r.width<1||r.height<1||r.left<0||r.top<0||r.right>innerWidth+1||r.bottom>innerHeight+1)issues.push(`${el.id||el.className}: clipped`);
      if(el.tagName==='BUTTON'&&(el.scrollWidth>el.clientWidth+2||el.scrollHeight>el.clientHeight+2))issues.push(`${el.id||el.dataset.tool}: text overflow`);
      const hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
      if(el.tagName==='BUTTON'&&hit!==el&&!el.contains(hit))issues.push(`${el.id||el.dataset.tool}: obscured`);
    }
    if(document.body.textContent.includes('paperBridge.'))issues.push('untranslated key');
    return issues;
  });
  layouts.push({width,height,lang,mode,testing,issues});
}
let base;
(async()=>{
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  base=`http://127.0.0.1:${server.address().port}/games/paper-bridge/index.html`;
  const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
  try {
    const page=await browser.newPage({viewport:{width:1280,height:720}});
    page.on('pageerror',e=>errors.push(String(e)));
    page.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`);});
    await page.clock.install();
    await page.goto(base+'?lang=zh-CN');
    const first=E.example(E.LEVELS[0]), final=E.example(E.LEVELS[17]);
    const old={level:5,mode:'free',freeDesigns:{0:first},designs:{0:first},stars:{0:3},best:{0:E.usage(first).spent},history:{free:{0:[first.slice(0,-1)]},challenge:{0:[[]]}}};
    await seed(page,old);
    await page.locator('#levels').click();
    assert.equal(await page.locator('.level-card').count(),18);
    assert.equal(await page.locator('.chapter-heading').count(),3);
    await page.locator('.level-card').nth(0).click();
    let saved=await readSave(page);
    assert.deepEqual(saved.freeDesigns[0],first);assert.deepEqual(saved.designs[0],first);
    assert.equal(saved.stars[0],3);assert.equal(saved.best[0],E.usage(first).spent);
    await page.locator('#undo').click();assert.equal((await readSave(page)).freeDesigns[0].length,first.length-1);
    record('legacy designs, stars, best costs and undo history survive the eighteen-level upgrade');

    await seed(page,{...old,level:17,freeDesigns:{...old.freeDesigns,17:final},designs:{...old.designs,17:final}});
    assert.match(await page.locator('#mission').textContent(),/16.*3.*12.*强阵风/);
    await page.screenshot({path:path.join(__dirname,'desktop.png')});
    await observe(page);
    await page.locator('#test').click();await page.clock.runFor(2000);
    await page.locator('#pause').click();const paused=await page.evaluate(()=>trial.time);
    await page.clock.runFor(3000);assert.equal(await page.evaluate(()=>trial.time),paused);
    await page.locator('#resume').click();await page.locator('#speed').click();
    await page.clock.runFor(6000);
    assert.equal(await page.evaluate(()=>trial.status),'running');
    assert.equal(await page.evaluate(()=>trial.completed),1);
    assert.match(await page.locator('#test-caption').textContent(),/2\/3.*9/);
    await finish(page);
    assert.match(await page.locator('#dialog-content').textContent(),/已通过 3 \/ 3/);
    assert.doesNotMatch(await page.locator('#dialog-content').textContent(),/十八座纸桥全部通车/);
    saved=await readSave(page);assert.equal(saved.cleared[17],true);assert.equal(saved.stars[17],0);
    record('three-round free trial, increasing mass, pause/resume, 2× speed and separate progress');

    await page.locator('#close-dialog').click();await page.locator('#test').click();
    await page.locator('#build-mode').click();
    await page.locator('#test').click();await page.locator('#speed').click();await finish(page);
    saved=await readSave(page);assert.equal(saved.stars[17],3);assert.equal(saved.best[17],E.usage(final).spent);
    await page.screenshot({path:path.join(__dirname,'three-stars.png')});
    await page.reload();await page.locator('#levels').click();
    assert.match(await page.locator('.campaign-summary').textContent(),/2 \/ 18/);
    assert.match(await page.locator('#dialog-content').textContent(),/6 \/ 54/);
    await page.locator('.level-card').nth(17).scrollIntoViewIfNeeded();
    assert.match(await page.locator('.level-card').nth(17).textContent(),/最低花费 3648/);
    await page.screenshot({path:path.join(__dirname,'chapters.png')});
    await page.locator('.level-card').nth(17).click();
    record('budget completion awards three stars, preserves best cost, and restores chapter progress');

    const weak=final.filter(e=>!(e.type==='rope'&&e.b.x===480));
    await seed(page,{...old,level:17,mode:'challenge',designs:{17:weak}});await observe(page);
    await page.locator('#test').click();await page.locator('#speed').click();await finish(page);
    assert.equal(await page.evaluate(()=>trial.status),'lost');assert.equal(await page.evaluate(()=>trial.completed),2);
    assert.equal((await readSave(page)).stars[17],0);
    const restart=page.locator('#dialog-content button').filter({hasText:'重新开始'});
    await restart.click();assert.equal((await readSave(page)).designs[17].length,0);
    await page.locator('#undo').click();assert.deepEqual((await readSave(page)).designs[17],weak);
    record('late-load failure grants no stars; restart and undo recover the entire bridge');

    await seed(page,{...old,level:17,freeDesigns:{17:final},designs:{17:final}});
    const sizes=[[320,568],[360,640],[390,844],[568,320],[844,390],[768,1024],[1024,768],[1280,720],[1920,1080]];
    for(const [w,h] of sizes)await layout(page,w,h,'zh-CN','free');
    for(const lang of ['zh-CN','en','ja','ko','fr','de','es','pt-BR'])for(const mode of ['free','challenge'])for(const [w,h] of [[320,568],[568,320]])await layout(page,w,h,lang,mode);
    for(const lang of ['zh-CN','en','ja','ko','fr','de','es','pt-BR'])for(const mode of ['free','challenge'])for(const [w,h] of [[320,568],[568,320]])await layout(page,w,h,lang,mode,true);
    for(const [w,h,name] of [[390,844,'phone'],[568,320,'landscape']]){
      await layout(page,w,h,'zh-CN','free');await page.clock.runFor(3000);await page.screenshot({path:path.join(__dirname,`${name}.png`)});
    }
    assert.deepEqual(layouts.filter(x=>x.issues.length),[]);
    record('75 building/running viewport/language/mode layouts have no page overflow, clipped controls or missing text');

    await page.setViewportSize({width:320,height:568});
    await page.goto(base+'?lang=de');await page.locator('#levels').click();
    await page.locator('.level-card').nth(17).scrollIntoViewIfNeeded();await page.locator('.level-card').nth(17).click();
    await page.locator('#help').click();assert.ok((await page.locator('#dialog-content').textContent()).includes('Achtzehn'));
    await page.locator('#close-dialog').click();
    await page.locator('#test').click();await page.clock.runFor(1000);
    const hud=await page.locator('#test-hud').boundingBox();assert.ok(hud.x>=0&&hud.x+hud.width<=320);
    await page.locator('#test').click();
    await page.locator('.back').click();assert.match(page.url(),/games\.html\?lang=de/);
    record('small-screen chapter picker, localized help, running HUD and language-preserving lobby return');

    const touch=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
    const tp=await touch.newPage();await tp.goto(base+'?lang=zh-CN');
    await tp.locator('#levels').tap();await tp.locator('.level-card').nth(17).tap();
    assert.equal(await tp.locator('#level-number').textContent(),'18');
    await tp.locator('#build-mode').tap();assert.equal((await readSave(tp)).mode,'challenge');await touch.close();
    record('touch selects the final chapter and switches challenge mode');

    await page.goto(pathToFileURL(path.join(root,'games/paper-bridge/index.html')).href+'?lang=zh-CN');
    await page.locator('#levels').click();assert.equal(await page.locator('.level-card').count(),18);
    await page.locator('.level-card').nth(17).click();assert.match(await page.locator('#mission').textContent(),/16.*3/);
    assert.deepEqual(errors,[]);record('direct file opening and HTTP assets work without browser errors');
  } finally {
    fs.writeFileSync(path.join(__dirname,'results.json'),JSON.stringify({checks,layouts,errors},null,2));
    await browser.close();await new Promise(r=>server.close(r));
  }
})().catch(e=>{console.error(e);process.exitCode=1;server.close();});
