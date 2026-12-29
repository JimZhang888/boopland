'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const E = require('./engine.js');
const messages = require('./translations.js');

function empty(options = {}) {
  const s = E.createGame({ seed: 2230, ...options });
  s.rocks = []; s.saucers = []; s.bullets = []; s.enemyBullets = [];
  s.rootsLeft = 0; s.saucersLeft = 0; s.ship.x = 700; s.ship.y = 500;
  s.ship.invulnerable = 1000;
  return s;
}
function rock(s, size = 1, x = 100, y = 100, vx = 0, vy = 0) {
  const a = { id: s.nextId++, type: 'rock', x, y, vx, vy, radius: [0,13,25,44][size],
    px: x, py: y, dx: 0, dy: 0, alive: true, age: 0, size, angle: 0, spin: 0, shape: Array(11).fill(1) };
  s.rocks.push(a); return a;
}
function shot(s, x, y, options = {}) {
  const b = { id: s.nextId++, type: options.enemy ? 'enemyBullet' : 'bullet', x, y,
    vx: options.vx || 0, vy: options.vy || 0, radius: 3, px: x, py: y, dx: 0, dy: 0,
    alive: true, age: 0, ttl: options.ttl ?? 0.9 };
  (options.enemy ? s.enemyBullets : s.bullets).push(b); return b;
}
function run(s, seconds, input = {}) {
  const frames = Math.ceil(seconds * 120);
  for (let i = 0; i < frames; i++) E.advance(s, input, Math.min(1 / 120, seconds - i / 120));
}
function generator(seed) {
  let n = seed >>> 0;
  return () => { n = (Math.imul(n, 1664525) + 1013904223) >>> 0; return n / 4294967296; };
}
const near = (a, b, epsilon = 1e-7) => assert.ok(Math.abs(a - b) < epsilon, `${a} != ${b}`);

test('toroidal coordinates wrap both directions and preserve corner distance', () => {
  assert.equal(E.wrap(-1921, 960), 959);
  assert.equal(E.wrap(2883, 960), 3);
  assert.equal(E.delta(958, 3, 960), 5);
  assert.equal(E.delta(3, 958, 960), -5);
  near(E.distance({ x: 958, y: 638 }, { x: 2, y: 2 }, 960, 640), Math.sqrt(32));
});

test('swept collisions detect x, y, corner seams and choose earliest contact', () => {
  near(E.sweep(95, 50, 10, 0, { x: 3, y: 50 }, 2, 100, 100), 0.6);
  near(E.sweep(50, 95, 0, 10, { x: 50, y: 3 }, 2, 100, 100), 0.6);
  near(E.sweep(98, 98, 6, 6, { x: 2, y: 2 }, Math.sqrt(2), 100, 100), 0.5);
  assert.equal(E.sweep(95, 50, 10, 0, { x: 3, y: 80 }, 2, 100, 100), null);
});

test('ship contact sees hazards on the opposite edge and charges one hull', () => {
  for (const [sx, sy, ax, ay] of [[2,200,955,200],[2,2,955,635],[300,2,300,635]]) {
    const s = empty(); s.ship.x = sx; s.ship.y = sy; s.ship.invulnerable = 0;
    rock(s, 1, ax, ay); rock(s, 1, ax, ay);
    E.advance(s, {}, 1 / 120);
    assert.equal(s.lives, 3); assert.equal(s.stats.losses, 1); assert.ok(s.ship.respawn > 0);
  }
});

test('bullets wrap into rocks and high-speed shots cannot tunnel', () => {
  const s = empty(); rock(s, 1, 4, 100); rock(s, 3, 500, 400);
  shot(s, 950, 100, { vx: 1200 }); E.advance(s, {}, 1 / 120);
  assert.equal(s.stats.rocks, 1); assert.equal(s.score, 100); assert.equal(s.bullets.length, 0);
  const q = empty(); rock(q, 1, 130, 100); rock(q, 3, 500, 400);
  shot(q, 100, 100, { vx: 8000 }); E.advance(q, {}, 1 / 120);
  assert.equal(q.stats.rocks, 1);
});

