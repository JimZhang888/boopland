/* Uses the existing runtime and installed Chrome. Installs nothing. */
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const http = require('node:http');
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'D:/boopland/.qa/p4art/node_modules/playwright-core');
const { dictionaries } = require('./locales.js');
const E = require('./engine.js');
const BASE = pathToFileURL(path.join(__dirname, 'index.html')).href;
const shots = process.env.SUMMIT_QA || 'D:/boopland/.qa/upgrade88/summit-journal/regression';
fs.mkdirSync(shots,{recursive:true});
let browser;
before(async () => {
  browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
});
after(async () => { await browser?.close(); console.log('Visual evidence: ' + shots); });

async function open(viewport = { width: 1280, height: 720 }, language = 'zh-CN', options = {}, savedRaw) {
  const context = await browser.newContext({ viewport, hasTouch: viewport.width < 800, reducedMotion: 'reduce', ...options });
  if (savedRaw !== undefined) await context.addInitScript(raw => {
    const key = 'boopland-summit-journal-v1';
    if (localStorage.getItem(key) === null) localStorage.setItem(key, raw);
  }, savedRaw);
  const page = await context.newPage(), errors = [];
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  page.on('requestfailed', r => errors.push('requestfailed: ' + r.url()));
  await page.goto(BASE + '?lang=' + language);
  await page.locator('dialog[open]').waitFor();
  return { context, page, errors };
}
const state = page => page.evaluate(() => SummitJournal.getState());
async function fits(page, selectors) {
  const result = await page.evaluate(selectors => {
    const doc = document.documentElement;
    return { width: innerWidth, height: innerHeight, scrollWidth: doc.scrollWidth, scrollHeight: doc.scrollHeight,
      boxes: selectors.flatMap(selector => [...document.querySelectorAll(selector)].filter(el => el.getClientRects().length).map(el => {
        const r = el.getBoundingClientRect();
        return { selector, left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height };
      })) };
  }, selectors);
  assert.ok(result.scrollWidth <= result.width + 1, 'horizontal overflow ' + JSON.stringify(result));
  assert.ok(result.scrollHeight <= result.height + 1, 'vertical overflow ' + JSON.stringify(result));
  for (const box of result.boxes) {
    assert.ok(box.left >= -1 && box.top >= -1 && box.right <= result.width + 1 && box.bottom <= result.height + 1, 'offscreen: ' + JSON.stringify(box));
  }
}
async function start(page) { await page.locator('[data-action="start"]').click(); await page.locator('[data-target="h1"]').waitFor(); }
async function move(page, id) {
  await page.locator('[data-target="' + id + '"]').click();
  await page.waitForFunction(id => SummitJournal.getState().pending === id, id);
  const left = page.locator('[data-target="f' + id + 'L"]');
  const right = page.locator('[data-target="f' + id + 'R"]');
  await page.locator('.hold-button.foot').first().waitFor();
  if (await left.count()) await left.click(); else await right.click();
  await page.waitForFunction(id => SummitJournal.getState().hold === id, id);
}

for (const language of ['zh-CN', 'de']) for (const viewport of [
  { width: 320, height: 568 }, { width: 568, height: 320 }, { width: 1280, height: 720 },
  { width: 768, height: 1024 }, { width: 1024, height: 768 }
]) test(`layout and actual touch/mouse moves: ${language} ${viewport.width}×${viewport.height}`, async () => {
  const { context, page, errors } = await open(viewport, language);
  await fits(page, ['dialog', '#dialogFooter button', '#dialogFooter a']);
  const bodyScrollable = await page.locator('#dialogBody').evaluate(el => el.scrollHeight >= el.clientHeight);
  assert.ok(bodyScrollable);
  await page.screenshot({ path: path.join(shots, `${language}-${viewport.width}-intro.png`) });
  await start(page);
  await fits(page, ['#back', '#pauseButton', '.vitals', '#stage', '.toolbelt button', '.hold-button']);
  await page.screenshot({ path: path.join(shots, `${language}-${viewport.width}-play.png`) });
  const hand = page.locator('[data-target="h1"]');
  if (viewport.width < 800) await hand.tap(); else await hand.click();
  await page.locator('.hold-button.foot').first().waitFor();
  await fits(page, ['#cancelButton', '.hold-button', '.toolbelt button']);
  await page.screenshot({ path: path.join(shots, `${language}-${viewport.width}-feet.png`) });
  const foot = page.locator('[data-target="fh1L"]');
  if (viewport.width < 800) await foot.tap(); else await foot.click();
  assert.equal((await state(page)).hold, 'h1'); assert.equal((await state(page)).moves, 1);
  assert.ok((await state(page)).stamina < 100);
  await page.locator('#pitonButton').click(); assert.ok((await state(page)).anchor);
  await page.locator('#restButton').click(); assert.ok((await state(page)).stamina > 95);
  await page.locator('#pauseButton').click(); const before = await state(page);
  await page.waitForTimeout(250); const paused = await state(page);
  assert.equal(paused.stamina, before.stamina); assert.equal(paused.weatherClock, before.weatherClock);
  await fits(page, ['dialog', '#dialogFooter button', '#dialogFooter a']);
  await page.locator('[data-action="resume"]').click();
  assert.equal((await state(page)).paused, false);
  assert.equal(new URL(await page.locator('#back').getAttribute('href')).searchParams.get('lang'), language);
  assert.deepEqual(errors, []); await context.close();
});

