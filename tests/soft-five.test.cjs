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
        t: (key) => key,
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
test('unique covers, scripts and fourteen complete translations', () => {
  let w = {};
  new Function('window', fs.readFileSync(path.join(__dirname, '..', 'gamelist.js'), 'utf8'))(w);
  for (const id of ids) {
    let list = w.GAME_LIST.filter((g) => g.path === './games/' + id + '/index.html');
    assert.equal(list.length, 1);
    assert.equal(file(id, 'cover.webp').slice(0, 4), 'RIFF');
    let words = new Function(file(id, 'words.js') + ';return playWords')();
    for (const [k, v] of Object.entries(words))
      assert.equal(v.split('|').filter(Boolean).length, 14, id + ' ' + k);
    assert.equal(list[0].title, words.title.split('|')[0]);
    assert.equal(Object.keys(list[0].locales).length, 13);
    const html = file(id, 'index.html');
    const tags = html.match(/<script[^>]+src[^>]+>/g);
    assert.equal(Number(html.match(/data-scripts="(\d+)"/)[1]), tags.length - 2);
    assert(html.includes('assets/game-progress.js'));
    assert(html.indexOf('assets/game-progress.js') < html.indexOf('assets/soft-play/play.js'));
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

test('A wake stops the shaft, a bypass is rewarded once and collateral blasts leave sleeping moles alone', () => {
  const hit = play(2), s = hit.state;
  delete s.wakes; // Existing saves predate both counters.
  assert.equal(hit.game.preview(s, { x: 40, y: 476 }), 'danger');
  hit.tap(40, 476);
  assert.equal(s.wakes, 1);
  assert.equal(s.score, 2);
  assert.equal(s.charge, 1);
  assert.equal(s.depth, 1);
  assert.equal(s.a[12], 0);
  assert.equal(hit.found & (1 << 7), 0);
  const safe = play(2), control = play(2);
  delete safe.state.safe;
  control.state.a[6] = 0;
  for (const p of [safe, control]) {
    p.state.a.fill(0, 24);
    assert.equal(p.game.preview(p.state, { x: 168, y: 153 }), '');
    p.tap(168, 153);
    assert.equal(p.state.wakes, 0);
  }
  assert.equal(safe.state.safe, 1);
  assert.equal(safe.state.score, control.state.score + 70);
  assert(safe.found & (1 << 7));
  safe.action();
  assert.equal(safe.state.safe, 1);
  const drill = play(2);
  drill.state.a.fill(0);
  drill.state.a[1] = 4;
  drill.state.a[13] = 7;
  assert.equal(drill.game.preview(drill.state, { x: 104, y: 86 }), 'danger');
  drill.tap(104, 86);
  assert.equal(drill.state.wakes, 1);
  assert.equal(drill.state.depth, 2);
  const bomb = play(2);
  bomb.state.a[1] = 3;
  bomb.tap(104, 86);
  assert.equal(bomb.state.wakes, 0);
});

test('Stretch opens the pile, suggests a real landing and charges again on four drops', () => {
  const p = play(0), s = p.state;
  const x = s.cats[3].x;
  p.game.action(s);
  assert(s.cats.some((c) => c.reach > 0));
  p.settle();
  assert(s.cats[3].x > x);
  assert(s.gap > 0 && s.gap < 400);
  assert.equal(s.energy, 0);
  p.tap(s.gap, 320);
  assert.equal(s.gap, null);
  for (const x of [110, 210, 290]) p.tap(x, 320);
  assert.equal(s.energy, 4);
});

test('Stretching with no room left to move keeps the charge', () => {
  const p = play(0), s = p.state;
  s.cats = [s.cats[0], s.cats[3]];
  s.cats[0].x = 70;
  s.cats[1].x = 319;
  p.action();
  assert.equal(s.energy, 4);
  assert.equal(s.beforeStretch, null);
  assert.equal(s.score, 0);
});

test('Ready bread waits indefinitely. A nearby placement changes a full-price sale into a half-price pop', () => {
  for (const takeOut of [true, false]) {
    const p = play(4), s = p.state;
    p.action();
    assert.equal(p.game.hud(s)[2], 'gold');
    assert.equal(p.settle(), 0);
    p.tap(325, 96);
    assert.equal(p.game.hud(s)[2], 'urgent');
    assert.equal(p.game.preview(s, { x: 193, y: 91 }), 'risk');
    assert.equal(p.game.preview(s, { x: 50, y: 435 }), 'near');
    assert.equal(p.game.preview(s, { x: 270, y: 162 }), 'single');
    if (takeOut) p.action();
    else p.tap(193, 91);
    assert.equal(s.score, takeOut ? 40 : 20);
  }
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
