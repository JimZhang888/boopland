'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('C:/Users/86137/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const E = require('./engine.js');
const URL = pathToFileURL(path.join(__dirname, 'index.html')).href;
const OUT = path.join(os.tmpdir(), 'sky-traffic-verification');
const EXE = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const KEY = 'boopland-sky-traffic-v1';
fs.mkdirSync(OUT, { recursive: true });

async function visibleInside(page, selectors) {
  for (const selector of selectors) {
    const el = page.locator(selector).first(); assert.ok(await el.isVisible(), selector + ' visible');
    const r = await el.boundingBox(), v = page.viewportSize();
    assert.ok(r.x >= -.5 && r.y >= -.5 && r.x + r.width <= v.width + .5 && r.y + r.height <= v.height + .5, selector + ' inside viewport: ' + JSON.stringify(r));
  }
  const dimensions = await page.evaluate(() => ({ w: document.documentElement.scrollWidth, h: document.documentElement.scrollHeight, iw: innerWidth, ih: innerHeight }));
  assert.ok(dimensions.w <= dimensions.iw && dimensions.h <= dimensions.ih, 'no document scrolling: ' + JSON.stringify(dimensions));
}
async function open(browser, lang = 'en', viewport = { width: 1280, height: 720 }, save, clock = false) {
  const context = await browser.newContext({ viewport, hasTouch: true, deviceScaleFactor: 1 });
  if (save !== undefined) await context.addInitScript(({ key, save }) => {
    if (!sessionStorage.getItem('sky-test-save-loaded')) {
      localStorage.setItem(key, save); sessionStorage.setItem('sky-test-save-loaded', '1');
    }
  }, { key: KEY, save });
  const page = await context.newPage(), errors = [], requests = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('requestfailed', r => errors.push(r.url() + ': ' + r.failure().errorText));
  page.on('request', r => requests.push(r.url()));
  if (clock) await page.clock.install();
  await page.goto(URL + '?lang=' + lang); await page.waitForFunction(() => window.SkyTrafficGame);
  return { context, page, errors, requests };
}
async function pointOnMap(page, x, y) {
  const r = await page.locator('#map').boundingBox(); return { x: r.x + x / E.W * r.width, y: r.y + y / E.H * r.height };
}
async function tapMap(page, x, y) { const p = await pointOnMap(page, x, y); await page.touchscreen.tap(p.x, p.y); }
async function touchDraw(page, worldPoints) {
  const session = await page.context().newCDPSession(page);
  for (let i = 0; i < worldPoints.length; ++i) {
    const p = await pointOnMap(page, worldPoints[i].x, worldPoints[i].y);
    await session.send('Input.dispatchTouchEvent', { type: i ? 'touchMove' : 'touchStart', touchPoints: [{ x: p.x, y: p.y, id: 1, radiusX: 2, radiusY: 2, force: 1 }] });
  }
  await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await session.detach();
}

