'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const game = (slug, ...names) => path.resolve(__dirname, '../games', slug, ...names);

test('curve-kick · 移动人墙按出脚时刻截球，同一脚直射可以从两侧穿过', () => {
  const dir = game('curve-kick');
  const E = require(path.join(dir, 'pitch.js'));
  const c = { ...E.courses[0], d: 20, n: 3, skill: 0, kx: 0, shift: 0, patrol: true };
  const kick = (startAt, forecast = false) => E.simulate({ ...c, startAt }, E.initial(), forecast);
  for (const [t, no] of [
    [0, true],
    [0.8, false],
    [2, true],
    [3.2, false],
  ]) {
    const real = kick(t),
      preview = kick(t, true);
    assert.equal(real.win, !no);
    assert.equal(preview.reason, real.reason);
    assert.deepEqual(real.events, kick(t).events);
    if (no) assert.equal(real.reason, 'wall');
  }
  assert.equal(E.wall({ ...c, patrol: false, startAt: 0.8 }, 0)[1].x, 0);
  assert.ok(Math.abs(E.wall({ ...c, startAt: E.period / 4 }, 0)[1].x - E.reach) < 1e-9);
});

test('spotless-cat · 滚球会翻动沿途地毯，十二个最短解均离不开中途翻毯', () => {
  const dir = game('spotless-cat');
  const src = fs
    .readFileSync(path.join(dir, 'game.js'), 'utf8')
    .replaceAll('\r\n', '\n')
    .split('const el = id => document')[0];
  const { specials, options, boot, done, stamp, solve, applyRecipe, newRecipe } = Function(
    src + ';return {specials,options,boot,done,stamp,solve,applyRecipe,newRecipe}',
  )();
  assert.equal(specials.length, 12);
  for (const [i, l] of specials.entries()) {
    assert.deepEqual(applyRecipe(newRecipe(1, 36 + i)), l);
    const pathToWin = solve(l, boot(l));
    assert.equal(pathToWin.length, l.par);
    assert(
      done(
        l,
        pathToWin.reduce((s, k) => options(l, s)[k], boot(l)),
      ),
    );

    const seen = new Set(),
      q = [[boot(l), 0]];
    for (const [s, n] of q) {
      if (seen.has(stamp(s))) continue;
      seen.add(stamp(s));
      assert(!done(l, s));
      if (n === l.par) continue;
      for (const v of Object.values(options(l, s))) {
        const d = v.yarn - s.yarn;
        const skips = l.rugs.some(
          (a) => d && (Math.abs(d) < l.w || (a - s.yarn) % l.w === 0) && (a - s.yarn) * (a - v.yarn) < 0,
        );
        if (!skips) q.push([v, n + 1]);
      }
    }
  }
  const a = specials[0],
    s = boot(a),
    u = options(a, s).up;
  assert.equal(u.yarn, 3);
  assert.equal(s.marks ^ u.marks, 6);
  assert.equal(options({ ...a, rolling: false }, s).up.yarn, 7);
});

test('edge-tunnels · 紫盘要同一拍出洞，12 关若去掉齐拍要求都会缩短', () => {
  const dir = game('edge-tunnels');
  const src = fs
    .readFileSync(path.join(dir, 'game.js'), 'utf8')
    .replaceAll('\r\n', '\n')
    .split('const el = id => document')[0];
  const { specials, options, boot, done, stamp, solve, applyRecipe, newRecipe } = Function(
    src + ';return {specials,options,boot,done,stamp,solve,applyRecipe,newRecipe}',
  )();
  assert.equal(specials.length, 12);
  for (const [i, l] of specials.entries()) {
    assert.deepEqual(applyRecipe(newRecipe(1, 36 + i)), l);
    const pathToWin = solve(l, boot(l));
    assert.equal(pathToWin.length, l.par);
    assert(
      done(
        l,
        pathToWin.reduce((s, k) => options(l, s)[k], boot(l)),
      ),
    );

    const open = { ...l, targets: l.targets.map(([r, k]) => [r, k === 3 ? 2 : k]) };
    assert(solve(open, boot(open)).length + 2 <= l.par);
    let s = boot(l);
    for (const a of pathToWin) {
      const next = options(l, s)[a];
      l.targets.forEach(([row, col], k) => {
        if (col === 3 && (s.mask ^ next.mask) & (1 << k)) {
          assert.deepEqual(s.clock, [1, 1]);
          assert.deepEqual(next.rows, [row, row]);
        }
      });
      s = next;
    }
  }
  const l = specials[0],
    waiting = { ...boot(l), clock: [2, 1] };
  const u = options(l, waiting).lower;
  assert.deepEqual(u.rows, [2, 2]);
  assert.equal(u.mask & 1, 0);
});

