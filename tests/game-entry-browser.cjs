// Optional local browser regression tests. No network or existing user profile.
'use strict';
const { chromium } = require(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const repo = path.resolve(__dirname, '..');
const origin = 'http://127.0.0.1';
const sample = '/games/twin-cut/';
const card = '.game-card[href*="/twin-cut/"]';
const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml',
  '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2'
};

async function fixture(browser, run) {
  const context = await browser.newContext({
    hasTouch: true, isMobile: true, locale: 'zh-CN', reducedMotion: 'reduce',
    viewport: { width: 390, height: 844 }
  });
  const page = await context.newPage();
  page.setDefaultTimeout(6500);
  const errors = [];
  context.on('weberror', event => errors.push(event.error().message));
  await context.route('**/*', route => {
    const url = new URL(route.request().url());
    const file = path.resolve(repo, '.' + decodeURIComponent(url.pathname));
    if (url.origin !== origin || !file.startsWith(repo + path.sep) ||
        !fs.statSync(file, { throwIfNoEntry: false })?.isFile()) {
      return route.fulfill({ status: 404, body: '' });
    }
    return route.fulfill({ path: file, contentType: types[path.extname(file)] || 'application/octet-stream' });
  });
  try {
    await run(page);
    assert.deepEqual(errors, []);
  } finally {
    await context.close();
  }
}

async function retry(page) {
  let fail = true;
  await page.route(url => url.pathname === sample + 'style.css', route =>
    fail ? route.fulfill({ status: 503, body: '' }) : route.fallback());
  await page.goto(origin + sample + 'index.html?lang=zh-CN');
  const loading = page.locator('#boopland-loader');
  await loading.locator('button').waitFor();
  assert.equal(await loading.locator('[role=status]').innerText(), '加载失败');
  assert.equal(await loading.locator('a').getAttribute('href'), origin + '/games.html?lang=zh-CN');
  fail = false;
  await loading.locator('button').tap();
  await loading.waitFor({ state: 'detached' });
  await page.locator('#help').tap();
  await page.locator('dialog[open] .x').tap();
  assert.equal(await page.locator('dialog[open]').count(), 0);
}

async function essentialArtwork(page) {
  let release;
  const hold = new Promise(resolve => { release = resolve; });
  await page.route(url => url.pathname.endsWith('/three-second-club/play.webp'), async route => {
    await hold;
    await route.fallback();
  });
  try {
    await page.goto(origin + '/games/three-second-club/index.html?lang=zh-CN', { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => {
      const bar = document.querySelector('#boopland-loader')?.shadowRoot.querySelector('[role=progressbar]');
      const progress = Number(bar?.getAttribute('aria-valuenow'));
      return progress > 85 && progress < 100;
    });
    assert.equal(await page.locator('#start').isVisible(), false);
  } finally { release(); }
  await page.locator('#boopland-loader').waitFor({ state: 'detached' });
  await page.locator('#start').waitFor();
}

async function routeArtwork(page) {
  let fail = true;
  const requests = new Set();
  page.on('request', req => requests.add(path.basename(new URL(req.url()).pathname)));
  await page.route(url => url.pathname.endsWith('/woodland-shutter/owl-act.webp'), route =>
    fail ? route.fulfill({ status: 503, body: '' }) : route.fallback());
  await openGame(page, 'woodland-shutter');
  assert.ok(requests.has('robin-act.webp') && !requests.has('owl-act.webp'));
  const route = page.locator('#route');
  const first = await route.innerText();
  await route.tap();
  await page.locator('[data-route="8"]').tap();
  const travel = page.locator('#dialog-body .primary').last();
  await travel.tap();
  await page.getByText('加载失败，点此重试').waitFor();
  assert.equal(await route.innerText(), first);
  fail = false;
  await travel.tap();
  await page.locator('#dialog').waitFor({ state: 'hidden' });
  assert.notEqual(await route.innerText(), first);
  await page.reload();
  await page.waitForFunction(() => !window.BooplandLoader);
  assert.notEqual(await route.innerText(), first);
}

async function restoredArtwork(page) {
  const variants = new Set();
  page.on('request', req => {
    const name = path.basename(new URL(req.url()).pathname);
    if (/^(star|arch)\d+\.webp$/.test(name)) variants.add(name);
  });
  await openGame(page, 'pocket-aquarium');
  assert.equal(variants.size, 0);
  await page.evaluate(() => {
    const save = Reef.fresh();
    save.stage = 1;
    save.fish.push(6);
    save.seen.push(6);
    localStorage.setItem('boopland-pocket-aquarium-1', JSON.stringify(save));
  });
  await page.reload();
  await page.waitForFunction(() => !window.BooplandLoader);
  assert.deepEqual([...variants].sort(), ['arch1.webp', 'star0.webp']);
  assert.match(await page.locator('#count').innerText(), /4\/11/);
}

async function aquariumPurchases(page) {
  const requests = new Set();
  page.on('request', req => requests.add(path.basename(new URL(req.url()).pathname)));
  let fail = true;
  await page.route(url => url.pathname.endsWith('/pocket-aquarium/assets/sun.webp'), route =>
    fail ? route.fulfill({ status: 503, body: '' }) : route.fallback());
  await openGame(page, 'pocket-aquarium');
  for (const name of ['sun', 'puff', 'moon', 'ship', 'veil', 'hall']) assert.ok(!requests.has(name + '.webp'), name);
  const tap = key => page.locator('[data-do="' + key + '"]:visible').first().tap();
  const save = () => page.evaluate(() => JSON.parse(localStorage.getItem('boopland-pocket-aquarium-1')));
  await tap('fish');
  await tap('entry:2');
  await tap('buy:2');
  await page.getByText('图片加载失败，请重试').waitFor();
  assert.equal((await save())?.cash ?? 140, 140);
  fail = false;
  // Two attempts before the same image decodes must not spend twice.
  await page.locator('[data-do="buy:2"]').evaluate(button => {
    button.click();
    button.click();
  });
  await page.waitForFunction(() => document.querySelector('#count').textContent.includes('4/6'));
  assert.deepEqual((await save()).fish, [0, 0, 1, 2]);
  assert.equal((await save()).cash, 76);
  await page.reload();
  await page.waitForFunction(() => !window.BooplandLoader);
  assert.match(await page.locator('#count').innerText(), /4\/6/);

  // Closing a menu while the next building is in flight must cancel the purchase.
  await page.evaluate(() => localStorage.setItem('boopland-pocket-aquarium-1',
    JSON.stringify({ ...Reef.fresh(), cash: 1500, visits: 250, day: 8 })));
  await page.reload();
  await page.waitForFunction(() => !window.BooplandLoader);
  let release;
  const hold = new Promise(resolve => { release = resolve; });
  await page.route(url => url.pathname.endsWith('/arch1.webp'), async route => {
    await hold;
    await route.fallback();
  });
  await tap('build');
  const requested = page.waitForRequest(req => req.url().includes('arch1.webp'));
  const finished = page.waitForResponse(res => res.url().includes('arch1.webp'));
  try {
    await tap('expand');
    await requested;
    await tap('close');
  } finally { release(); }
  await finished;
  await tap('build');
  assert.equal((await save()).stage, 0);
  await tap('expand');
  await page.locator('dialog').waitFor({state:'hidden'});
  assert.equal((await save()).stage, 1);
  await tap('build');
  await tap('expand');
  await page.locator('dialog').waitFor({state:'hidden'});
  assert.equal((await save()).stage, 2);
  assert.ok((await save()).fish.includes(5));
}

async function wardrobeBackdrops(page) {
  const requested = [];
  let fail = false;
  await page.route(url => url.pathname.includes('/wear/backdrop-'), route => {
    requested.push(path.basename(new URL(route.request().url()).pathname));
    return fail ? route.fulfill({ status: 503, body: '' }) : route.fallback();
  });
  await openGame(page, 'paper-wardrobe');
  assert.deepEqual(requested, []);
  const stage = page.locator('#stage');
  const atBookshop = () => stage.evaluate(e => e.style.backgroundImage.includes(WardrobeSceneArt.bookshop));
  assert.ok(await atBookshop());
  fail = true;
  await page.locator('#following').tap();
  await page.locator('#stage[aria-invalid]').waitFor();
  assert.ok(await atBookshop());
  fail = false;
  await page.locator('#previous').tap();
  await page.locator('#following').tap();
  const loaded = () => page.waitForFunction(() => WardrobeSceneArt.meadow &&
    document.querySelector('#stage').style.backgroundImage.includes(WardrobeSceneArt.meadow));
  await loaded();
  assert.ok(!await atBookshop());
  await page.reload();
  await loaded();
  assert.ok(requested.length >= 2 && requested.every(name => name === 'backdrop-meadow.js'));
}

async function searchReturn(page) {
  let release;
  const hold = new Promise(resolve => { release = resolve; });
  await page.route(url => url.pathname.endsWith('/descriptions-en.js'), async route => {
    await hold;
    await route.fallback();
  });
  try {
    await page.goto(origin + '/games.html?lang=zh-CN');
    await page.locator('#search').fill('一剪两张脸');
    await page.locator(card).tap();
    const play = page.locator('.game-player[open] iframe:not([aria-hidden])');
    await play.waitFor();
    const frame = await (await play.elementHandle()).contentFrame();
    const requested = page.waitForRequest(req => req.url().includes('/descriptions-en.js'));
    await page.evaluate(() => window.BooplandI18n.setLanguage('en'));
    await frame.locator('a[href*="games.html"]:visible').first().tap();
    await page.locator('.game-player[open]').waitFor({ state: 'hidden' });
    await requested;
    const initial = await page.locator(card).elementHandle();
    await page.waitForFunction(node => node === document.activeElement, initial);
    release();
    await page.waitForFunction(node => !node.isConnected, initial);
    assert.equal(await page.locator('#search').inputValue(), '一剪两张脸');
    assert.equal(new URL(page.url()).searchParams.get('lang'), 'en');
    assert.ok(await page.locator(card).evaluate(node => document.activeElement === node));
  } finally {
    release();
  }
}

async function quickSwipe(page) {
  const cdp = await page.context().newCDPSession(page);
  for (const [game, area] of [['twin-cut', '#canvas'], ['fog-lens', '#stage'], ['river-ribbon', '#board']]) {
    await page.goto(origin + '/games/' + game + '/index.html?lang=zh-CN');
    await page.waitForFunction(() => !window.BooplandLoader);
    await page.evaluate(async () => {
      await document.fonts.ready;
      await new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)));
    });
    const board = await page.locator(area).boundingBox();
    const button = await page.locator('#help').boundingBox();
    await page.evaluate(() => {
      window.helpOpens = 0;
      document.getElementById('help').addEventListener('click', () => window.helpOpens++);
    });
    for (const fraction of [.34, .47, .62, null]) {
      await cdp.send('Input.dispatchTouchEvent', {
        type: fraction === null ? 'touchEnd' : fraction === .34 ? 'touchStart' : 'touchMove',
        touchPoints: fraction === null ? [] : [{
          x: board.x + board.width * fraction, y: board.y + board.height * .43
        }]
      });
    }
    // Catch a real tap while the browser would otherwise still be flinging.
    await page.waitForTimeout(70);
    await page.touchscreen.tap(button.x + button.width / 2, button.y + button.height / 2);
    await page.waitForFunction(() => window.helpOpens).catch(() => {
      assert.fail(game + ' failed to receive the first tap after a swipe');
    });
    await page.locator('dialog[open]').first().waitFor();
    assert.equal(await page.evaluate(() => window.helpOpens), 1, game);
  }
  await cdp.detach();
}

async function openGame(page, game) {
  await page.goto(origin + '/games/' + game + '/index.html?lang=zh-CN');
  await page.waitForFunction(() => !window.BooplandLoader);
}

async function menuKeys(page) {
  await openGame(page, 'honey-heist');
  await page.locator('#help').focus();
  await page.keyboard.press('Space');
  await page.locator('dialog[open] #done').waitFor();
  await page.keyboard.press('Escape');
  await page.locator('dialog[open]').waitFor({ state: 'hidden' });
  assert.equal(await page.evaluate(() => document.activeElement.id), 'help');

  await openGame(page, 'buckle-up');
  // A native dialog must survive the very key that opened it.
  await page.keyboard.down('Escape');
  await page.keyboard.down('Escape');
  await page.keyboard.up('Escape');
  await page.locator('#modal[open]').waitFor();
  await page.keyboard.down('Escape');
  await page.keyboard.down('Escape');
  await page.keyboard.up('Escape');
  await page.locator('#modal[open]').waitFor({ state: 'hidden' });
}

async function secondaryAction(page) {
  await openGame(page, 'bread-brake');
  await page.locator('#go').tap();
  const guide = page.locator('#act2');
  const initial = await guide.innerText();
  await guide.focus();
  await page.keyboard.down('Space');
  await page.keyboard.down('Space');
  assert.notEqual(await guide.innerText(), initial);
  // Release the same action even if Tab moved focus in the meantime.
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.up('Space');
  assert.equal(await page.locator('#actions .held').count(), 0);
  await guide.focus();
  await page.keyboard.press('Enter');
  assert.equal(await guide.innerText(), initial);
}