test('the first rock on a projectile path intercepts it', () => {
  const s = empty(); const far = rock(s, 1, 145, 100); const close = rock(s, 1, 122, 100);
  shot(s, 95, 100, { vx: 8000 }); E.advance(s, {}, 1 / 120);
  assert.ok(s.rocks.some(a => a.id === far.id)); assert.ok(!s.rocks.some(a => a.id === close.id));
  assert.equal(s.stats.rocks, 1);
});

test('player and hostile shots expire; expired overlapping shots score nothing', () => {
  const s = empty(); rock(s, 1, 500, 300);
  shot(s, 100, 100, { ttl: .02, vx: 60 }); shot(s, 100, 140, { ttl: .02, enemy: true });
  E.advance(s, {}, .01); assert.equal(s.bullets.length, 1); near(s.bullets[0].ttl, .01);
  E.advance(s, {}, .01); assert.equal(s.bullets.length, 0); assert.equal(s.enemyBullets.length, 0);
  shot(s, 500, 300, { ttl: .001 }); E.advance(s, {}, .01);
  assert.equal(s.stats.rocks, 0); assert.equal(s.score, 0);
});

test('asteroids persist for minutes and cannot be cleared by waiting', () => {
  const s = empty(); const a = rock(s, 3, 500, 300, 67, -43);
  run(s, 125);
  assert.equal(s.phase, 'playing'); assert.equal(s.rocks.length, 1); assert.equal(s.rocks[0].id, a.id);
  near(s.rocks[0].age, 125, 1e-5); assert.equal(s.score, 0);
});

test('one large rock produces exactly seven kills and 520 rock points', () => {
  const s = empty(); rock(s, 3);
  const sizes = [];
  for (let i = 0; i < 7; i++) {
    assert.equal(s.phase, 'playing');
    const a = s.rocks[0]; sizes.push(a.size); shot(s, a.x, a.y); E.advance(s, {}, 1 / 120);
  }
  assert.deepEqual(sizes.sort(), [1,1,1,1,2,2,3]);
  assert.equal(s.stats.rocks, 7); assert.equal(s.score, 520 + 200);
  assert.equal(s.phase, 'intermission'); assert.equal(s.rocks.length, 0);
});

test('simultaneous hits never double-count the same asteroid or wave bonus', () => {
  const s = empty(); rock(s, 1); rock(s, 3, 500, 300);
  shot(s, 100, 100); shot(s, 100, 100); shot(s, 100, 100);
  E.advance(s, {}, 1 / 120);
  assert.equal(s.stats.rocks, 1); assert.equal(s.score, 100);
  const q = empty(); rock(q, 1); shot(q, 100, 100); shot(q, 100, 100);
  E.advance(q, {}, 1 / 120); assert.equal(q.score, 300);
  run(q, 20, { fire: true }); assert.equal(q.score, 300);
});

test('saucer damage, destruction score and hostile fire are functional', () => {
  const s = empty(); s.wave = 5; s.saucersLeft = 1;
  E.advance(s, {}, 1 / 120); assert.equal(s.saucers.length, 1);
  const a = s.saucers[0], hp = a.hp, expected = a.small ? 500 : 300;
  a.vx = 0; a.drift = 0; a.fireCooldown = 0;
  E.advance(s, {}, 1 / 120); assert.equal(s.enemyBullets.length, 1);
  for (let i = 0; i < hp; i++) { shot(s, a.x, a.y); E.advance(s, {}, 1 / 120); }
  assert.equal(s.saucers.length, 0); assert.equal(s.stats.saucers, 1);
  assert.equal(s.score, expected + 1000); assert.equal(s.phase, 'intermission');
});

test('saucers retreat after their lifetime without granting a kill reward', () => {
  const s = empty(); s.wave = 2; s.saucersLeft = 1;
  E.advance(s, {}, 1 / 120); rock(s, 1, 500, 300);
  run(s, 38.01); assert.equal(s.saucers.length, 0); assert.equal(s.stats.saucers, 0); assert.equal(s.score, 0);
});

