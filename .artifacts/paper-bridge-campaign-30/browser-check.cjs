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
    const first=E.example(E.LEVELS[0]), final=E.example(E.LEVELS[29]);
    const previous=E.example(E.LEVELS[17]);
    const old={level:17,mode:'free',freeDesigns:{0:first,17:previous},designs:{0:first,17:previous},stars:{0:3,17:3},cleared:{17:true},best:{0:E.usage(first).spent,17:E.usage(previous).spent},history:{free:{0:[first.slice(0,-1)]},challenge:{0:[[]]}}};
    await seed(page,old);
    await page.locator('#levels').click();
    assert.equal(await page.locator('.level-card').count(),30);
    assert.equal(await page.locator('.chapter-heading').count(),5);
    await page.locator('.level-card').nth(0).click();
    let saved=await readSave(page);
    assert.deepEqual(saved.freeDesigns[0],first);assert.deepEqual(saved.designs[0],first);
    assert.equal(saved.stars[17],3);assert.equal(saved.cleared[17],true);assert.deepEqual(saved.freeDesigns[17],previous);assert.deepEqual(saved.designs[17],previous);
    assert.equal(saved.stars[0],3);assert.equal(saved.best[0],E.usage(first).spent);
    await page.locator('#undo').click();assert.equal((await readSave(page)).freeDesigns[0].length,first.length-1);
    record('legacy designs, stars, best costs and undo history survive the thirty-level upgrade');

    await seed(page,{...old,level:29,freeDesigns:{...old.freeDesigns,29:final},designs:{...old.designs,29:final}});
    assert.match(await page.locator('#mission').textContent(),/18.*4.*20.*强阵风/);
    await page.screenshot({path:path.join(__dirname,'desktop.png')});
    await observe(page);
    await page.locator('#test').click();await page.clock.runFor(2000);
    await page.locator('#pause').click();const paused=await page.evaluate(()=>trial.time);
    await page.clock.runFor(3000);assert.equal(await page.evaluate(()=>trial.time),paused);
    await page.locator('#resume').click();await page.locator('#speed').click();
    await page.clock.runFor(6000);
    assert.equal(await page.evaluate(()=>trial.status),'running');
    assert.equal(await page.evaluate(()=>trial.completed),1);
    assert.match(await page.locator('#test-caption').textContent(),/2\/4.*14/);
    await finish(page);
    assert.match(await page.locator('#dialog-content').textContent(),/已通过 4 \/ 4/);
    assert.doesNotMatch(await page.locator('#dialog-content').textContent(),/30 座纸桥全部通车/);
    saved=await readSave(page);assert.equal(saved.cleared[29],true);assert.equal(saved.stars[29],0);
    record('four-round free trial, increasing mass, pause/resume, 2× speed and separate progress');

    await page.locator('#close-dialog').click();await page.locator('#test').click();
    await page.locator('#build-mode').click();
    await page.locator('#test').click();await page.locator('#speed').click();await finish(page);
    saved=await readSave(page);assert.equal(saved.stars[29],3);assert.equal(saved.best[29],E.usage(final).spent);
    await page.screenshot({path:path.join(__dirname,'three-stars.png')});
    await page.reload();await page.locator('#levels').click();
    assert.match(await page.locator('.campaign-summary').textContent(),/3 \/ 30/);
    assert.match(await page.locator('#dialog-content').textContent(),/9 \/ 90/);
    await page.locator('.level-card').nth(29).scrollIntoViewIfNeeded();
    assert.match(await page.locator('.level-card').nth(29).textContent(),/最低花费 4040/);
    await page.screenshot({path:path.join(__dirname,'chapters.png')});
    await page.locator('.level-card').nth(29).click();
    record('budget completion awards three stars, preserves best cost, and restores chapter progress');

    await seed(page,{...old,level:29,mode:'challenge',designs:{29:final},stars:Object.fromEntries(Array.from({length:29},(_,i)=>[i,3]))});
    await page.locator('#test').click();await page.locator('#speed').click();await finish(page);
    assert.match(await page.locator('#dialog-content').textContent(),/30 座纸桥全部通车/);
    await page.locator('#close-dialog').click();await page.locator('#levels').click();
    assert.match(await page.locator('.campaign-summary').textContent(),/30 \/ 30/);
    assert.match(await page.locator('#dialog-content').textContent(),/90 \/ 90/);
    record('all thirty levels completed shows the correct finale and ninety stars');

    const weak=final.filter(e=>!(e.type==='wood'&&e.a.x===120&&e.b.x===160));
    await seed(page,{...old,level:29,mode:'challenge',designs:{29:weak}});await observe(page);
    await page.locator('#test').click();await page.locator('#speed').click();await finish(page);
    assert.equal(await page.evaluate(()=>trial.status),'lost');assert.equal(await page.evaluate(()=>trial.completed),3);
    assert.equal((await readSave(page)).stars[29],0);
    const restart=page.locator('#dialog-content button').filter({hasText:'重新开始'});
    await restart.click();assert.equal((await readSave(page)).designs[29].length,0);
    await page.locator('#undo').click();assert.deepEqual((await readSave(page)).designs[29],weak);
    record('late-load failure grants no stars; restart and undo recover the entire bridge');

    await seed(page,{...old,level:29,freeDesigns:{29:final},designs:{29:final}});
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
    await page.locator('.level-card').nth(29).scrollIntoViewIfNeeded();await page.locator('.level-card').nth(29).click();
    await page.locator('#help').click();assert.ok((await page.locator('#dialog-content').textContent()).includes('30 Brücken in 5 Kapiteln'));
    await page.locator('#close-dialog').click();
    await page.locator('#test').click();await page.clock.runFor(1000);
    const hud=await page.locator('#test-hud').boundingBox();assert.ok(hud.x>=0&&hud.x+hud.width<=320);
    await page.locator('#test').click();
    await page.locator('.back').click();assert.match(page.url(),/games\.html\?lang=de/);
    record('small-screen chapter picker, localized help, running HUD and language-preserving lobby return');

    const touch=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
    const tp=await touch.newPage();await tp.goto(base+'?lang=zh-CN');
    await tp.locator('#levels').tap();await tp.locator('.level-card').nth(29).tap();
    assert.equal(await tp.locator('#level-number').textContent(),'30');
    await tp.locator('#build-mode').tap();assert.equal((await readSave(tp)).mode,'challenge');await touch.close();
    record('touch selects the final chapter and switches challenge mode');

    await page.goto(pathToFileURL(path.join(root,'games/paper-bridge/index.html')).href+'?lang=zh-CN');
    await page.locator('#levels').click();assert.equal(await page.locator('.level-card').count(),30);
    await page.locator('.level-card').nth(29).click();assert.match(await page.locator('#mission').textContent(),/18.*4/);
    assert.deepEqual(errors,[]);record('direct file opening and HTTP assets work without browser errors');
  } finally {
    fs.writeFileSync(path.join(__dirname,'results.json'),JSON.stringify({checks,layouts,errors},null,2));
    await browser.close();await new Promise(r=>server.close(r));
  }
})().catch(e=>{console.error(e);process.exitCode=1;server.close();});
