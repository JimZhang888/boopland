'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const read = name => fs.readFileSync(path.join(__dirname, '..', name), 'utf8');
// This order also defines the columns of the compact in-game dictionaries.
const codes = ['zh-CN', 'en', 'ja', 'ko', 'fr', 'de', 'es', 'pt-BR', 'vi', 'tr', 'id', 'zh-TW', 'ru', 'it'];

function languageApi(preferred, saved, query = '', storage = { getItem: () => saved }) {
  const window = { addEventListener() {}, dispatchEvent() {} };
  const document = {
    currentScript: { src: 'https://example.test/i18n.js' },
    documentElement: {}, addEventListener() {}, querySelectorAll: () => []
  };
  vm.runInNewContext(read('i18n.js'), {
    window, document, URL, CustomEvent: class {},
    navigator: { language: preferred }, localStorage: storage,
    location: new URL('https://example.test/games.html' + query)
  });
  return window.BooplandI18n;
}

test('System language, explicit selection and regional variants are resolved consistently', () => {
  for (const [preferred, expected] of Object.entries({
    'zh-Hans': 'zh-CN', 'zh-Hant-HK': 'zh-TW', 'zh_HK': 'zh-TW', 'zh-MO': 'zh-TW',
    'zh-TW': 'zh-TW', 'pt-PT': 'pt-BR', 'vi-VN': 'vi', 'id-ID': 'id', 'in-ID': 'id',
    'ru-RU': 'ru', 'tr-TR': 'tr', 'it-CH': 'it', 'nl-NL': 'en'
  })) assert.equal(languageApi(preferred).language, expected, preferred);
  assert.equal(languageApi('en', 'tr', '?lang=it').language, 'it');
  assert.equal(languageApi('it', 'ru', '?lang=xx').language, 'ru');
  const api = languageApi('en');
  assert.deepEqual(Array.from(api.languages, l => l.code), codes);
  for (const code of codes) {
    assert.equal(api.setLanguage(code, false), true);
    assert.equal(new URL(api.withLanguage('./games.html?page=3')).searchParams.get('lang'), code);
    assert.equal(new URL(api.withLanguage('./games.html?page=3')).searchParams.get('page'), '3');
    assert.ok(api.t('common.back').trim());
  }
});

test('Menus rank languages by total speakers regardless of current language, recent choices or storage', () => {
  const expected = ['en', 'zh-CN', 'zh-TW', 'es', 'fr', 'pt-BR', 'id', 'ru', 'de', 'ja', 'vi', 'tr', 'ko', 'it'];
  const data = new Map([['boopland-recent-languages', '["it","vi","tr"]']]);
  const storage = { getItem: k => data.get(k), setItem: (k, v) => data.set(k, v) };
  const api = languageApi('en', null, '', storage);
  const order = api => Array.from(api.orderedLanguages(), item => item.code);
  assert.deepEqual(order(api), expected);
  for (const language of ['it', 'vi', 'tr', 'ru', 'tr']) api.setLanguage(language);
  assert.deepEqual(order(api), expected);
  assert.deepEqual(Array.from(api.languages, item => item.code), codes);
  const linked = languageApi('en', null, '?lang=ja', storage);
  assert.equal(linked.language, 'ja');
  assert.deepEqual(order(linked), expected);
  assert.equal(data.get('boopland-language'), 'tr');
  assert.deepEqual(new Set(expected), new Set(codes));
  const blocked = () => { throw Error('storage disabled'); };
  const privateTab = languageApi('en', null, '', { getItem: blocked, setItem: blocked });
  privateTab.setLanguage('vi');
  assert.equal(privateTab.language, 'vi');
  assert.deepEqual(order(privateTab), expected);
});

test('Static lobby data is current and every description matches the unsorted registry', () => {
  require('node:child_process').execFileSync(process.execPath, [
    path.resolve(__dirname, '../scripts/update-lobby-data.cjs'), '--check'
  ]);
  const full = {}, lite = {};
  vm.runInNewContext(read('gamelist.js'), { window: full });
  vm.runInNewContext(read('assets/lobby/gamelist.js'), { window: lite });
  assert.deepEqual([...lite.GAME_PICKS], [...full.GAME_PICKS]);
  assert.equal(lite.GAME_LIST.length, full.GAME_LIST.length);
  assert.deepEqual(Object.keys(lite.GAME_DESCRIPTION_VERSIONS).sort(), codes.slice(1).sort());
  for (const code of codes.slice(1)) {
    const version = lite.GAME_DESCRIPTION_VERSIONS[code];
    vm.runInNewContext(read('assets/lobby/descriptions-' + code + '.js'), { window: lite });
    const descriptions = lite.GAME_DESCRIPTIONS[version];
    assert.equal(descriptions.length, full.GAME_LIST.length);
    for (const [i, game] of lite.GAME_LIST.entries()) {
      const { locales, ...fields } = full.GAME_LIST[i];
      const { locales: titles, ...compact } = game;
      if (code === 'en') assert.equal(JSON.stringify(compact), JSON.stringify(fields));
      assert.equal(titles[code].title, locales[code].title);
      assert.equal(titles[code].description, undefined);
      assert.equal(descriptions[i], locales[code].description);
    }
  }
});

test('Every registered game has a title and description in each lobby language', () => {
  const window = {};
  vm.runInNewContext(read('gamelist.js'), { window });
  assert.ok(window.GAME_LIST.length >= 512);
  for (const game of window.GAME_LIST) {
    for (const code of codes) {
      const copy = code === 'zh-CN' ? game : game.locales[code];
      for (const key of ['title', 'description']) {
        assert.ok(copy?.[key]?.trim(), game.path + ' ' + code + ' ' + key);
      }
    }
  }
});

test('Welcome, lobby and contact have complete translations and matching placeholders', () => {
  const messages = {};
  const BooplandI18n = { register(scope, words) { messages[scope] = words; } };
  const home = read('index.html');
  const menu = Array.from(home.matchAll(/class="language-option"[^>]* data-lang="([^"]+)"/g), m => m[1]);
  assert.deepEqual(menu, codes);
  const translations = home.match(/const translations = (\{[\s\S]+?\n      \});/);
  messages.welcome = vm.runInNewContext('(' + translations[1] + ')');
  vm.runInNewContext(read('games-i18n.js'), { window: { BooplandI18n } });
  vm.runInNewContext(read('contact.html').match(/BooplandI18n\.register\('contact',[\s\S]+?\n    \}\);/)[0], { BooplandI18n });
  const placeholders = text => (text.match(/\{\w+\}/g) || []).sort();
  for (const scope of ['welcome', 'lobby', 'contact']) {
    const dict = messages[scope];
    for (const code of codes) {
      assert.deepEqual(Object.keys(dict[code]).sort(), Object.keys(dict.en).sort(), scope + '/' + code);
      for (const [key, base] of Object.entries(dict.en)) {
        const value = dict[code][key];
        assert.ok(value.trim(), scope + '/' + code + '/' + key);
        assert.deepEqual(placeholders(value), placeholders(base), scope + '/' + code + '/' + key);
      }
    }
  }
  const sitemap = read('sitemap.xml');
  for (const page of [home, read('games.html')]) {
    for (const code of codes) {
      const link = page.match(new RegExp('hreflang="' + code + '" href="([^"]+)"'));
      assert.ok(link, code);
      assert.ok(sitemap.includes('<loc>' + link[1] + '</loc>'), link[1]);
    }
  }
});