test('safe spawn maximizes independently calculated toroidal clearance', () => {
  const s = empty(); rock(s, 3, 5, 5, 60, 10); rock(s, 3, 500, 300, -70, 25);
  shot(s, 850, 400, { vx: 120, enemy: true });
  const independent = p => Math.min(...[...s.rocks, ...s.enemyBullets].flatMap(h => [0,.65].map(dt => {
    const x = ((h.x + h.vx * dt) % s.width + s.width) % s.width;
    const y = ((h.y + h.vy * dt) % s.height + s.height) % s.height;
    const dx = Math.min(Math.abs(p.x - x), s.width - Math.abs(p.x - x));
    const dy = Math.min(Math.abs(p.y - y), s.height - Math.abs(p.y - y));
    return Math.hypot(dx, dy) - h.radius - 13;
  })));
  const candidates = [{ x: 480, y: 320 }];
  for (let y = 0; y < 6; y++) for (let x = 0; x < 8; x++) candidates.push({ x: (x + .5) * 120, y: (y + .5) * 640 / 6 });
  const result = E.safePosition(s);
  near(independent(result), Math.max(...candidates.map(independent)));
  assert.ok(independent(result) > 150);
});

test('respawn grants safety, resets velocity and cannot chain hull losses', () => {
  const s = empty(); s.ship.invulnerable = 0; s.ship.x = 100; s.ship.y = 100;
  rock(s, 3); E.advance(s, {}, 1 / 120); assert.equal(s.lives, 3);
  run(s, 1.25); assert.equal(s.ship.respawn, 0); assert.ok(s.ship.invulnerable > 3.4);
  near(s.ship.vx, 0); near(s.ship.vy, 0);
  assert.ok(E.distance(s.ship, s.rocks[0], s.width, s.height) > 150);
  s.rocks[0].x = s.ship.x; s.rocks[0].y = s.ship.y;
  run(s, 3); assert.equal(s.lives, 3);
  run(s, .6); assert.equal(s.lives, 2);
});

test('active shield protects, recharges and is not retriggered every frame', () => {
  const s = empty(); s.ship.invulnerable = 0; s.ship.x = 100; s.ship.y = 100; rock(s, 1);
  E.advance(s, { shield: true }, 1 / 120);
  assert.equal(s.lives, 4); assert.equal(s.stats.shields, 1); near(s.ship.shieldCooldown, 20);
  run(s, 1, { shield: true }); assert.equal(s.stats.shields, 1); assert.equal(s.lives, 4);
  s.rocks[0].x = 500; run(s, 19.1, { shield: true }); assert.equal(s.stats.shields, 2);
});

test('wave cannot end while reserve rocks or a pending saucer remain', () => {
  const s = empty(); s.wave = 2; s.rootsLeft = 1; s.saucersLeft = 1;
  E.advance(s, {}, 1 / 120); assert.equal(s.rocks.length, 1); assert.equal(s.phase, 'playing');
  s.rocks = []; E.advance(s, {}, 1 / 120);
  assert.equal(s.saucers.length, 1); assert.ok(s.waveElapsed < 1); assert.equal(s.phase, 'playing');
  s.saucers = []; E.advance(s, {}, 1 / 120); assert.equal(s.phase, 'intermission');
  assert.equal(s.wave, 2); assert.equal(s.score, 400);
});

test('upgrade choice is mandatory, bounded, and starts exactly one next wave', () => {
  const s = empty(); E.advance(s, {}, 1 / 120);
  assert.equal(E.chooseUpgrade(s, 'bogus'), false); assert.equal(s.wave, 1);
  assert.equal(E.chooseUpgrade(s, 'cannon'), true); assert.equal(s.wave, 2); assert.equal(s.upgrades.cannon, 1);
  assert.equal(E.chooseUpgrade(s, 'engine'), false); assert.equal(s.wave, 2);
  s.phase = 'intermission'; s.upgrades = { cannon: 4, engine: 4, shield: 4 }; s.lives = 2;
  assert.deepEqual(E.availableUpgrades(s), []); assert.equal(E.chooseUpgrade(s, 'cannon'), false);
  assert.equal(E.chooseUpgrade(s, 'repair'), true); assert.equal(s.lives, 3);
});

test('every third cleared wave repairs one hull up to the cap', () => {
  for (const [wave, lives, expected] of [[2,3,3],[3,3,4],[6,5,5],[12,4,5]]) {
    const s = empty(); s.wave = wave; s.lives = lives; E.advance(s, {}, 1 / 120);
    assert.equal(s.lives, expected);
  }
});

