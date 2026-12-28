'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const S=require('./storage'),E=require('./engine'),levels=require('./levels'),locales=require('./locales');
test('blocked storage keeps a playable blank campaign and never throws',()=>{
  const broken={getItem(){throw Error('denied')},setItem(){throw Error('denied')}};
  assert.deepEqual(S.read(broken,levels),S.blank());assert.equal(S.write(broken,S.blank(),E.createState(levels[0])),false);
});
test('malformed progress and run recover independently without trusting corrupt data',()=>{
  for(const raw of ['oops','null','[]','{}',JSON.stringify({version:1,completed:[20],best:{}})])assert.deepEqual(S.read({getItem:()=>raw},levels),S.blank());
  const good={version:1,completed:[1,2],best:{1:212,2:-10,999:5},run:{version:999}};
  assert.deepEqual(S.read({getItem:()=>JSON.stringify(good)},levels),{version:1,completed:[1,2],best:{1:212},crystals:[],run:null});
});
test('saved game round-trips a live trap and continues deterministically',()=>{
  let s=E.createState(levels[0]);s.player={x:10,y:11,cooldown:0,shield:0};s=E.step(s,'digLeft');assert.equal(s.holes.length,1);
  let raw;const memory={getItem:()=>raw,setItem:(k,v)=>{raw=v}};
  assert.equal(S.write(memory,S.blank(),s),true);const back=S.read(memory,levels).run;
  assert.deepEqual(E.snapshot(back),E.snapshot(s));assert.deepEqual(E.snapshot(E.step(back,'right')),E.snapshot(E.step(s,'right')));
});
test('all fourteen languages have every static, dynamic and accessibility message',()=>{
  const languages=['zh-CN','en','ja','ko','fr','de','es','pt-BR','vi','tr','id','zh-TW','ru','it'];assert.deepEqual(Object.keys(locales).sort(),languages.sort());
  const keys=Object.keys(locales.en).sort();
  for(const lang of languages){assert.deepEqual(Object.keys(locales[lang]).sort(),keys);for(const key of keys){assert.ok(typeof locales[lang][key]==='string'&&locales[lang][key].length>0);assert.deepEqual((locales[lang][key].match(/\{\w+\}/g)||[]).sort(),(locales.en[key].match(/\{\w+\}/g)||[]).sort(),lang+':'+key);}}
});
test('a corrupt run cannot bypass campaign unlocks, while a completed run can resume',()=>{
  const data={version:1,completed:[],best:{},run:E.snapshot(E.createState(levels[19]))};
  assert.equal(S.read({getItem:()=>JSON.stringify(data)},levels).run,null);
  data.completed=Array.from({length:19},(_,i)=>i+1);assert.ok(S.read({getItem:()=>JSON.stringify(data)},levels).run);
});
