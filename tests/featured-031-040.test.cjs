'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const vm = require('node:vm');
const game = (slug, ...names) => path.resolve(__dirname, '../games', slug, ...names);

test('puffer-hoops · 四十八条航线的慢练保留入圈瞬间速度，常速仍回旗', () => {
  const dir = game('puffer-hoops');
  const m = Function(
    fs.readFileSync(path.join(dir, 'tide.js'), 'utf8').replaceAll('\r\n', '\n') + ';return Tide',
  )();
  for (const route of [...m.charts, ...m.tides]) {
    let s = m.start();
    s.phase = 'swim';
    for (const g of route) {
      const start = { tick: s.tick, y: s.y, v: s.v, r: s.r };
      let release = null;
      for (let t = s.tick; t < g.tick; t += 4) {
        const q = { ...start };
        while (q.tick < g.tick) m.move(q, q.tick < t);
        if (m.fits(q, g) && Math.abs(q.y - g.y) <= m.bullseye(g)) {
          release = t;
          break;
        }
      }
      assert.notEqual(release, null);
      const failed = structuredClone(s);
      while (failed.tick < g.tick) m.step(failed, route, true);
      if (failed.phase === 'miss') {
        const prev = failed.passed,
          regular = structuredClone(failed);
        m.retry(regular, route);
        assert.equal(regular.passed, s.checkpoint);
        assert.equal(regular.echo.length, 0);
        m.retry(failed, route, true);
        assert.equal(failed.passed, prev);
        assert.deepEqual(failed.entry, start);
        for (const k in start) assert.equal(failed[k], start[k]);
        assert.equal(failed.echo.at(-1).tick, g.tick);
        s = failed;
      }
      while (s.tick < g.tick) m.step(s, route, s.tick < release);
      assert.equal(s.echo.length, 0);
      assert.notEqual(s.phase, 'miss');
    }
    assert.equal(s.phase, 'win');
  }
});

test('cats-dinner · 十二桌各有唯一开局，少送一个蓝罐都无解', () => {
  const dir = game('cats-dinner');
  const w = {};
  w.window = w;
  for (const f of ['puzzle', 'levels'])
    vm.runInNewContext(fs.readFileSync(path.join(dir, f + '.js'), 'utf8').replaceAll('\r\n', '\n'), w);
  const { DinnerPuzzle: m, DinnerLevels } = w;
  const starters = (def) => {
    const s = m.start(def);
    return s.tins.filter((t) => {
      const q = m.open(s, t);
      return q && m.solve(q);
    });
  };
  assert.equal(w.DinnerDelivery.length, 12);
  for (const def of w.DinnerDelivery) {
    const [n, c, t, d] = def;
    for (const k of d) assert.equal(m.solve(m.start([n, c, t, d.filter((v) => v !== k)])), null);
    assert.equal(starters(def).length, 1);
    let s = m.start(def);
    const best = m.solve(s);
    assert(best);
    for (const tin of best) {
      const cat = m.watchers(s, tin)[0],
        next = m.open(s, tin);
      assert.equal(next.cats[cat.id], d.includes(tin) ? cat.pos : tin);
      assert(next.sleeping.includes(next.cats[cat.id]));
      s = next;
    }
    assert.equal(s.tins.length, 0);
    assert.deepEqual(m.replay(def, best), s);
  }
});

test('yesterday-watch · 换位逐日真实回放，不能占用同一时刻的塔位或使守住的日子失守', () => {
  const dir = game('yesterday-watch');
  const E = require(path.join(dir, 'watch.js'));
  for (const [index, map] of E.levels.entries()) {
    const tapes = [
      [
        [0, 0, 0],
        [map.gap, 1, 0],
      ],
      [[0, 1, 0]],
      [[0, 2, 0]],
    ];
    const ref = JSON.stringify(tapes);
    for (let p = 1; p < map.pads.length; p++) {
      const alt = E.relocate(index, tapes, 0, 0, p);
      if (!alt) {
        assert(p === 1 && map.gap < E.LIFE);
        continue;
      }
      assert.equal(JSON.stringify(tapes), ref);
      assert.deepEqual(alt.revised[0], [
        [0, p, 0],
        [map.gap, 1, 0],
      ]);
      for (const [d, v] of alt.days.entries()) {
        const trial = E.replay(index, d, alt.revised);
        assert.deepEqual(v, trial);
        assert.equal(trial.used, tapes[d].filter(([tick]) => tick < trial.tick).length);
        if (alt.safe && E.replay(index, d, tapes).hp) assert(v.hp > 0);
      }
    }
  }
  assert.equal(
    E.relocate(
      0,
      [
        [
          [120, 0, 0],
          [120, 1, 0],
        ],
      ],
      0,
      0,
      1,
    ),
    null,
  );
  assert.equal(
    E.relocate(
      0,
      [
        [
          [0, 0, 0],
          [120, 0, 0],
        ],
      ],
      0,
      0,
      2,
    ).safe,
    false,
  );
});

