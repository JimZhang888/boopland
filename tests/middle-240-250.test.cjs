'use strict';
const test = require('node:test'),
  assert = require('node:assert/strict'),
  path = require('node:path'),
  fs = require('node:fs'),
  vm = require('node:vm');
const game = (slug) => path.resolve(__dirname, '../games', slug);
const source = (slug, file = 'game.js') =>
  fs.readFileSync(path.join(game(slug), file), 'utf8').replaceAll('\r\n', '\n');
const extract = (s, exp, ctx = {}) => vm.runInNewContext(s + '\n;(' + exp + ')', ctx);

test('dice-jianghu · 传点等额消耗重掷，试炼、存档和复盘能重演', () => {
  const slug = 'dice-jianghu',
    dir = game(slug);
  const E = require(path.join(dir, 'engine.js'));
  for (const trial of [0, 1, 2, 3]) {
    const s = E.start(1, 'wind', trial);
    E.roll(s);
    const rng = s.rng;
    const sum = () => s.dice.reduce((a, b) => a + b.value, 0);
    const total = sum();
    const from = s.dice.findIndex((d) => d.value > 1),
      to = s.dice.findIndex((d, i) => i !== from && d.value < 6);
    assert(!E.shift(s, from, from));
    E.assign(s, to, 'guard');
    assert(!E.shift(s, from, to));
    E.assign(s, to, null);
    assert(E.shift(s, from, to));
    assert.equal(sum(), total);
    assert.equal(s.rng, rng);
    assert(!E.reroll(s, from));
    assert.deepEqual(E.restore(JSON.stringify(s)), s);
    s.dice.forEach((_, i) => E.assign(s, i, 'attack'));
    const q = structuredClone(s);
    assert(E.resolve(s));
    assert.deepEqual(E.replay(s, 0), q);
    assert.deepEqual(E.restore(JSON.stringify(s)), s);
    s.history[0].changes[0] = '4>1';
    assert.equal(E.restore(JSON.stringify(s)), null);
  }
});

test('yesterday-me · 在分身录制中插入半秒停顿，按原物理系统重放', () => {
  const slug = 'yesterday-me',
    dir = game(slug);
  const E = require(path.join(dir, 'engine.js'));
  let tested = 0;
  for (let i = 0; i < E.LEVELS.length; i++) {
    const tape = E.guide(i)[0],
      g = E.readTapes(i, [tape, []]);
    if (!g) continue;
    const copy = structuredClone(g.memories),
      r = E.retime(g, 0, 0, true);
    assert.deepEqual(g.memories, copy);
    if (!r) continue;
    assert.equal(r.total, g.total + E.FPS / 2);
    assert.equal(r.memories[0][0], E.INPUT.WAIT);
    assert.deepEqual(E.retime(r, 0, 30, false).memories, g.memories);
    assert(!E.retime(r, 1, 0, true));
    assert(!E.retime(r, 0, 0, false));
    tested++;
  }
  assert(tested >= 12);
  const g = E.readTapes(0, [Array(90).fill(E.INPUT.RIGHT), []]);
  const h = E.retime(g, 0, 0, true);
  for (let i = 0; i < 25; i++) {
    g.step(E.INPUT.WAIT);
    h.step(E.INPUT.WAIT);
  }
  assert(g.actors[0].x > h.actors[0].x);
});

test('cat-stealth · 蹲守只等待自己和目的地都安全的拍子', () => {
  const slug = 'cat-stealth',
    dir = game(slug);
  const P = require(path.join(dir, 'puzzles.js'));
  let seen = 0;
  for (const level of P.rooms) {
    const win = P.solve(level);
    assert(win);
    for (const s of P.replay(level, win)) {
      for (const a of 'UDLR') {
        const gap = P.opening(level, s, a);
        if (!gap) continue;
        let q = s;
        for (let i = 0; i < gap.wait; i++) {
          assert.equal(P.move(level, q, a).status, 'caught');
          q = P.move(level, q, '.');
          assert.equal(q.status, 'playing');
        }
        assert.deepEqual(q, gap.before);
        assert.deepEqual(P.move(level, q, a), gap.after);
        assert.notEqual(gap.after.status, 'caught');
        if (gap.wait) seen++;
      }
    }
  }
  assert(seen > 0);
});

test('corner-coffee · 调流只影响正在萃取的一杯，队列耐心及耗材按原时钟', () => {
  const slug = 'corner-coffee',
    dir = game(slug);
  const E = require(path.join(dir, 'engine.js'));
  for (const flow of [-2, 0.5, 1, 1.5, 3, NaN]) {
    const g = new E.Game();
    g.start();
    g.accept(1);
    g.add('cup');
    g.add('espresso');
    const s = g.shift,
      a = s.orders[0].patience,
      cost = s.cost;
    g.tick(1000, flow);
    assert.equal(s.cup.extraction, 25 * (Number.isFinite(flow) ? Math.min(1.5, Math.max(0.5, flow)) : 1));
    assert.equal(s.orders[0].patience, a - 1000);
    assert.equal(s.cost, cost);
    assert.equal(s.elapsed, 1000);
    const temp = s.cup.extraction;
    g.pause(true);
    g.tick(800, 1.5);
    assert.equal(s.cup.extraction, temp);
    g.pause(false);
    g.tick(200);
    assert.equal(s.cup.extraction, temp + 5);
  }
});