async function interruptedTouch(page) {
  await openGame(page, 'lion-poles');
  await page.locator('#go').tap();
  const action = page.locator('#act');
  const rect = await action.boundingBox();
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Input.dispatchTouchEvent', {
    type: 'touchStart', touchPoints: [{ x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 }]
  });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] });
  await cdp.detach();
  await page.locator('#shade:visible').waitFor();
  assert.equal(await page.locator('#actions .held').count(), 0);
  await page.locator('#options button').first().tap();
  await page.locator('#shade').waitFor({ state: 'hidden' });
  await action.tap();
}

// Reproduce a busy frame between the release and the browser's click.
async function busyRelease(page, ms) {
  await page.evaluate(delay => {
    window.addEventListener('pointerup', () => {
      const until = performance.now() + delay;
      while (performance.now() < until) { /* delayed compatibility click */ }
    }, { once: true });
  }, ms);
}

async function oneMove(page) {
  await openGame(page, 'candle-night');
  const first = page.locator('#road .cell.active');
  const tile = await first.boundingBox();
  const x = tile.x + tile.width / 2;
  await busyRelease(page, 180);
  await page.mouse.move(x, tile.y + tile.height * 0.81);
  await page.mouse.down();
  await page.mouse.move(x, tile.y + tile.height * 0.19, { steps: 4 });
  await page.mouse.up();
  assert.equal(await first.getAttribute('data-p'), '0');
  await page.locator('#road [data-p="1"]').click();
  assert.equal(await first.getAttribute('data-p'), '1');

  await openGame(page, 'scent-trail');
  await busyRelease(page, 465);
  await page.locator('#stage [data-choice="0"]').first().tap();
  const go = page.locator('#buttons [data-choice="go"]');
  assert.match(await go.innerText(), /加香/);
  await page.locator('#stage [data-choice="0"]').first().tap();
  assert.doesNotMatch(await go.innerText(), /加香/);
}

async function busyToolbar(page) {
  await openGame(page, 'echo-avenue');
  await busyRelease(page, 115);
  const command = action => page.locator('#tools [data-action="' + action + '"]');
  await command('go').tap();
  await command('pause').tap();
  await command('resume').waitFor();
}

async function switchWindow(page) {
  await openGame(page, 'night-rail-guard');
  const context = page.context();
  const second = await context.newPage();
  await page.bringToFront();
  const cdp = await context.newCDPSession(page);
  await cdp.send('Emulation.setFocusEmulationEnabled', { enabled: false });
  await page.bringToFront();
  await page.locator('#go').tap();
  const label = () => page.locator('#go').innerText();
  assert.equal(await label(), '暂停');
  await second.bringToFront();
  await page.waitForFunction(() => !document.hasFocus() && !document.hidden, null, { polling: 40 });
  assert.equal(await label(), '继续');
  await page.bringToFront();
  await page.waitForFunction(() => document.hasFocus());
  assert.equal(await label(), '继续');
  await page.locator('#go').tap();
  assert.equal(await label(), '暂停');
  await cdp.detach();
  await second.close();
}

async function boardReview(page) {
  // Try a branch with both sides without touching the saved game.
  await openGame(page, 'xiangqi');
  await page.locator('#record').click();
  await page.locator('[data-review]').click();
  const grid = page.locator('.review-grid');
  const output = page.locator('.review-sheet output');
  const save = () => page.evaluate(() => localStorage.getItem('boopland-xiangqi-v1'));
  const original = await save();
  assert.ok(original);
  assert.equal(await grid.locator('button[tabindex="0"]').count(), 1);
  const start = await output.textContent();
  for (const square of [54, 27]) {
    await grid.locator('[data-index="' + square + '"]').focus();
    await page.keyboard.press('Enter');
    await page.keyboard.press(square === 54 ? 'ArrowUp' : 'ArrowDown');
    await page.keyboard.press('Space');
  }
  assert.match(await output.textContent(), /\+2/);
  await page.keyboard.press('Tab');
  assert.ok(await page.locator('.review-sheet input').evaluate(el => el === document.activeElement));
  await page.locator('.review-controls button').nth(1).click();
  assert.equal(await output.textContent(), start);
  await page.keyboard.press('Escape');
  await page.locator('.review-sheet[open]').waitFor({ state: 'hidden' });
  assert.equal(await save(), original);
}

async function twoPlayers(page) {
  await openGame(page, 'tug-trick');
  await page.locator('#pair').tap();
  const base = new Date('2026-01-01T00:00:00Z');
  await page.clock.install({ time: base });
  await page.clock.pauseAt(new Date(+base + 640));
  const cdp = await page.context().newCDPSession(page);
  const point = async (selector, id) => {
    const b = await page.locator(selector).boundingBox();
    return { x: b.x + b.width / 2, y: b.y + b.height / 2, id };
  };
  const touch = (type, ...touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints });
  const left = await point('#act', 4);
  const right = await point('#act2', 8);
  const held = async expected => {
    await page.clock.runFor(48);
    assert.deepEqual(await page.locator('#actions button.held').evaluateAll(els => els.map(el => el.id)), expected);
  };
  await touch('touchStart', left);
  await touch('touchStart', left, right);
  await held(['act', 'act2']);
  await touch('touchEnd', right);
  await held(['act']);
  await page.keyboard.down('KeyA');
  await touch('touchEnd');
  await held(['act']);
  await page.keyboard.up('KeyA');
  await held([]);
  await cdp.detach();
  await page.clock.resume();
}

async function challengeLink(page) {
  await openGame(page, 'paper-billiards');
  await page.locator('#help').tap();
  await page.locator('.game-pace select').selectOption('1.5');
  await page.evaluate(() => window.BooplandI18n.setLanguage('it', false));
  const link = page.locator('.trial-card a');
  const next = new URL(await link.getAttribute('href'));
  assert.equal(next.searchParams.get('lang'), 'it');
  assert.equal(next.searchParams.get('trial'), 'daily');
  await link.tap();
  await page.waitForURL(next.href);
  await page.waitForFunction(() => !window.BooplandLoader && window.PaperTrial?.active);
  assert.equal(await page.evaluate(() => window.GamePace.rate), 1.5);
  await openGame(page, 'paper-golf');
  assert.equal(await page.evaluate(() => window.GamePace.rate), 1);
}

async function workshop(page) {
  await page.setViewportSize({ width: 320, height: 568 });
  await openGame(page, 'snowman-detour');
  await page.locator('#levels').tap();
  await page.locator('[data-tab="2"]').tap();
  await page.locator('#create').tap();
  const template = page.locator('#template');
  const code = page.locator('#code');
  const play = page.locator('#make');
  await template.selectOption('424-C02-');
  await page.locator('#verify').tap();
  assert.ok(await play.isEnabled());
  await page.locator('#craft [data-part="0"]').tap();
  assert.ok(await play.isDisabled());
  assert.ok(await page.locator('#copy').isDisabled());
  await page.locator('#retract').tap();
  assert.equal(await code.inputValue(), '424-C02-');
  for (const i of [0, 1]) await page.locator('#craft [data-part="' + i + '"]').tap();
  await page.locator('#verify').tap();
  assert.ok(await play.isEnabled());
  await template.selectOption('424-A01-');
  await template.selectOption('424-C02-');
  assert.equal(await code.inputValue(), '424-C02-01');
  assert.ok(await play.isEnabled());
  await code.fill('424-C01-01');
  await code.press('Enter');
  assert.ok(await play.isDisabled());
  assert.ok(await page.locator('#caption.warn').isVisible());
  await code.fill('424-c02-01');
  await code.press('Enter');
  assert.ok(await play.isEnabled());
  await play.tap();
  await page.reload();
  await page.waitForFunction(() => !window.BooplandLoader);
  assert.deepEqual(await page.evaluate(() => [mode, library[0]?.code, L.par]), [2, '424-C02-01', 8]);
}

async function shadowTargets(page) {
  await openGame(page, 'shadow-pin');
  await page.locator('#packs').tap();
  await page.locator('[data-i="35"]').tap();
  for (const [width, height] of [[390, 844], [320, 568], [568, 320]]) {
    await page.setViewportSize({ width, height });
    for (const move of ['down', 'pin']) {
      const control = page.locator('#board [data-a="' + move + '"]');
      const b = await control.boundingBox();
      assert.ok(Math.min(b.width, b.height) >= 25, 'peg and arrow each need their own hit area');
      for (const fraction of [0.34, 0.5, 0.68]) {
        await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height * fraction);
        assert.deepEqual(await page.evaluate(() => moves), [move]);
        await page.locator('#undo').tap();
      }
    }
  }
}

async function chapterNavigation(page) {
  await openGame(page, 'bamboo-bites');
  await page.locator('#levels').tap();
  await page.locator('.map button:last-child').tap();
  await page.locator('#levels').tap();
  const current = page.locator('.map [aria-pressed="true"]');
  for (const [width, height] of [[320, 568], [568, 320], [390, 844]]) {
    await page.setViewportSize({ width, height });
    await page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))));
    for (const control of [current, page.locator('[data-to=extra]'), page.locator('#close')]) {
      assert.ok(await control.evaluate(el => {
        const b = el.getBoundingClientRect();
        return el.contains(document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2));
      }));
    }
  }
  await page.locator('[data-to=extra]').press('Enter');
  assert.deepEqual(await page.evaluate(() => [
    document.activeElement.dataset.to, document.activeElement.getAttribute('aria-pressed')
  ]), ['extra', 'true']);
}

async function turnCheckpoint(page) {
  await openGame(page, 'wind-duel');
  const base = new Date('2026-01-01T00:00:00Z');
  await page.clock.install({ time: base });
  await page.clock.pauseAt(new Date(+base + 600));
  const read = () => page.evaluate(() => JSON.parse(localStorage.getItem('ink:wind-duel:1')));
  const b = await page.locator('#buttons [data-choice="1"]').boundingBox();
  await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2);
  const checkpoint = await read();
  assert.equal(checkpoint.pending, true);
  assert.deepEqual(checkpoint.log, [1]);
  await page.reload();
  await page.clock.resume();
  await page.waitForFunction(() => !window.BooplandLoader);
  const finished = await read();
  assert.equal(finished.pending, false);
  assert.deepEqual(finished.log, [1, 0]);
  await page.locator('#undo').tap();
  assert.deepEqual((await read()).log, []);
  await page.reload();
  await page.locator('#redo').tap();
  assert.deepEqual((await read()).s, finished.s);

  // Older saves kept snapshots instead of the two moves in a turn.
  await page.evaluate(() => {
    const key = 'ink:wind-duel:1';
    const old = JSON.parse(localStorage.getItem(key));
    delete old.log;
    delete old.drafts;
    delete old.future;
    localStorage.setItem(key, JSON.stringify(old));
  });
  await page.reload();
  await page.waitForFunction(() => !window.BooplandLoader);
  assert.deepEqual((await read()).log, finished.log);
}

async function settingsInOtherTab(page) {
  const second = await page.context().newPage();
  await openGame(page, 'pocket-wyrm');
  await openGame(second, 'pocket-wyrm');
  const pick = n => page.locator('#stage [data-choice="' + n + '"]').tap();
  const note = () => page.locator('#note').innerText();
  const state = () => page.evaluate(() => JSON.parse(localStorage.getItem('ink:pocket-wyrm:1')));
  await pick(1);
  assert.match(await note(), /会吞掉皇冠/);
  await pick(2);
  assert.match(await note(), /苹果/);
  await page.locator('#buttons [data-choice=ok]').tap();
  await page.locator('#stage[aria-busy=false]').waitFor();
  const played = await state();
  assert.deepEqual(played.log, [2]);
  await second.locator('#audio').tap();
  await page.waitForFunction(() => document.querySelector('#audio').getAttribute('aria-label') === '关闭音效');
  assert.deepEqual(await state(), { ...played, sound: true });
  await second.locator('#audio').tap();
  await second.close();
  await page.reload();
  await page.waitForFunction(() => !window.BooplandLoader);
  assert.deepEqual(await state(), played);
  await pick(0);
  assert.match(await note(), /身体挡住/);
  await page.locator('#buttons [data-choice=ok]').tap();
  await page.locator('dialog[open] [data-to=undo]').tap();
  assert.deepEqual((await state()).log, [2]);
}

async function confirmationState(page) {
  for (const [game, choice, action] of [
    ['fog-lens', 0, 'apply'], ['gear-bid', 'p1', 'ok'], ['layer-spells', 0, 'ok'], ['hero-credit', 0, 'ok']
  ]) {
    await openGame(page, game);
    const clear = page.locator('button[data-choice=clear]');
    const confirm = page.locator('button[data-choice=' + action + ']');
    // Waiting is a legal move in Hero Credit even without a selection.
    assert.equal(await confirm.isEnabled(), game === 'hero-credit');
    assert.ok(await clear.isDisabled());
    if (game === 'fog-lens') {
      await page.locator('#tip').tap();
      assert.ok(await confirm.isDisabled(), 'the suggested lens has not been selected yet');
    }
    await page.locator('#stage [data-choice="' + choice + '"]').first().tap();
    assert.ok(await confirm.isEnabled());
    assert.ok(await clear.isEnabled());
    await clear.tap();
    assert.equal(await confirm.isEnabled(), game === 'hero-credit');
    assert.ok(await clear.isDisabled());
  }
}


