'use strict';
// Run with node --test tests/middle-351-400.test.cjs
// Isolate browser-only engines in a VM. Their state stays private in the shipped game.
const { test } = require('node:test'),
  assert = require('node:assert/strict');
const fs = require('node:fs'),
  path = require('node:path'),
  vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const filename = (slug, file) => path.join(root, 'games', slug, file + '.js');
const source = (slug, file = 'game') => fs.readFileSync(filename(slug, file), 'utf8').replaceAll('\r\n', '\n');
const load = (slug, file = 'game') => require(filename(slug, file));
function evalGame(slug, files, code, vars = {}) {
  const ctx = { ...vars };
  ctx.window = ctx;
  const engine = files.map((f) => source(slug, f)).join('\n;\n');
  return vm.runInNewContext(engine + '\n;' + code, ctx);
}
function section(slug, a, b, f = 'game') {
  const s = source(slug, f),
    start = s.indexOf(a),
    end = s.indexOf(b, start + a.length);
  assert(start >= 0 && end > start, slug + ' ' + a);
  return s.slice(start, end);
}
const clean = (data) => JSON.parse(JSON.stringify(data));

test('klondike · 暂存格残局', () => {
  const slug = 'klondike';
  const E = load(slug, 'engine');
  function solve(p, memo = new Map()) {
    if (p.ends.every((n) => n === 13)) return { best: 0, wins: 1 };
    const k = p.piles.map((a) => a.length).join('') + '/' + p.tray;
    if (memo.has(k)) return memo.get(k);
    const choices = [],
      opt = [];
    let best = 99,
      wins = 0;
    for (let c = 0; c < 4; c++) {
      const n = E.finishMove(p, c);
      if (!n) continue;
      const r = solve(n, memo),
        cost = r.best + Number(p.tray == null && n.tray != null);
      if (r.wins) choices.push(c);
      if (cost < best) {
        best = cost;
        opt.length = 0;
        wins = 0;
      }
      if (cost === best) {
        wins += r.wins;
        opt.push(c);
      }
    }
    const out = { choices, opt, best, wins };
    memo.set(k, out);
    return out;
  }
  assert.equal(E.finishes.length, 24);
  for (let i = 0; i < 24; i++) {
    let s = E.finishDeal(i);
    assert.equal(new Set(s.piles.flat()).size, 12);
    const r = solve(s);
    assert.equal(r.choices.length, 1);
    assert.equal(r.best, i < 6 ? 2 : i < 16 ? 3 : 4);
    for (let j = 0; j < 12; j++) {
      const prev = JSON.stringify(s),
        a = E.finishMove(s, solve(s).opt[0]);
      assert.equal(JSON.stringify(s), prev);
      assert.equal(a.piles.flat().length, 11 - j);
      s = a;
    }
    assert(s.ends.every((n) => n === 13));
    assert.equal(s.tray, null);
  }
});

test('sky-traffic · 航点变速指令', () => {
  const slug = 'sky-traffic';
  const E = load(slug, 'engine'),
    s = E.newCampaign(),
    p = s.planes[0];
  E.setRoute(s, p.id, [
    { x: p.x, y: 245 },
    { x: p.x, y: 390 },
  ]);
  for (let i = 0; i < 3; i++) assert(E.cycleOrder(s, p.id, 0));
  const raw = E.serialize(s);
  assert.equal(E.deserialize(raw).planes[0].route[0].outbound, 2);
  assert.equal(E.deserialize(raw.replace('"outbound":2', '"outbound":4')), null);
  const landing = E.deserialize(raw);
  assert(E.assignLanding(landing, p.id, 'A', p.route));
  assert.equal(landing.planes[0].route[0].outbound, 2);
  assert(!E.cycleOrder(landing, p.id, landing.planes[0].route.length - 1));
  s.paused = false;
  assert(!E.cycleOrder(s, p.id, 0));
  for (let i = 0; i < 3; i++) E.step(s, 1);
  assert.equal(p.speedMode, 0);
  const v = p.speed;
  E.step(s, 1);
  E.step(s, 1);
  assert.equal(p.speedMode, 2);
  assert(p.speed > v && p.speed < E.TYPES[p.type].max);
});

test('animal-link · 潮汐连线', () => {
  const slug = 'animal-link';
  const E = load(slug, 'engine');

  const start = ['a', null, 'b', null, 'c', null, null, 'd', null];
  const sweep = (i) => {
    const v = start.slice();
    E.sweep(v, 3, i);
    return v.map((x) => x || '.').join('');
  };
  assert.equal(sweep(0), 'ab.c..d..');
  assert.equal(sweep(1), '....c.adb');
  assert.equal(sweep(2), '.ab..c..d');
  assert.equal(sweep(5), 'acb.d....');
  const b = ['x', 'x', 'y', 'z', 'y', 'z'];
  const a = b.slice();
  a[0] = a[1] = null;
  const c = a.slice();
  E.sweep(a, 3, 0);
  E.sweep(c, 3, 1);
  assert.notDeepEqual(a, c);
  assert(E.suggest(b, 2, 3, 0, true));
});

test('reverse-command · 回声挑战', () => {
  const slug = 'reverse-command';
  const E = load(slug, 'engine'),
    g = E.newGame('echo', 21),
    h = E.newGame('echo', 21);
  let prev;
  const types = new Set();
  for (let i = 0; i < 24; i++) {
    const q = E.nextQuestion(g);
    assert.deepEqual(q, E.nextQuestion(h));
    assert.equal(q.id, prev || q.next);
    types.add(q.type);
    if (i === 4) {
      E.advanceClock(g, g.questionLimit);
      assert(E.answer(g, E.target(q)).timeout);
    } else assert(E.answer(g, E.target(q)).correct);
    E.answer(h, E.target(q));
    prev = q.next;
  }
  assert.equal(types.size, 2);
  assert.equal(g.lives, 2);
  const a = E.profile('{"records":{"color":7}}');
  assert.equal(a.echoBest, 0);
  assert.equal(a.records.color, 7);
});

