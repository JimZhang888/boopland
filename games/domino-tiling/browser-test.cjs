'use strict';
// Uses an isolated, invisible Chrome profile and Node's built-in CDP/WebSocket support.
// No Playwright installation, shared browser or project dependency is needed.
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const { pathToFileURL } = require('node:url');
const { spawn } = require('node:child_process');
const assert = require('node:assert/strict');
const levels = require('./levels.js');
const messages = require('./translations.js');
const E = require('./engine.js');
const out = process.env.DOMINO_REPORT || path.join(__dirname, 'verification');
fs.mkdirSync(out, { recursive:true });
const profile = fs.mkdtempSync(path.join(out, 'chrome-profile-'));
const chrome = process.env.CHROME_PATH || ['C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'].find(p => fs.existsSync(p));
if (!chrome) throw new Error('Set CHROME_PATH to an installed Chromium browser.');
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
class CDP {
  constructor(url) {
    this.ws = new WebSocket(url); this.next = 1; this.pending = new Map(); this.events = [];
    this.ready = new Promise((resolve, reject) => { this.ws.addEventListener('open', resolve, { once:true }); this.ws.addEventListener('error', reject, { once:true }); });
    this.ws.addEventListener('message', event => {
      const msg = JSON.parse(event.data);
      if (msg.id) {
        const promise = this.pending.get(msg.id); if (!promise) return;
        clearTimeout(promise.timer); this.pending.delete(msg.id);
        if (msg.error) promise.reject(new Error(JSON.stringify(msg.error))); else promise.resolve(msg.result);
      } else this.events.push(msg);
    });
  }
  async send(method, params = {}, sessionId) {
    await this.ready; const id = this.next++;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => { this.pending.delete(id); reject(new Error(`Timeout: ${method}`)); }, 12000);
      this.pending.set(id, { resolve, reject, timer });
      this.ws.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }));
    });
  }
}
const child = spawn(chrome, ['--headless=new', '--no-first-run', '--no-default-browser-check', '--disable-background-networking', '--disable-component-update', '--disable-default-apps', '--disable-sync', '--disable-extensions', '--remote-debugging-address=127.0.0.1', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank'], { windowsHide:true, stdio:['ignore', 'ignore', 'pipe'] });
let cdp, server, session, checks = 0;
const log = name => { checks++; console.log(`PASS ${name}`); };
const report = { browser:'', checks:0, failed:0, viewports:[], languages:Object.keys(messages), screenshots:[], consoleErrors:[] };
async function main() {
  const endpoint = await new Promise((resolve, reject) => {
    let stderr = ''; const timeout = setTimeout(() => reject(new Error('Chrome did not start')), 15000);
    child.stderr.on('data', chunk => { stderr += chunk; const found = stderr.match(/DevTools listening on (ws:\/\/[^\s]+)/); if (found) { clearTimeout(timeout); resolve(found[1]); } });
    child.once('error', reject); child.once('exit', code => { if (!stderr.includes('DevTools listening')) reject(new Error(`Chrome exited ${code}: ${stderr.slice(-1000)}`)); });
  });
  cdp = new CDP(endpoint);
  report.browser = (await cdp.send('Browser.getVersion')).product;
  const target = (await cdp.send('Target.getTargets')).targetInfos.find(t=>t.type==='page');
  session = (await cdp.send('Target.attachToTarget', { targetId:target.targetId, flatten:true })).sessionId;
  const send = (method, params) => cdp.send(method, params, session);
  await send('Page.enable'); await send('Runtime.enable'); await send('Log.enable');
  async function evaluate(expression) {
    const result = await send('Runtime.evaluate', { expression, returnByValue:true, awaitPromise:true });
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.text + ': ' + result.exceptionDetails.exception?.description);
    return result.result.value;
  }
  async function until(expression) {
    for (let i = 0; i < 150; i++) { try { if (await evaluate(expression)) return; } catch { /* wait for navigation */ } await delay(20); }
    throw new Error(`Condition not reached: ${expression}`);
  }
  async function navigate(url) {
    const before = cdp.events.length;
    await send('Page.navigate', { url });
    for (let i = 0; i < 150 && !cdp.events.slice(before).some(e => e.sessionId === session && e.method === 'Page.loadEventFired'); i++) await delay(20);
    assert.ok(cdp.events.slice(before).some(e => e.sessionId === session && e.method === 'Page.loadEventFired'), 'new document load event');
    await until("document.readyState === 'complete' && !!document.querySelector('.cell')");
  }
  async function click(selector) {
    const point = await evaluate(`(() => { const e=document.querySelector(${JSON.stringify(selector)}); if(!e) throw Error('Missing click target'); e.scrollIntoView({block:'nearest'}); const r=e.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2}; })()`);
    await send('Input.dispatchMouseEvent', { type:'mousePressed', ...point, button:'left', clickCount:1 });
    await send('Input.dispatchMouseEvent', { type:'mouseReleased', ...point, button:'left', clickCount:1 });
  }
  async function key(key, code = key) { await send('Input.dispatchKeyEvent', { type:'keyDown', key, code }); await send('Input.dispatchKeyEvent', { type:'keyUp', key, code }); }
  const archive = () => evaluate("JSON.parse(localStorage.getItem('boopland-domino-tiling-v1'))");
  async function state() { const a = await archive(); return a.states[levels[a.current].id]; }
  async function pair(a, b) { await click(`[data-cell="${a}"]`); await click(`[data-cell="${b}"]`); }
  async function giveHint() {
    await click('#hint');
    if (await evaluate("document.querySelector('#hint').dataset.phase==='1'")) {
      await click('#hint'); await click('#hint');
    }
  }
  async function reset() { await click('#restart'); await click('#confirm-restart'); }
  async function choose(n) { await click('#choose-level'); await click(`[data-level="${n}"]`); assert.equal((await archive()).current,n); }
  async function viewport(width, height) { await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor:1, mobile:false }); await evaluate('new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true))))'); }
  async function screenshot(name) {
    const shot = await send('Page.captureScreenshot', { format:'png', captureBeyondViewport:false });
    fs.writeFileSync(path.join(out, name), Buffer.from(shot.data, 'base64')); report.screenshots.push(name);
  }
  const file = pathToFileURL(path.join(__dirname, 'index.html')).href;
  await viewport(1280, 720); await navigate(`${file}?lang=zh-CN`);
  assert.equal(await evaluate('document.title'), messages['zh-CN'].title);
  assert.equal(await evaluate("document.querySelectorAll('.cell').length"), 12);
  assert.equal(await evaluate("new URL(document.querySelector('.back').href).searchParams.get('lang')"), 'zh-CN');
  log('file:// startup, title and language-preserving lobby link');

  const first = levels[0].solution[0];
  await pair(...first); assert.equal((await state()).joins.length, 1);
  await click('#undo'); assert.equal((await state()).joins.length, 0);
  await giveHint(); assert.equal((await state()).joins.length, 1); assert.equal((await state()).hints, 1);
  await click('#undo'); assert.equal((await state()).joins.length, 0); assert.equal((await state()).hints, 1);
  log('mouse pairing, undo, hint and hint cost');

  await click('#mode-wall'); await pair(...first);
  assert.equal((await state()).walls.length, 1); assert.equal(await evaluate("document.querySelectorAll('.wall-mark').length"), 1);
  assert.match(await evaluate(`document.querySelector('[data-cell="${first[0]}"]').getAttribute('aria-label')`), /边界/);
  await click('#check'); assert.equal(await evaluate("document.querySelector('#status').textContent"), messages['zh-CN'].contradiction);
  await giveHint(); assert.equal((await state()).joins.length, 0);
  await click('#undo'); assert.equal((await state()).walls.length, 0);
  await click('#mode-join');
  log('boundary contradiction, check failure, refused hint and recovery');

  const edges = [];
  for (let a = 0; a < levels[0].grid.length; a++) for (let b = a + 1; b < levels[0].grid.length; b++) if (E.adjacent(levels[0], a, b)) edges.push([a, b]);
  const repeated = edges.flatMap((a, k) => edges.slice(k + 1).filter(b => !a.some(x => b.includes(x)) && E.pairKey(...a.map(x => levels[0].grid[x])) === E.pairKey(...b.map(x => levels[0].grid[x]))).map(b => [a, b]))[0];
  assert.ok(repeated);
  await pair(...repeated[0]); await pair(...repeated[1]);
  assert.equal(await evaluate("document.querySelectorAll('.tile.duplicate').length"), 2);
  await click('#check'); assert.match(await evaluate("document.querySelector('#status').textContent"), /重复/);
  await reset(); assert.equal((await state()).joins.length, 0); assert.equal((await state()).history.length, 0);
  log('duplicate visual feedback and confirmed restart');

  const points = await evaluate(`(${JSON.stringify(first)}).map(k=>{const r=document.querySelector('[data-cell="'+k+'"]').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};})`);
  await send('Input.dispatchMouseEvent', { type:'mousePressed', ...points[0], button:'left', clickCount:1 });
  await send('Input.dispatchMouseEvent', { type:'mouseMoved', ...points[1], button:'left', buttons:1 });
  await send('Input.dispatchMouseEvent', { type:'mouseReleased', ...points[1], button:'left', clickCount:1 });
  assert.equal((await state()).joins.length, 1); await click('#undo'); await delay(480);
  log('mouse drag across neighboring cells');

  await send('Emulation.setTouchEmulationEnabled', { enabled:true, maxTouchPoints:1 });
  for (const point of points) { await send('Input.dispatchTouchEvent', { type:'touchStart', touchPoints:[{ ...point, id:1 }] }); await send('Input.dispatchTouchEvent', { type:'touchEnd', touchPoints:[] }); await delay(30); }
  assert.equal((await state()).joins.length, 1);
  await click('#undo');
  await send('Input.dispatchTouchEvent', { type:'touchStart', touchPoints:[{ ...points[0], id:1 }] });
  await send('Input.dispatchTouchEvent', { type:'touchMove', touchPoints:[{ ...points[1], id:1 }] });
  await send('Input.dispatchTouchEvent', { type:'touchEnd', touchPoints:[] });
  assert.equal((await state()).joins.length, 1);
  await send('Emulation.setTouchEmulationEnabled', { enabled:false }); await click('#undo'); await delay(480);
  log('real browser touch taps and drag pair cells');

  await evaluate(`document.querySelector('[data-cell="${first[0]}"]').focus()`);
  await key(' ', 'Space'); await key(first[1] === first[0] + 1 ? 'ArrowRight' : 'ArrowDown'); await key('Enter');
  assert.equal((await state()).joins.length, 1); await key('z', 'KeyZ'); assert.equal((await state()).joins.length, 0);
  await key('w', 'KeyW'); assert.equal(await evaluate("document.querySelector('#mode-wall').getAttribute('aria-pressed')"), 'true');
  await key('p', 'KeyP');
  log('keyboard focus, selection, arrows, undo and tool shortcuts');

  await pair(...first); await click('#mode-wall'); await pair(...edges.find(e => E.edgeKey(...e) !== E.edgeKey(...first))); await click('#mode-join');
  const beforeReload = await state(); await navigate(`${file}?lang=zh-CN&resume=1`);
  const afterReload = await state();
  for (const k of ['joins', 'walls', 'history', 'hints']) assert.deepEqual(afterReload[k], beforeReload[k]);
  await click('#undo'); assert.equal((await state()).walls.length, 0);
  await choose(2); await giveHint(); await choose(0); assert.deepEqual((await state()).joins, [first]);
  log('reload/resume, restored undo history and separate page saves');

  await reset();
  for (const e of levels[0].solution) await pair(...e);
  assert.equal(await evaluate("document.querySelector('#win-dialog').open"), true);
  assert.equal((await archive()).stars[levels[0].id], 3);
  await click('#win-dialog .close-dialog'); await click('#undo');
  assert.equal(E.analyze(levels[0], (await state()).joins).complete, false);
  await pair(...levels[0].solution.at(-1)); await click('#next');
  assert.equal((await archive()).current, 1);
  log('victory, three stars, undo from victory and next page');

  for (const n of [4, 23, levels.length-1]) {
    await choose(n); await reset();
    for (const e of levels[n].solution) await pair(...e);
    assert.equal(await evaluate("document.querySelector('#win-dialog').open"), true);
    if (n === levels.length-1) { await click('#next'); assert.equal(await evaluate("document.querySelector('#levels-dialog').open"), true); await key('Escape'); }
    else await click('#win-dialog .close-dialog');
  }
  log('hardest board completion and final-page boundary');

  await choose(4); await reset(); await pair(...levels[4].solution[0]);
  const kept = (await state()).joins;
  const sizes = [[320,568],[360,640],[390,844],[568,320],[844,390],[768,1024],[1024,768],[1280,720],[1920,1080]];
  for (const language of Object.keys(messages)) {
    await evaluate(`BooplandI18n.setLanguage(${JSON.stringify(language)},false)`);
    assert.equal(await evaluate('document.title'), messages[language].title);
    assert.deepEqual((await state()).joins, kept);
    assert.equal(await evaluate("new URL(document.querySelector('.back').href).searchParams.get('lang')"), language);
    assert.equal(await evaluate("document.querySelector('#mode-wall').getAttribute('aria-label')"), messages[language].wallMode);
    for (const [width, height] of sizes) {
      await viewport(width, height);
      const layout = await evaluate(`(() => {
        const bad=[]; const bounds=s=>{const r=document.querySelector(s).getBoundingClientRect();return {x:r.x,y:r.y,right:r.right,bottom:r.bottom,width:r.width,height:r.height};};
        for(const s of ['.topbar','.progress-row','#board','.ledger','#status','.tools']){const r=bounds(s);if(r.x < -1 || r.y < -1 || r.right > innerWidth+1 || r.bottom > innerHeight+1)bad.push({selector:s,...r});}
        return {bad,overflow:document.documentElement.scrollWidth>innerWidth+1 || document.documentElement.scrollHeight>innerHeight+1,cell:bounds('.cell'),tool:bounds('.tool')};
      })()`);
      assert.deepEqual(layout.bad, [], `${language} ${width}x${height}`);
      assert.equal(layout.overflow, false, `${language} ${width}x${height} overflow`);
      assert.ok(layout.tool.width >= 44 && layout.tool.height >= 44, `${language} tools ${width}x${height}`);
      assert.ok(layout.cell.width >= 43 && layout.cell.height >= 43, `${language} cell ${width}x${height}: ${JSON.stringify(layout.cell)}`);
      if (language === 'zh-CN') report.viewports.push({ width, height, cellWidth:Number(layout.cell.width.toFixed(1)), cellHeight:Number(layout.cell.height.toFixed(1)) });
      if (language === 'zh-CN' && ['320x568','568x320','1280x720'].includes(`${width}x${height}`)) await screenshot(`${width}x${height}-zh.png`);
      if (language === 'de' && width === 320) await screenshot('320x568-de.png');
    }
  }
  log('8 languages × 9 viewports: no page overflow, visible controls, 44px tools and readable cells');
  await viewport(320,568); await click('#help');
  assert.equal(await evaluate("document.querySelector('#help-dialog').open"), true);
  assert.equal(await evaluate("(()=>{const d=document.querySelector('#help-dialog'),r=d.getBoundingClientRect();return r.top>=0 && r.bottom<=innerHeight && d.scrollHeight>d.clientHeight})()"), true);
  await click('#help-dialog .primary'); assert.equal(await evaluate("document.querySelector('#help-dialog').open"), false);
  await click('#choose-level'); assert.equal(await evaluate("document.querySelectorAll('.level-choice').length"), 60);
  await key('Escape');
  log('small-screen dialogs scroll internally, reach their final button, and close with Escape');

  // A fresh origin with deliberately broken Storage APIs still permits play.
  const repo = path.resolve(__dirname, '..', '..');
  server = http.createServer((req, res) => {
    const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    const resolved = path.resolve(repo, `.${pathname}`);
    if (!resolved.startsWith(repo + path.sep)) { res.writeHead(403); res.end(); return; }
    fs.readFile(resolved, (error, content) => {
      if (error) { res.writeHead(404); res.end(); return; }
      const type = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.css':'text/css; charset=utf-8' }[path.extname(resolved)] || 'application/octet-stream';
      res.writeHead(200, { 'Content-Type':type }); res.end(content);
    });
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const origin = `http://127.0.0.1:${server.address().port}`;
  await viewport(390,844);
  const blocker = await send('Page.addScriptToEvaluateOnNewDocument', { source:"Object.defineProperty(window,'localStorage',{get(){throw new DOMException('Blocked','SecurityError')}});" });
  await navigate(`${origin}/games/domino-tiling/index.html?lang=fr`);
  await giveHint(); assert.equal(await evaluate("document.querySelectorAll('.tile').length"), 1);
  await click('#choose-level'); assert.equal(await evaluate("document.querySelector('#save-status').textContent"), messages.fr.storageOff);
  await key('Escape'); await send('Page.removeScriptToEvaluateOnNewDocument', { identifier:blocker.identifier });
  log('HTTP static serving and blocked localStorage still allow hints and play');

  await navigate(`${origin}/games/domino-tiling/index.html?lang=ko`);
  const corrupt = await send('Page.addScriptToEvaluateOnNewDocument', {source:"localStorage.setItem('boopland-domino-tiling-v1','{broken')"});
  await navigate(`${origin}/games/domino-tiling/index.html?lang=ko&corrupt=1`);
  await send("Page.removeScriptToEvaluateOnNewDocument",{identifier:corrupt.identifier});
  assert.equal((await state()).joins.length, 0); await giveHint(); assert.equal((await state()).joins.length, 1);
  log('corrupt save recovers to a playable fresh page');

  report.consoleErrors = cdp.events.filter(e => e.sessionId === session && (e.method === 'Runtime.exceptionThrown' || (e.method === 'Log.entryAdded' && e.params.entry.level === 'error' && !/favicon/.test(e.params.entry.url || ''))));
  assert.deepEqual(report.consoleErrors, []);
  log('no JavaScript exceptions or failed game resources');
  report.checks = checks;
}
(async () => {
  try { await main(); }
  catch (error) { report.failed++; report.error = error.stack; console.error(error); process.exitCode = 1; }
  finally {
    report.checks = checks; fs.writeFileSync(path.join(out, 'browser-results.json'), JSON.stringify(report, null, 2));
    if (server) await new Promise(resolve => server.close(resolve));
    if (cdp) { try { await cdp.send('Browser.close'); } catch {} cdp.ws.close(); }
    await delay(350);
    if (child.exitCode === null) child.kill();
    // Only remove the exact isolated profile created inside this game's verification directory.
    const resolved = path.resolve(profile), allowed = path.resolve(out) + path.sep;
    if (!resolved.startsWith(allowed) || !path.basename(resolved).startsWith('chrome-profile-')) throw new Error('Unexpected cleanup target');
    for (let tries = 0; tries < 8; tries++) { try { fs.rmSync(resolved, { recursive:true, force:true }); break; } catch { await delay(150); } }
    console.log(`Browser checks: ${checks} passed, ${report.failed} failed`);
  }
})();
