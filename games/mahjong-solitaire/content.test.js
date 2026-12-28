'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const translations = require('./translations.js');
const E = require('./engine.js');
const locales = ['zh-CN', 'en', 'ja', 'ko', 'fr', 'de', 'es', 'pt-BR', 'vi', 'tr', 'id', 'zh-TW', 'ru', 'it'];
const placeholders = text => [...text.matchAll(/\{(\w+)\}/g)].map(match => match[1]).sort();
test('All fourteen languages cover every message and preserve interpolation fields', () => {
  assert.deepEqual(Object.keys(translations), locales);
  const keys = Object.keys(translations['zh-CN']).sort();
  for (const locale of locales) {
    assert.deepEqual(Object.keys(translations[locale]).sort(), keys, locale);
    for (const key of keys) {
      assert.equal(typeof translations[locale][key], 'string');
      assert.ok(translations[locale][key].trim().length, `${locale}.${key}`);
      assert.deepEqual(placeholders(translations[locale][key]), placeholders(translations['zh-CN'][key]), `${locale}.${key}`);
    }
  }
});
test('Every static binding, dynamic literal and tile face has translations', () => {
  const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
  const source = fs.readFileSync(path.join(__dirname, 'game.js'), 'utf8');
  const required = [...html.matchAll(/data-i18n(?:-label)?="stackPairs\.([\w]+)"/g), ...source.matchAll(/\bt\('([\w]+)'/g), ...source.matchAll(/announce\('([\w]+)'/g)].map(match => match[1]);
  required.push(...E.layoutIds,...E.levels,...E.levels.map(k=>k+'Tip'));
  for (const face of E.FACES) {
    const [group, number] = face.split('-');
    required.push(['flower', 'season'].includes(group) ? `${group}${number}` : group);
  }
  for (const locale of locales) for (const key of required) assert.ok(translations[locale][key], `${locale}.${key}`);
});
test('Catalog has the requested path, category and thirteen translated entries', () => {
  const entry = JSON.parse(fs.readFileSync(path.join(__dirname, 'catalog-entry.json'), 'utf8'));
  assert.equal(entry.title, '叠牌寻对');
  assert.equal(entry.category, '棋牌');
  assert.equal(entry.path, './games/mahjong-solitaire/index.html');
  assert.match(entry.color, /^#[0-9a-f]{6}$/i);
  for (const locale of locales.slice(1)) {
    assert.equal(entry.locales[locale].title, translations[locale].title);
    assert.ok(entry.locales[locale].description.length > 10);
  }
});
test('The entry uses existing local resources, one analytics loader and shared i18n before the game', () => {
  const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
  const scripts = [...html.matchAll(/<script[^>]+src="([^"]+)"/g)].map(match => match[1]);
  assert.equal(+html.match(/data-scripts="(\d+)"/)[1], scripts.length - 2);
  assert.equal(scripts.filter(src => src === '../../analytics.js').length, 1);
  const paths = scripts.map(src => src.split(/[?#]/)[0]);
  assert.ok(paths.includes('../../i18n.js') && paths.indexOf('../../i18n.js') < paths.indexOf('game.js'));
  for (const src of scripts) assert.ok(fs.existsSync(path.resolve(__dirname, src.split('?')[0])), src);
  assert.match(html, /href="\.\.\/\.\.\/games\.html"/);
  assert.doesNotMatch(html, /type="module"|https?:\/\//);
});