test('ninefold-quest · 同符格传灯消耗蓄力，不绕过陷阱或战斗', () => {
  const slug = 'ninefold-quest',
    dir = game(slug);
  const E = require(path.join(dir, 'engine.js'));
  for (const job of ['scout', 'herbalist', 'keeper']) {
    const s = E.start(7, job);
    E.command(s, 'select', 3);
    assert(!E.can(s, 'relay'));
    E.command(s, 'select', 6);
    if (job === 'scout') {
      E.command(s, 'scan');
      E.command(s, 'select', 3);
      assert(!E.can(s, 'relay'));
      E.command(s, 'select', 6);
    }
    E.command(s, 'open');
    assert(s.tiles[6].done);
    E.command(s, 'select', 3);
    const before = structuredClone(s),
      dark = structuredClone(s);
    dark.light = 0;
    assert(E.command(s, 'relay'));
    assert.equal(s.hp, before.hp);
    assert.equal(s.light, before.light);
    assert.equal(s.focus, 0);
    assert(E.command(dark, 'relay'));
    assert.equal(dark.hp, s.hp);
    assert.equal(dark.light, 0);
    assert(!s.tiles[3].done);
    assert(!E.can(s, 'power'));
    assert(E.can(s, 'fight'));
    assert.deepEqual(E.restore(JSON.stringify(s)), s);
    E.command(s, 'fight');
    assert(s.explored > before.explored);
    assert.deepEqual(E.replay(s), s);
  }
});

test('mini-mow · 远近环切换保持飞叶线速度，实际碰撞跟随半径', () => {
  const slug = 'mini-mow',
    dir = game(slug);
  const { MeadowGame } = require(path.join(dir, 'engine.js'));
  const make = () => {
    const g = new MeadowGame(() => 0.5);
    g.start();
    g.spawnClock = g.shotClock = 50;
    return g;
  };
  const a = make(),
    b = make();
  b.spread();
  for (let i = 0; i < 25; i++) {
    a.step(0.02);
    b.step(0.02);
  }
  assert.equal(a.radius, 58);
  assert.equal(b.radius, 102);
  assert(b.orbit < a.orbit);
  const x = a.orbit,
    y = b.orbit;
  a.step(0.01);
  b.step(0.01);
  assert(Math.abs((a.orbit - x) * 58 - (b.orbit - y) * 102) < 1e-8);
  for (const g of [a, b]) {
    g.orbit = 0;
    g.enemies = [];
    const e = g.spawn('slime');
    e.x = g.player.x + 103;
    e.y = g.player.y;
    const hp = e.hp;
    g.step(0.01);
    assert.equal(e.hp < hp, g === b);
  }
  b.pause();
  assert(!b.spread());
  b.resume();
  b.spread();
  for (let i = 0; i < 12; i++) b.step(0.04);
  assert.equal(b.radius, 58);
});

test('one-road · 三十六条准点路线与主线最优解互斥，解法和提示同步', () => {
  const slug = 'one-road',
    dir = game(slug);
  const E = require(path.join(dir, 'engine.js'));
  let double = 0;
  for (const base of E.levels) {
    const l = E.clockwork(base);
    assert(l.target > base.target);
    if (l.schedule.length === 2) double++;
    assert(!E.restore(l, base.solution));
    assert(E.restore(base, base.solution).won);
    const s = E.create(l);
    for (const p of l.solution.slice(1)) {
      assert.equal(E.advice(s).back, 0);
      assert(E.move(s, p).changed);
    }
    assert(s.won);
    assert.equal(E.stars(s), 3);
    for (const path of E.routes(l)) for (const stop of l.schedule) assert(E.same(path[stop.step], stop.position));
  }
  assert.equal(double, 11);
});

test('nine-grid · 先借道再取露救援，守卫、已交手与断粮均不可绕过', () => {
  const slug = 'nine-grid',
    dir = game(slug);
  const E = require(path.join(dir, 'engine.js')),
    replay = (...commands) => E.restore({ version: 2, seed: 1, commands });
  const s = replay('scout', 4, 'lure');
  assert.equal(s.phase, 'explore');
  assert.equal(s.pos, 4);
  assert.equal(s.tiles[4].cleared, false);
  assert.equal(s.food, 5);
  assert.equal(s.hp, 32);
  assert.equal(s.runes, 0);
  assert.equal(s.gold, 4);
  assert.equal(s.kills, 0);
  assert(!s.rune);
  const back = replay('scout', 4, 'lure', 5, 4);
  assert.equal(back.phase, 'combat');
  assert.equal(back.enemy.hp, back.enemy.maxHp);
  for (const v of [
    replay('start', 4),
    replay('scout', 4, 'guard'),
    { ...back, food: 1 },
    { ...back, enemy: E.guardian(back) },
  ]) {
    const snapshot = JSON.stringify(v);
    assert.equal(E.applyCommand(v, 'lure'), false);
    assert.equal(JSON.stringify(v), snapshot);
  }
  assert.equal(replay('scout', 4, 'lure', 'lure'), null);
  assert.equal(replay('scout', 4, 'lure', 5, 4, 'lure', 6).flowers, 1);
});

