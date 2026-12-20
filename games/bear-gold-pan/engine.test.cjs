// node --test games/bear-gold-pan/engine.test.cjs
const test = require('node:test');
const assert = require('node:assert/strict');
const { initial, restore, fresh, finds, wash, unlocked, total, random, band, rating, lowWater } = require('./engine.js');

test('Green ring matches the angle bonus at every site, including low water and both star thresholds', () => {
  for (let z = 0; z < 5; z++) {
    const { inner, outer } = band(z);
    for (const radius of [inner - 0.01, (inner + outer) / 2, outer + 0.01]) {
      const s = initial();
      s.zone = z;
      const p = (s.pans[z] = fresh(s, z));
      const pieces = finds(p);
      const result = wash(s, pieces, 0.2, 0.25, radius, false, 0.05);
      assert(result.spill > 0);
      assert.equal(p.finesse, radius > inner && radius < outer ? result.spill : 0);
      p.water = lowWater;
      const before = p.finesse;
      wash(s, pieces, 0.2, 0.25, radius, false, 0.05);
      assert.equal(p.finesse, before);
    }
  }
  for (const [finesse, stars] of [[0, 1], [44.99, 1], [45, 2], [79.99, 2], [80, 3], [100, 3]]) {
    assert.equal(rating({ finesse }), stars);
  }
  const s = initial();
  steps(s, 220, 0.2, 0.25, 0.8, false, 0.015);
  assert.equal(s.pans[0].clean, 100);
  assert.deepEqual(restore(JSON.parse(JSON.stringify(s))), s);
});

function steps(s, count, ...args) {
  const p = s.pans[s.zone],
    pieces = finds(p);
  for (let i = 0; i < count; i++) wash(s, pieces, ...args);
  return p;
}

test('A steady pan cannot clear settled sediment. Rotation and reversals loosen it.', () => {
  const s = initial();
  const p = steps(s, 100, 0, 0, 0.94, false, 0.02);
  assert.equal(p.clean, 0);
  const straight = steps(restore(s), 6, 0.2, 0, 0.38, false, 0);
  const circle = steps(restore(s), 6, 0.2, 0.5, 0.38, false, 0);
  const shake = steps(restore(s), 6, 0.2, 0, 0.38, true, 0);
  assert(circle.clean > straight.clean);
  assert(shake.loose > straight.loose);
  steps(s, 14, 0.2, 0.5, 0.38, false, 0);
  const before = p.clean;
  steps(s, 24, 0, 0, 0.88, false, 0.04);
  assert(p.clean > before + 10);
  assert(p.finesse > 10);
  assert.equal(p.loose, 0);
});

test('Overtilting costs water, an empty pan stops, refill works', () => {
  const s = initial();
  const fine = steps(restore(s), 46, 0.15, 0.2, 0.72, false, 0.018);
  const rough = steps(restore(s), 46, 0.15, 0.2, 1.5, false, 0.018);
  assert(fine.finesse > rough.finesse);
  assert(fine.water > rough.water);
  const p = steps(s, 200, 0.25, 0.28, 1.45, false, 0.04);
  assert.equal(p.water, 0);
  const stalled = p.clean;
  steps(s, 100, 0.24, 0.3, 0.75, false, 0.02);
  assert.equal(p.clean, stalled);
  p.water = 100;
  steps(s, 250, 0.24, 0.3, 0.75, false, 0.02);
  assert.equal(p.clean, 100);
});

test('Complete the five sites, discover all 18 finds, retain positions and stars, never finish twice', () => {
  let state = initial();
  assert(!unlocked(state, 1));
  for (let z = 0; z < 5; z++) {
    assert(unlocked(state, z));
    state.zone = z;
    for (let run = 0; run < 3; run++) {
      const p = (state.pans[z] = fresh(state, z));
      steps(state, 25, 0.13, 0.19, 0.68, false, 0.02);
      const recovered = restore(JSON.parse(JSON.stringify(state)));
      assert.deepEqual(finds(p), finds(recovered.pans[z]));
      assert.deepEqual(p, recovered.pans[z]);
      state = recovered;
      steps(state, 80, 0.13, 0.19, 0.68, false, 0.02);
      state.pans[z].water = 100;
      steps(state, 250, 0.13, 0.19, 0.68, false, 0.02);
      assert.equal(state.pans[z].clean, 100);
      assert.equal(total(state), z * 3 + run + 1);
      assert.equal(state.stars[p.item], 3);
      const gold = state.grams;
      steps(state, 40, 0.25, 0.3, 0.7, false, 0.02);
      assert.equal(state.grams, gold);
    }
  }
  assert.equal(new Set(state.shelf).size, 18);
  assert(state.count.every((n) => n >= 1));
  state.shelf.reverse();
  assert.deepEqual(restore(state).shelf, state.shelf);
  assert.deepEqual(restore(state).stars, state.stars);
});

test('Restore missing, older and inconsistent fields without duplicated items', () => {
  const s = initial();
  delete s.stars;
  s.count[3] = 1;
  s.count[6] = 2;
  s.shelf = [3, 3, 22, -1, 0];
  s.pans[0].item = 17;
  s.zone = 7;
  const fixed = restore(s);
  assert.equal(fixed.zone, 0);
  assert.equal(fixed.pans[0].item, 3);
  assert.deepEqual(
    fixed.shelf.filter((id) => id !== null),
    [3, 6]
  );
  assert.equal(fixed.stars[3], 1);
  for (const bad of [undefined, null, {}, false, 3, 's', { v: 1, shelf: { indexOf: 0 }, pans: [{}] }]) {
    assert.equal(restore(bad).pans[0].clean, 0);
  }
});

test('Mixed, interrupted gestures preserve bounds and always permit completion', () => {
  const rand = random(155);
  let s = initial();
  for (let n = 0; n < 400; n++) {
    const z = (s.zone = n < 8 ? 0 : n % 5);
    s.pans[z] = fresh(s, z);
    const pieces = finds(s.pans[z]);
    for (let i = 0; i < 800 && s.pans[z].clean !== 100; i++) {
      if (i % 30 === 0) s = restore(s);
      const p = s.pans[z],
        before = p.clean;
      if (!p.water) p.water = 100;
      wash(s, pieces, rand() * 0.3, rand() * 0.4, rand() * 1.4, rand() < 0.1, rand() * 0.05);
      assert(p.water >= 0 && p.water <= 100 && p.clean >= before && p.clean <= 100);
      assert(p.loose >= 0 && p.clean + p.loose <= 100.00001);
    }
    assert.equal(s.pans[z].clean, 100);
    assert.equal(total(s), n + 1);
  }
});
