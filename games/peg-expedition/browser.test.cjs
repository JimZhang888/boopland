'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const os = require('node:os');
const http = require('node:http');
const { pathToFileURL } = require('node:url');
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'C:/Users/86137/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const E = require('./engine.js');
const shotsDir = path.join(os.tmpdir(), 'peg-expedition-verification');
fs.mkdirSync(shotsDir, { recursive: true });
const base = pathToFileURL(path.join(__dirname, 'index.html')).href;
let browser;
test.before(async () => { browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true, args: ['--allow-file-access-from-files'] }); });
test.after(async () => { await browser.close(); });

function errorsOn(page) { const errors = []; page.on('pageerror', e => errors.push(String(e))); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); }); return errors; }
async function assertFits(page, selector) {
  const out = await page.locator(selector).evaluateAll(elements => elements.filter(el => {
    if (!el.getClientRects().length) return false;
    const r = el.getBoundingClientRect(); return r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1;
  }).map(el => ({ text: el.textContent, rect: el.getBoundingClientRect().toJSON() })));
  assert.deepEqual(out, [], `${selector} outside viewport`);
}
async function assertNoOverflow(page) {
  const out = await page.evaluate(() => ({ w: document.documentElement.scrollWidth - innerWidth, h: document.documentElement.scrollHeight - innerHeight }));
  assert.ok(out.w <= 1 && out.h <= 1, JSON.stringify(out));
}
async function snapshot(page, filename) { await page.screenshot({ path: path.join(shotsDir, filename + '.png') }); }
async function launchTouchDrag(page) {
  const box = await page.locator('#board').boundingBox(), x = box.x + box.width * .52, y = box.y + box.height * .55;
  const session = await page.context().newCDPSession(page);
  await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
  await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + box.width * .15, y: y + 12 }] });
  await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await session.detach();
}

for (const [width, height] of [[320, 568], [568, 320], [1280, 720], [768, 1024], [1024, 768]]) for (const lang of ['zh-CN', 'de']) {
  test(`file:// ${width}×${height} ${lang}: tutorial, map, aim, shot, pause and battle UI`, { timeout: 30000 }, async () => {
    const context = await browser.newContext({ viewport: { width, height }, hasTouch: width < 800 });
    const page = await context.newPage(), errors = errorsOn(page), remote = [];
    page.on('request', request => { if (/^https?:/.test(request.url())) remote.push(request.url()); });
    await page.goto(base + '?lang=' + lang); await page.waitForSelector('#dialog-actions button');
    assert.equal(await page.getAttribute('html', 'lang'), lang);
    await assertFits(page, '#dialog-actions button,#dialog-actions a,#dialog-title'); await assertNoOverflow(page);
    assert.ok(await page.locator('.dialog-body').evaluate(el => el.scrollHeight >= el.clientHeight));
    await snapshot(page, `${width}-${height}-${lang}-intro`);
    await page.locator('#dialog-actions button').first().click();
    await assertFits(page, '#board,.topbar a,.tools button,[data-route]'); await assertNoOverflow(page); await snapshot(page, `${width}-${height}-${lang}-map`);
    assert.ok((await page.locator('.back').getAttribute('href')).includes('lang=' + lang));
    await page.locator('[data-route="0"]').click();
    await assertFits(page, '#board,#fire,#aim,[data-hand-index],.topbar a'); await assertNoOverflow(page);
    const before = await page.locator('#aim').inputValue();
    if (width < 800) await launchTouchDrag(page);
    else { const b = await page.locator('#board').boundingBox(); await page.mouse.move(b.x + b.width * .5, b.y + b.height * .5); await page.mouse.down(); await page.mouse.move(b.x + b.width * .72, b.y + b.height * .7, { steps: 8 }); await page.mouse.up(); }
    assert.notEqual(await page.locator('#aim').inputValue(), before);
    await page.locator('[data-hand-index="1"]').click();
    const chosen = await page.evaluate(() => { const s = PegGame.snapshot(); return PegExpedition.orbFor(s, s.hand[1]).type; });
    await snapshot(page, `${width}-${height}-${lang}-battle`);
    await page.locator('#fire').click();
    assert.equal(await page.evaluate(() => PegGame.snapshot().stats.shots), 1);
    assert.equal(await page.evaluate(() => PegGame.snapshot().shot?.orb.type), chosen);
    await page.locator('#pause').click();
    const paused = await page.evaluate(() => JSON.stringify(PegGame.snapshot()));
    await page.waitForTimeout(250); assert.equal(await page.evaluate(() => JSON.stringify(PegGame.snapshot())), paused);
    await assertFits(page, '#dialog-actions button,#dialog-actions a');
    await page.locator('#dialog-actions button').first().click();
    await page.waitForFunction(() => !['shot', 'enemy'].includes(PegGame.snapshot().phase), null, { timeout: 15000 });
    await assertFits(page, '#fire,#aim,[data-hand-index],[data-reward],.topbar a'); await assertNoOverflow(page);
    const state = await page.evaluate(() => PegGame.snapshot());
    assert.equal(state.stats.shots, 1); assert.ok(state.last && state.last.hits >= 0); assert.ok((await page.locator('#hp').textContent()).includes(String(state.hp)));
    assert.ok((await page.locator('#shot-live').textContent()).includes(String(state.last.damage)));
    await assertFits(page, '#enemy-hud');
    await snapshot(page, `${width}-${height}-${lang}-after-shot`);
    assert.deepEqual(errors, []); assert.deepEqual(remote, []); await context.close();
  });
}

