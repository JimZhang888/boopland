'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const game = (slug, ...names) => path.resolve(__dirname, '../games', slug, ...names);

test('cat-merge · 四种体型在左右墙反弹，瞄准线逐帧符合运动，预览不改变猫序', () => {
  const dir = game('cat-merge');
  const E = require(path.join(dir, 'engine.js'));
  for (const dir of [-1, 0, 1])
    for (const x of [41, 183, 391]) {
      let distance = Infinity;
      for (let level = 0; level < 4; level++) {
        let random = 0;
        const g = E.createGame(() => {
          random++;
          return 0.1;
        });
        E.start(g);
        g.current = level;
        const before = JSON.stringify(g);
        const plan = E.traceDrop(g, x, dir);
        assert.equal(JSON.stringify(g), before);
        assert.equal(random, 0);
        const cat = E.drop(g, x, dir);
        assert.equal(random, 1);
        for (const [u, v] of plan.slice(1)) {
          E.advance(g, 1 / 120);
          assert(Math.abs(cat.x - u) < 1e-7 && Math.abs(cat.y - v) < 1e-7);
        }
        assert.equal(g.score, 0);
        assert.equal(g.drops, 1);
        if (dir && x === 183) {
          assert(Math.abs(cat.x - x) < distance);
          distance = Math.abs(cat.x - x);
        }
      }
    }
  const g = E.createGame();
  E.start(g);
  g.cats.push(E.makeCat(g, 0, 220, E.SPAWN_Y));
  assert.equal(E.drop(g, 220, 1), null);
});

test('cloud-leap · 空中减速只裁去剩余距离，回放的减速点连续且六条邮路都能读回', () => {
  const dir = game('cloud-leap');
  const P = require(path.join(dir, 'routes.js'));
  for (let id = 0; id < P.routes.length; id++) {
    const run = P.startRun(id, false),
      s = run.player,
      c = P.leg(id, 0, run.here, s),
      w = P.windAt(c.wind, 0);
    const shot = (p, t) => ({ p, wind: w, ...P.resolve(s, run.here, c, p, w, t) });
    let used = false;
    for (let n = 0; n <= 100; n++) {
      const p = n / 100,
        ordinary = shot(p);
      for (let brake of [0, 0.25, 0.5, 0.75]) {
        let actual = shot(p, brake);
        assert(Math.abs(actual.end.x * P.fraction(brake, brake) - ordinary.end.x * brake) < 1e-6);
        if (!used && actual.result === 'perfect' && ordinary.result !== 'perfect') {
          const active = P.startRun(id, false);
          P.advance(active, actual);
          const saved = P.pack(active);
          assert.deepEqual(P.restore(saved, false).run, active);
          for (const bad of [-1, 1, null, NaN, Infinity])
            assert.equal(P.restore({ ...saved, moves: [[p, w, bad]] }, false), null);
          used = true;
        }
      }
    }
    assert(used);
  }
});

test('marble-rush · 扇射按原定球数轮发，回放和中途读档保留角度，旧存档直射', () => {
  const dir = game('marble-rush');
  const { Game } = require(path.join(dir, 'engine.js'));
  for (const mode of ['classic', 'goals', 'daily', 'race']) {
    const g = new Game();
    g.reset(mode, 0, '2026-12-29');
    g.start();
    const old = g.checkpoint();
    assert.equal(Game.restore(old).fan, false);
    assert(!Game.restore({ ...old, before: { ...old.before, fan: 'yes' } }));
    assert(g.toggleFan());
    assert.equal(g.edges().length, 2);
    const before = g.snapshot();
    const guide = g.trajectory();
    assert.deepEqual(g.snapshot(), before);
    g.fire();
    assert(!g.toggleFan());
    for (let i = 0; i < 16; i++) g.step();
    assert(g.balls.length >= 3);
    for (const [i, b] of g.balls.entries()) assert(Math.abs(Math.atan2(b.vy, b.vx) - g.aimFor(i)) < 1e-6);
    assert(g.balls[1].vx < g.balls[0].vx && g.balls[0].vx < g.balls[2].vx);
    assert.equal(g.balls.length + g.queued, before.count);
    const h = Game.restore(g.checkpoint());
    assert.equal(h.fan, true);
    assert.deepEqual(h.balls, g.balls);
    for (let n = 0; n < 4300 && g.state === 'volley'; n++) {
      g.step();
      h.step();
    }
    assert.deepEqual(h.snapshot(), g.snapshot());
    assert(g.last);
    assert.deepEqual(Game.replay(g.last).snapshot(), g.snapshot());
    assert.equal(guide[1].kind, g.trace[1].kind);
  }
});