test('water-sort · 色签挑战', () => {
  const slug = 'water-sort';
  const E = load(slug, 'engine'),
    levels = load(slug, 'levels');
  for (const [i, l] of levels.entries()) {
    const ordinary = E.replay(l.board, l.solution);
    assert(E.won(ordinary));
    const goal = E.goal(l, i),
      tail = E.align(ordinary, goal);
    const full = l.solution.concat(tail);
    const solved = E.replay(l.board, full, goal);
    assert(E.finished(solved, goal));
    assert.equal(E.replay(l.board, [...full, ...tail, [0, 1]], goal), null);
    if (i === 0) {
      assert(tail.length > 0);
      assert.equal(E.replay(l.board, full), null);
    }
  }
});

test('forest-bomber · 踢果改道', () => {
  const slug = 'forest-bomber';
  const E = load(slug, 'engine'),
    s = E.create({ seed: 1 }),
    a = s.actors[0];
  E.start(s);
  a.x = 2;
  E.placeBomb(s);
  a.x = 1;
  const b = s.bombs[0];
  for (let i = 3; i <= 6; i++) s.tiles[1][i] = E.FLOOR;
  assert.equal(E.rollTarget(s, b).x, 6);
  s.tiles[1][3] = E.CRATE;
  assert(!E.kick(s, b));
  s.tiles[1][3] = E.FLOOR;
  s.flames.push({ x: 4, y: 1, until: 1 });
  assert.equal(E.rollTarget(s, b).x, 4);
  E.pause(s);
  assert(!E.kick(s, b));
  E.start(s);
  assert(E.kick(s, b));
  assert.equal(b.explodeAt, E.FUSE);
  assert.equal(b.x, 4);
  E.step(s, 0.02, { noAI: true });
  assert.equal(s.bombs.length, 0);
  assert(s.flames.some((f) => f.x === 5 && f.y === 1));
});

test('three-move-duel · 双局一解', () => {
  const slug = 'three-move-duel';
  const E = load(slug, 'engine');
  assert.equal(E.twins.length, 18);
  for (const [i] of E.twins.entries()) {
    const set = E.scripts.map((s) => E.challenge(i, s));
    assert.equal(set.filter((t) => t.solved).length, 1);
    assert(set.filter((t) => t.branches[0].pass).length > 1);
    assert(set.filter((t) => t.branches[1].pass).length > 1);
    assert(!E.challenge(i, []).solved);
  }
});

test('post-office-99 · 一笔排邮路', () => {
  const slug = 'post-office-99';
  const E = evalGame(slug, ['routes'], 'PostRoutes');
  for (const l of [...E.levels, ...[0, 1, 2].map((i) => E.daily('2026-12-30', i))]) {
    let ids = [l.start];
    for (const next of l.solution.ids.slice(1)) ids = E.drawStep(l, ids, next);
    assert.equal(ids.join(''), l.solution.ids);
    assert(
      E.inspect(
        l,
        ids.slice(1).map((id) => l.nodes[id]),
      ).ok,
    );
    assert.equal(E.drawStep(l, ids, ids.at(-2)).length, ids.length - 1);
    for (const road of l.roads.filter((r) => r.closed))
      assert.equal(E.drawStep(l, [road.from], road.to).length, 1);
  }
});

test('pencil-futoshiki · 双页试算', () => {
  const slug = 'pencil-futoshiki';
  const E = load(slug, 'engine'),
    p = load(slug, 'puzzles')[0],
    initial = E.createState(p),
    i = initial.values.indexOf(0);
  let a = E.enter(p, initial, i, 1, true),
    b = E.fork(p, a);
  b = E.enter(p, b, i, 2);
  b.hints = 3;
  b.elapsedMs = 600;
  const restored = E.restore(p, E.serialize(b));
  const swapped = E.fork(p, restored, 'swap');
  assert.deepEqual(swapped.notes, a.notes);
  assert.deepEqual(swapped.alternate.values, b.values);
  assert.equal(swapped.hints, 3);
  assert.equal(swapped.elapsedMs, 600);
  assert.deepEqual(E.undo(p, swapped).values, b.values);
  assert(!E.restore(p, { ...b, alternate: { notes: [-1] } }).alternate);
  assert(!E.fork(p, swapped, 'keep').alternate);
});

test('seat-harmony · 同行换座', () => {
  const slug = 'seat-harmony';
  const E = load(slug, 'engine'),
    levels = load(slug, 'levels');
  for (const l of levels)
    for (let from = 0; from < 8; from++)
      for (let mate = 0; mate < 8; mate++) {
        if (from === mate) continue;
        const s = E.createState(l);
        s.placements = [from, mate, ...l.seats.map((_, i) => i).filter((i) => i !== from && i !== mate)].slice(
          0,
          l.people.length,
        );
        const initial = s.placements.slice();
        for (let to = 0; to < 8; to++) {
          const b = E.pairDestination(l, s, 0, 1, to);
          assert.equal(E.shiftPair(l, s, 0, 1, to), b >= 0);
          if (b >= 0) {
            assert.equal(E.distance(l.seats[from], l.seats[mate]), E.distance(l.seats[to], l.seats[b]));
            assert.deepEqual(s.placements.slice(0, 2), [to, b]);
            assert(E.validPlacements(l, s.placements));
            assert(E.undo(s));
          }
          assert.deepEqual(s.placements, initial);
        }
      }
});

test('garden-klotski · 花箱连推', () => {
  const slug = 'garden-klotski';
  const E = load(slug, 'engine'),
    levels = load(slug, 'levels');
  let count = 0;
  for (const l of levels)
    for (let i = 0; i < l.pieces.length; i++)
      for (let d = 0; d < 4; d++) {
        const plan = E.pushLine(l, l.start, i, d);
        if (!plan.length) continue;
        assert(plan.length >= 2);
        assert.equal(plan.at(-1).i, i);
        const r = E.replay(l, plan);
        assert(r && E.valid(l, r.state));
        count++;
      }
  assert(count > 20);
  assert.deepEqual(E.pushLine(levels[0], levels[0].start, 0, 0), []);
});

