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

test('bubble-tea · 按倒入量记录奶纹，换奶、复做和损坏旧档', () => {
  const slug = 'bubble-tea';
  const s = source(slug, 'tea.js');
  const E = extract(
    clip(s, '  const clamp=', '  const grain=') + clip(s, '  const pairing=', '  function reset'),
    '{pourMilk,trail,steer,create,restore,makeRecipe}',
    {
      feed: null,
      key: 'a',
      localProgress: {
        getItem: () =>
          JSON.stringify({
            recipes: [0],
            ribbons: { 0: [[420, 3]] },
            draft: {
              phase: 1,
              id: 0,
              pour: 0.5,
              lines: [
                [21, 3],
                [42, -1],
              ],
            },
          }),
      },
    },
  );
  const a = E.create(0),
    b = E.create(0);
  for (const v of [a, b]) {
    E.steer(v, -125);
    for (let i = 0; i < (v === a ? 1 : 40); i++) E.pourMilk(v, 0.5 / (v === a ? 1 : 40));
    E.steer(v, 98);
    v.r[2] = 3;
    E.pourMilk(v, 0.51);
    assert.equal(v.lines.length, 36);
    assert.equal(v.lines.filter(([x, i]) => x === -92 && !i).length, 18);
  }
  assert.deepEqual(a.lines, b.lines);
  const next = E.create(0, -1, a.lines);
  E.pourMilk(next, 1);
  assert.deepEqual(next.lines, a.lines);
  const old = E.restore();
  assert.equal(old.lines.length, 18);
  assert.equal(old.lines[0][1], 3);
  assert.equal(old.lines[1][0], -15);
  assert(!E.makeRecipe(0).lines.length);
});

test('pup-spa · 梳毛有方向和死区，向下能抹平', () => {
  const slug = 'pup-spa';
  const s = source(slug, 'spa.js'),
    fringe = extract(clip(s, 'function fringe', 'function start'), 'fringe');
  assert.deepEqual(
    [
      [1, 5],
      [25, -25],
      [-28, 2],
      [4, -28],
      [40, -31],
      [-17, 28],
    ].map((d) => fringe(...d)),
    [null, null, 1, 2, 3, 0],
  );
});

test('sugar-slices · 十二刀守恒，所有可达余量都能跟星星完成', () => {
  const slug = 'sugar-slices';
  const m = source(slug, 'play.js'),
    { used, choices, order, readWidths } = extract(
      clip(m, 'const used=', 'const index=window.'),
      '{used,choices,order,readWidths}',
      { N: 12, random: (i) => i / 1234 },
    );
  let next = [[]];
  for (let i = 0; i < 12; i++) {
    const states = new Map();
    for (const a of next) {
      const legal = choices(a);
      assert(legal.includes(order(9, a)));
      for (const w of legal) {
        const b = [...a, w];
        states.set(used(b), b);
      }
    }
    next = Array.from(states.values());
  }
  assert.equal(next.length, 1);
  assert.equal(used(next[0]), 552);
  assert.equal(used(readWidths([1, 1, 1, 1, 1, 1, 1, 1], 12)), 552);
  assert.deepEqual(Array.from(readWidths(null, 3)), [0, 0, 0]);
});

test('slime-lab · 拉伸朝向、长短与环形邻接', () => {
  const slug = 'slime-lab';
  const s = source(slug, 'slime.js'),
    b = Array(8).fill([0, 0, 12]),
    fx = {};
  const stretch = extract(clip(s, 'function stretch', 'function inflate'), 'stretch', {
    PI: Math.PI,
    hypot: Math.hypot,
  });
  assert.deepEqual(
    [
      [150, 0],
      [-100, 0],
      [0, -162],
      [0, 91],
    ].map((d) => stretch(...d).head),
    [4, 0, 2, 6],
  );
  for (const [reach, n] of [
    [120, 1],
    [150, 2],
  ]) {
    const chain = stretch(-reach, 0);
    const inflate = extract(clip(s, 'function inflate', 'function popAlong'), 'inflate', {
      coords: b,
      fx,
      popped: [],
      recipe: { chain },
      refresh() {},
    });
    inflate();
    assert.deepEqual(Array.from(fx.bubbles[0].links), [1, 7].slice(0, n));
  }
});

test('slipstream-sprint · 跟车换道后把握冲刺时机，旧录像保留原速度', () => {
  const slug = 'slipstream-sprint',
    dir = game(slug);
  const R = require(path.join(dir, 'race.js'));
  const ride = (delay, classic = false) => {
    const s = R.init(0),
      p = s.bikes[0];
    s.classic = classic;
    R.steer(s, -1);
    let launched = false;
    for (let i = 0; i < 1600 && !p.done; i++) {
      if (i === 708) {
        assert.equal(s.reserve, 1);
        R.steer(s, 1);
      }
      if (i === 708 + delay) {
        R.press(s, true);
        launched = s.surge > 0;
      }
      R.step(s);
    }
    assert(p.done > 0);
    return { launched, time: p.done, place: R.rank(s) };
  };
  const kick = ride(48),
    classic = ride(48, true);
  assert(kick.launched && !classic.launched);
  assert(kick.time < classic.time);
  assert.equal(kick.place, 1);
  assert(!ride(1).launched);
  assert(!ride(160).launched);
  const s = R.init(0);
  for (let i = 0; i < 300; i++) R.step(s);
  assert.equal(s.reserve, 0);
});

