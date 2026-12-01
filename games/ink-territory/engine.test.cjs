'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('./engine.js');

function fixture({ width = 14, height = 12, level = 1, enemyX = 11.5, enemyY = 5.5 } = {}) {
  const s = E.create({ width, height, level, seed: 12345 });
  s.enemies = s.enemies.map(() => ({ x: enemyX, y: enemyY, vx: 1, vy: 0, turnIn: 3 }));
  return s;
}
function at(s, x, y) {
  s.player = { x, y }; s.anchor = y * s.width + x;
}
function line(s, direction, length) {
  let result;
  for (let i = 0; i < length; i++) result = E.move(s, direction);
  return result;
}
function cutVertical(s, x) {
  at(s, x, s.height - 1); E.setArmed(s, true);
  return line(s, 'up', s.height - 1);
}
// Independent component solver: disjoint sets, with no flood-fill implementation.
function oracle(before, trail, enemies, w, h) {
  const cells = before.slice(); trail.forEach(i => { cells[i] = 1; });
  const parent = cells.map((_, i) => i);
  function root(i) { while (parent[i] !== i) i = parent[i]; return i; }
  function join(a, b) { parent[root(a)] = root(b); }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x;
    if (cells[i]) continue;
    if (x + 1 < w && !cells[i + 1]) join(i, i + 1);
    if (y + 1 < h && !cells[i + w]) join(i, i + w);
  }
  const occupied = new Set(enemies.map(e => root(Math.floor(e.y) * w + Math.floor(e.x))));
  return cells.map((v, i) => v || !occupied.has(root(i)) ? 1 : 0);
}
function prng(seed) {
  let n = seed >>> 0;
  return () => { n = (Math.imul(n, 1664525) + 1013904223) >>> 0; return n / 4294967296; };
}