test('all fourteen dictionaries, translated document titles, and language changes preserve progress', async () => {
  const { context, page, errors } = await open(); await start(page); await move(page, 'h1');
  for (const language of Object.keys(dictionaries)) {
    await page.evaluate(language => BooplandI18n.setLanguage(language), language);
    assert.equal(await page.title(), dictionaries[language].title);
    assert.equal((await state(page)).hold, 'h1');
    const bad = await page.evaluate(() => [...document.querySelectorAll('[data-i18n]')].filter(el => {
      const expected = BooplandI18n.t(el.dataset.i18n); return el.textContent !== expected || expected.startsWith('summit.');
    }).map(el => el.dataset.i18n));
    assert.deepEqual(bad, []); await page.locator('#helpButton').click();
    assert.ok((await page.locator('#dialogBody').innerText()).includes(dictionaries[language].intro3Body));
    await page.locator('[data-action="close"]').click();
  }
  assert.deepEqual(errors, []); await context.close();
});

test('saved grip, language, camp and supplies survive reload; corrupt saves safely recover', async () => {
  const { context, page, errors } = await open({ width: 320, height: 568 }, 'de');
  await start(page); await page.locator('#pitonButton').click(); await page.locator('[data-target="h1"]').click();
  const previous = await state(page); await page.reload();
  assert.equal(await page.title(), dictionaries.de.title);
  await page.locator('[data-action="saved"]').click();
  const loaded = await state(page); assert.equal(loaded.pending, 'h1'); assert.deepEqual(loaded.anchor, previous.anchor);
  assert.deepEqual(loaded.inventory, previous.inventory); assert.equal(loaded.seed, previous.seed);
  await page.locator('[data-target="fh1L"]').click(); assert.equal((await state(page)).hold, 'h1');
  await page.addInitScript(()=>localStorage.setItem('boopland-summit-journal-v1','{"version":1,"state":{"phase":"won"}}'));
  const second = page; await second.reload();
  await second.locator('[data-action="start"]').waitFor();
  assert.ok((await second.locator('#dialogBody').innerText()).includes(dictionaries.de.saveBad));
  assert.equal((await state(second)).moves, 0); assert.equal((await state(second)).phase, 'camp');
  assert.deepEqual(errors, []); await context.close();
});

test('blocked local storage remains playable and explains the persistence limit', async () => {
  const context = await browser.newContext({ viewport: { width: 320, height: 568 } });
  await context.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('Storage blocked', 'SecurityError'); } });
  });
  const page = await context.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto(BASE + '?lang=zh-CN'); assert.ok((await page.locator('#dialogBody').innerText()).includes(dictionaries['zh-CN'].saveOff));
  await start(page); await move(page, 'h1'); assert.equal((await state(page)).moves, 1);
  assert.deepEqual(errors, []); await context.close();
});

test('original bad-pack review saves fall back safely and can start a playable new journey', async () => {
  for (let n = 4; n <= 8; n++) {
    const raw = fs.readFileSync(path.join(__dirname, 'fixtures', `summit-journal-${n}.json`), 'utf8');
    const { context, page, errors } = await open({ width: 320, height: 568 }, 'de', {}, raw);
    try {
      assert.ok((await page.locator('#dialogBody').innerText()).includes(dictionaries.de.saveBad));
      assert.equal(await page.locator('[data-action="saved"]').count(), 0);
      assert.equal((await state(page)).checkpoint.pack, 'balanced');
      const selected = page.locator('.pack-choice[aria-pressed="true"]');
      assert.equal(await selected.count(), 1); assert.equal(await selected.getAttribute('data-pack'), 'balanced');
      await fits(page, ['dialog', '#dialogFooter button', '#dialogFooter a']);
      if (n === 8) await page.screenshot({ path: path.join(shots, 'bad-nested-pack-fallback.png') });
      await start(page); await move(page, 'h1');
      assert.equal((await state(page)).moves, 1); assert.equal((await state(page)).checkpoint.pack, 'balanced');
      const saved = await page.evaluate(() => localStorage.getItem(SummitJournal.storageKey));
      assert.equal(E.load(saved).checkpoint.pack, 'balanced');
      assert.deepEqual(errors, []);
    } finally { await context.close(); }
  }
});

