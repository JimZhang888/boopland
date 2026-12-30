'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const vm = require('node:vm');
const game = (slug, ...names) => path.resolve(__dirname, '../games', slug, ...names);

test('cat-sokoban · 一推绕箱与逐步行走、传送、铃门和撤销一致', () => {
  const dir = game('cat-sokoban');
  const E = require(path.join(dir, 'engine.js')),
    maps = require(path.join(dir, 'levels.js'));
  let teleports = 0,
    bells = 0,
    sliding = 0;
  for (const map of [...maps, ...Array.from({ length: 365 }, (_, i) => maps.daily(i))]) {
    const s = E.create(E.parse(map.rows));
    const start = E.serialize(s),
      options = s.boxes.flatMap((b) => E.sides(s, b));
    assert.equal(E.serialize(s), start);
    assert(options.length > 0);
    for (const op of options) {
      const i = s.boxes.indexOf(op.box);
      for (const step of op.path) {
        const m = E.move(s, step);
        assert(m.moved && !m.pushed);
      }
      assert.equal(s.player, op.behind);
      const m = E.move(s, op.direction);
      assert.equal(m.box, i);
      assert.equal(s.boxes[i], op.end);
      if (m.opened) bells++;
      if (m.teleported) teleports++;
      if (op.arrow !== op.end && !m.teleported) sliding++;
      assert.equal(s.pushes, 1);
      assert.equal(s.moves, op.path.length + 1);
      while (s.moves) assert(E.undo(s));
      assert.equal(E.serialize(s), start);
      assert.equal(s.gateOpen, false);
      assert.equal(s.boxes[i], op.box);
    }
  }
  assert(teleports && bells && sliding);
});

test('pocket-traffic · 反向联动车必须同时停在空位，双向操作与回放一致', () => {
  const dir = game('pocket-traffic');
  const E = require(path.join(dir, 'engine.js')),
    base = require(path.join(dir, 'levels.js')),
    levels = E.paired(base);
  assert.equal(levels.length, 18);
  for (const l of levels) {
    const original = base.find((b) => b.vehicles === l.vehicles);
    assert(!E.restoreSession(l, original.solution));
    const route = E.solve(l);
    assert(route.solvable);
    assert.equal(route.moves.length, l.optimal);
    let s = E.newSession(l),
      both = 0;
    for (const a of route.moves) {
      const before = s;
      s = E.play(l, s, a);
      assert(s);
      if (l.pair.includes(a.id)) {
        const reverse = { id: E.mate(l, a.id), dx: -a.dx, dy: -a.dy };
        const same = E.play(l, before, reverse);
        assert.deepEqual(same.positions, s.positions);
        const independent = E.move(original, before.positions, a);
        assert(independent);
        assert.deepEqual(E.move(original, independent, reverse), s.positions);
        assert.deepEqual(E.undo(s), before);
        both++;
      }
    }
    assert(both > 0);
    assert(E.won(l, s.positions));
    assert.deepEqual(E.restoreSession(l, s.trail), s);
  }
  const simple = levels[0],
    state = E.initial(simple);
  assert.equal(E.move(simple, state, { id: 'A', dy: 3, dx: 0 }), null);
});

