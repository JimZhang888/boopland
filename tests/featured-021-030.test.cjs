'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const vm = require('node:vm');
const game = (slug, ...names) => path.resolve(__dirname, '../games', slug, ...names);

test('tie-dye-yard · 渐细笔触在七种折法上都能还原，色滴满了整笔取消', () => {
  const dir = game('tie-dye-yard');
  const E = require(path.join(dir, 'dye.js'));
  for (let fold = 0; fold <= 6; fold++) {
    const d = { ...E.blank(), fold };
    const line = E.trail(d, { x: 0.08, y: 0.11 }, { x: 0.83, y: 0.8 }, 0.28, 2);
    assert.ok(E.valid(line) && line.drops.every((p) => E.inside(fold, p.x, p.y)));
    assert.ok(line.drops.length >= 3);
    assert.ok(line.drops[0].r > line.drops.at(-1).r);
    assert.equal(d.drops.length, 0);
    assert.deepEqual(E.render(line, 48), E.render(JSON.parse(JSON.stringify(line)), 48));
    const full = {
      ...line,
      drops: Array.from({ length: 19 }, (_, i) => ({ x: (i + 1) / 25, y: 0.05, c: 1, r: 0.28 })),
    };
    assert.equal(E.trail(full, { x: 0.3, y: 0.2 }, { x: 0.6, y: 0.4 }, 0.28, 2), null);
    assert.equal(full.drops.length, 19);
  }
  const s = E.trail(E.blank(), { x: 0.2, y: 0.2 }, { x: 0.8, y: 0.8 }, 0.28, 2, true);
  assert.equal(s.drops.length, 3);
});

test('pocket-cosmos · 星轨绘画按 2∶1、3∶2、4∶3 反向绕行，物理积分闭合且保留成长', () => {
  const dir = game('pocket-cosmos');
  const C = require(path.join(dir, 'orbit.js')).Cosmos;
  for (const laps of [1, 2, 3]) {
    const s = C.create('paint', true),
      before = C.pack(s);
    const pair = C.duet(s, laps);
    assert.deepEqual(C.pack(s), before);
    const start = pair.map((p) => [p.x, p.y]);
    s.bodies = pair;
    for (let i = 0; i < 8500 && pair[0].turns < laps; i++) C.step(s, () => {});
    assert.equal(s.bodies.length, 2);
    assert.ok(pair[0].turns >= laps);
    assert.ok(Math.abs(pair[1].turns + laps + 1) < 0.005);
    pair.forEach((b, i) => assert.ok(Math.hypot(b.x - start[i][0], b.y - start[i][1]) < 3));
    assert.ok(s.ink.length > 100);
    const alt = C.duet(s, 1);
    assert.equal(alt[0].life, pair[0].life);
    assert.equal(alt[0].turns, 0);
    assert.deepEqual(C.pack(C.restore(C.pack(s), 'paint')), C.pack(s));
  }
  assert.equal(C.duet(C.create('paint'), 2), null);
  assert.equal(C.duet({ ...C.create('paint', true), mode: 'fleet' }, 2), null);
});

test('hamster-cheeks · 四颗残局全 40 题逐题穷举 16 个方向序列，盘面初始不带连消', () => {
  const dir = game('hamster-cheeks');
  const E = Function(
    fs.readFileSync(path.join(dir, 'orchard.js'), 'utf8').replaceAll('\r\n', '\n') + ';return Orchard',
  )();
  assert.equal(E.endingCount, 40);
  for (let i = 0; i < E.endingCount; i++) {
    const start = E.ending(i);
    assert.equal(start.state.best, 0);
    assert.equal(start.result, 'play');
    const paths = Array.from({ length: 16 }, (_, n) =>
      n.toString(2).padStart(4, '0').replaceAll('0', 'L').replaceAll('1', 'R'),
    );
    const wins = paths.filter((p) => E.ending(i, p)?.result === 'clear');
    assert.ok(wins.length >= 1 && wins.length < 16);
    assert.ok(wins.every((p) => E.ending(i, p).state.best >= start.row.target));
    assert.equal(E.ending(i, wins[0] + 'L'), null);
  }
  assert.equal(E.ending(0, 'L0'), null);
});