test('all fourteen dictionaries cover every key, titles, tutorial and item descriptions', async () => {
  const context = await browser.newContext(); const page = await context.newPage(); const errors = errorsOn(page);
  await page.goto(base + '?lang=en');
  const dictionaries = await page.evaluate(() => PegLocales), keys = Object.keys(dictionaries.en);
  for (const [lang, dict] of Object.entries(dictionaries)) {
    assert.deepEqual(Object.keys(dict).sort(), keys.slice().sort());
    for (const key of keys) assert.ok(typeof dict[key] === 'string' && dict[key].length > 0, lang + ':' + key);
    if (['en', 'fr', 'de', 'es', 'pt-BR', 'vi', 'tr', 'id', 'ru', 'it'].includes(lang)) assert.ok(!/[\u3400-\u9fff]/.test(JSON.stringify(dict)), lang + ' must not contain untranslated Chinese');
    await page.evaluate(lang => BooplandI18n.setLanguage(lang), lang); assert.ok((await page.title()).includes(dict.title));
    assert.equal(await page.locator('#dialog-actions button').first().textContent(), dict.start);
  }
  assert.deepEqual(errors, []); await context.close();
});

test('mid-flight reload, invalid save recovery, inventory, restart and language preserve state', { timeout: 30000 }, async () => {
  const context = await browser.newContext({ viewport: { width: 320, height: 568 } }); const page = await context.newPage(), errors = errorsOn(page);
  await page.goto(base + '?lang=de'); await page.locator('#dialog-actions button').first().click(); await page.locator('[data-route="0"]').click(); await page.locator('#fire').click();
  await page.waitForTimeout(200); await page.locator('#pause').click(); const paused = await page.evaluate(() => PegGame.snapshot());
  await page.reload(); assert.deepEqual(await page.evaluate(() => PegGame.snapshot()), paused); await page.locator('#dialog-actions button').first().click();
  await page.waitForFunction(() => PegGame.snapshot().phase !== 'shot' && PegGame.snapshot().phase !== 'enemy', null, { timeout: 15000 });
  await page.locator('#inventory').click(); await assertFits(page, '#dialog-actions button,#dialog-actions a'); assert.ok(await page.locator('.inventory-item').count() >= 3); await page.locator('#dialog-actions button').first().click();
  const before = await page.evaluate(() => JSON.stringify(PegGame.snapshot())); await page.evaluate(() => BooplandI18n.setLanguage('ja')); assert.equal(await page.evaluate(() => JSON.stringify(PegGame.snapshot())), before);
  assert.ok((await page.locator('.back').getAttribute('href')).includes('lang=ja'));
  await page.locator('#pause').click(); await page.locator('#dialog-actions button').nth(1).click(); await page.locator('#dialog-actions button').first().click();
  const restarted = await page.evaluate(() => PegGame.snapshot()); assert.equal(restarted.seed, paused.seed); assert.equal(restarted.phase, 'map'); assert.equal(restarted.stats.shots, 0);
  await context.addInitScript(() => localStorage.setItem('boopland-peg-expedition-v1', '{broken')); await page.reload(); assert.ok(await page.locator('.notice').isVisible()); assert.equal(await page.evaluate(() => PegGame.snapshot().phase), 'map');
  assert.deepEqual(errors, []); await context.close();
});

