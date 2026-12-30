'use strict';
const test = require('node:test'),
  assert = require('node:assert/strict'),
  path = require('node:path'),
  fs = require('node:fs'),
  vm = require('node:vm');
const game = (slug) => path.resolve(__dirname, '../games', slug);
const source = (slug, file = 'game.js') =>
  fs.readFileSync(path.join(game(slug), file), 'utf8').replaceAll('\r\n', '\n');
const clip = (s, a, b) => {
  const i = s.indexOf(a),
    j = s.indexOf(b, i + 1);
  assert(i >= 0 && j > i, a + ' → ' + b);
  return s.slice(i, j);
};
const extract = (s, exp, ctx = {}) => vm.runInNewContext(s + '\n;(' + exp + ')', ctx);

test('sandcastle-bay · 贝壳排水沿相通沙沟传播，涨落潮水与泥沙守恒', () => {
  const slug = 'sandcastle-bay',
    dir = game(slug);
  const E = require(path.join(dir, 'engine.js')),
    s = E.create(0);
  for (const i of [35, 36, 37, 38]) assert.equal(E.build(s, i, 1), '');
  const t = structuredClone(s);
  assert.equal(E.build(s, 35, 3), '');
  assert.deepEqual(E.drains(s).slice(35, 39), [4, 3, 2, 1]);
  const a = E.begin(s),
    b = E.begin(t);
  for (let i = 0; i < 70; i++) {
    E.step(a);
    E.step(b);
  }
  assert(a.budget.out > b.budget.out);
  for (const sim of [a, b]) {
    while (sim.t < E.T) E.step(sim);
    const x = sim.budget;
    assert(Math.abs(x.out - x.in) < 1e-8);
    assert(Math.abs(x.washed - x.lost - x.settled) < 1e-8);
  }
  assert.equal(E.build(t, 35, 3), '');
  assert.equal(E.build(t, 36, 0), '');
  assert.equal(E.drains(t)[37], 0);
});

test('flipbook-club · 双轨底片搬移和复制同时保留各自的停顿', () => {
  const slug = 'flipbook-club';
  const cut = extract(clip(source(slug, 'play.js'), 'function cutFrames', 'function splicePage'), 'cutFrames');
  const set = [[0, 1, 2, 3, 4].map((i) => [18, i, 0.5]), [0, 1, 2, 3, 4].map((i) => [21, i, 1.5])];
  cut(set, 1, 3, false);
  for (const lane of set)
    assert.deepEqual(
      lane.map((a) => a[1]),
      [0, 2, 3, 1, 4],
    );
  cut(set, 3, 4, true);
  set[0][4][1] = 44;
  assert.equal(set[0][3][1], 1);
  assert.equal(set[1][4][2], 1.5);
});

test('paper-tower · 挪动铰点保留全部相连梁和预算', () => {
  const slug = 'paper-tower',
    dir = game(slug);
  const E = require(path.join(dir, 'engine.js')),
    L = E.levels[0],
    base = structuredClone(L.start);
  const a = E.relocate(base, [-1, 4], [-2, 4], L);
  assert(a.edges);
  assert.equal(a.edges.length, base.length);
  assert(!E.nodes(a.edges, L).has('-1,4'));
  assert(E.nodes(a.edges, L).has('-2,4'));
  assert.equal(a.delta, E.cost(a.edges) - E.cost(base));
  assert.deepEqual(base, L.start);
  assert.equal(E.relocate(base, [0, 0], [0, 1], L).error, 'anchor');
  assert.equal(E.relocate(base, [-1, 4], [1, 4], L).error, 'occupied');
  assert.equal(E.relocate(base, [-1, 4], [-2, 4], { ...L, budget: 1 }).error, 'over');
  const b = E.relocate(
    [
      [-3, 0, -3, 2, 0],
      [-3, 2, 3, 2, 0],
      [0, 0, 1, 1, 1],
    ],
    [1, 1],
    [0, 2],
    L,
  );
  assert.equal(b.edges.length, 4);
  assert.equal(E.deck(b.edges).y, 2);
  assert.equal(
    E.relocate(
      [
        [0, 1, 0, 2, 0],
        [0, 1, 1, 2, 1],
      ],
      [1, 2],
      [0, 3],
      L,
    ).error,
    'occupied',
  );
});

