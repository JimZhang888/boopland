'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs'),
  path = require('node:path'),
  vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const game = (slug, file = 'game.js') => path.join(root, 'games', slug, file);
const source = (...args) => fs.readFileSync(game(...args), 'utf8').replaceAll('\r\n', '\n');
// Some early games run inside a browser-only closure. Isolate the actual
// functions under test without booting the shell or duplicating their rules.
function part(code, from, to) {
  const a = code.indexOf(from);
  const b = code.indexOf(to, a + from.length);
  assert(a >= 0 && b > a, from + ' … ' + to);
  return code.slice(a, b);
}
const extract = (snippet, exports, env = {}) =>
  vm.runInNewContext('(function(){\n' + snippet + '\nreturn {' + exports + '};\n})()', env);
const plain = (x) => JSON.parse(JSON.stringify(x));
const math = {
  max: Math.max,
  min: Math.min,
  abs: Math.abs,
  round: Math.round,
  sin: Math.sin,
  cos: Math.cos,
  pi: Math.PI,
  clamp: (x, a, b) => Math.min(b, Math.max(a, x)),
  range: (n, fn) => Array.from({ length: n }, (_, i) => fn(i)),
  dist: (x, y, X, Y) => Math.hypot(X - x, Y - y),
  clone: plain,
};

test('sketch-fish · 横拉改变总推力和弯度，纵拉只改变弯度，双侧镜像仍走直线', () => {
  const { trimFin, model } = extract(
    part(source('sketch-fish'), 'function model(', 'function route('),
    'trimFin,model',
    math,
  );
  const a = [
    [191, 185],
    [120, 200],
    [140, 260],
    [191, 262],
  ];
  const b = a.map(([x, y]) => [480 - x, y]);
  const [curve, length] = model([a, b]);
  assert.equal(curve, 0);
  const wide = trimFin(a, 0, -30, 0);
  assert.equal(wide[1][0], 90);
  const [turn, thrust] = model([wide, b]);
  assert(turn > 0 && thrust > length);
  const [turn2, thrust2] = model([trimFin(wide, 0, 0, 40), b]);
  assert(turn2 > turn && thrust2 === thrust);
  assert(Math.abs(model([wide, trimFin(b, 1, 30, 0)])[0]) < 1e-10);
  assert.deepEqual(plain(trimFin(a, 0, 0, 0)), a);
  for (let i = 0; i < 2; i++)
    for (const dx of [-500, 500])
      for (const dy of [-600, 600]) {
        const f = trimFin(i ? b : a, i, dx, dy);
        assert(f.every(([x, y]) => x >= 16 && x <= 464 && y >= 66 && y <= 397));
        assert(model([f, null])[1] > 157);
      }
});

test('gilded-flowers · 拼转四个角保持内部接缝，转四次复原且不跨行', () => {
  const src = source('gilded-flowers');
  const { turnBlock } = extract(
    part(src, 'const dirs = [1, 2, 4, 8]', 'function design(') +
      part(src, 'function turnBlock(', 'function jointAt('),
    'turnBlock',
  );
  for (const n of [3, 4]) {
    const a = math.range(n * n, (i) => (i % 15) + 1);
    for (let i = 0; i < a.length; i++) {
      let b = turnBlock(a, n, i);
      if (i % n === n - 1 || i >= n * (n - 1)) {
        assert.deepEqual(b, a);
        continue;
      }
      assert.equal(b[i + 1], ((a[i] << 1) & 15) | (a[i] >> 3));
      assert.equal(b[i], ((a[i + n] << 1) & 15) | (a[i + n] >> 3));
      for (let j = 1; j < 4; j++) b = turnBlock(b, n, i);
      assert.deepEqual(b, a);
    }
  }
});

test('bracket-mouse · 所有主线和双签题可按原步数预排，确认只交换第一对', () => {
  const r = require(game('bracket-mouse'));
  const book = require(game('bracket-mouse', 'levels.js'));
  for (const row of [...book, ...book.special]) {
    const s = r.start(row),
      before = plain(s),
      path = r.search(s);
    let j = null;
    for (const m of path) {
      j = r.select(s, m % 10, j).selected;
      j = r.select(s, Math.floor(m / 10), j).selected;
    }
    assert.deepEqual(j.swaps, path);
    assert.equal(r.forecast(s, j).at.end, 1);
    assert.equal(r.select(s, 'ok', j).move, path[0]);
    assert.deepEqual(r.select(s, 'trim', j).selected?.swaps || [], path.slice(0, -1));
    assert.equal(r.forecast(s, { swaps: [...path, path[0]] }).steps.length, path.length);
    assert.deepEqual(s, before);
  }
});

test('quill-fruit · 转邻刺赶上同一篮，迟点、跨两格、分篮错色都不能连卸', () => {
  const src = source('quill-fruit');
  const make = extract(
    part(src, 'function seed(', 'function group(') + part(src, 'function create(lv)', '  boot(window.'),
    'create',
    {
      ...math,
      TAU: Math.PI * 2,
      shuffle: 0,
      tour: 0,
      spark() {},
      stars() {},
      complete() {},
      tally: (x, n) => x + '/' + n,
    },
  );
  for (const mode of ['same', 'late', 'skip']) {
    const g = make.create(0),
      advance = (n) => {
        for (let i = 0; i < n; i++) g.update(1 / 120);
      };
    advance(810);
    g.down(230, 149, 1);
    g.up(230, 149, 1);
    advance(mode === 'late' ? 335 : 249);
    g.action(1, true);
    assert.equal(g.liveScore(), 112);
    g.down(313, mode === 'skip' ? 197 : 293, 1);
    g.up(313, 293, 1);
    advance(145);
    assert.equal(g.liveScore(), mode === 'same' ? 236 : 112);
  }
  const { canRelay } = extract(part(src, 'function canRelay(', 'function spin('), 'canRelay', {
    lastBasket: 1,
    step: 3,
    turn: 3,
    basketPeriod: 2.88,
    slots: [null, null, null, null, null, 0],
    atBottom: () => 0,
  });
  for (const k of [0, 1, 2, -1]) assert.equal(canRelay(1, { index: 1, x: 200, k }), k === 0 || k === -1);
  assert.equal(canRelay(1, { index: 2, x: 200, k: 0 }), false);
});

test('beaver-locks · 串联闸和泊船都使用中途水位，每一步仍为原规则合法动作', () => {
  const src = source('beaver-locks');
  const { levels, extraLevels, boot, options, lockChain, solve, aimLock } = extract(
    part(src, 'const levels =', 'const K =') +
      part(src, 'const center =', 'function pier(') +
      part(src, 'function lockChain(', 'function dragGhost('),
    'levels,extraLevels,boot,options,lockChain,solve,aimLock',
  );
  let valves = 0,
    moored = 0;
  for (const l of [...levels, ...extraLevels]) {
    const s = boot(l);
    assert.equal(solve(l, s, 70000).length, l.par);
    for (const [a, next] of Object.entries(options(l, s))) {
      for (const o of lockChain(l, s, a)) {
        assert.deepEqual(options(l, next)[o.key], o.end);
        assert.equal(aimLock(lockChain(l, s, a), o).key, o.key);
        assert.notEqual(a, o.key);
        if (o.key[0] === 'd') moored++;
        else valves++;
      }
    }
    assert.equal(lockChain(l, s, 'd0').length, 0);
  }
  assert(valves > 0 && moored > 0);
});

test('gift-line · 试送可换礼物及假想应手，普通与星格三种连线照常判定', () => {
  const r = require(game('gift-line')),
    book = require(game('gift-line', 'levels.js'));
  const traits = new Set();
  for (const row of [...book, ...book.special, ...book.friendly]) {
    const s = r.start(row),
      original = plain(s);
    for (const m of r.moves(s)) {
      const place = Math.floor(m / 10),
        gift = m % 10;
      if (gift === 3) continue;
      const trial = r.choice(s, 'rehearse', place).selected;
      const first = r.choice(s, gift + 10, trial).selected;
      const t = r.apply(s, m);
      for (let i = 0; i < 9; i++) {
        if (t.a[i] !== -1) continue;
        const j = r.choice(s, i, first).selected;
        const answer = r.replyLine(s, j);
        assert.deepEqual(answer, r.apply(t, i * 10).win);
        if (answer) traits.add(answer.trait);
        assert.equal(r.choice(s, 'ok', j).move, m);
        assert.equal(r.choice(s, 'cancel', j).selected, place);
      }
    }
    assert.deepEqual(s, original);
  }
  assert.equal(traits.size, 3);
});

test('plush-infirmary · 连缝不增减棉，回划退针，不修改原布偶', () => {
  const { threadThrough, rotateStuffing } = extract(
    part(source('plush-infirmary'), 'function threadThrough(', 'function render('),
    'threadThrough,rotateStuffing',
  );
  const path = [0],
    fill = [4, 3, 1, 0];
  for (const i of [2, -1, 2, 0, 1, 2, 0, 3]) threadThrough(path, i);
  assert.deepEqual(path, [0, 1, 2, 3]);
  assert.deepEqual(rotateStuffing(fill, path), [0, 4, 3, 1]);
  assert.deepEqual(fill, [4, 3, 1, 0]);
  threadThrough(path, 2);
  threadThrough(path, 1);
  assert.deepEqual(rotateStuffing(fill, path), [3, 4, 1, 0]);
});