test('slingshot-post · 急降改写落点，逐帧复现 24 条航线的碰撞和铃铛', () => {
  const slug = 'slingshot-post',
    dir = game(slug);
  const E = require(path.join(dir, 'engine.js')),
    shot = { angle: 50, power: 88, time: 0 };
  assert.equal(E.simulate(0, shot).last.reason, 'high');
  const hit = E.simulate(0, { ...shot, dive: 144 });
  assert.equal(hit.state, 'won');
  assert(hit.picked);
  for (let n = 0; n < E.LEVELS.length; n++) {
    const g = new E.Game(n);
    assert(!g.dive());
    g.launch(50, 88);
    for (let i = 0; i < 48; i++) g.step(E.STEP);
    g.paused = true;
    assert(!g.dive());
    g.paused = false;
    assert(g.dive());
    assert(!g.dive());
    while (g.state === 'flying') g.step(E.STEP);
    assert.equal(g.last.dive, 48);
    assert.deepEqual(E.simulate(n, g.last, g.last.duration).last, g.last);
  }
  const recipe = (dive) => E.cleanSave({ best: [2], receipts: [{ ...shot, dive }] }).receipts[0];
  assert.deepEqual(recipe(1.5), shot);
  assert.equal(recipe(144).dive, 144);
});

test('midnight-pancake · 双锅移火守恒，可切回均火，包饼与断档恢复正确', () => {
  const slug = 'midnight-pancake',
    dir = game(slug);
  const N = require(path.join(dir, 'nights.js')),
    profile = N.fresh(),
    g = new N.Shift(profile, N.suggest(profile));
  const op = (k, i) => g.input(k, i);
  op('action');
  assert(!op('shiftHeat').ok);
  op('select', 1);
  op('action');
  op('shiftHeat');
  for (let i = 0; i < 32; i++) g.step();
  assert.deepEqual(
    g.pans.map((p) => p.heat),
    [800, 2400],
  );
  assert.equal(op('action').event, 'perfectFlip');
  op('ingredient', 0);
  op('ingredient', 1);
  op('select', 0);
  op('shiftHeat');
  for (let i = 0; i < 20; i++) g.step();
  assert.deepEqual(
    g.pans.map((p) => p.heat),
    [2300, 500],
  );
  const saved = N.restore({ v: 1, turns: [g.snapshot()] }).current;
  assert(saved.paused);
  assert.equal(saved.flame, 0);
  assert.deepEqual(saved.pans, g.pans);
  op('shiftHeat');
  assert.equal(g.flame, -1);
  for (let i = 0; i < 22; i++) g.step();
  op('select', 1);
  op('shiftHeat');
  assert.equal(op('action').event, 'wrap');
  assert.equal(g.flame, -1);
  assert(op('serve', 0).ok);
  assert.equal(g.served, 1);
  const E = require(path.join(dir, 'engine.js')),
    k = new E.Game();
  k.start();
  k.action();
  k.select(1);
  k.action();
  k.shiftHeat();
  k.tick(5400);
  assert.equal(k.flame, -1);
  assert.equal(k.pan.stage, 'burnt');
  assert.equal(k.pans[0].heat, 2700);
});

test('gusu-hidden-objects · 二十四封灯影接力可零次手动换时，物件互不重叠', () => {
  const slug = 'gusu-hidden-objects';
  const J = extract(source(slug, 'drawing.js') + '\n' + source(slug, 'journey.js'), 'Journey');
  for (let n = 25; n <= 48; n++) {
    const { scene, targets, extras } = J.plan(n),
      all = [...targets, ...extras];
    assert.equal(new Set(all.map((o) => o.slot)).size, all.length);
    assert.equal(new Set(all.map((o) => o.id)).size, all.length);
    assert.deepEqual(
      all.map((o) => [o.x, o.y]),
      all.map((o) => Array.from(J.scenes[scene].points[o.slot])),
    );
    assert(targets.every((o) => o.slot !== J.plan(n - 24).targets.find((p) => p.id === o.id).slot));
    assert(targets.some((o) => o.cover === 't'));
    function possible(rest, night, opened) {
      if (!rest.length) return true;
      const seen = new Set(opened);
      for (const o of rest) if (o.cover === 't' && o.night === night) seen.add(o.id);
      return rest.some(
        (o) =>
          (o.cover !== 'x' || !rest.some((t) => t.id === 'key')) &&
          (o.cover === 't' ? seen.has(o.id) && night !== o.night : night === o.night) &&
          possible(
            rest.filter((v) => v !== o),
            1 - night,
            seen,
          ),
      );
    }
    assert(possible(Array.from(targets), 0, new Set()), String(n));
  }
});
