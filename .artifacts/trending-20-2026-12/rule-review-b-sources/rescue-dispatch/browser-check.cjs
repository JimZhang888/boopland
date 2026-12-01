'use strict';
// Uses the preinstalled browser runtime; writes screenshots only to the OS temp directory.
const { chromium } = require('C:/Users/86137/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const fs = require('node:fs');
const os = require('node:os');
const base = pathToFileURL(path.join(__dirname, 'index.html')).href;
const output = fs.mkdtempSync(path.join(os.tmpdir(), 'rescue-dispatch-qa-'));
const browserErrors = [], requestErrors = [];
let checked = 0;
async function visibleInside(page, selector) {
  const info = await page.locator(selector).evaluate(el => { const r = el.getBoundingClientRect(); return { x: r.x, y: r.y, right: r.right, bottom: r.bottom, width: r.width, height: r.height, sw: el.scrollWidth, cw: el.clientWidth }; });
  const v = page.viewportSize();
  assert.ok(info.width > 0 && info.height > 0 && info.x >= -1 && info.y >= -1 && info.right <= v.width + 1 && info.bottom <= v.height + 1, `${selector} outside ${v.width}x${v.height}: ${JSON.stringify(info)}`);
}
async function layout(page, overlay) {
  const dimensions = await page.evaluate(() => ({ w: innerWidth, h: innerHeight, sw: document.documentElement.scrollWidth, sh: document.documentElement.scrollHeight }));
  assert.ok(dimensions.sw <= dimensions.w + 1 && dimensions.sh <= dimensions.h + 1, `page overflow ${JSON.stringify(dimensions)}`);
  for (const selector of overlay ? ['.modal', '.modal>footer a', '#modal-close', '#modal-actions button'] : ['.back', '.statusbar', '#advance', '#dispatch', '.mission-heading', '#requirements', '#crew', '#forecast']) await visibleInside(page, selector);
  if (overlay) assert.ok(await page.locator('.modal-content').evaluate(el => el.scrollHeight >= el.clientHeight));
  else assert.ok(await page.locator('.dispatch-paper').evaluate(el => {
    const parent = el.getBoundingClientRect();
    return [...el.children].filter(child => child.getClientRects().length).every(child => child.getBoundingClientRect().bottom <= parent.bottom + 1);
  }), 'dispatch paper content must not overlap footer');
}
async function run() {
  const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
  try {
    for (const lang of ['zh-CN', 'de']) for (const [width, height] of [[320, 568], [568, 320], [1280, 720], [768, 1024]]) {
      const context = await browser.newContext({ viewport: { width, height }, hasTouch: width < 800 });
      const page = await context.newPage();
      const input = width < 800 ? 'tap' : 'click';
      page.on('pageerror', e => browserErrors.push(e.message));
      page.on('console', msg => { if (msg.type() === 'error') browserErrors.push(msg.text()); });
      page.on('requestfailed', request => requestErrors.push(request.url()));
      await page.goto(base + '?lang=' + lang);
      await page.locator('#modal-actions button').waitFor();
      await layout(page, true);
      await page.screenshot({ path: path.join(output, `${lang}-${width}x${height}-welcome.png`) });
      assert.equal(await page.locator('html').getAttribute('lang'), lang);
      assert.ok((await page.locator('.modal>footer a').getAttribute('href')).includes('lang=' + lang));
      await page.locator('[data-modal-action=start]')[input]();
      await layout(page, false);
      await page.locator('[data-pin="0"]')[input]();
      await page.locator('[data-hero="aya"]')[input]();
      await page.locator('[data-pin="2"]')[input]();
      assert.match(await page.locator('#requirements').innerText(), /4 \/ 1/);
      assert.equal(await page.locator('#dispatch').isDisabled(), true);
      await page.locator('[data-pin="0"]')[input]();
      assert.match(await page.locator('#forecast').innerText(), /100%/);
      assert.equal(await page.locator('#dispatch').isDisabled(), false);
      await page.screenshot({ path: path.join(output, `${lang}-${width}x${height}-playing.png`) });
      await page.locator('#dispatch')[input]();
      assert.equal(await page.locator('[data-hero=aya]').isDisabled(), true);
      assert.equal(await page.evaluate(() => DispatchGame.getState().tasks[0].status), 'active');
      await page.locator('#advance').click({ clickCount: 2 });
      assert.equal(await page.evaluate(() => DispatchGame.getState().tick), 2);
      await page.locator('#advance').click();
      assert.equal(await page.evaluate(() => DispatchGame.getState().tasks[0].status), 'success');
      assert.equal(await page.locator('[data-hero=aya]').isDisabled(), true);
      await page.locator('#advance').click();
      assert.equal(await page.locator('[data-hero=aya]').isDisabled(), false);
      await page.locator('#mission-info').click();
      await layout(page, true);
      await page.locator('#modal-close').click();
      const saved = await page.evaluate(() => DispatchGame.getState());
      await page.reload();
      assert.deepEqual(await page.evaluate(() => DispatchGame.getState()), saved);
      await page.locator('[data-tab=team]').click();
      await page.locator('[data-upgrade=bikes]').click();
      assert.equal(await page.evaluate(() => DispatchGame.getState().upgrades.bikes), 1);
      await page.locator('[data-tab=journal]').click();
      assert.ok((await page.locator('#journal-content').innerText()).length > 80);
      await page.locator('#help').click();
      await layout(page, true);
      await page.locator('#modal-close').click();
      await page.locator('#restart').click();
      await page.locator('[data-modal-action=newGame]').click();
      assert.equal(await page.evaluate(() => DispatchGame.getState().phase), 'ready');
      await page.locator('[data-modal-action=start]').click();
      assert.equal(await page.evaluate(() => DispatchGame.getState().tick), 0);
      await context.close(); checked++;
      console.log(`PASS ${lang} ${width}x${height}: modal, dispatch, return, save, upgrades, restart`);
    }
    // Verify every dictionary is used in a real browser, including programmatic language changes.
    const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    const page = await context.newPage();
    page.on('pageerror', e => browserErrors.push(e.message));
    page.on('console', msg => { if (msg.type() === 'error') browserErrors.push(msg.text()); });
    await page.goto(base + '?lang=en');
    await page.locator('[data-modal-action=start]').click();
    for (const lang of ['zh-CN', 'en', 'ja', 'ko', 'fr', 'de', 'es', 'pt-BR']) {
      await page.evaluate(lang => BooplandI18n.setLanguage(lang, false), lang);
      assert.equal(await page.title(), await page.evaluate(() => BooplandI18n.t('dispatch.title')));
      assert.equal(await page.evaluate(() => DispatchGame.getState().tick), 0);
      await page.locator('[data-tab=team]').click();
      assert.equal(await page.locator('.hero-card').count(), 6);
      assert.ok(!(await page.locator('body').innerText()).includes('dispatch.'));
    }
    // Full campaign via actual controls. The policy can inspect, never mutate, engine state.
    let moves = 0, fullTeamChecked = false;
    while (moves++ < 600) {
      const action = await page.evaluate(() => {
        const E = RescueDispatch, s = DispatchGame.getState();
        if (['won', 'lost'].includes(s.phase)) return { type: 'done', phase: s.phase };
        for (const hero of E.HEROES.slice(3)) if (s.day >= hero.unlock && !s.heroes.find(h => h.id === hero.id).hired && s.funds >= hero.cost) return { type: 'recruit', hero: hero.id };
        for (const [upgrade, cost] of [['bikes', 10], ['beds', 8]]) if (!s.upgrades[upgrade] && s.funds >= cost) return { type: 'upgrade', upgrade };
        const plan = [['aya', 'care'], ['basil', 'repair'], ['cleo', 'reach'], ['aya', 'care'], ['basil', 'repair'], ['cleo', 'reach'], ['dara', 'care'], ['dara', 'repair'], ['emi', 'reach'], ['finn', 'care']], used = {};
        for (const [hero, skill] of plan) {
          const key = `${hero}/${skill}`, target = used[key] = (used[key] || 0) + 1, h = s.heroes.find(h => h.id === hero);
          if (h.hired && !h.busy && h.training[E.SKILLS.indexOf(skill)] < target && s.funds >= E.trainingCost(h) + (s.day < 4 ? 12 : 0)) return { type: 'train', hero, skill };
        }
        if (s.phase === 'night') return { type: 'advance' };
        const ids = s.heroes.filter(h => h.hired && !h.busy).map(h => h.id), candidates = [];
        for (const task of s.tasks.filter(t => t.status === 'waiting')) for (let n = 1; n < 1 << ids.length; n++) {
          const team = ids.filter((id, i) => n & 1 << i), p = E.preview(s, task.id, team);
          if (p.ok && p.chance === 100) candidates.push({ type: 'dispatch', index: task.index, team, score: task.due * 1000 + team.length * 100 + p.effort * 2 + team.reduce((sum, id) => sum + s.heroes.find(h => h.id === id).fatigue, 0) });
        }
        candidates.sort((a, b) => a.score - b.score);
        return candidates[0] || { type: 'advance' };
      });
      if (action.type === 'done') { assert.equal(action.phase, 'won'); break; }
      if (await page.locator('#overlay').isVisible()) await page.locator('#modal-close').click();
      const full = await page.evaluate(() => DispatchGame.getState().heroes.every(h => h.hired));
      if (full && !fullTeamChecked) {
        await page.locator('[data-tab=dispatch]').click();
        for (const lang of ['zh-CN', 'de']) for (const [width, height] of [[320, 568], [568, 320], [1280, 720]]) {
          await page.setViewportSize({ width, height });
          await page.evaluate(lang => BooplandI18n.setLanguage(lang, false), lang);
          await layout(page, false);
          await page.locator('[data-hero=finn]').scrollIntoViewIfNeeded();
          await visibleInside(page, '[data-hero=finn]');
          await page.screenshot({ path: path.join(output, `${lang}-${width}x${height}-full-team.png`) });
        }
        await page.setViewportSize({ width: 1280, height: 720 });
        fullTeamChecked = true;
      }
      if (['recruit', 'upgrade', 'train'].includes(action.type)) {
        await page.locator('[data-tab=team]').click();
        const selector = action.type === 'recruit' ? `[data-recruit=${action.hero}]` : action.type === 'upgrade' ? `[data-upgrade=${action.upgrade}]` : `[data-train=${action.hero}][data-skill=${action.skill}]`;
        await page.locator(selector).click();
      } else if (action.type === 'advance') {
        await page.locator('#advance').click();
      } else {
        await page.locator('[data-tab=dispatch]').click();
        await page.locator(`[data-pin="${action.index}"]`).click();
        const chosen = await page.locator('.crew-button.chosen').evaluateAll(els => els.map(el => el.dataset.hero));
        for (const id of chosen) await page.locator(`[data-hero=${id}]`).click();
        for (const id of action.team) await page.locator(`[data-hero=${id}]`).click();
        await page.locator('#dispatch').click();
      }
    }
    const finished = await page.evaluate(() => DispatchGame.getState());
    assert.equal(finished.phase, 'won'); assert.equal(finished.history.length, 8); assert.equal(fullTeamChecked, true);
    for (const lang of ['zh-CN', 'de']) for (const [width, height] of [[320, 568], [568, 320], [1280, 720]]) {
      await page.setViewportSize({ width, height });
      await page.evaluate(lang => BooplandI18n.setLanguage(lang, false), lang);
      for (const selector of ['.modal', '.modal>footer a', '#modal-close', '[data-modal-action=newGame]', '[data-modal-action=journal]']) await visibleInside(page, selector);
      await page.screenshot({ path: path.join(output, `${lang}-${width}x${height}-victory.png`) });
    }
    console.log(`PASS full campaign via ${moves} UI actions: ${finished.history.reduce((n, d) => n + d.successes, 0)}/48 calls, trust ${finished.trust}`);
    await page.evaluate(() => BooplandI18n.setLanguage('pt-BR', false));
    await page.addInitScript(() => localStorage.setItem('boopland-rescue-dispatch-v1', '{broken'));
    await page.reload();
    assert.equal(await page.evaluate(() => DispatchGame.getState().phase), 'ready');
    assert.match(await page.locator('#notice').innerText(), /save estava danificado/);
    await context.close();
    // Browser storage denial must not prevent starting or advancing a local game.
    const blockedContext = await browser.newContext({ viewport: { width: 320, height: 568 } });
    await blockedContext.addInitScript(() => Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('Storage denied', 'SecurityError'); } }));
    const blocked = await blockedContext.newPage();
    blocked.on('pageerror', e => browserErrors.push(e.message));
    blocked.on('console', msg => { if (msg.type() === 'error') browserErrors.push(msg.text()); });
    await blocked.goto(base + '?lang=en');
    await blocked.locator('[data-modal-action=start]').click();
    await blocked.locator('#advance').click();
    assert.equal(await blocked.evaluate(() => DispatchGame.getState().tick), 1);
    assert.match(await blocked.locator('#notice').innerText(), /Saving is unavailable/);
    for (let turn = 0; turn < 80; turn++) {
      const phase = await blocked.evaluate(() => DispatchGame.getState().phase);
      if (phase === 'lost') break;
      if (await blocked.locator('#overlay').isVisible()) await blocked.locator('#modal-close').click();
      await blocked.locator('#advance').click();
    }
    assert.equal(await blocked.evaluate(() => DispatchGame.getState().phase), 'lost');
    assert.equal(await blocked.locator('#modal-title').innerText(), 'A new plan is needed');
    await visibleInside(blocked, '[data-modal-action=newGame]');
    await blockedContext.close();
    // Serve the unchanged files from a nested URL to verify relative resources over HTTP.
    const http = require('node:http'), root = path.resolve(__dirname, '../..');
    const server = http.createServer((req, res) => {
      const local = path.resolve(root, '.' + decodeURIComponent(new URL(req.url, 'http://localhost').pathname));
      if (!local.startsWith(root + path.sep)) { res.writeHead(403); res.end(); return; }
      fs.readFile(local, (err, data) => {
        if (err) { res.writeHead(404); res.end(); return; }
        res.setHeader('Content-Type', ({ '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' })[path.extname(local)] || 'application/octet-stream');
        res.end(data);
      });
    });
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    const hostedContext = await browser.newContext({ viewport: { width: 568, height: 320 } });
    try {
      const hosted = await hostedContext.newPage();
      hosted.on('pageerror', e => browserErrors.push(e.message));
      hosted.on('console', msg => { if (msg.type() === 'error') browserErrors.push(msg.text()); });
      const response = await hosted.goto(`http://127.0.0.1:${server.address().port}/games/rescue-dispatch/index.html?lang=de`);
      assert.equal(response.status(), 200);
      await hosted.locator('[data-modal-action=start]').click();
      await hosted.locator('[data-hero=aya]').click();
      await hosted.locator('#dispatch').click();
      assert.equal(await hosted.evaluate(() => DispatchGame.getState().tasks[0].status), 'active');
      await layout(hosted, false);
    } finally { await hostedContext.close(); await new Promise(resolve => server.close(resolve)); }
    assert.deepEqual(browserErrors, []); assert.deepEqual(requestErrors, []);
    console.log(JSON.stringify({ checked, allLocales: 8, campaignUiActions: moves, fullTeamChecked, touchInputVerified: true, lossUiVerified: true, storageDeniedVerified: true, httpVerified: true, browserErrors, requestErrors, screenshots: output }));
  } finally { await browser.close(); }
}
run().catch(error => { console.error(error); process.exitCode = 1; });