test('summit-chest · 绘路按原规则消费补给和翻牌，携宝禁过窄洞，回划退格可恢复', () => {
  const src = source('summit-chest');
  const { levels, extraLevels, boot, options, traceMove, card, done, solve } = extract(
    part(src, 'const levels =', 'const K =') + part(src, 'function traceMove(', 'function mapCell('),
    'levels,extraLevels,boot,options,traceMove,card,done,solve',
  );
  const l = { w: 4, h: 1, camp: 0, cards: '.CT.', summit: 3, wood: 1, fire: 1 };
  const t = [{ state: boot(l) }];
  traceMove(l, t, 1);
  traceMove(l, t, 2);
  assert.equal(t[2].state.fire, 0);
  assert.equal(card(l, t[2].state, 1), 'I');
  traceMove(l, t, 1);
  assert.equal(t.length, 2);
  assert.equal(t[1].state.fire, 1);
  traceMove(l, t, 2);
  traceMove(l, t, 3);
  assert.equal(t.at(-1).state.chest, 1);
  const u = [t.at(-1)];
  traceMove(l, u, 2);
  traceMove(l, u, 0);
  assert(done(l, u.at(-1).state));
  for (const level of [...levels, ...extraLevels]) {
    let s = boot(level);
    const path = solve(level, s, 70000);
    assert.equal(path.length, level.par);
    for (const k of path) {
      const next = options(level, s)[k];
      if (k !== 'pack') {
        const t = [{ state: s }];
        traceMove(level, t, next.p);
        assert.deepEqual(t.at(-1).state, next);
      }
      s = next;
    }
  }
});

test('running-goals · 两边弧线横向对称，弧线不凭空加速，触柱后解除', () => {
  const src = source('running-goals');
  const { curveStep, rebound, bump, ball } = extract(
    'let ball={x:230,y:265,vx:0,vy:180},lastHit,banked,blocks=0,rebounds=0,run=0;' +
      part(src, 'function curveStep(', 'function update(dt)'),
    'curveStep,rebound,bump,ball',
    { near: (v, a) => math.clamp(v, -a, a), spark() {} },
  );
  for (const i of [0, 1])
    for (const cut of [-1, 1]) {
      ball.x = 230;
      ball.vx = 0;
      ball.vy = i ? -180 : 180;
      rebound({ i, x: 230, y: i ? 100 : 420, v: 0, cut });
      const before = Math.hypot(ball.vx, ball.vy);
      for (let n = 0; n < 100; n++) curveStep(ball, 0.008);
      assert.equal(ball.spin, null);
      assert.equal(Math.sign(ball.vx), cut);
      assert(Math.abs(Math.hypot(ball.vx, ball.vy) - before) < 1e-8);
      ball.spin = { side: 1, time: 0.5 };
      bump(ball.x, ball.y + (i ? 10 : -10), 22);
      assert.equal(ball.spin, null);
    }
});

test('cub-keysmith · 连锤逐齿守恒，满齿先让位，翻面反向等价', () => {
  const { hammerRoute } = extract(
    part(source('cub-keysmith'), 'function possible(', 'function strike('),
    'hammerRoute',
    math,
  );
  const flip = (a) => a.map((x) => 6 - x).reverse();
  for (const a of [
    [3, 3, 3, 3],
    [2, 5, 5, 1, 2],
    [2, 1, 5, 5, 1, 4],
    [3, 4, 1, 5, 5, 1, 2],
  ]) {
    for (let i = 0; i < a.length; i++)
      for (let j = 0; j < a.length; j++) {
        const blows = hammerRoute(a, i, j);
        assert.equal(blows.length, a[i] === 1 || a[j] === 5 ? 0 : Math.abs(i - j));
        if (!blows.length) continue;
        let b = a.slice();
        for (const o of blows) {
          assert.equal(Math.abs(o.from - o.to), 1);
          b[o.from]--;
          b[o.to]++;
          assert.deepEqual(o.a, b);
          assert(b.every((v) => v >= 1 && v <= 5));
        }
        const reverse = hammerRoute(flip(a), a.length - 1 - j, a.length - 1 - i);
        assert.deepEqual(flip(reverse.at(-1).a), b);
      }
  }
});

test('cookie-path · 每关可从杯子倒推整条解，糖霜处反向也必须转直角', () => {
  const { levels, extraLevels, boot, solve, options, emptyPlate, precursors } = extract(
    part(source('cookie-path'), 'const levels =', 'const K ='),
    'levels,extraLevels,boot,solve,options,emptyPlate,precursors',
  );
  for (const l of [...levels, ...extraLevels]) {
    let s = boot(l),
      reverse = emptyPlate(l),
      frames = [];
    for (const k of solve(l, s, 70000)) {
      frames.push(s);
      s = options(l, s)[k];
    }
    for (const target of frames.reverse()) {
      const next = precursors(l, reverse);
      if (l.twist.includes(reverse.p)) assert(next.every((o) => o.out % 2 !== reverse.out % 2));
      reverse = next.find((o) => o.p === target.p);
      assert(reverse);
      assert.equal(reverse.row, target.row);
    }
    assert.equal(reverse.p, l.start);
    assert.equal(precursors(l, reverse).length, 0);
  }
});

test('matchstick-quest · 换刃只在反击后交换余盾和剑，三拍自编战局仍可过关', () => {
  const r = require(game('matchstick-quest', 'rules.js'));
  const row = [4, 20, 0, 5, 77, 28, 20],
    s = r.begin(row),
    clone = r.begin([4, 20, 0, 5, 7, 28, 20]);
  const line = r.solve(s).line;
  assert.equal(line.length, 3);
  const after = r.play(s, line[0]),
    original = r.play(clone, line[0]);
  assert.equal(after.hp, original.hp);
  assert.equal(after.foe, original.foe);
  assert.equal(after.shield, original.sword);
  assert.equal(after.sword, original.shield);
  assert.equal(line.reduce(r.play, s).end, 1);
  assert.equal(r.intent(69).exact, true);
  assert.equal(r.intent(70).exact, false);
});

test('beetle-rider · 可以把扫射改为集火，超距或仅一只不能集火，炸弹连锁不伤坐骑', () => {
  const src = source('beetle-rider');
  const { plan, column } = extract(part(src, 'function column(', 'function nextOrder('), 'plan,column');
  const herd = column('e..a..3..'),
    old = plain(herd);
  const hp = (focus) => plain(plan(herd, 3, false, focus).map((v) => v.hp));
  assert.deepEqual(hp(null), [1, 1, 0]);
  assert.deepEqual(hp(0), [0, 1, 1]);
  assert.deepEqual(hp(6), [2, 1, 0]);
  assert.deepEqual(hp(3), hp(null));
  assert.deepEqual(plan(herd.slice(0, 2), 3, false, 0), plan(herd.slice(0, 2), 3, false));
  assert.deepEqual(plain(herd), old);
  const cluster = column('3..a.l3..');
  const next = plan(cluster, 3, false, 5);
  assert.equal(next.find((b) => b.id === 3).hp, 1);
  assert.equal(next.filter((b) => b.hp > 0).length, 1);
});

test('borrow-a-hop · 预接第二段复用实际落点、障碍和计时，不提前登记轨迹', () => {
  const { M } = extract(part(source('borrow-a-hop'), 'const M = (() => {', 'const app = (() => {'), 'M', math);
  assert.equal(M.joinHop({}, { mid: false, ok: true }, 0), null);
  assert.equal(M.joinHop({}, { mid: true, ok: false }, 0), null);
  for (const mode of [0, 1, 3]) {
    for (let i = mode === 3 ? 0 : 16; i < (mode === 3 ? 12 : 36); i++) {
      const s = M.assist(M.initial(i, mode)),
        arc = M.segment(s);
      if (!arc.mid) continue;
      assert.ok(arc.ok);
      const before = plain(s);
      for (let k = 0; k < 3; k++) {
        const expected = M.advance(s, arc);
        expected.k = k;
        assert.deepEqual(plain(M.joinHop(s, arc, k)), plain(M.segment(expected)));
      }
      assert.deepEqual(plain(s), before);
      assert.equal(M.joinHop(s, arc, 3), null);
    }
  }
});

test('sideways-orchard · 只能沿果子的实际路径翻贴纸，联动贴按首次通过决定', () => {
  const src = source('sideways-orchard');
  const { steerFruit, travel, play, levels, boot } = extract(
    part(src, 'const levels =', 'function series(') +
      part(src, 'const X = x =>', 'const rowY =') +
      part(src, 'function steerFruit(', 'function steerDrag('),
    'steerFruit,travel,play,levels,boot',
  );
  const l = levels[0],
    draft = steerFruit(l, l.start, 1, [255, 0, 240]);
  assert.deepEqual(plain(draft.edits), ['a0', 'a2']);
  assert.equal(travel(l, draft.mask, 2).x, 3);
  assert.equal(steerFruit(l, l.start, 1, []).mask, l.start);
  for (const level of levels)
    for (let i = 0; i < level.fruit.length; i++) {
      const { mask, edits } = steerFruit(level, level.start, i, [400, 20, 400, 20, 400]);
      const result = edits.reduce((s, a) => play(level, s, a), boot(level));
      const touched = travel(level, result.mask, level.fruit[i][0]).touched;
      assert.equal(result.mask, mask);
      assert.equal(new Set(edits).size, edits.length);
      assert.ok(edits.every((a) => touched.includes(+a[1])));
    }
});