test('tug-trick · 摔倒后的抢绳窗口只接受一次重新按下，太早、太迟和重复按压都无效', () => {
  const dir = game('tug-trick');
  const src = fs.readFileSync(path.join(dir, 'game.js'), 'utf8').replaceAll('\r\n', '\n');
  const part = src
    .slice(src.indexOf('  function create('), src.lastIndexOf('  boot(window.'))
    .replace('actions: controls,', 'actions: controls, read:i=>({...arms[i]}),');
  const create = Function(
    'const tour=0,shuffle=0,spark=()=>{};' +
      src.slice(src.indexOf('  function seed('), src.indexOf('  function group(')) +
      part +
      ';return create',
  )();
  function fall() {
    const g = create(0, true);
    const tick = (n) => {
      for (let i = 0; i < n; i++) g.update(1 / 120);
    };
    g.action(1, true);
    tick(54);
    g.action(0, true);
    tick(40);
    g.action(0, false);
    assert(g.read(1).stun > 1);
    return { g, tick };
  }
  for (const [duration, ok] of [
    [10, false],
    [30, true],
    [70, true],
    [91, false],
  ]) {
    const { g, tick } = fall();
    g.action(1, false);
    tick(duration);
    g.action(1, true);
    const a = g.read(1);
    assert.equal(a.grab, ok);
    if (ok) {
      assert.equal(a.stun, 0);
      assert(a.fatigue >= 0.68);
    }
    if (duration === 10) {
      g.action(1, false);
      tick(30);
      g.action(1, true);
      assert(!g.read(1).grab);
    }
  }
  const { g, tick } = fall();
  tick(34);
  g.action(1, true, 'alternate');
  assert.equal(g.read(1).grab, false);
});

test('chalk-rally · 拖动旧挡板替换原槽，预览不动真球，第三次新画仍淘汰最早一笔', () => {
  const dir = game('chalk-rally');
  const src = fs.readFileSync(path.join(dir, 'game.js'), 'utf8').replaceAll('\r\n', '\n');
  const part = src
    .slice(src.indexOf('  function create('), src.lastIndexOf('  boot(window.'))
    .replace('key: steer,', 'key: steer, read:()=>({pads,turn,active,orb,ghost,blocked,won,replacing}),');
  const create = Function(
    'tour',
    'const shuffle=0,green=1,salmon=2,spark=()=>{};' +
      src.slice(src.indexOf('  const clamp ='), src.indexOf('  function group(')) +
      part +
      ';return create',
  );

  const rally = create(0)(0, true),
    k = (v) => rally.key(v, true);
  for (let i = 0; i < 4; i++) {
    k('Digit0');
    if (i === 2) k('ArrowDown');
    k('Enter');
    for (let n = 0; n < 500 && !rally.read().active; n++) rally.update(1 / 120);
    assert.equal(rally.read().turn, (i + 1) % 2);
    assert(rally.read().active);
  }
  const pair = rally.read().pads[0],
    first = pair[0],
    second = pair[1],
    ball = { ...rally.read().orb };
  rally.down(first.x, first.y, 8);
  rally.move(90, 405, 8);
  assert.deepEqual(rally.read().orb, ball);
  assert.equal(rally.read().ghost.x, 39 + first.w);
  assert.equal(pair[0], first);
  rally.up(90, 405, 8);
  assert.equal(pair[1], second);
  assert.equal(pair[0].x, 39 + first.w);
  assert.equal(pair.length, 2);
  for (let i = 0; i < 2; i++) {
    for (let j = 0; j < 550 && !rally.read().active && rally.read().won < 0; j++) rally.update(1 / 120);
    k('Digit0');
    k('Enter');
  }
  assert.equal(pair[0], second);
  assert.equal(pair.length, 2);
  const star = create(1)(0, true);
  star.key('Digit0', true);
  for (let i = 0; i < 10; i++) star.key('ArrowUp', true);
  assert(star.read().ghost.y >= 298);
  star.cancel();
  assert(!star.read().ghost);
});