test('shell-survey · 逐关按假设读数分组，保持原始候选和可解性', () => {
  const slug = 'shell-survey',
    dir = game(slug);
  const R = require(path.join(dir, 'rules.js'));
  for (const l of R.levels) {
    const s = R.replay(l, []),
      q = R.advise(l, s.choices, [], []),
      bins = R.distribution(l.w, s.choices, q);
    let sum = 0;
    bins.forEach((n, i) => {
      const a = R.forecast(l.w, s.choices, q, i);
      if (!n) {
        assert.equal(a, null);
        return;
      }
      assert.equal(a.total, n);
      assert.equal(
        a.counts.reduce((a, b) => a + b, 0),
        n * l.shells.length,
      );
      sum += n;
    });
    assert.equal(sum, s.choices.length);
    assert.equal(R.forecast(l.w, s.choices, q, 0).counts[q], bins[0]);
    assert.equal(R.replay(l, [q]).choices.length, bins[R.read(l.w, l.shells, q)]);
  }
});

test('meteor-hare · 三种锤只能在有效甩动后回收，保留惯性和碰撞上限', () => {
  const slug = 'meteor-hare';
  const E = extract(source(slug, 'field.js'), 'window.HareField', { window: {} });
  for (let tool = 0; tool < 3; tool++) {
    const s = E.create(0, tool, 7);
    assert(!E.reel(s));
    for (let i = 0; i < 24; i++) E.step(s, { x: 364, y: 270 });
    const { x, y } = s.ball;
    const before = structuredClone(s);
    assert(E.reel(s));
    assert.equal(s.ball.x, x);
    assert.equal(s.ball.y, y);
    assert(!E.reel(s));
    assert.equal(s.score, before.score);
    for (let i = 0; i < 60; i++) {
      E.step(s, null);
      assert(Math.hypot(s.ball.x - s.rabbit.x, s.ball.y - s.rabbit.y) <= E.gear[tool].reach + 1e-6);
      assert(!E.canReel(s));
    }
    const q = E.create(0, tool, 99);
    for (let i = 0; i < 120; i++) {
      E.step(q, { x: 210 + Math.sin(i) * 3, y: 270 });
      assert(!E.reel(q));
    }
  }
});

test('golden-detour · 落金十五关的唯一最省解都依赖回流时序', () => {
  const slug = 'golden-detour',
    dir = game(slug);
  const R = require(path.join(dir, 'game.js')),
    levels = require(path.join(dir, 'levels.js'));
  assert.equal(levels.trials.length, 15);
  const ids = new Set();
  for (const l of levels.trials) {
    const s = R.start(l);
    const plans = R.plans({ ...s, budget: s.par });
    assert.equal(plans.length, 1);
    const pots = plans[0];
    assert.equal(
      pots.reduce((a, b) => a + b),
      s.par,
    );
    ids.add(pots.join());
    assert.equal(R.plans({ ...s, budget: s.par, chute: 0 }).length, 0);
    assert.equal(R.apply({ ...s, pots }, 6).end, 1);
    assert(R.race({ ...s, pots }).every((f) => f.pots.every((n) => n >= 0 && n <= 3)));
  }
  assert.equal(ids.size, levels.trials.length);
  const s = R.start([
    [
      [0, 0, 1, 1],
      [0, 0, 1, 1],
      [1, 0, 1, 1],
    ],
    0,
    2,
    1,
    1,
  ]);
  s.pots[0] = 1;
  assert.equal(R.race(s)[1].pots[3], 1);
  assert.equal(R.apply(s, 6).end, 1);
});

test('paint-recipes · 逐滴替换保留其余配比，满盘也能调色', () => {
  const slug = 'paint-recipes';
  const P = extract(source(slug, 'colors.js'), 'Paint');
  for (const seq of P.recipes.flat()) {
    for (let i = 0; i < 5; i++) {
      const a = P.exchange(seq, i);
      assert.equal(a.length, seq.length - Number(seq.includes(String(i))));
      const q = P.exchange(seq, i, (i + 1) % 5);
      assert.equal(q.length, seq.length);
      const n = P.count(seq);
      if (n[i]) {
        n[i]--;
        n[(i + 1) % 5]++;
      }
      assert.deepEqual(P.count(q), n);
    }
  }
  assert.equal(P.exchange('100000000002', 0, 4), '100000000042');
  assert.equal(P.match(P.exchange('01', 0, 2), '12'), 100);
});

