const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { Flight } = require('./engine.js');

const game = () => { const flight = new Flight(480, 600, () => .5); flight.reset(); return flight; };
const advance = (flight, seconds, input = {}) => { for (let i = 0; i < seconds * 60; i++) { flight.update(1 / 60, input); flight.events = []; } };
const enemyAt = (x, y, hp = 1) => ({ x, baseX: x, y, r: 17, hp, maxHp: hp, value: 10, speed: 0, type: 'dart', age: 0, phase: 0, shot: 10 });

test('automatic fire destroys an enemy once and awards its score', () => {
  const flight = game(); flight.enemies.push(enemyAt(240, 390));
  advance(flight, .5);
  assert.equal(flight.kills, 1); assert.equal(flight.score, 10); assert.equal(flight.enemies.length, 0);
});
test('pause freezes movement, enemies, firing, and consumables', () => {
  const flight = game(); advance(flight, 1); flight.mode = 'paused';
  const before = JSON.stringify(flight);
  flight.update(.1, { x: 1 }); assert.equal(flight.erase(), false);
  assert.equal(JSON.stringify(flight), before);
});
test('diagonal movement is normalized and pointer movement is bounded', () => {
  const straight = game(), diagonal = game();
  straight.update(.1, { x: 1 }); diagonal.update(.1, { x: 1, y: -1 });
  assert.ok(Math.abs(Math.hypot(diagonal.player.x - 240, diagonal.player.y - 525) - (straight.player.x - 240)) < .001);
  advance(straight, 3, { target: { x: -900, y: 900 } });
  assert.equal(straight.player.x, 24); assert.equal(straight.player.y, 572);
});
test('invulnerability prevents overlapping hits from costing multiple lives', () => {
  const flight = game(); flight.player.invincible = 0;
  flight.hit(); flight.hit(); flight.hit();
  assert.equal(flight.player.lives, 2); assert.equal(flight.mode, 'playing');
});
test('shield absorbs a hit, then zero lives ends the game', () => {
  const flight = game(); flight.player.invincible = 0; flight.player.shield = 10;
  flight.hit(); assert.equal(flight.player.lives, 3); assert.equal(flight.player.shield, 0);
  for (let i = 0; i < 3; i++) { flight.player.invincible = 0; flight.hit(); }
  assert.equal(flight.mode, 'over'); assert.equal(flight.player.lives, 0);
  const elapsed = flight.time; flight.update(.1); assert.equal(flight.time, elapsed);
});
test('eraser removes visible enemies and bullets, with two charges per flight', () => {
  const flight = game(); flight.enemies.push(enemyAt(50, 90), enemyAt(200, 90), enemyAt(350, -80));
  flight.hostile.push({ x: 0, y: 0 });
  assert.equal(flight.erase(), true); assert.equal(flight.score, 20); assert.equal(flight.hostile.length, 0); assert.equal(flight.enemies.length, 1);
  assert.equal(flight.erase(), true); assert.equal(flight.erase(), false); assert.equal(flight.erasers, 0);
  flight.reset(); assert.equal(flight.erasers, 2); assert.equal(flight.player.lives, 3); assert.equal(flight.score, 0);
});
test('pickups grant triple fire, shield and capped repairs', () => {
  const flight = game();
  for (const type of ['power', 'shield', 'heart']) { flight.pickups.push({ x: 240, y: 525, r: 17, type, age: 0 }); flight.update(1 / 120); }
  assert.ok(flight.player.power > 9); assert.ok(flight.player.shield > 11); assert.equal(flight.player.lives, 3); assert.equal(flight.score, 30);
  flight.player.lives = 1; flight.pickups.push({ x: 240, y: 525, r: 17, type: 'heart', age: 0 }); flight.update(1 / 120);
  assert.equal(flight.player.lives, 2);
  flight.bullets = []; flight.fireClock = 0; flight.update(1 / 120); assert.equal(flight.bullets.length, 3);
});
test('six kills drop a collectible and a dead enemy cannot score again', () => {
  const flight = game();
  for (let i = 0; i < 6; i++) { const enemy = enemyAt(50, 100); flight.destroy(enemy); flight.destroy(enemy); }
  assert.equal(flight.score, 80); assert.equal(flight.kills, 6); assert.equal(flight.pickups.length, 1); assert.equal(flight.pickups[0].type, 'power');
});
test('a repair in the same step as a fatal hit cannot revive a finished flight', () => {
  const flight = game(); flight.player.lives = 1; flight.player.invincible = 0;
  flight.hostile.push({ x: 240, y: 525, vx: 0, vy: 0, r: 5 });
  flight.pickups.push({ x: 240, y: 525, r: 17, type: 'heart', age: 0 });
  flight.update(1 / 120); assert.equal(flight.mode, 'over'); assert.equal(flight.player.lives, 0);
});
test('difficulty advances on active time and introduces heavier aircraft', () => {
  const flight = game(); flight.player.invincible = 999; advance(flight, 37);
  assert.equal(flight.wave, 3); flight.spawnCount = 7; flight.spawn();
  assert.equal(flight.enemies.at(-1).type, 'heavy');
});
test('resize preserves progress and scales all active positions', () => {
  const flight = game(); flight.score = 120; flight.enemies.push(enemyAt(80, 100)); flight.hostile.push({ x: 100, y: 200 });
  flight.resize(960, 1200);
  assert.equal(flight.score, 120); assert.equal(flight.player.x, 480); assert.equal(flight.player.y, 1050);
  assert.equal(flight.enemies[0].baseX, 160); assert.equal(flight.hostile[0].y, 400);
});
test('hostile projectiles hit the player and offscreen entities are discarded', () => {
  const flight = game(); flight.player.invincible = 0;
  flight.hostile.push({ x: 240, y: 505, vx: 0, vy: 500, r: 5 }, { x: -100, y: 100, vx: 0, vy: 0, r: 5 });
  flight.update(.1); assert.equal(flight.player.lives, 2); assert.equal(flight.hostile.length, 0);
});
test('all fourteen translations have every key and preserve placeholders', () => {
  let messages;
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, 'translations.js'), 'utf8'), { window: { BooplandI18n: { register: (scope, value) => { assert.equal(scope, 'paperFlight'); messages = value; } } } });
  const languages = ['zh-CN', 'en', 'ja', 'ko', 'fr', 'de', 'es', 'pt-BR', 'vi', 'tr', 'id', 'zh-TW', 'ru', 'it'];
  assert.deepEqual(Object.keys(messages).sort(), languages.sort());
  const keys = Object.keys(messages['zh-CN']).sort();
  for (const language of languages) {
    assert.deepEqual(Object.keys(messages[language]).sort(), keys);
    for (const key of keys) { assert.ok(messages[language][key].trim()); assert.deepEqual((messages[language][key].match(/\{\w+\}/g) || []).sort(), (messages['zh-CN'][key].match(/\{\w+\}/g) || []).sort()); }
  }
});