test('storage denied still starts, runs and reports non-persistence', async () => {
  const context = await browser.newContext(); await context.addInitScript(() => Object.defineProperty(window, 'localStorage', { get() { throw new Error('Storage denied'); } }));
  const page = await context.newPage(), errors = errorsOn(page); await page.goto(base + '?lang=fr'); await page.locator('#dialog-actions button').first().click();
  assert.ok((await page.locator('#save-status').textContent()).includes('indisponible')); await page.locator('[data-route="0"]').click(); await page.locator('#fire').click(); assert.equal(await page.evaluate(() => PegGame.snapshot().stats.shots), 1);
  assert.deepEqual(errors, []); await context.close();
});

let fixtureCache;
function settle(s) { for (let i = 0; i < 1500 && ['shot', 'enemy'].includes(s.phase); i++) E.advance(s, E.DT); }
function shotPlan(s, worst = false) {
  let best;
  for (let hand = 0; hand < s.hand.length; hand++) for (let i = 0; i <= 20; i++) {
    const angle = -1.1 + i * 2.2 / 20, p = E.clone(s); E.launch(p, angle, hand); settle(p);
    const score = s.enemies.reduce((sum, e, index) => sum + e.hp - p.enemies[index].hp, 0) + (p.hp - s.hp) * 3 + (p.phase === 'reward' ? 50 : 0) - (p.phase === 'lost' ? 10000 : 0);
    if (!best || (worst ? score < best.score : score > best.score)) best = { hand, angle, score };
  }
  return best;
}
function phaseFixtures() {
  if (fixtureCache) return fixtureCache;
  const out = {}, s = E.newRun('browser-full-journey');
  for (let step = 0; step < 500 && !['won', 'lost'].includes(s.phase); step++) {
    if (s.phase === 'map') {
      if (s.node === 2 && !out.rest) { const camp = E.clone(s); E.chooseRoute(camp, 0); out.rest = camp; }
      E.chooseRoute(s, s.node === 2 && !out.shop ? 1 : 0);
    } else if (s.phase === 'combat') { const move = shotPlan(s); E.launch(s, move.angle, move.hand); settle(s); }
    else if (s.phase === 'reward') {
      if (!out.reward) out.reward = E.clone(s);
      const upgrade = s.rewards.findIndex(r => r.kind === 'upgrade'), relic = s.rewards.findIndex(r => r.kind === 'relic'), heal = s.rewards.findIndex(r => r.kind === 'heal'), target = s.deck.find(o => o.level < 3);
      if (upgrade >= 0 && target) E.takeReward(s, upgrade, target.id); else if (relic >= 0) E.takeReward(s, relic); else if (heal >= 0) E.takeReward(s, heal); else E.takeReward(s, 1);
    } else if (s.phase === 'shop') { if (!out.shop) out.shop = E.clone(s); E.leaveShop(s); }
    else if (s.phase === 'rest') E.rest(s, 0);
    else if (s.phase === 'event') { if (!out.event) out.event = E.clone(s); E.eventChoice(s, s.hp > 60 ? 1 : 0); }
  }
  assert.equal(s.phase, 'won'); out.won = E.clone(s);
  const lost = E.newRun('ui-loss'); E.chooseRoute(lost, 1);
  for (let i = 0; i < 100 && lost.phase === 'combat'; i++) { const move = shotPlan(lost, true); E.launch(lost, move.angle, move.hand); settle(lost); }
  assert.equal(lost.phase, 'lost'); out.lost = lost;
  for (const item of Object.values(out)) assert.ok(E.restore(E.serialize(item)), 'UI fixtures come from valid, real played states');
  fixtureCache = out; return out;
}