test('every legitimate pack restores camp selection, rescue, reload and visible climbing', async () => {
  for (const pack of Object.keys(E.PACKS)) for (const phase of ['camp', 'fallen']) {
    const s = E.newGame(51); E.leaveCamp(s, pack); E.grip(s, 'h1'); E.step(s, 'fh1L');
    for (let i = 0; i < 1000 && s.phase === 'climbing'; i++) E.tick(s, 1);
    assert.equal(s.phase, 'fallen');
    if (phase === 'camp') assert.equal(E.rescue(s), true);
    const { context, page, errors } = await open({ width: 320, height: 568 }, 'zh-CN', {}, E.serialize(s));
    try {
      await page.locator('[data-action="saved"]').click();
      if (phase === 'fallen') await page.locator('[data-action="rescue"]').click();
      const camp = await state(page);
      assert.equal(camp.phase, 'camp'); assert.equal(camp.checkpoint.pack, pack);
      assert.equal(typeof camp.checkpoint.pack, 'string'); assert.deepEqual(camp.inventory, E.PACKS[pack]);
      const selected = page.locator('.pack-choice[aria-pressed="true"]');
      assert.equal(await selected.count(), 1); assert.equal(await selected.getAttribute('data-pack'), pack);
      await selected.scrollIntoViewIfNeeded(); assert.ok(await selected.isVisible());
      assert.equal(await page.locator('.pack-description').innerText(), dictionaries['zh-CN'].packDetail
        .replace('{food}', E.PACKS[pack].food).replace('{tea}', E.PACKS[pack].tea).replace('{pitons}', E.PACKS[pack].pitons));
      await fits(page, ['dialog', '#dialogFooter button', '#dialogFooter a', '.pack-choice']);
      if (pack === 'stocked' && phase === 'fallen') await page.screenshot({ path: path.join(shots, 'valid-stocked-rescue-camp.png') });
      await start(page); assert.deepEqual((await state(page)).inventory, E.PACKS[pack]);
      await move(page, 'h1'); assert.equal((await state(page)).moves, s.moves + 1);
      await page.reload(); await page.locator('[data-action="saved"]').click();
      assert.equal((await state(page)).checkpoint.pack, pack);
      await move(page, 'h2'); assert.equal((await state(page)).moves, s.moves + 2);
      assert.deepEqual(errors, []);
    } finally { await context.close(); }
  }
});

test('actual visible controls complete all twenty pitches, camps, victory and restart', { timeout: 180000 }, async () => {
  const { context, page, errors } = await open({ width: 1280, height: 720 }, 'zh-CN');
  await start(page); const seed = (await state(page)).seed; let camps = 1;
  for (let pitch = 0; pitch < 20; pitch++) {
    for (let i=0;i<22;i++) {
      let s = await state(page);
      if(s.phase!=='climbing')break;
      if(E.recovery(s) && s.stamina<98) await page.locator('#restButton').click();
      s=await state(page);
      if(s.stamina<34){
        if(s.inventory.tea)await page.locator('#teaButton').click();
        else if(s.inventory.food)await page.locator('#foodButton').click();
        else {await page.locator('#pitonButton').click();await page.locator('#restButton').click();}
      }
      s=await state(page);
      const g=E.guide(s)[0];
      assert.ok(g);
      await page.locator('[data-target="'+g.hold+'"]').click();
      const foot=E.guide(await state(page))[0].foot;
      await page.locator('[data-target="'+foot+'"]').click();
      assert.equal((await state(page)).moves,s.moves+1);
    }
    if (pitch === 19) break;
    assert.equal((await state(page)).phase, 'pitchEnd');
    await page.locator('[data-action="next"]').click();
    if ((pitch + 1) % 5 === 0) {
      camps++; assert.equal((await state(page)).phase, 'camp');
      assert.equal((await state(page)).checkpoint.pitch, pitch + 1);
      await fits(page, ['dialog', '#dialogFooter button', '#dialogFooter a']);
      await page.screenshot({ path: path.join(shots, `camp-${camps}.png`) });
      await page.locator('[data-action="start"]').click();
      await page.screenshot({ path: path.join(shots, `region-${camps}.png`) });
    }
  }
  const won = await state(page); assert.equal(won.phase, 'won'); assert.ok(won.moves<260 && won.moves>=140); assert.equal(camps, 4);
  assert.equal(await page.locator('#dialogTitle').innerText(), dictionaries['zh-CN'].wonTitle);
  await page.screenshot({ path: path.join(shots, 'victory.png') });
  await page.locator('[data-action="restart"]').click(); await page.locator('[data-action="restart"]').click();
  const fresh = await state(page); assert.equal(fresh.moves, 0); assert.equal(fresh.seed, seed); assert.equal(fresh.phase, 'climbing');
  assert.deepEqual(errors, []); await context.close();
});

