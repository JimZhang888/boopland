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

test('freeze-step · 兔子的步速与箱子和风车的相位独立，疾跑也要完整过坑', () => {
  const slug = 'freeze-step';
  const s = source(slug),
    keys = new Set(),
    create = extract(
      clip(s, 'const clamp =', 'function group(') +
        clip(s, 'function tally(', 'function track(') +
        clip(s, 'function create(lv)', 'boot(window.BooplandFeed').replace(
          '      update,',
          '      inspect:()=>({progress,pace,rooms}),update,',
        ),
      'create',
      { TAU: 2 * Math.PI, keys, tour: 0, shuffle: 0, phase: 'live', spark() {} },
    );
  const tick = (g, n) => {
    while (n--) g.update(1 / 120);
  };
  const a = create(0),
    b = create(0),
    c = create(0);
  a.down(22, 478, 4);
  a.move(444, 487, 5);
  c.down(399, 466, 7);
  for (const t of [a, b, c]) {
    t.action(0, true);
    tick(t, 400);
  }
  assert(c.inspect().progress > b.inspect().progress && b.inspect().progress > a.inspect().progress);
  assert.equal(a.inspect().rooms[0].angle, c.inspect().rooms[0].angle);
  assert.equal(c.inspect().rooms[0].gap, 1);
  assert.equal(b.inspect().rooms[0].gap, 0);
  assert.equal(a.inspect().rooms[0].gap, 0);
  a.cancel();
  c.up(440, 487, 7);
  tick(c, 30);
  assert.equal(a.inspect().pace, 1);
  assert.equal(c.inspect().pace, 1);
});

test('yesterday-parcel · 六封故事各有唯一的三种结局排列，拼图不能提前盖章', () => {
  const slug = 'yesterday-parcel';
  const s = source(slug),
    { matchingLetters, validMail } = extract(
      clip(s, 'const good = [2, 4', 'function switchPage'),
      '{matchingLetters,validMail}',
    );
  for (let level = 0; level < 6; level++) {
    const list = [
      [0, 1, 2],
      [0, 2, 1],
      [1, 0, 2],
      [1, 2, 0],
      [2, 0, 1],
      [2, 1, 0],
    ];
    const ok = list.filter((l) => matchingLetters(level, l));
    assert.equal(ok.length, 1);
    assert(validMail({}, level));
    assert(!matchingLetters(level, list[0]));
    for (const letters of list)
      assert.equal(validMail({ letters, sorting: true, verified: true }, level), letters === ok[0]);
    assert(!validMail({ letters: [0, 0, 2], sorting: true }, level));
    assert(!validMail({ letters: ok[0], sorting: true }, level + 6));
  }
});

test('fog-lens · 变向镜按第一轮票数换轴，双轴都需参与，最优首步唯一', () => {
  const slug = 'fog-lens';
  const { r, book } = extract(source(slug, 'levels.js') + source(slug, 'rules.js'), '{r:rules,book}');
  const rows = book.trials.filter((l) => l[4] === 3);
  assert.equal(rows.length, 18);
  for (const row of rows) {
    const [k, locks, n, stops, twin] = row,
      sol = r.solve(k, locks, n, stops, twin),
      dirs = new Set();
    let s = r.start(row);
    assert.equal(sol.length, n);
    for (const m of r.moves(s))
      if (m !== sol[0]) assert.equal(r.solve(r.apply(s, m).k, locks, n - 1, stops, twin), null);
    for (const m of sol) {
      const q = r.cast(s.k, m, locks, 3),
        axis = q.grass >= 5;
      const dest = axis ? m + 4 - 2 * (m % 5) : m + 10 - 10 * Math.floor(m / 5);
      if (m !== dest) {
        assert.equal(q.mirror, dest);
        assert.equal(r.paint(q.mid, dest, locks).k, q.k);
        if (q.mid !== q.k) dirs.add(axis);
      }
      s = r.apply(s, m);
      for (let j of locks) assert.equal(s.k[j], k[j]);
    }
    assert.equal(dirs.size, 2);
    assert.equal(s.end, 1);
  }
});