test('shop, camp, ruins, rewards and upgrade dialog are reachable on small screens', { timeout: 30000 }, async () => {
  const fixtures = phaseFixtures();
  for (const [width, height] of [[320, 568], [568, 320]]) for (const lang of ['zh-CN', 'de']) {
    for (const [phase, state] of Object.entries(fixtures).filter(([phase]) => !['won', 'lost'].includes(phase))) {
      const context = await browser.newContext({ viewport: { width, height } });
      await context.addInitScript(raw => localStorage.setItem('boopland-peg-expedition-v1', raw), E.serialize(state));
      const page = await context.newPage(), errors = errorsOn(page);
      await page.goto(base + '?lang=' + lang); await page.locator('#dialog-actions button').first().click();
      if (phase === 'lost') { await assertFits(page, '#dialog-actions button,#dialog-actions a'); await context.close(); continue; }
      await assertFits(page, '#panel button,.topbar a'); await assertNoOverflow(page); await snapshot(page, `${width}-${height}-${lang}-${phase}`);
      const clipping = await page.locator('#panel button').evaluateAll(nodes => nodes.filter(el => { const r = el.getBoundingClientRect(), p = el.closest('#panel').getBoundingClientRect(); return r.top < p.top - 1 || r.bottom > p.bottom + 1; }).map(el => el.textContent));
      assert.deepEqual(clipping, [], 'actions must not need panel scrolling');
      if (phase === 'rest') { await page.locator('#panel .choice').nth(1).click(); await assertFits(page, '#dialog-actions button,#dialog-actions a'); await page.locator('[data-orb-id]:not(:disabled)').first().click(); assert.equal(await page.evaluate(() => PegGame.snapshot().phase), 'map'); }
      if (phase === 'shop') { await page.locator('[data-buy="upgrade"]').click(); await page.locator('[data-orb-id]:not(:disabled)').first().click(); assert.equal(await page.evaluate(() => PegGame.snapshot().gold), state.gold - 30); await page.locator('#leave-shop').click(); assert.equal(await page.evaluate(() => PegGame.snapshot().phase), 'map'); }
      if (phase === 'event') { await page.locator('#panel .choice').first().click(); assert.equal(await page.evaluate(() => PegGame.snapshot().gold), state.gold + 30); }
      if (phase === 'reward') { await page.locator('[data-reward="0"]').click(); await page.locator('[data-orb-id]:not(:disabled)').first().click(); assert.equal(await page.evaluate(() => PegGame.snapshot().node), 1); }
      assert.deepEqual(errors, []); await context.close();
    }
  }
});

test('victory and defeat screens from genuinely played runs fit all required viewports', { timeout: 30000 }, async () => {
  const fixtures = phaseFixtures();
  for (const viewport of [{ width: 320, height: 568 }, { width: 568, height: 320 }, { width: 1280, height: 720 }]) for (const lang of ['zh-CN', 'de']) for (const phase of ['won', 'lost']) {
    const context = await browser.newContext({ viewport }); await context.addInitScript(raw => localStorage.setItem('boopland-peg-expedition-v1', raw), E.serialize(fixtures[phase]));
    const page = await context.newPage(), errors = errorsOn(page); await page.goto(base + '?lang=' + lang); await page.locator('#dialog-actions button').first().click();
    assert.equal(await page.evaluate(() => PegGame.snapshot().phase), phase); await assertFits(page, '#dialog-actions button,#dialog-actions a,#dialog-title'); await assertNoOverflow(page);
    await snapshot(page, `${viewport.width}-${viewport.height}-${lang}-${phase}`);
    await page.locator('#dialog-actions button').nth(1).click(); assert.equal(await page.evaluate(() => PegGame.snapshot().phase), 'map'); assert.equal(await page.evaluate(() => PegGame.snapshot().stats.nodes), 0);
    assert.deepEqual(errors, []); await context.close();
  }
});

