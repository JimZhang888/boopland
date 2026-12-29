'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const messages = require('./translations.js');

test('all fourteen languages have the same complete message keys and interpolation fields', () => {
  assert.deepEqual(Object.keys(messages).sort(), ['zh-CN', 'en', 'ja', 'ko', 'fr', 'de', 'es', 'pt-BR', 'vi', 'tr', 'id', 'zh-TW', 'ru', 'it'].sort());
  const reference = Object.keys(messages.en).sort();
  const placeholders = value => [...value.matchAll(/\{(\w+)\}/g)].map(m => m[1]).sort();
  for (const [language, catalogue] of Object.entries(messages)) {
    assert.deepEqual(Object.keys(catalogue).sort(), reference, language);
    for (const key of reference) {
      assert.ok(typeof catalogue[key] === 'string' && catalogue[key].trim(), `${language}.${key}`);
      assert.deepEqual(placeholders(catalogue[key]), placeholders(messages.en[key]), `${language}.${key}`);
      assert.equal(/<\/?\w+/.test(catalogue[key]), false, 'messages are plain text');
    }
  }
});

test('static translated text and all local entry resources exist without modules or fetch', () => {
  const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
  for (const match of html.matchAll(/data-i18n(?:-label|-title)?="klondike\.([^"]+)"/g)) assert.ok(messages.en[match[1]], match[1]);
  for (const match of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
    assert.ok(!/^https?:|^\//.test(match[1]), match[1]);
    assert.ok(fs.existsSync(path.resolve(__dirname, match[1].split('?')[0])), match[1]);
  }
  assert.equal((html.match(/src="\.\.\/\.\.\/analytics\.js(?:\?v=[\w.-]+)?"/g) || []).length, 1);
  assert.equal((html.match(/src="\.\.\/\.\.\/i18n\.js(?:\?v=[\w.-]+)?"/g) || []).length, 1);
  assert.ok(html.includes('data-i18n="common.back"'));
  for (const name of ['engine.js', 'game.js', 'translations.js', 'strategy.js', 'deals.js']) {
    const js = fs.readFileSync(path.join(__dirname, name), 'utf8');
    assert.equal(/\bfetch\s*\(|\bimport\s*\(/.test(js), false, name);
  }
  assert.equal(/type="module"/.test(html), false);
});

test('catalog record uses the assigned path, category and thirteen complete locale pairs', () => {
  const record = JSON.parse(fs.readFileSync(path.join(__dirname, 'catalog-entry.json'), 'utf8'));
  assert.equal(record.title, '纸间接龙');
  assert.equal(record.category, '棋牌');
  assert.equal(record.path, './games/klondike/index.html');
  assert.ok(/^#[a-fA-F0-9]{6}$/.test(record.color));
  assert.ok(record.description.length > 10);
  assert.deepEqual(Object.keys(record.locales).sort(), Object.keys(messages).filter(l => l !== 'zh-CN').sort());
  for (const [language, entry] of Object.entries(record.locales)) {
    assert.equal(entry.title, messages[language].title);
    assert.ok(entry.description.length > 10);
  }
});

test('upgrade copy covers every locale and the loader counts each blocking dependency', () => {
  const upgrade = JSON.parse(fs.readFileSync(path.join(__dirname, 'upgrade-entry.json'), 'utf8'));
  assert.ok(upgrade.description.length>10);
  assert.deepEqual(Object.keys(upgrade.locales).sort(),Object.keys(messages).filter(l=>l!=='zh-CN').sort());
  for(const entry of Object.values(upgrade.locales)) assert.ok(entry.description.length>10);
  const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
  const scripts=Array.from(html.matchAll(/<script[^>]*src="([^"]+)"/g),m=>m[1]);
  assert.ok(scripts[0].includes('game-loader.js'));
  assert.equal(Number(html.match(/data-scripts="(\d+)"/)[1]),scripts.filter(src=>!/analytics|game-loader/.test(src)).length);
});