test('pearl-loop · 线头接力 18 局按真实断口续抽，最优解逐步核对，翻面、锁和原局独立', () => {
  const dir = game('pearl-loop');
  const E = require(path.join(dir, 'game.js')),
    T = require(path.join(dir, 'levels.js')).trials;
  assert.equal(T.length, 18);
  let harder = 0,
    stuck = 0;
  for (const row of T) {
    const s = E.start(row),
      original = E.start(row.slice(0, 4)),
      best = E.solve(original);
    assert.equal(E.solve(s), row[2]);
    assert.equal(E.solve(original), best);
    if (best < row[2]) harder++;
    function visit(a) {
      if (!a.ring.length) {
        assert.equal(a.end, 1);
        return 0;
      }
      const open = a.ring.filter((v, i) => !v[2] && (!a.used || !i || i === a.ring.length - 1)).map((v) => v[1]);
      assert.deepEqual(E.moves(a), open);
      if (!open.length) {
        assert.equal(a.end, -1);
        stuck++;
        return 99;
      }
      return Math.min(99, ...open.map((m) => 1 + visit(E.apply(a, m))));
    }
    assert.equal(visit(s), row[2]);
    let at = s;
    while (!at.end) {
      const m = E.hint(at);
      assert(E.moves(at).includes(m));
      at = E.apply(at, m);
    }
    assert.equal(at.end, 1);
    assert.equal(at.used, row[2]);
    assert.equal(E.stars(at), 3);
  }
  assert(harder >= 15);
  assert(stuck > 0);
});

test('wind-duel · 回头潮 18 局都有唯一必胜首步，反转纳入判和与对手搜索', () => {
  const dir = game('wind-duel');
  const E = require(path.join(dir, 'game.js')),
    T = require(path.join(dir, 'levels.js')).trials;
  assert.equal(T.length, 18);
  for (const row of T) {
    const s = E.start(row),
      scores = E.policy(s),
      distance = 512 - scores[E.key(s)];
    const still = E.start(row.filter((x) => x !== 'tide'));
    assert.equal(E.policy(still)[E.key(still)], 0);
    assert.notEqual(E.key(s), E.key({ ...s, ebb: true }));
    assert.equal(E.moves(s).filter((m) => scores[E.key(E.apply(s, m))] < 0).length, 1);
    let at = s,
      eddy = 0;
    // Check every possible defence until a forced arrival, with the new phase.
    function forced(a, remain) {
      if (a.end) return a.end === 1;
      if (!remain) return false;
      const options = a.turn ? E.moves(a) : [E.hint(a)];
      return options.every((m) => {
        const b = E.apply(a, m);
        assert.equal(b.ebb, b.pos.some((x, i) => x === a.pos[i]) ? !a.ebb : a.ebb);
        return forced(b, remain - 1);
      });
    }
    assert(distance >= 3 && distance <= 15);
    assert(forced(s, distance));
    while (!at.end && at.ply <= distance) {
      if (at.ebb && at.pos.some((p) => at.swirls.includes(p))) eddy++;
      at = E.apply(at, E.hint(at));
    }
    assert(eddy > 0);
    assert.equal(at.end, 1);
    assert.equal(at.ply, distance);
  }
  const begin = E.start(T[0]),
    a = E.apply(begin, 3);
  assert.deepEqual(a.pos, [8, 4]);
  assert.deepEqual(E.shift(a, 1), [9, 0]);
  assert.deepEqual(E.shift({ ...a, ebb: false }, 1), [9, 8]);
});

test('first-strike · 回身盾的唯一获胜排法都要在出拳前被击中，逐帧保留转向与心数', () => {
  const dir = game('first-strike');
  const E = require(path.join(dir, 'game.js')),
    T = require(path.join(dir, 'levels.js')).trials;
  assert.equal(T.length, 18);
  for (const row of T) {
    const s = E.start(row),
      shield = s.team.findIndex((v) => Math.abs(v) === 2);
    assert(shield >= 0);
    const seen = new Set(),
      wins = new Set();
    const visit = (a) => {
      const id = a.order.join('') + '/' + a.used;
      if (seen.has(id)) return;
      seen.add(id);
      const b = E.battle(a);
      if (b.won) {
        assert.equal(a.used, s.limit);
        assert.equal(a.end, 1);
        wins.add(a.order.join(''));
        const first = b.frames.findIndex((f) => f.pivoted);
        assert(first >= 0);
        const turn = b.frames.slice(first + 1).find((f) => f.id === shield);
        assert(turn && turn.target !== -1);
        assert.equal(Math.sign(turn.target - shield), -Math.sign(s.team[shield]));
        assert.equal(E.battle({ ...a, pivot: false }).won, false);
        assert.equal(b.frames[first].hp[shield], 1);
        assert.equal(b.frames[first].target, shield);
      }
      if (!a.end) for (const m of E.moves(a)) visit(E.apply(a, m));
    };
    visit(s);
    assert.equal(wins.size, 1);
    let a = s;
    while (!a.end) {
      const m = E.hint(a);
      assert(E.moves(a).includes(m));
      a = E.apply(a, m);
    }
    assert.equal(a.end, 1);
    assert.deepEqual(a.final, E.battle(a).frames.at(-1));
  }
});

