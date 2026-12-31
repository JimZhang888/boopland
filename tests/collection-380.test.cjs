'use strict';
const { test } = require('node:test'),
  assert = require('node:assert/strict'),
  fs = require('node:fs'),
  vm = require('node:vm'),
  path = require('node:path');
const root = path.join(__dirname, '..'),
  slugs = [
    'pencil-rally',
    'mimic-feast',
    'demon-deal',
    'echo-avenue',
    'shell-survey',
    'chain-street',
    'floe-slice',
    'bunny-rodeo',
    'paw-auction',
    'twin-blocks',
  ],
  titles = [
    '铅笔拉力赛',
    '吃谁变谁',
    '和魔王分牌',
    '满街都是我',
    '潮滩探宝队',
    '生意一条街',
    '冰上分家',
    '斗牛小兔',
    '猫爪竞拍会',
    '积木两面画',
  ];
const range = (n) => Array.from({ length: n }, (_, i) => i),
  R = (i) => require('../games/' + slugs[i] + '/rules.js');
test('噗通380 · 入口、加载、本地资源、独立词典和14 语卡片', () => {
  let window = {};
  vm.runInNewContext(fs.readFileSync(path.join(root, 'gamelist.js'), 'utf8'), { window });
  let games = Array.from(window.GAME_LIST.filter((g) => g.searchAliases?.includes('噗通380')));
  assert.deepEqual(
    games.map((g) => g.title),
    titles,
  );
  games.forEach((g, i) => {
    assert.equal(g.path, './games/' + slugs[i] + '/index.html');
    assert(fs.existsSync(path.resolve(root, g.cover)));
    assert.equal(window.GAME_LIST.filter((v) => g.path === v.path).length, 1);
    let html = fs.readFileSync(path.resolve(root, g.path), 'utf8');
    assert(html.includes('data-random-start'));
    let scripts = [...html.matchAll(/<script[^>]+src="([^"]+)"/g)];
    assert.equal(Number(html.match(/data-scripts="(\d+)"/)[1]), scripts.length - 2);
    for (let [, src] of scripts)
      assert(fs.existsSync(path.resolve(root, path.dirname(g.path), src.split('?')[0])));
    let words;
    vm.runInNewContext(fs.readFileSync(path.resolve(root, path.dirname(g.path), 'translations.js'), 'utf8'), {
      Folio: { register: (v) => (words = v) },
    });
    for (let v of Object.values(words)) {
      assert.equal(v.length, 14);
      assert(v.every((s) => s.trim()));
    }
    assert.equal(words.title[0], g.title);
    assert.equal(Object.keys(g.locales).length, 13);
  });
});

test('铅笔拉力赛 · 每步速度、木栏交点、跨线冲刺', () => {
  let races = R(0),
    par = [];
  for (let l of races.levels) {
    let a = races.start(l),
      path = races.solve(l);
    par.push(path.length);
    for (let b of path) {
      let [x, y, u, v] = b;
      assert(Math.abs(u - a[2]) <= 1 && Math.abs(v - a[3]) <= 1 && u >= 0);
      for (let [p, lo, hi] of l.slice(3))
        if (p > a[0] && p < x) {
          let Y = a[1] + ((y - a[1]) * (p - a[0])) / (x - a[0]);
          assert(Y > lo && Y < hi);
        }
      a = b;
    }
    assert(a[0] === 11 && a[1] >= l[1] && a[1] <= l[2]);
  }
  assert(!races.moves([0, 0, 8, [1.5, 1.5, 9]], [0, 0, 3, 3]).some((x) => x[4] === 4));
  assert(races.moves([0, 1, 1], [10, 0, 3, 3]).some((x) => x[4] === 4));
});

test('吃谁变谁 · 合法吃法与错误分岔', () => {
  let M = R(1),
    branches = [];
  for (let level of M.levels) {
    let s = level,
      fail = 0;
    for (let p of M.solve(s)) {
      let moves = M.moves(s);
      assert(moves.includes(p));
      fail += moves.filter((k) => !M.solve(M.eat(s, k))).length;
      s = M.eat(s, p);
    }
    assert.deepEqual(s.board, {});
    assert(fail);
    branches.push(fail);
  }
  assert.deepEqual(M.moves({ pos: 0, type: 2, board: { 1: 0, 2: 2 } }), [2]);
  assert.deepEqual(M.moves({ pos: 0, type: 0, board: { 1: 0, 2: 2 } }), [1]);
});

