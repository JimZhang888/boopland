'use strict';
// Uses a private headless Chrome process, never an existing user browser.
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const http = require('node:http');
const assert = require('node:assert/strict');
const E = require('./engine.js');
const messages = require('./translations.js');
const ROOT = __dirname, OUT = process.env.INK_OUT || path.join(ROOT, 'verification'), KEY = 'boopland-ink-territory-v1';
const browserPath = process.env.BROWSER_BIN || ['C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'].find(p => fs.existsSync(p));
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
class CDP {
  constructor(socket) {
    this.socket = socket; this.id = 0; this.pending = new Map(); this.errors = []; this.urls=new Map();
    socket.addEventListener('message', event => {
      const m = JSON.parse(event.data);
      if (m.id) {
        const task = this.pending.get(m.id); if (!task) return;
        clearTimeout(task.timer); this.pending.delete(m.id);
        if (m.error) task.reject(new Error(JSON.stringify(m.error))); else task.resolve(m.result);
      }
      if (m.method === 'Runtime.exceptionThrown') this.errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
      if (m.method === 'Network.requestWillBeSent') this.urls.set(m.params.requestId,m.params.request.url);
      if (m.method === 'Network.loadingFailed' && !m.params.canceled) {
        const msg = this.urls.get(m.params.requestId) + ' ' + m.params.errorText;
        if (!this.errors.includes(msg)) { this.errors.push(msg); console.log('resource error',msg); }
      }
    });
    socket.addEventListener('close',()=>{
      for(const task of this.pending.values()){clearTimeout(task.timer);task.reject(new Error('Private browser closed'));}
      this.pending.clear();
    });
  }
  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => { this.pending.delete(id); reject(new Error('CDP timeout: ' + method)); }, 15000);
      this.pending.set(id, { resolve, reject, timer }); this.socket.send(JSON.stringify({ id, method, params }));
    });
  }
  async evaluate(expression) {
    const r = await this.send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result.value;
  }
}
async function main() {
  if (!browserPath) throw new Error('No Chrome/Edge binary. Set BROWSER_BIN to a local Chromium browser.');
  fs.mkdirSync(OUT, { recursive: true });
  const profile = fs.mkdtempSync(path.join(OUT, '.browser-profile-'));
  const child = spawn(browserPath, ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--disable-background-networking', '--disable-extensions', '--remote-debugging-port=0', '--user-data-dir=' + profile, 'about:blank'], { windowsHide: true, stdio: 'ignore' });
  const report = { passed: 0, failed: 0, cases: [], viewports: [], screenshots: [], errors: [] };
  let c, server, serial = 0;
  async function check(name, fn) {
    try { await fn(); report.passed++; report.cases.push({ name, passed: true }); console.log('PASS ' + name); }
    catch (error) { report.failed++; report.cases.push({ name, passed: false, error: error.message }); console.log('FAIL ' + name + ': ' + error.message); }
  }
  try {
    const active = path.join(profile, 'DevToolsActivePort');
    for (let i = 0; i < 150 && !fs.existsSync(active); i++) await delay(100);
    if (!fs.existsSync(active)) throw new Error('Private Chrome did not start.');
    const port = fs.readFileSync(active, 'utf8').split(/\r?\n/)[0];
    const targets = await (await fetch('http://127.0.0.1:' + port + '/json/list')).json();
    const socket = new WebSocket(targets.find(t => t.type === 'page').webSocketDebuggerUrl);
    await new Promise((resolve, reject) => { socket.addEventListener('open', resolve, { once: true }); socket.addEventListener('error', reject, { once: true }); });
    c = new CDP(socket);
    await c.send('Page.enable'); await c.send('Runtime.enable'); await c.send('Network.enable');
    const version = await c.send('Browser.getVersion'); report.browser = version.product;
    const base = pathToFileURL(path.join(ROOT, 'index.html')).href;
    async function navigate(lang = 'zh-CN', urlBase = base) {
      const url = urlBase + '?lang=' + lang + '&check=' + (++serial);
      await c.send('Page.navigate', { url });
      for (let i = 0; i < 100; i++) {
        if (await c.evaluate(`location.href === ${JSON.stringify(url)} && document.readyState === 'complete' && !!document.getElementById('modal')?.open`)) return;
        await delay(30);
      }
      throw new Error('Page was not ready: ' + url);
    }
    async function viewport(width, height, mobile = false) {
      await c.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: mobile ? 2 : 1, mobile });
      await c.send('Emulation.setTouchEmulationEnabled', { enabled: mobile, maxTouchPoints: 1 });
      await delay(90);
    }
    async function click(selector, touch = false) {
      const p = await c.evaluate(`(() => {const e=document.querySelector(${JSON.stringify(selector)});if(!e)throw Error('Missing control');e.scrollIntoView({block:'nearest'});const r=e.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};})()`);
      if (touch) {
        await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: p.x, y: p.y, radiusX: 2, radiusY: 2 }] });
        await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      } else {
        await c.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: p.x, y: p.y, button: 'left', clickCount: 1 });
        await c.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: p.x, y: p.y, button: 'left', clickCount: 1 });
      }
      await delay(25);
    }
    async function key(key, count = 1) {
      const code = key === ' ' ? 'Space' : key.length === 1 ? 'Key' + key.toUpperCase() : key;
      for (let i = 0; i < count; i++) {
        await c.send('Input.dispatchKeyEvent', { type: 'keyDown', key, code });
        await c.send('Input.dispatchKeyEvent', { type: 'keyUp', key, code });
      }
    }
    async function snapshot() { return c.evaluate(`JSON.parse(JSON.parse(localStorage.getItem(${JSON.stringify(KEY)})).game)`); }
    async function screenshot(name) {
      const r = await c.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
      const filename = name + '.png'; fs.writeFileSync(path.join(OUT, filename), Buffer.from(r.data, 'base64')); report.screenshots.push(filename);
    }
    async function layout() {
      const result = await c.evaluate(`(() => {
        const ids=['board','draw','restart','pause','help'];
        const nodes=ids.map(id=>document.getElementById(id)).concat([...document.querySelectorAll('[data-dir]')], document.querySelector('.back'));
        const boxes=nodes.map(e=>{const r=e.getBoundingClientRect();return {id:e.id||e.dataset.dir||'back',x:r.x,y:r.y,w:r.width,h:r.height};});
        return {w:innerWidth,h:innerHeight,sw:document.documentElement.scrollWidth,sh:document.documentElement.scrollHeight,boxes};
      })()`);
      assert.ok(result.sw <= result.w + 1, 'horizontal scroll ' + JSON.stringify(result));
      assert.ok(result.sh <= result.h + 1, 'vertical scroll ' + JSON.stringify(result));
      for (const r of result.boxes) assert.ok(r.x >= -1 && r.y >= -1 && r.x + r.w <= result.w + 1 && r.y + r.h <= result.h + 1, 'offscreen ' + JSON.stringify(r));
      for (const r of result.boxes.filter(r => ['up','down','left','right','draw','pause','help'].includes(r.id))) assert.ok(r.w >= 43.5 && r.h >= 43.5, 'small primary control ' + r.id);
      return result;
    }
    async function fixture(level = 1, prepare, lang = 'zh-CN') {
      const s = E.create({ level, seed: 77723 });
      s.enemies.forEach(e => { e.x = 43.5; e.y = 10.5; e.vx = 1; e.vy = 0; e.turnIn = 3; });
      if (prepare) prepare(s);
      assert.equal(E.validate(s), true);
      const records = Array.from({ length: 30 }, (_, i) => i < level - 1 ? { level: i + 1, elapsed: 120, cuts: 12, deaths: 1, percent: 85 } : null);
      const data = JSON.stringify({ version: 2, game: E.serialize(s), records });
      const {identifier} = await c.send('Page.addScriptToEvaluateOnNewDocument',{source:`localStorage.setItem(${JSON.stringify(KEY)},${JSON.stringify(data)})`});
      try { await navigate(lang); } finally { await c.send('Page.removeScriptToEvaluateOnNewDocument',{identifier}); }
      await click('[data-action="continue"]'); return s;
    }

    await check('direct file launch and keyboard closure', async () => {
      await viewport(1280, 720); await navigate();
      await screenshot('welcome-desktop');
      await fixture();
      await key(' '); await key('ArrowUp', 4); await key('ArrowLeft', 4); await key('ArrowDown', 4);
      const s = await snapshot(); assert.equal(s.cuts, 1); assert.ok(s.captured > 0); assert.equal(s.trail.length, 0);
      await screenshot('play-desktop');
    });
    await check('pause freezes simulation and retains unfinished line on reload', async () => {
      await key('ArrowLeft', 3); await key(' '); await key('ArrowUp', 2); await key('p');
      const before = await snapshot(); assert.equal(before.trail.length, 2);
      await delay(180); assert.deepEqual(await snapshot(), before);
      await navigate(); await click('[data-action="continue"]'); await key('p');
      const after = await snapshot(); assert.deepEqual(after.trail, before.trail); assert.deepEqual(after.player, before.player);
    });
    await check('cancel and confirm page restart clear the correct state', async () => {
      const before = await snapshot();
      await click('[data-action="restart"]'); await click('[data-action="cancel"]');
      assert.deepEqual(await snapshot(), before);
      await click('[data-action="restart"]'); await click('[data-action="confirmYes"]'); await key('p');
      const fresh = await snapshot(); assert.equal(fresh.captured, 0); assert.equal(fresh.lives, 4); assert.equal(fresh.trail.length, 0); assert.equal(fresh.cuts, 0);
    });
    await check('last-life self collision opens defeat and retry works', async () => {
      await fixture(1, s => { s.lives = 1; E.setArmed(s, true); E.move(s, 'up'); E.move(s, 'up'); });
      await key('ArrowDown');
      assert.equal(await c.evaluate('document.getElementById("modal-title").textContent'), messages['zh-CN'].lostTitle);
      assert.equal((await snapshot()).status, 'lost'); await click('[data-action="restart"]'); await key('p');
      const s = await snapshot(); assert.equal(s.status, 'playing'); assert.equal(s.lives, 4);
    });
    await check('live closing move wins and advances to the next page', async () => {
      await fixture(1, s => { s.player.x = 36; s.anchor = 39 * 48 + 36; E.setArmed(s, true); for (let i = 0; i < 38; i++) E.move(s, 'up'); });
      await key('ArrowUp'); assert.equal((await snapshot()).status, 'won');
      await click('[data-action="next"]'); await key('p');
      const s = await snapshot(); assert.equal(s.level, 2); assert.equal(s.lives, 5); assert.equal(s.captured, 0);
    });
    await check('thirtieth page closes the book and new book resets progression', async () => {
      await fixture(30, s => {
        // Legal near-win state. Keep a strip open on the right.
        const mask=E.layout(s).mask;
        for(let i=49;i<39*48;i++) {
          if (!s.cells[i] && i%48<37 && mask[i]!==1) { s.cells[i]=1; s.captured++; }
        }
        s.cuts=4; s.player.x=37; s.anchor=39*48+37; E.setArmed(s,true);
        for(let i=0;i<18;i++) E.move(s,'up');
      });
      await key('ArrowUp');
      assert.equal(await c.evaluate('document.getElementById("modal-title").textContent'), messages['zh-CN'].completeTitle);
      await screenshot('complete-desktop');
      await click('[data-action="newBook"]'); await key('p'); assert.equal((await snapshot()).level, 1);
    });
    const sizes = [[320,568],[360,640],[390,844],[568,320],[844,390],[768,1024],[1024,768],[1280,720],[1920,1080]];
    for (const [w,h] of sizes) {
      await check(`one-screen layout ${w}x${h}`, async () => {
        await viewport(w,h,w < 900); await navigate(); await click('[data-action="start"]'); if(await c.evaluate('!!document.querySelector("[data-action=newBook]")')) await click('[data-action="newBook"]');
        const result = await layout(); report.viewports.push({ width:w,height:h,passed:true,board:result.boxes.find(r=>r.id==='board') });
        if (['320x568','390x844','568x320','768x1024'].includes(w+'x'+h)) await screenshot('play-'+w+'x'+h);
        await key('p');
      });
    }
    await check('touch controls arm and move a pencil, then release stops movement', async () => {
      await viewport(390,844,true); await fixture();
      await click('#draw', true); await click('[data-dir="up"]', true); await click('#pause', true);
      const s = await snapshot(); assert.equal(s.trail.length, 1); assert.equal(s.armed, true);
      await click('[data-action="resume"]', true); await delay(160); await click('#pause', true);
      assert.deepEqual((await snapshot()).player, s.player);
    });
    await check('held mouse and keyboard directions repeat and release correctly',async()=>{
      await viewport(1280,720); await fixture();
      const p=await c.evaluate(`(()=>{const r=document.querySelector('[data-dir="left"]').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()`);
      await c.send('Input.dispatchMouseEvent',{type:'mousePressed',x:p.x,y:p.y,button:'left',clickCount:1}); await delay(310);
      await c.send('Input.dispatchMouseEvent',{type:'mouseReleased',x:p.x,y:p.y,button:'left',clickCount:1}); await key('p');
      const left=(await snapshot()).player.x; assert.ok(left<=21 && left>=17);
      await click('[data-action="resume"]');
      await c.send('Input.dispatchKeyEvent',{type:'keyDown',key:'ArrowRight',code:'ArrowRight'}); await delay(310);
      await c.send('Input.dispatchKeyEvent',{type:'keyUp',key:'ArrowRight',code:'ArrowRight'}); await key('p');
      const right=(await snapshot()).player.x; assert.ok(right>=left+3 && right<=left+7);
    });
    await check('rotation preserves an unfinished line and paused time',async()=>{
      await viewport(390,844,true); await fixture(); await key(' '); await key('ArrowUp',3); await key('p');
      const before=await snapshot(); await viewport(844,390,true); await layout();
      assert.deepEqual(await snapshot(),before); await screenshot('paused-landscape');
    });
    for (const lang of Object.keys(messages)) {
      await check('complete language and compact layout ' + lang, async () => {
        await viewport(320,568,true); await navigate(lang); await click('[data-action="start"]'); if(await c.evaluate('!!document.querySelector("[data-action=newBook]")')) await click('[data-action="newBook"]'); await layout();
        const state = await c.evaluate(`({lang:document.documentElement.lang,title:document.title,back:document.querySelector('.back').href,draw:document.getElementById('draw-label').textContent,missing:[...document.querySelectorAll('[data-i18n],[data-i18n-label]')].filter(e => {const k=e.dataset.i18n||e.dataset.i18nLabel;return BooplandI18n.t(k)===k;}).length})`);
        assert.equal(state.lang,lang); assert.equal(state.title,messages[lang].title); assert.equal(state.draw,messages[lang].draw); assert.equal(state.missing,0);
        assert.equal(new URL(state.back).searchParams.get('lang'),lang);
        if (lang === 'de' || lang === 'fr') await screenshot('play-320x568-'+lang);
        await key('p');
      });
    }
    for(const lang of Object.keys(messages)){
      await check('late-page names and long hints fit both phone orientations '+lang,async()=>{
        await viewport(320,568,true); await fixture(9,undefined,lang); await layout();
        await key('p'); await viewport(568,320,true); await click('[data-action="resume"]'); await layout(); await key('p');
      });
    }
    await check('help is scrollable on a short screen with reachable return controls',async()=>{
      await viewport(568,320,true); await navigate('fr'); await click('[data-action="help"]');
      assert.equal(await c.evaluate('document.getElementById("rules").hidden'),false);
      await click('[data-action="close"]');
      assert.equal(await c.evaluate('document.getElementById("modal-title").textContent'),messages.fr.welcomeTitle);
      assert.equal(new URL(await c.evaluate('document.querySelector(".modal-back").href')).searchParams.get('lang'),'fr');
    });
    await check('language change updates text without resetting progress', async () => {
      await fixture(); await key(' '); await key('ArrowUp',2); await key('p'); const before = await snapshot();
      await c.evaluate('BooplandI18n.setLanguage("ja",false)');
      assert.equal(await c.evaluate('document.title'),messages.ja.title); assert.deepEqual(await snapshot(),before);
    });
    await check('corrupt storage falls back to a playable new book', async () => {
      const {identifier} = await c.send('Page.addScriptToEvaluateOnNewDocument',{source:`localStorage.setItem(${JSON.stringify(KEY)},'{broken')`});
      try { await navigate(); } finally { await c.send('Page.removeScriptToEvaluateOnNewDocument',{identifier}); }
      assert.equal(await c.evaluate('!!document.querySelector("[data-action=continue]")'),false);
      await click('[data-action="start"]'); if(await c.evaluate('!!document.querySelector("[data-action=newBook]")')) await click('[data-action="newBook"]'); await key(' '); await key('ArrowUp'); await key('p');
      assert.equal((await snapshot()).trail.length,1);
    });
    await check('disabled storage never prevents play', async () => {
      const { identifier } = await c.send('Page.addScriptToEvaluateOnNewDocument', { source: `Storage.prototype.getItem=function(){throw new DOMException('disabled','SecurityError')};Storage.prototype.setItem=function(){throw new DOMException('disabled','SecurityError')};` });
      try {
        await navigate(); await click('[data-action="start"]'); if(await c.evaluate('!!document.querySelector("[data-action=newBook]")')) await click('[data-action="newBook"]'); await key(' '); await key('ArrowUp');
        assert.equal(await c.evaluate('document.getElementById("draw-label").textContent'),messages['zh-CN'].drawing);
        assert.equal(await c.evaluate('document.getElementById("save-notice").textContent'),messages['zh-CN'].saveOff);
      } finally { await c.send('Page.removeScriptToEvaluateOnNewDocument',{identifier}); }
    });
    await check('local HTTP launch and language-preserving return link', async () => {
      const repo = path.resolve(ROOT,'../..');
      server = http.createServer((req,res)=>{
        const route = decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname);
        if (!['/i18n.js','/analytics.js','/game-loader.js','/loading-notes.js'].includes(route) && !route.startsWith('/assets/') && !route.startsWith('/games/ink-territory/')) {res.writeHead(404);res.end();return;}
        const file = path.resolve(repo,'.'+route);
        if (!file.startsWith(repo+path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {res.writeHead(404);res.end();return;}
        res.setHeader('Content-Type', file.endsWith('.js') ? 'text/javascript; charset=utf-8' : file.endsWith('.css') ? 'text/css; charset=utf-8' : file.endsWith('.svg')?'image/svg+xml':file.endsWith('.woff2')?'font/woff2':file.endsWith('.webp')?'image/webp':'text/html; charset=utf-8'); res.end(fs.readFileSync(file));
      });
      await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
      const url='http://127.0.0.1:'+server.address().port+'/games/ink-territory/index.html';
      await viewport(1280,720); await navigate('ja',url); await click('[data-action="start"]'); if(await c.evaluate('!!document.querySelector("[data-action=newBook]")')) await click('[data-action="newBook"]'); await layout();
      assert.equal(await c.evaluate('document.title'),messages.ja.title);
      assert.equal(new URL(await c.evaluate('document.querySelector(".back").href')).searchParams.get('lang'),'ja');
    });
    await check('no browser script errors or failed game resources',async()=>{
      report.errors=c.errors; assert.deepEqual(c.errors,[]);
    });
  } finally {
    fs.writeFileSync(path.join(OUT,'browser-results.json'),JSON.stringify(report,null,2)+'\n');
    if (c) { try { await c.send('Browser.close'); } catch {} c.socket.close(); }
    if (server) { server.closeAllConnections(); await new Promise(resolve=>server.close(resolve)); }
    await delay(250);
    if (child.exitCode === null) child.kill();
    // Only remove this test's own generated profile under the game directory.
    const target = path.resolve(profile);
    if (path.dirname(target) === path.resolve(OUT) && path.basename(target).startsWith('.browser-profile-')) {
      try { fs.rmSync(target,{recursive:true,force:true,maxRetries:5,retryDelay:150}); } catch {}
    }
    console.log(JSON.stringify({passed:report.passed,failed:report.failed,browser:report.browser}));
    if (report.failed) process.exitCode=1;
  }
}
main().catch(error=>{console.error(error);process.exitCode=1;});