test('new paper has zero claimed area; its border is excluded from the denominator', () => {
  const s = fixture();
  assert.equal(s.total, 120); assert.equal(E.ratio(s), 0);
  assert.equal(s.cells.filter(Boolean).length, 48);
  assert.equal(E.validate(s), true);
});
test('drawing requires arming and an open line does not claim any area', () => {
  const s = fixture();
  assert.equal(E.move(s, 'up').type, 'unarmed');
  E.setArmed(s, true); line(s, 'up', 4);
  assert.equal(s.trail.length, 4); assert.equal(s.captured, 0);
  assert.equal(E.setArmed(s, false), false);
});
test('a boundary-to-boundary cut fills the enemy-free side and counts the line', () => {
  const s = fixture();
  assert.equal(cutVertical(s, 4).type, 'capture');
  assert.equal(s.captured, 40); assert.equal(E.ratio(s), 1 / 3);
  assert.equal(s.cells[5 * s.width + 3], 1);
  assert.equal(s.cells[5 * s.width + 5], 0);
  assert.equal(s.trail.length, 0); assert.equal(s.armed, false); assert.equal(E.validate(s), true);
});
test('all enemy components remain, even when enemies are on both sides', () => {
  const s = fixture(); s.enemies[0].x = 2.5;
  cutVertical(s, 6);
  assert.equal(s.captured, 10);
  assert.equal(s.cells[5 * s.width + 2], 0);
  assert.equal(s.cells[5 * s.width + 11], 0);
});
test('a U-shaped closure captures the enclosed empty pocket', () => {
  const s = fixture({ enemyY: 2.5 }); at(s, 4, 11); E.setArmed(s, true);
  line(s, 'up', 5); line(s, 'right', 4); line(s, 'down', 5);
  assert.equal(s.captured, 25);
  assert.equal(s.cells[8 * s.width + 6], 1);
  assert.equal(s.cells[3 * s.width + 6], 0);
});
test('a U-shaped closure preserves an enemy in the pocket and one outside it', () => {
  const s = fixture({ enemyY: 2.5 }); s.enemies[0] = { x: 6.5, y: 8.5, vx: 1, vy: 0, turnIn: 3 };
  at(s, 4, 11); E.setArmed(s, true);
  line(s, 'up', 5); line(s, 'right', 4); line(s, 'down', 5);
  assert.equal(s.captured, 13); assert.equal(s.cells[8 * s.width + 6], 0);
});
test('owned cells are counted once across successive closures', () => {
  const s = fixture(); cutVertical(s, 3); cutVertical(s, 5);
  assert.equal(s.captured, 50); assert.equal(s.lastGain, 20); assert.equal(s.cuts, 2);
});
test('out-of-bounds and invalid directions do not wrap, mutate, or cost lives', () => {
  const s = fixture(); at(s, 0, 0); const before = E.serialize(s);
  assert.equal(E.move(s, 'left').type, 'boundary');
  assert.equal(E.move(s, 'up').type, 'boundary');
  assert.equal(E.move(s, '__proto__').type, 'blocked');
  assert.equal(E.serialize(s), before);
});
test('self-intersection loses one life and clears the whole unfinished line', () => {
  const s = fixture(); E.setArmed(s, true); line(s, 'up', 2);
  E.move(s, 'left'); E.move(s, 'down');
  assert.equal(E.move(s, 'right').cause, 'self');
  assert.equal(s.lives, 3); assert.equal(s.status, 'hit'); assert.equal(s.captured, 0);
  assert.deepEqual(s.player, { x: 7, y: 11 }); assert.deepEqual(s.trail, []);
  assert.equal(E.move(s, 'up').type, 'blocked'); assert.equal(E.validate(s), true);
  assert.equal(E.resume(s), true); assert.equal(s.armed, false);
});
test('drawing directly into a blot is an immediate collision', () => {
  const s = fixture({ enemyX: 7.5, enemyY: 10.5 }); E.setArmed(s, true);
  assert.equal(E.move(s, 'up').cause, 'enemy');
  assert.equal(s.lives, 3); assert.equal(s.trail.length, 0);
});
test('moving enemies cannot tunnel through a one-cell trail', () => {
  const s = fixture({ enemyX: 8.6, enemyY: 8.5 });
  s.enemies.forEach(e => { e.vx = -1; }); E.setArmed(s, true); line(s, 'up', 4);
  assert.equal(s.status, 'playing');
  assert.equal(E.advance(s, 0.25).cause, 'enemy');
  assert.equal(s.lives, 3); assert.equal(s.captured, 0);
});
test('safe paper blocks enemies while the resting pencil remains safe', () => {
  const s = fixture({ enemyX: 1.4, enemyY: 3.5 }); s.enemies.forEach(e => { e.vx = -1; });
  E.advance(s, 0.1);
  assert.ok(s.enemies.every(e => e.x >= 1.28 && e.vx > 0));
  assert.equal(s.lives, 4); assert.equal(E.validate(s), true);
});
test('last life produces loss; no further time or life can be consumed', () => {
  const s = fixture(); s.lives = 1; E.setArmed(s, true); line(s, 'up', 2);
  assert.equal(E.move(s, 'down').type, 'lost');
  const saved = E.serialize(s);
  E.advance(s, 0.25); E.move(s, 'up'); E.resume(s); E.setArmed(s, true);
  assert.equal(E.serialize(s), saved); assert.equal(E.next(s), null);
});
test('restart clears claims, trail, damage, clock and random movement', () => {
  const s = fixture(); cutVertical(s, 4); E.advance(s, 0.25);
  E.setArmed(s, true); line(s, 'right', 2);
  const fresh = E.restart(s);
  assert.deepEqual(fresh, E.create({ width: 14, height: 12, level: 1, seed: 12345 }));
  assert.equal(fresh.lives, 4); assert.equal(fresh.captured, 0); assert.deepEqual(fresh.trail, []);
});
test('crossing the exact target wins and the next page restores one life', () => {
  const s = fixture({ width: 12, height: 12, enemyX: 9.5 });
  s.lives = 2;
  assert.equal(cutVertical(s, 7).type, 'won');
  assert.equal(s.captured, 70); assert.equal(E.ratio(s), 0.7); assert.equal(E.validate(s), true);
  const frozen = E.serialize(s); E.advance(s, 0.25); E.move(s, 'right');
  assert.equal(E.serialize(s), frozen);
  const next = E.next(s); assert.equal(next.level, 2); assert.equal(next.lives, 3); assert.equal(next.captured, 0);
});
test('rounding below the target never wins prematurely', () => {
  const s = fixture({ width: 15, enemyX: 12.5 });
  cutVertical(s, 9); assert.equal(s.captured, 90); assert.equal(s.total, 130);
  assert.equal(s.status, 'playing'); assert.ok(E.ratio(s) < 0.70);
});
test('all twelve pages have valid goals and the final page has no thirteenth', () => {
  for (let level = 1; level <= 12; level++) {
    const s = fixture({ width: 12, level, enemyX: 9.5 });
    assert.ok(s.target >= 70 && s.target <= 80);
    cutVertical(s, 8); assert.equal(s.status, 'won');
    assert.equal(E.validate(s), true);
    if (level === 12) assert.equal(E.next(s), null);
    else assert.equal(E.next(s).level, level + 1);
  }
});
test('mid-line saves resume exactly, including enemy randomness', () => {
  const s = E.create({ seed: 7401 }); E.setArmed(s, true); line(s, 'up', 5);
  E.advance(s, 0.25); const restored = E.restore(E.serialize(s)); assert.ok(restored);
  for (let i = 0; i < 30; i++) { E.advance(s, 0.05); E.advance(restored, 0.05); }
  assert.deepEqual(restored, s);
});
test('hit, game-over and victory saves preserve their terminal boundaries', () => {
  for (const lives of [1, 4]) {
    const s = E.create(); s.lives = lives; E.setArmed(s, true); line(s, 'up', 2); E.move(s, 'down');
    const saved = E.restore(E.serialize(s)); assert.ok(saved); assert.equal(saved.status, lives === 1 ? 'lost' : 'hit');
  }
  const win = fixture({ width: 12, enemyX: 9.5 }); cutVertical(win, 7);
  assert.equal(E.restore(E.serialize(win)).status, 'won');
});
test('corrupt, inconsistent and hostile saves are rejected without throwing', () => {
  for (const raw of ['', 'null', '[]', '{', '"text"', '{"version":1}', 'x'.repeat(200001)]) assert.equal(E.restore(raw), null);
  const edits = [
    s => { s.cells[0] = 0; }, s => { s.captured = 500; }, s => { s.lives = -1; },
    s => { s.player.x = -1; }, s => { s.rng = 0; }, s => { s.status = 'won'; },
    s => { s.enemies[0].x = 0.1; }, s => { s.enemies[0].vx = 99; }, s => { s.trail = [49, 49]; },
    s => { s.target = 1; }, s => { s.elapsed = -1; }, s => { s.cells = []; },
    s => { s.enemies = []; }, s => { s.trail = [100]; }, s => { s.status = 'lost'; }
  ];
  for (const edit of edits) { const s = E.create(); edit(s); assert.equal(E.restore(JSON.stringify(s)), null); }
});
test('seeded cuts agree with an independent union-find solver (400 boards)', () => {
  const rand = prng(20261201);
  for (let trial = 0; trial < 400; trial++) {
    const w = 10 + Math.floor(rand() * 18), h = 10 + Math.floor(rand() * 15);
    const s = E.create({ width: w, height: h, seed: trial + 1 });
    const cut = 2 + Math.floor(rand() * (w - 4));
    s.enemies = s.enemies.map(() => {
      let x; do { x = 1 + Math.floor(rand() * (w - 2)); } while (x === cut);
      return { x: x + 0.5, y: 1.5 + Math.floor(rand() * (h - 2)), vx: 1, vy: 0, turnIn: 3 };
    });
    const trail = Array.from({ length: h - 2 }, (_, i) => (i + 1) * w + cut);
    const expected = oracle(s.cells, trail, s.enemies, w, h);
    cutVertical(s, cut);
    assert.deepEqual(s.cells, expected, 'seeded board ' + trial);
    const inner = expected.reduce((n, v, i) => n + (v && i % w > 0 && i % w < w - 1 && i >= w && i < w * (h - 1) ? 1 : 0), 0);
    assert.equal(s.captured, inner); assert.equal(E.validate(s), true);
  }
});
test('seeded mixed movement preserves invariants and deterministic replay (12,000 steps)', () => {
  const rand = prng(61301), dirs = Object.keys(E.DIRECTIONS);
  for (let level = 1; level <= 12; level++) {
    let s = E.create({ level, seed: level * 777 });
    for (let i = 0; i < 1000; i++) {
      if (s.status === 'hit') E.resume(s);
      if (s.status === 'lost') s = E.restart(s);
      if (s.status === 'won') s = E.restart(s);
      if (rand() < 0.25) E.setArmed(s, true);
      E.move(s, dirs[Math.floor(rand() * 4)]); E.advance(s, 0.05);
      assert.equal(E.validate(s), true, `level ${level} step ${i}`);
      if (i % 100 === 0) {
        const copy = E.restore(E.serialize(s)); assert.deepEqual(copy, s);
        E.advance(s, 0.1); E.advance(copy, 0.1); assert.deepEqual(copy, s);
      }
    }
  }
});