test('和魔王分牌 · 同副牌换边、唯一首手和反伤', () => {
  let d = R(2),
    firsts = d.levels.map((l) => {
      let p = d.paths(d.start(l));
      let opts = new Set(p.map((a) => a[0]));
      assert.equal(opts.size, 1);
      return p[0][0];
    });
  for (let i = 0; i < firsts.length; i += 2) {
    assert.notEqual(firsts[i], firsts[i + 1]);
    assert.deepEqual(d.levels[i].slice(0, 2), d.levels[i + 1].slice(0, 2));
  }
  assert.deepEqual(d.play(d.start([[12, 2], [4, 1, 2], '0']), 0).hp, [7, 2]);
  assert.deepEqual(d.play({ ...d.start([[7, 10], [1, 2, 4], '0']), boost: [true, false] }, 0).hp, [5, 10]);
  assert.equal(d.outcome(d.play(d.start([[2, 3], [0, 1, 2], '0']), 0)), -1);
});

test('满街都是我 · 相对运动与可行路线', () => {
  let C = R(3);
  assert.equal(C.contact([40, 0], [-40, 0], 36), 0.05);
  assert.equal(C.contact([40, 36], [-40, 36], 36), 0.5);
  assert.equal(C.contact([40, 37], [-40, 37], 36), Infinity);
  for (let l of C.levels) {
    assert(!C.crash(l, l.via));
    assert(C.length(l, l.via) <= l.target);
    let v = [];
    for (let i of range(l.lines.length)) {
      v.push([0, 0]);
      v[i] = C.suggest(l, v, i);
      assert(v[i], i);
      assert(!C.crash(l, v));
    }
  }
});

test('潮滩探宝队 · 全布局、公开证据决策树与针数', () => {
  let S = R(4),
    count = 0;
  function solvePublic(l, choices, probes = [], found = []) {
    assert(probes.length <= l.limit);
    if (found.length === l.shells.length) {
      assert.equal(choices.length, 1);
      count++;
      return;
    }
    let p = S.advise({ w: l.w, h: l.h, rocks: l.rocks }, choices, probes, found),
      take = S.fixed(choices).includes(p),
      groups = new Map();
    let marks = take ? probes : probes.concat(p);
    if (!take) assert(!probes.includes(p) && !l.rocks.includes(p) && !found.includes(p));
    for (let row of choices) {
      let rem = take ? row.filter((i) => i !== p) : row;
      let key = marks.map((j) => S.read(l.w, rem, j)).join();
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(rem);
    }
    for (let rows of groups.values()) solvePublic(l, rows, marks, take ? found.concat(p) : found);
  }
  for (let l of S.levels) {
    let rows = S.layouts(l),
      k = count;
    solvePublic(l, rows);
    assert.equal(count - k, rows.length);
    let history = [];
    for (let j = 0; j < 20; j++) {
      let s = S.replay(l, history);
      if (s.found.length === l.shells.length) break;
      let p = S.advise(l, s.choices, s.probes, s.found);
      history.push(p);
      assert(history.length <= l.limit + l.shells.length);
    }
  }

  assert.equal(count, 21930);
});

test('生意一条街 · 全排列最高收益与每笔需求', () => {
  let T = R(5),
    routes = new Set();
  for (let l of T.levels) {
    let { high, routes: a } = T.best(l);
    assert.equal(high, l.target);
    assert.equal(a.length, 1);
    assert(!routes.has(a[0].join()));
    routes.add(a[0].join());
    for (let r of T.sale(l, a[0]).rows) {
      assert.equal(
        r.cash,
        r.steps.reduce((n, q) => n + q.price, 0),
      );
      for (let q of r.steps) assert.equal(q.price > 0, q.before === q.wants);
    }
  }
});