async function keepTurnFocus(page) {
  await openGame(page, 'layer-spells');
  const now = new Date('2026-04-02T00:00:00Z');
  await page.clock.install({ time: now });
  await page.clock.pauseAt(new Date(+now + 600));
  const first = page.locator('#stage [data-choice="0"]').first();
  const confirm = page.locator('#buttons [data-choice=ok]');
  const active = () => page.evaluate(() => {
    const el = document.activeElement;
    return [el.dataset.choice || el.id || el.localName, el.matches(':focus-visible')];
  });
  const composing = { key: 'Enter', bubbles: true, cancelable: true, isComposing: true };
  const select = async () => {
    await first.focus();
    await first.dispatchEvent('keydown', composing);
    assert.ok(await confirm.isDisabled());
    await page.keyboard.press('Enter');
    assert.ok(await confirm.isEnabled());
    assert.deepEqual(await active(), ['0', true]);
    await confirm.focus();
    await page.keyboard.press('Space');
    assert.equal(await page.locator('#stage').getAttribute('aria-busy'), 'true');
  };
  await select();
  await page.clock.runFor(900);
  assert.deepEqual(await active(), ['0', true]);
  await first.dispatchEvent('keydown', { ...composing, key: 'z', ctrlKey: true });
  assert.ok(await page.locator('#undo').isEnabled());
  await page.keyboard.press('Enter');
  assert.match(await page.locator('#note').innerText(), /湿地.*全排各 3/);
  await page.keyboard.press('Control+z'); // Clear the current preview.
  await page.keyboard.press('Control+z'); // Undo the committed turn.
  await select();
  await page.locator('#audio').focus();
  await page.clock.runFor(900);
  assert.equal((await active())[0], 'audio', 'an animation should never take focus back');
  await page.clock.resume();
}

async function loanDates(page) {
  await openGame(page, 'hero-credit');
  const loan = page.locator('#stage [data-choice="0"]');
  assert.match(await loan.getAttribute('aria-label'), /熊.*1面盾.*第1晚归还.*2枚金币/);
  assert.equal(await loan.getAttribute('aria-pressed'), 'false');
  await loan.tap();
  assert.equal(await loan.getAttribute('aria-pressed'), 'true');
  await page.locator('#stage [data-choice="41"]').tap();
  assert.equal(await page.locator('#stage [aria-pressed=true]').getAttribute('aria-label'), '第2天');
  assert.equal(await loan.count(), 0);
  await page.locator('#buttons button').first().tap();
  assert.equal(await loan.getAttribute('aria-pressed'), 'true');
  await page.locator('#buttons [data-choice=ok]').tap();
  await page.locator('#stage[aria-busy=false]').waitFor();
  assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem('ink:hero-credit:1')).log), [1]);
}

async function printAlbum(page) {
  await openGame(page, 'twin-cut');
  const read = () => page.evaluate(() => JSON.parse(localStorage.getItem('boopland:twin-cut:v1')));
  await page.locator('#pick').tap();
  await page.locator('#sheet button.free').tap();
  const b = await page.locator('#canvas').boundingBox();
  const xy = (x, y) => [b.x + b.width * x / 480, b.y + b.height * y / 460];
  const drag = async (from, to) => {
    await page.mouse.move(...xy(...from));
    await page.mouse.down();
    await page.mouse.move(...xy(...to), { steps: 16 });
    await page.mouse.up();
  };
  await drag([240, 93], [240, 377]);
  await page.waitForFunction(() => JSON.parse(localStorage.getItem('boopland:twin-cut:v1')).draft.S.split);
  await page.touchscreen.tap(...xy(115, 327));
  await drag([75, 144], [110, 170]);
  const { draft } = await read();
  assert.deepEqual(draft.S.marks.map(m => m.length), [3, 5]);
  await page.locator('#main').tap();
  await page.locator('#sheet button:has-text("收藏")').tap();
  await page.locator('#sheet .x').tap();
  await page.reload();
  await page.waitForFunction(() => !window.BooplandLoader);
  const restored = await read();
  assert.equal(restored.list.length, 1);
  assert.deepEqual(restored.draft, draft);
  await page.locator('#undo').tap();
  assert.equal((await read()).draft.S.marks.length, 1);
  await page.keyboard.press('Control+Shift+z');
  assert.deepEqual((await read()).draft, draft);
  await page.locator('#reset').tap();
  await page.locator('#gallery').tap();
  await page.locator('.gallery button').first().tap();
  await page.locator('#revise').tap();
  assert.deepEqual((await read()).draft, draft);
}


async function makerDraft(page) {
  await page.setViewportSize({ width: 320, height: 568 });
  await openGame(page, 'wind-duel');
  const press = name => page.locator('dialog [data-to="' + name + '"]').tap();
  const tile = name => page.locator('#drawboard [data-choice="' + name + '"]');
  const share = page.locator('#share');
  const run = page.locator('dialog [data-to=run]');
  await page.locator('#levels').tap();
  await press('create');
  const initial = await share.inputValue();
  assert.match(initial, /a.*A.*b.*B/);
  await tile('p2').focus();
  await page.keyboard.press('Enter');
  assert.equal(await tile('p2').getAttribute('aria-pressed'), 'true');
  assert.ok(await tile('p2').evaluate(el => el === document.activeElement));
  assert.ok(await run.isDisabled());
  await tile('p1').focus();
  await page.keyboard.press('Space');
  const edited = await share.inputValue();
  assert.notEqual(edited, initial);
  assert.ok(await run.isEnabled());
  await page.keyboard.press('Control+z');
  assert.equal(await share.inputValue(), initial);
  assert.ok(await run.isEnabled());
  await page.keyboard.press('Control+y');
  assert.equal(await share.inputValue(), edited);

  await share.fill('W?');
  await share.dispatchEvent('keydown', { key: 'Enter', isComposing: true, bubbles: true });
  assert.equal(await share.getAttribute('aria-invalid'), 'false');
  await share.press('Enter');
  assert.equal(await share.getAttribute('aria-invalid'), 'true');
  assert.ok(await run.isDisabled());
  await page.evaluate(() => BooplandI18n.setLanguage('ru', false));
  await page.locator('#close').tap();
  await page.locator('#levels').tap();
  await press('create');
  assert.equal(await share.inputValue(), 'W?');
  await press('retract');
  assert.equal(await share.inputValue(), edited);

  // Do not touch the system clipboard.
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: {
      writeText: async () => { throw new Error('denied'); },
    } });
  });
  await press('copy');
  assert.deepEqual(await share.evaluate(el => [el.selectionStart, el.selectionEnd]), [0, edited.length]);
  await share.fill(initial);
  await share.press('Enter');
  assert.ok(await run.isEnabled());
  await press('run');
  await page.reload();
  await page.waitForFunction(() => !window.BooplandLoader);
  const save = await page.evaluate(() => JSON.parse(localStorage.getItem('ink:wind-duel:1')));
  assert.equal(save.chosen, initial);
  assert.equal(save.shelf[0], initial);
}

async function helpFromStart(page) {
  await page.setViewportSize({ width: 568, height: 320 });
  for (const [name, open, body, exit] of [
    ['bench-beasts', '#help', '.sheet-guide', '#modal .primary'],
    ['spin-pong', '#info', '#sheet', '#closeBtn'],
    ['cookie-carriers', '#help', '#content', '#close'],
  ]) {
    await openGame(page, name);
    await page.evaluate(() => BooplandI18n.setLanguage('ru', false));
    for (let i = 0; i < 2; i++) {
      await page.locator(open).tap();
      await page.locator(body).waitFor();
      const info = await page.locator(body).evaluate(el => {
        const dialog = el.closest('dialog');
        const before = [el.scrollTop, dialog.scrollTop];
        el.scrollTop = el.scrollHeight;
        return before;
      });
      assert.deepEqual(info, [0, 0], name);
      await page.locator(exit).tap();
      await page.locator('dialog[open]').waitFor({ state: 'hidden' });
    }
  }
}

async function scoreInOtherTab(page) {
  await openGame(page, 'valley-shot');
  const second = await page.context().newPage();
  await openGame(second, 'valley-shot');
  await second.locator('#sound').tap();
  await page.bringToFront();
  await page.waitForFunction(() => document.querySelector('#sound').getAttribute('aria-pressed') === 'false');
  await second.evaluate(() => localStorage.setItem('valley-shot-best', '700'));
  await page.waitForFunction(() => document.getElementById('best').textContent === '700');
  await second.close();
  await page.reload();
  await page.waitForFunction(() => !window.BooplandLoader);
  assert.equal(await page.locator('#best').textContent(), '700');
  assert.equal(await page.locator('#score').textContent(), '0');
  assert.equal(await page.locator('#sound').getAttribute('aria-pressed'), 'false');
}

async function battleEditor(page) {
  await page.setViewportSize({ width: 320, height: 568 });
  for (const game of ['matchstick-quest', 'rogue-backs']) {
    await openGame(page, game);
    const press = k => page.locator('dialog[open] [data-act="' + k + '"]').first().tap();
    const code = page.locator('#code');
    await page.locator('#levels').tap();
    await press('make');
    const original = await code.inputValue();
    const hp = page.locator('select[data-field="0"]');
    await hp.focus();
    await hp.selectOption({ value: '1' });
    const edited = await code.inputValue();
    assert.notEqual(edited, original);
    assert.ok(await hp.evaluate(el => el === document.activeElement));
    await page.keyboard.press('Control+z');
    assert.equal(await code.inputValue(), original);
    await page.keyboard.press('Control+y');
    assert.equal(await code.inputValue(), edited);

    await code.fill('x?');
    await code.dispatchEvent('keydown', { key: 'Enter', isComposing: true, bubbles: true });
    assert.equal(await code.getAttribute('aria-invalid'), 'false');
    await code.press('Enter');
    assert.equal(await code.getAttribute('aria-invalid'), 'true');
    assert.ok(await page.locator('[data-act="launch"]').isDisabled());
    await page.evaluate(() => BooplandI18n.setLanguage('ru', false));
    await press('close');
    await page.locator('#levels').tap();
    await press('make');
    assert.equal(await code.inputValue(), 'x?');
    await press('edit-undo');
    assert.equal(await code.inputValue(), edited);
    await press('launch');
    const key = 'boopland:' + game + ':1:';
    await page.reload();
    await page.waitForFunction(() => !window.BooplandLoader);
    const restored = await page.evaluate(k => ['current', 'library'].map(s =>
      JSON.parse(localStorage.getItem(k + s))), key);
    assert.equal(restored[0].code, edited);
    assert.equal(restored[1][0].file.code, edited);
  }
}

async function stickTargets(page) {
  await page.setViewportSize({ width: 568, height: 320 });
  await openGame(page, 'matchstick-quest');
  await page.locator('#levels').tap();
  await page.locator('[data-act="stage24"]').tap();
  // Level 25 has three adjacent movable matches in the shield's 8.
  const screen = (x, y) => page.locator('#board').evaluate((board, [a, b]) => {
    const at = new DOMPoint(a, b).matrixTransform(board.getScreenCTM());
    return [at.x, at.y];
  }, [x, y]);
  for (const [x, y, target] of [[175, 237, '13'], [209, 237, '13'], [216, 213, '8'], [168, 261, '11']]) {
    const at = await screen(x, y);
    const actual = await page.evaluate(([a, b]) =>
      document.elementFromPoint(a, b)?.closest('[data-pick]')?.dataset.pick, at);
    assert.equal(actual, target);
    await page.touchscreen.tap(...at);
    await page.locator('#actions [data-act="clear"]').tap();
  }
  await page.locator('#board [data-pick="13"]').focus();
  await page.keyboard.press('Enter');
  assert.ok(await page.evaluate(() => document.activeElement.matches('#board [data-pick]')));
  await page.keyboard.press('Escape');
  await page.locator('#trail').tap();
  await page.locator('[data-act="daily"]').tap();
  assert.equal(await page.locator('dialog[open] [data-pick][tabindex="0"]').count(), 0);
}



async function letterKeys(page) {
  await openGame(page, 'whale-sight');
  const observed = await page.evaluate(() => {
    const form = document.createElement('div');
    form.innerHTML = '<input><select></select><div contenteditable><span></span></div>';
    document.body.append(form);
    const samples = [];
    function press(target, type = 'keydown', options = {}) {
      const event = new KeyboardEvent(type, { bubbles: true, code: 'KeyW', key: 'ц', ...options });
      target.dispatchEvent(event);
      samples.push(event.key);
    }
    const button = document.getElementById('help');
    press(button);
    press(button, 'keyup', { ctrlKey: true });
    press(button, 'keydown', { ctrlKey: true });
    press(button, 'keydown', { isComposing: true });
    press(button, 'keydown', { code: 'KeyQ', key: 'a' });
    for (const el of form.querySelectorAll('input,select,span')) press(el);
    form.remove();
    return samples;
  });
  assert.deepEqual(observed, ['w', 'w', 'ц', 'ц', 'a', 'ц', 'ц', 'ц']);
}