test('blossom-flow · 溪流局部改道', () => {
  const slug = 'blossom-flow';
  const E = load(slug, 'engine'),
    l = {
      pairs: [
        [12, 3],
        [10, 13],
      ],
      n: 4,
      blocked: [],
    },
    old = [12, 8, 4, 0, 1, 2, 3];
  const p = [[12, 8, 4, 5, 1], []];
  assert.deepEqual(E.stitch(l, p, 0, old)[0], [12, 8, 4, 5, 1, 2, 3]);
  assert.equal(E.stitch(l, [old.slice(0, 5), []], 0, old), null);
  assert.equal(E.stitch(l, [p[0], [10, 6, 2]], 0, old), null);
  assert.equal(E.stitch(l, [[12, 8, 4, 5, 6, 2, 1], []], 0, old), null);
});

test('snowlight-slide · 循序拾光', () => {
  const slug = 'snowlight-slide';
  const E = load(slug, 'engine'),
    L = load(slug, 'levels').levels;
  let longer = 0;
  for (const [i, l] of L.entries()) {
    const ordered = E.ordered(L, i),
      b = E.prepare(ordered),
      r = E.search(b);
    assert.equal(r.status, 'solved');
    assert.equal(r.route.length, ordered.par, 'level ' + i);
    assert(E.won(b, E.replay(b, r.route).s));
    assert.equal(E.gather(ordered, 0, ordered.seeds.at(-1)), 0);
    if (ordered.par > l.par) longer++;
  }
  assert(longer >= 60);
  assert.equal(E.ordered(L, 72), null);
});

test('rabbit-merge · 斜投落点', () => {
  const slug = 'rabbit-merge';
  const E = load(slug, 'engine'),
    J = load(slug, 'journal'),
    g = E.createGame(() => 0.2);
  E.start(g);
  const arc = E.trajectory(g, 120, 180),
    history = [];
  assert(arc.x > 230);
  assert.equal(g.drops, 0);
  assert.equal(E.tilt(Infinity), 0);
  const r = E.drop(g, 120, 180);
  J.logDrop(g, history, r);
  assert.equal(J.scene(g.route, history[0]).velocity, 180);
  for (let i = 0; i < 100 && r.vy > 0; i++) E.advance(g, 1 / 120);
  assert(Math.abs(r.x - arc.x) < 2);
  assert.equal(E.tilt(900), 340);
  const arc2 = E.trajectory(g, 390, 300);
  assert(arc2.path.some(([x], i, p) => i > 0 && x < p[i - 1][0]));
});

test('paper-circus · 彩球空中修正', () => {
  const slug = 'paper-circus';
  const Show = evalGame(slug, ['show'], 'Show');
  function fly(when) {
    const g = new Show(2, () => {});
    g.press();
    for (let i = 0; i < 18; i++) g.step(1 / 120);
    g.release();
    for (let i = 0; i < when; i++) g.step(1 / 120);
    const before = g.x;
    g.adjust(false);
    assert(Math.abs(before - g.ballPosition(g.arcTime)) < 1e-8);
    assert(!g.adjust(true));
    for (let i = 0; i < 92; i++) g.step(1 / 120);
    return g;
  }
  const a = fly(20),
    b = fly(80);
  assert.equal(a.index, 1);
  assert.equal(a.lives, 3);
  assert.equal(b.status, 'miss');
  assert.equal(b.lives, 2);
});

test('berry-loop · 顺逆圈重力', () => {
  const slug = 'berry-loop';
  const E = load(slug, 'engine'),
    a = E.create(1),
    b = E.create(1),
    ccw = [6, 11, 12, 7, 6];
  assert.equal(E.gravity([5, ...ccw], 5), -1);
  assert.equal(E.gravity([6, 7], 5), 1);
  const up = E.harvest(a, ccw)[0],
    down = E.harvest(b, ccw.slice().reverse())[0];
  assert.deepEqual(up.take, down.take);
  assert.notDeepEqual(up.after, down.after);
  assert(up.drop.every((x) => x <= 0) && down.drop.every((x) => x >= 0));
  assert.equal(up.points, down.points);
});

test('quilt-patches · 单片转裁', () => {
  const slug = 'quilt-patches';
  const L = evalGame(slug, ['loom'], 'Loom');
  for (const shape of L.shapes.slice(0, 33)) {
    const s = L.start();
    s.board.fill(0);
    s.tray[0].id = shape.id;
    const rotations = L.rotations(s, s.tray[0]);
    for (const { id, d, count } of rotations) {
      const q = L.shapes[id];
      assert.equal(q.cells.length, shape.cells.length);
      assert.equal(count, (9 - q.w) * (9 - q.h));
      assert.notEqual(id, shape.id);
    }
  }
  const s = L.start();
  s.board.fill(2);
  s.board[0] = s.board[8] = 0;
  s.tray = [{ id: 1, c: 2 }, null, null];
  assert.equal(L.state(s), 'play');
  assert(L.rotate(s, 0, 2));
  assert.equal(s.swaps, 1);
  assert(!L.rotate(s, 0, 1));
  assert(L.place(s, 0, 0));
  s.swaps = 0;
  assert(!L.rotate(s, 0, 1));
});

test('pond-steps · 蓄力跨叶', () => {
  const slug = 'pond-steps';
  const { P, L } = evalGame(slug, ['pond', 'levels'], '({P:Pond,L:PONDS})');
  for (const level of L) assert(P.route(P.start(level)));
  const a = P.start(L[0]);
  assert.deepEqual(clean(P.moves(a, true)), [8, 0]);
  const b = P.jump(a, 8, true);
  assert.equal(b.tiles[7], 'o');
  assert.equal(a.left - 1, b.left);
  assert.deepEqual(clean(P.moves(b, true)), []);
  assert.deepEqual(clean(P.moves(P.start('SFo/oo.'), true)), []);
  assert.deepEqual(clean(P.moves(P.jump(P.start('S>oo/.oF./.o..'), 1), true)), [3]);
});