test('real Chrome: Chinese/German tutorials and touch controls at five viewport sizes', { timeout: 120000 }, async () => {
  const browser = await chromium.launch({ executablePath: EXE, headless: true });
  try {
    for (const [width, height] of [[320, 568], [568, 320], [1280, 720], [768, 1024], [1024, 768]]) for (const lang of ['zh-CN', 'de']) {
      const { context, page, errors, requests } = await open(browser, lang, { width, height });
      assert.equal(await page.locator('html').getAttribute('lang'), lang);
      await visibleInside(page, ['.back', '#primary', '.dialog-actions a', '.dialog-head']);
      assert.ok((await page.locator('.back').getAttribute('href')).includes('lang=' + lang));
      await page.screenshot({ path: path.join(OUT, `${width}x${height}-${lang}-intro.png`) });
      await page.locator('#primary').click(); await page.locator('#pause').click();
      assert.equal(await page.evaluate(() => SkyTrafficGame.snapshot().paused), true);
      await page.locator('.flight').first().click();
      await tapMap(page, 350, 85); await tapMap(page, 340, 190);
      let state = await page.evaluate(() => SkyTrafficGame.snapshot());
      assert.equal(state.planes[0].route.length, 2, 'touch taps append real waypoints');
      await page.locator('#runway-a').click(); state = await page.evaluate(() => SkyTrafficGame.snapshot());
      assert.ok(state.planes[0].route.some(q => q.role === 'land'));
      assert.equal(state.planes[0].route.filter(q => q.role === 'manual').length, 2, 'landing preserves manually entered route');
      const p = state.planes[0];
      await touchDraw(page, [{ x: p.x, y: p.y }, { x: p.x + 40, y: p.y + 10 }, { x: p.x + 80, y: p.y + 60 }, { x: p.x + 125, y: p.y + 90 }]);
      state = await page.evaluate(() => SkyTrafficGame.snapshot());
      assert.ok(state.planes[0].route.length > 0 && state.planes[0].route.every(q => q.role === 'manual'), 'touch drawing replaces route');
      assert.ok(state.planes[0].originalRoute.some(q => q.role === 'land'), 'previous route remains visible');
      await page.locator('#speed').click(); assert.equal(await page.evaluate(() => SkyTrafficGame.snapshot().planes[0].speedMode), 1);
      await page.locator('#hold').click(); assert.equal(await page.evaluate(() => SkyTrafficGame.snapshot().planes[0].note), 'holding');
      await page.locator('#runway-a').click();
      await visibleInside(page, ['.back', '#map', '#pause', '#tempo', '#help', '#runway-a', '#runway-b', '#hold', '#clear', '#speed', '#selected', '#message']);
      await page.screenshot({ path: path.join(OUT, `${width}x${height}-${lang}-play.png`) });
      const paused = await page.evaluate(() => SkyTrafficGame.snapshot().time);
      await page.waitForTimeout(80); assert.equal(await page.evaluate(() => SkyTrafficGame.snapshot().time), paused);
      await page.locator('#pause').click(); await page.waitForTimeout(180); await page.locator('#pause').click();
      assert.ok(await page.evaluate(() => SkyTrafficGame.snapshot().time) > paused, 'resume advances actual physics');
      await page.locator('#tempo').click(); assert.equal(await page.evaluate(() => SkyTrafficGame.snapshot().rate), 2);
      const before = await page.evaluate(() => SkyTrafficGame.snapshot().planes[0].route);
      await page.reload(); await page.waitForFunction(() => window.SkyTrafficGame);
      assert.deepEqual(await page.evaluate(() => SkyTrafficGame.snapshot().planes[0].route), before, 'reload preserves route');
      assert.equal(await page.evaluate(() => SkyTrafficGame.snapshot().paused), true);
      assert.deepEqual(errors, [], 'no console/page/resource errors');
      assert.ok(requests.every(url => url.startsWith('file:')), 'no remote requests');
      await context.close();
    }
  } finally { await browser.close(); }
});

test('real Chrome: localization, help, restart and damaged-save fallback', { timeout: 60000 }, async () => {
  const browser = await chromium.launch({ executablePath: EXE, headless: true });
  try {
    for (const lang of ['en', 'ja', 'ko', 'fr', 'es', 'pt-BR']) {
      const { context, page, errors } = await open(browser, lang, { width: 320, height: 568 }, '{broken');
      assert.equal(await page.evaluate(() => SkyTrafficGame.snapshot().shift), 0);
      assert.ok(await page.locator('.save-note').isVisible());
      await visibleInside(page, ['#primary', '.back']);
      const rawKeys = await page.locator('[data-i18n]').evaluateAll(nodes => nodes.filter(n => n.textContent.startsWith('sky.')).map(n => n.textContent));
      assert.deepEqual(rawKeys, []); assert.ok(!(await page.title()).includes('undefined'));
      await page.locator('#primary').click(); await page.locator('#help').click();
      assert.equal(await page.evaluate(() => SkyTrafficGame.snapshot().paused), true);
      await page.locator('#restart').click(); await visibleInside(page, ['#primary', '#secondary', '.back']); await page.locator('#primary').click();
      assert.equal(await page.evaluate(() => SkyTrafficGame.snapshot().handled), 0);
      await page.locator('#pause').click();
      const old = await page.evaluate(() => SkyTrafficGame.snapshot().planes.map(p => p.id));
      await page.evaluate(() => BooplandI18n.setLanguage('de'));
      assert.deepEqual(await page.evaluate(() => SkyTrafficGame.snapshot().planes.map(p => p.id)), old, 'language changes do not reset flights');
      assert.equal(await page.locator('html').getAttribute('lang'), 'de');
      assert.deepEqual(errors, []); await context.close();
    }
  } finally { await browser.close(); }
});