test('冰上分家 · 逐刀证明、面积守恒及新边反弹', () => {
  const I = R(6),
    ice = [
      [
        [2, [131.65, 390.9194], [338.3824, 466.1638]],
        [3, [374.8418, 43.6055], [516.2551, 212.1352]],
      ],
      [
        [2, [269.7372, 417.5833], [460.2628, 307.5833]],
        [3, [145.0285, 263.5583], [286.4417, 95.0285]],
      ],
      [
        [2, [428.6199, 115.6239], [466.8225, 332.2816]],
        [3, [220.5752, 146.5993], [427.3076, 221.8437]],
      ],
      [
        [2, [102.63, 295.2228], [177.8745, 88.4904]],
        [3, [369.5314, 126.0428], [407.734, 342.7005]],
      ],
      [[2, [190.9911, 302.1255], [332.4044, 133.5957]]],
      [[2, [201.6987, 320.2628], [311.6987, 129.7372]]],
      [
        [2, [157.8842, 248.2374], [326.414, 389.6506]],
        [4, [157.8842, 251.7626], [326.414, 110.3494]],
      ],
      [
        [2, [450, 360], [450, 140]],
        [5, [165.6239, 378.6199], [382.2816, 416.8225]],
        [6, [260.7302, 374.3297], [429.26, 232.9165]],
      ],
      [
        [10, [260.7302, 374.3297], [429.26, 232.9165]],
        [11, [109.7372, 140.4552], [300.2628, 30.4552]],
      ],
      [
        [2, [97.7757, 239.7372], [207.7757, 430.2628]],
        [3, [209.7372, 186.3397], [400.2628, 296.3397]],
      ],
      [
        [2, [176.0428, 319.5314], [392.7005, 357.734]],
        [3, [235.0187, 343.688], [403.5485, 202.2747]],
      ],
      [
        [4, [189.7372, 279.0192], [380.2628, 169.0192]],
        [7, [359.5209, 56.4612], [500.9342, 224.991]],
      ],
      [
        [2, [234.187, 343.1056], [309.4314, 136.3732]],
        [3, [190, 80], [410, 80]],
      ],
      [
        [2, [169.7372, 255.6218], [360.2628, 365.6218]],
        [8, [322.9423, 109.7372], [432.9423, 300.2628]],
      ],
      [
        [2, [344.2, 69.317], [485.6133, 237.8467]],
        [5, [167.0577, 199.7372], [277.0577, 390.2628]],
        [10, [149.7372, 209.7372], [340.2628, 99.7372]],
      ],
      [
        [2, [197, 377], [460, 281]],
        [5, [98, 357], [147, 81]],
        [8, [492, 390], [492, 110]],
      ],
      [
        [8, [119, 337], [382, 433]],
        [11, [177, 143], [452, 192]],
      ],
      [
        [2, [406, 89], [454, 365]],
        [7, [139, 356], [415, 404]],
        [10, [64, 275], [204, 33]],
      ],
      [
        [2, [365, 423], [461, 159]],
        [5, [189, 72], [465, 121]],
        [28, [132, 390], [132, 110]],
      ],
      [
        [7, [113, 294], [355, 434]],
        [10, [275, 486], [517, 346]],
      ],
      [
        [4, [107, 195], [349, 55]],
        [14, [118, 280], [298, 66]],
        [31, [355, 57], [495, 299]],
      ],
    ];
  let maxError = 0;
  I.levels.forEach((l, k) => {
    let s = I.start(l),
      prev = 0;
    for (let [ticks, a, b] of ice[k]) {
      for (let j = 0; j < (ticks - prev) * 60; j++) I.tick(s, 1 / 120);
      prev = ticks;
      let cut = I.cut(s, a, b);
      assert(cut.state);
      assert(Math.abs(I.area(cut.state.ice) + I.area(cut.piece) - I.area(s.ice)) < 1e-5);
      s = cut.state;
      let trial = structuredClone(s);
      for (let j = 0; j < 1800; j++) {
        I.tick(trial, 1 / 120);
        for (let p of trial.animals)
          for (let i = 0; i < s.ice.length; i++)
            maxError = Math.max(maxError, I.radius - I.side(s.ice[i], s.ice[(i + 1) % s.ice.length], p));
      }
    }
    assert(s.animals.every((p) => p[4]) && s.left >= 0);
  });

  assert(maxError < 0.005);
});

