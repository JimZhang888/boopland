const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

test('Reapplying the same language leaves translated controls untouched, including after a language switch', () => {
  const window = { addEventListener() {}, dispatchEvent() {} };
  const location = new URL('https://example.test/games.html?lang=zh-CN');
  const document = {
    currentScript: { src: 'https://example.test/i18n.js' },
    documentElement: {},
    addEventListener() {},
    querySelectorAll() { return []; }
  };
  vm.runInNewContext(fs.readFileSync(path.resolve(__dirname, '../i18n.js'), 'utf8'), {
    window, location, document, URL, CustomEvent: class {}
  });
  let writes = 0, text = '';
  const attrs = { 'data-i18n': 'common.back', 'data-i18n-label': 'common.back' };
  const control = {
    matches: selector => Object.hasOwn(attrs, selector.slice(1, -1)),
    querySelectorAll: () => [],
    getAttribute: key => attrs[key],
    setAttribute(key, value) { writes++; attrs[key] = value; },
    get textContent() { return text; },
    set textContent(value) { writes++; text = value; }
  };
  const i18n = window.BooplandI18n;
  for (const language of i18n.languages) {
    i18n.setLanguage(language.code, false);
    i18n.apply(control);
    assert.equal(text, i18n.t('common.back'));
    assert.equal(attrs['aria-label'], text);
    const before = writes;
    i18n.apply(control);
    assert.equal(writes, before);
    // A control whose live text was replaced still needs translation.
    control.textContent = '';
    i18n.apply(control);
    assert.equal(text, i18n.t('common.back'));
  }
});