async function wetPainting(page) {
  await openGame(page, 'rain-wash');
  const paper = await page.locator('#canvas').boundingBox();
  await page.touchscreen.tap(paper.x + paper.width / 4, paper.y + paper.height / 4);
  const draft = () => page.evaluate(() => {
    const { s, r } = JSON.parse(localStorage.getItem('boopland:rain-wash:v1')).pages['0-0'];
    return [s.ops.filter(op => op[0] === 0).length, r?.length || 0];
  });
  assert.deepEqual(await draft(), [1, 0]);
  await page.locator('#reset').tap();
  await page.locator('#undo').tap();
  // Natural bleeding changes the operation log between undo and redo.
  await page.waitForTimeout(260);
  await page.reload();
  await page.waitForFunction(() => !window.BooplandLoader);
  assert.deepEqual(await draft(), [1, 1]);
  await page.locator('#redo').tap();
  assert.deepEqual(await draft(), [0, 0]);
  await page.locator('#help').focus();
  await page.keyboard.press('Control+z');
  assert.deepEqual(await draft(), [1, 1]);
  await page.keyboard.press('Control+Shift+z');
  assert.deepEqual(await draft(), [0, 0]);
  await page.keyboard.press('Control+z');
  await page.touchscreen.tap(paper.x + paper.width / 2, paper.y + paper.height / 4);
  assert.deepEqual(await draft(), [2, 0]);
  assert.ok(await page.locator('#redo').isDisabled());
}


async function currentStages(page) {
  await page.setViewportSize({ width: 320, height: 568 });
  await openGame(page, 'castle-sling');
  await page.locator('#pick').tap();
  const modes = page.locator('#sheet .modes button');
  const levels = page.locator('#sheet .grid button');
  await modes.nth(4).tap();
  assert.equal(await levels.count(), 12);
  assert.equal(await page.locator('#sheet .grid small').count(), 0);
  await levels.last().tap();
  await page.locator('#pick').tap();
  assert.equal(await modes.nth(4).getAttribute('aria-pressed'), 'true');
  assert.equal(await levels.last().getAttribute('aria-current'), 'true');
  await levels.nth(3).tap();
  assert.deepEqual(await page.evaluate(() => {
    const { mode, level } = JSON.parse(localStorage.getItem('boopland:castle-sling:v1'));
    return [mode, level];
  }), [4, 3]);
  await openGame(page, 'pull-the-show');
  await page.locator('#branch').tap();
  await levels.last().tap();
  await page.evaluate(() => BooplandI18n.setLanguage('ru', false));
  await page.evaluate(() => document.fonts.ready);
  for (const selector of ['#pick', '#progress', '#branch']) {
    assert.ok(await page.locator(selector).evaluate(el => el.scrollWidth <= el.clientWidth + 2));
  }
  await page.locator('#pick').tap();
  assert.equal(await levels.last().getAttribute('aria-current'), 'true');
  assert.equal(await page.locator('#sheet .grid small').count(), 0);
}

async function loopCode(page) {
  await openGame(page, 'sunshower-loop');
  const input = page.locator('dialog[open] input');
  await page.locator('#branch').tap();
  await page.getByText('自由创作', { exact: true }).tap();
  await page.locator('#main').tap();
  await page.waitForFunction(() => document.getElementById('main').textContent === '完成');
  await page.locator('#main').tap();
  const code = await input.inputValue();
  assert.equal(code.length, 16);
  await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', {
    configurable: true, value: { writeText: async () => { throw Error('no permission'); } }
  }));
  await page.locator('#sheet .copy').tap();
  assert.deepEqual(await input.evaluate(el => [el.selectionStart, el.selectionEnd]), [0, 16]);
  await page.locator('#sheet .x').tap();
  await page.locator('#branch').tap();
  await input.fill(code + '!');
  await input.press('Enter');
  assert.equal(await input.getAttribute('aria-invalid'), 'true');
  await page.evaluate(() => BooplandI18n.setLanguage('en', false));
  assert.equal(await input.inputValue(), code + '!');
  await input.fill(code);
  await input.press('Enter');
  await page.locator('dialog[open]').waitFor({ state: 'hidden' });
  await page.reload();
  await page.waitForFunction(() => !window.BooplandLoader);
  const actual = await page.evaluate(() => {
    const { mode, pages } = JSON.parse(localStorage.getItem('boopland:sunshower-loop:v1'));
    return [mode, pages['2-0'].s.code];
  });
  assert.deepEqual(actual, [2, code]);
}


async function riverHint(page) {
  const second = await page.context().newPage();
  await openGame(second, 'river-ribbon');
  await page.bringToFront();
  await openGame(page, 'river-ribbon');
  const state = () => page.evaluate(() => JSON.parse(localStorage.getItem('boopland:river-ribbon:v1')));
  await page.locator('#sheets').tap();
  await page.locator('[data-level="10"]').tap();
  await page.locator('#hint').focus();
  await page.keyboard.press('Enter');
  await page.keyboard.press('1');
  assert.deepEqual((await state()).pages[10].history.at(-1).state, [4, 1, 0]);
  await page.keyboard.press('Control+z');
  await page.keyboard.press('Control+y');
  await page.keyboard.press('Enter');
  await page.locator('#watch').waitFor({ state: 'visible' });
  const win = await state();
  assert.equal(win.best[10], 1);
  await second.bringToFront();
  await second.locator('#sound').tap();
  assert.deepEqual(await state(), { ...win, audio: false });
  await second.locator('#sheets').tap();
  assert.match(await second.locator('[data-level="10"]').innerText(), /★/);
  await second.close();

  await page.clock.setFixedTime(new Date('2027-02-10T23:59:00'));
  await page.reload();
  await page.waitForFunction(() => !window.BooplandLoader);
  await page.locator('#daily').tap();
  await page.locator('#hint').tap();
  const first = await state();
  assert.equal(first.day.used, true);
  await page.clock.setFixedTime(new Date('2027-02-11T00:01:00'));
  await page.locator('#daily').tap();
  await page.locator('#daily').tap();
  const tomorrow = await state();
  assert.equal(tomorrow.stamp, first.stamp + 1);
  assert.equal(tomorrow.day.used, false);
  assert.equal(tomorrow.best[10], 1);
}

async function sunlitTransfer(page) {
  await openGame(page, 'sunlit-neighbors');
  const state = () => page.evaluate(() =>
    JSON.parse(localStorage.getItem('boopland:sunlit-neighbors:v1')).pages[0].history.at(-1));
  await page.locator('[data-time="1"]').press('Enter');
  assert.equal(await page.evaluate(() => document.activeElement.dataset.time), '1');
  const [start, end] = await page.locator('#board svg').first().evaluate(svg =>
    [385, 607].map(x => {
      const p = new DOMPoint(x, 438).matrixTransform(svg.getScreenCTM());
      return [p.x, p.y];
    }));
  await page.mouse.move(...start);
  await page.mouse.down();
  await page.mouse.move(...end);
  await page.keyboard.press('Escape');
  await page.mouse.up();
  assert.equal((await state()).n, 0);

  // A browser may deliver the release at a new position without a pointermove.
  const board = page.locator('#board');
  await board.evaluate(el => el.addEventListener('pointerdown', e => {
    el.dataset.lastPointer = e.pointerId;
  }, { once: true }));
  await page.mouse.move(...start);
  await page.mouse.down();
  await board.dispatchEvent('pointerup', {
    pointerId: Number(await board.getAttribute('data-last-pointer')),
    clientX: end[0], clientY: end[1], button: 0, isPrimary: true
  });
  await page.mouse.up();
  const move = await state();
  assert.equal(move.n, 1);
  assert.deepEqual(move.state.h, [2, 0, 2]);
}


const folioState = page => page.evaluate(() => {
  const slug = document.documentElement.dataset.i18nScope;
  return JSON.parse(localStorage.getItem('boopland:' + slug + ':1'));
});

async function folioDrafts(page) {
  const old = await page.context().newPage();
  await openGame(old, 'mimic-feast');
  await page.bringToFront();
  await openGame(page, 'mimic-feast');
  await page.keyboard.press('h');
  await page.keyboard.press('Enter');
  await page.keyboard.press('h');
  const saved = (await folioState(page)).data;
  assert.equal(saved.stack.at(-1).pos, 17);
  assert.equal(saved.hints, 2);

  // A settings or help view in an older tab cannot replace the newer moves.
  await old.bringToFront();
  await old.locator('#help').tap();
  await old.locator('dialog [data-action="close"]').tap();
  assert.deepEqual((await folioState(old)).data, saved);
  await old.locator('#levels').tap();
  await old.locator('.grid button').nth(1).tap();
  await old.keyboard.press('h');
  const next = (await folioState(old)).data;
  await old.close();

  await page.bringToFront();
  await page.locator('#levels').tap();
  assert.equal(await page.locator('.grid button.draft').count(), 2);
  await page.locator('.grid [aria-current="true"]').tap();
  await page.reload();
  await page.waitForFunction(() => !window.BooplandLoader);
  await page.keyboard.press('h');
  const restored = await folioState(page);
  assert.deepEqual(restored.data, saved);
  assert.deepEqual(restored.drafts[1], next);
  await page.keyboard.press('Enter');
  assert.equal((await folioState(page)).data.stack.at(-1).pos, 19);
  await page.keyboard.press('Control+z');
  assert.equal((await folioState(page)).data.stack.at(-1).pos, 17);

  await page.evaluate(() => {
    const key = 'boopland:mimic-feast:1';
    const book = JSON.parse(localStorage.getItem(key));
    book.data = { stack: [null] };
    book.finished = true;
    book.best[2] = { value: 0 };
    localStorage.setItem(key, JSON.stringify(book));
  });
  await page.reload();
  await page.waitForFunction(() => !window.BooplandLoader);
  const fixed = await folioState(page);
  assert.equal(fixed.finished, null);
  assert.equal(fixed.best[2].value, 0);
  assert.equal(fixed.data.stack.length, 1);
  assert.deepEqual(fixed.drafts[1], next);
}

async function streetWaypoint(page) {
  await openGame(page, 'echo-avenue');
  await page.locator('#levels').tap();
  await page.locator('.grid button').nth(2).tap();
  await page.locator('#tools [data-action="hint"]').tap();
  const rect = await page.locator('#board').boundingBox();
  // The formerly unreliable spot is inside the marker, 10 units from its centre.
  await page.touchscreen.tap(rect.x + rect.width * 244 / 600, rect.y + rect.height * 342 / 642);
  const state = async () => (await folioState(page)).data.s;
  assert.deepEqual((await state()).via[0], [252, 336]);
  assert.equal((await state()).hit, null);
  await page.keyboard.press('Shift+ArrowRight');
  assert.deepEqual((await state()).via[0], [253, 336]);
  await page.keyboard.press('z');
  assert.deepEqual((await state()).via[0], [252, 336]);
  await page.keyboard.press('Space');
  await page.keyboard.press('Space');
  assert.equal((await folioState(page)).data.paused, true);
  await page.locator('#help').tap();
  await page.locator('.key-guide summary').press('Enter');
  await page.evaluate(() => BooplandI18n.setLanguage('fr', false));
  assert.equal(await page.locator('.key-guide[open]').count(), 1);
  assert.match(await page.locator('.key-guide summary').innerText(), /clavier/);
  await page.keyboard.press('Escape');
  await page.locator('dialog').waitFor({ state: 'hidden' });
  assert.equal((await folioState(page)).data.paused, true);
}

async function auctionModes(page) {
  await openGame(page, 'paw-auction');
  const choose = async key => {
    await page.keyboard.press(key);
    await page.keyboard.press('Enter');
  };
  await choose('1');
  const solo = (await folioState(page)).data.s;
  assert.equal(solo.log.length, 1);
  await page.locator('[data-action="two"]').tap();
  await choose('3');
  const hidden = (await folioState(page)).data;
  assert.equal(hidden.turn, 1);
  assert.equal(hidden.sel, null);
  assert.equal(hidden.secret, 3);
  await page.keyboard.press('2');
  assert.deepEqual((await folioState(page)).data, hidden);
  await page.reload();
  await page.waitForFunction(() => !window.BooplandLoader);
  await page.locator('[data-action="cpu"]').tap();
  assert.deepEqual((await folioState(page)).data.s, solo);
  await page.locator('[data-action="two"]').tap();
  assert.deepEqual((await folioState(page)).data, hidden);
  await page.locator('[data-action="pass"]').tap();
  await choose('3');
  const reveal = (await folioState(page)).data;
  assert.equal(reveal.turn, 3);
  assert.deepEqual(reveal.s.log[0], [3, 3, reveal.s.prizes[0]]);
  assert.equal(reveal.s.pot, reveal.s.prizes[0] + reveal.s.prizes[1]);
}

async function towerProjection(page) {
  await openGame(page, 'twin-blocks');
  for (const key of ['m', 'ArrowLeft', 'Enter', 'r', 'ArrowDown', 'ArrowRight', 'Enter']) {
    await page.keyboard.press(key);
  }
  const state = async () => (await folioState(page)).data;
  assert.equal((await state()).turn, 1);
  assert.deepEqual((await state()).heights, [0, 0, 1, 1, 0, 0, 0, 0, 0]);
  await page.keyboard.press('Control+z');
  await page.keyboard.press('Escape');
  await page.reload();
  await page.waitForFunction(() => !window.BooplandLoader);
  assert.deepEqual((await state()).heights, [0, 0, 1, 0, 0, 0, 0, 0, 0]);
}