test('ceiling-run · 中线滑翔', () => {
  const slug = 'ceiling-run';
  const S = evalGame(slug, ['routes'], 'Streets');
  function gate(hold) {
    const level = S.make(0);
    level.items = [
      { kind: 'gate', x: 85 },
      { kind: 'box', x: 85, y: 0.5 },
    ];
    const r = S.run(level);
    r.flip(hold);
    for (let i = 0; i < 160 && !r.done; i++) r.step(0.005, () => {});
    return r;
  }
  const g = gate('hold');
  assert.equal(g.count, 1);
  assert(g.hover && Math.abs(g.y - 0.5) < 1e-6);
  assert.equal(gate(null).done, 'crash');
  const left = g.float;
  g.flip('other');
  assert.equal(g.float, left);
  g.release('hold');
  assert.equal(g.hold, 'other');
  g.release('other');
  for (let i = 0; i < 80; i++) g.step(0.005, () => {});
  assert.equal(g.float, S.reserve);
  assert.equal(g.y, 0);
});

test('cake-halves · 定针转刀', () => {
  const slug = 'cake-halves';
  const P = evalGame(slug, ['cakes'], 'Pastry');
  assert.equal(P.aim({ x: 2, y: 4 }, { x: 40, y: 5 }), null);
  for (let i = 0; i < P.count; i++) {
    const c = P.make(i);
    const p = { x: -20, y: 10 },
      q = { x: 120, y: 100 };
    const a = P.aim(p, q),
      b = P.aim(q, p);
    assert(Math.abs(P.dot(p, a.n) - a.d) < 1e-8);
    const s = P.cut(c, a.n, a.d),
      r = P.cut(c, b.n, b.d);
    assert(Math.abs(r.share + s.share - 1000) <= 1);
    assert.equal(s.hits.length, r.hits.length);
    assert(Math.abs(s.parts[0].area + s.parts[1].area - P.measure(c.points).area) < 1e-6);
  }
});

test('orbit-hopper · 定向候发', () => {
  const slug = 'orbit-hopper';
  const S = evalGame(slug, ['routes'], 'Sky');
  const s = S.segment(18, 0);
  assert(s.gate);
  const a = (t) => S.predict(s, s.ideal, t);
  const i = Array.from({ length: 200 }, (_, i) => i / 20).find((t) => a(t).blocked && a(t + 1).pick);
  assert.notEqual(i, undefined);
  assert(!a(i).hit);
  assert(a(i + 1).hit);
  const f = a(i + 1);
  const p = f.at(f.distance),
    q = S.target(s, i + 1 + f.distance / S.velocity);
  assert(Math.abs(Math.hypot(p.x - q.x, p.y - q.y) - s.radius) < 0.14);
});

test('paper-diver · 空中控身', () => {
  const slug = 'paper-diver';
  const D = evalGame(slug, ['dive'], 'Dive'),
    p = D.plan('course', 0);
  function sim(rate) {
    let s = D.start();
    for (let i = 0; i < 270 && !s.hit; i++) s = D.step(p, s, 1 / 120, i < 140 ? rate : 0);
    return s;
  }
  const half = sim(0.5),
    full = sim(true);
  assert(D.judge(p, half).pass);
  assert(!D.judge(p, full).pass);
  assert(full.a > half.a + 100);
  assert.equal(sim(1).a, full.a);
  assert(sim(0).a < half.a);
});

test('cat-seesaw · 候场猫换位', () => {
  const slug = 'cat-seesaw';
  const B = evalGame(slug, ['balance'], 'Balance');
  const cfg = B.levels[0],
    s = B.create(cfg);
  const a = B.preview(s, 110, 1);
  assert(B.swap(s, 1));
  assert.notEqual(a.a, B.preview(s, 110, 1).a);
  assert(!B.swap(s, 2));
  assert(B.swap(s, 1));
  assert.equal(s.q[0], 0);
  assert(B.swap(s, 2));
  assert.equal(cfg[3][0], 0);
  assert(B.drop(s, 110, 1));
  assert(!B.swap(s, 2));
  while (['rock', 'drop'].includes(s.phase)) B.tick(s);
  assert.equal(s.phase, 'aim');
  assert(!B.swap(s, 1));
  assert.equal(s.moves[0][0], 4);
});

test('furball-roll · 毛线轨迹冲刺', () => {
  const slug = 'furball-roll';
  const payload = source(slug).replace('    return game;', '    return {game,ball,thread,len:()=>length};');
  let init;
  const noop = () => {},
    J = {
      tone: noop,
      chime: noop,
      sparks: noop,
      add: noop,
      clamp: (v, a, b) => Math.max(a, Math.min(v, b)),
      mount: (m) => (init = m.create),
    };
  vm.runInNewContext(payload, { JoyPlay: J });
  const { game: g, ball, thread, len } = init(0, () => 0.7);
  g.key(' ');
  for (let i = 0; i < 20; i++) g.key(i % 2 ? 'ArrowDown' : 'ArrowUp');
  assert.equal(len(), 930);
  g.cancel();
  assert.equal(thread.length, 0);
  g.down(210, 291);
  for (let i = 0; i < 36; i++) g.update(1 / 120);
  g.move(380, 280);
  g.up(380, 280);
  for (let i = 0; i < 20; i++) g.update(1 / 120);
  assert(ball.x > 280);
  g.down(30, 290);
  assert.equal(thread.length, 0);
});

test('sweater-unravel · 线圈对织', () => {
  const slug = 'sweater-unravel';
  const L = load(slug, 'loom');
  for (let i = 0; i < 30; i++) {
    const b = L.puzzle(i);
    let s = b.play([]);
    while (s.knit.length < b.total) {
      const id = b.solve(s);
      assert(b.legal(s, id));
      s = b.take(s, id);
    }
  }
  const b = L.puzzle(2),
    s = b.play([0, 1, 3, 2]);
  assert.equal(b.solve(s), null);
  assert.deepEqual(b.plan(s), [4, 7]);
  const next = b.take(s, [4, 7]);
  assert.deepEqual(next.balls, s.balls);
  assert.equal(next.knit.length, s.knit.length + 1);
  assert.notEqual(b.plan(next), null);
  assert.deepEqual(
    L.restore({
      v: 2,
      log: [
        [0, 6],
        [2, 3],
      ],
    }).log,
    [[0, 6]],
  );
});

