'use strict';
// Uses an isolated, headless Chrome process. No user browser, npm package,
// network service, shared dependency, or global browser profile is touched.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { spawn } = require('node:child_process');
const http = require('node:http');
const E = require('./engine.js');
const chrome = [process.env.CHECKERS_CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/usr/bin/chromium', '/usr/bin/google-chrome'].find(p => p && fs.existsSync(p));
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
const saveKey = 'boopland-checkers-v1';
const entry = pathToFileURL(path.join(__dirname, 'index.html')).href;
const qa = process.env.CHECKERS_QA || path.join(__dirname, 'qa');
const report = { browser: chrome, checks: [], viewports: [], languages: [], pageErrors: [], resourceErrors: [] };

test('isolated headless browser acceptance', { skip: !chrome, timeout: 180000 }, async t => {
  fs.mkdirSync(qa, { recursive: true });
  const profile = fs.mkdtempSync(path.join(qa, 'browser-profile-'));
  const child = spawn(chrome, ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
    '--disable-background-networking', '--disable-component-update', '--disable-sync', '--remote-debugging-port=0',
    `--user-data-dir=${profile}`, 'about:blank'], { windowsHide: true, stdio: ['ignore', 'ignore', 'ignore'] });
  let ws, id = 0, sessionId, staticServer;
  const waiting = new Map();
  function send(method, params = {}, browser = false) {
    return new Promise((resolve, reject) => {
      const request = ++id;
      const timeout = setTimeout(() => { waiting.delete(request); reject(new Error(`CDP timeout: ${method}`)); }, 15000);
      waiting.set(request, { resolve, reject, timeout });
      ws.send(JSON.stringify({ id: request, method, params, ...(sessionId && !browser ? { sessionId } : {}) }));
    });
  }
  async function evaluate(expression) {
    const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
    return result.result.value;
  }
  async function until(expression, timeout = 6000) {
    const end = Date.now() + timeout;
    while (Date.now() < end) { if (await evaluate(expression)) return; await delay(35); }
    throw new Error(`Condition timed out: ${expression}`);
  }
  async function load(language = 'en') {
    await send('Page.navigate', { url: `${entry}?lang=${language}` });
    await until(`document.readyState === 'complete' && document.querySelectorAll('#board .cell').length === 64 && document.querySelector('#setup-dialog').open`);
  }
  async function click(selector, touch = false) {
    const b = await evaluate(`(()=>{const e=document.querySelector(${JSON.stringify(selector)});if(!e)throw Error('Missing element');e.scrollIntoView({block:'nearest'});const b=e.getBoundingClientRect();return {x:b.x+b.width/2,y:b.y+b.height/2,width:b.width,height:b.height};})()`);
    assert.ok(b.width > 0 && b.height > 0, `Visible: ${selector}`);
    if (touch) {
      await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: b.x, y: b.y }] });
      await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    } else {
      await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: b.x, y: b.y, button: 'left', clickCount: 1 });
      await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: b.x, y: b.y, button: 'left', clickCount: 1 });
    }
  }
  async function keys(key, code, keyCode) {
    await send('Input.dispatchKeyEvent', { type: 'keyDown', key, code, windowsVirtualKeyCode: keyCode, nativeVirtualKeyCode: keyCode });
    await send('Input.dispatchKeyEvent', { type: 'keyUp', key, code, windowsVirtualKeyCode: keyCode, nativeVirtualKeyCode: keyCode });
  }
  async function viewport(width, height) {
    await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
    await delay(65);
  }
  async function shot(name) {
    const { data } = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
    fs.writeFileSync(path.join(qa, `${name}.png`), Buffer.from(data, 'base64'));
  }
  async function layout(label) {
    const dimensions = await evaluate(`(()=>{
      const get=s=>{const b=document.querySelector(s).getBoundingClientRect();return {x:b.x,y:b.y,w:b.width,h:b.height,right:b.right,bottom:b.bottom}};
      return {width:innerWidth,height:innerHeight,scrollW:document.documentElement.scrollWidth,scrollH:document.documentElement.scrollHeight,board:get('#board'),panel:get('.notebook'),back:get('.back'),controls:get('.actions')};
    })()`);
    assert.ok(dimensions.scrollW <= dimensions.width + 1, `${label}: horizontal overflow ${JSON.stringify(dimensions)}`);
    assert.ok(dimensions.scrollH <= dimensions.height + 1, `${label}: vertical overflow ${JSON.stringify(dimensions)}`);
    for (const key of ['board', 'panel', 'back', 'controls']) {
      const b = dimensions[key];
      assert.ok(b.x >= -1 && b.y >= -1 && b.right <= dimensions.width + 1 && b.bottom <= dimensions.height + 1, `${label}: ${key} outside viewport ${JSON.stringify(dimensions)}`);
    }
    assert.ok(Math.abs(dimensions.board.w - dimensions.board.h) < 1, `${label}: board not square`);
    return dimensions;
  }
  async function putSession(value, language = 'en') {
    const injected = await send('Page.addScriptToEvaluateOnNewDocument', { source: `localStorage.setItem(${JSON.stringify(saveKey)},${JSON.stringify(E.serialize(value))})` });
    await load(language);
    await send('Page.removeScriptToEvaluateOnNewDocument', { identifier: injected.identifier });
    await click('#continue');
  }
  async function check(name, fn) {
    await t.test(name, async () => { await fn(); report.checks.push(name); });
  }
  try {
    const portFile = path.join(profile, 'DevToolsActivePort');
    for (let n = 0; !fs.existsSync(portFile); n++) { if (n > 150) throw new Error('Headless browser failed to start'); await delay(50); }
    const [port, endpoint] = fs.readFileSync(portFile, 'utf8').trim().split(/\r?\n/);
    ws = new WebSocket(`ws://127.0.0.1:${port}${endpoint}`);
    await new Promise((resolve, reject) => { ws.addEventListener('open', resolve, { once: true }); ws.addEventListener('error', reject, { once: true }); });
    ws.addEventListener('message', event => {
      const message = JSON.parse(event.data);
      if (message.id && waiting.has(message.id)) {
        const p = waiting.get(message.id); clearTimeout(p.timeout); waiting.delete(message.id);
        if (message.error) p.reject(new Error(message.error.message)); else p.resolve(message.result);
      } else if (message.method === 'Runtime.exceptionThrown') report.pageErrors.push(message.params.exceptionDetails.exception?.description || message.params.exceptionDetails.text);
      else if (message.method === 'Network.loadingFailed' && !message.params.canceled) report.resourceErrors.push(message.params.errorText);
    });
    const target = (await send('Target.getTargets', {}, true)).targetInfos.find(t => t.type === 'page');
    sessionId = (await send('Target.attachToTarget', { targetId: target.targetId, flatten: true }, true)).sessionId;
    await send('Page.enable'); await send('Runtime.enable'); await send('Network.enable');
    report.version = (await send('Browser.getVersion', {}, true)).product;
    await viewport(1280, 720); await load('zh-CN');

    await check('direct file launch, real mouse move, legal AI reply and undo', async () => {
      assert.equal(await evaluate(`document.querySelectorAll('.piece').length`), 24);
      await click('#start');
      await click('[data-square="a3"]');
      assert.equal(await evaluate(`document.querySelector('[data-square="b4"]').classList.contains('destination')`), true);
      await click('[data-square="b4"]');
      await until(`JSON.parse(localStorage.getItem('${saveKey}')).moves.length===2`);
      const saved = await evaluate(`localStorage.getItem('${saveKey}')`);
      assert.equal(E.restore(saved).game.turn, 1);
      await click('#undo');
      assert.equal(await evaluate(`JSON.parse(localStorage.getItem('${saveKey}')).moves.length`), 0);
      await shot('desktop-zh');
    });

    await check('keyboard selection and reload continue preserve the exact game', async () => {
      await click('[data-square="c3"]');
      await keys('Escape', 'Escape', 27);
      await keys('Enter', 'Enter', 13);
      assert.equal(await evaluate(`document.querySelector('[data-square="c3"]').getAttribute('aria-selected')`), 'true');
      await keys('ArrowUp', 'ArrowUp', 38); await keys('ArrowLeft', 'ArrowLeft', 37);
      assert.equal(await evaluate(`document.activeElement.dataset.square`), 'b4');
      await keys(' ', 'Space', 32);
      await until(`JSON.parse(localStorage.getItem('${saveKey}')).moves.length===2`);
      const before = await evaluate(`localStorage.getItem('${saveKey}')`);
      await load('en'); await click('#continue');
      assert.equal(await evaluate(`localStorage.getItem('${saveKey}')`), before);
    });

    await check('AI timer is canceled by undo, help and confirmed restart', async () => {
      await click('#restart'); await click('#restart-confirm');
      await click('[data-square="a3"]'); await click('[data-square="b4"]'); await click('#undo');
      await delay(350);
      assert.equal(await evaluate(`JSON.parse(localStorage.getItem('${saveKey}')).moves.length`), 0);
      await click('[data-square="a3"]'); await click('[data-square="b4"]'); await click('#help');
      await delay(350);
      assert.equal(await evaluate(`JSON.parse(localStorage.getItem('${saveKey}')).moves.length`), 1);
      await click('#rules-close');
      await until(`JSON.parse(localStorage.getItem('${saveKey}')).moves.length===2`);
      await click('#restart'); await click('#restart-cancel');
      assert.equal(await evaluate(`JSON.parse(localStorage.getItem('${saveKey}')).moves.length`), 2);
      await click('#restart'); await click('#restart-confirm');
      await delay(350);
      assert.equal(await evaluate(`JSON.parse(localStorage.getItem('${saveKey}')).moves.length`), 0);
    });

    await check('all languages translate title, controls, live text, accessibility and return link', async () => {
      const dictionaries = require('./translations.js');
      const before = await evaluate(`localStorage.getItem('${saveKey}')`);
      for (const language of Object.keys(dictionaries)) {
        await evaluate(`BooplandI18n.setLanguage(${JSON.stringify(language)},false)`);
        const info = await evaluate(`({title:document.title,lang:document.documentElement.lang,undo:document.querySelector('#undo').textContent,turn:document.querySelector('#turn-title').textContent,cell:document.querySelector('[data-square="a3"]').getAttribute('aria-label'),back:document.querySelector('.back').href,body:document.body.innerText})`);
        assert.equal(info.title, dictionaries[language].pageTitle);
        assert.equal(info.lang, language); assert.ok(info.undo.includes(dictionaries[language].undo));
        assert.equal(info.turn, dictionaries[language].turnYou);
        assert.ok(info.cell.includes(dictionaries[language].blackMan));
        assert.equal(new URL(info.back).searchParams.get('lang'), language);
        assert.ok(!info.body.includes('checkers.'));
        report.languages.push(language);
      }
      assert.equal(await evaluate(`localStorage.getItem('${saveKey}')`), before);
    });

    await check('fourteen languages fit nine common portrait and landscape viewports', async () => {
      for (const [width, height] of [[320,568],[360,640],[390,844],[568,320],[844,390],[768,1024],[1024,768],[1280,720],[1920,1080]]) {
        await viewport(width, height);
        for (const language of report.languages) {
          await evaluate(`BooplandI18n.setLanguage(${JSON.stringify(language)},false)`);
          await delay(25); await layout(`${language} ${width}×${height}`);
        }
        report.viewports.push({ width, height, states: ['playing'], languages: report.languages.slice() });
        if (width === 320) { await evaluate(`BooplandI18n.setLanguage('zh-CN',false)`); await shot('small-zh'); }
        if (width === 390) { await evaluate(`BooplandI18n.setLanguage('en',false)`); await shot('phone-en'); }
        if (width === 568) { await evaluate(`BooplandI18n.setLanguage('de',false)`); await shot('landscape-de'); }
        if (width === 768) { await evaluate(`BooplandI18n.setLanguage('fr',false)`); await shot('tablet-fr'); }
      }
    });

    await check('touch move, hint and language-preserving menu help work on a phone', async () => {
      await viewport(390, 844); await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
      await click('#hint', true);
      assert.equal(await evaluate(`document.querySelectorAll('.hinted').length`), 2);
      await click('.cell.hinted.destination', true);
      await until(`JSON.parse(localStorage.getItem('${saveKey}')).moves.length===2`);
      await click('#menu', true); await click('#setup-help', true);
      assert.equal(await evaluate(`document.querySelector('#rules-dialog').open`), true);
      await click('#rules-close', true);
      await until(`document.querySelector('#setup-dialog').open`);
      await click('#continue', true);
      await send('Emulation.setTouchEmulationEnabled', { enabled: false });
    });

    let win, loss, draw, partial;
    // Reproducible legal replays generate real endgames instead of changing UI
    // internals or bypassing the save validator.
    for (let seed = 1; seed <= 80 && (!win || !loss || !draw || !partial); seed++) {
      let s = E.createSession({ seed, difficulty: 'easy' }), random = E.rng(seed * 1337);
      while (!E.outcome(s.game) && s.moves.length < 500) {
        const moves = E.legalMoves(s.game), m = moves[Math.floor(random() * moves.length)];
        if (!partial && s.game.turn === 1 && m.path.length > 2) partial = E.playPath(s, m.path.slice(0, 2));
        s = E.playPath(s, m.path);
      }
      const result = E.outcome(s.game);
      if (result?.winner === 1) win ||= s;
      if (result?.winner === -1) loss ||= s;
      if (result?.winner === 0) draw ||= s;
    }

    await check('unfinished capture resumes, locks the same piece, and can be undone', async () => {
      assert.ok(partial); await putSession(partial);
      assert.ok(await evaluate(`document.querySelector('#turn-detail').textContent.includes('Keep jumping')`));
      assert.equal(await evaluate(`document.querySelectorAll('.selected').length`), 1);
      const m = E.candidates(partial)[0];
      await click(`[data-square="${E.squareName(m.path[partial.pending.length])}"]`);
      if (m.path.length === partial.pending.length + 1) await until(`JSON.parse(localStorage.getItem('${saveKey}')).moves.length>=${partial.moves.length + 1}`);
      await putSession(partial); await click('#undo');
      const restored = E.restore(await evaluate(`localStorage.getItem('${saveKey}')`));
      assert.deepEqual(restored.game, partial.game); assert.equal(restored.pending.length, 0);
    });

    await check('win, loss, draw, result undo, next page and final score are playable', async () => {
      assert.ok(win && loss && draw);
      for (const [s, expected] of [[win,'This page is yours'],[loss,'Red takes this page'],[draw,'An evenly shared page']]) {
        await putSession(s);
        assert.equal(await evaluate(`document.querySelector('#turn-title').textContent`), expected);
        assert.equal(await evaluate(`document.querySelector('#next').hidden`), false);
        await click('#undo');
        assert.equal(await evaluate(`document.querySelector('#next').hidden`), true);
      }
      await putSession(win); await click('#next');
      const second = E.restore(await evaluate(`localStorage.getItem('${saveKey}')`));
      assert.deepEqual(second.results, [1]); assert.equal(second.game.ply, 0);
      assert.equal(E.roundLevel(second), 'medium');
      await putSession({ ...win, results: [1, 0] });
      assert.ok(await evaluate(`document.querySelector('#turn-detail').textContent.includes('2.5 / 3')`));
      await click('#next');
      assert.equal(E.restore(await evaluate(`localStorage.getItem('${saveKey}')`)).results.length, 0);
    });

    await check('translated results and scrollable dialogs fit short and small screens', async () => {
      await putSession({ ...loss, results: [0, -1] });
      for (const [width, height] of [[320,568],[568,320],[844,390],[390,844]]) {
        await viewport(width, height);
        for (const language of report.languages) {
          await evaluate(`BooplandI18n.setLanguage(${JSON.stringify(language)},false)`); await delay(25);
          await layout(`result ${language} ${width}×${height}`);
        }
        if (width === 568) { await evaluate(`BooplandI18n.setLanguage('de',false)`); await shot('result-short-de'); }
        await click('#help');
        const modal = await evaluate(`(()=>{const e=document.querySelector('#rules-dialog'),b=e.getBoundingClientRect();return {x:b.x,y:b.y,r:b.right,b:b.bottom,w:innerWidth,h:innerHeight,scroll:e.scrollHeight>e.clientHeight}})()`);
        assert.ok(modal.x >= 0 && modal.y >= 0 && modal.r <= modal.w && modal.b <= modal.h);
        await click('#rules-close');
      }
    });

    await check('corrupt and unavailable storage still allow a full human and AI turn', async () => {
      await viewport(390,844);
      const corrupt = await send('Page.addScriptToEvaluateOnNewDocument', { source: `localStorage.setItem('${saveKey}','{broken')` });
      await load('en');
      await send('Page.removeScriptToEvaluateOnNewDocument', { identifier: corrupt.identifier });
      assert.ok(await evaluate(`document.querySelector('#replace-note').textContent.includes('could not be read')`));
      await click('#start');
      assert.equal(await evaluate(`document.querySelectorAll('.piece').length`), 24);
      const injected = await send('Page.addScriptToEvaluateOnNewDocument', { source: `Object.defineProperty(window,'localStorage',{get(){throw new DOMException('Blocked by test','SecurityError')}});` });
      await load('en'); await click('#start');
      assert.ok(await evaluate(`document.querySelector('#save-note').textContent.includes('Cannot save')`));
      await click('[data-square="a3"]'); await click('[data-square="b4"]');
      await until(`document.querySelector('#move-number').textContent==='Ply 2'`);
      await layout('storage disabled 390×844');
      await click('#undo');
      assert.equal(await evaluate(`document.querySelector('#move-number').textContent`), 'Ply 0');
      await send('Page.removeScriptToEvaluateOnNewDocument', { identifier: injected.identifier });
    });

    await check('subdirectory HTTP serving preserves local resources and lobby language', async () => {
      const root = path.resolve(__dirname, '../..');
      staticServer = http.createServer((request, response) => {
        const pathname = new URL(request.url, 'http://localhost').pathname;
        if (!pathname.startsWith('/preview/')) { response.writeHead(404).end(); return; }
        const filename = path.resolve(root, decodeURIComponent(pathname.slice('/preview/'.length)));
        if (!filename.startsWith(root + path.sep)) { response.writeHead(403).end(); return; }
        if (!fs.existsSync(filename) || !fs.statSync(filename).isFile()) { response.writeHead(404).end(); return; }
        const types = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.css':'text/css; charset=utf-8' };
        response.writeHead(200, { 'content-type': types[path.extname(filename)] || 'application/octet-stream' });
        fs.createReadStream(filename).pipe(response);
      });
      await new Promise(resolve => staticServer.listen(0, '127.0.0.1', resolve));
      await send('Page.navigate', { url:`http://127.0.0.1:${staticServer.address().port}/preview/games/checkers/index.html?lang=ja` });
      await until(`document.readyState==='complete' && document.querySelectorAll('.piece').length===24 && document.querySelector('#setup-dialog').open`);
      await click('#start'); await click('[data-square="a3"]'); await click('[data-square="b4"]');
      await until(`JSON.parse(localStorage.getItem('${saveKey}')).moves.length===2`);
      const href = new URL(await evaluate(`document.querySelector('.back').href`));
      assert.equal(href.pathname, '/preview/games.html'); assert.equal(href.searchParams.get('lang'), 'ja');
      report.httpVerified = true;
    });

    await check('no JavaScript errors or missing game resources', async () => {
      assert.deepEqual(report.pageErrors, []); assert.deepEqual(report.resourceErrors, []);
    });
  } finally {
    report.finished = new Date().toISOString();
    fs.writeFileSync(path.join(qa, 'browser-report.json'), JSON.stringify(report, null, 2));
    try { if (ws?.readyState === WebSocket.OPEN) await send('Browser.close', {}, true); } catch { /* Close only this owned process below. */ }
    ws?.close();
    if (staticServer) { staticServer.closeAllConnections(); await new Promise(resolve => staticServer.close(resolve)); }
    if (child.exitCode === null) await Promise.race([new Promise(resolve => child.once('exit', resolve)), delay(3000)]);
    if (child.exitCode === null) child.kill();
    await delay(250);
    const resolved = path.resolve(profile), allowed = path.resolve(qa) + path.sep;
    if (!resolved.startsWith(allowed)) throw new Error('Refusing cleanup outside game QA directory');
    try { fs.rmSync(resolved, { recursive: true, force: true }); } catch { /* Antivirus may briefly hold the isolated profile. */ }
  }
});