async function bladePreview(page) {
  const other = await page.context().newPage();
  await openGame(other, 'sword-gather');
  await page.bringToFront();
  await openGame(page, 'sword-gather');
  const state = () => page.evaluate(() => JSON.parse(localStorage.getItem('boopland:sword-gather:v1')));
  const board = await page.locator('#board').boundingBox();
  const xy = ([x, y]) => [board.x + x * board.width / 480, board.y + y * board.height / 432];
  const distance = () => page.locator('#distance').innerText();
  const { posts, route } = await page.evaluate(() => window.GatherLevels[0]);
  await page.locator('#mode').tap();
  const initial = await distance();
  await page.mouse.move(...xy(posts[0]));
  await page.mouse.down();
  await page.waitForFunction(() => document.querySelector('#status.bad') &&
    document.querySelector('#message').textContent.includes('木偶'));
  await page.mouse.move(...xy(route[1]));
  await page.waitForFunction(() => !document.querySelector('#status.bad'));
  await page.mouse.move(2, 2);
  await page.mouse.up();
  assert.equal(await distance(), initial);
  // Releasing on a different bend commits just that segment.
  await page.mouse.move(...xy(posts[0]));
  await page.mouse.down();
  await page.mouse.move(...xy(route[1]));
  await page.mouse.up();
  assert.ok(Math.abs(parseInt(await distance()) - 162) < 4);
  await page.locator('#redraw').tap();
  assert.equal(await distance(), initial);
  for (const pt of route.slice(1)) await page.touchscreen.tap(...xy(pt));
  await page.locator('#action').tap();
  await page.waitForFunction(() => document.querySelector('#stars').textContent === '★★★');
  const best = (await state()).records[0];
  assert.ok(best.path.length > 1);
  await other.bringToFront();
  await other.locator('#audio').tap();
  assert.deepEqual((await state()).records[0], best);
  await other.close();
}

async function sproutRedo(page) {
  const other = await page.context().newPage();
  await openGame(other, 'double-sprout');
  await page.bringToFront();
  await openGame(page, 'double-sprout');
  const save = () => page.evaluate(() => JSON.parse(localStorage.getItem('boopland.doubleSprout.v1')));
  await page.keyboard.press('2');
  await page.keyboard.press('2');
  assert.equal((await save()).records['0-0'], 3);
  await page.keyboard.press('Control+z');
  assert.equal((await save()).paths['0-0'], '2');
  await page.reload();
  await page.waitForFunction(() => !window.BooplandLoader);
  await page.keyboard.press('Control+y');
  assert.equal((await save()).paths['0-0'], '22');
  await other.bringToFront();
  await other.locator('#menu').tap();
  assert.match(await other.locator('.level-grid button').first().getAttribute('aria-label'), /3\s*\/\s*3/);
  await other.locator('.level-grid button').nth(2).tap();
  await page.evaluate(() => window.dispatchEvent(new Event('pagehide')));
  const combined = await save();
  assert.equal(combined.records['0-0'], 3);
  assert.equal(combined.id, 2);
  await other.close();
}

async function filmEdits(page) {
  await openGame(page, 'street-standin');
  const second = await page.context().newPage();
  await openGame(second, 'street-standin');
  await page.bringToFront();
  const save = () => page.evaluate(() => JSON.parse(localStorage.getItem('boopland-street-standin-v1')));
  await page.locator('.row:nth-child(2) .route').tap();
  await page.locator('#reset').tap();
  await page.locator('#undo').tap();
  assert.equal((await save()).plans[0], 4);
  await page.locator('#go').tap();
  await page.locator('#timeline').press('End');
  assert.equal((await save()).complete[0], true);
  await second.bringToFront();
  await second.locator('#scenes').tap();
  assert.equal(await second.locator('#reels .won').count(), 1);
  await second.locator('#reels button').nth(1).tap();
  await second.keyboard.press('Shift+1');
  await second.locator('#go').tap();
  await second.locator('#timeline').press('End');
  await page.evaluate(() => window.dispatchEvent(new Event('pagehide')));
  const combined = await save();
  assert.deepEqual(combined.plans.slice(0, 2), [4, 2]);
  assert.deepEqual(combined.complete.slice(0, 2), [true, true]);
  await second.close();
  await page.bringToFront();
  await page.locator('#scenes').tap();
  await page.locator('#reels button').nth(2).tap();
  await page.locator('#go').tap();
  await page.locator('#timeline').press('End');
  await page.locator('#hint').tap();
  const hint = await page.locator('#note').innerText();
  await page.evaluate(() => {
    window.BooplandI18n.setLanguage('es', false);
    window.BooplandI18n.setLanguage('zh-CN', false);
  });
  assert.equal(await page.locator('#note').innerText(), hint);
  assert.equal(await page.locator('.row:first-child .route.suggest').count(), 1);
}

async function twoPhotos(page) {
  const slug = 'frame-witness';
  await openGame(page, slug);
  const read = () => page.evaluate(() => JSON.parse(localStorage.getItem('boopland:frame-witness:v1')));
  const press = k => page.keyboard.press(k);
  const solve = async () => {
    for (const k of ['1', '2', '5', 'Enter', '4', '3', '6', 'Enter']) await press(k);
    return page.locator('dialog[open] .stars').innerText();
  };
  await press('Shift+1');
  assert.equal((await read()).draft.S.marks.length, 0);
  await press('Escape');
  await press('1');
  await press('h');
  await press('Control+z');
  await page.reload();
  await page.waitForFunction(() => !window.BooplandLoader);
  assert.equal((await read()).draft.S.used, true);
  assert.equal(await solve(), '★★☆');
  await press('Escape');
  await page.locator('#reset').tap();
  assert.equal(await solve(), '★★★');
  await press('Escape');
  await page.locator('#pick').tap();
  await press('Home');
  await press('ArrowRight');
  await press('Enter');
  assert.equal((await read()).level, 1);
  assert.equal(await page.evaluate(() => document.activeElement.id), 'canvas');
  assert.equal((await read()).stars[0], 3);
}

async function keyBlueprint(page) {
  await openGame(page, 'cub-keysmith');
  const read = () => page.evaluate(() => JSON.parse(localStorage.getItem('boopland:cub-keysmith:v1')));
  await page.locator('#branch').tap();
  await page.keyboard.press('b');
  const field = page.locator('dialog input');
  assert.ok(await field.evaluate(e => e === document.activeElement && e.selectionEnd === 6 && !e.selectionStart));
  await field.fill('2433339');
  await field.press('Enter');
  assert.equal(await field.getAttribute('aria-invalid'), 'true');
  await field.fill('２４３３３３');
  await field.evaluate(e => e.setSelectionRange(1, 4));
  await page.evaluate(() => window.BooplandI18n.setLanguage('it', false));
  assert.deepEqual(await field.evaluate(e => [e.value, e.selectionStart, e.selectionEnd]), ['２４３３３３', 1, 4]);
  await field.press('Enter');
  assert.deepEqual((await read()).codes, ['243333']);
  await page.keyboard.press('1');
  await page.keyboard.press('Shift+ArrowRight');
  assert.equal((await read()).draft.S.a.join(''), '243333');
  await page.keyboard.press('Control+z');
  await page.reload();
  await page.waitForFunction(() => !window.BooplandLoader);
  await page.keyboard.press('Control+y');
  assert.equal((await read()).draft.S.moves, 1);
  await page.keyboard.press('Enter');
  await page.locator('dialog[open] img').first().waitFor();
  assert.equal((await read()).draft.S.par, 1);
}

async function icingTurn(page) {
  await page.clock.install();
  await openGame(page, 'icing-orbit');
  const lines = () => page.evaluate(() =>
    JSON.parse(localStorage.getItem('boopland:icing-orbit:v1')).draft.S.lines);
  await page.locator('#canvas').focus();
  await page.clock.pauseAt(new Date(await page.evaluate(() => Date.now()) + 12000));
  await page.keyboard.down('Space');
  await page.clock.runFor(242);
  await page.keyboard.press('Escape');
  await page.keyboard.up('Space');
  assert.deepEqual(await lines(), []);
  await page.keyboard.down('Space');
  await page.clock.runFor(7000);
  assert.equal((await lines())[0].dots.length, 221);
  await page.keyboard.press('Escape');
  await page.keyboard.up('Space');
  await page.clock.resume();
  await page.locator('#undo').tap();
  assert.deepEqual(await lines(), []);
  await page.reload();
  await page.waitForFunction(() => !window.BooplandLoader);
  await page.locator('#redo').tap();
  assert.equal((await lines())[0].dots.length, 221);
}

async function postOffice(page) {
  await openGame(page, 'yesterday-parcel');
  const desk = () => page.evaluate(() => JSON.parse(sessionStorage.getItem('boopland:yesterday-parcel:v1:desk')).entry);
  const letter = () => page.evaluate(() => JSON.parse(localStorage.getItem('boopland:yesterday-parcel:v1')).draft);
  const enter = async () => {
    await page.locator('#branch').tap();
    await page.locator('#sheet .prime').tap();
    if (await page.locator('dialog[open]').count()) await page.locator('#sheet .x').tap();
  };
  await page.keyboard.press('2');
  const first = await letter();
  await enter();
  for (const k of ['1', '1', '5', 'x', 'Control+z']) await page.keyboard.press(k);
  const a = await desk();
  assert.deepEqual(a.picks, [0, 1]);
  assert.equal(a.owner, 0);
  assert.equal(a.trail.length, 2);
  assert.equal(a.redo.length, 1);
  await page.reload();
  await page.waitForFunction(() => !window.BooplandLoader);
  await enter();
  assert.deepEqual((await desk()).form, a.form);
  await page.keyboard.press('Control+y');
  assert.equal((await desk()).owner, 1);
  await page.locator('#branch').tap();
  assert.deepEqual(await letter(), first);
}


async function galleryPlayback(page) {
  const press = k => page.keyboard.press(k);
  for (const slug of ['shadow-carousel', 'plush-infirmary', 'icing-orbit']) {
    await openGame(page, slug);
    const read = () => page.evaluate(s => JSON.parse(localStorage.getItem('boopland:' + s + ':v1')), slug);
    const status = () => page.locator('#progress').innerText();
    const dolls = slug === 'plush-infirmary';
    await page.locator('#branch').tap();
    for (let i = 0; i < 3; i++) {
      await page.locator('#canvas').focus();
      if (slug === 'icing-orbit') {
        await press(String(i + 1));
        await press('Space');
      } else await press(dolls ? 'a' : 'g');
      await page.locator('#main').tap();
      await page.locator('#sheet button').filter({ hasText: '收藏' }).first().tap();
      await press('Escape');
    }
    const saved = await read();
    assert.equal(saved.list.length, 3);
    await page.locator('#gallery').tap();
    await page.locator('#sheet .prime').tap();
    assert.ok(await page.locator('#reset').isDisabled());
    if (dolls) {
      await press('a');
      assert.equal(await status(), '3 + 2');
      await press('b');
      assert.equal(await status(), '3 + 1');
      for (const key of ['1', '1', '2', '2']) await press(key);
      assert.match(await page.locator('#tip').innerText(), /下载/);
      await press('Control+z');
      assert.doesNotMatch(await page.locator('#tip').innerText(), /下载/);
      await press('Control+y');
      assert.match(await page.locator('#tip').innerText(), /下载/);
    } else {
      assert.doesNotMatch(await page.locator('#extras').innerText(), /下一关/);
      assert.equal(await status(), '1 / 3');
      await press('p');
      await press('ArrowRight');
      assert.equal(await status(), '2 / 3');
    }
    await page.locator('#help').tap();
    assert.match(await page.locator('#sheet .keys').innerText(), /Esc/);
    await press('Escape');
    assert.ok(await page.locator('#reset').isDisabled());
    await press('Escape');
    assert.ok(await page.locator('#reset').isEnabled());
    assert.deepEqual((await read()).list, saved.list);
  }
}

async function noteLines(page) {
  await page.addInitScript(() => {
    const proto = CanvasRenderingContext2D.prototype;
    const draw = proto.fillText;
    window.drawnNotes = [];
    proto.fillText = function (word, x, y, width) {
      if (this.canvas.id === 'canvas' && width === 204) window.drawnNotes.push(String(word));
      return draw.apply(this, arguments);
    };
  });
  await openGame(page, 'yesterday-parcel');
  await page.keyboard.press('3');
  await page.waitForFunction(() => window.drawnNotes.some(x => x.includes('校车')));
  const words = await page.evaluate(() => window.drawnNotes);
  assert.ok(words.every(w => w.length > 1 && !/^[。，、]/.test(w)));
  assert.ok(words.includes('搭上末班校车，'));
  assert.ok(words.includes('赶上了合影。'));
}