test('real engine defeat and rope catch fixtures bind correctly to browser recovery UI', async () => {
  const { context, page, errors } = await open();
  const s = E.newGame(913); E.leaveCamp(s); E.piton(s); E.grip(s, 'h1'); E.step(s, 'fh1L');
  while (!s.catches) E.tick(s, 1);
  assert.equal(s.catches, 1); assert.equal(s.phase, 'climbing');
  E.grip(s, 'h1'); E.step(s, 'fh1L'); while (s.phase === 'climbing') E.tick(s, 1);
  assert.equal(s.phase, 'fallen');
  await page.evaluate(raw => localStorage.setItem(SummitJournal.storageKey, raw), E.serialize(s));
  const other = page; await other.reload();
  await other.locator('[data-action="saved"]').click(); assert.equal((await state(other)).phase, 'fallen');
  await other.locator('[data-action="rescue"]').click(); assert.equal((await state(other)).phase, 'camp');
  await other.locator('[data-action="start"]').click(); assert.equal((await state(other)).hold, 'h0');
  assert.equal((await state(other)).stamina, 100); assert.equal((await state(other)).rescues, 1);
  assert.deepEqual(errors, []); await context.close();
});

test('static HTTP in a subdirectory resolves scripts, styles, cover and language-preserving return link', async () => {
  const root = path.resolve(__dirname, '../..'), types = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.svg':'image/svg+xml' };
  const server = http.createServer((req, res) => {
    const relative = decodeURIComponent(new URL(req.url, 'http://localhost').pathname).replace(/^\/preview\//, '');
    const filename = path.resolve(root, relative);
    if (!filename.startsWith(root + path.sep) || !fs.existsSync(filename) || !fs.statSync(filename).isFile()) { res.writeHead(404); res.end(); return; }
    res.setHeader('Content-Type', types[path.extname(filename)] || 'text/plain'); fs.createReadStream(filename).pipe(res);
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const context = await browser.newContext(), page = await context.newPage(), errors = [];
  page.on('pageerror', e => errors.push(e.message));
  try {
    const url = `http://127.0.0.1:${server.address().port}/preview/games/summit-journal/index.html?lang=ja`;
    const response = await page.goto(url); assert.equal(response.status(), 200); await start(page); await move(page, 'h1');
    const back = new URL(await page.locator('#back').getAttribute('href'));
    assert.equal(back.pathname, '/preview/games.html'); assert.equal(back.searchParams.get('lang'), 'ja');
    assert.equal(await page.locator('.dialog-cover').count(), 1);
    assert.deepEqual(errors, []);
  } finally { await context.close(); await new Promise(resolve => server.close(resolve)); }
});


test('touch: arrow boot, leap preview, descent switch, rest, reload and retry',async()=>{
  const {page,context,errors}=await open({width:320,height:568});
  try {
    await start(page);
    await page.locator('[data-target=h1]').tap();
    await page.locator('.spring').tap();
    assert.equal((await state(page)).foot,'fh1R');
    await page.locator('#descent').tap();
    assert.equal(await page.locator('[data-target=h0]').count(),1);
    await page.locator('#descent').tap();
    await page.locator('.leap').tap();await page.reload();
    await page.locator('[data-action=saved]').tap();
    assert.equal((await state(page)).pending,'h3');
    await page.locator('.foot').first().tap();
    await page.locator('#restButton').tap();
    assert.equal(await page.locator('#restButton').isDisabled(),true);
    await page.locator('#pauseButton').tap();await page.locator('[data-action=retryPitch]').tap();
    assert.equal((await state(page)).moves,0);assert.deepEqual((await state(page)).rested,[]);
    assert.deepEqual(errors,[]);
  } finally {await context.close();}
});


test('cache hints highlight available hand and boot; retry restores the entire attempt',async()=>{
  const {page,context,errors}=await open({width:390,height:844},'zh-CN',{},E.serialize(startedAtShelf()));
  function startedAtShelf(){const s=E.newGame(17423);E.leaveCamp(s);return s;}
  try{
    await page.locator('[data-action=saved]').tap();
    await page.locator('#hintButton').tap();
    await page.locator('[data-action=viaCache]').tap();
    assert.ok((await page.locator('.route-forecast').innerText()).includes('3 处'));
    await page.locator('[data-action=trace]').tap();
    for(let i=0;i<4;i++)await page.locator('.marked').tap();
    assert.equal((await state(page)).hold,'b2');
    assert.equal((await state(page)).inventory.food,5);
    await page.locator('#pauseButton').tap();
    await page.locator('[data-action=retryPitch]').tap();
    assert.equal((await state(page)).inventory.food,4);
    assert.deepEqual((await state(page)).collected,[]);
    assert.deepEqual(errors,[]);
  }finally{await context.close();}
});
