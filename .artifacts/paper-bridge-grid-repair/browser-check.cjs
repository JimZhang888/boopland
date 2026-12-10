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
async function clear(page) { await page.locator('#clear').click(); }
async function layout(page, width, height, lang, mode='free') {
  await page.setViewportSize({width,height});
  await page.goto(base+`?lang=${lang}`);
  if((await readSave(page)).mode!==mode)await page.locator('#build-mode').click();
  await page.waitForTimeout(60);
  const issues = await page.evaluate(() => {
    const issues=[];
    if(document.documentElement.scrollWidth>innerWidth+1||document.documentElement.scrollHeight>innerHeight+1)issues.push('page overflow');
    for(const el of document.querySelectorAll('.back,#help,#levels,#game,[data-tool],#undo,#move,#erase,#clear,#build-mode,#test')){
      const r=el.getBoundingClientRect();
      if(r.width<1||r.height<1||r.left<0||r.top<0||r.right>innerWidth+1||r.bottom>innerHeight+1)issues.push(`${el.id||el.className}: clipped`);
      if(el.tagName==='BUTTON' && (el.scrollWidth>el.clientWidth+2 || el.scrollHeight>el.clientHeight+2))issues.push(`${el.id||el.dataset.tool}: text overflow`);
      const hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
      if(el.tagName==='BUTTON'&&hit!==el&&!el.contains(hit))issues.push(`${el.id||el.dataset.tool}: obscured by ${hit?.id||hit?.className}`);
    }
    for (const id of ['undo','clear']) { const span = document.querySelector('#'+id+' span'); if (!span || getComputedStyle(span).display === 'none' || span.getBoundingClientRect().width < 1) issues.push(id+': missing visible text'); }
    return issues;
  });
  layouts.push({width,height,lang,mode,issues});
}
let base;
const current = async page => (await readSave(page)).freeDesigns[0];
const assertGrid = design => design.forEach(e => [e.a,e.b].forEach(p => {assert.equal(p.x%40,0);assert.equal(p.y%40,0);}));
(async()=>{
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  base=`http://127.0.0.1:${server.address().port}/games/paper-bridge/index.html`;
  const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
  try {
    const page=await browser.newPage({viewport:{width:1280,height:720}});
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto(base+'?lang=zh-CN');
    assert.equal(await page.locator('#mode').innerText(),'自由搭建');
    assert.equal(await page.locator('#grid-snap').count(),0);
    assert.equal(await page.locator('#undo span').isVisible(),true);
    assert.equal(await page.locator('#clear span').innerText(),'重新开始');
    await draw(page,'road',{x:327,y:327},{x:474,y:311});
    assert.equal((await current(page)).length,2);assertGrid(await current(page));
    assert.deepEqual((await current(page)).at(-1).b,{x:480,y:320});
    await page.locator('#undo').click();assert.deepEqual(await current(page),[]);
    await drag(page,{x:325,y:325},{x:633,y:327});
    assert.equal((await current(page)).length,4);assertGrid(await current(page));
    assert.equal(E.connected(E.LEVELS[0],await current(page)),true);
    assert.match(await page.locator('#instruction').innerText(),/4 段/);
    await page.keyboard.press('Control+z');assert.deepEqual(await current(page),[]);
    await tap(page,{x:320,y:320});assert.equal(await page.locator('#undo').isEnabled(),true);
    await page.locator('#undo').click();assert.equal(await page.locator('#undo').isEnabled(),false);
    checks.push('Grid snapping, long click/drag strokes, whole-stroke undo and pending-line cancellation');

    await draw(page,'wood',{x:320,y:320},{x:636,y:155});
    const wood=await current(page);assert.ok(wood.length>1);assertGrid(wood);
    await page.locator('#move').click();await drag(page,{x:640,y:160},{x:563,y:87});
    assertGrid(await current(page));assert.ok((await current(page)).some(e=>e.b.x===560&&e.b.y===80));
    await page.reload();assert.equal(await page.locator('#undo').isEnabled(),true);
    await page.locator('#undo').click();assert.deepEqual(await current(page),wood);
    await page.locator('#undo').click();assert.deepEqual(await current(page),[]);
    await draw(page,'rope',{x:320,y:320},{x:640,y:80});
    assert.equal((await current(page)).length,2);assertGrid(await current(page));
    await clear(page);assert.deepEqual(await current(page),[]);
    await page.locator('#undo').click();assert.equal((await current(page)).length,2);
    await clear(page);
    checks.push('All three materials split, moved joints snap, undo survives reload, restart is reversible');

    await draw(page,'road',{x:320,y:320},{x:640,y:320});
    for(const e of E.example(E.LEVELS[0]).filter(e=>e.type!=='road'))await draw(page,e.type,e.a,e.b);
    const bridge=await current(page);assert.deepEqual(bridge,E.example(E.LEVELS[0]));
    await page.screenshot({path:path.join(__dirname,'desktop.png')});
    await page.locator('#test').click();assert.equal(await page.locator('#mode').innerText(),'试车中');
    assert.equal(await page.locator('#clear').isEnabled(),true);
    await clear(page);assert.deepEqual(await current(page),[]);assert.equal(await page.locator('#mode').innerText(),'自由搭建');
    await page.locator('#undo').click();assert.deepEqual(await current(page),bridge);
    await page.locator('#test').click();await page.locator('#undo').click();
    assert.equal((await current(page)).length,bridge.length-1);assert.equal(await page.locator('#mode').innerText(),'自由搭建');
    const last=bridge.at(-1);await draw(page,last.type,last.a,last.b);
    await page.locator('#test').click();await page.locator('#pause').click();await page.locator('#resume').click();await page.locator('#speed').click();
    await page.waitForFunction(()=>document.querySelector('#dialog-title')?.textContent==='桥的那头，到了！',{},{timeout:20000});
    assert.equal(await page.locator('.result-art').innerText(),'✓');
    await page.locator('#dialog-content button').filter({hasText:'重新开始'}).click();
    assert.deepEqual(await current(page),[]);await page.locator('#undo').click();assert.deepEqual(await current(page),bridge);
    checks.push('One-stroke road carries the actual car with supports; undo/restart work during simulation and from results');

    await page.locator('#build-mode').click();
    await draw(page,'road',{x:320,y:320},{x:640,y:320});
    assert.equal((await readSave(page)).designs[0].length,4);
    const before=(await readSave(page)).designs[0];
    await draw(page,'road',{x:320,y:240},{x:640,y:240});
    assert.deepEqual((await readSave(page)).designs[0],before);
    assert.match(await page.locator('#toast').innerText(),/材料用完/);
    await page.keyboard.press('Escape');await page.locator('#undo').click();
    assert.deepEqual((await readSave(page)).designs[0],[]);
    await page.locator('#build-mode').click();assert.deepEqual(await current(page),bridge);
    checks.push('Challenge stock failure leaves no partial stroke, independent modes and histories preserved');

    for(const [w,h] of [[320,568],[360,640],[390,844],[568,320],[844,390],[768,1024],[1024,768],[1280,720],[1920,1080]])await layout(page,w,h,'zh-CN');
    for(const lang of ['en','ja','ko','fr','de','es','pt-BR'])for(const [w,h] of [[320,568],[568,320]])await layout(page,w,h,lang);
    for(const lang of ['zh-CN','en','ja','ko','fr','de','es','pt-BR'])for(const [w,h] of [[320,568],[568,320]])await layout(page,w,h,lang,'challenge');
    await layout(page,390,844,'zh-CN');await page.screenshot({path:path.join(__dirname,'phone.png')});
    await layout(page,568,320,'zh-CN');await page.screenshot({path:path.join(__dirname,'landscape.png')});
    // Label visibility matters as much as DOM presence for these recovery controls.
    fs.writeFileSync(path.join(__dirname,'results.json'),JSON.stringify({checks,layouts,errors},null,2));
    assert.deepEqual(layouts.filter(r=>r.issues.length),[]);

    const touch=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
    touch.on('pageerror',e=>errors.push(e.message));
    await touch.addInitScript(()=>{window.touchEvents=[];for(const type of ['pointerdown','pointerup','pointercancel','click'])document.addEventListener(type,e=>window.touchEvents.push({type,target:e.target.closest('button')?.id||e.target.id,x:e.clientX,y:e.clientY,instruction:document.querySelector('#instruction')?.textContent}),true);});
    await touch.goto(base+'?lang=zh-CN');await touch.bringToFront();
    const cdp=await touch.context().newCDPSession(touch);
    const a=await point(touch,{x:325,y:326}),b=await point(touch,{x:635,y:327});
    const touchStroke=async(from=a,to=b)=>{
      await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[from]});
      for(let step=1;step<=8;step++){
        await touch.waitForTimeout(20);
        await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:from.x+(to.x-from.x)*step/8,y:from.y+(to.y-from.y)*step/8}]});
      }
      await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
      await touch.waitForTimeout(80);
    };
    await touchStroke();assert.equal((await current(touch)).length,4);assertGrid(await current(touch));
    await touch.locator('#undo').tap();await touch.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).freeDesigns[0].length===0,key,{timeout:3000}).catch(async error=>{console.log(JSON.stringify(await touch.evaluate(k=>({events:window.touchEvents,save:JSON.parse(localStorage.getItem(k)),instruction:document.querySelector('#instruction').textContent}),key)));throw error;});
    await touchStroke();await touch.locator('#clear').tap();await touch.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).freeDesigns[0].length===0,key);
    await touch.reload();await touch.locator('#undo').tap();await touch.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).freeDesigns[0].length===4,key);
    await touch.keyboard.press('2');
    await touchStroke(await point(touch,{x:320,y:320}),await point(touch,{x:400,y:240}));
    assert.equal((await current(touch)).length,5);
    await touch.locator('#undo').tap();await touch.waitForTimeout(250);assert.equal((await current(touch)).length,4);
    const resetBox=await touch.locator('#clear').boundingBox(),resetPoint={x:resetBox.x+resetBox.width/2,y:resetBox.y+resetBox.height/2};
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[resetPoint]});
    await cdp.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]});
    assert.equal((await current(touch)).length,4);
    await touch.locator('#undo').focus();await touch.keyboard.press('Space');assert.deepEqual(await current(touch),[]);
    await touch.close();checks.push('Touch drag snaps and splits; visible undo/restart controls work, including restart recovery after reload');

    const legacy=await browser.newPage({viewport:{width:1280,height:720}});legacy.on('pageerror',e=>errors.push(e.message));
    const old=[{type:'road',a:{x:320,y:320},b:{x:391,y:311}}];
    await legacy.addInitScript(({key,design})=>{if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({level:0,mode:'free',grid:false,freeDesigns:{0:design},stars:{0:3}}));},{key,design:old});
    await legacy.goto(base+'?lang=zh-CN');
    await legacy.locator('#move').click();await drag(legacy,{x:391,y:311},{x:477,y:316});
    assertGrid(await current(legacy));assert.ok((await current(legacy)).length>1);
    await legacy.locator('#undo').click();assert.deepEqual(await current(legacy),old);
    await legacy.locator('#undo').click();assert.deepEqual(await current(legacy),[]);
    assert.equal((await readSave(legacy)).stars[0],3);
    await legacy.locator('.back').click();await legacy.waitForURL('**/games.html?lang=zh-CN');await legacy.close();
    checks.push('Legacy off-grid saves remain editable and undoable; stars and return language preserved');

    const file=await browser.newPage();file.on('pageerror',e=>errors.push(e.message));
    await file.goto(pathToFileURL(path.join(root,'games/paper-bridge/index.html')).href+'?lang=zh-CN');
    await draw(file,'road',{x:320,y:320},{x:640,y:320});assert.equal((await current(file)).length,4);
    await clear(file);assert.deepEqual(await current(file),[]);await file.close();
    checks.push('file:// direct opening and construction');
    assert.deepEqual(errors,[]);
    fs.writeFileSync(path.join(__dirname,'results.json'),JSON.stringify({checks,layouts,errors},null,2));
    console.log(JSON.stringify({checks,layouts:layouts.length,errors},null,2));
  }finally{await browser.close();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1;});