test('pipe-workshop · 换管图纸必须交换，任意换位后提示可收束，错误库存拒绝读档', () => {
  const dir = game('pipe-workshop');
  const E = require(path.join(dir, 'engine.js'));
  for (const { id } of E.LEVELS) {
    const p = E.puzzle(id),
      s = E.create(id, false, true),
      slots = E.exchangeSlots(p);
    assert(slots.length >= 2 && !slots.includes(p.source));
    const index = slots[0],
      other = slots[1];
    assert([0, p.size - 1, p.size * (p.size - 1), p.size * p.size - 1].includes(other));
    for (const m of E.orientations(s.cells[other])) {
      const c = s.cells.slice();
      c[other] = m;
      assert(E.report({ ...s, cells: c }).leaks.some((l) => l.index === other && l.outside));
    }
    const edited = { ...s, cells: s.cells.slice() };
    edited.cells[index] = s.cells[other];
    assert.equal(E.restoreState(edited), null);
    const fixed = E.act(s, { type: 'lock', index });
    assert.equal(fixed, E.act(fixed, { type: 'exchange', index, other }));
    assert.equal(s, E.act(s, { type: 'exchange', index, other: p.source }));
    let mix = s;
    for (const tile of slots) mix = E.act(mix, { type: 'exchange', index: slots.at(-1), other: tile });
    let v = E.decode(E.encode(mix)).state;
    assert.deepEqual(v, mix);
    for (let i = 0; i < 2 * v.cells.length && v.status !== 'solved'; i++) {
      v = E.act(v, { type: 'hint' });
    }
    assert.equal(v.status, 'solved');
    assert.deepEqual(E.act(v, { type: 'restart' }), s);
  }
});

test('spare-the-wing · 18 张逆转路线要靠逆转才能拿到目标血量，预览与实战一致', () => {
  const dir = game('spare-the-wing');
  const E = require(path.join(dir, 'game.js')),
    book = require(path.join(dir, 'levels.js'));
  assert.equal(book.trials.length, 18);
  for (const row of book.trials) {
    const start = E.start(row),
      plan = E.plan(start);
    let s = start,
      flips = 0;
    for (const m of plan.path) {
      assert.ok(E.moves(s).includes(m));
      const next = E.apply(s, m);
      assert.deepEqual(next, E.preview(s, m).next);
      if (!s.pick) {
        const flip = m === 1 || m === 2;
        if (flip) flips++;
        assert.equal(next.step, flip ? -s.step : s.step);
        assert.equal(E.attack(next), E.attack(s, flip ? -1 : 1));
      }
      s = next;
    }
    assert.equal(s.end, 1);
    assert.equal(s.hp, s.par);
    assert(flips >= row[1].length);
    const ordinary = E.plan(E.start(row.slice(0, 4)));
    let fallback = start;
    for (const m of ordinary.path || []) if (E.moves(fallback).includes(m)) fallback = E.apply(fallback, m);
    assert(!ordinary.path || fallback.hp < s.par);
  }
  assert(!('step' in E.start(book[0])));
});

test('lying-chair · 最少证词不看底牌，252 道题为所有可区分的换法求最小证人集', () => {
  const dir = game('lying-chair');
  const src = fs.readFileSync(path.join(dir, 'game.js'), 'utf8').replaceAll('\r\n', '\n').split('const boot =')[0];
  const E = vm.runInNewContext(
    src + ';({all:[...levels,...chapters,...reserve],options,solve,testimony,forecast,fewestWitnesses})',
  );
  assert.equal(E.all.length, 252);
  for (const l of E.all) {
    let best = Infinity;
    for (const pair of E.solve(l)) {
      const table = E.forecast(l, pair).table;
      for (let m = 0; m < 1 << l.q.length; m++) {
        const res = E.testimony(l, pair, m, table);
        assert(!res.positions.includes(l.mute));
        const distinct = table.every((row, i) =>
          table.slice(i + 1).every((other) => [...row].some((x, j) => x !== other[j] && m & (1 << j))),
        );
        assert.equal(res.groups === table.length, distinct);
        if (distinct) best = Math.min(best, res.positions.length);
      }
    }
    assert.ok(best > 0 && Number.isFinite(best));
    assert.equal(E.fewestWitnesses({ ...l, secret: -1 }), best);
  }
});

