'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const read = name => fs.readFileSync(path.join(__dirname, '..', name), 'utf8');
// This order also defines the columns of the compact in-game dictionaries.
const codes = ['zh-CN', 'en', 'ja', 'ko', 'fr', 'de', 'es', 'pt-BR', 'vi', 'tr', 'id', 'zh-TW', 'ru', 'it'];

function languageApi(preferred, saved, query = '') {
  const window = { addEventListener() {}, dispatchEvent() {} };
  const document = {
    currentScript: { src: 'https://example.test/i18n.js' },
    documentElement: {}, addEventListener() {}, querySelectorAll: () => []
  };
  vm.runInNewContext(read('i18n.js'), {
    window, document, URL, CustomEvent: class {},
    navigator: { language: preferred }, localStorage: { getItem: () => saved },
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
