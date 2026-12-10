const { chromium } = require('C:/Users/86137/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const { pathToFileURL } = require('node:url');
const root = path.resolve(__dirname, '../..');
const E = require(path.join(root, 'games/paper-bridge/engine.js'));
const key = 'boopland-paper-bridge-v1';
const errors = [], checks = [], layouts = [];
const server = http.createServer((req, res) => {
  try {
    const relative = decodeURIComponent(new URL(req.url, 'http://localhost').pathname).replace(/^\/+/, '');
    const file = path.resolve(root, relative);
    if (!file.startsWith(root + path.sep)) throw Error('Outside root');
    res.setHeader('Content-Type', ({ '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.css':'text/css', '.svg':'image/svg+xml', '.woff2':'font/woff2' })[path.extname(file)] || 'application/octet-stream');
    res.end(fs.readFileSync(file));
  } catch { res.writeHead(404); res.end(); }
});
async function readSave(page) { return page.evaluate(key => JSON.parse(localStorage.getItem(key)), key); }
async function point(page, p) {
  return page.evaluate(({ p, level }) => {
    const r = document.querySelector('#game').getBoundingClientRect();
    const f = r.width < 600 ? { left:level.left-145, top:60, width:level.right-level.left+290, height:480 } : { left:0, top:0, width:960, height:560 };
    const s = Math.min(r.width/f.width, r.height/f.height);
    return { x:r.x+(r.width-f.width*s)/2+(p.x-f.left)*s, y:r.y+(r.height-f.height*s)/2+(p.y-f.top)*s };
  }, { p, level:E.LEVELS[0] });
}
async function tap(page, p) { const q = await point(page, p); await page.mouse.click(q.x, q.y); }
async function draw(page, type, a, b) { await page.locator(`[data-tool="${type}"]`).click(); await tap(page, a); await tap(page, b); }
async function drag(page, a, b) { const from=await point(page,a), to=await point(page,b); await page.mouse.move(from.x,from.y);await page.mouse.down();await page.mouse.move(to.x,to.y,{steps:8});await page.mouse.up(); }
async function clear(page) { await page.locator('#clear').click(); await page.locator('#dialog-content .primary').click(); }
async function layout(page, width, height, lang, mode='free') {
  await page.setViewportSize({width,height});
  await page.goto(base+`?lang=${lang}`);
  if((await readSave(page)).mode!==mode)await page.locator('#build-mode').click();
  await page.waitForTimeout(60);
  const issues = await page.evaluate(() => {
    const issues=[];
    if(document.documentElement.scrollWidth>innerWidth+1||document.documentElement.scrollHeight>innerHeight+1)issues.push('page overflow');
    for(const el of document.querySelectorAll('.back,#help,#levels,#game,[data-tool],#undo,#move,#erase,#clear,#grid-snap,#build-mode,#test')){
      const r=el.getBoundingClientRect();
      if(r.width<1||r.height<1||r.left<0||r.top<0||r.right>innerWidth+1||r.bottom>innerHeight+1)issues.push(`${el.id||el.className}: clipped`);
      if(el.tagName==='BUTTON' && (el.scrollWidth>el.clientWidth+2 || el.scrollHeight>el.clientHeight+2))issues.push(`${el.id||el.dataset.tool}: text overflow`);
      const hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
      if(el.tagName==='BUTTON'&&hit!==el&&!el.contains(hit))issues.push(`${el.id||el.dataset.tool}: obscured by ${hit?.id||hit?.className}`);
    }
    return issues;
  });
  layouts.push({width,height,lang,mode,issues});
}
let base;
(async()=>{
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  base=`http://127.0.0.1:${server.address().port}/games/paper-bridge/index.html`;
  const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
  try {
    const page=await browser.newPage({viewport:{width:1280,height:720}});
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto(base+'?lang=zh-CN');
    assert.equal(await page.locator('#mode').innerText(),'自由搭建');
    assert.equal(await page.locator('#stock-rope').innerText(),'∞');
    assert.equal(await page.locator('#grid-snap').getAttribute('aria-pressed'),'false');
    assert.equal(await page.locator('#hint').count(),0);
    await draw(page,'road',{x:320,y:320},{x:391,y:311});
    await draw(page,'wood',{x:391,y:311},{x:357,y:251});
    let saved=await readSave(page);
    assert.equal(saved.freeDesigns[0].length,2);
    assert.deepEqual(saved.freeDesigns[0][0].b,{x:391,y:311});
    await page.locator('#move').click();
    await drag(page,{x:391,y:311},{x:397,y:289});
    saved=await readSave(page);
    assert.deepEqual(saved.freeDesigns[0][0].b,{x:397,y:289});
    assert.deepEqual(saved.freeDesigns[0][1].a,{x:397,y:289});
    await page.locator('#undo').click();
    const freeDesign=(await readSave(page)).freeDesigns[0];
    assert.deepEqual(freeDesign[0].b,{x:391,y:311});
    checks.push('Off-grid drawing, shared-joint dragging and undo');
    await page.locator('#build-mode').click();
    assert.equal(await page.locator('#mode').innerText(),'预算挑战');
    assert.equal(await page.locator('#stock-rope').innerText(),'0');
    await draw(page,'road',{x:320,y:320},{x:400,y:320});
    await page.locator('#build-mode').click();
    assert.deepEqual((await readSave(page)).freeDesigns[0],freeDesign);
    await page.reload();
    assert.equal(await page.locator('#mode').innerText(),'自由搭建');
    await page.locator('#erase').click();await tap(page,{x:355,y:315});
    assert.equal((await readSave(page)).freeDesigns[0].length,1);
    await page.locator('#undo').click();
    await clear(page);assert.equal((await readSave(page)).freeDesigns[0].length,0);
    await page.locator('#undo').click();assert.deepEqual((await readSave(page)).freeDesigns[0],freeDesign);
    await clear(page);
    checks.push('Independent mode saves, reload, erase/refund, clear and undo');
    await page.locator('#grid-snap').click();
    await draw(page,'wood',{x:320,y:320},{x:367,y:247});
    assert.deepEqual((await readSave(page)).freeDesigns[0][0].b,{x:360,y:240});
    await page.reload();assert.equal(await page.locator('#grid-snap').getAttribute('aria-pressed'),'true');
    await page.locator('#grid-snap').click();
    await clear(page);
    const custom = E.example(E.LEVELS[0]).map(e=>({type:e.type,a:{...e.a,y:e.a.y===240?247:e.a.y},b:{...e.b,y:e.b.y===240?247:e.b.y}}));
    for(const e of custom) await draw(page,e.type,e.a,e.b);
    assert.deepEqual((await readSave(page)).freeDesigns[0],custom);
    await page.screenshot({path:path.join(__dirname,'desktop-custom-bridge.png')});
    await page.locator('#test').click();
    assert.equal(await page.locator('#mode').innerText(),'试车中');
    assert.equal(await page.locator('#build-mode').isDisabled(),true);
    await page.locator('#pause').click();assert.equal(await page.locator('#paused-banner').isVisible(),true);
    await page.locator('#resume').click();await page.locator('#speed').click();
    await page.waitForFunction(()=>document.querySelector('#dialog-title')?.textContent==='桥的那头，到了！',{},{timeout:20000});
    assert.equal(await page.locator('.result-art').innerText(),'✓');
    assert.equal(Object.keys((await readSave(page)).stars).length,6);
    assert.ok(Object.values((await readSave(page)).stars).every(x=>x===0));
    await page.locator('#dialog-content .secondary').click();
    assert.deepEqual((await readSave(page)).freeDesigns[0],custom);
    await page.locator('#move').click();await tap(page,{x:360,y:247});
    await page.keyboard.press('Shift+ArrowRight');await page.keyboard.press('Enter');
    assert.ok((await readSave(page)).freeDesigns[0].some(e=>e.b.x===361&&e.b.y===247));
    await page.locator('#undo').click();
    checks.push('Optional grid persistence, custom bridge wins, pause/speed, preserved design, keyboard fine movement');
    for(const [w,h] of [[320,568],[360,640],[390,844],[568,320],[844,390],[768,1024],[1024,768],[1280,720],[1920,1080]])await layout(page,w,h,'zh-CN');
    for(const lang of ['en','ja','ko','fr','de','es','pt-BR'])for(const [w,h] of [[320,568],[568,320]])await layout(page,w,h,lang);
    for(const lang of ['zh-CN','en','ja','ko','fr','de','es','pt-BR'])for(const [w,h] of [[320,568],[568,320]])await layout(page,w,h,lang,'challenge');
    await layout(page,390,844,'zh-CN');await page.screenshot({path:path.join(__dirname,'phone.png')});
    await layout(page,568,320,'zh-CN');await page.screenshot({path:path.join(__dirname,'landscape.png')});
    // Real touch pointer events via the browser protocol exercise the same capture path as mobile devices.
    const touch=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
    touch.on('pageerror',e=>errors.push(e.message));await touch.goto(base+'?lang=zh-CN');
    const cdp=await touch.context().newCDPSession(touch);
    const a=await point(touch,{x:320,y:320}),b=await point(touch,{x:391,y:311});
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[a]});
    await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[b]});
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    assert.equal((await readSave(touch)).freeDesigns[0].length,1);await touch.close();
    checks.push('Mobile touch drag');
    const legacy=await browser.newPage({viewport:{width:1280,height:720}});
    legacy.on('pageerror',e=>errors.push(e.message));
    await legacy.addInitScript(({key,design})=>{if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({level:0,hint:true,designs:{0:design},stars:{0:3},best:{0:1263}}));},{key,design:E.example(E.LEVELS[0])});
    await legacy.goto(base+'?lang=zh-CN');assert.equal(await legacy.locator('#mode').innerText(),'自由搭建');
    await legacy.locator('#build-mode').click();assert.deepEqual((await readSave(legacy)).designs[0],E.example(E.LEVELS[0]));
    assert.equal((await readSave(legacy)).stars[0],3);
    await legacy.locator('.back').click();await legacy.waitForURL('**/games.html?lang=zh-CN');
    await legacy.close();
    const file=await browser.newPage();file.on('pageerror',e=>errors.push(e.message));
    await file.goto(pathToFileURL(path.join(root,'games/paper-bridge/index.html')).href+'?lang=zh-CN');
    assert.equal(await file.locator('#mode').innerText(),'自由搭建');
    await draw(file,'road',{x:320,y:320},{x:391,y:311});
    assert.equal((await readSave(file)).freeDesigns[0].length,1);await file.close();
    checks.push('Old challenge saves migrate safely, return link language, file:// direct opening');
    assert.deepEqual(errors,[]);
    const failures=layouts.filter(r=>r.issues.length);
    fs.writeFileSync(path.join(__dirname,'results.json'),JSON.stringify({checks,layouts,errors},null,2));
    assert.deepEqual(failures,[]);
    console.log(JSON.stringify({checks,layouts:layouts.length,errors},null,2));
  } finally {await browser.close();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1;});
