/* Offline regression check for every plan and every one-step hint. */
'use strict';
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const code = fs.readFileSync(path.join(__dirname, '..', 'script.js'), 'utf8');
const {scripts, choice, take, solutions, hint} = require('node:vm').runInNewContext(code + '\nStreetShow;');

// Inspect dictionaries directly. Missing entries would otherwise be
// supplied by the English fallback and go undetected in the browser.
const locales=['zh-CN','en','ja','ko','fr','de','es','pt-BR','vi','tr','id','zh-TW','ru','it'];
const card=require('../catalog-entry.json');
let words;
require('node:vm').runInNewContext(fs.readFileSync(path.join(__dirname,'..','words.js'),'utf8'),{
  BooplandI18n:{register(scope,labels){
    assert.equal(scope,'streetStandin');
    words=labels;
  }}
});
assert.deepEqual(Object.keys(words),locales);
assert.deepEqual(Object.keys(card.locales),locales.slice(1));
const keys=Object.keys(words.en).sort();
const placeholders=value=>(value.match(/\{\w+\}/g)||[]).sort();
for(const code of locales){
  const labels=words[code], item=code==='zh-CN'?card:card.locales[code];
  assert.equal(item.title,labels.title,code);
  assert.ok(item.description.trim(),code);
  assert.deepEqual(Object.keys(labels).sort(),keys,code);
  for(const k of keys){
    assert.equal(typeof labels[k],'string',code+' '+k);
    assert.ok(labels[k].trim(),code+' '+k);
    assert.deepEqual(placeholders(labels[k]),placeholders(words.en[k]),code+' '+k);
  }
  assert.ok(labels.late.includes('{n}'),code+' missing trip number');
}

let count = 0, wins = 0;
for (const scene of scripts) {
  const valid = solutions(scene);
  assert.ok(valid.length);
  wins += valid.length;
  for(let plan=0;plan<scene.limit;plan++) {
    count++;
    const result=take(scene,plan);
    let cue=0, ready=0, hidden=0, previous=false, carried=false, possible=true;
    result.shots.forEach((shot,i) => {
      const leg=scene.legs[i], street=!!(plan & choice(i)), pack=!!(plan & choice(i,true));
      let length=leg.walk;
      if(street) {
        length-=leg.cut;
        if(++hidden>scene.carts||(scene.returns&&previous)) possible=false;
      }
      if(carried) length-=leg.ready;
      if(pack) length+=leg.cost;
      ready=Math.max(ready,cue)+length;
      cue+=leg.slot;
      if(ready>cue) possible=false;
      assert.equal(shot.at,ready);
      assert.equal(shot.cue,cue);
      assert.equal(shot.late,ready-cue);
      assert.equal(shot.pack,pack);
      assert.equal(shot.front,street);
      previous=street; carried=pack;
    });
    assert.equal(!result.fail,possible);
    if(result.fail) {
      const shot=result.shots[result.fail.i];
      assert.ok(result.stop<=shot.cue);
      if(result.fail.type==='late') assert.ok(shot.at>shot.cue);
      else assert.ok(shot.exposed&&result.stop>=shot.run);
    }
    let p=plan;
    for(let step=0;step<2*scene.legs.length;step++) {
      const h=hint(scene,p);
      if(!h) break;
      p^=choice(h.i,h.hat);
    }
    assert.ok(valid.includes(p));
  }
}
assert.equal(scripts.length,30);
assert.equal(solutions(scripts[2]).join(), '3');
assert.equal(solutions(scripts[3]).join(), '4');
assert.equal(take(scripts[2],3).shots.map(s=>s.cue).join(), '330,610');
assert.equal(take(scripts[3],4).shots.map(s=>s.cue).join(), '300,610');
console.log({scenes:scripts.length,plans:count,solutions:wins,locales:locales.length,keys:keys.length});