async function paperControls(page) {
  const press = async (...names) => {
    for (const name of names) await page.keyboard.press(name);
  };
  const state = () => page.evaluate(() => {
    const game = location.pathname.split('/')[2];
    return JSON.parse(localStorage.getItem('boopland:' + game + ':v1')).draft.S;
  });
  await openGame(page, 'twin-cut');
  const initial = await state();
  await page.locator('#canvas').focus();
  await page.keyboard.down('Space');
  await press('ArrowDown', 'ArrowDown', 'Escape');
  await page.keyboard.up('Space');
  assert.deepEqual(await state(), initial);
  await page.keyboard.down('Space');
  await press('ArrowDown', 'ArrowDown');
  await page.keyboard.up('Space');
  assert.equal((await state()).n, 6);
  await press('z');
  assert.deepEqual(await state(), initial);
  await press('y');
  assert.equal((await state()).n, 6);

  await openGame(page, 'sketch-fish');
  await press('1');
  await page.keyboard.down('Space');
  await press('ArrowLeft', 'ArrowLeft', 'ArrowDown');
  await page.keyboard.up('Space');
  await press('m');
  const { fins } = await state();
  assert.ok(fins[0].length >= 4);
  assert.deepEqual(fins[1], fins[0].map(([x, y]) => [480 - x, y]));
  await press('z');
  assert.equal((await state()).fins[1], null);

  await openGame(page, 'curl-salon');
  await press('1', 'Home', 'ArrowUp', 'ArrowUp', 'Space');
  assert.equal((await state()).locks[0], 210);
  await press('z');
  assert.equal((await state()).locks[0], 301);

  await openGame(page, 'gilded-flowers');
  const { tiles } = await state();
  await press('Home', 'x', 'ArrowRight', 'x');
  assert.deepEqual((await state()).tiles.slice(0, 2), [tiles[1], tiles[0]]);
  await press('z', 'End', 'ArrowLeft', 'Space', 'Enter');
  await page.locator('dialog[open] .stars').waitFor();
  assert.equal(await page.locator('.stars').innerText(), '★★★');
}

async function cupReplay(page) {
  await openGame(page, 'foam-kitten');
  const book = () => page.evaluate(() => JSON.parse(localStorage.getItem('boopland:foam-kitten:v1')));
  await page.locator('#canvas').focus();
  await page.keyboard.press('Space');
  await page.keyboard.press('Enter');
  await page.getByRole('button', { name: '收藏', exact: true }).click();
  await page.keyboard.press('Escape');
  const before = await book();
  await page.locator('#gallery').click();
  await page.locator('.gallery button').first().click();
  await page.getByRole('button', { name: '回放' }).click();
  assert.ok(await page.locator('#undo').isDisabled());
  assert.ok(await page.locator('#reset').isDisabled());
  await page.keyboard.press('Control+z');
  await page.keyboard.press('Escape');
  assert.ok(await page.locator('#undo').isEnabled());
  assert.deepEqual(await book(), before);
}

async function albumProjection(page) {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await openGame(page, 'thirty-winters');
  const album = () => page.evaluate(() => JSON.parse(localStorage.getItem('boopland:thirty-winters:v1')));
  await page.keyboard.press('h');
  await page.keyboard.press('z');
  assert.equal((await album()).draft.S.tips, 1);
  await page.keyboard.press('h');
  assert.equal((await album()).draft.S.tips, 1);
  const { photos } = (await album()).draft.S;
  for (let i = 0; i < 4; i++) {
    if (photos[i] === i) continue;
    const j = photos.indexOf(i);
    await page.keyboard.press(String(i + 1));
    await page.keyboard.press(String(j + 1));
    [photos[i], photos[j]] = [photos[j], photos[i]];
  }
  await page.keyboard.press('Enter');
  await page.keyboard.press('Escape');
  await page.locator('dialog[open] .stars').waitFor();
  const saved = await album();
  assert.equal(saved.stars[0], 2);
  assert.equal(saved.list.length, 1);
  await page.keyboard.press('Escape');
  await page.locator('#pick').click();
  assert.ok(await page.locator('.grid button').nth(1).isEnabled());
}

async function nestControls(page) {
  await openGame(page, 'nest-test');
  await page.locator('#canvas').focus();
  for (const k of ['1', '6', '3', '4', 'Space', '7', 'Enter']) await page.keyboard.press(k);
  await page.locator('dialog[open] .stars').waitFor();
  assert.equal(await page.locator('.stars').innerText(), '★★★');
  await page.keyboard.press('Escape');
  await page.setViewportSize({ width: 568, height: 320 });
  await page.evaluate(() => BooplandI18n.setLanguage('ru', false));
  await page.locator('#help').click();
  await page.locator('.instructions').focus();
  await page.keyboard.press('End');
  await page.waitForFunction(() => {
    const b = document.querySelector('.instructions');
    return b.scrollTop > 0 && b.scrollTop + b.clientHeight >= b.scrollHeight - 1;
  });
  await page.evaluate(() => BooplandI18n.setLanguage('id', false));
  assert.ok(await page.locator('.instructions').evaluate(b =>
    document.activeElement === b && b.scrollTop + b.clientHeight >= b.scrollHeight - 2));
  for (const selector of ['#sheet .x', '#sheet .prime']) {
    assert.ok(await page.locator(selector).evaluate(b => {
      const r = b.getBoundingClientRect();
      return b.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
    }));
  }
}


async function fishTank(page) {
  await openGame(page, 'sketch-fish');
  const book = () => page.evaluate(() => JSON.parse(localStorage.getItem('boopland:sketch-fish:v1')));
  const board = page.locator('#canvas');
  await board.focus();
  await page.keyboard.press('1');
  await page.keyboard.down('Space');
  for (const k of ['ArrowLeft', 'ArrowLeft', 'ArrowDown']) await page.keyboard.press(k);
  await page.keyboard.up('Space');
  await page.keyboard.press('m');
  for (let i = 0; i < 2; i++) {
    await board.focus();
    await page.keyboard.press('c');
    await page.keyboard.press('Enter');
    await page.getByRole('button', { name: '收藏', exact: true }).tap();
    await page.keyboard.press('Escape');
  }
  const before = await book();
  assert.equal(before.list.length, 2);
  await page.locator('#gallery').tap();
  await page.locator('#sheet .prime').first().tap();
  const progress = () => page.locator('#progress').innerText();
  // With reduced motion the first fish stays in the left half of the tank.
  const { width, height } = await board.boundingBox();
  await board.tap({ position: { x: width * 0.28, y: height / 2 } });
  assert.equal(await progress(), '1 / 2');
  await board.focus();
  await page.keyboard.press('ArrowRight');
  assert.equal(await progress(), '2 / 2');
  await board.tap();
  assert.equal(await progress(), '2');
  await page.keyboard.press('Control+z');
  await page.keyboard.press('Escape');
  assert.ok(await page.locator('#undo').isEnabled());
  assert.deepEqual(await book(), before);
}


async function recoverStudio(page) {
  // A broken current sketch should never clear a separate display shelf.
  const key = 'boopland:glass-chime:v1';
  const pieces = [0, 1].map(glass => ({
    glass, tag: glass + 1, size: .75,
    marks: [{ x: 0, y: 186, z: .89, r: 0, flip: false, m: glass + 2 }]
  }));
  await page.addInitScript(([key, pieces]) => {
    if (!localStorage.getItem(key)) {
      localStorage.setItem(key, JSON.stringify({ pieces, phase: 1, stamp: 1, piece: null, sound: true }));
    }
  }, [key, pieces]);
  await openGame(page, 'glass-chime');
  await page.locator('#album').tap();
  assert.equal(await page.locator('#shelf button').count(), 2);
  await page.keyboard.press('Escape');
  await page.locator('#sound').tap();
  const book = await page.evaluate(k => JSON.parse(localStorage.getItem(k)), key);
  assert.equal(book.sound, false);
  assert.deepEqual(book.pieces, pieces);
  await openGame(page, 'glass-chime');
  assert.equal(await page.locator('#count').innerText(), '2');
}

async function recoverRewards(page) {
  const key = 'boopland:stitch-hero:1';
  await page.addInitScript(key => {
    if (localStorage.getItem(key)) return;
    localStorage.setItem(key, JSON.stringify({
      v: 1, level: 10, cleared: 11, picks: [null, 'fan'], medals: [2, 6], runs: 3, speed: 1,
      drafts: { 10: [['hit','mend'],['first','twins'],['block','pin'],['gain','focus']] }
    }));
  }, key);
  const book = () => page.evaluate(k => JSON.parse(localStorage.getItem(k)), key);
  await openGame(page, 'stitch-hero');
  const old = await book();
  assert.equal(old.cleared, 11);
  assert.equal(old.drafts[10][1][1], 'twins');
  await page.locator('#map').tap();
  await page.locator('[data-do=go][data-id="10"]').tap();
  // The intact middle choice must survive both missing neighbours.
  for (const value of ['twins', 'shell']) {
    await page.locator('[data-do=reward][data-value="' + value + '"]').tap();
  }
  await openGame(page, 'stitch-hero');
  const restored = await book();
  assert.equal(restored.level, 10);
  assert.equal(restored.runs, 3);
  assert.deepEqual(restored.medals, [2, 6]);
  assert.deepEqual(restored.picks, ['twins', 'fan', 'shell']);
  assert.deepEqual(restored.drafts[10], old.drafts[10]);
}

async function staleSpeed(page) {
  const other = await page.context().newPage();
  const game = 'piggyback-rally';
  await openGame(page, game);
  await openGame(other, game);
  const state = () => other.evaluate(() => JSON.parse(localStorage.getItem('boopland:piggyback-rally:v1')));
  await other.locator('#tourBtn').tap();
  await other.locator('dialog[open] button').filter({ hasText: /^03$/ }).tap();
  const fresh = await state();
  assert.equal(fresh.index, 2);
  await page.bringToFront();
  await page.locator('#pauseBtn').tap();
  await page.locator('.choiceRow button').nth(1).tap();
  await page.goto('about:blank');
  assert.deepEqual(await state(), { ...fresh, speed: 1.5 });
  await openGame(other, game);
  assert.equal((await state()).index, 2);
}

async function endOfMap(page) {
  await page.setViewportSize({ width: 740, height: 360 });
  await openGame(page, 'road-scroll');
  const openLast = async () => {
    await page.locator('#levels').tap();
    const last = page.locator('dialog[open] [data-i="47"]');
    await last.scrollIntoViewIfNeeded();
    for (const control of [page.locator('#close'), last]) {
      assert.ok(await control.evaluate(el => {
        const r = el.getBoundingClientRect();
        return el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
      }));
    }
    return last;
  };
  await openLast();
  await page.locator('#close').tap();
  await page.locator('dialog[open]').waitFor({ state: 'hidden' });
  await (await openLast()).tap();
  await page.locator('dialog[open]').waitFor({ state: 'hidden' });
  assert.match(await page.locator('#levels').innerText(), /48\s*\/\s*48/);
}


async function rallyMedals(page) {
  const game = 'piggyback-rally';
  await openGame(page, game);
  const other = await page.context().newPage();
  await openGame(other, game);
  const state = () => other.evaluate(() => JSON.parse(localStorage.getItem('boopland:piggyback-rally:v1')));
  for (const i of [0, 1, 2]) {
    const runner = other.locator('.runner').nth(i);
    await other.waitForFunction(i => document.querySelectorAll('.runner')[i]?.getAttribute('aria-disabled') === 'false', i);
    await runner.tap();
  }
  const medal = (await state()).medals[0];
  assert.deepEqual(medal, [0, 1, 2]);
  await page.bringToFront();
  await page.locator('#tourBtn').tap();
  await page.locator('dialog[open] button').filter({ hasText: /^03$/ }).tap();
  await page.locator('.runner').nth(2).tap();
  await page.goto('about:blank');
  await openGame(other, game);
  const result = await state();
  assert.equal(result.index, 2);
  assert.deepEqual(result.medals[0], medal);
  assert.deepEqual(result.saved[2], [2]);
}

async function wideLevelLists(page) {
  await page.setViewportSize({ width: 740, height: 360 });
  for (const [game, menu, levels, count] of [
    ['acorn-duel', '#modes', '#sheet #levels button', 24],
    ['cat-mouse-flip', '#current', '#panel .levels button', 36],
    ['comet-tail', '#choose', '#paper .picks button', 24]
  ]) {
    await openGame(page, game);
    await page.locator(menu).tap();
    const choices = page.locator(levels);
    await choices.last().waitFor();
    assert.equal(await choices.count(), count);
    assert.ok(await choices.evaluateAll(buttons => buttons.every(b => {
      const rect = b.getBoundingClientRect();
      return rect.width >= 40 && rect.height >= 40 &&
        [rect.top + 3, rect.bottom - 3].every(y => b.contains(document.elementFromPoint(rect.left + rect.width / 2, y)));
    })), game);
    await choices.last().tap();
    await choices.last().waitFor({ state: 'hidden' });
    assert.ok((await page.locator(menu).innerText()).includes(String(count)));
    await page.locator(menu).tap();
    assert.equal(await choices.last().evaluate(b => b.matches('.chosen, .selected, .current')), true);
  }
}