test('claw-duel · 两面应战每题恰有一组夹法和顺序能挡住两种出招', () => {
  const src = source('claw-duel');
  const { feints, doubleDuel, split, clash } = extract(
    part(src, 'function split(', '// Exchange one'),
    'feints,doubleDuel,split,clash',
  );
  assert.equal(feints.length, 24);
  for (const w of feints) {
    let wins = 0,
      baits = 0;
    for (let pick = 0; pick < 4 - w[2]; pick++)
      for (const rev of [false, true]) {
        const [mine, theirs] = split(w, pick);
        if (rev) mine.reverse();
        const r = doubleDuel(w, pick, rev);
        assert.deepEqual(plain(r[0]), plain(clash([[...mine, ...theirs], w[1], 1], 0, w[3])));
        assert.deepEqual(plain(r[1]), plain(clash([[...mine, ...theirs.reverse()], w[1], 1], 0, w[3])));
        if (r.every((z) => z.win)) wins++;
        else if (r.some((z) => z.win)) baits++;
      }
    assert.equal(wins, 1);
    assert.ok(baits);
  }
});

test('sunshower-loop · 描线回拖、一笔闭环和锁定格方向均服从逐次旋转', () => {
  const { M } = extract(part(source('sunshower-loop'), 'const M = (() => {', 'const app = (() => {'), 'M', {
    ...math,
    random: (s) => () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296,
  });
  for (let i = 0; i < 36; i++) {
    const s = { ...M.solution(i), moves: 0, closed: false };
    const trace = M.trace(s.cells, s.cols);
    assert.ok(trace.ok);
    const original = plain(s.cells),
      path = [trace.steps[0].p];
    for (const t of s.cells) if (M.turns(t)) t.d = (t.d + 1) % 4;
    for (const step of trace.steps) M.extendStream(s, path, step.p);
    assert.equal(path.length, trace.steps.length);
    const restored = M.bendStream(s, path);
    assert.deepEqual(plain(restored.cells), original);
    assert.equal(restored.moves, 3 * s.cells.filter(M.turns).length);
    assert.equal(s.moves, 0);
    for (const step of trace.steps.slice(0, -1).reverse()) M.extendStream(s, path, step.p);
    assert.equal(path.length, 1);
  }
  const s = M.initial(0),
    path = [0];
  for (const c of [1, 3, -1, 40]) M.extendStream(s, path, c);
  assert.deepEqual(path, [0]);
});

test('window-deck · 拖一招会整排转动，须遵守原剪洞和底牌休战规则', () => {
  const { levels, expert, fitPaper, boot, face, under, play, holes } = extract(
    part(source('window-deck'), 'const levels =', 'function solve('),
    'levels,expert,fitPaper,boot,face,under,play,holes',
  );
  for (const l of [levels[0], levels[15], ...expert.slice(0, 6)]) {
    for (const card of [0, 1])
      for (let r = 0; r < (l.turn ? 3 : 1); r++)
        for (let i = 0; i < 3; i++)
          for (let slot = 0; slot < 3; slot++)
            for (const cut of [0, 1, 2, 3]) {
              const s = { ...boot(l), holes: 1, r, cut };
              if (!l.patch && cut === 0) continue;
              const plan = fitPaper(l, s, card, i, slot);
              assert.equal(!!plan, l.turn || i === slot);
              if (!plan) continue;
              assert.deepEqual(plain(plan.draft), plain(plan.actions.reduce((v, a) => play(l, v, a), s)));
              assert.equal(face(l, plan.draft)[slot], under(l, { ...s, card, r: card === s.card ? r : 0 })[i]);
              assert.ok(holes(plan.draft) & (1 << slot));
              assert.equal(fitPaper(l, { ...s, spent: card }, card, i, slot), null);
            }
  }
});

test('fox-alibi · 两个树标只分组计数，不改变回答、通路或越界规则', () => {
  const { rules, book } = extract(
    source('fox-alibi', 'levels.js') + source('fox-alibi', 'rules.js'),
    'rules,book',
  );
  for (const row of [...book, ...book.special, ...book.trials]) {
    const s = rules.start(row),
      pool = rules.avail(s),
      before = plain(s);
    for (let i = 0; i < s.regions.length; i++) {
      const tally = Array.from({ length: s.w * 3 }, (_, d) => rules.refuge(s, pool, d, i));
      assert.equal(
        tally.reduce((sum, r) => sum + r.remaining, 0),
        pool.length,
      );
      for (const a of [0, 1])
        assert.equal(
          tally.reduce((sum, r) => sum + r.tally[1 - a], 0),
          rules.filter(pool, s.regions[i], i, a).length,
        );
    }
    const t = { ...s, track: pool[0].slice(0, 2) };
    assert.equal(
      rules.refuge(t, pool, pool[0].at(-1)).remaining,
      pool.filter((p) => p[0] === t.track[0] && p[1] === t.track[1] && p.at(-1) === pool[0].at(-1)).length,
    );
    assert.deepEqual(plain(s), before);
  }
});

test('gear-bid · 试算对手回价和自己两种接价都按现金、装配费及配对结算', () => {
  const { rules, book } = extract(source('gear-bid', 'levels.js') + source('gear-bid', 'rules.js'), 'rules,book');
  let zero = false,
    paired = false;
  for (const row of [...book, ...book.special, ...book.trials, ...book.friendly]) {
    const s = rules.start(row),
      initial = plain(s);
    for (const m of rules.moves(s))
      for (const reply of [1, 2]) {
        const offer = rules.apply(s, m),
          next = rules.settle(offer, reply);
        const cap = next.index === s.orders.length ? -1 : rules.cap(next);
        const trial = rules.quoteTrial(s, m, reply, cap);
        assert.equal(trial.limit, cap);
        assert.deepEqual(plain(trial.account), plain(next));
        if (cap < 0) {
          assert.equal(trial.results.length, 0);
          continue;
        }
        zero ||= cap === 0;
        assert.ok(rules.moves(offer).includes(reply * 10 + cap));
        for (let i = 0; i < 2; i++) {
          const result = rules.settle(rules.apply(offer, reply * 10 + cap), i + 1);
          assert.deepEqual(plain(trial.results[i]), plain(result));
          paired ||= !!result.bonus;
        }
      }
    assert.deepEqual(plain(s), initial);
  }
  assert.ok(zero && paired);
});

test('pocket-vault · 手绘返程不可绕过断桥、转锁和原来通路', () => {
  const src = source('pocket-vault');
  const { levels, expert, sketchRoute, homeStep, boot, play, paths } = extract(
    part(src, 'const levels =', 'function solve(') + part(src, 'function sketchRoute(', 'function returnInk('),
    'levels,expert,sketchRoute,homeStep,boot,play,paths',
  );
  const l = levels[0],
    route = [12, 13, 9, 10, 6, 2];
  assert.deepEqual(plain(route.slice(1).reduce((p, i) => sketchRoute(l, p, i), [12])), route);
  assert.deepEqual(plain(sketchRoute(l, route, 9)), [12, 13, 9]);
  assert.deepEqual(plain(sketchRoute(l, [12], 11)), [12]);
  const returned = ['a10', 'a10', 'm13', 'm9', 'm5', 'm1', 'm2'].reduce((s, a) => play(l, s, a), boot(l));
  assert.equal(homeStep(l, returned, route), 'm6');
  assert.equal(homeStep(l, { ...returned, burned: 1 << 6 }, route), '');
  for (const row of [...levels, ...expert]) {
    const s = { ...boot(row), loot: true, prep: false, at: row.chest };
    for (let i = 0; i < 16; i++) {
      const move = homeStep(row, s, [i, s.at]);
      assert.equal(!!move, !!play(row, s, 'm' + i));
    }
  }
});

test('layer-spells · 分招与混合逐招校验轮转、护盾、湿地和滴管余量', () => {
  const { rules, book } = extract(
    source('layer-spells', 'levels.js') + source('layer-spells', 'rules.js'),
    'rules,book',
  );
  const s = rules.start(book[0]);
  assert.deepEqual(plain(rules.recipes(s).map((o) => o.result.end)), [0, 1]);
  for (const row of [...book, ...book.special, ...book.trials, ['10', [[6, 0]], 1, 0, 2, 0]]) {
    const input = rules.start(row),
      before = plain(input);
    for (const path of rules.recipes(input)) {
      let at = input;
      for (const [j, m] of path.moves.entries()) {
        assert.ok(rules.moves(at).includes(m));
        at = rules.apply(at, m);
        assert.deepEqual(plain(at), plain(path.frames[j]));
      }
      assert.deepEqual(plain(at), plain(path.result));
      if (path.moves.length === 2) {
        assert.equal(at.layers, rules.apply(input, 1).layers);
        assert.equal(at.right, rules.apply(input, 1).right);
      }
    }
    assert.deepEqual(plain(input), before);
  }
});

