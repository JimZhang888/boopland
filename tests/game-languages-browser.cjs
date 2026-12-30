// Optional local Chrome check. Pass game directory names to run a subset.
'use strict';
const { chromium } = require(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const fs = require('node:fs');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const registry = {};
vm.runInNewContext(fs.readFileSync(path.join(root, 'gamelist.js'), 'utf8'), { window: registry });
const screens = [[320, 568], [390, 844], [1280, 720]];

// Observe registrations only in the test tab. Games keep their native APIs,
// script order and file:// navigation, without exporting dictionaries on the site.
function observeLanguages() {
  const packs = window.testPacks = Object.create(null);
  Object.defineProperty(window, 'BooplandI18n', {
    configurable: true,
    set(api) {
      const register = (scope, messages) => {
        packs[scope] = { ...packs[scope], ...messages };
        api.register(scope, messages);
      };
      const value = Object.create(api, { register: { value: register } });
      Object.defineProperty(window, 'BooplandI18n', { value, configurable: true });
    }
  });
}

function inspectGame({ slug, audit }) {
  const issues = [];
  const api = window.BooplandI18n;
  if (!api || !Object.keys(window.testPacks).length) return ['missing translation API or dictionaries'];
  const codes = api.languages.map(language => language.code);
  const vars = text => (text.match(/\{\w+\}/g) || []).sort().join(' ');
  const wrongKey = { tr: /\buzay(?!\p{L})/iu, ru: /пространст|косм/iu, vi: /không gian/iu, id: /\bruang\b/iu };
  const direction = { tr: /\bsol[au]?\b/iu, ru: /влево|слева|левы[йхме]|левую|налево/iu,
    it: /sinistr/i, vi: /\btrái\b/iu, id: /\bkiri\b/iu };

  if (audit) for (const [scope, pack] of Object.entries(window.testPacks)) {
    for (const code of codes) {
      if (!pack[code]) { issues.push(scope + ' missing ' + code); continue; }
      for (const [key, en] of Object.entries(pack.en || {})) {
        if (typeof en !== 'string') continue;
        const text = pack[code][key];
        const zh = pack['zh-CN']?.[key] || '';
        const label = scope + '.' + key + ' ' + code;
        if (typeof text !== 'string' || (en && !text.trim())) { issues.push(label + ' missing'); continue; }
        // Some singular forms spell out "one". A few shorter prompts omit an
        // item name or number on purpose. Keep exceptions local to those strings.
        const singular = /One$/.test(key) && ['snack-shelves', 'cozy-cat-quilt', 'timber-crossing'].includes(slug)
          && ['zh-CN', 'ja', 'ko'].includes(code) && vars(text) === vars(zh);
        const short = (slug === 'charm-reels' && key === 'selectHint' && code === 'zh-CN') ||
          (slug === 'sweater-unravel' && ((['match', 'working'].includes(key) && ['fr', 'de', 'es', 'pt-BR'].includes(code))
            || (key === 'finished' && code === 'zh-CN')));
        if (vars(text) !== vars(en) && !singular && !short) issues.push(label + ' placeholders');
        if (code === 'en') continue;
        if (en !== zh && text === en && en.split(/\s+/).length >= 5 &&
            en.replace(/\{\w+\}/g, '').replace(/[^a-z]/ig, '').length >= 12 &&
            !/^(?:\w+\s+\d+\s+(?:cm|g)\s*\/\s*)+\w+\s+\d+\s+(?:cm|g)$/.test(en)) {
          issues.push(label + ' possible untranslated English');
        }
        if (/空格/.test(zh) && (/\bSpace(?:bar)?\b/.test(en) || zh.includes('空格键')) &&
            wrongKey[code]?.test(text)) issues.push(label + ' check Space key');
        if (/剩|还有|余/.test(zh) && !zh.includes('左') && /\bleft\b/i.test(en) &&
            direction[code]?.test(text)) issues.push(label + ' check remaining count');
      }
    }
  }
  for (const code of codes) {
    api.setLanguage(code, false);
    const back = document.querySelector('a[href*="games.html"]');
    if (!document.title || document.documentElement.lang !== code ||
        !back || new URL(back.href).searchParams.get('lang') !== code) issues.push(code + ' title/language/back link');
    const text = document.body.innerText;
    const invalid = /\b(undefined|NaN|null)\b|\{\w+\}/.exec(code === 'de' ? text.replace(/\bnull\b/ig, '') : text);
    if (invalid) issues.push(code + ' visible ' + invalid[0]);
    const dx = document.documentElement.scrollWidth - innerWidth;
    const dy = document.documentElement.scrollHeight - innerHeight;
    if (dx > 1 || dy > 2) issues.push(code + ' overflow ' + dx + '×' + dy);
  }
  return issues;
}

async function checkCardLayout(page, code) {
  const issues = await page.locator('.game-card').evaluateAll(cards => {
    if (!cards.length) return ['no cards'];
    return cards.filter(card => {
      const category = card.querySelector('.category');
      const title = card.querySelector('.card-title');
      const label = category.getBoundingClientRect();
      const name = title.getBoundingClientRect();
      return !category.textContent.trim() || !title.textContent.trim() ||
        label.bottom > name.top || title.clientWidth !== title.parentElement.clientWidth ||
        category.scrollWidth > category.clientWidth || title.scrollWidth > title.clientWidth;
    }).map(card => card.href);
  });
  assert.deepEqual(issues, [], code + ' category above full-width title at ' + page.viewportSize().width);
}

async function checkLobbyHeading(page, code) {
  const result = await page.locator('#collection-heading').evaluate(async title => {
    await document.fonts.ready;
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    const style = getComputedStyle(title);
    const rect = title.getBoundingClientRect();
    const pager = document.querySelector('.pagination-top .pagination-controls').getBoundingClientRect();
    const plane = document.querySelector('.collection-label .plane').getBoundingClientRect();
    return title.textContent.trim() && rect.height > 0 && rect.height <= Math.ceil(parseFloat(style.lineHeight)) &&
      parseFloat(style.fontSize) >= 15 && title.scrollWidth <= title.clientWidth + 1 &&
      plane.width > 0 && plane.right <= rect.left && rect.right <= innerWidth &&
      (!pager.width || rect.right <= pager.left || rect.bottom <= pager.top);
  });
  assert.ok(result, code + ' single-line lobby heading at ' + page.viewportSize().width);
}

async function checkCategoryLabels(page, code) {
  // A select can stay 42px high even when its label wraps. Measure the text itself.
  const failures = await page.locator('#category-filter').evaluate(select => {
    const original = select.selectedIndex;
    const probe = document.createElement('span');
    probe.style.cssText = 'position:absolute; visibility:hidden; white-space:nowrap';
    document.body.append(probe);
    const failures = [];
    for (const size of ['', '16px']) {
      select.style.fontSize = size;
      const style = getComputedStyle(select);
      probe.style.font = style.font;
      const padding = parseFloat(style.paddingLeft) + parseFloat(style.paddingRight);
      for (const option of select.options) {
        select.selectedIndex = option.index;
        probe.textContent = option.label;
        const field = select.getBoundingClientRect();
        if (style.whiteSpace !== 'nowrap' || probe.getBoundingClientRect().width > field.width - padding + 1 ||
            field.right > innerWidth) failures.push([option.label, style.fontSize]);
      }
    }
    select.selectedIndex = original;
    select.style.removeProperty('font-size');
    probe.remove();
    return failures;
  });
  assert.deepEqual(failures, [], code + ' category labels fit at ' + page.viewportSize().width);
}

async function checkLobby(browser) {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const requests = [];
  page.on('request', request => {
    const url = new URL(request.url());
    if (/\/(gamelist|descriptions-[\w-]+)\.js$/.test(url.pathname)) requests.push(url.pathname);
  });
  await page.goto(pathToFileURL(path.join(root, 'games.html')).href + '?lang=vi&page=0');
  await page.waitForSelector('.game-card');
  assert.equal(requests.length, 1);
  assert.ok(requests[0].endsWith('/assets/lobby/gamelist.js'));
  const codes = await page.locator('#language-select option').evaluateAll(list => list.map(item => item.value));
  assert.equal(codes.length, 14);
  let count = 0;
  for (const code of codes) {
    await page.selectOption('#language-select', code);
    await checkLobbyHeading(page, code);
    await checkCategoryLabels(page, code);
    await checkCardLayout(page, code);
    const result = await page.evaluate(code => {
      const search = document.getElementById('search');
      function run(query) {
        search.value = query;
        search.dispatchEvent(new Event('input', { bubbles: true }));
      }
      let count = 0;
      const misses = [];
      for (const game of window.GAME_LIST) {
        const title = game.locales[code]?.title || game.title;
        const queries = new Set([title]);
        if (/\p{Script=Latin}/u.test(title)) {
          const lower = title.toLocaleLowerCase(code);
          const plain = lower.normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd').replace(/ı/g, 'i');
          if (plain !== lower) queries.add(plain);
        }
        for (const query of queries) {
          run(query);
          count++;
          if (![...document.querySelectorAll('.game-card')].some(a =>
            new URL(a.href).pathname === new URL(game.path, location.href).pathname)) misses.push(query);
        }
      }
      run('');
      return { count, misses };
    }, code);
    assert.deepEqual(result.misses, [], code + ' title searches');
    count += result.count;
  }
  for (const width of [320, 1081]) {
    await page.setViewportSize({ width, height: 760 });
    for (const code of codes) {
      await page.selectOption('#language-select', code);
      await checkLobbyHeading(page, code);
      await checkCategoryLabels(page, code);
    }
  }
  await page.setViewportSize({ width: 1280, height: 720 });
  for (const code of codes) {
    await page.selectOption('#language-select', code);
    const first = registry.GAME_LIST.find(game => game.path === './games/' + registry.GAME_PICKS[0] + '/index.html');
    const expected = (first.locales[code] || first).description;
    await page.waitForFunction(text => document.querySelector('.card-description')?.textContent === text, expected);
    await checkCardLayout(page, code);
  }
  await page.selectOption('#language-select', 'en');
  await page.fill('#search', 'Cub’s Key Forge');
  const title = page.locator('.game-card[href*="/cub-keysmith/"] .card-title');
  for (const width of [1280, 320]) {
    await page.setViewportSize({ width, height: 720 });
    await page.evaluate(async () => {
      await document.fonts.ready;
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    });
    assert.ok(await title.evaluate(el => el.clientHeight <= Math.ceil(parseFloat(getComputedStyle(el).lineHeight))),
      'Cub’s Key Forge fits one line at ' + width);
  }
  assert.equal(requests.length, codes.length, 'one manifest and one request per additional language');
  console.log(count + ' title searches and ' + codes.length + ' description languages checked');
  await page.close();
}

async function main() {
  const selected = new Set(process.argv.slice(2));
  const lobbyOnly = selected.delete('--lobby');
  if (lobbyOnly && selected.size) throw Error('Use --lobby alone or pass game directory names');
  const games = registry.GAME_LIST.map(game => game.path.split('/')[2]).filter(id => !selected.size || selected.has(id));
  if (!games.length || (selected.size && games.length !== selected.size)) throw Error('Unknown game directory');
  const browser = await chromium.launch({ channel: 'chrome' });
  let failures = 0;
  try {
    if (!selected.size) await checkLobby(browser);
    if (lobbyOnly) return;
    for (const [width, height] of screens) {
      const queue = [...games];
      await Promise.all(Array.from({ length: Math.min(5, games.length) }, async () => {
        const page = await browser.newPage({ viewport: { width, height } });
        await page.addInitScript(observeLanguages);
        let errors = [];
        page.on('pageerror', error => errors.push(error.message));
        page.on('dialog', dialog => dialog.dismiss());
        while (queue.length) {
          const slug = queue.shift();
          errors = [];
          try {
            const url = pathToFileURL(path.join(root, 'games', slug, 'index.html'));
            url.searchParams.set('lang', 'en');
            await page.goto(url.href, { waitUntil: 'load', timeout: 15000 });
            await page.evaluate(async () => {
              await document.fonts.ready;
              // Canvas games size the board after their first sprites decode.
              const deadline = performance.now() + 2000;
              const root = document.documentElement;
              do {
                await new Promise(resolve => requestAnimationFrame(resolve));
              } while ((root.scrollWidth > innerWidth + 1 || root.scrollHeight > innerHeight + 2)
                && performance.now() < deadline);
            });
            errors.push(...await page.evaluate(inspectGame, { slug, audit: width === screens[0][0] }));
          } catch (error) { errors.push(error.message); }
          if (errors.length) {
            failures++;
            console.error(slug, width, errors.slice(0, 12));
          }
        }
        await page.close();
      }));
      console.log(width + '×' + height, games.length + ' games checked');
    }
  } finally { await browser.close(); }
  if (failures) throw Error(failures + ' game/viewport combinations need review');
}

main().catch(error => { console.error(error); process.exitCode = 1; });
