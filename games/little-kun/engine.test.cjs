const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const LittleKun = require('./engine.js');
const translations = require('./translations.js');
function rng(seed = 7) { return () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; }; }
function quiet() { const g = new LittleKun(rng()); g.start(); g.fish = []; g.populate = () => {}; return g; }
function advance(g, seconds, input = {}) { for (let n = 0; n < Math.round(seconds * 60); n++) g.tick(1 / 60, input); }
function creature(g, radius, offset = 0) { return { id: 999, x: g.player.x + offset, y: g.player.y, radius, angle: 0, phase: 0, speed: 0, chase: 0, rest: 10, color: 0, variant: 0 }; }

test('movement accelerates promptly, brakes promptly and normalizes diagonals', () => {
  const a = quiet(), b = quiet(); advance(a, .3, { x: 1 }); advance(b, .3, { x: 1, y: 1 });
  assert.ok(a.player.vx > 198); assert.ok(Math.abs(Math.hypot(b.player.vx, b.player.vy) - a.player.vx) < .01);
  advance(a, .25); assert.ok(Math.abs(a.player.vx) < 3);
  const c = quiet(), d = quiet(); for (let i = 0; i < 120; i++) c.tick(1 / 120, { x: 1 }); for (let i = 0; i < 30; i++) d.tick(1 / 30, { x: 1 });
  assert.ok(Math.abs(c.player.x - d.player.x) < .01);
});
test('dash spends energy once, protects from contact and recovers', () => {
  const g = quiet(); assert.ok(g.ability()); assert.equal(g.energy, 70); assert.equal(g.ability(), false);
  g.fish = [creature(g, 30)]; g.tick(1 / 60, { x: 1 }); assert.equal(g.health, 4);
  g.fish = []; advance(g, .2, { x: 1 }); assert.ok(g.player.vx > 480);
  advance(g, 2); assert.equal(g.energy, 100); assert.ok(g.ability());
});
test('only smaller fish can be eaten; similar sized fish are harmless', () => {
  const g = quiet(); const small = creature(g, 11), peer = creature(g, 19), large = creature(g, 25);
  assert.equal(g.relation(small), 'food'); assert.equal(g.relation(peer), 'peer'); assert.equal(g.relation(large), 'danger');
  g.fish = [small, peer]; g.tick(1 / 60); assert.equal(g.eaten, 1); assert.equal(g.health, 4); assert.equal(g.fish.length, 1);
});
test('damage has grace time, preserves growth and leads to a restartable loss', () => {
  const g = quiet(); g.xp = 9; g.fish = [creature(g, 35)]; g.tick(1 / 60); assert.equal(g.health, 3); assert.equal(g.xp, 9);
  for (let i = 0; i < 90; i++) { g.fish = [creature(g, 35)]; g.tick(1 / 60); } assert.equal(g.health, 3);
  for (let i = 0; i < 3; i++) { g.invulnerable = 0; g.fish = [creature(g, 35)]; g.tick(1 / 60); }
  assert.equal(g.status, 'over'); assert.equal(g.health, 0); const x = g.player.x; advance(g, 2, { x: 1 }); assert.equal(g.player.x, x);
  g.start(); assert.equal(g.health, 4); assert.equal(g.score, 0); assert.equal(g.stage, 0); assert.equal(g.won, false);
});
test('all six forms are reachable, heal, and unlock an invulnerable Kun with suction', () => {
  const g = quiet(); g.health = 2;
  for (let stage = 1; stage < 6; stage++) {
    while (g.xp < LittleKun.STAGES[stage].xp) g.eat(creature(g, 10));
    if (stage === 2 || stage === 4) { assert.equal(g.status, 'choice'); assert.ok(g.choose(0)); }
    assert.equal(g.stage, stage); assert.ok(g.health >= 3); assert.equal(g.energy, 100);
  }
  assert.equal(g.status, 'won'); assert.ok(g.drainEvents().some(e => e.type === 'won'));
  g.resume(); advance(g, 2); assert.ok(g.player.radius > 109);
  g.fish = [creature(g, 200, 250)]; assert.equal(g.relation(g.fish[0]), 'food'); assert.ok(g.ability()); assert.equal(g.energy, 50);
  advance(g, 1); assert.equal(g.fish.length, 0); assert.equal(g.health, 4); assert.equal(g.status, 'playing');
});
test('pearls restore one heart and pause freezes all timers and positions', () => {
  const g = quiet(); g.health = 2; g.energy = 20; g.pearls = [{ x: g.player.x, y: g.player.y, life: 10 }]; g.tick(1 / 60);
  assert.equal(g.health, 3); assert.ok(g.energy >= 55); assert.equal(g.pearls.length, 0);
  g.pause(); const before = JSON.stringify(g); g.tick(10, { x: 1 }); assert.equal(JSON.stringify(g), before); g.resume(); advance(g, .1, { x: 1 }); assert.ok(g.player.vx > 0);
});
test('streak multiplier is capped and missed timing resets the streak', () => {
  const g = quiet(); for (let i = 0; i < 35; i++) g.eat(creature(g, 5));
  const before = g.score; g.eat(creature(g, 5)); assert.equal(g.score - before, 30);
  advance(g, 4); const after = g.score; g.eat(creature(g, 5)); assert.equal(g.score - after, 10); assert.equal(g.combo, 1);
});
test('spawn is safe, food stays available, stalls are bounded and the ocean has no hard edge', () => {
  const g = new LittleKun(rng()); g.start(); assert.ok(g.fish.filter(f => g.relation(f) === 'food').length >= 9);
  for (const f of g.fish.filter(f => g.relation(f) === 'danger')) assert.ok(Math.hypot(f.x - g.player.x, f.y - g.player.y) >= 350);
  for (let i = 0; i < 100; i++) { const f = g.spawn(); assert.ok(Math.hypot(f.x - g.player.x, f.y - g.player.y) >= 350); }
  const q = quiet(); q.tick(50, { x: 1 }); assert.ok(q.time <= .051); q.player.x = 4719; advance(q, 2, { x: 1 }); assert.ok(q.player.x > 5000);
});
test('fourteen complete translations share placeholders and cover every UI key', () => {
  const reference = Object.keys(translations.en).sort();
  assert.equal(Object.keys(translations).length, 14);
  for (const locale of Object.values(translations)) { assert.deepEqual(Object.keys(locale).sort(), reference);
    for (const key of reference) { assert.ok(locale[key]); assert.deepEqual((locale[key].match(/\{\w+\}/g) || []).sort(), (translations.en[key].match(/\{\w+\}/g) || []).sort()); }
  }
  const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
  for (const [, key] of html.matchAll(/data-i18n(?:-label)?="([^"]+)"/g)) if (!key.includes('.')) assert.ok(translations.en[key], key);
});
test('lobby contains one valid entry, seven localized cards and existing local assets', () => {
  const root = path.resolve(__dirname, '../..'), scope = { window: {} }; vm.runInNewContext(fs.readFileSync(path.join(root, 'gamelist.js'), 'utf8'), scope);
  const entries = scope.window.GAME_LIST.filter(g => g.path === './games/little-kun/index.html'); assert.equal(entries.length, 1); const entry = entries[0];
  assert.equal(Object.keys(entry.locales).length, 13); assert.ok(fs.existsSync(path.join(root, entry.cover)));
  const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
  for (const [, url] of html.matchAll(/(?:src|href)="([^"]+)"/g)) { assert.ok(!url.startsWith('/')); assert.ok(fs.existsSync(path.resolve(__dirname, url.split(/[?#]/)[0])), url); }
});

