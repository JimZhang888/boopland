'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const E = require('./engine.js');
const { simulate, pilot, decide } = require('./simulation.cjs');
const translations = require('./strings.js');
function arena(seed = 11) { const s = E.createGame(seed); E.startWave(s); s.autoFire = false; s.spawnClock = 1000000; return s; }
function target(s, x, y, hp = 200) { return E.makeEnemy(s, false, { kind: 'grub', x, y, hp, maxHp: hp, speed: 10, radius: 12 }); }
function orb(s, type, mass = 1, x = 300, y = 300, vx = 0, vy = -435) { return E.launch(s, type, mass, x, y, vx, vy); }

test('swept collision detects fast crossings, tangent, overlap, and misses', () => {
  assert.equal(E.sweepCircle(0, 0, 1000, 0, 500, 0, 10), .49);
  assert.equal(E.sweepCircle(0, 10, 100, 10, 50, 0, 10), .5);
  assert.equal(E.sweepCircle(50, 0, 50, 0, 50, 0, 10), 0);
  assert.equal(E.sweepCircle(0, 30, 100, 30, 50, 0, 10), null);
  assert.equal(E.sweepCircle(0, 0, -100, 0, 50, 0, 10), null);
});
test('side and far wall reflections preserve speed, including corners', () => {
  const s = arena(); const b = orb(s, 'ember', 1, 24.5, 22.5, -300, -300);
  const speed = Math.hypot(b.vx, b.vy); E.moveBall(s, b);
  assert.ok(b.x >= 24 && b.y >= 22); assert.ok(b.vx > 0 && b.vy > 0);
  assert.equal(Math.hypot(b.vx, b.vy), speed); assert.equal(s.stats.bounces, 2);
  const right = orb(s, 'frost', 1, 575, 90, 435, 0); E.moveBall(s, right); assert.ok(right.vx < 0 && right.x <= 576);
});
test('enemy impact reflects an ordinary orb away from its surface', () => {
  const s = arena(); const e = target(s, 300, 230); const b = orb(s, 'frost');
  for (let i = 0; i < 20; i++) { s.tick++; E.moveBall(s, b); }
  assert.ok(e.hp < 200); assert.ok(b.vy > 0); assert.ok(b.y >= e.y + e.radius + b.radius);
});
test('bottom edge removes orbs; there is no returning paddle', () => {
  const s = arena(), b = orb(s, 'thorn', 1, 300, 490, 0, 435); E.moveBall(s, b); assert.equal(b.life, 0);
});
test('piercing crosses two targets once each without reversing velocity', () => {
  const s = arena(), a = target(s, 300, 260), b = target(s, 300, 220), shot = orb(s, 'thorn');
  for (let i = 0; i < 30; i++) { s.tick++; E.moveBall(s, shot); }
  assert.equal(a.hp, 187.5); assert.equal(b.hp, 187.5); assert.equal(shot.vy, -435);
  shot.y = 260; E.moveBall(s, shot); assert.equal(a.hp, 187.5);
});
test('explosion damages only neighbours inside its real radius', () => {
  const s = arena(), a = target(s, 300, 200), near = target(s, 336, 200), far = target(s, 400, 200);
  E.impact(s, orb(s, 'ember'), a);
  assert.equal(a.hp, 187.5); assert.equal(near.hp, 192.75); assert.equal(far.hp, 200);
});
test('evolution increases blast reach and direct damage', () => {
  const s = arena(), a = target(s, 300, 200), distant = target(s, 368, 200);
  E.impact(s, orb(s, 'ember', 3), a); assert.ok(distant.hp < 200); assert.ok(a.hp < 187.5);
});
test('freezing halts advance and casting, then expires; bosses resist duration', () => {
  const s = arena(), e = target(s, 300, 150); E.impact(s, orb(s, 'frost'), e); s.balls = [];
  const y = e.y, cast = e.castClock;
  for (let i = 0; i < 140; i++) E.step(s);
  assert.equal(e.y, y); assert.equal(e.castClock, cast); E.step(s); assert.ok(e.y > y);
  const boss = E.makeEnemy(s, true); E.impact(s, orb(s, 'frost'), boss); assert.equal(boss.freeze, 63);
});
test('evolved lightning chains to four distinct nearby targets', () => {
  const s = arena(), origin = target(s, 300, 160);
  const others = [20, 40, 60, 80, 100].map(offset => target(s, 300 + offset, 160));
  E.impact(s, orb(s, 'spark', 3), origin);
  assert.equal(others.filter(e => e.hp < 200).length, 4); assert.equal(others[4].hp, 200);
});
test('poison ticks through freeze and knockback keeps targets within the field', () => {
  const s = arena(), e = target(s, 300, 160); E.impact(s, orb(s, 'sap'), e); e.freeze = 400;
  const health = e.hp; for (let i = 0; i < 120; i++) E.step(s);
  assert.ok(e.hp < health); assert.equal(e.y, 160);
  E.impact(s, orb(s, 'tide', 3), e); assert.equal(e.y, 115);
  e.y = 20; E.impact(s, orb(s, 'tide', 3), e); assert.equal(e.y, 17);
});
test('echo splits once and children cannot recursively multiply', () => {
  const s = arena(), e = target(s, 300, 160), b = orb(s, 'echo'); E.impact(s, b, e);
  assert.equal(s.balls.length, 3); E.impact(s, b, e); E.impact(s, s.balls[1], e); assert.equal(s.balls.length, 3);
});
test('bloom marks kills and repairs exactly once without exceeding maximum', () => {
  const s = arena(); s.castle = 100; const e = target(s, 300, 160, 10), b = orb(s, 'bloom');
  E.impact(s, b, e); assert.equal(s.castle, 101.25); assert.equal(s.stats.kills, 1);
  E.impact(s, b, e); assert.equal(s.castle, 101.25); assert.equal(s.stats.kills, 1);
});
test('each of six fusion recipes consumes only its inputs and conserves all essence', () => {
  for (const [index, r] of E.RECIPES.entries()) {
    const s = E.createGame(5); s.phase = 'forge'; s.inventory = [{ type: r.a, mass: 2 }, { type: r.b, mass: 3 }, { type: r.out, mass: 4 }]; s.equipped = [r.a, r.b, r.out];
    const essence = E.totalEssence(s); assert.ok(E.fuse(s, index)); assert.equal(E.totalEssence(s), essence);
    assert.deepEqual(s.inventory, [{ type: r.out, mass: 9 }]); assert.deepEqual(s.equipped, [r.out]);
    const before = E.serialize(s); assert.equal(E.fuse(s, index), false); assert.equal(E.serialize(s), before);
  }
});
test('fusion is unavailable during combat and invalid indexes do nothing', () => {
  const s = E.createGame(12); E.startWave(s); const before = E.serialize(s);
  assert.equal(E.fuse(s, 0), false); assert.equal(E.fuse(s, 99), false); assert.equal(E.serialize(s), before);
});
test('fused orbs combine the material effects, not just their label', () => {
  const s = arena(), first = target(s, 300, 200), second = target(s, 330, 200);
  E.impact(s, orb(s, 'mist', 2), first); assert.ok(first.freeze > 0 && second.freeze > 0 && second.hp < 200);
  const a = target(s, 400, 250), b = target(s, 430, 250); E.impact(s, orb(s, 'wildfire', 2), a); assert.ok(a.poison > 0 && b.poison > 0);
});
test('duplicate reward automatically evolves an orb at three essence', () => {
  const s = E.createGame(1); s.phase = 'reward'; s.stats.waves = 1; s.inventory[0].mass = 2;
  s.offers = [{ kind: 'orb', type: 'ember' }, { kind: 'orb', type: 'frost' }, { kind: 'repair', amount: 45 }];
  assert.ok(E.chooseReward(s, 0)); assert.equal(E.level(s.inventory[0]), 3); assert.equal(s.stats.evolved, 1); assert.equal(s.wave, 2); assert.equal(s.phase, 'forge');
  assert.equal(E.chooseReward(s, 0), false);
});
test('equipment has one to four slots and cannot change during combat', () => {
  const s = E.createGame(1); s.phase = 'forge'; s.inventory.push({ type: 'spark', mass: 1 }, { type: 'sap', mass: 1 });
  assert.ok(E.equip(s, 'spark')); assert.equal(E.equip(s, 'sap'), false); assert.equal(s.equipped.length, 4);
  for (const type of ['ember', 'frost', 'thorn']) E.equip(s, type);
  assert.equal(E.equip(s, 'spark'), false); E.startWave(s); assert.equal(E.equip(s, 'sap'), false);
});
test('base choices apply concrete repairs and combat upgrades once', () => {
  for (const kind of ['tower', 'garden', 'workshop']) {
    const s = E.createGame(1); s.phase = 'base'; s.wave = 5; s.stats.waves = 5; s.castle = 80;
    assert.ok(E.chooseBase(s, kind)); assert.equal(s.base[kind], 1); assert.equal(s.castle, kind === 'garden' ? 160 : 115); assert.equal(s.maxCastle, kind === 'garden' ? 215 : 180);
    assert.equal(s.wave, 6); assert.equal(s.phase, 'forge'); assert.equal(E.chooseBase(s, kind), false);
  }
});
test('the horn damages, freezes, pushes and clears projectiles with a real cooldown', () => {
  const s = arena(), e = target(s, 300, 360); s.bolts.push({ x: 300, y: 380 });
  assert.ok(E.pulse(s)); assert.equal(e.y, 312); assert.equal(e.freeze, 100); assert.ok(e.hp < 200); assert.equal(s.bolts.length, 0);
  assert.equal(E.pulse(s), false); assert.equal(s.pulseClock, 1680);
});
test('ordinary enemies and bosses repeatedly attack the actual front line', () => {
  for (const isBoss of [false, true]) {
    const s = arena(), e = E.makeEnemy(s, isBoss, { y: 399, attackClock: 1, hp: 1000, maxHp: 1000 });
    E.step(s); assert.ok(s.castle < s.maxCastle); const hp = s.castle;
    for (let i = 0; i < 180; i++) E.step(s); assert.ok(s.castle < hp); assert.ok(s.stats.breaches >= 2);
  }
});
test('pause stops ticks, particles, projectiles, cooldowns, RNG and accumulator', () => {
  const s = E.createGame(45); E.startWave(s); E.advance(s, .2, { fire: true }); E.pause(s, true);
  const before = E.serialize(s); for (let i = 0; i < 180; i++) E.advance(s, 1 / 30, { pulse: true, moveX: 1 });
  assert.equal(E.pulse(s), false); assert.equal(E.serialize(s), before); E.pause(s, false); E.advance(s, 1 / 60); assert.ok(s.tick > 24);
});
test('movement stays inside the guard walkway and diagonals are normalized', () => {
  const a = arena(), b = arena(); E.step(a, { moveX: 1 }); E.step(b, { moveX: 1, moveY: 1 });
  assert.ok(Math.abs(Math.hypot(b.hero.x - 300, b.hero.y - 433) - (a.hero.x - 300)) < 1e-8);
  for (let i = 0; i < 1000; i++) E.step(a, { moveX: 1, moveY: -1 }); assert.equal(a.hero.x, 570); assert.equal(a.hero.y, 394);
});
test('15, 30, 60 and 144 fps produce exactly the same combat state', () => {
  const states = [15, 30, 60, 144].map(fps => {
    const s = E.createGame(334); E.startWave(s);
    for (let i = 0; i < fps * 24; i++) E.advance(s, 1 / fps, { aimX: 205, aimY: 135, pulse: true });
    s.remainder = 0; return E.serialize(s);
  });
  for (const value of states) assert.equal(value, states[0]);
});
test('save and restore preserve RNG, live collisions and exact future outcomes', () => {
  const s = E.createGame(785); E.startWave(s); for (let i = 0; i < 3800; i++) E.step(s, pilot(s));
  const restored = E.restore(E.serialize(s)); assert.ok(restored); assert.deepEqual(restored, s);
  for (let i = 0; i < 1500; i++) { E.step(s, pilot(s)); E.step(restored, pilot(restored)); }
  assert.deepEqual(restored, s);
});
test('corrupted JSON, missing fields, invalid entities and forged completion fail safely', () => {
  for (const raw of ['', '{', 'null', '[]', '{}', 'x'.repeat(500001)]) assert.equal(E.restore(raw), null);
  const corruptions = [
    s => { s.rng = 0; }, s => { s.inventory = []; }, s => { s.inventory[0].type = '<script>'; },
    s => { s.inventory[0].mass = -2; }, s => { s.hero.x = 999; }, s => { s.base.garden = 99; },
    s => { s.equipped = ['missing']; }, s => { s.stats.waves = 20; s.phase = 'victory'; s.wave = 20; },
    s => { delete s.aim; }, s => { s.offers = [{ kind: 'hack' }]; }, s => { s.remainder = 999; },
    s => { s.enemies = [{ x: 1, y: 2 }]; }, s => { s.balls = [{ x: 1, y: 2 }]; }, s => { s.maxCastle = Infinity; }
    , s => { s.inventory[0].type = '__proto__'; }
    , s => { s.effects = [{ kind: 'ring', x: 1, y: 2, x2: 1, y2: 2, radius: -4, life: 5, color: '#ffffff' }]; }
  ];
  for (const corrupt of corruptions) { const s = E.createGame(1); E.startWave(s); corrupt(s); assert.equal(E.restore(E.serialize(s)), null); }
});
test('idle defense naturally loses and fresh runs reset all progression', () => {
  const s = E.createGame(9); E.startWave(s); s.autoFire = false;
  for (let i = 0; i < 20000 && s.phase === 'battle'; i++) E.step(s);
  assert.equal(s.phase, 'defeat'); assert.equal(s.castle, 0); assert.ok(s.stats.breaches > 0); assert.ok(E.restore(E.serialize(s)));
  const clean = E.createGame(9); assert.equal(clean.wave, 1); assert.equal(clean.stats.kills, 0); assert.equal(clean.castle, 180); assert.equal(E.totalEssence(clean), 3); assert.equal(clean.rng, 9);
});
test('all fourteen languages cover every interface key and every real orb description', () => {
  assert.equal(Object.keys(translations).length, 14); const keys = Object.keys(translations.en).sort();
  for (const [locale, dict] of Object.entries(translations)) {
    assert.deepEqual(Object.keys(dict).sort(), keys);
    for (const key of keys) { assert.equal(typeof dict[key], 'string'); assert.ok(dict[key].length > 0); }
    if (!['zh-CN', 'zh-TW', 'ja'].includes(locale)) for (const value of Object.values(dict)) assert.ok(!/[\u3400-\u9fff]/.test(value));
    for (const type of Object.keys(E.TYPES)) assert.ok(dict[type] && dict[type + 'Desc']);
  }
});
for (const seed of [726031, 42, 1337]) test('legal automated campaign clears all 20 waves and 4 bosses — seed ' + seed, t => {
  const run = simulate(seed, { capture: true });
  assert.equal(run.state.phase, 'victory'); assert.equal(run.state.stats.waves, 20); assert.equal(run.state.stats.bosses, 4);
  assert.ok(run.state.stats.shots > 2000 && run.state.stats.kills > 1500 && run.state.stats.fusions >= 1 && run.state.stats.evolved >= 1);
  assert.ok(run.seconds > 1000 && run.seconds < 2100); assert.equal(run.state.enemies.length, 0); assert.equal(run.state.wave, 20);
  for (const [phase, raw] of Object.entries(run.checkpoints)) assert.ok(E.restore(raw), 'valid checkpoint: ' + phase);
  assert.ok(E.restore(E.serialize(run.state))); t.diagnostic('Actual simulation: ' + run.seconds + ' combat seconds, ' + run.state.stats.kills + ' defeats. Decision time is not simulated.');
});

