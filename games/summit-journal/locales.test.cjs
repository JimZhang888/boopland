const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { codes, rows, dictionaries } = require('./locales.js');

test('all interface messages have fourteen non-empty translations and matching interpolation variables', () => {
  const variables = value => [...value.matchAll(/\{(\w+)\}/g)].map(m => m[1]).sort();
  for (const [key, values] of Object.entries(rows)) {
    assert.equal(values.length, 14, key);
    for (let i = 0; i < codes.length; i++) {
      assert.equal(typeof values[i], 'string', key + '/' + codes[i]); assert.ok(values[i].length, key);
      assert.deepEqual(variables(values[i]), variables(values[0]), key + '/' + codes[i]);
      if (['en','fr','de','es','pt-BR','vi','tr','id','ru','it'].includes(codes[i])) assert.ok(!/[\u4e00-\u9fff]/.test(values[i]), key + '/' + codes[i]);
    }
  }
  assert.equal(Object.keys(dictionaries).length, 14);
});
test('every static translation binding is registered, with local shared scripts and no language selector', () => {
  const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
  for (const [, key] of html.matchAll(/data-i18n(?:-label|-title)?="summit\.([^\"]+)"/g)) assert.ok(rows[key], key);
  assert.ok(html.includes('../../i18n.js')); assert.ok(html.includes('../../analytics.js'));
  assert.ok(html.includes('../../games.html')); assert.ok(!html.includes('<select'));
});