test('bear-gold-pan · 内圈回流冲砂', () => {
  const slug = 'bear-gold-pan';
  const E = load(slug, 'engine');
  const f = { r: 0.38, turn: 0 };
  for (let i = 0; i < 8; i++) E.swirl(f, 0, 0.45, 0.38);
  assert(!E.swirl(f, 0, -0.5, 0.38));
  assert(!E.swirl(f, 0, 0, 0.8));
  E.swirl(f, 0, 0.52, 0.38);
  assert(E.swirl(f, 0, 0, 0.8));
  assert(!E.swirl(f, 0, 0, 0.8));
  const run = (w) => {
    const s = E.initial(),
      p = s.pans[0];
    p.loose = 18;
    E.wash(s, E.finds(p), 0.4, 0, 0.8, false, 0, w);
    assert(p.clean + p.loose < 20);
    return p;
  };
  const a = run(false),
    b = run(true);
  assert(b.clean > a.clean + 10);
  assert((100 - b.water) / b.clean < (100 - a.water) / a.clean);
});

test('cat-stretch · 睡猫插队', () => {
  const slug = 'cat-stretch';
  const S = evalGame(slug, ['logic'], 'Stretch');
  const p = S.parse('R.../#..L/#U##');
  const a = p.inspect([6]);
  assert.equal(a.blocked, 2);
  const b = p.insert(a, 1, 11);
  assert.deepEqual(clean(b.paths[1]), [6]);
  assert.equal(p.insert(b, 1, 0), null);
  assert(p.insert(b, 2, 0).won);
  assert.equal(p.insert(a, 1, 6), null);
  assert.deepEqual(clean(a.seq), [6]);
  assert.deepEqual(clean(p.restoreOrder(b, [6, 11])), [6, 11]);
  for (const bad of [undefined, [6, 6], [11], [11, 2]]) assert.deepEqual(clean(p.restoreOrder(b, bad)), [11, 6]);
});

test('jelly-cling · 冰面滑行 36 关', () => {
  const slug = 'jelly-cling';
  const C = evalGame(slug, ['engine', 'levels'], 'Cling');
  assert.equal(C.ice.length, 36);
  for (const l of C.ice) {
    const b = C.create(l.rows, true),
      it = b.analyze();
    let r;
    do {
      r = it.next();
    } while (!r.done);
    const states = r.value;
    let s = b.start;
    assert.equal(states.get(s).distance, l.target);
    for (let i = 0; i < l.target; i++) {
      const d = states.get(s).dir;
      const trace = [];
      const t = b.step(s, d, undefined, trace);
      trace.forEach((q, j) => assert.equal(t[q], s[j]));
      assert.equal(b.step(t, d), t);
      s = t;
    }
    assert.equal(b.groups(s).length, b.colors.length);
  }
});

test('honey-heist · 手动集火', () => {
  const slug = 'honey-heist';
  const M = evalGame(slug, ['meadow'], 'Meadow'),
    s = M.newGame(0);
  assert(M.place(s, 0, 'bow'));
  assert(!M.mark(s, 1));
  M.begin(s);
  for (let i = 0; i < 24; i++) M.step(s);
  const a = s.units[0];
  assert.equal(a.hp, a.max);
  assert(M.mark(s, a.id));
  M.step(s);
  assert(a.hp < a.max);
  const hp = a.hp;
  M.step(s);
  assert.equal(a.hp, hp);
  assert(M.mark(s, a.id));
  assert.equal(s.focus, null);
  assert(!M.mark(s, 100));
  assert(s.placed[0].hold);
});

test('frost-thunder-wards · 定点伏符', () => {
  const slug = 'frost-thunder-wards';
  const { WardGame: G } = load(slug, 'engine'),
    s = G.create(0);
  assert(!G.action(s, 'seal', 0, { x: 600, y: 200 }));
  assert(G.action(s, 'seal', 0, { x: 226, y: 100 }));
  assert(G.action(s, 'go'));
  const shots = [];
  const fx = (op, p, q, k, n) => {
    if (op === 'shot' && !n) shots.push(q);
  };
  for (let i = 0; i < 64; i++) G.step(s, fx);
  assert.equal(shots.length, 0);
  for (let i = 0; i < 30; i++) G.step(s, fx);
  assert.equal(shots.length, 1);
  assert(shots[0].x >= 200);
  assert(!s.towers[0].seal && s.towers[0].cd > 0);
  G.action(s, 'seal', 0);
  G.action(s, 'swap', 0, 2);
  assert(!s.towers[2].seal);
});

test('clockwork-starhold · 蓄力转环', () => {
  const slug = 'clockwork-starhold';
  const E = load(slug, 'engine'),
    s = E.create(4);
  assert(!E.command(s, 'wind', 0));
  E.command(s, 'start');
  s.rings[0].reload[0] = 25;
  assert(E.command(s, 'wind', 0));
  assert(!E.command(s, 'turn', 0));
  assert(!E.command(s, 'wind', 0));
  s.rings[0].jam = 2;
  const shots = [];
  for (let i = 0; i < 38; i++)
    E.tick(s, (e, f, n) => {
      if (e === 'shot') shots.push(n);
    });
  assert(s.rings[0].spring && !s.rings[0].reload[0]);
  assert(!shots.includes(0) && shots.includes(1));
  assert(E.command(s, 'turn', 0));
  assert.equal(s.rings[0].turn, 19);
  for (let i = 0; i < 19; i++) E.tick(s);
  assert.equal(s.rings[0].axis, 1);
  assert(!s.rings[0].spring);
  E.command(s, 'turn', 0);
  assert.equal(s.rings[0].turn, 57);
});

test('shadow-gallery · 倾转展厅 36 件', () => {
  const slug = 'shadow-gallery';
  const { W, S } = evalGame(slug, ['studio', 'works'], '({W:Works,S:Studio})', {
    Path2D: class {
      moveTo() {}
      quadraticCurveTo() {}
      closePath() {}
    },
  });
  assert.equal(W.count, 36);
  for (let i = 0; i < W.count; i++) {
    const p = W.plate(i, 'tilt');
    let init = 1;
    assert.equal(p.goal.length, 4);
    for (const l of p.lights) {
      const goal = S.project(p.mesh, p.goal, l).mask;
      assert(goal.reduce((a, b) => a + b, 0) > 100);
      assert.equal(S.overlap(goal, goal), 1);
      init = Math.min(init, S.overlap(goal, S.project(p.mesh, p.start, l).mask));
    }
    assert(init < p.need, 'initial ' + i);
  }
});