test('marble-works · 十二份维修单必须操纵联动旋钮，每一题都能按原物理规则入碗', () => {
  const dir = game('marble-works');
  const m = Function(
    fs.readFileSync(path.join(dir, 'mechanics.js'), 'utf8').replaceAll('\r\n', '\n') + ';return Marble',
  )();
  function best(b) {
    const queue = [[b.a, '']],
      seen = new Set();
    for (const [a, path] of queue) {
      const key = b.gears.map((i) => a[i].d).join('');
      if (seen.has(key)) continue;
      seen.add(key);
      for (let d = 0; d <= (a.some((p) => p?.k === 'U') ? 5 : 0); d++) if (!m.run(b, a, d).why) return [path, d];
      for (const [j, i] of b.gears.entries()) queue.push([m.rotatePair(b, a, i), path + j]);
    }
  }
  assert.equal(m.repairs.length, 12);
  for (const b of m.repairs) {
    const [path, delay] = best(b);
    assert(path.length >= 2);
    let a = b.a;
    for (const j of path) {
      const next = m.rotatePair(b, a, b.gears[Number(j)]);
      assert.equal(next.filter((p, i) => p?.d !== a[i]?.d).length, 2);
      a = next;
    }
    const trial = m.run(b, a, delay);
    assert(!trial.why);
    assert.equal(m.score(b, a, trial, false), null);
  }
});

test('cotton-cloud · 撒糖间距与触屏采样次数无关，转弯沿用上段余量', () => {
  const dir = game('cotton-cloud');
  const body = fs.readFileSync(path.join(dir, 'cloud.js'), 'utf8').replaceAll('\r\n', '\n');
  const thread = Function(
    'clamp',
    body.slice(body.indexOf('function thread('), body.indexOf('function bead(')) + ';return thread',
  )((x, a, b) => Math.max(a, Math.min(x, b)));
  const draw = (points) => {
    const out = [],
      stroke = { x: -100, y: 0, left: 29, step: 29 };
    for (const [x, y] of points) thread(stroke, x, y, (x, y) => out.push([x, y]));
    return out;
  };
  const route = draw([
    [0, 0],
    [0, 80],
  ]);
  assert.deepEqual(draw([...Array.from({ length: 100 }, (_, i) => [i - 99, 0]), [0, 30], [0, 80]]), route);
  assert.deepEqual(route, [
    [-71, 0],
    [-42, 0],
    [-13, 0],
    [0, 16],
    [0, 45],
    [0, 74],
  ]);
});

test('wax-letter · 蜡面拉花按真实手势方向移动蜡色，远处不变', () => {
  const dir = game('wax-letter');
  const src = fs.readFileSync(path.join(dir, 'art.js'), 'utf8').replaceAll('\r\n', '\n');
  const field = Function(
    src.slice(src.indexOf('function pullField'), src.indexOf('function coloredWax')) + ';return pullField',
  )();
  assert.equal(field([]), null);
  const a = field([[-60, 0, 60, 0]]),
    b = field([[60, 0, -60, 0]]);
  assert(a(30, 0, 0) < -20);
  assert(b(-30, 0, 0) > 20);
  assert.equal(a(0, 85, 0), 0);
  assert.equal(a(0, 20, 1), 0);
});

test('walking-cottage · 推房子会让小鼠反向滑行，墙、衣柜和推车都能刹住，24 张冰屋均有最短解', () => {
  const dir = game('walking-cottage');
  const E = require(path.join(dir, 'engine.js')),
    levels = require(path.join(dir, 'levels.js'));
  const L = E.level(levels[0], false, true);
  assert.equal(L.move({ ...L.start, m: 8 }, 1).m, 6);
  assert.equal(L.move({ ...L.start, m: 8, b: 7 }, 1).m, 8);
  assert.equal(E.level(levels[0]).move({ ...L.start, m: 8 }, 1).m, 8);
  let slides = 0;
  for (const item of levels) {
    const board = E.level(item, false, true),
      search = E.analyze(board);
    assert(Number.isFinite(search.par));
    let s = board.start;
    for (let n = search.par; n > 0; n--) {
      const d = search.hint(s),
        u = board.move(s, d);
      assert.equal(search.left(u), n - 1);
      if (s.h !== u.h) {
        const stop = board.inside.near[u.m][(d + 2) % 4];
        assert(stop < 0 || stop === u.b || board.inside.cells[stop] === '#');
        if (s.m !== u.m) slides++;
      }
      s = u;
    }
    assert(s.won);
  }
  assert(slides >= 80);
});