test('paper-flight · 折翼后窄缝可过但仍会中弹，重新展开才恢复开火', () => {
  const dir = game('paper-flight');
  const { Flight, frames } = require(path.join(dir, 'engine.js'));
  for (const [i, frame] of frames.entries()) {
    const g = new Flight(480, 600, () => 0.9);
    g.reset(0, i);
    const p = g.player;
    p.invincible = 0;
    assert.ok(g.fold());
    assert.ok(p.r < frame.r && g.speed < frame.speed);
    const start = p.x;
    for (let j = 0; j < 3; j++) g.update(0.1, { x: 1 });
    assert.ok(Math.abs(p.x - start - g.speed * 0.3) < 0.001);
    assert.equal(g.bullets.length, 0);
    g.ribbon = { x: p.x + 0.15 * 480 - 0.8 * frame.r, y: p.y, span: 0.15 };
    g.crossRibbon();
    assert.equal(g.ribbon.passed, 'gold');
    g.ribbon = null;
    const shot = (d) => ({ x: p.x + d, y: p.y, vx: 0, vy: 0, r: 5 });
    g.hostile = [shot(frame.r * 0.8 + 5)];
    g.update(1 / 120);
    assert.equal(p.lives, 3);
    g.mode = 'paused';
    assert.equal(g.fold(), false);
    g.mode = 'playing';
    assert.ok(g.fold());
    g.update(1 / 120);
    assert.equal(p.lives, 2);
    g.update(0.1);
    g.update(0.1);
    assert.ok(g.bullets.length);
    p.invincible = 0;
    g.fold();
    g.hostile = [shot(0)];
    g.update(1 / 120);
    assert.equal(p.lives, 1);
    g.reset(0, i);
    assert.equal(g.folded, false);
    assert.equal(g.player.r, frame.r);
  }
});

test('paper-stack · 换轴保持指针相位和节奏，一层一次，换成长边切票', () => {
  const dir = game('paper-stack');
  const E = require(path.join(dir, 'engine.js'));
  for (const n of [0, 1, 2, 3, 6, 11]) {
    const g = E.createGame(9);
    g.score = n;
    g.blocks[0].w = 42;
    const a = E.spawn(g);
    E.advance(g, a.travel * 0.68);
    const before = E.aim(g).delta / a.range;
    const dir = g.phase < 2;
    assert.ok(E.use(g, 'pivot'));
    assert.ok(!E.use(g, 'pivot'));
    assert.equal(g.tape, 1);
    assert.equal(g.spent, 1);
    assert.equal(a.axis, n % 2 ? 'x' : 'z');
    assert.notEqual(g.phase < 2, dir);
    assert.ok(Math.abs(before + E.aim(g).delta / a.range) < 1e-9);
    E.advance(g, 1e-6);
    assert.ok(Math.abs(before + E.aim(g).delta / a.range) < 1e-5);
    assert.ok(E.use(g, 'patch'));
    assert.ok(!E.canUse(g, 'pivot'));
  }
  const g = E.createGame();
  g.score = 2;
  g.blocks[0].w = 39;
  const a = E.spawn(g);
  E.use(g, 'pivot');
  a.z = a.origin + E.aim(g).marker;
  const result = E.drop(g);
  assert.ok(result.ticket);
  assert.equal(result.block.w, 39);
  assert.equal(result.block.d, 112);
  assert.equal(g.tape, 2);
  E.spawn(g);
  assert.ok(E.canUse(g, 'pivot'));
});

test('paper-bridge · 按原预算镜像半桥，用真实邮车验证过桥，受阻时不留下半截', () => {
  const dir = game('paper-bridge');
  const E = require(path.join(dir, 'engine.js')),
    l = E.LEVELS[0],
    m = E.example(l);
  const half = m.filter((e) => e.a.x + e.b.x <= l.left + l.right);
  const orig = JSON.stringify(half),
    plan = E.mirrorPlan(l, half);
  assert.equal(plan.error, null);
  assert.equal(E.mirrorPlan(l, plan.design), null);
  assert.deepEqual(E.usage(plan.design), E.usage(m));
  assert.equal(plan.cost, E.usage(m).spent - E.usage(half).spent);
  assert.deepEqual(E.sanitizeDesign(l, plan.design), plan.design);
  const sim = E.createSimulation(l, plan.design);
  for (let i = 0; sim.status === 'running' && i < 350; i++) E.advance(sim, 0.1);
  assert.equal(sim.status, 'won');
  assert.equal(E.mirrorPlan({ ...l, budget: E.usage(m).spent - 1 }, half).error, 'budget');
  assert.equal(E.mirrorPlan({ ...l, limits: { ...l.limits, road: 3 } }, half).error, 'stock');
  assert.equal(E.mirrorPlan({ ...l, zones: [{ x: 545, y: 300, w: 15, h: 40 }] }, half).error, 'blocked');
  assert.equal(E.mirrorPlan({ ...l, parts: half }, half).error, 'onePatch');
  assert.equal(orig, JSON.stringify(half));
});