test('twin-cut · 剪口局部回退重剪，错开原切线不会误删', () => {
  const slug = 'twin-cut';
  const S = { x: [240], n: 0 },
    U = { high: 108 };
  const a = extract(clip(source(slug), '    const top = 108,', '    function adjust('), '{trace,hits}', {
    S,
    U,
    clamp: (n, a, b) => Math.max(a, Math.min(b, n)),
    abs: Math.abs,
    round: Math.round,
    free: false,
    level: 0,
    range: (n, f) => Array.from({ length: n }, (_, i) => f(i)),
    now: () => 0,
  });
  a.trace(198, 195);
  a.trace(200, 273);
  assert.equal(a.hits(), 1);
  a.trace(306, 240);
  assert.equal(S.n, 55);
  a.trace(200, 267);
  assert.equal(S.n, 55);
  a.trace(200, 195);
  assert.equal(S.n, 29);
  assert.equal(S.x.length, 30);
  assert.equal(S.x[29], 198);
  a.trace(275, 282);
  a.trace(240, 369);
  assert.equal(S.x.length, 88);
  assert(S.complete && S.split);
  assert.equal(a.hits(), 2);
});

test('paper-farm · 成熟作物留一份给相邻田，肥力仅用一次', () => {
  const slug = 'paper-farm',
    dir = game(slug);
  const E = require(path.join(dir, 'engine.js'));
  for (const trial of [false, true]) {
    const s = E.create(trial);
    E.act(s, 'plant', 1, 'wheat');
    E.act(s, 'plant', 0, 'wheat');
    E.tick(s, 16);
    E.act(s, 'harvest', 1);
    E.act(s, 'plant', 1, 'wheat');
    const before = structuredClone(s);
    const full = structuredClone(s);
    full.plots[1].count = 5;
    assert(!E.canMulch(full, 0, 1));
    full.plots[1].count = 4;
    assert.equal(E.act(full, 'mulch', 0, 1), 'mulched');
    assert.equal(full.plots[1].count, 5);
    assert.deepEqual(E.restore(full), full);
    assert.equal(E.act(s, 'mulch', 0, 2), 'invalid');
    assert.deepEqual(s, before);
    assert.equal(E.act(s, 'mulch', 0, 1), 'mulched');
    assert.equal(s.inventory.wheat, before.inventory.wheat + 2);
    assert.equal(s.plots[1].count, 4);
    assert.equal(s.plots[1].left, before.plots[1].left);
    assert.equal(s.labor, before.labor);
    assert.deepEqual(E.restore(s), s);
    assert.equal(E.act(s, 'mulch', 0, 1), 'invalid');
    E.tick(s, 25);
    E.act(s, 'harvest', 1);
    assert(!s.plots[1].rich);
    assert.equal(E.planting(s, s.plots[1], 'wheat').count, 2);
    E.act(s, 'land', 3);
    E.act(s, 'plant', 2, 'wheat');
    E.tick(s, 30);
    assert(!E.canMulch(s, 2, 3));
  }
});

test('one-page-detective · 笔记格仅使用已发现的物证和个人推断', () => {
  const slug = 'one-page-detective',
    dir = game(slug);
  const E = require(path.join(dir, 'engine.js')),
    d = {
      order: [2, 0, 1],
      pairs: [
        { w: 0, e: 1 },
        { w: 2, e: 3 },
      ],
    },
    s = E.fresh(d);
  assert(!E.annotate(s, 1));
  assert(!E.annotate(s, 18));
  E.collect(s, 1);
  assert(E.annotate(s, 1));
  assert.equal(s.pencil[1], 1);
  assert(!s.errors && !s.hints && !s.links.length);
  const q = E.restore({ ...s, pencil: s.pencil.map((n, i) => (i === 1 ? n : 2)) }, d);
  assert.equal(q.pencil[0], 0);
  assert.equal(q.pencil[1], 1);
  assert.equal(E.challenge(q, d), 'linkFound');
  assert.equal(q.pencil[1], 0);
  assert.equal(q.pencil[7], 2);
  assert.equal(q.pencil[13], 2);
  assert(!s.links.length);
  E.annotate(s, 1);
  assert.equal(s.pencil[1], 2);
  E.annotate(s, 1);
  assert(!s.pencil);
});
