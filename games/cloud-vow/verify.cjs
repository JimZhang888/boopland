const assert = require('node:assert/strict');
const test = require('node:test');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const E = require('./engine.js');

function setup() {
  const s=E.create(); E.begin(s); E.recruit(s); [0,1,2].forEach(i=>E.herb(s,i)); E.travel(s,'forest'); return s;
}
function win(s, type) {
  assert.ok(E.startBattle(s,type)); let turns=0;
  while(!s.battle.result&&turns++<100){
    const action=E.intent(s)==='heavy'?'guard':s.hp<65&&s.potions?'potion':s.battle.focus===3?'duet':s.mp>=12?'skill':'attack';
    assert.ok(E.act(s,action).ok);
    assert.ok(E.restore(JSON.stringify(s)),'every combat turn must restore');
  }
  assert.equal(s.battle.result,'won'); E.leaveBattle(s);
}

test('both endings are reachable through the full chapter',()=>{
  for(const ending of ['keep','free']){
    const s=setup();win(s,'wisp');assert.equal(s.phase,3);
    assert.ok(E.cultivate(s));assert.equal(E.rune(s,'fire'),'wrong');assert.equal(s.puzzle.length,0);
    for(const value of ['water','wood','fire']) E.rune(s,value);
    assert.equal(s.phase,4);win(s,'guardian');assert.ok(s.sword);
    assert.ok(E.cultivate(s));assert.ok(E.travel(s,'altar'));win(s,'sovereign');
    assert.ok(E.finish(s,ending));assert.equal(s.phase,7);assert.equal(E.restore(JSON.stringify(s)).ending,ending);
    assert.equal(E.finish(s,ending),false);
  }
});
test('quest gates and rewards cannot be bypassed or claimed twice',()=>{
  const s=E.create();assert.equal(E.travel(s,'forest'),false);assert.equal(E.travel(s,'altar'),false);
  assert.equal(E.herb(s,0),false);assert.equal(E.startBattle(s,'sovereign'),false);assert.equal(E.finish(s,'free'),false);
  E.recruit(s);assert.equal(E.recruit(s),false);assert.ok(E.chest(s));assert.equal(E.chest(s),false);
  assert.ok(E.herb(s,0));const xp=s.xp;assert.equal(E.herb(s,0),false);assert.equal(s.xp,xp);
  [1,2].forEach(i=>E.herb(s,i));assert.equal(s.phase,2);E.travel(s,'forest');
  assert.equal(E.rune(s,'water'),'locked');E.startBattle(s,'wisp');assert.equal(E.travel(s,'village'),false);
  assert.equal(E.cultivate(s),false);assert.equal(E.rest(s),false);assert.equal(E.act(s,'duet').ok,false);
});
test('guard reduces telegraphed damage and recovers spirit',()=>{
  const base=setup();E.startBattle(base,'wisp');base.battle.round=3;base.mp=0;
  const guarded=structuredClone(base),unguarded=structuredClone(base);E.act(guarded,'guard');E.act(unguarded,'attack');
  assert.ok(guarded.hp>unguarded.hp);assert.equal(guarded.mp,16);
  assert.equal(E.act(base,'skill').ok,false);assert.equal(E.act(base,'potion').ok,false);
});
test('defeat allows a full retry without spending all medicine or losing quest progress',()=>{
  const s=setup();E.startBattle(s,'wisp');s.hp=1;s.potions=0;E.act(s,'attack');
  assert.equal(s.battle.result,'lost');assert.ok(E.restore(JSON.stringify(s)));
  const phase=s.phase;E.leaveBattle(s);assert.equal(s.phase,phase);assert.equal(s.hp,s.maxHp);assert.equal(s.zone,'village');assert.ok(s.potions>=2);
  E.travel(s,'forest');assert.ok(E.startBattle(s,'wisp'));
});
test('corrupt storage is ignored and valid saves are isolated copies',()=>{
  for(const raw of ['{','null','{}','[]','"x"'])assert.equal(E.restore(raw),null);
  const s=setup(),copy=E.restore(s);copy.herbs.pop();assert.equal(s.herbs.length,3);
  for(const mutation of [{hp:-1},{level:9},{phase:8},{zone:'invalid'},{maxHp:999},{herbs:[0,0,2]},{puzzle:['fire']},{ending:'hack'},{x:NaN}]) assert.equal(E.restore({...s,...mutation}),null);
});
test('every game message is present in all eight languages with matching placeholders',()=>{
  const context={window:{},BooplandI18n:{register(){}}};for(const file of ['locales.js','journey-locales.js'])vm.runInNewContext(fs.readFileSync(path.join(__dirname,file),'utf8'),context);
  const langs=context.window.CloudVowMessages, keys=Object.keys(langs.en);assert.equal(Object.keys(langs).length,8);
  for(const messages of Object.values(langs)){
    assert.deepEqual(Object.keys(messages),keys);
    for(const k of keys){assert.ok(messages[k].trim());assert.deepEqual([...messages[k].matchAll(/\{\w+\}/g)].map(m=>m[0]).sort(),[...langs.en[k].matchAll(/\{\w+\}/g)].map(m=>m[0]).sort(),k);}
  }
  const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
  for(const match of html.matchAll(/data-i18n(?:-label)?="cloudVow\.([^"]+)"/g))assert.ok(langs.en[match[1]],match[1]);
});
test('all local HTML and CSS asset references resolve',()=>{
  for(const filename of ['index.html','style.css','journey.css']){
    const code=fs.readFileSync(path.join(__dirname,filename),'utf8');
    const refs=[...code.matchAll(/(?:src|href)="([^"]+)"/g),...code.matchAll(/url\(['"]?([^)'"\s]+)['"]?\)/g)];
    for(const match of refs){if(/^(https?:|data:|#)/.test(match[1]))continue;assert.ok(fs.existsSync(path.resolve(__dirname,match[1])),match[1]);}
  }
});
