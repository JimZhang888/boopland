/* Real Chromium/Edge CDP regression test, no npm packages or visible window. */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { spawn } = require('node:child_process');
const http = require('node:http');
const assert = require('node:assert/strict');
const levels = require('../levels.js');
const root = path.resolve(__dirname, '..'), repo = path.resolve(root, '../..');
const executable = process.env.GARDEN_BROWSER || ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find(p => fs.existsSync(p));
if (!executable) throw new Error('Set GARDEN_BROWSER to an installed Chromium or Edge executable.');
const output = process.env.GARDEN_OUTPUT || path.join(root, 'verification'); fs.mkdirSync(output, { recursive: true });
const profile = fs.mkdtempSync(path.join(output, '.browser-profile-'));
const browser = spawn(executable, ['--headless=new','--mute-audio', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--disable-background-networking', '--disable-component-update', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank'], { windowsHide: true, stdio: ['ignore', 'ignore', 'pipe'] });
const pending = new Map(), errors = [], failures = [], checks = [], viewportResults = [];
let ws, sessionId, serial = 0, server, closed = false;
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
const browserExited = new Promise(resolve => browser.once('exit', resolve));
function check(name, condition) { assert.ok(condition, name); checks.push(name); console.log(`PASS ${name}`); }
async function send(method, params = {}, session = sessionId) {
  const id = ++serial;
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => { pending.delete(id); reject(new Error(`CDP timeout: ${method}`)); }, 12000);
    pending.set(id, { resolve: result => { clearTimeout(timer); resolve(result); }, reject: error => { clearTimeout(timer); reject(error); } });
    ws.send(JSON.stringify({ id, method, params, ...(session ? { sessionId: session } : {}) }));
  });
}
async function evaluate(expression) {
  const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (result.exceptionDetails) throw new Error(JSON.stringify(result.exceptionDetails));
  return result.result.value;
}
async function settle() { await evaluate('new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))'); }
async function ready() {
  for (let i = 0; i < 100; i++) {
    try { if (await evaluate('document.readyState === "complete" && !!document.querySelector(".cell") && !!window.GardenEngine')) { await settle(); return; } } catch {}
    await pause(50);
  }
  throw new Error('Game did not become ready');
}
async function navigate(url) { await send('Page.navigate', { url }); await ready(); }
async function reload() { await send('Page.reload', { ignoreCache: true }); await pause(80); await ready(); }
async function coords(selector) {
  const point = await evaluate(`(() => { const el = document.querySelector(${JSON.stringify(selector)}); if (!el) throw Error('Missing element'); el.scrollIntoView({block:'nearest'}); const r = el.getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2,w:r.width,h:r.height,disabled:el.disabled}; })()`);
  assert.ok(point.w > 0 && point.h > 0 && !point.disabled, `clickable: ${selector}`); return point;
}
async function click(selector, touch = false) {
  const { x, y } = await coords(selector);
  if (touch) { await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); }
  else { await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 }); await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 }); }
  await settle();
}
async function key(key, modifiers = 0) {
  const code = /^\d$/.test(key) ? `Digit${key}` : key.length === 1 ? `Key${key.toUpperCase()}` : key;
  const windowsVirtualKeyCode = ({ Escape: 27, Backspace: 8, Delete: 46, ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40 })[key] || key.toUpperCase().charCodeAt(0);
  await send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key, code, modifiers, windowsVirtualKeyCode }); await send('Input.dispatchKeyEvent', { type: 'keyUp', key, code, modifiers, windowsVirtualKeyCode }); await settle();
}
const archive = () => evaluate('JSON.parse(localStorage.getItem("boopland-skyscraper-garden-v1"))');
async function state() { const a = await archive(); return a.sessions[a.current]; }
async function choose(id) { await click('#levels'); await click(`[data-level="${id}"]`); }
async function viewport(width, height) { await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false }); await settle(); }
async function screenshot(name) { const result = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false }); fs.writeFileSync(path.join(output, `${name}.png`), Buffer.from(result.data, 'base64')); }

