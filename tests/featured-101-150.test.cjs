'use strict';
const { describe, test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const vm = require('node:vm');
const fs = require('node:fs');
const root = path.resolve(__dirname, '..');
function suite(slug, tests) {
  describe(slug, () => {
    const dir = path.join(root, 'games', slug);
    const source = (file) => fs.readFileSync(path.join(dir, file + '.js'), 'utf8').replaceAll('\r\n', '\n');
    const game = (file) => require(path.join(dir, file + '.js'));
    tests({ game, source });
  });
}

function folioBoard(source) {
  const fake = new Proxy(function () {}, {
    get: (_, p) =>
      p === 'width'
        ? 840
        : p === 'height'
          ? 880
          : p === 'globalAlpha'
            ? 1
            : ['scrollHeight', 'clientHeight'].includes(p)
              ? 200
              : fake,
    apply: () => fake,
  });
  const box = vm.createContext({
    window: fake,
    document: fake,
    Path2D: fake,
    localStorage: fake,
    ResizeObserver: class {
      observe() {}
    },
    requestAnimationFrame: fake,
    matchMedia: () => ({ matches: true }),
    BooplandI18n: { languages: [{ code: 'zh-CN' }], register() {}, t: (k) => k },
  });
  const run = (text) => vm.runInContext(text, box);
  for (const src of [
    source('words'),
    ...['ink', 'stage'].map((k) =>
      fs.readFileSync(path.resolve(root, 'assets/folio', k + '.js'), 'utf8').replaceAll('\r\n', '\n'),
    ),
    source('play'),
  ])
    run(src);
  return run;
}

function startLoop(source, { level = 0, tour = 0, spy = '' } = {}) {
  const code = source('game');
  const util = code.slice(code.indexOf('  const clamp ='), code.indexOf('  function group('));
  const score = code.slice(code.indexOf('  function stars('), code.indexOf('  function tally('));
  const game = code
    .slice(code.indexOf('  function create(lv)'), code.lastIndexOf('  boot(window.'))
    .replace('      advice: true,', '      advice:true, peek:()=>({' + spy + '}),');
  const ctx = {
    W: 460,
    H: 530,
    shuffle: 0,
    tour,
    now: 0,
    stage: 0,
    keys: new Set(),
    book: { traces: [] },
    spark() {},
    complete: (points, stars) => {
      ctx.end = { points, stars };
    },
  };
  const l = vm.runInNewContext(util + score + game + '\ncreate(' + level + ')', ctx);
  return {
    l,
    ctx,
    wait(seconds) {
      for (let i = 0; i < Math.round(seconds * 120) && !ctx.end; i++) {
        ctx.now += 1 / 120;
        l.update(1 / 120);
      }
    },
  };
}

suite('glide-post', ({ game, source }) => {
  test('mail relay requires directional contact and every satchel transfer can be replayed', () => {
    const E = game('engine'),
      levels = game('levels'),
      list = JSON.parse(source('game').match(/const\s+relays\s*=\s*(\[\s*\[[\d\s,[\]]+\])\s*;/)[1]);
    assert.equal(list.length, 18);
    for (const [i, goals, par] of list) {
      const level = { ...levels[i], goals, par, relay: true },
        s = E.fresh('p:0', level),
        b = E.prepare(level);
      const route = E.search(level).route;
      assert.equal(route.length, par);
      assert.equal(new Set(route.map((m) => m.who)).size, goals.length);
      for (const { who, dir } of route) {
        assert.equal(s.selected, who);
        const before = s.positions,
          next = E.move(level, before, who, dir);
        s.history.push(before);
        s.moves++;
        s.selected = E.recipient(b, before, who, dir, next[who]);
        s.positions = next;
        assert.ok(E.validateState(s, level));
        assert.ok(!E.validateState({ ...s, selected: (s.selected + 1) % goals.length }, level));
        assert.equal(E.search(level, next, goals, true, s.selected).route.length, par - s.moves);
      }
      assert.deepEqual(s.positions, goals);
    }
    const b = E.prepare({ n: 4, walls: [] });
    assert.equal(E.recipient(b, [0, 7], 0, 1, 3), 0);
    assert.equal(E.recipient(b, [0, 3], 0, 1, 2), 1);
    assert.equal(E.recipient(b, [0, 1], 0, 1, 0), 0);
  });
});

suite('acorn-bowling', ({ game }) => {
  test('a sideways stance changes the pocket and previews the actual route', () => {
    const E = game('engine'),
      level = E.levels[1];
    const ids = level.pins.map((_, i) => i);
    const centered = E.roll(level, ids, 0, 0, 1),
      shifted = E.roll(level, ids, 0, 0, 1, false, -64);
    assert.ok(centered.left.length);
    assert.deepEqual(shifted.left, []);
    assert.ok(shifted.star);
    for (const lane of [...E.levels, E.classicLane({ rolls: [10, 10] })]) {
      for (const offset of [-180, -64, 0, 64, 180]) {
        const args = [lane, lane.pins.map((_, i) => i), -35, 50, 0.92];
        const sim = E.roll(...args, false, offset),
          guide = E.roll(...args, true, offset);
        assert.equal(sim.path[0][0], E.clamp(offset, -128, 128));
        assert.equal(guide.first, sim.first);
        assert.deepEqual(guide.path, sim.path.slice(0, guide.path.length));
      }
    }
  });
});

suite('ice-paws', ({ game, source }) => {
  test('glancing strokes produce opposite curves and a bank reverses a cut', () => {
    const H = vm.runInNewContext('const IceArt={};' + source('rink') + '\n' + source('match') + '\nHockey');
    function stroke(x, field = 0) {
      const game = new H.Match(0, field, true, () => {});
      game.aim = { x, y: 376 };
      game.started = true;
      for (let i = 0; i < 36; i++) game.step();
      return game;
    }
    for (let f = 0; f < 4; f++) {
      const a = stroke(260, f),
        b = stroke(160, f),
        c = stroke(210, f);
      assert.equal(c.spin, 0);
      assert.equal(a.slices, 1);
      assert.ok(a.spin > 0);
      assert.ok(Math.abs(a.spin + b.spin) < 1e-8);
      assert.ok(Math.abs(a.p.x + b.p.x - 420) < 1e-8);
      const v = Math.hypot(a.p.vx, a.p.vy);
      a.step();
      assert.ok(Math.hypot(a.p.vx, a.p.vy) <= v);
      a.p.vx = -400;
      a.impact(1, 0, 'rail');
      assert.ok(a.spin < 0);
      a.serve();
      assert.equal(a.spin, 0);
      for (let i = 0; i < 1000 && !c.scored; i++) c.step();
      assert.equal(c.goals[0], 1);
    }
  });
});

suite('paper-lace', ({ source }) => {
  test('a lace stamp fits the fold as one piece and never mutates its source', () => {
    const L = vm.runInNewContext(source('lace') + '\nLace');
    for (const { lines, n } of L.designs) {
      for (const line of lines) {
        const snapshot = JSON.stringify(line);
        for (const t of [0.01, 0.48, 0.99]) {
          const stamp = L.imprint(line, n, L.point(n, 0.27, t));
          assert.equal(stamp.length, line.length);
          for (const p of stamp) {
            assert.ok(Math.hypot(...p) <= 1.00002);
            assert.ok(L.angle(p, n) > -0.001 && L.angle(p, n) < 1.001);
          }
          const r = (p) => Math.hypot(...p),
            a = line[0],
            b = line[32];
          assert.ok(Math.abs(L.dist(stamp[0], stamp[32]) - (L.dist(a, b) * r(stamp[0])) / r(a)) < 0.002);
        }
        assert.equal(L.imprint(line, n, [0, 0]), null);
        assert.equal(L.imprint(line, n, [0, -1.3]), null);
        assert.equal(JSON.stringify(line), snapshot);
      }
    }
  });
});

suite('sand-ribbons', ({ source }) => {
  test('tilt redirects grains, matches preview, conserves every pigment and resets', () => {
    const S = vm.runInNewContext(source('sand') + '\nSand');
    const count = (a) => [1, 2, 3, 4].map((c) => a.reduce((n, v) => n + (v === c), 0));
    for (let id = 0; id <= 12; id++) {
      const g = S.create(id, 17),
        p = g.q[0],
        x = id === 1 ? 38 : g.x;
      const b = g.a.slice(),
        y = S.landing(b, p, x, 0);
      S.pour(b, p, x, y);
      for (const tilt of [-1, 0, 1]) {
        const sim = S.settle(b.slice(), y, 17, tilt),
          a = b.slice(),
          step = S.flow(a, y, 17, tilt);
        let ticks = 0;
        while (step()) assert.ok(++ticks < S.H * 3);
        assert.deepEqual(count(a), count(b));
        assert.deepEqual(a, sim);
        assert.equal(S.flow(a, 0, 11)(), false);
        if (id === 1) assert.equal(S.links(sim).length, tilt === -1 ? 1 : 0);
      }
      g.tilt = 1;
      S.advance(g, 0);
      assert.equal(g.tilt, 0);
    }
  });
});

suite('pocket-funfair', ({ source }) => {
  test('a sign directs actual departures without bypassing cost, routes, or day accounting', () => {
    const P = vm.runInNewContext(source('park') + '\nPark');
    function open(dest, price = 3) {
      const s = P.fresh();
      P.build(s, 25, 2);
      P.build(s, 39, 2);
      assert.equal(P.sign(s, 25, 39), 'invalid');
      assert.equal(P.sign(s, 23, 37), 'invalid');
      if (dest) P.sign(s, 23, dest);
      s.grid[25].price = price;
      P.open(s);
      for (let i = 0; i < 61; i++) P.step(s);
      return s;
    }
    const original = open(),
      guided = open(25),
      expensive = open(25, 7);
    assert.equal(original.people[0].dest, 39);
    assert.equal(guided.people[0].dest, 25);
    assert.equal(guided.grid[23].guided, 1);
    assert.notEqual(expensive.people[0].dest, 25);
    for (const state of [original, guided, expensive]) {
      const copy = JSON.parse(JSON.stringify(state));
      while (state.tick < 600) {
        P.step(state);
        P.step(copy);
      }
      assert.equal(JSON.stringify(state), JSON.stringify(copy));
      assert.equal(state.dayStart - state.spent + state.income + state.bonus - state.fees, state.money);
    }
    const s = P.fresh();
    P.build(s, 25, 2);
    P.sign(s, 23, 25);
    P.sell(s, 25);
    assert.equal(s.grid[23].sign, undefined);
  });
});

suite('pocket-aquarium', ({ game }) => {
  test('local temperature follows the best matching nest and can support both rivals', () => {
    const R = game('model'),
      s = R.fresh(),
      base = R.quote(s);
    assert.ok(R.valid(s) && !R.valid({ ...s, zones: 'yes' }));
    R.action(s, 'zones');
    assert.equal(R.quote(s).cost, base.cost + 4);
    assert.equal(R.fit(s, 1), 'climate');
    R.action(s, 'move', 0, { x: 0.49 });
    assert.equal(R.fit(s, 1), '');
    s.stage = 1;
    s.fish.push(3, 4, 3);
    s.seen.push(3, 4);
    assert.equal(R.fit(s, 4), 'climate');
    s.sites.push({ type: 0, x: 0.76, y: 0.5 }, { type: 2, x: 0.19, y: 0.66 });
    assert.equal(R.localTemp(s, 3), 23);
    assert.equal(R.localTemp(s, 4), 27);
    assert.equal(R.fit(s, 3), '');
    assert.equal(R.fit(s, 4), '');
    assert.equal(R.fit(s, 1), '');
    s.nest = 3;
    s.food = 100;
    assert.equal(R.breed(s), '');
    assert.equal(R.action(s, 'open'), '');
    assert.equal(R.action(s, 'zones'), 'busy');
    R.close(s);
    assert.equal(s.eggs, 1);
    assert.ok(R.valid(JSON.parse(JSON.stringify(s))));
    R.next(s);
    R.action(s, 'feed');
    R.action(s, 'open');
    R.close(s);
    assert.equal(s.report.born, 9);
  });
});

suite('hotpot-party', ({ source }) => {
  test('shared heat has a grace period, overcooks and gives no claim advantage', () => {
    const { Kitchen, texture } = vm.runInNewContext(source('kitchen') + '\n({Kitchen,texture})');
    function play(count, t) {
      const k = new Kitchen(4, 0, false, 1234);
      const f = k.food[3];
      for (let i = 0; i < count; i++) {
        k.guests[i].aim = f;
        k.guests[i].press = true;
      }
      for (let i = 0; i < t; i++) k.step(1 / 60);
      return [k, f];
    }
    assert.equal(play(1, 5)[1].age, play(0, 5)[1].age);
    const [k, f] = play(1, 42);
    assert.equal(texture(f), 'ready');
    assert.equal(texture(play(0, 42)[1]), 'raw');
    assert.equal(f.age, play(2, 42)[1].age);
    assert.equal(texture(play(1, 86)[1]), 'burnt');
    k.tryGrab(1, f);
    k.tryGrab(0, { ...f, x: f.x + 0.1 });
    k.resolve(true);
    assert.equal(k.guests[1].good, 1);
    assert.equal(k.guests[0].notice.key, 'taken');
    assert.equal(k.guests[1].score, 5);
    for (let i = 0; i < 2100; i++) k.step(1 / 60);
    assert.equal(k.left, 0);
  });
});

suite('boomerang-orchard', ({ game }) => {
  test('recall starts at the current sample without sweeping the rest of the throw', () => {
    const E = game('engine');
    for (let n = 1; n <= 48; n++) {
      const b = E.make(n);
      for (const shot of b.guide) {
        const path = E.outbound(shot, b.logs);
        for (const i of [1, 40, 105]) {
          const f = { shot, p: path[i], i };
          assert.ok(E.recall(f));
          assert.ok(!E.recall(f));
          assert.equal(f.i, E.N);
          assert.equal(f.elapsed, E.types[shot.type].speed / 2);
          assert.ok(Math.abs(E.back(shot, f.tip, 0).x - path[i].x) < 0.001);
          for (const x of [52, 240, 428]) {
            const last = E.back(shot, f.tip, E.N, x);
            assert.ok(Math.abs(x - last.x) < 0.001);
            for (let j = 1; j < E.N; j += 10) {
              const p = E.back(shot, f.tip, j, x);
              assert.ok(p.x >= 20 && p.x <= 460 && p.y >= 19 && p.y <= E.BASE + 0.001);
            }
          }
        }
      }
    }
    const shot = { type: 0, x: 240, y: 60, bend: 1 },
      line = E.outbound(shot, []);
    const b = {
      fruit: [
        { ...line[30], r: 19 },
        { ...line[110], r: 19 },
      ],
      bees: [],
    };
    for (let i = 1; i <= 42; i++) E.sweep(b, line[i - 1], line[i], shot, () => {});
    const f = { shot, p: line[42], i: 42 };
    E.recall(f);
    for (let i = 1; i <= E.N; i++) E.sweep(b, E.back(shot, f.tip, i - 1), E.back(shot, f.tip, i), shot, () => {});
    assert.ok(b.fruit[0].taken && !b.fruit[1].taken);
  });
});

suite('honeybee-garden', ({ game }) => {
  test('A and B alternate through the hive, with separate jobs and no cross-route pollination', () => {
    const G = game('garden'),
      s = G.fresh();
    const bee = s.bees[0];
    bee.path = [0, 1];
    bee.second = { path: [2, 3], pollen: true };
    const p = G.plan(s);
    assert.deepEqual(
      p.events.slice(0, 6).map((e) => e.to),
      [0, 1, 8, 2, 3, 8],
    );
    assert.equal(p.events[3].take, 1);
    assert.equal(p.genes[5], 0);
    assert.equal(p.genes[6], 2);
    assert.deepEqual(G.load(JSON.stringify(s)), s);
    for (let day = 1; day <= 20; day++) {
      s.day = day;
      const p = G.plan(s);
      assert.equal(p.events.at(-1).to, 8);
      assert.ok(p.end <= 12);
      assert.equal(
        p.nectar + p.stock.reduce((a, b) => a + b, 0),
        G.supply(s).reduce((a, b) => a + b, 0),
      );
    }
    bee.path = [];
    assert.ok(G.plan(s).trips.every((t) => t.second));
    bee.second.path = [1, 1];
    assert.deepEqual(G.load(JSON.stringify(s)).bees[0], { path: [], pollen: false });
  });
});

suite('firework-relay', ({ game }) => {
  test('a fan trades rear coverage for reach and replays independently of the seed kinds', () => {
    const E = game('relay'),
      seeds = [130, 299].map((x) => ({ kind: 'ring', x, y: 210, ax: 0, ay: 0, phase: 0, dir: 0 }));
    const ring = E.run(seeds, 190, 210, 0),
      front = E.run(seeds, 190, 210, 0, 0);
    assert.ok(ring.marked[0] && !ring.marked[1]);
    assert.ok(!front.marked[0] && front.marked[1]);
    assert.deepEqual(E.run(seeds, 190, 210, 0, NaN), ring);
    for (let n = 0; n < 36; n++) {
      const b = E.make(n),
        a = E.run(b.seeds, 180, 210, 4, Math.PI / 3);
      const r = E.newRun(b.seeds, 180, 210, 4, Math.PI / 3);
      while (!r.done) E.advance(r);
      assert.deepEqual(r, a);
      assert.equal(E.stars(b, E.run(b.seeds, b.hint.x, b.hint.y, b.hint.t).count, b.depth), 3);
    }
  });
});

suite('paper-wing-lab', ({ game }) => {
  const F = game('flight');
  test('The brake deflects the rest of the flight and timing changes the landing', () => {
    const simulate = (brake) => F.fly(F.standard, 5, 8, F.air[0], brake);
    const normal = simulate(),
      early = simulate(0.25),
      target = simulate(1);
    assert.deepEqual(normal.trace.slice(0, 41), target.trace.slice(0, 41));
    assert.deepEqual(target, simulate(1));
    assert.ok(early.x + 1 < target.x && target.x + 1 < normal.x);
    const land = F.mission(3);
    assert.equal(F.judge(land, target).stars, 3);
    assert.equal(F.judge(land, normal).stars, 1);
    for (const brake of [-1, NaN, Infinity, normal.time]) assert.deepEqual(simulate(brake), normal);
  });
  test('Every wind and corner launch retains a finite touchdown after braking', () => {
    for (const env of F.air)
      for (const [speed, angle] of [
        [2.5, -12],
        [10, 47],
      ])
        for (const brake of [0, 1, 2]) {
          const a = F.fly(F.standard, speed, angle, env, brake);
          assert.ok(
            a.x > 0 &&
              a.time < 40 &&
              Math.abs(a.trace.at(-1).y) < 1e-6 &&
              a.trace.every((p) => Number.isFinite(p.pitch + p.x + p.y)),
          );
        }
  });
});

suite('windup-flags', ({ game }) => {
  const W = game('engine');
  test('Windup timing can turn a lost race into a successful tag one beat later', () => {
    const s = { ...W.start(), at: [43, 31, 47, 5, 17, 1], round: 2 };
    const immediate = W.play(s, [43, 24, 47], [5, 24, 1]);
    const order = [43, { to: 24, delay: 1 }, 47],
      later = W.play(s, order, [5, 24, 1]);
    assert.equal(immediate.next.carrier, 4);
    assert.equal(later.frames[0].carrier, 4);
    assert.equal(later.frames[0].at[1], 31);
    assert.equal(later.frames[1].steal, 1);
    assert.equal(later.next.carrier, 1);
    assert.deepEqual(later, W.play(s, JSON.parse(JSON.stringify(order)), [5, 24, 1]));
    assert.equal(W.read(s, 0, order).cost, 2);
  });
  test('Delayed routes cannot exceed three beats or five winds, or wait without a move', () => {
    const s = W.start(),
      hold = (to) => ({ to, delay: 1 });
    assert.deepEqual(W.read(s, 0, [43, hold(31), 47]), { cost: 3, paths: [[], [45, 38, 31], []] });
    for (const order of [
      [43, hold(45), 47],
      [43, hold(24), 47],
      [22, hold(31), 47],
      [43, { to: 38, delay: 2 }, 47],
      [43, null, 47],
      Array(3),
    ])
      assert.equal(W.read(s, 0, order), null);
  });
});

suite('bear-planks', ({ game }) => {
  const R = game('river'),
    levels = game('levels');
  test('Twenty honey routes require a real detour and keep the original story intact', () => {
    assert.equal(R.trails.length, 20);
    R.trails.forEach(([id, honey, par], i) => {
      const level = R.trail(levels, i),
        b = R.build(level),
        result = R.solve(b);
      assert.ok(levels[id].posts.includes(honey));
      assert.equal(levels[id].honey, undefined);
      assert.ok(par > levels[id].par);
      assert.equal(result.cost, par);
      const story = R.solve(R.build(levels[id]));
      assert.equal(story.cost, levels[id].par);
      let s = b.initial;
      for (const a of result.path) {
        const legal = R.actions(b, s);
        if (!s.honey) assert.ok(!legal.some((m) => m.state.p === b.goal));
        const m = legal.find((m) => R.id(m) === R.id(a));
        assert.ok(m);
        if (m.state.honey && !s.honey) assert.equal(m.state.p, honey);
        s = m.state;
      }
      assert.ok(s.honey);
      assert.equal(s.p, b.goal);
      assert.deepEqual(R.actions(b, s), []);
    });
  });
  test('The same post after collecting is a different search state, unlocking the exit', () => {
    const b = R.build(R.trail(levels, 0)),
      s = R.solve(b).path.at(-2).state;
    const locked = { ...s, honey: false };
    assert.notEqual(R.key(s), R.key(locked));
    assert.equal(
      R.actions(b, locked).some((a) => a.to === b.goal && a.kind === 'walk'),
      false,
    );
    assert.ok(R.actions(b, s).some((a) => a.to === b.goal && a.kind === 'walk'));
  });
});

suite('six-face-hero', ({ game }) => {
  const S = game('engine');
  test('A preview is side-effect free, uses equipped opposite slots and costs one reroll', () => {
    for (const k of S.range(6)) {
      const s = S.create(775, 1);
      s.dice[1] = k;
      s.deck[5 - k] = 12 + k;
      const copy = structuredClone(s),
        view = S.previewFlip(s, 1);
      assert.deepEqual(s, copy);
      assert.equal(view.deck[view.dice[1]], 12 + k);
      assert.equal(view.rolls, 1);
      assert.equal(view.used, 1);
      assert.ok(S.flip(s, 1));
      assert.deepEqual(s, view);
      assert.ok(!S.flip(s, 0));
      assert.ok(S.reroll(s));
      assert.equal(s.dice[1], 5 - k);
      assert.ok(S.valid(s));
    }
  });
  test('Wind, fog, turn reset, old saves and invalid actions obey existing limits', () => {
    const s = S.create(51);
    delete s.flipped;
    assert.ok(S.valid(s));
    assert.ok(!S.flip(s, 3));
    assert.ok(!S.flip(s, -1));
    assert.ok(S.flip(s, 0));
    assert.equal(S.forecast(s).bonus, 1);
    assert.ok(S.play(s));
    assert.equal(s.rolls, 3);
    assert.equal(s.flipped, false);
    s.rolls = 1;
    assert.ok(S.flip(s, 2));
    assert.equal(s.rolls, 0);
    assert.ok(!S.reroll(s));
    s.phase = 'forge';
    assert.equal(S.previewFlip(s, 0), null);
    s.flipped = 1;
    assert.ok(!S.valid(s));
  });
});

suite('spinning-tops', ({ game }) => {
  const A = game('arena');
  test('Counter-braking plants the point, redirects a clash and shares dash cooldown', () => {
    const clash = (dir, guard = true, tick = 5) => {
      const g = A.start({ dir });
      g.nextAI = 10;
      if (guard) {
        const vx = g.a.vx;
        assert.ok(A.parry(g));
        assert.ok(Math.abs(g.a.vx) < Math.abs(vx));
      }
      Object.assign(g.a, { x: -0.114, y: 0, vx: 0.7, vy: 0, spin: 90 });
      Object.assign(g.b, { x: 0.114, y: 0, vx: -1, vy: 0, spin: 90 });
      g.tick = tick;
      A.step(g);
      return g;
    };
    const a = clash(1),
      b = clash(-1),
      plain = clash(1, false);
    assert.ok(a.a.spin > plain.a.spin);
    assert.ok(a.b.vy > 0 && b.b.vy < 0);
    assert.ok(clash(1, true, 35).a.spin > clash(1, true, 36).a.spin);
    assert.equal(A.boost(a, 0, 1, 0), false);
    a.tick = 167;
    assert.equal(A.parry(a), false);
    a.tick = 168;
    assert.ok(A.boost(a, 0, 1, 0));
    assert.equal(A.stance(a.a, a.tick * A.dt), 'dash');
    a.tick += 169;
    a.a.spin = 6;
    assert.equal(A.parry(a), false);
  });
  test('Mixed guard and dash replay stays deterministic in all bowls', () => {
    const play = (level, type) => {
      const g = A.start({ level, type, seed: 41 });
      while (g.winner === null) {
        if (g.tick % 168 === 0) {
          if (g.tick % 336) A.boost(g, 0, g.b.x - g.a.x, g.b.y - g.a.y);
          else A.parry(g);
        }
        A.step(g);
        for (const p of [g.a, g.b]) assert.ok(p.spin >= 0 && Math.hypot(p.x, p.y) + A.tops[p.type].r < 1.00001);
      }
      assert.ok(!A.parry(g));
      return g;
    };
    for (let i = 0; i < 8; i++) for (let k = 0; k < 4; k++) assert.deepEqual(play(i, k), play(i, k));
  });
});

suite('four-season-bonsai', ({ game }) => {
  const B = game('tree');
  test('A marked inner limb sprouts first, at the expense of other growing sites', () => {
    const r = {
        seed: 318,
        species: 0,
        steps: [
          ['focus', 3],
          ['light', 0],
        ],
      },
      tree = B.play(r),
      grown = tree.nodes.slice(9);
    assert.equal(grown[0].p, 3);
    assert.ok(new Set(grown.map((n) => n.p)).size <= 4);
    assert.equal(tree.focus, undefined);
    assert.deepEqual(tree, B.play(JSON.parse(JSON.stringify(r))));
    assert.ok(
      !B.play({ ...r, steps: [['light', 0]] })
        .nodes.slice(9)
        .some((n) => n.p === 3),
    );
  });
  test('Marked buds survive winter, but toggling or cutting the selected branch clears them', () => {
    const t = B.start();
    t.time = 2;
    assert.ok(!B.apply(t, ['focus', 0]));
    B.apply(t, ['focus', 3]);
    B.apply(t, ['focus', 9]);
    assert.equal(t.focus, 9);
    B.apply(t, ['light', 1]);
    assert.equal(t.focus, 9);
    B.apply(t, ['focus', 9]);
    assert.equal(t.focus, undefined);
    B.apply(t, ['focus', 8]);
    B.apply(t, ['cut', 3]);
    assert.equal(t.focus, undefined);
    for (let i = 0; i < 48; i++) {
      B.apply(t, ['focus', B.shape(t).tips[0].id]);
      B.apply(t, ['light', (i % 3) - 1]);
      assert.ok(t.nodes.length <= B.maxNodes);
    }
  });
});

suite('scribble-legs', ({ game }) => {
  const E = game('stride');
  function simulate(leg, ticks = 420) {
    const s = E.start();
    E.equip(s, leg);
    for (let i = 0; i < ticks; i++) E.step(s);
    return s;
  }
  test('A mixed stride has its own contact pattern and a faithful saved geometry', () => {
    const [wheel, , line, hook] = E.legs,
      mix = E.pair(line, hook);
    assert.equal(E.pair(wheel, hook), null);
    assert.equal(E.pair(line, wheel), null);
    assert.equal(mix.cloud.length, (line.cloud.length + hook.cloud.length) / 2);
    assert.equal(mix.radius, line.radius);
    const fresh = simulate(mix);
    assert.ok(Math.abs(fresh.x - simulate(line).x) > 5 && Math.abs(fresh.x - simulate(hook).x) > 5);
    assert.deepEqual(fresh, simulate(E.build(JSON.parse(JSON.stringify(mix.data)))));
    assert.ok(!E.validInk({ ...wheel.data, mate: line.data.p }));
    assert.ok(
      !E.validInk({
        ...line.data,
        mate: [
          [0, 0],
          [NaN, 0],
        ],
      }),
    );
  });
  test('Replacing a paired stroke keeps only two paths and a bounded contact cloud', () => {
    let leg = E.legs[2];
    for (let k = 0; k < 80; k++)
      leg = E.pair(
        leg,
        E.stroke([
          [0, 0],
          [k, 50],
          [k + 7, 35],
        ]),
      );
    assert.ok(E.validInk(leg.data));
    assert.ok(leg.cloud.length <= 362);
    assert.ok(simulate(leg, 1200).x > 0);
  });
});

suite('paws-and-fish', ({ game }) => {
  const { Match, dt, hit } = game('engine');
  const until = (g, t) => {
    for (let i = 0; i < Math.round(t / dt); i++) g.tick();
  };
  const tapPad = (g, i) => {
    g.press(i, true);
    g.press(i, false);
  };
  test('A single turnaround preserves only visible reach, still exposing the paw', () => {
    for (const i of [0, 1]) {
      const g = new Match({ id: -1, turn: i });
      g.press(i, true);
      until(g, 0.53);
      g.press(i, false);
      const peak = g.paw;
      until(g, 0.05);
      const actual = g.paw;
      assert.ok(actual < peak && g.canReverse);
      g.press(i, true);
      assert.equal(g.paw, actual);
      until(g, 0.05);
      assert.ok(g.paw > actual);
      g.press(i, false);
      assert.equal(g.canReverse, false);
      g.press(i, true);
      assert.equal(g.reaching, false);
      const duel = new Match({ id: -1, turn: i });
      duel.press(i, true);
      until(duel, 0.5);
      duel.press(i, false);
      until(duel, 0.05);
      duel.press(i, true);
      tapPad(duel, 1 - i);
      until(duel, hit + 0.01);
      assert.equal(duel.winner, 1 - i);
    }
  });
  test('Cancelling a swat needs another press before contact and leaves a short opening', () => {
    const g = new Match({ id: -1 });
    tapPad(g, 1);
    until(g, 0.075);
    tapPad(g, 1);
    assert.ok(g.cancelled && g.recover > 0 && !g.slap);
    tapPad(g, 1);
    assert.ok(!g.slap);
    until(g, 0.36);
    tapPad(g, 1);
    tapPad(g, 1);
    assert.ok(g.slap);
    until(g, 0.26);
    assert.ok(g.stun);
    const late = new Match({ id: -1 });
    tapPad(late, 1);
    until(late, hit + 0.02);
    tapPad(late, 1);
    assert.equal(late.cancelled, false);
    g.point(0, 'steal');
    until(g, 1.62);
    assert.ok(!g.cancelled && !g.reversed);
  });
});

suite('breakfast-echoes', ({ game }) => {
  const B = game('shift').Breakfast;
  test('Chef edits fix out-of-order handoffs without touching other recorded tracks', () => {
    const recipe = B.order(0),
      baseline = [
        [[0, 0]],
        [
          [0, 1],
          [10, 5],
          [14, 4],
        ],
      ],
      copy = structuredClone(baseline);
    assert.equal(B.simulate(recipe, baseline).served, 0);
    const revised = B.tune(baseline[1], 2, 'swap');
    assert.deepEqual(revised, [
      [0, 1],
      [10, 4],
      [14, 5],
    ]);
    assert.deepEqual(baseline, copy);
    const w = B.simulate(recipe, [baseline[0], revised]);
    assert.equal(w.served, 1);
    assert.ok(w.done <= B.END);
  });
  test('Offsetting later steps keeps the track ordered, bounded and changes FIFO priority', () => {
    const row = [
        [0, 0],
        [3, 1],
        [497, 4],
      ],
      later = B.tune(row, 1, 'later');
    assert.deepEqual(later, [
      [0, 0],
      [5, 1],
      [499, 4],
    ]);
    assert.ok(B.validTracks([later]));
    assert.equal(B.tune(later, 0, 'later'), null);
    assert.deepEqual(B.tune(row, 1, 'earlier'), [
      [0, 0],
      [0, 1],
      [494, 4],
    ]);
    assert.equal(B.tune(row, 0, 'swap'), null);
    assert.equal(B.tune(row, -1, 'earlier'), null);
    assert.equal(B.tune([[500, 0]], 0, 'earlier'), null);
    const base = [[0, 0]],
      first = B.simulate(B.order(0), [base, base]);
    assert.deepEqual(first.taken[0], [1]);
    assert.deepEqual(B.simulate(B.order(0), [B.tune(base, 0, 'later'), base]).taken[0], [2]);
  });
});

suite('cookie-gate', ({ source }) => {
  const folio = () => folioBoard(source);

  test('A curved pull reaches a narrow off-axis opening while the same straight pull rebounds', () => {
    const shoot = (dx) => {
      const run = folio();
      run('reset(6);G.down(69,340,1);G.move(' + (69 + dx) + ',380,1);G.up(69,418,1)');
      const start = run('({...s.p[4]})');
      run('for(let j=0;j<20;j++)tick(1/60)');
      return { start, after: run('s.p[4]') };
    };
    const straight = shoot(0),
      right = shoot(34),
      left = shoot(-34);
    assert.equal(straight.start.spin, 0);
    assert.ok(Math.abs(right.start.w) < Math.abs(straight.start.w));
    assert.ok(right.start.spin > 0 && left.start.spin < 0);
    assert.ok(straight.after.y > 220 && right.after.y < 220);
  });
  test('Straight stroke jitter, cancellation and independent sides', () => {
    const r = folio();
    r(
      "G.act('two');G.down(69,340,1);G.move(105,380,1);G.down(69,100,2);G.move(105,60,2);G.cancel(69,418,1);G.up(69,22,2)",
    );
    assert.equal(r('s.p[4].w'), 0);
    assert.ok(r('s.p[0].spin') < 0);
    r('G.down(69,340,3);G.move(74,380,3);G.up(69,418,3)');
    assert.equal(r('s.p[4].spin'), 0);
  });
});

suite('bench-beasts', ({ source }) => {
  const folio = () => folioBoard(source);
  test('A reserve replaces one nominated ally on our attack and keeps only remaining health', () => {
    const r = folio();
    r("G.act('fight');s.battle[0][0].h=2;G.down(76,300);G.step(.5)");
    assert.ok(r('s.reserve===null&&s.battle[0][0].h===2&&s.battle[0][0].k===4'));
    assert.equal(r('s.team.join()'), '0,1,2,4');
    r('G.down(210,300)');
    assert.equal(r('s.swap'), null);
    r("G.act('edit');G.act('fight');G.key({key:'1'});G.key({key:'1'});G.step(.5)");
    assert.equal(r('s.reserve'), 4);
    assert.equal(r('s.battle[0][0].k'), 1);
  });
  test('A dead target refunds the substitution. A front hedgehog triggers on entry', () => {
    const r = folio();
    r("G.act('fight');s.turn=1;s.battle[0][0].h=1;G.down(76,300);G.step(.5)");
    assert.equal(r('s.reserve'), 4);
    assert.equal(r('s.swap'), null);
    r("G.act('edit');s.team=[0,4,2,1];G.act('fight');s.battle[1][0].h=9;G.down(76,300);G.step(.5)");
    assert.equal(r('s.battle[1][0].h'), 4);
  });
});

suite('acorn-duel', ({ game }) => {
  const E = game('engine');
  test('Every reachable lane-jump decision on a small board agrees with direct search', () => {
    const piles = [6, 1, 5, 1, 5, 2, 1, 6, 1];
    function visit(start, line, moves) {
      const state = E.position(piles, start, moves, true),
        col = moves.length % 2;
      const legal = piles.flatMap((v, i) =>
        !moves.includes(i) && (col ? i % 3 : Math.floor(i / 3)) === line ? [i] : [],
      );
      assert.deepEqual(state.options, legal);
      const best = E.rank(state);
      assert.ok(best.exact);
      let top = -Infinity;
      for (const i of legal) {
        const x = i % 3,
          y = Math.floor(i / 3),
          jump = (x + y) % 3 === 0 ? 1 : 0;
        const margin = piles[i] - visit(start, ((col ? y : x) + jump) % 3, [...moves, i]);
        assert.equal(best.choices.find((c) => c.i === i).margin, margin);
        top = Math.max(top, margin);
      }
      return legal.length ? top : 0;
    }
    for (let i = 0; i < 3; i++) visit(i, i, []);
  });
  test('Arrows wrap both axes while regular and puzzle lanes retain the same moves', () => {
    const a = Array(9).fill(1);
    assert.equal(E.position(a, 1, [5], true).line, 3);
    assert.equal(E.position(a, 1, [5]).line, 5);
    assert.equal(E.position(a, 0, [0, 7], true).line, 0);
    assert.throws(() => E.position(a, 0, [0, 7]));
    for (let n = 3; n <= 5; n++) {
      const { piles, start } = E.match(n, false, true),
        moves = [];
      for (let i = 0; i < n * n; i++) {
        const v = E.position(piles, start, moves, true);
        if (!v.options.length) break;
        const ranked = E.rank(v);
        assert.ok(v.options.includes(ranked.choices[0].i));
        moves.push(ranked.choices[0].i);
      }
      assert.equal(E.position(piles, start, moves, true).options.length, 0);
    }
  });
});

suite('cat-mouse-flip', ({ game, source }) => {
  const R = game('rules').FlipRules;
  const { pawDuel } = vm.runInNewContext(source('levels') + '\nwindow.FlipLevels', { window: {} });
  test('Paw duel preserves roles on marked landings, including captures, and flips on exit', () => {
    const move = (a, i, j, p = true, side = 1) => R.moves(a, side, p).find((m) => m.i === i && m.j === j);
    assert.equal(move(pawDuel, 6, 11).b[11], 2);
    assert.equal(move(pawDuel, 6, 11, false).b[11], 1);
    assert.equal(move(pawDuel, 1, 2).b[2], 1);
    const a = pawDuel.slice();
    a[11] = -1;
    assert.equal(move(a, 6, 11).hit, -1);
    assert.equal(move(a, 6, 11).b[11], 2);
    assert.equal(a[6], 2);
    assert.equal(a[11], -1);
    const mouse = pawDuel.slice();
    mouse[1] = 0;
    assert.equal(move(mouse, 5, 1), undefined);
    mouse[5] = 1;
    assert.equal(move(mouse, 5, 1).b[1], 1);
    assert.equal(move(move(mouse, 5, 1).b, 1, 7).reason, 'cheese');
  });
  test('Paw duel AI follows the variant and values immediate cheese at all skills', () => {
    for (const skill of [0, 1, 2]) {
      const a = pawDuel.slice();
      a[1] = 1;
      assert.equal(R.duel(a, 1, [R.key(a, 1)], skill, true).reason, 'cheese');
      let b = pawDuel,
        side = 1,
        history = [R.key(b, 1)];
      for (let n = 0; n < 20; n++) {
        const m = R.duel(b, side, history, skill, true);
        assert.equal(m.b[m.j], R.paw(m.j) ? b[m.i] : 3 * side - b[m.i]);
        if (R.result(m, history)) break;
        b = m.b;
        side = -side;
        history.push(R.key(b, side));
      }
    }
  });
});

suite('mountain-spirit-pass', ({ source }) => {
  const P = vm.runInNewContext(source('campaign') + '\n' + source('engine') + '\nSpiritPass');
  test('Gate and crane targeting keep reach, costs, cooldowns and smart fallback', () => {
    const b = new P.Battle(0),
      s = b.s,
      t = s.towers[0],
      gold = s.gold;
    for (const [key, d, x] of [
      ['s', 0, 10],
      ['f', 7, 12],
      ['w', 4, 170],
    ]) {
      b.spawn({ key, lane: 0 });
      Object.assign(s.enemies.at(-1), { x: t.x + x, y: t.y, d });
    }
    assert.equal(b.target(t).key, 's');
    assert(b.retarget(0));
    assert.equal(b.target(t).key, 'f');
    b.attack(t);
    const cd = t.cd;
    assert(b.retarget(0));
    assert.equal(b.target(t).key, 'w');
    assert.equal(t.cd, cd);
    assert.equal(s.gold, gold);
    s.fog = 1;
    assert.equal(b.target(t).key, 'f');
    assert.equal(b.retarget(1), false);
    b.construct(1, 1);
    assert.equal(b.retarget(1), false);
    assert(b.retarget(0));
    assert.equal(b.target(t).key, 's');
  });
  test('Blade clusters ignore flying and downed units, duel upgrades retarget low HP', () => {
    const b = new P.Battle(),
      s = b.s;
    b.construct(1, 2);
    const t = s.towers[1];
    assert(b.retarget(1) && b.retarget(1));
    for (const [key, x, d, hp] of [
      ['f', 20, 300, 40],
      ['w', 15, 400, 1],
      ['s', 21, 180, 0],
      ['r', 90, 180, 23],
      ['f', 120, 200, 39],
    ]) {
      b.spawn({ key, lane: 0 });
      Object.assign(s.enemies.at(-1), { x: t.x + x, y: t.y, d, hp });
    }
    assert.equal(b.target(t), s.enemies[4]);
    b.attack(t);
    assert.equal(s.enemies[0].hp, 40);
    assert.equal(s.enemies[1].hp, 1);
    assert(s.enemies[3].hp < 23 && s.enemies[4].hp < 39);
    assert(b.upgrade(1, 2));
    assert.equal(t.priority, 'weak');
    assert.equal(b.target(t), s.enemies[4]);
  });
});

suite('origami-bastion', ({ game }) => {
  const E = game('engine').Origami;
  test('Refold trades pads or moves a single tower for the wave redraw, preserving its card and attack state', () => {
    for (const id of E.levels.map((l) => l.id)) {
      const r = E.run(id, false, 1248),
        b = r.b;
      assert(E.build(r, 0, 0));
      if (id === 0) b.ink = 3;
      assert(E.build(r, 1, 3));
      assert(E.launch(b));
      for (let n = 0; n < 55; n++) E.step(r);
      const before = structuredClone(b);
      for (const [a, k] of [
        [0, 0],
        [0, 2.5],
        [2, 0],
        [0, -1],
        [0, 600],
      ])
        assert.equal(E.refold(b, a, k), false);
      assert.deepEqual(b, before);
      assert(E.refold(b, 0, 3));
      assert(!E.swap(b, 1));
      assert(!E.refold(b, 3, 0));
      before.towers[0].pad = 3;
      before.towers[1].pad = 0;
      before.swaps--;
      assert.deepEqual(b, before);
      b.cursor = E.levels[id].waves[b.w].length;
      b.units = [];
      E.step(r);
      assert.equal(b.swaps, 1);
      assert(E.refold(b, 0, 1));
      assert.equal(b.towers[1].pad, 1);
    }
  });
  test('Drawing a card first spends the same action and prevents refolds', () => {
    const r = E.run(0, false, 157);
    assert(E.build(r, 0, 1));
    assert(E.swap(r.b, 1));
    assert(!E.refold(r.b, 1, 4));
    assert.equal(r.b.towers[0].pad, 1);
  });
});

suite('pocket-islet', ({ source }) => {
  const G = vm.runInNewContext(source('island') + '\nIslet');
  test('A slide transfers exactly one surface to a lower neighbor and can be replayed turn by turn', () => {
    for (let n = 0; n <= G.free; n++) {
      const seed = G.seedOf(n),
        moves = [];
      let b = G.init(n),
        changed = 0;
      for (let i = 0; i < (G.levels[n]?.[0] || 40); i++) {
        const c = Array.from(b.map.values()).find((c) => G.slides(b, c.id).length);
        const t = G.hand(n, i, seed)[0],
          to = c && G.slides(b, c.id)[0];
        const step = c ? [c.id, t, to] : [G.options(b)[0].id, t];
        const next = G.place(b, ...step);
        assert(next);
        if (c) {
          assert.equal(next.map.get(c.id).stack, c.stack.slice(0, -1) + t);
          assert.equal(next.map.get(to).stack, (b.map.get(to)?.stack || '') + c.t);
          assert.equal(next.map.get(to).h, c.h);
          changed++;
        }
        moves.push(step);
        b = next;
        assert.deepEqual(G.assess(G.replay(n, moves, seed)), G.assess(b));
        assert(Array.from(b.map.values()).every((s) => s.h <= b.limit));
      }
      assert(changed > 0);
    }
  });
  test('Cannot slide uphill, off board, to a hole, from an empty cell or with the spade', () => {
    const b = G.init(0),
      a = G.seedOf(0);
    for (const [from, to] of [
      ['0,0', '-1,0'],
      ['0,1', '0,0'],
      ['0,0', '3,2'],
      ['-1,2', '0,1'],
    ]) {
      assert.equal(G.replay(0, [[from, 0, to]], a), null);
    }
    assert.equal(G.place(G.init(G.free), '0,0', -1, '1,0'), null);
    const h = G.init(3);
    assert.equal(G.place(h, '0,-1', 0, '0,-2'), null);
  });
});

suite('crane-co', ({ source }) => {
  const G = vm.runInNewContext(source('yard') + '\nCraneYard');
  test('Swing drop predicts real motion before settling, with stationary and moving receivers', () => {
    let airborne = 0;
    for (let id = 0; id < G.jobs.length; id++) {
      const y = new G.Yard(id);
      assert(!y.swingDrop());
      function advance(until) {
        for (let i = 0; i < 3600; i++) {
          y.step(1 / 120);
          if (until()) return;
        }
        assert.fail('Timed out at ' + id);
      }
      for (const box of y.items) {
        if (!G.matches(box.type, y.tool)) y.change();
        y.aim(box);
        y.action();
        advance(() => y.waiting && y.load);
        const pad = y.currentPad;
        y.aim({ x: pad.x0, z: pad.z });
        advance(() => y.swingPlan()?.ok);
        const plan = y.swingPlan();
        if (y.speed > 1.25) airborne++;
        assert(y.swingDrop());
        assert(!y.swingDrop());
        assert.equal(y.assist, false);
        const start = y.clock;
        y.step(1 / 120);
        assert(G.distance(y.hook, y.swingPoint(plan, y.clock - start)) < 1e-6);
        advance(() => y.waiting || y.finished);
        assert.equal(y.misses, 0);
      }
      assert.equal(y.phase, 'won');
    }
    assert(airborne > 5);
  });
  test('Premature drops really miss and a restored load retains control', () => {
    const y = new G.Yard(0);
    const p = y.pads[0],
      s = { ...y.snapshot(), held: 0, started: true, target: { x: p.x - 1.21, z: p.z } };
    y.restore(s);
    assert(!y.swingPlan().ok);
    assert(y.swingDrop());
    for (let i = 0; i < 160; i++) y.step(1 / 120);
    assert.equal(y.misses, 1);
    assert.equal(y.load.id, 0);
    assert(y.waiting);
  });
});

suite('pearl-bracelet', ({ game, source }) => {
  const src = source('game');
  const { pairSlot, folded, unfolded, exchange } = vm.runInNewContext(
    'const count=12;' +
      src.slice(src.indexOf('  const pairSlot='), src.indexOf('  function togglePair()')) +
      '\n({pairSlot,folded,unfolded,exchange})',
  );
  test('Alternating strand ends is reversible for undo. Mirror exchanges never drop or duplicate pearls', () => {
    const ordered = Array.from({ length: 12 }, (_, i) => i);
    assert.deepEqual(Array.from(folded(ordered)), [0, 2, 4, 6, 8, 10, 11, 9, 7, 5, 3, 1]);
    assert.deepEqual(Array.from(unfolded(folded(ordered))), ordered);
    for (let i = 0; i < 12; i += 2) assert.equal(pairSlot(i) + pairSlot(i + 1), 11);
    for (const pairs of [true, false])
      for (const a of ordered)
        for (const b of ordered) {
          const beads = ordered.slice();
          exchange(beads, a, b, pairs);
          assert.equal(beads[b], a);
          if (pairs) assert.equal(beads[11 - b], 11 - a);
          assert.equal(new Set(beads).size, 12);
          exchange(beads, a, b, pairs);
          assert.deepEqual(beads, ordered);
        }
  });
});

suite('glass-chime', ({ source }) => {
  const { projection } = vm.runInNewContext(source('paint') + '\nChimePaint');
  test('Rotating a painted chime retains its exact old view, mirrors the rear and foreshortens at the rim', () => {
    for (const x of [-160, -82, 0, 34, 156]) {
      assert.equal(projection(x, 0).x, x);
      assert.equal(projection(x, 0).scale, 1);
      assert.equal(projection(x, 180).back, true);
      assert(Math.abs(projection(x, 180).x + x) < 1e-8);
      for (let a = -360; a < 360; a++) {
        const q = projection(x, a);
        assert(Math.abs(q.x) <= 166 && Number.isFinite(q.scale) && Math.abs(q.scale) <= 1.3);
        assert(Math.abs(projection(x, a + 360).x - q.x) < 1e-7);
      }
    }
    assert(Math.abs(projection(0, 90).scale) < 1e-8);
  });
  test('Pre-rotation chimes load without changes, non-finite faces are rejected', () => {
    const raw = source('studio');
    const valid = vm.runInNewContext(
      raw.slice(raw.indexOf(' const isIndex='), raw.indexOf(' const fresh=')) + '\nisPiece',
    );
    const p = { tag: 2, glass: 4, size: 0.7, marks: [{ x: 2, y: 113, m: 3, z: 1, r: 0.87 }] };
    assert(valid(p));
    p.face = 359;
    p.marks[0].face = 1;
    assert(valid(p));
    p.face = 360;
    assert(!valid(p));
    p.face = 80;
    p.marks[0].face = NaN;
    assert(!valid(p));
  });
});

suite('stitch-hero', ({ game, source }) => {
  const D = vm.runInNewContext(source('dojo') + '\nDojo');
  test('Last shield precedes normal rows and a repelled pin can chain a kick in trial 6', () => {
    const cards = [
      ['block', 'pin'],
      ['hit', 'maul'],
      ['bare', 'twins'],
      ['deflect', 'kick'],
    ];
    const play = (c) => D.battle(D.foe(5), ['twins', 'fan'], c);
    const r = play(cards);
    assert.equal(r.win, true);
    assert.deepEqual(
      Array.from(r.events.slice(1, 5), (e) => e.type),
      ['block', 'twins', 'repel', 'kick'],
    );
    for (const code of ['bare', 'deflect']) assert(!play(cards.filter(([c]) => c !== code)).win);
    assert(!D.deck(1, []).when.includes('bare'));
    assert(!D.deck(4, []).when.includes('deflect'));
  });
  test('A capped attack reacts once, a spent hammer is not a parry, all original hint programs still work', () => {
    const r = D.battle(
      {
        hp: 8,
        start: 2,
        beats: [
          { cost: 1, cap: 1 },
          { cost: 1, cap: 1 },
        ],
      },
      [],
      [
        ['block', 'pin'],
        ['hit', 'maul'],
        ['deflect', 'mend'],
      ],
    );
    assert.equal(r.events.filter((e) => e.type === 'mend').length, 1);
    assert.equal(r.events.filter((e) => e.type === 'spent').length, 1);
    const raw = source('game'),
      A = vm.runInNewContext(raw.slice(raw.indexOf('const Patterns ='), raw.indexOf('const $=id')) + '\nPatterns');
    for (const [i, variants] of A.solutions.entries())
      for (const [j, entry] of variants.entries()) {
        const picks = Object.keys(D.rewards)
          .filter((k) => +k <= i)
          .map((k, index) => D.rewards[k][(j >> (Math.log2(variants.length) - index - 1)) & 1]);
        const cards = entry.match(/../g).map((code) => Array.from(code, (c) => A.codes[parseInt(c, 16)]));
        assert(D.battle(D.foe(i), picks, cards).win, 'trial ' + i + ' option ' + j);
      }
  });
});

suite('spin-pong', ({ source }) => {
  const R = vm.runInNewContext(source('rally') + '\nwindow.Rally', { window: {} });
  test('Hook changes lateral kick without losing the original diagonal lane. Mirrored brushes reverse both', () => {
    const hooks = [-1, 1].map((side) => {
      const path = {};
      const initial = R.brush(path, 0.32 * side, -0.6);
      assert(!initial.hook);
      const hook = R.brush(path, -0.5 * side, -0.6);
      assert(hook.hook && hook.drive < initial.drive);
      const s = R.player(0, hook);
      assert(!s.out && s.hook);
      assert(s.landing * side > 0 && s.end * side < -0.6);
      assert(Math.abs(R.position(s, s.b).x - s.landing) < 1e-6);
      assert.equal(R.position(s, 1).x, s.end);
      return s;
    });
    assert(Math.abs(hooks[0].end + hooks[1].end) < 1e-6);
  });
  test('Flat, cut, diagonal and returned gestures keep their original meanings', () => {
    for (const [x, y] of [
      [0.8, 0],
      [-0.7, 0],
      [0.5, 0.82],
      [0.7, -0.73],
      [0, 0],
    ]) {
      const path = {};
      for (let i = 1; i < 9; i++) R.brush(path, (x * i) / 9, (y * i) / 9);
      assert.deepEqual(R.brush(path, x, y), R.gesture(x, y));
    }
    const p = {};
    R.brush(p, 0.6, -0.42);
    R.brush(p, 0, 0);
    assert.deepEqual(R.brush(p, -0.68, 0), R.gesture(-0.68, 0));
  });
});

suite('tether-bears', ({ source }) => {
  const S = vm.runInNewContext(source('swing') + '\nSwing');
  test('Bracing changes relative arrival, never freezes the ring or the clock, and releases without a second input', () => {
    for (const duo of [true, false]) {
      const a = new S.Round(2, duo),
        b = new S.Round(2, duo);
      assert(a.canBrace);
      a.hold(true);
      for (let i = 0; i < 40; i++) {
        a.tick(1 / 120);
        b.tick(1 / 120);
      }
      assert(a.bracing && a.tension > 0);
      assert(a.phase < b.phase);
      assert.equal(a.s.elapsed, b.s.elapsed);
      assert.equal(a.targets[0].y, b.targets[0].y);
      const peak = a.tension;
      a.hold(false);
      for (let i = 0; i < 5; i++) a.tick(1 / 120);
      assert(a.tension < peak);
      a.hold(true);
      for (let i = 0; i < 150; i++) a.tick(1 / 120);
      assert.equal(a.tension, 0);
    }
    for (const id of [0, 4, 6, 8]) assert(!new S.Round(id, true).canBrace);
  });
  test('All relay routes remain playable and delayed catches reload in either mode', () => {
    for (const duo of [true, false])
      for (const [i, course] of S.courses.entries()) {
        const r = new S.Round(i, duo);
        for (let j = 0; j < 18000 && !r.end; j++) {
          if (r.canBrace) r.hold(r.t < 0.16);
          else if (r.ring.kind === 'r') r.hold(true);
          r.tick(1 / 120);
          if (r.near) {
            if (r.sync) r.hold(true);
            r.press();
          }
          assert(Number.isFinite(r.free.x + r.free.y));
        }
        assert.equal(r.end, 'win', 'level ' + i + ' duo ' + duo);
        assert.equal(r.s.step, course.length);
        if (i !== S.trial) {
          const saved = { ...r.s, step: 0, bells: 0, best: 0, perfect: 0, streak: 0, x: 0, y: 0 };
          assert.equal(new S.Round(i, duo, saved).tension, 0);
        }
      }
  });
});

suite('fruit-tempo', ({ source }) => {
  const w = { window: {} };
  vm.runInNewContext(source('tables') + '\n' + source('engine'), w);
  const R = w.FruitTempo;
  test('Each relay puzzle is winnable, competitive tables are draws, and mirror shuffles preserve value', () => {
    for (const [kind, list] of Object.entries(w.window.TempoTables))
      for (const [id, entry] of list.entries()) {
        const base = R.table(entry),
          order = w.window.TempoRelay[kind + id] || base.cards.map((_, i) => i).join('');
        let first;
        for (let axis = 0; axis < 4; axis++) {
          const b = { ...base, relay: true, cards: Array.from(R.mirror(order, axis), (i) => base.cards[i]) };
          let s = R.start(b),
            ai = R.solver(b);
          const lead = ai.choices(s)[0].lead;
          if (!axis) first = lead;
          assert.equal(lead, first);
          assert(kind === 'duo' ? lead === 0 : lead > 0, kind + id);
          while (s.left) {
            const choice = ai.choices(s)[0];
            assert(R.available(b, s) & (1 << choice.i));
            s = choice.next;
          }
          assert.equal(s.score[0] - s.score[1], lead);
        }
      }
  });
  test('Relay adjacency never wraps rows, permits a new path after isolation, and preserves regular scoring', () => {
    const b = { ...R.table(w.window.TempoTables.duo[0]), relay: true };
    const s = R.take(b, R.start(b), 2);
    assert.equal(R.available(b, s), 2 | 32);
    assert.throws(() => R.take(b, s, 3), /Unavailable/);
    assert.equal(R.available(b, { ...s, left: 25 }), 25);
    const classic = { ...b, relay: false },
      base = R.take(classic, R.start(classic), 2);
    assert.equal(base.gain, s.gain);
    assert.deepEqual(base.time, s.time);
    assert.equal(R.available(classic, base), base.left);
  });
});

suite('gift-a-move', ({ game, source }) => {
  const context = vm.createContext({});
  vm.runInContext(source('maps') + '\n' + source('rules'), context);
  const { GiftRules: R, GiftMaps: M } = context;
  test('Sealing newly received cards changes tactics while preserving all regular pair draws', () => {
    const ids = JSON.parse(source('game').match(/const\s+sealed\s*=\s*(\[[0-9,\s]+\])/)[1]);
    assert.equal(new Set(ids).size, 27);
    M.free.forEach((map, i) => {
      const regular = R.board(map),
        sealed = R.board(map, true);
      assert.equal(regular.rank([regular.start])[0].value, 0);
      const line = [sealed.start];
      if (!ids.includes(i)) return;
      for (let n = 0; n < 24; n++) {
        const win = sealed.rank(line)[0];
        assert.equal(win.value, n % 2 ? -1 : 1);
        const result = sealed.apply(line, win.m);
        if (result.end) {
          assert.equal(result.end.win, 0);
          return;
        }
        line.push(result.next);
      }
      assert.fail('not winnable ' + i);
    });
  });
  test('A sole playable card is immediately unsealed and an old one unlocks after a turn', () => {
    const g = R.board([4, 12, 0, 3, 4], true);
    const first = g.step(
      g.start,
      g.legal(g.start).find((m) => m.to === 8),
    ).next;
    assert.equal(g.sleeping(first), 0);
    assert.deepEqual(
      Array.from(g.legal(first), (m) => m.to),
      [8],
    );
    const h = R.board([4, 12, 0, 3, 4, [8]], true);
    const forced = h.step(h.start, h.legal(h.start)[0]).next;
    assert.equal(h.sleeping(forced), -1);
    assert.deepEqual(
      Array.from(h.legal(forced), (m) => m.c),
      [1],
    );
    const map = R.board(M.free[3], true);
    let pos = map.start;
    for (const to of [21, 11, 22])
      pos = map.step(
        pos,
        map.legal(pos).find((m) => m.to === to),
      ).next;
    assert.equal(map.sleeping(pos), 3);
    assert.ok(map.legal(pos).some((m) => m.c === 2));
  });
});

suite('signpost-shuffle', ({ source }) => {
  const context = vm.createContext({ window: {} });
  vm.runInContext(source('routes') + '\n' + source('levels'), context);
  const { SignRoutes: R, SignLevels: maps } = context.window;
  test('Stamp itineraries reject a different working route and have an exact legal hint path', () => {
    let mapsWithStamps = 0,
      total = 0;
    for (const l of maps) {
      const groups = R.layouts(l),
        list = R.stamps(l, groups);
      if (list.length) mapsWithStamps++;
      total += list.length;
      for (const stamp of list) {
        const options = groups.map((g, i) => (stamp.allowed.includes(i) ? g : []));
        assert.ok(options.some((g) => g.length) && options.some((g) => !g.length));
        options.forEach((g, i) => assert.equal(R.trace(l, groups[i][0], stamp).won, g.length > 0));
        let b = R.setup(l);
        const history = [];
        for (let n = 0; n < l.limit && !R.trace(l, b, stamp).won; n++) {
          const guide = R.suggest(options, b, history, l.limit);
          assert.ok(guide.move);
          history.push(guide.move);
          b = R.moved(b, ...guide.move);
        }
        assert.equal(R.trace(l, b, stamp).won, true);
        assert.equal(R.trace(l, b).won, true);
      }
    }
    assert.equal(mapsWithStamps, 30);
    assert.equal(total, 104);
  });
  test('A stamp is not collected on a different visit to the same square', () => {
    const l = maps[5],
      groups = R.layouts(l),
      stamp = R.stamps(l, groups)[0];
    assert.equal(stamp.tick, 10);
    assert.equal(stamp.cell, 11);
    assert.equal(R.trace(l, groups[1][0], stamp).hit, false);
    assert.equal(R.trace(l, groups[0][0], stamp).hit, true);
  });
});

suite('biscuit-isles', ({ source }) => {
  const { Isles: M, Biscuit: R } = vm.runInNewContext(
    source('maps') + '\n' + source('rules') + '\n;({Isles,Biscuit})',
  );
  test('All original and leap matches remain balanced in both seat orders', () => {
    for (const [i, a] of M.arenas.entries())
      for (const leap of [true, false])
        for (const swap of [0, 1]) {
          const b = R.board((leap && M.leapStarts[i]) || a, leap),
            s = R.start(b, swap);
          assert.equal(Math.abs(R.rank(b, s)[0].v), 0);
        }
    for (const puzzle of M.puzzles) {
      const b = R.board(puzzle);
      assert.ok(R.rank(b, R.start(b))[0].v > 0);
    }
  });
  test('Leapfrog crosses exactly one rival onto a live biscuit, never around a corner', () => {
    for (const layout of ['1AB/111', '111/BA1', '11A/B11', 'AB./111']) {
      const b = R.board(layout, true),
        s = R.start(b);
      assert.equal(s.moves & ~b.links[s.pos[0]], 0);
    }
    const b = R.board('AB3/111', true),
      s = R.start(b),
      q = R.step(b, s, 2);
    assert.ok(q);
    assert.equal(q.m, b.live ^ 1);
    assert.equal(q.pos[1], 1);
    assert.equal(R.step(b, s, 1), null);
    assert.equal(R.step(b, s, 5), null);
    const c = R.board('AB3/111');
    assert.equal(R.step(c, R.start(c), 2), null);
    assert.equal(R.step(R.board('A/B/1', true), R.start(R.board('A/B/1', true)), 2).pos[0], 2);
  });
});

suite('penguin-slope', ({ game }) => {
  const R = game('snow'),
    { list, free } = game('courses');
  const trial = (edits) => R.simulate(R.hill(free, edits));
  test('Park crosswinds affect ground and flight symmetrically and can be countered', () => {
    const a = trial([[6, 0, 5]]),
      b = trial([[7, 0, 5]]);
    assert.ok(a.last.x > 2);
    assert.ok(Math.abs(a.last.x + b.last.x) < 1e-8);
    assert.equal(a.result, 'miss');
    assert.equal(
      trial([
        [6, 0, 5],
        [3, 2, 15],
        [5, 2, 19],
      ]).result,
      'win',
    );
    assert.notEqual(
      trial([
        [3, 2, 15],
        [5, 2, 19],
      ]).result,
      'win',
    );
    const flight = trial([
      [2, 0, 7],
      [6, 0, 9],
    ]);
    assert.ok(flight.events.find((e) => e.type === 'land').x > 0.3);
    assert.equal(trial([[2, 0, 7]]).events.find((e) => e.type === 'land').x, 0);
    assert.equal(
      trial([
        [6, -1, 5],
        [7, 1, 5],
      ]).last.x,
      0,
    );
  });
  test('Career ignores crosswind edits, keeping original fish and guide paths unchanged', () => {
    for (const c of list) {
      const expected = R.simulate(R.hill(c, c.guide));
      assert.equal(expected.result, 'win');
      assert.deepEqual(R.simulate(R.hill(c, [...c.guide, [6, 0, 5]])), expected);
    }
  });
});

suite('gem-cut', ({ game }) => {
  const O = game('orders'),
    G = game('geometry');
  test('A complete ring is a sequence of real cuts with the original physical limits', () => {
    for (let variant = 0; variant < 6; variant++)
      for (const k of [2, 3, 4, 6, 8]) {
        const l = O.make(O.total, variant),
          start = G.start(l),
          plan = G.radial(l, start, l.pose, 0.54, k);
        assert.equal(plan.length, k);
        let s = start;
        for (const part of plan) {
          const next = G.slice(l, s, G.onScreen(part.pose, G.blade), part.depth);
          assert.ok(next.count === s.count + 1 && G.volume(s.faces) > G.volume(next.faces));
          assert.deepEqual(next, part.state);
          s = next;
        }
        assert.equal(s.faces.filter((f) => f.cut).length, k);
        assert.equal(G.radial(l, start, l.pose, -0.2, k).length, 0);
      }
  });
  test('Ice Bridge needs two physical cuts even when cut radially', () => {
    const l = O.make(9),
      s = G.start(l),
      target = l.targets[0],
      a = G.toward(G.unit(G.transform(l.pose, target.n)), G.blade);
    const pose = G.product(G.rotate(a.axis, a.angle), l.pose);
    assert.equal(G.radial(l, s, pose, target.d, 3).length, 0);
    const steps = G.radial(l, s, pose, target.d, 2);
    assert.equal(steps[0].state.ready, false);
    assert.equal(steps[1].state.ready, true);
    assert.equal(steps[1].state.count, 2);
    assert.equal(steps[1].state.stars.length, l.stars.length);
  });
});

suite('tube-kitty', ({ game }) => {
  const R = game('ride');
  test('One aerial trim can bypass an otherwise fatal paw and is reproducible in a ghost', () => {
    const track = {
      speed: 12,
      distance: 18,
      events: [
        { id: 0, type: 'box', z: 7.5, a: 6, len: 1 },
        { id: 1, type: 'star', z: 7.75, a: 7, len: 2 },
      ],
    };
    const s = R.fresh(),
      tape = [];
    function advance(turn = 0, jump = false) {
      R.step(track, s, R.record(tape, s.tick, turn, jump), jump);
    }
    advance(0, true);
    assert.equal(R.landing(track, s).unsafe, true);
    assert.equal(R.landing(track, s, 1).unsafe, false);
    while (s.tick < 20) advance();
    advance(1);
    assert.equal(R.canTrim(s), false);
    assert.equal(R.landing(track, s).unsafe, false);
    while (s.air && !s.out) advance(-1);
    assert.equal(s.a, -5);
    assert.equal(s.stars, 1);
    assert.equal(s.trim, 0);
    while (!s.out) advance();
    assert.equal(s.out, 'finish');
    assert.deepEqual(R.playback(track, tape, s.tick).at(-1), s);
  });
  test('A late input cannot turn the board on approach, nor can a held takeoff turn steer it', () => {
    const track = { speed: 12, distance: 18, events: [] },
      s = R.fresh();
    R.step(track, s, 1, true);
    while (s.air > 23) R.step(track, s);
    assert.equal(R.canTrim(s), false);
    while (s.air) R.step(track, s, 1);
    assert.equal(s.a, -6);
  });
});

suite('popup-atelier', ({ game }) => {
  const F = game('fold'),
    levels = game('levels');
  test('Rotating the hinge sweeps across former lanes and tests page, spine, and outer edge', () => {
    const a = { id: 0, slot: 0, dir: 1, cross: true, fast: true };
    const b = { id: 3, slot: 1, dir: -1, cross: true };
    assert.equal(F.scan([a], 600), null);
    assert.equal(F.scan([b], 600), null);
    assert.equal(F.scan([a, b], 600).kind, 'bump');
    assert.equal(F.scan([{ ...a, dir: -1 }]).kind, 'edge');
    assert.equal(F.scan([{ ...a, slot: 1 }]).kind, 'edge');
    const jam = F.scan([{ ...a, fast: false }]);
    assert.equal(jam.kind, 'page');
    assert.ok(jam.t > 0.8 && jam.t < 1);
    for (const t of [0, 0.2, 0.5, 0.8, 1]) {
      const q = F.pose(a, t);
      for (const v of [q.u, q.v, q.n]) assert.ok(Math.abs(F.dot(v, v) - 1) < 1e-10);
      assert.ok(Math.abs(F.dot(q.u, q.v)) < 1e-10);
      assert.equal(q.u[2], -1);
    }
  });
  test('All authored fold routes still fit with their fixed pieces and original clips', () => {
    for (const l of levels) {
      const p = l.pieces.map((x, i) => ({ ...x, ...l.route[i] }));
      assert.equal(F.scan(p), null);
    }
  });
});

suite('glider-mail', ({ game }) => {
  const F = game('flight');
  test('A flare converts excess speed to a short climb and cannot be chained or applied at cruise', () => {
    const l = F.levels[0],
      p = F.launch(l);
    const ordinary = { ...p };
    F.tick(l, p, { flare: true });
    F.tick(l, ordinary, {});
    assert.deepEqual(p, ordinary);
    for (let i = 0; i < 54; i++) F.tick(l, p, { dive: true });
    assert.ok(F.canFlare(p));
    const baseline = { ...p },
      v = p.speed;
    F.tick(l, p, { flare: true });
    assert.ok(p.speed < v && p.vy > 0 && p.flare > 0);
    assert.equal(F.canFlare(p), false);
    const cancel = { ...p };
    F.tick(l, cancel, { dive: true });
    assert.equal(cancel.flare, 0);
    while (p.z < 15) F.tick(l, p, {});
    while (baseline.z < 15) F.tick(l, baseline, {});
    assert.ok(p.time > baseline.time && p.y > baseline.y + 1);
  });
  test('The slope gain can clear a tree but is insufficient to climb forever', () => {
    const base = F.levels[0],
      l = { ...base, objects: [{ kind: 'tree', z: 15, x: 0, y: 11.4, r: 3 }, base.goal] };
    const route = (flare) => {
      const p = F.launch(l, true);
      let i = 0;
      while (p.status === 'fly' && i < 3000) {
        F.tick(l, p, { turn: p.z > 40 && p.x < 5 ? 1 : 0, dive: i < 54, flare: flare && i === 54 });
        i++;
      }
      return p;
    };
    assert.equal(route(false).reason, 'tree');
    assert.equal(route(true).status, 'won');
  });
});

suite('cross-slash', ({ source }) => {
  const gameLoop = (options) => startLoop(source, options);

  test('A tap switches the anchor without a third scoring stroke, and only remembers the last two cuts', () => {
    const { l, wait } = gameLoop({ spy: 'prev,echo,recalled,points,n,kills' });
    const stroke = (x) => {
      l.down(x, 120, 1);
      l.up(x, 397, 1);
      wait(0.2);
    };
    stroke(84);
    assert.equal(l.peek().n, 1);
    assert.equal(l.peek().kills, 0);
    l.down(130, 200, 1);
    l.up(130, 200, 1);
    assert.equal(l.peek().recalled, false);
    l.down(130, 255, 1);
    l.up(130, 255, 1);
    assert.equal(l.peek().recalled, true);
    assert.equal(l.peek().points, 0);
    assert.equal(l.peek().n, 1);
    stroke(355);
    assert.equal(l.peek().kills, 1);
    assert.equal(l.peek().n, 2);
    assert.equal(l.peek().echo.x, 84);
    assert.equal(l.peek().recalled, false);
    const baseline = gameLoop({ spy: 'points' });
    baseline.l.down(355, 120, 1);
    baseline.l.up(355, 397, 1);
    assert.equal(l.peek().points, baseline.l.peek().points);
  });
  test('Lantern ink and live aim survive switching and cancellation unchanged', () => {
    const { l, wait } = gameLoop({ tour: 1, spy: 'inkLeft,lanterns,n,recalled' });
    l.down(20, 50, 1);
    l.up(20, 350, 1);
    wait(0.2);
    l.key('Space', true);
    l.down(100, 120, 1);
    l.key('Space', true);
    l.cancel();
    assert.equal(l.peek().inkLeft, 3);
    assert.equal(l.peek().lanterns, 3);
    assert.equal(l.peek().n, 1);
    assert.equal(l.peek().recalled, true);
  });
});

suite('wake-board', ({ source }) => {
  const gameLoop = (options) => startLoop(source, options);

  test('Releasing a taut rope accelerates inward, while the original wake checks alone launch the board', () => {
    for (const x of [56, 409]) {
      const { l, wait } = gameLoop({
        tour: 1,
        level: 2,
        spy: 'x,vx,tx,flips,air,charges,pumps,carving,pull,slingTarget',
      });
      l.down(x, 130);
      l.move(x, 250);
      wait(0.65);
      const aim = l.peek().slingTarget();
      assert.ok(aim !== null);
      l.up();
      assert.equal(l.peek().flips, 0);
      assert.equal(l.peek().tx, aim);
      assert.equal(Math.sign(l.peek().vx), x < 230 ? 1 : -1);
      wait(0.42);
      assert.equal(l.peek().flips, 1);
      assert.ok(l.peek().air > 0);
      assert.equal(l.peek().charges, 1);
      assert.equal(l.peek().pumps, 0);
      assert.ok(l.peek().carving > 0);
    }
  });
  test('A light drag, aborted charge and a pull inside the wake do not trigger a slingshot', () => {
    for (const [x, y, cancel] of [
      [60, 150, false],
      [60, 290, true],
      [230, 285, false],
    ]) {
      const { l, wait } = gameLoop({ spy: 'tx,flips,pull' });
      l.down(x, 120);
      l.move(x, y);
      wait(0.52);
      if (cancel) l.cancel();
      else l.up();
      assert.equal(l.peek().tx, x);
      assert.equal(l.peek().pull, 0);
      assert.equal(l.peek().flips, 0);
    }
  });
});

suite('swing-door', ({ game, source }) => {
  const E = vm.runInNewContext(
    source('game').split(/const\s+el\s*=\s*id\s*=>/)[0] +
      '\n({levels, extraLevels, boot, solve, options, done, applyRecipe, planSweep,arm})',
  );

  test('swing plans project the cheese per quarter-turn, stop when solved and unwind exactly', () => {
    const level = E.levels[0],
      start = E.boot(level),
      plan = E.planSweep(level, start, 0);
    assert.equal(plan.visit(9), false);
    assert.equal(plan.visit(6), true);
    assert.equal(plan.steps.at(-1).state.c, 9);
    assert.equal(plan.visit(9), true);
    assert.equal(plan.steps.at(-1).state.c, 4);
    plan.visit(6);
    plan.visit(1);
    assert.equal(plan.steps.length, 1);
    assert.equal(plan.steps[0].state, start);
    assert.equal(start.c, 6);
    const end = E.planSweep(level, E.options(level, start).right, 0);
    end.visit(6);
    assert.equal(end.visit(9), false);
    for (const level of E.extraLevels) {
      const s = E.boot(level);
      for (let i = 0; i < level.hinges.length; i++) {
        const plan = E.planSweep(level, s, i);
        for (const { key, state } of plan.choices()) {
          assert.deepEqual(state, E.options(level, s)[key]);
          assert.equal(plan.visit(plan.target(state)), true);
          plan.visit(plan.target(s));
          assert.equal(plan.steps.length, 1);
        }
      }
    }
  });
});

suite('nesting-trip', ({ game, source }) => {
  const E = vm.runInNewContext(
    source('game').split(/const\s+el\s*=\s*id\s*=>/)[0] +
      '\n({levels, extraLevels, boot, solve, options, done, applyRecipe, twinLevels, openGate, size, newRecipe})',
  );

  test('twin pads need two distinct shells and the wedge, including all delivery templates', () => {
    const l = E.twinLevels[0],
      s = E.boot(l);
    assert.equal(E.openGate(l, { ...s, b: l.pad, m: l.pad }), false);
    assert.equal(E.openGate(l, { ...s, b: l.pad2, m: l.pad }), true);
    assert.equal(E.done(l, { ...s, p: l.home }), false);
    assert.equal(E.done(l, { ...s, p: l.home, key: true }), true);
    assert.equal(E.applyRecipe('421-D00-'), null);
    for (const [i, level] of E.twinLevels.entries()) {
      const code = E.newRecipe(3, i);
      assert.deepEqual(JSON.parse(JSON.stringify(E.applyRecipe(code))), JSON.parse(JSON.stringify(level)));
      const route = E.solve(level, E.boot(level), 70000);
      assert.equal(route.length, level.par);
      let state = E.boot(level),
        both = false;
      for (const key of route) {
        state = E.options(level, state)[key];
        if (!state.key && E.openGate(level, state)) {
          both = true;
          assert.equal(E.size(state), 1);
        }
      }
      assert.ok(both && state.key && E.done(level, state));
    }
  });
});

suite('snowman-detour', ({ game, source }) => {
  const E = vm.runInNewContext(
    source('game').split(/const\s+el\s*=\s*id\s*=>/)[0] +
      '\n({levels, extraLevels, boot, solve, options, done, applyRecipe, landing,canSpring,applyEdit})',
  );

  test('springs clear the next stack and use height and inversion on the actual destination', () => {
    const l = E.applyRecipe('424-C07-PP');
    assert.equal(E.solve(l, E.boot(l)).length, 5);
    assert.deepEqual(E.applyRecipe('424-C07-PPPP'), E.applyRecipe('424-C07-'));
    assert.equal(E.applyRecipe('424-C07-OO'), null);
    assert.equal(E.applyRecipe('424-C07-RR'), null);
    const t = { gates: [1, 2], ramps: [true, true], springs: [1], invert: [2] };
    assert.equal(E.landing(t, 'g1lt'), 0);
    assert.equal(E.landing(t, 'g0rb'), 1);
    assert.deepEqual(E.options(t, ['ab', 'cde', 'f']).g0rt, ['a', 'cde', 'bf']);
    assert.equal(E.options(t, ['ab', 'f', 'cde']).g0rt, undefined);
    assert.deepEqual(E.options(t, ['ab', '', 'f']).g0rb, ['b', 'a', 'f']);
    let playable = 0;
    for (const level of [...E.levels.slice(0, 8), ...E.extraLevels.slice(0, 8)])
      for (let i = 1; i < level.gates.length; i++) {
        if (!E.canSpring(level, i)) continue;
        const l = { ...level, springs: [i] },
          route = E.solve(l, E.boot(l), 70000);
        if (!route) continue;
        let s = E.boot(l);
        for (const key of route) {
          s = E.options(l, s)[key];
          assert.ok(s.every((v) => v.length <= 3));
        }
        assert.ok(E.done(l, s));
        playable++;
      }
    assert.ok(playable > 10);
  });
});

suite('snail-hamlet', ({ game }) => {
  const r = game('game'),
    levels = game('levels');
  test('the itinerary projects the exact replay, including forks and all deadlines', () => {
    for (const level of [...levels, ...levels.special]) {
      const start = r.start(level);
      let s = start,
        plan;
      while (!s.end) {
        const m = r.hint(s);
        assert.ok(r.moves(s).includes(m));
        plan = r.amend(start, plan, (s.forks ? (m >= 5 ? 'down' : 'up') : 'leg') + '-' + s.i);
        plan = r.amend(start, plan, m % 5);
        const leg = r.itinerary(start, plan)[s.i];
        assert.equal(leg.gear, s.gear);
        assert.equal(leg.move, m);
        s = r.apply(s, m);
        assert.deepEqual(leg.arrival, s);
      }
      assert.equal(s.end, 1);
      assert.equal(start.i, 0);
      assert.equal(start.days, 0);
    }
  });
  test('planning never travels beyond the first missed stop or changes the real gear', () => {
    const s = r.start(levels[0]);
    let plan = r.amend(s, null, 'leg-2');
    const path = r.itinerary(s, plan);
    assert.ok(path[0].arrival.error);
    assert.equal(path[1], undefined);
    plan = r.amend(s, plan, 'leg-0');
    plan = r.amend(s, plan, 1);
    assert.equal(r.itinerary(s, plan)[2].gear, 0);
    assert.equal(s.gear, 1);
  });
});

suite('town-radio', ({ game }) => {
  const r = game('game'),
    levels = game('levels');
  test('targeted calls spend two and change only a chosen prefix in one active street', () => {
    assert.ok(!r.moves(r.start(levels[0])).some((m) => m >= 100));
    const last = r.start(levels[11]);
    assert.deepEqual(r.apply(last, 102).targets, [1, 0, 2, 1, 0]);
    assert.deepEqual(r.apply(last, 2).targets, [1, 1, 2, 1, 1]);
    const two = r.start(levels.special[15]);
    assert.deepEqual(r.apply(two, 612).targets, [2, 0, 2, 1, -1, 1, 1]);
    assert.equal(r.apply(two, 612).spent, 2);
    assert.equal(two.spent, 0);
    for (const row of [...levels, ...levels.special]) {
      let s = r.start(row);
      while (!s.end) {
        const available = r.moves(s),
          hint = r.hint(s);
        assert.ok(available.includes(hint));
        assert.equal(available.length, new Set(available).size);
        for (const m of available.filter((x) => x >= 100)) {
          const a = r.apply(s, m);
          assert.equal(a.spent - s.spent, 2);
          assert.ok(a.spent <= s.budget);
          const first = r.lanes(s)[r.street(m)],
            end = r.limit(m);
          assert.ok(end >= first && first >= 0);
          if (s.split) assert.equal(first < s.split, end < s.split);
          for (let i = 0; i < a.targets.length; i++)
            if (i < first || i > end) assert.equal(a.targets[i], s.targets[i]);
          assert.equal(a.i, s.i + 1);
        }
        s = r.apply(s, hint);
      }
      assert.equal(s.end, 1);
    }
  });
});

suite('nest-test', ({ game, source }) => {
  const code = source('game');
  function scene(level, special) {
    const logic = code.slice(code.indexOf('const perch ='), code.indexOf('    const sliderY ='));
    return vm.runInNewContext(
      `
 const {abs,min,max,round}=Math,clamp=(x,a,b)=>min(b,max(a,x)),range=(n,f)=>Array.from({length:n},(_,i)=>f(i));
 const free=false;
 ${logic}
 const S=startNest();
 ({S,shareBend,flexBend,measure,structure,requested})`,
      { level, special },
    );
  }
  test('linked tension sliders conserve their sum even at the two limits', () => {
    const e = scene(0, true);
    for (let sum = 6; sum <= 100; sum++)
      for (let x = -1; x <= 54; x++) {
        const [a, b] = e.shareBend(sum, x);
        assert.equal(a + b, sum);
        assert.ok(a >= 3 && a <= 50 && b >= 3 && b <= 50);
      }
    for (let i = 0; i < 18; i++) {
      const r = scene(i, true),
        s = r.S;
      s.arms.forEach((arm, i) => {
        arm[2] = r.requested(i);
      });
      let st = r.structure();
      for (const k of st.knots) if (r.structure().groups[k.i] !== r.structure().groups[k.j]) s.ties.push(k.key);
      s.pad = [true, st.pads === 2];
      s.drain = st.rain;
      st = r.structure();
      assert.equal(st.fail, '');
      assert.ok(r.measure(st).seats.every((v) => Number.isFinite(v.delta)));
    }
  });
  test('flexing an existing branch shifts the tied crossing without dropping its knot', () => {
    const e = scene(0, false);
    e.S.arms.push([2, 0, 19]);
    const first = e.structure().knots[0];
    e.S.ties.push(first.key);
    e.S.arms[0][2] = e.flexBend(20, 0.5, 100);
    const second = e.structure().knots[0];
    assert.ok(Math.abs(first.x - second.x) > 10);
    assert.ok(second.tied && e.structure().linked);
    assert.equal(e.S.arms[0][2], 41);
    assert.equal(e.flexBend(20, 0.25, -50), 3);
  });
});