test('seeded bent closures agree with independent components (200 U-shaped paths)', () => {
  const rand = prng(145711);
  for (let trial = 0; trial < 200; trial++) {
    const w = 16 + Math.floor(rand() * 10), h = 14 + Math.floor(rand() * 10);
    const s = E.create({ width: w, height: h, seed: trial + 4001 });
    const left = 2 + Math.floor(rand() * 3), right = w - 3 - Math.floor(rand() * 3), top = 3 + Math.floor(rand() * 4);
    const trail = [];
    for (let y = h - 2; y >= top; y--) trail.push(y * w + left);
    for (let x = left + 1; x <= right; x++) trail.push(top * w + x);
    for (let y = top + 1; y <= h - 2; y++) trail.push(y * w + right);
    s.enemies = s.enemies.map(() => {
      let x,y; do { x=1+Math.floor(rand()*(w-2));y=1+Math.floor(rand()*(h-2)); } while(trail.includes(y*w+x));
      return {x:x+.5,y:y+.5,vx:0,vy:1,turnIn:3};
    });
    const expected = oracle(s.cells,trail,s.enemies,w,h);
    at(s,left,h-1); E.setArmed(s,true); line(s,'up',h-1-top); line(s,'right',right-left); line(s,'down',h-1-top);
    assert.deepEqual(s.cells,expected,'bent board '+trial); assert.equal(E.validate(s),true);
  }
});

test('invalid frame deltas and repeated resume cannot mutate the game', () => {
  const s = E.create({seed:1901}), before = E.serialize(s);
  for (const dt of [-1,NaN,Infinity,0.251,'0.1',null]) E.advance(s,dt);
  assert.equal(E.resume(s),false); assert.equal(E.serialize(s),before);
});