async function translatedReview(page) {
  await page.setViewportSize({ width: 568, height: 320 });
  await openGame(page, 'bracket-mouse');
  await page.locator('button[data-choice=study]').tap();
  const scores = () => page.locator('.still svg text').allTextContents();
  const numbers = await scores();
  const visible = () => page.locator('dialog').evaluate(dialog => {
    const controls = dialog.querySelectorAll('button:not(:disabled), input');
    return dialog.scrollHeight <= dialog.clientHeight + 1 && [...controls].every(el => {
      const r = el.getBoundingClientRect();
      return el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
    });
  });
  for (const lang of ['zh-CN', 'en', 'de', 'tr', 'ru']) {
    const expected = await page.evaluate(language => {
      BooplandI18n.setLanguage(language, false);
      return BooplandI18n.t('drain');
    }, lang);
    assert.equal(await page.locator('.match-rule').innerText(), expected);
    assert.deepEqual(await scores(), numbers);
    assert.ok(await visible(), lang);
  }
  await page.locator('button[data-to=forward]').focus();
  await page.keyboard.press('Enter');
  assert.equal(await page.locator('[data-to=forward]').evaluate(el => document.activeElement === el), true);
  await page.keyboard.press('Enter');
  const range = page.locator('#scrub');
  assert.equal(await range.inputValue(), '2');
  await range.focus();
  await page.keyboard.press('End');
  assert.equal(await range.getAttribute('aria-valuetext'), '7 / 7');
  await page.keyboard.press('Home');
  assert.equal(await range.getAttribute('aria-valuetext'), '1 / 7');
  assert.deepEqual(await scores(), numbers);
  await page.locator('[data-to=resume]').tap();
  await page.locator('dialog').waitFor({ state: 'hidden' });
}

async function scoreLabels(page) {
  await openGame(page, 'spinning-tops');
  await page.locator('#album').tap();
  for (const [lang, label] of [['zh-CN', '最长连胜'], ['en', 'Best streak']]) {
    await page.evaluate(code => BooplandI18n.setLanguage(code, false), lang);
    const panel = await page.locator('dialog[open]').innerText();
    assert.ok(panel.includes(label));
    assert.doesNotMatch(panel, /tops\.\w+/);
  }
}


async function multilingualShortcuts(page) {
  for (const game of ['double-sprout', 'street-standin']) {
    await openGame(page, game);
    const switchTo = lang => page.evaluate(code => BooplandI18n.setLanguage(code, false), lang);
    await switchTo('ru');
    if (game === 'double-sprout') {
      await page.keyboard.press('ArrowRight');
      await page.keyboard.press('ArrowRight');
      const preview = page.locator('#lookText');
      const field = await page.evaluateHandle(() => document.activeElement);
      const label = await preview.innerText();
      await switchTo('en');
      assert.notEqual(await preview.innerText(), label);
      await switchTo('ru');
      assert.equal(await preview.isVisible(), true);
      assert.equal(await preview.innerText(), label);
      assert.ok(await page.evaluate(el => el === document.activeElement, field));
      await page.keyboard.press('Enter');
      const moves = await page.evaluate(() => JSON.parse(localStorage.getItem('boopland.doubleSprout.v1')).paths);
      assert.equal(moves['0-0'], '2');
    } else {
      await page.keyboard.press('2');
    }
    // Russian Я occupies the physical Z key. IME updates must never undo a move.
    const press = options => page.evaluate(extra => {
      const init = { key: 'я', code: 'KeyZ', ctrlKey: true, bubbles: true, cancelable: true, ...extra };
      document.activeElement.dispatchEvent(new KeyboardEvent('keydown', init));
      document.activeElement.dispatchEvent(new KeyboardEvent('keyup', init));
    }, options);
    const redo = page.locator('#redo');
    assert.equal(await page.locator('#undo').isEnabled(), true);
    await press({ isComposing: true });
    assert.equal(await redo.isEnabled(), false);
    await press({});
    assert.equal(await redo.isEnabled(), true);
    await press({ key: 'Я', shiftKey: true });
    assert.equal(await redo.isEnabled(), false);
    assert.equal(await page.locator('#undo').isEnabled(), true);
    await page.locator('#help').tap();
    const shortcuts = await page.evaluate(() => BooplandI18n.t('keys'));
    assert.ok((await page.locator('dialog[open]').innerText()).includes(shortcuts));
    await page.keyboard.press('Escape');
  }
}



async function changingDay(page) {
  // Use the browser's own timezone, independent of the host running the suite.
  const yearEnd = await page.evaluate(() => new Date(2026, 11, 31, 23, 59, 20).getTime());
  await page.clock.install({ time: new Date(yearEnd) });
  await openGame(page, 'monster-outfit');
  await page.locator('#levels').tap();
  const button = page.locator('button[data-to=day]');
  await button.focus();
  const first = +(await button.getAttribute('data-idx'));
  const size = await page.locator('.map [data-idx]').count();
  await page.clock.fastForward(50000);
  const today = (first + 1) % size;
  assert.equal(await button.getAttribute('data-idx'), String(today));
  assert.ok((await button.innerText()).endsWith(' ' + (today + 1)));
  assert.ok(await button.evaluate(el => el === document.activeElement));
  await page.keyboard.press('Enter');
  const level = () => page.evaluate(() => JSON.parse(localStorage.getItem('ink:monster-outfit:1')).level);
  assert.equal(await level(), today);
  // Clock corrections on resume should also refresh an already open map.
  await page.locator('#levels').tap();
  await page.clock.setSystemTime(new Date(yearEnd + 3 * 86400000));
  await page.evaluate(() => window.dispatchEvent(new Event('pageshow')));
  assert.equal(await button.getAttribute('data-idx'), String((first + 3) % size));
  await button.tap();
  assert.equal(await level(), (first + 3) % size);
}

async function dailyWin(page) {
  const yearEnd = await page.evaluate(() => new Date(2026, 11, 31, 23, 59, 20).getTime());
  await page.clock.install({ time: new Date(yearEnd) });
  const daily = origin + '/games/picture-slide/index.html?lang=zh-CN&trial=daily';
  const old = await page.context().newPage();
  await old.goto(daily);
  await old.waitForFunction(() => window.PaperTrial && !window.BooplandLoader);
  const suffix = p => p.evaluate(() => PaperTrial.suffix);
  assert.equal(await suffix(old), '-daily-20261231');
  await old.evaluate(() => PaperTrial.win());
  await openGame(page, 'picture-slide');
  const mark = page.locator('.trial-mark');
  await page.locator('#help').tap();
  const card = page.locator('.trial-card a');
  await card.focus();
  assert.equal(await mark.textContent(), '✓');
  await page.clock.fastForward(50000);
  assert.equal(await mark.textContent(), '★');
  assert.ok(await card.evaluate(el => el === document.activeElement));
  await card.tap();
  await page.waitForURL(daily);
  await page.waitForFunction(() => window.PaperTrial?.active);
  assert.equal(await suffix(page), '-daily-20270101');
  await page.evaluate(() => PaperTrial.win());
  await old.evaluate(() => PaperTrial.win());
  assert.equal(await suffix(old), '-daily-20261231');
  assert.equal(await page.evaluate(() => localStorage.getItem('boopland-trial-picture-slide')), '20270101');
}

async function unreadSave(page) {
  await openGame(page, 'bubble-tea');
  const result = await page.evaluate(() => {
    const key = 'boopland:bubble-tea:1';
    const stored = JSON.stringify({ recipes: ['saved'] });
    localStorage.setItem(key, stored);
    return { key, stored };
  });
  await page.addInitScript(key => {
    const real = Storage.prototype.getItem;
    let first = true;
    Storage.prototype.getItem = function (k) {
      if (k === key && first) {
        first = false;
        throw new DOMException('Read temporarily disabled', 'SecurityError');
      }
      return real.call(this, k);
    };
  }, result.key);
  await page.reload();
  await page.waitForFunction(() => !window.BooplandLoader);
  await page.locator('#cup').tap();
  await page.locator('#book').tap();
  assert.ok((await page.locator('dialog[open]').innerText()).includes('仅本页有效'));
  assert.equal(await page.evaluate(key => localStorage.getItem(key), result.key), result.stored);
}

async function blockWrites(page, prefix) {
  await page.evaluate(prefix => {
    const set = Storage.prototype.setItem;
    Storage.prototype.setItem = function (k, value) {
      if (k.startsWith(prefix)) throw new DOMException('No space', 'QuotaExceededError');
      return set.call(this, k, value);
    };
    window.restoreWrites = () => { Storage.prototype.setItem = set; };
  }, prefix);
}

async function recoverDrafts(page) {
  await openGame(page, 'monster-outfit');
  const key = 'ink:monster-outfit:1';
  const saved = () => page.evaluate(k => JSON.parse(localStorage.getItem(k)), key);
  const choose = async i => {
    await page.locator('#levels').tap();
    await page.locator('.map [data-idx="' + i + '"]').tap();
  };
  await choose(1);
  const before = await saved();
  await blockWrites(page, key);
  for (const i of [1, 2]) {
    if (i === 2) await choose(i);
    await page.locator('#stage [data-choice="0"]').first().tap();
    await page.locator('#buttons [data-choice=ok]').tap();
    await page.locator('#stage[aria-busy=false]').waitFor();
  }
  assert.deepEqual(await saved(), before);
  await page.locator('#help').tap();
  assert.match(await page.locator('dialog[open]').innerText(), /仅本页有效/);
  await page.locator('dialog[open] #close').tap();
  await page.evaluate(() => window.restoreWrites());
  await choose(3);
  await page.reload();
  await page.waitForFunction(() => !window.BooplandLoader);
  const records = await saved();
  for (const i of [1, 2]) {
    assert.deepEqual(records.drafts[i].moves, [0]);
    await choose(i);
    assert.deepEqual((await saved()).log, [0]);
  }
  await page.locator('#help').tap();
  assert.doesNotMatch(await page.locator('dialog[open]').innerText(), /仅本页有效/);
}

async function recoverWins(page) {
  await openGame(page, 'matchstick-quest');
  const key = 'boopland:matchstick-quest:1:';
  await blockWrites(page, key);
  for (const [from, to] of [[1, 14], [5, 8]]) {
    for (const place of [from, to]) {
      const stick = page.locator('#board [data-pick="' + place + '"]').first();
      await stick.focus();
      await page.keyboard.press('Enter');
    }
    await page.locator('#actions [data-act=fight]').tap();
    const result = page.locator('dialog[open] .medals');
    await result.waitFor();
    assert.equal(await result.textContent(), '★★★');
    if (from === 5) await page.evaluate(() => window.restoreWrites());
    await page.locator('dialog[open] [data-act=next]').tap();
  }
  await page.reload();
  await page.waitForFunction(() => !window.BooplandLoader);
  const saved = await page.evaluate(k => [0, 1].map(i =>
    JSON.parse(localStorage.getItem(k + 'win' + i))?.log), key);
  assert.deepEqual(saved, [[46], [168]]);
}


async function restoreTurnRoutes(page) {
  await openGame(page, 'monster-outfit');
  const key = 'ink:monster-outfit:1';
  const read = () => page.evaluate(k => JSON.parse(localStorage.getItem(k)), key);
  const seed = async data => {
    await page.evaluate(([k, v]) => localStorage.setItem(k, JSON.stringify(v)), [key, data]);
    await page.reload();
    await page.waitForFunction(() => !window.BooplandLoader);
  };
  const original = await read();
  const good = { moves: [0, 0, 0], stars: 3, metric: -3, assist: false };
  const bad = { moves: [99], stars: 3, metric: 99999, assist: false };
  const stats = { ...original, records: { 0: 2, 1: 3 }, best: { 0: bad, 1: good },
    drafts: { 2: { moves: [0], assist: true }, 3: { moves: [99] } } };
  await seed(stats);
  await page.locator('#levels').tap();
  assert.equal(await page.locator('[data-to="best"]').count(), 0);
  assert.equal(await page.locator('.map button.bookmark').count(), 1);
  await page.locator('.map [data-idx="1"]').tap();
  await page.locator('#levels').tap();
  await page.locator('[data-to="best"]').tap();
  assert.equal(await page.locator('#scrub').getAttribute('max'), '3');
  await page.keyboard.press('Escape');
  const cleaned = await read();
  assert.deepEqual(cleaned.records, stats.records);
  assert.equal(cleaned.best[0], undefined);
  assert.equal(cleaned.drafts[3], undefined);
  // A damaged active move must not replace another copy of the same turn.
  await seed({ ...stats, level: 2, log: [null] });
  const restored = await read();
  assert.equal(restored.assist, true);
  assert.deepEqual(restored.log, [0]);
  await seed({ ...restored, future: [[88], [1]] });
  await page.locator('#redo').tap();
  assert.deepEqual((await read()).log, [0, 1]);
  assert.equal(await page.locator('#redo').isDisabled(), true);
  const shortcut = (code, shiftKey = false, metaKey = false) => page.evaluate(([code, shiftKey, metaKey]) => {
    const key = code === 'KeyZ' ? 'я' : 'н';
    const target = document.activeElement;
    const options = { key, code, shiftKey, metaKey, ctrlKey: !metaKey, bubbles: true, cancelable: true };
    const handled = !target.dispatchEvent(new KeyboardEvent('keydown', options));
    target.dispatchEvent(new KeyboardEvent('keyup', options));
    return handled;
  }, [code, shiftKey, metaKey]);
  assert(await shortcut('KeyZ'));
  assert.deepEqual((await read()).log, [0]);
  assert(await shortcut('KeyZ', true));
  assert.deepEqual((await read()).log, [0, 1]);
  assert(await shortcut('KeyZ', false, true));
  assert(await shortcut('KeyY'));
  assert.deepEqual((await read()).log, [0, 1]);
  await page.evaluate(() => document.body.appendChild(document.createElement('input')).focus());
  assert.equal(await shortcut('KeyZ'), false);
  assert.deepEqual((await read()).log, [0, 1]);
}