test('seven-eight · 自由拍只能消耗原牌，逐拍命中、跨圈蓄力与飞箭按原引擎', () => {
  const { levels, expert, boot, play, improvise, beats, solve } = extract(
    part(source('seven-eight'), 'const levels =', 'function series('),
    'levels,expert,boot,play,improvise,beats,solve',
  );
  assert.equal(improvise(levels[0], [1, 1]), null);
  for (const l of [...levels.slice(0, 5), ...expert.slice(0, 5)]) {
    const history = [];
    let s = boot(l);
    for (const action of solve(l, s)) {
      if (action === 'go') {
        for (const row of beats(l, s)) {
          history.push(row.k);
          const v = improvise(l, history);
          assert.deepEqual(
            [v.state.hits, v.state.next, v.state.charge, v.state.hp, v.state.dart],
            [row.hits, row.next, row.charge, row.hp, row.dart],
          );
        }
      }
      s = play(l, s, action);
    }
    assert.ok(improvise(l, history).won);
    assert.equal(improvise(l, history.concat(0)), null);
  }
});

test('recoil-jar · 分段释放守恒冲量，空中留仓不能撤销已生效的风向', () => {
  const src = source('recoil-jar');
  const body = part(src, 'function create(lv)', 'boot(window.BooplandFeed').replace(
    'advice: true,',
    'inspect:()=>({shots,spent,locked,targets,player,aim,pulse,motion}),advice:true,',
  );
  for (const quest of [0, 1]) {
    const { create } = extract(
      part(src, 'function seed(', 'function group(') + part(src, 'function gap1(', 'function rate(') + body,
      'create',
      { ...math, shuffle: 0, now: 0, W: 460, H: 530, tour: quest, quest, spark() {}, complete() {} },
    );
    const g = create(0),
      start = g.inspect(),
      x = start.player.x,
      y = start.player.y;
    function shoot(X, Y) {
      g.down(X, Y, 9);
      g.up(X, Y, 9);
    }
    shoot(x, y + 80);
    shoot(x - 64, y);
    assert.equal(g.inspect().spent, 2);
    assert.ok(g.inspect().targets[0].done);
    g.down(174, 502, 1);
    g.update(1 / 120);
    assert.equal(g.inspect().motion, 0);
    g.up(150, 440, 1);
    assert.equal(g.inspect().shots.length, 2);
    g.key('Digit1', true);
    g.key('Digit1', false);
    assert.equal(g.inspect().player.vy, -194);
    assert.equal(g.inspect().locked, 1);
    g.action(1, true);
    assert.equal(g.inspect().spent, 2);
    assert.ok(g.inspect().targets[0].done);
    shoot(x - 64, y);
    g.action(1, true);
    assert.ok(g.inspect().targets[0].reverse);
    g.action(0, true);
    assert.equal(g.inspect().shots.length, 0);
    assert.ok(Math.abs(g.inspect().player.vx - 194) < 1e-8);
    assert.ok(Math.abs(g.inspect().player.vy + 194) < 1e-8);
  }
});

test('sandglass-mouse · 扒砂转移一粒并保留粗细，木塞、墙和翻面撤销不丢砂', () => {
  const src = source('sandglass-mouse');
  const body = part(src, 'function create(lv)', 'boot(window.BooplandFeed').replace(
    "actions: ['flip', 'undo'],",
    'inspect:()=>({grid,mouse,flips,plug,scoopTarget}),setMouse:(x,y)=>{mouse.x=x;mouse.y=y},setPlug:b=>{plug=b},',
  );
  const { create } = extract(part(src, 'function seed(', 'function group(') + body, 'create', {
    ...math,
    quest: 0,
    tour: 0,
    shuffle: 0,
    keys: new Set(),
    reduced: { matches: true },
    spark() {},
    complete() {},
    now: 1,
  });
  const g = create(0),
    count = () => g.inspect().grid.flat().filter(Boolean).length;
  g.update(0.133);
  g.update(0.133);
  const n = count(),
    { grid } = g.inspect();
  grid[12][5] = 2;
  g.key('KeyD', true);
  assert.equal(grid[11][7], 2);
  assert.equal(grid[12][5], 0);
  assert.equal(g.inspect().mouse.y, 12);
  assert.equal(count(), n);
  const before = plain(grid);
  g.action(0, true);
  g.action(1, true);
  assert.deepEqual(plain(g.inspect().grid), before);
  g.setMouse(5, 5);
  g.inspect().grid[6][5] = 1;
  g.setPlug(true);
  assert.equal(g.inspect().scoopTarget(1), null);
  g.setPlug(false);
  assert.ok(g.inspect().scoopTarget(1));
  g.inspect().grid[5][6] = 2;
  assert.equal(g.inspect().scoopTarget(1), null);
  g.setMouse(10, 11);
  assert.equal(g.inspect().scoopTarget(1), null);
});

test('fruit-banquet · 每桌一席的双向轮换可逆，投票、星标与跟随按原规则重算', () => {
  const { rules, book } = extract(
    source('fruit-banquet', 'levels.js') + source('fruit-banquet', 'rules.js'),
    'rules,book',
  );
  for (const row of [book[0], book.special[1], book.trials[2]]) {
    const s = rules.start(row);
    assert.ok(rules.moves(s).every((m) => m < 300));
    s.d = Array.from({ length: 15 }, (_, i) => Math.floor(i / 5));
    const rotations = rules.moves(s).filter((m) => m >= 300);
    assert.equal(new Set(rotations).size, 250);
    for (let a = 0; a < 5; a++)
      for (let b = 5; b < 10; b++)
        for (let c = 10; c < 15; c++) {
          const code = rules.cycleCode([a, b, c]),
            back = rules.cycleCode([a, c, b]);
          assert.ok(rotations.includes(code) && rotations.includes(back));
          const u = rules.apply(s, code);
          const viaPairs = rules.apply(rules.apply(s, 60 + a * 15 + b), 60 + b * 15 + c);
          assert.deepEqual(plain(rules.stats(u)), plain(rules.stats(viaPairs)));
          assert.deepEqual(plain(rules.apply(u, back)), plain(s));
        }
    assert.ok(rules.moves({ ...s, duel: true }).every((m) => m < 15));
  }
});

test('twin-stamps · 比章只使用收件人可见的两个地标，不读取寄件人的星标', () => {
  const src = source('twin-stamps');
  const { levels, expert, tracePins, boot, play, options } = extract(
    part(src, 'const levels =', 'function series(') + part(src, 'function tracePins(', 'let tracing ='),
    'levels,expert,tracePins,boot,play,options',
  );
  for (const l of [...levels, ...expert]) {
    const s = play(l, boot(l), 's0'),
      found = new Set();
    const blinded = { ...l };
    Object.defineProperty(blinded, 'goal', {
      get() {
        throw Error('private location');
      },
    });
    for (let i = 0; i < 16; i++)
      for (let j = 0; j < 16; j++) {
        const out = tracePins(blinded, s, [i, j]);
        if (i === j || l.hidden.includes(i) || l.hidden.includes(j)) assert.equal(out.length, 0);
        out.forEach((x) => found.add(x));
      }
    assert.deepEqual([...found].sort(), plain(options(l, s)).sort());
  }
});

test('curling-cues · 弧线左右镜像，重壶弯得少，碰撞截断自旋，兼容原三项战报', () => {
  const src = source('curling-cues');
  const body = part(src, 'function create(lv, duo)', 'boot(window.BooplandFeed').replace(
    '      restore,',
    '      inspect:()=>({turn,balls,rolling,state,pins}), tick,start,curveOf,restore,',
  );
  const { create } = extract(part(src, 'function seed(', 'function group(') + body, 'create', {
    ...math,
    shuffle: 0,
    tour: 0,
    quest: 0,
    salmon: 'red',
    TAU: 2 * Math.PI,
    spark() {},
    complete() {},
  });
  const sim = create(0, true);
  const stone = { x: 230, y: 475, tx: 230, ty: 265, side: 0, id: 0, mass: 1 };
  const tracks = [];
  for (const spin of [-1, 0, 1]) {
    const pieces = sim.start([{ ...stone, spin }], [0, 0]),
      p = pieces[0];
    let maxX = 0;
    for (let j = 0; j < 500; j++) {
      sim.tick(pieces, 1 / 120);
      maxX = Math.max(maxX, Math.abs(230 - p.x));
    }
    assert.ok(Math.hypot(p.tx - p.x, p.ty - p.y) < 0.01);
    tracks.push(maxX);
  }
  assert.equal(tracks[1], 0);
  assert.ok(tracks[0] > 25 && Math.abs(tracks[2] - tracks[0]) < 1e-6);
  assert.ok(
    sim.curveOf({ ...stone, spin: 1, mass: 1.95 }, 210).angle < sim.curveOf({ ...stone, spin: 1 }, 210).angle,
  );
  const pairs = sim.start(
    [
      { ...stone, spin: 1 },
      { ...stone, spin: -1, y: 437, ty: 475, side: 1, id: 1 },
    ],
    [0, 0],
  );
  pairs.forEach((p) => (p.wait = 0));
  sim.tick(pairs, 1 / 120);
  assert.ok(pairs.every((p) => !p.bend));
  sim.restore([
    [0, 230, 265],
    [0, 250, 295, -1],
  ]);
  assert.deepEqual(plain(sim.inspect().balls.map((b) => b.spin || 0)), [0, -1, 0, 0, 0, 0]);
  assert.throws(() => create(0, true).restore([[0, 230, 265, 7]]));
});