test('item details preview, cancel and take bind to real purchases and rewards', async () => {
  for (const phase of ['shop', 'reward']) {
    const state = phaseFixtures()[phase], context = await browser.newContext({ viewport: { width: 320, height: 568 } });
    await context.addInitScript(raw => localStorage.setItem('boopland-peg-expedition-v1', raw), E.serialize(state)); const page = await context.newPage(), errors = errorsOn(page);
    await page.goto(base + '?lang=de'); await page.locator('#dialog-actions button').first().click();
    const selector = phase === 'shop' ? '[data-buy="recruit"]' : '[data-reward="1"]'; const before = await page.evaluate(() => PegGame.snapshot());
    await page.locator(selector).click(); await assertFits(page, '#dialog-actions button,#dialog-actions a'); assert.ok((await page.locator('#dialog-body').textContent()).length > 20);
    await page.locator('#dialog-actions button').nth(1).click(); assert.deepEqual(await page.evaluate(() => PegGame.snapshot()), before);
    await page.locator(selector).click(); await page.locator('#dialog-actions button').first().click(); const after = await page.evaluate(() => PegGame.snapshot()); assert.equal(after.deck.length, before.deck.length + 1);
    if (phase === 'shop') assert.equal(after.gold, before.gold - 35); else assert.equal(after.node, before.node + 1);
    assert.deepEqual(errors, []); await context.close();
  }
});

test('keyboard firing and orientation changes keep live state and accessible controls', async () => {
  const context = await browser.newContext({ viewport: { width: 320, height: 568 } }); const page = await context.newPage(), errors = errorsOn(page);
  await page.goto(base + '?lang=de'); await page.locator('#dialog-actions button').first().click(); await page.locator('[data-route="0"]').click();
  const oldAngle = await page.locator('#aim').inputValue(); await page.locator('#aim').focus(); await page.keyboard.press('ArrowRight'); assert.notEqual(await page.locator('#aim').inputValue(), oldAngle);
  await page.keyboard.press('Space'); assert.equal(await page.evaluate(() => PegGame.snapshot().stats.shots), 1); await page.locator('#pause').click();
  const state = await page.evaluate(() => PegGame.snapshot()); await page.setViewportSize({ width: 568, height: 320 }); await page.waitForTimeout(80); assert.deepEqual(await page.evaluate(() => PegGame.snapshot()), state);
  await assertFits(page, '#dialog-actions button,#dialog-actions a'); await page.locator('#dialog-actions button').first().click(); await assertFits(page, '#fire,.topbar a,#enemy-hud'); assert.deepEqual(errors, []); await context.close();
});

test('HTTP static serving, cover, and returning to lobby keep language', async () => {
  const root = path.resolve(__dirname, '../..');
  const server = http.createServer((req, res) => {
    const relative = decodeURIComponent(new URL(req.url, 'http://localhost').pathname).replace(/^\/+/, ''); const target = path.resolve(root, relative);
    if (relative === 'favicon.ico') { res.writeHead(204).end(); return; }
    if (!target.startsWith(root + path.sep)) { res.writeHead(403).end(); return; }
    const type = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' }[path.extname(target)] || 'application/octet-stream';
    fs.readFile(target, (err, data) => { if (err) res.writeHead(404).end(); else { res.setHeader('Content-Type', type); res.end(data); } });
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const context = await browser.newContext({ viewport: { width: 660, height: 400 } }); const page = await context.newPage(), errors = errorsOn(page);
  try {
    const url = `http://127.0.0.1:${server.address().port}`;
    await page.goto(url + '/games/peg-expedition/cover.svg'); await snapshot(page, 'cover');
    await page.goto(url + '/games/peg-expedition/index.html?lang=es'); await page.locator('#dialog-actions button').first().click(); assert.deepEqual(errors, []); await page.locator('.back').click();
    assert.ok(page.url().includes('/games.html?lang=es'));
  } finally { await context.close(); await new Promise(resolve => server.close(resolve)); }
});