test('clock-clips · 双片平移保留相对时差，联动模式维持原齿轮', () => {
  const slug = 'clock-clips';
  const r = extract(
    clip(source(slug), 'const levels =', 'const K ='),
    '{levels,reserve,expert,boot,play,shift,solve,pairMove,done,restore}',
  );
  for (const l of [...r.levels, ...r.expert, ...r.reserve]) {
    const base = r.boot(l);
    for (const [a, b] of [
      [0, 1],
      [1, 2],
      [2, 0],
    ]) {
      const move = r.pairMove(a, b, -3),
        s = r.play(l, base, move);
      assert.deepEqual(s, r.shift(r.shift(base, a, -3), b, -3));
      assert.deepEqual(r.restore(l, { actions: [move] }).states[1], s);
      assert.equal(r.play(l, { ...base, alt: true }, move), undefined);
      const end = r.solve(l, s).reduce((state, k) => r.play(l, state, k), s);
      assert(r.done(l, end));
    }
  }
});

test('thaw-clues · 可区分的口供对数等于全部组合时才可指认', () => {
  const slug = 'thaw-clues';
  const r = extract(
    clip(source(slug), 'const levels =', '// Same three-digit number'),
    '{levels,reserve,expert,boot,play,solve,separators,completeData,done}',
  );
  for (const l of [...r.levels, ...r.reserve, ...r.expert]) {
    for (const alt of !l.duo && r.levels.includes(l) ? [0, 1] : [0]) {
      let s = r.boot(l);
      if (alt) s = r.play(l, s, 'k0');
      for (const a of r.solve(l, s)) {
        const orig = JSON.stringify(s),
          { kept, total } = r.separators(l, s, s.uses);
        assert.equal(kept === total, r.completeData(l, s));
        assert.equal(JSON.stringify(s), orig);
        s = r.play(l, s, a);
      }
      assert(r.done(l, s));
    }
  }
});

test('woodblock-print · 镜刻四象限共用一刀，旧版印张按原坐标绘制', () => {
  const slug = 'woodblock-print';
  const fn = extract(clip(source(slug, 'render.js'), 'function cutPath', 'const stroke'), 'cutPath'),
    P = extract(source(slug, 'art.js') + source(slug, 'press.js'), 'Press'),
    stroke = {
      width: 7,
      tool: 'pen',
      points: [
        [30, 26],
        [100, 80],
      ],
    };
  assert.equal(fn(stroke), 'M30,26L100,80l.05 .05');
  assert.equal(
    fn({ ...stroke, reflect: 3 }),
    'M30,26L100,80l.05 .05M210,26L140,80l.05 .05M30,254L100,200l.05 .05M210,254L140,200l.05 .05',
  );
  const b = P.fresh(0, 'free');
  b.draft.cuts.push({ ...stroke, reflect: 3 });
  assert(P.stamp(b));
  assert(P.validBook(b));
  P.undo(b);
  assert.equal(b.draft.cuts[0].reflect, 3);
  b.draft.cuts[0].reflect = 8;
  assert(!P.validBook(b));
});

test('tidal-table · 双菜轮供按每份原料和工时扣账，不重复结算', () => {
  const slug = 'tidal-table',
    dir = game(slug);
  const E = require(path.join(dir, 'engine.js'));
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 3; j++)
      if (i !== j)
        for (let f of [0, 1, 3, 10])
          for (let v of [0, 1, 4, 11]) {
            const s = E.initial(f);
            s.day = 5;
            s.fish = f;
            s.veg = v;
            assert.equal(E.setMenu(s, i, 1), null);
            assert.equal(E.setSide(s, j), null);
            const before = E.clone(s),
              out = E.forecast(s),
              [a, b] = out.counts,
              A = E.RECIPES[i],
              B = E.RECIPES[j];
            assert.equal(out.served, a + b);
            assert.equal(out.food, a * A.price + b * B.price);
            assert.equal(out.veg, a * A.veg + b * B.veg);
            assert.equal(out.fish, a * A.fish + b * B.fish);
            assert(a * A.work + b * B.work <= E.metrics(s).capacity);
            assert.deepEqual(s, before);
            if (E.open(s)) {
              assert.equal(out.served, 0);
              continue;
            }
            assert.equal(E.setSide(s, -1), 'busy');
            assert.deepEqual(E.settle(s), out);
            assert(!E.settle(s));
            assert.equal(s.fish, f - out.fish);
            assert.equal(s.veg, v - out.veg);
            assert.deepEqual(E.validate(s), s);
          }
  const s = E.initial();
  assert.equal(E.setSide(s, 2), 'locked');
  assert(!E.validate({ ...s, side: 1 }));
});