test('little-kun · 中断冲刺能困住小鱼，漩涡随流漂移且大鱼仍能伤人', () => {
  const Kun = require(game('little-kun', 'engine.js')),
    g = new Kun(() => 0.3);
  g.start();
  g.populate = () => {};
  g.fish = [];
  g.traits = [1, 3];
  assert.ok(!g.brake());
  g.ability();
  g.tick(0.05, { x: 1 });
  const energy = g.energy;
  g.pause();
  assert.ok(!g.brake());
  g.resume();
  assert.ok(g.brake());
  assert.ok(!g.brake());
  assert.equal(g.dash, 0);
  assert.equal(g.echo, 0.4);
  assert.equal(g.energy, energy);
  assert.ok(!g.ability());
  const { x, y } = g.player,
    fish = (r) => ({ ...g.spawn(), x, y, radius: r, speed: 0, phase: 0 });
  g.echo = 0;
  g.fish = [fish(40), { ...fish(8), x: x + 130 }];
  g.tick(0.05);
  assert.equal(g.health, 3);
  assert.equal(g.eaten, 0);
  assert.ok(g.fish[1].x < x + 120);
  assert.ok(g.fish[1].y < y);
  g.player.x = x;
  g.player.vx = 0;
  for (let i = 0; i < 15; i++) g.tick(0.05);
  assert.equal(g.eaten, 1);
  assert.equal(g.fish.length, 1);
  assert.equal(g.score, 20);
  g.stage = 2;
  g.xp = 48;
  g.tide = y - Math.sin(x / 225) * 50;
  g.tick(0.05);
  assert.ok(g.eddy.x > x + 4);
  g.pause();
  const frozen = plain(g.eddy);
  g.tick(0.05);
  assert.deepEqual(g.eddy, frozen);
  g.resume();
  for (let i = 0; i < 20; i++) g.tick(0.05);
  assert.equal(g.eddy, null);
  g.start();
  assert.equal(g.eddy, null);
  assert.equal(g.score, 0);
});

test('desk-drift · 同样的入弯动作可按刹车深度收线，蓝墨水降低制动力，放开不锁轮', () => {
  const E = require(game('desk-drift', 'engine.js'));
  const drive = (brake, setup = 0) => {
    const r = E.makeRun(0, setup);
    for (let i = 0; i < 30; i++) E.step(r, { steer: -0.8, drift: true, brake }, 1 / 120);
    const { vx, vy, angle } = r.car;
    return { r, speed: Math.hypot(vx, vy), slip: Math.abs(vy * Math.cos(angle) - vx * Math.sin(angle)) };
  };
  for (let i = 0; i < 4; i++) {
    const a = drive(0, i),
      b = drive(0.5, i),
      c = drive(1, i);
    assert.ok(c.speed < b.speed && b.speed < a.speed);
    assert.ok(c.slip < b.slip && b.slip < a.slip);
    assert.deepEqual(c, drive(2, i));
    assert.deepEqual(a, drive(NaN, i));
    E.step(c.r, { steer: 0, drift: false }, 1 / 60);
    assert.equal(c.r.brake, 0);
    assert.ok(Math.hypot(c.r.car.vx, c.r.car.vy) > c.speed);
  }
  const tape = E.tracks[2].strips[0],
    p = E.tracks[2].at(tape.s);
  const stop = (off) => {
    const r = E.makeRun(2);
    Object.assign(r, { lastS: p.s, progress: p.s, offset: off * tape.side * 12 });
    Object.assign(r.car, {
      x: p.x,
      y: p.y,
      angle: p.angle,
      vx: 74 * Math.cos(p.angle),
      vy: 74 * Math.sin(p.angle),
    });
    E.step(r, { brake: 1 }, 1 / 60);
    return Math.hypot(r.car.vx, r.car.vy);
  };
  assert.ok(stop(1) > stop(-1));
});

test('clockwork-town · 五组水砝码必须换砝码、调阀门，最少 3–7 步，回放与守恒', () => {
  const R = require(game('clockwork-town', 'repairs.js'));
  for (let i = 0; i < R.scaleCount; i++) {
    const initial = R.pressure(i),
      key = (s) => s.weights.join() + '|' + s.water.join();
    const queue = [[initial, 0]],
      seen = new Set();
    let min = Infinity,
      byWater = false;
    for (const [state, n] of queue) {
      if (seen.has(key(state))) continue;
      seen.add(key(state));
      const total = (a) => a.reduce((sum, x) => sum + x, 0);
      assert.equal(total(state.water), total(initial.water));
      assert.ok(state.water.every((x) => x >= 0 && x <= 4));
      const balanced = state.arms.reduce((a, l, j) => a + l * (state.weights[j] + state.water[j]), 0) === 0;
      assert.equal(state.done, balanced && state.water.every(Boolean));
      if (state.done) {
        min = Math.min(min, n);
        continue;
      }
      for (let j = 0; j < 4; j++) {
        const k = (j + 1) % 4,
          v = state.valves[j];
        assert.equal(v.a, state.weights[j] > state.weights[k] ? j : k);
        const next = R.adjust(state, j);
        assert.equal(!!next, state.water[v.a] > 0 && state.water[v.b] < 4);
        if (next) queue.push([next, n + 1]);
        for (let k = j + 1; k < 4; k++) queue.push([R.adjust(state, [j, k]), n + 1]);
      }
    }
    assert.equal(min, i + 3);
    const water = [initial],
      visited = new Set();
    for (const s of water) {
      if (visited.has(key(s))) continue;
      visited.add(key(s));
      if (s.done) byWater = true;
      for (let j = 0; j < 4; j++) {
        const next = R.adjust(s, j);
        if (next) water.push(next);
      }
    }
    assert.equal(byWater, false);
    const trail = [];
    while (trail.length < min) trail.push(R.pressureHint(R.pressure(i, trail)));
    const end = R.pressure(i, trail);
    assert.ok(end.done);
    assert.equal(R.pressure(i, [...trail, 0]), null);
    assert.equal(R.pressure(i, [[2, 0]]), null);
    assert.equal(R.pressure(i, ['0']), null);
    assert.deepEqual(R.pressure(i), initial);
  }
  assert.equal(R.pressure(5), null);
});

test('maxtd · 独立火力区先选圈内目标，无人回到前排，保留射程、冷却、旧档和伤害', () => {
  const { Game, TYPES } = require(game('maxtd', 'engine.js'));
  for (const type of ['rifle', 'sniper', 'rocket', 'disruptor']) {
    const g = new Game({ starter: false });
    const unit = g.place(type, 5, 5).building;
    const original = g.save();
    assert.ok(Game.restore(original));
    assert.equal(g.setFocus(unit.id, { x: 19, y: 6 }).ok, false);
    assert.equal(g.setFocus(unit.id, { x: 5, y: 5 }).ok, false);
    assert.ok(g.setFocus(unit.id, { x: 3, y: 6 }).ok);
    const save = g.save();
    assert.deepEqual(Game.restore(save).save(), save);
    save.buildings[0].focus.x = '3';
    assert.deepEqual(Game.restore(save).save(), original);
    g.startWave();
    const enemy = (x) => Object.assign(g.spawn(g.queue.shift()), { x: x + 0.5, y: 6.5, toX: x, toY: 6, speed: 0 });
    const first = enemy(7),
      back = enemy(3),
      far = enemy(2);
    unit.cooldown = 0;
    const money = g.money;
    g.update(0.01);
    assert.equal(unit.cooldown, TYPES[type].interval);
    assert.equal(first.hp, first.maxHp);
    if (TYPES[type].radius) {
      assert.equal(g.shots[0].tx, 3.5);
      assert.equal(g.money, money);
    } else assert.equal(back.hp, back.maxHp - TYPES[type].damage);
    assert.equal(far.hp, far.maxHp);
    back.hp = 0;
    far.hp = 0;
    assert.equal(g.target(unit, g.stats(unit).range), first);
    assert.equal(g.target(unit, 1), null);
    g.setFocus(unit.id, { x: 3, y: 6 });
    assert.equal(unit.focus, undefined);
  }
  const g = new Game();
  assert.equal(g.setFocus(g.buildings[2].id, { x: 6, y: 4 }).ok, false);
});

test('one-cast · 主动压竿、提竿只暂改张力，松手回弹、软硬竿幅度、暂停和抛竿复位', () => {
  const { Expedition } = require(game('one-cast', 'waters.js'));
  const start = (tilt, rig = 0) => {
    const g = new Expedition(() => 0.25);
    g.rig = rig;
    g.press();
    g.press();
    g.tilt(tilt);
    g.tick(100);
    g.tick(100);
    return g;
  };
  const a = start(-1),
    b = start(0),
    c = start(1),
    d = start(1, 1);
  assert.ok(a.tension < b.tension && b.tension < c.tension && c.flex > d.flex);
  assert.ok(a.clean < b.clean);
  assert.equal(c.tension - c.flex, b.tension);
  c.paused = true;
  const before = plain(c);
  c.tick(100);
  c.tilt(-1);
  assert.deepEqual(plain(c), before);
  c.paused = false;
  c.release();
  b.release();
  c.tilt(1);
  assert.equal(c.lean, 0);
  for (let k = 0; k < 6; k++) {
    c.tick(100);
    b.tick(100);
  }
  assert.ok(Math.abs(c.tension - b.tension) < 0.2);
  c.miss('slack');
  c.press();
  c.press();
  assert.equal(c.flex, 0);
  assert.equal(c.lean, 0);
  assert.deepEqual(plain(start(Infinity)), plain(start(0)));
});