test('a tap during cooldown is buffered once across frames and pause', () => {
  const s=arena();
  E.advance(s,.12,{tap:true,aimX:315,aimY:124});
  assert.equal(s.stats.shots,1);
  E.advance(s,.01,{tap:true,aimX:87,aimY:111});
  E.pause(s,true);
  const before=E.serialize(s);
  E.advance(s,.25);assert.equal(E.serialize(s),before);
  E.pause(s,false);E.advance(s,.25);E.advance(s,.25);
  assert.equal(s.stats.shots,2);assert.equal(s.buffer,0);
});

test('each pad has the predicted contact and one stamp per aimed main orb', () => {
  const kinds=new Set();
  for(const seed of [1,2,3]){
    const s=E.createGame(seed);
    s.wave=2;s.stats.waves=1;E.startWave(s);
    s.spawnClock=76;s.autoFire=false;
    const [p,other]=E.pins(s);kinds.add(p.kind);
    s.hero.x=p.x;s.aim={x:p.x,y:p.y};
    const before=E.serialize(s),ray=E.preview(s);
    assert.equal(E.serialize(s),before);
    assert.equal(ray[1].kind,p.kind);
    E.step(s,{tap:true});
    const b=s.balls[0];
    for(let i=0;i<110&&!s.marks;i++)E.step(s);
    assert.equal(s.marks,1);assert.equal(s.journal.score,10);
    assert.ok(b.bank);
    assert.equal(b.x,p.kind==='gate'?other.x:p.x);
    assert.ok(Math.abs(b.y-(p.kind==='gate'?other.y:ray[1].y))<3.65);
    assert.equal(b.vy>0,p.kind==='bell');
    for(let i=0;i<6;i++)E.step(s);
    assert.equal(s.marks,1);assert.ok(E.restore(E.serialize(s)));
  }
  assert.equal(kinds.size,3);
});