test('rogue-backs · 夹击组无法从队首插队通关，插第二不返还任何资源', () => {
  const dir = game('rogue-backs');
  const E = require(path.join(dir, 'rules.js')),
    win = {};
  vm.runInNewContext(fs.readFileSync(path.join(dir, 'levels.js'), 'utf8').replaceAll('\r\n', '\n'), {
    window: win,
  });
  assert.equal(win.FlankBook.length, 18);
  for (const [row, value] of JSON.parse(JSON.stringify(win.FlankBook))) {
    assert.equal(E.solve(E.begin(row.slice(0, 6))), null);
    let s = E.begin(row);
    const answer = E.solve(s);
    assert(answer.line.includes(E.FLANK));
    for (const m of answer.line) {
      const old = s;
      s = E.play(old, m);
      if (m === E.FLANK) {
        assert.deepEqual(s.queue, [old.queue[0], old.next[0], ...old.queue.slice(1)]);
        assert.equal(s.played, old.played);
        assert.equal(s.rock, old.rock);
        assert.equal(s.rush, 0);
        assert.equal(s.turn, old.turn);
        assert.deepEqual(s.next, old.next.slice(1));
        assert.throws(() => E.play(s, E.RUSH));
      }
    }
    assert.equal(s.end, 1);
    assert.equal(E.value(s), value);
  }
});

test('castle-sling · 一块回收石只分出 2+1，两击同结算且无法再次回收', () => {
  const dir = game('castle-sling');
  const source = fs.readFileSync(path.join(dir, 'game.js'), 'utf8').replaceAll('\r\n', '\n');
  const prefix = source.slice(source.indexOf('const pi ='), source.indexOf('function at('));
  const body = source.slice(source.indexOf('const M = (() =>'), source.indexOf('const app = (() =>'));
  const E = Function(prefix + body + 'return M')();
  let doubles = 0;
  for (let i = 0; i < 12; i++) {
    for (const mode of [1, 2, 3, 4]) {
      const s = E.initial(i, mode);
      assert.equal(E.replay(i, mode, [[0, 450, 355, 'split']]), null);
      const first = E.enumerate(s).find(({ v }) => v.intact && v.pull.b.m === 's' && v.next.winner === -1);
      if (!first) continue;
      const reply = first.v.next;
      for (const { v } of E.enumerate(reply).filter((o) => o.v.arc.upper)) {
        assert.equal(v.intact, false);
        assert.equal(v.next.bins[0].length + v.next.bins[1].length, 0);
        assert(v.impacts.reduce((n, a) => n + a.damage, 0) <= 3);
        if (v.impacts.length === 2 && v.impacts[0].block !== v.impacts[1].block) doubles++;
        assert.deepEqual(E.replay(i, mode, v.next.shots), v.next);
      }
    }
  }
  assert(doubles > 20);
  const start = E.attempt(E.initial(0, 2), 2, [450, 355]).next;
  const pair = E.attempt(start, -1, [58, 355], 'split');
  assert.equal(pair.impacts.length, 2);
  assert.equal(pair.broken.length > 0, true);
  assert.equal(E.attempt(start, -1, [506, 355], 'split'), null);
});