test('demon-deal · 封印契约十二局', () => {
  const slug = 'demon-deal';
  const E = load(slug, 'rules');
  const sealed = E.levels.filter((l) => l[4] != null);
  assert.equal(sealed.length, 12);
  let prev;
  for (const [i, l] of sealed.entries()) {
    const s = E.start(l),
      paths = E.paths(s);
    assert.equal(paths.length, 1);
    let line = paths[0];
    const won = line.reduce(E.play, s);
    assert.equal(E.outcome(won), 1);
    assert.equal(won.deck[0], l[4]);
    if (i % 2) assert.notEqual(prev, line[0]);
    prev = line[0];
    let any = E.paths({ ...s, seal: undefined });
    assert(
      any.some((p) => {
        const wrong = p.reduce(E.play, s);
        return wrong.hp[0] > 0 && wrong.hp[1] === 0 && E.outcome(wrong) === -1;
      }),
    );
  }
});

test('piggyback-rally · 蓝隧道杯', () => {
  const slug = 'piggyback-rally';
  const R = evalGame(slug, ['race', 'courses'], 'Rally');
  assert.equal(R.tunnels.length, 12);
  for (const c of R.tunnels) {
    const race = R.decode(c),
      [win, alt] = R.solutions(race);
    assert(win && win.score !== alt?.score);
    const events = R.history(race, win.path);
    const cross = events.find((e) => e.effect === 'tunnel');
    assert(cross);
    assert.deepEqual(clean(cross.after[race.tunnel]), [...cross.pack, ...cross.before[race.tunnel]]);
    assert.notEqual(R.ranking(R.history({ ...race, tunnel: -1 }, win.path).at(-1).after)[0], 0);
  }
});

test('fetch-flight · 旋投变线', () => {
  const slug = 'fetch-flight';
  const { F, C } = evalGame(slug, ['flight', 'courses'], '({F:FetchFlight,C:FetchCourses})');
  for (const level of C.flat())
    for (const wind of [level.wind, ...level.gusts]) {
      const l = { ...level, wind };
      for (const x of F.bounds(l))
        for (const y of [49, 163]) {
          const plain = F.plan(l, x, y);
          for (const sign of [1, -1]) {
            const a = F.plan(l, x, y, sign);
            assert.deepEqual(F.at(a, 0.5), F.at(plain, 0.5));
            assert((a.run - plain.run) * sign > 0);
            if (l.bank) {
              const hit = (a.bounce * a.stop) / a.time;
              assert(hit > 0.5 && hit < a.stop);
              assert(Math.abs(F.at(a, hit).x - F.tree) < 0.0001);
            }
            const target = F.at(a, a.stop * 0.86);
            assert(F.nearest(a, [target.x, target.y]).d < 0.0001);
          }
        }
    }
  assert.equal(F.verdict(C[0][0], F.plan(C[0][0], 402, 112, -1), F.plan(C[0][0], 402, 112, -1).beat), 'gold');
});

test('twenty-four · 符号双题', () => {
  const slug = 'twenty-four';
  const E = load(slug, 'engine'),
    M = load(slug, 'model');
  assert.equal(M.racks.length, 32);
  const s = M.restore();
  s.mode = 'rack';
  for (const [i, l] of M.racks.entries()) {
    const r = (s.rack = M.rackRound(i));
    const routes = M.rackRoutes(r);
    assert.equal(routes.length, 1);
    for (const step of routes[0].steps) {
      assert(M.left(r).includes(step.operator));
      r.moves.push([step.firstId, step.secondId, step.operator]);
      assert.equal(M.rackRoutes(r).length, 1);
    }
    M.finish(s, r, E.replay(l.numbers, r.moves));
    assert.equal(M.restore(s).rack.id, i);
  }
  assert.equal(s.passed.length, 32);
  assert.equal(s.solved, 0);
  s.rack = { ...M.rackRound(0), moves: [[1, 2, '/']] };
  assert.equal(M.restore(s).rack.moves.length, 0);
});

test('paper-hook · 摆荡卷绳', () => {
  const slug = 'paper-hook';
  const E = load(slug, 'engine');
  const swing = (force) => {
    const s = E.create();
    E.start(s);
    E.hold(s, true);
    E.reel(s, force);
    for (let i = 0; i < 90; i++) E.step(s);
    return s;
  };
  const up = swing(-2),
    down = swing(7),
    flat = swing(0);
  assert.equal(up.rope.length, up.rope.initial - 110);
  assert.equal(down.rope.length, E.REACH);
  assert(up.y < flat.y && down.y > flat.y);
  assert(up.vx > flat.vx);
  E.pause(up);
  assert.equal(up.reel, 0);
  E.resume(up);
  E.hold(up, false);
  assert.equal(up.rope, null);
});

test('paper-golf · 触地倒旋', () => {
  const slug = 'paper-golf';
  const E = load(slug, 'engine');
  const play = (t) => {
    const g = new E.Game();
    assert(!g.check());
    g.strike(35, 58);
    for (let i = 0; i < 1300 && g.state === 'moving'; i++) {
      if (i === t) {
        assert(g.check());
        assert(!g.check());
        assert.equal(g.shots, 1);
      }
      g.step();
    }
    assert(!g.backspin);
    return g;
  };
  const early = play(12),
    late = play(75);
  assert.equal(play(-1).state, 'won');
  assert.equal(early.state, 'ready');
  assert(late.ball.x < early.ball.x - 100);
  late.reset();
  assert(!late.checkUsed);
});

test('climb-up · 双防明牌残局', () => {
  const slug = 'climb-up';
  const W = load(slug, 'workshop'),
    E = load(slug, 'engine');
  assert.equal(W.traps.length, 12);
  for (let i = 0; i < 12; i++) {
    const r = { lesson: i + 100, log: [], seed: 1, seat: 0 };
    const s = W.initial(r);
    const wins = E.moves(s.hands[0]).filter((m) => {
      const a = W.initial(r);
      assert(E.act(a, W.ids(m)).ok);
      return W.solveTrap(a).score > 0;
    });
    assert.equal(wins.length, 1);
    while (!s.finished.length) {
      const a = W.solveTrap(s);
      assert(a.score > 0);
      assert(E.act(s, a.action).ok);
      r.log.push(a.action);
    }
    assert.equal(W.replay(r).finished[0], 0);
  }
});