test('斗牛小兔 · 连续扫铃、失败回滚与停点', () => {
  const B = R(7),
    bull = [
      [
        [480, 141],
        [210, 423],
      ],
      [
        [480, 141],
        [210, 423],
      ],
      [
        [293, 351],
        [378, 158],
      ],
      [
        [361, 175],
        [91, 325],
      ],
      [
        [242, 234],
        [426, 308],
      ],
      [
        [399, 327],
        [274, 178],
        [87, 329],
      ],
      [
        [141, 162],
        [388, 409],
        [130, 134],
      ],
      [
        [359, 400],
        [269, 153],
        [436, 91],
      ],
      [
        [391, 374],
        [160, 172],
        [444, 231],
      ],
      [
        [195, 385],
        [510, 107],
        [305, 226],
      ],
      [
        [208, 238],
        [311, 94],
        [125, 375],
      ],
      [
        [462, 147],
        [478, 408],
        [114, 327],
        [265, 156],
      ],
      [
        [385, 398],
        [471, 123],
        [95, 225],
        [396, 214],
      ],
      [
        [126, 407],
        [168, 133],
        [413, 325],
        [468, 155],
      ],
      [
        [303, 279],
        [273, 362],
        [216, 116],
        [155, 312],
      ],
      [
        [389, 331],
        [312, 289],
        [448, 112],
        [97, 205],
      ],
    ];
  B.levels.forEach((l, i) => {
    let s = l;
    for (let p of bull[i]) {
      if (!s.bells.length) break;
      let shot = B.aim(s.origin, p);
      assert(shot.distance > 170);
      assert.deepEqual(B.result(s, shot, false).bells, s.bells);
      assert(B.result(s, shot, false).hearts === s.hearts - 1);
      s = B.result(s, shot, true);
    }
    assert(!s.bells.length && s.left >= 0);
  });
  assert.equal(B.phase(230, 0), 'wait');
  assert.equal(B.phase(230, 97), 'now');
  assert.equal(B.phase(230, 188), 'late');
});

test('猫爪竞拍会 · 事先出牌、奖池守恒和末轮平分', () => {
  let seed = 380;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  let A = R(8),
    ties = 0;
  for (let l of A.levels)
    for (let trial = 0; trial < 500; trial++) {
      let s = A.start(l, false, random);
      while (s.a.length) {
        assert(s.range.includes(s.bid) && s.b.includes(s.bid));
        let a = s.a[trial % s.a.length],
          b = s.bid;
        if (s.b.length === 1 && a === b) ties++;
        let r = A.reveal(s, a, 999, random);
        assert.equal(r.log.at(-1)[1], b);
        s = r;
      }
      assert.equal(s.score[0] + s.score[1], (l[0] * (l[0] + 1)) / 2);
    }
  let s = A.start([5, 0], true);
  for (let i = 1; i <= 5; i++) s = A.reveal(s, i, i);
  assert.deepEqual(s.score, [7.5, 7.5]);

  assert(ties > 0);
});

test('积木两面画 · 以独立位掩码规划复核最少用料', () => {
  const K = R(9);
  for (let l of K.levels) {
    let { best, answer } = K.solve(l);
    assert(best <= l.limit && K.measure(l, answer).match);
    assert(l.block.every((i) => !answer[i]));
    // Independent dynamic program over covered row + column masks.
    let n = l.f.length,
      dp = new Map([[0, 0]]);
    for (let i = 0; i < n * n; i++) {
      if (l.block.includes(i)) continue;
      let a = i % n,
        b = Math.floor(i / n),
        v = Math.min(l.f[a], l.s[b]),
        m = (l.f[a] === v ? 1 << a : 0) | (l.s[b] === v ? 1 << (b + n) : 0);
      for (let [k, t] of [...dp]) dp.set(k | m, Math.min(dp.get(k | m) ?? Infinity, t + v));
    }
    assert.equal(dp.get(2 ** (2 * n) - 1), best);
  }
});