test('crooked-paddle · 预瞄和实战按同一新斜面反弹，飞行时翻面消耗 1 格，三连赛可续', () => {
  const dir = game('crooked-paddle');
  const src = fs.readFileSync(path.join(dir, 'game.js'), 'utf8').replaceAll('\r\n', '\n');
  const pure =
    src.slice(src.indexOf('const clamp ='), src.indexOf('function group(')) +
    src.slice(src.indexOf('const boards ='), src.lastIndexOf('boot(window.'));
  const { create, projection } = Function(
    'const stage=33,shuffle=0,W=460,H=544,keys=new Set(),tour=10,reduced={matches:true},now=1,spark=()=>{};' +
      pure +
      ';return {create,projection}',
  )();
  const run = create(10),
    packet = { ...run.snapshot(), slots: ['L', 'S', 'R'], choice: 0 };
  assert(run.restore(packet));
  run.key('KeyF', true);
  let state = run.snapshot();
  assert.deepEqual(state.slots, ['R', 'S', 'L']);
  assert.equal(state.focus, 0);
  const ball = { ...state.ball, x: 172, y: 427, vx: 0, vy: 300 };
  assert(run.restore({ ...state, mode: 'fly', ball, focus: 1 }));
  run.key('KeyF', true);
  run.key('KeyF', true);
  state = run.snapshot();
  assert.equal(state.focus, 0);
  assert.deepEqual(state.slots, ['L', 'S', 'R']);
  const future = projection(state.px, state.slots, ball);
  assert(future.h.angle > 0);
  assert(run.restore(state));
  for (let i = 0; i < 12; i++) run.update(1 / 120);
  const after = run.snapshot();
  assert(after.ball.vx > 0);
  assert.equal(after.focus, 1);
  assert.equal(after.points, state.points);
  assert.equal(after.uses, state.uses + 1);
  assert(run.restore({ ...state, slots: ['R', 'S', 'L'] }));
  for (let i = 0; i < 12; i++) run.update(1 / 120);
  assert(run.snapshot().ball.vx < 0);
});

test('desk-curling · 接力碰要求准确顺序与最后一枚的位置，三种摩擦下均有力度余量', () => {
  const dir = game('desk-curling');
  const window = {};
  vm.runInNewContext(fs.readFileSync(path.join(dir, 'engine.js'), 'utf8').replaceAll('\r\n', '\n'), { window });
  const E = window.DeskCurling;
  const shots = [
    [0, 83],
    [-12, 82],
    [-13, 98],
    [0, 87],
    [3, 90],
    [-5, 86],
    [-14, 93],
    [5, 88],
    [1, 99],
    [-4, 89],
    [-14, 86],
    [7, 88],
    [-2, 91],
    [10, 91],
    [2, 90],
  ];
  assert.equal(E.relay.length, shots.length);
  for (const [i, l] of E.relay.entries()) {
    const [angle, power] = shots[i];
    const play = (p) => E.shoot(l.initial, 0, angle, p, E.surfaces[l.surface], true);
    const ok = play(power);
    assert(E.judge(l, ok).success);
    assert.equal(E.relayProgress(l, ok), l.length);
    assert(
      [0, -1, 1, -2, 2, -3, 3].filter((d) => power + d <= 100 && E.judge(l, play(power + d)).success).length >= 4,
    );
    const swapped = { ...ok, trace: { ...ok.trace, hits: ok.trace.hits.slice(1) } };
    assert(!E.judge(l, swapped).success);
    assert(!E.judge(l, play(20)).success);
  }
});

test('animal-match · 特技砖在交换后的格子触发，连锁的首轮预览不取随机补砖', () => {
  const dir = game('animal-match');
  const E = require(path.join(dir, 'engine.js'));
  const board = Array.from({ length: 64 }, (_, i) => ({ type: ((i % 8) + Math.floor(i / 8) * 2) % 6, id: i }));
  assert.equal(E.preview(board, 7, 8), null);
  assert.equal(E.preview(board, 8, 9), null);
  board[8].special = 'column';
  board[9].special = 'row';
  board[49].special = 'blast';
  const copy = JSON.stringify(board),
    res = E.preview(board, 8, 9);
  assert(E.validSwap(board, 8, 9));
  assert(res.hits.includes(1) && res.hits.includes(49) && res.hits.includes(50) && res.hits.includes(15));
  assert(!res.hits.includes(0));
  assert.equal(JSON.stringify(board), copy);
  assert.deepEqual(res, E.wave(E.swapped(board, 8, 9), [8, 9]));
  assert.equal(new Set(res.hits).size, res.hits.length);
  for (let n = 0; n < 16; n++) {
    const b = E.create().map((type, id) => ({ id, type }));
    for (const [a, c] of E.moves(b)) assert.deepEqual(E.preview(b, a, c), E.wave(E.swapped(b, a, c), [a, c]));
  }
});