test('one-more-card · 探牌留底', () => {
  const slug = 'one-more-card';
  const E = load(slug, 'engine');
  const g = E.table(true);
  g.start(['gem', 'lamp', 'coin']);
  assert(!g.play('dig'));
  g.play('scout');
  g.play('bury');
  assert(g.play('dig'));
  assert.deepEqual(g.view().top, ['lamp']);
  assert.equal(g.view().mult, 1);
  assert.equal(g.view().left, 2);
  assert(!g.play('dig'));
  g.start(['snake', 'snake', 'vase', 'gem']);
  for (const m of ['flip', 'scout', 'bury', 'dig']) assert(g.play(m));
  assert.equal(g.rows[0].reason, 'bust');
  assert.equal(g.rows[0].risk, 1);
  const run = E.createRun(62);
  for (const m of ['scout', 'bury', 'flip', 'dig']) assert(run.play(m));
  assert.equal(run.view().pot, 14);
  assert.deepEqual(E.restore(run.save()).view(), run.view());
});

test('tightrope-walk · 蓄步抢风隙', () => {
  const slug = 'tightrope-walk';
  const W = evalGame(slug, ['walk'], 'RopeWalk'),
    s = W.start();
  for (let i = 0; i < 120; i++) W.step(s, 0, false, true);
  assert.equal(s.distance, 0);
  assert(s.energy < 86);
  W.step(s, 0);
  assert(s.stride > 1.4);
  assert(s.distance > s.route.speed * W.dt);
  W.step(s, 0, true);
  assert.equal(s.stride, 0);
  s.energy = 0.01;
  W.step(s, 0, false, true);
  assert(s.spent);
  W.step(s, 0, false, false);
  assert.equal(s.stride, 0);
});

test('elevator-dispatch · 直送两站', () => {
  const slug = 'elevator-dispatch';
  const { Shift } = evalGame(slug, ['dispatch'], 'ElevatorDispatch');
  const s = new Shift();
  assert(!s.request(1, 'to1'));
  assert(!s.request(1, 'to9'));
  assert(s.request(1, 'to5'));
  assert(s.request(5, 'low'));
  const sim = s.project();
  assert.equal(sim.log[0].in, 1);
  assert.equal(sim.log[1].out, 1);
  assert.equal(sim.waiting[1].length, 2);
  s.advanceTo(sim.now);
  assert.deepEqual(s.log, sim.log);
  const loaded = Shift.restore(s.save());
  assert.deepEqual(loaded.log, s.log);
  assert(!Shift.restore({ ...s.save(), commands: [[0, 1, 'to0']] }));
});

test('mancala · 复盘双边试走', () => {
  const slug = 'mancala';
  const E = load(slug, 'engine'),
    g = E.createGame(),
    v = E.variation(g);
  assert(!v.play(7));
  assert(v.play(2));
  assert(v.at().event.extra);
  assert(v.play(0));
  assert.equal(v.at().state.turn, 1);
  assert(v.play(8));
  v.seek(1);
  assert(v.play(1));
  assert.equal(v.frames.length, 3);
  let count = 0;
  while (!v.at().state.over && count++ < 200) {
    const state = v.at().state;
    assert(v.play(E.legalMoves(state)[0]));
    assert(E.validGame(v.at().state));
  }
  assert(v.at().state.over);
  assert.deepEqual(g, E.createGame());
});

test('domino-tiling · 双牌转向', () => {
  const slug = 'domino-tiling';
  const E = load(slug, 'engine');
  for (const p of load(slug, 'levels')) {
    const a = 0,
      b = 1,
      c = p.cols,
      d = c + 1;
    const original = {
      ...E.createState(p),
      joins: [
        [a, b],
        [c, d],
      ],
    };
    const action = { type: 'flipPair', a, b: c };
    const result = E.act(p, original, action);
    assert(result.changed);
    assert.deepEqual(result.state.joins, [
      [a, c],
      [b, d],
    ]);
    assert.deepEqual(E.act(p, result.state, { type: 'undo' }).state.joins, original.joins);
    for (const walls of [[[a, c]], [[b, d]]]) assert(!E.act(p, { ...original, walls }, action).changed);
  }
});

test('siege-tactics · 警戒拦截', () => {
  const slug = 'siege-tactics';
  const E = load(slug, 'engine');
  const doMove = (s, type, id, props = {}) => {
    let r = E.apply(s, id ? { type, id, ...props } : { type });
    assert(r.ok, JSON.stringify(r));
    return r.state;
  };
  const s = E.create();
  const a = E.unit(s, 'a0');
  a.x = 2;
  a.y = 3;
  const g = doMove(s, 'guard', 'p0');
  assert(E.restore(E.serialize(g)));
  assert(!E.actions(g).some((m) => m.id === 'p0'));
  let enemy = doMove(g, 'end');
  const h = doMove(enemy, 'move', 'a0', { x: 1, y: 3 });
  assert.equal(h.last.key, 'intercept');
  assert(E.unit(h, 'a0').hp < a.hp);
  assert(E.unit(h, 'p0').reacted);
  assert(!E.unit(h, 'p0').guard);
  assert.equal(h.undo, null);
  assert.equal(E.preview(h, 'a0', 'p0').counter, 0);
  assert(!E.apply(E.create(2), { type: 'guard', id: 'p2' }).ok);
  assert(!E.unit(s, 'p0').guard);
});

