const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read = name => fs.readFileSync(path.join(__dirname, name), 'utf8');
let catalogue;
vm.runInNewContext(read('translations.js'), { BooplandI18n: { register(scope, messages) { assert.equal(scope, 'hearts'); catalogue = messages; } } });
const languages = ['zh-CN', 'en', 'ja', 'ko', 'fr', 'de', 'es', 'pt-BR', 'vi', 'tr', 'id', 'zh-TW', 'ru', 'it'];

test('eight complete translation dictionaries have identical keys and placeholders', () => {
  assert.deepEqual(Object.keys(catalogue).sort(), languages.slice().sort());
  const keys = Object.keys(catalogue.en).sort();
  const slots = value => [...value.matchAll(/\{(\w+)\}/g)].map(m => m[1]).sort();
  for (const lang of languages) {
    assert.deepEqual(Object.keys(catalogue[lang]).sort(), keys);
    for (const key of keys) {
      assert.ok(catalogue[lang][key].trim(), lang + ':' + key);
      assert.deepEqual(slots(catalogue[lang][key]), slots(catalogue.en[key]), lang + ':' + key);
      assert.ok(!/\{\s|\s\}/.test(catalogue[lang][key]), 'invalid placeholder ' + lang + ':' + key);
    }
  }
});

test('HTML language bindings, scripts, styles and local assets resolve', () => {
  const html = read('index.html');
  for (const [, key] of html.matchAll(/data-i18n(?:-label|-title|-content)?="([^"]+)"/g)) {
    assert.ok(key.startsWith('common.') || Object.hasOwn(catalogue.en, key), key);
  }
  for (const [, url] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
    assert.ok(url.startsWith('./') || url.startsWith('../'));
    assert.ok(fs.existsSync(path.resolve(__dirname, url.split('?')[0])), url);
  }
  for (const [, url] of read('style.css').matchAll(/url\(["']([^"']+)["']\)/g)) {
    assert.ok(fs.existsSync(path.resolve(__dirname, url.split('?')[0])), url);
  }
  assert.equal(Number(html.match(/data-scripts="(\d+)"/)[1]), (html.match(/<script src=/g)||[]).length - 1);
  assert.equal((html.match(/src="\.\.\/\.\.\/analytics.js"/g) || []).length, 1);
});

test('lobby contains one Hearts record with all seven translated cards and valid cover', () => {
  const context = { window: {} };
  vm.runInNewContext(read('../../gamelist.js'), context);
  const records = context.window.GAME_LIST.filter(game => game.path === './games/hearts/index.html');
  assert.equal(records.length, 1);
  assert.equal(records[0].category, '棋牌');
  assert.ok(fs.existsSync(path.resolve(__dirname, '../..', records[0].cover)));
  for (const lang of languages.slice(1)) {
    assert.ok(records[0].locales[lang].title);
    assert.ok(records[0].locales[lang].description);
  }
});

test('upgrade metadata, cover, paper texture and dynamic text match the game',()=>{
  const entry=JSON.parse(read('upgrade-entry.json'));
  assert.ok(entry.description.length>0);
  assert.deepEqual(Object.keys(entry.locales).sort(),languages.slice(1).sort());
  for(const lang of languages.slice(1))assert.ok(entry.locales[lang].description.trim());
  assert.ok(read('style.css').includes('../../assets/game-grain.svg'));
  assert.ok(!read('style.css').includes('var(--paper-grain)'));
  for(const key of ['level0','level1','level2','style0','style1','style2','gold','season','training','left','voids','forced','holdLead','drawQueen','lowLead','keepHigh','noFeed','shed','block','under','freeHigh','lowest','trial','compare']){
    for(const lang of languages)assert.ok(catalogue[lang][key],lang+':'+key);
  }
  const {season,lessons}=require('./practice.js');
  for(const lang of languages){
    season.forEach((_,i)=>assert.ok(catalogue[lang]['goal'+i]));
    lessons.forEach((_,i)=>['lesson','aim','why'].forEach(k=>assert.ok(catalogue[lang][k+i])));
  }
});
