'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { spawn } = require('node:child_process');
const http = require('node:http');
const root = path.resolve(__dirname, '..');
const chrome = [process.env.CHROME_PATH, 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe', '/usr/bin/google-chrome', '/usr/bin/chromium'].filter(Boolean).find(p => fs.existsSync(p));
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const key = 'boopland-pencil-bridges-v1';

test('isolated headless Chrome: local file, real inputs, save boundaries and responsive layouts', { timeout: 400000, skip: !chrome || typeof WebSocket !== 'function' }, async t => {
  const profile = path.join(root, 'tests', `.chrome-profile-${process.pid}`);
  const artifacts = process.env.BRIDGES_ARTIFACTS || path.join(root, 'tests', 'artifacts'); fs.mkdirSync(artifacts, { recursive: true });
  const proc = spawn(chrome, ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--disable-background-networking', '--disable-component-update', '--disable-sync', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank'], { windowsHide: true, stdio: 'ignore' });
  let socket, cdp, evaluate;
  const errors = [], requests = [], report = { browser: '', viewports: [], languages: ['zh-CN', 'en', 'ja', 'ko', 'fr', 'de', 'es', 'pt-BR', 'vi', 'tr', 'id', 'zh-TW', 'ru', 'it'], inputChecks: [], screenshots: [] };
  try {
    const portPath = path.join(profile, 'DevToolsActivePort');
    for (let i = 0; !fs.existsSync(portPath) && i < 200; i++) await sleep(50);
    assert.ok(fs.existsSync(portPath), 'Chrome opened its own debugging endpoint');
    const port = fs.readFileSync(portPath, 'utf8').split('\n')[0];
    const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
    socket = new WebSocket(targets.find(x => x.type === 'page').webSocketDebuggerUrl);
    await new Promise((resolve, reject) => { socket.addEventListener('open', resolve, { once: true }); socket.addEventListener('error', reject, { once: true }); });
    let seq = 0, loadCount = 0, lastReadyLoad = 0; const pending = new Map();
    socket.addEventListener('message', event => {
      const message = JSON.parse(String(event.data));
      if (message.id && pending.has(message.id)) {
        const { resolve, reject, timer } = pending.get(message.id); pending.delete(message.id); clearTimeout(timer);
        if (message.error) reject(new Error(JSON.stringify(message.error))); else resolve(message.result);
      }
      if (message.method === 'Runtime.exceptionThrown') errors.push(message.params.exceptionDetails.text + ': ' + (message.params.exceptionDetails.exception?.description || ''));
      if (message.method === 'Network.requestWillBeSent') requests.push(message.params.request.url);
      if (message.method === 'Page.loadEventFired') loadCount++;
    });
    cdp = (method, params = {}) => new Promise((resolve, reject) => {
      const id = ++seq, timer = setTimeout(() => { pending.delete(id); reject(new Error(`CDP timeout: ${method}`)); }, 12000);
      pending.set(id, { resolve, reject, timer }); socket.send(JSON.stringify({ id, method, params }));
    });
    evaluate = async expression => {
      const result = await cdp('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
      if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
      return result.result.value;
    };
    await cdp('Page.enable'); await cdp('Runtime.enable'); await cdp('Network.enable');
    report.browser = (await cdp('Browser.getVersion')).product;
    const url = pathToFileURL(path.join(root, 'index.html')).href + '?lang=zh-CN';
    async function ready() {
      for (let i = 0; i < 100; i++) { if (loadCount > lastReadyLoad && await evaluate(`document.readyState === 'complete' && !!document.querySelector('#board [data-node]')`)) { lastReadyLoad = loadCount; await sleep(30); return; } await sleep(30); }
      throw new Error('Game failed to load');
    }
    async function viewport(width, height, touch = false) {
      await cdp('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
      await cdp('Emulation.setTouchEmulationEnabled', { enabled: touch, maxTouchPoints: 1 }); await sleep(35);
    }
    async function center(selector) {
      return evaluate(`(() => { const r = document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2}; })()`);
    }
    async function mouse(x, y, type = 'mousePressed', button = 'left') {
      await cdp('Input.dispatchMouseEvent', { type, x, y, button, clickCount: type === 'mouseMoved' ? 0 : 1 });
    }
    async function click(selector, touch = false) {
      await evaluate(`document.querySelector(${JSON.stringify(selector)}).scrollIntoView({block:'nearest',inline:'nearest'})`);
      const { x, y } = await center(selector);
      if (touch) { await cdp('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await cdp('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); }
      else { await mouse(x, y, 'mouseMoved'); await mouse(x, y); await mouse(x, y, 'mouseReleased'); }
      await evaluate('new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))');
    }
    async function press(name, code, vk) {
      await cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: name, code, windowsVirtualKeyCode: vk });
      await cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: name, code, windowsVirtualKeyCode: vk }); await sleep(10);
    }
    const saved = () => evaluate(`JSON.parse(localStorage.getItem(${JSON.stringify(key)}))`);
    const currentValues = async () => { const value = await saved(); return value.runs[value.current].values; };
    async function screenshot(name) {
      const capture = await cdp('Page.captureScreenshot', { format: 'png' });
      fs.writeFileSync(path.join(artifacts, name), Buffer.from(capture.data, 'base64')); report.screenshots.push(name);
    }
    async function chooseLevel(index) { await click('#levels-button'); await click(`[data-level="${index}"]`); }
    await viewport(1280, 720); await cdp('Page.navigate', { url }); await ready();

    await t.test('file:// loads all assets and localized onboarding', async () => {
      assert.equal(await evaluate('document.title'), '小岛连桥');
      assert.equal(await evaluate('document.querySelector("#help-dialog").open'), true);
      await click('#start-button');
      assert.equal(await evaluate('document.querySelector("#help-dialog").open'), false);
      assert.ok((await saved()).introSeen);
      assert.ok(await evaluate('document.querySelector(".back").href.endsWith("games.html?lang=zh-CN")'));
    });
    await t.test('mouse selection draws; undo restores an empty chart', async () => {
      await click('[data-node="0"]'); await click('[data-node="1"]');
      assert.deepEqual(await currentValues(), [1, 0, 0]);
      await click('#undo-button'); assert.deepEqual(await currentValues(), [0, 0, 0]);
      report.inputChecks.push('mouse pair, undo');
    });
    await t.test('drag draws and reload preserves both bridges and undo history', async () => {
      const a = await center('[data-node="0"]'), b = await center('[data-node="1"]');
      await mouse(a.x, a.y); await mouse(b.x, b.y, 'mouseMoved'); await mouse(b.x, b.y, 'mouseReleased');
      assert.deepEqual(await currentValues(), [1, 0, 0]);
      await cdp('Page.reload'); await ready();
      assert.deepEqual(await currentValues(), [1, 0, 0]);
      assert.equal(await evaluate('document.querySelector("#help-dialog").open'), false);
      assert.equal(await evaluate('document.querySelector("#undo-button").disabled'), false);
      report.inputChecks.push('mouse drag, reload resume');
    });
    await t.test('arrow keys and Enter draw a double; E erases; Z undoes', async () => {
      await evaluate('document.querySelector("[data-node=\\"0\\"]").focus()');
      await press('Enter', 'Enter', 13); await press('ArrowRight', 'ArrowRight', 39); await press('Enter', 'Enter', 13);
      assert.deepEqual(await currentValues(), [2, 0, 0]);
      await press('e', 'KeyE', 69);
      await evaluate('document.querySelector("[data-node=\\"0\\"]").focus()');
      await press('Enter', 'Enter', 13); await press('ArrowRight', 'ArrowRight', 39); await press('Enter', 'Enter', 13);
      assert.deepEqual(await currentValues(), [1, 0, 0]);
      await press('z', 'KeyZ', 90); assert.deepEqual(await currentValues(), [2, 0, 0]);
      await press('e', 'KeyE', 69); report.inputChecks.push('keyboard arrows, Enter, E, Z');
    });
    await t.test('restart cancel preserves state; confirmation resets this chart', async () => {
      await click('#restart-button'); await click('#restart-dialog .close-dialog'); assert.deepEqual(await currentValues(), [2, 0, 0]);
      await click('#restart-button'); await click('#confirm-restart');
      const run = (await saved()).runs[0]; assert.deepEqual(run.values, [0, 0, 0]); assert.equal(run.hints, 0); assert.equal(run.history.length, 0); assert.equal(run.moves, 0);
    });
    await t.test('touch selection and eraser work at 390×844', async () => {
      await viewport(390, 844, true);
      await click('[data-node="0"]', true); await click('[data-node="1"]', true);
      assert.deepEqual(await currentValues(), [1, 0, 0]);
      await click('#erase-button', true); await click('[data-node="0"]', true); await click('[data-node="1"]', true);
      assert.deepEqual(await currentValues(), [0, 0, 0]);
      await click('#erase-button', true); report.inputChecks.push('emulated touch pair, touch eraser');
    });
    await t.test('illegal crossing gives readable feedback without changing bridges or history', async () => {
      await chooseLevel(12);
      const crossing = await evaluate(`(() => {const p=PencilBridges.build(PencilBridgeLevels[12]);const a=p.cross.findIndex(c=>c.length);return [p.edges[a],p.edges[p.cross[a][0]]];})()`);
      for (const id of [crossing[0].a, crossing[0].b]) await click(`[data-node="${id}"]`, true);
      const before = await saved();
      for (const id of [crossing[1].a, crossing[1].b]) await click(`[data-node="${id}"]`, true);
      const after = await saved();
      assert.deepEqual(after.runs[12].values, before.runs[12].values);
      assert.deepEqual(after.runs[12].history, before.runs[12].history);
      assert.match(await evaluate('document.querySelector("#status").textContent'), /交叉/);
      await click('#restart-button', true); await click('#confirm-restart', true);
      await chooseLevel(0);
      report.inputChecks.push('crossing rejected with translated feedback');
    });
    await t.test('all 84 charts can finish through the actual hint and next controls', async () => {
      for (let i = 0; i < 84; i++) {
        const count = await evaluate(`(() => { let count = 0; while (!document.querySelector('#win-dialog').open && count < 220) { document.querySelector('#hint-button').click(); count++; } return count; })()`);
        assert.ok(count < 220, `chart ${i + 1} finishes`);
        assert.equal((await saved()).current, i);
        if (i < 83) await click('#next-button', true);
      }
      assert.equal((await saved()).completed.length, 84);
      assert.equal(await evaluate('document.querySelector("#next-button").hidden'), true);
      assert.equal(await evaluate('document.querySelector("#win-title").textContent'), '八十四片海，都相连了');
      await click('#win-dialog .close-dialog', true);
      await click('#undo-button', true);
      assert.equal(await evaluate('document.querySelector("#hint-button").disabled'), false);
      assert.equal((await saved()).completed.length, 84);
      report.inputChecks.push('84 wins, next progression, final completion, undo after win');
    });
    await t.test('language changes preserve the chart and localize accessible names and back link', async () => {
      const before = await currentValues();
      for (const lang of report.languages) {
        await evaluate(`BooplandI18n.setLanguage(${JSON.stringify(lang)}, false)`);
        assert.deepEqual(await currentValues(), before);
        const result = await evaluate(`({lang:document.documentElement.lang,title:document.title,back:document.querySelector('.back').href,label:document.querySelector('[data-node]').getAttribute('aria-label'),missing:[...document.querySelectorAll('[data-i18n], [data-i18n-label]')].some(n => (n.textContent + n.getAttribute('aria-label')).includes('pencil-bridges.'))})`);
        assert.equal(result.lang, lang); assert.ok(result.title.length > 0); assert.ok(result.label.length > 15); assert.equal(result.missing, false); assert.ok(result.back.includes(`lang=${lang}`));
      }
    });
    await t.test('72 viewport/language combinations keep the chart and primary controls inside one screen', async () => {
      const sizes = [[320, 568], [360, 640], [390, 844], [568, 320], [844, 390], [768, 1024], [1024, 768], [1280, 720], [1920, 1080]];
      for (const [width, height] of sizes) {
        await viewport(width, height);
        for (const lang of report.languages) {
          await evaluate(`BooplandI18n.setLanguage(${JSON.stringify(lang)}, false)`); await sleep(10);
          const geometry = await evaluate(`(() => { const visible = [...document.querySelectorAll('.topbar a, .topbar button, .actions button, #board, #status')].filter(n => n.getBoundingClientRect().width > 0); const bounds = visible.map(n => {const r=n.getBoundingClientRect();return {id:n.id||n.className,x:r.x,y:r.y,w:r.width,h:r.height};}); const nodes=[...document.querySelectorAll('#board .shore')].map(n=>n.getBoundingClientRect()); return {width:innerWidth,height:innerHeight,sw:document.documentElement.scrollWidth,sh:document.documentElement.scrollHeight,bounds,minIsland:Math.min(...nodes.map(r=>Math.min(r.width,r.height))),clippedIslands:nodes.some(r=>r.x<0||r.y<0||r.right>innerWidth+1||r.bottom>innerHeight+1)}; })()`);
          const detail = `${width}×${height} ${lang}: ${JSON.stringify(geometry)}`;
          assert.ok(geometry.sw <= width + 1 && geometry.sh <= height + 1, detail);
          assert.equal(geometry.clippedIslands, false, detail);
          for (const r of geometry.bounds) assert.ok(r.x >= -1 && r.y >= -1 && r.x + r.w <= width + 1 && r.y + r.h <= height + 1, detail);
          assert.ok(geometry.minIsland >= 27, detail);
        }
        report.viewports.push({ width, height, languages: 8, result: 'no page overflow; islands and primary controls visible' });
        await evaluate(`BooplandI18n.setLanguage('zh-CN', false)`);
        if (width === 390 || width === 568 || width === 1280) await screenshot(`${width}x${height}.png`);
      }
    });
    await t.test('rules, level picker and restart dialogs remain within small viewport bounds', async () => {
      await viewport(320, 568);
      for (const [button, dialog] of [['#help-button', '#help-dialog'], ['#levels-button', '#levels-dialog'], ['#restart-button', '#restart-dialog']]) {
        await click(button);
        const rect = await evaluate(`(() => {const r=document.querySelector(${JSON.stringify(dialog)}).getBoundingClientRect();return {x:r.x,y:r.y,right:r.right,bottom:r.bottom};})()`);
        assert.ok(rect.x >= 0 && rect.y >= 0 && rect.right <= 320 && rect.bottom <= 568);
        await click(`${dialog} .close-dialog`);
      }
    });
    await t.test('corrupt storage recovers to a playable new game', async () => {
      // Inject after the old page's pagehide save, before the new game's scripts.
      const corruption = await cdp('Page.addScriptToEvaluateOnNewDocument', { source: `localStorage.setItem(${JSON.stringify(key)}, '{broken');` });
      await cdp('Page.reload'); await ready(); await click('#start-button');
      await cdp('Page.removeScriptToEvaluateOnNewDocument', { identifier: corruption.identifier });
      assert.deepEqual(await currentValues(), [0, 0, 0]);
      await click('[data-node="0"]'); await click('[data-node="1"]');
      assert.deepEqual(await currentValues(), [1, 0, 0]);
    });
    await t.test('blocked localStorage leaves mouse input, hints and undo playable', async () => {
      const blocked = await cdp('Page.addScriptToEvaluateOnNewDocument', { source: `Object.defineProperty(window,'localStorage',{configurable:true,get(){throw new DOMException('blocked','SecurityError')}});` });
      await cdp('Page.reload'); await ready(); await click('#start-button');
      assert.ok(await evaluate('document.querySelector("#save-note").textContent.length > 0'));
      await click('[data-node="0"]'); await click('[data-node="1"]');
      assert.equal(await evaluate('document.querySelectorAll("[data-edge]").length'), 1);
      await click('#undo-button'); assert.equal(await evaluate('document.querySelectorAll("[data-edge]").length'), 0);
      await click('#hint-button'); await click('#hint-button'); await click('#hint-button'); assert.equal(await evaluate('document.querySelectorAll("[data-edge]").length'), 1);
      await cdp('Page.removeScriptToEvaluateOnNewDocument', { identifier: blocked.identifier });
      report.inputChecks.push('corrupt save recovery, blocked localStorage');
    });
    await t.test('plain static HTTP hosting under a subdirectory keeps assets and language links working', async () => {
      const repo = path.resolve(root, '../..');
      const allowed = new Set(['i18n.js', 'analytics.js', 'game-loader.js', 'loading-notes.js','assets/game-progress.js','assets/game-book.js','assets/fonts/huiwen-loading.woff2', 'assets/illustrated-play.css','assets/game-paper.css','assets/game-grain.svg',...fs.readdirSync(path.join(repo,'assets/fonts')).filter(f=>/^huiwen-game-titles-\d+\.woff2$/.test(f)).map(f=>'assets/fonts/'+f), ...['grass.webp','sand.webp','index.html','style.css','game.js','engine.js','levels.js','locales.js'].map(f=>'games/pencil-bridges/'+f)]);
      const server = http.createServer((req, res) => {
        const route = new URL(req.url, 'http://localhost').pathname.replace(/^\/sandbox\//, '');
        if (!allowed.has(route)) { res.writeHead(404); res.end(); return; }
        const type = route.endsWith('.webp') ? 'image/webp' : route.endsWith('.woff2') ? 'font/woff2' : route.endsWith('.svg') ? 'image/svg+xml' : route.endsWith('.html') ? 'text/html' : route.endsWith('.css') ? 'text/css' : 'text/javascript';
        res.writeHead(200, { 'Content-Type': type + '; charset=utf-8' }); res.end(fs.readFileSync(path.join(repo, route)));
      });
      await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
      try {
        const port = server.address().port;
        await cdp('Page.navigate', { url: `http://127.0.0.1:${port}/sandbox/games/pencil-bridges/index.html?lang=fr` }); await ready();
        await click('#start-button');
        assert.equal(await evaluate('document.title'), 'Ponts des îles');
        assert.ok(await evaluate('document.querySelector(".back").href.endsWith("/sandbox/games.html?lang=fr")'));
        await click('[data-node="0"]'); await click('[data-node="1"]'); assert.deepEqual(await currentValues(), [1, 0, 0]);
        report.inputChecks.push('static HTTP under /sandbox/, French return URL');
      } finally { server.closeAllConnections(); await new Promise(resolve => server.close(resolve)); }
    });
    await t.test('no page exceptions or external network dependencies', () => {
      assert.deepEqual(errors, []);
      assert.deepEqual(requests.filter(url => /^https?:/.test(url) && !url.startsWith('http://127.0.0.1:')), []);
    });
    report.errors = errors;
    fs.writeFileSync(path.join(artifacts, 'browser-report.json'), JSON.stringify(report, null, 2) + '\n');
  } catch (error) {
    if (cdp) try { const capture = await cdp('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(artifacts, 'failure.png'), Buffer.from(capture.data, 'base64')); } catch {}
    throw error;
  } finally {
    if (cdp) try { await cdp('Browser.close'); } catch {}
    socket?.close();
    await sleep(150);
    if (proc.exitCode === null) proc.kill(); // Only this test's private headless process.
    await sleep(100);
    const absolute = path.resolve(profile);
    if (absolute.startsWith(root + path.sep) && path.basename(absolute).startsWith('.chrome-profile-')) try { fs.rmSync(absolute, { recursive: true, force: true }); } catch {}
  }
});