test('拉力赛 · 预测只显示最早接触，不检查冲线后的路段', () => {
  const g = R(0);
  assert.deepEqual(g.trace([0, 0, 8, [2.5, 3, 9], [1.5, 3, 9]], [0, 0, 4, 1], 4).hit, [1.5, 0.375]);
  assert.deepEqual(g.trace([0, 0, 8, [2.5, 3, 9]], [0, 1, 4, -2], 4).hit, [2, 0]);
  assert.deepEqual(g.trace([0, 0, 5], [10, 5, 4, 4], 4).hit, [11, 6]);
  assert.deepEqual(g.trace([0, 8, 8], [10, 7, 4, 4], 4).move, [11, 8, 4, 4, 4]);
});

test('吃谁变谁 · 红旗配对局只换终点就必须换首手', () => {
  const g = R(1),
    levels = g.levels.filter((l) => l.goal != null);
  assert.equal(levels.length, 8);
  const openers = levels.map((l) => {
    const a = g.moves(l).filter((k) => g.solve(g.eat(l, k)));
    assert.equal(a.length, 1);
    const route = g.solve(l);
    assert.equal(route.at(-1), l.goal);
    let s = l;
    for (let k of route) {
      assert.equal(g.moves(s).includes(l.goal), Object.keys(s.board).length === 1);
      s = g.eat(s, k);
    }
    return a[0];
  });
  for (let i = 0; i < levels.length; i += 2) {
    assert.deepEqual({ ...levels[i], goal: undefined }, { ...levels[i + 1], goal: undefined });
    assert.notEqual(openers[i], openers[i + 1]);
  }
});

test('魔王换边 · 剑只改变当轮，预览与判定一致', () => {
  let g = R(2),
    ls = g.levels.filter((l) => l[3]);
  assert.equal(ls.length, 8);
  function visit(s) {
    if (g.outcome(s)) return;
    for (let i = 0; i < 3; i++) {
      const side = +s.pattern[s.round % s.pattern.length],
        other = [0, 1, 2].filter((j) => i !== j);
      const j = other[s.deck[i] < 2 ? 1 - side : side],
        play = g.play(s, i);
      assert.equal(g.preview(s, i).j, j);
      assert.deepEqual(play.last.cards, [s.deck[i], s.deck[j]]);
      assert.equal(play.deck[0], s.deck[3 - i - j]);
      assert.equal(play.pattern, s.pattern);
      visit(play);
    }
  }
  ls.forEach((l) => visit(g.start(l)));
});

test('探宝推演 · 逐格分布与全布局直算一致，输入不含隐藏答案', () => {
  const g = R(4);
  for (const l of g.levels) {
    const choices = g.layouts(l);
    for (let p = 0; p < l.w * l.h; p++) {
      if (l.rocks.includes(p)) continue;
      let bins = g.distribution(l.w, choices, p),
        freq = Array(bins.length).fill(0);
      for (let row of choices) {
        let d = Math.min(
          ...row.map(
            (k) => Math.abs((k % l.w) - (p % l.w)) + Math.abs(Math.floor(k / l.w) - Math.floor(p / l.w)),
          ),
        );
        freq[d]++;
      }
      assert.deepEqual(bins, freq);
      assert.equal(
        bins.reduce((a, b) => a + b),
        choices.length,
      );
    }
  }
});

test('生意一条街 · 广度优先搜索复核最少换店', () => {
  let g = R(5);
  for (let l of g.levels) {
    let queue = [[l.order, 0]],
      seen = new Set(),
      min = Infinity;
    for (let [order, depth] of queue) {
      if (seen.has(order.join())) continue;
      seen.add(order.join());
      if (g.sale(l, order).total >= l.target) {
        min = depth;
        break;
      }
      order.forEach((v, i) => {
        for (let j = i + 1; j < order.length; j++) {
          const next = order.slice();
          [next[i], next[j]] = [next[j], v];
          queue.push([next, depth + 1]);
        }
      });
    }
    assert.equal(min, g.best(l).min);
  }
});

test('冰上分家 · 相切和切走救生圈都无效，换向后结果相同', () => {
  const g = R(6);
  const s = g.start({
    poly: [
      [0, 0],
      [600, 0],
      [600, 400],
      [0, 400],
    ],
    animals: [
      [100, 100, 0, 0, 1],
      [500, 100, 0, 0, 0],
    ],
    rings: [[300, 200]],
    cuts: 1,
  });
  for (let x of [220, 300, 300 + g.ringRadius, 320])
    for (let y of [0, 400]) {
      const c = g.cut(s, [x, y], [x, 400 - y]);
      if (x <= 300 + g.ringRadius) assert.equal(c.error, 'ring');
      else assert.deepEqual(c.state.rings, s.rings);
      assert.equal(s.left, 1);
    }
});