test('a gold hit scores once even on lethal overkill and a second contact attempt',()=>{
  const s=arena(),e=target(s,80,200,14),b=orb(s,'frost',1,25,200,-435,0);
  for(let i=0;i<24;i++){s.tick++;E.moveBall(s,b);}
  E.impact(s,b,e);
  assert.equal(s.journal.score,45);assert.equal(s.journal.banks,1);
  assert.equal(s.stats.kills,1);assert.equal(s.stats.damage,14);
});

test('building pairs change bounce, split and horn outcomes independently',()=>{
  for(const pair of [['tower','garden'],['tower','workshop'],['garden','workshop']]){
    const s=arena();
    for(const k of pair)s.base[k]=1;
    const b=orb(s,'thorn'),e=target(s,300,230);
    b.bank=true;E.impact(s,b,e);
    assert.equal(e.freeze,pair.includes('workshop')?0:54);
    assert.equal(s.balls.length,pair.includes('garden')?1:2);
    s.castle=100;s.bolts=Array(9).fill({});E.pulse(s);
    assert.equal(s.castle,pair.includes('tower')?100:108);
    assert.equal(E.links(s.base).length,1);
  }
});

test('daily journeys are deterministic, separate from campaign and end after four bosses',()=>{
  const play=()=>{
    const s=E.createDaily(20261216);E.startWave(s);s.assist=true;
    for(let i=0;i<25000&&s.phase!=='victory'&&s.phase!=='defeat';i++){
      if(s.phase==='battle') E.step(s);
      else {if(s.phase==='forge')assert.ok(E.setRoute(s,1));decide(s);}
    }
    assert.equal(s.phase,'victory');assert.equal(s.stats.bosses,4);assert.equal(s.stats.waves,4);
    assert.equal(E.endless(s),false);assert.ok(E.restore(E.serialize(s)));
    return E.serialize(s);
  };
  assert.equal(play(),play());assert.notEqual(E.createDaily(20261216).seed,E.createDaily(20261217).seed);
});

test('v1 journal migration initializes only absent new fields and rejects malformed journals',()=>{
  const s=E.createGame(11);E.startWave(s);
  for(let i=0;i<90;i++)E.step(s);
  const original=structuredClone(s);
  for(const key of ['day','route','assist','buffer','marks','startFront','startPulses','journal'])delete s[key];
  assert.deepEqual(E.restore(E.serialize(s)),original);
  original.journal.rows=[{}];assert.equal(E.restore(E.serialize(original)),null);
});

test('campaign victory extends into a saveable endless journey without repeating rewards',()=>{
  const s=simulate(42).state;
  assert.ok(E.endless(s));assert.equal(s.wave,21);assert.equal(E.endless(s),false);
  for(let n=0;n<12000&&s.stats.waves<21;n++){
    if(s.phase==='battle') E.step(s,pilot(s));else decide(s);
  }
  assert.equal(s.stats.waves,21);assert.equal(s.journal.rows.length,20);
  assert.equal(s.journal.rows[0].wave,2);assert.ok(E.restore(E.serialize(s)));
});