test('gold-miner · 合爪保留第一块、准确抓取后一块并放弃提速，中途存读档与复盘独立', () => {
  const E = require(game('gold-miner', 'engine.js')),
    J = require(game('gold-miner', 'journal.js'));
  const g = new E.Game(3, 'route');
  g.start();
  g.hook.angle = 0;
  assert.ok(!g.slip());
  assert.ok(g.fire());
  assert.ok(g.slip());
  assert.ok(!g.slip());
  for (let i = 0; i < 5; i++) g.update(0.1);
  assert.equal(g.items[g.last.skipped].kind, 'large');
  assert.equal(g.items[g.last.skipped].taken, false);
  const data = plain(J.snapshot(g)),
    r = J.restore(data, 'route');
  assert.ok(r.paused);
  assert.equal(r.hook.mode, 'extend');
  r.paused = false;
  assert.ok(!r.slip());
  for (let i = 0; i < 5; i++) r.update(0.1);
  assert.equal(r.hook.cargo.kind, 'diamond');
  assert.ok(!r.canBoost);
  assert.ok(!r.boost());
  assert.equal(r.score, 0);
  for (let i = 0; i < 20; i++) r.update(0.1);
  assert.equal(r.score, 600);
  assert.equal(r.wallet, 600);
  assert.equal(r.bombs, 2);
  assert.equal(r.taskProgress, 0);
  const malformed = plain(J.snapshot(r));
  malformed.shots[0].skipped = r.last.id;
  assert.equal(J.restore(malformed, 'route'), null);
  r.hook.angle = 0;
  r.fire();
  for (let i = 0; i < 5; i++) r.update(0.1);
  assert.equal(r.hook.cargo.kind, 'large');
  assert.ok(r.canBoost);
  const c = new E.Game(1, 'classic');
  c.start();
  c.fire();
  assert.ok(!c.slip());
  const noOre = new E.Game(2, 'route');
  noOre.start();
  noOre.hook.angle = 1.22;
  noOre.fire();
  noOre.slip();
  for (let i = 0; i < 25; i++) noOre.update(0.1);
  assert.equal(noOre.score, 0);
  assert.equal(noOre.last.value, 0);
});

test('pencil-nonogram · 检查一整条试排的交叉冲突，不依赖答案，也不泄露全盘可解性', () => {
  const E = require(game('pencil-nonogram', 'engine.js')),
    P = require(game('pencil-nonogram', 'puzzles.js'));
  const lines = E.linesFor(P[0]),
    line = lines[6],
    board = Array(25).fill(0);
  const blocked = E.tryLine(board, lines, line, line.options[0]);
  assert.deepEqual(blocked.counts, [2, 1, 0, 0, 1]);
  assert.ok(board.every((v) => !v));
  assert.ok(E.tryLine(board, lines, lines[0], lines[0].options[0]).counts.every(Boolean));
  assert.notDeepEqual(lines[0].options[0], P[0].solution.slice(0, 5));
  board[1] = 1;
  assert.equal(E.tryLine(board, lines, line, line.options[2]), null);
  for (const p of P) {
    const lines = E.linesFor(p),
      blank = Array(p.size ** 2).fill(0);
    for (const l of lines) {
      const row = l.options.find((r) => l.indices.every((index, j) => r[j] === p.solution[index]));
      const test = E.tryLine(blank, lines, l, row);
      assert.ok(test.counts.every(Boolean));
      assert.equal(test.preview.filter(Boolean).length, p.size);
    }
  }
});

test('tangram-landscapes · 共边传递组成刚体，角接触和重叠排除，八次转动闭合', () => {
  const G = require(game('tangram-landscapes', 'geometry.js'));
  const block = (id, x, y, turn = 0) => ({ id, x, y, turn, flip: false, space: 'target' });
  const set = [block(3, 2.5, 2.5), block(5, 10 / 3, 7 / 3), block(6, 11 / 3, 8 / 3, 4)];
  const group = G.assembly(set, 3);
  assert.deepEqual(
    group.map((q) => q.id),
    [3, 5, 6],
  );
  const a = G.polygon(set[0]);
  assert.ok(!G.joined(a, G.polygon(block(3, 3.5, 3.5))));
  assert.ok(!G.joined(a, G.polygon(block(3, 2.5, 2.8))));
  assert.ok(G.joined(a, G.polygon(block(3, 3.5, 2.8))));
  let spun = group;
  for (let i = 0; i < 8; i++) {
    spun = G.rigid(spun, 2.5, 2.5, 1);
    assert.equal(G.assembly(spun, 3).length, 3);
    assert.equal(G.intersects(...spun.slice(0, 2).map(G.polygon)), false);
  }
  const code = (list) => list.map((p) => G.signature(G.polygon(p)));
  assert.deepEqual(code(spun), code(set));
  assert.equal(G.assembly([{ ...set[0], space: 'tray' }, ...set.slice(1)], 3).length, 0);
});

test('color-code · A/B 仅按公开线索分桶，重复印章不重算，分支之和与期望完全一致', () => {
  const E = extract(source('color-code', 'engine.js') + '\nconst api=globalThis.InkCode;', 'api').api;
  for (const size of [3, 4, 5])
    for (const repeat of [true, false]) {
      const bank = E.codes(size, repeat),
        probe = repeat ? '11111'.slice(0, size) : '12345'.slice(0, size);
      const prefix = [E.clue(bank[bank.length - 3], bank[13])];
      for (const viable of [bank, E.narrow(bank, prefix)]) {
        const forecast = E.branches(viable, probe);
        const n = [...forecast.outcomes.values()].reduce((a, b) => a + b, 0);
        assert.equal(n, viable.length);
        let sum = 0,
          worst = 0;
        for (const [code, count] of forecast.outcomes) {
          const row = { guess: probe, exact: Math.floor(code / 10), near: code % 10 };
          assert.equal(E.narrow(viable, [row]).length, count);
          sum += count * count;
          worst = Math.max(worst, count);
        }
        assert.equal(forecast.worst, worst);
        assert.equal(forecast.mean, sum / n);
      }
    }
});

test('memory-album · 四张按翻开顺序正反轮换，仅交替双对能取走，逐步回放可完成', () => {
  const E = require(game('memory-album', 'engine.js'));
  for (let n = 1; n <= 50; n++) {
    const g = E.weave('f6-' + n);
    const first = Array.from(new Set(g.deck))
      .slice(0, 4)
      .map((id) => g.deck.indexOf(id));
    const before = g.deck.slice();
    for (const action of [-1, -2]) {
      first.forEach((i) => assert.ok(E.weaveMove(g, i)));
      assert.equal(g.match, false);
      assert.equal(E.weaveMove(g, -3), false);
      assert.ok(E.weaveMove(g, action));
      assert.equal(g.left, 6);
    }
    assert.deepEqual(g.deck, before);
    while (g.left) {
      const [a, b] = Array.from(new Set(g.deck.filter(Boolean)));
      for (const i of [g.deck.indexOf(a), g.deck.indexOf(b), g.deck.lastIndexOf(a), g.deck.lastIndexOf(b)]) {
        E.weaveMove(g, i);
        assert.deepEqual(E.weave(g.key, g.log), g);
      }
      assert.ok(g.match);
      assert.equal(E.weaveMove(g, -1), false);
      assert.ok(E.weaveMove(g, -3));
    }
    assert.equal(E.weaveMove(g, 0), false);
    assert.deepEqual(E.weave(g.key, g.log), g);
  }
  assert.equal(E.weave('p0', []), null);
  assert.equal(E.weave('f6-8', [0, 0]), null);
});

test('pencil-fences · 翻边只改田块边界，保留奇偶度、内侧叉号与试画回退', () => {
  const { build, flipPlots, inspect } = require(game('pencil-fences', 'puzzle.js'));
  const grid = build(['32.', '22.', '...']),
    empty = grid.edges.map(() => 0),
    patch = [0, 1, 4, 3, 0];
  const loop = flipPlots(grid, empty, patch);
  assert.equal(loop.filter(Boolean).length, 8);
  assert.deepEqual(flipPlots(grid, loop, patch), empty);
  const marks = empty.slice();
  marks[grid.cells[0].edges[1]] = 2;
  marks[grid.cells[0].edges[0]] = 1;
  const moved = flipPlots(grid, marks, patch);
  assert.equal(moved[grid.cells[0].edges[1]], 2);
  assert.equal(moved[grid.cells[0].edges[0]], 0);
  assert.equal(flipPlots(grid, marks, [0]), null);
  for (const post of grid.vertices) {
    const parity = (a) => post.filter((i) => a[i] === 1).length % 2;
    assert.equal(parity(moved), parity(marks));
  }
  const small = build(['33']);
  assert(
    inspect(
      small,
      flipPlots(
        small,
        small.edges.map(() => 0),
        [0, 1],
      ),
    ).solved,
  );
  const fake = { getItem() {}, setItem() {} };
  const { fieldJournal } = extract(source('pencil-fences', 'journal.js'), 'fieldJournal', {
    window: { BooplandFeed: { storage: fake } },
  });
  const j = fieldJournal(),
    f = { marks: moved, undo: [], trial: { base: j.pack(marks), undo: [], redo: [] } };
  j.change(f, j.pack(marks));
  j.finishTrial(f, false);
  assert.deepEqual(plain(f.marks), marks);
  assert.equal(f.undo.length, 0);
});