test('paper-blast-path · 蓬蓬定向爆跳', () => {
  const slug = 'paper-blast-path';
  const E = load(slug, 'engine'),
    s = E.create();
  E.step(s);
  assert(!E.aim(s, 0.2));
  assert(E.place(s));
  assert(!E.aim(s, NaN));
  assert(E.aim(s, 5));
  assert.equal(s.bomb.angle, 0.38);
  assert(E.aim(s, 0.19));
  let before = JSON.stringify(s);
  let target = E.trajectory(s).at(-1);
  assert.equal(JSON.stringify(s), before);
  assert(target.grounded && Math.abs(target.x - 250) < 1);
  E.step(s, { blast: true });
  for (let i = 0; i < 240 && !s.player.grounded; i++) E.step(s);
  assert.equal(s.player.x, target.x);
  assert.equal(s.player.y, 387);
  assert.deepEqual(s.rooms[0].seals, ['s0']);
  E.respawn(s);
  E.step(s);
  E.place(s);
  E.aim(s, -0.2);
  for (let i = 0; i < 28; i++) E.step(s, { move: 1 });
  assert(!E.canAim(s));
  assert.equal(s.bomb.angle, undefined);
  assert.deepEqual(E.trajectory(s), []);
  E.respawn(s);
  s.type = 'gust';
  E.step(s);
  assert(E.place(s));
  assert(!E.aim(s, 0.1));
});

test('town-overseer · 临时派驻', () => {
  const slug = 'town-overseer';
  const E = load(slug, 'engine'),
    s = E.create(0, 396);
  assert(!E.assign(s, 8));
  E.start(s);
  assert(!E.assign(s, 2));
  assert(E.assign(s, 8));
  for (let i = 0; i < 16; i++) E.step(s, 0.25);
  assert.equal(s.resources.wood, 11);
  assert.equal(s.tiles[6].progress, 0);
  assert.equal(s.resources.tools, 2);
  const positions = () => s.tiles.map((_, i) => i).filter((i) => E.active(s, i));
  assert.deepEqual(positions(), [0, 1, 5, 8]);
  for (const w of [2, 3]) {
    s.gaze.w = w;
    for (let y = 0; y < 3; y++)
      for (let x = 0; x <= 5 - w; x++) {
        E.focus(s, x, y);
        assert.equal(positions().length, 2 * w);
        assert(E.active(s, 8));
      }
  }
  E.pause(s);
  assert.equal(E.restore(E.serialize(s)).post, 8);
  assert(!E.restore(E.serialize({ ...s, post: 2 })));
  E.resume(s);
  s.clock = 0;
  s.spawned = E.totalEnemies(s);
  E.step(s, 0.1);
  assert.equal(s.phase, 'reward');
  assert.equal(s.post, undefined);
});

test('mist-sea-journal · 黄昏挂饵', () => {
  const slug = 'mist-sea-journal';
  const E = load(slug, 'engine');
  let s = E.fresh();
  assert(!E.castLine(s));
  E.move(s, 2, 1);
  E.move(s, 3, 1);
  E.catchFish(s);
  assert(E.pack(s));
  for (let i = 0; i < 4; i++) E.wait(s);
  assert.equal(s.hour, 14);
  assert(E.castLine(s));
  assert(!E.castLine(s));
  assert.equal(E.lineFish(s), 3);
  assert(!E.pullLine(s));
  E.move(s, 2, 1);
  E.move(s, 1, 1);
  let b = clean(s);
  E.rest(b);
  assert(!b.line);
  for (let i = 0; i < 2; i++) E.wait(s);
  assert(!E.pullLine(s));
  s = E.deserialize(JSON.stringify(s)).state;
  assert.equal(E.lineFish(s), 3);
  E.move(s, 2, 1);
  E.move(s, 3, 1);
  b = clean(s);
  E.wait(b);
  E.wait(b);
  assert(!b.line);
  assert(!E.pullLine(b));
  assert(E.pullLine(s));
  assert.equal(s.pending.id, 3);
  assert.equal(s.pending.age, 2);
  assert(!E.pullLine(s));
  assert(!s.seen.includes(3));
  assert(E.pack(s));
  assert(s.seen.includes(3));
  s.line = { x: 3, y: 1, age: -1 };
  b = E.deserialize(JSON.stringify(s)).state;
  assert(!b.line);
  assert.equal(b.cargo[0].id, 3);
});

test('sand-springs · 引泉闸门', () => {
  const slug = 'sand-springs';
  const { Spring, dunes } = evalGame(slug, ['levels', 'water'], '({Spring,dunes})');
  const level = dunes[0],
    s = new Spring(level);
  s.rebuild(level.routes);
  assert(!s.setGate(NaN, 33));
  assert(s.setGate(211, 275));
  assert(s.rock.some((r, i) => r !== s.fixed[i]));
  for (let i = 0; i < 430; i++) s.step();
  assert.equal(s.sent, 184);
  assert.equal(s.pots[0].got, 0);
  assert(s.drops.every((p) => p.y < 270));
  s.setGate(211, 275, true);
  assert.deepEqual(s.rock, s.fixed);
  for (let i = 0; i < 550; i++) s.step();
  assert(s.won && s.gold >= 0);
  s.setGate(235, 232);
  s.removeGate();
  assert.deepEqual(s.rock, s.fixed);
});

test('cloud-rescue · 风环救援十二关', () => {
  const slug = 'cloud-rescue';
  const F = evalGame(slug, ['flight'], 'Flight');
  assert.equal(F.levels.length, 24);
  assert.equal(F.loops.length, 12);
  for (const l of F.loops) {
    const [k, t, y, b] = l.gold[0],
      x = l.drops[0][0],
      m = F.ideal(l, k, y, b),
      a = F.shot(l, x, y, m);
    assert(Math.abs(m) < 1.1);
    assert(a.enter > 0 && a.enter < t);
    const p = F.point(l, a, a.enter);
    assert(Math.hypot(p.x - l.ring.x, p.y - l.ring.y) < 1e-5);
    const end = F.point(l, a, 1),
      g = F.accel(l),
      tfall = (Math.sqrt(10000 + 2 * g * (y - 110)) - 100) / g;
    assert(Math.abs(end.x - F.home(l, tfall + a.duration)) < 0.01);
    assert.deepEqual(F.gold(l)[0], F.point(l, a, t));
    assert(!F.shot(l, x, l.ring.y - 1, m).kick);
    assert(!F.shot(l, x, y, -Math.sign(m)).kick);
    if (b) {
      const wall = b === 1 ? 565 : 35;
      assert(Array.from({ length: 121 }, (_, i) => F.point(l, a, i / 120)).some((q) => Math.abs(q.x - wall) < 7));
    }
  }
});