test('real Chrome: audit ID fixtures safely reset while a valid reserved approach restores and lands', { timeout: 60000 }, async () => {
  const browser = await chromium.launch({ executablePath: EXE, headless: true });
  try {
    for (const [name, lang, viewport] of [
      ['save-type-array.json', 'zh-CN', { width: 320, height: 568 }],
      ['save-type-nested-array.json', 'de', { width: 1280, height: 720 }]
    ]) {
      const raw = fs.readFileSync(path.join(__dirname, 'fixtures', name), 'utf8');
      const { context, page, errors } = await open(browser, lang, viewport, raw);
      assert.equal(await page.evaluate(raw => SkyTraffic.deserialize(raw), raw), null, name);
      const fresh = await page.evaluate(() => SkyTrafficGame.snapshot());
      assert.equal(fresh.shift, 0); assert.equal(fresh.handled, 0); assert.equal(fresh.time, 0); assert.equal(fresh.paused, true);
      assert.ok(fresh.planes.every(p => typeof p.type === 'string' && p.type === 'swift'));
      assert.equal(await page.locator('.save-note').textContent(), await page.evaluate(() => BooplandI18n.t('sky.saveBroken')));
      await visibleInside(page, ['#primary', '.back']);
      await page.locator('#primary').click(); await page.locator('#pause').click();
      await page.locator('.flight').first().click(); await page.locator('#runway-a').click();
      const stored = await page.evaluate(key => localStorage.getItem(key), KEY);
      assert.ok(E.deserialize(stored), 'fallback writes a valid new save');
      await page.reload(); await page.waitForFunction(() => window.SkyTrafficGame);
      assert.equal(await page.locator('.save-note').textContent(), await page.evaluate(() => BooplandI18n.t('sky.saveRestored')));
      assert.ok((await page.evaluate(() => SkyTrafficGame.snapshot())).planes[0].route.some(q => q.role === 'land'));
      assert.deepEqual(errors, []); await context.close();
    }
    const valid = E.newCampaign(42); E.assignLanding(valid, valid.planes[0].id, 'A'); valid.paused = false;
    for (let i = 0; i < 600 && !valid.runways[0].owner; ++i) E.step(valid, .1);
    assert.equal(valid.runways[0].owner, 'C01'); valid.paused = true;
    const { context, page, errors } = await open(browser, 'zh-CN', { width: 1280, height: 720 }, E.serialize(valid), true);
    assert.deepEqual(await page.evaluate(() => SkyTrafficGame.snapshot()), valid, 'legal in-flight save is unchanged apart from the standard pause on restore');
    assert.equal(await page.locator('.save-note').textContent(), await page.evaluate(() => BooplandI18n.t('sky.saveRestored')));
    assert.match(await page.locator('#runway-status').textContent(), /C01/);
    await page.locator('#primary').click(); await page.locator('#tempo').click(); await page.locator('#tempo').click();
    for (let i = 0; i < 12; ++i) {
      const s = await page.evaluate(() => SkyTrafficGame.snapshot());
      assert.equal(s.status, 'playing');
      if (s.handled === 1) break;
      await page.clock.runFor(1000);
    }
    await page.locator('#pause').click();
    const landed = await page.evaluate(() => SkyTrafficGame.snapshot());
    assert.equal(landed.handled, 1); assert.equal(landed.runways[0].owner, null);
    await page.reload(); await page.waitForFunction(() => window.SkyTrafficGame);
    assert.deepEqual(await page.evaluate(() => SkyTrafficGame.snapshot()), landed, 'completed landing and remaining flights survive a real reload');
    assert.deepEqual(errors, []); await context.close();
  } finally { await browser.close(); }
});