test('monster-tasters · 整盘试吃在 28 桌的所有配方中都能区分每一种口味，少一块必有冲突', () => {
  const dir = game('monster-tasters');
  const R = require(path.join(dir, 'recipes.js'));
  for (let i = 0; i < R.count; i++)
    for (let v = 0; v < R.variants(i).length; v++) {
      const p = R.table(i, v, true),
        tray = [];
      for (let j = 0; j < p.limit; j++) {
        const next = p.batch.next(tray);
        assert(p.tray.includes(next) && !tray.includes(next));
        tray.push(next);
      }
      assert.equal(p.batch.collision(tray), undefined);
      for (const k of p.ids) assert.deepEqual(p.remaining(k, tray), [k]);
      for (let mask = 0; mask < 1 << p.tray.length; mask++) {
        const set = p.tray.filter((_, k) => (mask >> k) & 1);
        if (set.length < p.limit)
          assert(new Set(p.ids.map((k) => set.map((v) => p.read(k, v)).join())).size < p.ids.length);
      }
    }
  assert.equal(R.table(6).limit, 3);
  assert.equal(R.table(6, 0, true).limit, 4);
});

test('twin-snack · 十二盘星糖每条最短路都要吃到至少一颗互换后的果子', () => {
  const dir = game('twin-snack');
  const T = require(path.join(dir, 'engine.js')),
    maps = vm.runInNewContext(
      fs.readFileSync(path.join(dir, 'rooms.js'), 'utf8').replaceAll('\r\n', '\n') + ';TwinRooms',
    );
  const targets = vm.runInNewContext(
    fs
      .readFileSync(path.join(dir, 'game.js'), 'utf8')
      .replaceAll('\r\n', '\n')
      .match(/const targets=(\[[^;]+\])/)[1],
  );
  assert.equal(maps.length, targets.length);
  for (const [i, map] of maps.entries()) {
    const r = T.room(map),
      solver = T.solve(r);
    assert.equal(solver.distance(r.start), targets[i]);
    if (i < 36) continue;
    assert.equal(r.stars.length, i < 42 ? 1 : 2);
    const original = new Set([r.start]);
    for (const s of original) {
      assert(s.charCodeAt(0) > 0);
      for (let m = 0; m < 8; m++) {
        const u = T.step(r, s, m);
        if (!T.legal(u) || solver.distance(u) + 1 !== solver.distance(s)) continue;
        const cell = T.head(u, m >> 2);
        if (u.length === s.length || T.fruit(r, s, cell) === r.grid[cell]) original.add(u);
      }
    }
    let state = r.start;
    while (state.charCodeAt(0)) {
      const move = solver.hint(state, 0),
        next = T.step(r, state, move);
      assert.equal(solver.distance(next), solver.distance(state) - 1);
      state = next;
    }
  }
});

test('glow-ricochet · 转蟹接力十二关都要调准每只螃蟹，正确组合下可一杆全亮摘星', () => {
  const dir = game('glow-ricochet');
  const P = require(path.join(dir, 'physics.js'));
  const { GlowRelays } = vm.runInNewContext(
    'let window={};' + fs.readFileSync(path.join(dir, 'levels.js'), 'utf8').replaceAll('\r\n', '\n') + ';window',
  );
  assert.equal(GlowRelays.length, 12);
  for (const data of GlowRelays) {
    const init = P.geared(data),
      valid = [];
    for (let code = 0; code < 4 ** init.crabs.length; code++) {
      const board = P.geared(data, code);
      let count = 0,
        stars = 0;
      for (let a = -80; a <= 80; a += 0.5) {
        const z = P.trace(board, a);
        if (z.win) {
          count++;
          if (z.star) stars++;
          assert.equal(z.events.filter((e) => e.event === 'turn').length, init.crabs.length);
        }
      }
      if (count) {
        valid.push(code);
        assert(stars > 0);
      }
    }
    assert.equal(valid.length, 1);
    let result = 0;
    for (let i = 0; i < init.crabs.length; i++) {
      const turns = (valid[0] >> (2 * i)) & 3;
      assert(turns > 0);
      for (let j = 0; j < turns; j++) result = P.quarter(result, i);
    }
    assert.equal(result, valid[0]);
  }
});