test('pocket-wyrm · 紫果让头尾互换，18 局均有唯一吃法，必须穿袋、挪行李和从新头继续', () => {
  const dir = game('pocket-wyrm');
  const E = require(path.join(dir, 'game.js')),
    T = require(path.join(dir, 'levels.js')).trials;
  assert.equal(T.length, 18);
  for (const row of T) {
    let s = E.start(row);
    assert.equal(E.hint(E.start(row.slice(0, 5))), null);
    const count = (a) => (a.end ? +(a.end === 1) : E.moves(a).reduce((n, m) => n + count(E.apply(a, m)), 0));
    assert.equal(count(s), 1);
    let jumps = 0,
      moves = 0,
      swaps = 0;
    while (!s.end) {
      const m = E.hint(s);
      assert(E.moves(s).includes(m));
      const before = JSON.stringify(s),
        a = E.apply(s, m);
      assert.equal(JSON.stringify(s), before);
      assert.equal(a.dir, m < 4 ? m : s.dir);
      if (m >= 4) moves++;
      if (a.path.some((i) => a.gates.includes(i))) jumps++;
      if (a.meal === '+') {
        assert(!a.end);
        assert.deepEqual(a.body, s.body.slice().reverse());
        swaps++;
      } else assert.deepEqual(a.body.slice(1), s.body);
      assert.equal(a.body[0], a.head);
      assert.deepEqual(
        a.body.slice().sort((x, y) => x - y),
        [...a.board].flatMap((v, i) => (v === 'o' ? [i] : [])),
      );
      s = a;
    }
    assert.equal(s.end, 1);
    assert.equal(s.eaten, s.par);
    assert(moves && jumps && swaps);
  }
});

test('foam-kitten · 挑花针只能拉已有表色，取样深度决定行程，奶量不足时精确收尖', () => {
  const dir = game('foam-kitten');
  const src = fs.readFileSync(path.join(dir, 'game.js'), 'utf8').replaceAll('\r\n', '\n');
  const code =
    src.slice(src.indexOf('const pi ='), src.indexOf('const clone =')) +
    src.slice(src.indexOf('function pigmentAt('), src.indexOf('function add(x, y)'));
  function tools(S) {
    const U = {},
      alerts = [];
    const { pigmentAt, beginPull, pull } = Function(
      'S',
      'U',
      'flash',
      'r',
      'limit',
      code + ';return {pigmentAt,beginPull,pull}',
    )(
      S,
      U,
      (k) => alerts.push(k),
      154,
      () => 1250,
    );
    return { pigmentAt, beginPull, pull, alerts, U };
  }
  const S = {
    lines: [
      [
        false,
        [
          [-35, 0, 18],
          [35, 0, 10],
        ],
      ],
      [2, [[0, 0, 4]]],
    ],
    used: 1240,
  };
  const { pigmentAt, beginPull, pull, alerts, U } = tools(S);
  assert.equal(pigmentAt(S.lines, 0, 0).pigment, 2);
  assert.equal(pigmentAt(S.lines, 0, 6).pigment, false);
  assert.equal(pigmentAt(S.lines, 0, 6).width, 8);
  beginPull(0, 100);
  assert.deepEqual(alerts, ['dip']);
  assert.equal(S.lines.length, 2);
  beginPull(0, 6);
  pull(0, 6);
  assert.equal(S.lines.length, 2);
  pull(80, 6);
  assert.equal(S.used, 1250);
  assert.equal(S.lines.length, 3);
  assert.equal(S.lines[2][0], false);
  assert.equal(S.lines[2][1].at(-1)[2], 0.55);
  assert(U.pull.route.at(-1)[2] <= 13);
  const end = JSON.stringify(S);
  pull(120, 80);
  assert.equal(JSON.stringify(S), end);
  const a = tools(S);
  a.beginPull(-35, 0);
  assert.deepEqual(a.alerts, ['short']);
  a.beginPull(0, -3);
  a.pull(20, -3);
  assert.equal(S.lines.at(-1)[0], 2);
  assert.equal(S.used, 1250);
});
