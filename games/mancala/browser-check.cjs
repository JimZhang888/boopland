/* Optional QA runner: Node 22+ and a locally installed Chromium browser, no npm packages.
   Uses a separate headless process/profile; never attaches to the user's browser. */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const E = require('./engine.js');
const root = path.resolve(__dirname, '../..');
const qa = process.env.MANCALA_QA || path.join(__dirname, 'qa');
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const executable = process.env.MANCALA_BROWSER || [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/usr/bin/chromium', '/usr/bin/google-chrome'
].find(p => fs.existsSync(p));
if (!executable) throw new Error('Set MANCALA_BROWSER to a Chromium executable.');
fs.mkdirSync(qa, { recursive: true });
const profile = fs.mkdtempSync(path.join(qa, 'profile-'));
const browser = spawn(executable, ['--headless=new', '--disable-gpu', '--no-first-run', '--disable-extensions',
  '--no-default-browser-check', '--remote-debugging-pipe', '--user-data-dir=' + profile, 'about:blank'],
{ windowsHide: true, stdio: ['ignore', 'ignore', 'pipe', 'pipe', 'pipe'] });
let sessionId, id = 0, stream = '', stderr = '';
const pending = new Map(), events = [], errors = [];
browser.stderr.on('data', buffer => { stderr = (stderr + buffer).slice(-4000); });
browser.on('error', error => { for (const p of pending.values()) p.reject(error); });
browser.stdio[4].on('data', buffer => {
  stream += buffer;
  let split;
  while ((split = stream.indexOf('\0')) >= 0) {
    const line = stream.slice(0, split); stream = stream.slice(split + 1);
    const m = JSON.parse(line);
    if (m.id) {
      const p = pending.get(m.id);
      if (p) { clearTimeout(p.timeout); pending.delete(m.id); m.error ? p.reject(Error(m.error.message)) : p.resolve(m.result); }
    } else {
      events.push(m);
      if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
      if (m.method === 'Network.loadingFailed' && !m.params.canceled) errors.push(m.params.errorText);
      if (m.method === 'Network.responseReceived' && m.params.response.status >= 400 && !m.params.response.url.endsWith('/favicon.ico')) errors.push(m.params.response.url + ' ' + m.params.response.status);
    }
  }
});
function call(method, params = {}, browserCall = false) {
  return new Promise((resolve, reject) => {
    const message = { id: ++id, method, params };
    if (sessionId && !browserCall) message.sessionId = sessionId;
    const timeout = setTimeout(() => { pending.delete(message.id); reject(Error('CDP timeout: ' + method + '\n' + stderr)); }, 15000);
    pending.set(message.id, { resolve, reject, timeout });
    browser.stdio[3].write(JSON.stringify(message) + '\0');
  });
}
async function evaluate(fn, ...args) {
  const expression = typeof fn === 'string' ? fn : '(' + fn.toString() + ')(' + args.map(v => JSON.stringify(v)).join(',') + ')';
  const r = await call('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
  return r.result.value;
}
async function navigate(url) {
  const start = events.length;
  const result = await call('Page.navigate', { url });
  if (result.errorText) throw Error(result.errorText);
  await until(() => events.slice(start).some(m => m.method === 'Page.loadEventFired'));
  await evaluate('document.fonts.ready.then(() => true)');
}
async function loadSave(raw, lang = 'zh-CN') {
  const source = raw === null ? "localStorage.removeItem('boopland-mancala-v1')" :
    "localStorage.setItem('boopland-mancala-v1'," + JSON.stringify(raw) + ')';
  const injection = await call('Page.addScriptToEvaluateOnNewDocument', { source });
  await navigate(fileURL + '?lang=' + lang);
  await call('Page.removeScriptToEvaluateOnNewDocument', { identifier: injection.identifier });
}
async function until(predicate, timeout = 6000) {
  const start = Date.now();
  while (!(await predicate())) { if (Date.now() - start > timeout) throw Error('Wait condition timed out'); await sleep(40); }
}
async function size(width, height) {
  await call('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 1000 });
  await call('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
  await sleep(40);
}
async function click(selector, touch = false) {
  const p = await evaluate(s => {
    const e = document.querySelector(s); e.scrollIntoView({ block: 'nearest' });
    const b = e.getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
  }, selector);
  if (touch) {
    await call('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [p] });
    await call('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  } else {
    await call('Input.dispatchMouseEvent', { type: 'mousePressed', button: 'left', clickCount: 1, ...p });
    await call('Input.dispatchMouseEvent', { type: 'mouseReleased', button: 'left', clickCount: 1, ...p });
  }
}
async function key(key, code = key, virtual = key.charCodeAt(0)) {
  await call('Input.dispatchKeyEvent', { type: 'keyDown', key, code, windowsVirtualKeyCode: virtual });
  await call('Input.dispatchKeyEvent', { type: 'keyUp', key, code, windowsVirtualKeyCode: virtual });
}
function measure() {
  const rect = e => e.getBoundingClientRect();
  const items = [...document.querySelectorAll('.topbar a,.topbar button,.controls button,.pit,.store,.score-strip,.feedback,.turn-note')]
    .filter(e => e.checkVisibility());
  const outside = items.filter(e => { const r = rect(e); return r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1; })
    .map(e => e.id || e.className);
  const clipped = items.filter(e => { const r = rect(e); const top = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return !top || !(top === e || e.contains(top)); })
    .map(e => e.id || e.className);
  const pit = rect(document.querySelector('.pit.human'));
  const board = rect(document.querySelector('.board'));
  const outsideBoard = [...document.querySelectorAll('.pit,.store,.row-caption')].filter(e => e.checkVisibility()).filter(e => {
    const r = rect(e); return r.left < board.left || r.top < board.top || r.right > board.right || r.bottom > board.bottom;
  }).map(e => e.id || e.className);
  return { size: [innerWidth, innerHeight], scroll: [document.documentElement.scrollWidth, document.documentElement.scrollHeight],
    outside, clipped, outsideBoard, pitSize: [Math.round(pit.width), Math.round(pit.height)] };
}
async function screenshot(name) {
  const r = await call('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(qa, name + '.png'), Buffer.from(r.data, 'base64'));
}
const fileURL = pathToFileURL(path.join(__dirname, 'index.html')).href;
const report = { date: '2026-12-16', browser: '', viewportChecks: [], interactions: [], errors: [] };
let server;
async function run() {
  report.browser = (await call('Browser.getVersion', {}, true)).product;
  const target = (await call('Target.getTargets', {}, true)).targetInfos.find(t=>t.type==='page');
  sessionId = (await call('Target.attachToTarget', { targetId: target.targetId, flatten: true }, true)).sessionId;
  for (const domain of ['Page', 'Runtime', 'Network']) await call(domain + '.enable');
  await size(390, 844); await navigate(fileURL + '?lang=zh-CN');
  assert.equal(await evaluate("document.querySelector('#menu-dialog').open"), true);
  await click('#start');
  assert.equal(await evaluate("document.querySelector('#pit-0').disabled"), false);
  const sizes = [[320,568],[360,640],[390,844],[568,320],[844,390],[768,1024],[1024,768],[1280,720],[1920,1080]];
  for (const lang of ['zh-CN', 'en', 'ja', 'ko', 'fr', 'de', 'es', 'pt-BR']) {
    await evaluate(language => BooplandI18n.setLanguage(language), lang);
    for (const [w, h] of sizes) {
      await size(w, h);
      const m = await evaluate(measure); report.viewportChecks.push({ lang, ...m });
      assert.deepEqual(m.scroll, [w, h], lang + ' ' + w + 'x' + h + ' scroll');
      assert.deepEqual(m.outside, [], lang + ' controls outside');
      assert.deepEqual(m.clipped, [], lang + ' occluded controls');
      assert.deepEqual(m.outsideBoard, [], lang + ' board contents');
      assert.equal(await evaluate("document.documentElement.lang"), lang);
      assert.ok(await evaluate("[...document.querySelectorAll('a[href]')].every(a => new URL(a.href).searchParams.get('lang') === document.documentElement.lang)"));
      assert.ok(!await evaluate("document.body.innerText.includes('mancala.')"));
      if (lang === 'zh-CN' && [320,390,568,1280].includes(w)) await screenshot('board-' + w + 'x' + h);
    }
  }
  report.interactions.push('72 viewport/locale combinations: no page scrolling, offscreen or occluded core controls; all lobby links retain language');
  await evaluate("BooplandI18n.setLanguage('zh-CN')"); await size(390, 844);
  await call('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await key('3', 'Digit3', 51);
  assert.equal(await evaluate("JSON.parse(localStorage.getItem('boopland-mancala-v1')).game.turn"), 0);
  assert.equal(await evaluate("document.querySelector('#count-6').textContent"), '1');
  await click('#hint'); assert.ok(await evaluate("document.querySelector('.hinted') !== null"));
  await key('u', 'KeyU', 85);
  assert.equal(await evaluate("JSON.parse(localStorage.getItem('boopland-mancala-v1')).game.moves"), 0);
  await click('#pit-0'); await click('#menu');
  const paused = await evaluate("localStorage.getItem('boopland-mancala-v1')");
  await sleep(650); assert.equal(await evaluate("localStorage.getItem('boopland-mancala-v1')"), paused);
  await navigate(fileURL + '?lang=zh-CN');
  assert.equal(await evaluate("JSON.parse(localStorage.getItem('boopland-mancala-v1')).game.turn"), 1);
  await click('#resume');
  await until(() => evaluate("JSON.parse(localStorage.getItem('boopland-mancala-v1')).game.turn === 0"));
  await click('#undo');
  assert.equal(await evaluate("JSON.parse(localStorage.getItem('boopland-mancala-v1')).game.moves"), 0);
  await click('#pit-2', true);
  await navigate(fileURL + '?lang=ja');
  await click('#resume');
  assert.equal(await evaluate("document.querySelector('#count-6').textContent"), '1');
  assert.equal(await evaluate("document.documentElement.lang"), 'ja');
  report.interactions.push('Mouse, touch, keyboard, hint, repeat turn, undo after AI, menu pause, refresh and resume');

  // Real result UI from valid deterministic near-terminal saves, covering all outcomes.
  for (const [bank, winner] of [[24, 0], [20, 1], [23, 2]]) {
    const m = E.createMatch('series', 'easy');
    m.game = { board: [0,0,0,0,0,1,bank,1,0,0,0,0,0,46-bank], turn: 0, over: false, winner: null, moves: 40 };
    await loadSave(JSON.stringify(m)); await click('#resume'); await click('#pit-5');
    assert.equal(await evaluate("document.querySelector('#result-dialog').open"), true);
    assert.equal(await evaluate("JSON.parse(localStorage.getItem('boopland-mancala-v1')).game.winner"), winner);
    await screenshot('result-' + winner);
    await click('#result-undo');
    assert.equal(await evaluate("JSON.parse(localStorage.getItem('boopland-mancala-v1')).game.over"), false);
    await click('#pit-5'); await click('#next');
    assert.equal(await evaluate("JSON.parse(localStorage.getItem('boopland-mancala-v1')).round"), 2);
    await click('#menu'); await click('#restart-round'); await click('#confirm');
    await click('#menu');
    assert.equal(await evaluate("JSON.parse(localStorage.getItem('boopland-mancala-v1')).results.length"), 1);
  }
  report.interactions.push('Victory, defeat and draw dialogs; terminal undo; next round; restart preserving prior points');

  // Play an entire three-round match by real clicks, with reduced-motion response timing.
  await loadSave(null, 'en');
  await evaluate("document.querySelector('#level').value = 'easy'"); await click('#start');
  await evaluate("Math.random = Mancala.seededRandom(724)");
  let turns = 0;
  for (let round = 1; round <= 3; round++) {
    for (let step = 0; step < 350; step++) {
      const s = await evaluate("JSON.parse(localStorage.getItem('boopland-mancala-v1')).game");
      if (s.over) break;
      if (s.turn === 1) { await sleep(60); continue; }
      const pit = E.chooseMove(s, 'normal'); await click('#pit-' + pit); turns++;
    }
    assert.equal(await evaluate("document.querySelector('#result-dialog').open"), true, 'full round ends');
    assert.equal(await evaluate("JSON.parse(localStorage.getItem('boopland-mancala-v1')).round"), round);
    await click('#next');
  }
  assert.equal(await evaluate("JSON.parse(localStorage.getItem('boopland-mancala-v1')).round"), 1);
  assert.equal(await evaluate("JSON.parse(localStorage.getItem('boopland-mancala-v1')).results.length"), 0);
  report.interactions.push('Full three-round match by ' + turns + ' human pit clicks, then rematch reset');

  await click('#menu'); await click('#start'); await click('#cancel');
  assert.equal(await evaluate("document.querySelector('#menu-dialog').open"), true);
  await click('#start'); await click('#confirm');
  assert.equal(await evaluate("JSON.parse(localStorage.getItem('boopland-mancala-v1')).game.moves"), 0);
  await click('#help');
  for (const [w,h] of [[320,568],[568,320]]) {
    await size(w,h);
    assert.ok(await evaluate(() => { const d=document.querySelector('#help-dialog'),r=d.getBoundingClientRect();return r.top>=0 && r.bottom<=innerHeight && d.scrollHeight>=d.clientHeight; }));
    await screenshot('help-' + w + 'x' + h);
  }
  await click('#help-dialog .primary');
  await loadSave('{broken', 'en');
  assert.ok(await evaluate("document.querySelector('#menu-save').textContent.includes('could not be read')"));
  await click('#start'); assert.equal(await evaluate("document.querySelector('#pit-0').disabled"), false);
  const injection = await call('Page.addScriptToEvaluateOnNewDocument', { source: "Storage.prototype.getItem=function(){throw new Error('QA storage disabled')};Storage.prototype.setItem=function(){throw new Error('QA storage disabled')};" });
  await navigate(fileURL + '?lang=de'); await click('#start'); await key('3', 'Digit3', 51);
  assert.equal(await evaluate("document.querySelector('#count-6').textContent"), '1');
  assert.ok(await evaluate("document.querySelector('#save-status').textContent.includes('nicht möglich')"));
  assert.ok(await evaluate("document.querySelector('.back').href.includes('lang=de')"));
  await call('Page.removeScriptToEvaluateOnNewDocument', { identifier: injection.identifier });
  report.interactions.push('New-match confirmation/cancel; scrollable rules; corrupt save recovery; blocked storage remains playable');

  // A static-server smoke check uses only this process and an ephemeral loopback port.
  server = http.createServer((req,res) => {
    const url = new URL(req.url, 'http://localhost');
    const target = path.resolve(root, '.' + decodeURIComponent(url.pathname));
    if (!target.startsWith(root + path.sep) || !fs.existsSync(target) || !fs.statSync(target).isFile()) { res.writeHead(404); res.end(); return; }
    res.setHeader('Content-Type', {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8'}[path.extname(target)] || ({'.svg':'image/svg+xml','.webp':'image/webp'}[path.extname(target)] || 'application/octet-stream'));
    fs.createReadStream(target).pipe(res);
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  await navigate('http://127.0.0.1:' + server.address().port + '/games/mancala/index.html?lang=fr');
  await click('#start'); await click('#pit-2');
  assert.equal(await evaluate("document.querySelector('#count-6').textContent"), '1');
  report.interactions.push('file:// and loopback HTTP entry points both playable');
  assert.deepEqual(errors, []);
  report.errors = errors; report.passed = true;
  fs.writeFileSync(path.join(qa, 'browser-results.json'), JSON.stringify(report, null, 2) + '\n');
  console.log(JSON.stringify({ passed: true, browser: report.browser, viewportChecks: report.viewportChecks.length, interactions: report.interactions }, null, 2));
}
run().catch(error => {
  report.passed = false; report.errors = [...errors, String(error.stack || error)];
  fs.writeFileSync(path.join(qa, 'browser-results.json'), JSON.stringify(report, null, 2) + '\n');
  console.error(error); process.exitCode = 1;
}).finally(async () => {
  if (server) { server.closeAllConnections(); server.close(); }
  try { await call('Browser.close', {}, true); } catch { browser.kill(); }
  await sleep(250);
  // This is the unique temporary profile created above, strictly inside this game.
  const resolved = path.resolve(profile);
  if (resolved.startsWith(path.resolve(qa) + path.sep) && path.basename(resolved).startsWith('profile-')) {
    try { fs.rmSync(resolved, { recursive: true, force: true, maxRetries: 5, retryDelay: 150 }); } catch { /* Profile may be locked briefly. */ }
  }
});