test('slalom-sketch · 腾空避雪堆，起落太早太晚仍撞，空中旗门和罚时照算', () => {
  const E = require(game('slalom-sketch', 'engine.js'));
  const track = {
    ...E.order[0],
    drifts: [{ x: 0, y: 24, radius: 14 }],
    gates: [
      { x: 0, y: 20, width: 30 },
      { x: 50, y: 34, width: 30 },
    ],
  };
  const fly = E.createRun(track),
    walk = E.createRun(track);
  assert(E.jump(fly));
  assert(!E.jump(fly));
  for (let i = 0; i < 100; i++) {
    E.step(walk, 0);
    E.step(fly, -1, E.STEP, true);
    if (i < 90) assert.equal(fly.angle, 0);
  }
  assert(fly.angle < 0);
  assert.equal(fly.hit.size, 0);
  assert.equal(fly.clear.size, 1);
  assert.equal(walk.hit.size, 1);
  assert.equal(walk.clear.size, 0);
  assert(!E.jump(walk));
  assert.deepEqual(fly.results, [true, false]);
  assert.equal(fly.penalty, E.PENALTY);
  assert(E.interpolate(fly.trail, 0.38).lift > 0.95);
  for (const y of [8, 40]) {
    const short = E.createRun({ ...track, drifts: [{ x: 0, y, radius: 14 }] });
    E.jump(short);
    for (let i = 0; i < 120; i++) E.step(short, 0);
    assert.equal(short.hit.size, 1);
    assert.equal(short.clear.size, 0);
  }
  while (fly.recover) E.step(fly, 0);
  assert(E.jump(fly));
  while (!fly.finished) E.step(fly, 0);
  assert(!E.jump(fly));
});

test('clockmakers-bench · 12 套双档的两路均可试转，轴数限制正好排除部分双解', () => {
  const { ClockBench: B } = extract(
    source('clockmakers-bench', 'mechanism.js') + '\nconst ClockBench=window.ClockBench;',
    'ClockBench',
    { window: {} },
  );
  assert.equal(B.shifts.length, 12);
  for (const { number, limit, plans } of B.shifts) {
    const [a, b] = plans.map((o) => {
      const fits = [];
      B.enumerate(o, (parts, state) => {
        if (state.result === 'ok') fits.push(parts.slice());
      });
      return fits;
    });
    assert(a.length && b.length, 'both settings must be reachable');
    assert.equal(plans[0].nodes, plans[1].nodes);
    const counts = a.flatMap((f) => b.map((g) => B.differences(f, g).length));
    assert.equal(Math.min(...counts), limit, 'tight budget for #' + number);
    assert(Math.max(...counts) > limit, 'must coordinate parts for #' + number);
  }
});

test('echo-maze · 扇形回声双倍视距，晶石限制在原半径内，保留旧日记和 78 张最短路线', () => {
  const { EchoMaze: E } = extract(
    ['maps', 'surveys', 'maze'].map((f) => source('echo-maze', f + '.js')).join('\n'),
    'EchoMaze',
  );
  const g = E.start(0);
  assert(!E.emit(g, 0, 'bad'));
  assert.equal(g.charges, 3);
  assert(E.emit(g, 0, 'right'));
  assert.equal(g.log, 'R');
  assert.equal(E.sight(g, 7, 3), 1);
  assert.equal(E.walkPath(g, { x: 7, y: 3 }, 10.5).length, 6);
  assert.equal(E.sight(g, 1, 1), 0);
  assert.equal(E.sight(g, 3, 1), 1);
  const items = [
    { v: '+', bit: 1, x: 4, y: 3 },
    { v: '+', bit: 2, x: 1, y: 1 },
    { v: '+', bit: 4, x: 7, y: 3 },
  ];
  assert.equal(E.range({ items }, g.player, 'right'), 1);
  assert.equal(E.range({ items }, g.player), 3);
  assert.equal(E.replay(0, 'pRrL').steps, 1);
  assert.equal(E.replay(0, 'pRrLU'), null);
  assert.equal(E.replay(0, 'RrL').casts[1].dir, 'left');
  for (const k of [...Array(78).keys(), '2026-12-29']) {
    const best = E.solve(E.start(k));
    assert(best?.won, String(k));
    assert(E.replay(k, best.log).won);
  }
});

test('five-dice-scorebook · 18 张三行转骰每张 243 种转法恰有一解，且列内点数守恒', () => {
  const { DiceStrategy: D } = extract(
    ['scorebook', 'strategy'].map((f) => source('five-dice-scorebook', f + '.js')).join('\n'),
    'DiceStrategy',
  );
  assert.equal(D.reels.length, 18);
  for (const puzzle of D.reels) {
    const wins = [];
    let bait = 0;
    for (let n = 0; n < 243; n++) {
      const shifts = Array.from({ length: 5 }, (_, i) => Math.floor(n / 3 ** i) % 3);
      const rows = D.align(puzzle, shifts);
      assert(rows.every((r, i) => r.dice.every((x, j) => puzzle.rows[(i + 3 - shifts[j]) % 3][j] === x)));
      const met = rows.filter((r) => r.met).length;
      if (met === 3) wins.push(shifts);
      if (met === 2) bait++;
    }
    assert.equal(wins.length, 1);
    assert(wins[0].filter(Boolean).length >= 2);
    assert(bait > 0);
  }
});

test('seven-day-island · 营地换班使今明同位骰守恒，连续换班、重演与损坏草稿', () => {
  const G = require(game('seven-day-island', 'island.js')),
    s = G.newVoyage(),
    untouched = plain(s.chart);
  assert(!G.trade(s, 2));
  s.tasks = ['camp', 'wood', 'water'];
  G.endDay(s);
  s.skill = 0;
  assert(!G.trade(s, 1));
  s.skill = null;
  assert(!G.trade(s, 0));
  assert(G.trade(s, 1));
  assert.deepEqual(G.hand(s), [2, 3, 6]);
  assert.deepEqual(G.conditions(s, 3).dice, [2, 5, 4]);
  let bad = G.save(s);
  bad.draft.skill = 1;
  assert.equal(G.restore(bad), null);
  for (const day of [2, 3, 4, 5, 6, 7]) {
    assert.equal(s.day, day);
    if (day >= 3 && day <= 6) assert.equal(G.trade(s, 1), s.chart[day].dice[1] !== 5);
    const [a, b, c] = G.hand(s);
    if (day === 7) {
      assert(!G.trade(s, 1));
      assert.equal(b, 5);
    }
    s.tasks = ['food', 'water', 'food'];
    if (day === 5) s.tasks = ['water', 'food', 'food'];
    assert.deepEqual(G.restore(G.save(s)), s);
    G.endDay(s);
  }
  assert.deepEqual(s.chart, untouched);
  assert.deepEqual(G.restore(G.save(s)), s);
  const invalid = G.save(s);
  invalid.log.at(-1).trade = 0;
  assert.equal(G.restore(invalid), null);
});

test('pencil-bridges · 改接与双向换边遵守容量、交叉、连通、撤销和回放', () => {
  const E = require(game('pencil-bridges', 'engine.js')),
    levels = require(game('pencil-bridges', 'levels.js'));
  const p = E.build(levels[2]);
  const s = { ...E.createSession(p), values: [1, 0, 0, 0, 0, 1] };
  const moved = E.reroute(p, s, 0, null, 5);
  assert(moved.ok);
  assert.deepEqual(moved.session.values, [0, 1, 0, 1, 0, 0]);
  assert.deepEqual(moved.analysis.degrees, E.analyze(p, s.values).degrees);
  assert.equal(moved.session.moves, 4);
  assert.equal(moved.session.hints, 0);
  let run = E.restoreSession(p, moved.session);
  assert.deepEqual(run, moved.session);
  for (let i = 0; i < 4; i++) run = E.undo(p, run).session;
  assert.deepEqual(s.values, run.values);
  const pin = E.reroute(p, s, 0, 4);
  assert.deepEqual(pin.session.values, [0, 1, 0, 0, 0, 1]);
  const blocked = { ...s, values: [1, 0, 0, 1, 0, 1] };
  assert.equal(E.reroute(p, blocked, 0, 5).ok, false);
  assert.equal(E.reroute(p, blocked, 0, 5).session, blocked);
  const cross = E.build({
    islands: [
      [0, 0, 3],
      [0, 1, 3],
      [4, 1, 3],
      [2, 0, 3],
      [2, 3, 3],
    ],
  });
  const fixed = E.connect(cross, E.createSession(cross), 0, 1).session;
  const test = E.connect(cross, fixed, 3, 4).session;
  const edge = cross.incident[0].find((i) => test.values[i]);
  assert.equal(E.reroute(cross, test, edge, 2).error, 'crossing');
  assert.equal(E.reroute(cross, test, edge, 2).session, test);
});

