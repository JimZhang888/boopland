'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const translations=require('./translations.js');
const languages=['zh-CN','en','ja','ko','fr','de','es','pt-BR','vi','tr','id','zh-TW','ru','it'];
const keys=Object.keys(translations.en).sort();
const placeholders=text=>(text.match(/\{\w+\}/g)||[]).sort();
test('all local artwork and fonts used by the board exist',()=>{
  const css=fs.readFileSync(path.join(__dirname,'style.css'),'utf8');
  for(const [,ref] of css.matchAll(/url\("([^"]+)"\)/g)){
    assert(!/^(https?:|\/)/.test(ref));
    assert(fs.statSync(path.resolve(__dirname,ref)).size>0,ref);
  }
});
for(const language of languages)test(`all ${keys.length} strings and interpolation fields are translated for ${language}`,()=>{
  assert.deepEqual(Object.keys(translations[language]).sort(),keys);
  for(const key of keys){assert.equal(typeof translations[language][key],'string');assert(translations[language][key].length>0);assert.deepEqual(placeholders(translations[language][key]),placeholders(translations.en[key]),`${language}.${key}`);}
});
test('static entry loads its local assets, shared i18n and analytics exactly once',()=>{
  const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
  const refs=[...html.matchAll(/(?:src|href)="([^"]+)"/g)].map(m=>m[1].replace(/\?v=[\w.-]+$/, ''));
  for(const ref of refs){assert(!/^(https?:|\/)/.test(ref));assert(fs.existsSync(path.resolve(__dirname,ref.split(/[?#]/, 1)[0])),ref);}
  assert.equal(refs.filter(x=>x==='../../i18n.js').length,1);assert.equal(refs.filter(x=>x==='../../analytics.js').length,1);
  assert(html.indexOf('../../i18n.js')<html.indexOf('game.js'));
  for(const [,name]of html.matchAll(/data-i18n(?:-label)?="xiangqi\.([^"]+)"/g))assert(keys.includes(name),name);
});
