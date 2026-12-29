'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const translations = require('./translations.js');
const catalogue = require('./catalog-entry.json');
const html = fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
const js = fs.readFileSync(path.join(__dirname,'game.js'),'utf8');
const langs=['zh-CN','en','ja','ko','fr','de','es','pt-BR','vi','tr','id','zh-TW','ru','it'];
const placeholders = text => [...text.matchAll(/\{(\w+)\}/g)].map(m=>m[1]).sort();

test('all fourteen languages provide every message and matching dynamic placeholders',()=>{
  assert.deepEqual(Object.keys(translations).sort(),langs.slice().sort());
  const keys=Object.keys(translations['zh-CN']).sort();
  for(const lang of langs){
    assert.deepEqual(Object.keys(translations[lang]).sort(),keys,lang);
    for(const key of keys){
      assert.equal(typeof translations[lang][key],'string'); assert.ok(translations[lang][key].trim(),lang+'.'+key);
      assert.deepEqual(placeholders(translations[lang][key]),placeholders(translations['zh-CN'][key]),lang+'.'+key);
    }
  }
});
test('static, accessible and direct dynamic bindings exist in the dictionaries',()=>{
  for(const m of html.matchAll(/data-i18n(?:-label|-title)?="ink\.([^"]+)"/g)) assert.ok(translations.en[m[1]],m[1]);
  // Bare t() reads the game dictionary. I.t() uses the shared translator.
  const bindings = new Set();
  for(const [,prefix,key] of js.matchAll(/\b(I\.)?t\('([^']+)'(?:,|\))/g)){
    if(prefix) bindings.add(key);
    else assert.ok(translations.en[key],key);
  }
  const shared = new vm.Script(fs.readFileSync(path.resolve(__dirname,'../../i18n.js'),'utf8'));
  for(const lang of langs){
    const window = { addEventListener() {} };
    const document = { currentScript:{src:'file:///i18n.js'}, documentElement:{}, querySelectorAll:()=>[], addEventListener() {} };
    shared.runInNewContext({window,document,URL,location:{href:'file:///index.html?lang='+lang}});
    assert.equal(window.BooplandI18n.language,lang);
    for(const key of bindings){
      const text = window.BooplandI18n.t(key);
      assert.ok(text.trim() && text!==key,lang+'.'+key);
    }
  }
  for(let level=1;level<=30;level++) for(const lang of langs) assert.ok(translations[lang]['page'+level]);
});
test('catalogue has the requested identity and all thirteen localized records',()=>{
  assert.equal(catalogue.title,'圈地小画家'); assert.equal(catalogue.category,'动作');
  assert.equal(catalogue.path,'./games/ink-territory/index.html'); assert.match(catalogue.color,/^#[0-9a-fA-F]{6}$/);
  assert.deepEqual(Object.keys(catalogue.locales).sort(),langs.filter(x=>x!=='zh-CN').sort());
  for(const lang of langs.filter(x=>x!=='zh-CN')){
    assert.equal(catalogue.locales[lang].title,translations[lang].title); assert.ok(catalogue.locales[lang].description.length>15);
  }
});
test('the static entry uses available relative files and exactly one shared language/analytics script',()=>{
  for(const match of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
    const ref=match[1]; assert.ok(!/^(https?:|\/)/.test(ref),'external or absolute '+ref);
    assert.ok(fs.existsSync(path.resolve(__dirname,ref.split("?")[0])),ref);
  }
  assert.equal((html.match(/src="\.\.\/\.\.\/i18n\.js(?:\?v=[\w.-]+)?"/g)||[]).length,1);
  assert.equal((html.match(/src="\.\.\/\.\.\/analytics\.js(?:\?v=[\w.-]+)?"/g)||[]).length,1);
  const sources=Array.from(html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/g),m=>m[1].split('?')[0]);
  assert.ok(sources.indexOf('../../i18n.js')<sources.indexOf('game.js'));
  assert.doesNotMatch(html,/type="module"|<select\b|language-selector/);
  assert.doesNotMatch(js,/\bfetch\s*\(|XMLHttpRequest|https?:\/\//);
});