async function undoFromKeyboard(page) {
  await openGame(page, 'pencil-bridges');
  await page.locator('#start-button').tap();
  const edge = page.locator('[data-edge]');
  await page.locator('[data-node="0"]').tap();
  await page.locator('[data-node="1"]').tap();
  assert.equal(await edge.count(), 1);
  const shortcut = (key, options) => page.locator('body').dispatchEvent('keydown',
    { bubbles: true, cancelable: true, key, code: 'KeyZ', ...options });
  await shortcut('Я', { metaKey: true, shiftKey: true });
  await shortcut('я', { ctrlKey: true, repeat: true });
  await shortcut('я', { ctrlKey: true, altKey: true });
  assert.equal(await edge.count(), 1);
  const field = await page.evaluateHandle(() => document.body.appendChild(document.createElement('textarea')));
  await field.focus();
  await page.keyboard.insertText('путь');
  await page.keyboard.press('Control+z');
  assert.equal(await field.inputValue(), '');
  assert.equal(await edge.count(), 1);
  await field.evaluate(el => el.remove());
  await shortcut('я', { metaKey: true });
  assert.equal(await edge.count(), 0);
}

async function recoverPaperJournal(page) {
  for (const slug of ['river-ribbon', 'sunlit-neighbors']) {
    await openGame(page, slug);
    const key = 'boopland:' + slug + ':v1';
    const read = () => page.evaluate(k => JSON.parse(localStorage.getItem(k)), key);
    const restore = async value => {
      await page.evaluate(([k, v]) => localStorage.setItem(k, JSON.stringify(v)), [key, value]);
      await page.reload();
      await page.waitForFunction(() => !window.BooplandLoader);
    };
    if (slug === 'river-ribbon') {
      await page.locator('#board').press('1');
    } else {
      const points = await page.locator('#board svg').first().evaluate(svg => [385, 607].map(x => {
        const p = new DOMPoint(x, 438).matrixTransform(svg.getScreenCTM());
        return [p.x, p.y];
      }));
      for (const pt of points) await page.touchscreen.tap(...pt);
    }
    await page.locator('#start').tap();
    await page.locator('#watch').waitFor({ state: 'visible' });
    const book = await read();
    assert.equal(book.best[0], 3);
    book.best[1] = 2;
    book.i = 999;
    book.pages[0].future = [null];
    await restore(book);
    const repaired = await read();
    assert.deepEqual(repaired.best.slice(0, 2), [3, 2]);
    assert.equal(repaired.pages[0].done, true);
    assert.deepEqual(repaired.pages[0].future, []);
    await page.locator('#undo').tap();
    await page.locator('#hint').tap();
    await page.locator('#redo').tap();
    assert.equal((await read()).pages[0].stars, 1);
    assert.equal((await read()).best[0], 3);
    const broken = await read();
    broken.pages[0].history[1] = null;
    broken.pages[0].history[0].finished = 3;
    await restore(broken);
    assert.equal(await page.locator('#watch').isVisible(), false);
    assert.equal((await read()).pages[0].history.length, 1);
    assert.deepEqual((await read()).best.slice(0, 2), [3, 2]);
  }
}


async function restoreRouteData(page) {
  async function load(slug, key, save) {
    await openGame(page, slug);
    await page.evaluate(([k, v]) => localStorage.setItem(k, JSON.stringify(v)), [key, save]);
    await page.reload();
    await page.waitForFunction(() => !window.BooplandLoader);
    return () => page.evaluate(k => JSON.parse(localStorage.getItem(k)), key);
  }
  const sword = await load('sword-gather', 'boopland:sword-gather:v1', {
    records: { 0: { d: 525 }, 1: { d: 1.5 } }, plan: 'false',
    index: { toString: 2 }, daily: { date: 20990229, best: [0.5] }
  });
  const book = await sword();
  assert.deepEqual(book.records, { 0: { d: 525 } });
  assert.equal(book.index, 0);
  assert.equal(book.plan, false);
  assert.deepEqual(book.daily.best, []);
  const sprout = await load('double-sprout', 'boopland.doubleSprout.v1', {
    mode: 1, id: 0, paths: { '0-0': '22', '1-0': '32?', '1-1': '11' },
    bestTwins: { '1-0': '3214', '1-1': '121' }, future: { '1-0': '321?' }
  });
  const journal = await sprout();
  assert.deepEqual(journal.records, { '0-0': 3, '1-0': 3 });
  assert.deepEqual(journal.paths, { '0-0': '22', '1-0': '32', '1-1': '1' });
  await page.locator('#redo').tap();
  assert.equal((await sprout()).paths['1-0'], '321');
  assert.equal(await page.locator('#redo').isEnabled(), false);
  const film = await load('street-standin', 'boopland-street-standin-v1', {
    plans: [null, 2], complete: [true, true],
    history: [[0, 1, 1, 4, 4, 8]], future: [[5, 4]]
  });
  assert.deepEqual((await film()).plans.slice(0, 2), [4, 2]);
  await page.locator('#undo').tap();
  assert.equal((await film()).plans[0], 1);
  await page.locator('#redo').tap();
  await page.locator('#redo').tap();
  assert.equal((await film()).plans[0], 5);
  assert.deepEqual((await film()).complete.slice(0, 2), [true, true]);
}

async function retainLongAttempt(page) {
  await openGame(page, 'river-ribbon');
  const read = () => page.evaluate(() => JSON.parse(localStorage.getItem('boopland:river-ribbon:v1')));
  await page.locator('#sheets').tap();
  await page.locator('[data-level="24"]').tap();
  const book = await read();
  const first = book.pages[24].history[0].state;
  // An old save at the 180-frame limit starts two flips after the initial state.
  book.pages[24].history = Array.from({ length: 180 }, (_, i) => {
    const state = first.slice();
    state[state.length - 1] ^= i % 2;
    return { n: i + 2, state };
  });
  book.stamp = { toString: 0 };
  await page.evaluate(b => localStorage.setItem('boopland:river-ribbon:v1', JSON.stringify(b)), book);
  await page.reload();
  await page.waitForFunction(() => !window.BooplandLoader);
  assert.equal((await read()).pages[24].history.at(-1).n, 181);
  await page.locator('#undo').tap();
  await page.locator('#undo').tap();
  await page.locator('#board').press('r');
  await page.reload();
  await page.waitForFunction(() => !window.BooplandLoader);
  const current = (await read()).pages[24];
  assert.equal(current.history.at(-1).n, 180);
  assert.equal(current.history.length, 179);
  assert.deepEqual(current.future, []);
}


async function translatedPickers(page) {
  for (const [game, menu, list, stage, label] of [
    ['umbrella-hitch', '#map', '.grid button', 12, '#area'],
    ['tube-kitty', '#choose', '#levels button', 20, '#name'],
    ['glider-mail', '#routes', '#panel .grid button', 20, '#routeNo'],
    ['beetle-rider', '#levels', '.levelGrid button', 24, '#levels'],
    ['crooked-paddle', '#levels', '.levelGrid button', 24, '#levels'],
    ['yesterday-me', '#levels', '.level-choice', 24, '']
  ]) {
    await page.setViewportSize({ width: 568, height: 320 });
    await openGame(page, game);
    await page.locator(menu).click();
    if (game === 'glider-mail') await page.locator('#panel .switch button').last().click();
    const choices = page.locator(list);
    const last = choices.last();
    await last.waitFor();
    assert.equal(await choices.count(), stage, game);
    await last.evaluate(b => {
      b.scrollIntoView({ block: 'nearest', behavior: 'instant' });
      b.focus();
    });
    for (const lang of ['de', 'zh-CN']) {
      if (lang === 'zh-CN') await page.setViewportSize({ width: 320, height: 568 });
      await page.evaluate(l => window.BooplandI18n.setLanguage(l, false), lang);
      await page.waitForFunction(([lang, selector]) => {
        const b = Array.from(document.querySelectorAll(selector)).at(-1);
        if (!b || document.documentElement.lang !== lang || document.activeElement !== b) return false;
        const r = b.getBoundingClientRect();
        return b.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
      }, [lang, list]);
      if (game === 'glider-mail') {
        assert.equal(await page.locator('#panel .switch button').last().getAttribute('aria-pressed'), 'true');
      }
    }
    await page.keyboard.press('Enter');
    await last.waitFor({ state: 'hidden' });
    if (label) {
      assert.equal(Number((await page.locator(label).innerText()).match(/\d+/)?.[0]), stage, game);
    }
    if (game === 'glider-mail') assert.match(await page.locator('body').innerText(), /竞速/);
  }
}

async function preserveNewChoice(page) {
  await openGame(page, 'yesterday-me');
  await page.locator('#levels').click();
  const choice = page.locator('.level-choice');
  await choice.last().focus();
  // A new key event cancels restoration, even within the same frame.
  const result = await page.evaluate(async () => {
    window.BooplandI18n.setLanguage('de', false);
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp' }));
    const first = document.querySelector('.level-choice');
    first.focus();
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    return document.activeElement === first;
  });
  assert.ok(result);
}

async function drawingTargets(page) {
  // Sample the actual pads. Decorative paths often have much smaller painted bounds.
  for (const [game, key, count] of [
    ['golden-detour', '10', 3],
    ['stamp-rivals', '1', 4],
    ['spare-the-wing', '1', 3]
  ]) {
    await page.setViewportSize({ width: 320, height: 568 });
    await openGame(page, game);
    const targets = page.locator('#stage svg [data-choice]:has(rect[fill=transparent])');
    assert.ok(await targets.count() >= count, game);
    assert.deepEqual(await targets.evaluateAll(nodes => {
      const misses = [];
      for (const el of nodes) {
        const pads = el.querySelectorAll('rect[fill=transparent]');
        for (const pad of pads) {
          const r = pad.getBoundingClientRect();
          for (const x of [0.15, 0.5, 0.85]) {
            for (const y of [0.15, 0.5, 0.85]) {
              const top = document.elementFromPoint(r.x + r.width * x, r.y + r.height * y);
              if (!el.contains(top)) misses.push([el.dataset.choice, x, y]);
            }
          }
        }
      }
      return misses;
    }), [], game);
    await page.locator('#stage').evaluate(el => {
      el.addEventListener('click', e => {
        const target = e.target.closest('[data-choice]');
        if (target) el.dataset.activated = target.dataset.choice;
      });
    });
    const pad = page.locator('#stage [data-choice="' + key + '"] rect[fill=transparent]').first();
    const box = await pad.boundingBox();
    await page.touchscreen.tap(box.x + box.width * 0.18, box.y + box.height / 2);
    assert.equal(await page.locator('#stage').getAttribute('data-activated'), key, game);
  }
  // Both branches have wide strokes. Touch an overlap where the upper branch
  // painted last is farther from the finger than the lower one.
  await openGame(page, 'scent-trail');
  for (const [index, fraction] of [[2, 0.2], [4, 0.2], [0, 0.95], [1, 0.95]]) {
    const xy = await page.locator('#stage [data-choice="' + index + '"] path[stroke=transparent]').first().evaluate((el, t) => {
      const p = el.getPointAtLength(el.getTotalLength() * t).matrixTransform(el.getScreenCTM());
      return [p.x, p.y];
    }, fraction);
    await page.touchscreen.tap(...xy);
    assert.match(await page.locator('#buttons [data-choice="go"]').innerText(), /加香/);
    await page.locator('#stage [data-choice="' + index + '"]').first().tap();
    assert.doesNotMatch(await page.locator('#buttons [data-choice="go"]').innerText(), /加香/);
  }
}

async function main() {
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome' });
  try {
    for (const check of [retry, essentialArtwork, routeArtwork, restoredArtwork, aquariumPurchases, wardrobeBackdrops, searchReturn, quickSwipe, menuKeys, secondaryAction, interruptedTouch, oneMove, busyToolbar, boardReview, twoPlayers, challengeLink, workshop, shadowTargets, chapterNavigation, turnCheckpoint, settingsInOtherTab, confirmationState, keepTurnFocus, loanDates, printAlbum, makerDraft, helpFromStart, scoreInOtherTab, battleEditor, stickTargets, letterKeys, wetPainting, currentStages, loopCode, riverHint, sunlitTransfer, folioDrafts, streetWaypoint, auctionModes, towerProjection, bladePreview, sproutRedo, filmEdits, twoPhotos, keyBlueprint, icingTurn, postOffice, galleryPlayback, noteLines, paperControls, cupReplay, albumProjection, nestControls, fishTank, recoverStudio, recoverRewards, staleSpeed, endOfMap, rallyMedals, wideLevelLists, drawingTargets, translatedPickers, preserveNewChoice, translatedReview, scoreLabels, multilingualShortcuts, changingDay, dailyWin, unreadSave, recoverDrafts, recoverWins, restoreTurnRoutes, undoFromKeyboard, recoverPaperJournal, restoreRouteData, retainLongAttempt, switchWindow]) {
      await fixture(browser, check);
      console.log('OK', check.name);
    }
  } finally {
    await browser.close();
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
