const assert=require('node:assert/strict');
const E=require('../engine.js');
const {trace,forecast,distance,advance,mix,patrol}=E;
global.window={};
require('../levels.js');
const levels=window.GatherLevels;
assert.equal(levels.length,80);
assert.equal(new Set(levels.map(l=>JSON.stringify(l.posts))).size,levels.length);
let minimumSpacing=Infinity, tolerance=0, tests=0;
let seed=2468013;
const wobble=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)*14-7;
for (const [id,l] of levels.entries()) {
  const s=trace(l), f=forecast(s);
  assert.equal(f.reason,'','guide failed on board '+(id+1));
  assert.ok(s.d<=l.par);
  assert.equal(s.count,1+Math.floor(s.d/E.step));
  assert.ok(s.swords.length<=4);
  for(let d=0;d<=584;d++) {
    const p=l.posts.map(x=>patrol(x,d)).concat(l.lamps);
    for(let i=0;i<p.length;i++) for(let j=0;j<i;j++) minimumSpacing=Math.min(minimumSpacing,distance(p[i],p[j]));
  }
  for (const parts of [2,5,13,73]) {
    const stepped=E.begin(l);
    for(let i=1;i<l.route.length;i++) for(let k=1;k<=parts;k++) advance(stepped,mix(l.route[i-1],l.route[i],k/parts));
    assert.equal(forecast(stepped).reason,'');
    assert.ok(Math.abs(stepped.d-s.d)<.0001);
    assert.ok(s.swords.every((p,i)=>distance(p,stepped.swords[i])<.0001));
  }
  const tiled=[l.route[0]];
  for(let i=1;i<l.route.length;i++)for(let k=1;k<=800;k++)
    tiled.push(mix(l.route[i-1],l.route[i],k/800));
  const sampled=trace(l,tiled), packed=E.pack(sampled);
  assert.equal(packed.clock,1);
  assert.ok(packed.path.length<=640);
  const longReplay=E.unpack(l,JSON.parse(JSON.stringify(packed)));
  assert.ok(longReplay);
  assert.equal(longReplay.d,sampled.d);
  assert.ok(longReplay.swords.every((p,i)=>distance(sampled.swords[i],p)<1e-6));
  const old=E.unpack(l,{path:l.route,d:Math.ceil(s.d)});
  assert.ok(old && !forecast(old).reason);
  for(let d=1;d<s.d;d+=13) {
    const a=trace(l,l.route,d), b=E.cursor(s,d);
    assert.ok(distance(a.hero,b.hero)<1e-6);
    assert.equal(a.count,b.count);
    assert.equal(forecast(a).reason,forecast(b).reason);
    assert.ok(a.swords.every((p,i)=>distance(p,b.swords[i])<1e-6));
  }
  for(const [a,b] of E.windows(s)) {
    const mid=E.editable(s,(a+b)/2);
    assert.equal(forecast(mid).reason,'');
    assert.ok(mid.path.at(-1)===mid.hero);
  }
  for(let i=0;i<100;i++) {
    const perturbed=l.route.map((p,i)=>i?p.map(x=>x+wobble()):p);
    if(!forecast(trace(l,perturbed)).reason)tolerance++;
    tests++;
  }
}
assert.ok(minimumSpacing>=70);
assert.equal(forecast(trace(levels[0],levels[0].foil)).reason,'bump');
assert.equal(forecast(trace(levels[0])).pierce,2);
const middle=levels[8],short=trace(middle,middle.foil),long=trace(middle);
assert.equal(short.count,4);assert.equal(long.count,5);
assert.equal(forecast(short).caught,2);assert.equal(forecast(long).caught,2);
assert.equal(forecast(short).reason,'lit');assert.equal(forecast(long).reason,'');
assert.equal(forecast(short).rays[0].burning.length,1);
assert.ok(distance(short.hero,long.hero)<.00001);
assert.ok(distance(short.swords[1],long.swords[0])<.00001);
// Fast motion crossing a moving opponent, including its change of direction.
const race={route:[[52,254],[449,254]],lamps:[],posts:[[390,248,1,0,27]]};
assert.equal(forecast(trace(race)).reason,'bump');
assert.equal(E.liveLight({flip:1},4,0),false);
assert.equal(E.liveLight({flip:1},5,0),true);
// Deliberately non-compressible detours must keep the winning blade positions.
const loop=[levels[0].route[0]];
for(let i=0;i<2800;i++)loop.push([57,i%2?310:164]);
const jagged=trace(levels[0],loop.concat(levels[0].route.slice(1)));
for(let d=0;d<jagged.d;d+=123.45)
  assert.ok(Math.abs(E.distanceAt(E.railAt(d,jagged.d),jagged.d)-d)<1e-6);
assert.equal(E.railLength(jagged.d)-E.railAt(jagged.d-730,jagged.d),730);
for(const cap of [80,640]) {
  const rec=E.pack(jagged,cap);
  assert.ok(rec.path.length<=cap);
  const echo=E.unpack(levels[0],rec);
  assert.ok(echo && !forecast(echo).reason);
  assert.ok(echo.swords.every((p,i)=>distance(p,jagged.swords[i])<1e-6));
}
assert.equal(E.unpack(levels[0],{d:17}),null);
assert.equal(E.unpack(levels[0],{d:1,clock:1,path:[[1,2,0],[3,4,-2]]}),null);
let locales;
window.BooplandI18n={register:(scope,dict)=>{assert.equal(scope,'sword-gather');locales=dict;}};
require('../words.js');
const codes=['zh-CN','en','ja','ko','fr','de','es','pt-BR','vi','tr','id','zh-TW','ru','it'];
const catalog=require('../catalog-entry.json');
assert.deepEqual(Object.keys(locales),codes);
assert.deepEqual(Object.keys(catalog.locales),codes.slice(1));
for(const [lang,dict] of Object.entries(locales)) {
  const entry=lang==='zh-CN'?catalog:catalog.locales[lang];
  assert.equal(entry.title,dict.title);
  assert.ok(entry.description?.trim());
  for(const [name,value] of Object.entries(dict))assert.ok(value.trim()&&!/[<>]/.test(value),lang+' '+name);
  assert.deepEqual(Object.keys(dict).sort(),Object.keys(locales.en).sort());
  for(const k in dict) assert.deepEqual(dict[k].match(/\{\w+\}/g),locales.en[k].match(/\{\w+\}/g));
}
console.log('Verified 48 campaign and 32 daily layouts, 4 sampling rates, guard/impact/patrol cases and 14 language dictionaries.');
console.log('Smallest spacing during motion:',minimumSpacing.toFixed(1));
console.log('Guide perturbation ±7 units:', tolerance+'/'+tests,'valid returns.');
console.log('Verified indexed seeking, real release windows, v1 replays, 2,400+ samples per board and both compact replay budgets.');
