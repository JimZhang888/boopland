/* Optional real-browser checks. Uses a private, hidden Chrome process and CDP;
   no npm packages, global dependencies, or user browser profiles are touched. */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const { pathToFileURL } = require('node:url');
const { spawn } = require('node:child_process');
const assert = require('node:assert/strict');
const E = require('./engine.js');
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
const root = path.resolve(__dirname, '../..');
const artifacts = path.join(__dirname, 'artifacts');
const profile = path.join(artifacts, 'browser-profile');
const executable = process.env.BACKGAMMON_CHROME || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const results = [], errors = [];
let child, server, cdp;
class CDP {
  constructor(socket) {
    this.socket = socket; this.id = 0; this.pending = new Map(); this.listeners = new Map();
    socket.addEventListener('message', event => {
      const message = JSON.parse(event.data);
      if (message.id) {
        const promise = this.pending.get(message.id); if (!promise) return;
        this.pending.delete(message.id); clearTimeout(promise.timeout);
        message.error ? promise.reject(new Error(JSON.stringify(message.error))) : promise.resolve(message.result);
      } else {
        for (const listener of this.listeners.get(message.method) || []) listener(message.params);
        if (message.method === 'Runtime.exceptionThrown') errors.push(message.params.exceptionDetails.exception?.description || message.params.exceptionDetails.text);
      }
    });
  }
  call(method, params = {}) {
    return new Promise((resolve, reject) => {
      const id = ++this.id;
      const timeout = setTimeout(() => { this.pending.delete(id); reject(new Error('CDP timeout: ' + method)); }, 10000);
      this.pending.set(id, { resolve, reject, timeout }); this.socket.send(JSON.stringify({ id, method, params }));
    });
  }
  async evaluate(expression) {
    const result = await this.call('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
    return result.result.value;
  }
}
async function waitFor(fn, label, ms = 6000) {
  const start = Date.now(); while (Date.now() - start < ms) { if (await fn()) return; await delay(30); }
  throw new Error('Timed out: ' + label);
}
async function navigate(url) {
  await cdp.call('Page.navigate', { url });
  await waitFor(() => cdp.evaluate(`location.href === ${JSON.stringify(url)} && document.readyState === 'complete' && !!window.Backgammon && document.querySelectorAll('.point').length === 24`), 'page ready');
  await delay(100);
}
async function viewport(width, height) {
  await cdp.call('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false }); await delay(50);
}
async function click(selector, touch = false) {
  const box = await cdp.evaluate(`(() => { const el = document.querySelector(${JSON.stringify(selector)}); if (!el || el.disabled) throw new Error('Missing/disabled: '+${JSON.stringify(selector)}); const r=el.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2}; })()`);
  if (touch) {
    await cdp.call('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: box.x, y: box.y }] });
    await cdp.call('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  } else {
    await cdp.call('Input.dispatchMouseEvent', { type: 'mousePressed', button: 'left', clickCount: 1, ...box });
    await cdp.call('Input.dispatchMouseEvent', { type: 'mouseReleased', button: 'left', clickCount: 1, ...box });
  }
  await delay(40);
}
async function key(value, code) {
  const virtualKey = { Enter:13, Tab:9, Escape:27, ' ':32 }[value] || value.toUpperCase().charCodeAt(0);
  await cdp.call('Input.dispatchKeyEvent', { type: 'keyDown', key: value, code, windowsVirtualKeyCode: virtualKey, text: value === 'Enter' ? '\r' : value.length === 1 ? value : undefined });
  await cdp.call('Input.dispatchKeyEvent', { type: 'keyUp', key: value, code, windowsVirtualKeyCode: virtualKey }); await delay(30);
}
const saved = () => cdp.evaluate(`JSON.parse(localStorage.getItem('boopland-backgammon-v1'))`);
async function seedState(state, url) {
  const script = await cdp.call('Page.addScriptToEvaluateOnNewDocument', { source: `try {localStorage.setItem('boopland-backgammon-v1', ${JSON.stringify(JSON.stringify(state))})} catch {}` });
  await cdp.call('Page.navigate', { url: 'about:blank' }); await delay(40); await navigate(url);
  await cdp.call('Page.removeScriptToEvaluateOnNewDocument', { identifier: script.identifier });
}
async function check(name, fn) {
  try { await fn(); results.push({ name, passed: true }); console.log('PASS ' + name); }
  catch (e) { results.push({ name, passed: false, error: String(e.stack || e) }); console.log('FAIL ' + name + ': ' + e.message); }
}
function ending(player, score = [4, 0]) {
  const points = Array(24).fill(0); points[0] = 1; points[12] = -14;
  let position = { points, bar: [0, 0], off: [14, 1] };
  if (player === 1) position = { points: points.reverse().map(n => -n), bar: [0, 0], off: [1, 14] };
  return E.roll({ ...E.createMatch(), position, player, phase: 'roll', score }, 2, 5);
}
(async () => {
  fs.mkdirSync(artifacts, { recursive: true });
  if (!fs.existsSync(executable)) throw new Error('Set BACKGAMMON_CHROME to a Chrome/Chromium executable.');
  child = spawn(executable, ['--headless=new', '--disable-gpu', '--disable-background-networking', '--no-first-run', '--no-default-browser-check', '--remote-debugging-port=0', '--user-data-dir=' + profile, 'about:blank'], { windowsHide: true, stdio: 'ignore' });
  child.on('error', error => errors.push(error.message));
  const portFile = path.join(profile, 'DevToolsActivePort');
  await waitFor(() => fs.existsSync(portFile), 'private Chrome port');
  const port = fs.readFileSync(portFile, 'utf8').split(/\r?\n/)[0];
  const target = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json();
  const socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { socket.addEventListener('open', resolve, { once: true }); socket.addEventListener('error', reject, { once: true }); });
  cdp = new CDP(socket); await cdp.call('Page.enable'); await cdp.call('Runtime.enable');
  await cdp.call('Page.addScriptToEvaluateOnNewDocument', { source: `let testDiceIndex=0;const testDice=[5,0,2,3,1,4,5,5];Object.defineProperty(crypto,'getRandomValues',{value:array=>{array[0]=testDice[testDiceIndex++%testDice.length];return array;}});` });
  const file = pathToFileURL(path.join(__dirname, 'index.html')).href + '?lang=zh-CN';
  await viewport(1280, 720); await navigate(file);
  await cdp.evaluate(`localStorage.removeItem('boopland-backgammon-v1')`); await navigate(file);

  await check('file URL loads all resources, translates title and preserves return language', async () => {
    assert.equal(await cdp.evaluate('document.title'), '纸间双陆棋');
    assert.match(await cdp.evaluate(`document.querySelector('.back').href`), /games\.html\?lang=zh-CN$/);
    assert.equal(await cdp.evaluate(`document.querySelectorAll('.point').length`), 24);
    assert.equal((await saved()).phase, 'opening');
  });
  await check('mouse opening roll, legal move, keyboard undo and hint', async () => {
    await click('#primary'); const start = await saved(); assert.equal(start.player, 0); assert.deepEqual(start.turn.dice, [6, 1]);
    await click('#move-tray .move-choice'); await click('#move-tray .move-choice:nth-child(2)');
    assert.equal((await saved()).turn.moves.length, 1);
    await key('u', 'KeyU'); assert.deepEqual((await saved()).position, start.position);
    await key('h', 'KeyH'); assert.ok(await cdp.evaluate(`document.querySelector('.move-choice.hinted') !== null`));
    await click('#move-tray .move-choice.hinted'); assert.equal((await saved()).turn.moves.length, 1);
  });
  await check('reload resumes a partial turn with undo intact', async () => {
    const before = await saved(); await navigate(file); assert.deepEqual(await saved(), before);
    await click('#undo'); assert.equal((await saved()).turn.moves.length, 0);
  });
  await check('touch selection and keyboard activation finish a turn; AI responds', async () => {
    await cdp.call('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
    await click('#move-tray .move-choice', true); await click('#move-tray .move-choice:nth-child(2)', true);
    await cdp.call('Emulation.setTouchEmulationEnabled', { enabled: false });
    await key('h', 'KeyH'); await click('#move-tray .move-choice.hinted');
    assert.equal(await cdp.evaluate(`document.getElementById('primary').disabled`), false);
    await key('r', 'KeyR'); assert.equal((await saved()).player, 1);
    await click('#primary'); assert.equal((await saved()).player, 0); assert.equal((await saved()).phase, 'roll');
  });
  await check('pause prevents AI timers and resumes safely', async () => {
    const ai = E.roll(E.createMatch(), 1, 6); await seedState(ai, file); await click('#pause');
    const before = await saved(); await delay(650); assert.deepEqual(await saved(), before);
    await click('#dialog-close'); await click('#primary'); assert.equal((await saved()).player, 0);
  });
  await check('restart cancellation preserves state, confirmation resets all scores and checkers', async () => {
    const before = await saved(); await click('#restart'); await click('#dialog-actions button'); assert.deepEqual(await saved(), before);
    await click('#restart'); await click('#dialog-actions .primary'); assert.deepEqual(await saved(), E.createMatch());
  });
  await check('real UI can finish human victory, show score and restart', async () => {
    await seedState(ending(0), file); await click('#move-tray .move-choice'); await click('#move-tray .move-choice:nth-child(2)');
    await click('#primary'); assert.equal((await saved()).phase, 'matchOver'); assert.equal((await saved()).score[0], 5);
    assert.equal(await cdp.evaluate(`document.getElementById('modal').open`), true);
    assert.match(await cdp.evaluate(`document.getElementById('dialog-title').textContent`), /你赢了/);
    await click('#dialog-actions .primary'); assert.equal((await saved()).phase, 'opening');
  });
  await check('real UI handles defeat and next-game continuation', async () => {
    await seedState(ending(1, [0, 4]), file); await click('#primary'); assert.equal((await saved()).phase, 'matchOver');
    assert.match(await cdp.evaluate(`document.getElementById('dialog-title').textContent`), /铅笔/);
    await click('#dialog-actions .primary');
    await seedState(ending(0, [0, 0]), file); await click('#move-tray .move-choice'); await click('#move-tray .move-choice:nth-child(2)'); await click('#primary');
    assert.equal((await saved()).phase, 'roundOver'); await click('#dialog-actions .primary');
    assert.equal((await saved()).round, 2); assert.deepEqual((await saved()).score, [1, 0]);
  });

  await check('Tab and Enter operate source and destination buttons', async () => {
    await seedState(E.roll(E.createMatch(), 6, 1), file);
    await cdp.evaluate(`document.querySelector('#move-tray button').focus()`);
    await key('Enter', 'Enter'); await key('Tab', 'Tab'); await key('Enter', 'Enter');
    assert.equal((await saved()).turn.moves.length, 1); await key('u', 'KeyU');
    assert.equal((await saved()).turn.moves.length, 0);
  });
  await check('board clicks play four double moves, including the off tray', async () => {
    const points = Array(24).fill(0); points[23] = 1; points[18] = -15;
    await seedState(E.roll({ ...E.createMatch(), phase: 'roll', player: 0, position: { points, bar: [0,0], off: [14,0] } }, 6, 6), file);
    assert.equal(await cdp.evaluate(`document.querySelectorAll('.die').length`), 4);
    for (const [from, to] of [[23,17],[17,11],[11,5],[5,'off']]) {
      await click(`[data-point="${from}"]`); await click(to === 'off' ? '#off-you' : `[data-point="${to}"]`);
    }
    assert.equal((await saved()).turn.moves.length, 4); assert.equal((await saved()).position.off[0], 15);
    await click('#undo'); assert.equal((await saved()).position.off[0], 14);
  });
  await check('bar entry, blocked points and a hit are enforced by the UI', async () => {
    const points = Array(24).fill(0); points[0] = 14; points[23] = -2; points[22] = -1; points[18] = -12;
    await seedState(E.roll({ ...E.createMatch(), phase: 'roll', player: 0, position: { points, bar: [1,0], off: [0,0] } }, 1, 2), file);
    assert.equal(await cdp.evaluate(`document.querySelectorAll('#move-tray button').length`), 1);
    await click('#bar-you'); await click('[data-point="23"]'); assert.equal((await saved()).turn.moves.length, 0);
    await click('[data-point="22"]'); assert.deepEqual((await saved()).position.bar, [0,1]);
    await click('#undo'); assert.deepEqual((await saved()).position.bar, [1,0]);
  });
  await seedState(E.roll(E.createMatch(), 6, 1), file);

  for (const [width, height] of [[320,568],[360,640],[390,844],[568,320],[844,390],[768,1024],[1024,768],[1280,720],[1920,1080]]) {
    await check(`viewport ${width}x${height}: board, navigation and controls fit`, async () => {
      await viewport(width, height);
      const layout = await cdp.evaluate(`(() => { const b=document.documentElement;const ids=['.header','.scoreboard','#board','#primary','#undo','#hint','.board-footer'];return {width:innerWidth,height:innerHeight,scrollW:b.scrollWidth,scrollH:b.scrollHeight,rects:ids.map(id=>{const r=document.querySelector(id).getBoundingClientRect();return {id,x:r.x,y:r.y,right:r.right,bottom:r.bottom,width:r.width,height:r.height}})}; })()`);
      assert.ok(layout.scrollW <= width + 1 && layout.scrollH <= height + 1, JSON.stringify(layout));
      for (const r of layout.rects) assert.ok(r.x >= -1 && r.y >= -1 && r.right <= width + 1 && r.bottom <= height + 1 && r.width > 0 && r.height > 0, JSON.stringify(r));
      if ([320, 568, 768, 1280].includes(width)) {
        const screenshot = await cdp.call('Page.captureScreenshot', { format: 'png' });
        fs.writeFileSync(path.join(artifacts, `viewport-${width}x${height}.png`), Buffer.from(screenshot.data, 'base64'));
      }
    });
  }
  for (const lang of ['zh-CN','en','ja','ko','fr','de','es','pt-BR']) {
    await check(`language ${lang}: all text and labels resolve on small portrait and landscape`, async () => {
      for (const size of [[320,568],[568,320],[844,390]]) {
        await viewport(...size); await cdp.evaluate(`BooplandI18n.setLanguage(${JSON.stringify(lang)}, false)`);
        assert.equal(await cdp.evaluate('document.documentElement.lang'), lang);
        assert.equal(await cdp.evaluate(`document.body.textContent.includes('backgammon.')`), false);
        assert.equal(await cdp.evaluate(`document.documentElement.scrollWidth <= innerWidth + 1 && document.documentElement.scrollHeight <= innerHeight + 1`), true);
        assert.equal(await cdp.evaluate(`['primary','undo','hint'].every(id => {const r=document.getElementById(id).getBoundingClientRect();return r.bottom<=innerHeight+1 && r.right<=innerWidth+1})`), true);
        assert.match(await cdp.evaluate(`document.querySelector('.back').href`), new RegExp('lang=' + lang));
      }
      await click('#help');
      assert.equal(await cdp.evaluate(`document.querySelectorAll('#dialog-body h3').length`), 7);
      assert.equal(await cdp.evaluate(`document.getElementById('dialog-close').getBoundingClientRect().top >= 0`), true);
      await key('Escape', 'Escape');
    });
  }
  await check('live language change keeps game progress', async () => {
    const before = await saved(); await cdp.evaluate(`BooplandI18n.setLanguage('ja',false)`); assert.deepEqual(await saved(), before);
  });
  await check('corrupt storage recovers to a playable match', async () => {
    const script = await cdp.call('Page.addScriptToEvaluateOnNewDocument', { source: `localStorage.setItem('boopland-backgammon-v1','{broken')` });
    await navigate(file);
    assert.equal((await saved()).phase, 'opening'); await click('#primary'); assert.equal((await saved()).phase, 'moving');
    await cdp.call('Page.removeScriptToEvaluateOnNewDocument', { identifier: script.identifier });
  });
  await check('blocked storage still permits opening, moves and undo', async () => {
    const script = await cdp.call('Page.addScriptToEvaluateOnNewDocument', { source: `Object.defineProperty(window,'localStorage',{get(){throw new DOMException('Blocked','SecurityError')}});` });
    await navigate(file); await click('#primary'); await click('#move-tray .move-choice'); await click('#move-tray .move-choice:nth-child(2)');
    assert.equal(await cdp.evaluate(`document.getElementById('undo').disabled`), false);
    await click('#undo'); assert.equal(await cdp.evaluate(`document.getElementById('undo').disabled`), true);
    await cdp.call('Page.removeScriptToEvaluateOnNewDocument', { identifier: script.identifier });
  });
  await check('static HTTP serving works without remote requests', async () => {
    const requests = [];
    server = http.createServer((req, res) => {
      requests.push(req.url); const filename = path.resolve(root, '.' + decodeURIComponent(new URL(req.url, 'http://localhost').pathname));
      if (!filename.startsWith(root + path.sep)) { res.writeHead(403); res.end(); return; }
      fs.readFile(filename, (error, data) => { if (error) { res.writeHead(404); res.end(); } else { const ext = path.extname(filename); res.setHeader('Content-Type', ext === '.html' ? 'text/html' : ext === '.css' ? 'text/css' : 'text/javascript'); res.end(data); } });
    });
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    await navigate(`http://127.0.0.1:${server.address().port}/games/backgammon/index.html?lang=en`);
    assert.equal(await cdp.evaluate('document.title'), 'Paper Backgammon'); await click('#primary'); assert.equal((await saved()).phase, 'moving');
    assert.ok(requests.some(url => url === '/i18n.js')); assert.ok(requests.some(url => url === '/analytics.js'));
  });
  await check('no uncaught browser script exceptions', async () => assert.deepEqual(errors, []));
})().catch(error => { results.push({ name: 'Browser setup', passed: false, error: error.stack }); console.error(error); }).finally(async () => {
  fs.mkdirSync(artifacts, { recursive: true });
  const report = { browser: executable, passed: results.filter(r => r.passed).length, failed: results.filter(r => !r.passed).length, results, errors };
  fs.writeFileSync(path.join(artifacts, 'browser-results.json'), JSON.stringify(report, null, 2) + '\n');
  if (server) server.close();
  if (cdp) { try { await cdp.call('Browser.close'); } catch {} }
  if (child && child.exitCode === null) { await delay(250); if (child.exitCode === null) child.kill(); }
  // Only this test's explicitly known private profile is eligible for cleanup.
  if (path.resolve(profile) === path.join(path.resolve(__dirname), 'artifacts', 'browser-profile')) {
    try { fs.rmSync(profile, { recursive: true, force: true }); } catch {}
  }
  console.log(`Browser checks: ${report.passed} passed, ${report.failed} failed`);
  process.exitCode = report.failed ? 1 : 0;
});