test('12-wave campaign wins, freezes, then carries score into endless wave 13', () => {
  const s = empty(); s.wave = 12; s.score = 7200;
  E.advance(s, {}, 1 / 120); assert.equal(s.phase, 'won'); assert.equal(s.score, 9600);
  const before = E.serialize(s); run(s, 100, { fire: true }); assert.equal(E.serialize(s), before);
  assert.equal(E.continueEndless(s), true); assert.equal(E.continueEndless(s), false);
  assert.equal(s.mode, 'endless'); assert.equal(s.score, 9600);
  assert.equal(E.chooseUpgrade(s, 'shield'), true); assert.equal(s.wave, 13); assert.equal(s.phase, 'playing');
});

test('endless mode passes wave 12 and scales enemy counts', () => {
  const s = empty({ mode: 'endless' }); s.wave = 12; E.advance(s, {}, 1 / 120);
  assert.equal(s.phase, 'intermission');
  assert.ok(E.waveSpec(20).roots > E.waveSpec(12).roots);
  assert.ok(E.waveSpec(12).saucers > E.waveSpec(2).saucers);
  assert.ok(E.waveSpec(12).speed > E.waveSpec(1).speed);
});

test('last hull causes defeat once; deterministic restart resets the whole run', () => {
  const s = empty(); s.lives = 1; s.ship.invulnerable = 0; s.ship.x = 100; s.ship.y = 100;
  rock(s, 1); shot(s, 100, 100, { enemy: true }); E.advance(s, {}, 1 / 120);
  assert.equal(s.phase, 'lost'); assert.equal(s.lives, 0); assert.equal(s.stats.losses, 1);
  const frozen = E.serialize(s); run(s, 5); assert.equal(E.serialize(s), frozen);
  const r = E.restart(s), fresh = E.createGame({ seed: s.seed, width: s.width, height: s.height, mode: s.mode });
  assert.equal(E.serialize(r), E.serialize(fresh)); assert.equal(r.wave, 1); assert.equal(r.lives, 4); assert.equal(r.score, 0);
});

test('pause freezes movement, projectile life, shields, score and spawn timers', () => {
  const s = E.createGame({ seed: 23 }); run(s, 1, { fire: true, thrust: true, shield: true });
  E.setPaused(s, true); const before = E.serialize(s);
  run(s, 30, { fire: true, thrust: true, shield: true }); assert.equal(E.serialize(s), before);
  E.setPaused(s, false); const elapsed = s.elapsed; E.advance(s, {}, 1 / 60); near(s.elapsed - elapsed, 1 / 60);
  E.advance(s, {}, 10000); near(s.elapsed - elapsed, 1 / 60 + .25);
});

test('momentum persists without thrust, brakes dissipate it and speed is bounded', () => {
  const s = empty(); rock(s, 1, 100, 100); s.ship.angle = 0;
  run(s, 1, { thrust: true }); const speed = s.ship.vx;
  run(s, 1); assert.ok(s.ship.vx > speed * .95);
  run(s, 1, { brake: true }); assert.ok(s.ship.vx < speed * .03);
  run(s, 20, { thrust: true }); assert.ok(Math.hypot(s.ship.vx, s.ship.vy) <= 340.000001);
});

test('upgrades change actual fire rate, thrust and shield recharge', () => {
  const a = empty(), b = empty(); rock(a, 1, 100, 100); rock(b, 1, 100, 100);
  b.upgrades = { cannon: 4, engine: 4, shield: 4 };
  run(a, 1, { fire: true, thrust: true, shield: true }); run(b, 1, { fire: true, thrust: true, shield: true });
  assert.ok(b.stats.shots > a.stats.shots); assert.ok(Math.hypot(b.ship.vx,b.ship.vy) > Math.hypot(a.ship.vx,a.ship.vy));
  assert.ok(b.ship.shieldCooldown < a.ship.shieldCooldown - 10);
});

test('resize preserves normalized positions and never resets progress', () => {
  const s = E.createGame({ seed: 27 }); run(s, 1, { thrust: true }); const old = JSON.parse(E.serialize(s));
  assert.equal(E.resize(s, 720, 1200), true);
  for (const [a,b] of [[s.ship, old.ship], ...s.rocks.map((a,i) => [a,old.rocks[i]])]) {
    near(a.x / 720, b.x / old.width); near(a.y / 1200, b.y / old.height);
  }
  assert.equal(s.score, old.score); assert.equal(s.elapsed, old.elapsed); assert.equal(E.resize(s, NaN, 100), false);
});

