'use strict';
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const { spawn } = require('node:child_process'), { pathToFileURL } = require('node:url');
const http = require('node:http');
const { CDP, sleep } = require('./qa-cdp.cjs'), { solve } = require('./engine.test.cjs');
const E = require('./engine.js'), maps = require('./levels.js');
const output = process.env.CAT_SOKOBAN_QA_DIR || path.join(__dirname, 'qa'), KEY = 'boopland-cat-sokoban-v1';
async function main() {
  fs.mkdirSync(output, { recursive: true });
  const profile = fs.mkdtempSync(path.join(output, 'profile-'));
  const chrome = ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);
  const child = spawn(chrome, ['--headless=new', '--disable-gpu', '--disable-background-networking', '--no-first-run', '--remote-debugging-port=0', '--user-data-dir=' + profile, 'about:blank'], { windowsHide: true, stdio: ['ignore','ignore','pipe'] });
  let browserLog = ''; child.stderr.on('data', data => { browserLog += data; });
  let socket, c, server;
  try {
    const active = path.join(profile, 'DevToolsActivePort');
    for (let i = 0; i < 200 && !fs.existsSync(active); i++) await sleep(50);
    if (!fs.existsSync(active)) throw Error('Browser failed to start: ' + browserLog);
    const [port, ws] = fs.readFileSync(active, 'utf8').trim().split(/\r?\n/);
    socket = new WebSocket('ws://127.0.0.1:' + port + ws);
    await new Promise((resolve, reject) => { socket.addEventListener('open', resolve, { once: true }); socket.addEventListener('error', reject, { once: true }); });
    c = new CDP(socket);
    const target = (await c.call('Target.getTargets')).targetInfos.find(t => t.type === 'page');
    c.session = (await c.call('Target.attachToTarget', { targetId: target.targetId, flatten: true })).sessionId;
    for (const name of ['Page', 'Runtime', 'Network']) await c.call(name + '.enable');
    const url = pathToFileURL(path.join(__dirname, 'index.html')).href;
    const start = Date.now();
    const result = { browser: (await c.call('Browser.getVersion')).product, checks: [], levels: [], layouts: [], errors: [] };
    const save = () => c.val(key => JSON.parse(localStorage.getItem(key)), KEY);
    const shot = async name => { await sleep(180); const s = await c.call('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(output, name + '.png'), Buffer.from(s.data, 'base64')); };
    async function choose(index) { await c.click('#levels'); await c.click(`[data-tab="${Math.floor(index / 6)}"]`); await c.click(`[data-level="${index}"]`); }
    async function layout(label) {
      const r = await c.val(() => ({ width: innerWidth, height: innerHeight, sw: document.documentElement.scrollWidth, sh: document.documentElement.scrollHeight,
        items: ['.back', '#board', '#hint', '#levels', '#status', '#undo', '#restart'].map(s => { const e = document.querySelector(s), r = e.getBoundingClientRect(); return { s, x: r.x, y: r.y, w: r.width, h: r.height }; }) }));
      assert.ok(r.sw <= r.width + 1 && r.sh <= r.height + 1, label + ': overflow ' + JSON.stringify(r));
      for (const b of r.items) assert.ok(b.w > 0 && b.h > 0 && b.x >= -1 && b.y >= -1 && b.x + b.w <= r.width + 1 && b.y + b.h <= r.height + 1, label + ': clipped ' + JSON.stringify(b));
      const missing = await c.val(() => [...document.querySelectorAll('button')].filter(e => !e.hidden && e.getClientRects().length && !e.innerText.trim() && !e.getAttribute('aria-label')).map(e => e.id));
      assert.deepEqual(missing, [], 'Unlabelled buttons'); result.layouts.push({ label, width: r.width, height: r.height });
    }
    await c.size(1280, 800); await c.nav(url + '?lang=zh-CN');
    await c.val(async () => {
      const sprites = new Image();
      sprites.src = document.querySelector('#room-pieces').href.baseVal;
      await Promise.all([sprites.decode(), document.querySelector('.little-sketch img').decode()]);
      return true;
    });
    await layout('desktop first room'); await shot('desktop');
    if (process.argv.includes('--cover')) {
      await c.nav(pathToFileURL(path.join(__dirname, 'cover-featured.webp')).href);
      await c.call('Emulation.setDeviceMetricsOverride', { width: 660, height: 400, deviceScaleFactor: 1, mobile: false });
      await shot('cover'); console.log('Cover preview written'); return;
    }
    if (process.argv.includes('--preview')) { console.log('Preview written'); return; }
    for (let index = 0; index < maps.length; index++) {
      await choose(index); const solution = solve(maps[index].rows);
      if (index === 20) { await c.click('#hint'); await shot('hint'); await c.key('ArrowDown', 'ArrowDown'); assert.equal((await save()).replay, ''); await c.click('#close-dialog'); }
      for (const letter of solution.route) { const key = { U: 'ArrowUp', R: 'ArrowRight', D: 'ArrowDown', L: 'ArrowLeft' }[letter]; await c.key(key, key); }
      for (let n=0;n<100 && !(await c.val('document.querySelector("#dialog").open'));n++) await sleep(25); const saved = await save(), state = E.replay(E.parse(maps[index].rows), saved.replay);
      assert.equal(state.won, true, 'Real keyboard completion ' + index); assert.equal(await c.val('document.querySelector("#dialog").open'), true);
      assert.equal(saved.records[maps[index].id].bestPushes, maps[index].par);
      result.levels.push({ level: index + 1, moves: state.moves, pushes: state.pushes, gateOpen: state.gateOpen });
      if (index === maps.length - 1) { await shot('completed'); assert.equal(Object.keys(saved.records).length, maps.length); }
      await c.click('#close-dialog'); await c.key('z', 'KeyZ'); assert.equal(await c.val('document.querySelector("#board").dataset.won'), 'false');
    }
    result.checks.push('All 72 levels completed with actual keyboard events, best-push medals, completion dialog and undo after winning');
    await choose(18);
    for (const [x,y] of [[1,2],[1,3],[2,3]]) {
      const p = await c.val((x,y) => {
        const pos = new DOMPoint(x*64+32,y*64+32).matrixTransform(document.querySelector('#board').getScreenCTM());
        return { x:pos.x, y:pos.y };
      }, x,y);
      await c.call('Input.dispatchTouchEvent', { type:'touchStart',touchPoints:[p] });
      await c.call('Input.dispatchTouchEvent', { type:'touchEnd',touchPoints:[] });
    }
    assert.equal(await c.val('document.querySelector("#board").dataset.open'), 'true');
    await shot('gate-open');
    assert.equal(await c.val('getComputedStyle(document.querySelector("#board")).getPropertyValue("--gate-mark").trim()'), 'block');
    const before = await save(); await c.nav(url + '?lang=zh-CN'); assert.deepEqual(await save(), before);
    await c.click('#undo'); assert.equal(await c.val('document.querySelector("#board").dataset.open'), 'false');
    assert.equal(await c.val('getComputedStyle(document.querySelector("#board")).getPropertyValue("--gate-mark").trim()'), 'none');
    result.checks.push('Touch floor and adjacent crate, bell activation, reload preservation, exact gate undo');
    await choose(0); const p = await c.val(() => { const m = document.querySelector('#board').getScreenCTM(), p = new DOMPoint(2 * 64 + 32, 3 * 64 + 32).matrixTransform(m); return { x: p.x, y: p.y }; });
    await c.call('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [p] });
    await c.call('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: p.x + 35, y: p.y }] });
    await c.call('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); assert.equal((await save()).replay, 'R');
    await c.click('#undo'); await c.click('#restart');
    result.checks.push('Native touch swipe and undo');
    const adjacent = await c.val(() => { const m = document.querySelector('#board').getScreenCTM(), p = new DOMPoint(3 * 64 + 32, 3 * 64 + 32).matrixTransform(m); return { x: p.x, y: p.y }; });
    await c.call('Input.dispatchMouseEvent', { type: 'mousePressed', ...adjacent, button: 'left', clickCount: 1 });
    await c.call('Input.dispatchMouseEvent', { type: 'mouseReleased', ...adjacent, button: 'left', clickCount: 1 });
    assert.equal((await save()).replay, 'R');
    await c.val('BooplandI18n.setLanguage("de")'); assert.equal((await save()).replay, 'R'); await c.size(390,844); assert.equal((await save()).replay, 'R');
    await c.val('BooplandI18n.setLanguage("zh-CN")'); result.checks.push('Adjacent-tile mouse input and in-place language / orientation changes preserve progress');
    await require('./walking-browser.cjs')({ c, save, choose, url, result });
    await require('./studio-browser.cjs')({ c, save, choose, url, result, shot });
    await choose(23);
    for (const [w, h] of [[320,568],[360,640],[390,844],[568,320],[844,390],[768,1024],[1024,768],[1280,720],[1920,1080]]) {
      await c.size(w, h); await layout('zh-CN'); if (w === 390) await shot('phone'); if (w === 568) await shot('landscape');
    }
    for (const language of ['zh-CN', 'en', 'ja', 'ko', 'fr', 'de', 'es', 'pt-BR', 'vi', 'tr', 'id', 'zh-TW', 'ru', 'it']) {
      await c.nav(url + '?lang=' + language);
      for (const [w, h] of [[320,568],[568,320]]) { await c.size(w,h); await layout(language); }
      const untranslated = await c.val(() => { const I = window.BooplandI18n; return Array.from({ length: 72 }, (_, i) => ['level', 'hint'].map(k => k + (i + 1))).flat().filter(k => I.t('catSokoban.' + k).includes('catSokoban.')); });
      assert.deepEqual(untranslated, []); await c.click('#hint'); assert.ok((await c.val('document.querySelector(".hint-note").textContent')).length > 5); await c.click('#close-dialog');
    }
    result.checks.push('Nine viewport sizes and all fourteen languages in small portrait and short landscape; hints remain localized');
    await c.size(1280,800); await c.nav(url + '?lang=zh-CN'); await choose(20); await shot('bell-room');
    await c.click('#levels'); await shot('chapters'); await c.click('#close-dialog');
    await choose(12); await shot('moon-room');
    await c.nav(pathToFileURL(path.join(__dirname, 'cover-featured.webp')).href);
    await c.call('Emulation.setDeviceMetricsOverride', { width: 660, height: 400, deviceScaleFactor: 1, mobile: false }); await shot('cover');
    const site = path.resolve(__dirname, '../..');
    server = http.createServer((req,res) => {
      const relative = decodeURIComponent(new URL(req.url, 'http://localhost').pathname).replace(/^\/preview\//, '');
      const file = path.resolve(site, relative);
      if (!file.startsWith(site + path.sep) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end(); return; }
      const type = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' }[path.extname(file)] || 'application/octet-stream';
      res.writeHead(200, { 'Content-Type': type }); fs.createReadStream(file).pipe(res);
    });
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    const base = 'http://127.0.0.1:' + server.address().port + '/preview/';
    await c.size(1280,800); await c.nav(base + 'games/cat-sokoban/index.html?lang=zh-CN');
    await c.key('ArrowRight', 'ArrowRight'); assert.equal((await save()).replay, 'R'); await c.click('.back');
    for(let i=0;i<100 && !(await c.val('location.href')).includes('games.html');i++) await sleep(20);
    assert.ok((await c.val('location.href')).includes('/preview/games.html?lang=zh-CN'));
    await c.val('document.fonts.ready');
    const entry = await c.val('window.GAME_LIST.filter(g=>g.path.includes("/cat-sokoban/"))');
    assert.equal(entry.length, 1); assert.match(entry[0].description,/24|72/); assert.equal(entry[0].cover, './games/cat-sokoban/cover-featured.webp');
    await c.click('#search');
    await c.call('Input.insertText', { text: entry[0].title });
    const links = await c.val(() => [...document.querySelectorAll('a[href]')].filter(a=>a.href.includes('/cat-sokoban/')).map(a=>a.getAttribute('href')));
    assert.ok(links.length > 0, 'Catalogue has the game link');
    await c.val('document.querySelector(\'a[href*="/cat-sokoban/"] .cover img\').decode().then(() => true)');
    await c.click('a[href*="/cat-sokoban/"]');
    for(let i=0;i<100 && !(await c.val('location.href')).includes('cat-sokoban');i++) await sleep(20);
    assert.ok((await c.val('location.href')).includes('lang=zh-CN'));
    result.checks.push('Offline sprite and illustration decoding, HTTP subdirectory deployment, catalogue search and cover, round trip with language');
    await c.nav(url + '?lang=zh-CN');
    await c.val(key => localStorage.setItem(key, '{bad json'), KEY); await c.nav(url + '?lang=zh-CN'); assert.equal(await c.val('document.querySelector("#moves").textContent'), '0');
    const legacy = { version: 1, level: 0, records: { 'first-paw': { moves: 2, pushes: 2 } }, replay: 'R' };
    await c.val((key, s) => localStorage.setItem(key, JSON.stringify(s)), KEY, legacy); await c.nav(url + '?lang=zh-CN'); await c.key('z','KeyZ'); assert.equal((await save()).records['first-paw'].bestPushes, 2);
    const blocked = await c.call('Page.addScriptToEvaluateOnNewDocument', { source: 'Storage.prototype.getItem = () => { throw Error("blocked"); }; Storage.prototype.setItem = () => { throw Error("blocked"); };' });
    await c.nav(url + '?lang=zh-CN'); await c.key('ArrowRight','ArrowRight'); assert.equal(await c.val('document.querySelector("#moves").textContent'), '1');
    await c.call('Page.removeScriptToEvaluateOnNewDocument', { identifier: blocked.identifier });
    result.checks.push('Corrupt saves, v1 save migration, and play with blocked storage');
    result.elapsedSeconds = (Date.now()-start)/1000;
    result.errors = c.errors(); assert.deepEqual(result.errors, []);
    fs.writeFileSync(path.join(output, 'browser-results.json'), JSON.stringify(result, null, 2));
    console.log(JSON.stringify({ browser: result.browser, levels: result.levels.length, layouts: result.layouts.length, checks: result.checks, errors: result.errors }, null, 2));
  } finally {
    if (server) server.close();
    try { if (c) await c.call('Browser.close'); } catch {} if (socket) socket.close();
    for(let i=0; i<60 && child.exitCode == null && !child.signalCode; i++) await sleep(50);
    if(child.exitCode == null && !child.signalCode) child.kill();
    await sleep(400);
    const resolved = path.resolve(profile);
    if (path.dirname(resolved) === path.resolve(output) && path.basename(resolved).startsWith('profile-')) {
      for (let i=1; i<=12; i++) {
        try { await fs.promises.rm(resolved,{recursive:true,force:true}); break; }
        catch (error) { if (i===12) throw error; await sleep(180*i); }
      }
    }
  }
}
main().catch(e => { console.error(e); process.exitCode = 1; });