test('ink-poker · 双手预排包含首动、复写和余牌概率，不读取牌堆顺序也不代打下一手', () => {
  const E = require(game('ink-poker', 'engine.js')),
    { planHands } = require(game('ink-poker', 'session.js'));
  const s = E.newGame('MAKEREADY');
  s.stamps = ['dawn', 'echo', 'margin'];
  s.stage = 3;
  const a = s.hand.slice(0, 2),
    b = [s.hand[2]],
    before = E.clone(s);
  const plan = planHands(s, a, b);
  assert(plan.first.ok && plan.second.ok);
  assert.equal(plan.draws, 2);
  assert.deepEqual(planHands({ ...s, draw: s.draw.slice().reverse() }, a, b), plan);
  assert.deepEqual(s, before);
  const after = E.clone(s);
  assert(E.play(after, a).ok);
  assert.equal(after.phase, 'play');
  assert.deepEqual(E.preview(after, b), plan.second);
  assert.equal(plan.total, after.score + E.preview(after, b).score);
  let pairs = 0,
    hits = 0;
  const improves = (id) => E.preview({ ...after, hand: [...b, id] }, [...b, id]).score > plan.second.score;
  s.draw.forEach((id, i) =>
    s.draw.slice(i + 1).forEach((other) => {
      pairs++;
      if (improves(id) || improves(other)) hits++;
    }),
  );
  assert(Math.abs(plan.probability - hits / pairs) < 1e-12);
  assert(!planHands(s, a, a).second.ok);
  assert(!planHands({ ...s, handsLeft: 1 }, a, b).second);
  assert(planHands({ ...s, score: E.target(s) - 1 }, a, b).done);
});

test('paper-spire · 折角消耗剩余能量和一个抽牌位，经历洗牌仍保留同一张', () => {
  const E = require(game('paper-spire', 'engine.js'));
  for (const lens of [false, true]) {
    const s = E.createGame('turn');
    if (lens) s.relics.push('lens');
    assert(E.dispatch(s, { type: 'enter', lane: 0 }).ok);
    const uid = s.battle.hand.at(-1);
    const before = E.clone(s);
    for (const keep of [null, undefined, -1, [uid], String(uid), s.battle.draw[0]]) {
      assert(!E.dispatch(s, { type: 'endTurn', keep }).ok);
      assert.deepEqual(s, before);
    }
    s.player.energy = 0;
    assert.equal(E.dispatch(s, { type: 'endTurn', keep: uid }).error, 'energy');
    assert.equal(s.battle.turn, 1);
    s.player.energy = 1;
    for (let n = 2; n <= 5; n++) {
      const normal = E.clone(s);
      E.dispatch(normal, { type: 'endTurn' });
      assert(E.dispatch(s, { type: 'endTurn', keep: uid }).ok);
      assert.equal(s.battle.turn, n);
      assert.equal(s.battle.hand[0], uid);
      assert.equal(s.battle.hand.length, lens ? 6 : 5);
      assert.deepEqual(s.player, normal.player);
      assert.deepEqual(s.stats, normal.stats);
      assert.deepEqual(E.restore(E.serialize(s)), s);
    }
    assert(E.dispatch(s, { type: 'play', uid, target: 0 }).ok);
  }
});

test('summit-journal · 换脚开放跨层，增加真实步数，保留休息、物资和绳索状态', () => {
  const E = require(game('summit-journal', 'engine.js'));
  for (const kit of E.KITS)
    for (const seed of [1, 17423, 3434]) {
      const s = E.newGame(seed);
      E.leaveCamp(s, 'balanced', kit);
      assert.equal(E.otherBoot(s), null);
      assert(E.grip(s, 'h1'));
      assert(!E.pivot(s, 'fh1R'));
      assert(E.step(s, 'fh1L'));
      assert(!E.isLeap(s, 'h3'));
      E.piton(s);
      E.rest(s);
      const boot = E.otherBoot(s),
        old = structuredClone(s);
      assert(boot.launch);
      for (const id of [null, [boot.id], s.foot, 'fh0L']) assert(!E.pivot(s, id));
      assert.deepEqual(s, old);
      assert(E.pivot(s, boot.id));
      assert.equal(s.moves, old.moves + 1);
      assert.equal(s.weatherClock, old.weatherClock + 2);
      assert.equal(s.stamina, old.stamina - boot.cost);
      for (const key of ['rng', 'hold', 'anchor', 'rested', 'collected', 'inventory'])
        assert.deepEqual(s[key], old[key]);
      assert.equal(E.recovery(s), 0);
      const saved = E.load(E.serialize(s));
      assert(E.isLeap(saved, 'h3'));
      assert(E.grip(saved, 'h3'));
      assert(E.step(saved, E.targets(saved)[0].id));
      assert.equal(saved.hold, 'h3');
      const tired = { ...old, stamina: boot.cost };
      assert(E.pivot(tired, boot.id));
      assert.equal(tired.last, 'caught');
      assert.equal(tired.foot, old.foot);
    }
});

test('card-shop-notebook · 拼包整单成交或整单退回，货架常价不变，库存、毛利和账目相符', () => {
  const E = require(game('card-shop-notebook', 'engine.js'));
  let wins = 0,
    misses = 0;
  for (let seed = 1; seed <= 100; seed++) {
    const s = E.create(seed);
    E.act(s, 'start');
    const g = E.currentGuest(s),
      old = structuredClone(s);
    const q = {
      set: 1 - g.set,
      pair: g.set,
      price: Math.ceil(g.budget / 2),
      second: Math.floor(g.budget / 2),
    };
    for (const patch of [
      { pair: q.set },
      { set: 2 },
      { pair: [g.set] },
      { second: q.second + 1 },
      { price: 0 },
      { price: 1.5 },
    ]) {
      assert(!E.act(s, 'bundle', { ...q, ...patch }).ok);
      assert.deepEqual(s, old);
    }
    if (g.quantity === 1) {
      assert(!E.act(s, 'bundle', q).ok);
      continue;
    }
    const quote = E.bundle(s, q);
    assert.equal(quote.probability, E.demand(s, q.set, q.price) * E.demand(s, g.set, q.second));
    assert.deepEqual(s, old);
    const result = E.act(s, 'bundle', q);
    assert(result.ok);
    assert.equal(s.guest, 1);
    const bought = Number(result.sold > 0);
    if (bought) wins++;
    else misses++;
    assert.deepEqual(s.prices, old.prices);
    assert.deepEqual(s.ledger.sold, [bought, bought, 0, 0]);
    assert.equal(s.daily.margin, bought * quote.margin);
    assert.equal(s.daily.fair, bought);
    assert.equal(s.daily.hearts, bought);
    assert.equal(s.cash, old.cash + bought * g.budget);
    assert.deepEqual(E.load(E.save(s)), s);
  }
  assert(wins > 0 && misses > 0);
});

test('skybound-caravan · 仅能从抽牌堆换取已装相邻模块的一张牌，次数和牌序跨存档保持', () => {
  const E = require(game('skybound-caravan', 'engine.js'));
  const s = E.create('LINK');
  E.dispatch(s, { type: 'enter', lane: 1 });
  const b = s.battle,
    before = E.copy(s),
    index = 1;
  assert.deepEqual(
    E.linkedCards(s, index).map((c) => c.id),
    ['swoop', 'salvo', 'fuse'],
  );
  assert.deepEqual(E.linkedCards(s, 0), []);
  for (const uid of ['2:1', 'b5', ['3:0'], 3, null, '1:1']) {
    assert(!E.dispatch(s, { type: 'link', index, uid }).ok);
    assert.deepEqual(s, before);
  }
  assert(E.dispatch(s, { type: 'link', index, uid: '3:0' }).ok);
  assert.equal(b.hand[index].id, 'salvo');
  assert.equal(b.exhaust[0].id, 'boost');
  assert.deepEqual(
    b.draw,
    before.battle.draw.filter((c) => c.uid !== '3:0'),
  );
  assert.equal(s.rng, before.rng);
  assert.equal(s.stats.cards, 0);
  assert.equal(b.energy, before.battle.energy);
  const saved = E.decode(E.encode(s));
  assert(saved);
  assert(!E.dispatch(saved, { type: 'link', index: 2, uid: '3:1' }).ok);
  assert(E.dispatch(saved, { type: 'end' }).ok);
  assert.equal(saved.battle.linked, false);
  assert(!E.decode(E.encode({ ...s, battle: { ...b, linked: 'true' } })));
  delete before.battle.linked;
  assert(E.decode(E.encode(before)));
  const isolated = E.create('LINK');
  assert(E.dispatch(isolated, { type: 'place', uid: 2, x: 5, y: 2, rot: 0 }).ok);
  E.dispatch(isolated, { type: 'enter', lane: 1 });
  assert.deepEqual(E.linkedCards(isolated, index), []);
});
