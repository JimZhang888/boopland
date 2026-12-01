/* Optional browser verification. Uses an isolated headless Chrome and Node built-ins. */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { spawn } = require('node:child_process');
const http = require('node:http');
const E = require('./engine.js');
const { solve } = require('./solver.js');
const { KEY } = require('./storage.js');
const root = __dirname, output = path.join(root, 'test-artifacts');
const profile = path.join(output, 'chrome-profile-' + process.pid);
const chrome = process.env.ORCHARD_CHROME || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
let child, ws, session, server, sequence = 0;
const callbacks = new Map(), errors = [], results = [];
function command(method, params = {}, target = session) {
  return new Promise((resolve, reject) => {
    const id = ++sequence;
    const timer = setTimeout(() => { callbacks.delete(id); reject(new Error('Timeout: ' + method)); }, 15000);
    callbacks.set(id, { resolve: value => { clearTimeout(timer); resolve(value); }, reject: error => { clearTimeout(timer); reject(error); } });
    ws.send(JSON.stringify({ id, method, params, ...(target ? { sessionId: target } : {}) }));
  });
}
async function evaluate(expression) {
  const result = await command('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (result.exceptionDetails) throw new Error(JSON.stringify(result.exceptionDetails));
  return result.result.value;
}
async function waitFor(expression, limit = 5000) {
  for (let end = Date.now() + limit; Date.now() < end;) { if (await evaluate(expression)) return; await sleep(30); }
  throw new Error('Condition timed out: ' + expression);
}
async function click(selector) {
  const rect = await evaluate(`(() => { const e = document.querySelector(${JSON.stringify(selector)}); if (!e) throw Error('Missing button'); e.scrollIntoView({block:'nearest'}); const r=e.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2}; })()`);
  await command('Input.dispatchMouseEvent', { type: 'mouseMoved', ...rect });
  await command('Input.dispatchMouseEvent', { type: 'mousePressed', ...rect, button: 'left', clickCount: 1 });
  await command('Input.dispatchMouseEvent', { type: 'mouseReleased', ...rect, button: 'left', clickCount: 1 });
  await sleep(40);
}
async function clickText(text) {
  const selector = await evaluate(`(() => { const list=[...document.querySelectorAll('button')]; const i=list.findIndex(e=>e.textContent===${JSON.stringify(text)}&&!e.disabled); if(i<0) throw Error('No button: '+${JSON.stringify(text)}); list[i].setAttribute('data-browser-target','true'); return '[data-browser-target="true"]'; })()`);
  await click(selector); await evaluate(`document.querySelector('[data-browser-target]')?.removeAttribute('data-browser-target')`);
}
async function key(key, code = key) {
  await command('Input.dispatchKeyEvent', { type: 'keyDown', key, code });
  await command('Input.dispatchKeyEvent', { type: 'keyUp', key, code });
  await sleep(40);
}
async function game() { return evaluate(`JSON.parse(localStorage.getItem(${JSON.stringify(KEY)}))?.game`); }
async function viewport(width, height) {
  await command('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
  await sleep(65);
}
async function screen(name) {
  const result = await command('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  fs.writeFileSync(path.join(output, name + '.png'), Buffer.from(result.data, 'base64'));
}
async function load(lang = 'zh-CN') {
  await command('Page.navigate', { url: pathToFileURL(path.join(root, 'index.html')).href + '?lang=' + lang });
  await waitFor(`!!window.BubbleOrchard && !!window.OrchardStorage && document.querySelector('#dialog-title')?.textContent.length > 0`);
}
function ok(name, detail) { results.push({ name, passed: true, ...(detail ? { detail } : {}) }); console.log('PASS', name); }
async function layoutCheck(width, height) {
  const m = await evaluate(`(() => { const b=document.querySelector('#board').getBoundingClientRect(); const controls=[...document.querySelectorAll('.controls button,.back')].filter(e=>getComputedStyle(e).display!=='none').map(e=>{const r=e.getBoundingClientRect();return {text:e.textContent,x:r.x,y:r.y,w:r.width,h:r.height}}); return {w:innerWidth,h:innerHeight,sw:document.documentElement.scrollWidth,sh:document.documentElement.scrollHeight,board:{x:b.x,y:b.y,w:b.width,h:b.height},controls,untranslated:document.body.innerText.includes('bubble-orchard.')}; })()`);
  assert.equal(m.sw, width, 'horizontal overflow'); assert.equal(m.sh, height, 'vertical overflow');
  assert.equal(m.untranslated, false);
  for (const r of m.controls) { assert.ok(r.x >= -.5 && r.y >= -.5 && r.x + r.w <= width + .5 && r.y + r.h <= height + .5, JSON.stringify(r)); assert.ok(r.h >= 43.9, JSON.stringify(r)); }
  assert.ok(m.board.w > 130 && m.board.h > 190, JSON.stringify(m.board));
  return m;
}
async function run() {
  fs.mkdirSync(output, { recursive: true });
  if (!fs.existsSync(chrome)) throw new Error('Set ORCHARD_CHROME to a local Chrome executable.');
  child = spawn(chrome, ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--disable-background-networking', '--disable-extensions', '--disable-sync', '--remote-debugging-port=0', '--user-data-dir=' + profile, 'about:blank'], { windowsHide: true, stdio: ['ignore', 'ignore', 'pipe'] });
  const endpoint = await new Promise((resolve, reject) => {
    let log = ''; const timer = setTimeout(() => reject(new Error('Chrome did not expose DevTools')), 12000);
    child.stderr.on('data', bytes => { log += bytes; const found = log.match(/DevTools listening on (ws:\/\/[^\s]+)/); if (found) { clearTimeout(timer); resolve(found[1]); } });
    child.once('error', reject);
  });
  ws = new WebSocket(endpoint); await new Promise((resolve, reject) => { ws.addEventListener('open', resolve, { once: true }); ws.addEventListener('error', reject, { once: true }); });
  ws.addEventListener('message', event => {
    const message = JSON.parse(event.data);
    if (message.id) { const pending = callbacks.get(message.id); if (pending) { callbacks.delete(message.id); message.error ? pending.reject(new Error(JSON.stringify(message.error))) : pending.resolve(message.result); } }
    if (message.method === 'Runtime.exceptionThrown') errors.push(message.params.exceptionDetails);
    if (message.method === 'Log.entryAdded' && message.params.entry.level === 'error') errors.push(message.params.entry);
  });
  const target = await command('Target.createTarget', { url: 'about:blank' }, null);
  const attached = await command('Target.attachToTarget', { targetId: target.targetId, flatten: true }, null); session = attached.sessionId;
  await command('Page.enable'); await command('Runtime.enable'); await command('Log.enable');
  await command('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await viewport(1280, 720); await load(); await screen('desktop-menu');
  await clickText('四季关卡'); await click('.levels button');
  assert.equal((await game()).level, 1); ok('Direct file launch, menu and level selection');
  const layouts = [];
  for (const [width, height] of [[320,568],[360,640],[390,844],[568,320],[844,390],[768,1024],[1024,768],[1280,720],[1920,1080]]) {
    await viewport(width, height); layouts.push(await layoutCheck(width, height));
    if ([[320,568],[568,320],[1280,720]].some(([w,h])=>width===w&&height===h)) await screen(`play-${width}x${height}`);
  }
  ok('Nine portrait, landscape, tablet and desktop viewports have no page overflow', layouts.map(m=>`${m.w}x${m.h}`));
  await viewport(390, 844);
  await command('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'no-preference' }] });
  await click('#fire-button'); await key('p','KeyP');
  assert.equal((await game()).status,'paused'); assert.equal((await game()).shots,0);
  await sleep(600); assert.equal((await game()).shots,0);
  await clickText('继续'); await waitFor(`JSON.parse(localStorage.getItem(${JSON.stringify(KEY)})).game.shots===1`);
  await click('#pause-button'); await clickText('重新开始');
  await command('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  ok('Mid-flight pause freezes animation and resumes the pending shot exactly once');
  await command('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
  const board = await evaluate(`(() => {const r=document.querySelector('#board').getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height};})()`);
  const beforeTouch = await game(), point = { x: board.x + board.w * .37, y: board.y + board.h * .42 };
  await command('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ ...point, radiusX: 2, radiusY: 2, force: 1, id: 1 }] });
  await command('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: point.x + 12, y: point.y - 5, radiusX: 2, radiusY: 2, force: 1, id: 1 }] });
  await command('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await waitFor(`JSON.parse(localStorage.getItem(${JSON.stringify(KEY)})).game.shots===1`);
  ok('Touch drag and release fires one real shot');
  await command('Emulation.setTouchEmulationEnabled', { enabled: false });
  await key('p', 'KeyP'); assert.equal((await game()).status, 'paused');
  const paused = JSON.stringify(await game()); await key(' ', 'Space'); assert.equal(JSON.stringify(await game()), paused);
  await clickText('撤销上一发（余 2 次）'); assert.deepEqual((await game()).grid, beforeTouch.grid); assert.equal((await game()).undos, 1);
  ok('Keyboard pause blocks firing and pause-menu undo restores the previous board');
  await key('x', 'KeyX'); const swapped = await game(); assert.equal(swapped.current, beforeTouch.next);
  await key('ArrowLeft'); await key(' ', 'Space'); await waitFor(`JSON.parse(localStorage.getItem(${JSON.stringify(KEY)})).game.shots===1`);
  const saved = await game(); await load(); await clickText('继续上次'); assert.deepEqual((await game()).grid, saved.grid);
  ok('Keyboard aiming, swapping, firing, reload and continuation');
  await click('#pause-button'); await clickText('重新开始');
  const solution = solve(E.createGame());
  for (const move of solution.moves) {
    const before = await game(); if (move.swapped) await click('#swap-button');
    const p = await evaluate(`(() => {const r=document.querySelector('#board').getBoundingClientRect();const a=${move.angle};return {x:r.x+(180+Math.sin(a)*180)/360*r.width,y:r.y+(501-Math.cos(a)*180)/540*r.height};})()`);
    await command('Input.dispatchMouseEvent', { type: 'mouseMoved', ...p });
    await command('Input.dispatchMouseEvent', { type: 'mousePressed', ...p, button: 'left', clickCount: 1 });
    await command('Input.dispatchMouseEvent', { type: 'mouseReleased', ...p, button: 'left', clickCount: 1 });
    await waitFor(`JSON.parse(localStorage.getItem(${JSON.stringify(KEY)})).game.shots===${before.shots+1}`);
  }
  assert.equal((await game()).status, 'won'); await screen('campaign-victory');
  await clickText('下一关'); assert.equal((await game()).level, 2);
  ok('Complete first campaign level through real pointer shots and advance');
  for (const language of ['zh-CN','en','ja','ko','fr','de','es','pt-BR']) {
    await evaluate(`BooplandI18n.setLanguage(${JSON.stringify(language)}, false)`);
    const title = await evaluate('document.title'); assert.equal(title, require('./locales.js')[language].title);
    assert.equal(await evaluate(`new URL(document.querySelector('.back').href).searchParams.get('lang')`), language);
    await viewport(320, 568); await layoutCheck(320,568);
    await click('#menu-button'); assert.equal(await evaluate(`document.querySelector('#dialog-title').textContent`), title);
    assert.ok(await evaluate(`document.querySelector('#dialog').scrollWidth<=document.querySelector('#dialog').clientWidth+1`),'dialog has horizontal overflow: '+language);
    await screen('menu-' + language);
    await key('Escape');
  }
  ok('All eight titles, menu text and return-link language propagation');
  await evaluate(`BooplandI18n.setLanguage('zh-CN',false)`);
  await click('#menu-button'); await clickText('无尽果园'); await clickText('开始无尽'); assert.equal((await game()).mode, 'endless');
  ok('Endless mode starts from its real menu');
  // Explicit fixture: a supported low chain lets us exercise loss and rescue quickly.
  const dangerState=E.createGame(); dangerState.grid=E.emptyGrid(); for(let r=0;r<13;r++) dangerState.grid[r][4]=r%2; dangerState.current=2; dangerState.next=2;
  const fixtureData={...require('./storage.js').fresh(),game:dangerState};
  const fixtureScript=await command('Page.addScriptToEvaluateOnNewDocument',{source:`localStorage.setItem(${JSON.stringify(KEY)},${JSON.stringify(JSON.stringify(fixtureData))});`});
  await load(); await command('Page.removeScriptToEvaluateOnNewDocument',{identifier:fixtureScript.identifier});
  await clickText('继续上次'); await click('#fire-button'); await waitFor(`JSON.parse(localStorage.getItem(${JSON.stringify(KEY)})).game.status==='lost'`);
  await screen('loss-fixture'); await clickText('撤销上一发（余 2 次）'); assert.equal((await game()).status, 'playing');
  ok('Supported danger-line fixture loses and can be rescued by undo');
  const corruptScript=await command('Page.addScriptToEvaluateOnNewDocument',{source:`localStorage.setItem(${JSON.stringify(KEY)},'{broken');`});
  await load(); await command('Page.removeScriptToEvaluateOnNewDocument',{identifier:corruptScript.identifier});
  assert.ok(await evaluate(`document.querySelector('#dialog-body').textContent.includes('旧存档无法读取')`)); await clickText('四季关卡'); await click('.levels button');
  ok('Corrupt saved data opens a playable fresh orchard');
  const deniedScript=await command('Page.addScriptToEvaluateOnNewDocument', { source: `Object.defineProperty(window,'localStorage',{get(){throw new DOMException('Blocked','SecurityError')}});` });
  await load(); assert.ok(await evaluate(`document.querySelector('#dialog-body').textContent.includes('浏览器未允许存档')`));
  await clickText('四季关卡'); await click('.levels button'); await click('#fire-button'); await waitFor(`document.querySelector('#board').getAttribute('aria-label').includes('剩余') && !document.querySelector('#fire-button').disabled`);
  ok('Storage-denied browser still starts and shoots');
  await command('Page.removeScriptToEvaluateOnNewDocument',{identifier:deniedScript.identifier});
  const repositoryRoot=path.resolve(root,'../..');
  server=http.createServer((request,response)=>{
    const pathname=decodeURIComponent(new URL(request.url,'http://127.0.0.1').pathname);
    const file=path.resolve(repositoryRoot,'.'+pathname);
    if(!file.startsWith(repositoryRoot+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){response.writeHead(404);response.end();return;}
    response.setHeader('Content-Type',({'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8'})[path.extname(file)]||'application/octet-stream');
    fs.createReadStream(file).pipe(response);
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  await command('Page.navigate',{url:`http://127.0.0.1:${server.address().port}/games/bubble-orchard/index.html?lang=fr`});
  await waitFor(`document.querySelector('#dialog-title')?.textContent==='Le verger à bulles'`);
  await clickText('Quatre saisons');await click('.levels button');await click('#fire-button');await waitFor(`JSON.parse(localStorage.getItem(${JSON.stringify(KEY)})).game.shots===1`);
  assert.equal(await evaluate(`new URL(document.querySelector('.back').href).searchParams.get('lang')`),'fr');
  ok('Static HTTP launch, local assets, firing and language-preserving lobby link');
  assert.deepEqual(errors, []); ok('No browser script or resource errors');
  fs.writeFileSync(path.join(output, 'browser-results.json'), JSON.stringify({ browser: await command('Browser.getVersion', {}, null), directFile: true, staticHttp: true, results, errors, layouts }, null, 2));
  const oldFailure=path.join(output,'browser-failure.json');if(fs.existsSync(oldFailure))fs.unlinkSync(oldFailure);
}
run().catch(error => { console.error(error); fs.mkdirSync(output,{recursive:true}); fs.writeFileSync(path.join(output,'browser-failure.json'),JSON.stringify({ error:String(error), results, errors },null,2)); process.exitCode=1; }).finally(async () => {
  if (ws?.readyState === WebSocket.OPEN) { try { await command('Browser.close', {}, null); } catch {} ws.close(); }
  if (child && child.exitCode === null) { await sleep(400); if (child.exitCode === null) child.kill(); }
  if(server) await new Promise(resolve=>server.close(resolve));
  await sleep(400);
  // Only this runner's isolated profile, verified to be under this game directory.
  const resolved = path.resolve(profile), safeRoot = path.resolve(root) + path.sep;
  if (resolved.startsWith(safeRoot) && path.basename(resolved) === 'chrome-profile-' + process.pid) {
    try { fs.rmSync(resolved, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch { console.warn('Isolated Chrome profile remains at',resolved); }
  }
});
