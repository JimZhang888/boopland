'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const dictionaries = require('./strings.js');
test('all eight languages cover every message and preserve interpolation placeholders', () => {
  const keys = Object.keys(dictionaries.en).sort();
  assert.equal(Object.keys(dictionaries).length, 8);
  for (const [language, messages] of Object.entries(dictionaries)) {
    assert.deepEqual(Object.keys(messages).sort(), keys);
    for (const key of keys) {
      assert.equal(typeof messages[key], 'string', `${language}.${key}`);
      assert.ok(messages[key].trim(), `${language}.${key}`);
      assert.deepEqual([...messages[key].matchAll(/\{\w+\}/g)].map(m => m[0]).sort(), [...dictionaries.en[key].matchAll(/\{\w+\}/g)].map(m => m[0]).sort(), `${language}.${key}`);
      if (['en', 'fr', 'de', 'es', 'pt-BR'].includes(language)) assert.ok(!/[\u3400-\u9fff]/.test(messages[key]), `${language}.${key} must not fall back to Chinese`);
    }
  }
});
test('all static scripts, stylesheet and illustrations are local and exist', () => {
  const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
  const refs = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map(m => m[1]);
  assert.ok(refs.includes('../../i18n.js')); assert.ok(refs.includes('../../analytics.js'));
  assert.equal(refs.filter(r => r.endsWith('analytics.js')).length, 1);
  assert.ok(refs.includes('../../games.html'));
  for (const ref of refs) { assert.ok(!/^https?:|^\//.test(ref)); assert.ok(fs.existsSync(path.join(__dirname, ref)), ref); }
  const map = fs.readFileSync(path.join(__dirname, 'neighborhood.svg'), 'utf8');
  assert.ok(map.includes('viewBox="0 0 660 400"'));
  assert.ok(!map.includes('<image'), 'The map draws without image requests');
  const cover = fs.readFileSync(path.join(__dirname, 'cover-boop.webp'));
  assert.equal(cover.toString('ascii', 0, 4), 'RIFF');
  assert.equal(cover.toString('ascii', 8, 12), 'WEBP');
});
test('catalog entry uses the assigned paths and all seven non-Chinese localizations', () => {
  const entry = JSON.parse(fs.readFileSync(path.join(__dirname, 'catalog-entry.json'), 'utf8'));
  assert.equal(entry.title, dictionaries['zh-CN'].title);
  assert.equal(entry.category, '策略');
  assert.equal(entry.path, './games/rescue-dispatch/index.html');
  assert.equal(entry.cover, './games/rescue-dispatch/cover-boop.webp');
  assert.match(entry.color, /^#[a-fA-F0-9]{6}$/);
  for (const lang of Object.keys(dictionaries).filter(lang => lang !== 'zh-CN')) {
    assert.equal(entry.locales[lang].title, dictionaries[lang].title);
    assert.ok(entry.locales[lang].description.length > 20);
  }
});