test('valid saves restore paused and reproduce the uninterrupted seeded future', () => {
  const a = E.createGame({ seed: 2277 }); run(a, 1.3, { turn: .3, thrust: true, fire: true });
  const b = E.restore(E.serialize(a)); assert.ok(b); assert.equal(b.paused, true);
  E.setPaused(b, false);
  for (let i = 0; i < 150; i++) {
    const input = { turn: Math.sin(i), fire: true, thrust: i % 3 === 0, shield: i % 12 === 0 };
    E.advance(a, input); E.advance(b, input);
  }
  assert.equal(E.serialize(a), E.serialize(b));
});

test('corrupt saves fail safely including malformed nested entities and inconsistent phases', () => {
  const good = E.serialize(E.createGame({ seed: 221 }));
  for (const raw of [undefined,null,'','{','[]','null','42','"oops"','x'.repeat(400001)]) assert.equal(E.restore(raw), null);
  const mutations = [s=>s.ship=null,s=>s.ship.x='1',s=>s.ship.invulnerable=-1,s=>s.rocks[0].shape=[1],s=>s.rocks[0].vx=1e30,
    s=>s.rng=-1,s=>s.upgrades.cannon=99,s=>s.lives=0,s=>s.wave=13,s=>s.phase='won',s=>s.rocks.push({...s.rocks[0]}),s=>s.stats=null,
    s=>s.rootsLeft=-1,s=>s.width=0,s=>s.version=0,s=>s.phase='intermission',s=>s.rocks[0].size=1.5,s=>s.bullets={},s=>s.score=NaN];
  for (const mutation of mutations) { const s = JSON.parse(good); mutation(s); assert.equal(E.restore(JSON.stringify(s)), null); }
});

test('win, intermission and defeat saves keep terminal boundaries', () => {
  for (const wave of [1,12]) {
    const s = E.createGame(); s.wave = wave; s.rocks=[]; s.rootsLeft=0; s.saucersLeft=0;
    E.advance(s, {}, 1/120); const r=E.restore(E.serialize(s)); assert.ok(r); assert.equal(r.phase, wave === 12 ? 'won' : 'intermission');
  }
  const s = E.createGame(); s.lives=0; s.phase='lost'; const r=E.restore(E.serialize(s)); assert.ok(r); assert.equal(r.phase,'lost');
  const impossible = E.createGame(); impossible.wave=12; impossible.phase='intermission'; impossible.rocks=[]; impossible.rootsLeft=0; impossible.saucersLeft=0;
  assert.equal(E.restore(E.serialize(impossible)),null);
});

test('an input-only pilot completes all 12 waves and their 1260 asteroid fragments', () => {
  const result=require('./pilot-check.cjs').fly(2203);
  assert.equal(result.phase,'won'); assert.equal(result.wave,12); assert.equal(result.stats.rocks,1260);
  assert.equal(result.waves.length,11); assert.ok(result.lives>0); assert.ok(result.stats.shots>result.stats.rocks);
  assert.ok(result.elapsedSeconds<35*60);
});

test('an input-only pilot also reaches genuine defeat without bypassing damage', () => {
  const result=require('./pilot-check.cjs').fly(2204);
  assert.equal(result.phase,'lost'); assert.equal(result.lives,0); assert.ok(result.stats.losses>=4);
  assert.ok(result.wave>1&&result.wave<12); assert.ok(result.score>0);
});

test('independent geometry oracle checks 5000 seeded toroidal sweeps', () => {
  const rng = generator(220030);
  for (let i = 0; i < 5000; i++) {
    const w=320+rng()*900,h=320+rng()*900,x=rng()*w,y=rng()*h,dx=(rng()-.5)*250,dy=(rng()-.5)*250;
    const p={x:rng()*w,y:rng()*h},r=2+rng()*60;
    let oracle = false;
    for(let ox=-1;ox<=1;ox++)for(let oy=-1;oy<=1;oy++) {
      const cx=p.x+ox*w-x,cy=p.y+oy*h-y;
      const u=Math.max(0,Math.min(1,(cx*dx+cy*dy)/(dx*dx+dy*dy || 1)));
      if(Math.hypot(cx-u*dx,cy-u*dy)<=r)oracle=true;
    }
    const actual=E.sweep(x,y,dx,dy,p,r,w,h);
    assert.equal(actual!==null,oracle,`case ${i}`);
    if(actual!==null)assert.ok(actual>=0&&actual<=1);
  }
});