const { missions, frames, readLog } = require('./engine.js');

test('logs merge a legacy record, limit fields, and cannot skip the first missing stamp', () => {
  assert.equal(readLog('{', '3120').best,3120);
  const log=readLog(JSON.stringify({selected:10,frame:2,stars:[2,3,4,2,3],scores:[-1,25,1e12]}),'NaN');
  assert.deepEqual(log.stars.slice(0,5),[2,3,0,0,0]);
  assert.deepEqual(log.scores.slice(0,3),[0,25,0]);
  assert.equal(log.frame,0); assert.equal(log.selected,2); assert.equal(log.best,25);
  const good=readLog('{"selected":-1,"frame":1,"stars":[1,2]}','99');
  assert.equal(good.frame,1);assert.equal(good.selected,-1);
});

test('all twelve scripts leave a traversable opening on every phrase', () => {
  assert.equal(missions.length,12);
  for(const m of missions) {
    const f=game();f.reset(m.level);
    for(const part of m.phrases) {
      f.beginPhrase();
      const g=f.ribbon;
      assert.ok(Number.isFinite(g.speed) && g.speed>0);
      assert.ok(f.schedule.length>=4);
      assert.ok(g.span*f.width>Math.max(...frames.map(a=>a.r))*3);
      for(const offset of [-g.amplitude,g.amplitude]) {
        const x=(g.center+offset)*f.width;
        assert.ok(x>=24 && x<=456);
      }
      if(g.second) assert.ok(Math.abs(g.second-g.center)>2*g.span);
      assert.ok(g.speed*6>f.height+24);
      f.schedule=[];
    }
  }
});
test('paper only touches the core, not the painted tips, and a strip scores just once',()=>{
  const f=game();f.reset(0);f.beginPhrase();f.player.invincible=0;
  const g=f.ribbon;g.y=f.player.y;f.player.x=g.x+g.span*f.width-f.player.r-.05;
  f.crossRibbon();f.crossRibbon();assert.equal(f.gates,1);assert.equal(f.score,50);assert.equal(f.damage,0);
  const h=game();h.reset(0);h.beginPhrase();h.player.invincible=0;
  h.ribbon.y=h.player.y;h.player.x=h.ribbon.x+h.ribbon.span*h.width-h.player.r+.05;
  h.crossRibbon();h.crossRibbon();assert.equal(h.damage,1);assert.equal(h.gates,0);assert.equal(h.cause,'ribbon');
});
test('the same fork offers shield, recharge, capped bonus or emergency erasure',()=>{
  const f=game();
  function fork(x,erasers,erase){
    f.reset(9);f.beginPhrase();f.charge=2;f.erasers=erasers;
    f.ribbon.y=f.player.y;f.player.x=x*480;
    if(erase) f.erase();
    f.crossRibbon();
    return [f.gates,f.charge,f.erasers,f.score,f.player.shield,f.used];
  }
  assert.deepEqual(fork(.24,1,false),[1,0,2,50,0,0]);
  assert.deepEqual(fork(.24,2,false),[1,0,2,150,0,0]);
  assert.deepEqual(fork(.76,1,false),[1,2,1,0,9,0]);
  assert.deepEqual(fork(.76,1,true),[0,2,0,0,0,1]);
});
test('drift, turn speed, shot patterns and piercing differ between folds',()=>{
  const flights=frames.map((_,i)=>{const f=game();f.reset(3,i);f.player.y=400;f.fireClock=0;f.update(.1);return f;});
  const [base,swift,crane]=flights;
  assert.ok(swift.player.x>base.player.x && base.player.x>crane.player.x);
  assert.deepEqual(flights.map(f=>f.bullets.length),[1,1,3]);
  assert.ok(swift.bullets[0].pierce);
  for(const f of [swift,base]){
    f.reset(0,f.frame);
    f.enemies.push(enemyAt(240,397),enemyAt(240,397));advance(f,.35);
  }
  assert.equal(swift.kills,2);assert.equal(base.kills,1);
});
test('a draft needs three seconds inside the band, then normal power survives its timer',()=>{
  const f=game();f.reset(3);
  advance(f,1,{target:{x:240,y:530}});assert.equal(f.draft,0);
  advance(f,2.9,{target:{x:240,y:410}});assert.equal(f.drafts,0);
  f.player.power=10;
  advance(f,.5,{target:{x:240,y:410}});assert.equal(f.drafts,1);assert.ok(f.player.power>9);
});
test('the milling pinwheel telegraphs, sends a radial burst, then leaves',()=>{
  const f=game();f.reset(4);f.beginPhrase();f.schedule=[];f.fireClock=20;
  f.spawn({type:'mill',col:.2});
  advance(f,1.55);assert.equal(f.hostile.length,0);assert.ok(f.enemies[0].shot<.42);
  advance(f,.5);assert.equal(f.hostile.length,8);
  advance(f,3.7);assert.ok(f.enemies[0].y>220);
});
test('no stationary mission win, a missed goal stays failed, and reset clears route state',()=>{
  for(const m of missions){
    const f=game();f.reset(m.level);advance(f,m.seconds+.1);
    assert.equal(f.mode,'over',m.level+' should require steering');assert.equal(f.stars,0);
    const time=f.time;advance(f,1);assert.equal(time,f.time);
    f.reset(m.level);assert.equal(f.time+f.gates+f.used+f.drafts+f.damage,0);
    assert.equal(f.ribbon,null);assert.equal(f.schedule.length,0);
  }
});
test('direct steering completes the first flight and cannot earn the same finish twice',()=>{
  const f=game();f.reset(0);
  for(const x of [240,88,392])advance(f,6,{target:{x,y:440}});
  assert.ok(f.won);assert.equal(f.gates,3);
  const state=JSON.stringify(f);f.update(.1);assert.equal(f.erase(),false);assert.equal(JSON.stringify(f),state);
});