test('ink-recoil · 洋流关必须借水流省墨，24 条最短路线逐步落点与补墨一致', () => {
  const dir = game('ink-recoil');
  const [E, levels] = Function(
    ['logic.js', 'levels.js']
      .map((f) => fs.readFileSync(path.join(dir, f), 'utf8').replaceAll('\r\n', '\n'))
      .join('\n') + ';return [InkLogic,InkCurrents]',
  )();
  assert.equal(levels.length, 24);
  for (const raw of levels) {
    const m = E.board(raw),
      path = E.solve(m, m.initial);
    assert.equal(path.length, m.par);
    let state = m.initial,
      moved = new Set();
    for (const c of path) {
      const { landing, next, eat, crossed } = E.move(m, state, +c);
      assert.notEqual(crossed, next.p);
      assert.equal(next.ink, state.ink - 1 + (eat ? 2 : 0));
      if (next.p !== landing) {
        assert.equal(next.p, m.ray[landing][m.flow[landing]][0]);
        moved.add(landing);
      }
      state = next;
    }
    assert.equal(E.result(m, state), 'win');
    assert.ok(moved.size >= 1);
    const plain = { ...m, flow: m.flow.map(() => -1) };
    assert.ok(E.solve(plain, plain.initial).length > path.length);
  }
});

test('crescent-biscuits · 收藏中的月牙能旋转重切，空洞和碎片不能当样品', () => {
  const dir = game('crescent-biscuits');
  const D = Function(
    fs.readFileSync(path.join(dir, 'dough.js'), 'utf8').replaceAll('\r\n', '\n') + ';return Dough',
  )();
  const target = D.twinTarget({ holes: [{ x: -1, y: 0 }] });
  assert.equal(target.parts, 1);
  assert.equal(D.judge({ x: 3, y: 3 }, [], [target], 0.93).hit, false);
  for (const p of [
    { x: 2, y: 3 },
    { x: 3, y: 2 },
    { x: 4, y: 3 },
    { x: 3, y: 4 },
  ]) {
    const m = D.judge({ x: 3, y: 3 }, [p], [target], 0.93);
    assert.equal(m.hit, true);
    assert.equal(m.piece.parts, 1);
  }
  assert.equal(D.twinTarget({ holes: [{ x: 0, y: 0 }] }), null);
  assert.equal(
    D.twinTarget({
      holes: [
        { x: 0, y: 0.95 },
        { x: 0, y: -0.95 },
      ],
    }),
    null,
  );
  assert.equal(D.twinTarget({ holes: [{ x: Infinity, y: 0 }] }), null);
});

test('snowball-return · 双球首接正中仅在对面生成一球有效的裂纹', () => {
  const dir = game('snowball-return');
  const w = {};
  vm.runInNewContext(fs.readFileSync(path.join(dir, 'duel.js'), 'utf8').replaceAll('\r\n', '\n'), { window: w });
  const m = w.SnowMatch;
  const toPair = (m, level) => {
    const s = m.make(level, 37);
    for (let i = 0; s.mode !== 'pair' && i < 20; i++) {
      const b = s.balls[0];
      if (!s.ready) m.tick(s, (b.open + b.end) / 2 - s.time);
      m.strike(s, s.mode === 'bare' ? s.side : 0);
      m.tick(s, s.hit.until - s.time + 0.001);
    }
    return s;
  };
  for (let i = 0; i < 12; i++)
    for (const first of [0, 1])
      for (const precision of [0.1, 0.5])
        for (const target of [0, 1]) {
          const s = toPair(m, i),
            [b, c] = s.balls;
          assert.equal(s.mode, 'pair');
          const old = s.wall.slice();
          m.tick(s, b.open + (b.end - b.open) * precision - s.time);
          assert(m.strike(s, first));
          assert(m.valid(s));
          const bonus = precision === 0.5 && target !== first;
          assert.equal(m.action(s, target), bonus ? 'crack' : 'wall');
          m.tick(s, (c.open + c.end) / 2 - s.time);
          assert(m.strike(s, target));
          m.tick(s, 0.72);
          old[first]--;
          old[target] -= bonus ? 2 : 1;
          assert.deepEqual(s.wall, old);
          assert.equal(s.score, 2);
          assert.equal(s.mode, 'rally');
          assert(m.valid(s));
        }
});

test('candle-night · 十二条风口线都要借风，最短路与原关不同', () => {
  const dir = game('candle-night');
  const w = {};
  w.window = w;
  for (const f of ['route', 'levels'])
    vm.runInNewContext(fs.readFileSync(path.join(dir, f + '.js'), 'utf8').replaceAll('\r\n', '\n'), w);
  const { CandleRoute: m, CandleLevels } = w;
  function solve(b, skip = -1) {
    const seen = new Set(),
      q = [{ s: b.initial, path: [] }];
    for (const { s, path } of q)
      for (let i = 0; i < 4; i++) {
        const n = m.step(b, s, i);
        if (!n?.h || n.pos === skip || seen.has(m.key(n))) continue;
        seen.add(m.key(n));
        const moves = path.concat(n.pos);
        if (n.lit === b.all) return moves;
        q.push({ s: n, path: moves });
      }
    return [];
  }
  assert.equal(w.CandleWinds.length, 12);
  for (const def of w.CandleWinds) {
    const original = CandleLevels[def[0] - 1],
      b = m.board(original, def),
      best = solve(b);
    assert.equal(best.length, b.par);
    assert.notEqual(b.par, original[2]);
    for (const p of def[1]) {
      assert(best.includes(p));
      assert.notEqual(solve(b, p).length, b.par);
    }
    const history = [b.initial];
    for (let k = 0; k < b.par; k++) {
      const h = m.hint(b, history);
      assert.equal(h.back, 0);
      const last = history.at(-1),
        n = m.step(b, last, h.dir);
      if (b.tiles[n.pos].gust) assert.equal(last.h - n.h, 2);
      history.push(n);
    }
    assert.equal(history.at(-1).lit, b.all);
  }
});

