/* Real headless Chrome checks. Uses an existing Playwright installation, never installs one. */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const { pathToFileURL } = require('node:url');
const { chromium } = require(process.env.PENCIL_KAKURO_PLAYWRIGHT || 'playwright');
const E = require('./engine.js');
const records = require('./puzzles.js');
const messages = require('./translations.js');
const STORE = 'boopland-pencil-kakuro-v1';
const out = process.env.PENCIL_KAKURO_OUT || path.join(__dirname, 'test-results'); fs.mkdirSync(out, { recursive: true });
const file = pathToFileURL(path.join(__dirname, 'index.html')).href;
const results = { checks: [], viewports: [], screenshots: [], errors: [] };
function passed(name) { results.checks.push(name); console.log('PASS', name); }
function measure() {
  const controls = [...document.querySelectorAll('.game-shell button,.game-shell a')];
  const outside = [], covered = [];
  for (const e of controls) {
    const r = e.getBoundingClientRect(); if (!r.width || !r.height) continue;
    if (r.x < -1 || r.y < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) outside.push(e.id || e.dataset.cell || e.className);
    const hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
    if (!e.disabled && hit !== e && !e.contains(hit)) covered.push(e.id || e.dataset.cell || e.className);
  }
  const r = document.querySelector('.white').getBoundingClientRect();
  return { viewport: [innerWidth, innerHeight], page: [document.documentElement.scrollWidth, document.documentElement.scrollHeight], outside, covered, cell: [r.width, r.height] };
}
async function main() {
  const browser = await chromium.launch({ headless: true, executablePath: process.env.PENCIL_KAKURO_CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe', args: ['--disable-gpu'] });
  let server;
  try {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
    let page = await context.newPage();
    page.on('pageerror', error => results.errors.push(error.message));
    page.on('requestfailed', request => results.errors.push(request.url() + ' ' + request.failure().errorText));
    async function go(lang = 'zh-CN') { await page.goto(file + '?lang=' + lang); await page.locator('.white').first().waitFor(); }
    async function close() { if (await page.locator('#dialog').evaluate(d => d.open)) await page.locator('#dialog-close').click(); }
    async function saved() { return page.evaluate(key => JSON.parse(localStorage.getItem(key)), STORE); }
    async function game() { const s = await saved(); return s.games[s.activeId]; }
    async function choose(id) {
      await close(); await page.locator('#library').click(); await page.locator('[data-level="' + id.split('-')[0] + '"]').click();
      await page.locator('[data-puzzle="' + id + '"]').click(); await close();
    }
    async function layout(label) {
      await page.waitForTimeout(105);
      const m = await page.evaluate(measure);
      assert.deepEqual(m.page, m.viewport, label + ' no page scrolling');
      assert.deepEqual(m.outside, [], label + ' visible controls');
      assert.deepEqual(m.covered, [], label + ' clickable controls');
      assert.ok(Math.abs(m.cell[0] - m.cell[1]) < 1.1, label + ' square cells');
      results.viewports.push({ label, ...m });
    }
    await go();
    assert.equal(await page.locator('#dialog').evaluate(d => d.open), true);
    await page.locator('#dialog-primary').tap();
    const first = E.buildPuzzle(records[0]), cell = first.white[0], wrong = first.solution[cell] === 9 ? 8 : 9;
    await page.locator('[data-cell="' + cell + '"]').tap(); await page.locator('[data-digit="' + wrong + '"]').tap();
    await page.locator('#check').tap(); assert.ok((await page.locator('#status').innerText()).includes('!'));
    assert.ok(await page.locator('[data-cell="' + cell + '"]').evaluate(e => e.classList.contains('conflict')));
    await page.locator('#undo').tap(); assert.equal((await game()).values[cell], 0);
    passed('Touch entry, incorrect-answer check and undo');
    await page.locator('#notes').tap(); await page.locator('[data-digit="3"]').tap(); await page.locator('[data-digit="7"]').tap();
    assert.equal((await game()).notes[cell], E.bit(3) | E.bit(7));
    await page.reload(); assert.equal((await game()).notes[cell], E.bit(3) | E.bit(7)); assert.equal((await game()).noteMode, true);
    await page.keyboard.press('Control+z'); assert.equal((await game()).notes[cell], E.bit(3));
    await page.keyboard.press('Delete'); assert.equal((await game()).notes[cell], 0);
    await page.keyboard.press('n'); assert.equal((await game()).noteMode, false);
    await page.locator('[data-cell="' + cell + '"]').click(); await page.keyboard.press('ArrowRight');
    assert.notEqual((await game()).selected, cell);
    passed('Notes, reload continuation, keyboard shortcuts and arrow navigation');
    await page.locator('#hint').click();
    for (let step = 0; step < 2; step++) await page.locator('#dialog-primary').click();
    assert.ok(await page.locator('.hint-number').isVisible()); await page.locator('#dialog-primary').click();
    const hinted = await game(); assert.equal(hinted.hintsUsed, 1);
    for (const i of first.white) if (hinted.values[i]) assert.equal(hinted.values[i], first.solution[i]);
    await page.locator('#undo').click(); assert.equal((await game()).hintsUsed, 0);
    passed('Three-stage hint, correct application and undo');
    await page.locator('#pause').click(); const clock = await page.locator('#clock').innerText();
    await page.waitForTimeout(1250); assert.equal(await page.locator('#clock').innerText(), clock);
    await page.locator('#dialog-primary').click();
    await page.locator('#menu').click(); await page.locator('#menu-restart').click(); await page.locator('#dialog-primary').click();
    const restarted = await game(); assert.equal(restarted.elapsed, 0); assert.equal(restarted.history.length, 0); assert.ok(restarted.values.every(v => !v));
    passed('Pause and confirmed restart clear only the active attempt');
    async function finishCurrent() {
      const id = (await saved()).activeId, puzzle = E.buildPuzzle(records.find(r => r.id === id));
      if ((await game()).noteMode) await page.locator('#notes').click();
      for (const i of puzzle.white) { await page.locator('[data-cell="' + i + '"]').click(); await page.keyboard.press(String(puzzle.solution[i])); }
      assert.equal((await game()).status, 'solved'); assert.equal(await page.locator('#dialog').evaluate(d => d.open), true);
    }
    await finishCurrent(); assert.ok((await saved()).completed['easy-01']);
    await page.reload(); assert.equal((await game()).status, 'solved');
    await page.locator('#dialog-secondary').click(); await page.locator('#undo').click(); assert.equal((await game()).status, 'playing');
    const last = first.white.at(-1); await page.locator('[data-cell="' + last + '"]').click(); await page.keyboard.press(String(first.solution[last]));
    await page.locator('#dialog-primary').click(); assert.equal((await saved()).activeId, 'easy-02');
    passed('Victory, solved-save resume, undo victory and next puzzle');
    await page.locator('#menu').click(); await page.locator('#menu-surrender').click(); await page.locator('#dialog-primary').click();
    assert.equal((await game()).status, 'revealed'); assert.equal((await saved()).completed['easy-02'], undefined);
    await page.reload(); assert.equal((await game()).status, 'revealed');
    await page.locator('#dialog-primary').click(); assert.equal((await game()).status, 'playing');
    passed('Surrender gives no completion credit and can restart after reload');
    await page.locator('#library').click(); await page.locator('#start-route').click();
    assert.equal((await saved()).route.position, 0); await finishCurrent();
    await page.locator('#dialog-primary').click(); assert.equal((await saved()).route.position, 1);
    await page.reload(); assert.equal((await saved()).route.position, 1); await finishCurrent();
    await page.locator('#dialog-primary').click(); assert.equal((await saved()).route.position, 2); await finishCurrent();
    assert.ok((await page.locator('#dialog-content').innerText()).includes(messages['zh-CN'].routeComplete));
    await page.locator('#dialog-primary').click(); assert.equal((await saved()).route, null);
    passed('Full easy → medium → hard route, including mid-route reload');
    await choose('hard-08');
    const sizes = [[320,568],[360,640],[390,844],[568,320],[844,390],[768,1024],[1024,768],[1280,720],[1920,1080]];
    for (const [width,height] of sizes) { await page.setViewportSize({ width, height }); await layout('hard zh-CN ' + width + 'x' + height); }
    for (const lang of Object.keys(messages)) {
      await go(lang); await close();
      assert.equal(await page.locator('html').getAttribute('lang'), lang);
      assert.equal(await page.title(), messages[lang].pageTitle);
      assert.ok((await page.locator('.back').getAttribute('href')).includes('lang=' + lang));
      await page.locator('#notes').click(); assert.equal(await page.locator('#status').innerText(), messages[lang].notesOn);
      await page.locator('#notes').click();
      for (const [width,height] of [[320,568],[568,320],[844,390]]) { await page.setViewportSize({ width,height }); await layout(lang + ' ' + width + 'x' + height); }
      await page.locator('#help').click();
      const dialog = await page.evaluate(() => { const d = document.querySelector('dialog').getBoundingClientRect(), a = document.querySelector('#dialog-actions').getBoundingClientRect(), l = document.querySelector('.dialog-back').getBoundingClientRect(); return { right: d.right, bottom: d.bottom, actions: a.bottom, lobby: l.bottom, width: innerWidth, height: innerHeight }; });
      assert.ok(dialog.right <= dialog.width && dialog.bottom <= dialog.height && dialog.actions <= dialog.height && dialog.lobby <= dialog.height);
      assert.equal(await page.locator('#dialog-title').innerText(), messages[lang].helpTitle); await close();
      assert.ok(!(await page.locator('body').innerText()).includes('pencilKakuro.'));
    }
    passed('Eight locale titles, dynamic messages, return links and short-screen dialogs');
    await go('zh-CN'); await close();
    for (const [name,width,height] of [['desktop',1280,720],['portrait',390,844],['landscape',568,320]]) {
      await page.setViewportSize({width,height}); await layout('capture ' + name);
      const target = path.join(out, name + '.png'); await page.screenshot({path:target}); results.screenshots.push(path.basename(target));
    }
    await choose('easy-03');
    for (const [width,height] of [[320,568],[568,320],[1280,720]]) { await page.setViewportSize({width,height}); await layout('rectangular ' + width + 'x' + height); }
    const preRoutePuzzle = E.buildPuzzle(records.find(r => r.id === (records[2].id)));
    await page.locator('.white').first().click(); await page.keyboard.press(String(preRoutePuzzle.solution[preRoutePuzzle.white[0]]));
    const preRouteValues = (await game()).values;
    await page.locator('#library').click(); await page.locator('#start-route').click();
    assert.deepEqual((await game()).values, preRouteValues);
    passed('Entering a trail preserves an unfinished puzzle');
    for (const lang of Object.keys(messages)) {
      await page.evaluate(locale => BooplandI18n.setLanguage(locale, false), lang);
      for (const [width,height] of [[320,568],[568,320]]) { await page.setViewportSize({width,height}); await layout('active route ' + lang + ' ' + width + 'x' + height); }
    }
    passed(results.viewports.length + ' viewport layouts: no page overflow, square cells and reachable controls');
    await page.evaluate(() => BooplandI18n.setLanguage('zh-CN', false));
    const beforeCandidates = await game(), nextBlank = E.buildPuzzle(records.find(r => r.id === beforeCandidates.puzzleId)).white.find(i => !beforeCandidates.values[i]);
    await page.locator('[data-cell="' + nextBlank + '"]').click();
    await page.locator('#menu').click(); await page.locator('#menu-candidates').click();
    const candidateSave = await game(), candidatePuzzle = E.buildPuzzle(records.find(r => r.id === candidateSave.puzzleId));
    assert.deepEqual(E.digits(candidateSave.notes[candidateSave.selected]), E.candidates(candidatePuzzle,candidateSave.values,candidateSave.selected));
    await page.locator('#undo').click(); assert.equal((await game()).notes[candidateSave.selected],0);
    passed('Selected-square candidate fill and undo through real menu controls');
    // Runtime language changes must not reset play or notes.
    await page.locator('.white').first().click(); await page.keyboard.press('1'); const before = (await game()).values;
    await page.evaluate(() => BooplandI18n.setLanguage('fr', false)); assert.deepEqual((await game()).values, before);
    assert.equal(await page.title(), messages.fr.pageTitle);
    passed('Live language change preserves play');
    // Storage denial affects both the common language module and the game.
    await context.close();
    const deniedContext = await browser.newContext({viewport:{width:320,height:568}});
    await deniedContext.addInitScript(() => { Object.defineProperty(Storage.prototype, 'getItem', { value() { throw new DOMException('Denied', 'SecurityError'); } }); Object.defineProperty(Storage.prototype, 'setItem', { value() { throw new DOMException('Denied', 'SecurityError'); } }); });
    const denied = await deniedContext.newPage(); denied.on('pageerror', e => results.errors.push(e.message));
    await denied.goto(file + '?lang=de'); await denied.locator('#dialog-primary').click();
    await denied.locator('.white').first().click(); await denied.keyboard.press('1');
    assert.equal(await denied.locator('.white').first().innerText(), '1');
    assert.equal(await denied.locator('#status').innerText(), messages.de.storageDisabled);
    assert.ok((await denied.locator('.back').getAttribute('href')).includes('lang=de'));
    await deniedContext.close(); passed('Denied localStorage still allows play and language-preserving return');
    const corruptContext = await browser.newContext();
    await corruptContext.addInitScript(key => localStorage.setItem(key, '{broken'), STORE);
    const broken = await corruptContext.newPage(); broken.on('pageerror', e => results.errors.push(e.message));
    await broken.goto(file + '?lang=en'); await broken.locator('#dialog-primary').click();
    assert.equal(await broken.locator('#status').innerText(), messages.en.corrupt);
    await broken.locator('.white').first().click(); await broken.keyboard.press('2'); assert.equal(await broken.locator('.white').first().innerText(),'2');
    await corruptContext.close(); passed('Corrupt save recovers to a playable new puzzle');
    const root = path.resolve(__dirname, '../..');
    server = http.createServer((req,res) => {
      const target = path.resolve(root, '.' + decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname));
      if (!target.startsWith(root + path.sep) || !fs.existsSync(target) || !fs.statSync(target).isFile()) { res.writeHead(404); res.end(); return; }
      res.setHeader('Content-Type', ({'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8'})[path.extname(target)] || 'application/octet-stream'); fs.createReadStream(target).pipe(res);
    });
    await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
    page = await browser.newPage();
    page.on('pageerror', error => results.errors.push(error.message));
    page.on('requestfailed', request => results.errors.push(request.url() + ' ' + request.failure().errorText));
    await page.goto('http://127.0.0.1:' + server.address().port + '/games/pencil-kakuro/index.html?lang=es');
    await page.locator('#dialog-primary').click(); await page.locator('.white').first().click(); await page.keyboard.press('1');
    assert.equal(await page.locator('.white').first().innerText(), '1'); assert.ok((await page.locator('.back').getAttribute('href')).endsWith('games.html?lang=es'));
    passed('Direct file:// and local HTTP both work without data fetch or CDN');
    assert.deepEqual(results.errors, []);
    passed('No JavaScript exceptions or failed game resource requests');
    results.status = 'passed';
  } finally {
    await browser.close();
    if (server) { server.closeAllConnections(); await new Promise(resolve => server.close(resolve)); }
    fs.writeFileSync(path.join(out,'browser-report.json'), JSON.stringify(results,null,2));
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