test('80 seeds × 600 input frames preserve combat and serialization invariants', () => {
  for (let seed = 1; seed <= 80; seed++) {
    const rng = generator(seed * 22030), s = E.createGame({ seed, mode: seed%2 ? 'campaign' : 'endless' });
    let score = 0;
    for(let i=0;i<600;i++) {
      const lives=s.lives;
      E.advance(s,{turn:rng()*2-1,thrust:rng()<.7,brake:rng()<.1,fire:rng()<.9,shield:rng()<.04},1/30);
      assert.ok(s.score>=score); score=s.score;
      assert.ok(s.lives>=0&&s.lives<=5); assert.ok(lives-s.lives<=1);
      const ids=new Set();
      for(const a of [s.ship,...s.rocks,...s.bullets,...s.saucers,...s.enemyBullets]) {
        assert.ok(Number.isFinite(a.x)&&a.x>=0&&a.x<s.width); assert.ok(Number.isFinite(a.y)&&a.y>=0&&a.y<s.height);
        if(a.id){assert.ok(!ids.has(a.id));ids.add(a.id);}
      }
      if(s.phase==='intermission')E.chooseUpgrade(s,E.availableUpgrades(s)[0]||'repair');
    }
    assert.ok(E.restore(E.serialize(s)),`seed ${seed} save should be valid`);
  }
});

test('all fourteen dictionaries have complete matching keys and placeholders', () => {
  assert.deepEqual(Object.keys(messages).sort(), ['zh-CN','en','ja','ko','fr','de','es','pt-BR','vi','tr','id','zh-TW','ru','it'].sort());
  const keys=Object.keys(messages.en).sort(), vars=s=>[...s.matchAll(/\{(\w+)\}/g)].map(m=>m[1]).sort();
  for (const [locale,dict] of Object.entries(messages)) {
    assert.deepEqual(Object.keys(dict).sort(),keys,locale);
    for(const key of keys){assert.ok(typeof dict[key]==='string'&&dict[key].trim(),`${locale}.${key}`);assert.deepEqual(vars(dict[key]),vars(messages.en[key]),`${locale}.${key}`);}
  }
  const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
  for(const m of html.matchAll(/data-i18n(?:-label|-title)?="asteroidPatrol\.([^"]+)"/g))assert.ok(messages.en[m[1]],m[1]);
});

