const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

test('The first pageshow preserves live text, while a cached page picks up the latest language', () => {
  const events = [], attrs = {
    'data-i18n': 'common.back', 'data-i18n-title': 'common.home',
    'data-i18n-label': 'common.language', 'data-i18n-placeholder': 'common.back',
    'data-i18n-content': 'common.home'
  };
  const control = {
    getAttribute: key => attrs[key],
    setAttribute(key, value) { attrs[key] = value; }
  };
  let passes = 0;
  const window = {
    addEventListener(type, fn) { if (type === 'pageshow') events.push(fn); },
    dispatchEvent() {}
  };
  const document = {
    currentScript: { src: 'https://example.test/i18n.js' },
    documentElement: {},
    addEventListener() {},
    querySelectorAll(selector) {
      if (selector === 'a[href]') return [];
      passes++;
      return [control];
    }
  };
  vm.runInNewContext(fs.readFileSync(path.resolve(__dirname, '../i18n.js'), 'utf8'), {
    window, document, URL, CustomEvent: class {},
    location: new URL('https://example.test/games.html?lang=zh-CN'),
    localStorage: { getItem: () => 'en' }
  });
  assert.equal(passes, 1);
  assert.equal(control.textContent, '返回大厅');
  control.textContent = '第 8 关';
  assert.equal(window.BooplandI18n.setLanguage('zh-CN', false), true);
  assert.equal(control.textContent, '第 8 关');
  events.forEach(fn => fn({ persisted: false }));
  assert.equal(control.textContent, '第 8 关');
  assert.equal(passes, 1);
  events.forEach(fn => fn({ persisted: true }));
  assert.equal(passes, 2);
  assert.equal(control.textContent, 'Back to the lobby');
  assert.equal(attrs.placeholder, control.textContent);
  assert.equal(attrs['aria-label'], 'Choose language');
  assert.equal(attrs.title, 'Back home ↗');
  assert.equal(attrs.content, attrs.title);
  control.textContent = 'Resume';
  events.forEach(fn => fn({ persisted: true }));
  assert.equal(passes, 2);
  assert.equal(control.textContent, 'Resume');
});

test('blocked reads preserve play history and language changes leave legacy recent choices untouched', () => {
  const window = { addEventListener() {}, dispatchEvent() {} };
  const document = {
    currentScript: { src: 'https://example.test/i18n.js' },
    documentElement: {}, addEventListener() {}, querySelectorAll: () => []
  };
  const location = new URL('https://example.test/games/river-ribbon/index.html?lang=en');
  const data = new Map([
    ['boopland-recent-languages', '["en","fr","de"]'],
    ['boopland-play-history:/games/', '{"rug-rescue":123}']
  ]);
  let denied = true;
  const localStorage = {
    getItem(key) {
      if (denied) throw new Error('denied');
      return data.get(key) ?? null;
    },
    setItem: (key, value) => data.set(key, value)
  };
  vm.runInNewContext(fs.readFileSync(path.resolve(__dirname, '../i18n.js'), 'utf8'), {
    window, location, document, localStorage, URL, CustomEvent: class {}
  });
  const { BooplandI18n: i18n, BooplandHistory: history } = window;
  assert.equal(i18n.setLanguage('ru'), true);
  assert.equal(data.get('boopland-language'), 'ru');
  assert.equal(data.get('boopland-recent-languages'), '["en","fr","de"]');
  assert.equal(data.get(history.key), '{"rug-rescue":123}');
  denied = false;
  i18n.setLanguage('it');
  history.record(location.href);
  assert.equal(data.get('boopland-language'), 'it');
  assert.equal(data.get('boopland-recent-languages'), '["en","fr","de"]');
  assert.equal(history.read()['rug-rescue'], 123);
  assert.ok(history.read()['river-ribbon'] > 0);
});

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