test('ant-burrow · 琥珀队服从上限，在途工蚁先送完，不复制碎片', () => {
  const slug = 'ant-burrow';
  const C = extract(source(slug, 'colony.js'), 'Colony');
  for (let level of [0, 1, 2])
    for (let cap of [0, 1, 2, 3, 4]) {
      const s = C.start(level);
      Object.assign(s, { nurses: 0, porters: cap });
      const target = C.maps[level].amber[0];
      assert(C.excavate(s, target));
      let peak = 0;
      for (let step = 0; step < 750; step++) {
        C.tick(s, 0.05);
        const carriers = s.ants.filter((a) => a.load === -1 || a.dest === target).length;
        assert(carriers <= cap);
        peak = Math.max(peak, carriers);
        if (step % 25 === 0) assert(C.valid(s));
        if (s.relics[0] === 4) break;
      }
      if (cap === 0) assert.equal(s.relics[0], 0);
      else assert(peak && s.relics[0] > 0);
      assert(s.relics[0] <= 4);
      assert(!C.valid({ ...s, porters: 5 }));
    }
  const s = C.start(0);
  C.excavate(s, 16);
  s.porters = 1;
  for (let j = 0; j < 270 && !s.ants.some((a) => a.load === -1); j++) C.tick(s, 0.05);
  assert(s.ants.some((a) => a.load === -1));
  s.porters = 0;
  for (let j = 0; j < 500; j++) C.tick(s, 0.05);
  assert.equal(s.relics[0], 1);
});

test('cat-onsen · 跨班订房和点餐不改变本轮账单，换班时复核客人和房型', () => {
  const slug = 'cat-onsen',
    dir = game(slug);
  const I = require(path.join(dir, 'inn.js'));
  for (let n = 0; n < 24; n++) {
    const s = { ...I.fresh(), turn: n },
      p = I.plan(s);
    p.slots[0] = I.guests(s)[0];
    const q = I.quote(s, p),
      next = I.finish(s, p);
    next.cash = Math.max(0, next.cash);
    const ids = I.guests(next);
    p.booking = { slots: [ids[0], ids[1], ids[2]], meal: 2 };
    assert.deepEqual(I.quote(s, p), q);
    assert(I.valid(s, p));
    let d = I.reserved(next, p);
    assert.deepEqual(d.slots, [ids[0], ids[1], -1]);
    assert.equal(d.meal, 2);
    I.reserveGuest(d, ids[0], 1);
    assert.deepEqual(d.slots, [ids[1], ids[0], -1]);
    assert(I.valid(next, d));
    p.booking.slots[1] = ids[0];
    assert(!I.valid(s, p));
  }
});

test('crayon-rush · 松手后依序转弯，只给笔尖经过的真实像素着色', () => {
  const slug = 'crayon-rush',
    dir = game(slug);
  const R = require(path.join(dir, 'engine.js')),
    g = R.start(0, 0, true, 5),
    route = [],
    p = g.pens[0],
    before = g.count.slice();
  for (let x = 42; x <= 230; x++) R.trace(route, x, 390);
  for (let y = 389; y >= 200; y--) R.trace(route, 230, y);
  assert(route.length > 12);
  assert.deepEqual(g.count, before);
  for (let i = 0; i < 210; i++) R.step(g, R.follow(p, route));
  assert(!route.length);
  assert(g.pixels[388 * R.N + 128] === 1 && g.pixels[280 * R.N + 230] === 1);
  assert.equal(g.pixels[280 * R.N + 128], 0);
  assert.equal(
    g.pixels.reduce((n, k) => n + (k === 1), 0),
    g.count[1],
  );
  const blocked = [
    { x: 140, y: 140 },
    { x: 40, y: 50 },
  ];
  for (let j = 0; j < 23; j++) R.follow({ x: 100, y: 90 }, blocked);
  assert.equal(blocked.length, 1);
});