test('entry is static, resource paths exist, shared scripts appear exactly once', () => {
  const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
  for(const m of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
    assert.ok(!/^https?:|^\//.test(m[1]), m[1]); assert.ok(fs.existsSync(path.resolve(__dirname,m[1].split(/[?#]/)[0])),m[1]);
  }
  assert.equal((html.match(/src="\.\.\/\.\.\/i18n\.js(?:\?v=[\w.-]+)?"/g)||[]).length,1);
  assert.equal((html.match(/src="\.\.\/\.\.\/analytics\.js(?:\?v=[\w.-]+)?"/g)||[]).length,1);
  assert.ok(!/fetch\s*\(|type="module"/.test(html+fs.readFileSync(path.join(__dirname,'game.js'),'utf8')));
});
test('assisted flight brakes on hold, accelerates on drag, coasts on release, and respects range', () => {
  const s = empty({width:1400,height:720}); rock(s, 1, 110, 500);
  s.ship.vx = 200; run(s,.6,{assist:true});
  assert.ok(s.ship.vx<13); assert.equal(s.stats.shots,0);
  run(s,.5,{assist:true,ax:1}); assert.ok(s.ship.vx>145);
  const v=s.ship.vx; run(s,.5); assert.ok(s.ship.vx>v*.96);
  const q=empty(); rock(q,1,900,500); run(q,1,{assist:true});
  assert.equal(q.stats.rocks,1);
});

test('blue crystal reward crosses a seam, combo expires, and pickups never count twice', () => {
  const s=empty();s.ship.x=2;s.ship.y=100;
  rock(s,3,300,300);
  for(let i=1;i<=2;i++){
    rock(s,1,951,100);shot(s,951,100);run(s,.1);
    assert.equal(s.ore,i);assert.equal(s.chain,i);assert.equal(s.gems.length,0);
  }
  assert.equal(s.score,305);run(s,3.1);assert.equal(s.chain,0);assert.equal(s.record,2);
  rock(s,1,300,100);shot(s,300,100);run(s,9.2);assert.equal(s.gems.length,0);assert.equal(s.ore,2);
});

test('one optional module purchase is atomic with a valid upgrade', () => {
  const s=empty();E.advance(s);s.wallet=s.ore=6;s.lives=3;
  for(const [base,mod] of [['bogus','echo'],['engine','bogus']]){
    const before=E.serialize(s);assert.equal(E.chooseUpgrade(s,base,mod),false);assert.equal(E.serialize(s),before);
  }
  assert.equal(E.chooseUpgrade(s,'engine','echo'),true);assert.equal(s.wallet,3);
  s.phase='intermission';assert.equal(E.chooseUpgrade(s,'engine','echo'),false);
  assert.equal(E.chooseUpgrade(s,'engine','patch'),false);
  assert.equal(E.chooseUpgrade(s,'engine','magnet'),true);assert.equal(s.wallet,0);
  s.phase='intermission';s.wallet=6;assert.equal(E.chooseUpgrade(s,'engine','patch'),true);
  assert.equal(s.module,'magnet');assert.equal(s.lives,4);assert.equal(s.wallet,0);
});

test('echo pierces once, magnet extends braking pull, prism converts pickups to cooldown',()=>{
  for (const mod of ['','echo','magnet','prism']) {
    const s=empty();s.module=mod;s.ship.x=100;s.ship.y=100;s.ship.angle=0;s.ship.shieldCooldown=10;
    rock(s,1,320,100);rock(s,1,365,100);rock(s,1,401,100);
    E.advance(s,{fire:true});run(s,1.8,{brake:true});
    assert.equal(s.stats.rocks,mod==='echo'?2:1);assert.equal(s.ore,mod==='magnet'?1:0);
    rock(s,1,117,100);shot(s,117,100);run(s,.12);
    assert.equal(s.ship.shieldCooldown<7,mod==='prism');
  }
});

test('survey routes require distinct interactions and reward each mark once',()=>{
  for(const seed of [0,1,2]){
    const s=empty({seed,mode:'daily'});rock(s,3,20,20);s.lives=2;
    const mark=E.beacon(s),num=[3,2,1][seed];assert.equal(mark.total,num);
    for(let i=0;i<num;i++){
      const b=E.beacon(s);s.ship.x=b.x;s.ship.y=b.y;
      if(seed===2){run(s,.6);assert.equal(s.route.step,0)}
      run(s,.5,{brake:true});assert.equal(s.route.step,i+1);
    }
    assert.equal(s.routes,1);assert.equal(E.beacon(s),null);assert.equal(s.ore,num+2);
    assert.equal(s.lives,seed===1?3:2);
    if(seed===2){assert.ok(s.route.slow>7);run(s,8);assert.equal(s.route.slow,0)}
    run(s,1);assert.equal(s.routes,1);
  }
});

test('new fields reject corrupt records, bad currency, impossible gems and events',()=>{
  for (const change of [s=>s.wallet=1,s=>s.route.step=4,s=>s.module='other',s=>s.log=[null],
    s=>s.gems=[s.rocks[0]],s=>s.gems=null,s=>s.chain=9,s=>s.route.slow=9,s=>s.saucersLeft=2]) {
    const s=E.createGame();change(s);assert.equal(E.restore(E.serialize(s)),null);
  }
});
test('stationary assistance winds down and drag reactivates it',()=>{
 const s=E.createGame({seed:20261216});run(s,3,{assist:true});
 const shots=s.stats.shots;run(s,3,{assist:true});assert.equal(s.stats.shots,shots);
 run(s,1,{assist:true,ax:.7});assert.ok(s.stats.shots>shots);
});
