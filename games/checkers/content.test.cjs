'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const messages = require('./translations.js');
const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');

test('all fourteen languages contain every message and matching interpolation fields', () => {
  assert.deepEqual(Object.keys(messages).sort(), ['zh-CN', 'en', 'ja', 'ko', 'fr', 'de', 'es', 'pt-BR', 'vi', 'tr', 'id', 'zh-TW', 'ru', 'it'].sort());
  const expected = Object.keys(messages.en).sort();
  const fields = text => [...text.matchAll(/\{(\w+)\}/g)].map(m => m[1]).sort();
  for (const [language, dict] of Object.entries(messages)) {
    assert.deepEqual(Object.keys(dict).sort(), expected, language);
    for (const key of expected) {
      assert.ok(typeof dict[key] === 'string' && dict[key].length > 0, `${language}.${key}`);
      assert.deepEqual(fields(dict[key]), fields(messages.en[key]), `${language}.${key}`);
    }
  }
  for (const match of html.matchAll(/data-i18n(?:-label|-title)?="checkers\.([^"]+)"/g)) assert.ok(messages.en[match[1]], match[1]);
});

test('static entry uses existing relative files, shared i18n and analytics exactly once', () => {
  const sources = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map(m => m[1].replace(/\?v=[\w.-]+$/, ''));
  for (const source of sources) {
    assert.ok(!/^(?:https?:|\/)/.test(source), source);
    assert.ok(fs.existsSync(path.join(__dirname, source.split(/[?#]/)[0])), source);
  }
  assert.equal(sources.filter(s => s === '../../i18n.js').length, 1);
  assert.equal(sources.filter(s => s === '../../analytics.js').length, 1);
  assert.ok(sources.indexOf('../../i18n.js') < sources.indexOf('game.js'));
  assert.ok(html.includes('data-i18n="common.back"'));
  assert.ok(!/<select[^>]+(?:lang|language)/.test(html));
});

test('loader tracks all blocking scripts and suggested descriptions cover the lobby locales', () => {
  const scripts = [...html.matchAll(/<script\b[^>]+>/g)].map(match=>match[0]);
  assert(scripts[0].includes('game-loader.js'));
  assert.equal(Number(scripts[0].match(/data-scripts="(\d+)"/)[1]), scripts.slice(1).filter(tag=>!tag.includes('analytics.js')).length);
  const entry = require('./upgrade-entry.json');
  for (const locale of Object.keys(messages)) {
    assert((locale==='zh-CN' ? entry : entry.locales[locale]).description.length>10);
  }
});