test('yarn-untangle · 自由线团交换可复原，48 关的针、滑轨与同组线团均不会被带走', () => {
  const dir = game('yarn-untangle');
  const E = require(path.join(dir, 'engine.js'));
  let free = 0,
    blocked = 0;
  for (const l of E.levels) {
    const n = l.initial;
    for (let i = 0; i < n.length; i++)
      for (let j = i + 1; j < n.length; j++) {
        const result = E.exchange(l, n, i, j);
        const locked = [i, j].some((k) => {
          const g = E.piece(l, k);
          return g.fixed || g.axis || g.ids.length > 1;
        });
        if (locked || E.distance(n[i], n[j]) < E.GAP) {
          assert.equal(result, null);
          blocked++;
        } else {
          assert.ok(E.validNodes(l, result));
          assert.deepEqual(E.exchange(l, result, j, i), n);
          assert.deepEqual(result[i], n[j]);
          free++;
        }
      }
  }
  assert.ok(free > 0 && blocked > 0);
  const l = E.levels[0];
  assert.ok(E.analyze(l, E.exchange(l, l.initial, 0, 2)).solved);
});

test('paper-pinball · 推台一轮一次，按住挡板能斜推，定步长回放与读档保留轨迹', () => {
  const dir = game('paper-pinball');
  const Tape = Function(
    ['engine.js', 'records.js']
      .map((f) => fs.readFileSync(path.join(dir, f), 'utf8').replaceAll('\r\n', '\n'))
      .join('\n') + ';return PinballTape',
  )();
  for (let mode = 0; mode <= 5; mode++) {
    const t = new Tape(mode),
      g = t.game;
    assert.ok(!g.nudge());
    t.input(2);
    t.input(5);
    assert.ok(!g.canNudge);
    if (mode >= 3) {
      for (let i = 0; i < 450; i++) {
        t.step();
        assert.ok(!g.nudge());
      }
      continue;
    }
    for (let i = 0; i < 300 && !g.canNudge; i++) t.step();
    assert.ok(g.canNudge);
    const side = [-1, 1, 0][mode];
    if (side) t.input(side < 0 ? 0 : 1);
    const { vx, vy } = g.ball,
      score = g.score;
    t.input(7);
    assert.equal(g.score, score);
    assert.ok(g.ball.vy < vy);
    assert.equal(Math.sign(g.ball.vx - vx), side);
    assert.ok(!g.nudge());
    if (side) t.input(side < 0 ? 3 : 4);
    for (let i = 0; i < 60; i++) t.step();
    const r = t.record(),
      copy = Tape.resume(r);
    assert.deepEqual(copy.game, g);
    const replay = new Tape(mode, r);
    while (replay.step()) {}
    assert.deepEqual(g, replay.game);
    g.drain();
    assert.equal(g.nudged, false);
  }
  const g = new Tape(2).game;
  g.phase = 'playing';
  g.balls = [110, 240, 390].map((x, id) => ({ ...g.makeBall(id), x, y: 260, inChute: id === 2 }));
  assert.ok(g.nudge());
  assert.deepEqual(
    g.balls.map((b) => b.vy),
    [-250, -250, 0],
  );
});

test('mirror-bunnies · 采花归家百关均须绕路，重走每条最短路线后只有两岸都采到花才能获胜', () => {
  const dir = game('mirror-bunnies');
  const L = require(path.join(dir, 'lake.js'));
  for (let k = 1; k <= 100; k++) {
    const l = L.campaign(k),
      g = L.garden(k, l),
      base = L.search(l),
      path = L.search(g);
    assert.ok(!l.flowers);
    assert.ok(path && path.length > base.length);
    g.flowers.forEach((p, i) => {
      assert.equal(g.tiles[i][p], '.');
      assert.notEqual(g.home[i], p);
      assert.notEqual(g.start[i], p);
    });
    let s = L.start(g);
    for (const d of path) {
      assert.ok(!L.won(g, s));
      s = L.step(g, s, +d);
      assert.ok(s);
    }
    assert.equal(s.picked, 3);
    assert.ok(L.won(g, s));
    assert.ok(!L.won(g, { ...s, picked: 1 }));
    assert.ok(!L.won(g, { ...s, picked: 2 }));
  }
});

test('clockwork-painter · 换序挑战 120 张纸带用原有指令可修好，增删和换成别的指令均无效', () => {
  const dir = game('clockwork-painter');
  const E = require(path.join(dir, 'engine.js'));
  for (const l of E.levels.map(E.reorder)) {
    let s = l.seed;
    assert.notEqual(l.solution, s);
    assert.ok(E.valid(l, s, l.initial) && !E.run(l, s, l.initial).ok);
    assert.ok(!E.valid(l, s.slice(1), 1));
    assert.ok(!E.valid(l, s + 'F', 2));
    const other = [...l.tools].find((k) => k !== s[0]);
    assert.ok(!E.valid(l, other + s.slice(1), 1));
    for (let i = 0; i < s.length; i++) {
      const j = s.indexOf(l.solution[i], i);
      assert.ok(j >= i);
      s = E.swapSlots(s, i, j);
      assert.ok(E.valid(l, s, l.repeats));
    }
    assert.equal(s, l.solution);
    assert.ok(E.run(l, s, l.repeats).ok);
  }
});