test('sandwich-flip · 十二份平铲订单，普通翻面全部无解', () => {
  const dir = game('sandwich-flip');
  const w = {};
  for (const f of ['core', 'orders'])
    vm.runInNewContext(fs.readFileSync(path.join(dir, f + '.js'), 'utf8').replaceAll('\r\n', '\n'), { window: w });
  const { FlipKitchen: m, SandwichOrders } = w;
  assert.equal(w.SandwichSlide.length, 12);
  for (const [i, g, flat] of w.SandwichSlide) {
    const [width, layout] = SandwichOrders[i - 1],
      b = [...layout].map((c) => (c === '.' ? '' : c)),
      e = m.neighbors(b.length, width, flat);
    assert.equal(m.solver(g, m.neighbors(b.length, width)).search(b), null);
    const route = m.solver(g, e).search(b);
    assert(route);
    let moved = false,
      s = b;
    for (const [a, d] of route) {
      const q = m.flip(s, e, a, d);
      if (a === flat) {
        assert(s[a].length > 1);
        assert.equal(q[d], s[d] + s[a]);
        moved = true;
      }
      s = q;
    }
    assert(moved && s.includes(g));
  }
});

test('rooftop-paws · 双层瓦十二局各有唯一必胜起手，改回单层后这手均输', () => {
  const dir = game('rooftop-paws');
  const {
    Roof: m,
    Endgames,
    DoubleTiles,
  } = Function(
    ['engine', 'puzzles']
      .map((f) => fs.readFileSync(path.join(dir, f + '.js'), 'utf8').replaceAll('\r\n', '\n'))
      .join('\n') + ';return {Roof,Endgames,DoubleTiles}',
  )();
  assert.equal(DoubleTiles.length, 12);
  for (const def of DoubleTiles) {
    let s = m.make(...def),
      once = m.make(...def.slice(0, 4));
    const wins = m.solve(s).filter((x) => x.score > 0);
    assert.equal(wins.length, 1);
    const original = m.solve(once);
    assert(original.some((x) => x.score > 0));
    assert(original.find((x) => x.to === wins[0].to).score < 0);
    let used = false,
      ply = 0;
    while (m.moves(s).length) {
      const to = m.choose(s, 3),
        f = m.forecast(s, to),
        route = m.path(s, to);
      for (const i of route) {
        assert.equal(f.next.tiles[i], s.tiles[i] - 1);
        if (s.tiles[i] === 2) {
          used = true;
          assert(!f.fallen.includes(i));
        }
      }
      assert.equal(s.count - f.next.count, f.fallen.length);
      s = f.next;
      ply++;
    }
    assert(used);
    assert.equal(s.turn, 1);
    assert.equal(100 - wins[0].score, ply);
  }
});

test('shutter-bridge · 精准撤下一张，不改变其他底片或原有奖章条件', () => {
  const dir = game('shutter-bridge');
  const { ShutterRiver: m } = Function(
    fs.readFileSync(path.join(dir, 'river.js'), 'utf8').replaceAll('\r\n', '\n') + ';return {ShutterRiver}',
  )();
  const levels = [
    ...m.decks.flatMap((_, i) => [0, 1, 2, 3].map((v) => m.challenge(i, v))),
    ...m.variants.map((seeds, i) => m.build(i, seeds[0])),
  ];
  for (const l of levels) {
    const shots = m.suggestion(l, [], l.film),
      round = { won: false, shots, undos: 0 };
    assert(shots.length > 0);
    for (let i = 0; i < shots.length; i++) {
      const next = m.retake(round, i);
      assert.equal(next.time, shots[i]);
      assert.equal(next.undos, 1);
      assert(next.paused);
      assert.deepEqual(
        next.shots,
        shots.filter((v, j) => j !== i),
      );
      const points = [...next.shots, next.time].flatMap((time, k) => m.snap(l, time, k));
      assert(m.route(l, points).win);
    }
    assert.equal(round.undos, 0);
    assert.equal(m.retake(round, -1), null);
    assert.equal(m.retake({ ...round, won: true }, 0), null);
  }
});