(async () => {
  try {
    const endpoint = await new Promise((resolve, reject) => {
      let stderr = ''; const timer = setTimeout(() => reject(new Error('No DevTools endpoint: ' + stderr.slice(-1800))), 20000);
      browser.stderr.on('data', chunk => { stderr += chunk; const match = stderr.match(/DevTools listening on (ws:\/\/[^\s]+)/); if (match) { clearTimeout(timer); resolve(match[1]); } });
      browser.once('error', reject);
    });
    ws = new WebSocket(endpoint); await new Promise((resolve, reject) => { ws.addEventListener('open', resolve, { once: true }); ws.addEventListener('error', reject, { once: true }); });
    ws.addEventListener('message', event => {
      const message = JSON.parse(event.data);
      if (message.id) { const task = pending.get(message.id); if (task) { pending.delete(message.id); message.error ? task.reject(new Error(JSON.stringify(message.error))) : task.resolve(message.result); } }
      else if (message.method === 'Runtime.exceptionThrown') errors.push(message.params.exceptionDetails);
      else if (message.method === 'Network.loadingFailed') failures.push(message.params.errorText);
    });
    const version = await send('Browser.getVersion', {}, null);
    const target = (await send('Target.getTargets', {}, null)).targetInfos.find(t=>t.type==='page');
    sessionId = (await send('Target.attachToTarget', { targetId: target.targetId, flatten: true }, null)).sessionId;
    await send('Page.enable'); await send('Runtime.enable'); await send('Network.enable');
    await viewport(1280, 720);
    const fileUrl = pathToFileURL(path.join(root, 'index.html')).href + '?lang=zh-CN';
    await navigate(fileUrl);
    check('file:// loads all local scripts and the 4×4 board', await evaluate('document.querySelectorAll(".cell").length === 16 && document.title === "楼影花园 · Boopland"'));
    check('return link preserves explicit language', await evaluate('new URL(document.querySelector(".back").href).searchParams.get("lang") === "zh-CN"'));
    const p = levels[0], empty = p.givens.findIndex(v => !v);
    await click(`[data-cell="${empty}"]`); await key('n'); await key('1'); await key('3');
    check('mouse selection and keyboard pencil notes work', (await state()).notes[empty] === 10);
    await key('n'); await key(String(p.solution[empty]));
    check('number entry replaces pencil notes', (await state()).board[empty] === p.solution[empty] && (await state()).notes[empty] === 0);
    await key('z', 2);
    check('Ctrl+Z restores pencil notes', (await state()).board[empty] === 0 && (await state()).notes[empty] === 10);
    await click('#hint'); await click('#hint-fill');
    check('hint reveals one correct height', (await state()).hints === 1 && (await state()).board[empty] === p.solution[empty]);
    await reload();
    check('reload resumes entries, hints and undo history', (await state()).hints === 1 && (await state()).history.length > 0);
    await click('#undo'); check('undo after reload restores notes', (await state()).notes[empty] === 10);
    await click('#restart'); await click('#modal-actions button:first-child');
    check('cancel restart preserves progress', (await state()).notes[empty] === 10);
    await click('#restart'); await click('#modal-actions .primary');
    check('confirmed restart clears notes, history, hints and time', (await state()).history.length === 0 && (await state()).notes.every(v => v === 0) && (await state()).hints === 0 && (await state()).elapsed < 2);
    let pair;
    for (let r = 0; r < 4; r++) { const cells = [0, 1, 2, 3].map(c => r * 4 + c).filter(i => !p.givens[i]); if (cells.length >= 2) { pair = cells.slice(0, 2); break; } }
    for (const i of pair) { await click(`[data-cell="${i}"]`); await key('2'); }
    await click('#check');
    check('failed check marks conflicts and remains editable', (await state()).status === 'needs-work' && await evaluate('document.querySelectorAll(".cell.conflict").length >= 2 && !document.querySelector("dialog").open'));
    await key('Backspace');
    check('keyboard erase repairs a checked mistake', (await state()).board[pair[1]] === 0 && (await state()).status === 'playing');
    await click('#restart'); await click('#modal-actions .primary');
    const startSelected = (await state()).selected; await key('ArrowRight');
    check('arrow navigation follows grid coordinates', (await state()).selected === Math.floor(startSelected / 4) * 4 + (startSelected % 4 + 1) % 4);
    await click('#help'); const beforeTime = await evaluate('document.getElementById("timer").textContent'); await pause(1150);
    check('rules dialog pauses the play clock and includes a lobby exit', await evaluate(`document.getElementById('timer').textContent === ${JSON.stringify(beforeTime)} && !!document.querySelector('dialog[open] .modal-back')`));
    await key('Escape'); await pause(50); check('Escape closes the rules dialog', await evaluate('!document.querySelector("dialog").open'));
    for (let i = 0; i < 16; i++) if (!p.givens[i]) { await click(`[data-cell="${i}"]`); await key(String(p.solution[i])); }
    check('real input completes a puzzle and opens the victory dialog', (await state()).status === 'won' && await evaluate('document.querySelector("dialog").open && document.getElementById("modal-title").textContent === "花园竣工了"'));
    check('completion badge is saved exactly once', (await archive()).completed.length === 1);
    await click('#modal-actions .primary'); check('next puzzle starts immediately', (await archive()).current === '4-2');
    await choose('4-1'); await pause(80); await evaluate('BooplandI18n.setLanguage("de", false)');
    check('returning to a solved puzzle keeps a working translated victory dialog', await evaluate('document.querySelector("dialog").open && document.getElementById("modal-title").textContent === BooplandI18n.t("garden.winTitle")'));
    await click('#modal-close'); await choose('6-8');
    await viewport(390, 844); await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
    const six = levels[23], touchIndex = six.givens.findIndex(v => !v);
    await click(`[data-cell="${touchIndex}"]`, true); await click(`#keypad [data-value="${six.solution[touchIndex]}"]`, true);
    check('touch input works on the 6×6 board', (await state()).board[touchIndex] === six.solution[touchIndex]);
    const sizes = [[320,568],[360,640],[390,844],[568,320],[844,390],[768,1024],[1024,768],[1280,720],[1920,1080]];
    const languages = ['zh-CN','en','ja','ko','fr','de','es','pt-BR'];
    for (const lang of languages) {
      await evaluate(`BooplandI18n.setLanguage(${JSON.stringify(lang)}, false)`); await settle();
      check(`locale ${lang}: title, aria labels, text and progress remain intact`, await evaluate(`document.documentElement.lang === ${JSON.stringify(lang)} && document.title === BooplandI18n.t('garden.pageTitle') && !/garden\\.[A-Za-z]/.test(document.body.textContent) && ![...document.querySelectorAll('[aria-label]')].some(el => /garden\\.[A-Za-z]|\\{\\w+\\}/.test(el.getAttribute('aria-label')))`) && (await state()).board[touchIndex] === six.solution[touchIndex]);
      for (const [width, height] of sizes) {
        await viewport(width, height);
        const result = await evaluate(`(() => {
          const rect = el => {const r=el.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom};};
          const essential=[...document.querySelectorAll('.back,#help,#levels,.cell,#keypad button,.actions button,#status')];
          return {width:innerWidth,height:innerHeight,scrollWidth:document.documentElement.scrollWidth,scrollHeight:document.documentElement.scrollHeight,
            outside:essential.filter(el=>{const r=el.getBoundingClientRect();return r.x < -1 || r.y < -1 || r.right > innerWidth+1 || r.bottom > innerHeight+1 || r.width <= 0 || r.height <= 0;}).map(el=>el.id || el.className),
            textOverflow:[...document.querySelectorAll('button:not(.cell)')].filter(el=>el.scrollWidth > el.clientWidth+2 || el.scrollHeight > el.clientHeight+2).map(el=>el.id || el.textContent),
            cell:rect(document.querySelector('.cell')),board:rect(document.getElementById('board')),tools:rect(document.querySelector('.tools'))};})()`);
        assert.ok(result.scrollWidth <= width + 1 && result.scrollHeight <= height + 1 && !result.outside.length && !result.textOverflow.length, `${lang} ${width}×${height}: ${JSON.stringify(result)}`);
        viewportResults.push({ language: lang, width, height, cellPixels: Number(result.cell.width.toFixed(1)), passed: true });
        if (lang === 'zh-CN' && width === 1280) await screenshot('desktop-1280x720');
        if (lang === 'zh-CN' && width === 320) await screenshot('portrait-320x568');
        if (lang === 'en' && width === 568) await screenshot('landscape-568x320');
      }
      await click('#help');
      check(`locale ${lang}: help dialog is translated`, await evaluate('document.getElementById("modal-title").textContent === BooplandI18n.t("garden.rulesTitle") && document.getElementById("modal-body").textContent.includes(BooplandI18n.t("garden.keyboard"))'));
      await click('#modal-close');
    }
    check('72 language/viewport combinations fit without page scrolling or clipped controls', viewportResults.length === 72);
    await viewport(1280,720);
    const corrupt = await send('Page.addScriptToEvaluateOnNewDocument', { source: 'localStorage.setItem("boopland-skyscraper-garden-v1", "{broken");' });
    await reload(); await send('Page.removeScriptToEvaluateOnNewDocument', { identifier: corrupt.identifier });
    check('corrupt save recovers to a playable first puzzle', (await archive()).current === '4-1' && (await state()).history.length === 0);
    const deny = await send('Page.addScriptToEvaluateOnNewDocument', { source: 'Object.defineProperty(window, "localStorage", { get() { throw new DOMException("Storage blocked", "SecurityError"); } });' });
    await reload(); check('blocked storage is handled with a translated notice', await evaluate('document.getElementById("status").textContent === BooplandI18n.t("garden.storageOff")'));
    await click('#hint'); await click('#hint-fill'); check('blocked storage still allows hints and game input', await evaluate('document.querySelectorAll(".cell:not(.fixed)").length === 12 && [...document.querySelectorAll(".cell:not(.fixed)")].some(el => el.textContent.trim())'));
    await send('Page.removeScriptToEvaluateOnNewDocument', { identifier: deny.identifier });
    server = http.createServer((req, res) => {
      const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
      if (!pathname.startsWith('/play/')) { res.writeHead(404); res.end(); return; }
      const targetPath = path.resolve(repo, pathname.slice(6));
      if (!targetPath.startsWith(repo + path.sep)) { res.writeHead(403); res.end(); return; }
      fs.readFile(targetPath, (error, data) => { if (error) { res.writeHead(404); res.end(); return; } res.setHeader('Content-Type', ({'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8'})[path.extname(targetPath)] || 'application/octet-stream'); res.end(data); });
    });
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    await navigate(`http://127.0.0.1:${server.address().port}/play/games/skyscraper-garden/index.html?lang=ja`);
    check('static HTTP subdirectory loads and preserves language in relative lobby URL', await evaluate('document.querySelectorAll(".cell").length === 16 && document.querySelector(".back").href.endsWith("/play/games.html?lang=ja") && document.documentElement.lang === "ja"'));
    check('no runtime exceptions or failed resource loads', errors.length === 0 && failures.length === 0);
    const result = { browser: version.product, headless: true, checksPassed: checks.length, checksFailed: 0, checks, viewports: viewportResults, runtimeErrors: errors, failedRequests: failures };
    fs.writeFileSync(path.join(output, 'browser-results.json'), JSON.stringify(result, null, 2) + '\n');
    console.log(`Browser verification passed: ${checks.length} checks and ${viewportResults.length} layouts.`);
  } catch (error) { console.error(error); process.exitCode = 1; let debug; try { debug = await evaluate('({dialog:document.querySelector("dialog")?.open,title:document.getElementById("modal-title")?.textContent,board:[...document.querySelectorAll(".cell")].map(el=>el.textContent)})'); await screenshot('failure'); } catch {} fs.writeFileSync(path.join(output, 'browser-failure.json'), JSON.stringify({ error: String(error), debug, checks, viewports: viewportResults, errors, failures }, null, 2)); }
  finally {
    if (server) await new Promise(resolve => server.close(resolve));
    if (ws?.readyState === WebSocket.OPEN) { try { await send('Browser.close', {}, null); } catch {} ws.close(); }
    await Promise.race([browserExited.then(() => { closed = true; }), pause(2500)]);
    if (!closed) browser.kill();
    // Delete only the verified, uniquely created test profile inside this game.
    const resolved = path.resolve(profile);
    if (resolved.startsWith(path.resolve(output) + path.sep) && path.basename(resolved).startsWith('.browser-profile-')) {
      try { fs.rmSync(resolved, { recursive: true, force: true, maxRetries: 5, retryDelay: 150 }); } catch { console.error('Temporary profile remains:', resolved); }
    }
  }
})();
