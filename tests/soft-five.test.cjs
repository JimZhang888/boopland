// node --test tests/soft-five.test.cjs
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs'),
  path = require('node:path');
const ids = ['sofa-cats', 'lotus-splash', 'core-digger', 'spore-grove', 'bun-bake'];
const file = (id, name) => fs.readFileSync(path.join(__dirname, '..', 'games', id, name), 'utf8');
function play(i, seed = 83) {
  let game,
    state,
    found = 0;
  const rand = (n) => Math.floor((n * (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0)) / 4294967296);
  const noop = () => {};
  new Function('softPlay', 'Math', file(ids[i], 'game.js'))(
    (factory) => {
      game = factory({
        rand,
        clamp: (v, a, b) => Math.min(b, Math.max(a, v)),
        collect(k) {
          const prev = found;
          found |= 1 << k;
          return found !== prev;
        },
        get found() {
          return found;
        },
        gain(n) {
          assert(Number.isFinite(n));
          state.score += n;
        },
        burst: noop,
        tell: noop,
        float: noop
      });
    },
    Object.assign(Object.create(Math), { random: () => rand(65536) / 65536 })
  );
  state = game.init();
  const step = () => game.step(state, 1 / 60);
  function settle() {
    let n = 0;
    while (game.active(state)) {
      assert(++n < 900, 'chain must settle');
      step();
      if (n === 4) {
        let copy = JSON.parse(JSON.stringify(state));
        assert(game.valid(copy));
        Object.assign(state, copy);
      }
    }
    assert(game.valid(state));
    assert(Number.isFinite(state.score));
    return n;
  }
  return {
    game,
    state,
    step,
    settle,
    tap(x, y) {
      game.tap(state, x, y);
      return settle();
    },
    action() {
      game.action(state);
      return settle();
    },
    get found() {
      return found;
    }
  };
}
test('unique covers, scripts and eight complete translations', () => {
  let w = {};
  new Function('window', fs.readFileSync(path.join(__dirname, '..', 'gamelist.js'), 'utf8'))(w);
  for (const id of ids) {
    let list = w.GAME_LIST.filter((g) => g.path === './games/' + id + '/index.html');
    assert.equal(list.length, 1);
    assert.equal(file(id, 'cover.webp').slice(0, 4), 'RIFF');
    let words = new Function(file(id, 'words.js') + ';return playWords')();
    for (const [k, v] of Object.entries(words))
      assert.equal(v.split('|').filter(Boolean).length, 8, id + ' ' + k);
    assert.equal(list[0].title, words.title.split('|')[0]);
    assert.equal(Object.keys(list[0].locales).length, 7);
    assert(file(id, 'index.html').includes('data-scripts="4"'));
  }
});
test('three touching cats fuse once, a crowded sofa resolves without persistent penetrations', () => {
  let p = play(0);
  p.tap(174, 320);
  assert.equal(p.state.cats.length, 3);
  assert.equal(p.state.score, 21);
  let endings = new Set();
  for (let run = 0; run < 20; run++) {
    let q = play(0, 15 + run),
      s = q.state;
    for (let n = 0; n < 100 && !s.end; n++) {
      q.tap(40 + ((n * 71 + run * 43) % 320), 150);
      let r = [27, 36, 47, 61, 151];
      for (let b of s.cats) {
        assert(b.x >= 30 + r[b.k] && b.x <= 370 - r[b.k]);
        for (let c of s.cats) if (c !== b) assert(Math.hypot(c.x - b.x, c.y - b.y) > r[b.k] + r[c.k] - 9);
      }
    }
    assert(s.end);
    endings.add(s.end);
  }
  assert.deepEqual(endings, new Set(['king', 'full']));
});
test('blooming crosses empty pads, exhausts water, refills and advances after full bloom', () => {
  let p = play(1),
    s = p.state;
  p.tap(200, 224);
  assert.equal(s.level, 2);
  assert.equal(s.drops, 15);
  s.a.fill(0);
  s.a[0] = 4;
  s.a[4] = 3;
  s.drops = 1;
  p.tap(48, 66);
  assert.equal(s.a[4], 4);
  assert.equal(s.drops, 0);
  p.action();
  assert.equal(s.drops, 8);
  assert.equal(s.streak, 0);
  s.a.fill(4);
  p.tap(200, 224);
  assert.equal(s.level, 3);
  for (let i = 0; i < 500; i++) {
    let j = s.a.indexOf(Math.max(...s.a));
    assert(j >= 0 && s.a[j]);
    if (!s.drops) p.action();
    else p.tap(48 + (j % 5) * 76, 66 + Math.floor(j / 5) * 79);
  }
  assert(s.level > 12);
});
test('excavation crosses cores, awards all relics and keeps a bounded mine', () => {
  let p = play(2),
    s = p.state;
  for (let i = 0; i < 520; i++) {
    if (i % 6 === 0 && s.charge === 12) p.action();
    else p.tap(40 + (i % 6) * 64, 476);
    assert.equal(s.a.length, 42);
    assert(s.a.some((k) => k >= 0));
  }
  assert(s.depth > 1000);
  assert(s.core >= 1000);
  assert.equal(p.found, 510);
});
test('spores hybridize and a full grove remains harvestable', () => {
  let p = play(3),
    s = p.state;
  p.tap(200, 252);
  assert(p.found & (1 << 3));
  s.a.fill(1);
  s.a[10] = 4;
  s.a[14] = 4;
  p.tap(43, 252);
  assert.equal(s.a[10], -1);
  assert.equal(s.a[14], -1);
  s.a.fill(-1);
  s.a[11] = 6;
  s.a[12] = 7;
  s.growing = [11];
  s.round = 0;
  s.p = 0;
  p.settle();
  assert.equal(s.a[12], 9);
  assert(p.found & (1 << 9));
});
test('near heat, simultaneous serving, automatic ejection and cake', () => {
  let p = play(4),
    s = p.state;
  p.tap(204, 274);
  assert(s.food.filter((b) => b.k === 1).length >= 2);
  assert(s.score > 0);
  s.food.forEach((b) => (b.h = 3));
  let sum = s.food.reduce((n, b) => n + 10 * 2 ** b.k, 0),
    old = s.score;
  p.action();
  assert(s.score - old > sum);
  assert.equal(s.food.length, 0);
  p.tap(112, 194);
  s.food[0].h = 4;
  let k = s.food[0].k;
  old = s.score;
  p.tap(160, 228);
  assert(s.score > old);
  assert(!s.food.some((b) => b.h >= 5));
  let a = s.food[0];
  s.food = [
    { ...a, k: 4, r: 53, x: 150 },
    { ...a, k: 4, r: 53, x: 244 }
  ];
  s.live = 0.01;
  p.settle();
  assert.equal(s.food[0].k, 5);
  assert.equal(s.food.length, 1);
});

test('a party cake is reachable with normal placements alone', () => {
  let p = play(4, 217),
    s = p.state;
  for (let i = 0; i < 300; i++) {
    const match = s.food.find((b) => b.k === s.cur);
    const x = match ? match.x + match.r : 57 + ((i * 91) % 265);
    const y = match ? match.y : 80 + ((i * 67) % 340);
    p.tap(x, y);
    if (s.food.some((b) => b.k === 5)) {
      const score = s.score;
      p.action();
      assert(!s.food.some((b) => b.k === 5));
      assert(s.score >= score + 960);
      return;
    }
  }
  assert.fail('No cake in 300 placements');
});