test('safe arrivals and no immediate harm at all camera sizes and six stages', () => {
  let total=0;
  for (const [w,h] of [[320,320],[430,830],[1300,430],[1280,720],[2100,710]]) {
    for(let seed=1;seed<=40;seed++){
      const g=new LittleKun(rng(seed)); g.setView(w,h); g.start();
      for (const f of g.fish) assert.ok(Math.hypot(g.player.x-f.x,g.player.y-f.y)>=(g.relation(f)==='danger'?349.99:89.99));
      assert.ok(g.fish.filter(f=>g.relation(f)==='food').length>=9);
      advance(g,1.5); assert.equal(g.health,4);
      LittleKun.STAGES.forEach(({radius},stage)=>{
        g.stage=stage; g.player.radius=radius; g.won=stage===5;
        for(let i=0;i<40;i++){
          const f=g.spawn(), distance=Math.hypot(g.player.x-f.x,g.player.y-f.y);
          assert.ok(distance>g.player.radius+f.radius*.55);
          if (g.relation(f)==='danger') assert.ok(distance>=Math.max(350,230+radius+f.radius)-1e-6);
          total++;
        }
      });
    }
  }
  assert.equal(total,48000);
});
test('thresholds, generous bite and dash substeps at the 50 ms stall cap',()=>{
  const g=quiet();
  assert.equal(g.relation(creature(g,18*.91)),'food');
  assert.equal(g.relation(creature(g,18*1.12)),'danger');
  g.fish=[creature(g,10,23.6)];g.tick(1/120);assert.equal(g.eaten,0);
  g.fish=[creature(g,10,23.4)];g.tick(1/120);assert.equal(g.eaten,1);
  g.fish=[creature(g,6,34),creature(g,33,40)];g.player.vx=540;
  g.ability();g.tick(.05,{x:1});assert.equal(g.eaten,2);assert.equal(g.health,4);
});
test('trait gates freeze time, reject bad choices and retain existing fish across changes',()=>{
  const g=quiet();g.xp=47;g.fish=[creature(g,27)];g.eat(creature(g,10));
  assert.equal(g.status,'choice');assert.ok(!g.choose(-1));assert.ok(!g.ability());g.resume();advance(g,.5);
  assert.equal(g.time,0);assert.ok(g.choose(0));assert.ok(!g.choose(1));
  assert.equal(g.fish[0].radius,27);advance(g,1);assert.equal(g.eaten,2);
  g.xp=189;g.eat(creature(g,8));assert.ok(g.choose(1));assert.equal(g.breed,1);
});
test('silk fins pull at low speed, wings refund per catch, echo starts after dash, shell can recharge',()=>{
  const silk=quiet(),plain=quiet();
  silk.traits=[0];silk.fish=[creature(silk,12,83)];plain.fish=[creature(plain,12,83)];
  advance(silk,.6);advance(plain,.6);assert.equal(silk.eaten,1);assert.equal(plain.eaten,0);
  const g=quiet();g.traits=[1,3];g.ability();g.eat(creature(g,10));assert.equal(g.energy,79);assert.equal(g.pull().rate,6);
  advance(g,.35);assert.equal(g.pull().rate,5);advance(g,.4);assert.equal(g.pull().rate,0);
  const b=quiet();b.traits=[0];b.status='choice';b.choose(0);b.invulnerable=0;
  b.fish=[creature(b,40)];b.tick(.01);assert.equal(b.health,4);assert.ok(!b.shell);
  b.pearls=[{x:b.player.x,y:b.player.y,life:4}];b.tick(.02);assert.ok(b.shell);
});
test('regional stream can be crossed, and the shark commits to its telegraphed heading',()=>{
  const g=quiet();g.stage=2;g.xp=48;g.tide=g.player.y-Math.sin(g.player.x/225)*50;
  const x=g.player.x;advance(g,.5);assert.ok(g.player.x-x>40);assert.ok(g.inStream);
  advance(g,1,{y:1});assert.ok(!g.inStream);
  const q=quiet();q.time=9;q.stage=4;q.xp=190;const shark=creature(q,130,224);shark.rest=0;shark.species=5;q.fish=[shark];
  q.tick(.02);assert.ok(shark.aim>0);advance(q,.6,{y:1});assert.equal(shark.x,q.player.x+224);
  advance(q,.9,{y:1});assert.ok(shark.x<2450);assert.equal(q.health,4);
});
test('three local rare encounters, three distinct stamps and four migration endings',()=>{
  for(let path=0;path<4;path++){
    const g=quiet();
    for(let sea=0;sea<3;sea++){
      g.visitors();const star=g.fish.find(f=>f.rare===sea);assert.ok(star);assert.equal(g.relation(star),'food');
      if(sea===1)g.ability();
      g.eat(star);
      while(g.status==='playing'&&!g.won)g.eat(creature(g,10));
      if(sea<2)g.choose(sea===0?path>>1:path%2);
    }
    assert.equal(g.seals,7);assert.equal(g.breed,path);g.resume();g.fish=[];
    g.ability();for(let i=0;i<6;i++)g.eat(creature(g,12));g.checkRoute();assert.equal(g.route,0);
    g.eat({...creature(g,12),rare:0});g.checkRoute();assert.equal(g.route,1);
    g.eat({...creature(g,12),rare:1});g.checkRoute();assert.equal(g.route,1);
    g.tide=g.player.y;advance(g,2.1);assert.equal(g.route,2);
    g.ability();g.eat({...creature(g,12),rare:2});g.checkRoute();assert.equal(g.route,2);
    g.eat({...creature(g,12),rare:2});g.checkRoute();assert.equal(g.status,'home');
    g.resume();assert.equal(g.status,'playing');assert.equal(g.route,3);
  }
});
