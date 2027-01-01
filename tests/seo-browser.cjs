'use strict';

// Optional Chrome smoke test. No requests to the deployed site.
const { chromium } = require(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const { root, languages, collections } = require('../scripts/seo-catalogue.cjs');
const url = file => pathToFileURL(path.join(root, file)).href;
const screens = [[320, 568], [390, 844], [844, 390], [768, 1024], [1280, 720]];

async function run() {
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome' });
  try {
    const page = await browser.newPage({ locale: 'en-US', reducedMotion: 'reduce' });
    page.setDefaultTimeout(8000);
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('requestfailed', req => {
      if (!req.failure()?.errorText.includes('ABORTED')) errors.push(req.url());
    });
    for (const dir of ['collections', ...collections.map(c => c.dir)]) {
      await page.goto(url(dir + '/index.html') + '?lang=en');
      for (const [width, height] of screens) {
        await page.setViewportSize({ width, height });
        const issue = await page.evaluate(() => {
          const card = document.querySelector('.card');
          if (!card || document.documentElement.scrollWidth > innerWidth + 1) return 'missing cards or overflow';
          if (card.getBoundingClientRect().width < 120) return 'narrow cards';
          if (document.querySelector('h1').getBoundingClientRect().bottom > innerHeight) return 'heading off screen';
          return null;
        });
        assert.equal(issue, null, dir + ' @ ' + width + ' ' + issue);
      }
    }
    await page.goto(url('games.html') + '?lang=en');
    await page.locator('a.footnote').click();
    await page.locator('[data-shelf="cats"]').click();
    for (const code of languages) {
      await page.evaluate(code => window.BooplandI18n.setLanguage(code, false), code);
      await page.waitForFunction(code => {
        const card = document.querySelector('[data-game="cat-merge"]');
        const index = GAME_LIST.findIndex(g => g.path.includes('/cat-merge/'));
        const g = GAME_LIST[index];
        const title = code === 'zh-CN' ? g.title : g.locales[code].title;
        const summary = code === 'zh-CN' ? g.description : GAME_DESCRIPTIONS[GAME_DESCRIPTION_VERSIONS[code]]?.[index];
        return card.querySelector('h2 span').textContent === title &&
          (code === 'en' || card.querySelector('p').textContent === summary) &&
          new URL(card.href).searchParams.get('lang') === code && document.documentElement.lang === code;
      }, code);
    }
    await page.evaluate(() => window.BooplandI18n.setLanguage('en', false));
    await page.locator('[data-game="cat-merge"]').click();
    await page.waitForFunction(() => !document.querySelector('#boopland-loader'));
    assert.match(await page.title(), /Kitty Merge.*Boopland/);
    await page.locator('#drop').click();
    await page.locator('#pause:enabled').waitFor();
    await page.keyboard.press('Space');
    await page.locator('#help').click();
    await page.locator('#help-dialog[open]').waitFor();
    await page.keyboard.press('Escape');
    await page.locator('a.back').click();
    await page.locator('.game-card').first().waitFor();
    assert.equal(new URL(page.url()).searchParams.get('lang'), 'en');
    // These games used to replace the title in their own render loops.
    for (const id of ['pocket-civilization', 'mancala', 'little-kun', 'town-overseer',
      'stack-village', 'summit-journal', 'forest-bomber']) {
      await page.goto(url('games/' + id + '/index.html') + '?lang=en');
      for (const lang of ['en', 'zh-CN', 'ja']) {
        const result = await page.evaluate(async code => {
          window.BooplandI18n.setLanguage(code, false);
          await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
          const expected = JSON.parse(document.getElementById('game-locales').textContent)[code];
          return { expected, actual: [document.title, document.querySelector('meta[name="description"]').content] };
        }, lang);
        assert.deepEqual(result.actual, result.expected, id + ' ' + lang);
      }
    }
    assert.deepEqual(errors, []);
    const plain = await browser.newPage({ javaScriptEnabled: false });
    await plain.goto(url('index.html'));
    await plain.locator('noscript[data-catalogue] a[href="./collections/index.html"]').click({ timeout: 5000 });
    await plain.locator('[data-shelf="cats"]').click();
    await plain.locator('[data-game="cat-merge"]').click();
    const view = plain.locator('noscript[data-catalogue]');
    await view.locator('h1').waitFor({ timeout: 5000 });
    assert.match(await view.innerText(), /Kitty Merge.*|Drop little cats/);
    assert.ok(await view.locator('a').count() >= 3);
    console.log('All collection layouts, 14 languages, lobby → shelf → game → lobby, and no-JS links passed.');
  } finally {
    await browser.close();
  }
}
run().catch(e => { console.error(e); process.exitCode = 1; });