function earnedWin() {
  const s = E.newCampaign(42); s.paused = false;
  for (let step = 0; step < 16000 && !['won', 'lost'].includes(s.status); ++step) {
    if (s.status === 'shiftComplete') { E.advance(s); s.paused = false; }
    if (!s.planes.some(p => p.phase === 'landing' || p.phase === 'takeoff' || p.phase === 'airborne' && !p.holding)) {
      const sign = E.SHIFTS[s.shift].dir === 1 ? 1 : -1;
      const a = s.planes.filter(p => p.kind === 'arrival').sort((a, b) => sign * (a.hold - b.hold))[0];
      if (a) E.assignLanding(s, a.id, s.runways[a.hold % s.runways.length].id);
      else { const p = s.planes.find(p => p.phase === 'queued'); if (p) E.takeoff(s, p.id); }
    }
    E.step(s, .5);
  }
  assert.equal(s.status, 'won'); return s;
}
test('real Chrome: earned victory, actual fuel loss and four-flight layouts fit small screens', { timeout: 60000 }, async () => {
  const win = earnedWin(), loss = E.newCampaign(42); loss.paused = false;
  while (loss.status === 'playing') E.step(loss, 10);
  assert.equal(loss.status, 'lost'); assert.ok(E.deserialize(E.serialize(loss)));
  const peak = E.deserialize(E.serialize(win)); E.restart(peak); assert.equal(peak.planes.length, 4);
  const browser = await chromium.launch({ executablePath: EXE, headless: true });
  try {
    for (const [width, height] of [[320, 568], [568, 320], [1280, 720]]) for (const [kind, state] of [['win', win], ['loss', loss], ['peak', peak]]) {
      const { context, page, errors } = await open(browser, 'de', { width, height }, E.serialize(state));
      await visibleInside(page, ['.back', '#primary', '.dialog-head']);
      if (kind === 'peak') {
        await page.locator('#primary').click(); await page.locator('#pause').click();
        await visibleInside(page, ['.flight:nth-child(1)', '.flight:nth-child(4)', '#map', '#speed', '#message']);
        assert.equal(await page.locator('.flight').count(), 4);
      }
      await page.screenshot({ path: path.join(OUT, `${width}x${height}-de-${kind}.png`) });
      assert.deepEqual(errors, []); await context.close();
    }
  } finally { await browser.close(); }
});

test('real Chrome over HTTP: UI commands complete landings and an outbound handoff', { timeout: 90000 }, async () => {
  const http = require('node:http'), root = path.resolve(__dirname, '../..');
  const server = http.createServer((req, res) => {
    const name = path.resolve(root, '.' + decodeURIComponent(new globalThis.URL(req.url, 'http://localhost').pathname));
    if (!name.startsWith(root + path.sep)) { res.writeHead(403); res.end(); return; }
    fs.readFile(name, (error, data) => {
      if (error) { res.writeHead(404); res.end(); return; }
      res.setHeader('Content-Type', { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml' }[path.extname(name)] || 'application/octet-stream');
      res.end(data);
    });
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const browser = await chromium.launch({ executablePath: EXE, headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } }), errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
    page.on('requestfailed', req => errors.push(req.url()));
    await page.clock.install();
    await page.goto(`http://127.0.0.1:${server.address().port}/games/sky-traffic/index.html?lang=zh-CN`);
    await page.waitForFunction(() => window.SkyTrafficGame);
    await page.locator('#primary').click(); await page.locator('#tempo').click(); await page.locator('#tempo').click();
    assert.equal(await page.evaluate(() => SkyTrafficGame.snapshot().rate), 4);
    async function until(predicate, label) {
      for (let n = 0; n < 60; ++n) {
        const s = await page.evaluate(() => SkyTrafficGame.snapshot());
        assert.equal(s.status, 'playing', label + ': ' + JSON.stringify(s.incident));
        if (predicate(s)) return s;
        await page.clock.runFor(1000);
      }
      assert.fail(label + ' timed out');
    }
    await page.locator('.flight').first().click(); await page.locator('#runway-a').click();
    let s = await until(s => s.handled === 1, 'first landing');
    await page.locator(`.flight[data-id="${s.planes[0].id}"]`).click(); await page.locator('#runway-a').click();
    s = await until(s => s.handled === 2 && s.wave === 2 && s.runways[0].cooldown === 0, 'second landing and next wave');
    const departure = s.planes.find(p => p.phase === 'queued'); assert.ok(departure);
    await page.locator(`.flight[data-id="${departure.id}"]`).click(); await page.locator('#runway-a').click();
    assert.equal(await page.evaluate(id => SkyTrafficGame.snapshot().planes.find(p => p.id === id).phase, departure.id), 'takeoff');
    await until(s => s.handled === 3, 'outbound handoff');
    await page.locator('#pause').click(); assert.match(await page.locator('#progress').textContent(), /3\s*\/\s*8/);
    await page.screenshot({ path: path.join(OUT, '1280x720-zh-CN-live-operations.png') });
    assert.deepEqual(errors, []);
  } finally { await browser.close(); await new Promise(resolve => server.close(resolve)); }
});
