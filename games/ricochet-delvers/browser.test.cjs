'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const http = require('node:http');
const { pathToFileURL } = require('node:url');
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'C:/Users/86137/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const E = require('./engine.js');
const { simulate } = require('./simulation.cjs');
const strings = require('./strings.js');
const entry = pathToFileURL(path.join(__dirname, 'index.html')).href;
const folder = path.join(__dirname, '.verification');
const captures = process.env.SCREENSHOTS === '1';
const checkpoints = simulate(726031, { capture: true }).checkpoints;
async function screenshot(page, name) { if (captures) { fs.mkdirSync(folder, { recursive: true }); await page.screenshot({ path: path.join(folder, name + '.png') }); } }
async function inViewport(page, selector) {
  const r = await page.locator(selector).boundingBox(), size = page.viewportSize();
  assert.ok(r && r.width > 0 && r.height > 0, selector + ' visible');
  assert.ok(r.x >= -1 && r.y >= -1 && r.x + r.width <= size.width + 1 && r.y + r.height <= size.height + 1, selector + ' fits ' + JSON.stringify(r));
}
async function noPageScroll(page) {
  const result = await page.evaluate(() => ({ width: innerWidth, height: innerHeight, scrollWidth: document.documentElement.scrollWidth, scrollHeight: document.documentElement.scrollHeight }));
  assert.ok(result.scrollWidth <= result.width + 1 && result.scrollHeight <= result.height + 1, JSON.stringify(result));
}
async function observe(page) {
  const errors = [], failed = [], remote = [];
  page.on('pageerror', error => errors.push(String(error)));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  page.on('requestfailed', request => failed.push(request.url()));
  page.on('request', request => { if (/^https?:/.test(request.url()) && !/^http:\/\/127\.0\.0\.1:/.test(request.url())) remote.push(request.url()); });
  return () => { assert.deepEqual(errors, [], 'browser errors'); assert.deepEqual(failed, [], 'failed requests'); assert.deepEqual(remote, [], 'unexpected network'); };
}
const checkpointPages = new WeakSet();
async function seedCheckpoint(page, raw) {
  if (!checkpointPages.has(page)) {
    await page.addInitScript(() => {
      const pending = sessionStorage.getItem('ricochet-verification-checkpoint');
      if (pending) { localStorage.setItem('boopland-ricochet-delvers-v1', pending); sessionStorage.removeItem('ricochet-verification-checkpoint'); }
    });
    checkpointPages.add(page);
  }
  await page.evaluate(raw => sessionStorage.setItem('ricochet-verification-checkpoint', raw), raw);
  await page.reload(); await page.locator('[data-action="continue"]').click();
  assert.equal(await page.evaluate(() => window.RicochetGame.snapshot().wave), E.restore(raw).wave);
}
test('real Chromium verifies file URLs, inputs, layouts, saves and campaign UI', { timeout: 180000 }, async t => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
  try {
    for (const locale of ['zh-CN', 'de']) for (const [width, height] of [[320, 568], [568, 320], [1280, 720], [768, 1024]]) {
      await t.test(locale + ' ' + width + 'x' + height + ': welcome, live play, pause and resume', async () => {
        const context = await browser.newContext({ viewport: { width, height }, hasTouch: width < 800, deviceScaleFactor: 1 });
        const page = await context.newPage(), check = await observe(page);
        await page.goto(entry + '?lang=' + locale); await page.locator('[data-action="start"]').waitFor();
        assert.equal(await page.title(), strings[locale].title);
        assert.ok((await page.locator('.back').getAttribute('href')).includes('lang=' + locale));
        await noPageScroll(page); await inViewport(page, '.back'); await inViewport(page, '.sheet-actions');
        assert.equal(await page.locator('select').count(), 0);
        await screenshot(page, locale + '-' + width + 'x' + height + '-welcome');
        await page.locator('[data-action="start"]').click(); await page.waitForTimeout(180);
        await noPageScroll(page); for (const selector of ['#field', '#stick', '#fire-toggle', '#horn', '#bag', '.back', '.hud']) await inViewport(page, selector);
        const initial = await page.evaluate(() => window.RicochetGame.snapshot());
        if (width < 800) {
          const stick = await page.locator('#stick').boundingBox(), field = await page.locator('#field').boundingBox();
          const session = await context.newCDPSession(page);
          const x = stick.x + stick.width / 2, y = stick.y + stick.height / 2;
          await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y, id: 1 }] });
          await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + 20, y, id: 1 }, { x: field.x + field.width * .65, y: field.y + field.height * .35, id: 2 }] });
          await page.waitForTimeout(240);
          await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
          await session.detach();
        } else {
          const box = await page.locator('#field').boundingBox(); await page.mouse.move(box.x + box.width * .7, box.y + box.height * .3);
          await page.keyboard.down('KeyD'); await page.waitForTimeout(230); await page.keyboard.up('KeyD');
        }
        const moved = await page.evaluate(() => window.RicochetGame.snapshot());
        assert.ok(moved.hero.x > initial.hero.x + 10, 'movement updates actual hero'); assert.ok(moved.stats.shots > 0);
        await page.locator('#horn').click(); assert.ok(await page.evaluate(() => window.RicochetGame.snapshot().pulseClock > 0));
        await page.locator('#fire-toggle').click(); assert.equal(await page.evaluate(() => window.RicochetGame.snapshot().autoFire), false);
        await page.locator('#pause').click(); const paused = await page.evaluate(() => window.RicochetGame.snapshot().tick);
        await page.waitForTimeout(180); assert.equal(await page.evaluate(() => window.RicochetGame.snapshot().tick), paused);
        await inViewport(page, '[data-action="resume"]'); await page.locator('[data-action="save"]').click();
        await page.reload(); await page.locator('[data-action="continue"]').click();
        await page.waitForTimeout(100); assert.ok(await page.evaluate(tick => window.RicochetGame.snapshot().tick > tick, paused));
        await seedCheckpoint(page, checkpoints.battle); await page.waitForTimeout(100); await screenshot(page, locale + '-' + width + 'x' + height + '-battle');
        assert.ok(await page.evaluate(() => window.RicochetGame.snapshot().enemies.length > 0));
        await page.locator('#bag').click(); await inViewport(page, '[data-action="close"]'); await noPageScroll(page);
        assert.equal(await page.locator('.recipe').count(), 6); await page.locator('[data-action="close"]').click();
        check(); await context.close();
      });
    }
    await t.test('illustrated guide, deck and journal stay usable when the viewport changes', async () => {
      const context = await browser.newContext({ viewport: {width:390, height:844}, reducedMotion:'reduce' });
      const page = await context.newPage(), check = await observe(page);
      await page.goto(entry + '?lang=zh-CN');
      assert.ok(await page.locator('.welcome-cover').evaluate(img => img.complete && img.naturalWidth > 0));
      await page.locator('[data-action="guide"]').click();
      assert.equal(await page.locator('.instruction .emblem').count(), 5);
      await page.locator('[data-action="close"]').click();
      await page.locator('[data-action="start"]').click();
      for (const [width,height] of [[390,844],[360,640],[844,390],[1024,768],[1920,1080]]) {
        await page.setViewportSize({width,height});
        await page.waitForFunction(() => {
          const field = document.getElementById('field'), wrap = field.parentElement;
          return Math.abs(field.clientWidth - Math.min(wrap.clientWidth, wrap.clientHeight * 1.25)) < 2;
        });
        await noPageScroll(page);
        for (const selector of ['#field','.hud','#stick','#bag','#horn','#fire-toggle']) await inViewport(page, selector);
        const deck = width >= 1024 ? '.side-orb' : '.deck-token';
        await inViewport(page, deck + ':first-child');
        await inViewport(page, deck + ':last-child');
        assert.equal(await page.locator(deck + ' .orb-dot').count(), 3);
        const target = await page.locator(deck).first().boundingBox(), field = await page.locator('#field').boundingBox();
        assert.ok(target.x + target.width <= field.x || target.x >= field.x + field.width || target.y >= field.y + field.height);
        await page.locator(deck).first().click();
        assert.equal(await page.locator('.recipe .orb-dot').count(), 6);
        await page.locator('[data-action="close"]').click();
      }
      check(); await context.close();
    });
    await t.test('legal campaign checkpoints bind reward, fusion, buildings, victory and restart', async () => {
      const context = await browser.newContext({ viewport: { width: 320, height: 568 }, hasTouch: true });
      const page = await context.newPage(), check = await observe(page);
      await page.goto(entry + '?lang=de'); await seedCheckpoint(page, checkpoints.reward);
      assert.equal(await page.locator('[data-action^="reward-"]').count(), 3);
      await page.locator('[data-action="reward-0"]').click();
      const before = await page.evaluate(() => window.RicochetGame.snapshot().inventory.reduce((n, orb) => n + orb.mass, 0));
      await page.locator('[data-action="fuse-0"]').click();
      const after = await page.evaluate(() => window.RicochetGame.snapshot());
      assert.equal(after.inventory.reduce((n, orb) => n + orb.mass, 0), before); assert.ok(after.inventory.some(o => o.type === 'mist'));
      assert.equal(after.stats.fusions, 1); await inViewport(page, '[data-action="next-wave"]'); await screenshot(page, 'de-320-forge');
      await page.locator('[data-action="next-wave"]').click(); assert.equal(await page.evaluate(() => window.RicochetGame.snapshot().wave), 2);
      await seedCheckpoint(page, checkpoints.base); await page.locator('[data-action="base-garden"]').click();
      assert.equal(await page.evaluate(() => window.RicochetGame.snapshot().base.garden), 1); assert.equal(await page.evaluate(() => window.RicochetGame.snapshot().maxCastle), 215);
      await page.locator('[data-action="next-wave"]').click(); assert.equal(await page.evaluate(() => window.RicochetGame.snapshot().wave), 6);
      await page.locator('#pause').click(); await page.locator('[data-action="restart"]').click(); await page.locator('[data-action="confirm-restart"]').click();
      const restart = await page.evaluate(() => window.RicochetGame.snapshot()); assert.equal(restart.wave, 1); assert.equal(restart.stats.waves, 0); assert.equal(restart.base.garden, 0);
      await seedCheckpoint(page, checkpoints.victory); assert.equal(await page.evaluate(() => window.RicochetGame.mode), 'victory');
      assert.equal(await page.locator('#modal-title').textContent(), strings.de.victoryTitle); await noPageScroll(page); await inViewport(page, '[data-action="new-run"]'); await screenshot(page, 'de-320-victory');
      await page.locator('[data-action="new-run"]').click(); assert.equal(await page.evaluate(() => window.RicochetGame.snapshot().phase), 'battle');
      check(); await context.close();
    });
    await t.test('natural defeat and corrupted save both have working recovery', async () => {
      const context = await browser.newContext({ viewport: { width: 568, height: 320 } });
      const page = await context.newPage(), check = await observe(page); await page.goto(entry + '?lang=zh-CN');
      const s = E.createGame(29); E.startWave(s); s.autoFire = false; while (s.phase === 'battle') E.step(s);
      await seedCheckpoint(page, E.serialize(s)); assert.equal(await page.locator('#modal-title').textContent(), strings['zh-CN'].defeatTitle);
      await noPageScroll(page); await inViewport(page, '[data-action="new-run"]');
      await page.evaluate(() => sessionStorage.setItem('ricochet-verification-checkpoint', '{broken')); await page.reload();
      await page.locator('[data-action="start"]').click(); assert.equal(await page.evaluate(() => window.RicochetGame.snapshot().wave), 1);
      check(); await context.close();
    });
    await t.test('all eight locales translate title, guide, dynamic controls, orb names and back link', async () => {
      for (const locale of Object.keys(strings)) {
        const context = await browser.newContext({ viewport: { width: 1024, height: 768 } });
        const page = await context.newPage(), check = await observe(page); await page.goto(entry + '?lang=' + locale);
        assert.equal(await page.title(), strings[locale].title); assert.equal(await page.locator('#modal-title').textContent(), strings[locale].introHeading);
        await page.locator('[data-action="start"]').click(); assert.equal(await page.locator('#fire-toggle').textContent(), strings[locale].automatic);
        assert.ok((await page.locator('#deck-strip').textContent()).includes(strings[locale].ember));
        await page.locator('#help').click(); assert.equal(await page.locator('#modal-title').textContent(), strings[locale].help);
        assert.ok((await page.locator('.back').getAttribute('href')).includes('lang=' + locale)); check(); await context.close();
      }
    });
    await t.test('nested guide preserves pause state and language refresh keeps real progress', async () => {
      const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
      const page = await context.newPage(), check = await observe(page); await page.goto(entry + '?lang=zh-CN');
      await seedCheckpoint(page, checkpoints.battle); await page.locator('#pause').click();
      const before = await page.evaluate(() => window.RicochetGame.snapshot());
      await page.locator('[data-action="arsenal"]').click(); await page.locator('#help').click();
      await page.locator('[data-action="close"]').click(); assert.equal(await page.evaluate(() => window.RicochetGame.mode), 'arsenal');
      await page.locator('[data-action="close"]').click(); assert.equal(await page.evaluate(() => window.RicochetGame.mode), 'pause');
      await page.evaluate(() => window.BooplandI18n.setLanguage('de'));
      const after = await page.evaluate(() => window.RicochetGame.snapshot()); assert.deepEqual(after, before);
      assert.equal(await page.title(), strings.de.title); assert.ok(!(await page.locator('#deck-heading').textContent()).includes('{n}'));
      await page.locator('[data-action="resume"]').click(); await page.evaluate(() => window.dispatchEvent(new Event('blur')));
      assert.equal(await page.evaluate(() => window.RicochetGame.mode), 'pause'); assert.equal(await page.evaluate(() => window.RicochetGame.snapshot().paused), true);
      check(); await context.close();
    });
    await t.test('blocked browser storage reports failure while leaving play and restart usable', async () => {
      const context = await browser.newContext({ viewport: { width: 320, height: 568 } });
      await context.addInitScript(() => { Storage.prototype.getItem = () => { throw new DOMException('blocked', 'SecurityError'); }; Storage.prototype.setItem = () => { throw new DOMException('blocked', 'SecurityError'); }; });
      const page = await context.newPage(), check = await observe(page); await page.goto(entry + '?lang=de');
      await page.locator('[data-action="start"]').click(); await page.waitForTimeout(100); assert.ok(await page.evaluate(() => window.RicochetGame.snapshot().tick > 0));
      await page.locator('#pause').click(); await page.locator('[data-action="save"]').click();
      assert.equal(await page.locator('#toast').textContent(), strings.de.unavailable); await page.locator('[data-action="resume"]').click();
      check(); await context.close();
    });
    await t.test('plain static HTTP hosting under a path prefix uses only relative local resources', async () => {
      const root = path.resolve(__dirname, '../..');
      const server = http.createServer((request, response) => {
        const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
        if (pathname.endsWith('favicon.ico')) { response.writeHead(204); response.end(); return; }
        const candidate = path.resolve(root, pathname.replace(/^\/preview\//, ''));
        if (!candidate.startsWith(root + path.sep)) { response.writeHead(403); response.end(); return; }
        fs.readFile(candidate, (error, data) => {
          if (error) { response.writeHead(404); response.end(); return; }
          const mime = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' }[path.extname(candidate)] || 'application/octet-stream';
          response.writeHead(200, { 'Content-Type': mime + '; charset=utf-8' }); response.end(data);
        });
      });
      await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
      const context = await browser.newContext({ viewport: { width: 1024, height: 768 } });
      try {
        const page = await context.newPage(), check = await observe(page);
        await page.goto('http://127.0.0.1:' + server.address().port + '/preview/games/ricochet-delvers/index.html?lang=en');
        await page.locator('[data-action="start"]').click(); await page.waitForTimeout(100);
        assert.ok(await page.evaluate(() => window.RicochetGame.snapshot().tick > 0));
        assert.ok((await page.locator('.back').getAttribute('href')).endsWith('/preview/games.html?lang=en'));
        await noPageScroll(page); check();
      } finally { await context.close(); await new Promise(resolve => server.close(resolve)); }
    });
  } finally { await browser.close(); }
});