test('斗牛小兔 · 变速穿越两个边界，30 到 144 帧与单步推进一致', () => {
  const g = R(7);
  for (let [i, l] of g.levels.entries()) {
    let last = 0;
    for (let fps of [30, 60, 90, 144]) {
      let v = 0,
        green = 0;
      for (let k = 0; k < 3 * fps; k++) {
        v = g.advance(420, v, l.speed, i, 1 / fps);
        if (g.phase(420, v) === 'now') green++;
      }
      assert(Math.abs(v - g.advance(420, 0, l.speed, i, 3)) < 1e-7);
      assert(green / fps > 0.28 && green / fps < 0.7);
      if (last) assert(Math.abs(last - v) < 1e-7);
      last = v;
    }
  }
});

test('竞拍读牌 · 未亮的牌不参与决策，末回合平分滚存池', () => {
  const g = R(8),
    rng = () => 0.62;
  let s = g.start([9, 3], false, rng);
  for (let j = 0; j < 8; j++) {
    const sample = g.commit({ ...s, sel: 1, secret: 9 }, rng);
    assert.equal(g.commit({ ...s, sel: 7, secret: 2 }, rng).bid, sample.bid);
    s = g.reveal(s, s.a[0], 0, rng);
    assert.equal(s.log.at(-1)[1], sample.bid);
  }
  let two = g.start([9, 3], true, rng);
  for (let v = 1; v <= 9; v++) two = g.reveal(two, v, v, rng);
  assert.deepEqual(two.score, [22.5, 22.5]);
});

test('噗通380 · 四维评分、同分次序、页码和大厅版本一致', () => {
  const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
  const window = {};
  const source = read('gamelist.js');
  vm.runInNewContext(source, { window });
  const games = Array.from(window.GAME_LIST);
  const rows = read('docs/game-ratings.md')
    .split(/\r?\n/)
    .filter((s) => /^\| \d+ \| \d+ \| \[/.test(s))
    .map((s) => s.split('|').map((x) => x.trim()));
  const ranked = games
    .filter((g) => !g.lobbyRank && g.lobbyPlacement !== 'last')
    .sort((a, b) => (b.compositeScore ?? -1) - (a.compositeScore ?? -1));
  let min = 0;
  for (const g of games
    .filter((g) => g.lobbyRank && g.lobbyPlacement !== 'last')
    .sort((a, b) => a.lobbyRank - b.lobbyRank)) {
    const i = Math.max(min, Math.min(g.lobbyRank - 1, ranked.length));
    ranked.splice(i, 0, g);
    min = i + 1;
  }
  ranked.push(...games.filter((g) => g.lobbyPlacement === 'last'));
  assert.equal(rows.length, ranked.length);
  for (const [i, g] of ranked.entries()) {
    const row = rows[i];
    assert.equal(Number(row[1]), i + 1);
    assert.equal(Number(row[2]), Math.ceil((i + 1) / 12));
    assert.ok(row[3].includes('](' + '.' + g.path + ')'), g.title);
    if (!g.searchAliases?.includes('噗通380')) continue;
    assert(!g.lobbyRank && !g.lobbyPlacement);
    const [score, base, minus, plus, recommendation, a, b, c, d] = row.slice(4, 13).map(Number);
    assert.deepEqual([minus, plus, recommendation], [0, 0, 0]);
    assert([a, b, c, d].every((v) => Number.isInteger(v * 2) && v > 0 && v <= 10));
    assert.equal(base, Math.round(a * 35 + b * 25 + c * 25 + d * 15) / 10);
    assert.equal(score, base);
    assert.equal(score, g.compositeScore);
    assert(row[13].length > 8);
  }
  const version = read('games.html').match(/gamelist\.js\?v=([\w-]+)/)[1];
  assert(read('index.html').includes('gamelist.js?v=' + version));
});