test('umbrella-hitch · 缓行只调本伞，收伞预警和换乘仍按实时时间', () => {
  const slug = 'umbrella-hitch';
  const w = {};
  vm.runInNewContext(source(slug, 'streets.js'), { window: w });
  const { pace, position, levels, joined } = w.UmbrellaStreet;
  assert.equal(pace({ warning: 0 }, true, true), 0.24);
  assert.equal(pace({ warning: 0.1 }, true, true), 1);
  assert.equal(pace({}, false), 1);
  assert(tempo(0) === false && tempo(2.5));
  function tempo(t) {
    const [a, b, c] = levels[0].streets[0].cars;
    return joined(position(b, t), position(c, t));
  }
  for (const l of levels)
    for (const s of l.streets)
      for (const car of s.cars)
        if (car.fold) {
          for (let t = 0; t < car.seconds * 2; t += 0.07) {
            const p = position(car, t);
            if (p.warning) assert.equal(pace(p, false, true), 1);
          }
        }
});

test('green-wave · 拖灯试排遵守原步数，联动与返程二十四关仍可解', () => {
  const slug = 'green-wave';
  const s = source(slug),
    wrap = extract(clip(s, 'function wrapBeats', 'function finishDrag'), 'wrapBeats'),
    w = {};
  vm.runInNewContext(source(slug, 'traffic.js'), { window: w });
  const { street, puzzles } = w.GreenWave;
  for (const row of puzzles) {
    const l = street(row);
    let state = l.initial;
    for (let j = 0; j < l.shifts.length; j++)
      for (let d = -l.cycle; d <= l.cycle; d++) {
        const k = wrap(d * 35, 35, l.cycle);
        assert.equal(k, (d + l.cycle) % l.cycle);
        let a = state;
        for (let i = 0; i < k; i++) a = l.move(a, j);
        assert.deepEqual(a, l.move(state, j, k));
      }
    for (let i = 0; i < l.par; i++) state = l.move(state, l.hint(state));
    assert.equal(l.inspect(state).waits.length, 0);
  }
});

test('switchback-train · 往返九十六条最短路线可分段绘制，换头停笔和回退', () => {
  const slug = 'switchback-train';
  const ctx = { window: {} };
  vm.runInNewContext(source(slug, 'routes.js') + '\n' + source(slug, 'rail.js'), ctx);
  const R = ctx.SwitchRail;
  assert.equal(ctx.window.TrainRoutes.length, 96);
  for (const row of ctx.window.TrainRoutes) {
    const b = R.read(row);
    let s = b.start;
    const answer = R.route(b, s, b.par);
    assert.equal(answer.length, b.par);
    let r = R.drawRoute(b, s, b.limit);
    for (const digit of answer) {
      const n = b.exits[R.at(s.body)][+digit];
      const next = R.step(b, s, +digit);
      r.trace(n);
      assert.deepEqual(r.states.at(-1), next);
      if (next.left !== s.left) {
        const len = r.line.length;
        r.trace(n + b.w);
        assert(r.line.length <= len);
        r = R.drawRoute(b, next, b.limit);
      }
      s = next;
    }
    assert(R.won(b, s));
  }
});

test('fuse-kick · 踢后闪避逐回合结算，连锁、薄冰与墙体共用原规则', () => {
  const slug = 'fuse-kick',
    dir = game(slug);
  const w = {};
  for (const f of ['engine.js', 'levels.js']) vm.runInNewContext(source(slug, f), { window: w });
  const F = w.Fuse;
  let kicks = 0;
  for (const [board, par] of F.levels) {
    let s = F.read(board);
    const sol = F.solve(s);
    assert.equal(sol.cost, par);
    for (const k of sol.route) {
      const d = F.dirs.indexOf(k),
        a = F.step(s, d);
      for (const option of F.escapes(s, d)) {
        const b = F.step(a.next, option.dir);
        assert(a.move.ball && !b.move.ball);
        assert.notEqual(b.next.status, 'caught');
        assert.equal(b.next.hero, option.to);
        kicks++;
      }
      s = a.next;
    }
    assert.equal(s.status, 'win');
  }
  assert(kicks >= 20);
});

test('woodlock-zoo · 让位路径不动被卡件，两个方向都能解除阻挡', () => {
  const slug = 'woodlock-zoo',
    dir = game(slug);
  const { levels, routes, slide, loosen } = require(path.join(dir, 'locks.js'));
  let tested = 0;
  for (const level of levels)
    for (const start of [level.start, level.goal]) {
      for (const i of level.rails)
        for (const to of [0, 1, 2]) {
          if (!slide(level, start, i, to).hit) continue;
          let q = start,
            plan = loosen(level, q, i, to);
          if (!plan.options.length) continue;
          const visited = new Set();
          while (!plan.ready) {
            assert(!visited.has(q));
            visited.add(q);
            for (const o of plan.options) {
              assert.notEqual(o.i, i);
              assert.equal(slide(level, q, o.i, o.to).pos, o.to);
            }
            const p = plan.options[0];
            q = slide(level, q, p.i, p.to).s;
            plan = loosen(level, q, i, to);
          }
          assert.equal(q[i], start[i]);
          assert.equal(slide(level, q, i, to).pos, to);
          tested++;
        }
    }
  assert(tested > 10);
});
