'use strict';
// Optional real Chromium verification; no npm install or runtime dependency for the game.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const http = require('node:http');
const { pathToFileURL } = require('node:url');
const E = require('./engine.js');
const messages = require('./translations.js');
const output = process.env.KLONDIKE_QA || path.join(__dirname, 'verification');
const temporary = path.join(output, '.browser-tmp');
process.env.TEMP = temporary;
process.env.TMP = temporary;
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const SAVE = 'boopland-klondike-v1';
const fileURL = pathToFileURL(path.join(__dirname, 'index.html')).href;

let browser;
const records = [];
before(async () => {
  await fs.mkdir(temporary, { recursive: true });
  await fs.mkdir(output, { recursive: true });
  browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
});
after(async () => { const version = browser?.version(); await browser?.close(); await fs.writeFile(path.join(output, 'browser-report.json'), JSON.stringify({ browser: 'Chromium headless', version, records }, null, 2)); });

const id = (s, r) => s * 13 + r - 1;
function fixture({ tableau = [], foundations = [[], [], [], []], waste = [], draw = 1 } = {}) {
  const s = E.create(20261201, draw);
  s.tableau = Array.from({ length: 7 }, (_, i) => Array.isArray(tableau[i]) ? { cards: tableau[i], faceUp: 0 } : tableau[i] || { cards: [], faceUp: 0 });
  s.foundations = foundations;
  s.waste = waste;
  const used = [...waste, ...foundations.flat(), ...s.tableau.flatMap(p => p.cards)];
  s.stock = Array.from({ length: 52 }, (_, c) => c).filter(c => !used.includes(c));
  assert.ok(E.validate(s));
  return { version: 1, present: s, history: [] };
}
function almostWon() {
  return fixture({ tableau: [0, 1, 2, 3].map(s => [id(s, 13)]), foundations: Array.from({ length: 4 }, (_, s) => Array.from({ length: 12 }, (_, r) => id(s, r + 1))) });
}
async function open({ session, stored, journey = 0, lang = 'zh-CN', viewport = { width: 390, height: 844 }, blocked = false, corrupt = false, url = fileURL } = {}) {
  const context = await browser.newContext({ viewport, hasTouch: true, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('requestfailed', request => errors.push(`request: ${request.url()}`));
  if (blocked) await context.addInitScript(() => Object.defineProperty(window, 'localStorage', { configurable: true, get() { throw new DOMException('Blocked for test', 'SecurityError'); } }));
  if (session || stored || corrupt) await context.addInitScript(({ key, value }) => {
    if (!sessionStorage.getItem('klondike-test-seeded')) {
      localStorage.setItem(key, value);
      sessionStorage.setItem('klondike-test-seeded', 'yes');
    }
  }, { key: SAVE, value: corrupt ? '{broken' : JSON.stringify(stored ?? { format: 1, game: session, elapsed: 0, journey }) });
  await page.goto(`${url}?lang=${lang}`);
  await page.waitForSelector('.card');
  await page.waitForFunction(() => document.querySelectorAll('#board .column-number').length === 7);
  return { page, context, async done() { await context.close(); assert.deepEqual(errors, []); } };
}
async function saved(page) { return page.evaluate(key => JSON.parse(localStorage.getItem(key)), SAVE); }
async function cardClick(page, card) { await page.locator(`.board button[data-card="${card}"]`).click({ position: { x: 7, y: 5 } }); }

test('file:// boot, real touch selection and run movement reveal a hidden card', async () => {
  const start = fixture({ tableau: [[id(0, 7)], { cards: [id(1, 9), id(1, 6), id(2, 5)], faceUp: 1 }] });
  const { page, done } = await open({ session: start });
  await page.locator('[data-peek="1"]').tap();
  assert.equal(await page.locator('#peek-cards button').count(), 2);
  await page.locator('#peek-cards button').first().tap();
  await page.locator(`button[data-card="${id(0, 7)}"]`).tap();
  const result = await saved(page);
  assert.deepEqual(result.game.present.tableau[0].cards, [id(0, 7), id(1, 6), id(2, 5)]);
  assert.deepEqual(result.game.present.tableau[1], { cards: [id(1, 9)], faceUp: 0 });
  await page.locator('#undo').tap();
  assert.deepEqual((await saved(page)).game, start);
  await done();
});

test('draw-three, recycling, keyboard undo, save and refresh preserve exact order', async () => {
  const { page, done } = await open();
  await page.locator('#new-game').click();
  await page.locator('input[value="3"]').check();
  await page.locator('#deal').click();
  const first = await saved(page);
  assert.equal(first.game.present.draw, 3);
  await page.keyboard.press('d');
  assert.equal((await saved(page)).game.present.waste.length, 3);
  await page.keyboard.press('u');
  assert.deepEqual((await saved(page)).game, first.game);
  for (let i = 0; i < 9; i++) await page.keyboard.press('d');
  const cycled = await saved(page);
  assert.equal(cycled.game.present.passes, 1);
  assert.deepEqual(cycled.game.present.stock, first.game.present.stock);
  await page.reload();
  assert.deepEqual((await saved(page)).game, cycled.game);
  assert.ok((await page.locator('#message').innerText()).includes('续'));
  await page.keyboard.press('u');
  assert.equal((await saved(page)).game.present.stock.length, 0);
  await done();
});

test('double-click foundation move, legal hint and keyboard navigation work', async () => {
  const start = fixture({ tableau: [[id(0, 1)], [id(0, 7)], [id(1, 6)]] });
  const { page, done } = await open({ session: start });
  await page.locator(`button[data-card="${id(0, 1)}"]`).dblclick({ position: { x: 7, y: 5 } });
  assert.deepEqual((await saved(page)).game.present.foundations[0], [id(0, 1)]);
  await page.keyboard.press('h');
  assert.ok(await page.locator('.hinted').count() >= 1);
  await page.keyboard.press('h');
  assert.ok(await page.locator('.hinted').count() >= 2);
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('.selected').count(), 0);
  await page.locator('[data-action="draw"]').focus();
  await page.keyboard.press('ArrowRight');
  assert.notEqual(await page.evaluate(() => document.activeElement.dataset.action), 'draw');
  await page.keyboard.press('d');
  assert.equal((await saved(page)).game.present.moves, 2);
  await done();
});

test('illegal moves preserve state, and empty columns accept kings through clicks', async () => {
  const start = fixture({ tableau: [[id(0, 7)], [id(2, 6)], [id(1, 13)]] });
  const { page, done } = await open({ session: start });
  await cardClick(page, id(2, 6));
  const emptyColumn = page.locator('.tableau-slot[data-to=\'{"zone":"tableau","index":3}\']');
  await emptyColumn.click();
  assert.deepEqual((await saved(page)).game, start);
  assert.ok((await page.locator('#message').innerText()).includes('放不下'));
  await cardClick(page, id(1, 13));
  await emptyColumn.click();
  assert.deepEqual((await saved(page)).game.present.tableau[3].cards, [id(1, 13)]);
  await done();
});

test('win, undo victory, next pages, draw-three final page and notebook restart', async () => {
  for (let journey = 0; journey < 3; journey++) {
    const { page, done } = await open({ session: almostWon(), journey });
    await page.locator('#collect').click();
    assert.equal((await saved(page)).game.present.status, 'won');
    assert.ok(await page.locator('#result-dialog').isVisible());
    assert.equal(await page.locator('#stamps .earned').count(), journey + 1);
    assert.equal(await page.locator('#stamps .pending').count(), 2 - journey);
    await page.locator('#result-undo').click();
    assert.equal((await saved(page)).game.present.status, 'playing');
    assert.equal((await saved(page)).journey, journey);
    await page.locator('#collect').click();
    await page.locator('#next').click();
    const next = await saved(page);
    assert.equal(next.journey, (journey + 1) % 3);
    assert.equal(next.game.present.draw, journey === 1 ? 3 : 1);
    assert.equal(next.game.present.moves, 0);
    assert.equal(next.game.history.length, 0);
    await done();
  }
});

test('end deal, undo loss and replay restore the same initial deal', async () => {
  const { page, done } = await open();
  const original = await saved(page);
  await page.keyboard.press('d');
  await page.locator('#new-game').click();
  await page.locator('#giveup').click();
  await page.locator('#confirm-giveup').click();
  assert.equal((await saved(page)).game.present.status, 'lost');
  await page.locator('#result-undo').click();
  assert.equal((await saved(page)).game.present.status, 'playing');
  assert.equal((await saved(page)).game.present.moves, 1);
  await page.locator('#new-game').click();
  await page.locator('#retry').click();
  const retried = await saved(page);
  assert.deepEqual(retried.game, original.game);
  assert.equal(retried.elapsed, 0);
  await done();
});

test('refresh after a win or unfinished deal restores the result and keeps undo available', async () => {
  for (const ending of ['won', 'lost']) {
    const { page, done } = await open({ session: almostWon(), journey: 1 });
    if (ending === 'won') await page.locator('#collect').click();
    else {
      await page.locator('#new-game').click();
      await page.locator('#giveup').click();
      await page.locator('#confirm-giveup').click();
    }
    const ended = (await saved(page)).game;
    await page.reload();
    assert.ok(await page.locator('#result-dialog').isVisible());
    assert.deepEqual((await saved(page)).game, ended);
    assert.equal((await saved(page)).game.present.status, ending);
    assert.equal((await saved(page)).journey, 1);
    await page.locator('#result-undo').click();
    assert.deepEqual((await saved(page)).game, almostWon());
    await done();
  }
});

test('a damaged active table preserves an independent parked deal and both draw statistics', async () => {
  const game = fixture({tableau:[[id(0,13)]]}), record = wins => ({ wins, closed:0, solo:0, fast:0, least:0 });
  const stored = { format:1, game:null, elapsed:30, journey:1,
    slots:{ classic:{ game, elapsed:8, edition:{kind:'classic'} } },
    stats:{1:record(3),3:record(2)} };
  const {page, done} = await open({stored});
  try {
    for (let i=0; i<2; i++) {
      const actual = await saved(page);
      assert.equal(actual.journey, 1);
      assert.equal(actual.stats[1].wins, 3);
      assert.equal(actual.stats[3].wins, 2);
      assert.deepEqual(actual.game, game);
      assert.equal(actual.edition.kind, 'classic');
      assert.deepEqual(actual.slots, {});
      if (i===0) { await page.reload(); await page.waitForSelector('.card'); }
    }
  } finally { await done(); }
});

test('blocked storage and a corrupted save both leave a playable game', async () => {
  for (const options of [{ blocked: true }, { corrupt: true }]) {
    const { page, done } = await open(options);
    assert.ok((await page.locator('#message').innerText()).includes(options.blocked ? '无法保存' : '无法读取'));
    await page.locator('[data-action="draw"]').tap();
    assert.equal(await page.locator('#moves').innerText(), '1');
    await page.locator('#undo').tap();
    assert.equal(await page.locator('#moves').innerText(), '0');
    assert.ok((await page.locator('.back').getAttribute('href')).includes('lang=zh-CN'));
    await done();
  }
});

test('language changes retain the deal and translate titles, dialogs, hints and labels', async () => {
  const { page, done } = await open();
  await page.keyboard.press('d');
  const baseline = (await saved(page)).game;
  for (const lang of Object.keys(messages)) {
    await page.evaluate(lang => window.BooplandI18n.setLanguage(lang), lang);
    assert.equal(await page.title(), messages[lang].pageTitle);
    assert.equal(await page.locator('html').getAttribute('lang'), lang);
    assert.deepEqual((await saved(page)).game, baseline);
    assert.equal(await page.getByRole('button', { name: messages[lang].undo, exact: true }).getAttribute('id'), 'undo');
    assert.ok((await page.locator('.back').getAttribute('href')).includes(`lang=${lang}`));
    await page.locator('#help').click();
    assert.equal(await page.locator('#help-title').innerText(), messages[lang].helpTitle);
    await page.keyboard.press('Escape');
    await page.keyboard.press('h');
    const invalid = await page.locator('[aria-label]').evaluateAll(elements => elements.map(e => e.getAttribute('aria-label')).filter(text => /klondike\.|\{\w+\}/.test(text)));
    assert.deepEqual(invalid, []);
  }
  await done();
});

test('timer pauses in dialogs and does not charge time before the first move', async () => {
  const { page, done } = await open();
  await page.waitForTimeout(1100);
  assert.equal(await page.locator('#timer').innerText(), '00:00');
  await page.keyboard.press('d');
  await page.waitForTimeout(1200);
  assert.notEqual(await page.locator('#timer').innerText(), '00:00');
  await page.locator('#help').click();
  const paused = await page.locator('#timer').innerText();
  await page.waitForTimeout(1200);
  assert.equal(await page.locator('#timer').innerText(), paused);
  await done();
});

test('the illustrated deck loads and all three waste ranks remain visible after rotation', async () => {
  const { page, done } = await open({ session: E.createSession(29, 3) });
  await page.locator('.stock').tap();
  await page.evaluate(async () => {
    for (const selector of ['.back-card', '.portrait', '.pip']) {
      const url = getComputedStyle(document.querySelector(selector)).backgroundImage.match(/url\("([^"]+)"\)/)[1];
      const image = new Image();
      image.src = url;
      await image.decode();
    }
  });
  for (const [width, height] of [[320, 568], [568, 320], [1280, 720]]) {
    await page.setViewportSize({ width, height });
    await page.waitForFunction(() => document.querySelector('.board').classList.contains('sideways') === (innerHeight === 320));
    const visible = await page.evaluate(() => {
      const faces = [...document.querySelectorAll('.ghost, [data-from*=waste]')];
      return faces.map((card, i) => {
        const rank = card.querySelector('.corner').getBoundingClientRect();
        const next = faces[i+1] || document.querySelector('.foundation-slot');
        return rank.right <= next.getBoundingClientRect().left && rank.height > 0;
      });
    });
    assert.deepEqual(visible, [true, true, true]);
  }
  await done();
});

test('nine viewports × fourteen languages fit the viewport and keep board controls visible', async () => {
  const views = [[320, 568], [360, 640], [390, 844], [568, 320], [844, 390], [768, 1024], [1024, 768], [1280, 720], [1920, 1080]];
  const { page, done } = await open({ session: E.createSession(29, 3) });
  for (const [width, height] of views) {
    await page.setViewportSize({ width, height });
    for (const lang of Object.keys(messages)) {
      await page.evaluate(lang => window.BooplandI18n.setLanguage(lang), lang);
      await page.waitForTimeout(35);
      const layout = await page.evaluate(() => {
        const out = [...document.querySelectorAll('.board button,.pile-label,.controls button,.ribbon button,.back,#help,.scorebar,h1')].filter(el => {
          const r = el.getBoundingClientRect();
          return r.left < -.5 || r.top < -.5 || r.right > innerWidth + .5 || r.bottom > innerHeight + .5 ||
            (el.matches('.pile-label') && el.scrollWidth > el.clientWidth + 1);
        }).map(el => el.getAttribute('aria-label') || el.textContent);
        return { overflowX: document.documentElement.scrollWidth > innerWidth, overflowY: document.documentElement.scrollHeight > innerHeight, out };
      });
      assert.deepEqual(layout, { overflowX: false, overflowY: false, out: [] }, `${width}×${height} ${lang}`);
      records.push({ viewport: `${width}x${height}`, language: lang, layout: 'passed' });
    }
    await page.evaluate(() => window.BooplandI18n.setLanguage('zh-CN'));
    await page.screenshot({ path: path.join(output, `layout-${width}x${height}.png`) });
  }
  await done();
});

test('deep columns stay contained in landscape and their inspector can select buried cards', async () => {
  const session = fixture({ tableau: Array.from({ length: 4 }, (_, c) => Array.from({ length: 13 }, (_, i) => id((c + i) % 4, 13 - i))) });
  const { page, done } = await open({ session, viewport: { width: 568, height: 320 }, lang: 'de' });
  await page.locator('[data-peek="0"]').tap();
  assert.equal(await page.locator('#peek-cards button').count(), 13);
  await page.locator('#peek-cards button').first().tap();
  assert.equal(await page.locator('.selected').count(), 13);
  assert.equal(await page.locator('.target').count(), 3);
  await page.waitForTimeout(200);
  await page.screenshot({ path: path.join(output, 'deep-column-568x320-de.png') });
  await page.locator('.tableau-slot[data-to=\'{"zone":"tableau","index":4}\']').click();
  assert.equal((await saved(page)).game.present.tableau[4].cards.length, 13);
  await page.locator('#collect').click();
  assert.equal((await saved(page)).game.present.status, 'won');
  await page.screenshot({ path: path.join(output, 'victory-568x320-de.png') });
  await done();
});

test('a local static server also loads the game using only relative game and shared scripts', async () => {
  const root = path.resolve(__dirname, '../..');
  const server = http.createServer(async (req, res) => {
    const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    const target = path.resolve(root, `.${pathname}`);
    if (!target.startsWith(`${root}${path.sep}`)) { res.writeHead(403); res.end(); return; }
    try {
      const content = await fs.readFile(target);
      const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' }[path.extname(target)] || 'application/octet-stream';
      res.setHeader('content-type', mime); res.end(content);
    } catch { res.writeHead(404); res.end(); }
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  try {
    const { page, done } = await open({ url: `http://127.0.0.1:${server.address().port}/games/klondike/index.html`, lang: 'fr' });
    await page.locator('[data-action="draw"]').click();
    assert.equal(await page.locator('#moves').innerText(), '1');
    assert.ok((await page.locator('.back').getAttribute('href')).endsWith('/games.html?lang=fr'));
    await done();
  } finally { await new Promise(resolve => server.close(resolve)); }
});
